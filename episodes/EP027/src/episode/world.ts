/**
 * EP022 "Aku Hampir DIHUKUM Karena Menyelamatkan Nenek" — direction (3D style).
 * Script LOCKED (naskah.txt), narration eleven_v4. All timing from src/data/utterances.json.
 *
 * You walk into Nenek's hospital room and catch your cousin unplugging her breathing
 * machine to charge a phone. You run for the nurse button, the cousin blocks you, you
 * yell. Ibu and the nurse come in: the cable is out and the one standing next to the
 * machine (holding the cable) is YOU. The cousin points at you; Ibu is angry. Then Nenek
 * opens her eyes, takes off the mask herself: she saw everything, and she hasn't used the
 * machine for two days. The cousin cries and says sorry; that evening the three of you
 * eat hospital porridge together, and the phone charges in the hallway.
 */
import * as THREE from 'three';
import { BED, BUTTON, CHAIR_A, CHAIR_B, CHAIR_SEAT, HALL_SHELF, MACHINE, SOCKET, buildBowl, buildCable, buildMask, buildPhone, buildRoom } from '../three/hospital';
import { daylight } from '../three/light';
import { buildPost } from '../three/post';
import { type Actor, type Face, SPECS, buildR6, breathe } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { ANGRY, type Cam, E, type FrameInfo, HAPPY, SAD, SHOCK, S, V, W, WORRY, createKit, faceTo, lerp, seg } from './kit';

export type { Cam, FrameInfo };

/** = narasi.mp3 length (68.49 s) */
export const DURATION = 68.45;
export const FLASHES: number[] = [];
export const FLASH_AT = -10;
export const PANEL_AT = 65.19;
export const HUD_RECT = { x0: 80, x1: 1060, y0: 100, y1: 410 };
export const hudAt = (_t: number): { text: string; good: boolean; pulse: number; start?: number; end?: number } | null => null;
export const floorAt = (_x: number, _z: number) => 0;

// ---- beats ----
const T_SEE = W('N001', 7) - 0.1;
const T_UNPLUG = W('N001', 11) - 0.05;
const T_PHONE = W('N001', 17) - 0.1;
const T_R1 = S('R001') - 0.1;
const T_EYES = W('N002', 2) - 0.1;
const T_Q1 = W('N002', 4) - 0.05;
const T_RUN = W('N003', 1) - 0.15;
const T_BLOCK = W('N003', 6) - 0.1;
const T_YELL = W('N003', 10) - 0.1;
const T_R2 = S('R002') - 0.05;
const T_DOOR = W('N004', 0) - 0.05;
const T_ENTER = W('N004', 2) - 0.25;
const T_GRAB = W('N004', 6) - 0.5;
const T_KAMU = W('N004', 15) - 0.1;
const T_POINT = W('N005', 3) - 0.1;
const T_Q2 = W('N005', 4) - 0.05;
const T_I1 = S('I001') - 0.1;
const T_R3 = S('R003') - 0.1;
const T_OPEN = W('N006', 2) - 0.05;
const T_MASK = W('N006', 5) - 0.1;
const T_SITUP = S('E001') - 0.25;
const T_NOT = W('E002', 8) - 0.1;
const T_THIS = W('E002', 13) - 0.1;
const T_CRY = S('N007') - 0.1;
const T_Q3 = W('N007', 3) - 0.05;
const T_WISE = S('E003') - 0.1;
const T_SORRY = S('N008') - 0.05;
const T_EVE = W('N008', 7) - 0.15;
const T_HALLPH = W('N008', 16) - 0.15;
const T_FIN = PANEL_AT - 0.02;

// ---- places ----
const R_IN0 = V(8.2, 0, 2.0);
const R_IN1 = V(3.4, 0, 1.6);
const R_BTN = V(3.9, 0, -2.55);
const R_MACH = V(1.55, 0, -2.45);
const C_SOCK = V(SOCKET.x + 0.05, 0, -4.25);
const C_BLOCK = V(4.15, 0, -3.95);
const C_AWAY = V(5.2, 0, -2.6);
const C_TALK = V(2.8, 0, -1.4);
const I_IN0 = V(7.6, 0, 1.6);
const I_AT = V(3.4, 0, 0.9);
const N_IN0 = V(9.8, 0, 2.2);
const N_AT = V(5.4, 0, 2.6);
const DOORWAY = V(6.0, 0, 2.0);
const NEN_FEET = V(BED.x, 0, BED.z + 1.3);
const NEN_HEAD = V(BED.x, 1.35, BED.z - 0.85);
const NEN_SIT = V(BED.x, 0, BED.z - 0.95);
const YELL_Y = faceTo(R_BTN, V(6, 0, 2));

export function buildDirector(scene: THREE.Scene) {
	const room = buildRoom(scene);
	const L = daylight(scene);
	const K = createKit(scene);
	const { all, counters, props, mk, addProp, reset, place, hide, sit, lie, waveCam, armsCrossed, point, handsUp, walkTo, breatheIdle, speaks, faceOf, headOf, faceCam, drift, fixed, mv, insertAt, shot } = K;

	// ---------- cast ----------
	const rex = mk(buildRexActor());
	const nenek = mk(buildR6(SPECS.nenek));
	const ibu = mk(buildR6(SPECS.ibu));
	const cousin = mk(buildR6({ skin: 0xf8d038, top: 0xf0a020, sleeve: 0.45, pants: 0x2a3a6a, shoes: 0xe8443a, hair: 'short', hairColor: 0x3a2414, brow: '#3a2414' }));
	const nurse = mk(buildR6({ skin: 0xe0ac69, top: 0x4ab8b0, sleeve: 0.45, pants: 0x4ab8b0, shoes: 0xffffff, hair: 'pony', hairColor: 0x1a120c, brow: '#2a1a10', lashes: true }));
	speaks(rex, 'R');
	speaks(ibu, 'I');
	speaks(nenek, 'E');
	const story = new Set<Actor>([rex]);
	const featMap = new Map<number, Actor[]>();

	// ---------- props ----------
	const mask = addProp(buildMask(), nenek.head);
	mask.position.set(0, 0.22, 0.48);
	const phone = addProp(buildPhone(), cousin.arms[1]);
	phone.position.set(0, -0.85, 0.22);
	phone.rotation.x = -0.6;
	const hallPhone = addProp(buildPhone());
	hallPhone.position.copy(HALL_SHELF).add(V(0, 0.2, 0));
	hallPhone.rotation.set(-0.3, -Math.PI / 2, 0);
	const bowlR = addProp(buildBowl(), rex.arms[0]);
	const bowlC = addProp(buildBowl(), cousin.arms[0]);
	const bowlN = addProp(buildBowl(), nenek.arms[0]);
	for (const b of [bowlR, bowlC, bowlN]) b.position.set(0.15, -0.95, 0.25);
	const mCable = buildCable();
	scene.add(mCable.m);
	const pCable = buildCable(0xffffff);
	scene.add(pCable.m);
	const hCable = buildCable(0xffffff);
	scene.add(hCable.m);
	hCable.set(V(10.0, 1.3, -0.5), hallPhone.position.clone().add(V(0, -0.15, 0)), 0.15, 1.03);
	const held = [mask, phone, bowlR, bowlC, bowlN, hallPhone];

	// ---------- helpers ----------
	let F: FrameInfo;
	const stand = (a: Actor, p: THREE.Vector3, ry: number, t: number, seed: number) => {
		place(a, p, ry);
		breatheIdle(a, t, seed);
	};
	const turn = (from: number, to: number, t: number, t0: number, dur = 0.35) => {
		let d = to - from;
		while (d > Math.PI) d -= 2 * Math.PI;
		while (d < -Math.PI) d += 2 * Math.PI;
		return from + d * seg(t, t0, t0 + dur);
	};
	const mime = (t: number, t0: number, t1: number) => (t < t0 || t > t1 ? 0 : 0.3 + 0.5 * Math.abs(Math.sin((t - t0) * 11)));
	const handPos = (a: Actor, side = 1) => {
		a.root.updateMatrixWorld(true);
		return a.arms[side].localToWorld(V(0, -1.0, 0.1));
	};
	/** walk through a waypoint list over [t0, t1] */
	const walkPath = (a: Actor, pts: THREE.Vector3[], t: number, t0: number, t1: number, speed = 1.6) => {
		const lens = pts.slice(1).map((p, i) => p.distanceTo(pts[i]));
		const tot = lens.reduce((x, y) => x + y, 0);
		let acc = t0;
		for (let i = 0; i < lens.length; i++) {
			const d = ((t1 - t0) * lens[i]) / tot;
			if (t < acc + d || i === lens.length - 1) {
				place(a, pts[i].clone().lerp(pts[i + 1], Math.min(1, Math.max(0, (t - acc) / d))), faceTo(pts[i], pts[i + 1]));
				K.walkTo(a, pts[i], pts[i + 1], t, acc, acc + d, speed);
				return;
			}
			acc += d;
		}
	};
	const port = room.port;
	const plugAt = SOCKET.clone().add(V(0, 0, 0.06));

	// ---------- staging ----------
	const stageAll = (t: number) => {
		for (const a of all) reset(a);
		for (const p of props) p.visible = false;
		for (const h of held) F.held.add(h);
		const evening = t >= T_EVE ? 1 : 0;
		room.update({ on: t < T_UNPLUG + 0.15, door: t < T_DOOR ? 1 - seg(t, 1.7, 2.4) : t < T_EVE ? seg(t, T_DOOR, T_DOOR + 0.6) : 0, evening });
		hide(ibu, nurse);
		mCable.m.visible = true;
		pCable.m.visible = false;
		hCable.m.visible = false;
		stageNenek(t);
		if (t < T_EVE) {
			stageRex(t);
			stageCousin(t);
			stageGrownups(t);
		} else stageEvening(t);
	};

	const stageNenek = (t: number) => {
		if (t < T_SITUP) {
			place(nenek, NEN_FEET, 0);
			lie(nenek, BED.top + 0.05);
			const eyes = t >= T_OPEN ? 0 : 1;
			faceOf(nenek, t, { mouth: 'flat', blink: eyes, eyes: 'open', lookX: t >= T_OPEN ? 0.3 : 0 });
			mask.visible = t < T_MASK + 0.5;
			if (t >= T_MASK - 0.2) {
				const k = seg(t, T_MASK - 0.2, T_MASK + 0.3) * (1 - seg(t, T_MASK + 0.6, T_MASK + 1.0));
				nenek.arms[1].rotation.x = -2.2 * k;
				if (t >= T_MASK + 0.2) mask.position.set(0.25, 0.22, 0.48 + 0.4 * seg(t, T_MASK + 0.2, T_MASK + 0.5));
			} else mask.position.set(0, 0.22, 0.48);
			return;
		}
		place(nenek, NEN_SIT, 0);
		sit(nenek, BED.top + 0.02, seg(t, T_SITUP, T_SITUP + 0.5));
		nenek.root.userData.pose = 'sit';
		breathe(nenek, t, 2, 0.5);
		let f: Partial<Face> = { mouth: 'smile', browTilt: -0.1 };
		if (t >= T_NOT - 0.1 && t < T_CRY) {
			point(nenek, seg(t, T_NOT - 0.1, T_NOT + 0.2) * (1 - seg(t, T_THIS - 0.2, T_THIS)), t);
			nenek.arms[1].rotation.z = 0.35;
			if (t >= T_THIS) {
				nenek.arms[0].rotation.x = -1.0 * seg(t, T_THIS, T_THIS + 0.3);
				nenek.arms[0].rotation.z = 0.5 * seg(t, T_THIS, T_THIS + 0.3);
			}
			f = { mouth: 'flat', browTilt: -0.2 };
		}
		if (t >= T_WISE) f = { mouth: 'smile', browTilt: 0.2, eyes: 'open' };
		if (t >= T_SORRY) f = HAPPY;
		faceOf(nenek, t, f);
		if (t >= T_EVE) {
			bowlN.visible = true;
			nenek.arms[0].rotation.x = -1.1;
			nenek.arms[1].rotation.x = -1.0 - 0.35 * Math.max(0, Math.sin(t * 3));
		}
	};

	const stageRex = (t: number) => {
		let rf: Partial<Face> = { mouth: 'smile' };
		if (t < T_RUN) {
			if (t < 1.6) walkTo(rex, R_IN0, R_IN1, t, 0, 1.6, 1.5);
			else stand(rex, R_IN1, turn(faceTo(R_IN0, R_IN1), faceTo(R_IN1, C_SOCK), t, 1.6, 0.4), t, 1);
			if (t >= T_SEE) rf = SHOCK;
			if (t >= T_R1) {
				rf = { mouth: 'yell', open: 0.7, brow: 1, browTilt: 0.35 };
				point(rex, seg(t, T_R1, T_R1 + 0.25), t);
			}
			if (t >= T_EYES) rf = { mouth: 'o', open: 0.5, brow: 1, browTilt: 0.3 };
		} else if (t < T_DOOR) {
			if (t < T_BLOCK + 0.3) walkTo(rex, R_IN1, R_BTN, t, T_RUN, T_BLOCK + 0.3, 2.4);
			else stand(rex, R_BTN, turn(faceTo(R_IN1, R_BTN), faceTo(R_BTN, C_BLOCK), t, T_BLOCK + 0.3, 0.3), t, 1);
			rf = { mouth: 'o', open: 0.6, brow: 1, browTilt: 0.3 };
			if (t >= T_YELL - 0.45) {
				rf = { mouth: 'yell', open: 0.9, brow: 1, browTilt: 0.4 };
				rex.root.rotation.y = turn(faceTo(R_BTN, C_BLOCK), YELL_Y, t, T_YELL - 0.45, 0.4);
				handsUp(rex, seg(t, T_YELL, T_YELL + 0.3));
			}
			if (t >= T_R2) {
				rex.arms[0].rotation.x = rex.arms[1].rotation.x = -2.6 * seg(t, T_R2, T_R2 + 0.25);
				rex.arms[0].rotation.z = 0.3;
				rex.arms[1].rotation.z = -0.3;
			}
		} else {
			// grabs the dangling cable: caught next to the machine
			if (t < T_GRAB) stand(rex, R_BTN, turn(YELL_Y, faceTo(R_BTN, R_MACH), t, T_DOOR, 0.4), t, 1);
			else if (t < T_GRAB + 0.7) walkTo(rex, R_BTN, R_MACH, t, T_GRAB, T_GRAB + 0.7, 1.4);
			else stand(rex, R_MACH, turn(faceTo(R_BTN, R_MACH), faceTo(R_MACH, I_AT), t, T_GRAB + 0.7, 0.4), t, 1);
			rf = { mouth: 'o', open: 0.5, brow: 1 };
			if (t >= T_GRAB + 0.7 && t < T_R3 + 0.5) {
				rex.arms[1].rotation.x = -0.9;
				mCable.set(port, handPos(rex), 0.35);
			}
			if (t >= T_KAMU) rf = SHOCK;
			if (t >= T_POINT) rf = { ...WORRY, sweat: 0.6 };
			if (t >= T_R3) {
				rf = { mouth: 'o', open: 0.3 + 0.4 * Math.abs(Math.sin(t * 9)), brow: 1, browTilt: 0.45, pupil: 0.8 };
				handsUp(rex, seg(t, T_R3 + 0.4, T_R3 + 0.7));
			}
			if (t >= T_OPEN) {
				rf = { mouth: 'o', open: 0.5, brow: 1, lookX: -0.5 };
				rex.root.rotation.y = turn(faceTo(R_MACH, I_AT), faceTo(R_MACH, NEN_SIT), t, T_OPEN, 0.4);
			}
			if (t >= T_NOT) rf = { mouth: 'smile', browTilt: 0.2 };
			if (t >= T_THIS) rf = HAPPY;
			if (t >= T_CRY) rf = { mouth: 'flat', browTilt: 0.2 };
			if (t >= T_SORRY) rf = HAPPY;
		}
		faceOf(rex, t, rf);
	};

	const stageCousin = (t: number) => {
		let cf: Partial<Face> = { mouth: 'grin', open: 0.3 };
		// cable state before Rex grabs it
		if (t < T_UNPLUG) mCable.set(port, plugAt, 0.4);
		else if (t < T_UNPLUG + 0.6 && t < T_GRAB + 0.7) mCable.set(port, handPos(cousin), 0.35);
		else if (t < T_GRAB + 0.7 || t >= T_R3 + 0.5) mCable.set(port, V(SOCKET.x - 0.35, 0.03, -4.05), 0.4);
		if (t < T_BLOCK - 0.1) {
			stand(cousin, C_SOCK, t < T_PHONE + 0.5 ? Math.PI : turn(Math.PI, faceTo(C_SOCK, R_IN1), t, T_PHONE + 0.5, 0.4), t, 3);
			if (t >= T_UNPLUG - 0.3 && t < T_UNPLUG + 0.6) cousin.arms[1].rotation.x = -0.8 + 0.4 * seg(t, T_UNPLUG, T_UNPLUG + 0.3);
			phone.visible = t >= T_PHONE - 0.4;
			if (t >= T_PHONE - 0.4) {
				cousin.arms[1].rotation.x = -1.2;
				pCable.m.visible = true;
				pCable.set(plugAt, handPos(cousin), 0.25);
			}
			if (t >= T_SEE) cf = { mouth: 'flat', browTilt: -0.2 };
			if (t >= T_EYES) cf = { mouth: 'flat', lookY: 0.9, blink: 0.3, browTilt: -0.15 };
			if (t >= T_Q1) {
				cf = { mouth: 'grin', open: mime(t, T_Q1, E('N002') - 0.05) * 0.7, browTilt: -0.2, eyes: 'open' };
				cousin.arms[0].rotation.x = -0.5 + Math.sin(t * 4) * 0.15;
			}
		} else if (t < T_ENTER) {
			// steps in front of the nurse button
			if (t < T_BLOCK + 0.6) walkTo(cousin, C_SOCK, C_BLOCK, t, T_BLOCK - 0.1, T_BLOCK + 0.6, 1.8);
			else stand(cousin, C_BLOCK, turn(faceTo(C_SOCK, C_BLOCK), faceTo(C_BLOCK, R_BTN), t, T_BLOCK + 0.6, 0.3), t, 3);
			cousin.arms[0].rotation.z = 1.3 * seg(t, T_BLOCK + 0.4, T_BLOCK + 0.8);
			cousin.arms[1].rotation.z = -1.3 * seg(t, T_BLOCK + 0.4, T_BLOCK + 0.8);
			cf = { mouth: 'flat', browTilt: -0.3 };
			if (t >= T_YELL) cf = { ...WORRY, mouth: 'o' };
		} else {
			// slips away and points at Rex
			if (t < T_ENTER + 0.8) walkTo(cousin, C_BLOCK, C_AWAY, t, T_ENTER, T_ENTER + 0.8, 1.6);
			else stand(cousin, C_AWAY, turn(faceTo(C_BLOCK, C_AWAY), faceTo(C_AWAY, R_MACH), t, T_ENTER + 0.8, 0.35), t, 3);
			cf = { mouth: 'flat', browTilt: 0.2 };
			if (t >= T_POINT && t < T_I1 + 0.5) {
				point(cousin, seg(t, T_POINT, T_POINT + 0.25), t);
				cf = { mouth: 'grin', open: mime(t, T_Q2, E('N005') - 0.05) * 0.7, browTilt: 0.3, brow: 1 };
			}
			if (t >= T_OPEN) {
				cf = SHOCK;
				cousin.root.rotation.y = turn(faceTo(C_AWAY, R_MACH), faceTo(C_AWAY, NEN_SIT), t, T_OPEN, 0.4);
			}
			if (t >= T_NOT) cf = { ...WORRY, sweat: 0.8 };
			if (t >= T_CRY - 0.4) {
				if (t < T_CRY + 0.6) walkTo(cousin, C_AWAY, C_TALK, t, T_CRY - 0.4, T_CRY + 0.6, 1.4);
				else stand(cousin, C_TALK, turn(faceTo(C_AWAY, C_TALK), faceTo(C_TALK, NEN_SIT), t, T_CRY + 0.6, 0.35), t, 3);
				cf = { ...SAD, mouth: 'frown', open: 0.4 };
				const q = mime(t, T_Q3, E('N007') - 0.05);
				if (q > 0) cf = { ...SAD, mouth: 'o', open: q * 0.6 };
				cousin.head.rotation.x = 0.15;
				cousin.arms[0].rotation.x = -1.6 * seg(t, T_CRY + 0.6, T_CRY + 0.9) * (1 - seg(t, T_Q3 - 0.2, T_Q3));
			}
			if (t >= T_WISE) {
				cf = { ...SAD, mouth: 'frown' };
				cousin.head.rotation.x = 0.2;
			}
			if (t >= T_SORRY) {
				cousin.root.rotation.y = turn(faceTo(C_TALK, NEN_SIT), faceTo(C_TALK, R_MACH), t, T_SORRY, 0.35);
				const b = seg(t, T_SORRY + 0.4, T_SORRY + 0.8) * (1 - seg(t, T_SORRY + 1.4, T_SORRY + 1.8));
				cousin.head.rotation.x = 0.45 * b;
				cousin.arms[0].rotation.x = cousin.arms[1].rotation.x = -0.5 * b;
				cf = { mouth: 'smile', browTilt: 0.3, eyes: 'smile' };
			}
		}
		faceOf(cousin, t, cf);
	};

	const stageGrownups = (t: number) => {
		if (t < T_DOOR - 1) return;
		ibu.root.visible = nurse.root.visible = true;
		if (t < T_ENTER) stand(ibu, I_IN0, faceTo(I_IN0, DOORWAY), t, 4);
		else if (t < T_ENTER + 1.2) walkPath(ibu, [I_IN0, DOORWAY, I_AT], t, T_ENTER, T_ENTER + 1.2, 1.5);
		else stand(ibu, I_AT, turn(faceTo(DOORWAY, I_AT), faceTo(I_AT, R_MACH), t, T_ENTER + 1.1, 0.35), t, 4);
		if (t < T_ENTER + 0.35) stand(nurse, N_IN0, faceTo(N_IN0, DOORWAY), t, 5);
		else if (t < T_ENTER + 1.55) walkPath(nurse, [N_IN0, V(6.0, 0, 2.3), N_AT], t, T_ENTER + 0.35, T_ENTER + 1.55, 1.5);
		else stand(nurse, N_AT, turn(faceTo(V(6.0, 0, 2.3), N_AT), faceTo(N_AT, MACHINE), t, T_ENTER + 1.3, 0.35), t, 5);
		let ifc: Partial<Face> = { ...WORRY };
		if (t >= T_KAMU) ifc = { mouth: 'o', open: 0.5, brow: 1, browTilt: -0.1 };
		if (t >= T_I1) {
			ifc = { ...ANGRY, open: 0.5 };
			point(ibu, seg(t, T_I1, T_I1 + 0.25) * (1 - seg(t, T_R3, T_R3 + 0.3)), t);
		}
		if (t >= T_R3) {
			ifc = { mouth: 'flat', browTilt: -0.2 };
			armsCrossed(ibu, seg(t, T_R3, T_R3 + 0.3));
		}
		if (t >= T_OPEN) {
			ifc = SHOCK;
			armsCrossed(ibu, 1 - seg(t, T_OPEN, T_OPEN + 0.3));
			ibu.root.rotation.y = turn(faceTo(I_AT, R_MACH), faceTo(I_AT, NEN_SIT), t, T_OPEN, 0.4);
		}
		if (t >= T_THIS) ifc = { mouth: 'smile', browTilt: 0.25 };
		if (t >= T_WISE) ifc = { mouth: 'smile', browTilt: 0.15 };
		faceOf(ibu, t, ifc);
		faceOf(nurse, t, t >= T_OPEN ? { mouth: 'o', open: 0.4, brow: 1 } : { mouth: 'flat', browTilt: 0.2 });
	};

	const stageEvening = (t: number) => {
		mCable.set(port, plugAt, 0.4);
		place(rex, CHAIR_A, -Math.PI / 2);
		sit(rex, CHAIR_SEAT);
		breathe(rex, t, 1, 0.5);
		place(cousin, CHAIR_B, Math.PI);
		sit(cousin, CHAIR_SEAT);
		breathe(cousin, t, 3, 0.5);
		bowlR.visible = bowlC.visible = true;
		for (const [a, s] of [[rex, 0], [cousin, 1.4]] as [Actor, number][]) {
			a.arms[0].rotation.x = -1.1;
			a.arms[1].rotation.x = -1.0 - 0.4 * Math.max(0, Math.sin(t * 3 + s));
			faceOf(a, t, { mouth: Math.sin(t * 3 + s) > 0.3 ? 'o' : 'grin', open: 0.4, eyes: 'smile' });
		}
		if (t >= T_FIN) {
			waveCam(rex, t, seg(t, T_FIN + 0.3, T_FIN + 0.7), 0);
			rex.arms[1].rotation.x = 0;
		}
		hallPhone.visible = true;
		hCable.m.visible = true;
	};

	// ---------- shots ----------
	const R = 'room';
	const feat = (...as: Actor[]) => featMap.set(K.shots.length - 1, as);
	const headY = (a: Actor, dy = -0.1) => headOf(a).add(V(0, dy, 0));
	// N001
	const top = (a: THREE.Vector3, b: THREE.Vector3, u: number, fov = 40) => fixed(mv(a, b, u), NEN_HEAD, fov, 0.003);
	const fc = (a: Actor, d: number, ang: number, fov = 40, push = 0.06) => (_t: number, u: number) => drift(faceCam(a, d, ang, 0.05, fov, -0.05), u, push);
	shot(0.0, R, (_t, u) => fixed(mv(V(0.4, 2.3, 2.4), V(0.7, 2.3, 2.3), u), headY(rex, -0.3), 44, 0.002));
	feat(rex);
	shot(1.35, R, (_t, u) => top(V(-0.7, 3.8, -0.9), V(-0.75, 3.7, -1.1), u));
	feat(nenek);
	shot(2.1, R, fc(rex, 2.2, 0, 40, 0.1));
	feat(rex);
	shot(2.95, R, (_t, u) => fixed(mv(V(5.2, 2.8, -0.8), V(5.0, 2.7, -1.0), u), V(1.7, 1.0, -4.4), 52, 0.003));
	feat();
	shot(3.75, R, (_t, u) => insertAt(MACHINE.clone().add(V(-0.12, 1.3, 0.23)), V(-0.35, 0.25, 1.4), u, 40));
	feat();
	shot(4.7, R, (_t, u) => fixed(mv(V(3.8, 2.6, 0.2), V(3.6, 2.5, 0.0), u), V(1.6, 1.0, -4.3), 40, 0.002));
	feat();
	shot(5.65, R, (_t, u) => fixed(mv(V(4.0, 2.2, -2.2), V(3.9, 2.15, -2.35), u), V(1.6, 0.9, -4.5), 48, 0.004));
	feat();
	// R001
	shot(T_R1, R, fc(rex, 2.2, 0.15, 40, 0.08));
	feat(rex);
	shot(7.75, R, fc(cousin, 2.2, 0.1));
	feat(cousin);
	// N002
	shot(8.85, R, fc(cousin, 2.2, -0.25, 38));
	feat(cousin);
	shot(10.0, R, fc(rex, 2.2, -0.2));
	feat(rex);
	shot(10.65, R, fc(cousin, 2.3, 0.3));
	feat(cousin);
	shot(11.75, R, (_t, u) => top(V(-1.6, 3.8, -0.8), V(-1.55, 3.7, -1.0), u));
	feat(nenek);
	shot(12.6, R, fc(cousin, 2.1, -0.1, 38));
	feat(cousin);
	// N003
	shot(T_RUN, R, (_t, u) => fixed(mv(V(1.0, 3.0, 4.6), V(1.3, 3.0, 4.3), u), V(3.3, 1.3, -2.0), 46, 0.0015));
	feat();
	shot(14.7, R, (_t, u) => insertAt(BUTTON.clone(), V(-0.6, 0.15, 1.4), u, 40));
	feat();
	shot(15.5, R, (_t, u) => fixed(mv(V(1.0, 2.6, -0.2), V(0.9, 2.6, -0.4), u), V(3.6, 1.4, -3.3), 44, 0.002));
	feat();
	shot(16.45, R, (_t, u) => fixed(mv(V(1.6, 2.3, -3.6), V(1.7, 2.3, -3.5), u), headY(cousin), 56, 0.003));
	feat(cousin);
	shot(17.25, R, (_t, u) => fixed(mv(V(3.0, 2.5, 0.6), V(3.1, 2.5, 0.4), u), headY(rex), 44, 0.003));
	feat(rex);
	shot(18.05, R, (_t, u) => fixed(mv(V(4.6, 2.3, 0.4), V(4.5, 2.3, 0.2), u), headY(rex), 46, 0.003));
	feat(rex);
	// R002
	shot(T_R2, R, fc(rex, 2.2, -0.1));
	feat(rex);
	shot(19.9, R, (_t, u) => fixed(mv(V(1.0, 3.0, 3.2), V(1.3, 3.0, 3.0), u), V(3.6, 1.3, -2.6), 46, 0.0015));
	feat();
	// N004
	shot(21.15, R, (_t, u) => fixed(mv(V(1.6, 2.2, 0.2), V(1.9, 2.2, 0.0), u), V(6.0, 1.5, 2.0), 44, 0.002));
	feat();
	shot(22.4, R, (_t, u) => fixed(mv(V(1.0, 2.4, 0.4), V(1.2, 2.4, 0.3), u), headY(ibu), 46, 0.003));
	feat(ibu);
	shot(23.4, R, (_t, u) => fixed(mv(V(0.6, 2.4, 1.4), V(0.7, 2.4, 1.3), u), headY(ibu), 52, 0.003));
	feat(ibu);
	shot(24.3, R, (_t, u) => insertAt(MACHINE.clone().add(V(-0.12, 1.3, 0.23)), V(-0.35, 0.25, 1.4), u, 40));
	feat();
	shot(25.2, R, (_t, u) => fixed(mv(V(4.6, 2.8, -0.6), V(4.4, 2.8, -0.8), u), V(1.2, 1.2, -2.8), 46, 0.0015));
	feat();
	shot(26.3, R, fc(rex, 2.2, -0.55));
	feat(rex);
	shot(27.25, R, fc(rex, 2.0, -0.75, 36, 0.08));
	feat(rex);
	// N005
	shot(T_POINT - 0.6, R, (_t, u) => fixed(mv(V(4.2, 2.4, -0.6), V(4.3, 2.4, -0.5), u), headY(cousin), 56, 0.003));
	feat(cousin);
	shot(29.45, R, (_t, u) => fixed(mv(V(4.5, 2.2, -0.4), V(4.4, 2.2, -0.45), u), headY(cousin), 58, 0.003));
	feat(cousin);
	shot(30.5, R, (_t, u) => fixed(mv(V(1.4, 2.5, -0.6), V(1.5, 2.5, -0.5), u), headY(ibu), 54, 0.003));
	feat(ibu);
	// I001
	shot(T_I1, R, (_t, u) => fixed(mv(V(1.0, 2.3, -0.2), V(1.15, 2.3, -0.1), u), headY(ibu), 52, 0.003));
	feat(ibu);
	shot(32.45, R, (_t, u) => fixed(mv(V(1.4, 2.5, -0.6), V(1.55, 2.45, -0.5), u), headY(ibu), 48, 0.003));
	feat(ibu);
	// R003
	shot(T_R3, R, fc(rex, 2.2, -0.6));
	feat(rex);
	shot(34.75, R, (_t, u) => fixed(mv(V(0.6, 2.6, 1.6), V(0.8, 2.6, 1.4), u), V(2.0, 1.4, -1.6), 46, 0.0015));
	feat();
	shot(35.6, R, fc(rex, 2.0, -0.75, 36, 0.08));
	feat(rex);
	// N006
	shot(36.9, R, (_t, u) => top(V(-0.7, 3.8, -0.9), V(-0.75, 3.7, -1.1), u));
	feat(nenek);
	shot(37.75, R, (_t, u) => top(V(-0.8, 3.4, -1.4), V(-0.85, 3.35, -1.5), u, 50));
	feat(nenek);
	shot(38.6, R, (_t, u) => top(V(-1.5, 3.8, -0.9), V(-1.45, 3.7, -1.1), u));
	feat(nenek);
	shot(39.6, R, (_t, u) => fixed(mv(V(4.2, 2.4, -0.6), V(4.3, 2.4, -0.55), u), headY(cousin), 56, 0.003));
	feat(cousin);
	// E001
	shot(T_SITUP, R, fc(nenek, 2.2, 0));
	feat(nenek);
	shot(41.5, R, fc(nenek, 2.0, -0.3, 38, 0.08));
	feat(nenek);
	shot(42.6, R, (_t, u) => fixed(mv(V(1.0, 2.3, -0.2), V(1.1, 2.3, -0.1), u), headY(ibu), 52, 0.003));
	feat(ibu);
	// E002
	shot(43.4, R, fc(nenek, 2.2, 0.2));
	feat(nenek);
	shot(44.6, R, (_t, u) => fixed(mv(V(4.5, 2.2, -0.4), V(4.4, 2.2, -0.5), u), headY(cousin), 58, 0.003));
	feat(cousin);
	shot(45.75, R, fc(nenek, 2.0, -0.25, 38, 0.08));
	feat(nenek);
	shot(46.85, R, fc(rex, 2.2, 0.8));
	feat(rex);
	shot(47.75, R, fc(nenek, 2.2, -0.4));
	feat(nenek);
	// N007
	shot(T_CRY, R, (_t, u) => fixed(mv(V(1.2, 2.4, 0.2), V(1.0, 2.4, 0.1), u), headY(cousin), 58, 0.003));
	feat(cousin);
	shot(50.0, R, fc(cousin, 2.2, 0.6));
	feat(cousin);
	shot(51.0, R, fc(cousin, 2.0, 0.85, 36, 0.08));
	feat(cousin);
	shot(52.0, R, fc(cousin, 2.2, 0.7, 38));
	feat(cousin);
	// E003
	shot(T_WISE, R, fc(nenek, 2.2, 0.15));
	feat(nenek);
	shot(54.3, R, (_t, u) => fixed(mv(V(-0.6, 2.8, 1.8), V(-0.4, 2.8, 1.6), u), V(1.0, 1.5, -2.0), 46, 0.0015));
	feat();
	shot(55.25, R, fc(nenek, 2.0, -0.25, 38, 0.08));
	feat(nenek);
	shot(56.25, R, fc(cousin, 2.2, 0.75));
	feat(cousin);
	shot(57.2, R, fc(nenek, 2.1, 0.3, 38));
	feat(nenek);
	// N008
	shot(T_SORRY, R, (_t, u) => fixed(mv(V(4.2, 2.4, -3.6), V(4.1, 2.4, -3.5), u), V(2.2, 1.5, -1.8), 46, 0.002));
	feat();
	shot(59.5, R, fc(rex, 2.2, 0.8));
	feat(rex);
	shot(T_EVE, R, (_t, u) => fixed(mv(V(3.4, 2.8, 3.2), V(3.1, 2.8, 2.9), u), V(-0.4, 1.2, -1.2), 46, 0.0015));
	feat();
	shot(61.4, R, (_t, u) => fixed(mv(V(-1.0, 2.2, -1.2), V(-0.9, 2.2, -1.1), u), headY(rex), 54, 0.003));
	feat(rex);
	shot(62.2, R, (_t, u) => fixed(mv(V(0.2, 2.2, -1.3), V(0.1, 2.2, -1.2), u), headY(cousin), 54, 0.003));
	feat(cousin);
	shot(T_HALLPH, R, (_t, u) => insertAt(hallPhone.position.clone(), V(-1.2, 0.4, 0.8), u, 40));
	feat();
	shot(64.35, R, (_t, u) => fixed(mv(V(0.2, 2.4, -1.0), V(0.1, 2.4, -1.05), u), headY(nenek), 50, 0.003));
	feat(nenek);
	// N009 final + panel: faces below y 800
	shot(T_FIN, R, (_t, u) => fixed(mv(V(-1.0, 1.4, -1.6), V(-0.9, 1.4, -1.5), u), V(1.3, 3.4, -0.2), 50, 0.0015));
	feat(rex);
	shot(66.75, R, (_t, u) => fixed(mv(V(-2.6, 1.5, 0.2), V(-2.5, 1.5, 0.0), u), V(-1.1, 3.1, -2.8), 46, 0.0015));
	feat(nenek);

	// ---------- per-frame apply ----------
	const apply = (t: number): FrameInfo => {
		const { id, sh, u } = K.shotAt(t, DURATION);
		story.clear();
		for (const a of featMap.get(id) ?? [rex]) story.add(a);
		F = { cam: null as unknown as Cam, shot: id, set: sh.set, warm: 0, contacts: [[rex, cousin]], air: new Set(), held: new Set(), flash: 0 };
		stageAll(t);
		const ev = t >= T_EVE;
		L.hemi.intensity = ev ? 0.9 : 1.2;
		L.sun.intensity = ev ? 2.0 : 2.8;
		L.sun.color.setHex(ev ? 0xffb070 : 0xfff0d6);
		scene.updateMatrixWorld(true);
		F.cam = sh.cam(t, u);
		return F;
	};
	void lerp;
	return { apply, shots: K.shots, all, story, counters, scene, L, props, named: { rex, nenek, ibu, cousin, nurse } };
}

export function createWorld(canvas: HTMLCanvasElement, w: number, h: number) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1);
	renderer.setSize(w, h, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0xd6ecea);
	const camera = new THREE.PerspectiveCamera(40, w / h, 0.05, 600);
	const D = buildDirector(scene);
	const post = buildPost(renderer, scene, camera, w, h);
	scene.fog = new THREE.Fog(0xd8e6f2, 70, 260);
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
