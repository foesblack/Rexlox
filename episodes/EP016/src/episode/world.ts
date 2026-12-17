/**
 * EP016 "Bagaimana Jika NENEK Jadi Pemilik ROBLOX?!" — direction (3D style).
 * Script LOCKED (naskah.txt). All timing comes from src/data/utterances.json
 * (ElevenLabs word alignment, assembled locally) = public/narasi.srt.
 *
 * Home (Nenek buys Roblox on the laptop with her arisan savings) → white flash
 * into the Roblox world "SERVER NENEK" (stage, crowd): day 1 the 8 o'clock
 * rule, day 2 knitted sweaters, day 3 Robux pocket money + dance, day 4 the
 * hacker who simply hadn't eaten (rendang), night: 8 o'clock, everyone to bed.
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
import { type Actor, FACE, type Face, SPECS, type Spec, breathe, buildR6, jolt, starTex, stripesTex, walkCycle } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { HOME, buildHome } from '../three/sets';
import { STAGE, buildCoin, buildGlitch, buildKnitting, buildLaptop, buildMoneyFan, buildPlaza, buildRendang, buildSack, buildSweaterProp, buildTin, buildYarnBall, sweaterTex } from '../three/plaza';
import { ease, makeRng, mat, rbox } from '../three/util';

type Utt = { id: string; start: number; end: number; text: string; words: [string, number, number][] };
const UL = UTT as unknown as Utt[];
const UT: Record<string, Utt> = Object.fromEntries(UL.map((u) => [u.id, u]));
const S = (id: string) => UT[id].start;
const E = (id: string) => UT[id].end;
/** start of word i (0-based) of an utterance */
const W = (id: string, i: number) => UT[id].words[Math.min(i, UT[id].words.length - 1)][1];

/** = narasi.mp3 length (72.33 s), video ends with the narration (no end screen) */
export const DURATION = 72.3;
/** white flash: home → Roblox world */
export const FLASH_AT = 8.1;
/** comments panel (Episode.tsx draws it at y 60..800; cameras keep faces below it) */
export const PANEL_AT = 68.6;
/** "HARI n" title / alert banner (Hud.tsx draws it inside HUD_RECT; visual-check keeps faces out) */
export const HUD_RECT = { x0: 80, x1: 1060, y0: 100, y1: 410 };
export const hudAt = (t: number): { text: string; good: boolean; pulse: number; start?: number; end?: number } | null => {
	const days: [string, string][] = [
		['N002', 'HARI 1'],
		['N003', 'HARI 2'],
		['N004', 'HARI 3'],
		['N007', 'HARI 4'],
	];
	for (const [id, text] of days) {
		// the official DayTitle (SCENE_STYLE §0.5): letters pop in, underline draws, hold, pop out
		const a = W(id, 0) - 0.05;
		const b = id === 'N007' ? Math.min(a + 1.6, W('N007', 4) - 0.05) : a + 1.6;
		if (t >= a && t < b) return { text, good: true, pulse: 0, start: a, end: b };
	}
	if (t >= W('N007', 4) && t < E('N007') - 0.05) return { text: 'SERVER DISERANG!', good: false, pulse: Math.max(0, 1 - Math.abs(t - W('N007', 5)) / 0.4) };
	return null;
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (t: number, a: number, b: number) => ease(cl((t - a) / (b - a)));

export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov?: number; ap?: number; focus?: number; insert?: boolean };
type SetName = 'home' | 'plaza';
export type FrameInfo = {
	cam: Cam;
	shot: number;
	set: SetName;
	red: number;
	night: number;
	contacts: [Actor, Actor][];
	air: Set<Actor>;
	held: Set<THREE.Object3D>;
	flash: number;
};

/** floor is flat everywhere (plaza baseplate y = 0; the stage is a set object) */
export const floorAt = (_x: number, _z: number) => 0;

// ---- phase boundaries (= cuts) ----
const P1 = FLASH_AT; // day 1 in the world
const P2 = 15.3; // day 2
const P3 = 25.8; // day 3
const P4 = 42.1; // day 4 (hacker)
const P5 = 61.0; // night
const COIN_RAIN = [27.9, 31.4];
const STAGE_Y = STAGE.h;

/** where the crowd stands on days 1–3 and at night (facing the stage, -z) */
const CROWD: [number, number][] = (
	[
		[-3.6, -3.3],
		[3.6, -3.1],
		[-1.5, -1.5],
		[2.3, -1.0],
		[-4.7, -0.5],
		[4.8, 0.0],
		[0.3, 0.6],
		[-2.9, 1.4],
		[3.0, 1.9],
		[-0.9, 2.7],
		[5.4, 3.0],
		[-5.3, 3.0],
	] as [number, number][]
).map(([x, z]) => [x * 1.2, z * 1.2 + 3.2] as [number, number]);
/** day 4: the crowd stands mid-plaza looking at the hacker (+z), then runs out to the sides */
const CROWD4: [number, number][] = [
	// lanes: every runner keeps its own straight lane (≥ 2.2 apart), right-hand lanes pass clear of the block
	[-6.0, -6.39],
	[3.2, -4.85],
	[-5.2, -2.06],
	[3.0, 1.39],
	[-3.6, -4.74],
	[5.4, 4.28],
	[-3.0, -0.36],
	[-5.0, 2.42],
	[2.6, 5.82],
	[-2.8, 4.12],
	[5.2, -6.6],
	[-5.4, 7.06],
];
const REX1 = V(0.9, 0, -0.9); // day 1/3/night spot (faces the stage)
const REX2 = V(0.6, 0, -3.9); // day 2 spot, right under Nenek
const NEN_STAGE = V(0, STAGE_Y, -7.0);
const NEN_EDGE = V(0.15, STAGE_Y, -5.85);
const REX4 = V(1.8, 0, -1.4); // day 4 start
const REX4_HIDE = V(5.4, 0, -2.2); // beside the hiding block, away from the hacker
const NEN4 = V(-1.2, 0, 0.0);
const NEN4_STOP = V(-0.35, 0, 4.0);
const HACK = V(0.0, 0, 6.2);

export function buildDirector(scene: THREE.Scene) {
	const plaza = buildPlaza(scene);
	const home = buildHome(scene);
	const L = daylight(scene);
	// the two stools would stand inside the actors: this episode uses the table only
	home.g.children.forEach((o) => {
		if (Math.abs(o.position.y - 0.57) < 0.02 || Math.abs(o.position.y - 0.27) < 0.02) if (Math.abs(o.position.z + 0.25) < 0.02) o.visible = false;
	});

	home.g.children.forEach((o) => {
		if ((o as THREE.Mesh).geometry?.type === 'SphereGeometry') o.visible = false;
	});

	// ---------- cast ----------
	const all: Actor[] = [];
	const counters = new Map<Actor, { sprite: THREE.Sprite }>(); // no floating numbers in this episode (validator API)
	const mk = (a: Actor) => {
		scene.add(a.root);
		all.push(a);
		const sp = new THREE.Sprite();
		sp.visible = false;
		counters.set(a, { sprite: sp });
		return a;
	};
	const rex = mk(buildRexActor());
	const nenek = mk(buildR6(SPECS.nenek));
	const hacker = mk(
		buildR6({ skin: 0x3c3c4a, top: 0x2a2a36, sleeve: 1, pants: 0x1c1c24, shoes: 0x141418, hair: 'bald', hairColor: 0x000000, faceStyle: 'classic', head: 'cyl' }),
	);
	// hacker: no face decal, a hood and two glowing eyes
	hacker.head.children.forEach((c) => c.userData.face && (c.visible = false));
	const hoodM = mat(0x2a2a36, { roughness: 0.8 });
	// red rim light behind the hacker (separates the dark figure from the sky)
	const hackRim = new THREE.PointLight(0xff4030, 0, 9, 1.2);
	hackRim.position.set(0, 3.4, -1.6);
	hacker.root.add(hackRim);
	for (const [w, h, d, x, y, z] of [
		[1.16, 0.16, 1.1, 0, 1.0, -0.02],
		[0.12, 0.9, 1.06, -0.56, 0.52, -0.02],
		[0.12, 0.9, 1.06, 0.56, 0.52, -0.02],
		[1.16, 0.95, 0.12, 0, 0.5, -0.55],
	] as const) {
		const p = rbox(w, h, d, 0.04, hoodM);
		p.position.set(x, y, z);
		hacker.head.add(p);
	}
	const eyeM = new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff1010, emissiveIntensity: 2.2 });
	const eyes: THREE.Mesh[] = [];
	for (const s of [-1, 1]) {
		const e = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.09), eyeM);
		e.position.set(s * 0.18, 0.5, 0.468);
		hacker.head.add(e);
		eyes.push(e);
	}
	const smileM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.2, transparent: true, opacity: 0 });
	const smile = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 16, Math.PI), smileM);
	smile.rotation.z = Math.PI;
	smile.position.set(0, 0.3, 0.47);
	hacker.head.add(smile);

	const CROWD_SPECS: Spec[] = [
		SPECS.warga1,
		{ skin: 0xffdbac, top: 0xf4f4f4, topTex: stripesTex('#f4f4f4', '#202024'), sleeve: 0.45, pants: 0x3d5a8c, shoes: 0xf2f2f2, hair: 'bacon', hairColor: 0x6b4026, faceStyle: 'classic' },
		SPECS.warga2,
		{ skin: 0xf5cd30, top: 0x1f6fd1, sleeve: 0, pants: 0x4cad3a, shoes: 0x4cad3a, hair: 'bald', hairColor: 0x000000, faceStyle: 'classic' },
		SPECS.warga3,
		{ skin: 0xf2c08a, top: 0xffb703, topTex: starTex('#ffb703', '#ffffff'), sleeve: 0.45, pants: 0x264653, shoes: 0xf2f2f2, hair: 'kid', hairColor: 0xd9622b },
		SPECS.warga4,
		{ skin: 0xffe6d6, top: 0xff9cc9, sleeve: 0.45, pants: 0xffe6d6, skirt: { color: 0xff6fae, cover: 0.55 }, shoes: 0xff5fa2, hair: 'pony', hairColor: 0x3a2418, lashes: true, blush: true, brow: '#4a2a1a' },
		{ skin: 0x8d5524, top: 0x4fbf5a, sleeve: 0.45, pants: 0x2b2b33, shoes: 0xf2f2f2, hair: 'cap', capColor: 0xe8443a, hairColor: 0x111111, faceStyle: 'classic', head: 'box' },
		{ skin: 0xf8d038, top: 0xb46ae8, sleeve: 0.45, pants: 0x333344, shoes: 0x222222, hair: 'short', hairColor: 0x5a3a20, head: 'box' },
		{ skin: 0xe0ac69, top: 0xe8443a, sleeve: 0.45, pants: 0x3a4a7a, shoes: 0xf2f2f2, hair: 'kid', hairColor: 0x1a1414 },
		{ skin: 0xffdbac, top: 0x3b8de8, sleeve: 0.45, pants: 0x222228, shoes: 0x3b8de8, hair: 'cap', capColor: 0x222228, hairColor: 0x6b4026, faceStyle: 'classic' },
	];
	const crowd = CROWD_SPECS.map((s) => mk(buildR6(s)));
	const story = new Set<Actor>([rex, nenek, hacker]);

	// sweaters (day 2): swap the top + sleeve materials, keep the originals
	const SW = [sweaterTex('#d84a5a', '#ffffff'), sweaterTex('#3f8a5a', '#ffffff'), sweaterTex('#3b6fd8', '#ffe27a'), sweaterTex('#e89a2a', '#ffffff')].map((t) => mat(0xffffff, { map: t, roughness: 0.95 }));
	const orig = new Map<Actor, { torso: THREE.Material[]; sleeves: THREE.Material[] }>();
	crowd.forEach((a, i) => {
		const tm = (a.torso as THREE.Mesh).material as THREE.Material[];
		orig.set(a, { torso: tm.slice(), sleeves: a.arms.map((p) => (p.children[0] as THREE.Mesh).material as THREE.Material) });
		a.root.userData.sw = SW[i % SW.length];
	});
	const wearSweater = (a: Actor, on: boolean) => {
		const o = orig.get(a)!;
		const m = a.root.userData.sw as THREE.Material;
		(a.torso as THREE.Mesh).material = on ? [m, m, m, m, m, m] : o.torso;
		a.arms.forEach((p, i) => ((p.children[0] as THREE.Mesh).material = on ? m : o.sleeves[i]));
	};

	// ---------- props ----------
	const props: THREE.Object3D[] = [];
	const addProp = <T extends THREE.Object3D>(o: T) => {
		props.push(o);
		return o;
	};
	const laptop = buildLaptop();
	addProp(laptop.g);
	scene.add(laptop.g);
	laptop.g.position.set(HOME.x + 0.6, 1.06, -0.3);
	laptop.g.rotation.y = 1.5;
	const tin = addProp(buildTin());
	scene.add(tin);
	tin.position.set(HOME.x - 0.15, 1.06, -0.05);
	const fan = addProp(buildMoneyFan());
	nenek.arms[1].add(fan);
	const knit = addProp(buildKnitting());
	nenek.body.add(knit);
	knit.position.set(0, 1.12, 0.62);
	const yarn = addProp(buildYarnBall());
	scene.add(yarn);
	yarn.position.set(1.1, STAGE_Y, -6.5);
	const sweater = addProp(buildSweaterProp());
	nenek.body.add(sweater);
	sweater.position.set(0, 2.3, 0.78);
	const sack = addProp(buildSack());
	scene.add(sack);
	sack.position.set(2.1, STAGE_Y, -7.4);
	const nCoin = addProp(new THREE.Group());
	nCoin.add(buildCoin(1.1));
	nenek.arms[1].add(nCoin);
	nCoin.position.set(0, -0.95, 0.05);
	const rCoin = addProp(new THREE.Group());
	rCoin.add(buildCoin(1.1));
	rex.arms[1].add(rCoin);
	rCoin.position.set(0, -0.98, 0.05);
	const rendang = buildRendang();
	addProp(rendang.g);
	nenek.body.add(rendang.g);
	rendang.g.position.set(0, 1.2, 0.85);
	const glitch = buildGlitch();
	scene.add(glitch.g);
	// coins raining on day 3 (decor: falling, never touch anyone)
	const rain: THREE.Mesh[] = [];
	{
		const rng = makeRng(333);
		for (let i = 0; i < 46; i++) {
			const c = buildCoin(0.9);
			c.userData = { decor: true, x: -6 + rng() * 12, z: -4.5 + rng() * 9.5, t0: COIN_RAIN[0] + rng() * 2.6, v: 3 + rng() * 1.5, s: 2 + rng() * 3 };
			c.visible = false;
			scene.add(c);
			rain.push(c);
		}
	}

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
	};
	const place = (a: Actor, p: THREE.Vector3, ry: number) => {
		a.root.position.copy(p);
		a.root.rotation.y = ry;
	};
	const faceTo = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(to.x - from.x, to.z - from.z);
	/** arms up and out (cheer), k 0..1 */
	const armsUp = (a: Actor, k: number, wob = 0) => {
		a.arms[0].rotation.z = -(2.5 + wob) * k;
		a.arms[1].rotation.z = (2.5 - wob) * k;
	};
	const dance = (a: Actor, t: number, seed: number, k = 1) => {
		const ph = t * 2 * Math.PI * 1.7 + seed;
		a.body.position.y += Math.abs(Math.sin(ph)) * 0.14 * k;
		a.body.rotation.y += Math.sin(ph * 0.5) * 0.25 * k;
		a.head.rotation.z += Math.sin(ph * 0.5 + 1) * 0.12 * k;
		a.arms[0].rotation.z = -(2.15 + Math.sin(ph) * 0.5) * k;
		a.arms[1].rotation.z = (2.15 - Math.sin(ph) * 0.5) * k;
		a.legs[0].rotation.x = Math.sin(ph) * 0.18 * k;
		a.legs[1].rotation.x = -Math.sin(ph) * 0.18 * k;
	};
	const slump = (a: Actor, k: number) => {
		a.head.rotation.x += 0.32 * k;
		a.arms[0].rotation.z += 0.05 * k;
		a.arms[1].rotation.z -= 0.05 * k;
		a.body.rotation.x += 0.06 * k;
	};
	/** mouth opening while the actor speaks its utterances */
	const LINES = new Map<Actor, string[]>([
		[rex, UL.filter((u) => u.id.startsWith('R')).map((u) => u.id)],
		[nenek, UL.filter((u) => u.id.startsWith('E')).map((u) => u.id)],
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
		// blink every ~3 s (offset per actor)
		const off = all.indexOf(a) * 0.73;
		const bp = (t + off) % 3.1;
		if (bp < 0.12 && e.eyes === 'open') e.blink = Math.max(e.blink, 1 - Math.abs(bp - 0.06) / 0.06);
		const o = talk(a, t);
		if (o > 0) {
			if (e.mouth === 'smile' || e.mouth === 'flat' || e.mouth === 'frown') e.mouth = e.mouth === 'smile' ? 'grin' : 'o';
			e.open = o;
		}
		a.setFace(e);
	};

	// ---------- blocking (absolute time: continuity across cuts) ----------
	let F: FrameInfo;
	const stageAll = (t: number) => {
		for (const a of all) reset(a);
		for (const p of [fan, knit, yarn, sweater, sack, nCoin, rCoin, rendang.g, tin]) p.visible = false;
		laptop.g.visible = t < P1;
		plaza.block.visible = t >= P4 && t < P5;
		for (const c of rain) c.visible = false;
		for (const a of crowd) wearSweater(a, t >= 17.4 && t < P3);

		if (t < P1) return stageHome(t);
		plaza.setClock(t < 11.0 ? 10 : t < P2 ? lerp(10, 8, seg(t, 11.05, 11.45)) : t < P5 ? 10 + (t - P2) * 0.02 : 8);
		if (t < P4) stageDays(t);
		else if (t < P5) stageHacker(t);
		else stageNight(t);
	};

	const stageHome = (t: number) => {
		for (const a of crowd) a.root.visible = false;
		hacker.root.visible = false;
		tin.visible = true;
		laptop.setScreen(t < 5.9 ? 0 : t < 6.9 ? 1 : 2);
		// Nenek at the end of the table, turned to the laptop
		const np = V(HOME.x + 1.85, 0, -0.3);
		place(nenek, np, -1.5);
		breathe(nenek, t, 1);
		if (t >= 4.6 && t < 5.7) {
			// raises the arisan money
			fan.visible = true;
			const k = seg(t, 4.65, 5.0) * (1 - seg(t, 5.45, 5.7));
			nenek.arms[1].rotation.x = -2.3 * k;
			fan.position.set(0, -0.92, 0.06);
			fan.rotation.set(2.3 * k, 0, 0);
		}
		if (t >= 5.7) {
			// taps the laptop (the buy click)
			const k = seg(t, 5.75, 6.0);
			nenek.arms[1].rotation.x = -0.75 * k + Math.sin(Math.max(0, t - 6.0) * 9) * 0.05 * k;
			nenek.body.rotation.y = -0.1 * k;
		}
		const nf: Partial<Face> = t < 3.6 ? { mouth: 'grin', open: 0.35 } : t < 4.6 ? { mouth: 'smile' } : { mouth: 'grin', open: 0.5, eyes: t > 4.8 && t < 5.5 ? 'smile' : 'open' };
		if (t > 1.15 && t < 1.55) nf.eyes = 'smile'; // a wink-like squint on "NENEK"
		faceOf(nenek, t, nf);
		// Rexlox at the other end, watching
		const rp = V(HOME.x - 0.1, 0, -1.8);
		place(rex, rp, 0.55);
		breathe(rex, t, 0);
		const shock = seg(t, 2.65, 2.85);
		rex.head.rotation.x -= 0.08 * shock;
		const rf: Partial<Face> = t < 2.6 ? { mouth: 'smile', lookX: 0.4 } : t < 4.6 ? { mouth: 'o', open: 0.8, pupil: 0.55, brow: 1, browTilt: 0.15, lookX: 0.2 } : { mouth: 'o', open: 1, pupil: 0.45, brow: 1, browTilt: 0.2, sweat: seg(t, 6.5, 7.2) };
		faceOf(rex, t, rf);
		if (t > 6.4) {
			rex.arms[0].rotation.z = -0.5 * seg(t, 6.45, 6.7);
			rex.arms[1].rotation.z = 0.5 * seg(t, 6.45, 6.7);
		}
	};

	const crowdIdle = (t: number, spots: [number, number][], look: THREE.Vector3, f: Partial<Face> = {}) => {
		crowd.forEach((a, i) => {
			const p = V(spots[i][0], 0, spots[i][1]);
			place(a, p, faceTo(p, look) + Math.sin(i * 2.3) * 0.12);
			breathe(a, t, i * 1.7);
			a.head.rotation.y = Math.sin(t * 0.7 + i) * 0.12;
			faceOf(a, t, f);
		});
	};

	const stageDays = (t: number) => {
		hacker.root.visible = false;
		const stageLook = V(0, 2.4, -7);
		// ---- crowd ----
		if (t < P2) {
			const shocked = t >= W('E001', 5) - 0.1;
			crowdIdle(t, CROWD, stageLook, shocked ? { mouth: 'o', open: 0.7, pupil: 0.6, brow: 1, browTilt: 0.15 } : { mouth: 'smile' });
			if (shocked)
				crowd.forEach((a, i) => {
					const j = jolt(t, W('E001', 5) + i * 0.03, 0.5);
					a.body.position.y += j * 0.05;
					F.air.add(a);
				});
		} else if (t < P3) {
			crowdIdle(t, CROWD, stageLook, t >= 17.4 ? { mouth: 'flat', lookY: -0.5, browTilt: 0.12 } : { mouth: 'smile' });
			// looking down at the new sweater
			if (t >= 17.4) crowd.forEach((a) => (a.head.rotation.x += 0.25));
		} else {
			const happy: Partial<Face> = { mouth: 'grin', open: 0.6, eyes: t >= COIN_RAIN[0] ? 'smile' : 'open' };
			crowdIdle(t, CROWD, stageLook, happy);
			if (t >= COIN_RAIN[0] + 0.9 && t < COIN_RAIN[1]) crowd.forEach((a, i) => armsUp(a, seg(t, COIN_RAIN[0] + 0.9, COIN_RAIN[0] + 1.2), Math.sin(t * 5 + i) * 0.25));
			if (t >= COIN_RAIN[1] && t < 38.9) crowd.forEach((a, i) => (dance(a, t, i * 0.9, seg(t, COIN_RAIN[1], COIN_RAIN[1] + 0.3)), F.air.add(a)));
		}
		// coins falling
		if (t >= COIN_RAIN[0] - 0.1 && t < COIN_RAIN[1] + 0.1)
			for (const c of rain) {
				const d = c.userData;
				const y = 9.5 - (t - d.t0) * d.v;
				c.visible = t >= d.t0 && y > 0.3;
				c.position.set(d.x, y, d.z);
				c.rotation.set(t * d.s, t * d.s * 0.7, 0);
			}

		// ---- Nenek ----
		if (t < P2) {
			place(nenek, NEN_STAGE, 0);
			breathe(nenek, t, 1);
			const pt = seg(t, W('E001', 4), W('E001', 5)) * (1 - seg(t, 12.0, 12.3));
			nenek.arms[1].rotation.x = -1.45 * pt;
			nenek.arms[1].rotation.z = -0.15 * pt;
			if (t >= 13.2) {
				// hands on hips, slow head shake
				const k = seg(t, 13.2, 13.5);
				nenek.arms[0].rotation.z = -0.55 * k;
				nenek.arms[1].rotation.z = 0.55 * k;
				nenek.head.rotation.y = Math.sin((t - 13.2) * 5) * 0.18 * k;
			}
			faceOf(nenek, t, t < 13.2 ? { mouth: 'flat', brow: 1, browTilt: -0.15 } : { mouth: 'smile', browTilt: -0.05 });
		} else if (t < 19.4) {
			place(nenek, NEN_STAGE, 0);
			breathe(nenek, t, 1, 0.5);
			knit.visible = yarn.visible = true;
			const kk = Math.sin(t * 7) * 0.12;
			nenek.arms[0].rotation.x = -0.95 + kk;
			nenek.arms[1].rotation.x = -0.95 - kk;
			nenek.arms[0].rotation.z = 0.28;
			nenek.arms[1].rotation.z = -0.28;
			nenek.head.rotation.x = 0.18;
			faceOf(nenek, t, { mouth: 'smile', lookY: -0.6, eyes: 'smile' });
		} else if (t < P3) {
			place(nenek, NEN_EDGE, faceTo(NEN_EDGE, REX2) * 0.6);
			breathe(nenek, t, 1, 0.6);
			sweater.visible = true;
			const up = t < 24.7 ? 1 : 1 - seg(t, 24.7, 25.0) * 0.4;
			nenek.arms[0].rotation.x = -1.95 * up;
			nenek.arms[1].rotation.x = -1.95 * up;
			sweater.position.set(0, 2.3 - (1 - up) * 0.5, 0.78);
			faceOf(nenek, t, { mouth: 'smile', eyes: t >= 24.7 ? 'smile' : 'open', browTilt: 0.12 });
			if (t >= 24.7) nenek.head.rotation.z = 0.1 * seg(t, 24.7, 25.0);
		} else {
			place(nenek, NEN_STAGE, 0);
			breathe(nenek, t, 1);
			sack.visible = true;
			if (t >= 26.9 && t < COIN_RAIN[1]) {
				// tossing coins from the sack, again and again
				nCoin.visible = ((t - 26.9) * 1.6) % 1 < 0.55;
				const s = (t - 26.9) * 1.6 * Math.PI * 2;
				nenek.arms[1].rotation.x = -1.3 - Math.sin(s) * 0.9;
				nCoin.rotation.x = -nenek.arms[1].rotation.x;
			}
			if (t >= 33.3 && t < 38.9) {
				dance(nenek, t, 2.0, seg(t, 33.3, 33.6) * 0.8);
				F.air.add(nenek);
			}
			if (t >= 38.9 && t < 41.0) {
				// holds a coin out to the viewer
				nCoin.visible = true;
				const k = seg(t, 38.95, 39.3);
				nenek.arms[1].rotation.x = -1.45 * k;
				nCoin.rotation.x = 1.45 * k;
			}
			if (t >= 41.0) {
				const k = seg(t, 41.0, 41.3);
				nenek.arms[1].rotation.z = 2.4 * k + Math.sin((t - 41) * 9) * 0.25 * k;
			}
			faceOf(nenek, t, { mouth: 'grin', open: 0.5, eyes: (t >= 29.8 && t < 30.6) || (t >= 37.7 && t < 38.9) ? 'smile' : 'open' });
		}

		// ---- Rexlox ----
		if (t < P2) {
			place(rex, REX1, Math.PI + 0.05);
			breathe(rex, t, 0);
			const yell = t >= W('R001', 0) - 0.05;
			if (yell) {
				const j = jolt(t, W('R001', 0) - 0.05, 0.5);
				rex.body.position.y += j * 0.05;
				F.air.add(rex);
			}
			if (t >= 14.2) {
				const k = seg(t, 14.2, 14.5);
				rex.arms[0].rotation.z = -0.95 * k;
				rex.arms[1].rotation.z = 0.95 * k;
				rex.arms[0].rotation.x = -0.45 * k;
				rex.arms[1].rotation.x = -0.45 * k;
			}
			faceOf(rex, t, t < W('E001', 5) ? { mouth: 'smile' } : !yell ? { mouth: 'o', open: 0.7, pupil: 0.55, brow: 1, browTilt: 0.18 } : { mouth: 'yell', open: 0.7, brow: 1, browTilt: 0.25, pupil: 0.6 });
		} else if (t < P3) {
			place(rex, t < 19.4 ? REX1 : REX2, Math.PI + 0.1);
			breathe(rex, t, 0);
			if (t >= 23.8) {
				const k = seg(t, 23.8, 24.1);
				rex.arms[0].rotation.z = -0.95 * k;
				rex.arms[1].rotation.z = 0.95 * k;
				rex.arms[0].rotation.x = -0.4 * k;
				rex.arms[1].rotation.x = -0.4 * k;
			}
			faceOf(rex, t, t < 19.4 ? { mouth: 'flat', lookY: 0.2 } : t < S('R002') ? { mouth: 'flat', browTilt: 0.1 } : { mouth: 'frown', brow: 1, browTilt: -0.2 });
		} else {
			place(rex, REX1, Math.PI + 0.05);
			breathe(rex, t, 0);
			if (t >= 30.6 && t < COIN_RAIN[1]) {
				rCoin.visible = true;
				const k = seg(t, 30.6, 30.85);
				rex.arms[1].rotation.x = -2.6 * k;
				rCoin.rotation.x = 2.6 * k;
			}
			if (t >= 34.3 && t < 36.6) (dance(rex, t, 0.6, seg(t, 34.3, 34.6)), F.air.add(rex));
			if (t >= 36.6 && t < 38.9) {
				armsUp(rex, seg(t, 36.6, 36.85), Math.sin(t * 6) * 0.2);
				rex.body.position.y += Math.abs(Math.sin((t - 36.6) * 7)) * 0.12;
				F.air.add(rex);
			}
			faceOf(rex, t, t < COIN_RAIN[0] ? { mouth: 'o', open: 0.6, pupil: 0.7 } : { mouth: 'grin', open: 0.8, eyes: t >= 36.6 && t < 38.9 ? 'smile' : 'open' });
		}
	};

	const stageHacker = (t: number) => {
		const freeze = t >= W('N009', 0);
		const sorry = t >= W('N010', 5);
		const back = t >= 59.8; // everyone plays together again
		// glitch cubes around the hacker
		glitch.g.position.copy(HACK);
		glitch.update(t, t < 42.3 ? 0 : t < 43.2 ? seg(t, 42.3, 43.0) : freeze ? (1 - seg(t, W('N009', 0), W('N009', 2) + 0.3)) * 0.6 + (sorry ? -0.6 : 0) : 1);
		if (sorry) glitch.update(t, 0);

		// ---- crowd ----
		if (!back) {
			crowd.forEach((a, i) => {
				const p0 = V(CROWD4[i][0], 0, CROWD4[i][1]);
				const run0 = 45.8;
				if (t < run0) {
					place(a, p0, faceTo(p0, HACK));
					breathe(a, t, i);
					faceOf(a, t, t < 43.2 ? { mouth: 'flat', lookY: 0.3 } : { mouth: 'o', open: 0.8, pupil: 0.5, brow: 1, browTilt: 0.2 });
					if (t >= 43.2) {
						a.body.position.y += jolt(t, 43.25 + i * 0.03, 0.5) * 0.05;
						F.air.add(a);
					}
				} else {
					// run away from the hacker, out to the side, then off the plaza
					const side = p0.x >= 0 ? 1 : -1;
					const dir = V(side * 0.97, 0, 0.25).normalize();
					const d = (t - run0) * 5.2;
					const p = p0.clone().addScaledVector(dir, d);
					place(a, p, Math.atan2(dir.x, dir.z));
					walkCycle(a, t, seg(t, run0, run0 + 0.2), 2.6, 0.95);
					F.air.add(a);
					a.arms[0].rotation.z = -0.5;
					a.arms[1].rotation.z = 0.5;
					faceOf(a, t, { mouth: 'yell', open: 0.9, pupil: 0.45, brow: 1, browTilt: 0.25 });
					if (Math.abs(p.x) > 9.4) a.root.visible = false;
				}
			});
		} else {
			crowdIdle(t, CROWD, HACK, { mouth: 'grin', open: 0.6, eyes: 'smile' });
			crowd.forEach((a, i) => (dance(a, t, i * 0.9, seg(t, 59.8, 60.0)), F.air.add(a)));
		}

		// ---- hacker ----
		hacker.root.visible = t >= 43.2;
		const hp = back ? V(-1.8, 0, -0.9) : HACK;
		place(hacker, hp, back ? Math.PI : Math.PI);
		breathe(hacker, t, 3);
		eyeM.color.set(sorry ? 0xffffff : 0xff2020);
		eyeM.emissive.set(sorry ? 0xffffff : 0xff1010);
		eyeM.emissiveIntensity = sorry ? 1.0 : freeze ? 1.2 : 2.2 + Math.sin(t * 6) * 0.4;
		for (const e of eyes) e.scale.set(1, sorry ? 1.5 : 1, 1);
		smileM.opacity = sorry ? 1 : 0;
		hackRim.intensity = sorry ? 0 : 14;
		if (!back) {
			if (t < 51.7) {
				// both hands raised, casting the glitch
				const k = seg(t, 44.2, 44.5);
				hacker.arms[0].rotation.x = -2.0 * k;
				hacker.arms[1].rotation.x = -2.0 * k;
				hacker.arms[0].rotation.z = -0.35 * k;
				hacker.arms[1].rotation.z = 0.35 * k;
			} else if (t < W('N009', 3)) {
				// freezes, hands slowly drop
				const k = 1 - seg(t, 51.75, 52.4);
				hacker.arms[0].rotation.x = -2.0 * k;
				hacker.arms[1].rotation.x = -2.0 * k;
			} else if (!sorry) {
				// hungry: holds the belly, head down
				const k = seg(t, W('N009', 3), W('N009', 3) + 0.3);
				hacker.arms[0].rotation.x = -0.75 * k;
				hacker.arms[1].rotation.x = -0.75 * k;
				hacker.arms[0].rotation.z = 0.3 * k;
				hacker.arms[1].rotation.z = -0.3 * k;
				hacker.head.rotation.x = 0.3 * k;
			} else {
				// bows: sorry
				const k = seg(t, W('N010', 5), W('N010', 5) + 0.35) * (1 - seg(t, 59.3, 59.6));
				hacker.head.rotation.x = 0.45 * k;
				hacker.body.rotation.x = 0.12 * k;
				F.air.add(hacker);
			}
		} else {
			dance(hacker, t, 1.3, seg(t, 59.8, 60.0));
			F.air.add(hacker);
		}

		// ---- Nenek ----
		if (t < 49.2) {
			place(nenek, NEN4, faceTo(NEN4, HACK));
			breathe(nenek, t, 1);
			faceOf(nenek, t, { mouth: 'flat', browTilt: 0.05 });
		} else if (!back) {
			const k = cl((t - 49.25) / 1.75);
			const p = NEN4.clone().lerp(NEN4_STOP, ease(k) * 0.15 + k * 0.85);
			place(nenek, p, faceTo(NEN4, HACK));
			walkCycle(nenek, t, (1 - seg(t, 50.85, 51.05)) * seg(t, 49.25, 49.4), 1.6, 0.45);
			breathe(nenek, t, 1, 0.5);
			if (t >= 55.7) {
				rendang.g.visible = true;
				const kk = seg(t, 55.7, 55.95);
				nenek.arms[0].rotation.x = -1.3 * kk;
				nenek.arms[1].rotation.x = -1.3 * kk;
			}
			nenek.head.rotation.z = t >= 49.2 && t < 51.6 ? 0.08 : 0;
			faceOf(nenek, t, { mouth: 'smile', browTilt: 0.12, eyes: t >= 52.5 && t < 53.5 ? 'smile' : 'open' });
		} else {
			place(nenek, NEN_STAGE, 0);
			dance(nenek, t, 2.0, seg(t, 59.8, 60.0) * 0.8);
			F.air.add(nenek);
			faceOf(nenek, t, { mouth: 'grin', open: 0.5, eyes: 'smile' });
		}
		if (t >= 55.7 && t < 59.8) rendang.update(t);

		// ---- Rexlox ----
		if (t < 47.5) {
			place(rex, REX4, faceTo(REX4, HACK));
			breathe(rex, t, 0);
			faceOf(rex, t, t < 43.2 ? { mouth: 'flat', lookY: 0.3 } : { mouth: 'o', open: 0.9, pupil: 0.45, brow: 1, browTilt: 0.25, sweat: seg(t, 44, 45) });
		} else if (t < 48.2) {
			const k = cl((t - 47.5) / 0.7);
			const p = REX4.clone().lerp(REX4_HIDE, k);
			place(rex, p, faceTo(REX4, REX4_HIDE));
			walkCycle(rex, t, 1, 2.6, 0.95);
			F.air.add(rex);
			faceOf(rex, t, { mouth: 'yell', open: 0.9, pupil: 0.45, brow: 1, browTilt: 0.25, sweat: 1 });
		} else if (!back) {
			// hides beside the block, looks back at the hacker
			const look = faceTo(REX4_HIDE, HACK);
			place(rex, REX4_HIDE, lerp(faceTo(REX4, REX4_HIDE), look, seg(t, 48.2, 48.4)));
			breathe(rex, t, 0);
			const surprised = t >= 54.6;
			faceOf(rex, t, surprised ? { mouth: 'o', open: 0.6, pupil: 0.8, brow: 1, browTilt: 0.05 } : { mouth: 'o', open: 0.7, pupil: 0.5, brow: 1, browTilt: 0.25, sweat: t < 52 ? 1 : 1 - seg(t, 52, 54) });
		} else {
			place(rex, REX1, Math.PI - 0.3);
			dance(rex, t, 0.6, seg(t, 59.8, 60.0));
			F.air.add(rex);
			faceOf(rex, t, { mouth: 'grin', open: 0.8, eyes: 'smile' });
		}
	};

	const stageNight = (t: number) => {
		const tidur = W('E004', 6);
		const laugh = 67.6;
		crowdIdle(t, CROWD, V(0, 2.4, -7), t < S('E004') + 0.6 ? { mouth: 'smile' } : t < laugh ? { mouth: 'frown', browTilt: 0.25 } : { mouth: 'grin', open: 0.8, eyes: 'smile' });
		crowd.forEach((a, i) => {
			if (t >= tidur && t < laugh) slump(a, seg(t, tidur + i * 0.02, tidur + 0.3));
			if (t >= laugh) a.body.position.y += Math.abs(Math.sin((t - laugh) * 8 + i)) * 0.03;
			F.air.add(a);
		});
		// the hacker is part of the crowd now
		const hp = V(-2.4, 0, -2.6);
		place(hacker, hp, faceTo(hp, V(0, 2.4, -7)));
		breathe(hacker, t, 3);
		eyeM.color.set(0xffffff);
		eyeM.emissive.set(0xffffff);
		eyeM.emissiveIntensity = 1.0;
		for (const e of eyes) e.scale.set(1, 1.5, 1);
		smileM.opacity = t >= laugh || t < S('E004') + 0.6 ? 1 : 0;
		if (t >= tidur && t < laugh) slump(hacker, seg(t, tidur, tidur + 0.3));
		F.air.add(hacker);
		glitch.update(t, 0);
		// Nenek on the stage
		place(nenek, NEN_STAGE.clone().setZ(-6.7), 0);
		breathe(nenek, t, 1);
		const pt = seg(t, W('E004', 1), W('E004', 1) + 0.3) * (1 - seg(t, laugh - 0.3, laugh));
		nenek.arms[1].rotation.x = -2.5 * pt; // finger up: "sudah jam delapan"
		if (t >= tidur - 0.1 && t < laugh) nenek.body.position.y += jolt(t, tidur - 0.05, 0.45) * 0.05;
		if (t >= laugh) {
			nenek.body.position.y += Math.abs(Math.sin((t - laugh) * 8)) * 0.03;
			nenek.head.rotation.x = -0.1;
		}
		F.air.add(nenek);
		faceOf(nenek, t, t < laugh ? { mouth: t >= tidur ? 'yell' : 'flat', open: 0.7, brow: 1, browTilt: -0.15 } : { mouth: 'grin', open: 0.9, eyes: 'smile' });
		// Rexlox
		place(rex, REX1, Math.PI + 0.05);
		breathe(rex, t, 0);
		if (t >= W('R004', 0) - 0.05 && t < laugh) {
			const k = seg(t, W('R004', 0) - 0.05, W('R004', 0) + 0.25);
			rex.arms[0].rotation.z = -0.9 * k;
			rex.arms[1].rotation.z = 0.9 * k;
			rex.head.rotation.x = -0.15 * k;
		} else if (t >= tidur && t < laugh) slump(rex, seg(t, tidur, tidur + 0.3));
		if (t >= laugh) rex.body.position.y += Math.abs(Math.sin((t - laugh) * 8 + 1)) * 0.03;
		F.air.add(rex);
		faceOf(rex, t, t < tidur ? { mouth: 'smile', browTilt: 0.1 } : t < laugh ? { mouth: 'yell', open: 0.9, brow: 1, browTilt: 0.3 } : { mouth: 'grin', open: 0.9, eyes: 'smile' });
	};

	// ---------- cameras ----------
	const _h = new THREE.Vector3();
	/** world centre of a face (head group + 0.45) */
	const headOf = (a: Actor) => {
		a.root.updateMatrixWorld(true);
		return a.head.getWorldPosition(_h).clone().add(V(0, 0.45, 0));
	};
	/** camera in front of an actor's face: d = distance, ang = yaw offset from facing, up = height offset */
	const faceCam = (a: Actor, d: number, ang: number, up: number, fov: number, lookY = 0, ap = 0.006): Cam => {
		const h = headOf(a);
		if (a === rex) lookY += 0.15;
		d = Math.max(d * 1.45, a === nenek ? 4.6 : 4.4);
		const ry = a.root.rotation.y + ang;
		const pos = h.clone().add(V(Math.sin(ry) * d, up, Math.cos(ry) * d));
		const look = h.clone().add(V(0, lookY, 0));
		return { pos, look, fov, ap, focus: pos.distanceTo(h) };
	};
	const drift = (c: Cam, u: number, push: number) => {
		// slow push-in along the view line (STYLE_3D §3: every cut keeps moving)
		const dir = c.look.clone().sub(c.pos);
		c.pos.addScaledVector(dir, push * u);
		if (c.focus) c.focus *= 1 - push * u;
		return c;
	};
	const fixed = (p: THREE.Vector3, l: THREE.Vector3, fov: number, ap = 0.002, focus?: number): Cam => ({ pos: p.clone(), look: l.clone(), fov, ap, focus: focus ?? p.distanceTo(l) });
	const mv = (a: THREE.Vector3, b: THREE.Vector3, u: number) => a.clone().lerp(b, ease(u));
	const H = (x: number, y: number, z: number) => V(HOME.x + x, y, z);
	const screenC = () => laptop.screen.getWorldPosition(new THREE.Vector3());

	type Shot = { at: number; set: SetName; cam: (t: number, u: number) => Cam };
	const SH: Shot[] = [];
	const shot = (at: number, cam: (t: number, u: number) => Cam) => SH.push({ at, set: at < P1 ? 'home' : 'plaza', cam });

	// --- HOOK (home) ---
	const OTS0 = H(1.15, 1.95, 0.6);
	shot(0.0, (_t, u) => fixed(mv(H(0.95, 2.6, 7.4), H(0.85, 2.5, 6.8), u), H(0.9, 1.7, -0.7), 48));
	shot(1.0, (_t, u) => drift(faceCam(nenek, 2.7, 0.6, 0.05, 38, -0.05), u, 0.08));
	shot(1.8, (_t, u) => ({ ...fixed(mv(OTS0, H(1.05, 1.9, 0.5), u), screenC(), 36, 0.004), insert: true }));
	shot(2.6, (_t, u) => drift(faceCam(rex, 2.6, -0.5, 0.05, 38, -0.05), u, 0.1));
	// --- HARI 1 (home) ---
	shot(3.6, (_t, u) => fixed(mv(H(-2.2, 3.0, 6.4), H(-1.9, 2.9, 6.0), u), H(0.9, 1.5, -0.7), 46));
	shot(4.6, (_t, u) => drift(faceCam(nenek, 3.6, 0.5, -0.2, 42, -0.35), u, 0.08));
	shot(5.5, (_t, u) => ({ ...fixed(mv(H(1.0, 1.85, 0.8), H(0.95, 1.8, 0.65), u), screenC(), 36, 0.004), insert: true }));
	shot(6.4, (_t, u) => drift(faceCam(rex, 2.5, -0.8, 0.1, 38, -0.05), u, 0.1));
	shot(7.2, (_t, u) => {
		// dive into the laptop screen (white flash at 8.1)
		const sc = screenC();
		const n = laptop.screen.getWorldDirection(new THREE.Vector3());
		const end = sc.clone().addScaledVector(n, 0.3);
		const p = OTS0.clone().lerp(end, ease(u) * 0.92);
		return { pos: p, look: sc, fov: 36, ap: 0.003, focus: p.distanceTo(sc), insert: true };
	});

	// --- DAY 1 (plaza) ---
	const corner = (x: number) => (_t: number, u: number) => fixed(mv(V(x, 7.6, -10.8), V(x * 0.92, 7.2, -10.1), u), V(0, 1.0, 1.0), 46, 0.0015);
	shot(P1, corner(7.6));
	shot(9.1, (_t, u) => drift(faceCam(nenek, 3.0, 0.3, 0.1, 38, -0.45), u, 0.07));
	shot(10.1, (_t, u) => fixed(mv(V(-1.4, 2.9, -5.2), V(-1.2, 2.8, -5.0), u), V(-0.2, 1.8, 1.5), 42, 0.004));
	shot(11.0, () => ({ ...fixed(V(3.25, 4.25, -6.6), V(3.25, 4.25, -9.0), 34, 0.002), insert: true }));
	shot(11.6, (_t, u) => drift(faceCam(nenek, 3.6, -0.3, -1.0, 44, -0.25), u, 0.06));
	// R001
	shot(12.3, (_t, u) => drift(faceCam(rex, 2.5, 0.2, 0.05, 40, -0.05), u, 0.1));
	shot(13.3, (_t, u) => drift(faceCam(nenek, 3.4, -0.3, 0.2, 40, -0.35), u, 0.07));
	shot(14.2, (_t, u) => drift(faceCam(rex, 3.1, -0.25, -0.3, 42, -0.6), u, 0.06));

	// --- DAY 2 ---
	shot(P2, corner(-7.6));
	shot(16.4, (_t, u) => drift(faceCam(nenek, 3.0, 0.3, 0.2, 40, 0.3), u, 0.07));
	shot(17.4, (_t, u) => fixed(mv(V(-2.6, 2.9, -5.0), V(-3.4, 2.8, -4.6), u), V(-3.4, 1.7, 3.5), 42, 0.003));
	shot(18.4, (_t, u) => {
		const h = headOf(crowd[2]);
		const p = h.clone().add(V(0.5, 0.15, -2.8 + u * 0.15));
		return fixed(p, h.clone().add(V(0, -0.35, 0)), 40, 0.006);
	});
	shot(19.4, (_t, u) => fixed(mv(V(8.6, 2.9, -4.6), V(8.1, 2.85, -4.6), u), V(0.35, 2.4, -4.9), 40, 0.003));
	shot(20.6, (_t, u) => drift(faceCam(nenek, 3.1, 0.75, 0.6, 40, -0.3), u, 0.08));
	shot(21.6, (_t, u) => fixed(mv(V(-8.2, 2.9, -4.6), V(-7.7, 2.85, -4.6), u), V(0.35, 2.4, -4.9), 40, 0.003));
	shot(22.7, (_t, u) => drift(faceCam(rex, 2.5, -0.75, 0.1, 40, -0.05), u, 0.1));
	shot(23.8, (_t, u) => drift(faceCam(rex, 4.0, 0.95, -0.3, 42, -0.5), u, 0.06));
	shot(24.7, (_t, u) => drift(faceCam(nenek, 3.0, -0.7, 0.15, 40, -0.25), u, 0.07));

	// --- DAY 3 ---
	shot(P3, corner(7.2));
	shot(26.9, (_t, u) => drift(faceCam(nenek, 4.0, -0.3, -0.5, 42, -0.5), u, 0.07));
	shot(27.9, (_t, u) => fixed(mv(V(0.5, 6.6, -6.2), V(0.5, 6.3, -5.9), u), V(0.3, 1.6, 2.5), 50, 0.002));
	shot(28.9, (_t, u) => fixed(mv(V(-6.6, 2.5, -3.6), V(-6.2, 2.5, -3.3), u), V(1.0, 2.3, 2.5), 42, 0.002));
	shot(29.8, (_t, u) => drift(faceCam(nenek, 3.1, 0.25, 0.2, 40, -0.25), u, 0.08));
	shot(30.6, (_t, u) => drift(faceCam(rex, 3.4, 0.25, -0.1, 40, 0.15), u, 0.08));
	shot(31.4, (_t, u) => fixed(mv(V(7.6, 5.4, -4.6), V(7.2, 5.3, -4.3), u), V(0.9, 1.9, 0.0), 46, 0.002));
	shot(32.4, (_t, u) => fixed(mv(V(-0.2, 0.9, -5.1), V(-0.2, 0.9, -4.8), u), V(0.8, 2.9, 2.0), 50, 0.002));
	shot(33.3, (_t, u) => drift(faceCam(nenek, 4.4, -0.2, -0.6, 42, -0.6), u, 0.06));
	shot(34.3, corner(-7.4));
	shot(35.5, (_t, u) => drift(faceCam(rex, 3.1, -0.3, -0.3, 42, -0.55), u, 0.06));
	shot(36.6, (_t, u) => drift(faceCam(rex, 2.8, 0.2, 0.1, 42, 0.1), u, 0.08));
	shot(37.7, (_t, u) => drift(faceCam(nenek, 3.0, -0.2, -0.35, 40, -0.25), u, 0.08));
	shot(38.9, (_t, u) => drift(faceCam(nenek, 3.3, 0.0, -0.45, 40, -0.35), u, 0.06));
	shot(40.0, (_t, u) => {
		nenek.root.updateMatrixWorld(true);
		const c = nCoin.getWorldPosition(new THREE.Vector3());
		return { ...fixed(c.clone().add(V(0.12, 0.08, 1.2 - u * 0.2)), c, 36, 0.006), insert: true };
	});
	shot(41.0, (_t, u) => fixed(mv(V(3.4, 3.6, -0.8), V(3.1, 3.5, -1.2), u), V(0, 2.6, -7), 40, 0.002));

	// --- DAY 4 (hacker) ---
	shot(P4, (_t, u) => fixed(mv(V(-7.5, 8.0, 13.0), V(-6.9, 7.6, 12.2), u), V(0, 1.2, 0.0), 46, 0.0015));
	shot(43.2, (_t, u) => fixed(mv(V(-0.6, 0.75, 3.2), V(-0.5, 0.75, 3.5), u), V(0, 2.6, 6.2), 48, 0.003));
	shot(44.2, (_t, u) => drift(faceCam(hacker, 2.8, 0.25, 0.0, 40, -0.15), u, 0.08));
	shot(45.0, (_t, u) => fixed(mv(V(5.5, 7.5, 9.0), V(5.3, 7.3, 8.6), u), V(0.0, 1.4, -1.2), 46, 0.002));
	// N008 panic
	shot(45.8, (_t, u) => fixed(mv(V(0, 19.0, 17.0), V(0, 18.4, 16.3), u), V(0, 0.0, 2.6), 44, 0.0015));
	shot(46.7, (_t, u) => drift(faceCam(rex, 2.8, 0.15, 0.1, 40, -0.05), u, 0.08));
	shot(47.5, () => {
		const p = rex.root.position;
		return fixed(V(8.0, 5.6, 1.45), V(p.x, 1.4, p.z), 44, 0.004);
	});
	shot(48.4, (_t, u) => {
		// the turn back to the hacker happens inside this shot: frame on the final facing (no camera jump)
		const ry = faceTo(REX4_HIDE, HACK) + 0.4;
		const h = REX4_HIDE.clone().add(V(0, 2.2, 0));
		const p = h.clone().add(V(Math.sin(ry) * 4.4, 0.1, Math.cos(ry) * 4.4));
		return drift(fixed(p, h, 40, 0.006), u, 0.08);
	});
	// E003 Nenek walks up
	shot(49.2, () => {
		const p = nenek.root.position;
		return fixed(V(p.x + 6.0, 1.9, p.z - 0.4), V(p.x - 0.4, 1.6, p.z + 0.5), 40, 0.003);
	});
	shot(50.2, (_t, u) => drift(faceCam(nenek, 2.7, 1.2, 0.0, 40, -0.05), u, 0.08));
	// N009
	shot(51.5, (_t, u) => drift(faceCam(hacker, 2.6, -1.0, 0.05, 40, -0.05), u, 0.08));
	shot(52.5, (_t, u) => fixed(mv(V(-9.4, 2.4, 5.1), V(-8.9, 2.35, 5.1), u), V(-0.15, 1.95, 5.1), 40, 0.003));
	shot(53.5, (_t, u) => drift(faceCam(hacker, 3.2, -1.05, -0.25, 42, -0.45), u, 0.07));
	shot(54.6, (_t, u) => drift(faceCam(rex, 2.6, 0.2, 0.05, 40, -0.05), u, 0.08));
	// N010
	shot(55.7, (_t, u) => drift(faceCam(nenek, 3.2, -1.2, -0.25, 40, -0.4), u, 0.07));
	shot(56.8, () => {
		nenek.root.updateMatrixWorld(true);
		const c = rendang.g.getWorldPosition(new THREE.Vector3());
		return { ...fixed(c.clone().add(V(0.9, 0.85, -0.1)), c.clone().add(V(0, 0.08, 0)), 36, 0.006), insert: true };
	});
	shot(57.8, (_t, u) => fixed(mv(V(9.2, 2.4, 5.1), V(8.7, 2.35, 5.1), u), V(-0.15, 1.95, 5.1), 40, 0.003));
	shot(58.8, (_t, u) => drift(faceCam(hacker, 3.0, -1.0, 0.2, 40, -0.15), u, 0.07));
	shot(59.8, corner(7.4));

	// --- NIGHT ---
	shot(P5, corner(-7.6));
	shot(62.0, () => ({ ...fixed(V(3.25, 4.25, -6.7), V(3.25, 4.25, -9.0), 34, 0.002), insert: true }));
	shot(62.7, (_t, u) => drift(faceCam(nenek, 3.1, 0.3, 0.1, 40, -0.4), u, 0.07));
	shot(63.8, (_t, u) => fixed(mv(V(1.2, 3.2, -5.3), V(1.1, 3.1, -5.0), u), V(0.2, 1.7, 2.0), 44, 0.003));
	shot(64.8, (_t, u) => drift(faceCam(nenek, 2.9, -0.25, -0.3, 40, -0.2), u, 0.1));
	// R004
	shot(65.7, (_t, u) => drift(faceCam(rex, 2.5, 0.15, 0.05, 40, -0.05), u, 0.1));
	shot(66.6, corner(7.0));
	// N011 (comments panel from 68.6: faces stay low in frame)
	shot(67.6, (_t, u) => drift(faceCam(nenek, 3.0, 0.2, 0.2, 40, -0.25), u, 0.08));
	shot(68.6, (_t, u) => fixed(mv(V(0.6, 1.6, -5.2), V(0.6, 1.6, -4.95), u), V(0.6, 3.66, 2.0), 58, 0.002));
	shot(69.9, (_t, u) => fixed(mv(V(2.4, 1.6, -5.0), V(2.25, 1.6, -4.75), u), V(0.9, 3.66, 1.8), 58, 0.002));
	shot(71.1, (_t, u) => fixed(mv(V(-1.0, 1.9, -2.2), V(-0.9, 1.9, -2.45), u), V(0.0, 3.5, -6.7), 50, 0.002));

	// ---------- per-frame apply ----------
	const apply = (t: number): FrameInfo => {
		let id = 0;
		for (let i = 0; i < SH.length; i++) if (t >= SH[i].at) id = i;
		const sh = SH[id];
		const t1 = SH[id + 1]?.at ?? DURATION;
		const u = cl((t - sh.at) / Math.max(0.01, t1 - sh.at));
		const red = t < P4 + 0.2 ? 0 : t < W('N010', 5) ? seg(t, P4 + 0.2, 43.4) : 1 - seg(t, W('N010', 5), W('N010', 5) + 0.9);
		const night = t >= P5 ? 1 : 0;
		F = { cam: null as unknown as Cam, shot: id, set: sh.set, red, night, contacts: [], air: new Set(), held: new Set([fan, knit, sweater, nCoin, rCoin, rendang.g]), flash: Math.max(0, 1 - Math.abs(t - FLASH_AT) / 0.22) };
		plaza.g.visible = sh.set === 'plaza';
		home.g.visible = sh.set === 'home';
		plaza.update(t);
		plaza.setMood(red, night);
		stageAll(t);
		scene.updateMatrixWorld(true);
		F.cam = sh.cam(t, u);
		return F;
	};
	return { apply, shots: SH, all, story, counters, scene, L, props, named: { rex, nenek, hacker } };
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
	const cDay = new THREE.Color(0x9cc8f0);
	const cRed = new THREE.Color(0x8a2a2a);
	const cNight = new THREE.Color(0x0c1230);
	const render = (t: number) => {
		const f = D.apply(t);
		const c = f.cam;
		camera.position.copy(c.pos);
		camera.up.set(0, 1, 0);
		camera.lookAt(c.look);
		camera.fov = c.fov ?? 40;
		camera.updateProjectionMatrix();
		const L = D.L;
		L.aim(camera.position, c.look, c.pos.distanceTo(c.look) > 9 ? 22 : 10);
		// mood lighting: day / red (hacker) / night
		L.sun.color.set(0xfff0d6).lerp(new THREE.Color(0xff8a70), f.red * 0.7).lerp(new THREE.Color(0x9ab0ff), f.night);
		L.sun.intensity = f.set === 'home' ? 2.2 : lerp(lerp(2.8, 1.9, f.red), 0.55, f.night);
		L.hemi.color.set(0xd6e8ff).lerp(new THREE.Color(0xff9a8a), f.red * 0.6).lerp(new THREE.Color(0x4a5aa0), f.night);
		L.hemi.intensity = lerp(1.2, 0.75, f.night);
		L.fill.intensity = lerp(0.35, 0.6, f.night);
		scene.background = cDay.clone().lerp(cRed, f.red).lerp(cNight, f.night);
		renderer.toneMappingExposure = f.set === 'home' ? 1.05 : lerp(1.0, 0.92, f.night);
		post.lens(c.focus ?? c.pos.distanceTo(c.look), c.ap ?? 0.004);
		const fadeIn = t < 0.2 ? t / 0.2 : 1;
		const fadeOut = t > DURATION - 0.3 ? Math.max(0, (DURATION - t) / 0.3) : 1;
		post.look(t, lerp(0.45, 0.62, Math.max(f.night, f.red * 0.6)), fadeIn * fadeOut, 0);
		post.composer.render();
	};
	const dispose = () => renderer.dispose();
	return { render, dispose };
}
