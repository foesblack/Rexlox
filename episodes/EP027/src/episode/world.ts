/**
 * EP027 "Banjirnya Naik Terus Sampai LOTENG" — direction (3D style).
 * Script LOCKED (naskah.txt), narration eleven_v4. All timing from src/data/utterances.json.
 *
 * Your house floods; you run up to the attic, the highest place. The water does NOT stop:
 * up the stairs, through the attic hatch, to your knees. "Ayah! Ibu!" You find Ayah's old
 * hammer in the corner and hit the roof, again and again, water up to your chest. KRAK: a
 * hole. You crawl out into the rain; below, Ayah and Ibu arrive in a rubber boat. You jump
 * into their arms just as the attic behind you fills with water.
 */
import * as THREE from 'three';
import { ATTIC, CRATE, CRATE_TOP, FLOOD_Y, HATCH, HOLE, buildBoat, buildFlood, buildHammer, buildPaddle, roofY } from '../three/flood';
import { daylight } from '../three/light';
import { buildPost } from '../three/post';
import { type Actor, type Face, SPECS, buildR6, breathe } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { type Cam, type FrameInfo, HAPPY, SHOCK, S, V, W, WORRY, createKit, faceTo, seg } from './kit';

export type { Cam, FrameInfo };

/** = narasi.mp3 length (36.10 s) */
export const DURATION = 36.07;
export const FLASHES: number[] = [];
export const FLASH_AT = -10;
export const PANEL_AT = S('N007') - 0.05;
export const HUD_RECT = { x0: 80, x1: 1060, y0: 100, y1: 410 };
export const hudAt = (_t: number): { text: string; good: boolean; pulse: number; start?: number; end?: number } | null => null;
export const floorAt = (x: number, z: number) => {
	if (Math.abs(x - CRATE.x) < 0.5 && Math.abs(z - CRATE.z) < 0.5) return CRATE_TOP;
	if (Math.abs(x) < ATTIC.w / 2 && Math.abs(z) < ATTIC.d / 2) return 0;
	return FLOOD_Y;
};

// ---- beats ----
const T_CLIMB = W('N001', 3) - 0.15;
const T_HIGH = W('N001', 7) - 0.1;
const T_SAFE = W('N002', 3) - 0.1;
const T_BUT = W('N002', 5) - 0.1;
const T_STAIRS = S('N003') - 0.1;
const T_HATCHW = W('N003', 4) - 0.1;
const T_KNEE = W('N003', 8) - 0.1;
const T_NOWHERE = W('N003', 11) - 0.1;
const T_R1 = S('R001') - 0.1;
const T_SEE = S('N004') - 0.1;
const T_HAMMER = W('N004', 3) - 0.1;
const T_HIT1 = W('N004', 9) - 0.05;
const T_HIT2 = W('N004', 11) - 0.05;
const T_HIT3 = W('N004', 13) - 0.05;
const T_CHEST = W('N004', 14) - 0.1;
const T_KRAK = W('N005', 0) - 0.05;
const T_HOLE = W('N005', 1) - 0.1;
const T_CRAWL = W('N005', 3) - 0.1;
const T_DOWN = W('N005', 9) - 0.1;
const T_BOAT = W('N005', 12) - 0.1;
const T_JUMP = W('N006', 1) - 0.1;
const T_HUG = W('N006', 3) - 0.1;
const T_FULL = W('N006', 5) - 0.1;
const T_FIN = PANEL_AT;

/** attic water level */
const levelAt = (t: number) => {
	if (t < T_BUT) return -2.4;
	if (t < T_HATCHW) return -2.4 + 2.1 * seg(t, T_BUT, T_HATCHW);
	if (t < T_KNEE) return -0.3 + 0.35 * seg(t, T_HATCHW, T_KNEE);
	if (t < T_NOWHERE) return 0.05 + 0.5 * seg(t, T_KNEE, T_NOWHERE);
	if (t < T_FULL) return 0.55 + 0.85 * seg(t, T_NOWHERE, T_KRAK + 0.6);
	return 1.4 + 2.3 * seg(t, T_FULL, T_FULL + 2.2);
};

// ---- places ----
const HATCH_UP = HATCH.clone();
const REX_MID = V(0.3, 0, 0.4);
const REX_CRATE = V(1.55, 0, -2.6);
const REX_HIT = V(0.6, 0, 0.0);
const ROOF_R = V(3.4, roofY(3.4), 0.1);
const BOAT_P = V(7.2, FLOOD_Y, 0.3);
const BOAT_0 = V(17, FLOOD_Y, 5);

export function buildDirector(scene: THREE.Scene) {
	const set = buildFlood(scene);
	const L = daylight(scene);
	const K = createKit(scene);
	const { all, counters, props, mk, addProp, reset, place, hide, sit, walkTo, breatheIdle, speaks, faceOf, headOf, faceCam, drift, fixed, mv, insertAt, shot } = K;

	// ---------- cast ----------
	const rex = mk(buildRexActor());
	const ayah = mk(buildR6(SPECS.ayah));
	const ibu = mk(buildR6(SPECS.ibu));
	speaks(rex, 'R');
	const story = new Set<Actor>([rex]);
	const featMap = new Map<number, Actor[]>();

	// ---------- props ----------
	const boat = addProp(buildBoat());
	const hammerC = addProp(buildHammer());
	hammerC.position.set(CRATE.x - 0.1, CRATE_TOP, CRATE.z + 0.1);
	hammerC.rotation.set(Math.PI / 2, 0, 0.6);
	const hammer = addProp(buildHammer(), rex.arms[1]);
	hammer.position.set(0, -0.95, 0.1);
	hammer.rotation.x = Math.PI / 2;
	const paddle = addProp(buildPaddle(), ayah.arms[1]);
	paddle.position.set(0, -0.9, 0.2);
	const held = [hammer, paddle];

	// ---------- helpers ----------
	let F: FrameInfo;
	const stand = (a: Actor, p: THREE.Vector3, ry: number, t: number, seed: number) => {
		a.root.visible = true;
		place(a, p, ry);
		breatheIdle(a, t, seed);
	};
	const turn = (from: number, to: number, t: number, t0: number, dur = 0.35) => {
		let d = to - from;
		while (d > Math.PI) d -= 2 * Math.PI;
		while (d < -Math.PI) d += 2 * Math.PI;
		return from + d * seg(t, t0, t0 + dur);
	};
	const boatPos = (t: number) => (t < T_JUMP + 0.6 ? BOAT_0.clone().lerp(BOAT_P, seg(t, T_BOAT - 0.4, T_JUMP - 0.1)) : BOAT_P.clone().add(V(1.6 * seg(t, T_FULL + 0.5, DURATION), 0, 0.9 * seg(t, T_FULL + 0.5, DURATION))));
	/** hammer swing 0..1 around a hit time */
	const swing = (t: number) => {
		let k = 0;
		for (const h of [T_HIT1, T_HIT2, T_HIT3, T_KRAK]) {
			const d = t - h;
			if (d > -0.35 && d < 0.25) k = Math.max(k, d < 0 ? 1 - Math.abs(d + 0.35 - 0.35) / 0.35 : 1 - d / 0.25);
		}
		return k;
	};

	// ---------- staging ----------
	const stageAll = (t: number) => {
		for (const a of all) reset(a);
		for (const p of props) p.visible = false;
		for (const h of held) F.held.add(h);
		hide(...all);
		const level = levelAt(t);
		boat.visible = true;
		const bp = boatPos(t);
		boat.position.copy(bp).add(V(0, Math.sin(t * 2.1) * 0.04, 0));
		boat.rotation.y = Math.PI + Math.sin(t * 1.3) * 0.05;
		const krak = t >= T_KRAK ? t - T_KRAK : -1;
		return { level, krak, bp };
	};

	const stageAttic = (t: number, level: number) => {
		rex.root.visible = t >= T_CLIMB - 0.05;
		hammerC.visible = t < T_HAMMER + 1.0;
		if (t < T_HIGH) {
			// up through the hatch
			const k = seg(t, T_CLIMB, T_HIGH - 0.2);
			stand(rex, HATCH_UP.clone().add(V(0, -1.9 * (1 - k), -0.25 * (1 - k))), Math.PI, t, 1);
			if (k < 1) {
				F.air.add(rex);
				const c = Math.sin(t * 9) * (1 - k);
				rex.arms[0].rotation.x = -2.7 + 0.3 * c;
				rex.arms[1].rotation.x = -2.7 - 0.3 * c;
				rex.legs[0].rotation.x = -0.5 * c;
				rex.legs[1].rotation.x = 0.5 * c;
			}
			faceOf(rex, t, { ...WORRY, sweat: 0.4 });
			return;
		}
		if (t < T_SEE + 0.9) {
			if (t < T_HIGH + 0.7) walkTo(rex, HATCH_UP, REX_MID, t, T_HIGH, T_HIGH + 0.7, 1.6);
			else stand(rex, REX_MID, t < T_BUT ? turn(faceTo(HATCH_UP, REX_MID), 0.3, t, T_HIGH + 0.7, 0.4) : turn(0.3, faceTo(REX_MID, HATCH), t, T_BUT, 0.35), t, 1);
			let rf: Partial<Face> = { mouth: 'o', open: 0.4, browTilt: 0.2, brow: 1 };
			if (t >= T_SAFE) rf = { mouth: 'smile', eyes: 'smile', browTilt: 0.2 };
			if (t >= T_BUT + 0.3) rf = { ...SHOCK, sweat: 0.4 };
			if (t >= T_KNEE) rf = { mouth: 'yell', open: 0.6, brow: 1, browTilt: 0.4, sweat: 0.6 };
			if (t >= T_NOWHERE) {
				rex.root.rotation.y = turn(faceTo(REX_MID, HATCH), 0.4, t, T_NOWHERE, 0.35);
				rex.head.rotation.x = -0.45 * seg(t, T_NOWHERE, T_NOWHERE + 0.3); // looks up at the roof
				rf = { ...WORRY, sweat: 0.6, lookY: 0.5 };
			}
			if (t >= T_R1) {
				rex.head.rotation.x = -0.2;
				rex.arms[0].rotation.x = rex.arms[1].rotation.x = -2.8 * seg(t, T_R1, T_R1 + 0.25);
				rex.arms[0].rotation.z = 0.25;
				rex.arms[1].rotation.z = -0.25;
				rf = { mouth: 'yell', open: 0.6 + 0.3 * Math.abs(Math.sin(t * 8)), brow: 1, browTilt: 0.45, sweat: 0.6 };
			}
			if (t >= T_SEE - 0.4) {
				rex.root.rotation.y = turn(0.4, faceTo(REX_MID, CRATE), t, T_SEE - 0.4, 0.35);
				rf = { mouth: 'o', open: 0.5, brow: 1, pupil: 0.7 };
			}
			faceOf(rex, t, rf);
			return;
		}
		if (t < T_HIT1 - 0.4) {
			// wades to the crate, grabs the hammer, back under the roof
			const t0 = T_SEE + 0.9, t1 = T_HAMMER + 0.95, t2 = T_HIT1 - 0.4;
			if (t < t1) {
				walkTo(rex, REX_MID, REX_CRATE, t, t0, t1, 1.3);
			} else walkTo(rex, REX_CRATE, REX_HIT, t, t1 + 0.1, t2, 1.3);
			rex.root.visible = t >= T_CLIMB - 0.05;
			hammer.visible = t >= t1;
			hammerC.visible = t < t1;
			if (t >= t1 - 0.2 && t < t1 + 0.1) rex.arms[1].rotation.x = -1.0;
			if (t >= t1 - 0.6) F.held.add(hammerC);
			faceOf(rex, t, { mouth: 'flat', brow: 1, browTilt: -0.2, sweat: 0.4 });
			return;
		}
		// hammering the roof, again and again
		stand(rex, REX_HIT, Math.PI / 2, t, 1);
		hammer.visible = t < T_KRAK + 0.9 || t < T_CRAWL;
		const sw = swing(t);
		rex.arms[1].rotation.x = -2.0 - 0.6 * sw;
		rex.arms[0].rotation.x = -0.6;
		rex.head.rotation.x = -0.35;
		rex.body.rotation.x = -0.1;
		let rf: Partial<Face> = { mouth: 'yell', open: 0.5 + 0.3 * sw, brow: 1, browTilt: -0.3, sweat: 0.6, lookY: 0.5 };
		if (t >= T_CHEST) rf = { mouth: 'yell', open: 0.8, brow: 1, browTilt: 0.45, sweat: 0.8, lookY: 0.5 };
		if (t >= T_KRAK) rf = { ...SHOCK, lookY: 0.6 };
		if (t >= T_HOLE + 0.3) rf = { ...HAPPY, lookY: 0.6 };
		faceOf(rex, t, rf);
		void level;
	};

	const stageOutside = (t: number, bp: THREE.Vector3) => {
		// Ayah and Ibu in the boat
		ayah.root.visible = ibu.root.visible = true;
		const ap = bp.clone().add(V(-0.2, 0, -0.75)), ip = bp.clone().add(V(0.6, 0, 0.3));
		place(ayah, ap, -0.6);
		sit(ayah, FLOOD_Y + 0.3);
		breathe(ayah, t, 3, 0.5);
		place(ibu, ip, -0.75);
		sit(ibu, FLOOD_Y + 0.3);
		breathe(ibu, t, 4, 0.5);
		F.air.add(ayah);
		F.air.add(ibu);
		F.contacts.push([ayah, ibu]);
		paddle.visible = t < T_HUG;
		if (t < T_HUG) {
			const pd = Math.sin(t * 4.5);
			ayah.arms[1].rotation.x = -1.0 + 0.5 * pd;
			ayah.arms[0].rotation.x = -1.0 + 0.5 * pd;
			K.wave(ibu, t, seg(t, T_BOAT + 0.3, T_BOAT + 0.6), 1);
			faceOf(ayah, t, { mouth: 'yell', open: 0.5, brow: 1, browTilt: 0.2 });
			faceOf(ibu, t, { mouth: 'yell', open: 0.6, brow: 1, browTilt: 0.3 });
		}
		// you on the roof, then the jump
		rex.root.visible = t >= T_CLIMB - 0.05;
		F.air.add(rex);
		if (t < T_JUMP) {
			if (t < T_DOWN - 0.3) {
				// crawling out of the hole
				const k = seg(t, T_CRAWL - 0.2, T_DOWN - 0.4);
				const p = V(HOLE.x - 0.6, HOLE.y - 1.2, 0).lerp(ROOF_R, k);
				place(rex, p, Math.PI / 2);
				rex.body.rotation.z = -0.5 * (1 - k);
				rex.body.rotation.x = 0.9 * (1 - k * 0.6);
				rex.arms[0].rotation.x = rex.arms[1].rotation.x = -1.4 + Math.sin(t * 8) * 0.3;
				rex.legs[0].rotation.x = Math.sin(t * 8) * 0.4;
				rex.legs[1].rotation.x = -Math.sin(t * 8) * 0.4;
				faceOf(rex, t, { mouth: 'o', open: 0.5, brow: 1, browTilt: 0.3, sweat: 0.6 });
			} else {
				place(rex, ROOF_R, Math.PI / 2);
				sit(rex, ROOF_R.y);
				rex.body.rotation.z = -0.25;
				breathe(rex, t, 1, 0.5);
				let rf: Partial<Face> = { ...WORRY, sweat: 0.6 };
				if (t >= T_DOWN) rex.head.rotation.x = 0.3;
				if (t >= T_BOAT + 0.3) {
					rf = HAPPY;
					K.wave(rex, t, seg(t, T_BOAT + 0.4, T_BOAT + 0.7), 0);
				}
				faceOf(rex, t, rf);
			}
		} else {
			const k = seg(t, T_JUMP, T_JUMP + 0.6);
			const rp = bp.clone().add(V(-0.85, 0, -0.05));
			const p = ROOF_R.clone().lerp(rp, k);
			p.y = ROOF_R.y + (FLOOD_Y + 0.3 - ROOF_R.y) * k + Math.sin(k * Math.PI) * 1.0;
			place(rex, p, Math.PI / 2 + 0.3 * k);
			if (k >= 1) {
				place(rex, rp, 0.5);
				sit(rex, FLOOD_Y + 0.3);
				breathe(rex, t, 1, 0.5);
				F.contacts.push([rex, ibu], [rex, ayah]);
			} else K.cheer(rex, t, 1, 0);
			if (k > 0.55) F.contacts.push([rex, ibu], [rex, ayah]);
			const hug = seg(t, T_HUG, T_HUG + 0.3);
			for (const a of [ibu, ayah]) {
				a.arms[0].rotation.x = a.arms[1].rotation.x = -1.3 * hug;
				a.arms[0].rotation.z = 0.5 * hug;
				a.arms[1].rotation.z = -0.5 * hug;
			}
			rex.arms[0].rotation.x = rex.arms[1].rotation.x = -1.2 * hug;
			if (t >= T_FIN) {
				for (const a of [ibu, ayah]) a.arms[0].rotation.set(0, 0, 0);
				K.wave(rex, t, seg(t, T_FIN + 0.3, T_FIN + 0.7), 0);
				K.wave(ibu, t, seg(t, T_FIN + 0.5, T_FIN + 0.9), 1.4);
			}
			faceOf(rex, t, HAPPY);
			faceOf(ibu, t, { mouth: 'grin', open: 0.5, eyes: 'smile', browTilt: 0.3 });
			faceOf(ayah, t, { mouth: 'grin', open: 0.5, eyes: 'smile', browTilt: 0.3 });
		}
	};

	// ---------- shots ----------
	const EX = 'outside', IN = 'attic';
	const feat = (...as: Actor[]) => featMap.set(K.shots.length - 1, as);
	const fc = (a: Actor, d: number, ang: number, fov = 40, push = 0.06, up = 0.05) => (_t: number, u: number) => drift(faceCam(a, d, ang, up, fov, -0.05), u, push);
	const cu = (a: Actor, ang: number, fov = 38, push = 0.05, up = 0.0) => (_t: number, u: number) => drift(faceCam(a, 2.1, ang, up, fov + 12, -0.05, 0.006, 3.0), u, push);
	const inSide = (t: number) => {
		const id = K.shotAt(t, DURATION).sh.set;
		return id === IN;
	};
	// N001
	shot(0.0, EX, (_t, u) => fixed(mv(V(16, 6.5, 16), V(15, 6, 15), u), V(0, 1.2, 0), 44, 0.0015));
	feat();
	shot(0.95, EX, (_t, u) => fixed(mv(V(12, 3.5, 16), V(11.5, 3.3, 15.4), u), V(0, 1.0, 0), 50, 0.002));
	feat();
	shot(T_CLIMB - 0.05, IN, (_t, u) => fixed(mv(V(-0.9, 2.6, -1.1), V(-0.8, 2.6, -1.0), u), V(2.3, 0.8, 2.2), 44, 0.002));
	feat();
	shot(T_HIGH - 0.05, IN, (_t, u) => fixed(mv(V(-1.6, 2.9, 3.8), V(-1.4, 2.9, 3.5), u), V(1.0, 1.6, 0.2), 50, 0.0015));
	feat();
	shot(T_HIGH + 0.85, IN, (_t, u) => fixed(mv(V(1.4, 2.8, 4.0), V(1.3, 2.8, 3.8), u), headOf(rex).add(V(0, -0.2, 0)), 46, 0.002));
	feat(rex);
	// N002
	shot(T_SAFE - 0.6, IN, (_t, u) => fixed(mv(V(-2.0, 2.8, -3.4), V(-1.7, 2.8, -3.1), u), V(0.8, 1.6, 1.4), 48, 0.0015));
	feat();
	shot(T_SAFE - 0.05, IN, cu(rex, -0.2, 36, 0.08));
	feat(rex);
	shot(T_BUT - 0.05, IN, (_t, u) => fixed(mv(V(3.0, 1.1, 4.0), V(2.9, 1.15, 3.8), u), V(0.8, 1.2, 0.8), 54, 0.002));
	feat();
	shot(T_BUT + 0.8, IN, cu(rex, -0.6, 36, 0.08));
	feat(rex);
	// N003
	shot(T_STAIRS, IN, (_t, u) => insertAt(HATCH.clone().add(V(0, -0.3, 0)), V(0.0, 1.8, 1.5), u, 44));
	feat();
	shot(T_HATCHW + 0.05, IN, (_t, u) => fixed(mv(V(-0.5, 1.6, 3.7), V(-0.4, 1.55, 3.5), u), V(2.3, 0.0, 2.3), 50, 0.002));
	feat();
	shot(T_KNEE - 0.05, IN, (_t, u) => fixed(mv(V(-2.4, 1.4, 3.4), V(-2.2, 1.4, 3.1), u), REX_MID.clone().add(V(0, 1.2, 0)), 46, 0.002));
	feat();
	shot(T_KNEE + 0.8, IN, cu(rex, -0.6, 36, 0.08));
	feat(rex);
	shot(T_NOWHERE - 0.05, IN, (_t, u) => fixed(mv(V(-1.9, 1.3, 3.1), V(-1.8, 1.3, 2.8), u), V(0.5, 3.8, 0.3), 50, 0.002));
	feat();
	shot(T_NOWHERE + 0.75, IN, cu(rex, 0.0, 40, 0.05, -0.4));
	feat(rex);
	// R001
	shot(T_R1, IN, cu(rex, 0.0, 36, 0.12));
	feat(rex);
	shot(T_R1 + 0.8, IN, (_t, u) => fixed(mv(V(-1.6, 2.9, 3.6), V(-1.4, 2.9, 3.3), u), V(0.5, 2.0, 0.5), 50, 0.0015));
	feat();
	// N004
	shot(T_SEE + 0.05, IN, cu(rex, 0.8, 38, 0.05));
	feat(rex);
	shot(T_HAMMER - 0.05, IN, (_t, u) => insertAt(CRATE.clone().add(V(0, CRATE_TOP + 0.05, 0)), V(0.0, 1.0, 1.9), u, 44));
	feat();
	shot(T_HAMMER + 0.75, IN, (_t, u) => fixed(mv(V(3.0, 2.4, 1.6), V(2.9, 2.4, 1.4), u), headOf(rex).add(V(0, -0.5, 0)), 54, 0.0015));
	feat();
	shot(T_HIT1 - 0.15, IN, (_t, u) => fixed(mv(V(-1.7, 1.4, 3.4), V(-1.5, 1.4, 3.1), u), V(1.3, 3.6, 0.0), 50, 0.002));
	feat();
	shot(T_HIT2 - 0.3, IN, cu(rex, -1.2, 38, 0.05, -0.3));
	feat(rex);
	shot(T_HIT3 - 0.3, IN, (_t, u) => fixed(mv(V(-2.5, 2.3, -3.1), V(-2.2, 2.3, -2.8), u), V(0.9, 2.6, 0.0), 46, 0.002));
	feat();
	shot(T_CHEST - 0.05, IN, (_t, u) => fixed(mv(V(2.4, 2.2, 2.7), V(2.3, 2.2, 2.5), u), REX_HIT.clone().add(V(0, 2.4, 0)), 50, 0.002));
	feat();
	shot(T_CHEST + 0.85, IN, cu(rex, -1.1, 36, 0.08, -0.2));
	feat(rex);
	// N005
	shot(T_KRAK, IN, (_t, u) => fixed(mv(V(-1.3, 1.8, 2.2), V(-1.1, 1.7, 2.1), u), HOLE.clone(), 50, 0.002));
	feat();
	shot(T_KRAK + 0.55, EX, (_t, u) => fixed(mv(V(7.4, 5.6, 5.6), V(7.0, 5.4, 5.2), u), HOLE.clone().add(V(0, 0.3, 0)), 42, 0.002));
	feat();
	shot(T_HOLE + 0.7, IN, cu(rex, -1.0, 38, 0.05, -0.3));
	feat(rex);
	shot(T_CRAWL - 0.05, EX, (_t, u) => fixed(mv(V(7.2, 4.6, 6.4), V(6.9, 4.5, 6.0), u), V(2.4, 3.0, 0), 44, 0.002));
	feat();
	shot(T_CRAWL + 0.9, EX, (_t, u) => fixed(mv(V(10, 3.4, 9), V(9.6, 3.3, 8.6), u), V(3.2, 2.4, 0.2), 44, 0.0015));
	feat();
	shot(T_DOWN - 0.05, EX, fc(rex, 2.0, 0.3, 36, 0.06));
	feat(rex);
	shot(T_BOAT - 0.1, EX, (_t, u) => fixed(mv(V(4.6, 3.4, 8.6), V(4.8, 3.3, 8.2), u), boat.position.clone().add(V(0, 0.8, 0)), 40, 0.002));
	feat();
	shot(T_BOAT + 0.75, EX, (_t, u) => fixed(mv(headOf(ibu).add(V(0.4, 0.6, 2.8)), headOf(ibu).add(V(0.35, 0.6, 2.6)), u), headOf(ibu).add(V(0, -0.3, 0)), 44, 0.003));
	feat(ibu);
	shot(T_BOAT + 1.5, EX, fc(rex, 2.0, 0.4, 36, 0.06));
	feat(rex);
	// N006
	shot(T_JUMP - 0.05, EX, (_t, u) => fixed(mv(V(6.4, 3.0, 9.4), V(6.2, 2.9, 9.0), u), V(5.2, 1.2, 0.2), 46, 0.0015));
	feat();
	shot(T_HUG + 0.2, EX, (_t, u) => fixed(mv(BOAT_P.clone().add(V(-0.3, 1.9, 4.8)), BOAT_P.clone().add(V(-0.3, 1.9, 4.5)), u), BOAT_P.clone().add(V(-0.1, 1.1, 0.1)), 50, 0.002));
	feat(rex, ibu);
	shot(T_FULL - 0.05, IN, (_t, u) => fixed(mv(V(-1.4, 3.1, 3.4), V(-1.3, 3.2, 3.1), u), V(0.8, 2.3, -0.3), 50, 0.0015));
	feat();
	shot(T_FULL + 0.95, EX, (_t, u) => fixed(mv(V(9.0, 3.4, 10.4), V(8.6, 3.3, 10.0), u), V(5.0, 1.5, 0.4), 44, 0.0015));
	feat();
	shot(T_FULL + 1.8, EX, (_t, u) => fixed(mv(headOf(ibu).add(V(0.6, 0.5, 3.0)), headOf(ibu).add(V(0.5, 0.5, 2.8)), u), headOf(ibu).add(V(0, -0.2, 0)), 42, 0.002));
	feat(ibu);
	// N007 + panel: faces below the panel
	const finLook = (dx: number) => (_t: number, u: number) => {
		const c = boat.position.clone();
		return fixed(mv(c.clone().add(V(dx, 1.3, 7.4)), c.clone().add(V(dx * 0.9, 1.3, 7.0)), u), c.clone().add(V(0.2, 2.9, 0.1)), 46, 0.0015);
	};
	shot(T_FIN, EX, finLook(0.25));
	feat(rex, ibu, ayah);
	shot(T_FIN + 1.15, EX, finLook(-1.4));
	feat(rex, ibu, ayah);
	shot(T_FIN + 2.3, EX, finLook(0.0));
	feat(rex, ibu, ayah);
	void inSide;

	// ---------- per-frame apply ----------
	const apply = (t: number): FrameInfo => {
		const { id, sh, u } = K.shotAt(t, DURATION);
		story.clear();
		for (const a of featMap.get(id) ?? [rex]) story.add(a);
		F = { cam: null as unknown as Cam, shot: id, set: sh.set, warm: 0, contacts: [], air: new Set(), held: new Set(), flash: 0 };
		const { level, krak, bp } = stageAll(t);
		const outside = sh.set === EX;
		if (t < T_CRAWL - 0.05) {
			if (t >= T_CLIMB - 0.05 || outside) stageAttic(t, level);
		} else stageOutside(t, bp);
		if (outside && t < T_CRAWL - 0.05) rex.root.visible = false;
		scene.updateMatrixWorld(true);
		F.cam = sh.cam(t, u);
		if (!outside) {
			// keep interior cameras under the roof and inside the gables
			const p = F.cam.pos;
			p.x = Math.max(-ATTIC.w / 2 + 0.4, Math.min(ATTIC.w / 2 - 0.4, p.x));
			p.z = Math.max(-ATTIC.d / 2 + 0.4, Math.min(ATTIC.d / 2 - 0.4, p.z));
			p.y = Math.min(p.y, roofY(p.x) - 0.35);
		}
		const lightning = Math.max(0, Math.sin(t * 0.9) > 0.985 ? 1 : 0, t >= T_KRAK && t < T_KRAK + 0.15 ? 1 : 0);
		L.hemi.intensity = (outside ? 0.7 : 0.55) + lightning * 1.2;
		L.sun.intensity = (outside ? 0.7 : 0.25) + lightning * 2.0;
		L.sun.color.setRGB(0.7, 0.78, 1);
		set.update(t, level, krak, F.cam.look, outside ? 1 : 0);
		set.winM.color.setHex(lightning > 0 ? 0xdfe8ff : 0x4a5a78);
		return F;
	};
	return { apply, shots: K.shots, all, story, counters, scene, L, props, named: { rex, ayah, ibu } };
}

export function createWorld(canvas: HTMLCanvasElement, w: number, h: number) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1);
	renderer.setSize(w, h, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0x2e3646);
	const camera = new THREE.PerspectiveCamera(40, w / h, 0.05, 600);
	const D = buildDirector(scene);
	const post = buildPost(renderer, scene, camera, w, h);
	scene.fog = new THREE.Fog(0x3a4252, 18, 80);
	const render = (t: number) => {
		const f = D.apply(t);
		const c = f.cam;
		camera.position.copy(c.pos);
		camera.up.set(0, 1, 0);
		camera.lookAt(c.look);
		camera.fov = c.fov ?? 40;
		camera.updateProjectionMatrix();
		const d = c.pos.distanceTo(c.look);
		D.L.aim(camera.position, c.look, d > 9 ? 16 : 9);
		post.lens(c.focus ?? d, c.ap ?? 0.004);
		const fadeIn = t < 0.2 ? t / 0.2 : 1;
		const fadeOut = t > DURATION - 0.3 ? Math.max(0, (DURATION - t) / 0.3) : 1;
		post.look(t, 0.45, fadeIn * fadeOut, 0);
		post.composer.render();
	};
	const dispose = () => renderer.dispose();
	return { render, dispose };
}
