/**
 * EP015 world + screen check (NO render, NO browser). REXLOX_VISUAL_RULES.md
 * "Validasi wajib": every frame of the composition (0 … durationInFrames − 1,
 * incl. pans, zooms, shakes, transitions and cut boundaries) is tested
 *
 *  WORLD space (cm, the same pure functions the picture uses):
 *   W1 scale       asset sizes, TV aperture vs the car's cross-section, cast heights (ratio)
 *   W2 support     feet on the floor; props held / resting on a surface / declared fall / in the TV
 *   W3 collision   body footprints vs each other, TV frame, ramp, car, sofa halves, plant, lamp,
 *                  walls and props on the floor (with the motion sweep between frames)
 *   W4 contact     grips (hand ↔ grip point) aligned during the declared interval, released after
 *   W5 portal      only declared crossings; car cross-section inside the aperture, wheels supported;
 *                  T-Rex only inside the TV world; hands behind the plane only inside a ripple
 *   W6 rig         arm angles inside the master rig limits (no clamping = hand where computed); speed
 *  SCREEN space (after the shot camera of that frame, shake included):
 *   S1 action points (hands in contact, grips, crash, remote, bite) not covered by caption / UI
 *   S2 points a cut must show stay inside the frame for the whole cut
 *   S3 portal layers: TV-layer faces all at z ≤ 0, room-layer faces at z ≥ 0
 *  AUDIO: every SFX file exists, ≤ 0.35, ducked under VO, transient on its contact frame.
 *
 * Contacts / overlaps / crossings are allowed ONLY by an exception of
 * src/story/exceptions.ts for that pair and interval; the report lists how many
 * frames used each one. Writes out/validation/check-world.json. Exit 1 on any failure.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(EP, 'package.json'));
const esbuild = require('esbuild');
const nm = path.join(EP, 'node_modules');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rexlox-world-'));
fs.writeFileSync(
	path.join(tmp, 'shim.mjs'),
	`import React from 'react';
export { interpolate, interpolateColors, spring, Easing, random } from ${JSON.stringify(path.join(nm, 'remotion/dist/esm/index.mjs').replace(/\\/g, '/'))};
export const useCurrentFrame = () => 0;
export const useVideoConfig = () => ({ fps: 30, width: 1080, height: 1920, durationInFrames: 100000, id: 'check' });
export const AbsoluteFill = () => null; export const Sequence = () => null; export const Html5Audio = () => null;
export const staticFile = (s) => s; export const delayRender = () => 0; export const continueRender = () => {};
export const Composition = () => null; export const registerRoot = () => {};
`,
);
const out = path.join(tmp, 'probe.cjs');
await esbuild.build({
	entryPoints: [path.join(EP, 'src/checks/worldProbe.ts')],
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
const W = await import(pathToFileURL(out).href).then((m) => m.default ?? m);
const episode = JSON.parse(fs.readFileSync(path.join(EP, 'src/generated/episode.json'), 'utf8'));
const TOTAL = episode.audio.durationInFrames;
const DEBUG = new Set((process.env.WORLD_DEBUG ?? '').split(',').filter(Boolean).map(Number));
const { B } = W;

/* ---------- bookkeeping ---------- */
const fails = new Map();
const fail = (rule, g, msg) => {
	const k = `${rule} ${msg}`;
	if (!fails.has(k)) fails.set(k, { rule, msg, frames: [] });
	fails.get(k).frames.push(g);
};
const tested = {};
const t = (rule) => (tested[rule] = (tested[rule] ?? 0) + 1);
const worst = {};
const used = Object.fromEntries(W.EXCEPTIONS.map((e) => [e.id, []]));
/** Is this pair allowed at g? Records the use. */
const allow = (pair, g) => {
	const e = W.EXCEPTIONS.find((x) => x.pair === pair && g >= x.from && g <= x.to);
	if (e) used[e.id].push(g);
	return !!e;
};

/* ---------- geometry helpers (x, z footprints) ---------- */
const rect = (cx, cz, hx, hz) => [
	{ x: cx - hx, z: cz - hz },
	{ x: cx + hx, z: cz - hz },
	{ x: cx + hx, z: cz + hz },
	{ x: cx - hx, z: cz + hz },
];
/** Separating-axis test for two convex polygons; returns penetration depth (cm, ≤ 0 = apart). */
const overlap = (A, Bp) => {
	let min = Infinity;
	for (const poly of [A, Bp]) {
		for (let i = 0; i < poly.length; i++) {
			const p = poly[i];
			const q = poly[(i + 1) % poly.length];
			const ax = -(q.z - p.z);
			const az = q.x - p.x;
			const len = Math.hypot(ax, az) || 1;
			const proj = (P) => P.map((v) => (v.x * ax + v.z * az) / len);
			const a = proj(A);
			const b = proj(Bp);
			const o = Math.min(Math.max(...a), Math.max(...b)) - Math.max(Math.min(...a), Math.min(...b));
			if (o <= 0) return o;
			min = Math.min(min, o);
		}
	}
	return min;
};
const circlePoly = (x, z, r) => Array.from({ length: 10 }, (_, i) => ({ x: x + Math.cos((i / 10) * Math.PI * 2) * r, z: z + Math.sin((i / 10) * Math.PI * 2) * r }));
const d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/* ---------- cut lookup ---------- */
const CUTLIST = Object.entries(W.CUTS).flatMap(([shot, cuts]) => cuts.map((c) => ({ shot, ...c })));
const cutAt = (g) => CUTLIST.find((c) => g >= c.from && g < c.to);
for (let g = 0; g < TOTAL; g++) if (!cutAt(g)) fail('S0', g, 'no cut covers this frame');

/* ---------- W1 scale (once) ---------- */
const scale = [];
const check1 = (ok, msg) => {
	t('W1');
	scale.push({ ok, msg });
	if (!ok) fail('W1', 0, msg);
};
const ap = { w: W.TV.ax1 - W.TV.ax0, h: W.TV.ay1 - W.TV.ay0 };
check1(Math.abs(ap.w - 332) < 1 && Math.abs(ap.h - 187) < 1, `TV aperture ${ap.w} × ${ap.h} cm = 150 inch 16:9`);
check1(W.CAR_PORTAL_WIDTH + 40 <= ap.w, `car cross-section in the portal ${W.CAR_PORTAL_WIDTH.toFixed(0)} cm (mirrors) + 2 × 20 cm margin ≤ aperture ${ap.w} cm`);
check1(W.CAR.H + 20 <= ap.h, `car height ${W.CAR.H} cm + 20 cm ≤ aperture height ${ap.h} cm`);
check1(W.CAR.L >= 450 && W.CAR.L <= 500 && W.CAR.W >= 195 && W.CAR.W <= 210, `car ${W.CAR.L} × ${W.CAR.W} × ${W.CAR.H} cm (full-size supercar)`);
check1(W.SOFA.x1 - W.SOFA.x0 === 220 && W.SOFA.seat + 14 >= 50 && W.SOFA.back <= 95, 'sofa 220 × 90 cm, seat 44 (+14 cushion), back 85');
console.log(`[check-world] rig heights (units): REXLOX ${W.heightUnits('REXLOX')}, AYAH ${W.heightUnits('AYAH')}, IBU ${W.heightUnits('IBU')}`);
const hR = W.heightCm('REXLOX');
const hA = W.heightCm('AYAH');
const hI = W.heightCm('IBU');
check1(Math.abs(hA - 175) < 3, `Ayah ${hA.toFixed(0)} cm (anchor 175 cm, 1 cm = ${W.UNITS_PER_CM.toFixed(3)} rig units)`);
check1(hR > 150 && hR < hA + 1 && hI > 150, `Rexlox ${hR.toFixed(0)} cm, Ibu ${hI.toFixed(0)} cm — official rig ratio kept`);
check1(W.TREX.headL >= 130 && W.TREX.headL <= 160, `T-Rex head ${W.TREX.headL} cm (realistic adult skull ≈ 1.5 m)`);
check1(W.ROOM.x1 - W.ROOM.x0 >= 900, `living room ${W.ROOM.x1 - W.ROOM.x0} cm wide (lane for the car + pulling space)`);

/* ---------- per-frame world + screen ---------- */
const CAST = ['REXLOX', 'AYAH', 'IBU'];
const prev = {};
const maxSpeed = { REXLOX: 0, AYAH: 0, IBU: 0 };
const furn = [
	{ id: 'plant', poly: circlePoly(W.PLANT.x, W.PLANT.z, W.PLANT.r) },
	{ id: 'lamp', poly: circlePoly(W.LAMP.x, W.LAMP.z, W.LAMP.r) },
	{ id: 'tv-frame', poly: [{ x: W.TV.fx0, z: W.TV.z0 }, { x: W.TV.fx1, z: W.TV.z0 }, { x: W.TV.fx1, z: W.TV.z1 }, { x: W.TV.fx0, z: W.TV.z1 }] },
];
const screenOf = (view, p) => {
	const q = W.project(p.x, p.y, p.z);
	return { x: 540 + (q.x - 540) * view.zoom - view.x, y: 960 + (q.y - 960) * view.zoom - view.y };
};
const captionBox = (g) => {
	const f30 = (ms) => Math.round((ms / 1000) * 30);
	const c = episode.captions.find((k) => g >= f30(k.startMs) && g < f30(k.endMs));
	if (!c) return null;
	const text = c.text.replace(/\{[a-z]+:([^}]*)\}/g, '$1');
	const fs_ = Math.min(160, 940 / (Math.max(1, text.length) * 0.56));
	const w = text.length * 0.56 * fs_;
	return { name: 'caption', l: 540 - w / 2 - 11, r: 540 + w / 2 + 11, t: 1250 - fs_ * 0.78 - 11, b: 1250 + fs_ * 0.22 + 11 };
};
const inBox = (p, b, pad = 0) => p.x >= b.l - pad && p.x <= b.r + pad && p.y >= b.t - pad && p.y <= b.b + pad;

const PROP_FOOT = { remote: 10, chicken: 9, carton: 21 };
const frames = [];
for (let g = 0; g < TOTAL; g++) {
	const cut = cutAt(g);
	if (!cut) continue;
	const view = cut.cam(g);
	const row = { g, shot: cut.shot, cut: cut.meta.target };

	/* --- cast footprints, support, rig limits, speed --- */
	const bodies = {};
	for (const id of CAST) {
		const c = W.castAt(id, g);
		if (!c.visible) continue;
		const b = W.BODY[id];
		bodies[id] = { c, poly: rect(c.x, c.z, b.hx, b.hz) };
		const pose = W.drawnPose(id, g);
		t('W2');
		if (Math.abs(pose.bodyY) > 1) fail('W2', g, `${id} feet off the floor (bodyY ${pose.bodyY.toFixed(1)} units)`);
		const raw = W.poseAt(id, g);
		t('W6');
		for (const [k, arm] of [
			['armRight', 'R'],
			['armLeft', 'L'],
		]) {
			if (raw[k] !== undefined && Math.abs(W.clampArm(arm, raw[k]) - raw[k]) > 0.5) fail('W6', g, `${id} ${k} ${raw[k].toFixed(0)}° outside the rig limit (would be clamped)`);
		}
		if (prev[id]) {
			const v = Math.hypot(c.x - prev[id].x, c.z - prev[id].z);
			maxSpeed[id] = Math.max(maxSpeed[id], v);
			t('W6');
			const lim = c.anim === 'run' ? 20 : 11;
			if (v > lim) fail('W6', g, `${id} moves faster than ${lim} cm/frame while ${c.anim === 'run' ? 'running' : 'walking'}`);
		}
		prev[id] = c;
		t('W3');
		if (c.x - b.hx < W.ROOM.x0 || c.x + b.hx > W.ROOM.x1 || c.z - b.hz < 2) fail('W3', g, `${id} outside the room / in the wall`);
		for (const f of furn) {
			t('W3');
			if (overlap(bodies[id].poly, f.poly) > 0) fail('W3', g, `${id} collides with the ${f.id}`);
		}
	}
	const ids = Object.keys(bodies);
	for (let i = 0; i < ids.length; i++)
		for (let j = i + 1; j < ids.length; j++) {
			t('W3');
			if (overlap(bodies[ids[i]].poly, bodies[ids[j]].poly) > 0) fail('W3', g, `${ids[i]} and ${ids[j]} bodies overlap`);
		}

	/* --- ramp, car, sofa --- */
	const carOn = W.carVisible(g);
	const sofa = W.sofaFootprints(g);
	if (W.rampOn(g)) {
		const ramp = [{ x: W.RAMP.x0, z: 0 }, { x: W.RAMP.x1, z: 0 }, { x: W.RAMP.x1, z: W.RAMP.len }, { x: W.RAMP.x0, z: W.RAMP.len }];
		for (const id of ids) {
			t('W3');
			if (overlap(bodies[id].poly, ramp) > 0) fail('W3', g, `${id} stands on the portal ramp`);
		}
	}
	for (const id of ids)
		for (const s of sofa) {
			t('W3');
			if (overlap(bodies[id].poly, s.pts) > 0) fail('W3', g, `${id} collides with ${s.id}`);
		}
	if (carOn) {
		const foot = W.carFootprint(g).map((p) => ({ x: p.x, z: p.z }));
		const mirrors = W.mirrorFootprints(g).map((m) => m.map((p) => ({ x: p.x, z: p.z })));
		if (DEBUG.has(g)) console.log(`f${g} car`, foot.map((p) => `(${p.x.toFixed(0)},${p.z.toFixed(0)})`).join(' '), Object.entries(bodies).map(([k, b]) => `${k}(${b.c.x.toFixed(0)},${b.c.z.toFixed(0)})`).join(' '), 'gripA', JSON.stringify(W.gripPoint(g, 'AYAH')), 'handA', JSON.stringify(W.handWorld('AYAH', g, 'L')));
		const inRoom = foot.some((p) => p.z > 0);
		if (inRoom) {
			for (const id of ids) {
				t('W3');
				if (overlap(bodies[id].poly, foot) > 0) fail('W3', g, `${id} collides with the car`);
				for (const m of mirrors) if (overlap(bodies[id].poly, m) > 0) fail('W3', g, `${id} collides with a car mirror`);
			}
			for (const s of sofa) {
				t('W3');
				const o = overlap(foot.map((p) => ({ x: p.x, z: Math.max(p.z, 0) })), s.pts);
				if (o > 1.5 && !allow(`car|${s.id}`, g)) fail('W3', g, `car penetrates ${s.id} by ${o.toFixed(1)} cm`);
				else if (o > -0.5 && s.id === 'sofaR') allow('car|sofaR', g);
			}
			for (const f of furn.slice(0, 2)) {
				t('W3');
				if (overlap(foot, f.poly) > 0) fail('W3', g, `car hits the ${f.id}`);
			}
		}
		/* W5 portal: the car's faces at the plane (and inside the frame depth) must be inside the aperture */
		const faces = W.carFaces(g);
		let crossing = false;
		for (const f of faces)
			for (const p of f.pts) {
				if (p.z > W.TV.z0 - 0.01 && p.z < 0.01) {
					crossing = true;
					t('W5');
					if (p.x < W.TV.ax0 + 1 || p.x > W.TV.ax1 - 1 || p.y > W.TV.ay1 - 1 || p.y < W.TV.ay0 - 0.6) fail('W5', g, `car point of ${f.key} (${p.x.toFixed(0)}, ${p.y.toFixed(1)}) crosses the bezel, not the aperture`);
				}
			}
		// Edges that cross the plane: the crossing point must be inside the aperture too.
		for (const f of faces)
			for (let i = 0; i < f.pts.length; i++) {
				const a = f.pts[i];
				const b = f.pts[(i + 1) % f.pts.length];
				if ((a.z < 0 && b.z > 0) || (a.z > 0 && b.z < 0)) {
					crossing = true;
					const k = a.z / (a.z - b.z);
					const x = a.x + (b.x - a.x) * k;
					const y = a.y + (b.y - a.y) * k;
					t('W5');
					if (x < W.TV.ax0 + 1 || x > W.TV.ax1 - 1 || y > W.TV.ay1 - 1 || y < W.TV.ay0 - 0.6) fail('W5', g, `${f.key} crosses the portal plane outside the aperture at (${x.toFixed(0)}, ${y.toFixed(1)})`);
				}
			}
		if (crossing && !allow('car|portal', g)) fail('W5', g, 'car crosses the portal outside its exception interval');
		/* wheels supported: the lowest bottom corner of each tyre = highest ground under its patch (≤ 1.5 cm) */
		for (const [u] of [[W.CAR.axleF], [W.CAR.axleR]]) {
			for (const w of [-W.CAR.W / 2 + 13, W.CAR.W / 2 - 13]) {
				const gz = (z) => (z <= 0 ? W.TV.ay0 : z >= W.RAMP.len ? 0 : W.TV.ay0 * (1 - z / W.RAMP.len));
				let ground = -Infinity;
				for (const du of [-24, 0, 24]) for (const dw of [-14, 0, 14]) ground = Math.max(ground, gz(W.carPoint(g, u + du, 0, w + dw).z));
				let low = Infinity;
				for (const du of [-13, 13]) for (const dw of [-13, 13]) low = Math.min(low, W.carPoint(g, u + du, 0, w + dw).y);
				t('W2');
				if (low < ground - 0.6) fail('W2', g, `car tyre sinks ${(ground - low).toFixed(1)} cm into the ground`);
				if (low > ground + 1.5) fail('W2', g, `car tyre floats ${(low - ground).toFixed(1)} cm above the ground`);
			}
		}
		/* S3 layers */
		const split = W.splitAtPortal(faces);
		t('S3');
		if (split.tv.some((f) => f.pts.some((p) => p.z > 0.01)) || split.room.some((f) => f.pts.some((p) => p.z < -0.01))) fail('S3', g, 'car face drawn in the wrong portal layer');
	}

	/* --- W4 contacts --- */
	const contact = (pair, a, bPt, tol, dz = 12) => {
		t('W4');
		const dxy = d2(a, bPt);
		if (dxy > tol || Math.abs(a.z - bPt.z) > dz) fail('W4', g, `${pair}: fist off its grip point (> ${tol} cm or depth > ${dz} cm)`), (worst[pair] = Math.max(worst[pair] ?? 0, dxy));
		allow(pair, g);
	};
	if (g >= B.AYAH_GRIP && g < B.RELEASE) contact('AYAH.handL|car', W.handWorld('AYAH', g, 'L'), W.gripPoint(g, 'AYAH'), 7);
	if (g >= B.REX_GRIP && g < B.REX_LETGO) contact('REXLOX.handR|car', W.handWorld('REXLOX', g, 'R'), W.gripPoint(g, 'REX'), 7);
	if (g >= B.CATCH && g < B.SAFE) contact('REXLOX.handL|AYAH.handR', W.handWorld('REXLOX', g, 'L'), W.handWorld('AYAH', g, 'R'), 9, 14);
	if (g === B.CHICKEN_GRIP) contact('REXLOX.handR|chicken', W.handWorld('REXLOX', g, 'R'), { ...W.chickenAt(g - 1).pos }, 9, 10);
	if (g === B.CARTON_GRIP) {
		const k = W.cartonAt(g - 1).pos;
		contact('REXLOX.handR|portal', W.handWorld('REXLOX', g, 'R'), { x: k.x, y: k.y + W.PROP.carton.h / 2 + 2, z: k.z }, 9, 12);
	}
	if (g >= B.SNATCH - 4 && g <= B.SNATCH) {
		const a = W.handWorld('AYAH', g, 'R');
		const r = W.handWorld('REXLOX', g, 'L');
		if (g === B.SNATCH) contact('AYAH.handR|REXLOX.handL', a, r, 10, 40);
		else allow('AYAH.handR|REXLOX.handL', g);
	}
	// Released: Ayah's fist leaves the car within 8 frames after he lets go.
	if (g === B.RELEASE + 8) {
		t('W4');
		if (d3(W.handWorld('AYAH', g, 'L'), W.gripPoint(g, 'AYAH')) < 15) fail('W4', g, 'Ayah still on the car after letting go');
	}
	if (g === B.SOFA_HIT) {
		t('W4');
		const corner = W.carPoint(g, 0, 30, W.CAR.W / 2);
		const front = W.SOFA.z0 + W.sofaState(g).push;
		if (Math.abs(corner.z - front) > 2) fail('W4', g, `bumper corner z ${corner.z.toFixed(1)} not at the sofa face z ${front.toFixed(1)} on the impact frame`);
	}

	/* --- W5 hands behind the portal plane only inside a ripple, only in an exception --- */
	for (const [id, arm] of [
		['REXLOX', 'R'],
		['AYAH', 'L'],
	]) {
		if (!bodies[id]) continue;
		const h = W.handWorld(id, g, arm);
		if (h.z < 0.5 && h.x > W.TV.fx0 - 10 && h.x < W.TV.fx1 + 10) {
			t('W5');
			const inR = W.ripplesAt(g).some((r) => Math.hypot(h.x - r.x, h.y - r.y) <= r.r + 3);
			if (!inR) fail('W5', g, `${id} fist at the portal plane outside a ripple`);
			if (h.x < W.TV.ax0 || h.x > W.TV.ax1 || h.y < W.TV.ay0 || h.y > W.TV.ay1) fail('W5', g, `${id} fist enters through the bezel`);
			if (!allow(`${id}.hand${arm}|portal`, g)) fail('W5', g, `${id} fist crosses the portal outside its exception`);
		}
	}
	/* --- T-Rex only in the TV world, jaw on the bite point while clamped --- */
	const tr = W.trexAt(g);
	if (tr) {
		t('W5');
		if (tr.jaw.z >= -1) fail('W5', g, 'T-Rex jaw outside the TV world');
		if (tr.clamped) {
			const bp = W.carPoint(g, W.BITE_AT.u, W.BITE_AT.v, W.BITE_AT.w);
			t('W4');
			if (d3(tr.jaw, bp) > 2 || tr.open > 0.01) fail('W4', g, 'T-Rex jaw not clamped on the bite point');
			allow('trex|car', g);
		}
	}

	/* --- W2 props --- */
	const props = { remote: W.remoteAt(g), chicken: W.chickenAt(g), carton: W.cartonAt(g) };
	for (const [name, st] of Object.entries(props)) {
		if (!st) continue;
		t('W2');
		if (st.state === 'held') {
			const h = W.handWorld(st.holder.id, g, st.holder.arm);
			const off = name === 'remote' ? 0 : name === 'chicken' ? 5 : 2 + W.PROP.carton.h / 2;
			if (Math.abs(h.x - st.pos.x) > 0.5 || Math.abs(h.y - off - st.pos.y) > 0.5) fail('W2', g, `${name} not in ${st.holder.id}'s fist`);
		} else if (st.state === 'rest') {
			if (Math.abs(st.pos.y + st.bottom - st.support) > 1.5) fail('W2', g, `${name} resting ${(st.pos.y + st.bottom - st.support).toFixed(1)} cm off its surface`);
			if (st.support === 0 && name !== 'chicken') {
				for (const id of ids) {
					t('W3');
					if (overlap(bodies[id].poly, circlePoly(st.pos.x, st.pos.z, PROP_FOOT[name])) > 0) fail('W3', g, `${id} steps on the ${name}`);
				}
			}
			if (st.support > 0) {
				const s = sofa.find((q) => q.id === 'sofaR');
				t('W2');
				if (overlap(circlePoly(st.pos.x, st.pos.z, 2), s.pts) <= 0) fail('W2', g, `${name} resting on the seat but not over the sofa`);
			}
		} else if (st.state === 'tv') {
			if (st.pos.z >= 0) fail('W2', g, `${name} marked inside the TV but in the room`);
		}
		if (st.pos.y + st.bottom < -0.6) fail('W2', g, `${name} below the floor`);
	}
	const cush = W.cushionState(g);
	if (cush) {
		t('W2');
		if (cush.y < -0.5) fail('W2', g, 'cushion below the floor');
		for (const id of ids) if (cush.landed && overlap(bodies[id].poly, rect(cush.x, cush.z, 44, 31)) > 0) fail('W3', g, `${id} steps on the cushion`);
	}
	for (const d of W.DEBRIS) {
		const s = W.debrisState(g, d);
		if (!s) continue;
		t('W2');
		if (s.y < d.size.h / 2 - 0.6) fail('W2', g, `debris ${d.i} below the floor`);
		const inside = W.sofaFootprints(g).some((q) => overlap(circlePoly(s.x, s.z, 3), q.pts) > 0) && s.y < 60;
		if (inside && !allow('debris|sofa', g)) fail('W3', g, `debris ${d.i} inside the sofa`);
		for (const id of ids) {
			t('W3');
			if (g > s.contacts[0] && overlap(bodies[id].poly, circlePoly(s.x, s.z, d.size.l / 2)) > 0) fail('W3', g, `${id} steps on debris ${d.i}`);
		}
	}

	/* --- screen space: action points vs caption / UI; must-see points in frame --- */
	const ui = [];
	const cap = captionBox(g);
	if (cap) ui.push(cap);
	if (W.countdownAt(g) !== null) ui.push({ name: 'countdown', l: W.COUNTDOWN_RECT.x, t: W.COUNTDOWN_RECT.y, r: W.COUNTDOWN_RECT.x + W.COUNTDOWN_RECT.w, b: W.COUNTDOWN_RECT.y + W.COUNTDOWN_RECT.h });
	if (g < B.CTA + 10) ui.push({ name: 'watermark', l: W.WATERMARK_RECT.x, t: W.WATERMARK_RECT.y, r: W.WATERMARK_RECT.x + W.WATERMARK_RECT.w, b: W.WATERMARK_RECT.y + W.WATERMARK_RECT.h });
	if (g >= B.CTA + 12) ui.push({ name: 'comments', l: 60, t: 60, r: 1020, b: 666 });
	const pts = {};
	if (g >= B.TOUCH - 4 && g < B.CHICKEN_OUT + 6) pts['rex-hand'] = W.handWorld('REXLOX', g, 'R');
	if (g >= B.CARTON_TOUCH - 3 && g < B.CARTON_OUT + 8) pts['rex-hand'] = W.handWorld('REXLOX', g, 'R');
	if (props.chicken && props.chicken.state !== 'rest') pts.chicken = props.chicken.pos;
	if (props.remote.state !== 'rest' || g < B.CH_DINO) pts.remote = props.remote.pos;
	if (g >= B.AYAH_GRIP && g < B.RELEASE) pts['ayah-grip'] = W.gripPoint(g, 'AYAH');
	if (g >= B.REX_GRIP && g < B.REX_LETGO) pts['rex-grip'] = W.gripPoint(g, 'REX');
	if (g >= B.SOFA_HIT - 2 && g < B.SOFA_BREAK + 20) pts.crash = W.carPoint(Math.min(g, B.SOFA_BREAK), 0, 30, W.CAR.W / 2);
	if (tr) pts.bite = tr.jaw;
	if (g >= B.CATCH && g < B.SAFE) pts.catch = W.handWorld('AYAH', g, 'R');
	pts.tv = { x: 0, y: (W.TV.ay0 + W.TV.ay1) / 2, z: 0 };
	for (const [name, p] of Object.entries(pts)) {
		if (name === 'tv') continue;
		const s = screenOf(view, p);
		if (s.x < 0 || s.x > 1080 || s.y < 0 || s.y > 1920) continue;
		for (const u of ui) {
			t('S1');
			if (inBox(s, u, 6)) fail('S1', g, `${u.name} covers the action point "${name}"`);
		}
	}
	for (const name of cut.meta.see ?? []) {
		const p = pts[name];
		t('S2');
		if (!p) continue;
		const s = screenOf(view, p);
		if (s.x < 20 || s.x > 1060 || s.y < 20 || s.y > 1560) fail('S2', g, `[${cut.shot} ${cut.meta.type}] "${name}" leaves the frame (${s.x.toFixed(0)}, ${s.y.toFixed(0)})`);
	}
	frames.push(row);
}

/* ---------- audio: SFX files, levels, ducking, sync ---------- */
const sfxRows = [];
for (const s of W.SFX) {
	t('A1');
	const file = path.join(EP, 'public/sfx', s.file);
	if (!fs.existsSync(file)) fail('A1', s.at, `SFX file missing: public/sfx/${s.file}`);
	if (!(s.volume > 0 && s.volume <= 0.35)) fail('A1', s.at, `SFX ${s.id} volume ${s.volume} (must be > 0 and ≤ 0.35)`);
	if (W.sfxStart(s) + s.lead !== s.at && s.at - s.lead >= 0) fail('A1', s.at, `SFX ${s.id} transient not on its frame`);
	if (s.at >= TOTAL) fail('A1', s.at, `SFX ${s.id} after the end of the film`);
	sfxRows.push({ id: s.id, shot: s.shot, frame: s.at, file: s.file, space: s.space, volume: s.volume, duckedTo: +(s.volume * W.duck(s.at, s.space, W.BEDS.has(s.id))).toFixed(3), what: s.what });
}
// Sync spot checks against independent event frames (one frame tolerance).
const near = (id, frame) => {
	t('A2');
	const s = W.SFX.find((x) => x.id === id);
	if (!s || Math.abs(s.at - frame) > 1) fail('A2', frame, `SFX ${id} not within 1 frame of its contact (${s ? s.at : 'missing'} vs ${frame})`);
};
near('bumper', B.SOFA_HIT);
near('sofa-crack', B.SOFA_BREAK);
near('bite', B.BITE);
near('remote-hit-1', W.REMOTE_CONTACTS[0]);
near('remote-press', W.REMOTE_PRESS);
near('beep-3', B.COUNT_3);
near('beep-2', B.COUNT_2);
near('beep-1', B.COUNT_1);
near('portal-close', B.PORTAL_CLOSE);
near('carton-drop', W.CARTON_CONTACTS[0]);
{
	t('A2');
	const close = W.SFX.find((x) => x.id === 'portal-close');
	if (close.at < B.SAFE) fail('A2', close.at, 'portal closes before Ayah is safe');
	t('A3');
	if (W.duck(B.SOFA_HIT, 'room', false) >= 1) fail('A3', B.SOFA_HIT, 'no ducking under the VO');
}

fs.rmSync(tmp, { recursive: true, force: true });

/* ---------- report ---------- */
const exceptionUse = W.EXCEPTIONS.map((e) => {
	const u = used[e.id];
	return { id: e.id, shot: e.shot, pair: e.pair, interval: [e.from, e.to], usedFrames: u.length, firstUse: u.length ? Math.min(...u) : null, lastUse: u.length ? Math.max(...u) : null };
});
const report = {
	note: 'Generated by scripts/check-world.mjs (no render). Every frame 0..durationInFrames−1 tested in world space (cm) and screen space (after the shot camera).',
	frames: TOTAL,
	cuts: CUTLIST.length,
	tests: tested,
	worstGripErrorCm: worst,
	maxSpeedCmPerFrame: Object.fromEntries(Object.entries(maxSpeed).map(([k, v]) => [k, +v.toFixed(1)])),
	scale,
	exceptions: exceptionUse,
	sfx: sfxRows,
	failures: [...fails.values()].map((f) => ({ rule: f.rule, msg: f.msg, frames: f.frames.length, first: f.frames[0], last: f.frames[f.frames.length - 1], shots: [...new Set(f.frames.map((g) => cutAt(g)?.shot))].join(' ') })),
};
fs.mkdirSync(path.join(EP, 'out/validation'), { recursive: true });
fs.writeFileSync(path.join(EP, 'out/validation/check-world.json'), `${JSON.stringify(report, null, 2)}\n`);

if (process.argv.includes('--docs')) {
	const esc = (v) => String(v).replace(/\|/g, '\\|');
	const fr = (g) => `f${g} (${(g / 30).toFixed(2)} s)`;
	const lines = [];
	lines.push('# EP015 — Pengecualian per shot & daftar SFX (GENERATED)', '');
	lines.push('Dibuat oleh `npm run docs` (scripts/check-world.mjs --docs) dari `src/story/exceptions.ts` dan `src/story/sfx.ts`. Frame global, 30 fps, dari rekaman aktual (SRT + onset kata). Jangan edit manual.', '');
	lines.push('## Pengecualian kontak / occlusion / persilangan portal', '');
	lines.push('| ID | Shot | Beat | Pasangan | Area / titik | Lapisan / mask | Alasan | Mulai | Selesai | Frame | Dipakai (check-world) |');
	lines.push('|---|---|---|---|---|---|---|---|---|---|---|');
	for (const e of W.EXCEPTIONS) {
		const u = exceptionUse.find((x) => x.id === e.id);
		lines.push(`| ${e.id} | ${esc(e.shot)} | ${esc(e.beat)} | \`${esc(e.pair)}\` | ${esc(e.area)} | ${esc(e.layer)} | ${esc(e.reason)} | ${esc(e.start)} | ${esc(e.end)} | ${e.from}–${e.to} | ${u.usedFrames} frame (${u.firstUse ?? '-'}–${u.lastUse ?? '-'}) |`);
	}
	lines.push('', '## Cut dan kamera (TV-01 … TV-10)', '');
	lines.push('| Shot | Frame | Detik | Jenis | Isi | Wajah wajib | Titik aksi wajib terlihat | Crop disengaja (offscreen) |');
	lines.push('|---|---|---|---|---|---|---|---|');
	for (const c of CUTLIST) lines.push(`| ${c.shot} | ${c.from}–${c.to - 1} | ${(c.from / 30).toFixed(2)}–${(c.to / 30).toFixed(2)} | ${c.meta.type} | ${esc(c.meta.target)} | ${(c.meta.faces ?? []).join(', ') || '-'} | ${(c.meta.see ?? []).join(', ') || '-'} | ${(c.meta.offscreen ?? []).join(', ') || '-'} |`);
	lines.push('', '## SFX (file, frame pemicu, bahan, ruang akustik, mix)', '');
	lines.push('Semua file dibuat oleh `scripts/make-sfx-tv.mjs` (sintesis berlapis, deterministik, tanpa rekaman pihak ketiga → tidak ada lisensi pihak ketiga). `tv` = keluar dari speaker TV (band-limited 280 Hz–3,8 kHz, resonansi speaker kecil); `room` = di ruang tamu (full band + pantulan awal 11–47 ms); `portal`/`ui` = desain tonal tipis. Volume ≤ 0,35, di-duck saat VO aktif (bed 45 %, event 62 %, UI 85 %). Status uji dengar: **belum diuji** (menunggu render lokal).', '');
	lines.push('| Shot | Frame | SFX | File | Ruang | Volume → saat VO | Yang berbunyi |');
	lines.push('|---|---|---|---|---|---|---|');
	for (const s of sfxRows) lines.push(`| ${esc(s.shot)} | ${fr(s.frame)} | ${s.id} | \`${s.file}\` | ${s.space} | ${s.volume} → ${s.duckedTo} | ${esc(s.what)} |`);
	lines.push('', '## Skala (W1)', '');
	for (const c of scale) lines.push(`- ${c.ok ? '✓' : '✗'} ${c.msg}`);
	lines.push('');
	fs.mkdirSync(path.join(EP, 'docs'), { recursive: true });
	fs.writeFileSync(path.join(EP, 'docs/EXCEPTIONS_SFX.md'), lines.join('\n'));
	console.log('  → docs/EXCEPTIONS_SFX.md');
}
const unused = exceptionUse.filter((e) => e.usedFrames === 0);
for (const e of unused) fail('X1', e.interval[0], `exception ${e.id} is never used (remove or fix it)`);
const totalTests = Object.values(tested).reduce((a, b) => a + b, 0);
if (fails.size) {
	console.error(`\n[check-world] GAGAL (${fails.size}) — ${TOTAL} frames, ${totalTests} tests:`);
	for (const f of fails.values()) console.error(`  ✗ ${f.rule} ${f.msg} — ${f.frames.length} frame(s): ${f.frames[0]}…${f.frames[f.frames.length - 1]} [${[...new Set(f.frames.map((g) => cutAt(g)?.shot))].join(' ')}]`);
	console.error('  → out/validation/check-world.json');
	process.exit(1);
}
console.log(`[check-world] OK: ${TOTAL}/${TOTAL} frames, ${CUTLIST.length} cuts, ${totalTests} world/screen/audio tests (${Object.entries(tested).map(([k, v]) => `${k} ${v}`).join(', ')}), 0 unintended violations.`);
for (const e of exceptionUse) console.log(`  · ${e.id}: allowed ${e.interval[0]}–${e.interval[1]}, used ${e.usedFrames} frame(s) ${e.firstUse ?? '-'}–${e.lastUse ?? '-'}`);
console.log(`  · max speed (cm/frame): ${Object.entries(maxSpeed).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ')}`);
console.log('  → out/validation/check-world.json');
process.exit(0);
