"""TEST C sound: same beats as src/sinema/testC.ts. Silence first, then the light, the kneel,
the quake, fire / water / wind / roots on their exact frames, six arrivals, the seven kneel."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from sound import *
D = os.path.dirname(__file__)
T = json.load(open(os.path.join(D, 'out', 'timing.json')))
L = {l['id']: l for l in T['lines']}
P = lambda i, k: (L[i]['phrases'][k]['start'], L[i]['phrases'][k]['end'])
TOT = T['total']; N = int(TOT * SR); tt = np.arange(N) / SR
SIL0 = P('N136', 0)[0]; MO0 = P('N136', 1)[0]; FO0, FO1 = P('N136', 2); LK0 = P('N136', 3)[0]; KN0 = P('N136', 4)[0]
RS0 = P('RS01', 0)[0]; BK0, BK1 = P('N137', 0); RK0 = P('RK03', 0)[0]
QK0 = P('N138', 1)[0]; FW0 = P('N138', 2)[0]; WI0 = P('N138', 3)[0]; RO0 = P('N138', 4)[0]
OB0 = P('N139', 0)[0]; GO1 = P('N139', 1)[1]; AK0 = P('N139', 2)[0]; BN0 = P('N139', 3)[0]
FIRE_T, WATER_T, ROOT_T, KNEEL = FW0 + 0.15, FW0 + 1.75, RO0 + 0.25, KN0 + 0.15
ARR = [OB0 + 0.2 + k * ((GO1 + 1.0 - OB0) / 6) for k in range(6)]
KNEEL_ALL = AK0 + 0.1
st, put = bus(N)
quake = np.clip((tt - QK0) / 0.4, 0, 1) * (1 - np.clip((tt - OB0) / 1.2, 0, 1))

# ambience: a silent arena (only a thin room tone + distant thunder), gasps on the reveal, panic in the quake
ex = np.full(N, 0.05)
def bump(t0, a, d):
    i = (tt > t0) & (tt < t0 + d); ex[i] += a * np.sin(np.pi * (tt[i] - t0) / d)
for t0, a, d in [(FO1 - 0.3, 0.5, 1.4), (KNEEL + 0.2, 0.6, 1.4), (QK0 + 0.2, 1.2, 3.0), (FIRE_T, 1.0, 1.5), (WATER_T, 0.9, 1.5), (ROOT_T, 0.9, 1.5)]: bump(t0, a, d)
ex *= np.where(tt > KNEEL_ALL, 0.2, 1)
put('ambience', 0, crowd(TOT, ex), 0.9, -0.8); put('ambience', 0, crowd(TOT, ex), 0.9, 0.8)
wk = 0.25 + 0.75 * np.clip((tt - WI0 + 0.2) / 0.6, 0, 1) * (1 - 0.6 * np.clip((tt - KNEEL_ALL) / 3, 0, 1))
put('ambience', 0, wind(TOT, wk), 0.7, -0.4); put('ambience', 0, wind(TOT, wk), 0.7, 0.4)
put('ambience', 0, rumble(TOT, 0.15 + quake), 0.9)
for t0 in [SIL0 + 1.5, LK0 + 0.5]: put('ambience', t0, lp(rumble(2.0, np.linspace(0.6, 0, int(2 * SR))), 400), 0.6, -0.5)

# foley
put('foley', FO0 + 0.3, step(0.2, 0.7), 0.6, -0.2)  # rexlox half-step back
put('foley', KNEEL + 0.25, impact(0.8, 60), 0.9)  # giant knee on stone
for i, dt in enumerate([0.45, 0.9, 1.35]): put('foley', BK0 + dt, step(0.2, 1.0), 0.7, 0.4)  # raka stumbles back
put('foley', RK0 + 0.2, whoosh(0.3, 300, 1500), 0.4, 0.4)  # points
for k in range(10): put('foley', QK0 + 0.2 + k * 0.17, step(0.15, 0.6 + 0.4 * (k % 2)), 0.45, (k % 3 - 1) * 0.6)  # slabs hopping
for k in range(6): put('foley', ROOT_T + 0.6 + k * 0.2, impact(0.3, 140), 0.5, 0.5 - k * 0.15)  # chunks land
for i, t0 in enumerate(ARR): put('foley', t0 + 0.4, impact(0.5, 70), 0.6, -0.6 + i * 0.24)  # each god lands/stands
for k in range(7): put('foley', KNEEL_ALL + k * 0.07 + 0.35, impact(0.6, 55), 0.55, -0.6 + k * 0.2)  # seven knees

# supernatural: the bolt unwinding, coil, light body, aura; each element; each god's arrival
put('supernatural', 0, crackle(MO0 + 1.1, 0.6), 0.7)
put('supernatural', MO0, lp(roar(1.2), 2000)[::-1], 0.7)  # reversed roar: the bolt pulls back
put('supernatural', MO0 + 0.8, crackle(FO1 - MO0 - 0.8, 1.2), 0.6)
put('supernatural', MO0 + 0.8, shimmer(FO1 - MO0), 0.5)
put('supernatural', FO1 - 0.2, hum(TOT - FO1), 0.25)
put('supernatural', FIRE_T, fire(TOT - FIRE_T, 1.0), 0.8, 0.5)
put('supernatural', WATER_T, water(TOT - WATER_T), 0.5, -0.5)
put('supernatural', ROOT_T, creak(1.0), 0.9, -0.3); put('supernatural', ROOT_T + 0.2, creak(0.8), 0.7, 0.2)
EL = [lambda: fire(0.8), lambda: water(0.8), lambda: whoosh(0.9, 200, 3000), lambda: creak(0.8), lambda: impact(0.9, 45), lambda: lp(whoosh(1.0, 80, 300), 400)]
for i, t0 in enumerate(ARR): put('supernatural', t0 - 0.1, EL[i](), 0.8, -0.6 + i * 0.24); put('supernatural', t0, shimmer(0.7), 0.25, -0.6 + i * 0.24)

# cinematic: quake boom, element impacts, final swell
put('cinematic', QK0 + 0.1, impact(2.0, 35), 1.0)
for t0 in [FIRE_T, WATER_T, ROOT_T]: put('cinematic', t0, impact(1.2, 45), 0.8)
put('cinematic', KNEEL + 0.25, impact(1.4, 40), 0.7)
put('cinematic', AK0 - 1.6, riser(1.7), 0.35)
put('cinematic', KNEEL_ALL + 0.35, impact(2.2, 32), 1.0); put('cinematic', KNEEL_ALL + 0.35, gong(4.5), 0.5)

# BGM: nothing during the silence; a held note under the light; drums with the quake; swell into the choir-like end
cues = [(0, 0.0), (MO0, 0.0), (FO0, 0.3), (KNEEL, 0.45), (BK0, 0.3), (QK0, 0.75), (WI0, 0.9), (OB0, 0.8), (KNEEL_ALL, 1.0), (BN0, 0.6), (TOT, 0.3)]
b = bgm(TOT, cues); put('bgm', 0, b, 1.0, -0.15); put('bgm', 0.012, b, 1.0, 0.15)
finish(D, 'testC', st, N, {'foley': -27, 'ambience': -30, 'combat': -24, 'supernatural': -24, 'cinematic': -24, 'bgm': -26})
