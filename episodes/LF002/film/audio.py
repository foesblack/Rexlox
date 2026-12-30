"""LF002 film voice track. Builds the narration/dialogue timeline from the locked v4 lines.

Each line: decode source 1x mp3 -> 48 kHz PCM, trim air, ONE rubberband pass (pitch+formant kept),
breath dip (-6 dB on low-energy breaths between phrases), light polish, level match.
Gaps come from acting rules (speaker change, punchline, reveal) + the naskah's own notes.
Outputs (film/out): voice.wav, lines.json (per line: id, bab, spk, start/end s, phrases, caption
chunks), mouth.json (per speaker: per-frame 0..9 string).  Usage: python3 film/audio.py
"""
import json, os, re, subprocess, sys
import numpy as np

D = os.path.dirname(os.path.abspath(__file__)); EP = os.path.dirname(D)
OUT = os.path.join(D, 'out'); os.makedirs(os.path.join(OUT, 'lines'), exist_ok=True)
SR = 48000; FPS = 30
NK = json.load(open(os.path.join(D, 'naskah.json'), encoding='utf8'))
SQ = json.load(open(os.path.join(D, 'seq.json'), encoding='utf8'))

# ---- per-line v4 number (blocks like 001–002 hold several lines) ----
k = 0
while k < len(NK):
    a, *b = NK[k]['num'].split('–'); a = int(a); j = k
    while j < len(NK) and NK[j]['num'] == NK[k]['num'] and NK[j]['spk'] == NK[k]['spk']: j += 1
    for i in range(k, j): NK[i]['id'] = '%03d' % (a + i - k)
    k = j

# ---- speed: narrator from UJI C (1.25x); calmer for serious/warm, slower for reveals ----
REVEAL = {'015', '016', '214', '215', '242', '255', '259', '297', '298', '312', '313', '314', '328', '336', '363'}
CALM_BAB = {13, 14, 15, 19}
def speed(n, s):
    if n['spk'] != 'Narator': return min(s['speed'], 1.12)  # dialogue follows the character
    if n['id'] in REVEAL: return 1.12
    if n['tag'] in ('serious', 'warm') or n['bab'] in CALM_BAB: return 1.20
    return 1.25

# ---- gaps (seconds of silence BEFORE a line) ----
NOTE_GAP = {  # from the naskah notes / CLAUDE_LF002: give the beat room
    '003': 0.55, '004': 2.1, '023': 1.6, '046': 0.8, '060': 0.65, '101': 0.7, '122': 0.45, '123': 0.8,
    '155': 0.7, '156': 0.9, '214': 0.5, '215': 1.0, '242': 0.6, '269': 0.5, '271': 0.6, '274': 0.6, '276': 0.5,
    '290': 0.7, '293': 0.6, '296': 0.6, '297': 1.0, '311': 0.5, '314': 0.9, '315': 0.9, '328': 1.0,
    '344': 0.4, '347': 0.5, '348': 1.2, '349': 0.8, '357': 0.7, '363': 0.6, '376': 0.9, '386': 0.8, '381': 1.0,
}
def gap(prev, n):
    if prev is None: return 0.8
    if n['id'] in NOTE_GAP: return NOTE_GAP[n['id']]
    if n['bab'] != prev['bab']: return 1.6
    if n['spk'] != prev['spk']: return 0.32 if n['spk'] == 'Narator' or prev['spk'] == 'Narator' else 0.24
    if n['num'] != prev['num']: return 0.35  # same speaker, new block
    return 0.2

def run(cmd): subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def decode(path, filt):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-af', filt, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'])
    return np.frombuffer(raw, '<f4').copy()
def rms(x, w):
    n = len(x) // w; return np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1) + 1e-12)

POL = 'highpass=f=70,deesser=i=0.35,equalizer=f=3500:t=q:w=1.2:g=1.2,acompressor=threshold=-22dB:ratio=2.2:attack=8:release=120:makeup=1'
def process(n, s):
    cache = os.path.join(OUT, 'lines', n['id'] + '.npy')
    if os.path.exists(cache): return np.load(cache)
    parts = []
    for f in s['files']:
        p = os.path.join(EP, 'audio', 'raw', s['voice'], f)
        sp = speed(n, s)
        x = decode(p, f'aresample={SR},rubberband=tempo={sp}:formant=preserved:pitchq=quality:transients=smooth,{POL}')
        parts.append(x); parts.append(np.zeros(int(0.18 * SR), 'f4'))
    x = np.concatenate(parts[:-1])
    w = SR // 100; r = rms(x, w); thr = max(r.max() * 0.03, 1e-4)
    on = np.where(r > thr)[0]
    if len(on): x = x[max(0, on[0] * w - int(0.03 * SR)): min(len(x), (on[-1] + 1) * w + int(0.09 * SR))]
    # breath dip + long-pause trim inside the line (acting pauses kept up to 0.42 s)
    r = rms(x, w); lo = r < r.max() * 0.10; g = np.ones(len(r)); i = 0; keep = np.ones(len(x), bool)
    while i < len(r):
        if lo[i]:
            j = i
            while j < len(r) and lo[j]: j += 1
            if 6 <= j - i <= 60 and i > 0 and j < len(r): g[i:j] = 0.5  # breath / room between phrases: -6 dB
            if j - i > 42 and i > 0 and j < len(r): keep[(i + 21) * w:(j - 21) * w] = False
            i = j
        else: i += 1
    ge = np.repeat(g, w); ge = np.concatenate([ge, np.ones(len(x) - len(ge))])
    ge = np.convolve(ge, np.ones(480) / 480, 'same')
    x = (x * ge)[keep[:len(x)]]
    act = x[np.abs(x) > 0.01]
    if len(act): x *= 10 ** ((-19.5 - 20 * np.log10(np.sqrt((act ** 2).mean()) + 1e-9)) / 20)
    pk = np.abs(x).max()
    if pk > 0.89: x *= 0.89 / pk
    np.save(cache, x.astype('f4')); return x

def phrases(x):
    w = SR // 100; r = rms(x, w); lo = r < r.max() * 0.08; segs = []; i = 0
    while i < len(r):
        if not lo[i]:
            j = i
            while j < len(r) and (not lo[j] or (j + 12 < len(r) and not lo[j:j + 12].all())): j += 1
            segs.append([i / 100, j / 100]); i = j
        else: i += 1
    return segs or [[0, len(x) / SR]]

def chunks(text, segs, t0):
    """caption chunks of 1-3 words spread over the spoken phrases by character weight"""
    words = re.sub(r'\[.*?\]', '', text).replace('—', ' ').split()
    out = []; cur = []
    for wd in words:
        cur.append(wd)
        if len(cur) == 3 or re.search(r'[.,!?…:;]$', wd): out.append(cur); cur = []
    if cur: out.append(cur)
    tot = sum(len(' '.join(c)) for c in out); dur = sum(b - a for a, b in segs)
    res = []; acc = 0.0
    def at(d):
        for a, b in segs:
            if d <= b - a: return a + d
            d -= b - a
        return segs[-1][1]
    for c in out:
        L = len(' '.join(c)); a = at(acc / tot * dur); acc += L; b = at(acc / tot * dur)
        res.append([round(t0 + a, 3), round(t0 + b, 3), ' '.join(c)])
    return res

def main():
    lines = []; t = 0.0; prev = None; segs_all = []
    for n, s in zip(NK, SQ):
        x = process(n, s)
        t += gap(prev, n)
        ph = phrases(x)
        lines.append(dict(id=n['id'], bab=n['bab'], spk=n['spk'], voice=s['voice'], text=n['text'], start=round(t, 3), end=round(t + len(x) / SR, 3),
                          phrases=[[round(t + a, 3), round(t + b, 3)] for a, b in ph], cap=chunks(n['text'], ph, t)))
        segs_all.append((t, x)); t += len(x) / SR; prev = n
    total = t + 1.5
    N = int(total * SR); buf = np.zeros(N, 'f4')
    for t0, x in segs_all: i = int(t0 * SR); buf[i:i + len(x)] += x
    import wave
    with wave.open(os.path.join(OUT, 'voice.wav'), 'wb') as w:
        w.setparams((1, 2, SR, 0, 'NONE', 'NONE')); w.writeframes((np.clip(buf, -1, 1) * 32767).astype('<i2').tobytes())
    # mouth envelopes per speaker, one char 0-9 per frame
    F = int(np.ceil(total * FPS)); mouth = {}
    for (t0, x), l in zip(segs_all, lines):
        e = rms(x, SR // FPS); e = np.clip(e / (np.percentile(e, 90) + 1e-6), 0, 1)
        m = mouth.setdefault(l['spk'], np.zeros(F)); f0 = int(round(t0 * FPS)); m[f0:f0 + len(e)] = np.maximum(m[f0:f0 + len(e)], e[:F - f0])
    json.dump({k: ''.join(str(int(v * 9.49)) for v in m) for k, m in mouth.items()}, open(os.path.join(OUT, 'mouth.json'), 'w'))
    json.dump(dict(fps=FPS, total=round(total, 3), frames=F, lines=lines), open(os.path.join(OUT, 'lines.json'), 'w'), ensure_ascii=False)
    print('voice', round(total, 1), 's', F, 'frames', len(lines), 'lines')

if __name__ == '__main__': main()
