/**
 * Manual shot list → docs/SHOTLIST.md, and shot validation (non-render).
 *
 *   node scripts/shotlist.mjs          write docs/SHOTLIST.md
 *   node scripts/shotlist.mjs --check  validate only (used by npm run validate)
 *
 * Reads the SAME data the camera uses (src/three/shots/Sxx.ts, loaded with
 * Node's TypeScript type stripping) and the production timeline. Checks: every
 * scene has a manual list, every frame ref resolves, shots start at 0 and are
 * ordered, no empty shots, required fields present, no automatic shot
 * selection (autoShots) in the 3D scenes. Long shots (> 8 s) without `hold`
 * are reported as notes, not failures (the brief's ranges are guidance).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const tl = JSON.parse(fs.readFileSync(path.join(EP, 'src/data/production_timeline.json'), 'utf8'));
const FPS = tl.fps;
const errors = [];
const notes = [];

const resolver = (scene) => (r) => {
	if (typeof r === 'number') return r;
	const m = String(r).match(/^(line|lineEnd|event|eventEnd):([A-Za-z0-9_]+)([+-]\d+)?$/);
	if (!m) throw new Error(`ref tidak valid: ${r}`);
	const off = m[3] ? Number(m[3]) : 0;
	if (m[1] === 'line' || m[1] === 'lineEnd') {
		const d = tl.dialogues.find((x) => x.id === (/^S\d\d_/.test(m[2]) ? m[2] : `${scene.id}_${m[2]}`));
		if (!d) throw new Error(`dialog ${m[2]} tidak ada`);
		if (d.scene !== scene.id) throw new Error(`dialog ${m[2]} bukan milik ${scene.id}`);
		return (m[1] === 'line' ? d.startFrame : d.startFrame + d.durationFrames) - scene.start + off;
	}
	const e = tl.events[m[2]];
	if (!e) throw new Error(`event ${m[2]} tidak ada`);
	if (e.scene !== scene.id) throw new Error(`event ${m[2]} bukan milik ${scene.id}`);
	return (m[1] === 'event' ? e.start : e.end) - scene.start + off;
};

const fmt = (fr) => {
	const t = Math.round((fr / FPS) * 10) / 10;
	return `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
};
const v3 = (v) => (v ? `(${v.map((n) => Number(n).toFixed(1)).join(', ')})` : '');

// Final-camera plans from the numeric checker (same camera code as the composition), when it has run.
const repFile = path.join(EP, 'out', 'framing-report.json');
const rep = fs.existsSync(repFile) ? JSON.parse(fs.readFileSync(repFile, 'utf8')) : [];
const cell = (v) => (v === undefined || v === null || v === '' ? '' : String(v).replace(/\|/g, '/'));
let md = `# Shot list — LONGFORM KOTA ROBLOX (3D)\n\nDibuat otomatis oleh \`node scripts/shotlist.mjs\` dari data kamera yang sama yang dipakai composition (\`src/three/shots/Sxx.ts\`) dan production timeline. Frame relatif adegan; waktu global dalam kurung. Kamera: posisi → target, lensa = FOV vertikal (°). **Tidak ada shot otomatis**: setiap shot disutradarai manual.\n\n`;
let total = 0;
for (const scene of tl.scenes) {
	const file = path.join(EP, 'src/three/shots', `${scene.id}.ts`);
	if (!fs.existsSync(file)) {
		errors.push(`${scene.id}: shot list manual tidak ada (${path.relative(EP, file)})`);
		continue;
	}
	const sceneSrc = path.join(EP, 'src/scenes3d', `${scene.id}.tsx`);
	if (!fs.existsSync(sceneSrc)) errors.push(`${scene.id}: komponen adegan 3D tidak ada`);
	else if (/autoShots/.test(fs.readFileSync(sceneSrc, 'utf8'))) errors.push(`${scene.id}: memakai autoShots (fallback otomatis) — harus manual`);
	const { SHOTS } = await import(pathToFileURL(file).href);
	const R = resolver(scene);
	const len = scene.end - scene.start;
	let rows;
	try {
		rows = SHOTS.map((s) => ({ ...s, s: R(s.from) }));
	} catch (e) {
		errors.push(`${scene.id}: ${e.message}`);
		continue;
	}
	rows.sort((a, b) => a.s - b.s);
	rows.forEach((r, i) => {
		try {
			r.e = r.to !== undefined ? R(r.to) : (rows[i + 1]?.s ?? len);
		} catch (e) {
			errors.push(`${scene.id} ${r.id}: ${e.message}`);
			r.e = r.s + 1;
		}
	});
	if (rows[0].s !== 0) errors.push(`${scene.id}: shot pertama tidak mulai di frame 0`);
	const ids = new Set();
	for (const r of rows) {
		if (ids.has(r.id)) errors.push(`${scene.id}: id shot ganda ${r.id}`);
		ids.add(r.id);
		if (r.e <= r.s) errors.push(`${scene.id} ${r.id}: durasi kosong/negatif (${r.s}–${r.e})`);
		if (r.s < 0 || r.s >= len) errors.push(`${scene.id} ${r.id}: mulai di luar adegan (${r.s})`);
		for (const k of ['purpose', 'action', 'framing', 'cam', 'look']) if (!r[k]) errors.push(`${scene.id} ${r.id}: field '${k}' kosong`);
		const secs = (r.e - r.s) / FPS;
		if (secs > 8 && !r.hold) notes.push(`${scene.id} ${r.id}: ${secs.toFixed(1)} s tanpa tanda hold (periksa ritme)`);
	}
	total += rows.length;
	md += `## ${scene.id} — ${scene.title}\n\nRentang global ${fmt(scene.start)}–${fmt(scene.end)} (${len} frame). ${rows.length} shot.\n\n| Shot | Frame | Durasi | Framing | Kamera → target (lensa) | Tujuan | Aksi utama | Pendengar | Prop | Transisi | Audio |\n|---|---|---|---|---|---|---|---|---|---|---|\n`;
	for (const r of rows) {
		const cam = `${r.track ? `ikut ${r.track}: ` : ''}${v3(r.cam)}${r.cam2 ? `→${v3(r.cam2)}` : ''} → ${v3(r.look)}${r.look2 ? `→${v3(r.look2)}` : ''} (${r.fov ?? 35}°${r.fov2 ? `→${r.fov2}°` : ''})${r.shake ? ' guncang' : ''}`;
		md += `| ${r.id} | ${r.s}–${r.e} (${fmt(scene.start + r.s)}) | ${((r.e - r.s) / FPS).toFixed(1)} s${r.hold ? ' hold' : ''} | ${r.framing} | ${cam} | ${r.purpose} | ${r.action} | ${r.listener ?? ''} | ${r.prop ?? ''} | ${r.transition ?? ''} | ${r.audio ?? ''} |\n`;
	}
	md += '\n';
	// Per-shot production notes (direction §2): gaze target, prop contact, NPC business, UI state, cut reason,
	// the FINAL camera the composition uses (director plan / repaired hand-written camera) and written exceptions.
	const sr = rep.find((x) => x.scene === scene.id);
	md += `**Catatan per shot** (kamera final dari \`check-framing\`${sr ? '' : ' — belum dijalankan'}):\n\n| Shot | Pandangan | Kontak prop | NPC | State UI | Alasan cut | Kamera final | Pengecualian |\n|---|---|---|---|---|---|---|---|\n`;
	for (const r of rows) {
		const plan = sr?.plans?.find((x) => x.shot === r.id);
		const finalCam = r.anchor ? `jangkar ${r.anchor}` : plan ? `${plan.note}${plan.clean ? '' : ' (belum bersih)'}` : 'tertulis';
		const ots = r.ots ? `; OTS bahu ${r.ots.shoulder} → wajah ${r.ots.face}` : '';
		const ex = (r.exceptions ?? []).filter((x) => x.rule === 'speaker').map((x) => x.reason).join('; ');
		md += `| ${r.id} | ${cell(r.gaze)} | ${cell(r.contact)} | ${cell(r.npc)} | ${cell(r.ui)} | ${cell(r.cut)} | ${cell(finalCam + ots)} | ${cell(ex)} |\n`;
	}
	md += '\n';
}
md += `Total: ${total} shot manual di 15 adegan.\n`;

for (const n of notes) console.log(`[shotlist] catatan ${n}`);
for (const e of errors) console.error(`[shotlist] GAGAL ${e}`);
if (errors.length) process.exit(1);
if (!check) {
	fs.mkdirSync(path.join(EP, 'docs'), { recursive: true });
	fs.writeFileSync(path.join(EP, 'docs/SHOTLIST.md'), md);
	console.log(`[shotlist] docs/SHOTLIST.md ditulis (${total} shot).`);
} else console.log(`[shotlist] OK — ${total} shot manual, semua referensi frame valid, tanpa autoShots.`);
