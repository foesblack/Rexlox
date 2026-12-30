"""Build produksi/final/scenes.json from the shot plan (film/out/plan.json): one scene per shot, local-frame markers, cues.
Semantic markers: SFX name + index; babak 11 duel uses the MD names. Music gain sits 12-20 dB under the voice."""
import json, re
from collections import Counter
P = json.load(open('film/out/plan.json'))
FPS = 30
TOTAL = round(json.load(open('film/out/lines.json'))['total'] * FPS)
DUEL = {'Petir': 'lepas_petir', 'Hindar': 'hindar', 'Pukul': 'kontak_kaki', 'Sambar': 'sambaran_besar', 'Bekukan': 'petir_berhenti'}
# music level by babak mood (dB, bed is ducked again under the voice in the final mix)
MUS = {1: -7, 2: -8, 3: -7, 4: -7, 5: -7, 6: -7, 7: -6, 8: -7, 9: -7, 10: -8, 11: -5, 12: -7, 13: -9, 14: -9, 15: -10, 16: -5, 17: -7, 18: -8, 19: -10, 20: -7}
scenes = []; base = 0; duel = Counter()
for i, s in enumerate(P):
    f0 = round(s['t0'] * FPS); f1 = round(s['t1'] * FPS) if i + 1 < len(P) else TOTAL
    if i + 1 < len(P) and P[i + 1]['bab'] != s['bab']: f1 = round(P[i + 1]['t0'] * FPS)
    n = f1 - f0; assert n > 0 and f0 == base, (s, f0, base)
    markers, cues, cnt = {}, [], Counter()
    seen_music = False
    for e in sorted(s['sfx'], key=lambda e: e['t']):
        lf = min(n - 1, max(0, round(e['t'] * FPS) - f0)); k = e['id']
        if k == 'mute' or k.startswith('M'):
            if seen_music and any(c['on'] == 'mulai' and (c['id'] == 'mute' or c['id'].startswith('M')) for c in cues) and lf == 0: continue
            seen_music = True
            tag = 'mulai' if lf == 0 else ('diam' if k == 'mute' else 'musik') + str(len(markers) + 1)
            if tag != 'mulai': markers[tag] = lf
            c = {'on': tag, 'id': k}
            if k != 'mute': c.update(part='A' if tag == 'mulai' and i and P[i - 1]['bab'] != s['bab'] else 'B', gain_db=MUS[s['bab']], fade_in_s=1.2 if k != 'M0' else 0.6)
            cues.append(c); continue
        if s['bab'] == 11 and k in DUEL:
            duel[k] += 1; tag = DUEL[k] + ('_%d' % duel[k] if k in ('Petir', 'Hindar') else '')
        else:
            cnt[k] += 1; tag = re.sub(r'\W', '', k.lower()) + ('' if cnt[k] == 1 else str(cnt[k]))
        while tag in markers: tag += 'x'
        markers[tag] = lf
        # vary repeats: slight level/pan change per occurrence
        h = (sum(map(ord, k)) + i) % 5
        c = {'on': tag, 'id': k, 'gain_db': round((e['g'] if e.get('g') is not None else -14) - (h - 2) * 0.6, 1), 'pan': round(e['p'] if e.get('p') is not None else (h - 2) * 0.12, 2)}
        if k == 'Badai' and s['at'].startswith('L211'): c['gain_db'] = -22  # muffled under the judge's warning (212)
        cues.append(c)
    scenes.append({'scene': '%03d_%s' % (i + 1, s['at'].replace('%', 'p').replace('.', '').replace('+', 'a').replace('-', 'm')), 'babak': s['bab'], 'frames': n, 'acuan': None, 'markers': markers, 'cues': cues})
    base += n
assert base == TOTAL, (base, TOTAL)
# first scene of each babak without a music cue keeps the previous music running (allowed)
json.dump({'fps': FPS, 'scenes': scenes}, open('produksi/final/scenes.json', 'w'), ensure_ascii=False, indent=1)
print(len(scenes), 'scenes', base, 'frames', sum(len(s['cues']) for s in scenes), 'cues', dict(duel))
