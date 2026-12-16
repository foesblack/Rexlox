/**
 * EP011 "Di Kota Ini, JANGAN Main Petak Umpet Setelah Magrib!" — direction.
 * Script LOCKED (naskah.txt). All timing comes from src/data/utterances.json
 * (ElevenLabs alignment, assembled locally) = public/narasi.srt.
 *
 * Golden afternoon → azan → dusk → night town (street lamps one by one) →
 * the old garden ("kebun tua") at night, the search party with flashlights,
 * a sepia flashback (Ayah as a kid, Kakek searching), home.
 *
 *  - buildDirector(scene): scene graph, acting, cameras, per-frame metadata.
 *    Pure three.js, runs in Node too: scripts/visual-check.mjs validates EVERY frame.
 *  - createWorld(canvas): renderer + post on top of the director.
 */
import * as THREE from 'three';
import UTT from '../data/utterances.json';
import { daylight } from '../three/light';
import { buildPost } from '../three/post';
import { CLASSIC_SPOTS, car, dressTown } from '../three/dressing';
import { type Actor, FACE, type Face, SPECS, breathe, buildR6, starTex, stripesTex, walkCycle } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { buildChicken, buildScooter, buildTown } from '../three/sets';
import { KEBUN, buildKebun, buildNightSky, buildSandal, buildTorch } from '../three/kebun';
import { box, canvasTex, ease, makeRng, mat, rbox } from '../three/util';

type Utt = { id: string; start: number; end: number; text: string; words: [string, number, number][] };
const UT: Record<string, Utt> = Object.fromEntries((UTT as unknown as Utt[]).map((u) => [u.id, u]));
const S = (id: string) => UT[id].start;
const E = (id: string) => UT[id].end;
/** start of word i (0-based) of an utterance */
const W = (id: string, i: number) => UT[id].words[Math.min(i, UT[id].words.length - 1)][1];
export const DURATION = E('N30') + 0.6;
/** CTA comments panel window (Episode.tsx draws it; cameras keep faces below it) */
export const PANEL_AT = W('N30', 5) - 0.6;
/** game HUD "DITEMUKAN x/y" (Episode.tsx draws it at y 110..290; cameras keep faces below it) */
export const HUD_RECT = { x0: 300, x1: 780, y0: 110, y1: 290 };
export const hudAt = (t: number): { text: string; good: boolean; pulse: number } | null => {
	if (t >= W('R02', 2) && t < S('N12')) return { text: 'DITEMUKAN 0/5', good: false, pulse: Math.max(0, 1 - Math.abs(t - W('N11', 1) - 0.25) / 0.5) };
	if (t >= W('N29', 0) && t < E('N29') + 0.2) return { text: t < W('N29', 1) ? 'DITEMUKAN 0/1' : 'DITEMUKAN 1/1', good: t >= W('N29', 1), pulse: Math.max(0, 1 - Math.abs(t - W('N29', 1) - 0.25) / 0.5) };
	return null;
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);
const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (t: number, a: number, b: number) => ease(cl((t - a) / (b - a)));
const C = (a: number) => new THREE.Color(a);

export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov?: number; ap?: number; focus?: number; insert?: boolean };
export type Light = 'sore' | 'night' | 'kebun';
type SetName = 'town' | 'kebun';
type Opt = { warm?: number; clear?: [number, number, number][]; nk?: number; lamps?: number; amb?: boolean; rexLit?: boolean };
type Shot = { at: number; set: SetName; run: (t: number, u: number) => Cam; o: Opt; clear: [number, number, number][] };
export type FrameInfo = {
	cam: Cam;
	shot: number;
	set: SetName;
	light: Light;
	warm: number;
	/** night amount 0 (golden afternoon) .. 1 (night) */
	nk: number;
	contacts: [Actor, Actor][];
	air: Set<Actor>;
	held: Set<THREE.Object3D>;
	story: Set<Actor>;
	lit: number;
};

/** floor height of the town (road / sidewalk / grass) or 0 in the garden */
export const floorAt = (x: number, z: number) => {
	if (Math.abs(x) > 150 || Math.abs(z) > 150) return 0;
	const az = Math.abs(z);
	return az <= 3 ? 0.01 : az <= 5.2 ? 0.18 : -0.02;
};

export function buildDirector(scene: THREE.Scene) {
	const town = buildTown(scene);
	const dressed = dressTown(town.town);
	const dress = [dressed];
	const kebun = buildKebun(scene);
	const sky = buildNightSky(scene);
	const L = daylight(scene);
	scene.fog = new THREE.Fog(0x0b1430, 400, 600);
	town.kardus.forEach((k) => (k.visible = false));
	town.sayur.visible = false;
	for (const b of town.baskets) b.b.visible = b.rope.visible = false;
	const clouds = scene.children.filter((c) => c.userData.v !== undefined && c.userData.x0 !== undefined);
	const cloudM = ((clouds[0]?.children[0] as THREE.Mesh)?.material as THREE.MeshStandardMaterial) ?? null;
	// windows: one material per house; Dina's, the twins' and (until Ibu is home) yours stay dark
	const winMats = new Map<THREE.MeshStandardMaterial, number>();
	town.town.updateMatrixWorld(true);
	for (const w of town.wins) winMats.set(w.material as THREE.MeshStandardMaterial, w.getWorldPosition(new THREE.Vector3()).x * 1000 + w.getWorldPosition(new THREE.Vector3()).z);
	const houseOf = (m: THREE.MeshStandardMaterial) => {
		const k = winMats.get(m)!;
		const x = Math.round(k / 1000);
		const z = k - x * 1000;
		return { x, z };
	};
	const winKind = (m: THREE.MeshStandardMaterial) => {
		const { x, z } = houseOf(m);
		if (z < 0 && x > -24 && x < -16) return 'rex';
		if (z < 0 && x > -14.5 && x < -7.5) return 'dina';
		if (z > 0 && x > -5.5 && x < 1.5) return 'twins';
		return 'lit';
	};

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
	const ayah = mk(buildR6(SPECS.ayah));
	const ibu = mk(buildR6(SPECS.ibu));
	const pakrt = mk(buildR6(SPECS.pakrt));
	const BACON_TOP = stripesTex('#f4f4f4', '#202024');
	const bacon = mk(buildR6({ skin: 0xffdbac, top: 0xf4f4f4, topTex: BACON_TOP, sleeve: 0.45, pants: 0x3d5a8c, shoes: 0xf2f2f2, hair: 'bacon', hairColor: 0x6b4026, faceStyle: 'classic', head: 'cyl' }));
	const noob = mk(buildR6({ skin: 0xf5cd30, top: 0x1f6fd1, sleeve: 0, pants: 0x4cad3a, shoes: 0x4cad3a, hair: 'bald', hairColor: 0x000000, faceStyle: 'classic' }));
	const TWIN = { skin: 0xf2c08a, top: 0xffb703, topTex: starTex('#ffb703', '#ffffff'), sleeve: 0.45, pants: 0x264653, shoes: 0xf2f2f2, hair: 'kid' as const, hairColor: 0xd9622b, head: 'cyl' as const };
	const twin1 = mk(buildR6(TWIN));
	const twin2 = mk(buildR6(TWIN));
	// Dina: fair skin, rosy cheeks, pigtails with pink bows, pink top and skirt (owner: "putih cantik, imut lucu")
	const dina = mk(
		buildR6({
			skin: 0xffe6d6, top: 0xff9cc9, sleeve: 0.45, pants: 0xffe6d6, skirt: { color: 0xff6fae, cover: 0.55 }, shoes: 0xff5fa2,
			hair: 'pigtails', hairColor: 0x3a2418, bow: 0xff4f9a, lashes: true, blush: true, brow: '#4a2a1a', head: 'cyl',
			topTex: (g, w, h) => {
				g.fillStyle = '#ff9cc9';
				g.fillRect(0, 0, w, h);
				g.fillStyle = '#ffffff';
				g.beginPath();
				g.ellipse(w / 2, 0, 120, 46, 0, 0, Math.PI);
				g.fill();
				// a small white heart on the chest
				const hx = w / 2, hy = h * 0.42, s = 34;
				g.beginPath();
				g.moveTo(hx, hy + s);
				g.bezierCurveTo(hx - s * 1.6, hy - s * 0.2, hx - s * 0.6, hy - s * 1.3, hx, hy - s * 0.4);
				g.bezierCurveTo(hx + s * 0.6, hy - s * 1.3, hx + s * 1.6, hy - s * 0.2, hx, hy + s);
				g.fill();
			},
		}),
	);
	const kidAyah = mk(buildR6({ ...SPECS.ayah, beard: false, glasses: undefined }));
	kidAyah.root.scale.setScalar(0.78);
	const kakek = mk(buildR6({ ...SPECS.ayah, topTex: undefined, top: 0x7a5a3a, sleeve: 0.75, hair: 'short', hairColor: 0xd2d2d8, glasses: 0x5a4a3a, brow: '#c8c8cc', skin: 0xe8c070 }));
	const w1 = mk(buildR6(SPECS.warga1));
	const w2 = mk(buildR6(SPECS.warga2));
	const w3 = mk(buildR6(SPECS.warga3));
	const w4 = mk(buildR6(SPECS.warga4));
	const friends = [bacon, noob, twin1, twin2, dina];
	const story = new Set<Actor>([rex, ayah, ibu, pakrt, ...friends, kidAyah, kakek]);

	// background people (town walkers before azan, porch sitters, search party)
	const rnd = makeRng(1111);
	const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length) % a.length];
	const SKINS = [0xf2c08a, 0x8d5524, 0xf8d038, 0xe0ac69, 0xc68642, 0xffdbac, 0x6b4026];
	const TOPS = [0x5aa9e6, 0xf29e4c, 0x7bc67b, 0xb388eb, 0xff6f91, 0x2ec4b6, 0xffd166, 0xef476f, 0x118ab2, 0x8d99ae, 0xe76f51, 0x06d6a0];
	const PANTS = [0x2b2d42, 0x3a4a7a, 0x4a3b2a, 0x555566, 0x1d3557, 0x6d597a];
	const npcs: Actor[] = [];
	for (let i = 0; i < 64; i++) {
		const female = i % 2 === 1;
		const hair = (female ? pick(['long', 'long', 'ibu', 'nenek']) : pick(['short', 'short', 'peci', 'kid'])) as 'long' | 'ibu' | 'nenek' | 'short' | 'peci' | 'kid';
		const a = mk(
			buildR6({
				skin: pick(SKINS), top: pick(TOPS), sleeve: pick([0.35, 0.45, 0.8]), pants: pick(PANTS), shoes: pick([0xf2f2f2, 0x222222, 0x5c3a22]),
				hair, hairColor: hair === 'nenek' ? 0xb0b0b0 : pick([0x111111, 0x3a2a20, 0x6b4026, 0x1a1414]), lashes: female,
				head: rnd() < 0.45 ? 'box' : 'cyl',
				...(female && rnd() < 0.4 ? { skirt: { color: pick(TOPS), cover: 0.5 } } : {}),
				...(rnd() < 0.2 ? { glasses: 0x222222 } : {}),
			}),
		);
		if (i >= 32 && i < 40) a.root.scale.setScalar(0.76);
		npcs.push(a);
	}
	const BACON_TOPS = [stripesTex('#f4f4f4', '#202024'), stripesTex('#2f6fd6', '#f4f4f4'), starTex('#d8332f', '#ffffff'), starTex('#2a2a30', '#ffd23a'), stripesTex('#3ec46d', '#1d6b3a')];
	const classic: Actor[] = [];
	for (let i = 0; i < 24; i++) {
		const kind = ['bacon', 'bacon', 'pony', 'bacon', 'noob', 'cap'][i % 6];
		const spec: Parameters<typeof buildR6>[0] =
			kind === 'noob'
				? { skin: 0xf5cd30, top: 0x1f6fd1, sleeve: 0, pants: 0x4cad3a, shoes: 0x4cad3a, hair: 'bald', hairColor: 0x000000, faceStyle: 'classic' }
				: {
						skin: pick([0xf5cd30, 0xf2c08a, 0xffdbac, 0xe0ac69, 0xc68642]),
						top: pick([0xf4f4f4, 0x2f6fd6, 0xd8332f, 0x2a2a30, 0x3ec46d]),
						topTex: rnd() < 0.7 ? pick(BACON_TOPS) : undefined,
						sleeve: pick([0.35, 0.45, 0.8]),
						pants: pick([0x3d5a8c, 0x2b3a5c, 0x23232a]),
						shoes: pick([0xf2f2f2, 0x222222]),
						hair: kind as 'bacon' | 'pony' | 'cap',
						hairColor: kind === 'pony' ? pick([0xc4511f, 0x6b3a1e, 0x1a1414]) : pick([0x5a3a22, 0x6b4026, 0x3a2a20]),
						capColor: pick([0xd8332f, 0x2f6fd6, 0x2a2a30]),
						lashes: kind === 'pony',
						faceStyle: 'classic',
						head: rnd() < 0.3 ? 'box' : 'cyl',
					};
		const a = mk(buildR6(spec));
		npcs.push(a);
		classic.push(a);
	}
	const searchers = [pakrt, w1, w2, ayah, w3, w4, npcs[2], classic[12]];

	// ---------- props ----------
	const scooters = [buildScooter(0xe8443a), buildScooter(0x3a8ae8), buildScooter(0xf2b630), buildScooter(0x2ec4b6), buildScooter(0xb388eb)];
	scooters.forEach((s) => scene.add(s));
	const chicken = buildChicken();
	scene.add(chicken);
	const sandal = buildSandal();
	scene.add(sandal);
	const torches = Array.from({ length: 8 }, () => {
		const tc = buildTorch();
		tc.g.rotation.order = 'YXZ';
		scene.add(tc.g);
		return tc;
	});
	const props: THREE.Object3D[] = [...scooters, chicken, sandal, ...torches.map((x) => x.g)];

	// ---------- static set pieces of this episode ----------
	/** garden coordinates: K(x, z) on the ground, K(x, y, z) in the air */
	const K = (x: number, a: number, b?: number) => (b === undefined ? V(KEBUN.x + x, 0, KEBUN.z + a) : V(KEBUN.x + x, a, KEBUN.z + b));
	const COUNT = V(-8.2, 0, 4.95); // you count against the tree at (-8.2, 7.0)
	const BIN = V(-25.5, 0, -5.9);
	const BUSH = V(-17.6, 0, -5.6);
	const CAR = V(-4.0, 0.01, -1.9);
	const DINA_DOOR = V(-12.2, 0, -6.45);
	const TWIN_DOOR = V(-0.8, 0, 6.8);
	const REX_DOOR = V(-21.4, 0, -6.55);
	const HIDE = K(0, -2.55);
	{
		// the big green rubbish bin (the twins hide behind it)
		const g = new THREE.Group();
		const bm = mat(0x2f8a4a, { roughness: 0.55 });
		const b = rbox(1.3, 1.15, 0.9, 0.08, bm);
		b.position.y = 0.6;
		g.add(b);
		const lid = rbox(1.4, 0.12, 1.0, 0.04, mat(0x246b39));
		lid.position.y = 1.24;
		g.add(lid);
		for (const x of [-0.5, 0.5]) {
			const w = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 12), mat(0x1a1a1e));
			w.rotation.z = Math.PI / 2;
			w.position.set(x, 0.1, 0.46);
			g.add(w);
		}
		g.position.set(BIN.x, -0.02, BIN.z);
		g.traverse((o) => ((o as THREE.Mesh).isMesh ? ((o.castShadow = true), (o.receiveShadow = true)) : 0));
		town.town.add(g);
		// the bush (Noob, then only a chicken)
		const bg = new THREE.Group();
		const lm = [0x2f7a32, 0x3a8a3a, 0x276a2a].map((c) => mat(c, { roughness: 0.95 }));
		for (const [x, y, z, r] of [[0, 0.65, 0, 0.75], [-0.75, 0.5, 0.05, 0.55], [0.75, 0.52, -0.05, 0.58], [0.2, 1.05, 0.05, 0.5], [-0.35, 0.95, -0.1, 0.45]] as const) {
			const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), lm[Math.floor((x + 1) * 7) % 3]);
			s.position.set(x, y, z);
			s.castShadow = true;
			bg.add(s);
		}
		bg.position.set(BUSH.x, -0.02, BUSH.z);
		bg.scale.setScalar(0.85);
		town.town.add(bg);
		// the parked car (Bacon hides behind it and loses a sandal)
		const c = car(0xd8332f);
		c.position.copy(CAR);
		c.traverse((o) => ((o as THREE.Mesh).isMesh ? ((o.castShadow = true), (o.receiveShadow = true)) : 0));
		town.town.add(c);
		// the rule sign by the street + one at the garden gate
		const signTex = canvasTex(512, 384, (g2, w, h) => {
			g2.fillStyle = '#f2e6c8';
			g2.fillRect(0, 0, w, h);
			g2.strokeStyle = '#7a4a2a';
			g2.lineWidth = 18;
			g2.strokeRect(9, 9, w - 18, h - 18);
			g2.fillStyle = '#c0282d';
			g2.textAlign = 'center';
			g2.font = '700 70px Fredoka, Arial Black, sans-serif';
			g2.fillText('DILARANG', w / 2, 96);
			g2.fillStyle = '#2a1a10';
			g2.font = '700 46px Fredoka, Arial Black, sans-serif';
			g2.fillText('MAIN PETAK UMPET', w / 2, 168);
			g2.fillText('SETELAH', w / 2, 230);
			g2.fillStyle = '#c0282d';
			g2.font = '700 72px Fredoka, Arial Black, sans-serif';
			g2.fillText('MAGRIB!', w / 2, 316);
		});
		const signAt = (parent: THREE.Object3D, x: number, z: number, ry: number) => {
			const s = new THREE.Group();
			const wood = mat(0x6b4a2a, { roughness: 0.9 });
			const post = box(0.14, 2.0, 0.14, wood);
			post.position.y = 1.0;
			s.add(post);
			const board = rbox(1.5, 1.12, 0.08, 0.02, wood);
			board.position.set(0, 2.0, 0.06);
			s.add(board);
			const face = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.0), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.8 }));
			face.position.set(0, 2.0, 0.105);
			s.add(face);
			s.position.set(x, 0, z);
			s.rotation.y = ry;
			s.traverse((o) => ((o as THREE.Mesh).isMesh ? (o.castShadow = true) : 0));
			parent.add(s);
			return s;
		};
		signAt(town.town, -12.6, 5.85, Math.PI);
		const ks = signAt(kebun.g, 2.6, 26.6, 0.15);
		void ks;
		// loudspeakers ("toa") on the mosque tower
		for (const a of [0, 2.1, 4.2]) {
			const toa = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.08, 0.5, 12, 1, true), mat(0xd8d8d8, { side: THREE.DoubleSide, metalness: 0.3 }));
			toa.rotation.set(Math.PI / 2, 0, 0);
			const p = new THREE.Group();
			p.add(toa);
			toa.position.z = 0.35;
			p.position.set(-51.4, 8.25, -9);
			p.rotation.y = a;
			town.town.add(p);
		}
	}
	// lamp pool lights (assigned to the nearest lit lamps) + one shadow lamp for "your own shadow"
	const pools = Array.from({ length: 6 }, () => {
		const p = new THREE.PointLight(0xffc27a, 0, 16, 1.4);
		scene.add(p);
		return p;
	});
	const shadowLamp = new THREE.SpotLight(0xffd08a, 0, 30, 0.75, 0.5, 1.2);
	shadowLamp.castShadow = true;
	shadowLamp.shadow.mapSize.set(1024, 1024);
	shadowLamp.shadow.bias = -0.002;
	scene.add(shadowLamp, shadowLamp.target);
	const lampOrder = dressed.lamps.map((l, i) => ({ i, d: Math.hypot(l.x + 10, l.z) })).sort((a, b) => a.d - b.d);
	const lampOn = new Map<number, number>(lampOrder.map((o, k) => [o.i, W('N10', 0) + 0.35 + (k < 2 ? k * 0.9 : 1.8 + (k - 2) * 0.32)]));
	// a cricket on the grass ("cuma suara jangkrik")
	const cricket = new THREE.Group();
	{
		const cm = mat(0x3a6a2a, { roughness: 0.6 });
		const b = rbox(0.07, 0.06, 0.2, 0.02, cm);
		b.position.y = 0.06;
		cricket.add(b);
		const hd = rbox(0.06, 0.06, 0.06, 0.02, cm);
		hd.position.set(0, 0.07, 0.12);
		cricket.add(hd);
		for (const s of [-1, 1]) {
			const leg = box(0.015, 0.015, 0.16, cm);
			leg.position.set(s * 0.05, 0.08, -0.06);
			leg.rotation.x = -0.5;
			cricket.add(leg);
			const ant = new THREE.Group();
			const an = box(0.006, 0.006, 0.16, mat(0x2a3a1a));
			an.position.z = 0.08;
			ant.add(an);
			ant.position.set(s * 0.02, 0.09, 0.15);
			ant.rotation.y = s * 0.3;
			ant.userData.ant = true;
			cricket.add(ant);
		}
		scene.add(cricket);
		props.push(cricket);
	}
	// ---------- per-frame state ----------
	let F: FrameInfo;
	const touch = (a: Actor, b: Actor) => F.contacts.push([a, b]);

	// ---------- helpers ----------
	const reset = () => {
		for (const a of all) {
			a.root.visible = false;
			a.root.rotation.set(0, 0, 0);
			a.body.position.set(0, 0, 0);
			a.body.rotation.set(0, 0, 0);
			a.head.rotation.set(0, 0, 0);
			for (const l of a.legs) l.rotation.set(0, 0, 0);
			for (const r of a.arms) r.rotation.set(0, 0, 0);
			a.num.mesh.visible = false;
			a.root.userData.pose = 'stand';
			if (a.skirt) {
				a.skirt.scale.y = 1;
				a.skirt.position.y = a.skirt.userData.y;
			}
		}
		for (const o of props) o.visible = false;
	};
	const put = (a: Actor | THREE.Object3D, x: number, y: number | null, z: number, ry = 0) => {
		const o = 'root' in a ? a.root : a;
		o.visible = true;
		o.position.set(x, y ?? floorAt(x, z), z);
		o.rotation.y = ry;
	};
	const faceTo = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(to.x - from.x, to.z - from.z);
	const fc = (a: Actor, f: Partial<Face>, t = 0, seed = 0) => {
		const e: Face = { ...FACE, ...f };
		const ph = (t + seed * 0.77) % 3.3;
		if (e.eyes === 'open' && ph < 0.14) e.blink = Math.max(e.blink, 1 - Math.abs(ph - 0.07) / 0.07);
		a.setFace(e);
	};
	const mouth = (id: string, t: number, w0 = 0, w1 = 99) => {
		const u = UT[id];
		if (!u || t < u.start || t > u.end) return 0;
		for (let i = w0; i < Math.min(w1 + 1, u.words.length); i++) {
			const [wd, a, b] = u.words[i];
			if (t >= a && t <= b) {
				const syl = Math.max(1, Math.round(wd.replace(/[^a-zA-Z]/g, '').length / 2.6));
				return 0.25 + 0.75 * Math.abs(Math.sin((Math.PI * (t - a) * syl) / Math.max(0.08, b - a)));
			}
		}
		return 0;
	};
	/** lip sync (optionally only words w0..w1: a quote inside the narration) */
	const talking = new Map<Actor, number>();
	const talk = (a: Actor, id: string, t: number, f: Partial<Face> = {}, big = false, seed = 0, w0 = 0, w1 = 99) => {
		const o = mouth(id, t, w0, w1);
		const ut = UT[id];
		if (ut) {
			const a0 = ut.words[Math.min(w0, ut.words.length - 1)][1];
			const a1 = ut.words[Math.min(w1, ut.words.length - 1)][2];
			talking.set(a, seg(t, a0 - 0.25, a0 + 0.15) * (1 - seg(t, a1 - 0.05, a1 + 0.35)) * (big ? 1.3 : 1));
		}
		fc(a, { ...f, ...(o > 0.13 ? { mouth: big ? 'yell' : 'o', open: o } : {}) }, t, seed);
		a.head.rotation.x += Math.sin(t * 7.3) * 0.03 * o;
		a.head.rotation.y += Math.sin(t * 3.1 + seed) * 0.04;
	};
	const sit = (a: Actor, seatTop: number) => {
		a.legs[0].rotation.x = a.legs[1].rotation.x = -1.5;
		a.root.position.y = seatTop + 0.25 - a.hip * (a.root.scale.y || 1);
		a.root.userData.pose = 'sit';
		F.air.add(a);
		if (a.skirt) {
			a.skirt.scale.y = 0.35;
			a.skirt.position.y = a.hip + 0.02;
		}
	};
	const kneel = (a: Actor) => {
		a.legs[0].rotation.x = a.legs[1].rotation.x = 1.45;
		a.root.position.y += (0.25 - a.hip) * a.root.scale.y;
		a.root.userData.pose = 'kneel';
		F.air.add(a);
	};
	const walk = (a: Actor, t: number, amt = 1) => walkCycle(a, t, amt, 1.45, 0.55);
	const idle = (a: Actor, t: number, seed: number, f: Partial<Face> = {}) => {
		breathe(a, t, seed);
		fc(a, f, t, seed);
	};
	const hc = (a: Actor) => {
		a.root.updateMatrixWorld(true);
		return a.head.getWorldPosition(new THREE.Vector3()).add(V(0, 0.47 * a.root.scale.y, 0));
	};
	const fwd = (a: Actor) => V(Math.sin(a.root.rotation.y), 0, Math.cos(a.root.rotation.y));
	/** hand world position (arm i: 0 = actor's left, 1 = right) */
	const hand = (a: Actor, i: number) => {
		a.root.updateMatrixWorld(true);
		return a.arms[i].localToWorld(V(0, -0.85, 0));
	};
	const hold = (o: THREE.Object3D, a: Actor, i: number, off = V(0, -0.1, 0)) => {
		o.visible = true;
		o.position.copy(hand(a, i)).add(off);
		o.rotation.y = a.root.rotation.y;
		F.held.add(o);
	};

	// ---------- cameras ----------
	const cam = (pos: THREE.Vector3, look: THREE.Vector3, fov = 38, ap = 0.004): Cam => ({ pos, look, fov, ap });
	const drift = (c: Cam, t: number, a = 0.03) => {
		c.pos = c.pos.clone().add(V(Math.sin(t * 1.7) * a + Math.sin(t * 3.1) * a * 0.5, Math.sin(t * 2.3 + 1) * a * 0.7, 0));
		return c;
	};
	const _ray = new THREE.Ray();
	let staticBoxes: THREE.Box3[] | null = null;
	const lensClear = (a: Actor, look: THREE.Vector3, pos: THREE.Vector3, also?: Actor) => {
		const h = hc(a);
		const hd = pos.clone().sub(h);
		const hl = hd.length();
		if (free(h, hd.normalize(), hl, 0.6) < hl) return false;
		const dir = pos.clone().sub(look);
		const d = dir.length();
		dir.normalize();
		if (free(look, dir, d, 0.9) < d) return false;
		staticBoxes ??= staticList().map((o) => new THREE.Box3().setFromObject(o)).filter((b) => {
			const z = b.getSize(new THREE.Vector3());
			return [z.x > 6, z.y > 4, z.z > 6].filter(Boolean).length < 2; // walls/floors are background
		});
		if (staticBoxes.some((b) => b.distanceToPoint(pos) < 1.0)) return false; // furniture right in front of the lens
		_ray.set(look, dir);
		const hit = new THREE.Vector3();
		for (const b of all) {
			if (b === a || b === also || !b.root.visible ) continue;
			const bx = new THREE.Box3().setFromObject(b.root).expandByScalar(0.35);
			if (bx.distanceToPoint(pos) < 1.3) return false; // nobody right next to the lens (foreground blocker)
			bx.max.y += 1.4 * b.root.scale.y; // its counter
			if (bx.containsPoint(pos)) return false;
			if (_ray.intersectBox(bx, hit) && hit.distanceTo(look) < d) return false;
		}
		return true;
	};
	/** top of the free frame (NDC): lower while the HUD or the comments panel is on screen */
	let uiTop = 0.94;
	const SIDES = [0, 0.6, -0.6, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2];
	// framing test: `must` heads fully inside (not under the caption), no other story face half-cut at an edge
	const _pc = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 400);
	const fits = (pos: THREE.Vector3, look: THREE.Vector3, fov: number, must: Actor[]) => {
		_pc.fov = fov;
		_pc.updateProjectionMatrix();
		_pc.position.copy(pos);
		_pc.lookAt(look);
		_pc.updateMatrixWorld(true);
		const box = (a: Actor) => {
			const c = hc(a).add(V(0, -0.1 * a.root.scale.y, 0));
			const r = 0.55 * a.root.scale.y;
			let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = false;
			for (const dx of [-r, r]) for (const dy of [-r, r]) for (const dz of [-r, r]) {
				const q = c.clone().add(V(dx, dy, dz));
				if (q.clone().applyMatrix4(_pc.matrixWorldInverse).z > -0.2) behind = true;
				q.project(_pc);
				x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y);
			}
			return { x0, x1, y0, y1, behind };
		};
		const hidden = (a: Actor) => {
			const hp = hc(a).add(V(0, -0.1 * a.root.scale.y, 0));
			const dir = hp.clone().sub(pos);
			const dl = dir.length();
			_ray.set(pos, dir.normalize());
			const hit = new THREE.Vector3();
			for (const b of story) {
				if (b === a || !b.root.visible) continue;
				for (const part of [b.head, b.torso]) {
					const bx = new THREE.Box3().setFromObject(part);
					if (_ray.intersectBox(bx, hit) && hit.distanceTo(pos) < dl - 0.3) return true;
				}
			}
			return false;
		};
		for (const a of must) {
			const r = box(a);
			if (r.behind || r.x0 < -0.94 || r.x1 > 0.94 || r.y1 > uiTop || r.y0 < -0.62) return false;
			if (hidden(a)) return false;
			if (fwd(a).dot(pos.clone().sub(hc(a)).setY(0).normalize()) < -0.1) return false;
		}
		for (const a of story) {
			if (must.includes(a) || !a.root.visible) continue;
			const r = box(a);
			if (r.behind) continue;
			const inside = r.x1 > -1 && r.x0 < 1 && r.y1 > -1 && r.y0 < 1;
			const whole = r.x0 > -1 && r.x1 < 1 && r.y0 > -1 && r.y1 < 1;
			if (inside && !whole && (r.y1 - r.y0) * 960 > 230) return false;
			if (whole && (r.y1 - r.y0) * 960 > 90 && hidden(a)) return false;
		}
		return true;
	};
	/** camera candidate chosen once per shot from samples taken before rendering, so the camera never snaps mid-shot */
	let pickMode: 'collect' | 'use' = 'use';
	let pickShot = 0;
	let pickCall = 0;
	const pickStats = new Map<string, number[][]>();
	const pickChoice = new Map<string, number>();
	const decide = (n: number, score: (i: number) => number) => {
		const key = pickShot + ':' + pickCall++;
		if (pickMode === 'use') {
			const c = pickChoice.get(key);
			if (c !== undefined && c < n) return c;
		}
		const sc: number[] = [];
		let best = 0;
		for (let i = 0; i < n; i++) {
			sc.push(score(i));
			if (sc[i] > sc[best]) best = i;
			if (sc[i] === 2) break;
		}
		while (sc.length < n) sc.push(-1); // not evaluated in this sample
		if (pickMode === 'collect') {
			const l = pickStats.get(key) ?? [];
			l.push(sc);
			pickStats.set(key, l);
		}
		return best;
	};
	const finalizePicks = () => {
		for (const [key, l] of pickStats) {
			const n = l[0].length;
			const full = (i: number, v: number) => l.every((sc) => sc[i] === v || (sc[i] === -1 && v === 2 && l.some((o) => o[i] === 2)));
			let c = -1;
			for (let i = 0; i < n && c < 0; i++) if (l.every((sc) => sc[i] === 2)) c = i;
			if (c < 0) {
				// evaluate unevaluated candidates is not possible here: take the best total
				let bs = -1e9;
				for (let i = 0; i < n; i++) {
					const tot = l.reduce((acc, sc) => acc + (sc[i] < 0 ? 0 : sc[i]), 0);
					if (tot > bs) { bs = tot; c = i; }
				}
			}
			void full;
			pickChoice.set(key, c);
		}
	};
	const pickPos = (a: Actor, look: THREE.Vector3, fov: number, at: (sd: number) => THREE.Vector3, side: number) => {
		// never behind the face: total yaw stays within ±1.35 rad of the facing
		const SD = SIDES.filter((o) => o === 0 || Math.abs(side + o) <= 1.35);
		const posOf = (k: number) => {
			const p = at(side + SD[k % SD.length]);
			return k < SD.length ? p : look.clone().add(p.sub(look).multiplyScalar(1.35));
		};
		const i = decide(SD.length * 2, (k) => {
			const p = posOf(k);
			if (!lensClear(a, look, p)) return 0;
			return fits(p, look, fov, [a]) ? 2 : 1;
		});
		return posOf(i);
	};
	/** medium close-up: face + its counter in frame. side = preferred yaw offset from the actor's facing (rad) */
	const cu = (a: Actor, t: number, side = 0.35, dist0 = 3.3, fov = 36, up = 0.45, push = 0) => {
		const dist = dist0 * 1.25;
		up = 0.22;
		const h = hc(a);
		const s = a.root.scale.y;
		const look = h.clone().add(V(0, up * s, 0));
		const at = (sd: number) => look.clone().addScaledVector(fwd(a).applyAxisAngle(V(0, 1, 0), sd), Math.max(4.1, (dist - push) * s)).add(V(0, 0.05, 0));
		return drift(cam(pickPos(a, look, fov, at, side), look, fov, 0.008), t, 0.03);
	};
	/** two-shot: both heads in frame; searches yaw/distance for a clear, well-framed angle (faces' side first) */
	const twoSearch = (a: Actor, b: Actor, t: number, side: number, dist: number, yaw: number, up: number, fov: number, room?: { x: number; z: number; hx: number; hz: number }) => {
		const A = hc(a);
		const B = hc(b);
		const mid = A.clone().add(B).multiplyScalar(0.5).add(V(0, up, 0));
		const ab = B.clone().sub(A).setY(0).normalize();
		const n = V(-ab.z, 0, ab.x);
		if (n.dot(fwd(a).add(fwd(b))) < 0) n.multiplyScalar(-1);
		const d0 = Math.max(dist * 1.15, A.distanceTo(B) * 2.0);
		const C: [number, number][] = [];
		for (const dd of [0, 1.2, 2.4, 3.6, -0.8]) for (const yo of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05]) C.push([dd, yo]);
		const posOf = (k: number) => {
			const dir = n.clone().applyAxisAngle(V(0, 1, 0), (yaw + C[k][1]) * side);
			const d = Math.max(4.6, d0 + C[k][0]);
			return { dir, d, p: mid.clone().addScaledVector(dir, d).add(V(0, 0.1, 0)) };
		};
		const i = decide(C.length, (k) => {
			const { dir, d, p } = posOf(k);
			if (room && (Math.abs(p.x - room.x) > room.hx || Math.abs(p.z - room.z) > room.hz)) return 0;
			if (free(mid, dir, d) < d) return 0;
			if (!lensClear(a, mid, p, b) || !lensClear(b, mid, p, a)) return 0;
			return fits(p, mid, fov, [a, b]) ? 2 : 1;
		});
		return drift(cam(posOf(i).p, mid, fov, 0.005), t, 0.015);
	};
	const two = (a: Actor, b: Actor, t: number, side = 1, dist = 5.2, yaw = 0, up = 0.35, fov = 38) => twoSearch(a, b, t, side, dist, yaw, up, fov);
	void two;

	/** free distance from p along dir until a set object (people ignored) */
	let statics: THREE.Object3D[] | null = null;
	const staticList = () => {
		if (statics) return statics;
		const skip = new Set<THREE.Object3D>();
		for (const a of all) a.root.traverse((o) => skip.add(o));
		for (const pr of props) pr.traverse((o) => skip.add(o));
		for (const c of counters.values()) skip.add(c.sprite);
		statics = [];
		scene.traverse((o) => {
			if ((o as THREE.Mesh).isMesh && !skip.has(o) && o !== town.skyDome && !o.userData.decor) statics!.push(o);
		});
		return statics;
	};
	const visibleChain = (o: THREE.Object3D | null) => {
		for (let p = o; p; p = p.parent) if (!p.visible) return false;
		return true;
	};
	const freeRay = new THREE.Raycaster();
	const free = (p: THREE.Vector3, dir: THREE.Vector3, far: number, near = 1.1) => {
		freeRay.set(p, dir.clone().normalize());
		freeRay.near = near;
		freeRay.far = far + 0.35;
		const h = freeRay.intersectObjects(staticList(), false).find((x) => visibleChain(x.object));
		return h ? h.distance : far + 0.35;
	};
	// porch benches (static set dressing)
	const PORCH: [number, number, number][] = [
		[-46, -6.4, 0], [-37, -6.4, 0], [-5.5, -6.4, 0], [4.5, -6.4, 0], [11.5, -6.4, 0],
		[-41, 6.4, Math.PI], [-26, 6.4, Math.PI], [-15, 6.4, Math.PI], [-3.5, 6.4, Math.PI], [8, 6.4, Math.PI], [30, 6.4, Math.PI],
	];
	// a porch seat never stands in a tree (sitters would sit inside the trunk)
	for (let i = PORCH.length - 1; i >= 0; i--) if (town.trees.some((tr) => Math.hypot(tr.g.position.x - PORCH[i][0], tr.g.position.z - PORCH[i][1]) < 1.6)) PORCH.splice(i, 1);
	for (const [x, z] of PORCH) {
		const b = rbox(0.9, 0.12, 0.8, 0.03, mat(0x9a6a3a));
		b.position.set(x, 0.72, z);
		b.castShadow = true;
		scene.add(b);
		for (const dx of [-0.35, 0.35]) {
			const l = box(0.1, 0.72, 0.6, mat(0x6b4a2a));
			l.position.set(x + dx, 0.36, z);
			scene.add(l);
		}
	}

	// =================== recurring blocking ===================
	const p3 = (a: Actor, v: THREE.Vector3, ry = 0) => put(a, v.x, null, v.z, ry);
	const late: (() => void)[] = []; // runs after the alive layer (hand-held props follow the final arm pose)
	const coverEyes = (a: Actor) => {
		a.arms[0].rotation.set(-2.45, 0, 0.62);
		a.arms[1].rotation.set(-2.45, 0, -0.62);
		a.head.rotation.x += 0.12;
	};
	/** crouch ("jongkok"): k 0 → standing, 1 → down, hugging the knees */
	const crouch = (a: Actor, k = 1) => {
		if (k <= 0) return;
		a.legs[0].rotation.x = a.legs[1].rotation.x = 1.45 * k;
		a.root.position.y += (0.25 - a.hip) * a.root.scale.y * k;
		a.root.userData.pose = k > 0.5 ? 'kneel' : 'stand';
		F.air.add(a);
		a.arms[0].rotation.set(-0.95 * k, 0, 0.32 * k);
		a.arms[1].rotation.set(-0.95 * k, 0, -0.32 * k);
		a.body.rotation.x = 0.12 * k;
	};
	const run = (a: Actor, t: number) => {
		walkCycle(a, t, 1, 2.3, 0.9);
		F.air.add(a); // short flight phase
	};
	/** move along a polyline at speed v from t0 (returns progress 0..1) */
	const path = (a: Actor, pts: THREE.Vector3[], t: number, t0: number, v: number, mode: 'walk' | 'run' | 'skip' = 'run', ry0?: number) => {
		let d = (t - t0) * v;
		let total = 0;
		for (let i = 1; i < pts.length; i++) total += pts[i].distanceTo(pts[i - 1]);
		if (d <= 0) {
			p3(a, pts[0], ry0 ?? faceTo(pts[0], pts[1]));
			return 0;
		}
		for (let i = 1; i < pts.length; i++) {
			const L0 = pts[i].distanceTo(pts[i - 1]);
			if (d <= L0 || i === pts.length - 1) {
				const k = Math.min(1, d / L0);
				const p = lerpV(pts[i - 1], pts[i], k);
				p3(a, p, faceTo(pts[i - 1], pts[i]));
				if (d < total) {
					if (mode === 'walk') walk(a, t);
					else if (mode === 'skip') {
						walkCycle(a, t, 1, 2.0, 0.7);
						const hop = Math.abs(Math.sin(t * Math.PI * 2.0)) * 0.16;
						a.root.position.y += hop;
						F.air.add(a);
					} else run(a, t);
				}
				return Math.min(1, ((t - t0) * v) / total);
			}
			d -= L0;
		}
		return 1;
	};
	const torch = (i: number, a: Actor, arm = 1, target?: THREE.Vector3, k = 1, raise = -1.35) => {
		const tc = torches[i];
		a.arms[arm].rotation.set(raise, 0, arm ? -0.06 : 0.06);
		late.push(() => {
			const h = hand(a, arm);
			tc.g.visible = true;
			tc.g.position.copy(h);
			const tg = target ?? h.clone().add(fwd(a).multiplyScalar(6)).add(V(0, -1.7, 0));
			const d = tg.clone().sub(h);
			tc.g.rotation.set(Math.atan2(-d.y, Math.hypot(d.x, d.z)), Math.atan2(d.x, d.z), 0);
			tc.on(k);
			F.held.add(tc.g);
		});
	};
	/** a torch lying on the ground, still on */
	const torchDown = (i: number, p: THREE.Vector3, ry: number) => {
		const tc = torches[i];
		tc.g.visible = true;
		tc.g.position.copy(p).add(V(0, 0.09, 0));
		tc.g.rotation.set(0.02, ry, 0);
		tc.on(0.8);
	};
	const holdSandal = (a: Actor, arm = 1) =>
		late.push(() => {
			sandal.visible = true;
			sandal.position.copy(hand(a, arm)).add(V(0, -0.02, 0));
			sandal.rotation.set(-1.2, a.root.rotation.y, 0);
			F.held.add(sandal);
		});
	const hugArms = (a: Actor, k = 1, lift = 0) => {
		a.arms[0].rotation.set(-1.4 * k - lift, 0, 0.72 * k);
		a.arms[1].rotation.set(-1.4 * k - lift, 0, -0.72 * k);
	};
	const yellArm = (a: Actor) => a.arms[0].rotation.set(-2.3, 0, 0.5); // hand cupped at the mouth

	// ---------- the five friends before the azan (one timeline used by every shot) ----------
	const REX_N04 = V(-8.2, 0, 4.4);
	const START = new Map<Actor, THREE.Vector3>([
		[bacon, V(-6.0, 0, 1.8)], [noob, V(-7.9, 0, 0.2)], [dina, V(-8.4, 0, 2.6)], [twin1, V(-10.1, 0, 0.9)], [twin2, V(-12.3, 0, 0.6)],
	]);
	const T_RUN = W('R01', 1) - 0.1;
	const ROUTE = new Map<Actor, { pts: THREE.Vector3[]; t0: number; v: number; ry: number; mode: 'run' | 'skip' }>([
		[bacon, { pts: [START.get(bacon)!, V(-7.8, 0, -3.65), V(-3.3, 0, -3.65)], t0: T_RUN + 0.1, v: 3.0, ry: Math.PI, mode: 'run' }],
		[noob, { pts: [START.get(noob)!, V(-15.6, 0, -4.0), V(-15.6, 0, -6.8), V(-17.6, 0, -6.8)], t0: T_RUN + 0.2, v: 3.6, ry: 0, mode: 'run' }],
		[twin2, { pts: [START.get(twin2)!, V(-24.2, 0, 0.6), V(-24.2, 0, -7.4), V(-25.98, 0, -7.4)], t0: T_RUN - 0.3, v: 4.1, ry: 0, mode: 'run' }],
		[twin1, { pts: [START.get(twin1)!, V(-24.2, 0, 0.9), V(-24.2, 0, -7.4), V(-25.02, 0, -7.4)], t0: T_RUN + 0.05, v: 4.1, ry: 0, mode: 'run' }],
		[dina, { pts: [START.get(dina)!, V(-10.3, 0, 3.6), V(-10.3, 0, 15.4), V(-14.5, 0, 15.4)], t0: S('R02') + 0.05, v: 3.2, ry: 0, mode: 'skip' }],
	]);
	const SANDAL_AT = W('R01', 1) + 3.6;
	const friendsTown = (t: number, look?: THREE.Vector3) => {
		const crouched: Actor[] = [];
		for (const a of friends) {
			const r = ROUTE.get(a)!;
			const s = START.get(a)!;
			if (t < r.t0) {
				p3(a, s, faceTo(s, look ?? (t < S('R01') ? REX_N04 : COUNT)));
				breathe(a, t, friends.indexOf(a) * 2);
				fc(a, { mouth: 'grin', open: 0.5 }, t, 30 + friends.indexOf(a));
				continue;
			}
			const k = path(a, r.pts, t, r.t0, r.v, r.mode);
			if (k >= 1) {
				if (a === dina) {
					p3(a, r.pts[r.pts.length - 1], -Math.PI / 2); // behind the houses: out of sight
					breathe(a, t, 9);
					continue;
				}
				a.root.rotation.y = r.ry;
				crouch(a, seg(t, r.t0 + 1e-3 + r.pts.reduce((acc, p, i) => acc + (i ? p.distanceTo(r.pts[i - 1]) : 0), 0) / r.v, r.t0 + 0.35 + r.pts.reduce((acc, p, i) => acc + (i ? p.distanceTo(r.pts[i - 1]) : 0), 0) / r.v));
				crouched.push(a);
				a.arms[0].rotation.set(-0.35, 0, 0.25); // hands on the knees: nothing pokes into the hiding spot
				a.arms[1].rotation.set(-0.35, 0, -0.25);
				fc(a, { mouth: 'grin', open: 0.4, eyes: 'open' }, t, 30 + friends.indexOf(a));
			} else fc(a, { mouth: 'grin', open: 0.6 }, t, 30 + friends.indexOf(a));
		}
		if (crouched.includes(twin2) && twin1.root.position.distanceTo(twin2.root.position) < 2.2) touch(twin1, twin2);
		if (t > SANDAL_AT) sandalDown();
	};
	const sandalDown = () => {
		sandal.visible = true;
		sandal.position.set(-4.75, 0.18, -3.3);
		sandal.rotation.set(0, 0.6, 0);
	};

	// ---------- the search party in the garden ----------
	const LINE: [number, number][] = [[0.2, 0], [-1.0, 2.4], [2.3, 0.4], [-2.0, -0.3], [1.3, 2.5], [-2.8, 4.6], [0.2, 4.7], [2.9, 4.6]];
	const lineZ = (t: number) => lerp(20.5, 8.5, seg(t, S('N20') + 1.6, S('N25') - 0.5));
	const searchLine = (t: number, skip: Actor[] = [], call = 0) => {
		const z0 = lineZ(t);
		const moving = t > S('N20') + 1.6 && t < S('N25') - 0.5;
		searchers.forEach((a, i) => {
			if (skip.includes(a)) return;
			const [ox, oz] = LINE[i];
			const p = K(ox, z0 + oz);
			p3(a, p, Math.PI + Math.sin(t * 0.7 + i) * 0.25);
			if (moving) walk(a, t + i * 0.31, 0.8);
			else breathe(a, t, i);
			// torches sweep left and right
			const sw = Math.sin(t * 0.9 + i * 1.7) * 2.6;
			torch(i, a, 1, K(ox + sw, z0 + oz - 6.5).add(V(0, 0.2, 0)));
			const calling = call > 0 && Math.sin(t * 2.2 + i * 1.3) > 0.1 - call;
			if (calling) yellArm(a);
			fc(a, calling ? { mouth: 'yell', open: 0.5 + 0.4 * Math.abs(Math.sin(t * 8 + i)), browTilt: 0.35 } : { mouth: 'flat', browTilt: 0.4 }, t, 40 + i);
		});
	};
	const hide = (a: Actor, t: number, f: Partial<Face> = {}, k = 1) => {
		p3(a, HIDE, Math.PI);
		crouch(a, k);
		breathe(a, t, 2, 1.6);
		fc(a, { mouth: 'frown', browTilt: 0.5, ...f }, t, 2);
	};
	let shadowOn = false;
	void [kneel, hold];
	// ---------- town ambience: walkers, porch sitters, traffic, schoolyard ----------
	type Walker = { a: Actor; x0: number; z: number; v: number };
	const walkers: Walker[] = [];
	// four sidewalk lanes (two per side), same speed and direction per side so nobody overlaps
	// old and classic walkers interleaved: the bacon / noob crowd is spread over the whole street
	const WALKERS: Actor[] = [];
	const oldW = [...npcs.slice(18, 30), ...npcs.slice(40, 64)];
	for (let i = 0; i < Math.max(oldW.length, classic.length); i++) {
		if (oldW[i]) WALKERS.push(oldW[i]);
		if (classic[i] && i < 10) WALKERS.push(classic[i]);
	}
	const SPAN = 90;
	const PER_LANE = Math.ceil(WALKERS.length / 4);
	WALKERS.forEach((a, i) => {
		const lane = i % 4;
		const z = [3.45, 4.55, -3.45, -4.55][lane];
		const v = lane < 2 ? -1.05 : 1.05; // one direction per sidewalk: nobody has to pass anybody
		const gap = SPAN / PER_LANE;
		walkers.push({ a, x0: -60 + Math.floor(i / 4) * gap + (lane % 2) * gap * 0.5 + (lane >= 2 ? gap * 0.25 : 0), z, v });
	});
	const wx = (w: Walker, t: number) => ((((w.x0 + w.v * t + 60) % SPAN) + SPAN) % SPAN) - 60;
	const trafficX = (j: number, t: number) => {
		const dir = j % 2 ? -1 : 1;
		const v = dir > 0 ? 5 : 4;
		return ((((Math.floor(j / 2) * 40 + (j % 2) * 20 + dir * v * t) % 120) + 120) % 120) - 70;
	};
	const blocked = (x: number, z: number, clear: [number, number, number][]) => clear.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);
	/** decided once per shot so a person never pops in or out mid-shot (owner decision 9) */
	const shotHide = new Map<number, Set<string>>();
	const hiddenFor = (shotIdx: number, sh: Shot, t0: number, t1: number) => {
		let s = shotHide.get(shotIdx);
		if (s) return s;
		s = new Set();
		for (let k = 0; k <= 12; k++) {
			const t = lerp(t0, t1, k / 12);
			walkers.forEach((w, i) => {
				if (blocked(wx(w, t), w.z, sh.clear) || inLens(shotIdx, wx(w, t), w.z) || Math.abs(wx(w, t)) > 58) s!.add('w' + i);
			});
			scooters.forEach((_, j) => {
				const x = trafficX(j, t);
				if (blocked(x, j % 2 ? -1.6 : 1.6, sh.clear) || inLens(shotIdx, x, j % 2 ? -1.6 : 1.6) || x > 50 || x < -66) s!.add('s' + j);
			});
		}
		shotHide.set(shotIdx, s);
		return s;
	};
	const lens = new Map<number, [THREE.Vector3, THREE.Vector3][]>();
	const inLens = (shotIdx: number, x: number, z: number) =>
		(lens.get(shotIdx) ?? []).some(([a, b]) => {
			const abx = b.x - a.x, abz = b.z - a.z;
			const L2 = abx * abx + abz * abz || 1;
			const k = Math.max(-1.5 / Math.sqrt(L2), Math.min(1, ((x - a.x) * abx + (z - a.z) * abz) / L2));
			return Math.hypot(a.x + abx * k - x, a.z + abz * k - z) < 1.6;
		});
	let curShot = 0;
	let curT0 = 0;
	let curT1 = 0;
	const ambient = (t: number, sh: Shot) => {
		// people are out only before the azan (decided per shot: nobody vanishes mid-shot)
		if (!(sh.o.amb ?? (sh.set === 'town' && sh.at < S('N07')))) return;
		const hide = hiddenFor(curShot, sh, curT0, curT1);
		// porch sitters
		PORCH.forEach(([x, z, ry], j) => {
			if (blocked(x, z, sh.clear) || inLens(curShot, x, z)) return;
			const a = npcs[j];
			put(a, x, 0, z, ry);
			sit(a, 0.78);
			breathe(a, t, j);
			a.head.rotation.y = Math.sin(t * 0.5 + j * 1.7) * 0.5;
			if (j % 3 === 0) a.arms[1].rotation.set(-1.6 + Math.sin(t * 7 + j) * 0.25, 0, -0.3);
			else a.arms[0].rotation.x = a.arms[1].rotation.x = -0.4;
			const talking = j % 2 === 0 && Math.sin(t * 0.9 + j * 2.1) > 0.1;
			fc(a, talking ? { mouth: 'o', open: 0.3 + 0.5 * Math.abs(Math.sin(t * 9 + j)) } : { mouth: j % 3 ? 'smile' : 'flat' }, t, j + 10);
		});
		// classic avatars hanging out on the curb in pairs: chatting, waving, showing a phone, a kid hopping
		CLASSIC_SPOTS.forEach(([sx, sz], j) => {
			if (sx === -12) return; // the rule sign stands there in this episode
			const side = sz > 0 ? 1 : -1;
			[0, 1].forEach((k) => {
				const a = classic[10 + j * 2 + k];
				const x = sx + (k ? 1.05 : -1.05);
				if (blocked(x, sz, sh.clear) || inLens(curShot, x, sz)) return;
				// face each other, turned 0.55 rad toward the street (the lens side)
				const ry = side > 0 ? (k ? 1.5 * Math.PI - 0.4 : Math.PI / 2 + 0.4) : k ? -Math.PI / 2 + 0.4 : Math.PI / 2 - 0.4;
				put(a, x, null, sz, ry);
				breathe(a, t, 70 + j * 2 + k);
				const act = (j + k) % 4;
				if (act === 0) talking.set(a, 0.55 + 0.45 * Math.max(0, Math.sin(t * 1.1 + j)));
				else if (act === 1) a.arms[1].rotation.set(-2.7, 0, -0.35 + Math.sin(t * 6 + j) * 0.35); // waving
				else if (act === 2) a.arms[1].rotation.set(-1.25, 0, 0.25); // looking at a phone
				else if (j % 2 === 0) {
					const hop = Math.max(0, Math.sin(t * 5 + j));
					a.root.position.y += hop * 0.3;
					if (hop > 0.02) F.air.add(a);
				}
				const chat = act === 0 && Math.sin(t * 9 + j) > 0;
				fc(a, chat ? { mouth: 'o', open: 0.4 + 0.4 * Math.abs(Math.sin(t * 10 + j)) } : act === 2 ? { mouth: 'flat', lookY: -0.6 } : { mouth: 'grin', open: 0.4 }, t, 80 + j * 2 + k);
				if (act === 2) a.head.rotation.x = 0.35;
			});
		});
		// sidewalk walkers (people walk freely in this town)
		walkers.forEach((w, i) => {
			if (hide.has('w' + i)) return;
			const x = wx(w, t);
			put(w.a, x, null, w.z, w.v > 0 ? Math.PI / 2 : -Math.PI / 2);
			walk(w.a, t + i * 0.37, 1);
			fc(w.a, { mouth: i % 3 ? 'smile' : 'flat' }, t, 20 + i);
		});
		// scooter traffic
		scooters.forEach((sc, j) => {
			if (hide.has('s' + j)) return;
			const dir = j % 2 ? -1 : 1;
			const x = trafficX(j, t);
			const z = dir > 0 ? 1.6 : -1.6;
			put(sc, x, 0.01, z, dir > 0 ? Math.PI / 2 : -Math.PI / 2);
			const r = npcs[11 + j];
			put(r, x - dir * 0.35, 0.01, z, sc.rotation.y);
			sit(r, 0.01 + 0.95);
			r.arms[0].rotation.x = r.arms[1].rotation.x = -1.3;
			F.held.add(sc);
			fc(r, {}, t, 50 + j);
		});
		// schoolyard kids behind the fence
		for (let j = 0; j < 6; j++) {
			const a = npcs[32 + j];
			const x = 38.4 + j * 1.25;
			const z = -9.2 - (j % 3) * 1.3;
			if (blocked(x, z, sh.clear) || inLens(curShot, x, z)) continue;
			put(a, x, 0, z, Math.sin(j * 1.9) * 1.5);
			if (j % 3 === 0) {
				a.root.position.y += Math.abs(Math.sin(t * 4 + j)) * 0.35;
				a.arms[0].rotation.x = a.arms[1].rotation.x = -2.4;
				F.air.add(a);
			} else if (j % 3 === 1) walk(a, t + j, 0.8);
			else breathe(a, t, j);
			fc(a, { mouth: 'grin', open: 0.5 }, t, 60 + j);
		}
	};

	// =====================================================================
	// SHOT LIST — every cut on an utterance or a word of the audio
	// =====================================================================
	const shots: Shot[] = [];
	// before the azan the play street and the hiding spots stay clear of walkers
	const add = (at: number, set: SetName, run: Shot['run'], o: Opt = {}) =>
		shots.push({ at, set, run, o, clear: [...(o.clear ?? []), ...(set === 'town' && at < S('N07') ? ([[-24, -3, 5.5], [-16, -4, 4.5]] as [number, number, number][]) : [])] });
	const PLAY: [number, number, number] = [-9, 0, 9]; // walkers keep away from the play street
	const FLASH = { warm: 1 };

	// ---- S01 HOOK: the rule ----
	add(S('N01'), 'town', (_t, u) => cam(lerpV(V(-31, 15, 21), V(-24, 9.5, 15), ease(u)), V(-12, 1.6, 0), 46, 0.0008));
	add(W('N01', 3) - 0.1, 'town', (_t, u) => ({ insert: true, ...cam(lerpV(V(-11.8, 2.2, 1.6), V(-12.1, 2.15, 2.4), u), V(-12.6, 2.0, 5.75), 40, 0.004) }));
	add(W('N01', 7) - 0.1, 'town', (t) => {
		// kids chasing each other in a circle on the street (golden afternoon)
		[rex, ...friends].forEach((a, i) => {
			const ph = t * 0.55 + (i / 6) * Math.PI * 2;
			put(a, -9.5 + Math.cos(ph) * 2.4, null, 1.0 + Math.sin(ph) * 2.4, ph + Math.PI);
			run(a, t + i * 0.2);
			fc(a, { mouth: 'grin', open: 0.7, eyes: i % 2 ? 'smile' : 'open' }, t, i);
		});
		return cam(V(-9.5, 19.5, -2.0), V(-9.5, 0.4, 1.0), 40, 0.001);
	}, { clear: [PLAY] });
	add(S('N02'), 'town', (_t, u) => ({ insert: true, ...cam(lerpV(V(-12.5, 2.05, 3.1), V(-12.56, 2.02, 3.9), ease(u)), V(-12.6, 2.0, 5.75), 34, 0.006) }));
	add(W('N02', 4) - 0.1, 'town', (_t, u) => cam(lerpV(V(-45.2, 1.7, 1.6), V(-45.8, 1.9, 0.6), u), V(-51.4, 7.4, -9), 46, 0.001));
	add(S('N03'), 'kebun', (_t, u) => cam(lerpV(K(0.6, 2.3, 23), K(0.3, 2.5, 14), u).setY(lerp(2.3, 2.5, u)), K(0, 2.6, 0).setY(2.6), 46, 0.001));
	add(W('N03', 4) - 0.1, 'kebun', (_t, u) => cam(lerpV(K(4.6, 1.8, -5.2), K(2.6, 1.8, -6.4), u).setY(1.8), K(0, 1.3, -1.8).setY(1.3), 44, 0.002));
	add(W('N03', 7) - 0.1, 'kebun', (_t, u) => cam(lerpV(K(0.5, 6, 9), K(0.5, 14, 13), ease(u)), K(0, 1.0, 3), 50, 0.0008));

	// ---- S02 you count ----
	add(S('N04'), 'town', (t, u) => {
		p3(rex, V(-10.0, 0, 4.4), Math.PI - 0.25);
		idle(rex, t, 2, { mouth: 'smile', lookY: 0.5, lookX: 0.4, browTilt: -0.2 });
		rex.arms[0].rotation.set(-1.2, 0, 0.9);
		rex.arms[1].rotation.set(-1.2, 0, -0.9); // arms crossed: "nggak percaya"
		rex.head.rotation.z = 0.12 * seg(u, 0.2, 0.5);
		return cu(rex, t, 0.25, 3.4, 36, 0.4, u * 0.3);
	}, { clear: [PLAY] });
	add(W('N04', 4) - 0.1, 'town', (t) => {
		// your point of view: everybody points at you
		friendsTown(t);
		for (const a of friends) a.arms[1].rotation.set(-1.55, 0, -0.1);
		return cam(V(-5.0, 10, 12.5), V(-8.2, 0.9, 1.4), 44, 0.001);
	}, { clear: [PLAY] });
	add(W('N04', 6) - 0.1, 'town', (t, u) => {
		p3(rex, REX_N04, Math.PI);
		idle(rex, t, 2, { mouth: 'grin', open: 0.5, sweat: seg(u, 0.3, 0.8) * 0.6, browTilt: 0.3 });
		rex.arms[1].rotation.set(-2.5, 0, -0.35); // scratches his head
		return cu(rex, t, 0.1, 3.4, 36, 0.4, u * 0.3);
	}, { clear: [PLAY] });
	const counting = (t: number, id: string, f: Partial<Face> = {}) => {
		p3(rex, COUNT, 0);
		breathe(rex, t, 2);
		coverEyes(rex);
		talk(rex, id, t, { eyes: 'smile', ...f }, false, 2);
	};
	add(S('R01'), 'town', (t, u) => {
		counting(t, 'R01');
		return cam(lerpV(V(-4.8, 2.0, 7.4), V(-5.1, 2.0, 7.2), u), hc(rex).add(V(0, 0.1, 0)), 38, 0.004);
	}, { clear: [PLAY] });
	add(W('R01', 1) - 0.1, 'town', (t) => {
		counting(t, 'R01');
		friendsTown(t);
		return cam(V(-10.3, 11, 11), V(-9.5, 0.4, -1.0), 52, 0.001);
	}, { clear: [PLAY, [-24, -3, 6]] });
	add(S('N05'), 'town', (t, u) => {
		counting(t, 'R01');
		friendsTown(t);
		return cam(lerpV(V(-10.5, 10, -10.5), V(-11.5, 11.5, -11.5), u), V(-14, 0, -1.5), 58, 0.0006);
	}, { clear: [PLAY, [-24, -3, 6]] });
	add(W('N05', 3) - 0.1, 'town', (t, u) => {
		friendsTown(t);
		bacon.head.rotation.y = 0.3 * Math.sin(t * 2);
		fc(bacon, { mouth: 'grin', open: 0.6, lookX: 0.5 }, t, 31);
		return cu(bacon, t, 0.2, 3.3, 36, 0.3, u * 0.3);
	}, { clear: [PLAY, [-3, -6, 4]] });
	add(W('N05', 6) - 0.1, 'town', (t, u) => {
		friendsTown(t);
		fc(noob, { mouth: 'grin', open: 0.5, lookY: 0.3 }, t, 32);
		const h = hc(noob);
		return cam(lerpV(V(-17.1, 2.9, -1.6), V(-17.3, 2.8, -2.1), u), h.add(V(0, -0.1, 0)), 36, 0.004);
	}, { clear: [PLAY, [-15, -6, 4]] });
	add(W('N05', 8) - 0.1, 'town', (t, u) => {
		friendsTown(t);
		twin1.arms[1].rotation.set(-2.35, 0, -0.55); // "sst!"
		twin2.arms[0].rotation.set(-2.35, 0, 0.55);
		const mid = hc(twin1).add(hc(twin2)).multiplyScalar(0.5);
		return cam(lerpV(V(-25.5, 2.8, -1.4), V(-25.5, 2.7, -2.0), u), mid.add(V(0, -0.15, 0)), 46, 0.004);
	}, { clear: [PLAY, [-25, -5, 4]] });
	add(W('N05', 10) - 0.1, 'town', (t, u) => {
		counting(t, 'R01');
		friendsTown(t, V(-6.5, 0, -2.5));
		const k = seg(u, 0.25, 0.55);
		fc(dina, { mouth: 'grin', open: 0.5, eyes: u > 0.45 ? 'smile' : 'open', browTilt: 0.15 }, t, 34);
		dina.arms[1].rotation.set(-2.6, 0, -0.3 + Math.sin(t * 9) * 0.3 * k); // a cute little wave
		dina.head.rotation.z = 0.2 * k;
		return cu(dina, t, 0.0, 3.2, 36, 0.3, u * 0.4);
	}, { clear: [PLAY] });
	add(S('R02'), 'town', (t, u) => {
		counting(t, 'R02');
		return cam(lerpV(V(-5.0, 2.4, 6.9), V(-5.3, 2.3, 6.7), u), hc(rex).add(V(0, 0.05, 0)), 32, 0.005);
	}, { clear: [PLAY] });
	add(W('R02', 1) - 0.1, 'town', (t, u) => {
		p3(rex, COUNT, lerp(0, 2.2, seg(u, 0.45, 0.95)));
		breathe(rex, t, 2);
		const up = seg(u, 0, 0.25);
		rex.arms[0].rotation.set(lerp(-2.45, -2.9, up), 0, lerp(0.62, 0.4, up));
		rex.arms[1].rotation.set(lerp(-2.45, -2.9, up), 0, lerp(-0.62, -0.4, up));
		talk(rex, 'R02', t, { mouth: 'yell' }, true, 2);
		return cam(V(-4.4, 2.3, 4.4), V(-8.2, 1.9, 4.95), 44, 0.003);
	}, { clear: [PLAY] });
	add(W('R02', 2) - 0.1, 'town', (t, u) => {
		p3(rex, COUNT, Math.PI);
		breathe(rex, t, 2);
		talk(rex, 'R02', t, { mouth: 'grin', browTilt: -0.25 }, true, 2);
		rex.arms[1].rotation.set(-1.6, 0, -0.1); // "aku cari!"
		return cam(lerpV(V(-10.2, 2.0, 1.4), V(-10.0, 2.0, 1.8), u), hc(rex).add(V(0, 0.15, 0)), 40, 0.004);
	}, { clear: [PLAY] });

	// ---- S03 the azan ----
	add(S('N06'), 'town', (t, u) => {
		p3(rex, V(-8.6, 0, 4.4), Math.PI);
		idle(rex, t, 2, { mouth: 'o', open: 0.3, lookY: 0.7 * seg(u, 0.3, 0.7) });
		rex.head.rotation.x = -0.25 * seg(u, 0.3, 0.7);
		rex.legs[0].rotation.x = -0.35; // frozen mid-step
		return cu(rex, t, 0.35, 3.4, 36, 0.4, u * 0.3);
	}, { clear: [PLAY] });
	add(W('N06', 3) - 0.1, 'town', (_t, u) => cam(lerpV(V(-45.4, 1.5, 0.8), V(-46.2, 1.6, -0.2), u), V(-51.4, 7.6, -9), 44, 0.001));
	add(W('N06', 5) - 0.1, 'town', (t, u) => {
		p3(rex, V(-8.6, 0, 4.4), Math.PI);
		idle(rex, t, 2, { mouth: 'flat' });
		return cam(lerpV(V(-5.6, 8.0, 7.4), V(-6.2, 7.8, 7.1), u), V(-22, 1.0, -2), 52, 0.0008);
	}, { clear: [PLAY] });

	// ---- S04 searching ----
	add(S('N07'), 'town', (t) => {
		const x = -11.5 - (t - S('N07')) * 1.25;
		put(rex, x, null, -4.0, -Math.PI / 2);
		walk(rex, t);
		rex.head.rotation.y = Math.sin(t * 1.4) * 0.45;
		fc(rex, { mouth: 'smile', lookX: Math.sin(t * 1.4) * 0.5 }, t, 2);
		return cam(V(x - 4.2, 2.2, -1.2), hc(rex).add(V(0, 0.2, 0)), 40, 0.003);
	});
	add(W('N07', 3) - 0.1, 'town', (t, u) => {
		p3(rex, V(-25.5, 0, -4.7), Math.PI);
		breathe(rex, t, 2);
		rex.body.rotation.x = 0.28 * seg(u, 0, 0.4);
		rex.arms[0].rotation.set(-1.25, 0, 0.3);
		rex.arms[1].rotation.set(-1.25, 0, -0.3);
		fc(rex, { mouth: 'grin', open: 0.4, lookY: -0.5 }, t, 2);
		return cam(V(-25.1, 2.4, -9.9), hc(rex).add(V(0, 0.05, 0)), 40, 0.004);
	});
	add(W('N07', 7) - 0.1, 'town', (_t, u) => ({ insert: true, ...cam(lerpV(V(-21.8, 2.3, -4.4), V(-22.2, 2.2, -4.8), u), V(-25.5, 0.6, -7.2), 44, 0.004) }));
	add(S('N08'), 'town', (t, u) => {
		p3(rex, V(-17.6, 0, -4.0), Math.PI);
		breathe(rex, t, 2);
		const k = seg(u, 0.1, 0.6);
		rex.arms[0].rotation.set(-1.4, 0, 0.3 + 0.4 * k);
		rex.arms[1].rotation.set(-1.4, 0, -0.3 - 0.4 * k);
		rex.body.rotation.x = 0.15;
		fc(rex, { mouth: 'grin', open: 0.4, lookY: -0.3 }, t, 2);
		return cam(V(-15.9, 2.4, -7.1), hc(rex).add(V(0, 0.05, 0)), 40, 0.004);
	});
	add(W('N08', 2) - 0.1, 'town', (t, u) => {
		// a chicken bursts out of the bush
		const k = seg(u, 0.05, 0.5);
		chicken.visible = true;
		chicken.position.set(lerp(-17.6, -19.6, k), -0.02 + Math.sin(k * Math.PI) * 1.4, lerp(-6.6, -5.4, k));
		chicken.rotation.set(0, -1.2 + Math.sin(t * 20) * 0.15 * (1 - k), 0);
		const j = seg(u, 0.1, 0.3);
		p3(rex, V(-17.6 - j * 0.3, 0, -4.0 + j * 0.5), Math.PI + 0.3 * j);
		breathe(rex, t, 2);
		rex.arms[0].rotation.set(-2.4 * j, 0, 0.5);
		rex.arms[1].rotation.set(-2.4 * j, 0, -0.5);
		fc(rex, { mouth: 'yell', open: 0.8 * j, pupil: 0.6, browTilt: 0.5 }, t, 2);
		return cam(V(-14.6, 2.3, -7.2), V(-17.2, 2.4, -4.3), 46, 0.003);
	});
	add(S('N09'), 'town', (t, u) => {
		p3(rex, V(-4.0, 0, 0.05), Math.PI);
		breathe(rex, t, 2);
		rex.arms[0].rotation.set(-0.75, 0, 0.2);
		rex.arms[1].rotation.set(-0.75, 0, -0.2);
		fc(rex, { mouth: 'flat', lookY: -0.4 }, t, 2);
		rex.head.rotation.x = 0.2 * seg(u, 0.2, 0.6);
		return cam(V(-3.3, 2.7, -6.4), hc(rex).add(V(0, 0.05, 0)), 40, 0.004);
	});
	add(W('N09', 3) - 0.1, 'town', (_t, u) => {
		sandalDown();
		return { insert: true, ...cam(lerpV(V(-3.6, 0.95, -4.7), V(-3.9, 0.85, -4.4), u), V(-4.75, 0.22, -3.3), 40, 0.01) };
	});
	add(W('N09', 7) - 0.1, 'town', (t, u) => {
		p3(rex, V(-5.6, 0, -4.4), Math.PI / 2 + 0.3);
		breathe(rex, t, 2);
		rex.arms[1].rotation.set(-1.9, 0, -0.25);
		holdSandal(rex, 1);
		fc(rex, { mouth: 'flat', browTilt: -0.15, lookX: 0.3 }, t, 2);
		return cu(rex, t, 0.3, 3.3, 36, 0.4, u * 0.3);
	});
	add(S('R03'), 'town', (t, u) => {
		p3(rex, V(-5.6, 0, -4.4), Math.PI - 0.4);
		breathe(rex, t, 2);
		rex.arms[1].rotation.set(-1.9, 0, -0.25);
		holdSandal(rex, 1);
		yellArm(rex);
		talk(rex, 'R03', t, { browTilt: 0.2 }, true, 2);
		return cu(rex, t, 0.2, 3.4, 36, 0.4, u * 0.2);
	});
	add(W('R03', 1) - 0.1, 'town', (t, u) => {
		p3(rex, V(-7.2, 0, -0.3), Math.PI);
		breathe(rex, t, 2);
		rex.arms[1].rotation.set(-2.6, 0, -0.25);
		holdSandal(rex, 1);
		talk(rex, 'R03', t, { browTilt: -0.3 }, true, 2);
		return cam(lerpV(V(-6.2, 5.0, -8.6), V(-6.4, 5.8, -9.4), u), V(-7.2, 1.0, -0.3), 50, 0.001);
	});

	// ---- S05 lamps, night, nobody ----
	add(S('N10'), 'town', (t) => {
		p3(rex, V(-7.2, 0, -0.2), 0.2);
		idle(rex, t, 2, { mouth: 'flat', lookY: 0.8 });
		rex.head.rotation.x = -0.3;
		holdSandal(rex, 1);
		rex.arms[1].rotation.set(-0.5, 0, -0.1);
		return { insert: true, ...cam(V(-5.3, 2.2, 1.6), V(-6, 4.05, 4.75), 42, 0.003) };
	});
	add(W('N10', 4) - 0.1, 'town', (t) => {
		p3(rex, V(-7.2, 0, -0.2), -Math.PI / 2 + 0.3);
		idle(rex, t, 2, { mouth: 'o', open: 0.3 });
		holdSandal(rex, 1);
		rex.arms[1].rotation.set(-0.5, 0, -0.1);
		return cam(V(4.5, 6.8, 7.5), V(-26, 1.5, -1), 46, 0.0006);
	});
	add(W('N10', 7) - 0.1, 'town', (t, u) => {
		p3(rex, V(-7.2, 0, -0.2), 0);
		idle(rex, t, 2, { mouth: 'frown' });
		holdSandal(rex, 1);
		rex.arms[1].rotation.set(-0.5, 0, -0.1);
		return cam(lerpV(V(-7.0, 7.5, 3.5), V(-7.4, 12, 4.2), ease(u)), V(-7.2, 0.4, -0.2), 50, 0.0006);
	});
	add(S('N11'), 'town', (t, u) => {
		p3(rex, V(-7.2, 0, -0.2), Math.PI + 0.2);
		idle(rex, t, 2, { mouth: 'frown', browTilt: 0.5, lookX: -0.3 });
		holdSandal(rex, 1);
		rex.arms[1].rotation.set(-0.5, 0, -0.1);
		return cu(rex, t, 0.3, 3.5, 36, 0.4, u * 0.3);
	});
	add(W('N11', 1) - 0.1, 'town', (t, u) => {
		p3(rex, V(-7.2, 0, -0.2), Math.PI + 0.2);
		idle(rex, t, 2, { mouth: 'frown', browTilt: 0.6, pupil: 0.7, sweat: 0.6 });
		holdSandal(rex, 1);
		rex.arms[1].rotation.set(-0.5, 0, -0.1);
		return cu(rex, t, -0.35, 3.3, 34, 0.4, u * 0.5);
	});

	// ---- S06 dark houses ----
	add(S('N12'), 'town', (t) => {
		path(rex, [V(-7.2, 0, -0.3), V(-11.2, 0, -4.4), DINA_DOOR], t, S('N12'), 3.3);
		fc(rex, { mouth: 'o', open: 0.5, browTilt: 0.4 }, t, 2);
		return cam(V(-15.4, 2.3, -4.4), hc(rex).add(V(0, 0.1, 0)), 44, 0.003);
	});
	add(W('N12', 5) - 0.1, 'town', (t, u) => {
		p3(rex, DINA_DOOR, Math.PI);
		breathe(rex, t, 2);
		rex.arms[1].rotation.set(-1.45 + Math.max(0, Math.sin(t * 14)) * 0.25 * (1 - seg(u, 0.5, 0.8)), 0, -0.1); // knock knock
		rex.head.rotation.y = -0.6;
		fc(rex, { mouth: 'flat', browTilt: 0.4 }, t, 2);
		return cam(lerpV(V(-8.5, 2.2, -5.4), V(-8.7, 2.2, -5.6), u), V(-11.9, 2.0, -7.0), 44, 0.002);
	});
	add(S('N13'), 'town', (t) => {
		path(rex, [V(-9.6, 0, -3.0), V(-4.0, 0, 3.4)], t, S('N13') - 0.1, 3.6);
		fc(rex, { mouth: 'o', open: 0.5, browTilt: 0.4 }, t, 2);
		return cam(V(0.6, 2.3, 4.0), hc(rex).add(V(0, 0.1, 0)), 44, 0.003);
	});
	add(W('N13', 4) - 0.1, 'town', (t, u) => {
		p3(rex, TWIN_DOOR, 0);
		breathe(rex, t, 2);
		rex.arms[0].rotation.set(-0.2, 0, 0.15 + 0.1 * seg(u, 0.3, 0.7));
		rex.arms[1].rotation.set(-0.2, 0, -0.15 - 0.1 * seg(u, 0.3, 0.7));
		rex.head.rotation.x = 0.25 * seg(u, 0.3, 0.7);
		rex.head.rotation.y = -0.5;
		fc(rex, { mouth: 'frown', browTilt: 0.5 }, t, 2);
		return cam(lerpV(V(-4.6, 2.0, 7.55), V(-4.4, 2.0, 7.5), u), hc(rex).add(V(0, 0.1, 0)), 44, 0.002);
	});
	add(S('N14'), 'town', (t) => {
		const x = -14.2 - (t - S('N14')) * 1.0;
		put(rex, x, null, -4.1, -Math.PI / 2);
		walk(rex, t, 0.7);
		rex.head.rotation.x = 0.25;
		fc(rex, { mouth: 'frown', browTilt: 0.5, lookY: -0.4 }, t, 2);
		return cam(V(x - 4.4, 2.0, -1.4), hc(rex).add(V(0, 0.15, 0)), 40, 0.003);
	});
	add(W('N14', 5) - 0.1, 'town', (t, u) => {
		p3(rex, REX_DOOR, Math.PI);
		breathe(rex, t, 2);
		const r = seg(u, 0.35, 0.5) * (1 - seg(u, 0.85, 1));
		rex.arms[1].rotation.set(-1.45, Math.sin(t * 26) * 0.25 * r, -0.1); // rattles the handle
		rex.head.rotation.y = -0.5;
		fc(rex, { mouth: 'o', open: 0.4, browTilt: 0.5 }, t, 2);
		return cam(V(-18.2, 2.0, -5.6), hc(rex).add(V(0, 0.1, 0)), 40, 0.004);
	});
	add(S('R04'), 'town', (t) => {
		p3(rex, REX_DOOR, Math.PI);
		breathe(rex, t, 2);
		rex.arms[1].rotation.set(-1.7 + Math.max(0, Math.sin(t * 13)) * 0.35, 0, -0.1);
		rex.head.rotation.y = 0.55;
		talk(rex, 'R04', t, { browTilt: 0.5 }, false, 2, 0, 0);
		return cam(V(-24.6, 2.0, -5.4), hc(rex).add(V(0, 0.1, 0)), 40, 0.004);
	});
	add(W('R04', 1) - 0.1, 'town', (t, u) => {
		p3(rex, REX_DOOR.clone().add(V(0, 0, 0.4)), 0.6);
		breathe(rex, t, 2);
		yellArm(rex);
		rex.head.rotation.x = -0.25;
		talk(rex, 'R04', t, { browTilt: 0.6 }, true, 2);
		return cam(lerpV(V(-19.4, 2.0, -2.5), V(-19.6, 2.0, -2.8), u), hc(rex).add(V(0, 0.2, 0)), 40, 0.004);
	});
	add(S('N15'), 'town', (t, u) => {
		p3(rex, REX_DOOR, Math.PI - 2.4);
		idle(rex, t, 2, { mouth: 'frown', browTilt: 0.6 });
		return cam(lerpV(V(-16.6, 3.0, 1.6), V(-17.0, 2.8, 0.8), u), V(-20.4, 2.2, -8.0), 46, 0.0012);
	});
	add(W('N15', 3) - 0.1, 'town', (t, u) => {
		p3(rex, REX_DOOR, Math.PI - 2.4);
		idle(rex, t, 2, { mouth: 'frown', browTilt: 0.6 });
		cricket.visible = true;
		cricket.position.set(-19.8, -0.02, -6.4);
		cricket.rotation.y = 0.9;
		cricket.userData.k = t;
		return { insert: true, ...cam(lerpV(V(-18.95, 0.32, -5.65), V(-19.1, 0.3, -5.8), u), V(-19.8, 0.08, -6.4), 38, 0.012) };
	});
	add(W('N15', 6) - 0.1, 'town', (t, u) => {
		// the lamp behind you throws your long shadow down the road
		p3(rex, V(-32.6, 0, 1.4), Math.PI - 0.2);
		breathe(rex, t, 2);
		const j = seg(u, 0.55, 0.7);
		rex.root.position.z -= j * 0.25;
		rex.arms[0].rotation.set(-1.6 * j, 0, 0.3);
		rex.arms[1].rotation.set(-1.6 * j, 0, -0.3);
		fc(rex, { mouth: j > 0.1 ? 'o' : 'frown', open: 0.7 * j, browTilt: 0.6, pupil: 0.95 - 0.35 * j, lookY: -0.7 }, t, 2);
		rex.head.rotation.x = 0.3;
		shadowOn = true;
		return cam(lerpV(V(-30.4, 1.6, -4.6), V(-30.6, 1.55, -4.2), u), V(-32.5, 1.0, 0.0), 50, 0.002);
	});
	add(S('N16'), 'town', (t, u) => {
		p3(rex, V(-32.6, 0, 1.4), Math.PI - 0.2);
		idle(rex, t, 2, { mouth: 'flat', lookY: 0.6, lookX: 0.4 });
		rex.arms[1].rotation.set(-2.2, 0, -0.6); // finger on the chin
		rex.head.rotation.x = -0.15;
		shadowOn = true;
		return cu(rex, t, 0.35, 3.4, 36, 0.4, u * 0.3);
	});

	// ---- S07 the old garden ----
	add(W('N16', 7) - 0.1, 'kebun', (t) => {
		path(rex, [K(0.2, 30), K(0.2, 20)], t, W('N16', 7) - 0.1, 1.3, 'walk');
		rex.head.rotation.y = Math.sin(t * 1.1) * 0.35;
		fc(rex, { mouth: 'smile', lookX: Math.sin(t * 1.1) * 0.4 }, t, 2);
		return cam(K(1.4, 1.9, 18.5), hc(rex).add(V(0, 0.2, 0)), 42, 0.003);
	});
	add(S('N17'), 'kebun', (t) => {
		const z = 19 - (t - S('N17')) * 1.2;
		p3(rex, K(0.3, z), Math.PI);
		walk(rex, t);
		fc(rex, { mouth: 'flat', browTilt: 0.3, lookX: Math.sin(t * 1.3) * 0.5 }, t, 2);
		return cam(K(1.1, 1.9, z - 4.8), hc(rex).add(V(0, 0.15, 0)), 40, 0.003);
	});
	add(W('N17', 4) - 0.1, 'kebun', (t, u) => {
		const z = 10.5 - (t - W('N17', 4)) * 1.1;
		p3(rex, K(0.5, z), Math.PI);
		walk(rex, t, 0.8);
		fc(rex, { mouth: 'frown', browTilt: 0.5 }, t, 2);
		return cam(lerpV(K(-3.2, 6.5, 4.4), K(-3.2, 7.0, 4.7), u), K(0.5, 0.4, z - 1), 50, 0.0008);
	});
	add(S('N18'), 'kebun', (t, u) => {
		p3(rex, K(1.0, 5.4), Math.sin(t * 1.6) * 0.5);
		breathe(rex, t, 2, 1.4);
		rex.head.rotation.y = Math.sin(t * 2.3) * 0.5;
		fc(rex, { mouth: 'o', open: 0.3, browTilt: 0.6, lookX: Math.sin(t * 2.3) * 0.6 }, t, 2);
		return cu(rex, t, 0.0, 3.4, 38, 0.4, u * 0.3);
	});
	add(W('N18', 3) - 0.1, 'kebun', (t, u) => {
		p3(rex, K(1.0, 5.4), 0.8 + u * 1.3 + Math.sin(t * 2) * 0.3);
		breathe(rex, t, 2, 1.4);
		fc(rex, { mouth: 'frown', browTilt: 0.7, sweat: 0.6 }, t, 2);
		const a = 0.8 + u * 1.3;
		return cam(K(1.0 + Math.sin(a) * 4.0, 14, 5.4 + Math.cos(a) * 4.0), K(1.0, 0.8, 5.4), 52, 0.0008);
	});
	add(S('N19'), 'kebun', (t, u) => {
		hide(rex, t, { mouth: 'frown', browTilt: 0.6 }, seg(u, 0.2, 0.6));
		return cam(lerpV(K(2.0, 1.5, -8.2), K(1.7, 1.35, -7.6), u).setY(lerp(1.5, 1.35, u)), K(0.2, 1.4, -2.0).setY(1.4), 44, 0.003);
	});
	add(W('N19', 6) - 0.1, 'kebun', (t, u) => {
		hide(rex, t, { mouth: 'flat', browTilt: 0.6, lookX: Math.sin(t * 3) * 0.6 });
		return cu(rex, t, 0.35, 3.2, 36, 0.35, u * 0.3);
	});
	add(W('N19', 7) - 0.1, 'kebun', (t, u) => {
		hide(rex, t, { mouth: 'frown', browTilt: 0.8, pupil: 0.65, sweat: 0.8 });
		rex.root.position.x += Math.sin(t * 40) * 0.006; // trembling
		return cu(rex, t, -0.25, 3.1, 34, 0.35, u * 0.5);
	});

	// ---- S08 the lights, the whole town ----
	add(S('N20'), 'kebun', (t, u) => {
		hide(rex, t, { mouth: 'o', open: 0.3, browTilt: 0.4, lookX: 0.5 });
		rex.head.rotation.y = 0.5 * seg(u, 0.2, 0.6);
		searchLine(t);
		return cu(rex, t, 0.5, 3.3, 36, 0.35, u * 0.3);
	});
	add(W('N20', 4) - 0.1, 'kebun', (t) => {
		hide(rex, t);
		searchLine(t);
		return cam(K(-3.4, 2.1, -3.6), K(0.4, 1.8, 18).setY(1.8), 44, 0.0012);
	});
	add(W('N20', 6) - 0.1, 'kebun', (t, u) => {
		searchLine(t);
		const h = hand(pakrt, 1);
		return { insert: true, ...cam(lerpV(h.clone().add(V(1.6, 0.3, -1.9)), h.clone().add(V(1.3, 0.25, -1.6)), u), h, 40, 0.008) };
	});
	add(S('N21'), 'kebun', (t, u) => {
		searchLine(t);
		return cam(lerpV(K(0.6, 1.3, 6.5), K(0.5, 1.25, 7.2), u).setY(1.3), K(0, 1.9, 19).setY(1.9), 50, 0.0012);
	});
	add(W('N21', 5) - 0.1, 'kebun', (t, u) => {
		searchLine(t, [], 0.6);
		const z = lineZ(t);
		return cam(K(-3.6, 2.4, z - 4.6 - u * 0.4), K(-0.6, 1.9, z + 0.8), 54, 0.002);
	});
	add(S('P01'), 'kebun', (t, u) => {
		searchLine(t, [pakrt], 0.4);
		const z = lineZ(t);
		p3(pakrt, K(0.2, z), Math.PI);
		breathe(pakrt, t, 5);
		torch(0, pakrt, 1);
		yellArm(pakrt);
		talk(pakrt, 'P01', t, { browTilt: 0.4 }, true, 5);
		return cu(pakrt, t, 0.2, 3.5, 36, 0.4, u * 0.3);
	});
	add(W('P01', 1) - 0.1, 'kebun', (t) => {
		searchLine(t, [pakrt, ayah], 0.5);
		const z = lineZ(t);
		p3(pakrt, K(0.2, z), Math.PI);
		torch(0, pakrt, 1);
		yellArm(pakrt);
		talk(pakrt, 'P01', t, { browTilt: 0.4 }, true, 5);
		p3(ayah, K(-2.0, z - 0.3), Math.PI + 0.2);
		breathe(ayah, t, 1);
		torch(3, ayah, 1);
		yellArm(ayah);
		fc(ayah, { mouth: 'yell', open: 0.6 + 0.3 * Math.abs(Math.sin(t * 7)), browTilt: 0.6 }, t, 1);
		return cam(K(-0.9, 1.9, z - 6.8), K(-0.9, 2.0, z), 50, 0.003);
	});
	add(W('P01', 2) - 0.1, 'kebun', (t, u) => {
		hide(rex, t, { mouth: 'o', open: 0.4, browTilt: 0.5, pupil: 0.7 });
		const j = seg(u, 0.05, 0.25) * (1 - seg(u, 0.4, 0.8));
		rex.root.position.y += j * 0.08;
		return cu(rex, t, -0.4, 3.3, 36, 0.35, u * 0.3);
	});
	add(S('N22'), 'kebun', (t, u) => {
		hide(rex, t, { mouth: 'o', open: 0.3 + 0.3 * seg(u, 0.4, 0.8), browTilt: 0.2, pupil: 0.9 - 0.25 * seg(u, 0.4, 0.8), lookY: 0.2 });
		return cu(rex, t, 0.1, 3.4, 36, 0.35, u * 0.6);
	});

	// ---- S09 twist: the friends went home at the azan (dusk recap) ----
	const RECAP: Opt = { warm: 0.45, nk: 0.32, lamps: 0, amb: false };
	add(S('N23'), 'town', (t, u) => {
		p3(dina, DINA_DOOR, 0.3);
		breathe(dina, t, 34);
		dina.arms[0].rotation.set(-2.6, 0, 0.3 + Math.sin(t * 9) * 0.3); // waves goodbye
		fc(dina, { mouth: 'smile', eyes: 'smile' }, t, 34);
		return cam(lerpV(V(-10.0, 2.0, -2.4), V(-10.2, 2.0, -2.9), u), hc(dina).add(V(0, 0.1, 0)), 40, 0.004);
	}, RECAP);
	add(W('N23', 3) - 0.1, 'town', (t) => {
		const t0 = W('N23', 3) - 0.1;
		path(twin2, [V(-6.6, 0, 1.2), V(-0.8, 0, 6.6)], t, t0, 3.2);
		path(twin1, [V(-8.2, 0, 0.0), V(-2.4, 0, 5.2)], t, t0, 3.2);
		path(noob, [V(-11.5, 0, 2.6), V(-5.5, 0, 2.6)], t, t0, 1.4, 'walk');
		// Bacon hops home on one sandal
		path(bacon, [V(-1.6, 0, 0.0), V(-9, 0, 0.0)], t, t0, 1.2, 'walk');
		bacon.legs[0].rotation.x = -0.9;
		bacon.root.position.y += Math.abs(Math.sin(t * 6)) * 0.22;
		F.air.add(bacon);
		for (const a of [twin1, twin2, noob]) fc(a, { mouth: 'smile' }, t, friends.indexOf(a));
		fc(bacon, { mouth: 'grin', open: 0.4, sweat: 0.5 }, t, 31);
		return cam(V(-6.0, 9.5, 10.0), V(-3.6, 0.8, 2.8), 58, 0.001);
	}, RECAP);
	add(W('N23', 7) - 0.1, 'town', (_t, u) => ({ insert: true, ...cam(lerpV(V(-12.2, 2.1, 2.6), V(-12.45, 2.05, 3.5), ease(u)), V(-12.6, 2.0, 5.75), 36, 0.006) }), RECAP);

	// ---- S10 you are the one hiding; Ayah finds you ----
	add(S('N24'), 'kebun', (t, u) => {
		hide(rex, t, { mouth: 'frown', browTilt: 0.5 });
		searchLine(t, [], 0.3);
		return cam(lerpV(K(-5.2, 2.7, -12.4), K(-3.6, 2.2, -9.4), u).setY(lerp(2.7, 2.2, u)), K(0, 1.1, -2.6).setY(1.1), 42, 0.002);
	});
	add(W('N24', 6) - 0.1, 'kebun', (t, u) => {
		hide(rex, t, { mouth: 'o', open: 0.3, browTilt: 0.5, lookX: 0, lookY: 0 });
		return cu(rex, t, 0.0, 3.0, 34, 0.35, u * 0.6);
	});
	const AYAH_FIND = K(0, -4.75);
	const ayahRound = (t: number, t0: number) => {
		// around the trunk (clear of the roots), then straight to you
		const k = cl((t - t0) / 2.4);
		if (k < 0.8) {
			const a = lerp(1.6, 2.75, k / 0.8);
			p3(ayah, K(Math.sin(a) * 3.7, Math.cos(a) * 3.7), a + Math.PI / 2);
			walk(ayah, t);
		} else p3(ayah, lerpV(K(Math.sin(2.75) * 3.7, Math.cos(2.75) * 3.7), AYAH_FIND, (k - 0.8) / 0.2), lerp(2.75 + Math.PI / 2, 0, (k - 0.8) / 0.2) % (Math.PI * 2));
		if (k >= 1) p3(ayah, AYAH_FIND, 0);
		return k;
	};
	add(S('N25'), 'kebun', (t) => {
		hide(rex, t, { mouth: 'o', open: 0.3, browTilt: 0.6, lookX: 0.5 });
		searchLine(t, [ayah]);
		ayahRound(t, S('N25'));
		torch(3, ayah, 1);
		fc(ayah, { mouth: 'flat', browTilt: 0.5 }, t, 1);
		return cam(K(-3.0, 2.6, -8.2), K(0.3, 1.6, -3.4), 52, 0.002);
	});
	add(W('N25', 3) - 0.1, 'kebun', (t, u) => {
		hide(rex, t, { mouth: 'o', open: 0.4, browTilt: 0.5, eyes: 'smile' });
		rex.arms[1].rotation.set(-2.2, 0, -0.55); // shields the eyes from the light
		p3(ayah, AYAH_FIND, 0);
		breathe(ayah, t, 1);
		torch(3, ayah, 1, hc(rex));
		fc(ayah, { mouth: 'o', open: 0.3 }, t, 1);
		return cu(rex, t, 0.6, 3.2, 36, 0.35, u * 0.3);
	});
	add(S('A01') - 0.1, 'kebun', (t, u) => {
		hide(rex, t, { mouth: 'o', open: 0.3, browTilt: 0.4 });
		p3(ayah, AYAH_FIND, 0);
		breathe(ayah, t, 1);
		torch(3, ayah, 1, HIDE.clone().add(V(0, 0.1, -0.6)), 1, -0.9);
		talk(ayah, 'A01', t, { browTilt: 0.45, eyes: 'open' }, false, 1);
		return cu(ayah, t, -0.2, 3.4, 36, 0.4, u * 0.3);
	});
	const hugAyah = (t: number) => {
		// Ayah kneels at your side and holds you tight; both faces toward the camera (-z)
		p3(rex, HIDE, Math.PI + 0.2);
		breathe(rex, t, 2);
		rex.arms[0].rotation.set(-0.3, 0, 0.2);
		rex.arms[1].rotation.set(-0.9, 0, -0.75);
		fc(rex, { mouth: 'frown', eyes: 'smile', browTilt: 0.6 }, t, 2);
		p3(ayah, K(-0.95, -2.5), Math.PI / 2 + 0.25);
		crouch(ayah);
		hugArms(ayah, 1, 0.15);
		ayah.head.rotation.y = 0.75;
		ayah.body.rotation.x = 0.05;
		fc(ayah, { mouth: 'smile', eyes: 'smile', browTilt: 0.5 }, t, 1);
		touch(rex, ayah);
		torchDown(3, K(1.3, -4.6), 0.4);
	};
	add(S('N26'), 'kebun', (t, u) => {
		hugAyah(t);
		return cam(lerpV(K(-0.3, 1.8, -8.0), K(-0.4, 1.7, -7.0), ease(u)).setY(lerp(1.8, 1.7, u)), K(-0.45, 1.3, -2.55).setY(1.3), 42, 0.003);
	});
	add(W('N26', 2) - 0.1, 'kebun', (t, u) => {
		hugAyah(t);
		return cam(lerpV(K(-0.9, 1.6, -7.2), K(-0.8, 1.6, -6.7), u).setY(1.6), K(-0.45, 1.35, -2.55).setY(1.35), 40, 0.004);
	});
	const talkAyah = (t: number, id: string, f: Partial<Face> = {}) => {
		p3(rex, HIDE, Math.PI);
		breathe(rex, t, 2);
		fc(rex, { mouth: 'flat', browTilt: 0.4 }, t, 2);
		rex.arms[0].rotation.set(-0.2, 0, 0.1);
		p3(ayah, K(0, -4.35), 0);
		crouch(ayah);
		ayah.arms[1].rotation.set(-1.25, 0, -0.35); // a hand on your shoulder
		talk(ayah, id, t, { eyes: 'open', browTilt: 0.35, ...f }, false, 1);
		torchDown(3, K(1.3, -4.9), 0.4);
		late.push(() => {
			const d = hand(ayah, 1).distanceTo(hc(rex));
			if (d < 1.6) touch(rex, ayah);
		});
	};
	add(S('A02'), 'kebun', (t, u) => {
		talkAyah(t, 'A02');
		return cu(ayah, t, -0.35, 3.4, 36, 0.4, u * 0.3);
	});
	// sepia flashback: Ayah as a kid, Kakek searching all night
	add(W('A02', 2) - 0.1, 'kebun', (t, u) => {
		p3(kidAyah, HIDE, Math.PI);
		crouch(kidAyah);
		breathe(kidAyah, t, 6, 1.5);
		fc(kidAyah, { mouth: 'frown', browTilt: 0.7, sweat: 0.4 }, t, 6);
		return cu(kidAyah, t, 0.3, 3.4, 38, 0.35, u * 0.3);
	}, FLASH);
	add(W('A02', 6) - 0.1, 'kebun', (t, u) => {
		p3(kidAyah, HIDE, Math.PI);
		crouch(kidAyah);
		breathe(kidAyah, t, 6, 1.5);
		fc(kidAyah, { mouth: 'frown', browTilt: 0.7 }, t, 6);
		return cam(lerpV(K(-4.6, 3.2, -9.0), K(-4.2, 3.0, -8.4), u).setY(lerp(3.2, 3.0, u)), K(0, 2.6, -1).setY(2.6), 46, 0.001);
	}, FLASH);
	add(W('A02', 8) - 0.1, 'kebun', (t) => {
		const z = 9.5 - (t - W('A02', 8)) * 1.0;
		p3(kakek, K(0.6, z), Math.PI + Math.sin(t * 0.9) * 0.3);
		walk(kakek, t, 0.8);
		torch(0, kakek, 1);
		yellArm(kakek);
		fc(kakek, { mouth: 'yell', open: 0.4 + 0.4 * Math.abs(Math.sin(t * 5)), browTilt: 0.6 }, t, 7);
		return cam(K(1.6, 1.9, z - 5.0).setY(1.9), hc(kakek).add(V(0, 0.1, 0)), 40, 0.003);
	}, FLASH);
	add(S('A03'), 'kebun', (t, u) => {
		p3(kidAyah, HIDE, Math.PI);
		breathe(kidAyah, t, 6);
		hugArms(kidAyah, 0.9);
		fc(kidAyah, { mouth: 'frown', eyes: 'smile', browTilt: 0.6 }, t, 6);
		p3(kakek, K(0, -3.35), 0);
		crouch(kakek);
		hugArms(kakek, 1, 0.1);
		fc(kakek, { mouth: 'smile', eyes: 'smile', browTilt: 0.5 }, t, 7);
		touch(kidAyah, kakek);
		torchDown(0, K(-1.3, -4.6), -0.4);
		return cam(lerpV(K(4.2, 1.5, -3.0), K(3.8, 1.45, -3.1), u).setY(1.5), K(0, 1.15, -3.0).setY(1.15), 40, 0.003);
	}, FLASH);
	add(W('A03', 4) - 0.1, 'kebun', (t, u) => {
		talkAyah(t, 'A03', { browTilt: 0.4 });
		return cu(ayah, t, 0.3, 3.4, 36, 0.4, u * 0.3);
	});
	add(W('A03', 8) - 0.1, 'kebun', (t) => {
		// walking home hand in hand, the search party around
		const z = 1.5 + (t - (W('A03', 8) - 0.1)) * 1.1;
		p3(ayah, K(-0.7, z + 3), 0);
		p3(rex, K(0.62, z + 3), 0);
		walk(ayah, t);
		walk(rex, t + 0.3);
		ayah.arms[1].rotation.set(-0.15, 0, -0.32);
		rex.arms[0].rotation.set(-0.15, 0, 0.32);
		touch(rex, ayah);
		torch(3, ayah, 0);
		fc(ayah, { mouth: 'smile', eyes: 'smile' }, t, 1);
		fc(rex, { mouth: 'smile', browTilt: 0.3 }, t, 2);
		return cam(K(0.4, 1.7, z + 9.6).setY(1.7), K(0, 1.6, z + 3).setY(1.6), 44, 0.003);
	});

	// ---- S11 home: Ibu at the door, then out on the front path ----
	const HOME_N: Opt = { lamps: 1, nk: 1, rexLit: true };
	const IBU_P = V(-22.6, 0, -4.4); // Ibu came out to the sidewalk
	const REX_P = V(-20.4, 0, -4.4);
	const AYAH_P = V(-17.4, 0, -3.9);
	add(S('N27'), 'town', (t, u) => {
		p3(ibu, REX_DOOR, 0);
		breathe(ibu, t, 3);
		fc(ibu, { mouth: 'frown', browTilt: 0.6 }, t, 3);
		ibu.arms[0].rotation.set(-1.0, 0, 0.55);
		ibu.arms[1].rotation.set(-1.0, 0, -0.55); // hands clasped
		// you and Ayah walk up hand in hand
		const t0 = S('N27') + 0.3;
		path(rex, [V(-12.5, 0, -1.0), V(-17.0, 0, -3.4)], t, t0, 1.15, 'walk');
		path(ayah, [V(-12.0, 0, 0.2), V(-16.5, 0, -2.2)], t, t0, 1.15, 'walk');
		touch(rex, ayah);
		rex.arms[0].rotation.set(-0.15, 0, 0.3);
		ayah.arms[1].rotation.set(-0.15, 0, -0.3);
		fc(rex, { mouth: 'frown', browTilt: 0.4 }, t, 2);
		fc(ayah, { mouth: 'smile' }, t, 1);
		return cam(lerpV(V(-25.4, 2.6, -1.2), V(-25.0, 2.5, -1.6), u), V(-19.6, 1.8, -4.2), 48, 0.0015);
	}, HOME_N);
	add(W('N27', 7) - 0.1, 'town', (t, u) => {
		p3(ibu, REX_DOOR, 0.3);
		breathe(ibu, t, 3);
		fc(ibu, { mouth: 'frown', browTilt: 0.8, pupil: 0.8 }, t, 3);
		ibu.arms[0].rotation.set(-1.0, 0, 0.55);
		ibu.arms[1].rotation.set(-1.0, 0, -0.55);
		return cu(ibu, t, 0.0, 3.3, 34, 0.4, u * 0.4);
	}, HOME_N);
	const meet = (t: number, show: Actor[] = [ibu, rex, ayah]) => {
		p3(ibu, IBU_P, Math.PI / 2);
		breathe(ibu, t, 3);
		p3(rex, REX_P, -Math.PI / 2);
		breathe(rex, t, 2);
		p3(ayah, AYAH_P, -Math.PI / 2 - 0.5);
		breathe(ayah, t, 1);
		for (const a of [ibu, rex, ayah]) if (!show.includes(a)) a.root.visible = false;
	};
	add(S('I01'), 'town', (t, u) => {
		meet(t, [ibu]);
		talk(ibu, 'I01', t, { browTilt: 0.6 }, true, 3);
		ibu.arms[1].rotation.set(-1.5, 0, -0.2);
		fc(rex, { mouth: 'frown', browTilt: 0.5 }, t, 2);
		fc(ayah, { mouth: 'flat', browTilt: 0.3 }, t, 1);
		return cu(ibu, t, -0.3, 3.4, 36, 0.4, u * 0.3);
	}, HOME_N);
	add(W('I01', 4) - 0.1, 'town', (t, u) => {
		meet(t, [rex]);
		talk(ibu, 'I01', t, { browTilt: 0.6 }, true, 3);
		fc(rex, { mouth: 'frown', eyes: 'smile', browTilt: 0.7 }, t, 2);
		rex.arms[0].rotation.set(-0.3, 0, 0.35);
		rex.arms[1].rotation.set(-0.3, 0, -0.35);
		rex.head.rotation.x = 0.2 * seg(u, 0, 0.3);
		fc(ayah, { mouth: 'flat', browTilt: 0.3 }, t, 1);
		return cu(rex, t, 0.25, 3.3, 36, 0.4, u * 0.3);
	}, HOME_N);
	/** Ibu kneels and hugs you (k: arms closing) */
	const hugIbu = (t: number, k = 1) => {
		// Ibu kneels at your side and holds you; both faces toward the street
		p3(rex, REX_P, -0.2);
		breathe(rex, t, 2);
		rex.arms[0].rotation.set(-0.9 * k, 0, 0.75 * k);
		rex.arms[1].rotation.set(-0.3 * k, 0, -0.2);
		p3(ibu, REX_P.clone().add(V(-0.95, 0, 0.05)), Math.PI / 2 - 0.25);
		crouch(ibu);
		hugArms(ibu, k, 0.1);
		ibu.head.rotation.y = -0.75;
		touch(rex, ibu);
		p3(ayah, AYAH_P, -Math.PI / 2 - 0.5);
		breathe(ayah, t, 1);
	};
	add(S('N28'), 'town', (t, u) => {
		hugIbu(t, seg(u, 0, 0.4));
		fc(ibu, { mouth: 'frown', eyes: 'smile', browTilt: 0.7 }, t, 3);
		fc(rex, { mouth: 'frown', eyes: 'smile', browTilt: 0.6 }, t, 2);
		fc(ayah, { mouth: 'smile', browTilt: 0.3 }, t, 1);
		return cam(lerpV(V(-21.0, 1.7, 0.2), V(-21.0, 1.65, -0.2), u), V(-20.9, 1.55, -4.4), 42, 0.003);
	}, HOME_N);
	add(W('N28', 3) - 0.1, 'town', (t, u) => {
		hugIbu(t);
		fc(ibu, { mouth: 'smile', eyes: 'smile', browTilt: 0.5 }, t, 3);
		fc(rex, { mouth: 'smile', eyes: 'smile' }, t, 2);
		fc(ayah, { mouth: 'smile', eyes: 'smile' }, t, 1);
		return cam(lerpV(V(-20.6, 3.0, 1.6), V(-20.6, 3.5, 3.2), u), V(-20.6, 1.4, -5.0), 46, 0.0012);
	}, HOME_N);
	const talkIbu = (t: number) => {
		p3(rex, REX_P, -0.8);
		breathe(rex, t, 2);
		p3(ibu, REX_P.clone().add(V(-1.05, 0, -0.35)), Math.PI / 2 - 0.5);
		crouch(ibu);
		ibu.arms[0].rotation.set(-1.3, 0, 0.45);
		ibu.arms[1].rotation.set(-1.3, 0, -0.45); // hands on your shoulders
		ibu.head.rotation.y = -0.45;
		p3(ayah, AYAH_P, -Math.PI / 2 - 0.5);
		breathe(ayah, t, 1);
		touch(rex, ibu);
	};
	add(S('I02'), 'town', (t, u) => {
		talkIbu(t);
		talk(ibu, 'I02', t, { eyes: 'open', browTilt: 0.3 }, false, 3);
		fc(rex, { mouth: 'flat' }, t, 2);
		fc(ayah, { mouth: 'smile' }, t, 1);
		return cam(lerpV(V(-21.0, 1.8, 0.8), V(-21.0, 1.75, 0.4), u), V(-21.0, 1.5, -4.5), 40, 0.003);
	}, HOME_N);
	add(S('R05'), 'town', (t, u) => {
		talkIbu(t);
		ibu.root.visible = false; // single: Ibu off screen in front of you
		ayah.root.visible = false;
		talk(rex, 'R05', t, { mouth: 'grin', pupil: 1.1, browTilt: 0.2 }, false, 2);
		return cu(rex, t, 0.2, 3.3, 36, 0.4, u * 0.3);
	}, HOME_N);
	add(S('I03'), 'town', (t, u) => {
		talkIbu(t);
		const firm = t > W('I03', 1) - 0.1;
		talk(ibu, 'I03', t, firm ? { browTilt: -0.35 } : { eyes: 'smile' }, firm, 3);
		if (firm) ibu.arms[1].rotation.set(-2.2, 0.0, -0.1); // points at the house
		rex.root.visible = false; // single: you are off screen in front of Ibu
		fc(ayah, { mouth: 'smile' }, t, 1);
		return cu(ibu, t, -0.25, 3.4, 36, 0.4, u * 0.3);
	}, HOME_N);
	add(W('I03', 3) - 0.1, 'town', (t, u) => {
		talkIbu(t);
		talk(ibu, 'I03', t, { browTilt: -0.3 }, false, 3);
		const d = seg(u, 0.1, 0.4);
		fc(rex, { mouth: 'frown', browTilt: 0.5, eyes: d > 0.5 ? 'smile' : 'open' }, t, 2);
		rex.head.rotation.x = 0.3 * d;
		rex.body.rotation.x = 0.1 * d;
		fc(ayah, { mouth: 'grin', open: 0.5 + 0.3 * Math.abs(Math.sin(t * 9)), eyes: 'smile' }, t, 1);
		ibu.root.visible = false; // single: your reaction (Ibu and Ayah off screen)
		ayah.root.visible = false;
		return cu(rex, t, 0.25, 3.4, 36, 0.4, u * 0.35);
	}, HOME_N);
	const family = (t: number) => {
		// group hug: you in the middle facing the street, Ibu and Ayah kneeling at your sides
		p3(rex, REX_P, 0);
		breathe(rex, t, 2);
		rex.arms[0].rotation.set(-0.9, 0, 0.75);
		rex.arms[1].rotation.set(-0.9, 0, -0.75);
		p3(ibu, REX_P.clone().add(V(-0.95, 0, 0.05)), Math.PI / 2 - 0.25);
		crouch(ibu);
		hugArms(ibu, 1, 0.1);
		ibu.head.rotation.y = -0.7;
		p3(ayah, REX_P.clone().add(V(0.95, 0, 0.05)), -Math.PI / 2 + 0.25);
		crouch(ayah);
		hugArms(ayah, 1, 0.1);
		ayah.head.rotation.y = 0.7;
		touch(rex, ibu);
		touch(rex, ayah);
		touch(ibu, ayah);
		fc(ibu, { mouth: 'smile', eyes: 'smile' }, t, 3);
		fc(rex, { mouth: 'grin', open: 0.5, eyes: 'smile' }, t, 2);
		fc(ayah, { mouth: 'smile', eyes: 'smile' }, t, 1);
	};
	add(S('N29'), 'town', (t, u) => {
		family(t);
		return cam(lerpV(V(-20.4, 1.7, 1.0), V(-20.4, 1.7, 0.4), u), V(-20.4, 2.5, -4.4), 50, 0.002);
	}, HOME_N);
	add(W('N29', 4) - 0.1, 'town', (t, u) => {
		family(t);
		return cam(lerpV(V(-20.4, 2.3, 1.2), V(-20.4, 2.2, 0.5), u), V(-20.4, 2.0, -4.4), 46, 0.002);
	}, HOME_N);
	// CTA: faces below the comments panel (panel bottom ≈ y 800)
	add(S('N30'), 'town', (t, u) => {
		p3(rex, V(-21.0, 0, -3.8), 0);
		idle(rex, t, 2, { mouth: 'grin', open: 0.6, eyes: u > 0.6 ? 'smile' : 'open' });
		rex.arms[1].rotation.set(-2.5, 0, -0.35 + Math.sin(t * 6) * 0.3);
		p3(ibu, V(-22.6, 0, -5.6), 0.2);
		idle(ibu, t, 3, { mouth: 'smile', eyes: 'smile' });
		p3(ayah, V(-19.3, 0, -5.5), -0.3);
		idle(ayah, t, 1, { mouth: 'smile', eyes: 'smile' });
		const h = hc(rex);
		return cam(V(h.x, h.y + 0.3, h.z + 9.0), V(h.x, h.y + 1.6, h.z), 57, 0.003);
	}, HOME_N);
	shots.sort((a, b) => a.at - b.at);
	scene.updateMatrixWorld(true);
	const setScene = (sh: Shot) => {
		town.town.visible = sh.set === 'town';
		town.skyDome.visible = sh.set === 'town';
		kebun.g.visible = sh.set === 'kebun';
		for (const c of clouds) c.visible = sh.set === 'town';
	};
	const topAt = (t: number) => (t >= PANEL_AT ? 0.13 : hudAt(t) ? 0.64 : 0.94);
	const newF = (i: number, sh: Shot): FrameInfo => ({ cam: null as unknown as Cam, shot: i, set: sh.set, light: 'sore', warm: sh.o.warm ?? 0, nk: 0, contacts: [], air: new Set(), held: new Set(), story, lit: 0 });
	const runShot = (i: number, t: number) => {
		const sh = shots[i];
		const t1 = shots[i + 1]?.at ?? DURATION;
		F = newF(i, sh);
		curShot = i;
		pickShot = i;
		pickCall = 0;
		uiTop = topAt(t);
		setScene(sh);
		reset();
		late.length = 0;
		shadowOn = false;
		cricket.visible = false;
		const c = sh.run(t, cl((t - sh.at) / Math.max(0.01, t1 - sh.at)));
		for (const f of late) f();
		return c;
	};
	// choose every shot's camera candidates from 6 samples (deterministic, before any frame is drawn)
	pickMode = 'collect';
	shots.forEach((sh, i) => {
		const t1 = shots[i + 1]?.at ?? DURATION;
		for (let k = 0; k <= 5; k++) runShot(i, lerp(sh.at, t1 - 0.01, k / 5));
	});
	finalizePicks();
	pickMode = 'use';
	// sample every town shot's camera once for the lens corridor (extras there are hidden for the whole shot)
	shots.forEach((sh, i) => {
		if (sh.set !== 'town') return;
		const t1 = shots[i + 1]?.at ?? DURATION;
		const segs: [THREE.Vector3, THREE.Vector3][] = [];
		for (let k = 0; k <= 4; k++) {
			const c = runShot(i, lerp(sh.at, t1 - 0.01, k / 4));
			const dd = c.pos.distanceTo(c.look);
			const pos = !c.insert && dd < 4.0 ? c.look.clone().add(c.pos.clone().sub(c.look).multiplyScalar(4.0 / dd)) : c.pos.clone();
			const end = c.insert ? c.look.clone().add(c.look.clone().sub(pos).setY(0).normalize().multiplyScalar(2.6)) : c.look.clone();
			segs.push([pos, end]);
		}
		lens.set(i, segs);
	});

	// ---------- alive layer: nobody is ever a statue (owner: motion too stiff) ----------
	const restArm = (r: THREE.Euler) => Math.abs(r.x) < 0.45 && Math.abs(r.z) < 0.35;
	const alive = (t: number) => {
		all.forEach((a, i) => {
			if (!a.root.visible) return;
			const s = i * 1.37;
			const sitting = a.root.userData.pose === 'sit' || F.air.has(a);
			// head looks around a little, weight shifts from foot to foot
			a.head.rotation.y += 0.12 * Math.sin(t * 0.63 + s) + 0.06 * Math.sin(t * 1.21 + s * 2.1);
			a.head.rotation.x += 0.035 * Math.sin(t * 0.87 + s * 1.7);
			a.head.rotation.z += 0.03 * Math.sin(t * 0.71 + s * 0.6);
			if (!sitting) {
				a.body.rotation.z += 0.022 * Math.sin(t * 0.9 + s);
				a.body.rotation.y += 0.035 * Math.sin(t * 0.47 + s * 1.3);
			}
			a.body.position.y += 0.006 * (1 + Math.sin(t * 2.1 + s)); // breath (never dips into a seat or the floor)
			// relaxed arms sway; a talker gestures with the hands
			const g = talking.get(a) ?? 0;
			a.arms.forEach((arm, k) => {
				if (!restArm(arm.rotation)) return;
				const sg = k ? 1 : -1;
				arm.rotation.x += 0.07 * Math.sin(t * 1.05 + s + k * 1.9) - g * (k ? 0.75 : 0.45) * (0.75 + 0.25 * Math.sin(t * 2.4 + k));
				if (!sitting) arm.rotation.z += sg * (0.02 + 0.02 * Math.sin(t * 0.8 + s + k) + g * 0.12);
			});
			if (g > 0) a.head.rotation.x += 0.05 * g * Math.sin(t * 4.2 + s);
		});
	};

	// ---------- night ----------
	const nightAt = (t: number, sh: Shot) => {
		if (sh.o.nk !== undefined) return sh.o.nk;
		if (sh.set === 'kebun') return 1;
		return 0.35 * seg(t, S('N06'), S('N07') + 0.5) + 0.65 * seg(t, W('N09', 7), E('N10'));
	};
	const cSore = C(0xffb27a), cMoon = C(0x9fb4ff), cDay = C(0xffffff), cDusk = C(0xff9a78), cDark = C(0x2a2d55);
	const lampK = (i: number, t: number, sh: Shot) => (sh.o.lamps !== undefined ? sh.o.lamps : cl((t - lampOn.get(i)!) / 0.25));
	const lights = (t: number, sh: Shot, c: Cam) => {
		const nk = nightAt(t, sh);
		const kb = sh.set === 'kebun';
		F.nk = nk;
		F.light = kb ? 'kebun' : nk > 0.6 ? 'night' : 'sore';
		const k1 = cl(nk / 0.45);
		const k2 = cl((nk - 0.45) / 0.55);
		L.sun.color.copy(cSore).lerp(cMoon, k2);
		L.sun.intensity = kb ? (t < S('N04') ? 2.6 : 1.45) : nk < 0.45 ? lerp(2.5, 1.2, k1) : lerp(1.2, 0.8, k2);
		L.hemi.color.set(0xffe2c4).lerp(C(0x4a5aa0), k2);
		L.hemi.groundColor.set(0x7a6a4a).lerp(C(0x1a1a28), k2);
		const legend = kb && t < S('N04') ? 3.2 : 1;
		L.hemi.intensity = kb ? 0.9 * legend : lerp(1.15, 0.5, nk);
		L.fill.color.set(0xffe8d0).lerp(C(0xb8c8ff), k2);
		L.fill.intensity = kb ? 1.0 * legend : lerp(0.35, 0.6, nk);
		// skies
		const skyM = town.skyDome.material as THREE.MeshBasicMaterial;
		skyM.color.copy(cDay).lerp(cDusk, k1).lerp(cDark, k2);
		sky.set(kb ? 1 : cl((nk - 0.4) / 0.5), c.pos);
		scene.background = C(0x9cc4ea).lerp(C(0xe8906a), k1).lerp(C(0x0a1028), k2);
		if (cloudM) {
			cloudM.color.set(0xffffff).lerp(C(0xffb08a), k1).lerp(C(0x2a3050), k2);
			cloudM.emissiveIntensity = lerp(0.35, 0.05, nk);
		}
		const fog = scene.fog as THREE.Fog;
		if (kb) {
			fog.color.set(sh.o.warm ? 0x1a1408 : 0x16224a);
			fog.near = 14;
			fog.far = 85;
		} else {
			fog.color.set(0x141c3a);
			fog.near = lerp(400, 40, k2);
			fog.far = lerp(600, 150, k2);
		}
		// windows glow at night (dark: Dina's, the twins', yours until Ibu is home)
		for (const m of winMats.keys()) {
			const kind = winKind(m);
			const lit = kind === 'lit' || (kind === 'rex' && !!sh.o.rexLit);
			const g = lit ? k2 : 0;
			m.color.set(0xcfe8ff).lerp(lit ? C(0xffe0a0) : C(0x1a2238), k2);
			m.emissive.set(0x24384a).lerp(lit ? C(0xffb050) : C(0x05070e), k2);
			m.emissiveIntensity = lerp(0.4, 1.6, g);
		}
		// street lamps: own bulb each, the nearest lit ones get a light pool
		const lit: { b: THREE.Vector3; k: number; d: number }[] = [];
		dressed.lamps.forEach((l, i) => {
			const k = kb ? 0 : lampK(i, t, sh);
			l.m.emissiveIntensity = lerp(0.15, 4.0, k);
			l.m.color.set(k > 0.5 ? 0xfff1c4 : 0x9a9a8a);
			if (k > 0) lit.push({ b: l.bulb, k, d: l.bulb.distanceTo(c.look) });
		});
		lit.sort((a, b) => a.d - b.d);
		pools.forEach((p, i) => {
			const l = lit[i];
			p.intensity = l ? 26 * l.k : 0;
			if (l) p.position.copy(l.b).add(V(0, -0.15, 0));
		});
		shadowLamp.visible = shadowOn;
		shadowLamp.intensity = shadowOn ? 60 : 0;
		if (shadowOn) {
			const l = dressed.lamps.reduce((a, b) => (a.bulb.distanceTo(rex.root.position) < b.bulb.distanceTo(rex.root.position) ? a : b));
			shadowLamp.position.copy(l.bulb).add(V(0, 0.4, 0));
			shadowLamp.target.position.copy(rex.root.position).add(V(0, 0, -2.5));
		}
	};

	// ---------- per-frame apply ----------
	const apply = (t: number): FrameInfo => {
		let id = 0;
		for (let i = 0; i < shots.length; i++) if (t >= shots[i].at) id = i;
		const sh = shots[id];
		curT0 = sh.at;
		curT1 = shots[id + 1]?.at ?? DURATION;
		talking.clear();
		town.update(t);
		for (const d of dress) d.update(t);
		kebun.update(t);
		const u = cl((t - sh.at) / Math.max(0.01, curT1 - sh.at));
		F = newF(id, sh);
		curShot = id;
		pickShot = id;
		pickCall = 0;
		uiTop = topAt(t);
		setScene(sh);
		reset();
		late.length = 0;
		shadowOn = false;
		cricket.visible = false;
		const c = sh.run(t, u);
		if (sh.set === 'town') ambient(t, sh);
		alive(t);
		for (const f of late) f();
		if (cricket.visible) {
			const k = cricket.userData.k as number;
			cricket.children.forEach((o, i) => (o.userData.ant ? (o.rotation.x = -0.6 + Math.sin(k * 7 + i) * 0.25) : 0));
		}
		lights(t, sh, c);
		// 9:16 is narrow: nothing closer than 4 units except prop inserts
		const dd = c.pos.distanceTo(c.look);
		if (!c.insert && dd < 4.0) c.pos = c.look.clone().add(c.pos.clone().sub(c.look).multiplyScalar(4.0 / dd));
		// spring arm: if a wall, tree or person is between the subject and the camera, dolly in in front of it
		{
			const dir = c.pos.clone().sub(c.look);
			const d = dir.length();
			dir.normalize();
			const fd = free(c.look, dir, d, c.insert ? 0.2 : 1.1);
			if (fd < d + 0.35) c.pos = c.look.clone().addScaledVector(dir, Math.max(c.insert ? 0.4 : 1.4, fd - 0.4));
		}
		F.cam = c;
		return F;
	};
	return { apply, shots, all, story, counters, scene, L, props, debug: { pickStats, pickChoice }, named: { rex, ayah, ibu, pakrt, bacon, noob, twin1, twin2, dina, kidAyah, kakek } };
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
	const render = (t: number) => {
		const f = D.apply(t);
		const c = f.cam;
		camera.position.copy(c.pos);
		camera.up.set(0, 1, 0);
		camera.lookAt(c.look);
		camera.fov = c.fov ?? 40;
		camera.updateProjectionMatrix();
		D.L.aim(camera.position, c.look, c.pos.distanceTo(c.look) > 12 ? 26 : 12);
		renderer.toneMappingExposure = f.set === 'kebun' ? 1.55 : lerp(1.0, 1.25, f.nk);
		post.lens(c.focus ?? c.pos.distanceTo(c.look), c.ap ?? 0.004);
		const fadeIn = t < 0.2 ? t / 0.2 : 1;
		const fadeOut = t > DURATION - 0.35 ? Math.max(0, (DURATION - t) / 0.35) : 1;
		post.look(t, f.warm ? 0.75 : lerp(0.45, 0.62, f.nk), fadeIn * fadeOut, f.warm);
		post.composer.render();
	};
	const dispose = () => renderer.dispose();
	return { render, dispose };
}
