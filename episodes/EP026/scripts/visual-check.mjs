/**
 * VISUAL_VALIDATION.md — automatic check of EVERY frame (owner rule:
 * ZERO unintended visual violations). Runs the episode director
 * (src/episode/world.ts buildDirector) in Node, no rendering, and tests:
 *   CAMERA_CLIP      camera inside a set object or too close to a body
 *   BODY_OVERLAP     two bodies intersect (unless the shot declares the contact)
 *   SET_OVERLAP      a body intersects furniture / walls / props
 *   FLOAT / SINK     standing feet above or inside the floor
 *   FACE_BLOCKED     something stands between the camera and a featured face
 *   UI_OVER_FACE     caption or comments panel covers a face or its number
 *   FRAME_CUT        a featured face or its number is cut by the frame edge
 *   NUMBER_OVER_FACE a floating number covers another featured face
 *   CAM_JUMP         camera position snaps > 0.6 m between frames of one shot
 *   FACE_AWAY        a featured person big in frame shows the back of the head
 *   FG_BLOCK         something near the lens covers > 20% of the frame in front of the featured people
 *   POP              a person appears or disappears mid-shot (no cut)
 * Usage: node scripts/visual-check.mjs [fromSec] [toSec]   → out/visual-report.json
 * Exit code 1 when any violation is found.
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FPS = 30, WIDTH = 1080, HEIGHT = 1920;

// canvas-free stub (textures are never uploaded here)
const ctx = new Proxy({}, { get: (_o, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'canvas' ? {} : () => ctx), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) };
globalThis.window = globalThis;

fs.mkdirSync(path.join(EP, 'out'), { recursive: true });
const outfile = path.join(EP, 'out/.director.mjs');
await build({ entryPoints: [path.join(EP, 'src/episode/world.ts')], bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'error', external: ['three', 'three/*'], loader: { '.json': 'json' } });
const M = await import(pathToFileURL(outfile).href + '?' + Date.now());
const THREE = await import('three');
const captions = JSON.parse(fs.readFileSync(path.join(EP, 'src/generated/captions.json'), 'utf8'));

const scene = new THREE.Scene();
const D = M.buildDirector(scene);
const camera = new THREE.PerspectiveCamera(40, WIDTH / HEIGHT, 0.05, 600);
const from = +(process.argv[2] ?? 0), to = +(process.argv[3] ?? M.DURATION);
const nFrames = Math.ceil(M.DURATION * FPS);

// ---------- classify objects ----------
const actorOf = new Map(); // mesh -> actor
for (const a of D.all) a.root.traverse((o) => actorOf.set(o, a));
const dyn = new Set();
for (const p of D.props) p.traverse((o) => dyn.add(o));
for (const c of D.counters.values()) dyn.add(c.sprite);
const statics = [];
scene.updateMatrixWorld(true);
scene.traverse((o) => {
	if (!o.isMesh || actorOf.has(o) || dyn.has(o) || o.userData.decor) return; // decor: flat leaves, falling leaves, birds, fan blades
	const b = new THREE.Box3().setFromObject(o);
	const s = b.getSize(new THREE.Vector3());
	if (s.x > 60 || s.z > 60) return; // sky dome, grass, roads, hill
	statics.push({ o, b, floor: s.y < 0.3 && b.max.y < 0.3 });
});
const visibleChain = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };

// ---------- helpers ----------
const box = (o, shrink = 0) => { const b = new THREE.Box3().setFromObject(o); if (shrink) b.expandByScalar(-shrink); return b; };
/** a prop's box without its decor parts (flashlight beams) */
const propBox = (o) => { const b = new THREE.Box3(); o.traverse((m) => { if (m.isMesh && !m.userData.decor && visibleChain(m)) b.union(new THREE.Box3().setFromObject(m)); }); return b; };
const project = (v) => { const p = v.clone().project(camera); return { x: (p.x * 0.5 + 0.5) * WIDTH, y: (1 - (p.y * 0.5 + 0.5)) * HEIGHT, z: p.z }; };
const rectOf = (b3) => {
	const pts = [];
	for (const x of [b3.min.x, b3.max.x]) for (const y of [b3.min.y, b3.max.y]) for (const z of [b3.min.z, b3.max.z]) pts.push(project(new THREE.Vector3(x, y, z)));
	if (pts.some((p) => p.z > 1 || p.z < -1)) return null;
	return { x0: Math.min(...pts.map((p) => p.x)), x1: Math.max(...pts.map((p) => p.x)), y0: Math.min(...pts.map((p) => p.y)), y1: Math.max(...pts.map((p) => p.y)) };
};
const area = (r) => Math.max(0, r.x1 - r.x0) * Math.max(0, r.y1 - r.y0);
const inter = (a, b) => area({ x0: Math.max(a.x0, b.x0), x1: Math.min(a.x1, b.x1), y0: Math.max(a.y0, b.y0), y1: Math.min(a.y1, b.y1) });
const insideFrac = (r) => inter(r, { x0: 0, x1: WIDTH, y0: 0, y1: HEIGHT }) / Math.max(1, area(r));
const spriteRect = (s) => {
	const c = s.position;
	const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(s.scale.x / 2);
	const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion).multiplyScalar(s.scale.y / 2 * 0.62);
	const ps = [c.clone().add(right).add(up), c.clone().sub(right).add(up), c.clone().add(right).sub(up), c.clone().sub(right).sub(up)].map(project);
	if (ps.some((p) => p.z > 1 || p.z < -1)) return null;
	return { x0: Math.min(...ps.map((p) => p.x)), x1: Math.max(...ps.map((p) => p.x)), y0: Math.min(...ps.map((p) => p.y)), y1: Math.max(...ps.map((p) => p.y)) };
};
const nameOf = (a) => {
	for (const k of Object.keys(D.named ?? {})) if (D.named[k] === a) return k;
	return 'npc' + D.all.indexOf(a);
};
const ray = new THREE.Raycaster();
/** precise-enough test of a world AABB (body part) against a mesh: oriented box for boxes, true shape for cylinders/spheres */
const _inv = new THREE.Matrix4(), _p = new THREE.Vector3();
const insideShape = (o, q) => {
	const g = o.geometry, pr = g.parameters || {};
	_p.copy(q).applyMatrix4(_inv);
	if (g.type === 'CylinderGeometry' || g.type === 'ConeGeometry') {
		const h = pr.height, rt = g.type === 'ConeGeometry' ? 0 : pr.radiusTop, rb = g.type === 'ConeGeometry' ? pr.radius : pr.radiusBottom;
		if (Math.abs(_p.y) > h / 2) return false;
		const r = rb + (rt - rb) * ((_p.y + h / 2) / h);
		const seg = pr.radialSegments;
		if (seg && seg <= 6) { // polygon: test against the inscribed polygon
			const a = Math.atan2(_p.x, _p.z) - (pr.thetaStart || 0), k = (2 * Math.PI) / seg;
			const local = ((a % k) + k) % k - k / 2;
			return Math.hypot(_p.x, _p.z) * Math.cos(local) <= r * Math.cos(k / 2);
		}
		return Math.hypot(_p.x, _p.z) <= r;
	}
	if (g.type === 'SphereGeometry') return _p.length() <= pr.radius;
	if (!g.boundingBox) g.computeBoundingBox();
	return g.boundingBox.clone().expandByScalar(-0.02).containsPoint(_p);
};
const partHits = (b, s) => {
	if (!b.intersectsBox(s.b)) return false;
	const o = s.o;
	_inv.copy(o.matrixWorld).invert();
	// sample the body box (4×4×4) inside the shape, and the shape's own samples inside the body box
	const q = new THREE.Vector3();
	for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) {
		q.set(b.min.x + (b.max.x - b.min.x) * (i / 3), b.min.y + (b.max.y - b.min.y) * (j / 3), b.min.z + (b.max.z - b.min.z) * (k / 3));
		if (insideShape(o, q)) return true;
	}
	const pos = o.geometry.attributes.position;
	if (!pos) return false;
	const step = Math.max(1, Math.floor(pos.count / 400));
	for (let i = 0; i < pos.count; i += step) {
		q.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
		if (b.containsPoint(q)) return true;
	}
	return false;
};

const issues = [];
const report = (f, shot, type, who, detail = '') => issues.push({ f, t: +(f / FPS).toFixed(2), shot, type, who, detail });
let prevCam = null;
let prevShot = -1, prevOn = new Set(), prevVis = new Set();

for (let f = Math.floor(from * FPS); f < Math.min(nFrames, Math.ceil(to * FPS)); f++) {
	const t = f / FPS;
	const F = D.apply(t);
	scene.updateMatrixWorld(true);
	const c = F.cam;
	camera.position.copy(c.pos);
	camera.up.set(0, 1, 0);
	camera.lookAt(c.look);
	camera.fov = c.fov ?? 40;
	camera.updateProjectionMatrix();
	camera.updateMatrixWorld(true);
	const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
	const vis = D.all.filter((a) => a.root.visible);
	const parts = new Map(vis.map((a) => [a, { torso: box(a.torso, 0.04), head: box(a.head, 0.05), legs: a.legs.map((l) => box(l, 0.04)), arms: a.arms.map((l) => box(l, 0.06)) }]));
	const contact = (a, b) => F.contacts.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

	// CAMERA_CLIP
	for (const s of statics) if (visibleChain(s.o) && s.b.containsPoint(c.pos)) { report(f, F.shot, 'CAMERA_CLIP', s.o.name || s.o.geometry?.type, c.pos.toArray().map((v) => v.toFixed(2)).join(',')); break; }
	for (const [a, p] of parts) if ([p.torso, p.head].some((b) => b.distanceToPoint(c.pos) < 0.25)) report(f, F.shot, 'CAMERA_CLIP', nameOf(a), 'camera inside/at a body');

	// BODY_OVERLAP
	for (let i = 0; i < vis.length; i++)
		for (let j = i + 1; j < vis.length; j++) {
			const a = vis[i], b = vis[j];
			if (a.root.position.distanceTo(b.root.position) > 3.5 || contact(a, b)) continue;
			const A = parts.get(a), B = parts.get(b);
			const core = (P) => [P.torso, P.head, ...P.legs];
			const hit = core(A).some((x) => core(B).some((y) => x.intersectsBox(y))) || A.arms.some((x) => [B.torso, B.head].some((y) => x.intersectsBox(y))) || B.arms.some((x) => [A.torso, A.head].some((y) => x.intersectsBox(y)));
			if (hit) report(f, F.shot, 'BODY_OVERLAP', nameOf(a) + '+' + nameOf(b));
		}

	// SET_OVERLAP + FLOAT/SINK
	const dynBoxes = [];
	for (const p of D.props) if (visibleChain(p) && !F.held.has(p)) p.traverse((o) => { if (o.isMesh && !o.userData.decor && visibleChain(o)) dynBoxes.push({ o, b: box(o, 0.0), floor: false }); });
	for (const [a, P] of parts) {
		const ap = a.root.position;
		const near = statics.filter((s) => !s.floor && visibleChain(s.o) && Math.abs(s.b.min.x - ap.x) < 8 && Math.abs(s.b.min.z - ap.z) < 8).concat(dynBoxes);
		const sitting = a.root.userData.pose !== 'stand';
		const mine = sitting ? [P.torso, P.head] : [P.torso, P.head, ...P.legs];
		for (const s of near) {
			if (mine.some((x) => partHits(x, s))) { report(f, F.shot, 'SET_OVERLAP', nameOf(a), (s.o.geometry?.type ?? s.o.type) + ' ' + s.b.getSize(new THREE.Vector3()).toArray().map((v) => v.toFixed(2)).join('x') + ' @' + s.b.getCenter(new THREE.Vector3()).toArray().map((v) => v.toFixed(1)).join(',')); break; }
		}
		if (F.air.has(a) || sitting) continue;
		const foot = Math.min(...P.legs.map((l) => l.min.y)) - 0.04; // undo shrink
		const fx = ap.x, fz = ap.z;
		let ground = -0.02;
		for (const s of statics) {
			const b = s.b;
			if (fx < b.min.x || fx > b.max.x || fz < b.min.z || fz > b.max.z || !visibleChain(s.o)) continue;
			if (b.min.y <= foot + 0.12 && b.max.y > ground && b.max.y < foot + 0.4) ground = b.max.y;
		}
		const fl = M.floorAt(fx, fz);
		if (Math.abs(fx) < 150 && Math.abs(fz) < 150) ground = Math.max(ground, fl);
		else ground = Math.max(ground, 0);
		const gap = foot - ground;
		if (gap > 0.07) report(f, F.shot, 'FLOAT', nameOf(a), 'gap ' + gap.toFixed(2));
		else if (gap < -0.12) report(f, F.shot, 'SINK', nameOf(a), 'gap ' + gap.toFixed(2));
	}

	// featured faces
	const meshes = [];
	scene.traverseVisible((o) => { if (o.isMesh) meshes.push(o); });
	const cap = captions.find((x) => t >= x.from && t < x.to);
	const capRect = cap ? { x0: 540 - (cap.text.length * 27 + 40), x1: 540 + (cap.text.length * 27 + 40), y0: 1500, y1: 1615 } : null;
	const panel = t >= M.PANEL_AT ? { x0: 60, x1: 1020, y0: 60, y1: 800 } : M.hudAt && M.hudAt(t) ? M.HUD_RECT : null;
	const onNow = new Set();
	const faces = [];
	for (const [a, P] of parts) {
		const hb = box(a.head, 0);
		if (!frustum.intersectsBox(hb)) continue;
		// silhouette of the head from its real vertices (not the loose box)
		const pts = [];
		const q = new THREE.Vector3();
		a.head.traverse((o) => {
			if (!o.isMesh || !visibleChain(o)) return;
			const pos = o.geometry.attributes.position;
			const step = Math.max(1, Math.floor(pos.count / 120));
			for (let i = 0; i < pos.count; i += step) {
				q.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
				const p = project(q);
				if (p.z < 1 && p.z > -1) pts.push(p);
			}
		});
		const inn = pts.filter((p) => p.x >= 0 && p.x <= WIDTH && p.y >= 0 && p.y <= HEIGHT);
		if (!inn.length) continue;
		onNow.add(a);
		const r = { x0: Math.min(...pts.map((p) => p.x)), x1: Math.max(...pts.map((p) => p.x)), y0: Math.min(...pts.map((p) => p.y)), y1: Math.max(...pts.map((p) => p.y)), inFrac: inn.length / pts.length };
		if (r.y1 - r.y0 < 90) continue; // small in frame: background
		faces.push({ a, r, hb });
	}
	// FG_BLOCK: something between the lens and the featured people covers a big part of the frame
	{
		const subj = faces.filter((x) => D.story.has(x.a));
		if (subj.length && !F.cam.insert) {
			const sd = Math.min(...subj.map((x) => x.hb.getCenter(new THREE.Vector3()).distanceTo(camera.position)));
			const lim = sd * 0.6;
			const cands = [];
			for (const st of statics) {
				if (st.floor || !visibleChain(st.o)) continue;
				const sz = st.b.getSize(new THREE.Vector3());
				if ([sz.x > 6, sz.y > 4, sz.z > 6].filter(Boolean).length >= 2) continue; // walls, ceilings, floors: background
				if (st.b.distanceToPoint(camera.position) < lim) cands.push(st.b);
			}
			for (const [b] of parts) if (!D.story.has(b)) { const bb = box(b.root); if (bb.distanceToPoint(camera.position) < lim) cands.push(bb); }
			for (const pr of D.props) if (visibleChain(pr)) { const bb = propBox(pr); if (!bb.isEmpty() && bb.distanceToPoint(camera.position) < lim) cands.push(bb); }
			if (cands.length) {
				let hit = 0, n = 0;
				const hitSet = new Set();
				const ray = new THREE.Ray(), hp = new THREE.Vector3();
				for (let gx = 0; gx < 8; gx++) for (let gy = 0; gy < 14; gy++) {
					const v = new THREE.Vector3(-1 + (gx + 0.5) / 4, -1 + (gy + 0.5) / 7, 0.5).unproject(camera);
					ray.set(camera.position, v.sub(camera.position).normalize());
					n++;
					{ const hb2 = cands.filter((b) => ray.intersectBox(b, hp) && hp.distanceTo(camera.position) < lim); if (hb2.length) { hit++; for (const b of hb2) hitSet.add(b); } }
				}
				if (hit / n > 0.2) report(f, F.shot, 'FG_BLOCK', 'lens', Math.round((100 * hit) / n) + '% of frame' + (process.env.DBG ? ' ' + [...hitSet].map((b) => b.getCenter(new THREE.Vector3()).toArray().map((v) => v.toFixed(1)).join(',') + '/' + b.getSize(new THREE.Vector3()).toArray().map((v) => v.toFixed(1)).join('x')).join(' ') : ''));
			}
		}
	}
	for (const { a, r, hb } of faces) {
		const who = nameOf(a);
		// FACE_AWAY: a featured person big in frame shows the back of the head
		if (D.story.has(a) && r.y1 - r.y0 > 220 && r.inFrac > 0.5) {
			const fwd = a.head.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
			const toCam = camera.position.clone().sub(hb.getCenter(new THREE.Vector3())).setY(0).normalize();
			if (fwd.dot(toCam) < -0.3) report(f, F.shot, 'FACE_AWAY', who, 'dot ' + fwd.dot(toCam).toFixed(2));
		}
		const cnt = D.counters.get(a).sprite;
		const cr = cnt.visible ? spriteRect(cnt) : null;
		if (D.story.has(a) && r.y1 - r.y0 > 250 && r.inFrac > 0.15 && r.inFrac < 0.8) report(f, F.shot, 'FRAME_CUT', who, 'face ' + [r.x0, r.x1, r.y0, r.y1].map((v) => Math.round(v)).join(',') + (process.env.DBG ? ' head@' + hb.getCenter(new THREE.Vector3()).toArray().map((v) => v.toFixed(2)).join(',') + ' cam@' + camera.position.toArray().map((v) => v.toFixed(2)).join(',') : ''));
		if (D.story.has(a) && cr && insideFrac(cr) < 0.6 && r.inFrac > 0.9) report(f, F.shot, 'FRAME_CUT', who, 'number');
		for (const ui of [capRect, panel]) if (ui && inter(r, ui) > 0.12 * area(r)) report(f, F.shot, 'UI_OVER_FACE', who, ui === panel ? 'panel' : 'caption');
		if (panel && cr && inter(cr, panel) > 0.2 * area(cr)) report(f, F.shot, 'UI_OVER_FACE', who, 'panel over number');
		if (capRect && cr && inter(cr, capRect) > 0.2 * area(cr)) report(f, F.shot, 'UI_OVER_FACE', who, 'caption over number');
		// FACE_BLOCKED: rays to the face centre and two side points
		const hc = hb.getCenter(new THREE.Vector3());
		const side = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(0.22);
		let blocked = 0, by = '';
		for (const p of [hc, hc.clone().add(side), hc.clone().sub(side)]) {
			const d = p.distanceTo(camera.position);
			ray.set(camera.position, p.clone().sub(camera.position).normalize());
			ray.far = d - 0.45;
			ray.near = 0.06;
			const hit = ray.intersectObjects(meshes, false).find((h) => actorOf.get(h.object) !== a && !(h.object.material && h.object.material.transparent && h.object.material.opacity < 0.6));
			if (hit) { blocked++; by = actorOf.has(hit.object) ? nameOf(actorOf.get(hit.object)) : hit.object.geometry?.type + (process.env.DBG ? '@' + hit.point.toArray().map((v) => v.toFixed(2)).join(',') : ''); }
		}
		if (blocked >= 2 && D.story.has(a)) report(f, F.shot, 'FACE_BLOCKED', who, 'by ' + by);
		// NUMBER_OVER_FACE
		for (const b of vis) {
			if (b === a) continue;
			const s = D.counters.get(b).sprite;
			if (!s.visible) continue;
			if (s.position.distanceTo(camera.position) > hc.distanceTo(camera.position)) continue;
			const sr = spriteRect(s);
			if (sr && D.story.has(a) && inter(sr, r) > 0.15 * area(r)) report(f, F.shot, 'NUMBER_OVER_FACE', nameOf(b) + '>' + who);
		}
	}
	// POP (same shot, visible set changed for someone on screen)
	if (F.shot === prevShot) {
		for (const a of prevOn) if (!a.root.visible) report(f, F.shot, 'POP', nameOf(a), 'vanished');
		for (const a of onNow) if (!prevVis.has(a)) report(f, F.shot, 'POP', nameOf(a), 'appeared');
	}
	// CAM_JUMP (camera snaps inside one shot)
	if (F.shot === prevShot && prevCam && camera.position.distanceTo(prevCam) > 0.6) report(f, F.shot, 'CAM_JUMP', 'camera', camera.position.distanceTo(prevCam).toFixed(2) + ' m');
	prevCam = camera.position.clone();
	prevShot = F.shot;
	prevOn = onNow;
	prevVis = new Set(vis);
	if (f % 300 === 0) process.stdout.write(`\r${f}/${nFrames}  issues ${issues.length}   `);
}

// group consecutive frames
const groups = [];
for (const i of issues) {
	const g = groups.find((x) => x.type === i.type && x.who === i.who && x.shot === i.shot && i.f - x.f1 <= 2);
	if (g) { g.f1 = i.f; g.n++; } else groups.push({ type: i.type, who: i.who, shot: i.shot, f0: i.f, f1: i.f, n: 1, detail: i.detail });
}
fs.writeFileSync(path.join(EP, 'out/visual-report.json'), JSON.stringify({ frames: nFrames, checked: [from, to], violations: issues.length, groups }, null, 1));
console.log(`\nframes checked: ${Math.min(nFrames, Math.ceil(to * FPS)) - Math.floor(from * FPS)}, violations: ${issues.length} in ${groups.length} groups`);
for (const g of groups.slice(0, 400)) console.log(`${g.type.padEnd(16)} shot ${String(g.shot).padStart(3)} t ${(g.f0 / FPS).toFixed(2)}-${(g.f1 / FPS).toFixed(2)} ${g.who} ${g.detail}`);
process.exit(issues.length ? 1 : 0);
