/**
 * EP019 "Dia Membajak Bus Sekolah yang SALAH!" — direction (3D style).
 * Script LOCKED (naskah.txt), narration eleven_v4 (excited, tempo 1.2×).
 * All timing comes from src/data/utterances.json (= public/narasi.srt).
 *
 * A thief in a ski mask jumps onto your school bus and yells at Bu Sopir to drive.
 * From the back bench: a slow clap (you). A kid asks if he cut the mask holes himself,
 * the whole bus laughs, his hands shake so hard it looks like a dance. What he didn't
 * know: today's trip goes to the POLICE STATION, and every passenger is a SCOUT.
 * He reaches for the wheel, four scouts tie him to a seat in ten seconds. Bu Sopir
 * radios ahead. At the station (balloons for the trip) the thief cries: he hasn't eaten
 * since yesterday. You all share your lunch, the officer gives him a job: sweeping.
 *
 *  - buildDirector(scene): blocking by absolute time, cameras, per-frame metadata
 *    (scripts/visual-check.mjs checks every frame, scripts/cut-check.mjs the pace).
 *  - createWorld(canvas): renderer + post on top of the director.
 */
import * as THREE from 'three';
import { BACK_BENCH_Z, DRIVER_SEAT, FRONT_SEAT, SEAT_TOP, buildBroom, buildLunchbox, buildMask, buildRadio, buildRope, buildWorld, makeDrive } from '../three/bus';
import { daylight } from '../three/light';
import { buildPost } from '../three/post';
import { type Actor, type Face, type Spec, breathe, buildR6, stripesTex } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { mat } from '../three/util';
import { ANGRY, type Cam, E, type FrameInfo, HAPPY, S, SAD, SHOCK, V, W, WORRY, cl, createKit, faceTo, lerp, seg } from './kit';

export type { Cam, FrameInfo };

/** = narasi.mp3 length (57.08 s), the video ends with the narration */
export const DURATION = 57.05;
export const FLASHES: number[] = [];
export const FLASH_AT = -10;
/** comments panel (y 60..800); final cameras keep faces below it */
export const PANEL_AT = 53.84;
export const HUD_RECT = { x0: 80, x1: 1060, y0: 100, y1: 410 };
export const hudAt = (_t: number): { text: string; good: boolean; pulse: number; start?: number; end?: number } | null => null;
export const floorAt = (_x: number, _z: number) => 0;

// ---- beats ----
const T_CLAP = W('N001', 12) - 0.1; // "TEPUK TANGAN"
const T_TURN = W('N001', 16) - 0.25; // "kursi belakang"
const T_YELL = S('N002');
const T_GO = W('N002', 5) - 0.05; // "Jalan terus!"
const T_JOKE = S('N003');
const T_MASK = W('N003', 3);
const T_LAUGH = W('N003', 10) - 0.05; // "Satu bus TERTAWA"
const T_BLUFF = W('N004', 1) - 0.1;
const T_SHAKE = W('N004', 4) - 0.1;
const T_JOGET = W('N004', 8) - 0.1;
const T_WHISPER = S('R001');
const T_PRAM = W('N005', 16) - 0.1;
const T_GRAB = W('N006', 3) - 0.1;
const T_HOP = W('N006', 5) - 0.05;
const T_ACT = W('N006', 8) - 0.05;
const T_KNOT = W('N006', 9);
const T_TIED = W('N006', 17) - 0.05;
const T_RADIO = W('N007', 3) - 0.1;
const T_CALL = W('N007', 5);
const T_YARD = S('N008') - 0.31;
const T_CRY = W('N008', 11) - 0.1;
const T_HUNGRY = S('N009');
const T_SHARE = W('N009', 9) - 0.1;
const T_COP = W('N009', 11) - 0.05;
const T_SWEEP = W('N009', 19) - 0.1;
const T_WALKP = 48.67;
const T_BACK = 47.75;
const T_R2 = S('R002');
const T_FIN = PANEL_AT - 0.02;
const DRIVE = makeDrive(T_GO, 35.5, 38.9);

// ---- places (bus: front at -z, the right side has the door) ----
const KX = 1.6;
/** scouts: seat [x, z]; k0 = the joker, k1/k2/k0/k3 jump up at "empat" */
const SEATS: [number, number][] = [[-KX, -1.2], [-KX, -3.6], [KX, -3.6], [KX, -1.2], [-KX, 1.2], [KX, 1.2], [-KX, 3.6], [KX, 3.6], [-KX, 6.0]];
const HOPPERS = [1, 2, 0, 3];
const REX_SEAT = V(0, 0, BACK_BENCH_Z - 0.12);
const TH0 = V(5.4, 0, -7.7);
const TH1 = V(1.2, 0, -7.7);
const TH2 = V(0.1, 0, -6.4);
const TH3 = V(0.1, 0, -7.9);
const THIEF_SEAT = V(FRONT_SEAT.x, 0, FRONT_SEAT.z - 0.1);
const DRIVER_AT = V(DRIVER_SEAT.x, 0, DRIVER_SEAT.z - 0.1);
// tableau after "beraksi": k1 beside him, k0 in front, k2 on its seat, k3 holding the rope end
const TAB: Record<number, [THREE.Vector3, number]> = {
	1: [V(0.0, 0, -5.0), Math.PI / 2],
	0: [V(0.0, 0, -7.3), faceTo(V(0.0, 0, -7.3), THIEF_SEAT)],
	3: [V(0.0, 0, -2.5), Math.PI],
};
// station yard (x 3..13, between the bus and the station door)
const Y_THIEF = V(9.0, 0, 0.0);
const Y_POLICE = V(11.6, 0, -2.2);
const Y_POLICE2 = V(10.6, 0, -1.7);
const Y_DRIVER = V(11.8, 0, 2.6);
const Y_REX = V(6.4, 0, 1.4);
const Y_REX2 = V(7.2, 0, 0.2);
const Y_KIDS = [V(6.4, 0, -2.2), V(4.0, 0, 4.2), V(3.9, 0, 1.8), V(3.9, 0, -0.6), V(4.0, 0, -3.0), V(5.8, 0, 6.2), V(6.0, 0, -4.6), V(8.8, 0, 6.6), V(8.2, 0, -5.2)];
// final line-up (facing the camera in the south)
const F_FRONT: [string, THREE.Vector3][] = [['k3', V(4.6, 0, 3.4)], ['rex', V(6.9, 0, 3.4)], ['thief', V(9.2, 0, 3.4)], ['police', V(11.5, 0, 3.4)]];
const F_BACK: [string, THREE.Vector3][] = [['k0', V(3.6, 0, 1.0)], ['k2', V(5.9, 0, 1.0)], ['driver', V(8.2, 0, 1.0)], ['k1', V(10.5, 0, 1.0)], ['k5', V(12.6, 0, 1.0)], ['k4', V(4.7, 0, -1.4)], ['k6', V(7.0, 0, -1.4)], ['k7', V(9.3, 0, -1.4)], ['k8', V(11.6, 0, -1.4)]];

export function buildDirector(scene: THREE.Scene) {
	const world = buildWorld(scene, DRIVE.total);
	const L = daylight(scene);
	const K = createKit(scene);
	const { all, counters, props, mk, addProp, reset, place, hide, sit, waveCam, cheer, point, walkTo, breatheIdle, speaks, faceOf, headOf, faceCam, drift, fixed, mv, insertAt, shot } = K;

	// ---------- cast ----------
	const rex = mk(buildRexActor());
	const thief = mk(buildR6({ skin: 0xe0ac69, top: 0xf4f4f4, topTex: stripesTex('#f4f4f4', '#222228'), sleeve: 0.9, pants: 0x2b2b33, shoes: 0x222222, hair: 'bald', hairColor: 0x333333 }));
	const driver = mk(buildR6({ skin: 0xf8d038, top: 0x2a5ea8, sleeve: 0.45, pants: 0x23324d, shoes: 0x222222, hair: 'ibu', hairColor: 0x2a1a12, lashes: true }));
	const police = mk(buildR6({ skin: 0xc68642, top: 0x24365c, sleeve: 0.45, pants: 0x1c2540, shoes: 0x111111, hair: 'cap', capColor: 0x1c2a48, hairColor: 0x111111 }));
	const KH = 0xc8a96a, BR = 0x6b4a2a, RED = 0xc0282d;
	const SCOUT: Spec[] = [
		{ skin: 0xf8d038, top: KH, sleeve: 0.45, pants: BR, shoes: 0x222222, hair: 'kid', hairColor: 0x1a1414, tie: RED },
		{ skin: 0x8d5524, top: KH, sleeve: 0.45, pants: BR, shoes: 0x222222, hair: 'short', hairColor: 0x111111, tie: RED },
		{ skin: 0xffdbac, top: KH, sleeve: 0.45, pants: BR, shoes: 0x333333, hair: 'pigtails', bow: RED, hairColor: 0x3a2418, tie: RED, lashes: true, blush: true },
		{ skin: 0xe0ac69, top: KH, sleeve: 0.45, pants: BR, shoes: 0x222222, hair: 'cap', capColor: 0x8a6a3a, hairColor: 0x111111, tie: RED },
		{ skin: 0xf2c08a, top: KH, sleeve: 0.45, pants: BR, shoes: 0x333333, hair: 'short', hairColor: 0xd9622b, tie: RED, lashes: true },
		{ skin: 0xc68642, top: KH, sleeve: 0.45, pants: BR, shoes: 0x222222, hair: 'kid', hairColor: 0x111111, tie: RED, head: 'box' },
		{ skin: 0xf8d038, top: KH, sleeve: 0.45, pants: BR, shoes: 0x333333, hair: 'long', hairColor: 0x111111, tie: RED, lashes: true },
		{ skin: 0xffdbac, top: KH, sleeve: 0.45, pants: BR, shoes: 0x222222, hair: 'bacon', hairColor: 0x6b4026, tie: RED },
		{ skin: 0x8d5524, top: KH, sleeve: 0.45, pants: BR, shoes: 0x333333, hair: 'short', hairColor: 0x111111, tie: RED, faceStyle: 'classic' },
	];
	const kids = SCOUT.map((s) => mk(buildR6(s), 0.92));
	speaks(rex, 'R');
	const byName: Record<string, Actor> = { rex, thief, driver, police };
	kids.forEach((k, i) => (byName['k' + i] = k));
	const story = new Set<Actor>([rex]);
	const featMap = new Map<number, Actor[]>();

	// ---------- props ----------
	const mask = addProp(buildMask(), thief.head);
	const rope = buildRope();
	addProp(rope.g, thief.root);
	for (const l of rope.loops) l.scale.x = 1.6;
	const tearM = mat(0x7fd0ff, { roughness: 0.1, emissive: 0x2a6fd0, emissiveIntensity: 0.4 });
	const tears = [-1, 1].map((s) => {
		const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), tearM);
		d.scale.y = 1.4;
		d.userData.decor = true;
		d.userData.x = s * 0.2;
		addProp(d, thief.head);
		return d;
	});
	const holdIn = (o: THREE.Object3D, a: Actor, arm: number, x = 0, y = -1.0, z = 0.25) => {
		addProp(o, a.arms[arm]);
		o.position.set(x, y, z);
		return o;
	};
	const boxRex = holdIn(buildLunchbox(0x4fa8ff), rex, 1);
	const boxK0 = holdIn(buildLunchbox(0xff6fae), kids[0], 1);
	const boxThief = holdIn(buildLunchbox(0x4fa8ff), thief, 0);
	const radio = holdIn(buildRadio(), driver, 1, 0, -0.95, 0.12);
	const broomCop = holdIn(buildBroom(), police, 1, 0, -0.95, 0.15);
	broomCop.rotation.x = Math.PI;
	broomCop.position.y = -0.1;
	const broomThief = holdIn(buildBroom(), thief, 1, 0, -0.1, 0.2);
	broomThief.rotation.x = Math.PI;
	const held = [mask, boxRex, boxK0, boxThief, radio, broomCop, broomThief];

	// ---------- helpers ----------
	let F: FrameInfo;
	const stand = (a: Actor, p: THREE.Vector3, ry: number, t: number, seed: number) => {
		place(a, p, ry);
		breatheIdle(a, t, seed);
	};
	const seated = (a: Actor, x: number, z: number, t: number, seed: number) => {
		place(a, V(x, 0, z), Math.PI);
		sit(a, SEAT_TOP);
		breathe(a, t, seed, 0.6);
	};
	/** mouth on a narrator quote (words i0.. of an utterance) */
	const quote = (t: number, id: string, i0: number) => {
		const u = W(id, i0);
		if (t < u - 0.02 || t > E(id)) return 0;
		return 0.35 + 0.5 * Math.abs(Math.sin((t - u) * 12));
	};
	const turn = (from: number, to: number, t: number, t0: number, dur = 0.35) => {
		let d = to - from;
		while (d > Math.PI) d -= 2 * Math.PI;
		while (d < -Math.PI) d += 2 * Math.PI;
		return from + d * seg(t, t0, t0 + dur);
	};
	const laugh = (a: Actor, t: number, k: number, seed: number) => {
		a.head.rotation.x += (0.1 + Math.sin(t * 8 + seed) * 0.05) * k;
		a.body.rotation.x += 0.07 * k;
		a.body.position.y += Math.abs(Math.sin(t * 8 + seed)) * 0.035 * k;
		a.arms[0].rotation.x += -0.5 * k;
		a.arms[1].rotation.x += -0.5 * k;
	};
	const salute = (a: Actor, k: number) => {
		a.arms[1].rotation.x = -2.8 * k;
	};
	const clap = (a: Actor, t: number, t0: number, k: number) => {
		const open = t < t0 ? 1 : (1 + Math.cos(((t - t0) / 0.62) * 2 * Math.PI)) / 2;
		a.arms[0].rotation.x = a.arms[1].rotation.x = -1.3 * k;
		a.arms[0].rotation.z = (0.12 + 0.36 * (1 - open)) * k;
		a.arms[1].rotation.z = -(0.12 + 0.36 * (1 - open)) * k;
	};
	/** the "trembling" hands: a slow, smooth sway that reads as a dance */
	const joget = (a: Actor, t: number, k: number) => {
		const ph = t * 2 * Math.PI * 1.9;
		a.arms[0].rotation.x = (-1.2 + Math.sin(ph) * 0.3) * k;
		a.arms[1].rotation.x = (-1.2 - Math.sin(ph) * 0.3) * k;
		a.arms[0].rotation.z = (0.2 + Math.sin(ph + 1) * 0.15) * k;
		a.arms[1].rotation.z = (-0.2 + Math.sin(ph + 1) * 0.15) * k;
		a.body.rotation.z += Math.sin(ph) * 0.07 * k;
		a.body.position.x += Math.sin(ph) * 0.05 * k;
		a.head.rotation.z += -Math.sin(ph) * 0.05 * k;
	};

	// ---------- the bus ----------
	const stageBus = (t: number) => {
		hide(police);
		// Rex on the back bench
		place(rex, REX_SEAT, Math.PI);
		sit(rex, SEAT_TOP);
		breathe(rex, t, 1, 0.6);
		let rf: Partial<Face> = { mouth: 'smile', eyes: 'open' };
		if (t >= T_CLAP - 0.3 && t < T_CLAP + 2.1) {
			clap(rex, t, T_CLAP, seg(t, T_CLAP - 0.3, T_CLAP) * (1 - seg(t, T_CLAP + 1.8, T_CLAP + 2.1)));
			rf = { mouth: 'smile', eyes: 'smile', browTilt: -0.15 };
		}
		if (t >= T_LAUGH && t < T_LAUGH + 1.8) {
			laugh(rex, t, seg(t, T_LAUGH, T_LAUGH + 0.25) * (1 - seg(t, T_LAUGH + 1.5, T_LAUGH + 1.8)), 0.4);
			rf = { mouth: 'grin', open: 0.9, eyes: 'smile' };
		}
		if (t >= T_JOGET && t < T_WHISPER) rf = { mouth: 'grin', open: 0.7, eyes: 'smile' };
		if (t >= T_WHISPER && t < S('N005')) {
			const k = seg(t, T_WHISPER - 0.1, T_WHISPER + 0.25) * (1 - seg(t, E('R001'), E('R001') + 0.3));
			rex.arms[1].rotation.x = -2.1 * k;
			rex.arms[1].rotation.z = -0.65 * k;
			rex.body.rotation.x += 0.12 * k;
			rf = { mouth: 'o', open: 0.4, pupil: 0.8, browTilt: 0.15, lookX: -0.2 };
		}
		if (t >= T_PRAM && t < T_GRAB) {
			salute(rex, seg(t, T_PRAM, T_PRAM + 0.3) * (1 - seg(t, T_GRAB - 0.3, T_GRAB)));
			rf = HAPPY;
		}
		if (t >= T_ACT) rf = { mouth: 'grin', open: 0.5, eyes: 'smile' };
		faceOf(rex, t, rf);

		// Bu Sopir
		place(driver, DRIVER_AT, Math.PI);
		sit(driver, SEAT_TOP);
		breathe(driver, t, 2, 0.5);
		driver.arms[0].rotation.x = driver.arms[1].rotation.x = -1.25;
		let df: Partial<Face> = { mouth: 'smile' };
		if (t >= T_YELL + 0.3 && t < T_JOKE) df = { mouth: 'flat', browTilt: -0.1, lookX: 0.3 };
		if (t >= T_RADIO) {
			const k = seg(t, T_RADIO, T_RADIO + 0.4);
			driver.arms[1].rotation.x = lerp(-1.25, -2.2, k);
			driver.arms[1].rotation.z = -0.45 * k;
			df = { mouth: 'smile', eyes: 'smile' };
			const o = quote(t, 'N007', 5);
			if (o > 0) df = { mouth: 'grin', open: o };
		}
		faceOf(driver, t, df);
		radio.visible = t >= T_RADIO;

		// the scouts
		kids.forEach((k, i) => {
			const [x, z] = SEATS[i];
			const hop = HOPPERS.indexOf(i);
			let f: Partial<Face> = { mouth: 'smile' };
			if (hop >= 0 && t >= T_HOP + hop * 0.1) {
				if (t >= T_ACT && TAB[i]) {
					const [p, ry] = TAB[i];
					stand(k, p, ry, t, i);
					f = { mouth: 'grin', open: 0.5, browTilt: -0.25 };
					k.arms[0].rotation.x = k.arms[1].rotation.x = -1.1 + Math.sin(t * 6 + i) * 0.15;
					if (t >= T_TIED) {
						k.arms[0].rotation.x = 0;
						k.arms[1].rotation.x = -2.5 * seg(t, T_TIED, T_TIED + 0.3);
						f = HAPPY;
					}
					faceOf(k, t, f);
					return;
				}
				// jump up and stand on the seat, ready
				const h0 = T_HOP + hop * 0.1;
				const u = cl((t - h0) / 0.4);
				const s = k.root.scale.y;
				place(k, V(x, 0, z), t >= T_ACT ? turn(Math.PI, Math.PI, t, T_ACT) : Math.PI);
				const sitY = SEAT_TOP + (0.25 - k.hip) * s;
				k.root.position.y = lerp(sitY, SEAT_TOP, u) + Math.sin(Math.PI * u) * 0.45;
				k.legs[0].rotation.x = k.legs[1].rotation.x = -1.5 * (1 - u);
				if (u < 1) {
					k.root.userData.pose = 'hop';
					F.air.add(k);
				} else breatheIdle(k, t, i);
				k.arms[0].rotation.x = -1.0 * u;
				k.arms[1].rotation.x = -1.4 * u;
				k.arms[0].rotation.z = 0.3 * u;
				f = { mouth: 'grin', open: 0.5, browTilt: -0.3 };
				if (t >= T_TIED) {
					k.arms[1].rotation.x = -2.5 * seg(t, T_TIED, T_TIED + 0.3);
					f = HAPPY;
				}
				faceOf(k, t, f);
				return;
			}
			seated(k, x, z, t, i * 1.3);
			if (i === 0 && t >= T_JOKE - 0.1 && t < T_LAUGH) {
				// the joker: hand up, then the question
				k.arms[1].rotation.x = -2.6 * seg(t, T_JOKE - 0.1, T_JOKE + 0.25) * (1 - seg(t, T_MASK + 2.0, T_MASK + 2.4));
				f = { mouth: 'grin', open: 0.4 + quote(t, 'N003', 3) * 0.5, eyes: 'open', browTilt: 0.1 };
			}
			if ((t >= T_LAUGH + i * 0.06 && t < T_LAUGH + 1.9) || (t >= T_JOGET + 0.1 && t < T_WHISPER + 0.6)) {
				const k0 = t < T_BLUFF ? T_LAUGH + i * 0.06 : T_JOGET + 0.1;
				const k1 = t < T_BLUFF ? T_LAUGH + 1.9 : T_WHISPER + 0.6;
				laugh(k, t, seg(t, k0, k0 + 0.25) * (1 - seg(t, k1 - 0.3, k1)), i * 1.7);
				f = { mouth: 'grin', open: 0.9, eyes: 'smile' };
			}
			if (t >= T_BLUFF && t < T_JOGET) f = { mouth: 'flat', browTilt: -0.1 };
			if (t >= T_PRAM && t < T_GRAB) {
				salute(k, seg(t, T_PRAM + i * 0.04, T_PRAM + 0.3 + i * 0.04) * (1 - seg(t, T_GRAB - 0.3, T_GRAB)));
				f = HAPPY;
			}
			if (t >= T_TIED) {
				cheer(k, t, seg(t, T_TIED + i * 0.05, T_TIED + 0.3 + i * 0.05) * 0.6, i);
				f = HAPPY;
			}
			faceOf(k, t, f);
		});

		// the thief
		mask.visible = true;
		let tf: Partial<Face> = { mouth: 'flat' };
		if (t < T_GRAB) {
			if (t < 1.1) walkTo(thief, TH0, TH1, t, 0, 1.1, 1.6);
			else if (t < 2.0) walkTo(thief, TH1, TH2, t, 1.1, 2.0, 1.6);
			else {
				let ry = turn(faceTo(TH1, TH2), 0, t, 2.0, 0.5) + Math.sin(t * 1.3) * 0.15 * (1 - seg(t, T_TURN, T_TURN + 0.2));
				if (t >= T_YELL - 0.1) ry = turn(0, faceTo(TH2, DRIVER_SEAT), t, T_YELL - 0.1, 0.35);
				if (t >= E('N002')) ry = turn(faceTo(TH2, DRIVER_SEAT), 0, t, E('N002'), 0.4);
				if (t >= 26.25) ry = turn(0, faceTo(TH2, TH3), t, 26.25, 0.4);
				stand(thief, TH2, ry, t, 0.7);
			}
			if (t >= T_TURN && t < T_YELL) tf = SHOCK;
			if (t >= T_YELL && t < E('N002') + 0.2) {
				tf = ANGRY;
				point(thief, seg(t, T_YELL, T_YELL + 0.3) * (1 - seg(t, E('N002'), E('N002') + 0.3)), t);
			}
			if (t >= T_MASK && t < T_LAUGH) tf = { mouth: 'o', open: 0.5, brow: 1, browTilt: 0.2 };
			if (t >= T_LAUGH && t < T_BLUFF) tf = { mouth: 'frown', browTilt: -0.3 };
			if (t >= T_BLUFF) {
				tf = ANGRY;
				const k = seg(t, T_BLUFF, T_BLUFF + 0.3);
				thief.arms[0].rotation.x = thief.arms[1].rotation.x = -1.2 * k;
				if (t >= T_SHAKE) joget(thief, t, seg(t, T_SHAKE, T_SHAKE + 0.5) * (t < T_JOGET ? 0.6 : 1));
				if (t >= T_WHISPER) tf = WORRY;
			}
			if (t >= T_PRAM) tf = SHOCK;
		} else if (t < T_ACT) {
			walkTo(thief, TH2, TH3, t, T_GRAB, T_GRAB + 0.5, 2.4);
			if (t > T_GRAB + 0.5) place(thief, TH3, faceTo(TH2, TH3));
			thief.arms[1].rotation.x = -1.6 * seg(t, T_GRAB + 0.1, T_GRAB + 0.45);
			tf = ANGRY;
		} else {
			// tied to the front seat
			place(thief, THIEF_SEAT, Math.PI);
			sit(thief, SEAT_TOP);
			breathe(thief, t, 0.3, 0.4);
			thief.arms[0].rotation.z = 0.04;
			thief.arms[1].rotation.z = -0.04;
			thief.body.rotation.z = Math.sin(t * 5) * 0.03 * (1 - seg(t, T_TIED, T_TIED + 0.5));
			tf = t < T_TIED ? SHOCK : SAD;
			if (t >= T_CALL) tf = { ...SAD, mouth: 'o', open: 0.4 };
			rope.g.visible = true;
			rope.loops.forEach((l, i) => {
				const t0 = T_KNOT + i * 0.42;
				l.visible = t >= t0;
				const k = seg(t, t0, t0 + 0.3);
				l.scale.set(1.6 * (1.5 - 0.5 * k), 0.62 * (1.5 - 0.5 * k), 1);
			});
		}
		faceOf(thief, t, tf);
	};

	// ---------- the station yard ----------
	const stageYard = (t: number) => {
		const fin = t >= T_FIN;
		const at = (name: string, a: Actor, yard: THREE.Vector3, ry: number, seed: number) => {
			if (fin) {
				const s = F_FRONT.find((x) => x[0] === name) ?? F_BACK.find((x) => x[0] === name);
				stand(a, s![1], 0, t, seed);
			} else stand(a, yard, ry, t, seed);
		};
		const ATT = (p: THREE.Vector3) => faceTo(p, Y_THIEF);
		// thief: mask off, crying, then the lunch, then the broom
		at('thief', thief, Y_THIEF, -Math.PI / 2, 0.3);
		mask.visible = false;
		let tf: Partial<Face> = { mouth: 'frown', browTilt: 0.45, brow: 1, pupil: 0.8 };
		if (t >= T_CRY && t < T_SHARE + 1.0) {
			tf = { mouth: 'yell', open: 0.55 + Math.sin(t * 6) * 0.1, browTilt: 0.6, brow: 1, eyes: 'smile' };
			thief.body.position.y += Math.abs(Math.sin(t * 5)) * 0.02;
			const k = seg(t, T_CRY, T_CRY + 0.3);
			tears.forEach((d, i) => {
				d.visible = true;
				const ph = ((t - T_CRY) * 0.9 + i * 0.5) % 1;
				d.position.set(d.userData.x, 0.42 - ph * 0.3, 0.5);
				d.scale.setScalar(k * (1 - ph * 0.3));
				d.scale.y *= 1.4;
			});
		}
		if (t >= T_HUNGRY && t < T_SHARE) {
			const k = seg(t, T_HUNGRY, T_HUNGRY + 0.3) * (1 - seg(t, T_SHARE - 0.3, T_SHARE));
			thief.arms[0].rotation.x = -0.9 * k;
			thief.arms[0].rotation.z = 0.5 * k;
			tf = { ...SAD, mouth: 'o', open: 0.3 };
		}
		boxThief.visible = t >= T_COP && t < T_SWEEP - 0.25;
		if (boxThief.visible) {
			thief.arms[0].rotation.x = -1.0;
			tf = { mouth: 'grin', open: 0.4, eyes: 'smile', browTilt: 0.3 };
		}
		broomThief.visible = t >= T_SWEEP - 0.25;
		if (broomThief.visible && !fin) {
			const ry = turn(-Math.PI / 2, 0.4, t, T_SWEEP - 0.25, 0.4);
			place(thief, Y_THIEF, ry);
			const sw = Math.sin((t - T_SWEEP) * 2 * Math.PI * 1.1) * seg(t, T_SWEEP, T_SWEEP + 0.3);
			thief.arms[1].rotation.x = -0.55 + sw * 0.3;
			thief.arms[0].rotation.x = -0.75 + sw * 0.3;
			thief.arms[0].rotation.z = -0.25;
			thief.body.rotation.y = sw * 0.12;
			tf = HAPPY;
		}
		if (t >= T_R2) tf = HAPPY;
		if (fin) {
			waveCam(thief, t, seg(t, T_FIN, T_FIN + 0.4), 0.5);
			thief.arms[0].rotation.x = -0.4;
		}
		faceOf(thief, t, tf);

		// police
		let pp = Y_POLICE;
		if (!fin && t >= T_WALKP) {
			walkTo(police, Y_POLICE, Y_POLICE2, t, T_WALKP, T_WALKP + 0.55, 1.6);
			pp = Y_POLICE2;
			if (t > T_WALKP + 0.55) stand(police, Y_POLICE2, ATT(Y_POLICE2), t, 4);
		} else at('police', police, pp, -Math.PI / 2, 4);
		let pf: Partial<Face> = { mouth: 'smile' };
		if (t < T_CRY - 0.2 && !fin) waveCam(police, t, seg(t, T_YARD + 0.2, T_YARD + 0.5) * (1 - seg(t, T_CRY - 0.6, T_CRY - 0.2)), 1);
		if (t >= T_CRY && t < T_COP) pf = { mouth: 'flat', browTilt: 0.3 };
		const po = quote(t, 'N009', 14);
		if (po > 0) pf = { mouth: 'grin', open: po };
		broomCop.visible = t >= T_WALKP && t < T_SWEEP - 0.25;
		if (broomCop.visible) police.arms[1].rotation.x = -0.9 * seg(t, T_WALKP + 0.5, T_WALKP + 0.8);
		if (t >= T_R2) pf = HAPPY;
		if (fin) waveCam(police, t, seg(t, T_FIN, T_FIN + 0.4), 2);
		faceOf(police, t, pf);

		// Bu Sopir
		at('driver', driver, Y_DRIVER, ATT(Y_DRIVER), 2);
		if (t >= T_R2 && !fin) cheer(driver, t, seg(t, T_R2, T_R2 + 0.3), 2);
		if (fin) cheer(driver, t, seg(t, T_FIN, T_FIN + 0.4), 2);
		faceOf(driver, t, t >= T_CRY && t < T_SHARE ? { mouth: 'frown', browTilt: 0.3 } : HAPPY);

		// Rex
		if (!fin && t >= T_SHARE - 0.05 && t < T_SHARE + 0.55) walkTo(rex, Y_REX, Y_REX2, t, T_SHARE - 0.05, T_SHARE + 0.55, 1.8);
		else if (!fin && t >= T_BACK && t < T_BACK + 0.6) {
			walkTo(rex, Y_REX2, Y_REX, t, T_BACK, T_BACK + 0.6, 1.8);
			rex.root.rotation.y = turn(faceTo(Y_REX2, Y_REX), ATT(Y_REX), t, T_BACK + 0.4, 0.2);
		} else at('rex', rex, t >= T_SHARE + 0.55 && t < T_BACK ? Y_REX2 : Y_REX, ATT(t >= T_SHARE + 0.55 && t < T_BACK ? Y_REX2 : Y_REX), 1);
		let rf: Partial<Face> = { mouth: 'smile' };
		if (t >= T_CRY && t < T_SHARE) rf = { mouth: 'frown', browTilt: 0.35, brow: 1 };
		boxRex.visible = !fin && t >= T_SHARE - 0.35 && t < T_COP;
		if (boxRex.visible) {
			point(rex, seg(t, T_SHARE + 0.45, T_SHARE + 0.75), 0);
			rf = HAPPY;
		}
		if (t >= T_R2 && !fin) {
			rex.root.rotation.y = turn(ATT(Y_REX), faceTo(Y_REX, V(7.4, 0, 4.6)), t, T_R2 - 0.1, 0.3);
			cheer(rex, t, seg(t, T_R2, T_R2 + 0.3), 0);
			rf = HAPPY;
		}
		if (fin) {
			waveCam(rex, t, seg(t, T_FIN, T_FIN + 0.4), 0);
			rf = HAPPY;
		}
		faceOf(rex, t, rf);

		// scouts
		kids.forEach((k, i) => {
			const p = Y_KIDS[i];
			at('k' + i, k, p, ATT(p), i * 1.1);
			let f: Partial<Face> = { mouth: 'smile' };
			if (t >= T_CRY && t < T_SHARE) f = { mouth: 'frown', browTilt: 0.35, brow: 1 };
			if (i === 0) {
				boxK0.visible = !fin && t >= T_SHARE && t < T_SWEEP;
				if (boxK0.visible) {
					point(k, seg(t, T_SHARE + 0.15, T_SHARE + 0.45), 0);
					f = HAPPY;
				}
			}
			if (t >= T_SWEEP && t < T_R2) f = { mouth: 'grin', open: 0.4, eyes: 'smile' };
			if (t >= T_R2 && !fin) {
				cheer(k, t, seg(t, T_R2 + i * 0.05, T_R2 + 0.3 + i * 0.05), i);
				f = HAPPY;
			}
			if (fin) {
				if (F_FRONT.some((x) => x[0] === 'k' + i)) waveCam(k, t, seg(t, T_FIN, T_FIN + 0.4), i);
				else cheer(k, t, seg(t, T_FIN + i * 0.04, T_FIN + 0.4 + i * 0.04), i);
				f = HAPPY;
			}
			faceOf(k, t, f);
		});
	};

	const stageAll = (t: number) => {
		for (const a of all) reset(a);
		for (const p of props) p.visible = false;
		for (const h of held) F.held.add(h);
		world.update(t, DRIVE.at(t));
		if (t < T_YARD) stageBus(t);
		else stageYard(t);
	};

	// ---------- shots ----------
	const BUS = 'bus', ROAD = 'road', YARD = 'yard';
	/** featured people of the last shot (visual-check judges their faces) */
	const feat = (...as: Actor[]) => featMap.set(K.shots.length - 1, as);
	const k0 = kids[0], k3 = kids[3];
	const headY = (a: Actor, dy = -0.1) => headOf(a).add(V(0, dy, 0));
	// --- N001 hook ---
	shot(0.0, ROAD, (_t, u) => fixed(mv(V(9.5, 2.2, -15.0), V(9.0, 2.1, -14.2), u), V(2.6, 1.7, -8.0), 46, 0.002));
	feat();
	shot(1.1, BUS, (_t, u) => fixed(mv(V(-0.6, 2.6, -2.5), V(-0.5, 2.55, -2.7), u), headY(thief, -0.2), 46, 0.003));
	feat(thief);
	shot(2.2, BUS, (_t, u) => fixed(mv(V(0, 2.75, 6.6), V(0, 2.7, 6.2), u), V(0.2, 2.2, -6.0), 44, 0.002));
	feat();
	shot(3.4, BUS, (_t, u) => drift(faceCam(rex, 2.4, 0.0, 0.15, 40, -0.1), u, 0.06));
	feat(rex);
	shot(4.45, BUS, (_t, u) => drift(faceCam(thief, 2.2, 0.0, 0.1, 38, -0.05), u, 0.08));
	feat(thief);
	// --- N002 ---
	shot(5.65, BUS, (_t, u) => fixed(mv(V(-1.1, 2.25, -10.2), V(-1.1, 2.25, -10.0), u), headY(driver, -0.05), 44, 0.002));
	feat(driver);
	shot(6.85, ROAD, (_t, u) => fixed(mv(V(8.2, 1.8, -21.0), V(8.0, 1.8, -20.0), u), V(1.0, 1.8, -6.0), 44, 0.0015));
	feat();
	shot(7.95, BUS, (_t, u) => drift(faceCam(driver, 2.4, 0.2, 0.1, 40, -0.05), u, 0.06));
	feat(driver);
	// --- N003 ---
	shot(8.85, BUS, (_t, u) => drift(faceCam(k0, 2.2, -0.6, 0.1, 40, -0.05), u, 0.06));
	feat(k0);
	shot(10.0, BUS, (_t, u) => drift(faceCam(thief, 1.9, 0.0, 0.3, 30, -0.05), u, 0.06));
	feat(thief);
	shot(11.05, BUS, (_t, u) => fixed(mv(V(0.2, 2.5, -3.2), V(0.15, 2.5, -3.0), u), headY(k0), 40, 0.003));
	feat(k0);
	shot(12.15, BUS, (_t, u) => insertAt(headY(thief, -0.1), V(0.15, 0.05, 2.7), u, 30));
	feat();
	shot(12.95, BUS, (_t, u) => fixed(mv(V(0.7, 3.25, -7.4), V(0.6, 3.25, -7.0), u), V(0, 2.1, 4.0), 48, 0.002));
	feat();
	shot(13.9, BUS, (_t, u) => drift(faceCam(rex, 2.4, 0.15, 0.1, 40, -0.05), u, 0.06));
	feat(rex);
	// --- N004 ---
	shot(14.5, BUS, (_t, u) => drift(faceCam(thief, 2.2, 0.0, 0.0, 40, -0.05), u, 0.12));
	feat(thief);
	shot(15.6, BUS, (_t, u) => fixed(mv(V(0.3, 2.0, -2.6), V(0.3, 2.0, -2.9), u), V(0.1, 1.7, -6.4), 40, 0.002));
	feat(thief);
	shot(16.55, BUS, (_t, u) => fixed(mv(V(0, 2.1, -1.6), V(0, 2.1, -2.0), u), V(0.2, 1.7, -6.0), 48, 0.002));
	feat(thief);
	shot(17.3, BUS, (_t, u) => fixed(mv(V(-0.6, 3.25, -7.4), V(-0.5, 3.25, -7.0), u), V(0, 2.1, 4.0), 48, 0.002));
	feat();
	// --- R001 ---
	shot(18.1, BUS, (_t, u) => drift(faceCam(rex, 2.0, -0.4, 0.05, 36, -0.05), u, 0.06));
	feat(rex);
	shot(19.35, BUS, (_t, u) => drift(faceCam(rex, 2.0, 0.0, 0.05, 32, -0.05), u, 0.06));
	feat(rex);
	// --- N005 the twist ---
	shot(20.75, ROAD, (_t, u) => fixed(mv(V(-5.5, 2.2, -24.0), V(-5.2, 2.1, -23.0), u), V(0, 1.9, -6.0), 44, 0.0015));
	feat();
	shot(21.8, ROAD, (_t, u) => fixed(mv(V(9.5, 2.6, -3.0), V(9.5, 2.6, -1.5), u), V(1.5, 2.0, 2.5), 44, 0.0015));
	feat();
	shot(22.9, ROAD, (_t, u) => fixed(mv(V(11.5, 1.3, 2.6), V(10.5, 1.2, 2.2), u), V(2.8, 0.85, 2.0), 38, 0.0015));
	feat();
	shot(23.85, ROAD, (_t, u) => fixed(mv(V(7.6, 0.9, 2.0), V(7.0, 0.85, 2.0), u), V(2.8, 0.5, 2.0), 36, 0.002));
	feat();
	shot(24.75, BUS, (_t, u) => fixed(mv(V(2.0, 3.05, -8.1), V(1.9, 3.0, -7.7), u), V(0, 1.9, 3.0), 50, 0.002));
	feat();
	shot(25.95, BUS, (_t, u) => fixed(mv(V(-0.2, 2.5, -3.2), V(-0.15, 2.5, -3.0), u), headY(k3), 40, 0.003));
	feat(k3);
	// --- N006 ---
	shot(26.65, BUS, (_t, u) => fixed(mv(V(-0.4, 2.3, -10.2), V(-0.4, 2.3, -10.0), u), headY(thief, -0.1), 44, 0.002));
	feat(thief);
	shot(27.85, BUS, (_t, u) => fixed(mv(V(0, 2.75, 3.4), V(0, 2.75, 3.0), u), V(0, 2.6, -3.2), 50, 0.002));
	feat();
	shot(28.8, BUS, (_t, u) => fixed(mv(V(1.6, 2.25, -10.2), V(1.6, 2.25, -10.0), u), headY(thief, -0.15), 40, 0.003));
	feat(thief);
	shot(29.3, BUS, (_t, u) => insertAt(THIEF_SEAT.clone().setY(1.6), V(0.6, 0.6, -2.7), u, 40));
	feat();
	shot(30.05, BUS, (_t, u) => fixed(mv(V(-1.6, 2.35, -4.7), V(-1.5, 2.35, -4.8), u), headY(k0), 38, 0.003));
	feat(k0);
	shot(30.75, BUS, (_t, u) => drift(faceCam(rex, 2.4, -0.2, 0.1, 40, -0.05), u, 0.06));
	feat(rex);
	shot(31.5, BUS, (_t, u) => fixed(mv(V(2.2, 2.4, -10.2), V(2.1, 2.4, -10.0), u), V(0.8, 2.0, -5.5), 48, 0.002));
	feat();
	shot(32.45, BUS, (_t, u) => fixed(mv(V(2.0, 2.25, -10.2), V(1.9, 2.25, -10.0), u), headY(thief, -0.15), 38, 0.003));
	feat(thief);
	// --- N007 the radio ---
	shot(33.75, BUS, (_t, u) => drift(faceCam(driver, 2.4, 0.3, 0.1, 40, -0.05), u, 0.06));
	feat(driver);
	shot(34.85, BUS, (_t, u) => fixed(mv(V(-1.2, 2.3, -10.2), V(-1.2, 2.3, -10.0), u), headY(driver, -0.1), 46, 0.002));
	feat(driver);
	shot(35.8, BUS, (_t, u) => drift(faceCam(driver, 2.4, -0.3, 0.05, 38, -0.05), u, 0.06));
	feat(driver);
	shot(36.85, ROAD, (_t, u) => fixed(mv(V(9.5, 3.0, 14.0), V(9.4, 3.0, 13.2), u), V(4.0, 1.8, -8.0), 44, 0.0015));
	feat();
	shot(37.9, BUS, (_t, u) => fixed(mv(V(1.3, 2.25, -10.2), V(1.4, 2.25, -10.0), u), headY(thief, -0.15), 40, 0.003));
	feat(thief);
	// --- N008 the station ---
	shot(T_YARD - 0.01, YARD, (_t, u) => fixed(mv(V(3.6, 2.6, 13.0), V(3.8, 2.6, 12.4), u), V(10.0, 2.4, -1.0), 46, 0.0015));
	feat();
	shot(40.3, YARD, (_t, u) => fixed(mv(V(7.0, 3.4, 7.5), V(7.3, 3.4, 7.1), u), V(13.2, 6.4, -2.0), 46, 0.0015));
	feat();
	shot(41.3, YARD, (_t, u) => fixed(mv(V(8.6, 2.4, -2.5), V(8.7, 2.4, -2.4), u), headY(police), 38, 0.003));
	feat(police);
	shot(42.25, YARD, (_t, u) => fixed(mv(V(6.0, 2.5, 0.0), V(6.2, 2.5, 0.0), u), headY(thief), 36, 0.003));
	feat(thief);
	shot(42.95, YARD, (_t, u) => fixed(mv(V(6.6, 2.45, 0.25), V(6.8, 2.45, 0.2), u), headY(thief), 32, 0.004));
	feat(thief);
	// --- N009 ---
	shot(43.8, YARD, (_t, u) => fixed(mv(V(6.1, 2.0, -0.4), V(6.3, 2.0, -0.4), u), headY(thief, -0.4), 40, 0.003));
	feat(thief);
	shot(45.0, YARD, (_t, u) => fixed(mv(V(7.6, 2.4, -1.6), V(7.5, 2.4, -1.5), u), headY(rex), 44, 0.003));
	feat(rex);
	shot(45.9, YARD, (_t, u) => fixed(mv(V(7.8, 2.4, 0.1), V(7.7, 2.4, 0.0), u), headY(k0), 44, 0.003));
	feat(k0);
	shot(46.67, YARD, (_t, u) => fixed(mv(V(7.4, 2.4, 7.4), V(7.4, 2.4, 7.0), u), V(8.1, 2.0, 0.1), 40, 0.002));
	feat(thief);
	shot(47.65, YARD, (_t, u) => fixed(mv(V(8.6, 2.4, -2.5), V(8.5, 2.4, -2.4), u), headY(police), 38, 0.003));
	feat(police);
	shot(48.65, YARD, (_t, u) => fixed(mv(V(5.4, 2.8, -7.4), V(5.6, 2.8, -7.0), u), V(10.0, 1.8, -1.0), 44, 0.002));
	feat();
	shot(49.6, YARD, (_t, u) => fixed(mv(V(6.3, 2.6, -0.6), V(6.4, 2.6, -0.6), u), headY(thief), 36, 0.003));
	feat(thief);
	shot(50.15, YARD, (_t, u) => fixed(mv(V(11.5, 2.6, 6.5), V(11.3, 2.6, 6.2), u), V(9.0, 1.2, 0.0), 42, 0.002));
	feat();
	// --- R002 ---
	shot(51.3, YARD, (_t, u) => fixed(mv(V(7.4, 2.5, 4.6), V(7.3, 2.5, 4.3), u), headY(rex), 42, 0.003));
	feat(rex);
	shot(52.45, YARD, (_t, u) => fixed(mv(V(12.2, 2.6, 8.4), V(11.8, 2.6, 8.2), u), V(6.0, 2.0, 0.0), 46, 0.0015));
	feat();
	// --- N010 final + comments panel ---
	shot(T_FIN, YARD, (_t, u) => fixed(mv(V(7.85, 1.9, 21.4), V(7.85, 1.9, 20.8), u), V(7.85, 2.6, 2.0), 44, 0.0015));
	feat(rex);
	shot(55.05, YARD, (_t, u) => fixed(mv(V(7.85, 1.55, 13.4), V(7.85, 1.55, 13.1), u), V(7.85, 3.1, 3.4), 44, 0.003));
	feat(rex);
	shot(56.0, YARD, (_t, u) => fixed(mv(V(8.4, 1.9, 20.6), V(8.4, 1.9, 20.0), u), V(8.2, 2.6, 2.0), 46, 0.002));
	feat(rex);

	// the station starts at its parked spot so the checks see its walls where people stand
	world.update(DURATION, DRIVE.total);

	// ---------- per-frame apply ----------
	const apply = (t: number): FrameInfo => {
		const { id, sh, u } = K.shotAt(t, DURATION);
		story.clear();
		for (const a of featMap.get(id) ?? [rex]) story.add(a);
		F = { cam: null as unknown as Cam, shot: id, set: sh.set, warm: 0, contacts: [], air: new Set(), held: new Set(), flash: 0 };
		stageAll(t);
		scene.updateMatrixWorld(true);
		F.cam = sh.cam(t, u);
		return F;
	};
	return { apply, shots: K.shots, all, story, counters, scene, L, props, named: byName };
}

export function createWorld(canvas: HTMLCanvasElement, w: number, h: number) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1);
	renderer.setSize(w, h, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(40, w / h, 0.05, 600);
	const D = buildDirector(scene);
	const post = buildPost(renderer, scene, camera, w, h);
	scene.fog = new THREE.Fog(0xd8e6f2, 70, 260);
	scene.background = new THREE.Color(0x9cc8f0);
	const render = (t: number) => {
		const f = D.apply(t);
		const c = f.cam;
		camera.position.copy(c.pos);
		camera.up.set(0, 1, 0);
		camera.lookAt(c.look);
		camera.fov = c.fov ?? 40;
		camera.updateProjectionMatrix();
		const d = c.pos.distanceTo(c.look);
		const target = d > 20 ? c.pos.clone().lerp(c.look, 0.3) : c.look;
		D.L.aim(camera.position, target, d > 9 ? 22 : 10);
		post.lens(c.focus ?? d, c.ap ?? 0.004);
		const fadeIn = t < 0.2 ? t / 0.2 : 1;
		const fadeOut = t > DURATION - 0.3 ? Math.max(0, (DURATION - t) / 0.3) : 1;
		post.look(t, 0.45, fadeIn * fadeOut, 0);
		post.composer.render();
	};
	const dispose = () => renderer.dispose();
	return { render, dispose };
}
