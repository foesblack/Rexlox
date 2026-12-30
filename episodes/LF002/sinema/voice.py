"""REXLOX Cinematic Sound Director, voice part.
Builds the voice/dialogue stems of one test from a spec: each line is time-stretched
(rubberband, formant preserved), lightly polished (de-ess, EQ, gentle compression),
split into phrases at its own pauses, and placed on the timeline with director gaps
between phrases. Writes stems + timing.json (phrase times, per-frame mouth envelope)."""
import json, subprocess, sys, os, wave, array, math
RAW = os.path.join(os.path.dirname(__file__), '..', 'audio', 'raw')
SR = 48000; FPS = 30
POL = 'highpass=f=70,deesser=i=0.3,equalizer=f=3500:t=q:w=1.2:g=1.2,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=140:makeup=1.5'
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
GAIN = {'Ganesh': 5.0, 'Everton': -2.4, 'Edward': 2.9, 'Harsh': 2.1, 'Mizani': 0.9, 'Zorin': 3.8, 'Amir': -2.0, 'Rehan': -0.3, 'Fena': 1.3, 'Beni': 3.9, 'Kang-Dede': 4.0, 'Danny': 1.6, 'Titan': -0.6, 'Jon-Peters': 0.7, 'Jonh': 1.1, 'Drew': -0.6, 'Baron': 5.0}

def run(*a): subprocess.run(a, check=True)
def read(p):
    with wave.open(p) as w: return array.array('h', w.readframes(w.getnframes()))
def write(p, s):
    with wave.open(p, 'w') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(s.tobytes())

def phrases(s, min_gap=0.09, thr=None):
    """split points at internal pauses: list of (start,end) seconds of voiced phrases"""
    win = int(SR * 0.02); n = len(s) // win; rms = []
    for i in range(n):
        seg = s[i*win:(i+1)*win]; rms.append(math.sqrt(sum(x*x for x in seg[::4]) / max(1, len(seg[::4]))) / 32768)
    srt = sorted(rms); thr = thr or srt[int(len(srt) * 0.9)] * 0.1
    act = [r > thr for r in rms]
    out = []; st = None; quiet = 0
    for i, a in enumerate(act + [False] * 20):
        if a:
            if st is None: st = i
            quiet = 0
        elif st is not None:
            quiet += 1
            if quiet * 0.02 >= min_gap: out.append((st * 0.02, (i - quiet + 1) * 0.02)); st = None; quiet = 0
    return out

def envelope(s, t0, frames):
    """mouth openness per video frame (0..1) from the RMS of the voice"""
    hop = SR // FPS; env = []
    for f in range(frames):
        a = int((f / FPS - t0) * SR)
        seg = s[max(0, a):max(0, a + hop)]
        r = math.sqrt(sum(x*x for x in seg[::8]) / max(1, len(seg[::8]))) / 32768 if len(seg) else 0
        env.append(r)
    return env

def build(spec_path, out_dir):
    spec = json.load(open(spec_path)); os.makedirs(out_dir, exist_ok=True)
    tmp = os.path.join(out_dir, 'tmp'); os.makedirs(tmp, exist_ok=True)
    t = spec.get('lead', 0.6); items = []; stems = {}
    for k, it in enumerate(spec['lines']):
        o = os.path.join(tmp, f'{k:02}.wav')
        af = TRIM + (f",rubberband=tempo={it['speed']}:formant=preserved:pitchq=quality:transients=smooth" if it['speed'] != 1 else '') + ',' + POL + f",volume={GAIN.get(it['voice'],0)}dB"
        run('ffmpeg', '-y', '-v', 'error', '-i', os.path.join(RAW, it['voice'], it['file']), '-af', af, '-ar', str(SR), '-ac', '1', '-c:a', 'pcm_s16le', o)
        s = read(o); ph = phrases(s)
        if not ph: ph = [(0, len(s) / SR)]
        # merge phrases to the number the spec expects (sentence groups), keep the longest pauses as cut points
        raw = [(round(a,2), round(b,2)) for a, b in ph]
        if 'keep' in it:  # explicit: indices of raw boundaries to keep as phrase cuts
            cuts = it['keep']; grp = []; st = 0
            for c in cuts + [len(ph) - 1]: grp.append((ph[st][0], ph[c][1])); st = c + 1
            ph = grp
        print(it['id'], 'raw', raw)
        want = None if 'keep' in it else it.get('phrases')
        while want and len(ph) > want:
            gaps = [ph[i+1][0] - ph[i][1] for i in range(len(ph) - 1)]; i = gaps.index(min(gaps)); ph[i:i+2] = [(ph[i][0], ph[i+1][1])]
        gaps_after = it.get('gaps', [])
        t += it.get('before', 0)
        rec = {'id': it['id'], 'who': it['who'], 'text': it['text'], 'phrases': []}
        prev_end_src = 0
        for j, (a, b) in enumerate(ph):
            a2 = max(prev_end_src, a - 0.03); b2 = min(len(s) / SR, b + 0.05) if j == len(ph) - 1 else b + 0.03
            if j > 0: t += max(0.06, a - ph[j-1][1] - 0.06) * it.get('pause_keep', 0.6) + (gaps_after[j-1] if j - 1 < len(gaps_after) else 0)
            seg = s[int(a2 * SR):int(b2 * SR)]
            stems.setdefault(it['who'], []).append((t, seg))
            rec['phrases'].append({'start': round(t, 3), 'end': round(t + len(seg) / SR, 3)})
            t += len(seg) / SR; prev_end_src = b2
        rec['start'] = rec['phrases'][0]['start']; rec['end'] = rec['phrases'][-1]['end']
        t += it.get('after', 0.25); items.append(rec)
    total = t + spec.get('tail', 1.5); N = int(total * SR); frames = int(math.ceil(total * FPS))
    mouths = {}; mix = array.array('h', [0]) * N
    for who, segs in stems.items():
        buf = array.array('h', [0]) * N
        for st, seg in segs:
            i0 = int(st * SR)
            for i, x in enumerate(seg):
                if i0 + i < N: buf[i0 + i] = x
        stem = 'voice' if who == 'Narator' else 'dialogue_' + who
        write(os.path.join(out_dir, f'stem_{stem}.wav'), buf)
        if who != 'Narator':
            e = envelope(buf, 0, frames); m = max(e) or 1; mouths[who] = [round(min(1, v / m * 1.6), 3) for v in e]
    json.dump({'total': round(total, 3), 'frames': frames, 'lines': items, 'mouth': mouths}, open(os.path.join(out_dir, 'timing.json'), 'w'), ensure_ascii=False, indent=1)
    print('total', round(total, 2), 's,', frames, 'frames')
    for r in items: print(r['id'], r['who'], [(p['start'], p['end']) for p in r['phrases']])

if __name__ == '__main__': build(sys.argv[1], sys.argv[2])
