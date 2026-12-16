/**
 * EP009 "Di Kota Ini, Kamu Cuma Punya 1 JUTA LANGKAH!" — direction.
 * Script: LOCKED (naskah.txt, SHA-256 in the production ZIP).
 * All timing comes from src/data/utterances.json (actual audio, ElevenLabs
 * alignment, trimmed and assembled locally), the same data as public/narasi.srt.
 *
 * World rules shown on screen:
 *  - glowing number on the back of the hand, -1 per step, 0 = feet stuck;
 *  - everyone avoids walking (scooters, rolling chair, basket from the window);
 *  - Ayah carries "kamu" on foot; his number never drops (hidden rule).
 */
import * as THREE from 'three';
import UTT from '../data/utterances.json';
import { daylight } from '../three/light';
import { buildPost } from '../three/post';
import { type Actor, FACE, type Face, SPECS, breathe, buildR6, walkCycle } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { CLASS, HOME, HILL_X, buildBall, buildBag, buildCart, buildChicken, buildClass, buildHome, buildOranges, buildRollingChair, buildScooter, buildTown, roadY } from '../three/sets';
import { box, canvasTex, ease, makeRng, mat, rbox } from '../three/util';

type Utt = { id: string; start: number; end: number; text: string; words: [string, number, number][] };
const UT: Record<string, Utt> = Object.fromEntries((UTT as unknown as Utt[]).map((u) => [u.id, u]));
const S = (id: string) => UT[id].start;
const E = (id: string) => UT[id].end;
/** start time of word i (0-based) of an utterance */
const W = (id: string, i: number) => UT[id].words[Math.min(i, UT[id].words.length - 1)][1];
export const DURATION = E('N38') + 0.6;

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);
const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (t: number, a: number, b: number) => ease(cl((t - a) / (b - a)));

type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov?: number; ap?: number; focus?: number; up?: THREE.Vector3; roll?: number };
type Light = 'day' | 'sore' | 'int' | 'night';
type Shot = { at: number; set: 'town' | 'class' | 'home'; light: Light; warm?: number; run: (t: number, u: number) => Cam };

export function createWorld(canvas: HTMLCanvasElement, w: number, h: number) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1);
	renderer.setSize(w, h, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(40, w / h, 0.05, 600);

	const town = buildTown(scene);
	const cls = buildClass(scene);
	const home = buildHome(scene);
	const L = daylight(scene);
	const post = buildPost(renderer, scene, camera, w, h);

	// ---------- cast ----------
	const all: Actor[] = [];
	const mk = (a: Actor) => {
		scene.add(a.root);
		all.push(a);
		return a;
	};
	const rex = mk(buildRexActor());
	const kid = mk(buildRexActor()); // little "kamu" in the flashback
	kid.root.scale.setScalar(0.72);
	const ayah = mk(buildR6(SPECS.ayah));
	const ibu = mk(buildR6(SPECS.ibu));
	const guru = mk(buildR6(SPECS.guru));
	const anak = mk(buildR6(SPECS.anak));
	const nenek = mk(buildR6(SPECS.nenek));
	const pakrt = mk(buildR6(SPECS.pakrt));
	const w1 = mk(buildR6(SPECS.warga1));
	const w2 = mk(buildR6(SPECS.warga2));
	const w3 = mk(buildR6(SPECS.warga3));
	const w4 = mk(buildR6(SPECS.warga4));
	const studs = [0, 1, 2, 3, 4].map((i) =>
		mk(buildR6({ ...SPECS.anak, skin: [0xf8d038, 0xc68642, 0xf2c08a, 0x8d5524, 0xe0ac69][i], hair: i % 2 ? 'long' : 'kid', hairColor: [0x1a1414, 0x3a2a20, 0xe07a2a, 0x111111, 0x6b4026][i], lashes: i % 2 === 1 })),
	);

	// ---------- props ----------
	const chair = buildRollingChair();
	scene.add(chair.g);
	const motor = rbox(0.5, 0.25, 0.4, 0.05, mat(0x33aa55));
	motor.position.set(0, 0.36, 0.2);
	chair.g.add(motor);
	const cart = buildCart();
	scene.add(cart.g);
	cart.scoops.forEach((s) => scene.add(s));
	const ball = buildBall();
	scene.add(ball);
	const scooters = [buildScooter(0xe8443a), buildScooter(0x3a8ae8), buildScooter(0xf2b630)];
	scooters.forEach((s) => scene.add(s));
	const chickens = [buildChicken(), buildChicken()];
	chickens.forEach((c) => scene.add(c));
	const oranges = buildOranges(6);
	oranges.forEach((o) => scene.add(o));
	const bag = buildBag();
	scene.add(bag);
	const bag2 = buildBag();
	scene.add(bag2);
	const pole = box(0.06, 2.6, 0.06, mat(0x9a7a4a));
	scene.add(pole);
	const mango = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat(0xf2b630));
	scene.add(mango);
	const bike = new THREE.Group();
	{
		const bm = mat(0xe8443a, { roughness: 0.4 });
		for (const x of [-0.45, 0.45]) {
			const wh = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 8, 20), mat(0x222222));
			wh.position.set(x, 0.33, 0);
			bike.add(wh);
		}
		const fr = box(0.95, 0.07, 0.07, bm);
		fr.position.set(0, 0.55, 0);
		bike.add(fr);
		const st = box(0.07, 0.4, 0.07, bm);
		st.position.set(-0.2, 0.72, 0);
		bike.add(st);
		const se = rbox(0.3, 0.07, 0.18, 0.03, mat(0x222222));
		se.position.set(-0.2, 0.93, 0);
		bike.add(se);
		const hb = box(0.07, 0.07, 0.5, mat(0x555555));
		hb.position.set(0.42, 0.95, 0);
		bike.add(hb);
		const hp = box(0.07, 0.4, 0.07, bm);
		hp.position.set(0.42, 0.75, 0);
		bike.add(hp);
	}
	scene.add(bike);
	// 40 footprints from the bench to the kid (N25)
	const BENCH = V(34, 0.18, -4.6);
	const KIDSPOT = V(44.5, 0, 0.4);
	const RUN_FROM = V(34, 0.18, -4.0);
	const fpTex = canvasTex(64, 128, (g) => {
		g.fillStyle = 'rgba(255,255,255,.9)';
		g.beginPath();
		g.ellipse(32, 44, 20, 32, 0, 0, 7);
		g.fill();
		g.beginPath();
		g.ellipse(32, 104, 14, 18, 0, 0, 7);
		g.fill();
	});
	const fpM = new THREE.MeshBasicMaterial({ map: fpTex, transparent: true, depthWrite: false, color: 0x7fe9ff, toneMapped: false });
	const prints: THREE.Mesh[] = [];
	const runDir = new THREE.Vector3().subVectors(KIDSPOT, RUN_FROM).setY(0);
	const runLen = runDir.length();
	runDir.normalize();
	const runSide = V(-runDir.z, 0, runDir.x);
	for (let i = 0; i < 40; i++) {
		const p = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.3), fpM);
		p.rotation.x = -Math.PI / 2;
		p.rotation.z = -Math.atan2(runDir.x, runDir.z) + Math.PI;
		const k = (i + 0.5) / 40;
		p.position.copy(RUN_FROM).addScaledVector(runDir, k * runLen).addScaledVector(runSide, i % 2 ? 0.14 : -0.14);
		p.position.y = (k < 0.25 ? 0.2 : 0.03);
		scene.add(p);
		prints.push(p);
	}

	// ---------- background NPCs (town life; nobody walks — they ride, sit, chat) ----------
	const rnd = makeRng(4242);
	const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length) % a.length];
	const SKINS = [0xf2c08a, 0x8d5524, 0xf8d038, 0xe0ac69, 0xc68642, 0xffdbac, 0x6b4026];
	const TOPS = [0x5aa9e6, 0xf29e4c, 0x7bc67b, 0xb388eb, 0xff6f91, 0x2ec4b6, 0xffd166, 0xef476f, 0x118ab2, 0x8d99ae, 0xe76f51, 0x06d6a0];
	const PANTS = [0x2b2d42, 0x3a4a7a, 0x4a3b2a, 0x555566, 0x1d3557, 0x6d597a];
	const npcSpec = (i: number) => {
		const female = i % 2 === 1;
		const hair = (female ? pick(['long', 'long', 'ibu', 'nenek']) : pick(['short', 'short', 'peci', 'kid'])) as 'long' | 'ibu' | 'nenek' | 'short' | 'peci' | 'kid';
		return {
			skin: pick(SKINS), top: pick(TOPS), sleeve: pick([0.35, 0.45, 0.8]), pants: pick(PANTS), shoes: pick([0xf2f2f2, 0x222222, 0x5c3a22]),
			hair, hairColor: hair === 'nenek' ? 0xb0b0b0 : pick([0x111111, 0x3a2a20, 0x6b4026, 0x1a1414]), lashes: female,
			...(female && rnd() < 0.4 ? { skirt: { color: pick(TOPS), cover: 0.5 } } : {}),
			...(rnd() < 0.2 ? { glasses: 0x222222 } : {}),
		};
	};
	const npcs: Actor[] = [];
	for (let i = 0; i < 43; i++) {
		const a = mk(buildR6(npcSpec(i)));
		if ((i >= 18 && i < 22) || i >= 37) a.root.scale.setScalar(0.74); // kids
		npcs.push(a);
	}
	const traffic = [0xe8443a, 0x3a8ae8, 0xf2b630, 0x2ec4b6, 0xb388eb, 0x7bc67b, 0xff6f91].map((c) => buildScooter(c));
	traffic.forEach((sc) => scene.add(sc));
	// porch seats in front yards (story spots kept clear)
	const PORCH: [number, number, number][] = [
		[-46, -6.4, 0], [-37, -6.4, 0], [-5.5, -6.4, 0], [4.5, -6.4, 0], [11.5, -6.4, 0],
		[-41, 6.4, Math.PI], [-26, 6.4, Math.PI], [-15, 6.4, Math.PI], [-3.5, 6.4, Math.PI], [8, 6.4, Math.PI], [30, 6.4, Math.PI],
	];
	// roadside benches (closer to the road, seen behind most shots); filled from npcs[29..36]
	const ROADSIDE: [number, number, number][] = [
		[-44, -5.3, 0], [-36, -5.3, 0], [8, -5.3, 0], [14, -5.3, 0], [-46, 5.3, Math.PI], [-33, 5.3, Math.PI], [12, 5.3, Math.PI], [16.5, 5.3, Math.PI],
	];
	PORCH.push(...ROADSIDE);
	for (const [x, z] of PORCH) {
		const b = rbox(0.9, 0.12, 0.8, 0.03, mat(0x9a6a3a));
		b.position.set(x, 0.72, z);
		b.castShadow = true;
		scene.add(b);
		for (const dx of [-0.35, 0.35]) {
			const l = box(0.1, 0.55, 0.6, mat(0x6b4a2a));
			l.position.set(x + dx, 0.45, z);
			scene.add(l);
		}
	}
	const npcFace = (a: Actor, t: number, i: number, chat: boolean) => {
		const talking = chat && Math.sin(t * 0.9 + i * 2.1) > 0.1;
		const o = talking ? 0.3 + 0.5 * Math.abs(Math.sin(t * 9 + i)) : 0;
		fc(a, talking ? { mouth: 'o', open: o } : { mouth: i % 3 ? 'smile' : 'flat' }, t, i + 10);
	};
	/** fills the town with life; frozenAt = everyone in view stares at the road (S06–S08) */
	const ambient = (t: number, light: Light, frozen: boolean) => {
		if (light === 'int' || light === 'night') return;
		let k = 0;
		// 1) porch sitters (fanning, turning heads, chatting with the neighbour)
		PORCH.forEach(([x, z, ry], j) => {
			const a = j < 11 ? npcs[k++] : npcs[29 + j - 11];
			put(a, x, 0, z, ry);
			sit(a, 0.78);
			breathe(a, t, j);
			a.head.rotation.y = frozen ? (z < 0 ? 0.0 : 0) : Math.sin(t * 0.5 + j * 1.7) * 0.5;
			if (j % 3 === 0 && !frozen) a.arms[1].rotation.set(-1.6 + Math.sin(t * 7 + j) * 0.25, 0, -0.3); // fan
			else a.arms[0].rotation.x = a.arms[1].rotation.x = -0.4;
			if (frozen) fc(a, { mouth: 'o', open: 0.6, pupil: 0.6 }, t, j);
			else npcFace(a, t, j, j % 2 === 0);
		});
		// 2) chatting pairs standing in yards
		const PAIRS: [number, number][] = [[-33.5, 6.2], [15.5, -6.2], [-50, 6.2]];
		PAIRS.forEach(([x, z], j) => {
			for (const s2 of [0, 1]) {
				const a = npcs[k++];
				const px = x + (s2 ? 0.6 : -0.6);
				put(a, px, 0.18, z, s2 ? -Math.PI / 2 + 0.3 * Math.sign(z) : Math.PI / 2 - 0.3 * Math.sign(z));
				breathe(a, t, j * 2 + s2);
				const g = Math.sin(t * 1.3 + j + s2 * 2);
				a.arms[s2].rotation.set(-0.5 - 0.5 * Math.max(0, g), 0, s2 ? -0.2 : 0.2);
				a.head.rotation.y = Math.sin(t * 0.7 + j) * 0.15;
				npcFace(a, t + s2 * 1.6, j * 2 + s2, true);
			}
		});
		// 3) warung: seller + customer on a stool
		{
			const a = npcs[k++];
			put(a, 22, 0.18, 8.6, Math.PI);
			breathe(a, t, 30);
			a.arms[0].rotation.x = -0.9 + Math.sin(t * 2) * 0.2;
			npcFace(a, t, 30, true);
		}
		// 4) kids on scooters near the school (before the conflict)
		for (let j = 0; j < 4; j++) {
			const a = npcs[18 + j];
			if (frozen) {
				put(a, 36 + j * 1.1, 0.18, 5.2 + (j % 2) * 0.5, Math.PI);
				a.arms[0].rotation.set(-1.0, 0, 0.3);
				a.arms[1].rotation.set(-1.0, 0, -0.3);
				fc(a, { mouth: 'o', open: 0.8, pupil: 0.5 }, t, j);
				continue;
			}
			const ph = (t * 0.6 + j * 0.25) % 1;
			const x = 30 + ph * 26;
			const z = 5.0 + (j % 2) * 0.6;
			put(a, x, 0.18, z, Math.PI / 2);
			walk(a, t + j, 0.2);
			a.arms[0].rotation.x = a.arms[1].rotation.x = -1.2;
			npcFace(a, t, 40 + j, false);
		}
		// 4b) schoolyard behind the fence: kids jumping, skipping, sitting
		for (let j = 0; j < 6; j++) {
			const a = npcs[37 + j];
			const x = 38.4 + j * 1.25;
			const z = -9.2 - (j % 3) * 1.3;
			put(a, x, 0.18, z, frozen ? 0.1 * (j - 2.5) : Math.sin(j * 1.9) * 1.5);
			if (frozen) {
				a.arms[0].rotation.set(-2.6, 0, 0.2);
				a.arms[1].rotation.set(-2.6, 0, -0.2);
				fc(a, { mouth: 'o', open: 0.8, pupil: 0.5 }, t, j);
				continue;
			}
			if (j % 3 === 0) {
				a.root.position.y += Math.abs(Math.sin(t * 4 + j)) * 0.35; // jumping
				a.arms[0].rotation.x = a.arms[1].rotation.x = -2.4;
			} else if (j % 3 === 1) walk(a, t + j, 0.8);
			else {
				sit(a, 0.18);
				a.root.position.y = 0.18 + 0.12;
			}
			npcFace(a, t, 60 + j, j % 2 === 0);
		}
		// 5) road traffic: scooter riders loop along the road (off while the road is the stage, S06–S08)
		traffic.forEach((sc, j) => {
			if (frozen || (t > S('N20') && t < S('N36'))) return;
			const dir = j % 2 ? -1 : 1;
			const v = 3 + (j % 3);
			const span = 150;
			const x = (((j * 41 + dir * v * t) % span) + span) % span - 75;
			if (Math.abs(x - 41.5) < 4 && t > S('N11') && t < S('N11') + 4) return;
			const z = dir > 0 ? 1.6 : -1.6;
			put(sc, x, 0.18 + roadY(x), z, dir > 0 ? Math.PI / 2 : -Math.PI / 2);
			sc.rotation.z = x > HILL_X ? dir * -0.16 : 0;
			const r = npcs[22 + j];
			{
				put(r, x - dir * 0.35, roadY(x), z, sc.rotation.y);
				sit(r, 0.18 + 0.95);
				r.root.position.y += roadY(x);
				r.arms[0].rotation.x = r.arms[1].rotation.x = -1.3;
				npcFace(r, t, 50 + j, false);
			}
		});
	};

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
			if (a.skirt) {
				a.skirt.scale.y = 1;
				a.skirt.position.y = a.skirt.userData.y;
			}
		}
		for (const o of [...traffic, chair.g, cart.g, ball, bike, pole, mango, bag, bag2, ...scooters, ...chickens, ...oranges, ...prints, ...cart.scoops]) o.visible = false;
		for (const b of town.baskets) {
			b.b.visible = false;
			b.rope.visible = false;
		}
	};
	const put = (a: Actor | THREE.Object3D, x: number, y: number, z: number, ry = 0) => {
		const o = 'root' in a ? a.root : a;
		o.visible = true;
		o.position.set(x, y, z);
		o.rotation.y = ry;
	};
	const faceTo = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(to.x - from.x, to.z - from.z);
	const fc = (a: Actor, f: Partial<Face>, t = 0, seed = 0) => {
		const e: Face = { ...FACE, ...f };
		// natural blinks every ≈3.3 s (deterministic, per actor)
		const ph = (t + seed * 0.77) % 3.3;
		if (e.eyes === 'open' && ph < 0.14) e.blink = Math.max(e.blink, 1 - Math.abs(ph - 0.07) / 0.07);
		a.setFace(e);
	};
	/** lip sync from the word timings of an utterance */
	const mouth = (id: string, t: number) => {
		const u = UT[id];
		if (!u || t < u.start || t > u.end) return 0;
		for (const [wd, a, b] of u.words) {
			if (t >= a && t <= b) {
				const syl = Math.max(1, Math.round(wd.replace(/[^a-zA-Z]/g, '').length / 2.6));
				return 0.25 + 0.75 * Math.abs(Math.sin((Math.PI * (t - a) * syl) / Math.max(0.08, b - a)));
			}
		}
		return 0.12;
	};
	const talk = (a: Actor, id: string, t: number, f: Partial<Face> = {}, big = false, seed = 0) => {
		const o = mouth(id, t);
		fc(a, { mouth: o > 0.13 ? (big ? 'yell' : 'o') : f.mouth ?? 'smile', ...f, ...(o > 0.13 ? { mouth: big ? 'yell' : 'o', open: o } : {}) }, t, seed);
		// small head nods on stressed words
		a.head.rotation.x += Math.sin(t * 7.3) * 0.03 * o;
		a.head.rotation.y += Math.sin(t * 3.1 + seed) * 0.04;
	};
	const sit = (a: Actor, seatTop: number) => {
		a.legs[0].rotation.x = a.legs[1].rotation.x = -1.5;
		a.root.position.y = seatTop + 0.25 - a.hip * (a.root.scale.y || 1);
		if (a.skirt) {
			a.skirt.scale.y = 0.35;
			a.skirt.position.y = a.hip + 0.02;
		}
	};
	const kneel = (a: Actor) => {
		a.legs[0].rotation.x = a.legs[1].rotation.x = 1.45;
		a.root.position.y += (0.25 - a.hip) * a.root.scale.y;
	};
	const run = (a: Actor, t: number, amt = 1) => {
		walkCycle(a, t, amt, 2.5, 0.95);
		a.body.rotation.x = 0.14 * amt;
	};
	const walk = (a: Actor, t: number, amt = 1) => walkCycle(a, t, amt, 1.45, 0.55);
	/** look at the back of the left hand (number decal faces the eyes) */
	const lookHand = (a: Actor, k = 1) => {
		a.arms[1].rotation.set(-1.35 * k, -Math.PI / 2 * k, -0.35 * k);
		a.head.rotation.x = 0.28 * k;
		a.head.rotation.y = 0.25 * k;
	};
	const showNum = (a: Actor, n: number, color?: string) => {
		a.num.mesh.visible = true;
		a.num.set(n, color);
	};
	/** camera on the number decal; text reads horizontally */
	const handCam = (a: Actor, dist = 1.5, sideTilt = 0.25, fov = 38): Cam => {
		a.root.updateMatrixWorld(true);
		const p = new THREE.Vector3();
		a.numHand.getWorldPosition(p);
		const q = a.numHand.getWorldQuaternion(new THREE.Quaternion());
		const n = V(0, 0, 1).applyQuaternion(q);
		const up = V(0, 1, 0).applyQuaternion(q);
		const xax = V(1, 0, 0).applyQuaternion(q);
		const pos = p.clone().addScaledVector(n, dist).addScaledVector(xax, sideTilt * dist * 0.4).addScaledVector(up, 0.08);
		return { pos, look: p, fov, ap: 0.01, up };
	};
	/** "kamu" on Ayah's back (piggyback, contact points checked in stills) */
	const carry = (t: number, walkAmt: number, x: number, z: number, ry: number, rexFace: Partial<Face> = {}, ayahFace: Partial<Face> = {}) => {
		const gy = x > 150 ? -0.18 : roadY(x);
		put(ayah, x, 0.18 + gy, z, ry);
		walkCycle(ayah, t, walkAmt, 1.3, 0.45);
		ayah.arms[0].rotation.set(0.78, 0, -0.12);
		ayah.arms[1].rotation.set(0.78, 0, 0.12);
		const off = V(0, 1.0 + ayah.body.position.y, -0.98).applyAxisAngle(V(0, 1, 0), ry);
		put(rex, x + off.x, 0.18 + gy + off.y, z + off.z, ry);
		rex.legs[0].rotation.set(-1.2, 0, -0.35);
		rex.legs[1].rotation.set(-1.2, 0, 0.35);
		rex.arms[0].rotation.set(-1.5, 0, 0.04);
		rex.arms[1].rotation.set(-1.5, 0, -0.04);
		rex.head.rotation.z = Math.sin(t * 2.6) * 0.03 * walkAmt;
		fc(rex, rexFace, t, 2);
		fc(ayah, { mouth: 'grin', open: 0.5, ...ayahFace }, t, 1);
	};
	const cam = (pos: THREE.Vector3, look: THREE.Vector3, fov = 40, ap = 0.004): Cam => ({ pos, look, fov, ap });
	const drift = (c: Cam, t: number, a = 0.012) => {
		c.pos = c.pos.clone().add(V(Math.sin(t * 1.7) * a + Math.sin(t * 3.1) * a * 0.5, Math.sin(t * 2.3 + 1) * a * 0.7, 0));
		return c;
	};
	const head = (a: Actor) => {
		a.root.updateMatrixWorld(true);
		return a.head.getWorldPosition(new THREE.Vector3()).add(V(0, 0.45 * a.root.scale.y, 0));
	};

	// ---------- recurring blocking ----------
	const HOUSE_DOOR = V(-21.4, 0.18, -6.6);
	const NENEK_DOOR = V(-12.2, 0.18, -6.6);

	/** frozen crowd at the school gate (N19–N34) */
	const gateCrowd = (t: number, frozen: number, lookAt?: THREE.Vector3) => {
		const spots: [Actor, number, number][] = [
			[w1, 37.5, -4.4],
			[w2, 47.5, -4.3],
			[w3, 49.2, 4.4],
			[w4, 38.8, 4.5],
			[studs[0], 40.2, -5.2],
			[studs[1], 42.9, -5.0],
			[studs[2], 45.6, -4.7],
		];
		spots.forEach(([a, x, z], i) => {
			put(a, x, 0.18, z, faceTo(V(x, 0, z), lookAt ?? V(44, 0, 0.4)));
			if (frozen > 0) {
				a.arms[0].rotation.set(-1.2 * frozen, 0, 0.3 * frozen);
				a.arms[1].rotation.set(-1.2 * frozen, 0, -0.3 * frozen);
				fc(a, { mouth: 'o', open: 0.8, pupil: 0.55, brow: 1, browTilt: 0.2 }, t, i);
			} else {
				breathe(a, t, i);
				fc(a, {}, t, i);
			}
		});
	};
	/** kid on the road (N20–N33) */
	const anakAt = (t: number) => {
		const tBall = S('N20') + 3.3; // ball slips
		const tRun = S('N21');
		const tCrouch = W('N21', 4);
		if (t < tRun) {
			put(anak, 44.2, 0.18, -4.6, Math.PI * 0.85);
			const k = Math.sin(t * 5) * 0.5 + 0.5;
			anak.arms[0].rotation.x = -0.6 - 0.3 * k;
			anak.arms[1].rotation.x = -0.6 - 0.3 * k;
			fc(anak, { mouth: t > tBall ? 'o' : 'grin', open: 0.6 }, t, 5);
		} else if (t < tCrouch) {
			const k = seg(t, tRun, tCrouch);
			put(anak, lerp(44.2, KIDSPOT.x, k), 0.18, lerp(-4.6, KIDSPOT.z, k), 0.15);
			run(anak, t, 0.8);
			fc(anak, { mouth: 'smile' }, t, 5);
		} else {
			put(anak, KIDSPOT.x, 0.18, KIDSPOT.z, 0);
			kneel(anak);
			const look = cl((t - S('N22')) / 1.5);
			anak.head.rotation.y = 1.2 * look;
			anak.arms[0].rotation.x = anak.arms[1].rotation.x = -0.9;
			fc(anak, look > 0.3 ? { mouth: 'o', open: 1, pupil: 0.45, brow: 1, browTilt: 0.2 } : {}, t, 5);
		}
		// ball
		if (t > tBall - 1.5) {
			ball.visible = true;
			const k1 = seg(t, tBall, tBall + 1.8);
			const bx = lerp(44.0, KIDSPOT.x + 0.1, k1);
			const bz = lerp(-4.0, KIDSPOT.z + 0.5, k1);
			ball.position.set(bx, 0.3 + (t < tBall ? 0.3 + Math.abs(Math.sin(t * 6)) * 0.5 : 0.04), bz);
			ball.rotation.x = k1 * 12;
			if (t > tCrouch) ball.position.set(KIDSPOT.x, 0.88, KIDSPOT.z + 0.45);
		}
	};
	// runaway cart: rolls from x=80 (top of the hill) to the crash at the warung
	const T_START = W('N22', 5);
	const T_PASS = W('N31', 5) + 0.25; // "WUSSS"
	const T_CRASH = W('N31', 13); // "menabrak"
	const cartX = (t: number) => {
		if (t < T_START) return 80;
		if (t < T_PASS) return 80 - 35.5 * Math.pow((t - T_START) / (T_PASS - T_START), 3);
		const k = cl((t - T_PASS) / (T_CRASH - T_PASS));
		return lerp(44.5, 23.0, k);
	};
	const cartZ = (t: number) => (t < T_PASS ? 0.9 : lerp(0.9, 4.8, seg(t, T_PASS + 0.3, T_CRASH)));
	const placeCart = (t: number) => {
		const x = cartX(t);
		const crashed = t > T_CRASH;
		cart.g.visible = true;
		cart.g.position.set(crashed ? 23.0 : x, roadY(x) + 0.18, crashed ? 4.8 : cartZ(t));
		cart.g.rotation.set(0, Math.PI + (t > T_PASS ? -0.25 * seg(t, T_PASS, T_CRASH) : 0), -Math.atan(x > HILL_X ? 0.16 : 0));
		if (crashed) cart.g.rotation.z = 0.25 * Math.exp(-(t - T_CRASH) * 3) * Math.sin((t - T_CRASH) * 18);
		const spin = (80 - x) / 0.32;
		cart.wheels.forEach((wh) => (wh.rotation.y = spin));
		// cardboard boxes fly on impact, then rest
		town.kardus.forEach((k, i) => {
			const hm = k.userData.home as THREE.Vector3;
			if (t < T_CRASH) {
				k.position.copy(hm);
				k.rotation.set(0, 0, 0);
				return;
			}
			const dt = Math.min(t - T_CRASH, 1.3);
			const vx = -1.5 + ((i * 37) % 7) * 0.5;
			const vz = 1.2 + ((i * 13) % 5) * 0.4;
			const vy = 2.5 + ((i * 7) % 4);
			const y = Math.max(0.48, hm.y + vy * dt - 4.9 * dt * dt);
			k.position.set(hm.x + vx * dt, y, hm.z + vz * dt);
			k.rotation.set(dt * (2 + (i % 3)), dt * 1.5, dt * (1 + (i % 2)));
		});
		// ice-cream scoops
		if (t > T_CRASH) {
			cart.scoops.forEach((s, i) => {
				const dt = Math.min(t - T_CRASH, 2.2);
				const a = (i / 12) * Math.PI * 2;
				const sp = 2 + (i % 4) * 0.8;
				const x0 = 23.0 + Math.cos(a) * sp * dt;
				const z0 = 4.8 + Math.sin(a) * sp * dt;
				const vy = 4 + (i % 3) * 1.5;
				const y = Math.max(0.3, 1.6 + vy * dt - 4.9 * dt * dt);
				s.visible = true;
				s.position.set(x0, y, z0);
			});
		}
	};
	const benchSit = (t: number, f: Partial<Face> = {}) => {
		put(rex, BENCH.x, 0, BENCH.z + 0.05, 0);
		sit(rex, 0.79);
		rex.legs[0].rotation.x = -1.35 + Math.sin(t * 2.2) * 0.12;
		rex.legs[1].rotation.x = -1.35 - Math.sin(t * 2.2) * 0.12;
		rex.arms[0].rotation.x = rex.arms[1].rotation.x = -0.3;
		breathe(rex, t, 3);
		fc(rex, f, t, 3);
	};
	/** "kamu" running from the bench to the kid (N27 end → N31) */
	const T_RUN = W('N27', 6) - 0.15;
	const T_ARRIVE = S('N31') + 0.55;
	const rexRun = (t: number) => {
		const k = cl((t - T_RUN) / (T_ARRIVE - T_RUN));
		const p = RUN_FROM.clone().addScaledVector(runDir, k * (runLen - 0.9));
		put(rex, p.x, 0.18, p.z, Math.atan2(runDir.x, runDir.z));
		run(rex, t, t < T_ARRIVE ? 1 : 0);
		return p;
	};
	const guruChair = (t: number, x: number, z: number, ry: number, f: Partial<Face> = {}, id?: string) => {
		put(chair.g, x, 0.18, z, ry);
		put(guru, x, 0.18, z, ry);
		sit(guru, 0.18 + 0.7);
		guru.root.position.y = 0.18 + 0.7 + 0.25 - guru.hip;
		guru.arms[0].rotation.x = guru.arms[1].rotation.x = -0.5;
		if (id) talk(guru, id, t, f, false, 4);
		else fc(guru, f, t, 4);
	};
	// classroom students (seated at desks, facing the board = -z)
	const classStudents = (t: number, f: Partial<Face> = {}, rexIn = true) => {
		cls.desks.forEach((d, i) => {
			const a = i === 4 && rexIn ? rex : studs[i % 5];
			if (i === 5) return;
			const wp = d.position.clone().add(CLASS);
			put(a, wp.x, 0, wp.z + 0.9, Math.PI);
			sit(a, 0.68);
			a.arms[0].rotation.x = a.arms[1].rotation.x = -1.2;
			breathe(a, t, i);
			fc(a, f, t, i);
		});
	};

	const ORANGE_SPOTS = [V(-12.6, 0.31, -4.1), V(-11.5, 0.31, -3.6), V(-13.4, 0.31, -3.3), V(-12.0, 0.31, -2.6), V(-10.9, 0.31, -4.4), V(-13.0, 0.31, -4.6)];

	// =====================================================================
	// SHOT LIST — every cut is tied to an utterance or a word of the audio
	// =====================================================================
	const shots: Shot[] = [];
	const add = (at: number, set: Shot['set'], light: Light, run: Shot['run'], warm = 0) => shots.push({ at, set, light, run, warm });

	// ---- S01 HOOK ----
	add(S('N01'), 'town', 'day', (t, u) => {
		// aerial: the whole town, people barely moving
		put(w1, -8 + u * 0.5, 0.18, 4.2, Math.PI / 2);
		walk(w1, t, 0.6);
		put(scooters[0], -30 + (t * 4), 0.18, 1.4, Math.PI / 2);
		put(pakrt, -30 + t * 4 - 0.35, 0, 1.4, Math.PI / 2);
		sit(pakrt, 0.18 + 0.95);
		return cam(lerpV(V(-2, 26, 30), V(-4, 18, 22), u), V(-8, 0, 0), 46, 0.0006);
	});
	add(W('N01', 3), 'town', 'day', (t, u) => {
		// feet of a passer-by stepping on the sidewalk
		put(w1, -9 + t * 0.55, 0.18, 4.2, Math.PI / 2);
		walk(w1, t, 1);
		fc(w1, {}, t);
		const x = -9 + t * 0.55;
		return cam(V(x + 1.6 - u * 0.2, 0.35, 2.4), V(x, 0.3, 4.2), 42, 0.012);
	});
	add(W('N01', 5) - 0.1, 'town', 'day', (t) => {
		put(w1, -6, 0.18, 4.2, Math.PI / 2);
		lookHand(w1, 1);
		showNum(w1, 1000000);
		fc(w1, { lookY: 0.6, lookX: 0.4 }, t);
		return handCam(w1, 1.6, 0.3, 36);
	});
	add(W('N02', 0), 'town', 'day', (t, u) => {
		// the hand rises: "angka bercahaya di punggung tanganmu"
		put(w1, -6, 0.18, 4.2, Math.PI / 2);
		lookHand(w1, seg(u, 0, 0.5) * 0.9 + 0.1);
		showNum(w1, 1000000);
		fc(w1, { lookY: 0.5, lookX: 0.5, mouth: 'smile' }, t);
		return drift(cam(V(-3.6, 2.3, 4.9), V(-6, 2.0, 4.2), 36, 0.006), t);
	});
	add(W('N02', 6) - 0.1, 'town', 'day', (t, u) => {
		// "setiap kali kakimu menapak" — one step, low angle
		const x = -6 + seg(u, 0.1, 0.9) * 0.9;
		put(w1, x, 0.18, 4.2, Math.PI / 2);
		walk(w1, 0.2 + u * 0.55, 1);
		fc(w1, {}, t);
		return cam(V(x + 1.2, 0.25, 3.0), V(x + 0.2, 0.2, 4.2), 44, 0.012);
	});
	add(W('N02', 9) - 0.15, 'town', 'day', (t, u) => {
		// number ticks down with each step
		put(w1, -5, 0.18, 4.2, Math.PI / 2);
		lookHand(w1, 1);
		showNum(w1, 1000000 - 1 - Math.floor(u * 3));
		fc(w1, { lookY: 0.6 }, t);
		const c = handCam(w1, 1.4, 0.2, 36);
		return c;
	});
	add(S('N03'), 'town', 'day', (t, u) => {
		// "kalau angkanya sampai NOL"
		put(w2, -14, 0.18, 4.4, -Math.PI / 2);
		lookHand(w2, 1);
		const n = Math.max(0, 3 - Math.floor(u * 4.2));
		showNum(w2, n, n === 0 ? '#ff4d4d' : undefined);
		fc(w2, { lookY: 0.6, pupil: 0.6 }, t);
		return handCam(w2, 1.4, 0.2, 36);
	});
	add(W('N03', 4) - 0.1, 'town', 'day', (t, u) => {
		// feet stuck: he pulls, nothing moves
		put(w2, -14, 0.18, 4.4, -Math.PI / 2);
		const pull = Math.max(0, Math.sin(t * 2.4));
		w2.body.rotation.x = -0.08 * pull;
		w2.arms[0].rotation.set(-0.4 - 0.6 * pull, 0, 0.5);
		w2.arms[1].rotation.set(-0.4 - 0.6 * pull, 0, -0.5);
		fc(w2, { mouth: 'yell', open: 0.4 + pull * 0.5, pupil: 0.5, brow: 1, browTilt: 0.25, sweat: cl(u * 1.4) }, t);
		return cam(lerpV(V(-15.8, 1.0, 6.6), V(-15.6, 1.2, 6.3), u), V(-14, 0.9, 4.4), 46, 0.008);
	});
	add(W('N03', 9) - 0.1, 'town', 'day', (t, u) => {
		// "SELAMANYA." — he stands alone while a scooter passes
		put(w2, -14, 0.18, 4.4, -Math.PI / 2);
		w2.arms[0].rotation.z = 0.15;
		w2.arms[1].rotation.z = -0.15;
		fc(w2, { mouth: 'frown', browTilt: 0.3, eyes: 'open', lookY: -0.4 }, t);
		put(scooters[1], -22 + u * 10, 0.18, 1.2, Math.PI / 2);
		put(w3, -22 + u * 10 - 0.35, 0, 1.2, Math.PI / 2);
		sit(w3, 0.18 + 0.95);
		fc(w3, {}, t);
		return cam(lerpV(V(-11, 2.4, 0.6), V(-11.5, 4.4, -0.6), u), V(-14, 1.2, 4.0), 40, 0.002);
	});

	// ---- S02 ATURAN DUNIA ----
	add(S('N04'), 'town', 'day', (t, u) => {
		// "semua orang SUPER pelit langkah": scooters everywhere, nobody walks
		[0, 1, 2].forEach((i) => {
			const x = -36 + i * 3.5 + (t - S('N04')) * (2.2 + i * 0.6);
			put(scooters[i], x, 0.18, i === 1 ? -1.4 : 1.4, i === 1 ? -Math.PI / 2 : Math.PI / 2);
			const r = [pakrt, w3, w4][i];
			put(r, x - (i === 1 ? -0.35 : 0.35), 0, i === 1 ? -1.4 : 1.4, i === 1 ? -Math.PI / 2 : Math.PI / 2);
			sit(r, 0.18 + 0.95);
			r.arms[0].rotation.x = r.arms[1].rotation.x = -1.3;
			fc(r, {}, t, i);
		});
		return cam(lerpV(V(-22, 3.6, 9), V(-24, 3.2, 8), u), V(-30, 0.8, 0), 40, 0.002);
	});
	add(W('N04', 4) - 0.1, 'town', 'day', (t, u) => {
		// a neighbour picks a mango with a long pole instead of walking
		put(w4, -2.5, 0.18, -6.3, Math.PI * 0.75);
		w4.arms[0].rotation.set(-2.6, 0, 0.2);
		w4.arms[1].rotation.set(-2.6, 0, -0.2);
		w4.body.rotation.z = -0.05;
		fc(w4, { mouth: 'flat', lookY: -0.8, lookX: 0.4 }, t);
		w4.root.updateMatrixWorld(true);
		const hp = w4.arms[0].localToWorld(V(0, -0.85, 0));
		pole.visible = true;
		pole.position.copy(hp).add(V(-0.4, 1.1, 0.4));
		pole.rotation.set(0.35, 0, 0.35);
		mango.visible = true;
		const drop = seg(u, 0.55, 0.85);
		mango.position.set(lerp(-3.6, -3.0, drop), lerp(4.1, 0.95, drop * drop), lerp(-5.0, -5.6, drop));
		return cam(V(-0.4, 1.9, -2.2), V(-3.0, 2.6, -6.0), 46, 0.003);
	});
	add(S('N05'), 'town', 'day', (t, u) => {
		// Pak RT on his scooter, tracking
		const x = -38 - (t - S('N05')) * 3.2;
		put(scooters[0], x, 0.18, -1.4, -Math.PI / 2);
		put(pakrt, x + 0.35, 0, -1.4, -Math.PI / 2);
		sit(pakrt, 0.18 + 0.95);
		pakrt.arms[0].rotation.x = pakrt.arms[1].rotation.x = -1.3;
		fc(pakrt, { mouth: 'smile' }, t);
		return drift(cam(V(x + 0.6 - u * 0.3, 1.6, 2.6), V(x, 1.4, -1.4), 42, 0.006), t);
	});
	add(W('N05', 4) - 0.1, 'town', 'day', (t, u) => {
		// arrives at the masjid
		const x = -50 - u * 3;
		put(scooters[0], x, 0.18, -2.4, -Math.PI / 2 - 0.3);
		put(pakrt, x + 0.35, 0, -2.4, -Math.PI / 2 - 0.3);
		sit(pakrt, 0.18 + 0.95);
		pakrt.arms[0].rotation.x = pakrt.arms[1].rotation.x = -1.3;
		fc(pakrt, {}, t);
		return cam(V(-44, 2.4, 6), V(-55, 3.5, -10), 44, 0.001);
	});
	const basketLady = (t: number, k: number) => {
		put(w1, -29, 2.8, -7.4, 0);
		w1.body.rotation.x = 0.12;
		w1.arms[0].rotation.set(-1.0 + k * 0.2, 0, 0.1);
		w1.arms[1].rotation.set(-1.0 + k * 0.2, 0, -0.1);
		fc(w1, { mouth: 'smile', lookY: 0.8 }, t);
		const b = town.baskets[0];
		const y = lerp(3.65, 0.4, k);
		b.b.visible = b.rope.visible = true;
		b.b.position.set(-29, y, -6.25);
		b.rope.position.set(-29, (4.35 + y) / 2 + 0.17, -6.25);
		b.rope.scale.y = Math.max(0.05, 4.35 - y - 0.17);
		put(w2, -30.2, 0.18, -3.9, Math.PI * 0.85);
		w2.arms[1].rotation.x = -0.8;
		fc(w2, {}, t);
		town.sayur.visible = true;
	};
	add(W('N05', 6) - 0.1, 'town', 'day', (t, u) => {
		basketLady(t, seg(u, 0, 1) * 0.5);
		return cam(lerpV(V(-27.2, 0.9, -2.6), V(-27.4, 1.0, -2.8), u), V(-29, 3.6, -7.2), 50, 0.003);
	});
	add(W('N05', 11) - 0.1, 'town', 'day', (t, u) => {
		basketLady(t, 0.5 + seg(u, 0, 0.8) * 0.5);
		return cam(V(-25.5, 2.6, -1.0), V(-29.4, 1.6, -6.0), 40, 0.002);
	});
	add(S('N06'), 'class', 'int', (t, u) => {
		classStudents(t);
		guruChair(t, CLASS.x - 4 + u * 7, CLASS.z - 4.4, Math.PI / 2, { mouth: 'smile' });
		guru.head.rotation.y = -0.8;
		chair.wheels.forEach((wh) => (wh.rotation.x = t * 6));
		return cam(lerpV(V(CLASS.x + 5.5, 4.2, CLASS.z + 5), V(CLASS.x + 4.6, 3.8, CLASS.z + 4.4), u), V(CLASS.x - 0.5, 1.2, CLASS.z - 3), 46, 0.0015);
	});
	add(W('N06', 5) - 0.1, 'class', 'int', (t, u) => {
		classStudents(t);
		const x = CLASS.x - 1.5 + u * 2.5;
		guruChair(t, x, CLASS.z - 4.4, Math.PI / 2 - 0.3, { mouth: 'grin', open: 0.6 });
		chair.wheels.forEach((wh) => (wh.rotation.x = t * 6));
		return cam(V(x + 2.8, 1.3, CLASS.z - 2.4), V(x, 1.1, CLASS.z - 4.4), 44, 0.006);
	});
	add(S('G01'), 'class', 'int', (t, u) => {
		classStudents(t);
		guruChair(t, CLASS.x + 0.6, CLASS.z - 4.2, 0, { browTilt: -0.15 }, 'G01');
		guru.arms[1].rotation.set(-2.6, 0, -0.15 - Math.sin(t * 6) * 0.08); // finger up
		return drift(cam(lerpV(V(CLASS.x + 0.6, 2.9, CLASS.z - 1.6), V(CLASS.x + 0.6, 2.85, CLASS.z - 1.9), u), V(CLASS.x + 0.6, 1.9, CLASS.z - 4.2), 40, 0.007), t);
	});
	add(W('G01', 3) - 0.1, 'class', 'int', (t) => {
		classStudents(t, { pupil: 0.8 });
		guruChair(t, CLASS.x + 0.6, CLASS.z - 4.2, 0, { browTilt: -0.2 }, 'G01');
		guru.arms[1].rotation.set(-2.6, 0, -0.15);
		// over the students' heads: the whole class listens
		return cam(V(CLASS.x - 3.8, 2.6, CLASS.z + 3.2), V(CLASS.x + 0.6, 1.7, CLASS.z - 4.2), 34, 0.003);
	});
	add(W('G01', 5) - 0.1, 'class', 'int', (t, u) => {
		classStudents(t);
		guruChair(t, CLASS.x + 0.6, CLASS.z - 4.2, 0, { browTilt: -0.25, brow: 0.3 }, 'G01');
		guru.body.rotation.x = 0.08 * seg(u, 0, 0.3);
		guru.arms[1].rotation.set(-1.6, 0, -0.2);
		return cam(V(CLASS.x + 0.7, 2.25, CLASS.z - 2.2), V(CLASS.x + 0.6, 2.2, CLASS.z - 4.2), 38, 0.009);
	});

	// ---- S03 MASA KECIL (flashback, warm grade) ----
	const FB = 0.85;
	add(S('N07'), 'home', 'int', (t, u) => {
		// little "kamu" bouncing on the sofa
		put(kid, HOME.x - 3.5, 0.6 + Math.abs(Math.sin(t * 5)) * 0.5, HOME.z - 4.4, 0.3);
		kid.arms[0].rotation.set(-2.8, 0, 0.3);
		kid.arms[1].rotation.set(-2.8, 0, -0.3);
		fc(kid, { mouth: 'grin', open: 1 }, t);
		return cam(lerpV(V(HOME.x + 0.5, 2.2, HOME.z + 2.5), V(HOME.x, 2.0, HOME.z + 2.0), u), V(HOME.x - 3.5, 1.2, HOME.z - 4.4), 44, 0.004);
	}, FB);
	add(W('N07', 4) - 0.1, 'home', 'int', (t) => {
		// running circles around the table
		const a = t * 2.4;
		const p = V(HOME.x + 2 + Math.cos(a) * 2.3, 0, HOME.z - 1 + Math.sin(a) * 1.7);
		put(kid, p.x, 0, p.z, -a);
		run(kid, t, 1);
		fc(kid, { mouth: 'grin', open: 1 }, t);
		return cam(V(HOME.x - 2.5, 3.6, HOME.z + 4), V(HOME.x + 2, 0.6, HOME.z - 1), 44, 0.002);
	}, FB);
	add(S('N08'), 'home', 'int', (t, u) => {
		// "Lari ke dapur" — Ibu at the stove turns around
		const x = lerp(HOME.x - 1, HOME.x + 3.2, u);
		put(kid, x, 0, HOME.z - 3.4, Math.PI / 2);
		run(kid, t);
		fc(kid, { mouth: 'grin', open: 1 }, t);
		put(ibu, HOME.x + 4.4, 0, HOME.z - 4.3, Math.PI - seg(u, 0.4, 0.8) * 2.4);
		fc(ibu, { mouth: u > 0.6 ? 'o' : 'smile', open: 0.5, pupil: 0.8 }, t);
		return cam(V(HOME.x + 1.5, 1.4, HOME.z + 0.8), V(HOME.x + 3.4, 1.0, HOME.z - 3.8), 46, 0.005);
	}, FB);
	add(W('N08', 3) - 0.1, 'town', 'day', (t, u) => {
		// "Lari ke halaman" — the front yard
		const x = lerp(HOUSE_DOOR.x - 2.5, HOUSE_DOOR.x + 2.5, u);
		put(kid, x, 0.18, -5.4, Math.PI / 2);
		run(kid, t);
		fc(kid, { mouth: 'grin', open: 1 }, t);
		return cam(V(x - 0.5, 1.2, -1.8), V(x, 0.8, -5.4), 44, 0.005);
	}, FB);
	add(W('N08', 6) - 0.1, 'town', 'day', (t, u) => {
		// "Lari ngejar ayam tetangga!"
		const x = lerp(HOUSE_DOOR.x + 2, HOUSE_DOOR.x + 7, u);
		chickens.forEach((c, i) => {
			c.visible = true;
			c.position.set(x + 1.3 + i * 0.7, 0.18 + Math.abs(Math.sin(t * 9 + i)) * 0.15, -5.0 + i * 0.6);
			c.rotation.y = 0;
		});
		put(kid, x, 0.18, -5.2, Math.PI / 2);
		run(kid, t);
		kid.arms[0].rotation.x = kid.arms[1].rotation.x = -1.4;
		fc(kid, { mouth: 'grin', open: 1 }, t);
		return cam(V(x + 4.5, 0.9, -2.2), V(x + 0.8, 0.7, -5.0), 40, 0.006);
	}, FB);
	const ibuKneel = (t: number, f: Partial<Face>, id?: string) => {
		put(kid, HOUSE_DOOR.x + 1, 0.18, -5.0, -Math.PI / 2);
		fc(kid, { mouth: 'smile', lookX: -0.5 }, t);
		kid.arms[1].rotation.set(-1.1, 0, 0.1);
		put(ibu, HOUSE_DOOR.x - 0.1, 0.18, -5.0, Math.PI / 2);
		kneel(ibu);
		ibu.arms[0].rotation.set(-1.3, 0, -0.15);
		ibu.arms[1].rotation.set(-1.3, 0, 0.15);
		if (id) talk(ibu, id, t, f, true, 1);
		else fc(ibu, f, t, 1);
	};
	add(S('N09'), 'town', 'day', (t, u) => {
		ibuKneel(t, { mouth: 'smile', lookX: 0.6, lookY: 0.3 });
		return cam(lerpV(V(HOUSE_DOOR.x + 0.4, 1.4, -1.6), V(HOUSE_DOOR.x + 0.4, 1.3, -2.1), u), V(HOUSE_DOOR.x + 0.4, 0.9, -5.0), 40, 0.004);
	}, FB);
	add(W('N09', 4) - 0.15, 'town', 'day', (t) => {
		ibuKneel(t, { lookX: 0.6, lookY: 0.6 });
		lookHand(kid, 0.6);
		kid.arms[1].rotation.set(-1.3, -Math.PI / 2, 0);
		showNum(kid, 30, '#ffb347');
		return handCam(kid, 1.1, 0.2, 38);
	}, FB);
	add(W('N09', 8) - 0.1, 'town', 'day', (t, u) => {
		ibuKneel(t, { mouth: 'o', open: 0.3 + u * 0.6, pupil: 0.95 - u * 0.5, brow: u, browTilt: 0.2 });
		return cam(V(HOUSE_DOOR.x + 1.4, 1.35, -3.6), V(HOUSE_DOOR.x - 0.1, 1.15, -5.0), 40, 0.009);
	}, FB);
	add(S('I01'), 'town', 'day', (t, u) => {
		ibuKneel(t, { pupil: 0.45, brow: 1, browTilt: 0.25 }, 'I01');
		ibu.arms[0].rotation.set(-1.6, 0, 0.5);
		ibu.arms[1].rotation.set(-1.6, 0, -0.5);
		return drift(cam(lerpV(V(HOUSE_DOOR.x + 1.2, 1.3, -2.6), V(HOUSE_DOOR.x + 1.0, 1.25, -2.9), u), V(HOUSE_DOOR.x - 0.1, 1.1, -5.0), 38, 0.008), t, 0.02);
	}, FB);
	add(W('I01', 3) - 0.1, 'town', 'day', (t) => {
		ibuKneel(t, { pupil: 0.45, brow: 1, browTilt: 0.25 }, 'I01');
		fc(kid, { mouth: 'o', open: 0.4, pupil: 0.7 }, t);
		return cam(V(HOUSE_DOOR.x + 0.5, 2.6, -0.8), V(HOUSE_DOOR.x + 0.5, 0.7, -5.0), 40, 0.002);
	}, FB);
	const ibuBike = (t: number, k: number, f: Partial<Face>) => {
		put(kid, HOUSE_DOOR.x + 1.2, 0.18, -5.0, -Math.PI / 2 + 0.4);
		fc(kid, { mouth: 'frown', browTilt: 0.25, lookX: -0.6 }, t);
		put(ibu, HOUSE_DOOR.x - 0.3, 0.18, -5.2, Math.PI / 2 - 0.3);
		talk(ibu, 'I03', t, f, true, 1);
		ibu.arms[0].rotation.set(-0.9, 0, 0.1);
		bike.visible = true;
		ibu.root.updateMatrixWorld(true);
		const hp = ibu.arms[0].localToWorld(V(0, -0.8, 0));
		bike.position.set(hp.x - 0.2, Math.max(0.18, hp.y - 0.95 + k * 0.4), hp.z + 0.3);
		bike.rotation.y = 0.3;
		ibu.arms[1].rotation.set(-2.4, 0, -0.2 + Math.sin(t * 9) * 0.12); // finger wag
	};
	add(S('I03'), 'town', 'day', (t, u) => {
		ibuBike(t, u, { browTilt: -0.25, brow: 0.2 });
		return cam(V(HOUSE_DOOR.x + 2.4, 1.5, -1.4), V(HOUSE_DOOR.x + 0.4, 1.1, -5.0), 42, 0.004);
	}, FB);
	add(W('I03', 5) - 0.1, 'town', 'day', (t) => {
		ibuBike(t, 1, { browTilt: -0.3, brow: 0.3 });
		return drift(cam(V(HOUSE_DOOR.x + 0.5, 2.2, -3.2), V(HOUSE_DOOR.x - 0.3, 2.0, -5.2), 40, 0.009), t);
	}, FB);

	// ---- S04 PUNGGUNG AYAH ----
	add(S('N10'), 'town', 'day', (t, u) => {
		const x = HOUSE_DOOR.x + u * 3;
		carry(t, 1, x, -4.6, Math.PI / 2, { mouth: 'smile' });
		return cam(lerpV(V(x + 7, 2.6, 2.5), V(x + 6, 2.3, 2.0), u), V(x, 1.8, -4.6), 40, 0.002);
	});
	add(W('N10', 6) - 0.1, 'town', 'day', (t, u) => {
		const x = HOUSE_DOOR.x + 3.5 + u * 2.5;
		carry(t, 1, x, -4.6, Math.PI / 2, { mouth: 'smile', lookX: -0.4 });
		return cam(V(x + 0.3, 2.2, -1.2), V(x, 2.0, -4.6), 40, 0.006);
	});
	add(S('N11'), 'town', 'day', (t, u) => {
		// to school
		const z = lerp(-1.5, -5.2, u);
		carry(t, 1, 41.5, z, Math.PI, { mouth: 'smile' });
		return cam(V(41.5 + 3, 2.4, 3.5), V(41.5, 1.8, -5.5), 40, 0.002);
	});
	add(W('N11', 4) - 0.1, 'town', 'day', (t, u) => {
		// to the warung
		const x = lerp(25.5, 23.2, u);
		carry(t, 1, x, 6.6, -Math.PI / 2 + 0.5, { mouth: 'smile' });
		return cam(V(25.5, 1.9, 2.0), V(22.5, 1.9, 7.2), 42, 0.003);
	});
	add(W('N11', 6) - 0.1, 'home', 'int', (t, u) => {
		// "Bahkan ke kamar mandi!" — Ayah walks him right to the KM door
		const x = lerp(HOME.x + 3.5, HOME.x + 6.7, u);
		carry(t, u < 0.85 ? 1 : 0, x, HOME.z - 2.5, Math.PI / 2, { mouth: 'flat', browTilt: 0.15 }, { mouth: 'grin' });
		return cam(V(x - 1.2, 2.2, HOME.z + 1.2), V(x + 0.3, 1.9, HOME.z - 2.5), 42, 0.003);
	});
	add(S('A01'), 'town', 'day', (t, u) => {
		carry(t, 0, -16, -4.4, 0.25, { mouth: 'smile' }, {});
		talk(ayah, 'A01', t, { mouth: 'grin', open: 0.7 }, false, 1);
		ayah.arms[1].rotation.set(-1.4 * seg(u, 0.4, 0.7), 0, 0); // thumbs up
		if (u > 0.4) ayah.arms[1].rotation.set(-1.5, 0, -0.3);
		return drift(cam(V(-15.4, 2.6, -2.2), V(-16, 2.4, -4.4), 40, 0.007), t);
	});
	add(W('A01', 4) - 0.1, 'town', 'day', (t) => {
		carry(t, 0, -16, -4.4, 0.25, { mouth: 'grin', open: 0.6 }, {});
		talk(ayah, 'A01', t, { mouth: 'grin', open: 0.8 }, false, 1);
		ayah.arms[1].rotation.set(-1.5, 0, -0.3);
		return cam(V(-14.8, 0.9, -1.8), V(-16, 2.6, -4.4), 46, 0.003);
	});
	add(S('N12'), 'town', 'day', (t, u) => {
		// the only dad who walks: scooters pass him with their kids
		const x = -6 + u * 2.4;
		carry(t, 1, x, 4.4, Math.PI / 2, { mouth: 'smile' });
		[0, 1].forEach((i) => {
			const sx = x - 12 + u * (14 + i * 4) + i * 3;
			put(scooters[i], sx, 0.18, 1.6 - i * 3.2, Math.PI / 2);
			const r = [w3, w4][i];
			put(r, sx - 0.35, 0, 1.6 - i * 3.2, Math.PI / 2);
			sit(r, 0.18 + 0.95);
			r.arms[0].rotation.x = r.arms[1].rotation.x = -1.3;
			r.head.rotation.y = 0.6;
			fc(r, { lookX: 0.6 }, t, i);
		});
		return cam(lerpV(V(x + 8, 2.8, -1.2), V(x + 7, 2.6, -1.0), u), V(x - 1, 1.2, 4), 38, 0.002);
	});
	add(W('N12', 9) - 0.1, 'town', 'day', (t, u) => {
		// "JALAN KAKI" — feet, low tracking
		const x = -3 + u * 1.6;
		carry(t, 1, x, 4.4, Math.PI / 2);
		return cam(V(x + 1.3, 0.35, 2.6), V(x, 0.5, 4.4), 44, 0.01);
	});
	add(W('N12', 12) - 0.1, 'town', 'day', (t) => {
		// "Tetangga bilang Ayah gila." — two neighbours shake their heads
		put(w1, -1.5, 0.18, 5.9, Math.PI * 0.8);
		put(w2, -0.4, 0.18, 5.7, -Math.PI * 0.8);
		w1.head.rotation.y = Math.sin(t * 5) * 0.25;
		w2.head.rotation.y = Math.sin(t * 5 + 1) * 0.25;
		w1.arms[0].rotation.set(-0.4, 0, 0.6);
		fc(w1, { mouth: 'flat', browTilt: 0.2, lookX: -0.5 }, t, 1);
		fc(w2, { mouth: 'flat', browTilt: 0.2, lookX: 0.5 }, t, 2);
		return cam(V(-1.6, 2.2, 1.2), V(-0.9, 1.9, 5.8), 40, 0.006);
	});
	add(S('N13'), 'town', 'day', (t, u) => {
		// POV from Ayah's back, looking down at his hand
		const x = 4 + u * 2.4;
		carry(t, 1, x, 4.4, Math.PI / 2, { lookY: 0.8 });
		showNum(ayah, 412306);
		rex.root.updateMatrixWorld(true);
		const eye = head(rex);
		void eye;
		return cam(V(x + 0.8, 2.2, 0.6), V(x - 0.3, 1.7, 4.4), 40, 0.004);
	});
	add(W('N13', 4) - 0.1, 'town', 'day', (t) => {
		const x = 7 + (t - W('N13', 4)) * 0.9;
		carry(t, 1, x, 4.4, Math.PI / 2);
		showNum(ayah, 412306);
		const c = handCam(ayah, 1.6, 0.3, 38);
		return c;
	});
	add(S('N14'), 'town', 'day', (t, u) => {
		carry(t, 0, 10, 1.2, 0, { mouth: 'flat', browTilt: 0.2, lookY: 0.4, lookX: -0.4 });
		rex.head.rotation.z = 0.25 * seg(u, 0, 0.4);
		return cam(V(10.4, 3.9, 3.4), V(10, 3.0, 0.2), 36, 0.008);
	});

	// ---- S05 JERUK NENEK (afternoon light) ----
	const NK = V(-12.2, 0.18, -4.3);
	const nenekWalk = (t: number, k: number) => {
		put(nenek, lerp(NK.x + 3, NK.x, k), 0.18, NK.z, -Math.PI / 2);
		walk(nenek, t, k < 1 ? 0.6 : 0);
		fc(nenek, { mouth: 'smile' }, t, 6);
		bag.visible = true;
		nenek.root.updateMatrixWorld(true);
		bag.position.copy(nenek.arms[1].localToWorld(V(0, -0.95, 0))).add(V(0, -0.25, 0));
	};
	add(S('N15'), 'town', 'sore', (t, u) => {
		nenekWalk(t, u);
		carry(t, 1, lerp(-18, -15.5, u), -4.6, Math.PI / 2, { mouth: 'smile' });
		return cam(V(-12.5, 2.6, 4.6), V(-14.5, 1.2, -4.4), 40, 0.002);
	});
	add(W('N15', 4) - 0.1, 'town', 'sore', (t, u) => {
		put(nenek, NK.x, 0.18, NK.z, -Math.PI / 2);
		nenek.arms[1].rotation.set(-0.3, 0, 0.1);
		fc(nenek, { mouth: 'o', open: 0.6, pupil: 0.7, brow: 0.6 }, t, 6);
		bag.visible = true;
		bag.position.set(NK.x - 0.2, lerp(0.75, 0.25, seg(u, 0.1, 0.4)), NK.z - 0.75);
		oranges.forEach((o, i) => {
			o.visible = true;
			const k = seg(u, 0.25 + i * 0.05, 0.6 + i * 0.05);
			o.position.set(lerp(NK.x - 0.2, ORANGE_SPOTS[i].x, k * 0.3), lerp(0.7, 0.31, k), lerp(NK.z - 0.7, ORANGE_SPOTS[i].z, k * 0.3));
		});
		return cam(V(NK.x - 1.4, 1.2, NK.z + 2.2), V(NK.x - 0.2, 0.8, NK.z - 0.4), 42, 0.006);
	});
	add(W('N15', 6) - 0.1, 'town', 'sore', (t, u) => {
		// oranges roll everywhere
		oranges.forEach((o, i) => {
			o.visible = true;
			const k = seg(u, 0, 0.9);
			const st = V(NK.x - 0.2 + (i - 3) * 0.06, 0.31, NK.z - 0.7);
			o.position.lerpVectors(st, ORANGE_SPOTS[i], k);
			o.rotation.x = k * 10;
		});
		put(nenek, NK.x, 0.18, NK.z, -Math.PI / 2);
		fc(nenek, { mouth: 'o', open: 0.8, brow: 1, browTilt: 0.2 }, t, 6);
		return cam(V(NK.x - 1.0, 0.32, NK.z + 2.4), V(NK.x - 0.6, 0.3, NK.z - 0.4), 46, 0.012);
	});
	add(S('N16'), 'town', 'sore', (t, u) => {
		// "Tanpa pikir panjang, kamu turun..."
		const k = seg(u, 0.3, 0.9);
		put(ayah, -15.6, 0.18, -4.6, Math.PI / 2);
		ayah.arms[0].rotation.set(0.78 * (1 - k), 0, -0.12);
		ayah.arms[1].rotation.set(0.78 * (1 - k), 0, 0.12);
		fc(ayah, { mouth: 'smile' }, t, 1);
		const st = V(-15.6, 0.18 + 1.0, -4.6 - 0.98);
		const en = V(-15.0, 0.18, -3.9);
		const p = st.clone().lerp(en, k);
		p.y = lerp(st.y, en.y, k) + Math.sin(k * Math.PI) * 0.45;
		put(rex, p.x, p.y, p.z, Math.PI / 2);
		rex.legs[0].rotation.x = rex.legs[1].rotation.x = -1.2 * (1 - k);
		rex.arms[0].rotation.x = rex.arms[1].rotation.x = -1.5 * (1 - k) - 0.5 * Math.sin(k * Math.PI);
		fc(rex, { mouth: 'o', open: 0.4 }, t, 2);
		oranges.forEach((o, i) => {
			o.visible = true;
			o.position.copy(ORANGE_SPOTS[i]);
		});
		put(nenek, NK.x, 0.18, NK.z, -Math.PI / 2 - 0.4);
		fc(nenek, { mouth: 'o', open: 0.5 }, t, 6);
		return cam(V(-14.6, 1.6, 0.4), V(-14.9, 1.4, -4.4), 42, 0.004);
	});
	add(W('N16', 4) - 0.1, 'town', 'sore', (t, u) => {
		// picking up the oranges, kneeling
		put(rex, NK.x - 0.6, 0.18, -3.4, -Math.PI * 0.85);
		kneel(rex);
		const reach = Math.sin(t * 3) * 0.5 + 0.5;
		rex.arms[0].rotation.x = rex.arms[1].rotation.x = -0.9 - reach * 0.4;
		fc(rex, { mouth: 'smile', lookY: 0.8 }, t, 2);
		oranges.forEach((o, i) => {
			o.visible = i >= Math.floor(u * 6);
			o.position.copy(ORANGE_SPOTS[i]);
		});
		return cam(V(NK.x + 1.0, 1.0, -1.3), V(NK.x - 0.6, 0.6, -3.6), 42, 0.006);
	});
	add(W('N16', 7) - 0.1, 'town', 'sore', (t, u) => {
		// "Empat langkah." — four steps, low angle; gives the bag back
		const x = lerp(NK.x - 2.2, NK.x - 0.7, seg(u, 0, 0.8));
		put(rex, x, 0.18, -4.3, Math.PI / 2);
		walk(rex, (t - W('N16', 7)) * 1.6 + 0.2, u < 0.8 ? 1 : 0);
		rex.arms[0].rotation.x = rex.arms[1].rotation.x = -0.9;
		bag.visible = true;
		rex.root.updateMatrixWorld(true);
		bag.position.copy(rex.arms[0].localToWorld(V(0.2, -0.9, 0))).add(V(0, -0.2, 0));
		put(nenek, NK.x, 0.18, NK.z, -Math.PI / 2);
		fc(nenek, { mouth: 'smile', eyes: 'smile' }, t, 6);
		fc(rex, { mouth: 'smile' }, t, 2);
		return cam(V(x + 1.6, 0.5, -1.6), V(x, 0.5, -4.3), 44, 0.012);
	});
	add(S('N17'), 'town', 'sore', (t, u) => {
		put(rex, NK.x - 1.0, 0.18, -4.3, Math.PI / 2 - 0.5);
		lookHand(rex, seg(u, 0.1, 0.6));
		fc(rex, { lookY: 0.6, lookX: 0.5, mouth: 'flat' }, t, 2);
		put(nenek, NK.x, 0.18, NK.z, -Math.PI / 2);
		bag.visible = true;
		bag.position.set(NK.x + 0.1, 0.4, NK.z - 0.7);
		fc(nenek, { mouth: 'smile', eyes: 'smile' }, t, 6);
		return cam(V(NK.x - 2.4, 1.7, -2.6), V(NK.x - 1.0, 1.5, -4.3), 40, 0.006);
	});
	add(W('N17', 5) - 0.1, 'town', 'sore', (t) => {
		put(rex, NK.x - 1.0, 0.18, -4.3, Math.PI / 2 - 0.5);
		lookHand(rex, 1);
		showNum(rex, 30);
		fc(rex, { lookY: 0.6, mouth: 'flat' }, t, 2);
		return handCam(rex, 1.2, 0.2, 38);
	});
	add(S('N18'), 'town', 'sore', (t, u) => {
		put(rex, NK.x - 1.0, 0.18, -4.3, Math.PI / 2 - 0.5);
		const sh = Math.sin(seg(u, 0.2, 0.7) * Math.PI);
		rex.arms[0].rotation.set(-0.3 * sh, 0, 0.5 * sh);
		rex.arms[1].rotation.set(-0.3 * sh, 0, -0.5 * sh);
		rex.head.rotation.z = 0.15 * sh;
		fc(rex, { mouth: 'smile', browTilt: 0.1 * sh, lookX: 0.3 }, t, 2);
		return cam(V(NK.x - 1.0 + 1.6, 2.0, -2.8), V(NK.x - 1.0, 2.0, -4.3), 38, 0.009);
	});
	add(W('N18', 2) - 0.1, 'town', 'sore', (t) => {
		// Ayah watched it all: a secret smile (seed for the twist)
		put(ayah, -15.6, 0.18, -4.6, Math.PI / 2 + 0.2);
		fc(ayah, { mouth: 'smile', eyes: 'smile' }, t, 1);
		ayah.head.rotation.z = -0.06;
		breathe(ayah, t, 1);
		return cam(V(-13.2, 2.4, -2.6), V(-15.6, 2.4, -4.6), 34, 0.012);
	});

	// ---- S06 KONFLIK ----
	add(S('N19'), 'town', 'sore', (t, u) => {
		gateCrowd(t, 0);
		benchSit(t, { lookX: 0.8 });
		[0, 1].forEach((i) => {
			const x = 40 + u * 12 + i * 4;
			put(scooters[i], x, 0.18, 1.5 - i * 3, Math.PI / 2);
			const r = [studs[3], studs[4]][i];
			put(r, x - 0.35, 0, 1.5 - i * 3, Math.PI / 2);
			sit(r, 0.18 + 0.95);
			r.arms[0].rotation.x = r.arms[1].rotation.x = -1.3;
			fc(r, {}, t, i);
		});
		return cam(lerpV(V(30, 4.5, 9), V(31, 4.2, 8.5), u), V(39, 1.2, -4.5), 40, 0.002);
	});
	add(W('N19', 4) - 0.1, 'town', 'sore', (t, u) => {
		benchSit(t, { mouth: 'flat', lookX: 0.9, browTilt: 0.12 });
		rex.head.rotation.y = 0.6;
		return cam(lerpV(V(32.6, 1.6, -2.4), V(32.7, 1.6, -2.6), u), V(34, 1.7, -4.6), 40, 0.007);
	});
	add(S('N20'), 'town', 'sore', (t, u) => {
		benchSit(t, { mouth: 'flat', lookX: -0.4 });
		anakAt(t);
		return cam(lerpV(V(34, 2.4, 2.2), V(34, 2.2, 1.6), u), V(34, 1.2, -4.6), 42, 0.004);
	});
	add(W('N20', 6) - 0.1, 'town', 'sore', (t) => {
		benchSit(t);
		anakAt(t);
		return cam(V(42.2, 1.3, -1.8), V(44.2, 0.9, -4.4), 42, 0.005);
	});
	add(W('N20', 11) - 0.1, 'town', 'sore', (t) => {
		anakAt(t);
		benchSit(t, { lookX: 0.7 });
		return cam(V(45.6, 0.3, 2.4), V(44.4, 0.25, -1.4), 46, 0.008);
	});
	add(S('N21'), 'town', 'sore', (t) => {
		anakAt(t);
		benchSit(t, { lookX: 0.8, mouth: 'flat' });
		return cam(V(40.5, 1.6, 4.4), V(44.4, 0.9, -1.0), 40, 0.004);
	});
	add(W('N21', 3) - 0.1, 'town', 'sore', (t, u) => {
		anakAt(t);
		placeCart(t);
		return cam(lerpV(V(41.8, 1.2, 1.4), V(42.2, 1.2, 1.2), u), V(44.5, 0.6, 0.4), 40, 0.006);
	});
	add(S('N22'), 'town', 'sore', (t) => {
		placeCart(t);
		anakAt(t);
		// top of the hill: the parked cart starts to roll
		return cam(V(76, roadY(76) + 1.6, 4.2), V(80, roadY(80) + 1.0, 0.9), 42, 0.004);
	});
	add(W('N22', 5) + 0.3, 'town', 'sore', (t) => {
		placeCart(t);
		const x = cartX(t);
		return cam(V(x + 0.6, roadY(x) + 0.5, 2.3), V(x, roadY(x) + 0.35, 0.9), 44, 0.01);
	});
	add(W('N22', 7) - 0.1, 'town', 'sore', (t, u) => {
		// "REMNYA BLONG!" — head-on, coming down
		placeCart(t);
		anakAt(t);
		const x = cartX(t);
		return drift(cam(V(x - 7 - u, roadY(x - 7) + 1.2, 1.2), V(x, roadY(x) + 1.1, 0.9), 40, 0.004), t, 0.03);
	});
	add(S('N23'), 'town', 'sore', (t, u) => {
		gateCrowd(t, seg(u, 0, 0.3));
		anakAt(t);
		placeCart(t);
		benchSit(t, { mouth: 'o', open: 0.6, pupil: 0.55, brow: 1, browTilt: 0.2 });
		return cam(lerpV(V(36.5, 1.8, 0.6), V(45.5, 1.8, 0.6), u), lerpV(V(37.5, 1.7, -4.4), V(47.5, 1.7, -4.3), u), 40, 0.006);
	});
	add(W('N23', 4) - 0.1, 'town', 'sore', (t, u) => {
		// one bystander hides his hand behind his back (doesn't want to spend steps)
		gateCrowd(t, 1);
		put(w2, 47.5, 0.18, -4.3, -0.4);
		w2.arms[1].rotation.set(0.8 * seg(u, 0.1, 0.5), 0, 0.2);
		w2.arms[0].rotation.set(0, 0, 0.1);
		fc(w2, { mouth: 'flat', lookX: -0.8, browTilt: 0.2, sweat: u }, t, 2);
		return cam(V(46.6, 2.2, -2.2), V(47.5, 2.0, -4.3), 40, 0.008);
	});
	add(S('G02'), 'town', 'sore', (t) => {
		gateCrowd(t, 1);
		guruChair(t, 41.5, -5.0, 0.3, { pupil: 0.5, brow: 1, browTilt: 0.2 });
		talk(guru, 'G02', t, { pupil: 0.5, brow: 1 }, true, 4);
		guru.arms[1].rotation.set(-2.2, 0, -0.3);
		return drift(cam(V(42.2, 2.0, -3.0), V(41.5, 1.9, -5.0), 38, 0.008), t, 0.02);
	});
	add(S('N24'), 'town', 'sore', (t, u) => {
		// the motorised chair crawls… too slow
		gateCrowd(t, 1);
		const z = lerp(-5.0, -4.4, u);
		guruChair(t, 41.5, z, 0.3, { mouth: 'yell', open: 0.5, brow: 1, browTilt: 0.25 });
		guru.arms[1].rotation.set(-2.0, 0, -0.3);
		chair.wheels.forEach((wh) => (wh.rotation.x = t * 1.2));
		anakAt(t);
		placeCart(t);
		return cam(V(39.8, 2.6, -1.6), V(41.5, 0.9, -4.6), 44, 0.008);
	});

	// ---- S07 ESKALASI ----
	add(S('N25'), 'town', 'sore', (t, u) => {
		gateCrowd(t, 1);
		anakAt(t);
		placeCart(t);
		benchSit(t, { mouth: 'flat', pupil: 0.7, lookX: 0.5 });
		prints.forEach((p, i) => (p.visible = i < Math.floor(seg(u, 0.15, 0.85) * 40)));
		return cam(lerpV(V(31.8, 3.4, -6.4), V(32.0, 3.3, -6.5), u), V(40, 0.6, -1.6), 42, 0.002);
	});
	add(W('N25', 4) - 0.1, 'town', 'sore', (t) => {
		gateCrowd(t, 1);
		anakAt(t);
		placeCart(t);
		benchSit(t, { mouth: 'flat', pupil: 0.7, lookX: 0.5 });
		prints.forEach((p) => (p.visible = true));
		return cam(V(39, 7.5, 6.5), V(39.2, 0, -2.0), 40, 0.001);
	});
	add(S('N26'), 'town', 'sore', (t) => {
		benchSit(t, { lookY: 0.6 });
		lookHand(rex, 1);
		showNum(rex, 30);
		return handCam(rex, 1.2, 0.2, 38);
	});
	add(W('N26', 2) - 0.1, 'town', 'sore', (t) => {
		benchSit(t, { mouth: 'flat', browTilt: 0.25, pupil: 0.7, sweat: 0.4 });
		gateCrowd(t, 1);
		return cam(V(34.4, 1.75, -2.6), V(34, 1.75, -4.6), 36, 0.01);
	});
	add(S('N27'), 'town', 'sore', (t, u) => {
		benchSit(t, { mouth: 'flat', browTilt: -0.2 * seg(u, 0.2, 0.8), brow: 0, pupil: 0.95, lookX: 0.6 });
		rex.head.rotation.y = 0.5;
		return drift(cam(lerpV(V(34.9, 1.7, -3.2), V(34.7, 1.7, -3.4), u), V(34, 1.75, -4.6), 34, 0.012), t);
	});
	add(W('N27', 4) - 0.1, 'town', 'sore', (t, u) => {
		// stands up… and runs ("LARI!")
		if (t < T_RUN) {
			const k = seg(u, 0, 0.6);
			put(rex, BENCH.x, 0, BENCH.z + 0.05 + k * 0.6, Math.atan2(runDir.x, runDir.z) * k);
			sit(rex, 0.79);
			rex.root.position.y = lerp(rex.root.position.y, 0.18, k);
			rex.legs[0].rotation.x = rex.legs[1].rotation.x = -1.5 * (1 - k);
			rex.body.rotation.x = 0.15 * k;
		} else rexRun(t);
		fc(rex, { mouth: 'flat', browTilt: -0.25 }, t, 2);
		gateCrowd(t, 1);
		anakAt(t);
		placeCart(t);
		return cam(V(31.4, 1.0, -0.6), V(35.2, 1.3, -3.6), 44, 0.003);
	});
	const runShot = (camf: (p: THREE.Vector3, t: number, u: number) => Cam) => (t: number, u: number) => {
		const p = rexRun(t);
		fc(rex, { mouth: 'flat', browTilt: -0.25, brow: 0 }, t, 2);
		gateCrowd(t, 1);
		anakAt(t);
		placeCart(t);
		return camf(p, t, u);
	};
	add(S('N28'), 'town', 'sore', runShot((p) => cam(p.clone().add(V(0.6, 0.25, 1.4)), p.clone().add(V(0, 0.25, 0)), 46, 0.01)));
	add(W('N28', 2) - 0.05, 'town', 'sore', runShot((p) => cam(p.clone().add(runSide.clone().multiplyScalar(3.2)).add(V(0, 1.4, 0)), p.clone().add(V(0, 1.3, 0)), 40, 0.004)));
	add(W('N28', 3) - 0.05, 'town', 'sore', runShot((p) => cam(p.clone().addScaledVector(runDir, 2.6).add(V(0, 2.1, 0)), p.clone().add(V(0, 2.0, 0)), 40, 0.008)));
	add(W('N28', 4) - 0.05, 'town', 'sore', runShot((p) => cam(p.clone().add(runSide.clone().multiplyScalar(2.2)).add(V(0, 0.3, 0)), p.clone().add(V(0, 0.35, 0)), 44, 0.01)));
	add(S('N29'), 'town', 'sore', runShot((p) => cam(p.clone().addScaledVector(runDir, 1.4).add(V(0.3, 0.2, 0)), p.clone().add(V(0, 0.2, 0)), 48, 0.012)));
	add(S('N30'), 'town', 'sore', (t) => {
		const p = rexRun(t);
		fc(rex, { mouth: 'o', open: 0.6, pupil: 0.7, brow: 1, lookY: 0.7 }, t, 2);
		gateCrowd(t, 1);
		anakAt(t);
		placeCart(t);
		return cam(p.clone().addScaledVector(runDir, 2.2).add(V(0, 2.0, 0)), p.clone().add(V(0, 1.9, 0)), 38, 0.008);
	});
	add(W('N30', 2) - 0.1, 'town', 'sore', runShot((p, _t, u) => cam(lerpV(V(38, 2.2, 6.5), V(40, 2.2, 6.5), u), p.clone().add(V(1.0, 1.0, 0)), 40, 0.002)));
	// pull and the cart passes
	const pull = (t: number) => {
		const k = seg(t, T_ARRIVE, T_PASS - 0.15);
		const pr = KIDSPOT.clone().addScaledVector(runDir, -0.9);
		const away = V(-runDir.x, 0, -runDir.z);
		const p = pr.clone().addScaledVector(away, k * 2.2);
		put(rex, p.x, 0.18, p.z, Math.atan2(runDir.x, runDir.z) + Math.PI * k);
		walk(rex, t * 1.6, k > 0 && k < 1 ? 1 : 0);
		rex.arms[1].rotation.set(-1.2, 0, 0);
		fc(rex, { mouth: k < 1 ? 'yell' : 'o', open: 0.7, brow: 1, browTilt: 0.15 }, t, 2);
		const ka = KIDSPOT.clone().addScaledVector(away, k * 2.6);
		put(anak, ka.x, 0.18, ka.z, Math.atan2(away.x, away.z) + Math.PI);
		if (k < 0.2) kneel(anak);
		walk(anak, t * 1.6, k > 0.2 && k < 1 ? 1 : 0);
		anak.arms[0].rotation.set(-1.2, 0, 0);
		fc(anak, { mouth: 'o', open: 0.9, pupil: 0.5, brow: 1 }, t, 5);
		ball.visible = true;
		anak.root.updateMatrixWorld(true);
		ball.position.copy(anak.arms[1].localToWorld(V(0, -0.85, 0.15)));
	};
	add(S('N31'), 'town', 'sore', (t) => {
		pull(t);
		gateCrowd(t, 1);
		placeCart(t);
		return cam(V(42.3, 1.5, -3.0), V(44.0, 1.0, 0.6), 40, 0.005);
	});
	add(W('N31', 5) - 0.35, 'town', 'sore', (t, u) => {
		// "WUSSS!" — wide, the cart flies past right behind them
		pull(t);
		gateCrowd(t, 1);
		placeCart(t);
		return drift(cam(lerpV(V(50.5, 1.6, -3.0), V(50.0, 1.6, -2.8), u), V(43.0, 1.0, 0.4), 44, 0.002), t, 0.04);
	});
	add(W('N31', 9) - 0.1, 'town', 'sore', (t) => {
		// tracking the cart toward the cardboard boxes
		placeCart(t);
		pull(t);
		const x = cartX(t);
		return cam(V(x + 4.5, 1.8, -2.6), V(x, 1.0, cartZ(t)), 42, 0.002);
	});
	add(W('N31', 13) - 0.25, 'town', 'sore', (t, u) => {
		placeCart(t);
		return drift(cam(V(26.5, 1.6, 0.6 + u * 0.3), V(22.0, 0.9, 5.4), 44, 0.002), t, 0.03);
	});
	add(S('N32'), 'town', 'sore', (t, u) => {
		// ice cream everywhere — one scoop lands on a bystander's head
		placeCart(t);
		put(w4, 25.6, 0.18, 4.2, -Math.PI / 2 - 0.4);
		gateCrowd(t, 1);
		put(w4, 25.6, 0.18, 4.2, -Math.PI / 2 - 0.4);
		fc(w4, { mouth: 'o', open: 0.7, lookY: -0.9, brow: 1 }, t, 3);
		const s = cart.scoops[0];
		const k = seg(u, 0.35, 0.65);
		s.visible = true;
		s.position.set(lerp(23.5, 25.6, k), lerp(2.5, 0.18 + 0.67 + 0.93 + 0.95 + 0.27 + 0.1, k) + Math.sin(k * Math.PI) * 1.2, lerp(4.8, 4.2, k));
		return cam(V(28.2, 2.6, 1.6), V(24.5, 1.6, 4.6), 42, 0.002);
	});
	add(W('N32', 3) - 0.1, 'town', 'sore', (t, u) => {
		placeCart(t);
		put(w4, 25.6, 0.18, 4.2, -Math.PI / 2 - 0.4);
		fc(w4, { mouth: 'grin', open: 0.6, eyes: 'smile' }, t, 3);
		const s = cart.scoops[0];
		s.visible = true;
		s.position.set(25.6, 3.0, 4.2);
		w4.arms[1].rotation.set(-2.4 * seg(u, 0, 0.5), 0, -0.2);
		return cam(V(24.0, 2.9, 3.3), V(25.6, 2.6, 4.2), 38, 0.008);
	});

	// ---- S08 TWIST ----
	const after = (t: number, crowdIn: number) => {
		const away = V(-runDir.x, 0, -runDir.z);
		const pr = KIDSPOT.clone().addScaledVector(runDir, -0.9).addScaledVector(away, 2.2);
		put(rex, pr.x, 0.18, pr.z, Math.atan2(runDir.x, runDir.z) + Math.PI);
		breathe(rex, t, 2, 2);
		const ka = KIDSPOT.clone().addScaledVector(away, 2.6).add(V(0.9, 0, 0.2));
		put(anak, ka.x, 0.18, ka.z, -0.8);
		fc(anak, { mouth: 'smile', lookX: -0.6 }, t, 5);
		const c = pr.clone();
		const ring = [w1, w2, w3, studs[0], studs[1], studs[2]];
		ring.forEach((a, i) => {
			const ang = 1.8 + i * 0.4;
			const r = lerp(5, 1.9, crowdIn);
			put(a, c.x + Math.sin(ang) * r, 0.18, c.z + Math.cos(ang) * r, ang + Math.PI);
			fc(a, { mouth: 'o', open: 0.5, lookY: 0.4 }, t, i);
			a.head.rotation.x = 0.25;
		});
		return pr;
	};
	add(S('N33'), 'town', 'sore', (t, u) => {
		const p = after(t, seg(u, 0, 0.8));
		fc(rex, { mouth: 'o', open: 0.4, pupil: 0.8 }, t, 2);
		return cam(p.clone().add(V(0.4, 4.6, 3.4)), p.clone().add(V(0, 1, 0)), 42, 0.002);
	});
	add(S('N34'), 'town', 'sore', (t, u) => {
		after(t, 1);
		lookHand(rex, 1);
		const pulse = 1 + 0.4 * Math.sin(t * 6);
		showNum(rex, 30, '#5ff0ff');
		rex.num.set(30, '#5ff0ff', pulse);
		fc(rex, { lookY: 0.6, pupil: 0.8 }, t, 2);
		const c = handCam(rex, lerp(1.5, 1.1, u), 0.2, 38);
		return c;
	});
	add(W('N34', 1) - 0.1, 'town', 'sore', (t) => {
		const p = after(t, 1);
		lookHand(rex, 0.3);
		fc(rex, { mouth: 'grin', open: 0.8, pupil: 1.0, brow: 1, lookY: 0.3 }, t, 2);
		return cam(p.clone().addScaledVector(runDir, -1.6).add(V(0, 2.0, 0)), p.clone().add(V(0, 2.0, 0)), 36, 0.01);
	});
	add(S('G03'), 'town', 'sore', (t, u) => {
		after(t, 1);
		guruChair(t, 40.2, -4.0, 0.44, { pupil: 0.45, brow: 1, browTilt: 0.25 }, 'G03');
		guru.arms[0].rotation.set(-1.6, 0, 0.3);
		guru.arms[1].rotation.set(-1.6, 0, -0.3);
		return drift(cam(lerpV(V(41.2, 4.2, -1.0), V(41.1, 4.0, -1.3), u), V(40.2, 1.95, -4.0), 38, 0.009), t);
	});

	// ---- S09 RAHASIA AYAH (night, home) ----
	const night = (t: number) => {
		put(ayah, HOME.x + 1.5, 0, HOME.z - 0.25, -Math.PI / 2);
		put(rex, HOME.x - 1.05, 0, HOME.z - 0.25, Math.PI / 2);
		sit(ayah, 0.62);
		sit(rex, 0.62);
		ayah.arms[0].rotation.x = ayah.arms[1].rotation.x = -1.1;
		rex.arms[0].rotation.x = rex.arms[1].rotation.x = -1.1;
		breathe(ayah, t, 1);
		breathe(rex, t, 2);
		put(ibu, HOME.x + 4.6, 0, HOME.z - 4.4, Math.PI);
		fc(ibu, {}, t, 3);
	};
	add(S('N35'), 'home', 'night', (t, u) => {
		night(t);
		fc(ayah, { mouth: 'smile', eyes: 'smile' }, t, 1);
		fc(rex, { mouth: 'flat', lookX: 0.6 }, t, 2);
		return cam(lerpV(V(HOME.x + 0.2, 2.6, HOME.z + 5.5), V(HOME.x + 0.2, 2.4, HOME.z + 4.8), u), V(HOME.x + 0.2, 2.0, HOME.z - 0.2), 40, 0.003);
	});
	add(S('A02'), 'home', 'night', (t) => {
		night(t);
		talk(ayah, 'A02', t, { mouth: 'smile' }, false, 1);
		fc(rex, { mouth: 'flat', lookX: 0.6 }, t, 2);
		return cam(V(HOME.x - 0.9, 2.3, HOME.z + 1.6), V(HOME.x + 1.5, 2.3, HOME.z - 0.1), 36, 0.008);
	});
	add(S('A03'), 'home', 'night', (t, u) => {
		night(t);
		talk(ayah, 'A03', t, { mouth: 'smile', browTilt: 0.12 }, false, 1);
		ayah.arms[0].rotation.set(-1.4 * seg(u, 0, 0.4), 0, -0.25);
		fc(rex, { mouth: 'o', open: 0.4, pupil: 0.8 }, t, 2);
		return cam(lerpV(V(HOME.x + 0.2, 2.0, HOME.z + 3.0), V(HOME.x + 0.2, 2.0, HOME.z + 2.6), u), V(HOME.x + 0.2, 2.2, HOME.z - 0.2), 38, 0.006);
	});
	add(S('R01'), 'home', 'night', (t) => {
		night(t);
		talk(rex, 'R01', t, { pupil: 0.55, brow: 1 }, true, 2);
		rex.arms[0].rotation.set(-1.4, 0, 0.3);
		rex.arms[1].rotation.set(-1.4, 0, -0.3);
		fc(ayah, { mouth: 'smile' }, t, 1);
		return drift(cam(V(HOME.x - 0.2, 2.2, HOME.z + 1.6), V(HOME.x - 1.05, 2.1, HOME.z - 0.25), 36, 0.009), t);
	});
	add(S('I02'), 'home', 'night', (t, u) => {
		night(t);
		const z = lerp(HOME.z - 3.4, HOME.z - 2.2, seg(u, 0, 0.5));
		put(ibu, HOME.x + 2.6, 0, z, -0.65);
		ibu.arms[0].rotation.set(0.3, 0, 0.9); // hands on hips
		ibu.arms[1].rotation.set(0.3, 0, -0.9);
		talk(ibu, 'I02', t, { browTilt: -0.3, brow: 0.2 }, true, 3);
		fc(ayah, { mouth: 'o', open: 0.4, pupil: 0.6 }, t, 1);
		ayah.head.rotation.y = 0.8;
		return cam(V(HOME.x + 3.6, 2.3, HOME.z + 0.6), V(HOME.x + 2.6, 2.1, z), 38, 0.006);
	});
	add(S('A04'), 'home', 'night', (t) => {
		night(t);
		put(ibu, HOME.x + 2.6, 0, HOME.z - 2.2, -0.65);
		ibu.arms[0].rotation.set(0.3, 0, 0.9);
		ibu.arms[1].rotation.set(0.3, 0, -0.9);
		fc(ibu, { mouth: 'flat', browTilt: -0.25 }, t, 3);
		talk(ayah, 'A04', t, { mouth: 'grin', open: 0.5, browTilt: 0.2, sweat: cl((t - S('A04')) / 3) }, false, 1);
		ayah.arms[1].rotation.set(-2.7, 0, -0.5); // scratches his head
		return cam(V(HOME.x - 0.4, 2.3, HOME.z + 2.2), V(HOME.x + 1.5, 2.2, HOME.z - 0.1), 38, 0.007);
	});
	add(S('A05'), 'home', 'night', (t, u) => {
		night(t);
		put(ibu, HOME.x + 2.6, 0, HOME.z - 2.2, -0.65);
		fc(ibu, { mouth: 'flat' }, t, 3);
		talk(ayah, 'A05', t, { mouth: 'flat', browTilt: -0.05 }, false, 1);
		ayah.head.rotation.y = -0.3;
		fc(rex, { mouth: 'o', open: 0.3 }, t, 2);
		return cam(lerpV(V(HOME.x - 0.3, 2.35, HOME.z + 0.9), V(HOME.x - 0.2, 2.35, HOME.z + 0.7), u), V(HOME.x + 1.5, 2.35, HOME.z - 0.1), 34, 0.012);
	});

	// ---- S10 ENDING (morning) ----
	add(S('N36'), 'town', 'day', (t, u) => {
		const k = seg(u, 0.25, 0.85);
		put(ayah, HOUSE_DOOR.x + 1, 0.18, -4.8, Math.PI / 2);
		ayah.arms[0].rotation.set(0.78 * (1 - k), 0, -0.12);
		ayah.arms[1].rotation.set(0.78 * (1 - k), 0, 0.12);
		fc(ayah, { mouth: 'smile' }, t, 1);
		const st = V(HOUSE_DOOR.x + 1, 0.18 + 1.0, -4.8 - 0.98);
		const en = V(HOUSE_DOOR.x + 1.6, 0.18, -4.0);
		const p = st.clone().lerp(en, k);
		p.y += Math.sin(k * Math.PI) * 0.45;
		put(rex, p.x, p.y, p.z, Math.PI / 2);
		rex.legs[0].rotation.x = rex.legs[1].rotation.x = -1.2 * (1 - k);
		rex.arms[0].rotation.x = rex.arms[1].rotation.x = -1.5 * (1 - k);
		fc(rex, { mouth: 'smile' }, t, 2);
		nenekWalk(t, 0.0);
		put(nenek, HOUSE_DOOR.x + 5.5, 0.18, -4.3, -Math.PI / 2);
		return cam(lerpV(V(HOUSE_DOOR.x + 3.6, 1.9, 0.0), V(HOUSE_DOOR.x + 3.4, 1.8, -0.4), u), V(HOUSE_DOOR.x + 1.5, 1.4, -4.6), 40, 0.003);
	});
	add(S('N37'), 'town', 'day', (t, u) => {
		// helps Nenek carry her shopping, never looking at his hand
		const x = lerp(HOUSE_DOOR.x + 4.6, NENEK_DOOR.x - 0.8, u);
		put(nenek, x + 1.0, 0.18, -5.1, Math.PI / 2);
		walk(nenek, t, 0.7);
		fc(nenek, { mouth: 'smile', eyes: 'smile' }, t, 6);
		put(rex, x, 0.18, -4.2, Math.PI / 2);
		walk(rex, t, 0.8);
		rex.arms[1].rotation.x = -0.25;
		bag2.visible = true;
		rex.root.updateMatrixWorld(true);
		bag2.position.copy(rex.arms[1].localToWorld(V(0, -0.9, 0))).add(V(0, -0.25, 0));
		fc(rex, { mouth: 'grin', open: 0.5, lookX: 0.5 }, t, 2);
		put(ayah, HOUSE_DOOR.x + 1, 0.18, -4.8, Math.PI / 2 + 0.3);
		fc(ayah, { mouth: 'smile', eyes: 'smile' }, t, 1);
		breathe(ayah, t, 1);
		return cam(lerpV(V(x + 2.2, 2.0, 0.4), V(x + 2.0, 2.0, 0.2), u), V(x + 0.2, 1.5, -4.5), 40, 0.004);
	});
	add(W('N37', 5) - 0.1, 'town', 'day', (t, u) => {
		const x = lerp(NENEK_DOOR.x - 2.6, NENEK_DOOR.x - 1.6, u);
		put(nenek, x + 1.0, 0.18, -5.1, Math.PI / 2);
		walk(nenek, t, 0.7);
		fc(nenek, { mouth: 'smile', eyes: 'smile' }, t, 6);
		put(rex, x, 0.18, -4.2, Math.PI / 2 - 0.5);
		walk(rex, t, 0.8);
		rex.arms[1].rotation.x = -0.25;
		bag2.visible = true;
		rex.root.updateMatrixWorld(true);
		bag2.position.copy(rex.arms[1].localToWorld(V(0, -0.9, 0))).add(V(0, -0.25, 0));
		fc(rex, { mouth: 'grin', open: 0.6, eyes: 'open', lookX: 0.6 }, t, 2);
		rex.head.rotation.y = 0.5;
		return cam(V(x - 1.2, 2.1, -1.6), V(x, 2.0, -4.2), 36, 0.008);
	});
	add(S('N38'), 'town', 'day', (t, u) => {
		// CTA: "kamu" faces us, the number 30 glows
		put(rex, NENEK_DOOR.x - 1.4, 0.18, -4.2, 0.2);
		breathe(rex, t, 2);
		const k = seg(u, 0.05, 0.4);
		rex.arms[1].rotation.set(-1.4 * k, -Math.PI / 2 * k, -0.4 * k);
		showNum(rex, 30);
		fc(rex, { mouth: 'grin', open: 0.7, eyes: u > 0.6 ? 'smile' : 'open', lookY: 0 }, t, 2);
		put(nenek, NENEK_DOOR.x, 0.18, -5.0, 0.4);
		fc(nenek, { mouth: 'smile', eyes: 'smile' }, t, 6);
		return cam(lerpV(V(NENEK_DOOR.x - 1.1, 2.1, -1.0), V(NENEK_DOOR.x - 1.15, 2.05, -1.5), u), V(NENEK_DOOR.x - 1.3, 1.9, -4.2), 40, 0.006);
	});
	shots.sort((a, b) => a.at - b.at);

	// ---------- render ----------
	const render = (t: number) => {
		let id = 0;
		for (let i = 0; i < shots.length; i++) if (t >= shots[i].at) id = i;
		const sh = shots[id];
		const next = shots[id + 1]?.at ?? DURATION;
		const u = cl((t - sh.at) / Math.max(0.01, next - sh.at));
		reset();
		town.update(t);
		const c = sh.run(t, u);
		if (sh.set === 'town') ambient(t, sh.light, t > S('N23') && t < S('N35'));
		// lighting per shot
		const sore = sh.light === 'sore';
		const int = sh.light === 'int' || sh.light === 'night';
		home.setNight(sh.light === 'night');
		L.sun.visible = !int;
		L.sun.color.set(sore ? 0xffd2a0 : 0xfff0d6);
		L.sun.intensity = sore ? 2.0 : 2.3;
		L.hemi.intensity = sh.light === 'night' ? 0.75 : int ? 1.55 : sore ? 0.95 : 1.05;
		L.hemi.color.set(sh.light === 'night' ? 0xffe6c8 : 0xcfe2ff);
		L.fill.intensity = int ? 0.9 : 0.35;
		town.skyDome.visible = !int;
		scene.background = new THREE.Color(int ? 0x000000 : 0x9cc4ea);
		// 9:16 frame is narrow: pull close shots back so characters fit the width
		if (!c.up) {
			const d = c.pos.distanceTo(c.look);
			const k = d < 2.5 ? 2.0 : d < 5 ? lerp(2.0, 1.3, (d - 2.5) / 2.5) : d < 10 ? lerp(1.3, 1, (d - 5) / 5) : 1;
			c.pos = c.look.clone().add(c.pos.clone().sub(c.look).multiplyScalar(k));
		}
		// safety: hide bystanders that would block the lens (actors between camera and subject)
		if (!c.up) {
			const seg3 = c.look.clone().sub(c.pos);
			const L2 = seg3.lengthSq();
			const keep = new Set([rex, kid, ayah, ibu, guru, nenek, pakrt, anak]);
			for (const a of all) {
				if (!a.root.visible || keep.has(a)) continue;
				const sc = a.root.scale.y;
				for (const hy of [1.0, 2.0]) {
					const q = a.root.position.clone().add(V(0, hy * sc, 0));
					const k = q.clone().sub(c.pos).dot(seg3) / L2;
					if (k <= 0.02 || k >= 0.78) continue;
					const dist = c.pos.clone().addScaledVector(seg3, k).distanceTo(q);
					if (dist < 0.75 * sc + 0.1) {
						a.root.visible = false;
						break;
					}
				}
			}
		}
		camera.position.copy(c.pos);
		camera.up.copy(c.up ?? V(0, 1, 0));
		camera.lookAt(c.look);
		camera.fov = c.fov ?? 40;
		camera.updateProjectionMatrix();
		L.aim(camera.position, c.look, int ? 10 : c.pos.distanceTo(c.look) > 12 ? 26 : 12);
		renderer.toneMappingExposure = sh.light === 'night' ? 1.15 : 1.0;
		post.lens(c.focus ?? c.pos.distanceTo(c.look), c.ap ?? 0.004);
		const fadeIn = t < 0.2 ? t / 0.2 : 1;
		const fadeOut = t > DURATION - 0.35 ? Math.max(0, (DURATION - t) / 0.35) : 1;
		post.look(t, sh.warm ? 0.7 : 0.45, fadeIn * fadeOut, sh.warm ?? 0);
		post.composer.render();
	};
	const dispose = () => renderer.dispose();
	return { render, dispose };
}
