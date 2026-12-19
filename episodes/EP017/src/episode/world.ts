/**
 * EP017 "Di Kota Ini, Kamu WAJIB Melambai" — direction (3D style).
 * Script LOCKED (naskah.txt), narration v2 (eleven_v4, excited, tempo 1.2×).
 * All timing comes from src/data/utterances.json (= public/narasi.srt).
 *
 * Every morning at seven the whole village waves at SI PELAMBAI, the white giant on
 * the hill. Whoever doesn't wave back vanishes (a puff, a white glove left behind).
 * Only Nenek never waves: she sits with her back to the hill. People keep vanishing,
 * Pak RT blames her, Rexlox begs. Nenek finally turns: "he's not waving, he's
 * CALLING". Up in the fog everyone who vanished is baking bread with him: Nenek was
 * his first friend as a girl, he was only lonely, the fog too thick to find the way
 * home. Now the whole village has breakfast with him, and his eyes smile.
 *
 *  - buildDirector(scene): scene graph, blocking (by absolute time, so cuts stay
 *    continuous), cameras, per-frame metadata. Pure three.js, runs in Node:
 *    scripts/visual-check.mjs validates EVERY frame, scripts/cut-check.mjs the pace.
 *  - createWorld(canvas): renderer + post on top of the director.
 */
import * as THREE from 'three';
import UTT from '../data/utterances.json';
import { daylight } from '../three/light';
import { buildPost } from '../three/post';
import { type Actor, FACE, type Face, SPECS, type Spec, breathe, buildR6, jolt, kebayaTex, starTex, stripesTex, walkCycle } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { buildKnitting } from '../three/plaza';
import {
	BENCH,
	BENCH_SEAT,
	HILL_TOP,
	PUNCAK,
	buildBall,
	buildBeam,
	buildBook,
	buildBread,
	buildBreadTray,
	buildCup,
	buildGlove,
	buildKota,
	buildMailbag,
	buildPelambai,
	buildPuff,
	buildPuncak,
	buildTable,
	hillY,
} from '../three/kota';
import { ease } from '../three/util';

type Utt = { id: string; start: number; end: number; text: string; words: [string, number, number][] };
const UL = UTT as unknown as Utt[];
const UT: Record<string, Utt> = Object.fromEntries(UL.map((u) => [u.id, u]));
/** start of word i (0-based) of an utterance */
const W = (id: string, i: number) => UT[id].words[Math.min(i, UT[id].words.length - 1)][1];

/** = narasi.mp3 length (75.23 s), video ends with the narration (no end screen) */
export const DURATION = 75.2;
/** white flashes: into and out of Nenek's childhood */
export const FLASHES = [45.8, 52.8];
/** kept for the shared Episode/validator API (no laptop dive in this episode) */
export const FLASH_AT = -10;
/** comments panel (Episode.tsx draws it at y 60..800; cameras keep faces below it) */
export const PANEL_AT = 72.2;
/** "JAM 7" title (Hud.tsx draws it inside HUD_RECT; visual-check keeps faces out) */
export const HUD_RECT = { x0: 80, x1: 1060, y0: 100, y1: 410 };
const JAM7: [number, number][] = [
	[W('N002', 0) - 0.05, W('N002', 0) + 1.55],
	[W('N007', 0) - 0.05, W('N007', 0) + 1.5],
	[W('N011', 1) - 0.05, W('N011', 1) + 1.5],
];
export const hudAt = (t: number): { text: string; good: boolean; pulse: number; start?: number; end?: number } | null => {
	for (const [a, b] of JAM7) if (t >= a && t < b) return { text: 'JAM 7', good: true, pulse: 0, start: a, end: b };
	return null;
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const P = (x: number, y: number, z: number) => V(PUNCAK.x + x, PUNCAK.y + y, PUNCAK.z + z);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (t: number, a: number, b: number) => ease(cl((t - a) / (b - a)));

export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov?: number; ap?: number; focus?: number; insert?: boolean };
type SetName = 'kota' | 'puncak';
export type FrameInfo = {
	cam: Cam;
	shot: number;
	set: SetName;
	warm: number;
	fog: number;
	contacts: [Actor, Actor][];
	air: Set<Actor>;
	held: Set<THREE.Object3D>;
	flash: number;
};

/** floor: the square/puncak are flat (y 0); the hill mound rises east of the square */
export const floorAt = (x: number, z: number) => (Math.abs(z) < 100 ? hillY(x, z) : 0);

// ---- phases (= cuts) ----
const T_WALK = 5.2; // the village comes out
const T_LOOK = 7.0; // everyone looks at the hill
const T_VANISH = W('N004', 4) - 0.02; // the man vanishes ("HILANG")
const T_DAYS = 23.4; // Pak Pos, the twins and Bu Guru vanish
const T_RT = 25.8; // Pak RT blames Nenek
const T_REX = 29.4; // Rexlox begs
const T_MORN = 32.2; // next morning: Nenek turns
const T_STAND = [33.95, 34.6];
const T_TURN = [W('N007', 5) - 0.05, W('N007', 7)];
const T_CALL = W('E001', 1) - 0.1; // waving becomes calling
const T_UP = 40.5; // up into the fog
const T_FB = FLASHES[0]; // childhood
const T_LONE = FLASHES[1]; // he was only lonely (puncak, alone)
const T_SAD = 54.9; // town: the man who didn't wave (as Si Pelambai saw him)
const T_LIFT = 56.8; // "ajak ke atas"
const T_LOST = 57.8; // lost in the fog
const T_MEET = 60.2; // Nenek and Si Pelambai
const T_BACK = 63.3; // back in the square
const T_EAT = 66.8; // breakfast
const T_SMILE = W('N011', 12) - 0.05; // "TERSENYUM"

// ---- blocking spots (village square, everyone faces the hill = +x) ----
const REX0 = V(1.5, 0, 1.2);
const PAKRT0 = V(-1.6, 0, -4.4);
const PAKPOS0 = V(3.6, 0, -5.8);
const KEMBAR0 = [V(4.2, 0, 4.2), V(5.4, 0, 5.3)];
const BUGURU0 = V(2.4, 0, 7.4);
const MAN0 = V(5.6, 0, -1.6);
const CROWD0: THREE.Vector3[] = [V(-4, 0, -7.2), V(-4.6, 0, -1.8), V(-3.8, 0, 3.4), V(-1.6, 0, 6.6), V(0.6, 0, -8.0), V(8.6, 0, 6.6), V(6.4, 0, -7.6), V(-1.0, 0, 2.4)];
const WALK_IN = V(-4, 0, 0); // everyone walks in from 4 m west
const NEN_SIT = V(BENCH.x - 0.12, 0, BENCH.z);
const NEN_STAND = V(BENCH.x - 0.75, 0, BENCH.z);
const REX_BEG = V(-13.4, 0, 0.9); // R001: in front of Nenek (clear of her feet)
const REX_MORN = V(-9.4, 0, 1.6); // N007/E001: beside the bench
const PEL_HILL = HILL_TOP.clone();
const PEL_FB = V(11.5, 0, -1.0);
const KID_FB = V(6.0, 0, 1.5);
const IBU_FB = V(4.6, 0, -0.4);
const PEL_SQ = V(10.5, 0, 0.5);
const PEL_EAT = V(8.4, 0, 0);
const PEL_ROCK = P(0, 0, -6.2);
const PEL_TABLE = P(0, 0, -4.2);
// puncak: the vanished people around the bread table (P table at z -2.4)
const PUN = { pakpos: P(-3.2, 0, 1.2), k1: P(-1.6, 0, -0.3), k2: P(0.6, 0, -0.2), guru: P(2.8, 0, -0.8), man: P(4.4, 0, -1.4) };
// E002: the found ones stand together, south-east of the rock (out of the side shots)
const PUN_MEET = { rex: P(4.0, 0, 0.6), pakpos: P(6.4, 0, 1.8), k1: P(2.4, 0, 2.2), k2: P(4.6, 0, 3.0), guru: P(7.8, 0, 0.0), man: P(6.0, 0, -1.0) };
// lost in the fog: far apart, each facing somewhere else
const PUN_LOST = { pakpos: P(-4.5, 0, 1.0), k1: P(-3.2, 0, 4.0), k2: P(1.6, 0, 4.6), guru: P(-1.8, 0, -0.8), man: P(3.8, 0, 1.2) };
const LOST_RY = { pakpos: 2.0, k1: 3.6, k2: 0.9, guru: -2.2, man: 0.7 };
// they come out of the fog from the west
const UP_FROM = { nenek: P(-10.0, 0, 2.6), rex: P(-10.8, 0, 4.6) };
const UP_TO = { nenek: P(-5.2, 0, 2.4), rex: P(-6.0, 0, 4.4) };
// square after they come back (63.3) and breakfast table (66.8)
const BACK = { nenek: V(-2.0, 0, -0.6), pakrt: V(0.6, 0, -1.9), rex: V(-3.4, 0, 3.0), pakpos: V(7.0, 0, -2.8), k1: V(6.4, 0, 2.8), k2: V(8.0, 0, 4.6), guru: V(5.6, 0, -4.8), man: V(7.8, 0, -5.4) };
const BACK_CROWD: THREE.Vector3[] = [V(-6.0, 0, -6.5), V(-6.5, 0, -2.5), V(-5.8, 0, 3.6), V(-3.6, 0, 6.4), V(-1.0, 0, -7.4), V(2.6, 0, 6.2), V(2.8, 0, -6.4), V(-4.6, 0, 0.9)];
const TABLE_SQ = V(1.5, 0, 0); // long table x -3..6
// the story people sit on the south (+z) side, facing north (-z), so the cameras from the open
// north side see their faces; only two seats on the north side, at the west end
const EAT = {
	k1: V(-3.2, 0, 1.45),
	k2: V(-1.6, 0, 1.45),
	rex: V(0.0, 0, 1.45),
	nenek: V(1.6, 0, 1.45),
	man: V(3.2, 0, 1.45),
	pakrt: V(4.8, 0, 1.45),
	c0: V(-3.2, 0, -1.45),
	guru: V(-1.6, 0, -1.45),
	pakpos: V(-3.95, 0, 0),
	c1: V(-6.4, 0, 0.6),
};
const EAT_BACK: THREE.Vector3[] = [V(-5.4, 0, 3.2), V(-1.8, 0, 4.3), V(1.6, 0, 4.5), V(4.8, 0, 4.3), V(-5.6, 0, -2.2), V(-3.2, 0, -4.0)];
/** the end (72.1, at the cut): everyone stands up behind the table and waves at the camera across it.
 *  Arms swing sideways, so neighbours stand 2.2 apart; the story people are all in the front row. */
const FINAL_AT = 72.1;
const FIN: [string, THREE.Vector3][] = [
	['pakrt', V(-4.4, 0, 2.0)],
	['rex', V(-2.2, 0, 2.0)],
	['nenek', V(0.0, 0, 2.0)],
	['man', V(2.2, 0, 2.0)],
	['k1', V(-5.5, 0, 4.2)],
	['k2', V(-3.3, 0, 4.2)],
	['guru', V(-1.1, 0, 4.2)],
	['pakpos', V(1.1, 0, 4.2)],
	['c0', V(3.3, 0, 4.2)],
	['c1', V(-7.7, 0, 4.2)],
];
const FIN_BACK: THREE.Vector3[] = [V(-6.6, 0, 6.4), V(-4.4, 0, 6.4), V(-2.2, 0, 6.4), V(0.0, 0, 6.4), V(2.2, 0, 6.4), V(4.4, 0, 6.4)];
/** where everyone looks and waves at the end (the camera across the table) */
const CAM_END = V(-1.1, 2.0, -7.0);

export function buildDirector(scene: THREE.Scene) {
	const kota = buildKota(scene);
	const pun = buildPuncak(scene);
	const L = daylight(scene);

	// ---------- cast ----------
	const all: Actor[] = [];
	const counters = new Map<Actor, { sprite: THREE.Sprite }>(); // no floating numbers (validator API)
	const mk = <T extends Actor>(a: T) => {
		scene.add(a.root);
		all.push(a);
		const sp = new THREE.Sprite();
		sp.visible = false;
		counters.set(a, { sprite: sp });
		return a;
	};
	const rex = mk(buildRexActor());
	const nenek = mk(buildR6(SPECS.nenek));
	const pakrt = mk(buildR6(SPECS.pakrt));
	const pel = mk(buildPelambai());
	const pakpos = mk(buildR6({ skin: 0xe0ac69, top: 0xf08a24, sleeve: 0.45, pants: 0x24365c, shoes: 0x1a1a1a, hair: 'cap', capColor: 0xf08a24, hairColor: 0x1a1414, faceStyle: 'cartoon', beard: true }));
	const twinSpec: Spec = { skin: 0xf8d038, top: 0x3bb3e8, topTex: stripesTex('#3bb3e8', '#ffffff'), sleeve: 0.45, pants: 0x264653, shoes: 0xf2f2f2, hair: 'kid', hairColor: 0x2a1a12, blush: true };
	const k1 = mk(buildR6(twinSpec));
	const k2 = mk(buildR6(twinSpec));
	for (const k of [k1, k2]) k.root.scale.setScalar(0.78);
	const guru = mk(buildR6(SPECS.guru));
	const man = mk(buildR6({ skin: 0x8d5524, top: 0x6a7a8a, sleeve: 0.45, pants: 0x2b2b33, shoes: 0x222222, hair: 'short', hairColor: 0x111111, beard: true }));
	const kid = mk(
		buildR6({ skin: 0xf8d038, top: 0xb48acb, topTex: kebayaTex, sleeve: 0.6, pants: 0xf8d038, skirt: { color: 0x7a4b2e, cover: 0.8, top: 0.75, bottom: 0.79 }, shoes: 0x5c3a22, hair: 'pigtails', bow: 0xe8443a, hairColor: 0x2a1a12, lashes: true, blush: true }),
	);
	kid.root.scale.setScalar(0.72);
	const ibu = mk(buildR6(SPECS.ibu));
	const CROWD_SPECS: Spec[] = [
		SPECS.warga1,
		{ skin: 0xffdbac, top: 0xf4f4f4, topTex: stripesTex('#f4f4f4', '#202024'), sleeve: 0.45, pants: 0x3d5a8c, shoes: 0xf2f2f2, hair: 'bacon', hairColor: 0x6b4026, faceStyle: 'classic' },
		SPECS.warga3,
		{ skin: 0xf2c08a, top: 0xffb703, topTex: starTex('#ffb703', '#ffffff'), sleeve: 0.45, pants: 0x264653, shoes: 0xf2f2f2, hair: 'kid', hairColor: 0xd9622b },
		SPECS.warga4,
		{ skin: 0xffe6d6, top: 0xff9cc9, sleeve: 0.45, pants: 0xffe6d6, skirt: { color: 0xff6fae, cover: 0.55 }, shoes: 0xff5fa2, hair: 'pony', hairColor: 0x3a2418, lashes: true, blush: true, brow: '#4a2a1a' },
		{ skin: 0x8d5524, top: 0x4fbf5a, sleeve: 0.45, pants: 0x2b2b33, shoes: 0xf2f2f2, hair: 'cap', capColor: 0xe8443a, hairColor: 0x111111, faceStyle: 'classic', head: 'box' },
		{ skin: 0xf8d038, top: 0xb46ae8, sleeve: 0.45, pants: 0x333344, shoes: 0x222222, hair: 'short', hairColor: 0x5a3a20, head: 'box' },
	];
	const crowd = CROWD_SPECS.map((s) => mk(buildR6(s)));
	const missing = [pakpos, k1, k2, guru];
	const story = new Set<Actor>([rex, nenek, pakrt, pel, man, kid]);

	// ---------- props ----------
	const props: THREE.Object3D[] = [];
	const addProp = <T extends THREE.Object3D>(o: T, parent: THREE.Object3D = scene) => {
		props.push(o);
		parent.add(o);
		return o;
	};
	const knit = addProp(buildKnitting(), nenek.body);
	knit.position.set(0, 1.12, 0.62);
	// gloves left behind (ground)
	const gloveAt = (p: THREE.Vector3, s: number, ry: number) => {
		const g = addProp(buildGlove(s));
		g.position.copy(p);
		g.rotation.y = ry;
		return g;
	};
	const gMan = gloveAt(MAN0.clone().add(V(0.15, 0, 0.1)), 1, 0.6);
	const gPos = gloveAt(PAKPOS0.clone().add(V(-0.2, 0, 0.1)), 1, -0.4);
	const bag = addProp(buildMailbag());
	bag.position.copy(PAKPOS0).add(V(0.45, 0, -0.35));
	bag.rotation.y = 0.5;
	const gK1 = gloveAt(KEMBAR0[0].clone(), 0.75, 1.1);
	const gK2 = gloveAt(KEMBAR0[1].clone(), 0.75, -0.7);
	const ball = addProp(buildBall());
	ball.position.copy(KEMBAR0[0]).lerp(KEMBAR0[1], 0.5).add(V(0.3, 0, -0.3));
	const gGuru = gloveAt(BUGURU0.clone().add(V(-0.2, 0, 0)), 1, 0.2);
	const book = addProp(buildBook());
	book.position.copy(BUGURU0).add(V(0.3, 0, 0.25));
	book.rotation.y = -0.3;
	// held props
	const tray = addProp(buildBreadTray(), pel.body);
	tray.position.set(0, 1.28, 0.95);
	const ovenBread = addProp(buildBread(1.1));
	ovenBread.position.copy(P(-0.9, 0.93, -2.35)); // fresh loaf on the bread table (the oven glows behind)
	ovenBread.rotation.y = 0.5;
	const cupPel = addProp(buildCup(), pel.arms[1]);
	cupPel.position.set(0, -1.0, 0.36);
	cupPel.rotation.x = Math.PI / 2;
	const eatBread: THREE.Object3D[] = [];
	for (const a of [rex, k1, k2, nenek, pakpos, guru]) {
		const b = addProp(buildBread(0.8), a.arms[1]);
		b.position.set(0, -0.95, 0.18);
		b.rotation.x = Math.PI / 2;
		eatBread.push(b);
	}
	const tableSq = buildTable(9, 1.2);
	scene.add(tableSq);
	tableSq.position.copy(TABLE_SQ);
	const cups: THREE.Object3D[] = [];
	for (let i = 0; i < 6; i++) {
		const c = buildCup();
		c.position.set(-3.6 + i * 1.5, 0.93, i % 2 ? 0.32 : -0.32);
		tableSq.add(c);
		cups.push(c);
	}
	// effects (sprites / decor only)
	const puffs = [buildPuff(), buildPuff(), buildPuff(), buildPuff(), buildPuff()];
	for (const p of puffs) scene.add(p.g);
	const beam = buildBeam();
	scene.add(beam.g);
	beam.g.position.copy(MAN0);

	// ---------- pose helpers ----------
	const reset = (a: Actor) => {
		a.root.visible = true;
		a.root.rotation.set(0, 0, 0);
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
	const baseScale = new Map<Actor, number>(all.map((a) => [a, a.root.scale.x]));
	const place = (a: Actor, p: THREE.Vector3, ry: number) => {
		a.root.position.copy(p);
		a.root.rotation.y = ry;
	};
	const faceTo = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(to.x - from.x, to.z - from.z);
	const hide = (...as: Actor[]) => as.forEach((a) => (a.root.visible = false));
	/** sit on a seat whose top is at seatTop (legs forward, Roblox style) */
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
	/** right-arm wave (k 0..1), big = amplitude */
	const wave = (a: Actor, t: number, k: number, seed = 0, big = 1) => {
		const ph = t * 2 * Math.PI * 1.55 + seed;
		a.arms[1].rotation.z = (2.45 + Math.sin(ph) * 0.38 * big) * k;
		a.arms[1].rotation.x = -0.12 * k;
		a.body.rotation.z = Math.sin(ph) * 0.02 * k;
	};
	/** both arms up and waving (happy) */
	/** wave at the camera: hand up in front, small side-to-side (no sideways reach into neighbours) */
	const waveCam = (a: Actor, t: number, k: number, seed = 0) => {
		const ph = t * 2 * Math.PI * 1.55 + seed;
		a.arms[1].rotation.x = -2.6 * k;
		a.arms[1].rotation.z = Math.sin(ph) * 0.3 * k;
		a.body.rotation.z = Math.sin(ph) * 0.02 * k;
	};
	const waveBoth = (a: Actor, t: number, k: number, seed = 0) => {
		const ph = t * 2 * Math.PI * 1.7 + seed;
		a.arms[1].rotation.z = (2.5 + Math.sin(ph) * 0.35) * k;
		a.arms[0].rotation.z = -(2.5 + Math.sin(ph + 1.2) * 0.35) * k;
		a.body.position.y += Math.abs(Math.sin(ph)) * 0.05 * k;
	};
	/** Si Pelambai calls: arm forward, the glove curls towards himself */
	const beckon = (a: Actor, t: number, k: number) => {
		const ph = t * 2 * Math.PI * 1.1;
		a.arms[1].rotation.x = -(1.35 + (0.5 + 0.5 * Math.sin(ph)) * 0.45) * k;
		a.arms[1].rotation.z = 0.12 * k;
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
	const lookAround = (a: Actor, t: number, seed: number, k = 1) => {
		a.head.rotation.y += Math.sin(t * 1.6 + seed) * 0.55 * k;
		a.arms[0].rotation.z = -0.45 * k;
		a.arms[1].rotation.z = 0.45 * k;
		a.arms[0].rotation.x = -0.4 * k;
		a.arms[1].rotation.x = -0.4 * k;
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
	/** disappearance: shrink into a puff (stays visible until the next cut) */
	const vanish = (a: Actor, t: number, t0: number, puff: ReturnType<typeof buildPuff>) => {
		const k = cl((t - t0) / 0.3);
		const s = baseScale.get(a)! * (1 - ease(k)) + 0.0001;
		a.root.scale.setScalar(s);
		puff.g.position.copy(a.root.position);
		puff.update(cl((t - t0) / 0.9));
	};
	/** mouth opening while the actor speaks its utterances */
	const LINES = new Map<Actor, string[]>([
		[rex, UL.filter((u) => u.id.startsWith('R')).map((u) => u.id)],
		[nenek, UL.filter((u) => u.id.startsWith('E')).map((u) => u.id)],
		[pakrt, UL.filter((u) => u.id.startsWith('P')).map((u) => u.id)],
	]);
	const talk = (a: Actor, t: number) => {
		for (const id of LINES.get(a) ?? []) {
			const u = UT[id];
			if (t < u.start - 0.02 || t > u.end + 0.02) continue;
			for (const [, s, e] of u.words) if (t >= s - 0.02 && t <= e) return 0.35 + 0.55 * Math.abs(Math.sin((t - s) * 13));
			return 0.15;
		}
		return 0;
	};
	const faceOf = (a: Actor, t: number, f: Partial<Face>) => {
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
	const pelEyes = (t: number, smile: number, sad: number, look = 0) => {
		const bp = (t + 1.3) % 3.4;
		const blink = bp < 0.14 ? 1 - Math.abs(bp - 0.07) / 0.07 : 0;
		pel.eyes(smile, sad, look, smile > 0.5 ? 0 : blink);
	};
	const HAPPY: Partial<Face> = { mouth: 'grin', open: 0.6, eyes: 'smile' };
	const WORRY: Partial<Face> = { mouth: 'o', open: 0.5, pupil: 0.6, brow: 1, browTilt: 0.25 };
	const SHOCK: Partial<Face> = { mouth: 'o', open: 0.9, pupil: 0.45, brow: 1, browTilt: 0.2 };

	// ---------- blocking (absolute time: continuity across cuts) ----------
	let F: FrameInfo;
	const hillLook = HILL_TOP.clone().add(V(0, 8, 0));
	const stageAll = (t: number, set: SetName) => {
		for (const a of all) {
			reset(a);
			a.root.scale.setScalar(baseScale.get(a)!);
		}
		for (const p of props) p.visible = false;
		tableSq.visible = false;
		for (const p of puffs) p.update(0);
		beam.m.opacity = 0;
		knit.visible = false;
		kota.face.visible = true;
		if (set === 'puncak') return stagePuncak(t);
		if (t >= T_FB && t < T_LONE) return stageChildhood(t);
		if (t >= T_SAD && t < T_LOST) return stageSad(t);
		if (t < T_UP) return stageVillage(t);
		return stageEnd(t);
	};

	/** Si Pelambai on the hill top (scale 5) */
	const pelOnHill = (t: number, mode: 'wave' | 'stare' | 'call' | 'reach', k = 1) => {
		pel.root.scale.setScalar(5);
		place(pel, PEL_HILL, -Math.PI / 2);
		breathe(pel, t, 4);
		if (mode === 'wave') wave(pel, t, k, 0, 1.1);
		else if (mode === 'call') beckon(pel, t, k);
		else if (mode === 'reach') {
			pel.arms[1].rotation.x = -1.25 * k;
			pel.arms[1].rotation.z = 0.25 * k;
			pel.head.rotation.x = 0.12 * k;
		}
		pelEyes(t, 0, mode === 'reach' ? 0.8 : 0, 0);
	};

	const stageVillage = (t: number) => {
		hide(kid, ibu);
		// ---- Si Pelambai ----
		const stare = t >= W('N004', 2) && t < 16.4;
		if (t < T_CALL) pelOnHill(t, stare ? 'stare' : 'wave', stare ? 1 - seg(t, W('N004', 2), W('N004', 2) + 0.35) : 1);
		else pelOnHill(t, 'call', seg(t, T_CALL, T_CALL + 0.35));
		// ---- crowd: walk in, look, wave ----
		const walking = t >= T_WALK && t < T_LOOK;
		const rtScene = t >= T_RT && t < T_REX;
		const morning = t >= T_MORN;
		const watchNenek = morning && t >= 33.0;
		const waving = (t < T_WALK || (t >= T_LOOK + 0.5 && t < T_RT) || (t >= T_MORN && t < 33.0)) && !(t >= T_VANISH + 0.1 && t < 17.4);
		const shocked = t >= T_VANISH + 0.1 && t < 17.4;
		const people: [Actor, THREE.Vector3][] = [
			[rex, REX0],
			[pakrt, PAKRT0],
			[pakpos, PAKPOS0],
			[k1, KEMBAR0[0]],
			[k2, KEMBAR0[1]],
			[guru, BUGURU0],
			[man, MAN0],
			...crowd.map((c, i) => [c, CROWD0[i]] as [Actor, THREE.Vector3]),
		];
		people.forEach(([a, spot], i) => {
			if (walking) {
				walkTo(a, spot.clone().add(WALK_IN), spot, t, T_WALK + (i % 4) * 0.05, T_LOOK - 0.15 + (i % 3) * 0.03);
				faceOf(a, t, { mouth: 'flat' });
				return;
			}
			const look = watchNenek ? NEN_STAND : hillLook;
			place(a, spot, faceTo(spot, look) + Math.sin(i * 2.3) * 0.08);
			breathe(a, t, i * 1.7);
			if (t >= T_LOOK && t < T_LOOK + 0.6) a.head.rotation.y = (1 - seg(t, T_LOOK, T_LOOK + 0.45)) * (i % 2 ? 0.5 : -0.5);
			if (waving) wave(a, t, t < T_WALK || t >= T_MORN ? 1 : t < 17.4 ? seg(t, T_LOOK + 0.5, T_LOOK + 0.8) : seg(t, 17.4, 17.7), i * 0.9);
			const f: Partial<Face> = shocked ? SHOCK : watchNenek ? WORRY : t >= T_DAYS && t < T_RT ? { mouth: 'flat', browTilt: 0.2 } : { mouth: 'smile' };
			faceOf(a, t, f);
		});
		// ---- the man who doesn't wave ----
		if (!walking) {
			reset(man);
			place(man, MAN0, faceTo(MAN0, hillLook));
			breathe(man, t, 2);
			if (t < T_VANISH + 0.4) {
				armsCrossed(man, 1);
				faceOf(man, t, t < T_VANISH - 0.4 ? { mouth: 'frown', browTilt: -0.15 } : SHOCK);
			}
			if (t >= T_VANISH) {
				vanish(man, t, T_VANISH, puffs[0]);
				if (t >= 15.5) man.root.visible = false;
			}
		}
		if (t >= T_VANISH + 0.32) gMan.visible = true;
		// ---- N006: Pak Pos, the twins, Bu Guru vanish ----
		if (t >= T_DAYS - 0.6) {
			missing.forEach((a, i) => {
				if (t < T_DAYS + 0.45) vanish(a, t, T_DAYS + 0.05 + i * 0.08, puffs[1 + i]);
				else a.root.visible = false;
			});
		}
		if (t >= T_DAYS + 0.7) for (const g of [gPos, bag, gK1, gK2, ball, gGuru, book]) g.visible = true;
		// ---- Nenek on her bench (back to the hill) ----
		const nenekStands = t >= T_STAND[0];
		if (!nenekStands) {
			place(nenek, NEN_SIT, -Math.PI / 2);
			sit(nenek, BENCH_SEAT);
			breathe(nenek, t, 1, 0.6);
			knit.visible = true;
			nenek.arms[0].rotation.x = nenek.arms[1].rotation.x = -0.75 + Math.sin(t * 8) * 0.04;
			nenek.arms[0].rotation.z = 0.18;
			nenek.arms[1].rotation.z = -0.18;
			nenek.head.rotation.x = 0.22;
			let nf: Partial<Face> = { mouth: 'smile', lookY: 0.4 };
			if (rtScene) {
				nf = { mouth: 'flat', browTilt: 0.2, lookY: 0.3 };
				nenek.head.rotation.y = 0.25 * seg(t, 26.6, 27.0);
			}
			if (t >= T_REX && t < T_MORN) {
				// she keeps knitting, eyes down: she won't look at him
				nenek.head.rotation.x = 0.28;
				nf = { mouth: 'frown', browTilt: 0.35, lookY: 0.2, pupil: 0.8 };
				knit.visible = true;
			}
			if (morning) nf = { mouth: 'flat', browTilt: 0.15, lookY: 0.1 };
			faceOf(nenek, t, nf);
		} else {
			const k = seg(t, T_STAND[0], T_STAND[1]);
			place(nenek, NEN_SIT.clone().lerp(NEN_STAND, k), -Math.PI / 2);
			if (k < 1) {
				sit(nenek, BENCH_SEAT, 1 - k);
				F.air.add(nenek);
			}
			breathe(nenek, t, 1);
			// the turn: via north (side-on to the cameras), slow
			const tk = seg(t, T_TURN[0], T_TURN[1]);
			nenek.root.rotation.y = -Math.PI / 2 - Math.PI * tk;
			faceOf(nenek, t, t < T_TURN[0] ? { mouth: 'flat', browTilt: 0.2 } : t < 36.9 ? { mouth: 'o', open: 0.4, pupil: 0.7, brow: 1 } : { mouth: 'o', open: 0.5, pupil: 0.6, brow: 1, browTilt: -0.05 });
		}
		// ---- Pak RT blames Nenek ----
		if (rtScene) {
			const prt = V(-8.4, 0, 0.9);
			place(pakrt, prt, faceTo(prt, NEN_SIT));
			breathe(pakrt, t, 3);
			point(pakrt, seg(t, T_RT + 0.15, T_RT + 0.4), t);
			pakrt.body.position.y += jolt(t, W('P001', 4), 0.5) * 0.06;
			faceOf(pakrt, t, { mouth: 'yell', open: 0.6, brow: 1, browTilt: -0.3 });
			// angry neighbours behind him
			const ang: THREE.Vector3[] = [V(-6.6, 0, -1.6), V(-6.4, 0, 2.6), V(-5.8, 0, 0.6)];
			[crowd[1], crowd[2], crowd[7]].forEach((a, i) => {
				reset(a);
				place(a, ang[i], faceTo(ang[i], NEN_SIT));
				breathe(a, t, i);
				if (i === 1) armsCrossed(a, 1);
				faceOf(a, t, { mouth: 'frown', browTilt: -0.25 });
			});
		}
		// ---- Rexlox ----
		if (t >= T_REX && t < T_MORN) {
			reset(rex);
			place(rex, REX_BEG, faceTo(REX_BEG, NEN_SIT));
			breathe(rex, t, 0);
			const k = seg(t, T_REX + 0.1, T_REX + 0.4);
			rex.arms[0].rotation.x = rex.arms[1].rotation.x = -0.7 * k;
			rex.arms[0].rotation.z = 0.35 * k;
			rex.arms[1].rotation.z = -0.35 * k;
			rex.head.rotation.z = 0.08 * k;
			faceOf(rex, t, { mouth: 'frown', browTilt: 0.4, brow: 1, pupil: 0.85, sweat: 0.4 });
		} else if (morning) {
			reset(rex);
			place(rex, REX_MORN, faceTo(REX_MORN, t < T_TURN[1] ? NEN_STAND : hillLook));
			breathe(rex, t, 0);
			faceOf(rex, t, t < T_TURN[0] ? WORRY : SHOCK);
		} else if (t < T_RT) {
			if (shocked) faceOf(rex, t, SHOCK);
			else if (t >= 0 && t < T_WALK) faceOf(rex, t, { mouth: 'grin', open: 0.4, browTilt: 0.3, sweat: 0.6 });
		}
		if (rtScene) {
			// everyone else: at their spots, not waving
			reset(rex);
			place(rex, REX0, faceTo(REX0, NEN_SIT));
			breathe(rex, t, 0);
			faceOf(rex, t, WORRY);
		}
	};

	const stagePuncak = (t: number) => {
		hide(kid, ibu, ...crowd, pakrt);
		pel.root.scale.setScalar(2.2);
		const setPel = (mode: 'tray' | 'rock' | 'hold') => {
			if (mode === 'tray') {
				place(pel, PEL_TABLE, 0);
				breathe(pel, t, 4, 0.6);
				tray.visible = true;
				pel.arms[0].rotation.x = pel.arms[1].rotation.x = -1.05;
				pel.arms[0].rotation.z = -0.18;
				pel.arms[1].rotation.z = 0.18;
				pelEyes(t, 0, 0, 0);
				F.held.add(tray);
			} else {
				place(pel, PEL_ROCK, 0);
				sit(pel, 1.2);
				breathe(pel, t, 4, 0.5);
				pel.head.rotation.x = mode === 'rock' ? 0.38 : 0.2;
				pel.arms[0].rotation.x = pel.arms[1].rotation.x = -0.25;
				if (mode === 'hold') {
					pel.arms[1].rotation.x = -0.95;
					pel.arms[1].rotation.z = -0.12;
				}
				const calm = seg(t, 62.3, 62.9);
				pelEyes(t, 0, mode === 'rock' ? 1 : 1 - calm, mode === 'rock' ? 0 : 0);
			}
		};
		if (t < T_FB) {
			// N008: up into the fog, everyone is baking bread with him
			for (const g of [ovenBread]) g.visible = t >= 43.8;
			for (const [a, p] of [
				[pakpos, PUN.pakpos],
				[k1, PUN.k1],
				[k2, PUN.k2],
				[guru, PUN.guru],
				[man, PUN.man],
			] as [Actor, THREE.Vector3][]) {
				place(a, p, faceTo(p, P(0, 0, -2.4)) + (a === pakpos ? 0.6 : 0));
				breathe(a, t, all.indexOf(a));
				a.body.position.y += Math.abs(Math.sin(t * 5 + all.indexOf(a))) * 0.02;
				if (a === k1 || a === k2) waveBoth(a, t, seg(t, 43.4, 43.8), all.indexOf(a));
				faceOf(a, t, HAPPY);
			}
			setPel('tray');
			const arrived = walkTo(nenek, UP_FROM.nenek, UP_TO.nenek, t, T_UP, 43.1, 1.3);
			walkTo(rex, UP_FROM.rex, UP_TO.rex, t, T_UP, 43.1, 1.3);
			if (arrived) {
				nenek.root.rotation.y = faceTo(UP_TO.nenek, P(0, 0, -3)) * seg(t, 43.1, 43.6) + faceTo(UP_FROM.nenek, UP_TO.nenek) * (1 - seg(t, 43.1, 43.6));
				rex.root.rotation.y = faceTo(UP_TO.rex, P(0, 0, -3)) * seg(t, 43.1, 43.6) + faceTo(UP_FROM.rex, UP_TO.rex) * (1 - seg(t, 43.1, 43.6));
				breathe(nenek, t, 1);
				breathe(rex, t, 0);
			}
			rex.head.rotation.y += t < 43.1 ? Math.sin(t * 1.7) * 0.35 : 0;
			faceOf(nenek, t, t < 43.2 ? { mouth: 'flat', lookX: 0.2 } : { mouth: 'grin', open: 0.5, eyes: 'smile' });
			faceOf(rex, t, t < 43.2 ? WORRY : { mouth: 'o', open: 0.9, pupil: 0.5, brow: 1 });
			return;
		}
		if (t < T_SAD) {
			// N010 a: he was only lonely
			hide(rex, nenek, ...missing, man);
			setPel('rock');
			return;
		}
		if (t < T_MEET) {
			// N010 c: lost in the fog
			hide(rex, nenek);
			setPel('rock');
			for (const [a, p, s, ry] of [
				[pakpos, PUN_LOST.pakpos, 0, LOST_RY.pakpos],
				[k1, PUN_LOST.k1, 1, LOST_RY.k1],
				[k2, PUN_LOST.k2, 2, LOST_RY.k2],
				[guru, PUN_LOST.guru, 3, LOST_RY.guru],
				[man, PUN_LOST.man, 4, LOST_RY.man],
			] as [Actor, THREE.Vector3, number, number][]) {
				place(a, p, ry + (a === man ? 0 : Math.sin(t * 0.5 + s) * 0.4));
				breathe(a, t, s);
				lookAround(a, t, s * 1.7);
				faceOf(a, t, WORRY);
			}
			return;
		}
		// E002: Nenek and Si Pelambai
		setPel('hold');
		F.contacts.push([pel, nenek]);
		const np = P(0.8, 0, -3.7);
		place(nenek, np, Math.PI);
		breathe(nenek, t, 1);
		nenek.arms[0].rotation.x = nenek.arms[1].rotation.x = -1.6;
		nenek.head.rotation.x = -0.25;
		faceOf(nenek, t, { mouth: 'smile', browTilt: 0.35, eyes: t > 62.6 ? 'smile' : 'open' });
		place(rex, PUN_MEET.rex, faceTo(PUN_MEET.rex, PEL_ROCK));
		breathe(rex, t, 0);
		faceOf(rex, t, { mouth: 'smile', browTilt: 0.2 });
		for (const [a, p] of [
			[pakpos, PUN_MEET.pakpos],
			[k1, PUN_MEET.k1],
			[k2, PUN_MEET.k2],
			[guru, PUN_MEET.guru],
			[man, PUN_MEET.man],
		] as [Actor, THREE.Vector3][]) {
			place(a, p, faceTo(p, PEL_ROCK));
			breathe(a, t, all.indexOf(a));
			faceOf(a, t, { mouth: 'smile' });
		}
	};

	const stageChildhood = (t: number) => {
		hide(rex, nenek, pakrt, ...missing, man, ...crowd);
		pel.root.scale.setScalar(2.2);
		place(pel, PEL_FB, faceTo(PEL_FB, KID_FB));
		breathe(pel, t, 4);
		wave(pel, t, 1, 0, 1);
		pelEyes(t, 0, t > 50.9 ? 0.6 : 0, 0);
		// little Nenek
		const turn = seg(t, 50.0, 50.6);
		place(kid, KID_FB, faceTo(KID_FB, PEL_FB) - turn * Math.PI); // turns via the camera side
		breathe(kid, t, 1);
		if (t < 48.8) {
			waveBoth(kid, t, 1, 0);
			kid.body.position.y += Math.abs(Math.sin(t * 9)) * 0.03;
			F.air.add(kid);
		}
		if (t >= 50.6) kid.head.rotation.x = 0.3;
		faceOf(kid, t, t < 48.8 ? HAPPY : t < 50.0 ? { mouth: 'o', open: 0.5, browTilt: 0.3 } : { mouth: 'frown', browTilt: 0.45, eyes: t > 51.9 ? 'smile' : 'open', lookY: 0.4 });
		// her mother forbids it
		if (t >= 48.8) {
			place(ibu, IBU_FB, faceTo(IBU_FB, KID_FB));
			breathe(ibu, t, 2);
			ibu.arms[1].rotation.x = -1.7;
			ibu.arms[1].rotation.z = Math.sin(t * 8) * 0.12;
			faceOf(ibu, t, { mouth: 'flat', browTilt: -0.3, brow: 1 });
		} else ibu.root.visible = false;
	};

	const stageSad = (t: number) => {
		hide(kid, ibu, nenek, ...missing, pakrt, crowd[5], crowd[6]); // (memory shot: only the man matters)
		pelOnHill(t, t < 56.0 ? 'wave' : 'reach', t < 56.0 ? 1 : seg(t, 56.0, 56.35));
		[rex, pakrt, ...crowd].forEach((a, i) => {
			if (!a.root.visible) return;
			const spot = a === rex ? REX0 : a === pakrt ? PAKRT0 : CROWD0[i - 2];
			place(a, spot, faceTo(spot, hillLook) + Math.sin(i * 2.3) * 0.08);
			breathe(a, t, i * 1.7);
			wave(a, t, 1, i * 0.9);
			faceOf(a, t, { mouth: 'smile' });
		});
		// the man: not waving, sad; then lifted in soft light
		place(man, MAN0, faceTo(MAN0, hillLook));
		breathe(man, t, 2);
		man.arms[0].rotation.z = -0.05;
		man.head.rotation.x = 0.3;
		if (t >= T_LIFT) {
			const k = seg(t, T_LIFT + 0.1, T_LOST);
			man.root.position.y = k * 3.2;
			man.arms[0].rotation.z = -0.5 * k;
			man.arms[1].rotation.z = 0.5 * k;
			man.head.rotation.x = 0.3 - 0.6 * k;
			beam.m.opacity = 0.42 * seg(t, T_LIFT, T_LIFT + 0.3);
			F.air.add(man);
		}
		faceOf(man, t, t < T_LIFT ? { mouth: 'frown', browTilt: 0.4, lookY: 0.4 } : { mouth: 'o', open: 0.6, pupil: 0.6, brow: 1 });
	};

	const stageEnd = (t: number) => {
		hide(kid, ibu);
		pel.root.scale.setScalar(2.2);
		if (t < T_EAT) {
			// back in the square, Pak RT apologises
			place(pel, PEL_SQ, -Math.PI / 2);
			breathe(pel, t, 4);
			pelEyes(t, 0, 0, 0);
			const pairs: [Actor, THREE.Vector3, THREE.Vector3][] = [
				[pakpos, BACK.pakpos, BACK.nenek],
				[k1, BACK.k1, BACK.nenek],
				[k2, BACK.k2, BACK.nenek],
				[guru, BACK.guru, BACK.nenek],
				[man, BACK.man, BACK.nenek],
			];
			for (const [a, p, l] of pairs) {
				place(a, p, faceTo(p, l));
				breathe(a, t, all.indexOf(a));
				faceOf(a, t, { mouth: 'smile' });
			}
			crowd.forEach((a, i) => {
				const p = BACK_CROWD[i];
				place(a, p, faceTo(p, BACK.nenek));
				breathe(a, t, i);
				faceOf(a, t, t < 64.0 ? SHOCK : { mouth: 'smile' });
			});
			place(nenek, BACK.nenek, faceTo(BACK.nenek, BACK.pakrt));
			breathe(nenek, t, 1);
			if (t >= 65.4) nenek.head.rotation.x = Math.sin((t - 65.4) * 7) * 0.12 * (1 - seg(t, 66.2, 66.6));
			faceOf(nenek, t, { mouth: 'smile', eyes: t >= 65.4 ? 'smile' : 'open' });
			place(pakrt, BACK.pakrt, faceTo(BACK.pakrt, BACK.nenek));
			breathe(pakrt, t, 3);
			const bow = seg(t, 64.2, 64.5) * (1 - seg(t, 65.3, 65.7));
			pakrt.body.rotation.x = 0.35 * bow;
			pakrt.arms[1].rotation.z = 2.7 * seg(t, 65.4, 65.7); // scratches his head
			pakrt.arms[1].rotation.x = -0.3 * seg(t, 65.4, 65.7);
			faceOf(pakrt, t, { mouth: 'grin', open: 0.3, browTilt: 0.35, sweat: 0.6 });
			place(rex, BACK.rex, faceTo(BACK.rex, PEL_SQ));
			breathe(rex, t, 0);
			if (t >= 66.1) waveBoth(rex, t, seg(t, 66.1, 66.4), 0.4);
			faceOf(rex, t, HAPPY);
			return;
		}
		// breakfast at the long table
		tableSq.visible = true;
		place(pel, PEL_EAT, -Math.PI / 2);
		breathe(pel, t, 4);
		if (t < PANEL_AT) {
			cupPel.visible = true;
			pel.arms[1].rotation.x = -1.05 + Math.sin(t * 1.3) * 0.05;
			F.held.add(cupPel);
		} else wave(pel, t, seg(t, PANEL_AT, PANEL_AT + 0.4), 0, 1);
		pelEyes(t, seg(t, T_SMILE, T_SMILE + 0.35), 0, 0);
		const byName: Record<string, Actor> = { rex, k1, k2, man, nenek, pakrt, pakpos, guru, c0: crowd[0], c1: crowd[1] };
		if (t >= FINAL_AT) {
			// the end: standing behind the table, waving at the camera
			const kw = seg(t, PANEL_AT, PANEL_AT + 0.4);
			FIN.forEach(([n, p], i) => {
				const a = byName[n];
				place(a, p, faceTo(p, CAM_END));
				breathe(a, t, i);
				waveCam(a, t, kw, i * 0.8);
				faceOf(a, t, HAPPY);
			});
			crowd.slice(2).forEach((a, i) => {
				const p = FIN_BACK[i];
				place(a, p, faceTo(p, CAM_END));
				breathe(a, t, i + 3);
				waveCam(a, t, kw, i);
				faceOf(a, t, { mouth: 'grin', open: 0.4 });
			});
			return;
		}
		Object.entries(EAT).forEach(([n, p], i) => {
			const a = byName[n];
			const facing = a === crowd[1] ? faceTo(p, TABLE_SQ) : p.z > 0.5 ? Math.PI : p.z < -0.5 ? 0 : Math.PI / 2;
			place(a, p, facing);
			breathe(a, t, i);
			const bi = [rex, k1, k2, nenek, pakpos, guru].indexOf(a);
			if (bi >= 0) {
				eatBread[bi].visible = true;
				F.held.add(eatBread[bi]);
				const bite = 0.5 + 0.5 * Math.sin(t * 2.2 + i);
				a.arms[1].rotation.x = -1.15 - bite * 0.45;
			}
			a.body.position.y += Math.abs(Math.sin(t * 3 + i)) * 0.015;
			faceOf(a, t, a === nenek && t > 70 ? HAPPY : { mouth: 'grin', open: 0.45, eyes: (t + i) % 4 < 1.4 ? 'smile' : 'open' });
		});
		crowd.slice(2).forEach((a, i) => {
			const p = EAT_BACK[i];
			place(a, p, faceTo(p, TABLE_SQ));
			breathe(a, t, i + 3);
			faceOf(a, t, { mouth: 'grin', open: 0.4 });
		});
	};

	// ---------- cameras ----------
	const _h = new THREE.Vector3();
	/** world centre of a face (head group + 0.45 × scale) */
	const headOf = (a: Actor) => {
		a.root.updateMatrixWorld(true);
		return a.head.getWorldPosition(_h).clone().add(V(0, 0.45 * a.root.scale.y, 0));
	};
	/** camera in front of an actor's face: d = distance, ang = yaw offset from facing, up = height offset */
	const faceCam = (a: Actor, d: number, ang: number, up: number, fov: number, lookY = 0, ap = 0.006, minD = 4.4): Cam => {
		const h = headOf(a);
		if (a === rex) lookY += 0.15;
		d = Math.max(d * 1.45, a === nenek ? Math.max(minD, 4.4) : minD);
		const ry = a.root.rotation.y + ang;
		const pos = h.clone().add(V(Math.sin(ry) * d, up, Math.cos(ry) * d));
		const look = h.clone().add(V(0, lookY, 0));
		return { pos, look, fov, ap, focus: pos.distanceTo(h) };
	};
	const drift = (c: Cam, u: number, push: number) => {
		const dir = c.look.clone().sub(c.pos);
		c.pos.addScaledVector(dir, push * u);
		if (c.focus) c.focus *= 1 - push * u;
		return c;
	};
	const fixed = (p: THREE.Vector3, l: THREE.Vector3, fov: number, ap = 0.002, focus?: number): Cam => ({ pos: p.clone(), look: l.clone(), fov, ap, focus: focus ?? p.distanceTo(l) });
	const mv = (a: THREE.Vector3, b: THREE.Vector3, u: number) => a.clone().lerp(b, ease(u));
	const pelHead = () => headOf(pel);
	const pelBody = () => {
		pel.root.updateMatrixWorld(true);
		return pel.torso.getWorldPosition(new THREE.Vector3());
	};
	const gloveW = () => {
		pel.root.updateMatrixWorld(true);
		return pel.gloves[1].getWorldPosition(new THREE.Vector3());
	};
	/** long lens from the square onto the giant on the hill */
	const tele = (from: THREE.Vector3, look: THREE.Vector3, fov: number): Cam => ({ pos: from.clone(), look: look.clone(), fov, ap: 0.0004, focus: from.distanceTo(look) });
	const insertAt = (p: THREE.Vector3, off: THREE.Vector3, u: number, fov = 36) => {
		const pos = p.clone().add(off.clone().multiplyScalar(1 - 0.18 * ease(u)));
		return { ...fixed(pos, p.clone().add(V(0, 0.08, 0)), fov, 0.008), insert: true };
	};
	const clockFace = () => {
		kota.clock.updateMatrixWorld(true);
		return kota.face.getWorldPosition(new THREE.Vector3());
	};
	const clockN = () => V(Math.sin(kota.clock.rotation.y), 0, Math.cos(kota.clock.rotation.y));

	type Shot = { at: number; set: SetName; cam: (t: number, u: number) => Cam };
	const SH: Shot[] = [];
	const shot = (at: number, set: SetName, cam: (t: number, u: number) => Cam) => SH.push({ at, set, cam });
	const K = 'kota' as const;
	const Q = 'puncak' as const;

	// --- N001 hook ---
	shot(0.0, K, (_t, u) => fixed(mv(V(-9, 6.8, 6.2), V(-7.8, 6.4, 5.4), u), V(30, 8.5, -1), 42, 0.0015));
	shot(1.15, K, (_t, u) => tele(mv(V(4, 4.2, 5.5), V(4.6, 4.2, 5.3), u), pelBody(), 15));
	shot(2.3, K, (_t, u) => drift(faceCam(rex, 2.6, 0.35, 0.05, 38, -0.05), u, 0.1));
	shot(3.2, K, (_t, u) => fixed(mv(V(5.6, 1.2, -0.4), V(5.3, 1.3, -0.3), u), V(1.5, 2.2, 1.2), 44, 0.003));
	// --- N002 ---
	shot(4.1, K, (_t, u) => {
		const c = clockFace();
		const n = clockN();
		return { ...fixed(c.clone().addScaledVector(n, 2.6 - u * 0.5).add(V(0.25, -0.15, 0)), c, 34, 0.006), insert: true };
	});
	shot(5.2, K, (_t, u) => fixed(mv(V(11, 4.5, 8), V(10.2, 4.3, 7.6), u), V(-3, 1.2, -3), 46, 0.002));
	shot(6.3, K, (_t, u) => {
		const h = headOf(rex);
		return fixed(mv(V(5.2, 1.4, -0.6), V(5.0, 1.4, -0.55), u), h.clone().add(V(0, -0.35, 0)), 40, 0.005);
	});
	shot(7.0, K, (_t, u) => fixed(mv(V(5.0, 1.9, 0.0), V(4.7, 1.9, 0.1), u), V(1.5, 1.8, 1.2), 40, 0.004));
	// --- N003 ---
	shot(8.0, K, (_t, u) => fixed(mv(V(1.0, 3.2, -10.5), V(1.8, 3.3, -10.3), u), V(HILL_TOP.x, 15, 2), 30, 0.001));
	shot(9.0, K, (_t, u) => tele(V(6, 1.8, 4), pelBody(), lerp(15, 13.5, ease(u))));
	shot(10.0, K, (_t, u) => tele(V(6, 1.8, 4), pelHead(), lerp(8.2, 7.6, ease(u))));
	shot(11.1, K, (_t, u) => tele(V(6.5, 1.8, 3.6), pelHead().lerp(gloveW(), 0.5), lerp(13.5, 12.5, ease(u))));
	shot(12.0, K, (_t, u) => fixed(mv(V(2.0, 2.4, -11.0), V(2.5, 2.4, -10.9), u), V(2, 2.2, 2), 44, 0.002));
	// --- N004 ---
	shot(12.9, K, (_t, u) => drift(faceCam(man, 2.8, 1.3, 0.05, 40, -0.05), u, 0.1));
	shot(13.9, K, (_t, u) => tele(V(6, 1.8, 4), pelHead(), lerp(8.4, 7.4, ease(u))));
	shot(14.6, K, (_t, u) => fixed(mv(MAN0.clone().add(V(3.4, 3.0, 3.4)), MAN0.clone().add(V(3.2, 2.95, 3.2)), u), MAN0.clone().add(V(0, 0.9, 0)), 42, 0.004));
	shot(15.5, K, (_t, u) => insertAt(gMan.position, V(1.2, 0.75, 0.7), u));
	shot(16.6, K, (_t, u) => drift(faceCam(rex, 2.6, 0.6, 0.05, 38, -0.05), u, 0.1));
	// --- N005 ---
	shot(17.4, K, (_t, u) => fixed(mv(V(12.5, 7, -9), V(11.6, 6.6, -8.6), u), V(-1, 1, 1.5), 46, 0.0015));
	shot(18.5, K, (_t, u) => fixed(mv(V(-10.0, 2.0, 6.6), V(-10.2, 1.9, 5.8), u), V(-11.1, 1.3, 0), 40, 0.004));
	shot(19.5, K, (_t, u) => drift(faceCam(nenek, 3.0, -0.45, 0.1, 40, -0.3), u, 0.08));
	shot(20.5, K, (_t, u) => fixed(mv(V(-13.5, 1.9, 6.0), V(-13.3, 1.9, 5.8), u), V(-10.4, 1.9, 0), 46, 0.002));
	shot(21.6, K, (_t, u) => {
		nenek.root.updateMatrixWorld(true);
		const c = knit.getWorldPosition(new THREE.Vector3());
		return { ...fixed(c.clone().add(V(-1.3 + u * 0.2, 0.55, 0.45)), c, 36, 0.008), insert: true };
	});
	// --- N006 ---
	shot(22.4, K, (_t, u) => tele(V(6, 1.8, 4), pelBody(), lerp(14, 12.5, ease(u))));
	shot(T_DAYS, K, (_t, u) => fixed(mv(V(7, 9, 11), V(6.4, 8.6, 10.4), u), V(3, 0.5, 2.5), 50, 0.0015));
	shot(23.85, K, (_t, u) => insertAt(PAKPOS0.clone().add(V(0.1, 0, -0.1)), V(1.1, 0.8, 0.9), u, 40));
	shot(24.45, K, (_t, u) => insertAt(KEMBAR0[0].clone().lerp(KEMBAR0[1], 0.5), V(1.2, 0.9, -1.0), u, 42));
	shot(25.05, K, (_t, u) => insertAt(BUGURU0.clone().add(V(0.1, 0, 0.1)), V(1.1, 0.8, -0.8), u, 40));
	// --- P001 ---
	shot(T_RT, K, (_t, u) => drift(faceCam(pakrt, 2.8, -0.5, 0.05, 40, -0.05), u, 0.08));
	shot(26.9, K, (_t, u) => fixed(mv(V(-9.75, 2.6, 9.8), V(-9.8, 2.6, 9.3), u), V(-9.75, 1.5, 0.4), 44, 0.003));
	shot(27.9, K, (_t, u) => drift(faceCam(pakrt, 2.5, -0.3, 0.1, 38, -0.05), u, 0.1));
	shot(28.8, K, (_t, u) => fixed(mv(V(-13.2, 2.4, -2.6), V(-13.0, 2.4, -2.4), u), V(-7.6, 1.9, 1.2), 40, 0.003));
	// --- R001 ---
	shot(T_REX, K, (_t, u) => drift(faceCam(rex, 2.6, 0.9, 0.05, 38, -0.05), u, 0.08));
	shot(30.6, K, (_t, u) => drift(faceCam(nenek, 2.9, -0.9, 0.0, 40, -0.3), u, 0.08));
	shot(31.5, K, (_t, u) => fixed(mv(V(-12.0, 2.6, -7.5), V(-12.1, 2.55, -7.1), u), V(-12.3, 1.5, 0.5), 46, 0.004));
	// --- N007 (next morning) ---
	shot(T_MORN, K, (_t, u) => {
		const c = clockFace();
		const n = clockN();
		return { ...fixed(c.clone().addScaledVector(n, 2.2 - u * 0.4).add(V(-0.5, 0.35, 0.3)), c, 34, 0.006), insert: true };
	});
	shot(33.2, K, (_t, u) => fixed(mv(V(-8.6, 2.3, -2.2), V(-8.3, 2.3, -2.0), u), V(-2.5, 2.0, 0.5), 44, 0.003));
	shot(33.9, K, (_t, u) => fixed(mv(V(-11.4, 1.9, 5.4), V(-11.4, 2.0, 5.0), u), V(-11.4, 1.9, 0), 42, 0.004));
	shot(34.85, K, (_t, u) => fixed(mv(V(-12.0, 2.4, -4.8), V(-11.9, 2.45, -4.4), u), V(-11.75, 2.3, 0), 40, 0.005));
	shot(35.9, K, (_t, u) => fixed(mv(V(-6.5, 2.4, -3.5), V(-6.8, 2.4, -3.2), u), V(-11, 1.8, 0.4), 46, 0.002));
	// --- E001 ---
	shot(36.9, K, (_t, u) => drift(faceCam(nenek, 2.8, 0.2, 0.05, 40, -0.05), u, 0.08));
	shot(37.9, K, (_t, u) => tele(V(-8.5, 2.6, 0.5), pelBody(), lerp(13, 12, ease(u))));
	shot(38.9, K, (_t, u) => drift(faceCam(nenek, 2.6, -0.25, 0.05, 38, -0.05), u, 0.1));
	shot(39.6, K, (_t, u) => tele(V(-8.5, 2.6, 0.5), pelHead().lerp(gloveW(), 0.5), lerp(11.5, 10.5, ease(u))));
	// --- N008 (puncak) ---
	shot(T_UP, Q, (_t, u) => fixed(mv(P(2.0, 2.2, 6.5), P(1.6, 2.2, 6.3), u), P(-7.5, 1.6, 3.2), 48, 0.002));
	shot(41.5, Q, (_t, u) => drift(faceCam(rex, 2.6, 0.45, 0.05, 40, -0.05), u, 0.05));
	shot(42.4, Q, (_t, u) => fixed(mv(P(4.6, 3.0, 7.0), P(4.2, 3.0, 6.4), u), P(0.4, 2.6, -2.4), 44, 0.002));
	shot(43.2, Q, (_t, u) => fixed(mv(P(2.0, 3.2, 7.5), P(1.7, 3.15, 7.1), u), P(0.6, 1.8, -1.0), 50, 0.0015));
	shot(44.1, Q, (_t, u) => {
		const c = ovenBread.position;
		return { ...fixed(c.clone().add(V(0.0, 1.1, 1.05 - u * 0.12)), c.clone().add(V(0.2, 0.05, 0)), 40, 0.006), insert: true };
	});
	shot(44.9, Q, (_t, u) => fixed(mv(P(1.2, 3.6, 9.0), P(1.0, 3.6, 8.4), u), P(0.4, 2.4, -4.2), 46, 0.002));
	// --- N009 (childhood, warm) ---
	shot(T_FB, K, (_t, u) => drift(faceCam(kid, 2.0, 0.0, 1.0, 42, -0.1, 0.006, 3.0), u, 0.08)); // as he saw her
	shot(46.9, K, (_t, u) => fixed(mv(V(8.0, 1.2, 4.5), V(8.2, 1.25, 4.3), u), V(11.5, 4.4, -1.0), 44, 0.002));
	shot(47.9, K, (_t, u) => drift(faceCam(kid, 2.0, 0.3, 0.05, 40, -0.05, 0.006, 3.0), u, 0.08));
	shot(48.8, K, (_t, u) => fixed(mv(V(8.6, 2.2, 6.6), V(8.3, 2.2, 6.2), u), V(5.8, 1.3, 2.0), 42, 0.003));
	shot(49.9, K, (_t, u) => fixed(mv(V(7.6, 1.2, 5.1), V(7.5, 1.2, 4.8), u), V(6, 1.1, 1.5), 40, 0.004));
	shot(50.9, K, (_t, u) => fixed(mv(V(-3, 2.0, -6.2), V(-2.5, 2.0, -5.8), u), V(11.5, 4.4, -1), 40, 0.001));
	shot(51.9, K, (_t, u) => drift(faceCam(kid, 2.0, -0.3, 0.1, 40, -0.1, 0.006, 3.0), u, 0.08));
	// --- N010 ---
	shot(T_LONE, Q, (_t, u) => fixed(mv(P(5.0, 2.8, 4.6), P(4.5, 2.75, 4.2), u), P(0, 2.4, -6), 44, 0.0015));
	shot(54.0, Q, (_t, u) => fixed(mv(P(2.6, 4.0, 1.6), P(2.4, 4.0, 1.2), u), pelHead(), 36, 0.004));
	shot(T_SAD, K, (_t, u) => tele(mv(HILL_TOP.clone().add(V(-6, 9, 1)), HILL_TOP.clone().add(V(-6.4, 8.8, 1.2)), u), V(5.6, 1.8, -1.6), 13));
	shot(56.0, K, (_t, u) => tele(V(6, 1.8, 4.5), pelHead().lerp(gloveW(), 0.5), lerp(13, 12, ease(u))));
	shot(T_LIFT, K, (_t, u) => fixed(mv(V(10.5, 1.8, 0.6), V(10.2, 1.9, 0.5), u), headOf(man).add(V(0, 0.2, 0)), 46, 0.002));
	shot(T_LOST, Q, (_t, u) => drift(faceCam(man, 3.0, 0.3, 0.1, 40, -0.05), u, 0.06));
	shot(59.0, Q, (_t, u) => fixed(mv(P(0.5, 8.0, 13.0), P(0.5, 7.8, 12.4), u), P(0, 1.0, 0.0), 46, 0.002));
	// --- E002 ---
	shot(T_MEET, Q, (_t, u) => fixed(mv(P(10.0, 3.6, -4.9), P(9.6, 3.55, -4.9), u), P(0, 2.6, -4.9), 40, 0.003));
	shot(61.3, Q, (_t, u) => drift(faceCam(rex, 2.6, 0.5, 0.05, 40, -0.05), u, 0.06)); // Rexlox watches them, moved
	shot(62.3, Q, (_t, u) => fixed(mv(P(4.5, 3.8, 1.2), P(4.3, 3.8, 0.9), u), pelHead(), 30, 0.004));
	// --- P002 (back in the square) ---
	shot(T_BACK, K, (_t, u) => fixed(mv(V(12, 6.5, 12), V(11.3, 6.2, 11.4), u), V(1, 1.5, 0), 46, 0.0015));
	shot(64.3, K, (_t, u) => drift(faceCam(pakrt, 2.8, 1.0, 0.05, 40, -0.1), u, 0.08));
	shot(65.3, K, (_t, u) => drift(faceCam(nenek, 2.8, -1.0, 0.05, 40, -0.05), u, 0.08));
	shot(66.1, K, (_t, u) => drift(faceCam(rex, 2.6, 0.3, 0.05, 38, -0.05), u, 0.1));
	// --- N011 breakfast ---
	shot(T_EAT, K, (_t, u) => fixed(mv(V(0.8, 5.0, -11.0), V(0.7, 4.8, -10.4), u), V(0.8, 1.3, 1.0), 50, 0.0015));
	shot(67.9, K, (_t, u) => fixed(mv(V(0.8, 2.4, -4.6), V(0.9, 2.4, -4.3), u), V(0.8, 2.1, 1.45), 44, 0.003));
	shot(68.93, K, (_t, u) => fixed(mv(V(2.6, 3.2, -5.6), V(2.9, 3.25, -5.3), u), V(8.4, 3.6, 0), 44, 0.003));
	shot(69.9, K, (_t, u) => fixed(mv(V(3.6, 4.4, -5.4), V(3.8, 4.4, -5.1), u), pelHead(), 34, 0.003));
	shot(70.9, K, (_t, u) => {
		const h = pelHead();
		return fixed(h.clone().add(V(-5.0 + u * 0.3, 0.05, 0.25)), h, 40, 0.004);
	});
	// --- N012 (comments panel) ---
	shot(72.1, K, (_t, u) => fixed(mv(V(-1.1, 2.4, -9.6), V(-1.1, 2.4, -9.0), u), V(-1.1, 2.6, 2.0), 50, 0.0015));
	shot(73.4, K, (_t, u) => {
		const h = pelHead();
		return fixed(h.clone().add(V(-10.6 + u * 0.4, 0, -2.6)), h.clone().add(V(0, 0.8, 0)), 40, 0.003);
	});
	shot(74.4, K, (_t, u) => fixed(mv(V(-1.1, 2.0, -5.5), V(-1.1, 2.0, -5.2), u), V(-1.1, 2.9, 2.0), 46, 0.004));

	// ---------- per-frame apply ----------
	const apply = (t: number): FrameInfo => {
		let id = 0;
		for (let i = 0; i < SH.length; i++) if (t >= SH[i].at) id = i;
		const sh = SH[id];
		const t1 = SH[id + 1]?.at ?? DURATION;
		const u = cl((t - sh.at) / Math.max(0.01, t1 - sh.at));
		const warm = t >= T_FB && t < T_LONE ? 1 : 0;
		const fog = sh.set === 'puncak' ? (t >= T_LOST && t < T_MEET ? 1 : 0.55) : 0;
		const flash = Math.max(0, ...FLASHES.map((x) => 1 - Math.abs(t - x) / 0.2));
		F = { cam: null as unknown as Cam, shot: id, set: sh.set, warm, fog, contacts: [], air: new Set(), held: new Set([knit]), flash };
		kota.g.visible = sh.set === 'kota';
		pun.g.visible = sh.set === 'puncak';
		kota.update(t);
		pun.update(t, fog);
		stageAll(t, sh.set);
		scene.updateMatrixWorld(true);
		F.cam = sh.cam(t, u);
		return F;
	};
	return { apply, shots: SH, all, story, counters, scene, L, props, named: { rex, nenek, pakrt, pel, man, kid } };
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
	const fogKota = new THREE.Fog(0xd8e6f2, 70, 260);
	const fogTop = new THREE.Fog(0xe6ecf2, 13, 46);
	const fogLost = new THREE.Fog(0xe9eef3, 5, 24);
	const render = (t: number) => {
		const f = D.apply(t);
		const c = f.cam;
		camera.position.copy(c.pos);
		camera.up.set(0, 1, 0);
		camera.lookAt(c.look);
		camera.fov = c.fov ?? 40;
		camera.updateProjectionMatrix();
		const L = D.L;
		const far = c.pos.distanceTo(c.look) > 20;
		L.aim(camera.position, far ? c.look : c.look, far ? 26 : c.pos.distanceTo(c.look) > 9 ? 22 : 10);
		const top = f.set === 'puncak';
		scene.fog = top ? (f.fog > 0.9 ? fogLost : fogTop) : fogKota;
		scene.background = new THREE.Color(top ? 0xdfe7ee : 0x9cc8f0);
		L.sun.color.set(top ? 0xfff6ea : 0xfff0d6);
		L.sun.intensity = top ? 1.6 : 2.8;
		L.hemi.color.set(0xd6e8ff);
		L.hemi.intensity = top ? 1.5 : 1.2;
		L.fill.intensity = top ? 0.5 : 0.35;
		renderer.toneMappingExposure = top ? 1.08 : 1.0;
		post.lens(c.focus ?? c.pos.distanceTo(c.look), c.ap ?? 0.004);
		const fadeIn = t < 0.2 ? t / 0.2 : 1;
		const fadeOut = t > DURATION - 0.3 ? Math.max(0, (DURATION - t) / 0.3) : 1;
		post.look(t, f.warm ? 0.7 : 0.45, fadeIn * fadeOut, f.warm);
		post.composer.render();
	};
	const dispose = () => renderer.dispose();
	return { render, dispose };
}
