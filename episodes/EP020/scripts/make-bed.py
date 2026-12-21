"""EP020 ambience + SFX bed (music off by default), synthesised in code (no samples, no AI audio).

Owner's rule: ElevenLabs only makes the narration; music and SFX are made here.
Writes public/bed.wav (48 kHz stereo, same length as the narration).
The bed is ducked under the narration and kept below it (music RMS about -30 dBFS
before ducking, about 6 dB lower while someone speaks; SFX peaks at most -16 dBFS;
narration RMS about -17 dBFS). narasi.mp3 is only READ (to find where speech is).

Sections follow the script (times from narasi.srt / world.ts):
  0.0  - 22.6  curious, bouncy (A minor): the waving town, the giant, people vanish
  22.6 - 32.2  tense pulse: more vanish, Pak RT blames, Rexlox begs
  32.2 - 40.5  suspense: seven o'clock, Nenek turns, "he is CALLING" (swell at 39.3)
  40.5 - 45.8  wonder (F major): up into the fog, baking bread
  45.8 - 52.8  music box (warm flashback)
  52.8 - 60.2  lonely, lost in the fog (slow minor pad)
  60.2 - 63.3  warm resolve (Nenek and Si Pelambai)
  63.3 - end   happy (C major, kick + claps): breakfast, the final wave

Run from the episode folder: python3 scripts/make-bed.py
"""
import subprocess
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(17)

# narration (read only)
raw = subprocess.run(
    ['ffmpeg', '-v', 'error', '-i', 'public/narasi.mp3', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
    capture_output=True, check=True,
).stdout
nar = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
N = len(nar)
END = N / SR
L = np.zeros(N)
R = np.zeros(N)
ML = np.zeros(N)  # music bus (ducked harder than the SFX)
MR = np.zeros(N)


def sec(t):
    return int(round(t * SR))


def tt(n):
    return np.arange(n) / SR


def lp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def bp_fast(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / hi) ** 4) * (1 - 1 / (1 + (f / lo) ** 4))
    return np.fft.irfft(X, len(x))


def fade(n, a, b):
    e = np.ones(n)
    a, b = min(a, n), min(b, n)
    if a:
        e[:a] = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a))
    if b:
        e[-b:] = np.minimum(e[-b:], 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, b)))
    return e


def db(x):
    return 10 ** (x / 20)


def add(t0, sig, gain=1.0, pan=0.0, music=False):
    i = sec(t0)
    if i >= N:
        return
    j = min(N, i + len(sig))
    s = sig[: j - i] * gain
    bl, br = (ML, MR) if music else (L, R)
    bl[i:j] += s * np.sqrt(0.5 * (1 - pan))
    br[i:j] += s * np.sqrt(0.5 * (1 + pan))


def region(t0, t1, make, gain, fin=0.6, fout=0.6, pan=0.0, music=False):
    n = sec(t1) - sec(t0)
    s = make(n)
    s = s / (np.sqrt((s ** 2).mean()) + 1e-9) * fade(n, sec(fin), sec(fout))
    add(t0, s, db(gain), pan, music)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- instruments
def marimba(f, dur=0.6):
    x = tt(sec(dur))
    s = np.sin(2 * np.pi * f * x) + 0.35 * np.sin(2 * np.pi * f * 3.93 * x) * np.exp(-x * 30)
    return s * np.exp(-x * 7.5) * fade(len(x), 60, 300)


def pluck(f, dur=0.45):
    """pizzicato-like: bright attack, quick decay"""
    x = tt(sec(dur))
    s = sum(np.sin(2 * np.pi * f * k * x) * np.exp(-x * (10 + 9 * k)) / k for k in range(1, 6))
    return s * fade(len(x), 30, 200)


def bass(f, dur=0.5):
    x = tt(sec(dur))
    s = np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * 2 * f * x)
    return s * np.exp(-x * 4.5) * fade(len(x), 120, 400)


def musicbox(f, dur=1.4):
    x = tt(sec(dur))
    s = np.sin(2 * np.pi * f * x) + 0.25 * np.sin(2 * np.pi * f * 4.0 * x) * np.exp(-x * 6)
    return s * np.exp(-x * 2.6) * fade(len(x), 40, 400)


def pad(freqs, n, bright=900.0):
    """soft detuned saw chord, low-passed"""
    x = tt(n)
    s = np.zeros(n)
    for f in freqs:
        for d in (-0.35, 0.0, 0.4):
            ph = (f + d) * x
            s += 2 * (ph - np.floor(ph + 0.5))
    return lp_fast(s, bright)


def kick():
    x = tt(sec(0.28))
    f = 48 + 90 * np.exp(-x * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 14)


def shaker():
    n = sec(0.06)
    return bp_fast(np.pad(rng.standard_normal(n), (0, 300)), 5000, 11000)[: n + 300] * np.pad(fade(n, 40, n - 40), (0, 300))


def clap():
    n = sec(0.16)
    x = tt(n)
    burst = sum(np.exp(-np.maximum(x - k * 0.011, 0) * 60) * (x >= k * 0.011) for k in range(3))
    return bp_fast(rng.standard_normal(n), 900, 4000) * burst / 2


def tick():
    n = sec(0.02)
    return bp_fast(np.pad(rng.standard_normal(n) * fade(n, 0, n - 10), (0, 400)), 2500, 7000)


# ---------------------------------------------------------------- sfx
def whoosh(dur, f0, f1):
    n = sec(dur)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    seg = 2048
    for i in range(0, n, seg):
        c = f0 + (f1 - f0) * (i / n)
        blk = x[i:i + seg]
        out[i:i + len(blk)] = bp_fast(blk, c * 0.6, c * 1.6)
    out = lp_fast(out, 6000)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return out * e / (np.abs(out).max() + 1e-9)


def ding(f, dur=0.5):
    x = tt(sec(dur))
    s = np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * f * 2.76 * x) + 0.2 * np.sin(2 * np.pi * f * 5.4 * x)
    return s * np.exp(-x * 9) * fade(len(x), 20, 200) / 1.6


def bell(f, dur=2.4):
    x = tt(sec(dur))
    s = np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 2.0 * x) + 0.25 * np.sin(2 * np.pi * f * 3.01 * x)
    return s * np.exp(-x * 2.0) * fade(len(x), 200, 2000) / 1.75


def poof(dur=0.55):
    """soft puff: noise burst falling in pitch + a little pop"""
    n = sec(dur)
    x = tt(n)
    noise = rng.standard_normal(n)
    lo = bp_fast(noise, 200, 2600) * np.exp(-x * 9)
    pop = np.sin(2 * np.pi * (300 + 700 * np.exp(-x * 30)) * x) * np.exp(-x * 25) * 0.8
    s = lo + pop
    return s * fade(n, 30, 800) / (np.abs(s).max() + 1e-9)


def boom(dur=1.6):
    x = tt(sec(dur))
    f = 38 + 50 * np.exp(-x * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 2.6) + lp_fast(rng.standard_normal(len(x)), 180) * 0.3 * np.exp(-x * 4)
    return s * fade(len(x), 80, 3000) / (np.abs(s).max() + 1e-9)


def shimmer(dur, f0, f1):
    n = sec(dur)
    x = tt(n)
    f = f0 * (f1 / f0) ** (x / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3.01 * ph)
    s *= 0.6 + 0.4 * np.sin(2 * np.pi * 9 * x)
    return s * np.sin(np.linspace(0, np.pi, n)) / 1.8


def thud():
    x = tt(sec(0.25))
    s = np.sin(2 * np.pi * (90 + 60 * np.exp(-x * 30)) * x) * np.exp(-x * 18) + lp_fast(rng.standard_normal(len(x)), 700) * 0.3 * np.exp(-x * 25)
    return s / (np.abs(s).max() + 1e-9)


def creak(dur=0.5):
    n = sec(dur)
    x = tt(n)
    f = 180 + 120 * np.sin(np.pi * x / dur)
    pulses = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.97).astype(float)
    s = bp_fast(pulses + 0.1 * rng.standard_normal(n), 400, 2500)
    return s * fade(n, 400, 1500) / (np.abs(s).max() + 1e-9)


def chirp():
    """a bird: two quick falling sine chirps"""
    n = sec(0.22)
    x = tt(n)
    out = np.zeros(n)
    for st, f0 in ((0.0, 4200), (0.11, 3800)):
        m = (x >= st) & (x < st + 0.08)
        y = x[m] - st
        out[m] += np.sin(2 * np.pi * (f0 * y - 9000 * y * y)) * np.sin(np.pi * y / 0.08)
    return out


def crackle(t0, t1, gain):
    for t in np.sort(rng.uniform(t0, t1, int((t1 - t0) * 14))):
        n = sec(0.008)
        c = bp_fast(np.pad(rng.standard_normal(n), (0, 300)), 1500, 7000)
        add(t, c, db(gain - rng.uniform(0, 8)), float(rng.uniform(-0.6, -0.2)))


# ---------------------------------------------------------------- music
BEAT = 0.5  # 120 bpm


def section_curious(t0, t1, gain=-27.0):
    """bouncy A minor: Am F G Em (2 s each), plucks + bass + shaker"""
    prog = [(57, [57, 60, 64]), (53, [53, 57, 60]), (55, [55, 59, 62]), (52, [52, 55, 59])]
    pat = [0, 2, 1, 2, 0, 2, 1, 2]
    t = t0
    bar = 0
    while t < t1 - 0.05:
        root, ch = prog[bar % 4]
        for k in range(8):  # eighth notes over the 4-beat bar
            s = t + k * BEAT / 2
            if s >= t1 - 0.05:
                break
            note = ch[pat[k]] + (12 if k in (3, 7) else 0)
            add(s, pluck(hz(note + 12), 0.35), db(gain - 2), 0.25 * (1 if k % 2 else -1), True)
        for b in (0, 2):  # bass on beats 1 and 3
            s = t + b * BEAT
            if s < t1 - 0.05:
                add(s, bass(hz(root - 12), 0.7), db(gain + 2), 0.0, True)
        for k in range(8):
            s = t + k * BEAT / 2
            if s < t1 - 0.05 and k % 2:
                add(s, shaker(), db(gain - 8), 0.4, True)
        t += 4 * BEAT
        bar += 1


def section_tense(t0, t1, gain=-32.0):
    """low pulse on every beat + dark pad, Am / Bb"""
    def drone(n):
        return pad([hz(45), hz(52), hz(57)], n, 500) + 0.6 * pad([hz(46)], n, 400) * (np.arange(n) > n // 2)
    region(t0, t1, drone, gain - 2, 0.4, 0.5, music=True)
    t = t0
    while t < t1 - 0.1:
        add(t, bass(hz(33), 0.4), db(gain + 1), 0.0, True)
        add(t + BEAT / 2, tick(), db(gain - 4), -0.3, True)
        t += BEAT


def section_suspense(t0, t1, swell_at, gain=-31.0):
    """clock ticks + rising pad, then a swell"""
    t = t0
    while t < t1:
        add(t, tick(), db(gain - 2), 0.3 if int((t - t0) / BEAT) % 2 else -0.3, True)
        t += BEAT
    n = sec(t1) - sec(t0)

    def rise(n):
        x = np.arange(n) / n
        return pad([hz(57), hz(60), hz(64)], n, 400) * (0.3 + 0.7 * x ** 2)
    region(t0, t1, rise, gain, 0.8, 0.4, music=True)
    add(swell_at, boom(2.0), db(-25))
    add(swell_at, shimmer(1.4, 600, 1800), db(-27))


def section_wonder(t0, t1, gain=-29.0):
    """F major lydian: F C/E Dm Bb, marimba arpeggios + soft pad"""
    prog = [[53, 57, 60, 64], [52, 55, 60, 64], [50, 53, 57, 62], [46, 50, 53, 57]]
    t = t0
    bar = 0
    while t < t1 - 0.05:
        ch = prog[bar % 4]
        for k in range(8):
            s = t + k * BEAT / 2
            if s >= t1 - 0.05:
                break
            add(s, marimba(hz(ch[k % 4] + 12), 0.7), db(gain - 1), 0.3 * np.sin(k), True)
        add(t, bass(hz(ch[0] - 12), 1.4), db(gain + 1), 0.0, True)
        t += 4 * BEAT
        bar += 1
    region(t0, t1, lambda n: pad([hz(65), hz(69), hz(72)], n, 1100), gain - 5, 0.8, 0.5, music=True)


def section_musicbox(t0, t1, gain=-28.0):
    """warm flashback: music-box tune over a soft pad (C major, 0.4 s steps)"""
    tune = [72, 76, 79, 76, 77, 74, 72, None, 71, 74, 77, 74, 76, 72, 67, None]
    t = t0 + 0.15
    i = 0
    while t < t1 - 0.3:
        m = tune[i % len(tune)]
        if m is not None:
            add(t, musicbox(hz(m + 12), 1.6), db(gain), 0.2 * np.sin(i), True)
        t += 0.4
        i += 1
    chords = [[60, 64, 67], [65, 69, 72], [62, 65, 69], [59, 62, 67]]
    t = t0
    k = 0
    while t < t1 - 0.2:
        d = min(1.6, t1 - t)
        region(t, t + d, lambda n, c=chords[k % 4]: pad([hz(m) for m in c], n, 700), gain - 6, 0.3, 0.4, music=True)
        t += 1.6
        k += 1


def section_lonely(t0, t1, gain=-31.0):
    """slow minor pad (Am F Dm E), single notes"""
    chords = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]
    t = t0
    k = 0
    while t < t1 - 0.3:
        d = min(2.0, t1 - t)
        region(t, t + d, lambda n, c=chords[k % 4]: pad([hz(m) for m in c], n, 600), gain, 0.5, 0.6, music=True)
        add(t + 0.1, musicbox(hz(chords[k % 4][2] + 12), 1.8), db(gain - 2), 0.2, True)
        t += 2.0
        k += 1


def section_warm(t0, t1, gain=-29.0):
    region(t0, t1, lambda n: pad([hz(48), hz(55), hz(64), hz(67)], n, 1000), gain, 0.6, 0.5, music=True)
    for k, m in enumerate([72, 76, 79, 84]):
        add(t0 + 0.3 + k * 0.55, musicbox(hz(m), 1.8), db(gain - 1), 0.2 * (k - 1.5), True)


def section_happy(t0, t1, gain=-25.5, drums_from=None):
    """C major: C G Am F, marimba 8ths + melody + kick/claps"""
    prog = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]
    mel = [76, None, 79, 77, 76, None, 74, 72, 74, None, 76, 74, 72, None, None, None]
    pat = [0, 1, 2, 1, 0, 1, 2, 1]
    t = t0
    bar = 0
    step = 0
    while t < t1 - 0.05:
        root, ch = prog[bar % 4]
        for k in range(8):
            s = t + k * BEAT / 2
            if s >= t1 - 0.05:
                break
            add(s, marimba(hz(ch[pat[k]] + 12), 0.5), db(gain - 3), 0.3 * (1 if k % 2 else -1), True)
            m = mel[step % len(mel)]
            if m is not None and s >= t0 + 2 * BEAT:
                add(s, pluck(hz(m + 12), 0.5), db(gain - 4), -0.1, True)
            step += 1
            if drums_from is not None and s >= drums_from:
                if k % 2 == 0:
                    add(s, kick(), db(gain + 1), 0.0, True)
                if k in (2, 6):
                    add(s, clap(), db(gain - 4), 0.1, True)
                add(s + BEAT / 4, shaker(), db(gain - 10), 0.4, True)
        add(t, bass(hz(root), 1.2), db(gain + 1), 0.0, True)
        t += 4 * BEAT
        bar += 1



# ---------------------------------------------------------------- EP018 (no music: SFX + ambience only)
def birds(t0, t1, rate, gain, pan=0.0):
    for t in np.sort(rng.uniform(t0, t1, int((t1 - t0) * rate))):
        add(t, chirp(), db(gain - rng.uniform(0, 6)), float(np.clip(pan + rng.uniform(-0.6, 0.6), -1, 1)))


def air(n):
    return lp_fast(rng.standard_normal(n), 700)


def kids(n):
    """distant schoolyard murmur"""
    x = tt(n)
    v = bp_fast(rng.standard_normal(n), 300, 2200)
    return v * (0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 0.9 * x) * np.sin(2 * np.pi * 0.37 * x + 1)))


def burp(dur=0.7, f0=95.0):
    n = sec(dur)
    x = tt(n)
    f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 7 * x)) * (1 - 0.3 * x / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    v = np.sign(np.sin(ph)) * 0.6 + np.sin(2 * ph) * 0.4
    v = bp_fast(v + 0.2 * rng.standard_normal(n), 120, 900)
    env = np.minimum(1, x / 0.03) * np.exp(-1.6 * x / dur) * (0.7 + 0.3 * np.sin(2 * np.pi * 11 * x) ** 2)
    return v * env


def splash():
    n = sec(0.45)
    x = tt(n)
    return bp_fast(rng.standard_normal(n), 600, 5000) * np.exp(-x * 9) + 0.5 * np.sin(2 * np.pi * 180 * x) * np.exp(-x * 25)


def splat():
    n = sec(0.35)
    x = tt(n)
    return lp_fast(rng.standard_normal(n), 900) * np.exp(-x * 12) + 0.6 * np.sin(2 * np.pi * (220 - 300 * x) * x) * np.exp(-x * 14)


def school_bell(dur=1.4):
    n = sec(dur)
    x = tt(n)
    trem = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 18 * x))
    v = sum(np.sin(2 * np.pi * f * x) * a for f, a in ((1250, 1), (2710, 0.5), (3900, 0.25)))
    return v * trem * fade(n, sec(0.01), sec(0.3))


# ---------------------------------------------------------------- EP020 events
def scrape(n):
    x = tt(n)
    return lp_fast(rng.standard_normal(n), 600) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * x) ** 2)
def tape(n):
    x = tt(n)
    return bp_fast(rng.standard_normal(n), 1800, 6000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.5 * x)))
def crickets(n):
    x = tt(n)
    v = np.sin(2 * np.pi * 4400 * x) * (np.sin(2 * np.pi * 30 * x) > 0.3) * (np.sin(2 * np.pi * 0.8 * x) > 0)
    return v * 0.5
def snore(n, f=70.0, rate=0.76):
    """inhale rattle once per cycle (rate Hz)"""
    x = tt(n)
    ph = (x * rate) % 1.0
    env = np.clip(np.sin(np.pi * np.clip(ph / 0.55, 0, 1)), 0, 1) ** 1.5
    buzz = np.sign(np.sin(2 * np.pi * f * x)) * 0.5 + 0.5 * rng.standard_normal(n)
    return lp_fast(buzz, 700) * env
def rumble(n):
    x = tt(n)
    return lp_fast(rng.standard_normal(n), 160) * np.abs(np.sin(2 * np.pi * 3 * x))
def crunch(n):
    x = tt(n)
    return bp_fast(rng.standard_normal(n), 1500, 6000) * (np.sin(2 * np.pi * 5 * x) > 0.6)
def steps(t0, t1, every, gain):
    t = t0
    while t < t1:
        add(t, thud(), db(gain - rng.uniform(0, 3)))
        t += every

DAY = [(0.0, 20.4), (26.2, 43.78)]
NIGHT = [(20.4, 26.2), (43.78, END)]
region(0.0, END, air, -47, 0.3, 0.3)
for a, b in DAY:
    birds(a + 0.2, b, 0.45, -36)
for a, b in NIGHT:
    region(a, b, crickets, -46, 0.4, 0.4, -0.3)
add(0.15, whoosh(0.7, 300, 2000), db(-26))
region(0.1, 1.3, scrape, -39, 0.1, 0.2, 0.4)       # suitcase wheels
add(1.5, ding(880, 0.35), db(-31))                   # Nenek waves
steps(2.4, 3.6, 0.32, -36)                           # Adik walks in
add(4.0, boom(0.6), db(-29))                         # KAMAR KAMU
region(5.3, 7.0, tape, -34, 0.05, 0.1)               # tape line
add(7.3, ding(659, 0.3), db(-31))
add(8.03, ding(784, 0.3), db(-31))
add(10.44, ding(1046.5, 0.35), db(-29))              # the rule
region(13.05, 13.85, scrape, -32, 0.1, 0.1)          # bed pushed
add(13.85, thud(), db(-27))
add(14.3, whoosh(0.4, 400, 1400), db(-30))
add(16.5, thud(), db(-33))                           # foot
add(17.95, thud(), db(-31))                          # legs
add(19.25, boom(0.6), db(-29))                       # ALL of Adik
region(21.4, 24.55, snore, -31, 0.2, 0.3)            # NGOROK
region(22.85, 24.55, rumble, -32, 0.2, 0.2)          # the bed shakes and walks
add(24.58, whoosh(0.6, 1200, 300), db(-30))
add(25.75, ding(1318.5, 0.4), db(-28))               # LORONG
region(27.2, 29.3, crunch, -37, 0.1, 0.2, 0.2)       # snacks
for i in range(12):
    add(30.31 + i * (1.99 / 11), thud(), db(-33 - (i % 2) * 3))  # cardboard boxes
add(33.59, ding(1046.5, 0.4), db(-28))               # selesai
add(36.42, whoosh(0.5, 300, 1100), db(-29))          # TEROWONGAN
add(38.55, shimmer(0.8, 500, 1200), db(-31))
add(41.1, creak(0.5), db(-31), 0.3)                  # into the closet
add(43.02, ding(880, 0.4), db(-29))
add(45.0, creak(0.7), db(-29), 0.3)                  # closet door opens
steps(46.45, 47.8, 0.34, -37)
add(52.81, ding(784, 0.35), db(-31))                 # sini
region(55.5, 58.3, lambda n: snore(n, 90, 0.7), -40, 0.4, 0.3)
region(58.3, 59.9, lambda n: snore(n, 120, 0.76), -34, 0.2, 0.1)   # the cat
region(59.9, 61.6, lambda n: snore(n, 60, 0.76), -28, 0.05, 0.5)   # LOUD
add(59.96, boom(0.5), db(-31))
add(61.63, ding(2093, 0.3), db(-28), 0.3)            # comments panel

# ---------------------------------------------------------------- duck + mix
env = np.abs(nar)
k = sec(0.08)
env = np.convolve(env, np.ones(k) / k, 'same')
speech = np.clip((env - 0.01) / 0.03, 0, 1)
speech = np.convolve(speech, np.ones(sec(0.25)) / sec(0.25), 'same')
# Owner (19 Dec 2026): no music bed. Rexlox uses no-copyright music, added separately.
# Only ambience + SFX stay. Set REXLOX_BED_MUSIC=1 to hear the synthesised music again.
import os
MUSIC = db(10.0) if os.environ.get('REXLOX_BED_MUSIC') == '1' else 0.0
SFX = db(3.0)
L = SFX * L * (1 - 0.4 * speech) + MUSIC * ML * (1 - 0.5 * speech)  # music about -6 dB while speech
R = SFX * R * (1 - 0.4 * speech) + MUSIC * MR * (1 - 0.5 * speech)
L *= fade(N, 0, sec(0.3))
R *= fade(N, 0, sec(0.3))
peak = max(np.abs(L).max(), np.abs(R).max())
lim = db(-14)
# soft limiter: only the loudest transients are squeezed, the level of the rest stays
L = np.where(np.abs(L) > 0.5 * lim, np.sign(L) * (0.5 * lim + 0.5 * lim * np.tanh((np.abs(L) - 0.5 * lim) / (0.5 * lim))), L)
R = np.where(np.abs(R) > 0.5 * lim, np.sign(R) * (0.5 * lim + 0.5 * lim * np.tanh((np.abs(R) - 0.5 * lim) / (0.5 * lim))), R)

st = np.stack([L, R], 1)
pcm = (np.clip(st, -1, 1) * 32767).astype('<i2')
with wave.open('public/bed.wav', 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
rms = 20 * np.log10(np.sqrt((st ** 2).mean()))
print(f'bed.wav {N / SR:.2f}s  peak {20 * np.log10(max(np.abs(st).max(), 1e-9)):.1f} dBFS  rms {rms:.1f} dBFS  (pre-limit peak {20 * np.log10(peak):.1f})')
