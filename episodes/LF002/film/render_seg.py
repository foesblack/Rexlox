"""Segmented, resumable render of LF002 (native 1920x1080, scale 1).
Segments = consecutive shots of one babak, at most MAXF frames, cut on shot boundaries.
Each segment: render to *.part.mp4 -> ffprobe decode + frame count -> atomic rename -> manifest update.
Resume: a segment is skipped when its file exists, decodes with the expected frame count and its input hash matches.
Usage (from episodes/LF002):  python3 film/render_seg.py [babak ...]"""
import hashlib, json, os, shutil, subprocess, sys, time
FPS, MAXF, SCALE = 30, 450, 1
ENV = dict(os.environ, REXLOX_BROWSER=os.environ.get('REXLOX_BROWSER', '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'), REXLOX_GL=os.environ.get('REXLOX_GL', 'swangle'))
OUT = 'film/out/seg'; MAN = 'film/out/seg/manifest.json'
os.makedirs(OUT, exist_ok=True)
plan = json.load(open('film/out/plan.json'))
bundle_hash = hashlib.sha256(b''.join(open(os.path.join('out/bundle', f), 'rb').read() for f in sorted(os.listdir('out/bundle')) if f.endswith('.js'))).hexdigest()[:16]
man = json.load(open(MAN)) if os.path.exists(MAN) else {}
def save():
    tmp = MAN + '.tmp'; json.dump(man, open(tmp, 'w'), indent=1); os.replace(tmp, MAN)
def frames(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets,width,height', '-of', 'csv=p=0', f], capture_output=True, text=True)
    try: w, h, n = r.stdout.strip().strip(',').split(',')[:3]; return int(w), int(h), int(n)
    except Exception: return 0, 0, 0
def segments(b):
    P = [p for p in plan if p['bab'] == b]; s0 = round(P[0]['t0'] * FPS); e = round(P[-1]['t1'] * FPS)
    cuts = [round(p['t0'] * FPS) - s0 for p in P] + [e - s0]; segs = []; a = 0
    for c in cuts[1:]:
        if c - a >= MAXF * 0.6 or c == cuts[-1]:
            while c - a > MAXF * 1.4: segs.append((a, a + MAXF)); a += MAXF
            segs.append((a, c)); a = c
    return segs
todo = [int(x) for x in sys.argv[1:]] or list(range(1, 21))
t_all = time.time()
for b in todo:
    for a, z in segments(b):
        sid = f'{b:02d}_{a:05d}'; f = f'{OUT}/{sid}.mp4'; h = f'{bundle_hash}:{b}:{a}:{z}:{SCALE}'
        m = man.get(sid)
        if m and m.get('status') == 'ok' and m.get('hash') == h and os.path.exists(f) and frames(f) == (1920, 1080, z - a): continue
        free = shutil.disk_usage('.').free / 1e9
        if free < 8: print('STOP: disk below 8 GB', free); sys.exit(2)
        part = f'{OUT}/{sid}.part.mp4'; t = time.time()
        cmd = ['npx', 'remotion', 'render', 'out/bundle', f'FILM-{b:02d}', part, f'--frames={a}-{z - 1}', f'--props={{"bab":{b},"s":{SCALE}}}', '--concurrency=1', '--log=error', '--muted', '--crf=16']
        r = subprocess.run(cmd, env=ENV, capture_output=True, text=True)
        w, hh, n = frames(part) if os.path.exists(part) else (0, 0, 0)
        ok = r.returncode == 0 and (w, hh, n) == (1920, 1080, z - a)
        if ok: os.replace(part, f)
        man[sid] = dict(babak=b, start=a, end_excl=z, frames=z - a, hash=h, status='ok' if ok else 'fail', file=f, sec=round(time.time() - t, 1), spf=round((time.time() - t) / (z - a), 3), size_mb=round(os.path.getsize(f) / 1e6, 1) if ok else 0, err=None if ok else (r.stderr[-600:] or f'{w}x{hh} n={n}'))
        save(); print(time.strftime('%T'), sid, man[sid]['status'], man[sid]['spf'], 's/f', f'free {free:.1f} GB', flush=True)
print('DONE', round(time.time() - t_all))
