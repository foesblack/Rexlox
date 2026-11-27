/**
 * EP015 offline mix check (NO video render). REXLOX_SFX_RULES.md "Mix dan pemeriksaan lokal".
 *
 * Decodes public/narasi.mp3 to a TEMPORARY PCM file (the source MP3 is only read,
 * never changed), adds every SFX of src/story/sfx.ts with the same start frame,
 * volume, VO ducking and fades the composition uses, and measures:
 *  - master sample peak and estimated true peak (4× oversampling) — target ≤ −1 dBTP,
 *  - per VO cue: VO level vs the SFX under it (RMS, dB) — SFX must stay ≥ 6 dB under the VO,
 *  - the tail after the last cue (no SFX left ringing past the end).
 * Writes out/validation/mix-report.json. `--wav` also writes out/validation/mix-preview.wav
 * (audio only, for listening on headphones / a phone speaker).
 * Remotion's own mixer may differ slightly; the final check is listening to the local render.
 */
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(EP, 'package.json'));
const esbuild = require('esbuild');
const nm = path.join(EP, 'node_modules');
const SR = 44100;
const FPS = 30;

const ffmpegCandidates = ['@remotion/compositor-win32-x64-msvc', '@remotion/compositor-linux-x64-gnu', '@remotion/compositor-darwin-arm64', '@remotion/compositor-darwin-x64', '@remotion/compositor-linux-arm64-gnu'].map((p) => path.join(nm, p, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg'));
const ffmpeg = ffmpegCandidates.find((p) => fs.existsSync(p));
if (!ffmpeg) {
	console.error('[check-mix] ffmpeg from @remotion/compositor not found — run `npm install` first.');
	process.exit(1);
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rexlox-mix-'));
const pcm = path.join(tmp, 'narasi.wav');
const r = spawnSync(ffmpeg, ['-nostdin', '-v', 'error', '-i', path.join(EP, 'public/narasi.mp3'), '-ac', '1', '-ar', String(SR), '-c:a', 'pcm_s16le', pcm]);
if (r.status !== 0) {
	console.error(`[check-mix] decoding narasi.mp3 failed: ${r.stderr}`);
	process.exit(1);
}

fs.writeFileSync(
	path.join(tmp, 'shim.mjs'),
	`export { interpolate, spring, Easing, random } from ${JSON.stringify(path.join(nm, 'remotion/dist/esm/index.mjs').replace(/\\/g, '/'))};
export const useCurrentFrame = () => 0; export const useVideoConfig = () => ({ fps: 30 });
export const AbsoluteFill = () => null; export const Sequence = () => null; export const Html5Audio = () => null; export const staticFile = (s) => s;`,
);
const out = path.join(tmp, 'sfx.cjs');
await esbuild.build({
	entryPoints: [path.join(EP, 'src/story/sfx.ts')],
	outfile: out,
	bundle: true,
	platform: 'node',
	format: 'cjs',
	jsx: 'automatic',
	logLevel: 'error',
	nodePaths: [nm],
	plugins: [
		{
			name: 'shim',
			setup(b) {
				b.onResolve({ filter: /^remotion$/ }, () => ({ path: path.join(tmp, 'shim.mjs') }));
				b.onResolve({ filter: /^@remotion\/(fonts|media-utils)$/ }, (a) => ({ path: a.path, namespace: 'stub' }));
				b.onResolve({ filter: /^react(-dom)?(\/.*)?$/ }, (a) => ({ path: require.resolve(a.path) }));
				b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const loadFont = async () => {}; export const useAudioData = () => null;', loader: 'js' }));
			},
		},
	],
});
const S = await import(pathToFileURL(out).href).then((m) => m.default ?? m);
const episode = JSON.parse(fs.readFileSync(path.join(EP, 'src/generated/episode.json'), 'utf8'));
const TOTAL = episode.audio.durationInFrames;
const N = Math.ceil((TOTAL / FPS) * SR);

/** 16-bit PCM WAV reader (walks the chunks to find "fmt " and "data"). */
const readWav = (file) => {
	const b = fs.readFileSync(file);
	let sr = 44100;
	let off = 12;
	let start = 44;
	let size = b.length - 44;
	while (off + 8 <= b.length) {
		const id = b.toString('latin1', off, off + 4);
		const len = b.readUInt32LE(off + 4);
		if (id === 'fmt ') sr = b.readUInt32LE(off + 12);
		if (id === 'data') {
			start = off + 8;
			size = Math.min(len, b.length - start);
			break;
		}
		off += 8 + len + (len % 2);
	}
	const n = Math.floor(size / 2);
	const x = new Float32Array(n);
	for (let i = 0; i < n; i++) x[i] = b.readInt16LE(start + i * 2) / 32768;
	if (sr === SR) return x;
	const k = SR / sr;
	const y = new Float32Array(Math.floor(n * k));
	for (let i = 0; i < y.length; i++) {
		const p = i / k;
		const a = Math.floor(p);
		y[i] = x[a] + (x[Math.min(n - 1, a + 1)] - x[a]) * (p - a);
	}
	return y;
};

const vo = readWav(pcm);
const sfx = new Float32Array(N);
for (const s of S.SFX) {
	const x = readWav(path.join(EP, 'public/sfx', s.file));
	const start = S.sfxStart(s);
	const len = s.dur ?? 300;
	const bed = S.BEDS.has(s.id);
	const o = Math.round((start / FPS) * SR);
	const maxN = Math.min(x.length, Math.round((len / FPS) * SR));
	for (let i = 0; i < maxN && o + i < N; i++) {
		const f = (i / SR) * FPS;
		const vol = s.volume * S.duck(start + Math.floor(f), s.space, bed) * (s.dur ? Math.max(0, Math.min(1, (len - f) / 4)) : 1);
		sfx[o + i] += x[i] * vol;
	}
}
const master = new Float32Array(N);
for (let i = 0; i < N; i++) master[i] = (vo[i] ?? 0) + sfx[i]; // narration volume = 1 (timeline.json)

const db = (v) => (v > 0 ? 20 * Math.log10(v) : -Infinity);
let peak = 0;
let clips = 0;
for (const v of master) {
	peak = Math.max(peak, Math.abs(v));
	if (Math.abs(v) >= 1) clips++;
}
// True-peak estimate: 4× oversampling with a 16-tap windowed sinc.
let tp = peak;
const taps = 8;
for (let i = taps; i < N - taps; i++) {
	if (Math.abs(master[i]) < peak * 0.7) continue;
	for (const fr of [0.25, 0.5, 0.75]) {
		let v = 0;
		for (let k = -taps + 1; k <= taps; k++) {
			const x = k - fr;
			const sinc = x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
			const w = 0.5 + 0.5 * Math.cos((Math.PI * x) / taps);
			v += master[i + k] * sinc * w;
		}
		tp = Math.max(tp, Math.abs(v));
	}
}
const rms = (x, a, b) => {
	let s = 0;
	for (let i = a; i < b; i++) s += x[i] * x[i];
	return Math.sqrt(s / Math.max(1, b - a));
};
const cues = episode.cues.map((c) => {
	const a = Math.round((c.startMs / 1000) * SR);
	const b = Math.round((c.endMs / 1000) * SR);
	const v = rms(vo, a, b);
	const e = rms(sfx, a, b);
	return { cue: c.index, speaker: c.speaker, text: c.text, voDb: +db(v).toFixed(1), sfxDb: +db(e).toFixed(1), marginDb: +(db(v) - db(e)).toFixed(1) };
});
const lastEnd = Math.round((episode.cues[episode.cues.length - 1].endMs / 1000) * SR);
const tailDb = +db(rms(sfx, lastEnd, N)).toFixed(1);
const problems = [];
if (db(tp) > -1) problems.push(`estimated true peak ${db(tp).toFixed(2)} dBTP > −1 dBTP`);
if (clips) problems.push(`${clips} clipped samples`);
for (const c of cues) if (c.marginDb < 6) problems.push(`cue ${c.cue} "${c.text}": SFX only ${c.marginDb} dB under the VO`);

const report = {
	note: 'Offline estimate (no render): narration + all SFX with their volumes, VO ducking and fades. Listen to the local render on headphones and a phone speaker (mono) before publishing.',
	samplePeakDbfs: +db(peak).toFixed(2),
	truePeakEstimateDbtp: +db(tp).toFixed(2),
	clippedSamples: clips,
	voPeakDbfs: +db(vo.reduce((m, v) => Math.max(m, Math.abs(v)), 0)).toFixed(2),
	tailAfterLastCueDb: tailDb,
	cues,
	problems,
};
fs.mkdirSync(path.join(EP, 'out/validation'), { recursive: true });
fs.writeFileSync(path.join(EP, 'out/validation/mix-report.json'), `${JSON.stringify(report, null, 2)}\n`);
if (process.argv.includes('--wav')) {
	const data = Buffer.alloc(N * 2);
	for (let i = 0; i < N; i++) data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(master[i] * 32767))), i * 2);
	const h = Buffer.alloc(44);
	h.write('RIFF', 0);
	h.writeUInt32LE(36 + data.length, 4);
	h.write('WAVEfmt ', 8);
	h.writeUInt32LE(16, 16);
	h.writeUInt16LE(1, 20);
	h.writeUInt16LE(1, 22);
	h.writeUInt32LE(SR, 24);
	h.writeUInt32LE(SR * 2, 28);
	h.writeUInt16LE(2, 32);
	h.writeUInt16LE(16, 34);
	h.write('data', 36);
	h.writeUInt32LE(data.length, 40);
	fs.writeFileSync(path.join(EP, 'out/validation/mix-preview.wav'), Buffer.concat([h, data]));
}
fs.rmSync(tmp, { recursive: true, force: true });
const worst = cues.reduce((m, c) => (c.marginDb < m.marginDb ? c : m), cues[0]);
console.log(`[check-mix] peak ${report.samplePeakDbfs} dBFS, true peak ≈ ${report.truePeakEstimateDbtp} dBTP, VO peak ${report.voPeakDbfs} dBFS, ${clips} clipped; smallest VO-over-SFX margin ${worst.marginDb} dB (cue ${worst.cue} "${worst.text}"); tail after the last cue ${tailDb} dB.`);
if (problems.length) {
	console.error(`[check-mix] GAGAL (${problems.length}):`);
	for (const p of problems) console.error(`  ✗ ${p}`);
	process.exit(1);
}
console.log('[check-mix] OK → out/validation/mix-report.json');
