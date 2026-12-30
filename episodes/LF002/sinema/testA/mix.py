"""TEST A sound design: places every SFX on the physical event (same timeline as
src/sinema/testA.ts), builds the stems and the final mix (public/sinema/testA.wav)."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from sound import *

D = os.path.dirname(__file__)
T = json.load(open(os.path.join(D, 'out', 'timing.json')))
L = {l['id']: l for l in T['lines']}
P = lambda i, k: (L[i]['phrases'][k]['start'], L[i]['phrases'][k]['end'])
TOT = T['total']; N = int(TOT * SR)

# ---- the same beats as testA.ts ----
START = P('N131', 0)[1]; GONG = START + 0.05
T1s = P('N131', 1)[0]; AN1, REL1 = T1s + 0.1, T1s + 0.72; HIT1 = REL1 + 0.26
T2s = P('N131', 3)[0]; AN2, REL2 = T2s - 0.15, T2s + 0.2; HIT2 = REL2 + 0.3
T3s = P('N131', 5)[0]; K3s = P('N131', 6)[0]; AN3, REL3, HIT3 = T3s + 0.05, K3s - 0.12, K3s + 0.12
NG0 = P('N132', 1)[0]; GE0, GE1 = P('N132', 2)
KE0 = P('N133', 0)[0]; UP0, UP1 = P('N133', 1); CL0, CL1 = P('N133', 2); PG0 = P('N133', 3)[0]
SH0 = P('P04', 0)[0]; SH1 = P('P04', 1)[1]
TL0 = P('N134', 0)[0]; GB0, GB1 = P('N134', 1); IB0 = P('N134', 2)[0]; DM0 = P('N134', 3)[0]
SM0, SM1 = P('N135', 0)
DOWN = TL0 + 0.05; STOP = SM1 - 0.1
cloudFlash = [CL0 + 0.4, CL0 + 1.1, CL1 - 0.2, SH0 + 0.4, SH1 - 0.3, TL0 - 0.2]
storm = lambda t: np.clip((t - (CL0 - 0.3)) / (CL1 + 0.6 - CL0 + 0.3), 0, 1)
tt = np.arange(N) / SR

st = {k: (np.zeros(N), np.zeros(N)) for k in ['foley', 'ambience', 'combat', 'supernatural', 'cinematic', 'bgm']}
def put(stem, t, s, g=1.0, pan=0.0):
    """pan -1 left .. 1 right (constant power)"""
    a = (pan + 1) * np.pi / 4
    place(st[stem][0], t, s, g * np.cos(a)); place(st[stem][1], t, s, g * np.sin(a))

# ---- ambience: crowd (cheers on hits, laughs at the tickle, gasps, then the slow-mo hush), wind with the storm ----
ex = np.full(N, 0.55)
def bump(t0, a, d):
    i = (tt > t0) & (tt < t0 + d); ex[i] += a * np.sin(np.pi * (tt[i] - t0) / d)
for t0, a, d in [(GONG, 0.6, 1.5), (HIT1 + 0.1, 0.9, 1.2), (HIT2 + 0.1, 1.0, 1.3), (HIT3 + 0.05, 0.6, 0.8), (GE0 + 0.3, 0.8, 1.6), (CL0 + 0.3, 0.5, 2.0), (DOWN + 0.1, 1.2, 1.4)]: bump(t0, a, d)
ex *= np.where(tt > GB1, np.clip(1 - (tt - GB1) / 1.5, 0.12, 1), 1)  # slow motion: crowd sinks away
ex *= np.where(tt > STOP, 0, 1)
cL, cR = crowd(TOT, ex), crowd(TOT, ex)
put('ambience', 0, cL, 0.9, -0.8); put('ambience', 0, cR, 0.9, 0.8)
wk = np.array([storm(x) for x in tt]) * np.where(tt > STOP, 0, 1)
put('ambience', 0, wind(TOT, wk), 0.6, -0.3); put('ambience', 0, wind(TOT, wk), 0.6, 0.3)
put('ambience', 0, rumble(TOT, wk * np.where(tt > GB1, 0.4, 1)), 0.6)

# ---- foley: stances, footsteps, dodges, the dive, landing, judge's chair ----
put('foley', GONG + 0.1, whoosh(0.3, 300, 1500), 0.5, 0.3); put('foley', GONG + 0.15, whoosh(0.3, 300, 1500), 0.5, -0.3)
put('foley', GONG + 0.4, step(0.2, 0.8), 0.6, 0.3); put('foley', GONG + 0.45, step(0.2, 0.8), 0.6, -0.3)
put('foley', AN1 + 0.2, whoosh(0.4, 250, 1200), 0.6, -0.4)  # raka cocks the arm
put('foley', REL1 - 0.05, whoosh(0.25, 600, 3500), 0.8, -0.3)  # throw
put('foley', REL1 + 0.05, whoosh(0.32, 500, 3000), 0.8, 0.3)  # rexlox springs aside
put('foley', HIT1 + 0.18, step(0.2, 1.2), 0.8, 0.3); put('foley', HIT1 + 0.3, step(0.2, 0.7), 0.6, 0.3)
put('foley', AN2 + 0.2, step(0.2, 1.0), 0.6, -0.3)  # raka steps in
put('foley', REL2 - 0.05, whoosh(0.25, 600, 3500), 0.8, -0.3)
put('foley', REL2 + 0.05, whoosh(0.45, 300, 2200), 0.9, 0.2)  # dive
put('foley', HIT2 - 0.02, impact(0.4, 110), 0.5, 0.2)  # body hits the floor
put('foley', HIT2 + 0.3, whoosh(0.3, 300, 1500), 0.5, 0.2); put('foley', HIT2 + 0.75, step(0.2, 0.9), 0.6, 0.2)
put('foley', REL3 - 0.05, whoosh(0.22, 700, 4000), 0.8, -0.3)
put('foley', HIT3 + 0.25, whoosh(0.25, 300, 1200), 0.4, 0.2)
put('foley', KE0 + 0.4, step(0.2, 1.1), 0.7, -0.3)
put('foley', UP0 + 0.1, whoosh(1.2, 200, 900), 0.5, -0.3)
put('foley', PG0 + 0.1, chair_fall(), 0.9, 0.0)
put('foley', SH0, whoosh(0.3, 300, 1500), 0.4)
put('foley', DOWN, whoosh(0.35, 300, 2500), 0.9, -0.3)
put('foley', IB0, whoosh(0.3, 400, 1800), 0.35, -0.5)
put('foley', DM0 + 0.1, whoosh(0.3, 400, 1800), 0.35, -0.6)

# ---- combat: the three bolts + contacts ----
put('combat', AN1 + 0.3, crackle(REL1 - AN1 - 0.3, 1.0), 0.6, -0.4)
put('combat', REL1, zap(0.3), 1.0, -0.2); put('combat', HIT1, snap(0.5), 1.0, 0.2); put('combat', HIT1, impact(0.6, 80), 0.6, 0.2)
put('combat', AN2 + 0.1, crackle(REL2 - AN2 - 0.1, 1.0), 0.6, -0.4)
put('combat', REL2, zap(0.35), 1.0, -0.2); put('combat', HIT2, snap(0.55), 1.0, 0.7); put('combat', HIT2, impact(0.7, 90), 0.7, 0.7)
put('combat', AN3 + 0.2, crackle(REL3 - AN3 - 0.2, 1.0), 0.7, -0.4)
put('combat', REL3, zap(0.25, 1.4), 1.0, -0.2); put('combat', HIT3, zap(0.3, 2.0), 1.1, 0.2)
put('combat', HIT3 + 0.15, crackle(GE1 + 0.6 - HIT3 - 0.15, 0.35), 0.7, 0.2)  # the tickling shin

# ---- supernatural: raka's charge, the cloud, the giant bolt, the frozen hum ----
put('supernatural', UP1 - 0.3, crackle(DOWN - UP1 + 0.3, 1.3), 0.7, -0.3)
for t0 in cloudFlash: put('supernatural', t0, snap(1.6) * 0.6 + rumble(1.6, np.linspace(1, 0, int(1.6 * SR))), 0.7, np.sin(t0) * 0.6)
roarL = roar(STOP - DOWN - 0.1)
fade = np.ones(len(roarL)); n1 = int((GB1 - DOWN - 0.1) * SR); fade[n1:] = np.linspace(1, 0.25, len(fade) - n1)  # slow motion: the roar sinks and muffles
put('supernatural', DOWN + 0.1, lp(roarL, 3000) * fade, 0.9)
put('supernatural', STOP, hum(TOT - STOP), 0.18)
put('supernatural', STOP, crackle(TOT - STOP, 0.25), 0.4, 0.1)

# ---- cinematic: gong, the down-strike boom, slow-mo whoosh, riser, cut to silence ----
put('cinematic', GONG, gong(4.0), 0.75)
put('cinematic', DOWN + 0.1, impact(1.6, 50), 1.0); put('cinematic', DOWN + 0.1, snap(0.8), 0.6)
put('cinematic', GB1, lp(whoosh(1.2, 120, 500), 600), 0.9)  # time slows
put('cinematic', STOP - 2.2, riser(2.2), 0.4)
put('cinematic', STOP, scream_hit(0.8), 0.7)

# ---- BGM: quiet bed, lifts on the fight, drops for the comedy, builds with the storm, hard stop on the freeze ----
cues = [(0, 0.25), (GONG, 0.4), (HIT1, 0.55), (HIT3, 0.5), (HIT3 + 0.4, 0.12), (GE1 + 0.5, 0.12), (KE0, 0.35), (CL0, 0.7), (DOWN, 1.0), (GB1, 0.6), (STOP - 0.02, 0.6), (STOP, 0.0), (TOT, 0.0)]
b = bgm(TOT, cues)
put('bgm', 0, b, 1.0, -0.15); put('bgm', 0.012, b, 1.0, 0.15)

# ---- voice stems ----
voice = rd(os.path.join(D, 'out', 'stem_voice.wav'))
dlg = np.zeros(N)
for f in os.listdir(os.path.join(D, 'out')):
    if f.startswith('stem_dialogue_'):
        x = rd(os.path.join(D, 'out', f)); dlg[:len(x)] += x[:N]
vox = np.zeros(N); vox[:len(voice)] += voice[:N]; vox += dlg

# ---- mix: levels (SFX below the narration), music ducking under the voice ----
LEV = {'foley': -27, 'ambience': -31, 'combat': -22, 'supernatural': -25, 'cinematic': -24, 'bgm': -26}
duck = 1 - 0.6 * np.clip(follower(vox) / 0.08, 0, 1)
out_dir = os.path.join(D, 'out'); os.makedirs(out_dir, exist_ok=True)
mixL = vox * 1.0; mixR = vox * 1.0
vr = rms_db(vox[np.abs(vox) > 1e-3])
for k, (l, r) in st.items():
    # tame synthetic transients (per-stem saturation), so loudness is not one spike
    q = np.percentile(np.abs(np.concatenate([l, r])[np.abs(np.concatenate([l, r])) > 1e-4]), 99.7) + 1e-9
    l, r = np.tanh(l / q * 0.8), np.tanh(r / q * 0.8)
    g = 10 ** ((LEV[k] - (rms_db(np.concatenate([l, r])[np.abs(np.concatenate([l, r])) > 1e-4]))) / 20) * 10 ** ((vr + 18) / 20)
    pk0 = max(np.abs(l).max(), np.abs(r).max()) + 1e-9
    g = min(g, 10 ** (-9 / 20) / pk0)  # transients stay well under the voice peaks
    l, r = l * g, r * g
    if k in ('bgm', 'ambience'): l, r = l * duck, r * duck
    wr(os.path.join(out_dir, f'stem_{k}.wav'), l, r)
    mixL += l; mixR += r
mixL *= 0.84; mixR *= 0.84
pk = max(np.abs(mixL).max(), np.abs(mixR).max())
soft = lambda x: np.where(np.abs(x) < 0.75, x, np.sign(x) * (0.75 + 0.2 * np.tanh((np.abs(x) - 0.75) / 0.2)))
mixL, mixR = soft(mixL), soft(mixR)
pub = os.path.join(D, '..', '..', 'public', 'sinema'); os.makedirs(pub, exist_ok=True)
wr(os.path.join(pub, 'testA.wav'), mixL, mixR)
print('mix ok', round(TOT, 2), 's; voice rms', round(vr, 1), 'dB; peak', round(pk, 2))
