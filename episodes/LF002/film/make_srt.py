"""SRT from the caption chunks in film/out/lines.json (1-3 words each, same timing as the burned-in captions)."""
import json
L = json.load(open('film/out/lines.json'))['lines']
ts = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t % 3600 // 60, t % 60, round(t % 1 * 1000) % 1000)
out = []; prev = 0
for l in L:
    for a, b, w in l['cap']:
        a = max(a, prev); b = max(b, a + 0.2); out.append((a, b, w)); prev = b
with open('film/out/LF002.srt', 'w', encoding='utf-8') as f:
    for i, (a, b, w) in enumerate(out, 1): f.write(f'{i}\n{ts(a)} --> {ts(b)}\n{w}\n\n')
print(len(out), 'subtitles', max(len(w.split()) for *_, w in out), 'max words')
