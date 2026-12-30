"""Final mix: voice (dry, centred) + music/SFX bed ducked under the voice, then loudness -15 LUFS / TP <= -1.5 dBTP."""
import json, subprocess, wave, numpy as np
R = 48000
def rd(p):
    w = wave.open(p); n = w.getnframes(); c = w.getnchannels(); x = np.frombuffer(w.readframes(n), '<i2').astype(np.float32) / 32768
    return x.reshape(-1, c)
v = rd('film/out/voice.wav')[:, 0]; bed = rd('produksi/final/bed.wav')
n = max(len(v), len(bed)); v = np.pad(v, (0, n - len(v))); bed = np.pad(bed, ((0, n - len(bed)), (0, 0)))
# voice envelope (10 ms RMS) -> duck gain: -7 dB while speaking, attack 60 ms, release 450 ms
hop = R // 100; e = np.sqrt(np.convolve(v ** 2, np.ones(hop) / hop, 'same')[::hop] + 1e-12)
act = (20 * np.log10(e) > -42).astype(np.float32)
g = np.empty_like(act); cur = 1.0; tgt_dn = 10 ** (-7 / 20)
for i, a in enumerate(act):
    tgt = tgt_dn if a else 1.0; k = 1 - np.exp(-1 / (6 if tgt < cur else 45)); cur += (tgt - cur) * k; g[i] = cur
gs = np.interp(np.arange(n), np.arange(len(g)) * hop, g).astype(np.float32)
mix = bed * gs[:, None] + v[:, None] * 1.0
pk = np.abs(mix).max(); mix *= min(1, 0.95 / pk)
with wave.open('film/out/premix.wav', 'wb') as w:
    w.setparams((2, 2, R, 0, 'NONE', 'NONE')); w.writeframes((mix * 32767).astype('<i2').tobytes())
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', 'film/out/premix.wav', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
af = f"loudnorm=I=-15:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample=48000"
subprocess.run(['ffmpeg', '-hide_banner', '-v', 'error', '-y', '-i', 'film/out/premix.wav', '-af', af, '-ar', '48000', 'film/out/mix.wav'], check=True)
subprocess.run(['ffmpeg', '-hide_banner', '-v', 'error', '-y', '-i', 'film/out/voice.wav', '-c:a', 'libmp3lame', '-b:a', '192k', 'film/out/narasi.mp3'], check=True)
print('premix', j['input_i'], j['input_tp'])
