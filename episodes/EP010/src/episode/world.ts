/**
 * EP010 "Di Kota Ini, Ada ANGKA BOHONG di Atas Kepalamu!" — direction.
 * Script LOCKED (naskah.txt). All timing comes from src/data/utterances.json
 * (ElevenLabs alignment, assembled locally) = public/narasi.srt.
 *
 * World rule on screen: every person has a floating number above the head =
 * lies told in their whole life. Confessing an old lie lowers it by 1.
 *
 * Split in two:
 *  - buildDirector(scene): the scene graph, the acting, the cameras and the
 *    per-frame metadata (intended contacts, airborne, seated). Pure three.js,
 *    runs in Node too: scripts/visual-check.mjs validates EVERY frame with it.
 *  - createWorld(canvas): renderer + post on top of the director.
 */
import * as THREE from 'three';
import UTT from '../data/utterances.json';
import { daylight } from '../three/light';
import { buildPost } from '../three/post';
import { CLASSIC_SPOTS, dressClass, dressHome, dressTown } from '../three/dressing';
import { type Actor, FACE, type Face, SPECS, breathe, buildR6, jolt, starTex, stripesTex, walkCycle } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { CLASS, HOME, buildCart, buildChicken, buildClass, buildHome, buildScooter, buildTown } from '../three/sets';
import { BALAI, buildBalai, buildBreads, buildCake, buildCat, buildCounter, buildGift, buildRadio, priceTag } from '../three/props10';
import { box, ease, makeRng, mat, rbox } from '../three/util';

type Utt = { id: string; start: number; end: number; text: string; words: [string, number, number][] };
const UT: Record<string, Utt> = Object.fromEntries((UTT as unknown as Utt[]).map((u) => [u.id, u]));
const S = (id: string) => UT[id].start;
const E = (id: string) => UT[id].end;
/** start of word i (0-based) of an utterance */
const W = (id: string, i: number) => UT[id].words[Math.min(i, UT[id].words.length - 1)][1];
export const DURATION = E('N36') + 0.6;
/** CTA comments panel window (Episode.tsx draws it; cameras keep faces below it) */
export const PANEL_AT = W('N36', 9) - 0.6;

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);
const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (t: number, a: number, b: number) => ease(cl((t - a) / (b - a)));

export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov?: number; ap?: number; focus?: number; insert?: boolean };
export type Light = 'day' | 'sore' | 'int' | 'night' | 'balai';
type SetName = 'town' | 'class' | 'home' | 'balai';
type Shot = { at: number; set: SetName; light: Light; run: (t: number, u: number) => Cam; warm: number; clear: [number, number, number][] };
export type FrameInfo = {
	cam: Cam;
	shot: number;
	set: SetName;
	light: Light;
	warm: number;
	/** intended touching pairs this frame (validator allows their overlap) */
	contacts: [Actor, Actor][];
	/** actors intentionally off the floor this frame (jump, carried, sitting on something) */
	air: Set<Actor>;
	/** props intentionally touching an actor (held objects) */
	held: Set<THREE.Object3D>;
	story: Set<Actor>;
	lit: number;
};

/** floor height of the town (road / sidewalk / grass) or 0 indoors */
export const floorAt = (x: number, z: number) => {
	if (Math.abs(x) > 150 || Math.abs(z) > 150) return 0;
	const az = Math.abs(z);
	return az <= 3 ? 0.01 : az <= 5.2 ? 0.18 : -0.02;
};

export function buildDirector(scene: THREE.Scene) {
	const town = buildTown(scene);
	const cls = buildClass(scene);
	const home = buildHome(scene);
	const hall = buildBalai(scene);
	const dress = [dressTown(town.town), dressClass(cls.g), dressHome(home.g)];
	const L = daylight(scene);
	town.kardus.forEach((k) => (k.visible = false)); // EP009 prop, not used here
	town.sayur.visible = false;
	for (const b of town.baskets) b.b.visible = b.rope.visible = false;

	// ---------- cast ----------
	const all: Actor[] = [];
	const counters = new Map<Actor, ReturnType<typeof buildCounter>>();
	const mk = (a: Actor) => {
		scene.add(a.root);
		all.push(a);
		const c = buildCounter();
		scene.add(c.sprite);
		counters.set(a, c);
		return a;
	};
	const rex = mk(buildRexActor());
	const kid = mk(buildRexActor()); // flashback: "kamu" two years younger
	kid.root.scale.setScalar(0.78);
	const ayah = mk(buildR6(SPECS.ayah));
	const ibu = mk(buildR6(SPECS.ibu));
	const guru = mk(buildR6(SPECS.guru));
	const pakrt = mk(buildR6(SPECS.pakrt));
	const baker = mk(buildR6({ ...SPECS.warga2, top: 0xffffff, apron: { color: 0xe8a23a, pocket: 0xc07a1a }, hair: 'short', head: 'box' }));
	const liar = mk(buildR6({ ...SPECS.warga4, top: 0x6a5acd, head: 'box', glasses: 0x222222 }));
	const tetangga = mk(buildR6({ ...SPECS.warga3, top: 0x2ec4b6 }));
	const vendor = mk(buildR6({ ...SPECS.warga2, top: 0xff7fae, head: 'box' }));
	const w1 = mk(buildR6(SPECS.warga1));
	const w2 = mk(buildR6(SPECS.warga2));
	const w3 = mk(buildR6(SPECS.warga3));
	const w4 = mk(buildR6(SPECS.warga4));
	const studs = [0, 1, 2, 3, 4].map((i) =>
		mk(buildR6({ ...SPECS.anak, skin: [0xf8d038, 0xc68642, 0xf2c08a, 0x8d5524, 0xe0ac69][i], top: [0xef476f, 0x06d6a0, 0xffd166, 0x118ab2, 0xb388eb][i], hair: i % 2 ? 'long' : 'kid', hairColor: [0x1a1414, 0x3a2a20, 0xe07a2a, 0x111111, 0x6b4026][i], lashes: i % 2 === 1, head: i % 2 ? 'box' : 'cyl' })),
	);
	const story = new Set<Actor>([rex, kid, ayah, ibu, guru, pakrt, baker, liar, tetangga, vendor]);

	// background people (town walkers, porch sitters, hall crowd)
	const rnd = makeRng(1010);
	const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length) % a.length];
	const SKINS = [0xf2c08a, 0x8d5524, 0xf8d038, 0xe0ac69, 0xc68642, 0xffdbac, 0x6b4026];
	const TOPS = [0x5aa9e6, 0xf29e4c, 0x7bc67b, 0xb388eb, 0xff6f91, 0x2ec4b6, 0xffd166, 0xef476f, 0x118ab2, 0x8d99ae, 0xe76f51, 0x06d6a0];
	const PANTS = [0x2b2d42, 0x3a4a7a, 0x4a3b2a, 0x555566, 0x1d3557, 0x6d597a];
	const npcs: Actor[] = [];
	const npcLies: number[] = [];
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
		if (i >= 32 && i < 40) a.root.scale.setScalar(0.76); // kids
		npcs.push(a);
		npcLies.push(Math.floor(rnd() * rnd() * 14));
	}
	// classic default-avatar crowd (owner request: "bacon" hair, noobs, caps — built in code, plain classic face)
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
		npcLies.push(Math.floor(rnd() * rnd() * 14));
	}

	// ---------- props ----------
	const cart = buildCart();
	scene.add(cart.g);
	const tag = priceTag();
	tag.position.set(0, 2.1, 0.68);
	cart.g.add(tag);
	const scooters = [buildScooter(0xe8443a), buildScooter(0x3a8ae8), buildScooter(0xf2b630), buildScooter(0x2ec4b6), buildScooter(0xb388eb)];
	scooters.forEach((s) => scene.add(s));
	const chicken = buildChicken();
	scene.add(chicken);
	const cat = buildCat();
	scene.add(cat.g);
	const radio = buildRadio();
	scene.add(radio.g);
	const radioNew = buildRadio(0x2e6fd8);
	scene.add(radioNew.g);
	const gift = buildGift();
	scene.add(gift.g);
	const cake = buildCake();
	scene.add(cake.g);
	const book = rbox(0.55, 0.08, 0.4, 0.02, mat(0x3a8ae8));
	scene.add(book);
	const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mat(0xff4d4d, { roughness: 0.4 }));
	scene.add(ball);
	const towel = rbox(0.5, 0.7, 0.06, 0.03, mat(0x7ad0ff));
	scene.add(towel);
	const phone = rbox(0.12, 0.22, 0.03, 0.02, mat(0x222222));
	scene.add(phone);
	// baker's stall in front of the warung (x 22, south side)
	const STALL = V(22, 0.18, 6.5);
	const stall = new THREE.Group();
	{
		const top = rbox(2.6, 0.12, 0.8, 0.03, mat(0xa0703f));
		top.position.y = 1.05;
		stall.add(top);
		const front = box(2.6, 0.95, 0.06, mat(0xf2e2c2));
		front.position.set(0, 0.52, -0.38);
		stall.add(front);
		const br = buildBreads(6);
		br.position.set(0.25, 1.11, 0);
		stall.add(br);
		stall.position.copy(STALL);
		stall.rotation.y = 0;
	}
	scene.add(stall);
	// garden fence between Rex's and the neighbour's yard (N17, N26)
	const FENCE_X = -15.6;
	for (let z = -9; z <= -5.6; z += 0.5) {
		const p = box(0.1, 1.0, 0.1, mat(0xf2f2f2));
		p.position.set(FENCE_X, 0.48, z);
		scene.add(p);
	}
	for (const y of [0.45, 0.8]) {
		const r = box(0.06, 0.08, 3.6, mat(0xf2f2f2));
		r.position.set(FENCE_X, y, -7.3);
		scene.add(r);
	}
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
	const props = [cart.g, ...scooters, chicken, cat.g, radio.g, radioNew.g, gift.g, cake.g, book, ball, towel, phone];

	// ---------- lie counters over time ----------
	type Track = [number, number][];
	const TR = new Map<Actor, Track>();
	TR.set(rex, [
		[0, 99], [S('N07'), 97], [W('N07', 5), 98], [S('N08'), 98], [W('N08', 7), 99], [W('N10', 0), 100], [W('N15', 0), 99], [W('N16', 0), 98],
		[W('N17', 0), 80], [W('N17', 2), 50], [W('N17', 4), 20], [W('N17', 7) + 0.25, 19], [W('N17', 12) + 0.2, 18], [W('N17', 15) + 0.2, 17],
		[S('N18'), 2], [S('N23'), 1], [W('N28', 0), 0], [W('N35', 0), 1],
	]);
	TR.set(kid, [[0, 61], [W('N25', 5), 62]]);
	TR.set(ayah, [[0, 2], [W('N20', 1), 2], [W('N20', 1) + 0.3, 5], [W('N20', 1) + 0.6, 9], [W('N20', 2), 14], [W('N22', 0), 15]]);
	TR.set(ibu, [[0, 1], [W('N20', 4), 3], [W('N20', 5), 6], [W('N20', 6), 9]]);
	TR.set(guru, [[0, 0]]);
	TR.set(baker, [[0, 0]]);
	TR.set(pakrt, [[0, 3], [W('N19', 3), 4], [W('N19', 4), 6], [W('N19', 5), 10], [W('N19', 6), 50], [W('N19', 8), 200], [S('N27'), 999]]);
	TR.set(liar, [[0, 57]]);
	TR.set(tetangga, [[0, 0]]);
	TR.set(vendor, [[0, 1]]);
	TR.set(w1, [[0, 2]]);
	TR.set(w2, [[0, 4], [W('N02', 6), 5]]);
	TR.set(w3, [[0, 7]]);
	TR.set(w4, [[0, 3]]);
	studs.forEach((a, i) => TR.set(a, [[0, [2, 4, 1, 6, 3][i]]]));
	npcs.forEach((a, i) => TR.set(a, [[0, npcLies[i]]]));
	const lieAt = (a: Actor, t: number) => {
		const tr = TR.get(a)!;
		let v = tr[0][1];
		let tc = -9;
		for (const [tt, n] of tr)
			if (t >= tt) {
				if (n !== v) tc = tt;
				v = n;
			}
		return { v, tc };
	};
	/** extra lift of a counter (book over the head gag) */
	const lift = new Map<Actor, number>();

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
		lift.clear();
		radio.setBroken(false);
		gift.open(0);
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
			if (b === a || b === also || !b.root.visible || crowdSet.has(b)) continue;
			const bx = new THREE.Box3().setFromObject(b.root).expandByScalar(0.35);
			if (bx.distanceToPoint(pos) < 1.3) return false; // nobody right next to the lens (foreground blocker)
			bx.max.y += 1.4 * b.root.scale.y; // its counter
			if (bx.containsPoint(pos)) return false;
			if (_ray.intersectBox(bx, hit) && hit.distanceTo(look) < d) return false;
		}
		return true;
	};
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
			if (r.behind || r.x0 < -0.94 || r.x1 > 0.94 || r.y1 > 0.94 || r.y0 < -0.62) return false;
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
	/** counter close-up (the number itself, "Ting!") */
	const numCam = (a: Actor, t: number, side = 0.25, dist = 2.4) => {
		const h = hc(a);
		const s = a.root.scale.y;
		const look = h.clone().add(V(0, 0.5 * s, 0));
		const at = (sd: number) => look.clone().addScaledVector(fwd(a).applyAxisAngle(V(0, 1, 0), sd), Math.max(4.1, (dist + 1.6) * s)).add(V(0, -0.2, 0));
		return drift(cam(pickPos(a, look, 34, at, side), look, 34, 0.01), t, 0.01);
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

	// =================== recurring blocking ===================
	const HOUSE_DOOR = V(-21.4, 0, -6.4);
	const H = (x: number, z: number) => V(HOME.x + x, 0, HOME.z + z);
	const CL = (x: number, z: number) => V(CLASS.x + x, 0, CLASS.z + z);
	const B = (x: number, z: number) => V(BALAI.x + x, 0, BALAI.z + z);
	const p3 = (a: Actor, v: THREE.Vector3, ry = 0) => put(a, v.x, v.y, v.z, ry);

	/** classroom: students at desks (Rex at desk 4 unless `rexAt` false) */
	const DESK = (i: number) => cls.desks[i].position.clone().add(CLASS).add(V(0, 0, 0.9));
	const classRoom = (t: number, rexIn = true, f: Partial<Face> = {}, turn = 0) => {
		cls.desks.forEach((_, i) => {
			const a = i === 4 ? (rexIn ? rex : null) : studs[i < 4 ? i : 4];
			if (!a) return;
			const p = DESK(i);
			put(a, p.x, 0, p.z, Math.PI);
			sit(a, 0.68);
			a.arms[0].rotation.x = a.arms[1].rotation.x = -1.2;
			if (a !== rex) {
				breathe(a, t, i);
				a.head.rotation.y = turn * (p.x > CLASS.x ? 1 : -1) * 0.9;
				fc(a, turn ? { mouth: 'o', open: 0.4, ...f } : f, t, i);
			}
		});
	};
	const GURU_SPOT = CL(1.6, -4.4);
	const guruAt = (t: number, f: Partial<Face> = {}, id?: string, ry = 0) => {
		p3(guru, GURU_SPOT, ry);
		breathe(guru, t, 4);
		if (id) talk(guru, id, t, f, false, 4);
		else fc(guru, f, t, 4);
	};
	// Rex at his back-row desk, filmed through the gap between the front-row students, above their heads
	const rexClassCam = (t: number, side: number, lookUp: number, fov: number, push: number) => {
		const h = hc(rex);
		const p = V(CLASS.x + side * 1.45, 3.75 - push * 0.15, CLASS.z - 0.9 + push * 0.3);
		p.x += Math.sin(t * 0.5) * 0.04;
		return cam(p, h.add(V(0, lookUp, 0)), fov, 0.003);
	};
	const KITCHEN = H(4.2, -3.6);
	const SOFA = H(-3.5, -4.25);
	const sofaSit = (a: Actor, dx: number, t: number, seed: number, ry = 0) => {
		put(a, SOFA.x + dx, 0, SOFA.z, ry);
		sit(a, 0.8);
		breathe(a, t, seed);
	};
	const bakerAt = (t: number, f: Partial<Face> = {}) => {
		put(baker, STALL.x - 0.3, null, STALL.z + 0.8, Math.PI);
		breathe(baker, t, 7);
		fc(baker, f, t, 7);
	};
	const CART = V(44, 0.01, 1.6);
	const cartAt = () => {
		put(cart.g, CART.x, CART.y, CART.z, 0);
		put(vendor, CART.x + 1.7, CART.y, CART.z, -Math.PI / 2);
	};

	// ---------- hall crowd (surprise party) ----------
	const crowdSet = new Set<Actor>();
	const CROWD: [number, number][] = [
		// ≥ 2.1 apart (an R6 body with arms is 2 units wide)
		[-2.4, -4.4], [0, -4.5], [2.4, -4.4],
		[-4.8, -2.6], [-5.2, -0.2], [-5.0, 2.2], [-7.2, -1.4], [-7.4, 1.0], [-5.2, 6.0], [-7.0, 3.6], [-6.8, -3.6],
		[5.2, 0.2], [5.0, 2.6], [7.2, -1.2], [7.4, 1.2], [5.2, 6.0], [7.0, 3.6], [6.8, -3.6],
	];
	const crowd = (t: number, lit: number, cheer: number) => {
		CROWD.forEach(([x, z], i) => {
			const a = i % 2 === 1 ? classic[10 + (i >> 1)] : npcs[i]; // every other guest is a classic avatar (bacon, noob, cap)
			const p = B(x, z);
			if (inLens(curShot, p.x, p.z)) return; // decided per shot: never pops mid-shot
			put(a, p.x, 0, p.z, faceTo(p, B(0, 2.4)));
			if (lit < 0.5) {
				// hiding: standing still in the dark, a hand over the mouth
				breathe(a, t, i, 0.5);
				a.arms[i % 2].rotation.set(-2.3, 0, i % 2 ? -0.35 : 0.35);
				fc(a, { mouth: 'flat', eyes: 'open' }, t, i);
				return;
			}
			const jump = cheer * Math.max(0, Math.sin(t * 7 + i * 1.3));
			if (jump > 0.02) {
				a.root.position.y += jump * 0.35;
				F.air.add(a);
			}
			breathe(a, t, i);
			const up = i % 3 === 0 ? -2.6 : -1.9;
			a.arms[0].rotation.set(lerp(-0.2, up, cheer) + Math.sin(t * 9 + i) * 0.2 * cheer, 0, 0.25);
			a.arms[1].rotation.set(lerp(-0.2, up, cheer) - Math.sin(t * 9 + i) * 0.2 * cheer, 0, -0.25);
			fc(a, { mouth: cheer > 0.3 ? 'grin' : 'smile', open: 0.7, eyes: cheer > 0.6 && i % 2 ? 'smile' : 'open' }, t, i);
		});
	};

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
	const add = (at: number, set: SetName, light: Light, run: Shot['run'], o: { warm?: number; clear?: [number, number, number][] } = {}) =>
		shots.push({ at, set, light, run, warm: o.warm ?? 0, clear: o.clear ?? [] });
	const tl = (t: number, a: number) => t - a; // local time helper

	// ---- S01 HOOK: numbers over every head ----
	add(S('N01'), 'town', 'day', (_t, u) => cam(lerpV(V(-6, 17, 21), V(-8, 9, 15), ease(u)), V(-10, 1.8, 0), 44, 0.0008));
	add(W('N01', 4) - 0.08, 'town', 'day', (t) => {
		const x = -12 + tl(t, W('N01', 4)) * 1.1;
		put(w1, x, null, 3.7, Math.PI / 2);
		walk(w1, t, 1);
		fc(w1, { mouth: 'smile' }, t, 1);
		return cam(V(x + 2.6, 2.7, 0.7), hc(w1).add(V(0, 0.5, 0)), 36, 0.006);
	}, { clear: [[-10, 3.7, 4]] });
	add(W('N01', 9) - 0.08, 'town', 'day', (_t, u) => cam(lerpV(V(-2, 2.6, -0.5), V(-4, 2.8, -0.2), u), V(-14, 2.4, 4.0), 40, 0.002));
	add(S('N02'), 'town', 'day', (t, u) => {
		put(w2, -6, null, -4.0, 0.4);
		idle(w2, t, 2, { lookY: 0.9, mouth: 'flat', pupil: 0.8 });
		w2.head.rotation.x = -0.25 * seg(u, 0.2, 0.6);
		return cu(w2, t, 0.3, 3.4, 36, 0.5, u * 0.3);
	}, { clear: [[-6, -4, 3]] });
	add(W('N02', 3) - 0.1, 'town', 'day', (t) => {
		// a boy tells his mother he finished his food — ting
		put(w3, -2.9, null, -4.1, -Math.PI / 2 + 0.3);
		put(w2, -4.9, null, -4.0, Math.PI / 2 - 0.3);
		const T = W('N02', 6);
		talk(w2, 'N02', t, { mouth: 'grin', open: 0.5 }, false, 2, 3, 6);
		fc(w3, { mouth: t > T ? 'flat' : 'smile', browTilt: t > T ? -0.3 : 0, lookY: t > T ? 0.8 : 0 }, t, 3);
		w3.arms[0].rotation.set(0.3, 0, 0.9);
		w3.arms[1].rotation.set(0.3, 0, -0.9);
		breathe(w2, t, 2);
		return two(w2, w3, t, 1, 5.4, 0.15, 0.55);
	}, { clear: [[-4, -4, 3.5]] });
	add(S('N03'), 'town', 'day', (t, _u) => {
		put(w1, -27.6, null, -4.2, Math.PI / 2 - 0.2);
		put(w4, -26.2, null, -4.0, -Math.PI / 2 + 0.2);
		idle(w1, t, 1, { lookY: 0.8, lookX: 0.4, mouth: 'o', open: 0.3 });
		idle(w4, t, 4, { lookY: 0.8, lookX: -0.4, mouth: 'smile' });
		w1.head.rotation.x = -0.2;
		w4.head.rotation.x = -0.2;
		return two(w1, w4, t, 1, 5.6, -0.1, 0.6);
	}, { clear: [[-27, -4, 4]] });
	add(W('N03', 3) - 0.1, 'town', 'day', (_t, u) => cam(lerpV(V(-29.0, 2.6, 2.2), V(-29.4, 6.6, 3.0), ease(u)), V(-21.0, 1.2, 0.0), 50, 0.001));

	// ---- S02 who has what ----
	add(S('N04') - 0.05, 'town', 'day', (t) => {
		put(guru, 41.5, null, -4.0, 0.25);
		idle(guru, t, 4, { mouth: 'smile', eyes: 'smile' });
		guru.arms[1].rotation.set(-2.5 + Math.sin(t * 6) * 0.25, 0, -0.2); // waves
		return cu(guru, t, 0.3, 3.6, 36, 0.4);
	}, { clear: [[41.5, -4, 3]] });
	add(W('N04', 3) - 0.1, 'town', 'day', (t) => {
		bakerAt(t, { mouth: 'grin', open: 0.5, eyes: 'smile' });
		baker.arms[0].rotation.set(-1.1, 0, 0.2);
		return cu(baker, t, -0.2, 3.8, 36, 0.3);
	}, { clear: [[22, 6, 4]] });
	add(W('N04', 6) - 0.1, 'town', 'day', (t, u) => {
		const x = -8 + seg(u, 0, 0.5) * 2.2;
		put(scooters[0], x, 0.01, 1.6, Math.PI / 2);
		put(pakrt, x - 0.35, 0.01, 1.6, Math.PI / 2);
		sit(pakrt, 0.01 + 0.95);
		F.held.add(scooters[0]);
		pakrt.arms[0].rotation.x = pakrt.arms[1].rotation.x = -1.3;
		pakrt.head.rotation.y = -0.55; // turned toward the lens: face, not the back of the head
		fc(pakrt, { mouth: 'grin', open: 0.4, lookX: -0.3, sweat: u > 0.6 ? 0.6 : 0 }, t, 5);
		return cam(V(x + 1.6, 2.7, 4.7), hc(pakrt).add(V(0, 0.45, 0)), 38, 0.006);
	}, { clear: [[-7, 1.6, 4], [-5, 4.5, 8], [-10, -4, 6]] });
	add(S('N05'), 'town', 'day', (t, u) => {
		const x = -34 + tl(t, S('N05')) * 1.0;
		put(liar, x, null, 3.8, Math.PI / 2);
		walk(liar, t, 1);
		fc(liar, { mouth: 'smile' }, t, 8);
		put(w3, -29.6, null, 4.5, -Math.PI / 2);
		const back = seg(u, 0.3, 0.8);
		w3.root.position.z += back * 0.6;
		fc(w3, { mouth: 'o', open: 0.4, browTilt: -0.2 }, t, 3);
		w3.arms[0].rotation.set(-0.8 * back, 0, 0.3);
		return cam(V(x + 3.2, 2.5, -1.4), V(x + 0.6, 2.2, 3.8), 42, 0.003);
	}, { clear: [[-32, 4, 5]] });
	add(W('N05', 3) - 0.1, 'town', 'day', (t, u) => {
		put(liar, -30.5, null, 4.0, Math.PI / 2 + 0.4);
		talk(liar, 'N05', t, { mouth: 'grin', open: 0.5 }, false, 8, 3, 9);
		liar.arms[0].rotation.set(-1.0, 0, 0.3);
		breathe(liar, t, 8);
		put(w3, -28.6, null, 4.9, -Math.PI / 2 - 0.2 + seg(u, 0.25, 0.6) * 2.4);
		put(w4, -28.3, null, 2.9, -Math.PI / 2 + 0.3 + seg(u, 0.35, 0.7) * 2.2);
		fc(w3, { mouth: 'flat', eyes: 'open', browTilt: -0.25 }, t, 3);
		fc(w4, { mouth: 'flat', browTilt: -0.25 }, t, 4);
		breathe(w3, t, 3);
		breathe(w4, t, 4);
		return cam(V(-30.3, 2.6, -1.0), V(-30.2, 1.75, 4.0), 42, 0.003);
	}, { clear: [[-30, 4, 4]] });
	add(W('N05', 10) - 0.1, 'town', 'day', (t, u) => {
		bakerAt(t, { mouth: 'flat', browTilt: -0.35 });
		baker.arms[0].rotation.set(-1.2, 0.0, 0.9);
		baker.arms[1].rotation.set(-1.2, 0.0, -0.9); // arms crossed
		baker.head.rotation.y = Math.sin(t * 8) * 0.25 * seg(u, 0.3, 0.5); // shakes head
		put(liar, STALL.x + 0.6, null, STALL.z - 1.0, 0);
		liar.arms[1].rotation.set(-1.3, 0, -0.1);
		fc(liar, { mouth: 'o', open: 0.3, browTilt: 0.3 }, t, 8);
		return two(baker, liar, t, 1, 5.2, 0, 0.5);
	}, { clear: [[22, 6, 5]] });
	add(S('G01'), 'class', 'int', (t) => {
		classRoom(t, true, { mouth: 'smile' });
		fc(rex, { mouth: 'flat', eyes: 'open' }, t, 2);
		guruAt(t, { mouth: 'smile' }, 'G01');
		guru.arms[0].rotation.set(-2.6, 0, 0.25); // far-side arm points up: face stays clear
		const k = tl(t, S('G01'));
		return cam(V(CLASS.x + 4.6 - k * 0.12, 2.7, CLASS.z - 0.9 - k * 0.12), V(CLASS.x + 1.2, 2.0, CLASS.z - 4.4), 44, 0.003);
	});
	add(W('G01', 2) - 0.1, 'class', 'int', (t) => {
		guruAt(t, { browTilt: -0.15 }, 'G01');
		guru.arms[1].rotation.set(-2.7, 0, -0.1); // points up at her own 0
		return cu(guru, t, -0.3, 3.4, 36, 0.5);
	});
	add(W('G01', 4) - 0.1, 'class', 'int', (t, u) => {
		classRoom(t, true);
		fc(rex, { mouth: 'o', open: 0.3 }, t, 2);
		// a student hides under a book: the number just floats above the book
		const a = studs[1];
		a.arms[0].rotation.set(-2.9, 0, 0.35);
		a.arms[1].rotation.set(-2.9, 0, -0.35);
		const top = hc(a).add(V(0, 0.75, 0));
		book.visible = true;
		book.position.copy(top);
		book.rotation.set(0, Math.PI, 0);
		F.held.add(book);
		lift.set(a, 0.3 + seg(u, 0.2, 0.6) * 0.15);
		fc(a, { mouth: 'grin', open: 0.4, sweat: 0.6 }, t, 1);
		const sh = hc(a);
		return cam(V(CLASS.x + 3.4, 2.75 - u * 0.1, CLASS.z - 2.2 + u * 0.3), sh.add(V(0, 0.15, 0)), 38, 0.004);
	});

	// ---- S03 your 99 ----
	add(S('N06'), 'class', 'int', (t, u) => {
		classRoom(t, true, {}, seg(u, 0.2, 0.7));
		fc(rex, { mouth: 'flat' }, t, 2);
		guruAt(t, { mouth: 'flat' });
		return rexClassCam(t, 1, 0.3, 36, u);
	});
	add(W('N06', 1) - 0.1, 'class', 'int', (t, u) => {
		classRoom(t, true, {}, 1);
		fc(rex, { mouth: 'grin', open: 0.5, sweat: 0.4 + u * 0.6, browTilt: 0.3 }, t, 2);
		rex.arms[1].rotation.set(-2.6, 0, -0.3); // scratches head
		return rexClassCam(t, -1, 0.2, 34, 0.5 + u * 0.5);
	});
	// N07: "Udah mandi, Bu!" (home morning) — the number was 97 then
	add(S('N07'), 'home', 'int', (t) => {
		put(rex, H(2.4, -1.2).x, 0, H(2.4, -1.2).z, faceTo(H(2.4, -1.2), KITCHEN) - 0.6);
		talk(rex, 'N07', t, { mouth: 'grin', open: 0.5 }, true, 2, 0, 2);
		rex.arms[0].rotation.set(-0.2, 0, 0.1);
		rex.arms[1].rotation.set(0.5, 0, 0.1); // towel hidden behind his back
		hold(towel, rex, 1, V(0, -0.05, -0.15));
		breathe(rex, t, 2);
		p3(ibu, KITCHEN.clone().add(V(-0.3, 0, 0.4)), faceTo(KITCHEN, H(2.4, -1.2)) + 0.4);
		ibu.arms[0].rotation.set(-1.0, 0, 0.1);
		idle(ibu, t, 3, { mouth: 'smile' });
		return cam(V(HOME.x + 7.3, 2.8, HOME.z + 1.4), V(HOME.x + 3.15, 1.8, HOME.z - 2.2), 60, 0.003);
	});
	add(W('N07', 3) - 0.1, 'home', 'int', (t, _u) => {
		put(rex, H(2.4, -1.2).x, 0, H(2.4, -1.2).z, 0.6);
		rex.arms[1].rotation.set(0.5, 0, 0.1);
		hold(towel, rex, 1, V(0, -0.05, -0.15));
		idle(rex, t, 2, { mouth: 'grin', open: 0.4, sweat: 0.5 });
		// the dry towel behind his back
		return cu(rex, t, 0.5, 3.4, 36, 0.3);
	});
	add(W('N07', 5) - 0.12, 'home', 'int', (t) => {
		put(rex, H(2.4, -1.2).x, 0, H(2.4, -1.2).z, 0.6);
		idle(rex, t, 2, { mouth: 'o', open: 0.5, lookY: 0.9, pupil: 0.7 });
		rex.head.rotation.x = -0.2;
		return numCam(rex, t, 0.2);
	});
	add(S('N08'), 'class', 'int', (t) => {
		classRoom(t, false);
		const p = DESK(4);
		put(rex, p.x + 1.15, 0, p.z, Math.PI);
		talk(rex, 'N08', t, { mouth: 'grin', open: 0.5 }, true, 2, 0, 2);
		rex.arms[0].rotation.set(-1.4, 0, 0.4);
		breathe(rex, t, 2);
		guruAt(t, { mouth: 'flat', browTilt: -0.2 }, undefined, 0.15);
		return cam(V(CLASS.x + 5.6, 3.4, CLASS.z + 3.8), V(CLASS.x + 0.6, 2.0, CLASS.z - 1.0), 44, 0.003);
	});
	add(W('N08', 3) - 0.1, 'class', 'int', (t, u) => {
		guruAt(t, { mouth: 'flat', browTilt: -0.4, brow: 0.5 }, undefined, 0.15);
		guru.arms[0].rotation.set(0.3, 0, 0.9);
		guru.arms[1].rotation.set(0.3, 0, -0.9);
		return cu(guru, t, 0.1, 3.4, 36, 0.45, u * 0.4);
	});
	add(W('N08', 7) - 0.12, 'class', 'int', (t) => {
		classRoom(t, false, {}, 1);
		const p = DESK(4);
		put(rex, p.x + 1.15, 0, p.z, Math.PI);
		idle(rex, t, 2, { mouth: 'o', open: 0.6, lookY: 0.9 });
		return numCam(rex, t, -0.2);
	});
	// N09: friends drift away; free ice cream (town, near the school)
	const FR = (i: number) => V(36.4 - i * 2.1, 0.18, -3.5 - (i % 2) * 0.25);
	add(S('N09'), 'town', 'day', (t, u) => {
		put(rex, 38.4, null, -4.0, -Math.PI / 2);
		idle(rex, t, 2, { mouth: 'frown', browTilt: 0.3 });
		studs.slice(0, 3).forEach((a, i) => {
			const p = FR(i);
			put(a, p.x - u * 2.0, null, p.z, -Math.PI / 2);
			walk(a, t + i, 1);
			fc(a, { mouth: 'flat' }, t, i);
		});
		return cam(V(35.0, 2.4, 1.4), V(38.0, 1.9, -4.0), 48, 0.004);
	}, { clear: [[37, -4, 9]] });
	add(W('N09', 3) - 0.1, 'town', 'day', (t) => {
		put(rex, 38.6, null, -4.0, -Math.PI / 2);
		talk(rex, 'N09', t, { mouth: 'grin', open: 0.6 }, true, 2, 3, 9);
		rex.arms[0].rotation.set(-1.6, 0, 0.6);
		rex.arms[1].rotation.set(-1.6, 0, -0.6);
		breathe(rex, t, 2);
		return cu(rex, t, 0.35, 3.4);
	}, { clear: [[37, -4, 6]] });
	add(W('N09', 10) - 0.1, 'town', 'day', (t, u) => {
		studs.slice(0, 3).forEach((a, i) => {
			const p = FR(i);
			put(a, p.x - 1.8, null, p.z, -Math.PI / 2 + Math.PI * seg(u, 0.05 + i * 0.08, 0.4 + i * 0.08) * 0.0);
			breathe(a, t, i);
			a.head.rotation.y = lerp(1.2, -0.4, seg(u, 0.1 + i * 0.1, 0.5 + i * 0.1)); // look back, then away (melengos)
			fc(a, { mouth: 'flat', eyes: 'open', browTilt: -0.3, lookX: -0.5 }, t, i);
		});
		return cam(V(32.2, 2.4, -1.2), V(34.8, 1.9, -4.2), 40, 0.004);
	}, { clear: [[33, -4, 7]] });
	add(S('R01'), 'town', 'day', (t) => {
		put(rex, 38.6, null, -4.0, -Math.PI / 2 - 0.4);
		talk(rex, 'R01', t, { browTilt: 0.35, brow: 0.6 }, true, 2);
		rex.arms[0].rotation.set(-1.6, 0.4, 0.2); // points at the cart
		rex.arms[1].rotation.set(-0.6 + Math.sin(t * 9) * 0.3, 0, -0.3);
		breathe(rex, t, 2);
		return cu(rex, t, 0.5, 3.3);
	}, { clear: [[37, -4, 6]] });
	add(S('N10') - 0.1, 'town', 'day', (t) => {
		put(rex, 38.6, null, -4.0, -Math.PI / 2 - 0.4);
		idle(rex, t, 2, { mouth: 'o', open: 0.6, lookY: 0.9, pupil: 0.6 });
		rex.head.rotation.x = -0.25;
		return numCam(rex, t, 0.3);
	}, { clear: [[37, -4, 6]] });
	add(W('N10', 2) - 0.1, 'town', 'day', (t, _u) => {
		put(rex, 38.6, null, -4.0, -Math.PI / 2 - 0.4);
		idle(rex, t, 2, { mouth: 'frown', browTilt: 0.4, lookY: 0.7 });
		rex.arms[0].rotation.set(-1.2, 0, 0.8);
		rex.arms[1].rotation.set(-1.2, 0, -0.8); // "but I was honest!"
		return cu(rex, t, -0.3, 3.4, 36, 0.5);
	}, { clear: [[37, -4, 6]] });
	add(S('N11'), 'town', 'day', (t) => {
		cartAt();
		idle(vendor, t, 9, { mouth: 'grin', open: 0.5, eyes: 'smile' });
		vendor.arms[0].rotation.set(-1.6, 0, 0.3); // points at the price
		return { insert: true, ...cam(V(CART.x - 0.5, 2.3, CART.z + 3.4), V(CART.x, 2.0, CART.z + 0.7), 34, 0.008) };
	}, { clear: [[44, 1.6, 4]] });
	add(W('N11', 2) - 0.1, 'town', 'day', (t, u) => {
		put(rex, 38.6, null, -4.0, -Math.PI / 2 - 0.4);
		breathe(rex, t, 2);
		const k = seg(u, 0.1, 0.4);
		rex.arms[1].rotation.set(-2.4 * k, 0, -0.5 * k); // facepalm
		fc(rex, { mouth: 'frown', blink: k > 0.7 ? 1 : 0, browTilt: 0.4 }, t, 2);
		return cu(rex, t, 0.3, 3.3, 36, 0.4);
	}, { clear: [[37, -4, 6]] });

	// ---- S04 Ibu at night ----
	add(S('N12'), 'home', 'night', (t, u) => {
		sofaSit(rex, 0.85, t, 2);
		rex.arms[0].rotation.x = rex.arms[1].rotation.x = -1.4;
		rex.head.rotation.x = 0.3;
		fc(rex, { mouth: 'frown', eyes: 'open', lookY: -0.6 }, t, 2);
		return cam(lerpV(V(SOFA.x + 3.2, 2.8, SOFA.z + 7.6), V(SOFA.x + 2.4, 2.7, SOFA.z + 6.8), u), V(SOFA.x + 0.4, 2.1, SOFA.z), 42, 0.003);
	});
	add(W('N12', 2) - 0.1, 'home', 'night', (t, u) => {
		sofaSit(rex, 0.85, t, 2);
		rex.arms[0].rotation.x = rex.arms[1].rotation.x = -1.4;
		fc(rex, { mouth: 'frown', lookX: -0.5 }, t, 2);
		rex.head.rotation.y = -0.4 * seg(u, 0.4, 0.8);
		const k = seg(u, 0, 0.55);
		const ks = seg(u, 0.6, 0.85);
		put(ibu, lerp(SOFA.x - 3.0, SOFA.x - 0.95, k), 0, lerp(SOFA.z + 2.4, SOFA.z + 1.0, k) - seg(ks, 0.35, 1) * 1.0, lerp(-0.9, 0, k));
		if (k < 1) walk(ibu, t, 1 - k);
		else {
			// sits down: hips go back and down onto the seat
			ibu.legs[0].rotation.x = ibu.legs[1].rotation.x = -1.5 * seg(ks, 0, 0.7);
			ibu.root.position.y = lerp(0, 0.8 + 0.25 - ibu.hip, seg(ks, 0, 0.45));
			F.air.add(ibu);
			if (ks > 0.98) sit(ibu, 0.8);
		}
		fc(ibu, { mouth: 'smile', eyes: 'open' }, t, 3);
		return cam(V(SOFA.x - 1.6, 3.0, SOFA.z + 9.6), V(SOFA.x - 1.6, 1.9, SOFA.z + 0.3), 58, 0.003);
	});
	add(S('I01'), 'home', 'night', (t) => {
		sofaSit(rex, 0.85, t, 2, -0.3);
		sofaSit(ibu, -1.05, t, 3, 0.35);
		fc(rex, { mouth: 'flat', lookX: -0.4 }, t, 2);
		talk(ibu, 'I01', t, { mouth: 'smile' }, false, 3);
		ibu.arms[1].rotation.set(-0.7, 0, -0.35);
		return two(ibu, rex, t, 1, 5.4, 0.1, 0.2);
	});
	add(W('I01', 5) - 0.1, 'home', 'night', (t, u) => {
		sofaSit(ibu, -1.05, t, 3, 0.35);
		talk(ibu, 'I01', t, { mouth: 'smile', eyes: 'open' }, false, 3);
		sofaSit(rex, 0.85, t, 2, -0.3);
		fc(rex, { mouth: 'flat' }, t, 2);
		return cu(ibu, t, -0.6, 3.6, 36, 0.4, u * 0.3);
	});
	add(S('I02'), 'home', 'night', (t, u) => {
		sofaSit(rex, 0.85, t, 2, -0.3);
		fc(rex, { mouth: 'o', open: 0.3, lookX: -0.4 }, t, 2);
		sofaSit(ibu, -1.05, t, 3, 0.35);
		talk(ibu, 'I02', t, {}, false, 3);
		void u;
		return two(ibu, rex, t, 1, 5.0, 0, 0.3);
	});
	add(W('I02', 5) - 0.1, 'home', 'night', (t) => {
		sofaSit(rex, 0.85, t, 2, -0.3);
		fc(rex, { mouth: 'o', open: 0.4, lookY: 0.9 }, t, 2);
		rex.head.rotation.x = -0.2;
		sofaSit(ibu, -1.05, t, 3, 0.35);
		talk(ibu, 'I02', t, {}, false, 3);
		return numCam(rex, t, -0.35);
	});
	add(S('N13'), 'home', 'night', (t, u) => {
		sofaSit(rex, 0.85, t, 2, -0.1);
		fc(rex, { mouth: 'flat', browTilt: -0.3, brow: 0.3 }, t, 2); // determined
		rex.arms[0].rotation.set(-1.5, 0, 0.3);
		rex.arms[1].rotation.set(-1.5 * seg(u, 0.2, 0.5), 0, -0.3);
		sofaSit(ibu, -1.05, t, 3, 0.35);
		fc(ibu, { mouth: 'smile' }, t, 3);
		return cu(rex, t, 0.2, 3.3, 36, 0.4, u * 0.4);
	});
	add(W('N13', 2) - 0.1, 'home', 'night', (t, u) => {
		sofaSit(rex, 0.85, t, 2, -0.1);
		fc(rex, { mouth: 'smile' }, t, 2);
		sofaSit(ibu, -1.05, t, 3, 0.35);
		fc(ibu, { mouth: 'smile', eyes: 'smile' }, t, 3);
		return cam(lerpV(V(SOFA.x - 0.1, 2.6, SOFA.z + 7.6), V(SOFA.x - 0.1, 3.4, SOFA.z + 9.4), u), V(SOFA.x - 0.1, 1.9, SOFA.z), 44, 0.002);
	});

	// ---- S05 confessions ----
	add(S('N14'), 'town', 'day', (t, u) => {
		const k = seg(u, 0, 1);
		put(rex, lerp(HOUSE_DOOR.x, HOUSE_DOOR.x + 2.6, k), null, lerp(-5.6, -4.0, k), Math.PI / 2 - 0.4);
		walk(rex, t, 1);
		fc(rex, { mouth: 'flat', browTilt: -0.3 }, t, 2);
		return cam(V(-16.4, 2.4, -1.6), hc(rex).add(V(0, 0.2, 0)), 40, 0.004);
	}, { clear: [[-19, -4.5, 6]] });
	add(S('R02'), 'class', 'int', (t) => {
		put(rex, GURU_SPOT.x - 1.75, 0, GURU_SPOT.z + 1.2, faceTo(V(GURU_SPOT.x - 1.75, 0, GURU_SPOT.z + 1.2), GURU_SPOT));
		talk(rex, 'R02', t, { browTilt: 0.3 }, false, 2);
		rex.head.rotation.x = 0.15;
		breathe(rex, t, 2);
		guruAt(t, { mouth: 'flat' }, undefined, faceTo(GURU_SPOT, rex.root.position));
		return two(rex, guru, t, -1, 5.6, 0.25, 0.35);
	});
	add(W('R02', 7) - 0.1, 'class', 'int', (t, u) => {
		put(rex, GURU_SPOT.x - 1.75, 0, GURU_SPOT.z + 1.2, faceTo(V(GURU_SPOT.x - 1.75, 0, GURU_SPOT.z + 1.2), GURU_SPOT));
		talk(rex, 'R02', t, { browTilt: 0.35, sweat: 0.6 }, false, 2);
		guruAt(t, { mouth: 'o', open: 0.3, brow: 0.6 }, undefined, faceTo(GURU_SPOT, rex.root.position));
		return cu(rex, t, 0.5, 3.4, 36, 0.4, u * 0.3);
	});
	add(S('N15') - 0.1, 'class', 'int', (t, u) => {
		put(rex, GURU_SPOT.x - 1.75, 0, GURU_SPOT.z + 1.2, faceTo(V(GURU_SPOT.x - 1.75, 0, GURU_SPOT.z + 1.2), GURU_SPOT));
		idle(rex, t, 2, { mouth: 'o', open: 0.6, lookY: 0.9 });
		rex.head.rotation.x = -0.2;
		guruAt(t, { mouth: 'smile', eyes: u > 0.5 ? 'smile' : 'open' }, undefined, faceTo(GURU_SPOT, rex.root.position));
		return numCam(rex, t, 0.4);
	});
	add(S('R03'), 'home', 'int', (t) => {
		p3(ibu, KITCHEN.clone().add(V(0.35, 0, -0.1)), -0.5);
		ibu.arms[0].rotation.set(-0.35, 0, 0.1);
		idle(ibu, t, 3, { mouth: 'smile' });
		put(rex, KITCHEN.x - 1.6, 0, KITCHEN.z + 1.2, faceTo(V(KITCHEN.x - 1.6, 0, KITCHEN.z + 1.2), KITCHEN) - 0.6);
		talk(rex, 'R03', t, { browTilt: 0.3 }, false, 2);
		breathe(rex, t, 2);
		return cam(V(KITCHEN.x + 2.7, 2.8, KITCHEN.z + 5.6 - tl(t, S('R03')) * 0.2), V(KITCHEN.x - 0.8, 1.8, KITCHEN.z + 0.6), 54, 0.003);
	});
	add(W('R03', 2) - 0.1, 'home', 'int', (t, u) => {
		p3(ibu, KITCHEN.clone().add(V(0.3, 0, -0.25)), faceTo(KITCHEN, V(KITCHEN.x - 1.6, 0, KITCHEN.z + 1.2)));
		fc(ibu, { mouth: 'o', open: 0.6 + u * 0.3, pupil: 0.6, brow: 0.8 }, t, 3);
		breathe(ibu, t, 3);
		put(rex, KITCHEN.x - 1.6, 0, KITCHEN.z + 1.2, faceTo(V(KITCHEN.x - 1.6, 0, KITCHEN.z + 1.2), KITCHEN));
		talk(rex, 'R03', t, { browTilt: 0.3 }, false, 2);
		return cu(ibu, t, 0.2, 3.4, 36, 0.4, u * 0.4);
	});
	add(S('N16'), 'home', 'int', (t) => {
		put(rex, KITCHEN.x - 1.6, 0, KITCHEN.z + 1.2, faceTo(V(KITCHEN.x - 1.6, 0, KITCHEN.z + 1.2), KITCHEN));
		idle(rex, t, 2, { mouth: 'o', open: 0.5, lookY: 0.9 });
		rex.head.rotation.x = -0.2;
		return numCam(rex, t, 0.3);
	});
	add(W('N16', 1) - 0.1, 'home', 'int', (t, u) => {
		// Ibu pulls "kamu" by the hand to the bathroom (intended contact: her hand on his wrist)
		const k = seg(u, 0.05, 0.95);
		const x = lerp(KITCHEN.x - 0.4, HOME.x + 6.6, k);
		const z = lerp(KITCHEN.z + 1.6, HOME.z - 2.5, k);
		put(ibu, x, 0, z, faceTo(V(KITCHEN.x - 0.4, 0, KITCHEN.z + 1.6), V(HOME.x + 6.6, 0, HOME.z - 2.5)));
		walk(ibu, t, 1);
		ibu.arms[0].rotation.set(0.9, 0, 0.1);
		fc(ibu, { mouth: 'flat', browTilt: -0.4 }, t, 3);
		const back = fwd(ibu).multiplyScalar(-1.25);
		put(rex, x + back.x, 0, z + back.z, ibu.root.rotation.y);
		walk(rex, t + 0.3, 1);
		rex.arms[1].rotation.set(-1.3, 0, 0.1);
		rex.body.rotation.x = -0.15;
		fc(rex, { mouth: 'yell', open: 0.5, browTilt: 0.4, sweat: 0.6 }, t, 2);
		touch(ibu, rex);
		return cam(V(HOME.x + 7.3, 2.8, HOME.z + 3.4), V(x - 0.6, 1.9, z), 58, 0.003);
	});
	// N17 montage: 80 → 50 → 20, then the baker, the neighbour, the chicken
	add(S('N17') - 0.05, 'town', 'day', (t) => {
		put(rex, 2, null, -4.0, 0.25);
		idle(rex, t, 2, { mouth: 'grin', open: 0.4 });
		return numCam(rex, t, 0.2, 2.6);
	}, { clear: [[2, -4, 3.5]] });
	add(W('N17', 2) - 0.1, 'class', 'int', (t) => {
		classRoom(t, true, { mouth: 'smile' });
		fc(rex, { mouth: 'grin', open: 0.5 }, t, 2);
		return rexClassCam(t, -1, 0.75, 40, 0.3);
	});
	add(W('N17', 4) - 0.1, 'town', 'day', (t) => {
		put(rex, -8, null, 4.0, Math.PI - 0.3);
		idle(rex, t, 2, { mouth: 'grin', open: 0.6, eyes: 'smile' });
		rex.arms[0].rotation.set(-2.6, 0, 0.3); // yes!
		return numCam(rex, t, -0.25, 2.8);
	}, { clear: [[-8, 4, 3.5]] });
	add(W('N17', 6) - 0.1, 'town', 'day', (t, u) => {
		bakerAt(t, { mouth: 'o', open: 0.4 + 0.2 * u });
		put(rex, STALL.x - 0.3, null, STALL.z - 1.8, 0);
		breathe(rex, t, 2);
		rex.body.rotation.x = 0.3 * seg(u, 0.05, 0.3) * (1 - seg(u, 0.75, 0.95)); // bows
		talk(rex, 'N17', t, { browTilt: 0.3 }, false, 2, 6, 10);
		return two(rex, baker, t, -1, 5.4, 0, 0.4);
	}, { clear: [[22, 6, 5]] });
	add(W('N17', 11) - 0.1, 'town', 'day', (t) => {
		put(tetangga, FENCE_X - 0.9, 0, -6.7, Math.PI / 2);
		idle(tetangga, t, 6, { mouth: 'smile' });
		put(rex, FENCE_X + 0.9, 0, -6.7, -Math.PI / 2);
		talk(rex, 'N17', t, { browTilt: 0.3 }, false, 2, 11, 12);
		breathe(rex, t, 2);
		put(cat.g, FENCE_X - 1.3, 0, -5.8, 0.4);
		cat.update(t);
		return two(rex, tetangga, t, 1, 5.4, 0.15, 0.45);
	}, { clear: [[-15.6, -6.5, 4]] });
	add(W('N17', 13) - 0.1, 'town', 'day', (t, _u) => {
		put(rex, -24.6, 0, -6.6, Math.PI / 2);
		kneel(rex);
		talk(rex, 'N17', t, { browTilt: 0.35 }, false, 2, 13, 19);
		put(chicken, -23.4, 0, -6.6, -Math.PI / 2);
		chicken.rotation.z = Math.sin(t * 3) * 0.1;
		chicken.rotation.x = Math.sin(t * 2) * 0.2; // tilts its head
		return cam(V(-22.6, 1.9, -2.6), V(-24.0, 1.5, -6.6), 40, 0.006);
	}, { clear: [[-24, -6.5, 3]] });

	// ---- S06 strange numbers ----
	add(S('N18'), 'town', 'day', (t, u) => {
		const x = -2 + tl(t, S('N18')) * 1.2;
		put(rex, Math.min(x, 0.6), null, -4.0, Math.PI / 2);
		walk(rex, t, u < 0.4 ? 1 : 1 - seg(u, 0.4, 0.6));
		fc(rex, { mouth: u < 0.4 ? 'grin' : 'o', open: 0.5, eyes: 'open', lookX: u > 0.5 ? 0.6 : 0 }, t, 2);
		rex.head.rotation.y = 0.6 * seg(u, 0.45, 0.7);
		return cam(V(Math.min(x, 0.6) + 2.8, 2.5, -0.6), hc(rex).add(V(0, 0.3, 0)), 38, 0.005);
	}, { clear: [[0, -4, 4]] });
	const rtHuddle = (t: number, f: Partial<Face>) => {
		put(pakrt, 19.0, null, 4.4, Math.PI * 0.75);
		put(w2, 17.4, null, 3.1, 1.9);
		breathe(pakrt, t, 5);
		breathe(w2, t, 2);
		pakrt.body.rotation.x = 0.15;
		w2.body.rotation.x = 0.15;
		pakrt.arms[1].rotation.set(-1.8, 0, -0.5); // hand at mouth: whispering
		fc(pakrt, f, t, 5);
		fc(w2, { mouth: 'o', open: 0.4 }, t, 2);
	};
	add(S('N19'), 'town', 'day', (t) => {
		rtHuddle(t, { mouth: 'o', open: 0.3, lookX: 0.5 });
		return cam(V(22.8, 2.7, -1.9), V(18.3, 1.95, 3.7), 44, 0.004);
	}, { clear: [[18.6, 4, 4]] });
	add(W('N19', 5) - 0.1, 'town', 'day', (t, u) => {
		rtHuddle(t, { mouth: 'grin', open: 0.3, sweat: u });
		return numCam(pakrt, t, 0.6, 3.0);
	}, { clear: [[18.6, 4, 4]] });
	add(W('N19', 8) - 0.1, 'town', 'day', (t, u) => {
		rtHuddle(t, { mouth: 'grin', open: 0.4, sweat: 1, browTilt: 0.3 });
		return numCam(pakrt, t, 0.9, 2.6 - u * 0.3);
	}, { clear: [[18.6, 4, 4]] });
	add(S('N20') - 0.05, 'town', 'day', (t) => {
		put(ayah, -21.6, 0, -6.4, 0.3);
		breathe(ayah, t, 1);
		ayah.arms[1].rotation.set(-2.4, 0, -0.6);
		hold(phone, ayah, 1, V(0, 0.02, 0));
		talk(ayah, 'A01', t, { mouth: 'o', open: 0.4 + Math.abs(Math.sin(t * 8)) * 0.3 }, false, 1);
		return cu(ayah, t, 0.35, 3.6, 36, 0.55);
	}, { clear: [[-21, -5.5, 4]] });
	add(W('N20', 3) - 0.1, 'home', 'int', (t) => {
		p3(ibu, KITCHEN, -0.6);
		breathe(ibu, t, 3);
		ibu.arms[1].rotation.set(-2.2, 0, -0.5); // whispering into a phone
		hold(phone, ibu, 1, V(0, 0.02, 0));
		fc(ibu, { mouth: 'o', open: 0.3 + Math.abs(Math.sin(t * 7)) * 0.3, lookX: 0.4 }, t, 3);
		return cu(ibu, t, 0.3, 3.6, 36, 0.55);
	});
	const huddle = (t: number, freeze: number) => {
		// an open half-circle on the far side: the lens (street side) sees all three faces
		const C = V(-20.4, 0, -4.4);
		([[ayah, -1.85], [ibu, 1.85], [pakrt, Math.PI]] as [Actor, number][]).forEach(([a, ang], i) => {
			const p = C.clone().add(V(Math.sin(ang) * 1.8, 0, Math.cos(ang) * 1.8));
			const r0 = faceTo(p, C);
			let d = faceTo(p, V(-16.8, 0, -4.2)) - r0; // they all turn to "kamu"
			d = Math.atan2(Math.sin(d), Math.cos(d));
			put(a, p.x, null, p.z, r0 + freeze * d);
			a.body.rotation.x = 0.18 * (1 - freeze);
			breathe(a, t, i);
			fc(a, freeze > 0.5 ? { mouth: 'grin', open: 0.35, sweat: 0.8, eyes: 'open' } : { mouth: 'o', open: 0.3 + Math.abs(Math.sin(t * 8 + i)) * 0.4 }, t, i);
		});
	};
	add(S('N21'), 'town', 'day', (t) => {
		huddle(t, 0);
		return cam(V(-20.4, 4.4, 2.6), V(-20.4, 1.5, -4.8), 54, 0.003);
	}, { clear: [[-20, -6, 4]] });
	add(W('N21', 2) - 0.1, 'town', 'day', (t, u) => {
		huddle(t, 0);
		const x = lerp(-14.6, -16.8, seg(u, 0, 0.9));
		put(rex, x, null, -4.2, -Math.PI / 2 - 0.35);
		walk(rex, t, 1 - seg(u, 0.8, 1));
		fc(rex, { mouth: 'smile' }, t, 2);
		return cu(rex, t, 0.5, 3.4, 38, 0.45);
	}, { clear: [[-17, -5, 5]] });
	add(W('N21', 4) - 0.1, 'town', 'day', (t, u) => {
		huddle(t, seg(u, 0.0, 0.25));
		put(rex, -16.8, null, -4.2, -Math.PI / 2 - 0.35);
		idle(rex, t, 2, { mouth: 'o', open: 0.3, browTilt: 0.2 });
		return cam(lerpV(V(-19.2, 4.0, 4.8), V(-19.2, 3.8, 4.3), u), V(-19.2, 1.5, -5.0), 58, 0.004);
	}, { clear: [[-18, -5, 5]] });
	const ayahAwan = (t: number, look: number, id?: string) => {
		put(ayah, -20.4, null, -5.95 + 1.45, Math.PI * 0.5 + 0.4);
		breathe(ayah, t, 1);
		ayah.head.rotation.x = -0.6 * look;
		ayah.arms[1].rotation.set(-2.7 * look, 0, -0.2);
		if (id) talk(ayah, id, t, { mouth: 'grin', open: 0.4, sweat: 0.9, lookY: look * 0.8 }, false, 1);
		else fc(ayah, { mouth: 'grin', open: 0.4, sweat: 0.9, lookY: look * 0.8 }, t, 1);
	};
	add(S('A01'), 'town', 'day', (t) => {
		ayahAwan(t, 0, 'A01');
		return cu(ayah, t, 0.3, 3.5, 36, 0.45);
	}, { clear: [[-20, -6, 4]] });
	add(W('A01', 4) - 0.1, 'town', 'day', (t, u) => {
		ayahAwan(t, seg(u, 0.1, 0.5), 'A01');
		return cam(V(-18.8, 1.2, -1.6), hc(ayah).add(V(0, 0.8, 0)), 44, 0.004);
	}, { clear: [[-20, -6, 4]] });
	add(S('N22') - 0.1, 'town', 'day', (t) => {
		ayahAwan(t, 1);
		return numCam(ayah, t, 0.4, 2.8);
	}, { clear: [[-20, -6, 4]] });

	// ---- S07 the heaviest lie ----
	add(S('N23'), 'home', 'night', (t, u) => {
		sofaSit(rex, 0.0, t, 2, 0.15);
		rex.arms[0].rotation.x = rex.arms[1].rotation.x = -1.4;
		fc(rex, { mouth: 'flat', lookY: 0.9 }, t, 2);
		rex.head.rotation.x = -0.2;
		return numCam(rex, t, 0.25, 2.8 - u * 0.3);
	});
	add(W('N23', 3) - 0.1, 'home', 'night', (t, u) => {
		sofaSit(rex, 0.0, t, 2, 0.15);
		rex.arms[0].rotation.x = rex.arms[1].rotation.x = -1.4;
		rex.head.rotation.x = 0.3;
		fc(rex, { mouth: 'frown', browTilt: 0.45, lookY: -0.7 }, t, 2);
		return cu(rex, t, -0.2, 3.3, 36, 0.4, u * 0.5);
	});
	// FLASHBACK (owner decision 12): hard cut, smaller "kamu", props, warm grade
	const RADIO_T = H(0.2, -0.25); // on the dining table
	const fbKid = (_t: number) => put(kid, H(-1.6, 1.6).x, 0, H(-1.6, 1.6).z, faceTo(H(-1.6, 1.6), RADIO_T));
	const T_HIT = W('N24', 6) - 0.25;
	const radioAt = (t: number) => {
		radio.g.visible = true;
		const fall = seg(t, T_HIT, T_HIT + 0.35);
		const top = 1.06;
		const p = V(RADIO_T.x + 0.4 * fall, lerp(top, 0, fall * fall), RADIO_T.z + 0.5 * fall);
		radio.g.position.copy(p);
		radio.g.rotation.set(0, 0.3, -1.4 * fall);
		if (t > T_HIT + 0.35) {
			radio.g.position.set(RADIO_T.x + 0.4, 0, RADIO_T.z + 0.5);
			radio.g.rotation.set(0, 0.3, 0);
			radio.setBroken(true);
		}
	};
	add(S('N24'), 'home', 'int', (t, u) => {
		fbKid(t);
		// throwing the ball up and down
		const k = Math.abs(Math.sin(t * 3.2));
		kid.arms[0].rotation.set(-1.6 - k * 0.6, 0, 0.2);
		kid.arms[1].rotation.set(-1.6 - k * 0.6, 0, -0.2);
		ball.visible = true;
		ball.position.copy(hc(kid)).add(fwd(kid).multiplyScalar(0.75)).add(V(0, 0.65 + k * 0.8, 0));
		F.held.add(ball);
		idle(kid, t, 2, { mouth: 'grin', open: 0.6, lookY: 0.6 });
		radioAt(t);
		void u;
		return cu(kid, t, 0.3, 3.4, 38, 0.6);
	}, { warm: 1 });
	add(W('N24', 3) - 0.1, 'home', 'int', (t, u) => {
		radioAt(t);
		fbKid(t);
		return { insert: true, ...cam(lerpV(V(RADIO_T.x + 0.4, 1.6, RADIO_T.z + 1.8), V(RADIO_T.x + 0.3, 1.5, RADIO_T.z + 1.5), u), V(RADIO_T.x, 1.25, RADIO_T.z), 38, 0.01) };
	}, { warm: 1 });
	add(W('N24', 6) - 0.4, 'home', 'int', (t) => {
		radioAt(t);
		fbKid(t);
		ball.visible = true;
		const k = seg(t, T_HIT - 0.4, T_HIT);
		const from = hc(kid).add(V(0, 0.4, 0));
		ball.position.copy(from.lerp(V(RADIO_T.x, 1.35, RADIO_T.z), k));
		if (t > T_HIT) ball.position.set(RADIO_T.x - 0.5, 0.16, RADIO_T.z + 0.9);
		const shock = t > T_HIT ? 1 : 0;
		kid.arms[0].rotation.set(-1.0 - shock, 0, 0.3);
		kid.arms[1].rotation.set(-1.0 - shock, 0, -0.3);
		fc(kid, shock ? { mouth: 'o', open: 1, pupil: 0.5, brow: 1 } : { mouth: 'grin', open: 0.6 }, t, 2);
		return cam(V(RADIO_T.x + 2.4, 1.5, RADIO_T.z + 2.6), V(RADIO_T.x - 0.2, 0.7, RADIO_T.z + 0.4), 42, 0.004);
	}, { warm: 1 });
	add(S('N25'), 'home', 'int', (t, _u) => {
		radioAt(t);
		fbKid(t);
		put(ayah, H(1.9, 1.6).x, 0, H(1.9, 1.6).z, faceTo(H(1.9, 1.6), H(0.6, 0.25)));
		fc(ayah, { mouth: 'o', open: 0.7, pupil: 0.6, brow: 0.8 }, t, 1);
		breathe(ayah, t, 1);
		idle(kid, t, 2, { mouth: 'grin', open: 0.4, sweat: 0.8 });
		return cam(V(HOME.x - 0.4, 2.0, HOME.z + 5.8), V(HOME.x + 0.2, 1.2, HOME.z + 0.8), 42, 0.003);
	}, { warm: 1 });
	add(W('N25', 2) - 0.1, 'home', 'int', (t) => {
		radioAt(t);
		fbKid(t);
		kid.root.rotation.y = faceTo(kid.root.position, H(-3.5, -4.9));
		kid.arms[1].rotation.set(-1.7, 0, -0.1); // points at the cat on the sofa
		talk(kid, 'N25', t, { mouth: 'grin', open: 0.5, sweat: 0.8 }, false, 2, 2, 5);
		breathe(kid, t, 2);
		put(cat.g, H(-3.5, -4.9).x, 1.12, H(-3.5, -4.9).z, Math.PI / 2 - 0.3);
		cat.update(t);
		put(ayah, H(1.9, 1.6).x, 0, H(1.9, 1.6).z, faceTo(H(1.9, 1.6), H(-3.5, -4.9)));
		fc(ayah, { mouth: 'flat', browTilt: -0.4 }, t, 1);
		return cu(kid, t, 0.9, 3.4, 40, 0.3);
	}, { warm: 1 });
	add(W('N25', 5) - 0.05, 'home', 'int', (t) => {
		fbKid(t);
		kid.arms[1].rotation.set(-1.7, 0, -0.1);
		idle(kid, t, 2, { mouth: 'grin', open: 0.4, sweat: 0.8 });
		return numCam(kid, t, 0.3, 2.6);
	}, { warm: 1 });
	add(S('N26'), 'town', 'day', (t) => {
		put(ayah, FENCE_X + 0.9, 0, -6.7, -Math.PI / 2);
		breathe(ayah, t, 1);
		ayah.arms[1].rotation.set(-1.6 + Math.sin(t * 6) * 0.15, 0, 0);
		fc(ayah, { mouth: 'yell', open: 0.4 + Math.abs(Math.sin(t * 7)) * 0.4, browTilt: -0.45, brow: 0.3 }, t, 1);
		put(tetangga, FENCE_X - 0.9, 0, -6.7, Math.PI / 2);
		breathe(tetangga, t, 6);
		tetangga.arms[0].rotation.set(-1.0, 0, 0.5);
		tetangga.arms[1].rotation.set(-1.0, 0, -0.5);
		hold(cat.g, tetangga, 0, V(0.25, -0.15, 0.2));
		cat.update(t);
		fc(tetangga, { mouth: 'o', open: 0.4, browTilt: 0.35 }, t, 6);
		return two(ayah, tetangga, t, 1, 5.6, 0.0, 0.4);
	}, { warm: 1, clear: [[-15.6, -6.5, 4]] });
	add(W('N26', 5) - 0.1, 'town', 'sore', (t) => {
		put(ayah, FENCE_X + 0.9, 0, -6.7, -Math.PI / 2);
		breathe(ayah, t, 1);
		ayah.arms[0].rotation.set(0.3, 0, 0.9);
		ayah.arms[1].rotation.set(0.3, 0, -0.9);
		fc(ayah, { mouth: 'frown', browTilt: -0.45 }, t, 1);
		put(tetangga, FENCE_X - 0.9, 0, -6.7, Math.PI / 2);
		idle(tetangga, t, 6, { mouth: 'frown', blink: 1, browTilt: 0.4 });
		put(cat.g, FENCE_X - 2.3, 0, -6.0, 0.6);
		cat.update(t);
		return cam(V(FENCE_X - 0.2, 3.2, -0.4), V(FENCE_X - 0.2, 1.8, -7.0), 46, 0.003);
	}, { warm: 1, clear: [[-15.6, -6.5, 4]] });

	// ---- S08 the dark hall, the surprise ----
	const T_LIGHT = W('N29', 2);
	const lit = (t: number) => seg(t, T_LIGHT, T_LIGHT + 0.12);
	const REXSPOT = B(0.0, 3.6);
	const AYAHSPOT = B(0.8, 1.9);
	const hallBase = (t: number) => {
		const k = lit(t);
		crowd(t, k, t > T_LIGHT ? seg(t, T_LIGHT + 0.15, T_LIGHT + 0.6) * (t < S('I03') ? 1 : 0.35) : 0);
		cake.g.visible = true;
		cake.g.position.copy(hall.TABLE).add(V(0, 1.06, 0));
		cake.update(t);
		return k;
	};
	/** hall two-shot: searched angle, camera kept inside the room */
	const hall2 = (a: Actor, b: Actor, t: number, sx = 1, fov = 50) => twoSearch(a, b, t, sx, 5.0, 0.3, 0.3, fov, { x: BALAI.x, z: BALAI.z, hx: 9.0, hz: 7.3 });
	const ayahHall = (t: number, f: Partial<Face> = {}, id?: string) => {
		p3(ayah, AYAHSPOT, 0);
		breathe(ayah, t, 1);
		if (id) talk(ayah, id, t, f, false, 1);
		else fc(ayah, f, t, 1);
	};
	add(S('N27'), 'balai', 'balai', (t, u) => {
		hallBase(t);
		const z = lerp(B(0, 9.5).z, REXSPOT.z + 1.8, seg(u, 0.1, 1));
		put(rex, BALAI.x + 0.0, 0, z, Math.PI);
		walk(rex, t, 0.9);
		fc(rex, { mouth: 'flat', browTilt: 0.3 }, t, 2);
		return cam(V(BALAI.x + 1.6, 2.2, BALAI.z + 1.0), V(BALAI.x, 1.8, z), 42, 0.003);
	});
	add(W('N27', 6) - 0.1, 'balai', 'balai', (t, u) => {
		hallBase(t);
		p3(rex, REXSPOT.clone().add(V(0, 0, 1.8)), Math.PI);
		idle(rex, t, 2, { mouth: 'o', open: 0.3, browTilt: 0.35 });
		rex.head.rotation.y = Math.sin(t * 1.4) * 0.6;
		return cam(lerpV(V(BALAI.x - 5.5, 3.6, BALAI.z + 7.0), V(BALAI.x - 5.0, 3.4, BALAI.z + 6.5), u), V(BALAI.x, 1.6, BALAI.z + 3.0), 44, 0.002);
	});
	add(S('R04'), 'balai', 'balai', (t, u) => {
		hallBase(t);
		const k = seg(u, 0, 0.35);
		p3(rex, REXSPOT.clone().add(V(0, 0, 1.3 - 0.5 * k)), Math.PI);
		if (k < 1) walk(rex, t, 1 - k);
		talk(rex, 'R04', t, { mouth: 'frown', browTilt: 0.4 }, false, 2);
		ayahHall(t, { mouth: 'flat' });
		ayah.root.rotation.y = 0.5;
		rex.root.rotation.y = Math.PI - 0.5;
		const mz = (hc(rex).z + hc(ayah).z) / 2;
		return cam(V(BALAI.x + 7.0 - u * 0.5, 2.6, mz), V(BALAI.x + 0.4, 1.75, mz), 58, 0.003);
	});
	add(W('R04', 3) - 0.1, 'balai', 'balai', (t, u) => {
		hallBase(t);
		p3(rex, REXSPOT.clone().add(V(0, 0, 0.8)), Math.PI);
		talk(rex, 'R04', t, { mouth: 'frown', browTilt: 0.5 }, false, 2);
		rex.head.rotation.x += 0.35 * seg(t, W('R04', 6), W('R04', 6) + 0.4); // "Maaf." bows
		ayahHall(t, { mouth: 'flat' });
		return cu(rex, t, 0.35, 3.3, 36, 0.4, u * 0.4);
	});
	add(S('N28'), 'balai', 'balai', (t) => {
		hallBase(t);
		p3(rex, REXSPOT.clone().add(V(0, 0, 0.8)), Math.PI);
		idle(rex, t, 2, { mouth: 'o', open: 0.4, lookY: 0.9 });
		rex.head.rotation.x = -0.2;
		ayahHall(t, { mouth: 'flat' });
		return numCam(rex, t, 0.3, 2.6);
	});
	add(W('N28', 1) - 0.1, 'balai', 'balai', (t, u) => {
		hallBase(t);
		p3(rex, REXSPOT.clone().add(V(0, 0, 0.8)), Math.PI);
		idle(rex, t, 2, { mouth: 'smile', eyes: 'open', browTilt: 0.2 });
		ayahHall(t, { mouth: 'smile' });
		return cu(rex, t, 0.0, 3.6, 38, 0.6, u * 0.3);
	});
	add(S('N29'), 'balai', 'balai', (t, u) => {
		const k = hallBase(t);
		p3(rex, REXSPOT.clone().add(V(0, 0, 0.8)), Math.PI);
		const sh = t > T_LIGHT ? jolt(t, T_LIGHT, 0.5) : 0;
		idle(rex, t, 2, k > 0.5 ? { mouth: 'o', open: 1, pupil: 0.5, brow: 1 } : { mouth: 'flat' });
		rex.arms[0].rotation.set(-1.2 * k, 0, 0.5 * k);
		rex.arms[1].rotation.set(-1.2 * k, 0, -0.5 * k);
		rex.root.position.y += sh * 0.2;
		if (sh > 0.01) F.air.add(rex);
		ayahHall(t, { mouth: k > 0.5 ? 'grin' : 'smile', open: 0.6 });
		return cam(lerpV(V(BALAI.x - 6.6, 3.0, BALAI.z + 3.8), V(BALAI.x - 6.2, 3.3, BALAI.z + 3.6), u), V(BALAI.x + 0.4, 2.0, BALAI.z + 3.1), 50, 0.0015);
	});
	add(S('N30'), 'balai', 'balai', (t, u) => {
		hallBase(t);
		return cam(lerpV(V(BALAI.x - 4.0, 3.0, BALAI.z - 4.0), V(BALAI.x - 4.6, 3.4, BALAI.z - 4.6), u), V(BALAI.x - 5.6, 3.2, BALAI.z - 7.1), 44, 0.004);
	});
	add(W('N30', 1) - 0.1, 'balai', 'balai', (t, u) => {
		hallBase(t);
		const c = hall.TABLE.clone().add(V(0, 1.3, 0));
		return { insert: true, ...cam(lerpV(c.clone().add(V(0.6, 0.7, 2.0)), c.clone().add(V(0.4, 0.6, 1.6)), u), c, 36, 0.01) };
	});
	add(W('N30', 2) - 0.1, 'balai', 'balai', (t, u) => {
		hallBase(t);
		p3(rex, REXSPOT.clone().add(V(0, 0, 0.8)), Math.PI);
		idle(rex, t, 2, { mouth: 'grin', open: 0.8, eyes: 'open' });
		rex.head.rotation.y = Math.sin(t * 1.5) * 0.4;
		ayahHall(t, { mouth: 'grin', open: 0.6 });
		ayah.root.rotation.y = -2.6; // grins at the room (toward the lens), not with his back to it
		return cam(lerpV(V(BALAI.x - 2.0, 4.2, BALAI.z - 5.0), V(BALAI.x - 0.7, 4.0, BALAI.z - 5.0), ease(u)), V(BALAI.x + 0.3, 1.6, BALAI.z + 3.0), 46, 0.002);
	});
	add(W('N30', 4) - 0.1, 'balai', 'balai', (t, u) => {
		hallBase(t);
		return cam(lerpV(V(BALAI.x - 3.0, 3.2, BALAI.z - 1.4), V(BALAI.x + 3.0, 3.2, BALAI.z - 1.4), ease(u)), V(BALAI.x, 4.2, BALAI.z - 7.8), 44, 0.002);
	});
	const rtParty = (t: number, f: Partial<Face>) => {
		p3(pakrt, B(4.4, -2.4), faceTo(B(4.4, -2.4), B(0, 3)));
		breathe(pakrt, t, 5);
		pakrt.arms[1].rotation.set(-2.5 + Math.sin(t * 6) * 0.3, 0, -0.3);
		fc(pakrt, f, t, 5);
	};
	add(S('N31'), 'balai', 'balai', (t) => {
		hallBase(t);
		rtParty(t, { mouth: 'grin', open: 0.6, eyes: 'smile', sweat: 0.6 });
		return cu(pakrt, t, 0.3, 3.6, 36, 0.5);
	});
	add(W('N31', 3) - 0.1, 'balai', 'balai', (t, u) => {
		hallBase(t);
		rtParty(t, { mouth: 'grin', open: 0.6, sweat: 1, browTilt: 0.3 });
		return cu(pakrt, t, -0.3, 3.9, 40, 0.75, u * 0.3);
	});
	const ibuParty = (t: number, f: Partial<Face> = {}, id?: string, big = false) => {
		p3(ibu, B(-2.1, 2.5), faceTo(B(-2.1, 2.5), REXSPOT));
		breathe(ibu, t, 3);
		if (id) talk(ibu, id, t, f, big, 3);
		else fc(ibu, f, t, 3);
	};
	add(S('I03'), 'balai', 'balai', (t) => {
		hallBase(t);
		ibuParty(t, { mouth: 'grin', open: 0.6, eyes: 'smile' }, 'I03', true);
		ibu.arms[0].rotation.set(-0.8 + Math.sin(t * 9) * 0.2, 0, 0.6); // laughing, hand waving
		p3(rex, REXSPOT, Math.PI - 0.5);
		idle(rex, t, 2, { mouth: 'grin', open: 0.5 });
		rtParty(t, { mouth: 'grin', open: 0.5, sweat: 0.6 });
		return hall2(ibu, rex, t, -1);
	});
	add(W('I03', 5) - 0.1, 'balai', 'balai', (t, u) => {
		hallBase(t);
		ibuParty(t, { mouth: 'grin', open: 0.6, eyes: 'smile' }, 'I03', true);
		ibu.body.rotation.x = Math.abs(Math.sin(t * 6)) * 0.12;
		return cu(ibu, t, -0.3, 3.4, 36, 0.45, u * 0.3);
	});

	// ---- S09 radio, cake, the last "ting" ----
	const ayahKneel = (t: number, f: Partial<Face> = {}, id?: string) => {
		p3(ayah, REXSPOT.clone().add(V(0, 0, -1.55)), 0);
		kneel(ayah);
		breathe(ayah, t, 1);
		if (id) talk(ayah, id, t, f, false, 1);
		else fc(ayah, f, t, 1);
	};
	add(S('A02'), 'balai', 'balai', (t) => {
		hallBase(t);
		ayahKneel(t, { mouth: 'smile' }, 'A02');
		p3(rex, REXSPOT, Math.PI);
		idle(rex, t, 2, { mouth: 'o', open: 0.3 });
		return hall2(ayah, rex, t, 1);
	});
	add(W('A02', 7) - 0.1, 'balai', 'balai', (t, u) => {
		hallBase(t);
		ayahKneel(t, { mouth: 'smile', eyes: 'open' }, 'A02');
		p3(rex, REXSPOT, Math.PI);
		idle(rex, t, 2, { mouth: 'o', open: 0.3 });
		void u;
		return hall2(ayah, rex, t, -1);
	});
	add(S('N32'), 'balai', 'balai', (t, u) => {
		hallBase(t);
		ayahKneel(t, { mouth: 'grin', open: 0.5, eyes: 'smile' });
		p3(rex, REXSPOT, Math.PI);
		idle(rex, t, 2, { mouth: 'grin', open: 0.6 });
		// the gift passes from Ayah's hands to "kamu" (intended contact through the box)
		const k = seg(u, 0.15, 0.6);
		ayah.arms[0].rotation.set(-1.3, 0, 0.25);
		ayah.arms[1].rotation.set(-1.3, 0, -0.25);
		rex.arms[0].rotation.set(-1.3 * k, 0, 0.3);
		rex.arms[1].rotation.set(-1.3 * k, 0, -0.3);
		const a0 = hand(ayah, 0).add(hand(ayah, 1)).multiplyScalar(0.5);
		const r0 = hand(rex, 0).add(hand(rex, 1)).multiplyScalar(0.5);
		gift.g.visible = true;
		gift.g.position.copy(a0.lerp(r0, k)).add(V(0, -0.2, 0));
		F.held.add(gift.g);
		if (k > 0.6) touch(ayah, rex);
		return hall2(ayah, rex, t, 1);
	});
	add(W('N32', 3) - 0.1, 'balai', 'balai', (t, u) => {
		hallBase(t);
		p3(rex, REXSPOT, Math.PI);
		rex.arms[0].rotation.set(-1.3, 0, 0.3);
		rex.arms[1].rotation.set(-1.3, 0, -0.3);
		idle(rex, t, 2, { mouth: 'grin', open: 0.9, eyes: u > 0.5 ? 'smile' : 'open' });
		const r0 = hand(rex, 0).add(hand(rex, 1)).multiplyScalar(0.5);
		gift.g.visible = true;
		gift.g.position.copy(r0).add(V(0, -0.2, 0));
		gift.g.rotation.y = Math.PI;
		gift.open(seg(u, 0.05, 0.4));
		F.held.add(gift.g);
		radioNew.g.visible = true;
		radioNew.g.position.copy(r0).add(V(0, 0.05 + 0.35 * seg(u, 0.2, 0.6), 0));
		radioNew.g.rotation.y = Math.PI;
		F.held.add(radioNew.g);
		return cu(rex, t, 0.0, 3.4, 38, 0.15);
	});
	const ibuCake = (t: number, k: number, f: Partial<Face> = {}, id?: string) => {
		const p = REXSPOT.clone().add(V(-1.85, 0, -0.75));
		p3(ibu, p, faceTo(p, REXSPOT));
		breathe(ibu, t, 3);
		ibu.arms[0].rotation.set(-1.25 * k, 0, 0.3);
		ibu.arms[1].rotation.set(-1.25 * k, 0, -0.3);
		if (id) talk(ibu, id, t, f, false, 3);
		else fc(ibu, f, t, 3);
		const c = hand(ibu, 0).add(hand(ibu, 1)).multiplyScalar(0.5);
		cake.g.position.copy(k > 0.01 ? c.add(V(0, -0.02, 0)) : hall.TABLE.clone().add(V(0, 1.06, 0)));
		if (k > 0.01) F.held.add(cake.g);
	};
	add(S('N33'), 'balai', 'balai', (t, u) => {
		hallBase(t);
		ibuCake(t, seg(u, 0.1, 0.5), { mouth: 'grin', open: 0.5, eyes: 'smile' });
		p3(rex, REXSPOT, Math.PI - 0.6);
		idle(rex, t, 2, { mouth: 'smile' });
		return hall2(ibu, rex, t, -1);
	});
	add(W('N33', 5) - 0.1, 'balai', 'balai', (t, u) => {
		hallBase(t);
		ibuCake(t, 1, { mouth: 'grin', open: 0.5 });
		p3(rex, REXSPOT, Math.PI - 0.6);
		idle(rex, t, 2, { mouth: 'flat' });
		const c = cake.g.position.clone().add(V(0, 0.25, 0));
		return { insert: true, ...cam(lerpV(c.clone().add(V(0.5, 1.0, -1.25)), c.clone().add(V(0.42, 0.88, -1.05)), u), c, 40, 0.012) };
	});
	add(S('I04'), 'balai', 'balai', (t, u) => {
		hallBase(t);
		ibuCake(t, 1, { mouth: 'grin', open: 0.6, eyes: 'open', brow: 0.6 }, 'I04');
		p3(rex, REXSPOT, Math.PI - 0.6);
		idle(rex, t, 2, { mouth: 'flat' });
		void u;
		return hall2(ibu, rex, t, 1);
	});
	add(S('N34'), 'balai', 'balai', (t, u) => {
		hallBase(t);
		ibuCake(t, 1, { mouth: 'grin', open: 0.5 });
		p3(rex, REXSPOT, Math.PI - 0.6);
		idle(rex, t, 2, { mouth: 'flat', lookX: -0.6, sweat: u * 0.6 });
		return cu(rex, t, -0.3, 3.4, 36, 0.4, u * 0.3);
	});
	add(W('N34', 3) - 0.1, 'balai', 'balai', (t, u) => {
		hallBase(t);
		ibuCake(t, 1, { mouth: 'grin', open: 0.5 });
		p3(rex, REXSPOT, Math.PI - 0.6);
		idle(rex, t, 2, { mouth: 'frown', lookY: -0.8, sweat: 0.8 });
		rex.head.rotation.x = 0.3;
		const c = cake.g.position.clone().add(V(0, 0.2, 0));
		return { insert: true, ...cam(lerpV(c.clone().add(V(0.5, 1.1, -1.2)), c.clone().add(V(0.42, 0.98, -1.0)), u), c, 42, 0.01) };
	});
	add(S('R05'), 'balai', 'balai', (t) => {
		hallBase(t);
		ibuCake(t, 1, { mouth: 'grin', open: 0.5 });
		p3(rex, REXSPOT, Math.PI - 0.6);
		talk(rex, 'R05', t, { mouth: 'grin', open: 0.6, sweat: 1, browTilt: 0.35 }, false, 2);
		rex.arms[1].rotation.set(-1.9, 0, -0.2); // thumbs up
		return cu(rex, t, -0.25, 3.3, 36, 0.4);
	});
	add(W('N35', 0) - 0.12, 'balai', 'balai', (t) => {
		hallBase(t);
		ibuCake(t, 1, { mouth: 'o', open: 0.5 });
		p3(rex, REXSPOT, Math.PI - 0.6);
		idle(rex, t, 2, { mouth: 'grin', open: 0.5, lookY: 0.9, sweat: 1 });
		rex.head.rotation.x = -0.2;
		rex.arms[1].rotation.set(-1.9, 0, -0.2);
		return numCam(rex, t, 0.0, 2.6);
	});
	add(W('N35', 2) - 0.1, 'balai', 'balai', (t, u) => {
		hallBase(t);
		ibuCake(t, 1, { mouth: 'grin', open: 0.8, eyes: 'smile' });
		p3(rex, REXSPOT, Math.PI - 0.3);
		idle(rex, t, 2, { mouth: 'grin', open: 0.8, eyes: 'smile' });
		ayahHall(t, { mouth: 'grin', open: 0.8, eyes: 'smile' });
		ayah.root.position.set(BALAI.x + 1.6, 0, REXSPOT.z - 1.0);
		ayah.root.rotation.y = faceTo(ayah.root.position, REXSPOT);
		rtParty(t, { mouth: 'grin', open: 0.8, eyes: 'smile' });
		return cam(lerpV(V(BALAI.x - 0.1, 4.0, BALAI.z - 4.6), V(BALAI.x - 0.1, 3.8, BALAI.z - 4.2), u), V(BALAI.x - 0.1, 1.8, BALAI.z + 3.0), 62, 0.002);
	});
	// CTA: faces below the comments panel (panel bottom ≈ y 800)
	add(S('N36'), 'balai', 'balai', (t, u) => {
		hallBase(t);
		ibuCake(t, 0, { mouth: 'smile', eyes: 'smile' });
		p3(rex, REXSPOT, Math.PI);
		idle(rex, t, 2, { mouth: 'grin', open: 0.7, eyes: u > 0.6 ? 'smile' : 'open' });
		rex.arms[1].rotation.set(-1.4 + Math.sin(t * 5) * 0.2, 0, -0.4);
		ayahHall(t, { mouth: 'smile', eyes: 'smile' });
		ayah.root.position.set(BALAI.x + 2.0, 0, REXSPOT.z - 0.9);
		ayah.root.rotation.y = Math.PI - 0.3;
		const h = hc(rex);
		return cam(V(h.x, h.y + 0.3, h.z - 9.0), V(h.x, h.y + 1.48, h.z), 57, 0.004);
	});
	shots.sort((a, b) => a.at - b.at);
	CROWD.forEach((_, i) => crowdSet.add(npcs[i]));
	scene.updateMatrixWorld(true); // static set matrices must be real before any ray test
	// choose every shot's camera candidates from 6 samples (deterministic, before any frame is drawn)
	pickMode = 'collect';
	shots.forEach((sh, i) => {
		const t1 = shots[i + 1]?.at ?? DURATION;
		for (let k = 0; k <= 5; k++) {
			const t = lerp(sh.at, t1 - 0.01, k / 5);
			F = { cam: null as unknown as Cam, shot: i, set: sh.set, light: sh.light, warm: sh.warm, contacts: [], air: new Set(), held: new Set(), story, lit: 0 };
			curShot = i;
			pickShot = i;
			pickCall = 0;
			reset();
			sh.run(t, cl((t - sh.at) / Math.max(0.01, t1 - sh.at)));
		}
	});
	finalizePicks();
	pickMode = 'use';
	// sample every shot's camera once for the lens corridor (extras there are hidden for the whole shot)
	shots.forEach((sh, i) => {
		if (sh.set !== 'town' && sh.set !== 'balai') return;
		const t1 = shots[i + 1]?.at ?? DURATION;
		const segs: [THREE.Vector3, THREE.Vector3][] = [];
		for (let k = 0; k <= 4; k++) {
			const t = lerp(sh.at, t1 - 0.01, k / 4);
			F = { cam: null as unknown as Cam, shot: i, set: sh.set, light: sh.light, warm: sh.warm, contacts: [], air: new Set(), held: new Set(), story, lit: 0 };
			curShot = i;
			pickShot = i;
			pickCall = 0;
			reset();
			const c = sh.run(t, cl((t - sh.at) / Math.max(0.01, t1 - sh.at)));
			const dd = c.pos.distanceTo(c.look);
			const pos = !c.insert && dd < 4.0 ? c.look.clone().add(c.pos.clone().sub(c.look).multiplyScalar(4.0 / dd)) : c.pos.clone();
			// an insert also keeps the people just behind the object out (no headless bodies behind the cake)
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

	// ---------- per-frame apply ----------
	const apply = (t: number): FrameInfo => {
		let id = 0;
		for (let i = 0; i < shots.length; i++) if (t >= shots[i].at) id = i;
		const sh = shots[id];
		curShot = id;
		curT0 = sh.at;
		curT1 = shots[id + 1]?.at ?? DURATION;
		const u = cl((t - sh.at) / Math.max(0.01, curT1 - sh.at));
		F = { cam: null as unknown as Cam, shot: id, set: sh.set, light: sh.light, warm: sh.warm, contacts: [], air: new Set(), held: new Set(), story, lit: 0 };
		reset();
		talking.clear();
		town.update(t);
		for (const d of dress) d.update(t);
		pickShot = id;
		pickCall = 0;
		const c = sh.run(t, u);
		if (sh.set === 'town') ambient(t, sh);
		alive(t);
		// counters over every visible head
		for (const a of all) {
			const cnt = counters.get(a)!;
			if (!a.root.visible) {
				cnt.sprite.visible = false;
				continue;
			}
			const { v, tc } = lieAt(a, t);
			cnt.set(v);
			const s = a.root.scale.y;
			const pop = 1 + 0.55 * jolt(t, tc, 0.5) * 2.2;
			cnt.sprite.visible = true;
			cnt.sprite.position.copy(hc(a)).add(V(0, (1.0 + (lift.get(a) ?? 0)) * s, 0));
			const w = (v >= 100 ? 1.05 : 0.9) * s * pop;
			cnt.sprite.scale.set(w, w * 0.5, 1);
		}
		// lights
		const sore = sh.light === 'sore';
		const int = sh.light === 'int' || sh.light === 'night' || sh.light === 'balai';
		home.setNight(sh.light === 'night');
		const k = sh.set === 'balai' ? lit(t) : 0;
		hall.setLit(k, t);
		L.sun.visible = !int;
		L.sun.color.set(sore ? 0xffc890 : 0xfff0d6);
		L.sun.intensity = sore ? 2.2 : 2.8;
		L.hemi.intensity = sh.light === 'balai' ? lerp(0.55, 0.85, k) : sh.light === 'night' ? 0.75 : int ? 1.5 : sore ? 1.0 : 1.2;
		L.hemi.color.set(sh.light === 'balai' ? (k > 0.5 ? 0xffe6c8 : 0x7a90c8) : sh.light === 'night' ? 0xffe6c8 : 0xd6e8ff);
		L.fill.intensity = sh.light === 'balai' ? lerp(0.25, 0.7, k) : int ? 0.9 : 0.35;
		town.skyDome.visible = !int;
		scene.background = new THREE.Color(int ? 0x000000 : 0x9cc4ea);
		// 9:16 is narrow: nothing closer than 5.2 units except prop inserts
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
		F.lit = k;
		return F;
	};
	return { apply, shots, all, story, counters, scene, L, props, lieAt, debug: { pickStats, pickChoice }, named: { rex, kid, ayah, ibu, guru, pakrt, baker, liar, tetangga, vendor } };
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
		const int = f.light !== 'day' && f.light !== 'sore';
		D.L.aim(camera.position, c.look, int ? 10 : c.pos.distanceTo(c.look) > 12 ? 26 : 12);
		renderer.toneMappingExposure = f.light === 'night' ? 1.15 : f.light === 'balai' ? lerp(1.35, 0.95, f.lit) : 1.0;
		post.lens(c.focus ?? c.pos.distanceTo(c.look), c.ap ?? 0.004);
		const fadeIn = t < 0.2 ? t / 0.2 : 1;
		const fadeOut = t > DURATION - 0.35 ? Math.max(0, (DURATION - t) / 0.35) : 1;
		post.look(t, f.warm ? 0.75 : 0.45, fadeIn * fadeOut, f.warm);
		post.composer.render();
	};
	const dispose = () => renderer.dispose();
	return { render, dispose };
}
