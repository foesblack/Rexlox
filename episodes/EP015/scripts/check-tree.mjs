/**
 * Markup check (NO images, NO browser, NO render): server-renders the real
 * <Episode /> tree to HTML text for every sampled frame and inspects it.
 * Run by `npm run validate`; alone: `npm run check:tree`.
 *
 * Why: source-text checks missed real bugs. In EP012/EP013 a GameBanner (a <div>)
 * sat inside an <svg> and never showed; only looking at the real tree finds that.
 *
 * Per frame:
 *  A. no exception, no NaN / undefined / Infinity in attributes;
 *  B. no HTML element inside <svg> (it would be invisible);
 *  C. every cut carries its blocking sheet (CutShot meta);
 *  D. framing: faces listed in the sheet are fully inside the safe area; no
 *     main face is cut by the frame edge unless listed as offscreen;
 *  E. main faces do not cover each other; no NPC drawn in front of a main face;
 *  F. captions and UI panels (data-rect) do not touch faces or each other, and
 *     UI stays in the frame;
 *  G. the viewer comment is there on frame 0 and gone before "Hari pertama!";
 *  H. story beats: text really present in the tree at the right cue.
 * Boxes use the real rig pose and the real camera transform of that frame
 * (camera shake included). Limits: it does not judge looks, and limbs are not boxed.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(EP, 'package.json'));
const esbuild = require('esbuild');
const STEP = Number(process.env.TREE_STEP ?? 1); // EP015: every frame (REXLOX_VISUAL_RULES)
/** Debug: TREE_DUMP="414,464" prints the face boxes of those frames. */
const DUMP = new Set((process.env.TREE_DUMP ?? '').split(',').filter(Boolean).map(Number));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rexlox-tree-'));
const nm = path.join(EP, 'node_modules');

/** Small stand-in for Remotion's React parts; the pure functions are the real ones. */
const SHIM = `
import React from 'react';
export { interpolate, interpolateColors, spring, Easing, random } from ${JSON.stringify(path.join(nm, 'remotion/dist/esm/index.mjs').replace(/\\/g, '/'))};
const Ctx = React.createContext(0);
export const FrameProvider = ({ frame, children }) => React.createElement(Ctx.Provider, { value: frame }, children);
export const useCurrentFrame = () => React.useContext(Ctx);
export const useVideoConfig = () => ({ fps: 30, width: 1080, height: 1920, durationInFrames: 100000, id: 'check' });
export const AbsoluteFill = ({ style, children, ...r }) => React.createElement('div', { ...r, style: { position: 'absolute', ...style } }, children);
export const Sequence = ({ from = 0, durationInFrames = Infinity, children }) => {
	const f = React.useContext(Ctx) - from;
	return f < 0 || f >= durationInFrames ? null : React.createElement(Ctx.Provider, { value: f }, children);
};
export const Html5Audio = () => null;
export const staticFile = (s) => s;
export const delayRender = () => 0;
export const continueRender = () => {};
export const Composition = () => null;
export const registerRoot = () => {};
`;
fs.writeFileSync(path.join(tmp, 'shim.mjs'), SHIM);
fs.writeFileSync(
	path.join(tmp, 'entry.mjs'),
	`import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FrameProvider } from 'remotion';
import { Episode } from ${JSON.stringify(path.join(EP, 'src/Episode.tsx').replace(/\\/g, '/'))};
export const html = (f) => renderToStaticMarkup(React.createElement(FrameProvider, { frame: f }, React.createElement(Episode)));
`,
);
const out = path.join(tmp, 'tree.cjs');
await esbuild.build({
	entryPoints: [path.join(tmp, 'entry.mjs')],
	outfile: out,
	bundle: true,
	platform: 'node',
	format: 'cjs',
	jsx: 'automatic',
	logLevel: 'error',
	define: { 'process.env.NODE_ENV': '"production"' },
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
globalThis.window ??= undefined;
const { html } = await import(pathToFileURL(out).href).then((m) => m.default ?? m);

const episode = JSON.parse(fs.readFileSync(path.join(EP, 'src/generated/episode.json'), 'utf8'));
const TOTAL = episode.audio.durationInFrames;
const f30 = (ms) => Math.round((ms / 1000) * 30);
const cue = (i) => ({ s: f30(episode.cues[i - 1].startMs), e: f30(episode.cues[i - 1].endMs) });

/* ---------- tokenizer ---------- */
const VOID = new Set(['img', 'br', 'hr', 'input', 'meta', 'link']);
const HTML_TAGS = new Set(['div', 'span', 'p', 'i', 'img', 'audio', 'video', 'canvas', 'section']);
const un = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const attr = (s, n) => {
	const m = new RegExp(`(?:^|\\s)${n}="([^"]*)"`).exec(s);
	return m ? un(m[1]) : undefined;
};
const inspect = (markup, problems) => {
	const faces = [];
	const ui = [];
	const cuts = [];
	const stack = [];
	const re = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:@.-]+(?:="[^"]*")?)*)\s*(\/?)>/g;
	let m;
	let order = 0;
	while ((m = re.exec(markup))) {
		const [, close, tag, attrs, self] = m;
		if (close) {
			while (stack.length && stack.pop().tag !== tag);
			continue;
		}
		const parent = stack[stack.length - 1];
		const inSvg = parent ? parent.inSvg : false;
		if (inSvg && HTML_TAGS.has(tag)) problems.push(`<${tag}> inside <svg> (invisible): ${attrs.trim().slice(0, 90)}`);
		if (/="[^"]*(NaN|undefined|Infinity)[^"]*"/.test(attrs)) problems.push(`bad number in <${tag}${attrs.slice(0, 120)}>`);
		// Camera transform: translate(x, y) scale(z) around (540, 960).
		let cam = parent ? parent.cam : null;
		const t = /transform:translate\((-?[\d.e-]+)px, (-?[\d.e-]+)px\) scale\((-?[\d.e-]+)\)/.exec(attr(attrs, 'style') ?? '');
		if (t) cam = { x: +t[1], y: +t[2], z: +t[3] };
		order++;
		const df = attr(attrs, 'data-face');
		if (df) {
			const [x, y, w, h, hair] = attr(attrs, 'data-box').split(' ').map(Number);
			const c = cam ?? { x: 0, y: 0, z: 1 };
			const X = (v) => 540 + (v - 540) * c.z + c.x;
			const Y = (v) => 960 + (v - 960) * c.z + c.y;
			faces.push({ id: df, order, l: X(x), t: Y(y), r: X(x + w), b: Y(y + h), hair: Y(hair) });
		}
		const du = attr(attrs, 'data-ui');
		if (du) {
			const [x, y, w, h] = attr(attrs, 'data-rect').split(' ').map(Number);
			ui.push({ name: du, l: x, t: y, r: x + w, b: y + h });
		}
		const dc = attr(attrs, 'data-cut');
		if (dc) cuts.push(JSON.parse(dc));
		if (!self && !VOID.has(tag)) stack.push({ tag, inSvg: (inSvg || tag === 'svg') && tag !== 'foreignObject', cam });
	}
	return { faces, ui, cuts };
};
const hit = (a, b, pad = 0) => a.l < b.r - pad && b.l < a.r - pad && a.t < b.b - pad && b.t < a.b - pad;

/** Caption box on screen at frame f (same size rule as the master Caption). */
const captionBox = (f) => {
	const c = episode.captions.find((k) => f >= f30(k.startMs) && f < f30(k.endMs));
	if (!c) return null;
	const text = c.text.replace(/\{[a-z]+:([^}]*)\}/g, '$1');
	const fs_ = Math.min(160, 940 / (Math.max(1, text.length) * 0.56));
	const w = text.length * 0.56 * fs_;
	return { name: `caption "${text}"`, l: 540 - w / 2 - 11, r: 540 + w / 2 + 11, t: 1250 - fs_ * 0.78 - 11, b: 1250 + fs_ * 0.22 + 11 };
};

/* ---------- run ---------- */
const SAFE = { l: 12, r: 1068, t: 40, b: 1560 };
const errors = new Map();
const add = (f, msg) => {
	if (!errors.has(msg)) errors.set(msg, []);
	errors.get(msg).push(f);
};
/** Actor ids of the main cast (everything else counts as NPC). */
const MAIN = new Set(['REXLOX', 'IBU_GURU', 'IBU', 'AYAH', 'ADIK']);
const texts = new Map();
let cutKey = '';
let cutFrom = 0;
let nCuts = 0;
let nFaces = 0;
const frames = [];
for (let f = 0; f < TOTAL; f++) if (f % STEP === 0 || f >= TOTAL - 1 || f < 4) frames.push(f);
for (const i of episode.cues.map((c) => c.index)) for (const d of [-2, -1, 0, 1]) if (cue(i).s + d >= 0) frames.push(cue(i).s + d);
const sorted = [...new Set(frames)].sort((a, b) => a - b);
for (const f of sorted) {
	let markup;
	try {
		markup = html(f);
	} catch (e) {
		add(f, `exception: ${e.message}`);
		continue;
	}
	const problems = [];
	const { faces, ui, cuts } = inspect(markup, problems);
	for (const p of problems) add(f, p);
	texts.set(f, { text: un(markup.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' '), ui: ui.map((u) => u.name) });
	if (cuts.length !== 1) {
		add(f, `expected 1 active cut with a blocking sheet, found ${cuts.length}`);
		continue;
	}
	const meta = cuts[0];
	if (DUMP.has(f)) console.log(`f${f} [${meta.type} ${meta.target}] ` + faces.filter((x) => MAIN.has(x.id)).map((x) => `${x.id} l${x.l.toFixed(0)} t${x.t.toFixed(0)} r${x.r.toFixed(0)} b${x.b.toFixed(0)}`).join(' | '));
	const key = JSON.stringify(meta);
	if (key !== cutKey) {
		cutKey = key;
		cutFrom = f;
		nCuts++;
		for (const k of ['type', 'target', 'speaker', 'faces']) if (!meta[k]) add(f, `cut without "${k}"`);
	}
	const rel = f - cutFrom;
	const label = `[${meta.type} ${meta.target}]`;
	const main = faces.filter((x) => MAIN.has(x.id));
	nFaces += main.length;
	for (const spec of meta.faces) {
		const [id, win] = spec.split('@');
		const [a, b] = win ? win.split('-').map(Number) : [0, 1e9];
		if (rel < a || rel > b) continue;
		const x = main.find((k) => k.id === id);
		if (!x) add(f, `${label} ${id} is not in the scene`);
		else if (x.l < SAFE.l || x.r > SAFE.r || x.t < SAFE.t || x.b > SAFE.b || x.hair < 0) add(f, `${label} ${id} face outside the safe area`);
	}
	const cap = captionBox(f);
	for (const x of main) {
		const partly = x.r > 0 && x.l < 1080 && x.b > 0 && x.t < 1920 && (x.l < 0 || x.r > 1080 || x.t < 0 || x.b > 1920);
		if (partly && !(meta.offscreen ?? []).includes(x.id)) add(f, `${label} ${x.id} face cut by the frame edge`);
		if (cap && hit(x, cap)) add(f, `${label} caption covers ${x.id}'s face`);
		for (const u of ui) if (hit(x, u)) add(f, `${label} UI "${u.name}" covers ${x.id}'s face`);
		for (const o of faces) {
			if (o === x) continue;
			if (MAIN.has(o.id)) {
				if (o.order > x.order && hit(x, o)) add(f, `${label} ${o.id} covers ${x.id}'s face`);
			} else if (o.order > x.order && hit(x, o)) add(f, `${label} an NPC is drawn in front of ${x.id}'s face`);
		}
	}
	for (const [i, u] of ui.entries()) {
		if (u.l < 0 || u.r > 1080 || u.t < 0 || u.b > 1920) add(f, `UI "${u.name}" leaves the frame`);
		if (cap && hit(u, cap)) add(f, `${cap.name} collides with UI "${u.name}"`);
		for (const v of ui.slice(i + 1)) if (hit(u, v)) add(f, `UI "${u.name}" collides with UI "${v.name}"`);
	}
}

/* ---------- G/H: timing of the comment and story beats ---------- */
const timeline = JSON.parse(fs.readFileSync(path.join(EP, 'src/data/timeline.json'), 'utf8'));
/** timeline.json "viewerCommentUntilCue": a viewer comment card must show from frame 0 and be gone before that cue. */
if (timeline.viewerCommentUntilCue) {
	const end = cue(timeline.viewerCommentUntilCue).s;
	for (const [f, t] of texts) {
		const on = t.ui.includes('viewer-comment');
		if (f < end - 8 && !on) add(f, 'viewer comment missing during the hook');
		if (f >= end - 1 && on) add(f, 'viewer comment still there when it must be gone');
	}
}
/** timeline.json "beats": [cue, text] that must really be visible as text in the rendered tree. */
const beats = timeline.beats ?? [];
for (const [i, needle] of beats) {
	const { s, e } = cue(i);
	const next = episode.cues[i] ? f30(episode.cues[i].startMs) : TOTAL;
	const found = [...texts].some(([f, t]) => f >= s && f < Math.max(e, next) && t.text.includes(needle));
	if (!found) add(s, `beat missing in cue ${i}: "${needle}" never appears in the rendered tree`);
}

fs.rmSync(tmp, { recursive: true, force: true });
if (errors.size) {
	console.error(`\n[check-tree] GAGAL (${errors.size}):`);
	for (const [msg, fr] of errors) console.error(`  ✗ ${msg}  — ${fr.length} frame(s): ${fr[0]}…${fr[fr.length - 1]}`);
	process.exit(1);
}
console.log(`[check-tree] OK: ${sorted.length} of ${TOTAL} frames rendered to markup (no images), ${nCuts} cuts with blocking sheets, ${nFaces} main-face boxes: framing, captions, UI, NPC order, comment timing and ${beats.length} beats all pass.`);
process.exit(0);
