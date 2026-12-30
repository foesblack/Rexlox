/**
 * Shared director kit for the 3D episodes from EP018 on (taken from the EP017 director):
 * cast registry, pose helpers (all eased, no snaps), talking mouths from the word timings,
 * camera helpers and the shot list. An episode's world.ts builds its sets, cast and
 * blocking with these, so visual-check / cut-check read the same API as before.
 */
import * as THREE from 'three';
import UTT from '../data/utterances.json';
import { type Actor, FACE, type Face, walkCycle } from '../three/r6';
import { ease } from '../three/util';

export type Utt = { id: string; start: number; end: number; text: string; words: [string, number, number][] };
export const UL = UTT as unknown as Utt[];
export const UT: Record<string, Utt> = Object.fromEntries(UL.map((u) => [u.id, u]));
/** start of word i (0-based) of an utterance */
export const W = (id: string, i: number) => UT[id].words[Math.min(i, UT[id].words.length - 1)][1];
/** end of an utterance */
export const E = (id: string) => UT[id].end;
export const S = (id: string) => UT[id].start;

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const seg = (t: number, a: number, b: number) => ease(cl((t - a) / (b - a)));
export const faceTo = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(to.x - from.x, to.z - from.z);

export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov?: number; ap?: number; focus?: number; insert?: boolean };
export type FrameInfo = {
	cam: Cam;
	shot: number;
	set: string;
	warm: number;
	contacts: [Actor, Actor][];
	air: Set<Actor>;
	held: Set<THREE.Object3D>;
	flash: number;
};

export const HAPPY: Partial<Face> = { mouth: 'grin', open: 0.6, eyes: 'smile' };
export const WORRY: Partial<Face> = { mouth: 'o', open: 0.5, pupil: 0.6, brow: 1, browTilt: 0.25 };
export const SHOCK: Partial<Face> = { mouth: 'o', open: 0.9, pupil: 0.45, brow: 1, browTilt: 0.2 };
export const ANGRY: Partial<Face> = { mouth: 'yell', open: 0.6, brow: 1, browTilt: -0.3 };
export const SAD: Partial<Face> = { mouth: 'frown', browTilt: 0.4, brow: 1, pupil: 0.85 };

export function createKit(scene: THREE.Scene) {
	const all: Actor[] = [];
	const counters = new Map<Actor, { sprite: THREE.Sprite }>();
	const props: THREE.Object3D[] = [];
	const baseScale = new Map<Actor, number>();
	const mk = <T extends Actor>(a: T, scale = 1) => {
		scene.add(a.root);
		all.push(a);
		a.root.scale.setScalar(scale);
		baseScale.set(a, scale);
		const sp = new THREE.Sprite();
		sp.visible = false;
		counters.set(a, { sprite: sp });
		return a;
	};
	const addProp = <T extends THREE.Object3D>(o: T, parent: THREE.Object3D = scene) => {
		props.push(o);
		parent.add(o);
		return o;
	};
	const reset = (a: Actor) => {
		a.root.visible = true;
		a.root.rotation.set(0, 0, 0);
		a.root.scale.setScalar(baseScale.get(a) ?? 1);
		a.root.userData.pose = 'stand';
		a.body.position.set(0, 0, 0);
		a.body.rotation.set(0, 0, 0);
		a.head.rotation.set(0, 0, 0);
		for (const l of a.legs) l.rotation.set(0, 0, 0);
		for (const r of a.arms) r.rotation.set(0, 0, 0);
		if (a.skirt) {
			a.skirt.scale.y = 1;
			a.skirt.position.y = (a.skirt.userData.y0 ??= a.skirt.position.y);
		}
	};
	const place = (a: Actor, p: THREE.Vector3, ry: number) => {
		a.root.position.copy(p);
		a.root.rotation.y = ry;
	};
	const hide = (...as: Actor[]) => as.forEach((a) => (a.root.visible = false));
	const sit = (a: Actor, seatTop: number, k = 1) => {
		const s = a.root.scale.y;
		a.legs[0].rotation.x = a.legs[1].rotation.x = -1.5 * k;
		a.root.position.y = lerp(a.root.position.y, seatTop + (0.25 - a.hip) * s, k);
		a.root.userData.pose = k > 0.5 ? 'sit' : 'stand';
		if (a.skirt && k > 0.5) {
			a.skirt.scale.y = 0.35;
			a.skirt.position.y = a.hip + 0.02;
		}
	};
	/** lying on the back (bed), head towards -z of the actor's yaw */
	const lie = (a: Actor, top: number) => {
		a.root.userData.pose = 'lie';
		a.root.position.y = top + 0.3 * a.root.scale.y;
		a.body.rotation.x = -Math.PI / 2;
		a.body.position.z = 0;
	};
	const wave = (a: Actor, t: number, k: number, seed = 0, big = 1) => {
		const ph = t * 2 * Math.PI * 1.55 + seed;
		a.arms[1].rotation.z = (2.45 + Math.sin(ph) * 0.38 * big) * k;
		a.arms[1].rotation.x = -0.12 * k;
		a.body.rotation.z = Math.sin(ph) * 0.02 * k;
	};
	const waveCam = (a: Actor, t: number, k: number, seed = 0) => {
		const ph = t * 2 * Math.PI * 1.55 + seed;
		a.arms[1].rotation.x = -2.6 * k;
		a.arms[1].rotation.z = Math.sin(ph) * 0.3 * k;
		a.body.rotation.z = Math.sin(ph) * 0.02 * k;
	};
	/** cheer: both arms up, forward (no sideways reach) */
	const cheer = (a: Actor, t: number, k: number, seed = 0) => {
		const ph = t * 2 * Math.PI * 1.7 + seed;
		a.arms[1].rotation.x = -(2.7 + Math.sin(ph) * 0.2) * k;
		a.arms[0].rotation.x = -(2.7 + Math.sin(ph + 1.2) * 0.2) * k;
		a.body.position.y += Math.abs(Math.sin(ph)) * 0.05 * k;
	};
	const armsCrossed = (a: Actor, k: number) => {
		a.arms[0].rotation.x = -1.2 * k;
		a.arms[1].rotation.x = -1.2 * k;
		a.arms[0].rotation.z = 0.55 * k;
		a.arms[1].rotation.z = -0.55 * k;
	};
	const point = (a: Actor, k: number, t = 0) => {
		a.arms[1].rotation.x = -1.5 * k + Math.sin(t * 9) * 0.06 * k;
	};
	const handsUp = (a: Actor, k: number) => {
		a.arms[0].rotation.x = a.arms[1].rotation.x = -0.9 * k;
		a.arms[0].rotation.z = 0.35 * k;
		a.arms[1].rotation.z = -0.35 * k;
	};
	const shake = (a: Actor, t: number, k: number) => {
		a.arms[0].rotation.x = (-0.5 + Math.sin(t * 34) * 0.12) * k;
		a.arms[1].rotation.x = (-0.5 + Math.sin(t * 31 + 1) * 0.12) * k;
	};
	const walkTo = (a: Actor, from: THREE.Vector3, to: THREE.Vector3, t: number, t0: number, t1: number, speed = 1.45) => {
		const k = cl((t - t0) / (t1 - t0));
		const kk = k < 0.15 ? (k * k) / 0.3 : k > 0.85 ? 1 - ((1 - k) * (1 - k)) / 0.3 : k - 0.075;
		const u = cl(kk / 0.85);
		place(a, from.clone().lerp(to, u), faceTo(from, to));
		const amt = seg(t, t0, t0 + 0.25) * (1 - seg(t, t1 - 0.25, t1));
		if (amt > 0) walkCycle(a, t, amt, speed, 0.55);
		return k >= 1;
	};
	const breatheIdle = (a: Actor, t: number, seed = 0, k = 1) => {
		const ph = t * 1.6 + seed;
		a.body.position.y += Math.sin(ph) * 0.012 * k;
		a.head.rotation.x += Math.sin(ph + 0.6) * 0.02 * k;
		a.arms[0].rotation.z += -0.04 - Math.sin(ph) * 0.02 * k;
		a.arms[1].rotation.z += 0.04 + Math.sin(ph) * 0.02 * k;
	};
	/** utterance ids each actor speaks (mouth moves on its words) */
	const lines = new Map<Actor, string[]>();
	const speaks = (a: Actor, prefix: string) => lines.set(a, UL.filter((u) => u.id.startsWith(prefix)).map((u) => u.id));
	const talk = (a: Actor, t: number) => {
		for (const id of lines.get(a) ?? []) {
			const u = UT[id];
			if (t < u.start - 0.02 || t > u.end + 0.02) continue;
			for (const [, s, e] of u.words) if (t >= s - 0.02 && t <= e) return 0.35 + 0.55 * Math.abs(Math.sin((t - s) * 13));
			return 0.15;
		}
		return 0;
	};
	const faceOf = (a: Actor, t: number, f: Partial<Face> = {}) => {
		const e: Face = { ...FACE, ...f };
		const off = all.indexOf(a) * 0.73;
		const bp = (t + off) % 3.1;
		if (bp < 0.12 && e.eyes === 'open') e.blink = Math.max(e.blink, 1 - Math.abs(bp - 0.06) / 0.06);
		const o = talk(a, t);
		if (o > 0) {
			if (e.mouth === 'smile' || e.mouth === 'flat' || e.mouth === 'frown') e.mouth = e.mouth === 'smile' ? 'grin' : 'o';
			e.open = o;
			a.head.rotation.x += Math.sin(t * 7.3) * 0.025;
		}
		a.setFace(e);
	};

	// ---------- cameras ----------
	const _h = new THREE.Vector3();
	const headOf = (a: Actor) => {
		a.root.updateMatrixWorld(true);
		return a.head.getWorldPosition(_h).clone().add(V(0, 0.45 * a.root.scale.y, 0));
	};
	/** camera in front of an actor's face: d = distance (×1.45, min minD), ang = yaw offset from facing */
	const faceCam = (a: Actor, d: number, ang: number, up: number, fov: number, lookY = 0, ap = 0.006, minD = 3.6): Cam => {
		const h = headOf(a);
		d = Math.max(d * 1.45, minD);
		const ry = a.root.rotation.y + ang;
		const pos = h.clone().add(V(Math.sin(ry) * d, up, Math.cos(ry) * d));
		const look = h.clone().add(V(0, lookY, 0));
		return { pos, look, fov, ap, focus: pos.distanceTo(h) };
	};
	/** two-shot: camera on the side of the pair, looking at their midpoint */
	const pairCam = (a: Actor, b: Actor, d: number, side: number, up: number, fov: number, lookY = -0.1): Cam => {
		const ha = headOf(a), hb = headOf(b);
		const mid = ha.clone().lerp(hb, 0.5);
		const ab = hb.clone().sub(ha).setY(0).normalize();
		const n = V(-ab.z, 0, ab.x).multiplyScalar(side);
		const pos = mid.clone().addScaledVector(n, d).add(V(0, up, 0));
		return { pos, look: mid.clone().add(V(0, lookY, 0)), fov, ap: 0.004, focus: pos.distanceTo(mid) };
	};
	const drift = (c: Cam, u: number, push: number) => {
		const dir = c.look.clone().sub(c.pos);
		c.pos.addScaledVector(dir, push * u);
		if (c.focus) c.focus *= 1 - push * u;
		return c;
	};
	const fixed = (p: THREE.Vector3, l: THREE.Vector3, fov: number, ap = 0.002, focus?: number): Cam => ({ pos: p.clone(), look: l.clone(), fov, ap, focus: focus ?? p.distanceTo(l) });
	const mv = (a: THREE.Vector3, b: THREE.Vector3, u: number) => a.clone().lerp(b, ease(u));
	const insertAt = (p: THREE.Vector3, off: THREE.Vector3, u: number, fov = 36): Cam => {
		const pos = p.clone().add(off.clone().multiplyScalar(1 - 0.18 * ease(u)));
		return { ...fixed(pos, p.clone().add(V(0, 0.08, 0)), fov, 0.008), insert: true };
	};

	type Shot = { at: number; set: string; cam: (t: number, u: number) => Cam };
	const shots: Shot[] = [];
	const shot = (at: number, set: string, cam: (t: number, u: number) => Cam) => shots.push({ at, set, cam });
	const shotAt = (t: number, dur: number) => {
		let id = 0;
		for (let i = 0; i < shots.length; i++) if (t >= shots[i].at) id = i;
		const sh = shots[id];
		const t1 = shots[id + 1]?.at ?? dur;
		return { id, sh, u: cl((t - sh.at) / Math.max(0.01, t1 - sh.at)) };
	};

	return {
		all, counters, props, baseScale, mk, addProp, reset, place, hide, sit, lie, wave, waveCam, cheer, armsCrossed, point, handsUp, shake,
		walkTo, breatheIdle, speaks, talk, faceOf, headOf, faceCam, pairCam, drift, fixed, mv, insertAt, shots, shot, shotAt,
	};
}
