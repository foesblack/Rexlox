/**
 * REXLOX Cinematic Director Engine (LF002 proof of concept).
 *
 *  - Character Animation Engine: keyframed joint tracks with per-segment easing
 *    (in = anticipation, out = execution, back = overshoot), so every action reads
 *    anticipation → preparation → execution → contact → reaction → aftermath.
 *  - Facial Expression System: faces blend (numbers ease over ~0.15 s), lip sync from
 *    the dialogue envelope (timing.json), automatic blinks.
 *  - Camera Director: shots carry a purpose; crash zoom, impact shake, handheld drift,
 *    camera motion blur, depth of field per shot.
 *  - Timeline Composer: all times come from the test's timing.json (voice phrases).
 */
import * as THREE from 'three';
import { type Actor, type Face, FACE } from '../three/r6';

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const span = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const eIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const eIn = (x: number) => x * x * x;
export const eBack = (x: number, s = 1.7) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
export const hash = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

/* ---------------- Character Animation Engine ---------------- */

/** joint channels of an R6 actor (radians / units) */
export type Pose = Partial<{
	x: number; y: number; z: number; yaw: number; // root
	by: number; bx: number; bz: number; brx: number; brz: number; bry: number; // body offset + rotation
	hx: number; hy: number; hz: number; // head
	lax: number; laz: number; rax: number; raz: number; // arms (0 = left, 1 = right)
	llx: number; rlx: number; llz: number; rlz: number; // legs
}>;
export type Ease = 'io' | 'out' | 'in' | 'back' | 'lin' | 'hold';
export type Key = [t: number, pose: Pose, ease?: Ease];
const CH: (keyof Pose)[] = ['x', 'y', 'z', 'yaw', 'by', 'bx', 'bz', 'brx', 'brz', 'bry', 'hx', 'hy', 'hz', 'lax', 'laz', 'rax', 'raz', 'llx', 'rlx', 'llz', 'rlz'];
const easeF = (e: Ease | undefined, x: number) => (e === 'out' ? eOut(x) : e === 'in' ? eIn(x) : e === 'back' ? eBack(x) : e === 'lin' ? x : e === 'hold' ? (x < 1 ? 0 : 1) : eIO(x));

/** A track: keys sorted by time; each key's ease shapes the move INTO it. Missing channels hold. */
export function track(keys: Key[]) {
	const ks = [...keys].sort((a, b) => a[0] - b[0]);
	// fill held channels so every key is complete
	const full: Required<Pose>[] = [];
	let cur = Object.fromEntries(CH.map((c) => [c, 0])) as Required<Pose>;
	for (const k of ks) {
		cur = { ...cur, ...k[1] };
		full.push(cur);
	}
	return (t: number): Required<Pose> => {
		if (t <= ks[0][0]) return full[0];
		for (let i = 1; i < ks.length; i++) {
			if (t < ks[i][0]) {
				const k = easeF(ks[i][2], span(t, ks[i - 1][0], ks[i][0]));
				const a = full[i - 1], b = full[i];
				const o = {} as Required<Pose>;
				for (const c of CH) o[c] = lerp(a[c], b[c], k);
				return o;
			}
		}
		return full[full.length - 1];
	};
}

/** write a pose onto an actor (plus additive extras) */
export function apply(a: Actor, p: Required<Pose>) {
	a.root.position.set(p.x, p.y, p.z);
	a.root.rotation.set(0, p.yaw, 0);
	a.body.position.set(p.bx, p.by, p.bz);
	a.body.rotation.set(p.brx, p.bry, p.brz);
	a.head.rotation.set(p.hx, p.hy, p.hz);
	a.arms[0].rotation.set(p.lax, 0, p.laz);
	a.arms[1].rotation.set(p.rax, 0, p.raz);
	a.legs[0].rotation.set(p.llx, 0, p.llz);
	a.legs[1].rotation.set(p.rlx, 0, p.rlz);
}

/** idle life on top of any pose: breathing, small weight shift, head drift */
export function alive(a: Actor, t: number, seed: number, k = 1) {
	const b = Math.sin(t * 2.1 + seed);
	a.body.position.y += 0.012 * b * k;
	a.body.rotation.z += 0.012 * Math.sin(t * 0.7 + seed * 2) * k;
	a.head.rotation.x += 0.02 * Math.sin(t * 1.3 + seed) * k;
	a.head.rotation.y += 0.03 * Math.sin(t * 0.55 + seed * 3) * k;
	a.arms[0].rotation.z += 0.03 * b * k;
	a.arms[1].rotation.z -= 0.03 * b * k;
}

/* ---------------- Facial Expression System ---------------- */
export type FKey = [t: number, face: Partial<Face>];
const NUM: (keyof Face)[] = ['blink', 'brow', 'browTilt', 'pupil', 'lookX', 'lookY', 'open', 'sweat'];
/** faces blend over `blend` s; `mouth` (talking) multiplies `open` per frame (lip sync) */
export function faceTrack(keys: FKey[], seed = 0, blend = 0.16) {
	const ks = [...keys].sort((a, b) => a[0] - b[0]);
	const full: Face[] = [];
	let cur: Face = { ...FACE };
	for (const k of ks) {
		cur = { ...cur, ...k[1] };
		full.push(cur);
	}
	return (t: number, talk?: number): Face => {
		let i = ks.length - 1;
		while (i > 0 && t < ks[i][0]) i--;
		const b = full[i];
		const a = i > 0 ? full[i - 1] : b;
		const k = i > 0 ? eIO(span(t, ks[i][0], ks[i][0] + blend)) : 1;
		const f = { ...b } as Face;
		for (const n of NUM) (f as Record<string, number | string>)[n] = lerp(a[n] as number, b[n] as number, k);
		f.mouth = k < 0.5 ? a.mouth : b.mouth;
		f.eyes = k < 0.5 ? a.eyes : b.eyes;
		// blinks every ~3 s (not while eyes are already shut)
		const bp = (t + seed * 1.7) % 3.1;
		if (f.blink < 0.5 && bp < 0.13) f.blink = Math.max(f.blink, Math.sin((bp / 0.13) * Math.PI));
		if (talk !== undefined) f.open = cl(talk) * (f.mouth === 'yell' ? 1 : 0.85);
		return f;
	};
}

/** mouth envelope from timing.json (per frame, 0..1), smoothed */
export const mouthAt = (env: number[] | undefined, t: number, fps = 30) => {
	if (!env) return 0;
	const f = t * fps;
	const i = Math.floor(f);
	const a = env[cl(i, 0, env.length - 1)] ?? 0, b = env[cl(i + 1, 0, env.length - 1)] ?? 0;
	return lerp(a, b, f - i);
};

/* ---------------- Camera Director ---------------- */
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; focus: number; ap: number; roll?: number };
export type Shot = { t0: number; t1: number; why: string; zoom?: number; hand?: number; cam: (k: number, t: number) => Cam };
export type Hit = [t: number, amp: number, dur: number];

export function director(shots: Shot[], hits: Hit[]) {
	const shake = (t: number) => {
		let k = 0;
		for (const [t0, amp, dur] of hits) {
			const d = t - t0;
			if (d > 0 && d < dur) k += amp * (1 - d / dur) * (1 - d / dur);
		}
		return k;
	};
	const at = (t: number) => {
		const s = shots.find((x) => t >= x.t0 && t < x.t1) ?? shots[shots.length - 1];
		const k = cl((t - s.t0) / (s.t1 - s.t0));
		const c = s.cam(k, t);
		const z = s.zoom ? s.zoom * (1 - eOut(cl((t - s.t0) / 0.14))) : 0;
		const dist = Math.min(1, c.pos.distanceTo(c.look) / 7);
		const sh = shake(t) * dist;
		const hh = (s.hand ?? 0.018) * dist;
		const look = c.look.clone()
			.add(V(Math.sin(t * 1.9) + Math.sin(t * 3.7) * 0.4, Math.sin(t * 2.3 + 1) + Math.sin(t * 4.1) * 0.3, 0).multiplyScalar(hh))
			.add(V(Math.sin(t * 38) * sh, Math.sin(t * 33 + 1) * sh, 0));
		return { s, c, fov: c.fov + z, look };
	};
	return { at, shake };
}

/* ---------------- actor-relative framing ---------------- */
/** point in the actor's own frame (x = its left, y = up, z = forward), scaled with the actor */
export const rel = (a: Actor, x: number, y: number, z: number) => {
	a.root.updateMatrixWorld(true);
	return a.root.localToWorld(new THREE.Vector3(x, y, z));
};
/** centre of the face (between the eyes), world space */
export const faceOf = (a: Actor) => {
	a.root.updateMatrixWorld(true);
	return a.head.localToWorld(new THREE.Vector3(0, 0.5, 0));
};
/** camera in front of an actor's face: side (+ = actor's left), up, distance (actor units) */
export const onFace = (a: Actor, side: number, up: number, dist: number) => {
	a.root.updateMatrixWorld(true);
	return a.head.localToWorld(new THREE.Vector3(side * 1.7, 0.5 + up * 1.7, dist * 1.7));
};
