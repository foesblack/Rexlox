#!/usr/bin/env python3
"""Assemble EP025 narration from one ElevenLabs MP3 per line (audio/raw/<id>.mp3).

- trims leading/trailing silence of each line (-42 dB);
- evens out loudness per line (EBU R128 measure, gain only);
- tempo 1.2x per line (atempo, pitch kept: the owner's EP009 upload pace), done BEFORE the lock;
- gaps: 0.13 s inside a scene, 0.33 s between scenes (lines.tsv column 1);
- masters to -16 LUFS / TP -1.5 and writes public/narasi.mp3 (one encode);
- writes public/narasi.srt (one cue per line), src/data/utterances.json
  (word timings for captions) and audio/timing_manifest.json.
Run once. After that narasi.mp3 is locked by scripts/validate.mjs.
"""
import json, os, re, subprocess, sys, wave

EP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(EP, 'audio', 'raw')
TMP = os.path.join(EP, 'audio', 'work')
SR = 44100
GAP_IN, GAP_SCENE, LEAD, TAIL = 0.13, 0.33, 0.10, 0.25
TEMPO = 1.2
os.makedirs(TMP, exist_ok=True)

def run(args):
    return subprocess.run(args, capture_output=True, text=True, check=True)

def bounds(path):
    """first and last non-silent second (-42 dB, 50 ms)."""
    err = run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'silencedetect=noise=-42dB:d=0.05', '-f', 'null', '-']).stderr
    dur = float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]).stdout)
    starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    a, z = 0.0, dur
    if starts and starts[0] < 0.01 and ends: a = ends[0]
    if starts and starts[-1] > a and (len(ends) < len(starts) or ends[-1] >= dur - 0.02): z = starts[-1]
    return max(0.0, a - 0.02), min(dur, z + 0.05), dur

def loudness(path):
    err = run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128', '-f', 'null', '-']).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1])

lines = [l.rstrip('\n').split('\t') for l in open(os.path.join(EP, 'lines.tsv'), encoding='utf-8') if l.strip()]
words = json.load(open(os.path.join(RAW, 'words.json'), encoding='utf-8'))

parts, cues, utt, manifest = [], [], [], []
t = LEAD
parts.append(('silence', LEAD))
prev_scene = None
for scene, lid, voice, text, *_ in lines:
    if prev_scene is not None:
        g = GAP_SCENE if scene != prev_scene else GAP_IN
        parts.append(('silence', g)); t += g
    src = os.path.join(RAW, lid + '.mp3')
    a, z, dur = bounds(src)
    seg = os.path.join(TMP, lid + '.wav')
    run(['ffmpeg', '-y', '-hide_banner', '-i', src, '-af', f'atrim={a}:{z},asetpts=N/SR/TB,atempo={TEMPO}', '-ar', str(SR), '-ac', '1', '-c:a', 'pcm_s16le', seg])
    gain = -18.0 - loudness(seg)
    gseg = os.path.join(TMP, lid + '_g.wav')
    run(['ffmpeg', '-y', '-hide_banner', '-i', seg, '-af', f'volume={gain:.2f}dB', '-c:a', 'pcm_s16le', gseg])
    with wave.open(gseg) as w: length = w.getnframes() / SR  # real decoded length
    clean = re.sub(r'\[[^\]]*\]\s*', '', text).strip()
    ws = [[w['t'], round(t + max(0, w['s'] - a) / TEMPO, 3), round(t + min(length, (w['e'] - a) / TEMPO), 3)] for w in words[lid]['words']]
    cues.append((t, t + length, clean))
    utt.append({'id': lid, 'start': round(t, 3), 'words': ws, 'end': ws[-1][2], 'text': ' '.join(w[0] for w in ws)})
    manifest.append({'id': lid, 'scene': scene, 'voice': voice, 'text': clean, 'start': round(t, 3), 'end': round(t + length, 3), 'trim': [round(a, 3), round(z, 3)], 'gain_db': round(gain, 2), 'generation_id': words[lid]['generation_id']})
    parts.append(('file', gseg)); t += length
    prev_scene = scene
parts.append(('silence', TAIL)); t += TAIL

# concat, sample-accurate (16-bit mono PCM)
mix = os.path.join(TMP, 'mix.wav')
with wave.open(mix, 'wb') as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
    for k, v in parts:
        if k == 'file':
            with wave.open(v) as w: o.writeframes(w.readframes(w.getnframes()))
        else:
            o.writeframes(b'\x00\x00' * int(round(v * SR)))

# master: two-pass loudnorm, single MP3 encode
m = run(['ffmpeg', '-hide_banner', '-i', mix, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']).stderr
st = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
ln = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={st['input_i']}:measured_TP={st['input_tp']}:"
      f"measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:offset={st['target_offset']}:linear=true")
out = os.path.join(EP, 'public', 'narasi.mp3')
run(['ffmpeg', '-y', '-hide_banner', '-i', mix, '-af', ln, '-ar', str(SR), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '192k', out])

def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); mi, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02}:{mi:02}:{s:02},{ms:03}'
with open(os.path.join(EP, 'public', 'narasi.srt'), 'w', encoding='utf-8') as f:
    for i, (a, z, txt) in enumerate(cues, 1):
        f.write(f'{i}\n{ts(a)} --> {ts(z)}\n{txt}\n\n')
json.dump(utt, open(os.path.join(EP, 'src', 'data', 'utterances.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
final = float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).stdout)
json.dump({'duration_planned': round(t, 3), 'duration_mp3': final, 'lines': manifest}, open(os.path.join(EP, 'audio', 'timing_manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'narasi.mp3 {final:.3f}s (planned {t:.3f}s), {len(cues)} cues')
