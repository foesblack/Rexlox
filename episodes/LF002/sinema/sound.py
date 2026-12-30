"""REXLOX Cinematic Sound Director: SFX + BGM synthesis and the stem mix.
Every sound is synthesised in code (no downloaded or AI audio) and placed on the
exact physical event of the timeline. Stems: voice, dialogue, foley, ambience,
combat, supernatural, cinematic, bgm. Mix: music ducks under the voice, SFX stay
below the narration, silence is used for contrast."""
import numpy as np, wave, json, os

SR = 48000
rng = np.random.default_rng(7)

def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.2, curve=4.0):
    """attack/decay envelope over n samples"""
    x = np.arange(n) / SR; e = np.minimum(1, x / max(a, 1e-4)) * np.exp(-np.maximum(0, x - a) * curve / max(r, 1e-4))
    return e
def lp(x, fc):
    """one-pole low-pass (fc may be an array)"""
    if np.isscalar(fc):
        from scipy.signal import lfilter
        a = 1 - np.exp(-2 * np.pi * fc / SR); return lfilter([a], [1, a - 1], x)
    fc = np.broadcast_to(fc, x.shape); y = np.zeros_like(x); s = 0.0
    a = 1 - np.exp(-2 * np.pi * fc / SR)
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
def hp(x, fc): return x - lp(x, fc)
def noise(d): return rng.standard_normal(int(d * SR))
def bp(x, lo, hi): return lp(hp(x, lo), hi)

# ---------------- sound sources ----------------
def zap(d=0.35, bright=1.0):
    """small lightning bolt: crackling buzz + sharp snap"""
    n = int(d * SR); x = noise(d)
    crack = (rng.random(n) < 0.02 * bright) * rng.standard_normal(n) * 6
    buzz = np.sign(np.sin(2 * np.pi * (180 + 60 * rng.random()) * t_(d))) * 0.25
    y = hp(x * 0.5 + crack, 900) + buzz * env(n, 0.002, d * 0.6, 3)
    return y * env(n, 0.002, d, 5)
def snap(d=0.5):
    """thunder crack (close strike)"""
    n = int(d * SR); x = noise(d)
    hi = hp(x, 2000) * env(n, 0.001, 0.05, 6)
    lo = lp(x, 300) * env(n, 0.004, d, 4) * 2.5
    return hi * 1.4 + lo
def impact(d=0.8, low=70):
    """heavy floor hit: sub thump + debris"""
    n = int(d * SR); tt = t_(d)
    sub = np.sin(2 * np.pi * (low * np.exp(-tt * 4)) * tt) * env(n, 0.002, d * 0.7, 4) * 1.4
    deb = bp(noise(d), 600, 5000) * env(n, 0.003, d * 0.5, 6) * ((rng.random(n) < 0.03) * 3 + 0.3)
    return sub + deb * 0.5
def whoosh(d=0.35, f0=400, f1=2500):
    """cloth / body swish"""
    n = int(d * SR); fc = np.linspace(f0, f1, n) * (1 - 0.6 * np.linspace(0, 1, n) ** 2)
    x = lp(hp(noise(d), 150), fc)
    return x * np.sin(np.linspace(0, np.pi, n)) ** 2 * 1.5
def step(d=0.18, hard=1.0):
    """footstep / scuff on stone"""
    n = int(d * SR); x = bp(noise(d), 200, 2500) * env(n, 0.002, 0.06, 6)
    return x * hard + np.sin(2 * np.pi * 90 * t_(d)) * env(n, 0.002, 0.05, 6) * 0.4 * hard
def gong(d=4.0):
    """arena gong: inharmonic partials, slow beat"""
    tt = t_(d); n = len(tt); y = np.zeros(n)
    for f, a, dec in [(96, 1, 1.2), (153, 0.7, 1.6), (231, 0.5, 2.0), (318, 0.35, 2.6), (447, 0.25, 3.2), (612, 0.15, 4)]:
        y += a * np.sin(2 * np.pi * f * tt * (1 + 0.004 * np.sin(2 * np.pi * 3 * tt))) * np.exp(-tt * dec)
    return y * env(n, 0.004, d, 0.0001) * 0.5 + hp(noise(d), 3000) * env(n, 0.001, 0.03, 6) * 0.3
def crowd(d, excite=None):
    """crowd murmur (many voices: band noise with syllable wobble), excite = 0..1 curve"""
    n = int(d * SR); x = bp(noise(d), 250, 2200)
    wob = 1 + 0.4 * lp(rng.standard_normal(n), 6) * 8
    e = np.ones(n) if excite is None else excite
    return x * wob * 0.35 * e
def wind(d, k):
    """wind, k = 0..1 strength per sample"""
    n = int(d * SR); fc = 200 + 900 * k + 300 * lp(rng.standard_normal(n), 0.7) * 10
    return lp(hp(noise(d), 80), np.clip(fc, 80, 4000)) * (0.15 + 1.2 * k)
def rumble(d, k):
    """thunder rolling in the cloud"""
    n = int(d * SR); return lp(noise(d), 120) * k * 3.0
def crackle(d, k):
    """continuous electric crackle (charging hands / tickling shin)"""
    n = int(d * SR); c = (rng.random(n) < 0.004) * rng.standard_normal(n) * 5
    return hp(c + noise(d) * 0.05, 1500) * k
def roar(d):
    """the giant bolt: tearing roar + sizzle"""
    n = int(d * SR); x = lp(noise(d), 400) * 2 + hp(noise(d), 2500) * 0.4 * (1 + (rng.random(n) < 0.01) * 4)
    return x * np.minimum(1, t_(d) / 0.05)
def hum(d):
    """frozen bolt: high electric hum, very quiet"""
    tt = t_(d); return (np.sin(2 * np.pi * 120 * tt) * 0.3 + np.sin(2 * np.pi * 240 * tt) * 0.2 + np.sin(2 * np.pi * 1800 * tt) * 0.05) * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * tt))
def riser(d):
    """reversed swell into the freeze"""
    n = int(d * SR); x = bp(noise(d), 400, 6000) * np.linspace(0, 1, n) ** 3
    return x
def scream_hit(d=0.6):
    """sub drop used on the cut to silence"""
    tt = t_(d); return np.sin(2 * np.pi * (60 * np.exp(-tt * 2)) * tt) * env(len(tt), 0.002, d, 3) * 1.4
def chair_fall(d=0.7):
    n = int(d * SR); y = np.zeros(n)
    for k, tt in enumerate([0.0, 0.32, 0.41]):
        i = int(tt * SR); s = step(0.2, [0.6, 1.2, 0.5][k]); y[i:i + len(s)] += s[:n - i]
    return y

# ---------------- BGM (procedural score) ----------------
def bgm(total, cues):
    """low strings-like drone + taiko pulse; intensity follows cues [(t, level)], hard cut where level = 0"""
    tt = t_(total); n = len(tt)
    lev = np.interp(tt, [c[0] for c in cues], [c[1] for c in cues])
    y = np.zeros(n)
    for f, a in [(55, 1), (82.4, 0.6), (110, 0.5), (130.8, 0.3), (164.8, 0.25)]:
        y += a * np.sin(2 * np.pi * f * tt + 2 * np.sin(2 * np.pi * 0.2 * tt)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * tt + f))
    y = lp(y, 900) * 0.35
    # taiko pulse (110 bpm), only when intense
    beat = 60 / 110; pulse = np.zeros(n)
    k = 0
    while k * beat < total:
        i = int(k * beat * SR); s = np.sin(2 * np.pi * 65 * t_(0.4) * np.exp(-t_(0.4) * 6)) * env(int(0.4 * SR), 0.002, 0.3, 5)
        acc = 1.0 if k % 4 == 0 else 0.55
        pulse[i:i + len(s)] += s[:n - i] * acc
        k += 1
    pk = np.clip((lev - 0.45) / 0.55, 0, 1)
    return y * lev + pulse * 0.9 * pk

# ---------------- mixing ----------------
def place(buf, t, s, gain=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(s) < 0: return
    s = s[max(0, -i):]; i = max(0, i)
    m = min(len(s), len(buf) - i); buf[i:i + m] += s[:m] * gain
def rd(p):
    with wave.open(p) as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
def wr(p, L, R=None):
    R = L if R is None else R
    st = np.stack([L, R], 1); st = np.clip(st, -1, 1)
    with wave.open(p, 'w') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
def norm_to(x, db):
    """set RMS of the non-silent part"""
    a = np.abs(x); m = a > 1e-4
    if not m.any(): return x
    r = np.sqrt(np.mean(x[m] ** 2)); return x * (10 ** (db / 20) / (r + 1e-9))
def follower(x, att=0.01, rel=0.25):
    """envelope of the voice for ducking"""
    a = np.abs(x); e = np.zeros_like(a); s = 0.0
    ka, kr = 1 - np.exp(-1 / (att * SR)), 1 - np.exp(-1 / (rel * SR))
    for i in range(0, len(a), 48):  # 1 ms steps
        v = a[i:i + 48].max(); s += (ka if v > s else kr) * (v - s); e[i:i + 48] = s
    return e


# ---------------- shared stem bus + final mix ----------------
STEMS = ['foley', 'ambience', 'combat', 'supernatural', 'cinematic', 'bgm']
def bus(N):
    st = {k: (np.zeros(N), np.zeros(N)) for k in STEMS}
    def put(stem, t, s, g=1.0, pan=0.0):
        a = (pan + 1) * np.pi / 4
        place(st[stem][0], t, s, g * np.cos(a)); place(st[stem][1], t, s, g * np.sin(a))
    return st, put

def shimmer(d):
    """light gathering: bright detuned partials with a slow swell"""
    t = t_(d); x = sum(np.sin(2 * np.pi * f * t + i) / (i + 1) for i, f in enumerate([880, 1318, 1760, 2637, 3520]))
    return x * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t))
def fire(d, k=1.0):
    """roaring flame: low band noise + crackle"""
    x = bp(noise(d), 80, 900) * 0.8 + crackle(d, k) * 0.4
    return x * np.clip(t_(d) / 0.08, 0, 1)
def water(d):
    """geyser: bright hiss with a burst head"""
    x = bp(noise(d), 600, 7000); t = t_(d)
    return x * (0.5 + 0.5 * np.exp(-t * 3)) * np.clip(t / 0.03, 0, 1)
def creak(d=0.8):
    """wood/root tearing: low resonant squeaks + snaps"""
    t = t_(d); f = 140 + 60 * np.sin(2 * np.pi * 3 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 23 * t)))
    return lp(x, 1200) * env(len(t), 0.02, d * 0.8, 2) + snap(d) * 0.5
def clank(d=0.5):
    """metal object on stone (microphone)"""
    t = t_(d); x = sum(np.sin(2 * np.pi * f * t) for f in [1830, 2470, 3910]) * np.exp(-t * 18)
    return x * 0.5 + impact(d, 180) * 0.4
def feedback(d=1.0):
    """PA feedback squeal"""
    t = t_(d); return np.sin(2 * np.pi * (2900 + 40 * t) * t) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 3

def finish(D, name, st, N, LEV, duck_max=0.6):
    voice = rd(os.path.join(D, 'out', 'stem_voice.wav'))
    vox = np.zeros(N); vox[:min(N, len(voice))] += voice[:N]
    for f in os.listdir(os.path.join(D, 'out')):
        if f.startswith('stem_dialogue_'):
            x = rd(os.path.join(D, 'out', f)); vox[:min(N, len(x))] += x[:N]
    duck = 1 - duck_max * np.clip(follower(vox) / 0.08, 0, 1)
    mixL = vox.copy(); mixR = vox.copy()
    vr = rms_db(vox[np.abs(vox) > 1e-3])
    for k, (l, r) in st.items():
        both = np.concatenate([l, r]); act = both[np.abs(both) > 1e-4]
        if len(act) == 0: continue
        q = np.percentile(np.abs(act), 99.7) + 1e-9
        l, r = np.tanh(l / q * 0.8), np.tanh(r / q * 0.8)
        both = np.concatenate([l, r])
        g = 10 ** ((LEV[k] - rms_db(both[np.abs(both) > 1e-4])) / 20) * 10 ** ((vr + 18) / 20)
        g = min(g, 10 ** (-9 / 20) / (np.abs(both).max() + 1e-9))
        l, r = l * g, r * g
        if k in ('bgm', 'ambience'): l, r = l * duck, r * duck
        wr(os.path.join(D, 'out', f'stem_{k}.wav'), l, r)
        mixL += l; mixR += r
    mixL *= 0.84; mixR *= 0.84
    soft = lambda x: np.where(np.abs(x) < 0.75, x, np.sign(x) * (0.75 + 0.2 * np.tanh((np.abs(x) - 0.75) / 0.2)))
    pub = os.path.join(D, '..', '..', 'public', 'sinema'); os.makedirs(pub, exist_ok=True)
    wr(os.path.join(pub, name + '.wav'), soft(mixL), soft(mixR))
    print(name, 'mix ok; voice rms', round(vr, 1))
