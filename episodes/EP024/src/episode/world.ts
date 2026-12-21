/**
 * EP024 "Kucing yang Hilang Gara-Gara Kamu Lahir Lagi Jadi ADIKMU" — direction (3D style).
 * Script LOCKED (naskah.txt), narration eleven_v4. All timing from src/data/utterances.json.
 *
 * In this world, whatever you lose comes back as your little sibling. You left the gate
 * open; Oren, your cat, ran off and never came home. A year later Adik is born: she loves
 * salted fish, sleeps on top of the fridge and STARES at you. One evening she pulls you to
 * the park pond where Oren was last seen. You slip and fall in; she screams for help and
 * pulls you out by your hoodie, hugs you and says "Meong". Oren forgave you long ago.
 */
import * as THREE from 'three';
import { daylight } from '../three/light';
import { BENCH, BENCH_SEAT, GATE, POND, bell, buildFish, buildFridge, buildOren, buildOutdoor, buildPlate, catEars } from '../three/outdoor';
import { buildPost } from '../three/post';
import { type Actor, type Face, SPECS, type Spec, buildR6, breathe } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { buildHome } from '../three/sets';
import { dressHome } from '../three/dressing';
import { type Cam, type FrameInfo, HAPPY, SAD, SHOCK, S, V, W, WORRY, createKit, faceTo, seg } from './kit';

export type { Cam, FrameInfo };

/** = narasi.mp3 length (45.95 s) */
export const DURATION = 45.92;
const T_LAST0 = W('N004', 11) - 0.15;
export const FLASHES: number[] = [T_LAST0, W('N005', 0) - 0.12];
export const FLASH_AT = -10;
export const PANEL_AT = S('N008') - 0.05;
export const HUD_RECT = { x0: 80, x1: 1060, y0: 100, y1: 410 };
export const hudAt = (_t: number): { text: string; good: boolean; pulse: number; start?: number; end?: number } | null => null;
export const floorAt = (x: number, z: number) => (Math.hypot(x - POND.x, z - POND.z) < POND.r - 0.1 ? POND.bottom : 0);

// ---- beats ----
const T_LOST = W('N001', 3) - 0.1;
const T_BORNAGAIN = W('N001', 9) - 0.1;
const T_ADIKMU = W('N001', 14) - 0.1;
const T_LEAVE = S('N002') - 0.1;
const T_GATE = W('N002', 3) - 0.1;
const T_OREN = W('N002', 5) - 0.1;
const T_RUN = W('N002', 9) - 0.25;
const T_NEVER = W('N002', 10) - 0.1;
const T_HOME = S('N003') - 0.1;
const T_BORN = W('N003', 4) - 0.1;
const T_FISH = W('N003', 7) - 0.1;
const T_FRIDGE = W('N003', 9) - 0.1;
const T_PASS = W('N003', 13) - 0.1;
const T_STARE = W('N003', 18) - 0.1;
const T_R1 = S('R001') - 0.1;
const T_PARK = S('N004') - 0.1;
const T_POND = W('N004', 9) - 0.1;
const T_BACK = W('N005', 0) - 0.12;
const T_SLIP = W('N005', 1) - 0.1;
const T_SPLASH = W('N005', 5) - 0.1;
const T_THINK = W('N005', 6) - 0.1;
const T_YELL = W('N006', 3) - 0.1;
const T_GRAB = W('N006', 7) - 0.1;
const T_UP = W('N006', 12) - 0.2;
const T_OUT = S('N007') - 0.1;
const T_MEONG = W('N007', 5) - 0.1;
const T_FORGIVE = W('N007', 6) - 0.1;
const T_PLAY = W('N007', 11) - 0.1;
const T_FIN = PANEL_AT;

// ---- places ----
const REX_PET = V(-1.2, 0, -2.8);
const CAT_YARD = V(-2.6, 0, -2.0);
const REX_OUT = [V(-1.2, 0, -2.8), V(0, 0, -1.2), V(0, 0, 1.6), V(8, 0, 2.2)];
const CAT_OUT = [CAT_YARD, V(0, 0, -0.6), V(0, 0, 1.9), V(14, 0, 2.6)];
const REX_SAD = V(0.9, 0, 1.7);
const H = (x: number, z: number, y = 0) => V(300 + x, y, z);
const P = (x: number, y: number, z: number) => V(300 + x, y, z);
const FRIDGE = H(6.9, -3.9);
const FRIDGE_TOP = 2.4;
const ADIK_STOOL = H(0.2, -1.65);
const STOOL_TOP = 0.62;
const REX_PASS0 = H(-0.5, 2.2);
const REX_PASS1 = H(5.0, 0.4);
const PK = (x: number, z: number) => V(POND.x + x, 0, POND.z + z);
const PC = (x: number, y: number, z: number) => V(POND.x + x, y, POND.z + z);
const PATH0R = PK(-9.5, 9.5);
const PATH0A = PK(-8.3, 10.2);
const EDGE_R = PK(0.2, 4.0);
const EDGE_A = PK(1.6, 4.3);
const IN_POND = PK(0.2, 2.0);
const HUG_R = PK(-0.4, 5.3);
const HUG_A = PK(0.55, 5.3);
const SPIN_C = PK(0.1, 5.6);

export function buildDirector(scene: THREE.Scene) {
	const out = buildOutdoor(scene);
	const home = buildHome(scene);
	const dh = dressHome(home.g);
	const L = daylight(scene);
	const K = createKit(scene);
	const { all, counters, props, mk, addProp, reset, place, hide, sit, point, handsUp, walkTo, breatheIdle, speaks, faceOf, faceCam, drift, fixed, mv, insertAt, shot } = K;

	// ---------- cast ----------
	const ADIK: Spec = {
		skin: 0xf8d038, top: 0xf29a3a, sleeve: 0.45, pants: 0xfff4e0, shoes: 0xf29a3a, hair: 'kid', hairColor: 0x7a4b2e, blush: true, lashes: true, brow: '#5e3720',
		scale: { torsoW: 230 / 260, torsoH: 180 / 238, legH: 152 / 168, armH: 190 / 250, armW: 96 / 110 },
	};
	const rex = mk(buildRexActor());
	const adik = mk(buildR6(ADIK), 0.85);
	speaks(rex, 'R');
	void SPECS;
	const story = new Set<Actor>([rex]);
	const featMap = new Map<number, Actor[]>();

	// ---------- props ----------
	const cat = buildOren();
	scene.add(cat.g);
	const catMem = buildOren();
	scene.add(catMem.g);
	const fridge = buildFridge();
	fridge.position.copy(FRIDGE);
	scene.add(fridge);
	const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, STOOL_TOP, 14), new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.8 }));
	stool.position.copy(ADIK_STOOL).add(V(0, STOOL_TOP / 2, 0));
	stool.castShadow = true;
	scene.add(stool);
	const plate = buildPlate();
	plate.position.copy(H(0.2, -0.75, 1.09));
	scene.add(plate);
	const ears = addProp(catEars(), adik.head);
	ears.position.set(0, 0.78, 0);
	const adikBell = addProp(bell(), adik.body);
	adikBell.position.set(0, adik.shoulder - 0.08, 0.3);
	const fish = addProp(buildFish(), adik.arms[1]);
	fish.position.set(0.05, -0.85, 0.15);
	fish.rotation.set(0, Math.PI / 2, 0.4);
	const bowl = addProp(buildPlate(), rex.arms[1]);
	bowl.scale.setScalar(0.7);
	bowl.position.set(0, -0.95, 0.25);
	const held = [ears, adikBell, fish, bowl];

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
	const walkPath = (a: Actor, pts: THREE.Vector3[], t: number, t0: number, t1: number, speed = 1.6) => {
		const lens = pts.slice(1).map((p, i) => p.distanceTo(pts[i]));
		const tot = lens.reduce((x, y) => x + y, 0);
		let acc = t0;
		for (let i = 0; i < lens.length; i++) {
			const d = ((t1 - t0) * lens[i]) / tot;
			if (t < acc + d || i === lens.length - 1) {
				walkTo(a, pts[i], pts[i + 1], t, acc, acc + d, speed);
				return;
			}
			acc += d;
		}
	};
	const pathAt = (pts: THREE.Vector3[], k: number) => {
		const lens = pts.slice(1).map((p, i) => p.distanceTo(pts[i]));
		let d = Math.min(1, Math.max(0, k)) * lens.reduce((x, y) => x + y, 0);
		for (let i = 0; i < lens.length; i++) {
			if (d <= lens[i] || i === lens.length - 1) return { p: pts[i].clone().lerp(pts[i + 1], Math.min(1, d / lens[i])), ry: Math.atan2(pts[i + 1].z - pts[i].z, pts[i + 1].x - pts[i].x) };
			d -= lens[i];
		}
		return { p: pts[0].clone(), ry: 0 };
	};
	/** cat faces +x in its own frame: yaw for a heading (dx, dz) */
	const catYaw = (dx: number, dz: number) => Math.atan2(-dz, dx);

	// ---------- staging ----------
	const stageAll = (t: number) => {
		for (const a of all) reset(a);
		for (const p of props) p.visible = false;
		for (const h of held) F.held.add(h);
		hide(...all);
		dh.update(t);
		cat.g.visible = catMem.g.visible = false;
		out.update(t, T_SPLASH);
		out.gate.rotation.y = t < T_GATE - 0.4 ? 0 : 1.5 * seg(t, T_GATE - 0.4, T_GATE + 0.2);
		const dusk = t < T_HOME ? seg(t, T_NEVER - 0.3, T_NEVER + 0.6) : t >= T_PARK ? 0.7 : 0;
		out.skyM.color.setRGB(1, 1 - 0.3 * dusk, 1 - 0.45 * dusk);
		if (t < T_HOME) stageYard(t);
		else if (t < T_PARK) stageHome(t);
		else stagePark(t);
	};

	const stageYard = (t: number) => {
		rex.root.visible = true;
		if (t < T_ADIKMU || (t >= T_LEAVE && t < T_HOME)) cat.g.visible = true;
		if (t < T_LEAVE) {
			stand(rex, REX_PET, faceTo(REX_PET, CAT_YARD), t, 1);
			// pets the cat
			const pet = seg(t, 0.4, 0.8) * (1 - seg(t, T_LOST - 0.3, T_LOST));
			rex.arms[1].rotation.x = -0.8 * pet + Math.sin(t * 6) * 0.08 * pet;
			faceOf(rex, t, t >= T_LOST ? { mouth: 'o', open: 0.3, brow: 1, browTilt: 0.2 } : HAPPY);
			cat.g.position.copy(CAT_YARD);
			cat.g.rotation.y = catYaw(REX_PET.x - CAT_YARD.x, REX_PET.z - CAT_YARD.z);
			cat.head.rotation.z = 0.2;
			cat.pose(t, 0);
			if (t >= T_ADIKMU - 0.6) {
				cat.g.visible = false;
				adik.root.visible = ears.visible = adikBell.visible = true;
				stand(adik, CAT_YARD, faceTo(CAT_YARD, CAT_YARD.clone().add(V(0.3, 0, 2.0))), t, 2);
				faceOf(adik, t, HAPPY);
				rex.arms[1].rotation.x = 0;
			}
			return;
		}
		if (t < T_NEVER) {
			// you walk out and leave the gate open
			if (t < T_GATE + 1.6) walkPath(rex, REX_OUT, t, T_LEAVE, T_GATE + 1.6, 1.6);
			else rex.root.visible = false;
			faceOf(rex, t, { mouth: 'smile' });
		} else {
			stand(rex, REX_SAD, faceTo(REX_SAD, V(10, 0, 2.6)), t, 1);
			bowl.visible = true;
			rex.arms[1].rotation.x = -0.9;
			rex.head.rotation.x += 0.15;
			faceOf(rex, t, { ...SAD, sweat: 0 });
		}
		// Oren slips out of the open gate
		if (t < T_RUN) {
			cat.g.position.copy(CAT_YARD);
			cat.g.rotation.y = catYaw(1, 0.6);
			cat.pose(t, 0);
			cat.head.rotation.y = 0.3 * Math.sin(t * 1.5);
		} else if (t < T_NEVER) {
			const k = seg(t, T_RUN, T_NEVER - 0.05);
			const a = pathAt(CAT_OUT, k);
			cat.g.position.copy(a.p);
			cat.g.rotation.y = -a.ry;
			cat.pose(t, 1);
		} else cat.g.visible = false;
	};

	const stageHome = (t: number) => {
		adik.root.visible = true;
		ears.visible = adikBell.visible = true;
		if (t < T_FRIDGE) {
			place(adik, ADIK_STOOL, 0);
			sit(adik, STOOL_TOP);
			breathe(adik, t, 2, 0.5);
			let f: Partial<Face> = HAPPY;
			if (t >= T_FISH - 0.2) {
				fish.visible = true;
				const bite = Math.max(0, Math.sin((t - T_FISH) * 5));
				adik.arms[1].rotation.x = -1.4 - 0.5 * bite;
				f = { mouth: bite > 0.5 ? 'o' : 'grin', open: 0.6, eyes: 'smile' };
			}
			faceOf(adik, t, f);
			return;
		}
		// on top of the fridge
		if (t < T_PASS) {
			place(adik, FRIDGE.clone().add(V(0, 0, 0.1)), 0);
			sit(adik, FRIDGE_TOP);
			breathe(adik, t, 2, 0.4);
			adik.head.rotation.z = 0.35;
			adik.head.rotation.x = 0.2;
			faceOf(adik, t, { mouth: 'smile', eyes: 'open', blink: 1 });
		} else {
			place(adik, FRIDGE.clone().add(V(0, 0, 0.1)), 0);
			sit(adik, FRIDGE_TOP);
			breathe(adik, t, 2, 0.5);
			// stares at you, head follows
			rex.root.visible = true;
			if (t < T_R1 - 0.2) walkTo(rex, REX_PASS0, REX_PASS1, t, T_PASS, T_R1 - 0.2, 1.2);
			else stand(rex, REX_PASS1, turn(faceTo(REX_PASS0, REX_PASS1), faceTo(REX_PASS1, FRIDGE), t, T_R1 - 0.2, 0.5), t, 1);
			const look = rex.root.position.clone().sub(adik.root.position);
			adik.head.rotation.y = Math.max(-1.0, Math.min(1.0, Math.atan2(look.x, look.z)));
			adik.head.rotation.x = 0.25;
			faceOf(adik, t, { mouth: 'flat', pupil: 0.7, eyes: 'open', blink: 0, brow: 1, browTilt: -0.05 });
			let rf: Partial<Face> = { mouth: 'smile' };
			if (t >= T_STARE) rf = { ...WORRY, sweat: 0.5 };
			faceOf(rex, t, rf);
		}
	};

	const stagePark = (t: number) => {
		rex.root.visible = adik.root.visible = true;
		ears.visible = adikBell.visible = true;
		if (t >= T_LAST0 && t < T_BACK) {
			// memory: Oren at the pond, the last time anyone saw him
			hide(rex, adik);
			catMem.g.visible = true;
			catMem.g.position.copy(PK(1.4, 3.9));
			catMem.g.rotation.y = catYaw(-0.4, -1);
			catMem.pose(t, 0);
			return;
		}
		if (t < T_SLIP) {
			// she pulls you by the hand to the pond
			const k = seg(t, T_PARK + 0.1, T_POND + 0.6);
			const walking = seg(t, T_PARK + 0.1, T_PARK + 0.4) * (1 - seg(t, T_POND + 0.3, T_POND + 0.6));
			place(adik, PATH0A.clone().lerp(EDGE_A, k), faceTo(PATH0A, EDGE_A));
			place(rex, PATH0R.clone().lerp(EDGE_R, k), faceTo(PATH0R, EDGE_R));
			if (walking > 0) {
				const ra = rex.root.rotation.y, aa = adik.root.rotation.y;
				const pr = rex.root.position.clone(), pa = adik.root.position.clone();
				K.walkTo(rex, pr, pr.clone().add(V(Math.sin(ra) * 0.01, 0, Math.cos(ra) * 0.01)), t, t - 1, t + 1, 1.4);
				K.walkTo(adik, pa, pa.clone().add(V(Math.sin(aa) * 0.01, 0, Math.cos(aa) * 0.01)), t, t - 1, t + 1, 1.9);
				rex.arms[0].rotation.x *= walking > 0.5 ? 0 : 1;
			}
			if (t >= T_POND + 0.6) {
				rex.root.rotation.y = turn(faceTo(PATH0R, EDGE_R), Math.PI, t, T_POND + 0.6, 0.4);
				adik.root.rotation.y = turn(faceTo(PATH0A, EDGE_A), Math.PI, t, T_POND + 0.6, 0.4);
			}
			// joined hands: she leads (in front, to your left)
			adik.arms[1].rotation.set(-0.6, 0, -0.35);
			rex.arms[0].rotation.set(-0.5, 0, 0.3);
			F.contacts.push([rex, adik]);
			faceOf(adik, t, { mouth: 'smile', eyes: 'open' });
			faceOf(rex, t, t >= T_POND ? { ...WORRY } : { mouth: 'o', open: 0.3, brow: 1 });
			return;
		}
		if (t < T_OUT) {
			// slip, fall, splash; she screams and pulls you out
			const fall = seg(t, T_SLIP + 0.25, T_SPLASH);
			const rise = seg(t, T_UP, T_OUT - 0.15);
			const pos = EDGE_R.clone().lerp(IN_POND, fall).lerp(HUG_R, rise);
			const y = (t < T_UP ? POND.bottom * fall + Math.sin(fall * Math.PI) * 0.6 : POND.bottom * (1 - rise) + Math.sin(rise * Math.PI) * 0.4);
			place(rex, V(pos.x, y, pos.z), Math.PI);
			if (t >= T_SLIP && t < T_SPLASH + 0.1) {
				F.air.add(rex);
				rex.body.rotation.x = -0.5 * Math.sin(fall * Math.PI);
				handsUp(rex, seg(t, T_SLIP, T_SLIP + 0.25));
			}
			if (t >= T_SLIP) F.air.add(rex);
			if (t >= T_SPLASH && t < T_UP) {
				rex.root.rotation.y = 0;
				// splashing, arms flailing
				rex.arms[0].rotation.x = -2.4 + Math.sin(t * 9) * 0.4;
				rex.arms[1].rotation.x = -2.4 + Math.sin(t * 9 + 1.5) * 0.4;
				rex.root.position.y = POND.bottom + Math.sin(t * 4) * 0.04;
			}
			if (t >= T_UP) {
				rex.root.rotation.y = turn(0, Math.PI, t, T_UP + 0.3, 0.4);
				rex.arms[0].rotation.x = rex.arms[1].rotation.x = -1.6 * (1 - rise);
			}
			let rf: Partial<Face> = SHOCK;
			if (t >= T_SPLASH) rf = { mouth: 'yell', open: 0.8, brow: 1, browTilt: 0.4, sweat: 0.6 };
			if (t >= T_UP) rf = { mouth: 'o', open: 0.5, brow: 1, browTilt: 0.3 };
			faceOf(rex, t, rf);
			// Adik at the edge
			stand(adik, EDGE_A, t < T_SPLASH ? Math.PI : faceTo(EDGE_A, IN_POND), t, 2);
			let af: Partial<Face> = SHOCK;
			if (t >= T_THINK) af = { mouth: 'flat', pupil: 0.7, blink: 0 };
			if (t >= T_YELL) {
				af = { mouth: 'yell', open: 0.6 + 0.3 * Math.abs(Math.sin(t * 9)), brow: 1, browTilt: 0.45 };
				K.cheer(adik, t, seg(t, T_YELL, T_YELL + 0.25) * (1 - seg(t, T_GRAB - 0.25, T_GRAB)), 0);
			}
			if (t >= T_GRAB) {
				// leans over the stones and pulls your hoodie
				const lean = seg(t, T_GRAB, T_GRAB + 0.3);
				adik.body.rotation.x = 0.45 * lean * (1 - rise * 0.8);
				adik.arms[0].rotation.x = adik.arms[1].rotation.x = -1.4 * lean;
				const pull = Math.sin(t * 10) * 0.05 * lean * (1 - rise);
				adik.root.position.add(V(-0.05, 0, 0.08 + pull));
				af = { mouth: 'yell', open: 0.7, brow: 1, browTilt: -0.2 };
				F.contacts.push([rex, adik]);
			}
			faceOf(adik, t, af);
			return;
		}
		if (t < T_PLAY) {
			// the hug
			stand(rex, HUG_R, faceTo(HUG_R, HUG_A), t, 1);
			stand(adik, HUG_A, faceTo(HUG_A, HUG_R), t, 2);
			const h = seg(t, T_OUT + 0.1, T_OUT + 0.5);
			adik.arms[0].rotation.x = adik.arms[1].rotation.x = -1.3 * h;
			adik.arms[0].rotation.z = 0.5 * h;
			adik.arms[1].rotation.z = -0.5 * h;
			rex.arms[0].rotation.x = rex.arms[1].rotation.x = -1.0 * h;
			rex.arms[0].rotation.z = 0.6 * h;
			rex.arms[1].rotation.z = -0.6 * h;
			F.contacts.push([rex, adik]);
			faceOf(adik, t, t >= T_MEONG && t < T_MEONG + 0.6 ? { mouth: 'o', open: 0.7, eyes: 'smile' } : { mouth: 'smile', eyes: 'smile' });
			faceOf(rex, t, t >= T_FORGIVE ? { mouth: 'smile', browTilt: 0.35, eyes: 'smile' } : { mouth: 'o', open: 0.3, browTilt: 0.3 });
			return;
		}
		if (t < T_FIN) {
			// hand in hand, spinning round and round
			const a0 = (t - T_PLAY) * 2.4 * seg(t, T_PLAY, T_PLAY + 0.5);
			const pr = SPIN_C.clone().add(V(Math.cos(a0) * 0.75, 0, Math.sin(a0) * 0.75));
			const pa = SPIN_C.clone().add(V(-Math.cos(a0) * 0.75, 0, -Math.sin(a0) * 0.75));
			place(rex, pr, faceTo(pr, pa));
			place(adik, pa, faceTo(pa, pr));
			rex.arms[0].rotation.x = rex.arms[1].rotation.x = -1.3;
			adik.arms[0].rotation.x = adik.arms[1].rotation.x = -1.5;
			rex.body.rotation.x = adik.body.rotation.x = -0.12;
			F.contacts.push([rex, adik]);
			faceOf(adik, t, HAPPY);
			faceOf(rex, t, HAPPY);
			return;
		}
		// on the bench at sunset
		place(rex, BENCH.clone().add(V(-0.55, 0, 0.05)), 0);
		sit(rex, BENCH_SEAT);
		breathe(rex, t, 1, 0.5);
		place(adik, BENCH.clone().add(V(0.6, 0, 0.05)), 0);
		sit(adik, BENCH_SEAT);
		breathe(adik, t, 2, 0.5);
		adik.head.rotation.z = 0.15;
		F.contacts.push([rex, adik]);
		K.wave(rex, t, seg(t, T_FIN + 0.3, T_FIN + 0.7), 0);
		faceOf(rex, t, HAPPY);
		faceOf(adik, t, HAPPY);
	};

	// ---------- shots ----------
	const Y = 'yard', I = 'home', PA = 'park';
	const feat = (...as: Actor[]) => featMap.set(K.shots.length - 1, as);
	const fc = (a: Actor, d: number, ang: number, fov = 40, push = 0.06, up = 0.05) => (_t: number, u: number) => drift(faceCam(a, d, ang, up, fov, -0.05), u, push);
	const catCam = (c: { g: THREE.Group }, off: THREE.Vector3, fov = 36) => (_t: number, u: number) => {
		const p = c.g.position.clone().add(V(0, 0.4, 0));
		return { ...fixed(p.clone().add(off.clone().multiplyScalar(1 - 0.12 * u)), p, fov, 0.008), insert: true };
	};
	// N001
	shot(0.0, Y, (_t, u) => fixed(mv(V(4.5, 3.2, 7.5), V(3.8, 3.0, 6.8), u), V(-1.6, 1.0, -2.4), 44, 0.0015));
	feat();
	shot(1.15, Y, catCam(cat, V(2.4, 0.6, 2.2)));
	feat();
	shot(W('N001', 6) - 0.2, Y, fc(rex, 2.2, 0.35, 40, 0.08));
	feat(rex);
	shot(T_BORNAGAIN - 0.05, Y, catCam(cat, V(2.2, 0.7, 1.6), 36));
	feat();
	shot(T_ADIKMU - 0.6, Y, fc(adik, 1.9, 0.0, 32, 0.08));
	feat(adik);
	// N002
	shot(T_LEAVE, Y, (_t, u) => fixed(mv(V(3.8, 2.6, 7.0), V(3.4, 2.6, 6.6), u), V(-0.4, 1.2, -1.0), 44, 0.0015));
	feat();
	shot(T_GATE - 0.3, Y, (_t, u) => fixed(mv(V(-3.4, 2.2, -4.6), V(-3.0, 2.1, -4.3), u), V(0.6, 0.8, 1.2), 42, 0.002));
	feat();
	shot(T_OREN - 0.1, Y, catCam(cat, V(1.0, 0.25, 1.3), 34));
	feat();
	shot(T_OREN + 0.9, Y, catCam(cat, V(-1.3, 0.5, 1.6), 38));
	feat();
	shot(T_RUN + 0.15, Y, (_t, u) => fixed(mv(V(5.5, 1.6, 6.5), V(5.8, 1.5, 6.2), u), cat.g.position.clone().add(V(0, 0.3, 0)), 36, 0.003));
	feat();
	shot(T_NEVER + 0.05, Y, fc(rex, 2.2, 0.5, 40, 0.06));
	feat(rex);
	shot(T_NEVER + 1.05, Y, (_t, u) => fixed(mv(V(4.6, 2.0, 6.4), V(4.3, 2.0, 6.0), u), V(1.6, 1.2, 1.0), 44, 0.002));
	feat();
	// N003
	shot(T_HOME, I, (_t, u) => fixed(mv(P(-3.0, 3.4, 7.0), P(-2.6, 3.3, 6.6), u), P(0.8, 1.4, -1.6), 44, 0.0015));
	feat();
	shot(T_BORN - 0.1, I, fc(adik, 1.7, 0.0, 32, 0.08));
	feat(adik);
	shot(T_FISH - 0.1, I, fc(adik, 1.6, 0.35, 30, 0.06));
	feat(adik);
	shot(T_FRIDGE - 0.05, I, (_t, u) => fixed(mv(P(4.2, 3.6, 2.6), P(4.4, 3.5, 2.3), u), FRIDGE.clone().add(V(-0.2, 2.6, 0.2)), 46, 0.002));
	feat();
	shot(T_FRIDGE + 1.1, I, (_t, u) => fixed(mv(P(3.4, 3.3, 3.0), P(3.6, 3.2, 2.7), u), FRIDGE.clone().add(V(-0.3, 2.75, 0.1)), 30, 0.003));
	feat();
	shot(T_PASS, I, (_t, u) => fixed(mv(P(1.5, 2.8, 6.4), P(1.9, 2.7, 6.0), u), P(4.0, 2.0, -1.2), 44, 0.0015));
	feat();
	shot(T_PASS + 1.0, I, fc(adik, 1.6, 0.0, 32, 0.06, -0.3));
	feat(adik);
	shot(T_STARE - 0.05, I, fc(adik, 1.5, -0.2, 28, 0.1, -0.35));
	feat(adik);
	// R001
	shot(T_R1, I, fc(rex, 2.1, 0.2, 38, 0.08, 0.35));
	feat(rex);
	shot(T_R1 + 1.15, I, fc(adik, 1.5, 0.15, 28, 0.08, -0.35));
	feat(adik);
	// N004 park at sunset
	shot(T_PARK, PA, (_t, u) => fixed(mv(PC(-2.0, 3.2, 14.0), PC(-1.6, 3.0, 13.4), u), PC(-6.0, 1.2, 8.5), 44, 0.0015));
	feat();
	shot(W('N004', 4) - 0.1, PA, (_t, u) => fixed(mv(PC(-1.0, 1.8, 3.2), PC(-1.2, 1.8, 3.4), u), adik.root.position.clone().add(V(0, 0.8, 0)), 36, 0.003));
	feat();
	shot(W('N004', 7) - 0.15, PA, fc(rex, 2.2, 0.4, 40, 0.06));
	feat(rex);
	shot(T_POND - 0.05, PA, (_t, u) => fixed(mv(PC(-4.0, 3.0, 9.5), PC(-3.4, 2.9, 9.0), u), PC(0.4, 0.5, 1.0), 42, 0.0015));
	feat();
	shot(T_LAST0, PA, (_t, u) => fixed(mv(PC(3.0, 1.2, 6.5), PC(2.8, 1.15, 6.1), u), PC(1.4, 0.5, 3.9), 36, 0.004));
	feat();
	shot(T_LAST0 + 1.0, PA, catCam(catMem, V(-0.6, 0.3, 1.4), 34));
	feat();
	// N005
	shot(T_BACK, PA, (_t, u) => fixed(mv(PC(-3.8, 2.2, 8.4), PC(-3.5, 2.1, 8.0), u), PC(0.6, 1.0, 3.0), 42, 0.0015));
	feat();
	shot(T_SPLASH - 0.15, PA, (_t, u) => fixed(mv(PC(-2.8, 2.4, -2.8), PC(-2.6, 2.3, -2.5), u), PC(0.2, 0.6, 2.0), 40, 0.0015));
	feat();
	shot(T_SPLASH + 0.75, PA, (_t, u) => drift(faceCam(rex, 2.0, -0.8, 0.6, 38, -0.1), u, 0.06));
	feat(rex);
	shot(T_THINK + 0.1, PA, fc(adik, 1.6, 1.0, 30, 0.08, 0.2));
	feat(adik);
	shot(T_THINK + 1.15, PA, (_t, u) => drift(faceCam(rex, 2.0, -0.6, 0.6, 38, -0.1), u, 0.06));
	feat(rex);
	// N006
	shot(T_YELL - 0.1, PA, fc(adik, 1.6, 1.1, 32, 0.08));
	feat(adik);
	shot(T_YELL + 0.95, PA, (_t, u) => fixed(mv(PC(4.2, 2.2, 4.6), PC(4.0, 2.2, 4.4), u), PC(0.9, 0.8, 3.3), 42, 0.002));
	feat();
	shot(T_GRAB + 0.7, PA, (_t, u) => drift(faceCam(rex, 2.0, -0.8, 0.5, 38, -0.1), u, 0.06));
	feat(rex);
	shot(T_UP + 0.1, PA, (_t, u) => fixed(mv(PC(-3.6, 2.2, 8.6), PC(-3.3, 2.2, 8.2), u), PC(0.3, 1.0, 4.4), 40, 0.0015));
	feat();
	// N007
	shot(T_OUT, PA, (_t, u) => fixed(mv(PC(0.1, 2.4, 10.6), PC(0.1, 2.4, 10.2), u), PC(0.1, 1.9, 5.3), 46, 0.002));
	feat(rex, adik);
	shot(T_MEONG - 0.4, PA, fc(adik, 1.6, 1.3, 30, 0.08));
	feat(adik);
	shot(T_MEONG + 0.65, PA, (_t, u) => fixed(mv(PC(2.8, 1.9, 8.4), PC(2.5, 1.9, 8.0), u), PC(0.1, 1.3, 5.3), 34, 0.002));
	feat();
	shot(T_FORGIVE + 0.85, PA, fc(rex, 2.1, -1.2, 38, 0.08));
	feat(rex);
	shot(T_PLAY - 0.2, PA, (_t, u) => fixed(mv(PC(2.8, 2.4, 10.5), PC(2.5, 2.3, 10.0), u), PC(0.1, 1.1, 5.6), 42, 0.002));
	feat();
	shot(T_PLAY + 1.0, PA, (_t, u) => fixed(mv(PC(-2.8, 2.4, 10.4), PC(-2.5, 2.3, 9.9), u), PC(0.1, 1.2, 5.6), 40, 0.002));
	feat();
	shot(T_PLAY + 2.1, PA, (_t, u) => fixed(mv(PC(0.1, 1.3, 9.8), PC(0.1, 1.3, 9.4), u), PC(0.1, 1.6, 5.6), 40, 0.002));
	feat();
	// N008 + panel: faces below the panel
	shot(T_FIN, PA, (_t, u) => fixed(mv(BENCH.clone().add(V(0.0, 1.6, 7.6)), BENCH.clone().add(V(0.0, 1.6, 7.2)), u), BENCH.clone().add(V(0, 2.85, 0)), 46, 0.0015));
	feat(rex, adik);
	shot(T_FIN + 1.45, PA, (_t, u) => fixed(mv(BENCH.clone().add(V(2.0, 1.6, 7.4)), BENCH.clone().add(V(1.8, 1.6, 7.1)), u), BENCH.clone().add(V(0, 2.85, 0)), 44, 0.0015));
	feat(rex, adik);

	// ---------- per-frame apply ----------
	const apply = (t: number): FrameInfo => {
		const { id, sh, u } = K.shotAt(t, DURATION);
		story.clear();
		for (const a of featMap.get(id) ?? [rex]) story.add(a);
		F = { cam: null as unknown as Cam, shot: id, set: sh.set, warm: 0, contacts: [], air: new Set(), held: new Set(), flash: 0 };
		stageAll(t);
		const sunset = t >= T_PARK ? 1 : t < T_HOME ? seg(t, T_NEVER - 0.3, T_NEVER + 0.6) * 0.7 : 0;
		const mem = t >= T_LAST0 && t < T_BACK;
		L.hemi.intensity = mem ? 1.4 : 1.2 - 0.3 * sunset;
		L.sun.intensity = 2.8 - 0.8 * sunset;
		L.sun.color.setRGB(1, 0.94 - 0.3 * sunset, 0.84 - 0.45 * sunset);
		scene.updateMatrixWorld(true);
		F.cam = sh.cam(t, u);
		return F;
	};
	void point;
	void insertAt;
	void GATE;
	return { apply, shots: K.shots, all, story, counters, scene, L, props, named: { rex, adik } };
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
	scene.fog = new THREE.Fog(0xd8e6f2, 60, 240);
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
