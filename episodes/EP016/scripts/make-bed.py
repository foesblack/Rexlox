"""EP016 ambience + SFX bed, synthesised locally (no samples, no AI audio).

Writes public/bed.wav (48 kHz stereo, same length as the narration).
The bed is ducked under the narration and kept well below it:
bed RMS about -36 dBFS, SFX peaks at most -16 dBFS, narration RMS -17 dBFS.
narasi.mp3 is only READ (decoded to measure where speech is), never changed.

Run from the episode folder: python3 scripts/make-bed.py
"""
import subprocess
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(16)

# narration envelope (read only)
raw = subprocess.run(
    ['ffmpeg', '-v', 'error', '-i', 'public/narasi.mp3', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
    capture_output=True, check=True,
).stdout
nar = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
N = int(round(72.3 * SR))
nar = np.pad(nar, (0, max(0, N - len(nar))))[:N]
L = np.zeros(N)
R = np.zeros(N)


def sec(t):
    return int(t * SR)


def lp(x, a):
    """one-pole low-pass, a in (0,1): smaller = darker"""
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc)
        y[i] = acc
    return y


def lp_fast(x, cutoff):
    """FFT low-pass (brick wall with soft edge) for long noise beds"""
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
    """trapezoid envelope: a samples in, b samples out"""
    e = np.ones(n)
    if a:
        e[:a] = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a))
    if b:
        e[-b:] = 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, b))
    return e


def add(t0, sig, gain=1.0, pan=0.0):
    i = sec(t0)
    j = min(N, i + len(sig))
    if j <= i:
        return
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt(0.5 * (1 - pan))
    R[i:j] += s * np.sqrt(0.5 * (1 + pan))


def db(x):
    return 10 ** (x / 20)


def region(t0, t1, make, gain, fin=0.6, fout=0.6, pan=0.0):
    n = sec(t1) - sec(t0)
    s = make(n) * fade(n, sec(fin), sec(fout))
    s = s / (np.sqrt((s ** 2).mean()) + 1e-9)
    add(t0, s, db(gain), pan)


t = lambda n: np.arange(n) / SR  # noqa: E731

# --- ambiences -------------------------------------------------------------
# home room tone (0 - 8.1): dark hum + soft clock tick
region(0, 8.25, lambda n: lp_fast(rng.standard_normal(n), 300) + 0.3 * np.sin(2 * np.pi * 60 * t(n)), -40, 0.3, 0.3)
for k in np.arange(0.5, 8.0, 1.0):
    tick = rng.standard_normal(sec(0.012)) * fade(sec(0.012), 0, sec(0.011))
    add(k, bp_fast(np.pad(tick, (0, 600)), 1800, 5000), db(-34), 0.4)

# plaza crowd murmur (8.1 - 42.3): band-limited noise with slow swells
def murmur(n):
    base = bp_fast(rng.standard_normal(n), 250, 1600)
    swell = 0.7 + 0.3 * np.sin(2 * np.pi * 0.23 * t(n)) * np.sin(2 * np.pi * 0.07 * t(n) + 1)
    return base * swell


region(8.1, 42.4, murmur, -38, 0.4, 0.5, -0.2)
region(8.1, 42.4, lambda n: lp_fast(rng.standard_normal(n), 900), -44, 0.4, 0.5, 0.3)  # air

# day 4 tension (42.3 - 55.8): low drone with beating
def drone(n):
    x = t(n)
    return np.sin(2 * np.pi * 55 * x) + 0.6 * np.sin(2 * np.pi * 55.8 * x) + 0.4 * np.sin(2 * np.pi * 82.4 * x)


region(42.3, 55.9, drone, -34, 0.3, 1.2)
region(45.6, 49.1, murmur, -36, 0.2, 0.6, 0.1)  # panic crowd

# warm plaza again (55.8 - 61.3)
region(55.8, 61.4, murmur, -41, 0.8, 0.5, -0.2)

# night (61.3 - end): crickets + quiet air
def crickets(n):
    x = t(n)
    chirp = np.sin(2 * np.pi * 4300 * x) * (np.sin(2 * np.pi * 28 * x) > 0.2)
    gate = (np.sin(2 * np.pi * 1.1 * x) > 0.3).astype(float)
    gate = np.convolve(gate, np.ones(400) / 400, 'same')
    return chirp * gate + 0.4 * lp_fast(rng.standard_normal(n), 500)


region(61.3, 72.3, crickets, -42, 0.8, 0.6, 0.3)

# --- spot effects -----------------------------------------------------------
def whoosh(dur, f0, f1):
    n = sec(dur)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    seg = 1024
    for i in range(0, n, seg):
        c = f0 + (f1 - f0) * (i / n)
        out[i:i + seg] = bp_fast(x[i:i + seg + 0], c * 0.6, c * 1.6)[: len(out[i:i + seg])]
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return out * e / (np.abs(out).max() + 1e-9)


def ding(f, dur=0.5):
    x = t(sec(dur))
    s = np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * f * 2.76 * x) + 0.2 * np.sin(2 * np.pi * f * 5.4 * x)
    return s * np.exp(-x * 9) / 1.6


def bell(f, dur=2.4):
    x = t(sec(dur))
    s = np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 2.0 * x) + 0.25 * np.sin(2 * np.pi * f * 3.01 * x)
    return s * np.exp(-x * 2.2) * fade(len(x), 200, 0) / 1.75


def pop(f=600, dur=0.09):
    x = t(sec(dur))
    return np.sin(2 * np.pi * (f + 900 * np.exp(-x * 40)) * x) * np.exp(-x * 45)


def buzz(dur):
    x = t(sec(dur))
    s = np.sign(np.sin(2 * np.pi * 110 * x)) * 0.6 + rng.standard_normal(len(x)) * 0.4
    s *= (np.sin(2 * np.pi * 13 * x) > -0.2)
    s = lp(s, 0.25)
    return s * fade(len(x), 200, 600) / (np.abs(s).max() + 1e-9)


# hook: laptop "pop" + whoosh into Roblox at the flash
add(0.15, pop(700), db(-24), 0.2)
add(7.75, whoosh(0.7, 400, 4000), db(-18))
# rule announcement ding (day 1)
add(8.2, ding(880, 0.8), db(-22))
# day titles: soft swish each
for tt in (3.62, 15.68, 25.97, 42.32):
    add(tt, whoosh(0.45, 1500, 600), db(-24), -0.3)
# sweaters popping onto avatars (day 2, ~17.4 - 18.6)
for k, tt in enumerate(np.linspace(17.4, 18.6, 9)):
    add(tt, pop(500 + 60 * k), db(-28), float(rng.uniform(-0.7, 0.7)))
# coin rain (27.9 - 31.4)
for tt in np.sort(rng.uniform(27.9, 31.3, 26)):
    add(tt, ding(float(rng.choice([1320, 1568, 1760, 1980])), 0.35), db(-29 - rng.uniform(0, 5)), float(rng.uniform(-0.8, 0.8)))
# cheer swell (31.3 - 38.8)
region(31.3, 38.9, lambda n: bp_fast(rng.standard_normal(n), 500, 3500) * (0.8 + 0.2 * np.sin(2 * np.pi * 3 * t(n))), -33, 0.5, 1.4, 0.0)
# hacker attack: glitch buzzes
for tt, d in ((43.4, 0.35), (44.1, 0.25), (44.7, 0.5), (45.5, 0.3)):
    add(tt, buzz(d), db(-27), float(rng.uniform(-0.5, 0.5)))
# Nenek's question cuts through: a soft bell
add(49.1, bell(660, 2.0), db(-30))
# plate of rendang arrives
add(56.4, ding(1046, 0.9), db(-25), 0.2)
# eight o'clock chime
for k, tt in enumerate((61.4, 62.15, 62.9)):
    add(tt, bell(523.25 if k < 2 else 392.0, 2.6), db(-27))
# "YAAAH" groan: falling whoosh
add(65.55, whoosh(0.9, 1200, 250), db(-27))
# comment panel pop
add(68.6, pop(900), db(-24), 0.3)

# --- duck under the narration and limit ---------------------------------------
env = np.abs(nar)
k = sec(0.08)
env = np.convolve(env, np.ones(k) / k, 'same')
speech = np.clip((env - 0.01) / 0.03, 0, 1)
speech = np.convolve(speech, np.ones(sec(0.25)) / sec(0.25), 'same')
duck = 1 - 0.45 * speech  # about -5 dB while someone talks
L *= duck
R *= duck
peak = max(np.abs(L).max(), np.abs(R).max())
lim = db(-14)
if peak > lim:
    L *= lim / peak
    R *= lim / peak

st = np.stack([L, R], 1)
pcm = (np.clip(st, -1, 1) * 32767).astype('<i2')
with wave.open('public/bed.wav', 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
rms = 20 * np.log10(np.sqrt((st ** 2).mean()))
print(f'bed.wav {N / SR:.2f}s  peak {20 * np.log10(max(np.abs(st).max(), 1e-9)):.1f} dBFS  rms {rms:.1f} dBFS')
