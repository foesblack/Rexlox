/**
 * Numeric framing / occlusion / contact / state checker (NO render, NO browser).
 *
 *   node scripts/check-framing.mjs            all 3D scenes
 *   node scripts/check-framing.mjs S01 S05    some scenes
 *   node scripts/check-framing.mjs --tests    only the OTS acceptance tests
 *
 * Bundles src/checks/*.ts with esbuild (font loaders stubbed: they need a
 * browser), runs every frame through the same camera code the composition
 * renders, writes out/framing-report.json + docs/FRAMING_REPORT.md and exits 1
 * on any violation without a written exception.
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const onlyTests = args.includes('--tests');
const scenes = args.filter((a) => /^S\d\d$/.test(a));
// CF_TAG lets several scene checks run in parallel without sharing the bundle / report files.
const TAG = process.env.CF_TAG ? `.${process.env.CF_TAG}` : '';
const outFile = path.join(EP, 'out', `check-framing${TAG}.bundle.mjs`);
fs.mkdirSync(path.dirname(outFile), { recursive: true });

const stubFonts = {
	name: 'stub-fonts',
	setup(b) {
		b.onResolve({ filter: /style\/fonts$|^\.\/fonts$|^\.\.\/fonts$/ }, (a) => ({ path: a.path, namespace: 'stub' }));
		b.onResolve({ filter: /^@remotion\/fonts$/ }, (a) => ({ path: a.path, namespace: 'stub' }));
		b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const loadFont = () => Promise.resolve(); export const CAPTION_FONT = "sans-serif"; export const lilitaReady = Promise.resolve();', loader: 'js' }));
	},
};

await build({
	stdin: { contents: "export { run, debugPose, debugPlans, debugPanel, debugLook, contrastReport } from './src/checks/runChecks.ts'; export { otsTests, otsProbe, gaitProbe, pitchProbe } from './src/checks/framingTests.ts';", resolveDir: EP, loader: 'ts' },
	bundle: true,
	platform: 'node',
	format: 'esm',
	outfile: outFile,
	plugins: [stubFonts],
	loader: { '.json': 'json', '.png': 'empty', '.woff2': 'empty', '.ttf': 'empty' },
	jsx: 'automatic',
	logLevel: 'error',
	banner: { js: "import { createRequire as __cr } from 'module'; const require = __cr(import.meta.url);" },
	nodePaths: [path.join(EP, 'node_modules')],
	alias: { react: path.join(EP, 'node_modules/react'), 'react-dom': path.join(EP, 'node_modules/react-dom'), remotion: path.join(EP, 'node_modules/remotion'), three: path.join(EP, 'node_modules/three') },
});
const mod = await import(pathToFileURL(outFile).href);

const t = mod.otsTests();
console.log(`[ots-test] REJECT kepala/rambut Rexlox menutup wajah Ayah: ${t.badRejected ? 'LULUS (ditolak)' : 'GAGAL (tidak ditolak)'}`);
if (!t.badRejected) console.log('  violations:', JSON.stringify(t.bad));
console.log(`[ots-test] ACCEPT bahu bersih di tepi (bahu ${(t.goodShoulderArea * 100).toFixed(1)} % layar): ${t.goodAccepted ? 'LULUS (diterima)' : 'GAGAL'}`);
if (!t.goodAccepted) console.log('  violations:', JSON.stringify(t.good));
let fail = !t.badRejected || !t.goodAccepted;
const cr = mod.contrastReport();
const crBad = cr.filter((c) => !c.ok);
console.log(`[ui-kontras] ${cr.length} pasangan teks/latar, terendah ${Math.min(...cr.map((c) => c.ratio)).toFixed(2)} : 1 — ${crBad.length ? 'GAGAL ' + crBad.map((c) => c.name).join(', ') : 'LULUS (≥ 4,5 : 1)'}`);
fail ||= crBad.length > 0;
if (onlyTests) process.exit(fail ? 1 : 0);

const t0 = Date.now();
const rep = mod.run(scenes);
const fmt = (v) => (typeof v === 'number' ? (Math.abs(v) < 10 ? v.toFixed(3) : String(Math.round(v))) : String(v));
let md = `# Laporan pemeriksaan numerik — framing, occlusion, kontak, state\n\nDibuat oleh \`node scripts/check-framing.mjs\` (tanpa render). Kamera yang diuji = kamera final composition (director → clearance → spring arm → shake) pada **setiap frame**. Ambang: margin wajah ${'5 %'} samping / ${'6 %'} atas, clearance kamera 0,25 lebar kepala, bahu OTS ≤ 20 % di tepi, mata + mulut pembicara 100 % terlihat pada frame dialog, kontak ≤ 0,08, slip kaki ≤ 0,05.\n\nKontras UI (≥ 4,5 : 1):

| Pasangan | Teks | Latar | Rasio | Hasil |
|---|---|---|---|---|
${cr.map((c) => `| ${c.name} | ${c.fg} | ${c.bg} | ${c.ratio} | ${c.ok ? 'lulus' : 'GAGAL'} |`).join(String.fromCharCode(10))}

Uji OTS: tolak kepala/rambut Rexlox menutup Ayah = **${t.badRejected ? 'lulus' : 'GAGAL'}**, terima bahu bersih di tepi = **${t.goodAccepted ? 'lulus' : 'GAGAL'}**.\n\n`;
let total = 0;
for (const s of rep) {
	const sceneStart = 0;
	void sceneStart;
	total += s.violations.length;
	const badContacts = s.contacts.filter((c) => !c.ok);
	const badUi = s.ui.filter((u) => !u.ok);
	fail ||= s.violations.length > 0 || badContacts.length > 0 || badUi.length > 0 || s.feet.length > 0;
	console.log(`\n== ${s.scene}: ${s.frames} frame, ${s.shots} shot — pelanggaran ${s.violations.length}, kontak gagal ${badContacts.length}/${s.contacts.length}, state UI gagal ${badUi.length}/${s.ui.length}, slip kaki ${s.feet.length}, tembus (info) ${s.penetration.length}`);
	md += `## ${s.scene}\n\n${s.frames} frame, ${s.shots} shot. Pelanggaran: **${s.violations.length}**. Kontak: ${s.contacts.length - badContacts.length}/${s.contacts.length} lulus. State UI: ${s.ui.length - badUi.length}/${s.ui.length} lulus. Slip kaki > 0,05: ${s.feet.length}.\n\n`;
	if (s.violations.length) {
		md += '| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |\n|---|---|---|---|---|---|---|---|\n';
		for (const v of s.violations) {
			md += `| ${v.shot} | ${v.rule} | ${v.who ?? ''} | ${v.first} | ${v.worstFrame} | ${fmt(v.worst)} | ${v.occluder ?? ''} | ${v.count} |\n`;
			console.log(`  ${v.shot} ${v.rule} ${v.who ?? ''} first ${v.first} worst ${v.worstFrame} = ${fmt(v.worst)} ${v.occluder ?? ''} ×${v.count}${v.detail ? ` (${v.detail})` : ''}`);
		}
		md += '\n';
	}
	if (s.exceptions.length) {
		md += '**Pengecualian tertulis:**\n\n| Shot | Aturan | Frame | Alasan |\n|---|---|---|---|\n' + s.exceptions.map((x) => `| ${x.shot} | ${x.rule} | ${x.from}–${x.to} | ${x.reason} |`).join('\n') + '\n\n';
	}
	if (s.contacts.length) md += '**Kontak:**\n\n| Kontak | Frame | Jarak | Hasil |\n|---|---|---|---|\n' + s.contacts.map((c) => `| ${c.id} | ${c.frame} | ${fmt(c.dist)} | ${c.ok ? 'lulus' : 'GAGAL'} |`).join('\n') + '\n\n';
	if (s.ui.length) md += '**State UI:**\n\n| Frame | State | Kontak | Selisih | Hasil |\n|---|---|---|---|---|\n' + s.ui.map((u) => `| ${u.frame} | ${u.state} | ${u.contact} | ${u.delta} | ${u.ok ? 'lulus' : 'GAGAL'} |`).join('\n') + '\n\n';
	if (s.feet.length) md += '**Slip kaki:**\n\n' + s.feet.map((x) => `- ${x.who}.${x.foot} frame ${x.from}–${x.to}: ${fmt(x.slip)}`).join('\n') + '\n\n';
	if (Object.keys(s.uiLabelPx ?? {}).length) md += `**Ukuran label panel (px @1080p, terbesar per shot UI; min 24):** ${Object.entries(s.uiLabelPx).map(([k, v]) => `${k} ${v}`).join(', ')}.

`;
	if (Object.keys(s.panelStats ?? {}).length) md += '**Shot panel admin** (sudut kamera ke normal panel terbesar, label terkecil px @1080p, porsi tombol/status tertutup terbesar, jarak kamera–panel terkecil): ' + Object.entries(s.panelStats).map(([k, v]) => `${k} ${v.maxAngle}° · ${v.minPx} px · ${(v.maxHidden * 100).toFixed(0)} % · ${v.minGap}`).join('; ') + '.' + String.fromCharCode(10, 10);
	const planBad = s.plans.filter((p) => !p.clean);
	md += `**Rencana kamera director:** ${s.plans.length} shot karakter; ${s.plans.filter((p) => p.note !== 'rencana utama').length} memakai alternatif (${s.plans.filter((p) => p.note !== 'rencana utama').map((p) => `${p.shot}: ${p.note}`).join('; ') || '—'}); tidak bersih: ${planBad.map((p) => p.shot).join(', ') || '—'}.\n\n`;
	if (s.penetration.length) md += `**Tumpang-tindih geometri (info, bukan gagal):** ${s.penetration.slice(0, 12).map((p) => `${p.a} × ${p.b} (${p.count} frame, mulai ${p.first})`).join('; ')}${s.penetration.length > 12 ? ` … (+${s.penetration.length - 12})` : ''}.\n\n`;
}
fs.writeFileSync(path.join(EP, 'out', `framing-report${TAG}.json`), JSON.stringify(rep, null, 1));
if (!scenes.length) fs.writeFileSync(path.join(EP, 'docs', 'FRAMING_REPORT.md'), md);
console.log(`\n[check-framing] ${total} pelanggaran dalam ${rep.length} adegan (${((Date.now() - t0) / 1000).toFixed(0)} s). ${fail ? 'GAGAL' : 'LULUS'}`);
process.exit(fail ? 1 : 0);
