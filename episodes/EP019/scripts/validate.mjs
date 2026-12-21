/**
 * Checks the inputs of a 3D episode and builds the captions.
 *  - public/narasi.mp3, public/narasi.srt, public/bed.wav must exist;
 *  - the first run LOCKS the SHA-256 of narasi.mp3 in scripts/input.lock.json,
 *    later runs stop if the file changed (CLAUDE.md: narasi.mp3 is never modified);
 *  - src/generated/captions.json: every SRT cue split into captions of 1 word
 *    (2 for very short words), timed inside the cue by character length.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fail = (m) => { console.error(`\n[VALIDASI GAGAL] ${m}\n`); process.exit(1); };
for (const f of ['public/narasi.mp3', 'public/narasi.srt', 'public/bed.wav', 'src/data/timeline.json'])
	if (!fs.existsSync(path.join(EP, f))) fail(`file tidak ada: ${f}`);

const sha = crypto.createHash('sha256').update(fs.readFileSync(path.join(EP, 'public/narasi.mp3'))).digest('hex');
const lockFile = path.join(EP, 'scripts/input.lock.json');
const lock = fs.existsSync(lockFile) ? JSON.parse(fs.readFileSync(lockFile, 'utf8')) : {};
if (lock['narasi.mp3'] && lock['narasi.mp3'] !== sha) fail('narasi.mp3 berubah sejak dikunci. narasi.mp3 tidak boleh dimodifikasi. Kalau ini memang audio baru, hapus scripts/input.lock.json.');
if (!lock['narasi.mp3']) { fs.writeFileSync(lockFile, JSON.stringify({ 'narasi.mp3': sha }, null, 2) + '\n'); console.log('narasi.mp3 dikunci (SHA-256).'); }

const ts = (s) => { const m = /(\d+):(\d+):(\d+)[,.](\d+)/.exec(s); if (!m) fail(`timestamp SRT salah: ${s}`); return +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000; };
const srt = fs.readFileSync(path.join(EP, 'public/narasi.srt'), 'utf8').replace(/\r/g, '').trim().split(/\n\s*\n/);
const cues = srt.map((b, i) => {
	const lines = b.split('\n'); const tl = lines.find((l) => l.includes('-->'));
	if (!tl) fail(`kalimat SRT #${i + 1} tanpa timestamp`);
	const [a, z] = tl.split('-->').map(ts);
	const text = lines.slice(lines.indexOf(tl) + 1).join(' ').trim();
	if (!(z > a)) fail(`kalimat SRT #${i + 1}: akhir harus setelah awal`);
	return { from: a, to: z, text };
});
for (let i = 1; i < cues.length; i++) if (cues[i].from < cues[i - 1].to) fail(`kalimat SRT #${i + 1} tumpang tindih dengan #${i}`);

const captions = [];
// word timings (ElevenLabs alignment) when available: src/data/utterances.json [{start, words:[[w,a,b]]}]
const UF = path.join(EP, 'src/data/utterances.json');
const UTT = fs.existsSync(UF) ? JSON.parse(fs.readFileSync(UF, 'utf8')) : null;
for (const c of cues) {
	const u = UTT?.find((x) => Math.abs(x.start - c.from) < 0.06);
	if (UTT && !u) fail('word timing tidak ditemukan untuk cue: ' + c.text);
	if (u) {
		const ws = u.words.map(([w, a, b]) => [w.replace(/\[[^\]]*\]/g, '').replace(/\.\.\.|…/g, '').replace(/[.,!?;:"“”]/g, ''), a, b]).filter(([w]) => w);
		// STYLE_3D §6: one word; two only when both are very short or the first flashes by (< 0.18 s)
		const groups = [];
		for (const w of ws) { const last = groups[groups.length - 1]; if (last && last.length === 1 && (last[0][0].length + w[0].length <= 5 || w[1] - last[0][1] < 0.18)) last.push(w); else groups.push([w]); }
		groups.forEach((g, i) => {
			const from = Math.max(c.from, g[0][1]);
			const to = i + 1 < groups.length ? Math.max(from + 0.05, groups[i + 1][0][1]) : c.to;
			captions.push({ from: +from.toFixed(3), to: +to.toFixed(3), text: g.map((w) => w[0]).join(' ').toLowerCase() });
		});
		continue;
	}

	const words = c.text.replace(/\.\.\.|…/g, ' ').split(/\s+/).map((w) => w.replace(/[.,!?;:"“”]/g, '')).filter(Boolean);
	const groups = [];
	for (const w of words) { const last = groups[groups.length - 1]; if (last && last.length === 1 && (last[0].length + w.length) <= 5) last.push(w); else groups.push([w]); }
	const weight = groups.map((g) => g.join(' ').length + 2), total = weight.reduce((a, b) => a + b, 0);
	let t = c.from;
	groups.forEach((g, i) => { const d = (c.to - c.from) * weight[i] / total; captions.push({ from: +t.toFixed(3), to: +(t + d).toFixed(3), text: g.join(' ').toLowerCase() }); t += d; });
	// the last word of a cue stays up to 0.6 s longer, but never into the next cue
}
for (let i = 0; i < captions.length; i++) {
	const next = captions[i + 1]?.from ?? Infinity;
	const cueEnd = cues.find((c) => captions[i].to <= c.to + 1e-6)?.to ?? captions[i].to;
	if (Math.abs(captions[i].to - cueEnd) < 1e-3) captions[i].to = +Math.min(next, cueEnd + 0.6).toFixed(3);
}
if (captions.some((c) => c.text.split(' ').length > 3)) fail('caption lebih dari 3 kata');
fs.mkdirSync(path.join(EP, 'src/generated'), { recursive: true });
fs.writeFileSync(path.join(EP, 'src/generated/captions.json'), JSON.stringify(captions, null, 1) + '\n');
console.log(`Validasi OK: ${cues.length} kalimat SRT, ${captions.length} caption.`);
