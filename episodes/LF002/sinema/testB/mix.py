"""TEST B sound: comedy runs on silence. Room tone, the mic clank + feedback squeal,
one tiny crowd murmur, no music under the jokes, a single pluck on "Saya?"."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from sound import *
D = os.path.dirname(__file__)
T = json.load(open(os.path.join(D, 'out', 'timing.json')))
L = {l['id']: l for l in T['lines']}
P = lambda i, k: (L[i]['phrases'][k]['start'], L[i]['phrases'][k]['end'])
TOT = T['total']; N = int(TOT * SR); tt = np.arange(N) / SR
MIC0 = P('N140', 0)[0]; EYE0 = P('N140', 1)[0]; D2b = P('D31', 0)[1]; HD0, HD1 = P('N141', 0)
RSa = P('RS02', 0)[0]; LB0 = P('N142', 0)[0]; NB0 = P('N142', 1)[0]; R2a, R2b = P('R19', 0)
DROP = MIC0 + 1.15; LAND = DROP + 0.5
st, put = bus(N)
ex = np.full(N, 0.06)
i = (tt > LAND + 0.2) & (tt < LAND + 1.4); ex[i] += 0.25 * np.sin(np.pi * (tt[i] - LAND - 0.2) / 1.2)
i = (tt > D2b + 0.2) & (tt < D2b + 1.2); ex[i] += 0.2 * np.sin(np.pi * (tt[i] - D2b - 0.2) / 1.0)  # a few stifled giggles
put('ambience', 0, crowd(TOT, ex), 0.8, -0.8); put('ambience', 0, crowd(TOT, ex), 0.8, 0.8)
put('ambience', 0, wind(TOT, np.full(N, 0.18)), 0.6)
put('ambience', 0, fire(TOT, 0.4), 0.18, 0.6)
put('ambience', 0, water(TOT) * 0.5, 0.12, -0.6)
put('foley', DROP, whoosh(0.4, 400, 1500), 0.25, 0.3)
put('foley', LAND, clank(0.6), 0.9, 0.3); put('foley', LAND + 0.3, clank(0.4), 0.4, 0.3)
put('cinematic', LAND + 0.02, feedback(1.1), 0.18, 0.0)  # PA squeal
put('foley', EYE0 + 0.4, whoosh(0.25, 400, 1200), 0.25, -0.6)  # dimas lowers a hand
put('foley', P('R18', 0)[0] - 0.1, whoosh(0.3, 300, 1200), 0.35, 0.0)  # rexlox turns
put('foley', HD0 + 0.2, lp(whoosh(1.4, 80, 300), 500), 0.5)  # heavy head lift
put('foley', LB0 + 0.1, whoosh(0.4, 300, 1400), 0.4); put('foley', LB0 + 0.4, step(0.15, 0.5), 0.4)
put('foley', R2a - 0.25, whoosh(0.3, 300, 1400), 0.4); put('foley', R2a + 0.05, step(0.12, 0.4), 0.3)
put('supernatural', 0, hum(TOT), 0.15)
put('supernatural', RSa - 0.2, shimmer(1.5), 0.25)
# deadpan sting: one soft low pluck after "Saya?"
t = t_(1.2); pl = np.sin(2 * np.pi * 98 * t) * np.exp(-t * 4) + 0.5 * np.sin(2 * np.pi * 147 * t) * np.exp(-t * 5)
put('cinematic', R2b + 0.15, pl, 0.6)
cues = [(0, 0.35), (MIC0, 0.3), (DROP, 0.0), (HD0, 0.0), (HD1, 0.35), (LB0, 0.2), (NB0, 0.0), (TOT, 0.0)]
b = bgm(TOT, cues); put('bgm', 0, b, 1.0, -0.15); put('bgm', 0.012, b, 1.0, 0.15)
finish(D, 'testB', st, N, {'foley': -26, 'ambience': -32, 'combat': -30, 'supernatural': -30, 'cinematic': -27, 'bgm': -28})
