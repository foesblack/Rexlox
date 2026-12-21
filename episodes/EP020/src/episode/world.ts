/**
 * EP020 "Adik Pindah ke KAMARKU!" — direction (3D style).
 * Script LOCKED (naskah.txt), narration eleven_v4 (excited, tempo 1.2×).
 * All timing comes from src/data/utterances.json (= public/narasi.srt).
 *
 * Nenek takes Adik's room, so Adik moves into YOURS. Ibu tapes a line on the floor;
 * five seconds later Adik's bed is glued to yours. Her feet, her legs, then ALL of her
 * end up on your side; her snoring walks your bed into the hallway. Ayah builds a
 * cardboard wall: by morning it is a tunnel and Adik sleeps in your bed. You give up
 * and move into the closet. At midnight the closet opens: "Kak... I'm scared to sleep
 * alone." Now you both sleep in the closet, and the cat snores in your bed.
 *
 *  - buildDirector(scene): blocking by absolute time, cameras, per-frame metadata
 *    (scripts/visual-check.mjs checks every frame, scripts/cut-check.mjs the pace).
 *  - createWorld(canvas): renderer + post on top of the director.
 */
import * as THREE from 'three';
import { ADIK_BED, ADIK_BED_PUSHED, BED, CLOSET, HALL_BED, REX_BED, buildBed, buildCardboard, buildCat, buildPillow, buildRoom, buildSnack, buildSuitcase, buildTapeRoll, buildZzz } from '../three/bedroom';
import { daylight } from '../three/light';
import { buildPost } from '../three/post';
import { type Actor, type Face, SPECS, type Spec, breathe, buildR6 } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { rbox, mat } from '../three/util';
import { ANGRY, type Cam, E, type FrameInfo, HAPPY, S, SHOCK, V, W, cl, createKit, faceTo, lerp, seg } from './kit';

export type { Cam, FrameInfo };

/** = narasi.mp3 length (65.28 s), the video ends with the narration */
export const DURATION = 65.25;
export const FLASHES: number[] = [];
export const FLASH_AT = -10;
/** comments panel (y 60..800); final cameras keep faces below it */
export const PANEL_AT = 61.63;
export const HUD_RECT = { x0: 80, x1: 1060, y0: 100, y1: 410 };
export const hudAt = (_t: number): { text: string; good: boolean; pulse: number; start?: number; end?: number } | null => null;
export const floorAt = (_x: number, _z: number) => 0;

// ---- beats ----
const T_ADIK_IN = 2.35;
const T_KAMAR = W('N001', 13) - 0.1;
const T_TAPE = S('N002') + 0.25;
const T_TAPE_END = 7.0;
const T_IBU = S('I001');
const T_PUSH = W('N003', 3) - 0.1; // "kasur Adik"
const T_GLUED = W('N003', 6) + 0.35;
const T_MORNING = S('N004') - 0.1;
const T_FOOT = W('N004', 5) - 0.1;
const T_LEGS = W('N004', 10) - 0.05;
const T_ALL = W('N004', 12) - 0.05;
const T_NIGHT = S('N005') - 0.1;
const T_SNORE = W('N005', 3) - 0.1;
const T_SHAKE = W('N005', 6) - 0.1;
const T_WALK = W('N005', 8) - 0.1;
const T_HALL = W('N005', 10) - 0.05;
const T_WAKE = W('N005', 12) - 0.1;
const T_R1 = S('R001') - 0.1;
const T_AYAH = S('N006') - 0.1;
const T_BOX0 = W('N006', 2);
const T_BOX1 = E('N006') - 0.15;
const T_PROUD = S('A001') - 0.1;
const T_THUMB = W('A001', 1) - 0.1;
const T_MORN2 = S('N007') - 0.1;
const T_GIVEUP = S('N008') - 0.1;
const T_TOCLOSET = W('N008', 3) - 0.1;
const T_MID = S('N009') - 0.1;
const T_OPEN = W('N009', 2);
const T_ADIK_WALK = W('N009', 5) - 0.05;
const T_SINI = W('R002', 2) - 0.1;
const T_SNORE2 = S('N010') - 0.1;
const T_LOUD = W('N010', 12) - 0.1;
const T_FIN = PANEL_AT - 0.02;

// ---- places ----
const REX_SITBED = V(REX_BED.x, 0, REX_BED.z - 0.6); // sitting up against the headboard
const ADIK_SITBED = V(ADIK_BED.x, 0, ADIK_BED.z - 0.6);
const NEN_A = V(9.6, 0, -2.6);
const NEN_B = V(9.6, 0, 0.4);
const ADIK_A = V(7.6, 0, 2.0);
const ADIK_B = V(5.6, 0, 1.9);
const IBU_A = V(-0.6, 0, 3.8);
const IBU_B = V(-0.6, 0, -2.6);
const IBU_TALK = V(-0.8, 0, 0.6);
const REX_ANGRY = V(-1.8, 0, -0.2);
const REX_WALL = V(-3.4, 0, 0.4);
const ADIK_WALL = V(2.6, 0, 1.2);
const AYAH_AT = V(-1.1, 0, 0.2);
const REX_GIVEUP = V(3.3, 0, 0.6);
const REX_CL_FRONT = V(3.6, 0, -2.9);
const REX_CL = V(3.6, 0, -3.85);
const ADIK_CL = V(5.7, 0, -3.85);
const ADIK_DOOR = V(5.6, 0, 0.8);
const ADIK_STAND = V(5.6, 0, -2.2);

export function buildDirector(scene: THREE.Scene) {
	const room = buildRoom(scene);
	const L = daylight(scene);
	const K = createKit(scene);
	const { all, counters, props, mk, addProp, reset, place, hide, sit, lie, waveCam, armsCrossed, point, walkTo, breatheIdle, speaks, faceOf, headOf, faceCam, drift, fixed, mv, insertAt, shot } = K;

	// ---------- cast ----------
	const rex = mk(buildRexActor());
	const heartTex = (g: CanvasRenderingContext2D, w: number, h: number) => {
		g.fillStyle = '#f46bbe';
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#ffffff';
		const cx = w / 2, cy = h * 0.45, r = 34;
		g.beginPath();
		g.arc(cx - r * 0.55, cy - r * 0.2, r * 0.6, Math.PI, 0);
		g.arc(cx + r * 0.55, cy - r * 0.2, r * 0.6, Math.PI, 0);
		g.lineTo(cx, cy + r * 0.95);
		g.closePath();
		g.fill();
	};
	const ADIK: Spec = {
		skin: 0xf8d038, top: 0xf46bbe, topTex: heartTex, sleeve: 0.4, pants: 0xf8d038, skirt: { color: 0x96479e, cover: 0.5 }, shoes: 0xf46bbe,
		hair: 'pigtails', bow: 0xf06bb4, hairColor: 0x7a4b2e, lashes: true, brow: '#5e3720',
		scale: { torsoW: 230 / 260, torsoH: 180 / 238, legH: 152 / 168, armH: 190 / 250, armW: 96 / 110 },
	};
	const adik = mk(buildR6(ADIK));
	const ibu = mk(buildR6(SPECS.ibu));
	const ayah = mk(buildR6(SPECS.ayah));
	const nenek = mk(buildR6(SPECS.nenek));
	speaks(rex, 'R');
	speaks(ibu, 'I');
	speaks(ayah, 'A');
	const story = new Set<Actor>([rex]);
	const featMap = new Map<number, Actor[]>();

	// ---------- props ----------
	const rexBed = buildBed(0x2865e8, 0x4fa8ff);
	const adikBed = buildBed(0xf46bbe, 0xffb3dc);
	addProp(rexBed.g);
	addProp(adikBed.g);
	const card = buildCardboard();
	addProp(card.g);
	const cat = buildCat();
	scene.add(cat.g);
	const zAdik = buildZzz();
	const zCat = buildZzz('#ffd23a');
	const zRex = buildZzz();
	scene.add(zAdik.g, zCat.g, zRex.g);
	const suitcase = addProp(buildSuitcase(), nenek.arms[0]);
	suitcase.position.set(0, -1.75, 0.0);
	const pillowAdik = addProp(buildPillow(0xffd1e3), adik.body);
	const pillowRex = addProp(buildPillow(0xffffff), rex.body);
	const snack = addProp(buildSnack(), adik.arms[1]);
	snack.position.set(0, -0.75, 0.2);
	const tapeRoll = addProp(buildTapeRoll(), ibu.arms[1]);
	tapeRoll.position.set(0, -0.95, 0.15);
	const ayahBox = addProp(rbox(0.6, 0.6, 0.8, 0.03, mat(0xc89a62, { roughness: 0.95 })), ayah.body);
	const crumbs = new THREE.Group();
	for (let i = 0; i < 8; i++) {
		const c = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.05), mat(0xe8b048));
		c.position.set(Math.sin(i * 2.3) * 0.45, 0, Math.cos(i * 1.7) * 0.5);
		crumbs.add(c);
	}
	crumbs.traverse((o) => (o.userData.decor = true));
	scene.add(crumbs);
	const held = [suitcase, pillowAdik, pillowRex, snack, tapeRoll, ayahBox];
	const heldAt = (o: THREE.Object3D, a: Actor) => {
		o.position.set(0, a.hip + 0.55 * (a === adik ? 0.8 : 1), 0.42);
		o.rotation.set(0, 0, 0);
	};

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
	const quote = (t: number, id: string, i0: number) => {
		const u = W(id, i0);
		if (t < u - 0.02 || t > E(id)) return 0;
		return 0.35 + 0.5 * Math.abs(Math.sin((t - u) * 12));
	};
	/** lying on a bed: feet at the foot end, head on the pillow (-z of ry) */
	const lieAt = (a: Actor, feet: THREE.Vector3, ry: number, top = BED.top) => {
		place(a, feet, ry);
		lie(a, top);
	};
	const sitBed = (a: Actor, p: THREE.Vector3, t: number, seed: number) => {
		place(a, p, 0);
		sit(a, BED.top);
		breathe(a, t, seed, 0.5);
	};
	const sleepFace: Partial<Face> = { mouth: 'smile', eyes: 'smile', blink: 1 };
	const SNORE = (t: number): Partial<Face> => ({ mouth: 'o', open: 0.45 + 0.35 * Math.abs(Math.sin(t * 2.4)), eyes: 'smile' });
	const handsHips = (a: Actor, k: number) => {
		a.arms[0].rotation.z = 0.7 * k;
		a.arms[1].rotation.z = -0.7 * k;
		a.arms[0].rotation.x = a.arms[1].rotation.x = 0.25 * k;
	};
	const hug = (a: Actor, k: number) => {
		a.arms[0].rotation.x = a.arms[1].rotation.x = -1.0 * k;
		a.arms[0].rotation.z = 0.5 * k;
		a.arms[1].rotation.z = -0.5 * k;
	};
	const night = (t: number) => (t >= T_NIGHT && t < T_R1) || t >= T_MID;
	const doorsOpen = (t: number) => {
		if (t >= T_GIVEUP && t < T_MID) return 1.6;
		if (t >= T_MID) return 1.6 * seg(t, T_OPEN, T_OPEN + 0.6);
		return 0;
	};

	// ---------- staging ----------
	const stageAll = (t: number) => {
		for (const a of all) reset(a);
		for (const p of props) p.visible = false;
		for (const h of held) F.held.add(h);
		cat.g.visible = false;
		crumbs.visible = false;
		const n = night(t) ? 1 : 0;
		room.update(t, n, n, t >= T_MID ? 1 : 0);
		const th = doorsOpen(t);
		room.doors[0].rotation.y = -th;
		room.doors[1].rotation.y = th;
		zAdik.update(t, 0);
		zCat.update(t, 0);
		zRex.update(t, 0);
		// tape line grows with Ibu
		const tk = t < T_TAPE ? 0 : seg(t, T_TAPE, T_TAPE_END);
		room.tape.visible = tk > 0.01;
		room.tape.scale.z = Math.max(0.001, tk);
		room.tape.position.z = 3.8 - 3.8 * tk;

		// --- beds ---
		rexBed.g.visible = adikBed.g.visible = true;
		rexBed.g.position.copy(REX_BED);
		adikBed.g.position.copy(ADIK_BED);
		const pushedPhase = (t >= T_PUSH && t < T_AYAH) || (t >= T_MORN2 && t < 0); // N003..R001
		if (pushedPhase) {
			const k = cl((t - T_PUSH - 0.2) / (T_GLUED - T_PUSH - 0.2));
			const kk = k < 0.15 ? (k * k) / 0.3 : k > 0.85 ? 1 - ((1 - k) * (1 - k)) / 0.3 : k - 0.075;
			adikBed.g.position.lerpVectors(ADIK_BED, ADIK_BED_PUSHED, cl(kk / 0.85));
		}
		// the snore walks your bed
		if (t >= T_SHAKE && t < T_HALL) {
			const k = seg(t, T_SHAKE, T_SHAKE + 0.3);
			rexBed.g.position.x = REX_BED.x - Math.abs(Math.sin(t * 2 * Math.PI * 3)) * 0.04 * k;
			rexBed.g.position.z = REX_BED.z + seg(t, T_WALK, T_HALL) * 1.8;
		}
		if (t >= T_HALL && t < T_R1) rexBed.g.position.copy(HALL_BED);
		if (t >= T_LOUD) {
			const k = seg(t, T_LOUD, T_LOUD + 0.3);
			rexBed.g.position.x = REX_BED.x - Math.abs(Math.sin(t * 2 * Math.PI * 2.6)) * 0.03 * k;
		}
		const RB = rexBed.g.position;

		// --- cardboard wall ---
		card.g.visible = t >= T_AYAH && t < T_MID;
		card.boxes.forEach((b, i) => {
			const ti = lerp(T_BOX0, T_BOX1, i / (card.boxes.length - 1));
			b.visible = t >= ti;
			const base = 0.34 + b.userData.row * 0.7;
			b.position.y = base + (1 - seg(t, ti, ti + 0.15)) * 0.35;
			if (t >= T_MORN2 && b.userData.row === 0 && Math.abs(b.userData.z - 0.45) < 0.01) b.visible = false; // the tunnel
		});

		// --- who is where ---
		hide(ibu, ayah, nenek);
		if (t < T_PUSH) stageMove(t);
		else if (t < T_MORNING) stagePush(t);
		else if (t < T_NIGHT) stageMorning(t);
		else if (t < T_R1) stageSnore(t, RB);
		else if (t < T_AYAH) stageSnack(t);
		else if (t < T_MORN2) stageWall(t);
		else if (t < T_GIVEUP) stageTunnel(t);
		else stageCloset(t);
	};

	// N001 + N002 + I001: Adik moves in, the tape line
	const stageMove = (t: number) => {
		// Rex sits up in his bed
		sitBed(rex, REX_SITBED, t, 1);
		let rf: Partial<Face> = { mouth: 'smile' };
		if (t >= T_KAMAR) rf = SHOCK;
		if (t >= T_TAPE) rf = { mouth: 'flat', browTilt: 0.15 };
		if (t >= W('N002', 6) - 0.1 && t < W('N002', 8)) {
			rf = HAPPY;
			point(rex, seg(t, W('N002', 6) - 0.1, W('N002', 6) + 0.2) * (1 - seg(t, W('N002', 8) - 0.3, W('N002', 8))), t);
		}
		faceOf(rex, t, rf);
		// Nenek in the hallway with her suitcase
		if (t < T_TAPE) {
			nenek.root.visible = true;
			if (t < 1.25) walkTo(nenek, NEN_A, NEN_B, t, 0, 1.25, 1.3);
			else stand(nenek, NEN_B, 0, t, 2);
			suitcase.visible = true;
			if (t >= 1.3) waveCam(nenek, t, seg(t, 1.3, 1.6) * (1 - seg(t, 2.3, 2.6)), 0);
			faceOf(nenek, t, HAPPY);
		}
		// Adik walks in with her pillow, then sits up in her bed
		if (t < T_TAPE) {
			if (t < T_ADIK_IN) stand(adik, ADIK_A, Math.PI, t, 3);
			else if (t < T_ADIK_IN + 1.3) walkTo(adik, ADIK_A, ADIK_B, t, T_ADIK_IN, T_ADIK_IN + 1.3, 1.8);
			else stand(adik, ADIK_B, turn(faceTo(ADIK_A, ADIK_B), faceTo(ADIK_B, REX_SITBED), t, T_ADIK_IN + 1.3, 0.4), t, 3);
			pillowAdik.visible = true;
			heldAt(pillowAdik, adik);
			hug(adik, 1);
			faceOf(adik, t, { mouth: 'grin', open: 0.7, eyes: 'smile' });
		} else {
			sitBed(adik, ADIK_SITBED, t, 3);
			let af: Partial<Face> = { mouth: 'smile' };
			if (t >= W('N002', 8) - 0.1 && t < T_IBU) {
				af = HAPPY;
				adik.arms[1].rotation.x = -2.6 * seg(t, W('N002', 8) - 0.1, W('N002', 8) + 0.2);
			}
			faceOf(adik, t, af);
		}
		// Ibu lays the tape, then the rule
		if (t >= T_TAPE - 0.3) {
			ibu.root.visible = true;
			tapeRoll.visible = t < T_IBU;
			if (t < T_TAPE_END) walkTo(ibu, IBU_A, IBU_B, t, T_TAPE - 0.3, T_TAPE_END, 1.4);
			else if (t < T_IBU) walkTo(ibu, IBU_B, IBU_TALK, t, T_TAPE_END + 0.2, T_IBU - 0.1, 1.6);
			else stand(ibu, IBU_TALK, turn(faceTo(IBU_B, IBU_TALK), 0, t, T_IBU - 0.1, 0.35), t, 4);
			if (t >= T_TAPE_END && t < T_TAPE_END + 0.2) place(ibu, IBU_B, Math.PI);
			if (t < T_TAPE_END) ibu.arms[1].rotation.x = -0.4;
			let f: Partial<Face> = HAPPY;
			if (t >= W('I001', 3) - 0.1) {
				point(ibu, seg(t, W('I001', 3) - 0.1, W('I001', 3) + 0.2), t);
				ibu.arms[1].rotation.z = Math.sin(t * 7) * 0.12;
				f = { mouth: 'smile', browTilt: -0.15 };
			}
			faceOf(ibu, t, f);
		}
	};

	// N003: five seconds later the beds are glued
	const stagePush = (t: number) => {
		sitBed(rex, REX_SITBED, t, 1);
		faceOf(rex, t, t >= T_GLUED - 0.3 ? SHOCK : { mouth: 'flat', browTilt: 0.15 });
		const PA = V(ADIK_BED.x + 1.45, 0, -1.55), PB = V(ADIK_BED_PUSHED.x + 1.45, 0, -1.55);
		if (t < T_PUSH + 0.2) stand(adik, PA, -Math.PI / 2, t, 3);
		else if (t < T_GLUED) walkTo(adik, PA, PB, t, T_PUSH + 0.2, T_GLUED, 1.6);
		else stand(adik, PB, -Math.PI / 2, t, 3);
		adik.arms[0].rotation.x = adik.arms[1].rotation.x = -1.4 * seg(t, T_PUSH, T_PUSH + 0.25);
		adik.body.rotation.x = 0.12 * seg(t, T_PUSH, T_PUSH + 0.25) * (1 - seg(t, T_GLUED, T_GLUED + 0.3));
		faceOf(adik, t, t >= T_GLUED ? HAPPY : { mouth: 'grin', open: 0.6, browTilt: -0.2 });
	};

	// N004: feet, legs, ALL of Adik
	const stageMorning = (t: number) => {
		const rexFeet = V(REX_BED.x - 0.1, 0, REX_BED.z + 1.7);
		lieAt(rex, rexFeet, 0);
		let rf: Partial<Face> = sleepFace;
		if (t >= T_FOOT + 0.3) rf = { mouth: 'flat', browTilt: 0.25, lookX: 0.3 };
		if (t >= T_ALL + 0.3) rf = { mouth: 'o', open: 0.5, pupil: 0.6, brow: 1, browTilt: 0.3 };
		faceOf(rex, t, rf);
		// Adik's poses (blend between them)
		const P0 = { p: V(ADIK_BED_PUSHED.x + 0.1, 0, ADIK_BED_PUSHED.z + 1.7), ry: 0, y: 0 };
		const P1 = { p: V(-3.75, 0, -1.1), ry: -0.55, y: 0.05 };
		const P2 = { p: V(-4.15, 0, -1.2), ry: -0.62, y: 0.1 };
		const P3 = { p: V(-4.7, 0, -1.3), ry: -0.42, y: 0.32 };
		const k1 = seg(t, T_FOOT, T_FOOT + 0.5), k2 = seg(t, T_LEGS, T_LEGS + 0.5), k3 = seg(t, T_ALL, T_ALL + 0.5);
		const pick = (f: (q: typeof P0) => number) => lerp(lerp(lerp(f(P0), f(P1), k1), f(P2), k2), f(P3), k3);
		lieAt(adik, V(pick((q) => q.p.x), 0, pick((q) => q.p.z)), pick((q) => q.ry));
		adik.root.position.y += pick((q) => q.y);
		faceOf(adik, t, sleepFace);
		F.contacts.push([rex, adik]);
	};

	// N005: the snore walks your bed into the hallway
	const stageSnore = (t: number, RB: THREE.Vector3) => {
		lieAt(adik, V(ADIK_BED_PUSHED.x + 0.1, 0, ADIK_BED_PUSHED.z + 1.7), 0);
		const snoring = t >= T_SNORE;
		faceOf(adik, t, snoring ? SNORE(t) : sleepFace);
		const ah = headOf(adik);
		zAdik.g.position.copy(ah).add(V(0.3, 0.3, 0));
		zAdik.update(t, snoring && t < T_HALL ? 1 : 0, 0.55);
		if (t < T_WAKE) {
			lieAt(rex, V(RB.x - 0.1, 0, RB.z + 1.7), 0);
						faceOf(rex, t, t >= T_SNORE + 0.4 && t < T_HALL ? { mouth: 'frown', browTilt: 0.3, eyes: 'open', lookX: 0.4 } : sleepFace);
		} else {
			place(rex, V(RB.x, 0, RB.z - 0.6), 0);
			sit(rex, BED.top);
			breathe(rex, t, 1, 0.5);
			rex.root.rotation.y = Math.sin((t - T_WAKE) * 2.2) * 0.35 * seg(t, T_WAKE + 0.3, T_WAKE + 0.6);
			faceOf(rex, t, { mouth: 'o', open: 0.5, pupil: 0.6, brow: 1, browTilt: 0.3 });
		}
	};

	// R001: snacks in YOUR bed
	const stageSnack = (t: number) => {
		sitBed(adik, REX_SITBED, t, 3);
		snack.visible = true;
		crumbs.visible = true;
		crumbs.position.set(REX_BED.x, BED.top + 0.08, REX_BED.z + 0.3);
		adik.arms[1].rotation.x = -1.2 + Math.sin(t * 5) * 0.25;
		faceOf(adik, t, { mouth: 'grin', open: 0.3 + 0.3 * Math.abs(Math.sin(t * 6)), eyes: 'smile' });
		stand(rex, REX_ANGRY, faceTo(REX_ANGRY, REX_SITBED), t, 1);
		handsHips(rex, seg(t, T_R1, T_R1 + 0.3));
		if (t >= W('R001', 4) - 0.1) {
			point(rex, seg(t, W('R001', 4) - 0.1, W('R001', 4) + 0.2), t);
			rex.arms[1].rotation.z = 0;
		}
		faceOf(rex, t, ANGRY);
	};

	// N006 + A001: the cardboard wall
	const stageWall = (t: number) => {
		ayah.root.visible = true;
		const proud = t >= T_PROUD;
		stand(ayah, AYAH_AT, proud ? turn(-0.2, 0, t, T_PROUD, 0.4) : -0.2, t, 5);
		ayahBox.visible = t < T_BOX1;
		if (ayahBox.visible) {
			ayahBox.position.set(0, ayah.hip + 0.35, 0.6);
			ayah.arms[0].rotation.x = ayah.arms[1].rotation.x = -1.35 + Math.sin(t * 9) * 0.12;
		}
		let yf: Partial<Face> = { mouth: 'flat', browTilt: -0.1 };
		if (proud) {
			handsHips(ayah, seg(t, T_PROUD, T_PROUD + 0.3) * (1 - seg(t, T_THUMB, T_THUMB + 0.2)));
			if (t >= T_THUMB) ayah.arms[1].rotation.x = -1.7 * seg(t, T_THUMB, T_THUMB + 0.25);
			yf = HAPPY;
		}
		faceOf(ayah, t, yf);
		stand(rex, REX_WALL, faceTo(REX_WALL, V(0, 0, 0.6)), t, 1);
		faceOf(rex, t, t >= T_BOX1 ? HAPPY : { mouth: 'smile' });
		stand(adik, ADIK_WALL, faceTo(ADIK_WALL, V(0, 0, 0.4)), t, 3);
		armsCrossed(adik, seg(t, T_AYAH + 0.5, T_AYAH + 0.8));
		faceOf(adik, t, { mouth: 'frown', browTilt: -0.25 });
	};

	// N007: the tunnel, Adik in YOUR bed
	const stageTunnel = (t: number) => {
		lieAt(adik, V(REX_BED.x, 0, REX_BED.z + 1.7), 0);
		hug(adik, 1);
		adik.arms[0].rotation.x = adik.arms[1].rotation.x = -0.6;
		faceOf(adik, t, sleepFace);
		const wake = W('N007', 6) + 0.6;
		if (t < wake) {
			lieAt(rex, V(ADIK_BED.x, 0, ADIK_BED.z + 1.7), 0);
			faceOf(rex, t, sleepFace);
		} else {
			sitBed(rex, ADIK_SITBED, t, 1);
			rex.root.rotation.y = turn(0, -0.6, t, wake + 0.1, 0.4);
			faceOf(rex, t, SHOCK);
		}
	};

	// N008..N011: the closet
	const stageCloset = (t: number) => {
		// Adik: asleep in your bed (N008), at the closet door (N009), inside (R002..)
		if (t < T_MID) {
			lieAt(adik, V(REX_BED.x, 0, REX_BED.z + 1.7), 0);
			faceOf(adik, t, sleepFace);
		} else if (t < T_ADIK_WALK) {
			stand(adik, ADIK_DOOR, Math.PI, t, 3);
		} else if (t < T_ADIK_WALK + 1.4) {
			walkTo(adik, ADIK_DOOR, ADIK_STAND, t, T_ADIK_WALK, T_ADIK_WALK + 1.4, 1.6);
		} else if (t < T_SINI + 0.15) {
			stand(adik, ADIK_STAND, turn(Math.PI, -Math.PI / 2, t, T_ADIK_WALK + 1.4, 0.35), t, 3);
		} else if (t < T_SINI + 0.85) {
			const u = seg(t, T_SINI + 0.15, T_SINI + 0.85);
			place(adik, ADIK_STAND.clone().lerp(ADIK_CL, u), turn(-Math.PI / 2, 0, t, T_SINI + 0.15, 0.4));
			sit(adik, CLOSET.seat, seg(t, T_SINI + 0.45, T_SINI + 0.85));
			adik.root.userData.pose = 'sit';
		} else {
			place(adik, ADIK_CL, 0);
			sit(adik, CLOSET.seat);
			breathe(adik, t, 3, 0.5);
		}
		if (t >= T_MID) {
			pillowAdik.visible = true;
			heldAt(pillowAdik, adik);
			hug(adik, 1);
			let af: Partial<Face> = { mouth: 'frown', browTilt: 0.45, brow: 1, pupil: 0.85 };
			const q = quote(t, 'N009', 10);
			if (q > 0) af = { ...af, mouth: 'o', open: q * 0.7 };
			if (t >= T_SINI) af = HAPPY;
			if (t >= T_SNORE2) {
				af = t >= T_LOUD + 0.5 ? { mouth: 'frown', browTilt: 0.2, eyes: 'smile' } : sleepFace;
				adik.head.rotation.z = 0.18;
			}
			faceOf(adik, t, af);
			if (t >= T_SNORE2) F.contacts.push([rex, adik]);
		}
		// Rex: gives up, walks into the closet, sits
		if (t < T_TOCLOSET) {
			stand(rex, REX_GIVEUP, 0, t, 1);
			pillowRex.visible = true;
			heldAt(pillowRex, rex);
			hug(rex, 1);
			rex.body.rotation.x = 0.08;
			faceOf(rex, t, { mouth: 'frown', browTilt: 0.35, eyes: 'open', pupil: 0.85 });
			return;
		}
		if (t < T_TOCLOSET + 0.9) {
			walkTo(rex, REX_GIVEUP, REX_CL_FRONT, t, T_TOCLOSET, T_TOCLOSET + 0.9, 1.5);
			pillowRex.visible = true;
			heldAt(pillowRex, rex);
			hug(rex, 1);
			faceOf(rex, t, { mouth: 'flat' });
			return;
		}
		const t0 = T_TOCLOSET + 0.9;
		if (t < t0 + 0.7) {
			const u = seg(t, t0, t0 + 0.7);
			place(rex, REX_CL_FRONT.clone().lerp(REX_CL, u), turn(Math.PI, 0, t, t0, 0.4));
			sit(rex, CLOSET.seat, seg(t, t0 + 0.3, t0 + 0.7));
			rex.root.userData.pose = 'sit';
		} else {
			place(rex, REX_CL, 0);
			sit(rex, CLOSET.seat);
			breathe(rex, t, 1, 0.5);
		}
		pillowRex.visible = t < T_MID;
		if (pillowRex.visible) {
			heldAt(pillowRex, rex);
			hug(rex, 1);
		}
		let rf: Partial<Face> = { mouth: 'smile', eyes: 'smile' };
		if (t >= T_MID) rf = { mouth: 'flat', browTilt: 0.1 };
		if (t >= T_OPEN + 0.3) rf = { mouth: 'o', open: 0.4, brow: 1 };
		if (t >= W('R002', 0) - 0.3) rf = { mouth: 'smile', eyes: 'smile' };
		if (t >= T_SINI - 0.1 && t < T_SINI + 0.8) {
			rex.arms[0].rotation.x = -0.6 * seg(t, T_SINI - 0.1, T_SINI + 0.15);
			rex.arms[0].rotation.z = -0.6 * seg(t, T_SINI - 0.1, T_SINI + 0.15) * (1 - seg(t, T_SINI + 0.5, T_SINI + 0.8)) + Math.sin(t * 9) * 0.08;
		}
		if (t >= W('R002', 4) - 0.1 && t < T_SNORE2) {
			point(rex, seg(t, W('R002', 4) - 0.1, W('R002', 4) + 0.2), t);
			rex.arms[1].rotation.z = Math.sin(t * 8) * 0.12;
			rf = { mouth: 'grin', open: 0.4, eyes: 'smile', browTilt: -0.15 };
		}
		if (t >= T_SNORE2) {
			rex.head.rotation.z = -0.18;
			rf = sleepFace;
			if (t >= T_LOUD + 0.5) rf = { mouth: 'frown', browTilt: 0.3, eyes: 'open', lookX: -0.4 };
			if (t >= T_FIN) {
				rf = HAPPY;
				rex.head.rotation.z = 0;
				waveCam(rex, t, seg(t, T_FIN + 0.2, T_FIN + 0.6), 0);
			}
		}
		faceOf(rex, t, rf);
		zRex.g.position.copy(headOf(rex)).add(V(-0.3, 0.6, 0.2));
		zRex.update(t, t >= T_SNORE2 && t < T_LOUD + 0.4 ? 0.8 : 0, 0.35);
		// the cat in your bed
		if (t >= T_SNORE2) {
			cat.g.visible = true;
			cat.g.position.set(REX_BED.x, BED.top + 0.08 + rexBed.g.position.y, REX_BED.z - 0.4);
			cat.g.rotation.y = -0.4;
			const loud = seg(t, T_LOUD, T_LOUD + 0.3);
			cat.body.scale.y = 1 + Math.sin(t * 2.4) * (0.05 + 0.1 * loud);
			cat.mouth.scale.setScalar(0.6 + (0.5 + 1.2 * loud) * Math.abs(Math.sin(t * 2.4)));
			zCat.g.position.copy(cat.g.position).add(V(0.3, 0.5, 0));
			zCat.update(t, 1, 0.45 + 0.5 * loud);
		}
	};

	// ---------- shots ----------
	const R = 'room', H = 'hall';
	const feat = (...as: Actor[]) => featMap.set(K.shots.length - 1, as);
	const headY = (a: Actor, dy = -0.1) => headOf(a).add(V(0, dy, 0));
	const above = (a: Actor, up: number, back: number, fov: number, side = 0): Cam => {
		const h = headOf(a);
		return fixed(h.clone().add(V(side, up, back)), h, fov, 0.004);
	};
	// --- N001 ---
	shot(0.0, H, (_t, u) => fixed(mv(V(9.3, 2.3, 8.0), V(9.35, 2.3, 7.4), u), headY(nenek, -0.4), 40, 0.002));
	feat(nenek);
	shot(1.25, H, (_t, u) => drift(faceCam(nenek, 2.2, 0.25, 0.05, 38, -0.05), u, 0.06));
	feat(nenek);
	shot(2.3, R, (_t, u) => fixed(mv(V(3.2, 2.0, 2.1), V(2.5, 2.0, 2.0), u), headY(adik, -0.3), 42, 0.002));
	feat(adik);
	shot(3.45, R, (_t, u) => drift(faceCam(adik, 2.2, 0.0, 0.05, 38, -0.05), u, 0.06));
	feat(adik);
	shot(4.0, R, (_t, u) => drift(faceCam(rex, 2.2, 0.0, 0.1, 40, -0.05), u, 0.1));
	feat(rex);
	// --- N002 ---
	shot(5.05, R, (_t, u) => fixed(mv(V(-3.4, 4.4, 6.2), V(-3.2, 4.4, 5.8), u), V(-0.6, 1.0, 0.5), 46, 0.002));
	feat();
	shot(6.1, R, (_t, u) => insertAt(V(0, 0.05, 0.4), V(0.9, 0.9, 1.5), u, 40));
	feat();
	shot(7.25, R, (_t, u) => drift(faceCam(rex, 2.2, 0.3, 0.1, 40, -0.05), u, 0.06));
	feat(rex);
	shot(7.98, R, (_t, u) => drift(faceCam(adik, 2.2, -0.3, 0.1, 40, -0.05), u, 0.06));
	feat(adik);
	// --- I001 ---
	shot(8.8, R, (_t, u) => drift(faceCam(ibu, 2.4, 0.0, 0.1, 40, -0.05), u, 0.06));
	feat(ibu);
	shot(9.9, R, (_t, u) => fixed(mv(V(-0.6, 2.6, 8.4), V(-0.6, 2.6, 8.0), u), V(-0.6, 1.4, -1.5), 50, 0.0015));
	feat();
	shot(10.75, R, (_t, u) => drift(faceCam(ibu, 2.2, -0.35, 0.05, 38, -0.05), u, 0.08));
	feat(ibu);
	// --- N003 ---
	shot(11.65, R, (_t, u) => drift(faceCam(rex, 2.2, -0.2, 0.1, 40, -0.05), u, 0.06));
	feat(rex);
	shot(12.8, R, (_t, u) => fixed(mv(V(-1.0, 3.2, 4.8), V(-0.8, 3.2, 4.5), u), V(-0.6, 0.8, -2.8), 50, 0.0015));
	feat();
	shot(13.65, R, (_t, u) => drift(faceCam(adik, 2.2, 0.6, 0.05, 40, -0.05), u, 0.04));
	feat(adik);
	shot(14.3, R, (_t, u) => drift(faceCam(rex, 2.2, 0.2, 0.1, 40, -0.05), u, 0.1));
	feat(rex);
	// --- N004 morning ---
	shot(T_MORNING, R, (_t, u) => fixed(mv(V(1.6, 3.6, 3.4), V(1.4, 3.6, 3.0), u), V(-3.6, 0.6, -2.8), 46, 0.0015));
	feat();
	shot(16.1, R, () => above(rex, 3.0, 1.1, 40));
	feat(rex);
	shot(16.85, R, (_t, u) => fixed(mv(V(-2.4, 2.0, 0.6), V(-2.5, 1.95, 0.4), u), V(-3.9, 0.8, -1.7), 40, 0.003));
	feat();
	shot(17.9, R, () => above(rex, 2.8, 1.3, 36, 0.3));
	feat(rex);
	shot(18.85, R, (_t, u) => fixed(mv(V(-4.0, 5.4, 0.6), V(-4.0, 5.2, 0.4), u), V(-4.3, 0.8, -2.6), 44, 0.0015));
	feat();
	shot(19.75, R, () => above(adik, 3.6, 1.4, 40, 0.3));
	feat(adik);
	// --- N005 night ---
	shot(T_NIGHT, R, (_t, u) => fixed(mv(V(1.0, 3.0, 5.0), V(0.8, 3.0, 4.6), u), V(-3.6, 0.8, -2.8), 46, 0.0015));
	feat();
	shot(21.4, R, () => above(adik, 2.8, 1.2, 40));
	feat(adik);
	shot(22.3, R, () => above(rex, 2.8, 1.2, 40, -0.2));
	feat(rex);
	shot(22.85, R, (_t, u) => fixed(mv(V(-1.4, 1.1, 1.4), V(-1.5, 1.1, 1.2), u), V(-4.4, 0.6, -2.2), 44, 0.002));
	feat();
	shot(23.6, R, (_t, u) => fixed(mv(V(0.4, 2.4, 4.8), V(0.3, 2.4, 4.4), u), V(-4.4, 0.8, -1.6), 44, 0.0015));
	feat();
	shot(T_HALL, H, (_t, u) => fixed(mv(V(8.4, 2.8, 8.2), V(8.5, 2.7, 7.8), u), V(9.9, 0.8, 1.6), 44, 0.0015));
	feat();
	shot(25.3, H, (_t, u) => drift(faceCam(rex, 2.2, 0.0, 0.1, 40, -0.05), u, 0.06));
	feat(rex);
	// --- R001 ---
	shot(T_R1, R, (_t, u) => drift(faceCam(rex, 2.2, 0.3, 0.1, 40, -0.05), u, 0.08));
	feat(rex);
	shot(27.2, R, (_t, u) => drift(faceCam(adik, 2.2, 0.2, 0.1, 40, -0.05), u, 0.06));
	feat(adik);
	shot(28.1, R, (_t, u) => drift(faceCam(rex, 2.0, -0.35, 0.05, 36, -0.05), u, 0.08));
	feat(rex);
	// --- N006 the wall ---
	shot(29.55, R, (_t, u) => fixed(mv(V(-0.6, 2.8, 7.6), V(-0.6, 2.8, 7.2), u), V(0, 1.2, -0.5), 50, 0.0015));
	feat();
	shot(30.6, R, (_t, u) => fixed(mv(V(2.4, 1.6, 4.4), V(2.3, 1.7, 4.2), u), V(0, 1.0, 1.0), 44, 0.002));
	feat();
	shot(31.5, R, (_t, u) => drift(faceCam(ayah, 2.2, -0.15, 0.05, 40, -0.05), u, 0.06));
	feat(ayah);
	// --- A001 ---
	shot(32.45, R, (_t, u) => drift(faceCam(ayah, 2.4, 0.0, 0.1, 40, -0.05), u, 0.06));
	feat(ayah);
	shot(33.5, R, (_t, u) => fixed(mv(V(-2.0, 2.4, 7.4), V(-2.0, 2.4, 7.0), u), V(-0.4, 1.4, 0.0), 46, 0.0015));
	feat();
	// --- N007 the tunnel ---
	shot(34.35, R, (_t, u) => fixed(mv(V(3.4, 3.0, 5.6), V(3.2, 3.0, 5.2), u), V(0, 1.0, 0), 46, 0.0015));
	feat();
	shot(35.4, R, (_t, u) => fixed(mv(V(-2.4, 1.2, 3.2), V(-2.2, 1.2, 3.0), u), V(0, 0.6, 0.2), 44, 0.002));
	feat();
	shot(36.3, R, (_t, u) => insertAt(V(0, 0.35, 0.45), V(-1.8, 0.3, 0.3), u, 40));
	feat();
	shot(37.2, R, () => above(adik, 2.8, 1.1, 40));
	feat(adik);
	shot(38.3, R, (_t, u) => drift(faceCam(rex, 2.2, 0.2, 0.1, 40, -0.05), u, 0.08));
	feat(rex);
	shot(39.1, R, () => above(adik, 3.4, 1.3, 40, 0.2));
	feat(adik);
	// --- N008 the closet ---
	shot(T_GIVEUP, R, (_t, u) => drift(faceCam(rex, 2.2, -0.2, 0.05, 40, -0.05), u, 0.06));
	feat(rex);
	shot(41.0, R, (_t, u) => fixed(mv(V(0.4, 2.4, 5.6), V(0.5, 2.4, 5.2), u), V(3.8, 1.4, -2.4), 46, 0.0015));
	feat();
	shot(42.05, R, (_t, u) => fixed(mv(V(4.0, 2.2, 2.6), V(3.95, 2.2, 2.3), u), V(3.7, 1.6, -3.8), 44, 0.002));
	feat();
	shot(42.95, R, (_t, u) => drift(faceCam(rex, 2.2, 0.3, 0.1, 40, -0.05), u, 0.06));
	feat(rex);
	// --- N009 midnight ---
	shot(T_MID, R, (_t, u) => fixed(mv(V(1.4, 2.2, 4.8), V(1.6, 2.2, 4.4), u), V(4.7, 1.6, -3.0), 44, 0.0015));
	feat();
	shot(44.9, R, (_t, u) => fixed(mv(V(2.8, 2.2, 1.8), V(2.9, 2.2, 1.5), u), headY(rex, -0.2), 42, 0.002));
	feat(rex);
	shot(46.3, R, (_t, u) => fixed(mv(V(1.6, 2.3, 2.4), V(1.8, 2.3, 2.1), u), V(4.6, 1.4, -2.4), 46, 0.0015));
	feat();
	shot(47.3, R, (_t, u) => fixed(mv(V(1.8, 1.9, -1.8), V(1.9, 1.9, -1.9), u), headY(adik), 42, 0.003));
	feat(adik);
	shot(48.4, R, (_t, u) => fixed(mv(V(1.5, 1.9, -0.3), V(1.7, 1.9, -0.4), u), headY(adik), 40, 0.004));
	feat(adik);
	shot(49.6, R, (_t, u) => drift(faceCam(rex, 2.2, -0.35, 0.05, 38, -0.05), u, 0.06));
	feat(rex);
	// --- R002 ---
	shot(50.75, R, (_t, u) => drift(faceCam(rex, 2.2, -0.15, 0.1, 40, -0.05), u, 0.06));
	feat(rex);
	shot(51.75, R, (_t, u) => fixed(mv(V(1.6, 1.8, -0.1), V(1.8, 1.8, -0.2), u), headY(adik), 40, 0.003));
	feat(adik);
	shot(52.65, R, (_t, u) => fixed(mv(V(4.5, 2.2, 3.8), V(4.5, 2.2, 3.4), u), V(4.55, 1.6, -3.3), 44, 0.0015));
	feat(rex);
	shot(53.95, R, (_t, u) => drift(faceCam(rex, 2.2, 0.25, 0.05, 38, -0.05), u, 0.08));
	feat(rex);
	// --- N010 ---
	shot(55.4, R, (_t, u) => fixed(mv(V(4.55, 2.0, 3.0), V(4.55, 2.0, 2.6), u), V(4.55, 1.3, -3.8), 46, 0.0015));
	feat();
	shot(56.5, R, (_t, u) => drift(faceCam(adik, 3.0, -0.3, 0.05, 40, -0.05), u, 0.04));
	feat(adik);
	shot(57.4, R, (_t, u) => drift(faceCam(rex, 2.2, 0.3, 0.05, 38, -0.05), u, 0.06));
	feat(rex);
	shot(58.25, R, (_t, u) => insertAt(cat.g.position.clone().add(V(0, 0.25, 0)), V(1.3, 0.9, 1.7), u, 40));
	feat();
	shot(59.2, R, (_t, u) => fixed(mv(V(-1.6, 2.0, 2.6), V(-1.8, 2.0, 2.3), u), V(-4.3, 0.9, -2.6), 44, 0.002));
	feat();
	shot(59.85, R, (t, u) => {
		const c = insertAt(cat.g.position.clone().add(V(0.1, 0.25, 0)), V(0.9, 0.5, 1.2), u, 40);
		const sh = 0.02 * seg(t, T_LOUD, T_LOUD + 0.3);
		c.pos.add(V(Math.sin(t * 15) * sh, Math.cos(t * 13) * sh, 0));
		return c;
	});
	feat();
	shot(60.75, R, (_t, u) => drift(faceCam(rex, 2.2, 0.0, 0.05, 38, -0.05), u, 0.06));
	feat(rex);
	// --- N011 final + comments panel ---
	shot(T_FIN, R, (_t, u) => fixed(mv(V(4.55, 2.2, 4.3), V(4.55, 2.2, 4.0), u), V(4.55, 2.9, -3.8), 44, 0.0015));
	feat(rex);
	shot(63.0, R, (_t, u) => fixed(mv(V(2.4, 1.9, 4.0), V(2.6, 1.9, 3.8), u), V(4.55, 2.8, -3.8), 44, 0.002));
	feat(rex);
	shot(64.15, R, (_t, u) => fixed(mv(V(-2.0, 1.6, 3.0), V(-2.1, 1.6, 2.7), u), V(-4.4, 1.8, -2.6), 44, 0.002));
	feat();

	// ---------- per-frame apply ----------
	const bgDay = new THREE.Color(0x9cc8f0), bgNight = new THREE.Color(0x141c3a);
	const apply = (t: number): FrameInfo => {
		const { id, sh, u } = K.shotAt(t, DURATION);
		story.clear();
		for (const a of featMap.get(id) ?? [rex]) story.add(a);
		F = { cam: null as unknown as Cam, shot: id, set: sh.set, warm: 0, contacts: [], air: new Set(), held: new Set(), flash: 0 };
		stageAll(t);
		const n = night(t) ? 1 : 0;
		L.hemi.intensity = lerp(1.2, 0.5, n);
		L.sun.intensity = lerp(2.8, 0.45, n);
		L.sun.color.setHex(n ? 0x9fb4ff : 0xfff0d6);
		if (scene.background instanceof THREE.Color) scene.background.copy(n ? bgNight : bgDay);
		scene.updateMatrixWorld(true);
		F.cam = sh.cam(t, u);
		return F;
	};
		return { apply, shots: K.shots, all, story, counters, scene, L, props, named: { rex, adik, ibu, ayah, nenek } };
}

export function createWorld(canvas: HTMLCanvasElement, w: number, h: number) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1);
	renderer.setSize(w, h, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0x9cc8f0);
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
