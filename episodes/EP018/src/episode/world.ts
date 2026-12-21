/**
 * EP018 "Sekolah COWOK vs Sekolah CEWEK!" — direction (3D style).
 * Script LOCKED (naskah.txt), narration eleven_v4 (excited, tempo 1.2×).
 * All timing comes from src/data/utterances.json (= public/narasi.srt).
 *
 * Two schools side by side, one brick wall, fifty years of war (water balloons vs
 * pink slime). The boys send YOU over the wall in a wig. Inside: a chocolate fountain,
 * a nap corner and Lily, the girls' commander, with a giant slime rocket for Friday.
 * You warn the boys the only way you can: a BURP. They hear "free pizza". The girls
 * catch you. The old photo: the war started with Nenek and Lily's grandpa, who never
 * got their dance. Friday: the rocket goes UP, pink fireworks, the dance, pizza for all.
 *
 *  - buildDirector(scene): blocking by absolute time, cameras, per-frame metadata
 *    (scripts/visual-check.mjs checks every frame, scripts/cut-check.mjs the pace).
 *  - createWorld(canvas): renderer + post on top of the director.
 */
import * as THREE from 'three';
import { daylight } from '../three/light';
import { buildPost } from '../three/post';
import { type Actor, type Face, SPECS, type Spec, breathe, buildR6, jolt, starTex, stripesTex } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { FOUNTAIN, PHOTO_WALL, PILLOWS, ROCKET, buildBalloon, buildDisguiseSkirt, buildFireworks, buildSchools, buildWig } from '../three/school';
import { glowTexture, mat } from '../three/util';
import { ANGRY, type Cam, E, type FrameInfo, HAPPY, S, SHOCK, V, W, WORRY, cl, createKit, faceTo, lerp, seg } from './kit';

export type { Cam, FrameInfo };

/** = narasi.mp3 length (82.23 s), the video ends with the narration */
export const DURATION = 82.2;
export const FLASHES: number[] = [];
export const FLASH_AT = -10;
/** comments panel (y 60..800); final cameras keep faces below it */
export const PANEL_AT = 78.43;
/** "JUMAT" title (Hud.tsx draws it inside HUD_RECT) */
export const HUD_RECT = { x0: 80, x1: 1060, y0: 100, y1: 410 };
const TITLES: [number, number][] = [[W('N011', 0) - 0.05, W('N011', 0) + 1.45]];
export const hudAt = (t: number): { text: string; good: boolean; pulse: number; start?: number; end?: number } | null => {
	for (const [a, b] of TITLES) if (t >= a && t < b) return { text: 'JUMAT', good: true, pulse: 0, start: a, end: b };
	return null;
};
export const floorAt = (_x: number, _z: number) => 0;

// ---- beats ----
const T_BURP1 = W('N002', 9) - 0.1; // "SENDAWA" (hook)
const T_PEEK = W('N002', 10) - 0.1; // nobody knows what's inside
const T_THROW = W('N003', 5) - 0.15; // "Cowok lempar"
const T_SHOOT = W('N003', 9) - 0.15; // "Cewek tembak"
const T_RULE = S('N004');
const T_TRAITOR = W('N004', 8) - 0.05;
const T_POINT = W('N005', 3) - 0.1;
const T_KAMU = W('N005', 4) - 0.05;
const T_WIG = W('N005', 6) - 0.25;
const T_SKIRT = W('N005', 8) - 0.1;
const T_WALK = 26.15;
const T_CLIMB = [26.95, 28.3];
const T_IN = S('N006') - 0.02;
const T_LILY = W('N006', 12) - 0.2; // "dan Lily"
const T_WHISPER = S('N007');
const T_ROCKET = W('N007', 4) - 0.1;
const T_POCKET = S('N008');
const T_INHALE = W('N008', 4) - 0.05;
const T_BURP = W('N008', 6) - 0.05; // "SENDAWA"
const T_BACK = W('N008', 11) - 0.1; // "Tiga ratus cowok sendawa balik"
const T_PIZZA = W('N008', 19) - 0.1; // "PIZZA GRATIS"
const T_STARE = S('N009') - 0.05;
const T_WIGOFF = W('N009', 9) - 0.05; // "sendawa" (the wig slips)
const T_PLEAD = S('R002');
const T_PHOTO = S('N010') - 0.05;
const T_NENEK = W('N010', 16) - 0.3; // "NENEK"
const T_SULK = W('N010', 21) - 0.05; // "gara-gara"
const T_LAUGH = S('E001');
const T_FRI = S('N011') - 0.05;
const T_LAUNCH = W('N011', 2) - 0.05;
const T_BOOM = W('N011', 8) - 0.05; // "kembang api"
const T_DANCE = W('N011', 11) - 0.1;
const T_EAT = W('N011', 20) - 0.1;
const T_FINAL = PANEL_AT - 0.02;
// ---- places ----
const REX0 = V(-4.2, 0, 1.2);
const PAKRT0 = V(-10.0, 0, 0.6);
const BOYS0 = [V(-3.6, 0, -2.6), V(-6.0, 0, 6.2), V(-6.4, 0, -1.6), V(-5.6, 0, 3.6), V(-5.8, 0, -4.2), V(-7.8, 0, 4.2)];
const GIRLS0 = [V(3.0, 0, -2.0), V(5.4, 0, 0.2), V(4.6, 0, 3.6), V(2.2, 0, 4.0), V(5.6, 0, -3.6), V(6.8, 0, 2.6), V(3.2, 0, -5.4), V(8.8, 0, 1.6)];
/** girls inside (from N006): two nap on the mat, six around the yard */
const GIRLS_IN = [V(6.4, 0, 1.0), V(6.4, 0, 3.4), V(4.6, 0, 5.8), V(3.8, 0, -4.8), V(8.6, 0, 3.4), V(11.0, 0, -1.6)];
const NAP = [V(PILLOWS.x - 1.2, 0, PILLOWS.z + 1.4), V(PILLOWS.x + 1.2, 0, PILLOWS.z + 1.4)];
const CLIMB_A = V(-0.85, 0, 1.0);
const CLIMB_B = V(0.85, 0, 1.0);
const REX_G = V(1.6, 0, 1.0);
const LILY_FROM = V(4.6, 0, -1.8);
const LILY_W = V(3.6, 0, 2.8);
const REX_P = V(2.0, 0, -4.3);
const LILY_P = V(4.2, 0, -4.3);
const NEN_FROM = V(6.6, 0, -6.6);
const NEN_P = V(5.6, 0, -2.6);
const KAK_FROM = V(1.4, 0, 1.6);
const KAK_P = V(1.4, 0, -2.2);
const BOARD = PHOTO_WALL.clone().add(V(0, 1.85, 0.16));
const DANCE = V(0, 0, 7.0);
/** rocket watch (everyone looks up at the arc coming south) */
const WATCH_FRONT: [string, THREE.Vector3][] = [['nenek', V(-3.6, 0, 12.6)], ['rex', V(-1.2, 0, 12.6)], ['lily', V(1.2, 0, 12.6)], ['kakek', V(3.6, 0, 12.6)], ['pakrt', V(-6.4, 0, 13.2)]];
const WATCH_BACK = [V(-4.8, 0, 10.2), V(-2.4, 0, 10.2), V(0, 0, 10.2), V(2.4, 0, 10.2), V(4.8, 0, 10.2), V(-4.8, 0, 7.8), V(-2.4, 0, 7.8), V(0, 0, 7.8), V(2.4, 0, 7.8), V(4.8, 0, 7.8), V(-4.8, 0, 5.6), V(-2.4, 0, 5.6), V(2.4, 0, 5.6), V(4.8, 0, 5.6)];
// party: the table (x -4.5..4.5, z 9.3..10.7), everyone south of it, facing north
const ROW1 = [V(-3.3, 0, 11.5), V(-1.1, 0, 11.5), V(1.1, 0, 11.5), V(3.3, 0, 11.5)];
const ROW2 = [V(-5.5, 0, 13.7), V(-3.3, 0, 13.7), V(-1.1, 0, 13.7), V(1.1, 0, 13.7), V(3.3, 0, 13.7), V(5.5, 0, 13.7)];
const ROW3 = [V(-4.4, 0, 15.9), V(-2.2, 0, 15.9), V(0, 0, 15.9), V(2.2, 0, 15.9), V(4.4, 0, 15.9)];
// final: everyone turns to the camera in the south
const FIN_FRONT: [string, THREE.Vector3][] = [['nenek', V(-3.45, 0, 15.6)], ['rex', V(-1.15, 0, 15.6)], ['lily', V(1.15, 0, 15.6)], ['kakek', V(3.45, 0, 15.6)], ['pakrt', V(-5.8, 0, 14.8)]];
const FIN_BACK = [V(-5.5, 0, 13.4), V(-3.3, 0, 13.4), V(-1.1, 0, 13.4), V(1.1, 0, 13.4), V(3.3, 0, 13.4), V(5.5, 0, 13.4), V(-7.7, 0, 11.2), V(-5.5, 0, 11.2), V(-3.3, 0, 11.2), V(-1.1, 0, 11.2), V(1.1, 0, 11.2), V(3.3, 0, 11.2), V(5.5, 0, 11.2), V(7.7, 0, 11.2)];

export function buildDirector(scene: THREE.Scene) {
	const set = buildSchools(scene);
	const L = daylight(scene);
	const K = createKit(scene);
	const { all, counters, props, mk, addProp, reset, place, hide, lie, waveCam, cheer, armsCrossed, point, handsUp, shake, walkTo, breatheIdle, speaks, faceOf, headOf, faceCam, pairCam, drift, fixed, mv, insertAt, shot } = K;

	// ---------- cast ----------
	const rex = mk(buildRexActor());
	const pakrt = mk(buildR6(SPECS.pakrt));
	const lily = mk(buildR6({ ...SPECS.dina, top: 0xff6fae, topTex: starTex('#ff6fae', '#ffffff') }));
	const nenek = mk(buildR6(SPECS.nenek));
	const kakek = mk(buildR6({ skin: 0xf2c08a, top: 0x3f6fb0, sleeve: 0.6, pants: 0x3a3a48, shoes: 0x3a2a20, hair: 'short', hairColor: 0xd8d5cf, glasses: 0x333333, beard: true, brow: '#cfcac2' }));
	const BOY_SPECS: Spec[] = [
		SPECS.warga2,
		{ skin: 0xffdbac, top: 0xf4f4f4, topTex: stripesTex('#f4f4f4', '#2a6fd0'), sleeve: 0.45, pants: 0x3d5a8c, shoes: 0x8a8a8a, hair: 'bacon', hairColor: 0x6b4026 },
		SPECS.warga4,
		{ skin: 0xf8d038, top: 0x4fbf5a, sleeve: 0.45, pants: 0x2b2b33, shoes: 0x777777, hair: 'cap', capColor: 0x2a6fd0, hairColor: 0x111111, faceStyle: 'classic' },
		{ skin: 0x8d5524, top: 0xe8a33a, sleeve: 0.45, pants: 0x333344, shoes: 0x555555, hair: 'kid', hairColor: 0x111111, head: 'box' },
		{ skin: 0xe0ac69, top: 0x8a6ae8, sleeve: 0.45, pants: 0x2b2b33, shoes: 0x666666, hair: 'short', hairColor: 0x5a3a20 },
	];
	const GIRL_SPECS: Spec[] = [
		SPECS.warga1,
		SPECS.warga3,
		{ skin: 0xffe6d6, top: 0xff9cc9, sleeve: 0.45, pants: 0xffe6d6, skirt: { color: 0xc8487f, cover: 0.55 }, shoes: 0xff5fa2, hair: 'pony', hairColor: 0x3a2418, lashes: true, blush: true },
		{ skin: 0xf8d038, top: 0xffe066, sleeve: 0.45, pants: 0xf8d038, skirt: { color: 0xff6fae, cover: 0.55 }, shoes: 0xffffff, hair: 'pigtails', bow: 0x4fa8ff, hairColor: 0x2a1a12, lashes: true, blush: true },
		{ skin: 0x8d5524, top: 0xb46ae8, sleeve: 0.45, pants: 0x8d5524, skirt: { color: 0x7a3ab0, cover: 0.55 }, shoes: 0xffffff, hair: 'long', hairColor: 0x111111, lashes: true },
		{ skin: 0xf2c08a, top: 0x9fd8ff, topTex: starTex('#9fd8ff', '#ffffff'), sleeve: 0.45, pants: 0x3a4a7a, shoes: 0xff5fa2, hair: 'pony', hairColor: 0xd9622b, lashes: true, blush: true },
		{ skin: 0xffdbac, top: 0xff8a8a, sleeve: 0.45, pants: 0xffdbac, skirt: { color: 0xffffff, cover: 0.55 }, shoes: 0xff5fa2, hair: 'pigtails', bow: 0xffe066, hairColor: 0x6b4026, lashes: true, blush: true },
		{ skin: 0xe0ac69, top: 0x4fb3a9, sleeve: 0.45, pants: 0x264653, shoes: 0xffffff, hair: 'long', hairColor: 0x3a2418, lashes: true },
	];
	const boys = BOY_SPECS.map((s) => mk(buildR6(s)));
	const girls = GIRL_SPECS.map((s) => mk(buildR6(s)));
	speaks(rex, 'R');
	speaks(pakrt, 'P');
	speaks(nenek, 'E');
	const story = new Set<Actor>([rex, lily, nenek, kakek]);
	const DEFAULT_FEAT = [rex, lily, nenek, kakek];
	const featMap = new Map<number, Actor[]>();

	// ---------- props ----------
	const wig = addProp(buildWig(), rex.head);
	const wigOn = () => {
		rex.head.add(wig);
		wig.position.set(0, 0.2, -0.02);
		wig.rotation.set(0, 0, 0);
		wig.scale.setScalar(1.12);
	};
	const skirt = addProp(buildDisguiseSkirt(), rex.body);
	skirt.position.set(0, 0.78, 0);
	const glow = glowTexture();
	const balloons = [0x4fa8ff, 0x7fd0ff, 0x4fa8ff, 0x9fe0ff, 0x4fa8ff].map((c) => {
		const b = buildBalloon(c);
		scene.add(b);
		return b;
	});
	const slimeM = mat(0xff4fb0, { roughness: 0.2, emissive: 0x551133, emissiveIntensity: 0.35 });
	const slimes = [0, 1, 2, 3, 4].map(() => {
		const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), slimeM);
		s.userData.decor = true;
		scene.add(s);
		return s;
	});
	const splat = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), slimeM);
	splat.scale.set(1.15, 0.45, 1.15);
	splat.userData.decor = true;
	boys[0].head.add(splat);
	splat.position.set(0, 0.62, 0);
	// burp rings (sound you can see)
	const rings = [0, 1, 2, 3].map(() => {
		const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xb6f07a, transparent: true, depthWrite: false, opacity: 0 }));
		s.userData.decor = true;
		scene.add(s);
		return s;
	});
	const fw = [buildFireworks(glow), buildFireworks(glow), buildFireworks(glow)];
	const FW_AT = [V(3, 30, 21), V(-6, 34, 25), V(9, 36, 27)];
	fw.forEach((f, i) => {
		scene.add(f.g);
		f.g.position.copy(FW_AT[i]);
	});
	const sliceM = mat(0xf2b544);
	const slices = [boys[1], rex, lily, girls[2]].map((a) => {
		const s = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 3), sliceM);
		s.rotation.x = Math.PI / 2;
		s.scale.z = 0.25;
		a.arms[1].add(s);
		s.position.set(0, -1.0, 0.25);
		props.push(s);
		return s;
	});
	props.push(set.rocket.g); // the rocket moves: checked as a prop, not a static

	// ---------- blocking ----------
	let F: FrameInfo;
	const arc = (o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, h: number, k: number) => {
		o.visible = k > 0 && k < 1;
		o.position.copy(a).lerp(b, k);
		o.position.y += Math.sin(Math.PI * k) * h;
	};
	const stand = (a: Actor, p: THREE.Vector3, ry: number, t: number, seed: number) => {
		place(a, p, ry);
		breatheIdle(a, t, seed);
	};
	/** throw: right arm winds back and swings over (k = phase 0..1) */
	const throwArm = (a: Actor, k: number) => {
		const s = k < 0.4 ? -seg(k, 0, 0.4) * 2.6 : -2.6 + seg(k, 0.4, 0.75) * 3.6;
		a.arms[1].rotation.x = s * (1 - seg(k, 0.85, 1));
	};
	const burpPose = (a: Actor, t: number, t0: number) => {
		const up = seg(t, t0 - 0.35, t0);
		const out = seg(t, t0, t0 + 0.12) * (1 - seg(t, t0 + 0.9, t0 + 1.2));
		a.head.rotation.x += -0.35 * up * (1 - out) + 0.15 * out;
		a.body.rotation.x += -0.08 * up * (1 - out) + 0.06 * out;
		a.body.position.y += 0.03 * up * (1 - out);
		return out;
	};
	const looking = (a: Actor, target: THREE.Vector3) => faceTo(a.root.position, target);

	const stageBoys = (t: number) => {
		// Pak RT (coach) on the boys' side
		const rt = t >= T_RULE + 3.9 && t < T_POINT;
		place(pakrt, PAKRT0, rt ? faceTo(PAKRT0, REX0) : Math.PI / 2);
		breathe(pakrt, t, 3);
		let rf: Partial<Face> = { mouth: 'flat', browTilt: -0.15 };
		if (t >= T_TRAITOR && t < T_POINT) {
			rf = ANGRY;
			point(pakrt, seg(t, S('P001'), S('P001') + 0.3) * (1 - seg(t, E('P001'), E('P001') + 0.3)), t);
			if (t >= S('P001')) pakrt.arms[0].rotation.x = -2.5 * seg(t, S('P001'), S('P001') + 0.3) * (1 - seg(t, E('P001'), E('P001') + 0.3));
		}
		if (t >= T_PIZZA) {
			rf = HAPPY;
			cheer(pakrt, t, seg(t, T_PIZZA, T_PIZZA + 0.3), 2);
		}
		faceOf(pakrt, t, rf);
		// the boys
		boys.forEach((b, i) => {
			const p = BOYS0[i];
			let ry = faceTo(p, V(0, 0, p.z * 0.6));
			if (t >= 5.0 && t < S('N003')) ry = faceTo(p, V(-4.4, 0, 12)) + Math.sin(i * 1.7) * 0.3; // hanging out
			if (t >= T_RULE + 1.6 && t < S('P001')) ry = faceTo(p, V(-1.0, 0, 6.3));
			if (t >= S('P001') - 0.1 && t < T_POINT) ry = faceTo(p, PAKRT0);
			if (t >= T_POINT && t < T_BURP) ry = faceTo(p, REX0);
			stand(b, p, ry, t, i * 1.3);
			let f: Partial<Face> = { mouth: 'grin', open: 0.3, browTilt: -0.2 };
			if (t < 5) f = { mouth: 'flat', browTilt: -0.3 };
			// hook burps
			if (t >= T_BURP1 - 0.4 && t < T_BURP1 + 1.6 && (i === 1 || i === 3)) {
				const o = burpPose(b, t, T_BURP1 + (i === 3 ? 0.55 : 0));
				if (o > 0) f = { mouth: 'yell', open: 0.9 * o, eyes: 'smile' };
			}
			// war: throw balloons
			if (t >= T_THROW - 0.3 && t < T_SHOOT) throwArm(b, cl((t - (T_THROW - 0.3) - (i % 3) * 0.18) / 0.8));
			if (t >= T_THROW && t < T_RULE) f = { mouth: 'grin', open: 0.7, browTilt: -0.3 };
			if (t >= T_SHOOT + 0.9 && t < T_RULE) f = SHOCK;
			if (t >= T_TRAITOR && t < T_POINT) {
				f = ANGRY;
				if (i !== 1) armsCrossed(b, seg(t, T_TRAITOR, T_TRAITOR + 0.3));
			}
			if (t >= T_POINT && t < T_IN) {
				point(b, seg(t, T_POINT + i * 0.05, T_POINT + 0.3 + i * 0.05) * (1 - seg(t, T_WIG, T_WIG + 0.3)), t);
				f = t >= T_SKIRT ? { mouth: 'grin', open: 0.8, eyes: 'smile' } : { mouth: 'grin', open: 0.5 };
				if (t >= T_SKIRT) b.body.position.y += Math.abs(Math.sin(t * 9 + i)) * 0.03;
			}
			// boys burp back, then: PIZZA!
			if (t >= T_BACK - 0.5 && t < T_PIZZA) {
				const o = burpPose(b, t, T_BACK + 0.35 + (i % 3) * 0.12);
				f = o > 0 ? { mouth: 'yell', open: 0.9 * o } : { mouth: 'flat' };
				if (t >= T_PIZZA - 0.9 && t < T_PIZZA) f = { mouth: 'o', open: 0.5, brow: 1 };
			}
			if (t >= T_PIZZA) {
				cheer(b, t, seg(t, T_PIZZA + i * 0.04, T_PIZZA + 0.3 + i * 0.04), i);
				f = HAPPY;
			}
			faceOf(b, t, f);
		});
		splat.visible = t >= T_SHOOT + 1.05 && t < T_IN;
		// the traitor pair: boy 1 and girl 3 meet at the wall end
		if (t >= T_RULE && t < S('P001')) {
			const bA = BOYS0[1], bB = V(-1.0, 0, 6.3);
			const gA = GIRLS0[3], gB = V(1.0, 0, 6.3);
			if (t < T_TRAITOR) {
				walkTo(boys[1], bA, bB, t, T_RULE, T_RULE + 1.2, 2.0);
				walkTo(girls[3], gA, gB, t, T_RULE + 0.05, T_RULE + 1.2, 2.0);
				if (t > T_RULE + 1.2) {
					place(boys[1], bB, Math.PI / 2);
					place(girls[3], gB, -Math.PI / 2);
					waveCam(boys[1], t, seg(t, T_RULE + 1.7, T_RULE + 2.0), 0);
					faceOf(boys[1], t, { mouth: 'grin', open: 0.4 });
					faceOf(girls[3], t, { mouth: 'grin', open: 0.4 });
				}
			} else {
				walkTo(boys[1], bB, bA, t, T_TRAITOR + 0.35, T_TRAITOR + 1.0, 2.2);
				walkTo(girls[3], gB, gA, t, T_TRAITOR + 0.35, T_TRAITOR + 1.0, 2.2);
				if (t < T_TRAITOR + 0.35) {
					place(boys[1], bB, Math.PI / 2);
					place(girls[3], gB, -Math.PI / 2);
				}
				faceOf(boys[1], t, SHOCK);
				faceOf(girls[3], t, SHOCK);
			}
		}
	};

	const stageGirlsOutside = (t: number) => {
		girls.forEach((g, i) => {
			if (i === 3 && t >= T_RULE && t < S('P001')) return;
			const p = GIRLS0[i];
			stand(g, p, t >= T_RULE + 1.6 && t < S('P001') ? faceTo(p, V(1.0, 0, 6.3)) : faceTo(p, V(0, 0, p.z * 0.6)), t, i * 1.1 + 0.4);
			let f: Partial<Face> = { mouth: 'flat', browTilt: -0.3 };
			if (t >= T_THROW + 0.7 && t < T_SHOOT) f = SHOCK;
			if (t >= T_SHOOT - 0.2 && t < T_RULE) {
				point(g, seg(t, T_SHOOT - 0.2, T_SHOOT + 0.1), t);
				f = { mouth: 'grin', open: 0.7, browTilt: -0.3 };
			}
			if (t >= T_TRAITOR) {
				f = ANGRY;
				armsCrossed(g, seg(t, T_TRAITOR, T_TRAITOR + 0.3));
			}
			faceOf(g, t, f);
		});
	};

	const stageGirlsInside = (t: number) => {
		const stare = t >= T_STARE && t < T_PHOTO;
		girls.forEach((g, i) => {
			if (i < 2) {
				// napping on the mat (until the stare: they wake and stand)
				if (!stare) {
					place(g, NAP[i], Math.PI);
					lie(g, 0.12);
					g.head.rotation.y = Math.sin(t * 0.8 + i) * 0.1;
					faceOf(g, t, { eyes: 'smile', mouth: 'flat' });
					return;
				}
				const p = NAP[i].clone().add(V(-0.3 + i * 0.6, 0, 1.6));
				place(g, p.setY(0.12), looking(g, REX_G));
				F.air.add(g);
				faceOf(g, t, SHOCK);
				return;
			}
			const p = GIRLS_IN[i - 2];
			let ry = faceTo(p, FOUNTAIN);
			if (t >= T_BURP + 0.1) ry = faceTo(p, REX_G);
			stand(g, p, ry, t, i * 1.1);
			let f: Partial<Face> = { mouth: 'grin', open: 0.3, eyes: 'smile' };
			if (t >= T_BURP + 0.1) f = SHOCK;
			if (stare && t >= W('N009', 3)) {
				f = ANGRY;
				armsCrossed(g, seg(t, W('N009', 3), W('N009', 3) + 0.3));
			}
			if (t >= T_PLEAD + 1.2) f = { mouth: 'flat', browTilt: 0.1 };
			faceOf(g, t, f);
		});
	};

	const stageRexBoys = (t: number) => {
		if (t < T_WALK) {
			let ry = faceTo(REX0, V(0, 0, 0.8));
			if (t >= 5.0 && t < T_PEEK) ry = faceTo(REX0, V(-1.0, 0, 9));
			if (t >= T_RULE + 1.6 && t < S('P001')) ry = faceTo(REX0, V(-1.0, 0, 6.3));
			if (t >= S('P001') - 0.1 && t < T_POINT) ry = faceTo(REX0, PAKRT0);
			stand(rex, REX0, ry, t, 0.3);
			let f: Partial<Face> = { mouth: 'grin', open: 0.4 };
			if (t >= T_PEEK && t < T_PEEK + 2.0) {
				rex.head.rotation.y = 0.25 * Math.sin((t - T_PEEK) * 2);
				f = { mouth: 'o', open: 0.3, lookX: 0.4 };
			}
			if (t >= T_THROW && t < T_RULE) {
				throwArm(rex, cl((t - T_THROW - 0.1) / 0.8));
				f = { mouth: 'grin', open: 0.8 };
			}
			if (t >= T_TRAITOR && t < T_POINT) f = WORRY;
			if (t >= T_KAMU - 0.2) {
				f = SHOCK;
				rex.body.position.y += jolt(t, T_KAMU) * 0.08;
				point(rex, 0); // hands down
				rex.arms[1].rotation.x = -1.1 * seg(t, T_KAMU, T_KAMU + 0.3) * (1 - seg(t, T_WIG, T_WIG + 0.3));
				rex.arms[1].rotation.z = -0.5 * seg(t, T_KAMU, T_KAMU + 0.3) * (1 - seg(t, T_WIG, T_WIG + 0.3));
			}
			if (t >= T_SKIRT) f = { mouth: 'frown', browTilt: 0.3, brow: 1 };
			faceOf(rex, t, f);
			return;
		}
		if (t < T_CLIMB[0]) {
			walkTo(rex, REX0, CLIMB_A, t, T_WALK, T_CLIMB[0], 1.7);
			faceOf(rex, t, { mouth: 'flat', browTilt: 0.25 });
			return;
		}
		// over the wall: up, across the cap, down
		const k = cl((t - T_CLIMB[0]) / (T_CLIMB[1] - T_CLIMB[0]));
		const top = 2.6;
		let x = CLIMB_A.x, y = 0;
		if (k < 0.4) y = top * seg(k, 0, 0.4);
		else if (k < 0.6) {
			y = top;
			x = lerp(CLIMB_A.x, CLIMB_B.x, seg(k, 0.4, 0.6));
		} else {
			x = CLIMB_B.x;
			y = top * (1 - seg(k, 0.6, 1));
		}
		place(rex, V(x, y, CLIMB_A.z), Math.PI / 2);
		if (y > 0.01) F.air.add(rex);
		const climbArms = k < 0.6 ? 1 : 1 - seg(k, 0.6, 0.8);
		rex.arms[0].rotation.x = -(2.5 + Math.sin(t * 14) * 0.25) * climbArms;
		rex.arms[1].rotation.x = -(2.5 - Math.sin(t * 14) * 0.25) * climbArms;
		rex.legs[0].rotation.x = Math.sin(t * 14) * 0.5 * (k < 0.4 ? 1 : 0.3);
		rex.legs[1].rotation.x = -Math.sin(t * 14) * 0.5 * (k < 0.4 ? 1 : 0.3);
		faceOf(rex, t, { mouth: 'flat', browTilt: 0.3, brow: 1 });
	};

	const stageInside = (t: number) => {
		stageGirlsInside(t);
		// ---- Rexlox ----
		let rexAt = REX_G.clone();
		let rexRy = Math.PI / 2;
		let rf: Partial<Face> = { mouth: 'o', open: 0.6, pupil: 0.75, eyes: 'open' };
		if (t < T_IN + 0.6) {
			walkTo(rex, CLIMB_B, REX_G, t, T_IN - 0.05, T_IN + 0.6, 1.5);
		} else if (t < T_PHOTO) {
			if (t < T_LILY) rexRy = Math.PI / 2 + 0.5 * Math.sin((t - T_IN) * 0.9);
			else rexRy = Math.PI / 2 + (faceTo(REX_G, LILY_W) - Math.PI / 2) * seg(t, T_LILY + 0.6, T_LILY + 1.2);
			place(rex, rexAt, rexRy);
			breatheIdle(rex, t, 0.3);
		}
		if (t >= T_LILY) rf = { mouth: 'flat', pupil: 0.8 };
		if (t >= T_ROCKET + 0.3) rf = SHOCK;
		if (t >= S('R001') - 0.1 && t < T_POCKET) {
			rf = WORRY;
			// hands to the cheeks
			rex.arms[0].rotation.x = rex.arms[1].rotation.x = -2.4 * seg(t, S('R001') - 0.1, S('R001') + 0.2);
			rex.arms[0].rotation.z = 0.5 * seg(t, S('R001') - 0.1, S('R001') + 0.2);
			rex.arms[1].rotation.z = -0.5 * seg(t, S('R001') - 0.1, S('R001') + 0.2);
		}
		if (t >= T_POCKET && t < T_INHALE) {
			shake(rex, t, seg(t, T_POCKET, T_POCKET + 0.2));
			rex.head.rotation.x += 0.3 * seg(t, T_POCKET, T_POCKET + 0.3);
			rf = { mouth: 'frown', browTilt: 0.3, lookY: 0.5 };
		}
		if (t >= T_INHALE - 0.3 && t < T_BURP + 1.6) {
			const o = burpPose(rex, t, T_BURP);
			rf = o > 0 ? { mouth: 'yell', open: 1, eyes: 'smile' } : { mouth: 'o', open: 0.2 };
			rex.arms[0].rotation.z = 0.25 * seg(t, T_INHALE - 0.3, T_INHALE);
			rex.arms[1].rotation.z = -0.25 * seg(t, T_INHALE - 0.3, T_INHALE);
		}
		if (t >= T_BURP + 1.6 && t < T_STARE) rf = { mouth: 'grin', open: 0.5, eyes: 'smile' };
		if (t >= T_STARE && t < T_PLEAD) {
			rf = { ...WORRY, sweat: 1 };
			rex.body.position.y += jolt(t, T_STARE + 0.4) * 0.06;
		}
		if (t >= T_PLEAD && t < T_PHOTO) {
			handsUp(rex, seg(t, T_PLEAD, T_PLEAD + 0.3));
			rf = { mouth: 'o', open: 0.5, browTilt: 0.4, brow: 1 };
		}
		if (t >= T_PHOTO) {
			if (t < T_PHOTO + 1.9) walkTo(rex, REX_G, REX_P, t, T_PHOTO + 0.1, T_PHOTO + 1.9, 2.0);
			else {
				let ry = Math.PI; // facing the board
				if (t >= T_NENEK + 0.2) ry = faceTo(REX_P, NEN_P);
				if (t >= T_SULK + 0.5) ry = faceTo(REX_P, LILY_P);
				if (t >= T_LAUGH + 0.3) ry = faceTo(REX_P, NEN_P.clone().lerp(KAK_P, 0.5));
				place(rex, REX_P, ry);
				breatheIdle(rex, t, 0.3);
			}
			rf = t >= T_NENEK + 0.2 && t < T_LAUGH ? SHOCK : t >= T_LAUGH + 0.6 ? HAPPY : { mouth: 'o', open: 0.4, pupil: 0.8 };
		}
		faceOf(rex, t, rf);
		// wig + skirt (the wig slips off when the girls stare)
		if (t >= T_WIGOFF && t < T_PHOTO) {
			if (wig.parent !== scene) scene.add(wig);
			const k = seg(t, T_WIGOFF, T_WIGOFF + 0.45);
			const from = headOf(rex).add(V(0, -0.25, 0));
			const to = REX_G.clone().add(V(0, 0.15, 0.9));
			wig.position.copy(from).lerp(to, k);
			wig.position.y += Math.sin(Math.PI * k) * 0.3;
			wig.rotation.set(0.9 * k, 0, 1.2 * k);
			wig.scale.setScalar(1.12);
		}
		// ---- Lily ----
		if (t < T_LILY) hide(lily);
		else if (t < T_PHOTO) {
			const arrive = T_LILY + 1.25;
			if (t < arrive) walkTo(lily, LILY_FROM, LILY_W, t, T_LILY, arrive, 1.9);
			else {
				const rw = faceTo(LILY_FROM, LILY_W);
				const r0 = rw + (faceTo(LILY_W, REX_G) - rw) * seg(t, arrive, arrive + 0.45);
				let ry = r0;
				if (t >= T_ROCKET && t < T_ROCKET + 1.6) ry = r0 + (faceTo(LILY_W, ROCKET) - r0) * seg(t, T_ROCKET, T_ROCKET + 0.35) * (1 - seg(t, T_ROCKET + 1.25, T_ROCKET + 1.6));
				place(lily, LILY_W, ry);
				breatheIdle(lily, t, 1.2);
			}
			let lf: Partial<Face> = { mouth: 'smile', browTilt: -0.2 };
			if (t >= arrive && t < T_WHISPER) armsCrossed(lily, seg(t, arrive, arrive + 0.3) * (1 - seg(t, T_WHISPER - 0.3, T_WHISPER)));
			if (t >= T_WHISPER && t < S('R001')) {
				// whisper: hand at the mouth, leaning in
				const k = seg(t, T_WHISPER, T_WHISPER + 0.3) * (1 - seg(t, E('N007') - 0.2, E('N007') + 0.1));
				lily.arms[0].rotation.x = -2.1 * k;
				lily.arms[0].rotation.z = -0.2 * k;
				lily.body.rotation.z = 0.0;
				lily.body.rotation.x = 0.08 * k;
				lily.head.rotation.z = -0.12 * k;
				lf = { mouth: 'grin', open: 0.4 + 0.3 * Math.abs(Math.sin(t * 11)), browTilt: -0.25 };
				if (t >= T_ROCKET && t < T_ROCKET + 1.6) point(lily, seg(t, T_ROCKET + 0.3, T_ROCKET + 0.5) * (1 - seg(t, T_ROCKET + 1.2, T_ROCKET + 1.5)), t);
			}
			if (t >= T_BURP + 0.05 && t < T_STARE) {
				lily.body.rotation.x = -0.12 * seg(t, T_BURP, T_BURP + 0.2);
				lf = SHOCK;
			}
			if (t >= T_STARE && t < T_PLEAD + 1.6) {
				armsCrossed(lily, seg(t, T_STARE, T_STARE + 0.3));
				lf = ANGRY;
			}
			if (t >= T_PLEAD + 1.6) lf = { mouth: 'smile', browTilt: 0.15 };
			faceOf(lily, t, lf);
		} else {
			if (t < T_PHOTO + 1.9) walkTo(lily, LILY_W, LILY_P, t, T_PHOTO, T_PHOTO + 1.8, 2.0);
			else {
				let ry = Math.PI + (faceTo(LILY_P, REX_P) + 2 * Math.PI - Math.PI) * seg(t, T_PHOTO + 2.6, T_PHOTO + 3.0);
				if (t >= T_NENEK + 0.3) ry = faceTo(LILY_P, KAK_P);
				if (t >= T_SULK + 0.5) ry = faceTo(LILY_P, REX_P);
				if (t >= T_LAUGH + 0.3) ry = faceTo(LILY_P, NEN_P.clone().lerp(KAK_P, 0.5));
				place(lily, LILY_P, ry);
				breatheIdle(lily, t, 1.2);
				if (t < T_NENEK) point(lily, seg(t, T_PHOTO + 2.0, T_PHOTO + 2.3) * (1 - seg(t, T_NENEK - 0.4, T_NENEK)), t);
			}
			faceOf(lily, t, t >= T_LAUGH + 0.6 ? HAPPY : t >= T_SULK ? { mouth: 'flat', browTilt: 0.2 } : { mouth: 'smile', open: 0.3 });
		}
		// ---- Nenek and Lily's grandpa ----
		if (t >= T_NENEK) {
			nenek.root.visible = kakek.root.visible = true;
			const arrive = T_NENEK + 1.0;
			if (t < arrive) {
				walkTo(nenek, NEN_FROM, NEN_P, t, T_NENEK, arrive, 1.4);
				walkTo(kakek, KAK_FROM, KAK_P, t, T_NENEK + 0.1, arrive + 0.1, 1.4);
			} else {
				const sulk = seg(t, T_SULK, T_SULK + 0.4) * (1 - seg(t, T_LAUGH + 1.6, T_LAUGH + 2.0));
				const tn = seg(t, arrive, arrive + 0.4);
				const wn = faceTo(NEN_FROM, NEN_P), wk = faceTo(KAK_FROM, KAK_P);
				place(nenek, NEN_P, wn + (faceTo(NEN_P, KAK_P) - wn) * tn + 1.2 * sulk);
				place(kakek, KAK_P, wk + (faceTo(KAK_P, NEN_P) - wk) * seg(t, arrive + 0.1, arrive + 0.5) - 1.2 * sulk);
				breatheIdle(nenek, t, 2);
				breatheIdle(kakek, t, 2.7);
				armsCrossed(nenek, sulk);
				armsCrossed(kakek, sulk);
			}
			let nf: Partial<Face> = { mouth: 'smile' };
			let kf: Partial<Face> = { mouth: 'smile' };
			if (t >= T_SULK) {
				nf = { mouth: 'frown', browTilt: -0.2 };
				kf = { mouth: 'frown', browTilt: -0.2 };
			}
			if (t >= T_LAUGH) {
				// embarrassed laugh: hand to the cheek, little bobs
				const k = seg(t, T_LAUGH + 0.4, T_LAUGH + 0.8);
				nenek.arms[1].rotation.x = -2.3 * k;
				nenek.arms[1].rotation.z = 0.45 * k;
				nenek.body.position.y += Math.abs(Math.sin(t * 8)) * 0.025 * k;
				nf = { mouth: 'grin', open: 0.6, eyes: 'smile', browTilt: 0.3 };
				if (t >= T_LAUGH + 2.2) kf = { mouth: 'grin', open: 0.5, eyes: 'smile' };
			}
			faceOf(nenek, t, nf);
			faceOf(kakek, t, kf);
		} else hide(nenek, kakek);
		// effects: burp rings travel over the wall
		rings.forEach((r, i) => {
			const k = cl((t - T_BURP - i * 0.12) / 1.2);
			const m = r.material as THREE.SpriteMaterial;
			m.opacity = k > 0 && k < 1 ? 0.75 * (1 - k) : 0;
			r.visible = m.opacity > 0;
			const from = headOf(rex);
			r.position.copy(from).lerp(V(-6, 3.4, 1.0), k);
			r.scale.setScalar(0.6 + k * 3.5);
		});
	};

	const byName = (n: string) => ({ nenek, rex, lily, kakek, pakrt })[n as 'rex'];
	const stageEnding = (t: number) => {
		// rocket launch: up, then an arc to the south over the party yard, burst
		const lk = seg(t, T_LAUNCH, T_BOOM);
		const rk = set.rocket.g;
		rk.position.set(ROCKET.x - 10 * lk * lk * lk, 0.3 + 30 * lk * lk, ROCKET.z + 26 * lk * lk * lk);
		rk.rotation.set(0.9 * lk * lk, 0, 0.35 * lk * lk);
		rk.visible = t < T_BOOM;
		set.rocket.flame.visible = t >= T_LAUNCH && t < T_BOOM;
		set.rocket.flame.scale.setScalar(0.9 + Math.sin(t * 40) * 0.1);
		fw.forEach((f, i) => f.update(cl((t - T_BOOM - i * 0.35) / 2.2)));
		set.party.visible = t >= T_DANCE;
		const people = [...boys, ...girls];
		if (t < T_DANCE) {
			const up = (a: Actor) => (a.head.rotation.x = -0.25 - 0.35 * seg(t, T_LAUNCH + 0.8, T_BOOM));
			people.forEach((a, i) => {
				const p = WATCH_BACK[i];
				stand(a, p, Math.sin(i * 1.9) * 0.25, t, i);
				up(a);
				if (t >= T_BOOM) cheer(a, t, seg(t, T_BOOM + 0.1, T_BOOM + 0.4), i);
				faceOf(a, t, t >= T_BOOM ? HAPPY : { mouth: 'o', open: 0.6, pupil: 0.8, lookY: -0.4 });
			});
			WATCH_FRONT.forEach(([n, p], i) => {
				const a = byName(n);
				stand(a, p, 0, t, i * 2);
				up(a);
				if (t >= T_BOOM && a !== nenek && a !== kakek) cheer(a, t, seg(t, T_BOOM + 0.1, T_BOOM + 0.4), i + 3);
				faceOf(a, t, t >= T_BOOM ? HAPPY : { mouth: 'o', open: 0.6, lookY: -0.4 });
			});
			return;
		}
		if (t < T_FINAL) {
			const eating = t >= T_EAT;
			if (!eating) {
				// the dance: face to face, holding hands, swaying (the others clap)
				const sw = Math.sin((t - T_DANCE) * 3.0) * 0.25;
				const pn = DANCE.clone().add(V(sw, 0, -0.8));
				const pk = DANCE.clone().add(V(sw, 0, 0.8));
				place(nenek, pn, 0);
				place(kakek, pk, Math.PI);
				for (const a of [nenek, kakek]) {
					a.arms[0].rotation.x = a.arms[1].rotation.x = -1.25;
					a.body.position.y += Math.abs(Math.sin(t * 6.0)) * 0.04;
					a.body.rotation.z = Math.sin(t * 3.0) * 0.06;
					a.legs[0].rotation.x = Math.sin(t * 6.0) * 0.25;
					a.legs[1].rotation.x = -Math.sin(t * 6.0) * 0.25;
				}
				F.contacts.push([nenek, kakek]);
			} else {
				place(nenek, V(-5.6, 0, 10.0), Math.PI / 2);
				place(kakek, V(5.6, 0, 10.0), -Math.PI / 2);
				breatheIdle(nenek, t, 1);
				breatheIdle(kakek, t, 2);
			}
			faceOf(nenek, t, { mouth: 'grin', open: 0.5, eyes: 'smile' });
			faceOf(kakek, t, { mouth: 'grin', open: 0.5, eyes: 'smile' });
			const row1 = [boys[1], rex, lily, girls[2]];
			const rest = [boys[0], boys[2], boys[3], boys[4], boys[5], girls[0], girls[1], girls[3], girls[4], girls[5], girls[6]];
			const restSpots = [...ROW2, ...ROW3];
			row1.forEach((a, i) => {
				stand(a, ROW1[i], Math.PI, t, i);
				if (!eating) {
					a.arms[0].rotation.x = a.arms[1].rotation.x = -1.2;
					a.arms[0].rotation.z = -0.25 - Math.abs(Math.sin(t * 9 + i)) * 0.15;
					a.arms[1].rotation.z = 0.25 + Math.abs(Math.sin(t * 9 + i)) * 0.15;
				} else a.arms[1].rotation.x = -(1.6 + Math.abs(Math.sin(t * 3.2 + i)) * 0.6);
				faceOf(a, t, HAPPY);
			});
			rest.forEach((a, i) => {
				stand(a, restSpots[i], Math.PI + Math.sin(i * 2.1) * 0.15, t, i + 4);
				if (!eating) cheer(a, t, 1, i);
				faceOf(a, t, HAPPY);
			});
			stand(pakrt, V(-7.6, 0, 12.4), Math.PI * 0.85, t, 1);
			faceOf(pakrt, t, HAPPY);
			if (eating) slices.slice(0, 4).forEach((s) => (s.visible = true));
			return;
		}
		// final: everyone waves at the camera (comments panel above)
		FIN_FRONT.forEach(([n, p], i) => {
			const a = byName(n);
			stand(a, p, 0, t, i);
			waveCam(a, t, seg(t, T_FINAL, T_FINAL + 0.3), i);
			faceOf(a, t, HAPPY);
		});
		people.forEach((a, i) => {
			stand(a, FIN_BACK[i], 0, t, i);
			if (i % 2) cheer(a, t, 1, i);
			else waveCam(a, t, 1, i);
			faceOf(a, t, HAPPY);
		});
	};

	const stageAll = (t: number) => {
		for (const a of all) reset(a);
		for (const p of props) p.visible = false;
		set.rocket.g.visible = true;
		set.rocket.g.position.copy(ROCKET).setY(0.3);
		set.rocket.flame.visible = false;
		set.party.visible = false;
		for (const f of fw) f.update(0);
		for (const b of balloons) b.visible = false;
		for (const s of slimes) s.visible = false;
		for (const r of rings) r.visible = false;
		splat.visible = false;
		wigOn();
		const disguised = t >= T_WIG && t < T_PHOTO;
		wig.visible = disguised;
		skirt.visible = t >= T_SKIRT && t < T_PHOTO;
		if (t >= T_WIG && t < T_WIG + 0.5) {
			// the wig comes down onto the head
			wig.position.y += (1 - seg(t, T_WIG, T_WIG + 0.45)) * 1.2;
		}
		if (t >= T_SKIRT && t < T_SKIRT + 0.35) skirt.scale.setScalar(Math.max(0.01, seg(t, T_SKIRT, T_SKIRT + 0.3)));
		else skirt.scale.setScalar(1);
		F.held.add(wig).add(skirt);
		for (const s of slices) F.held.add(s);
		if (t >= T_FRI) {
			stageEnding(t);
			return;
		}
		hide(nenek, kakek);
		if (t < T_IN) {
			hide(lily);
			stageBoys(t);
			stageGirlsOutside(t);
			if (t >= 5.09 && t < S('N003')) hide(...girls);
			stageRexBoys(t);
			// balloons over the wall, slime back
			balloons.forEach((b, i) => {
				const a = BOYS0[[0, 2, 4, 0, 2][i]].clone().add(V(0.4, 2.3, 0));
				const z = [-1.2, 1.2, -3.6, 2.4, -0.2][i];
				arc(b, a, V(3.6 + (i % 3) * 1.1, 0.4, z), 3.4, cl((t - T_THROW - i * 0.18) / 0.9));
			});
			slimes.forEach((s, i) => {
				const a = GIRLS0[[0, 1, 4, 0, 1][i]].clone().add(V(-0.4, 1.8, 0));
				arc(s, a, i === 0 ? BOYS0[0].clone().add(V(0, 3.0, 0)) : V(-3.4 - (i % 3) * 1.3, 0.3, [-1, 1.5, -3, 2.4, 0][i]), 3.0, cl((t - T_SHOOT - i * 0.15) / 0.95));
			});
			return;
		}
		// inside the girls' school: the boys stay home (seen when they burp back)
		stageBoys(t);
		hide(...boys.filter(() => false));
		stageInside(t);
		if (t >= T_PHOTO && t < T_FRI) {
			hide(...girls);
			hide(...boys);
			hide(pakrt);
		}
	};

	// ---------- shots ----------
	const B = 'boys', G = 'girls';
	/** featured people of the last shot (visual-check judges their faces) */
	const feat = (...as: Actor[]) => featMap.set(K.shots.length - 1, as);
	const tele = (pos: THREE.Vector3, look: THREE.Vector3, fov: number): Cam => fixed(pos, look, fov, 0.0012);
	// --- N001 hook ---
	shot(0.0, B, (_t, u) => fixed(mv(V(0.5, 16, 24), V(0.4, 13.5, 20.5), u), V(0, 1.5, -3), 48, 0.001));
	feat();
	shot(1.25, B, (_t, u) => fixed(mv(V(-0.7, 4.8, -7.8), V(-0.8, 4.6, -7.2), u), V(-4.6, 1.6, 0.6), 44, 0.002));
	feat();
	shot(2.45, G, (_t, u) => fixed(mv(V(0.9, 4.8, -8.6), V(1.0, 4.6, -8.0), u), V(4.4, 1.6, 0.6), 44, 0.002));
	feat();
	shot(3.2, B, (_t, u) => drift(faceCam(rex, 2.6, -0.35, 0.1, 40, -0.05), u, 0.08));
	feat(rex);
	shot(4.15, B, (_t, u) => fixed(mv(V(0.0, 11.5, 11.0), V(0.0, 11.8, 10.2), u), V(0, 1.0, -1.0), 50, 0.001));
	feat();
	// --- N002 stinky, burps, the secret school ---
	shot(5.1, B, (_t, u) => drift(faceCam(boys[1], 2.6, 0.4, 0.15, 40, -0.05), u, 0.08));
	feat(boys[1]);
	shot(6.25, B, (_t, u) => fixed(mv(V(-11.2, 1.9, -1.4), V(-11.5, 1.9, -1.7), u), V(-14.8, 0.9, -5.6), 42, 0.006));
	feat();
	shot(7.4, B, (_t, u) => drift(faceCam(boys[3], 2.6, 0.9, 0.15, 40, -0.05), u, 0.06));
	feat(boys[3]);
	shot(T_BURP1 - 0.35, B, (_t, u) => fixed(mv(V(-0.6, 2.6, 12.6), V(-0.8, 2.6, 12.2), u), V(-5.8, 2.0, 4.9), 40, 0.003));
	feat(boys[1], boys[3]);
	shot(T_PEEK, B, (_t, u) => drift(faceCam(rex, 2.6, 0.4, 0.15, 40, -0.05), u, 0.08));
	feat(rex);
	shot(10.5, B, (_t, u) => fixed(mv(V(-2.2, 1.2, 1.8), V(-1.8, 1.35, 1.6), u), V(6, 5.6, -8), 44, 0.002));
	feat();
	// --- N003 the war ---
	shot(11.79, B, (_t, u) => fixed(mv(V(-1.5, 3.6, 15.0), V(-1.0, 3.6, 14.2), u), V(-4.0, 1.4, 0), 44, 0.002));
	feat();
	shot(12.75, B, (_t, u) => fixed(mv(V(-10.5, 4.2, 5.5), V(-10.0, 4.1, 5.0), u), V(-3.2, 1.6, -0.2), 44, 0.002));
	feat();
	shot(T_THROW, B, (_t, u) => fixed(mv(V(0, 3.0, 15.0), V(0, 3.3, 14.0), u), V(0, 3.0, -1), 46, 0.002));
	feat();
	shot(14.4, G, (_t, u) => drift(faceCam(girls[1], 2.6, 0.5, 0.1, 40, -0.05), u, 0.06));
	feat(girls[1]);
	shot(T_SHOOT, G, (_t, u) => fixed(mv(V(1.0, 3.2, 14.5), V(0.4, 3.4, 13.8), u), V(0, 2.4, -1), 46, 0.002));
	feat();
	shot(15.75, B, (_t, u) => drift(faceCam(boys[0], 2.6, -0.7, 0.3, 40, 0.15), u, 0.06));
	feat(boys[0]);
	// --- N004 the one rule ---
	shot(T_RULE, B, (_t, u) => fixed(mv(V(-3.5, 2.4, 13.5), V(-3.0, 2.4, 12.8), u), V(0, 1.6, 6.0), 42, 0.002));
	feat();
	shot(18.1, B, (_t, u) => fixed(mv(V(0, 2.2, 16.0), V(0, 2.2, 15.4), u), V(0, 2.0, 6.3), 40, 0.003));
	feat(boys[1], girls[3]);
	shot(19.1, B, (_t, u) => fixed(mv(V(-7.5, 3.6, 10.5), V(-7.1, 3.5, 10.0), u), V(-4.2, 1.6, 1.2), 44, 0.002));
	feat();
	shot(T_TRAITOR, G, (_t, u) => fixed(mv(V(9.5, 3.4, 10.0), V(9.1, 3.3, 9.5), u), V(3.4, 1.6, 1.0), 44, 0.002));
	feat();
	// --- P001 ---
	shot(S('P001') - 0.05, B, (_t, u) => fixed(mv(V(-6.4, 2.0, 1.4), V(-6.7, 2.0, 1.3), u), headOf(pakrt).add(V(0, -0.15, 0)), 40, 0.004));
	feat(pakrt);
	shot(21.85, B, (_t, u) => fixed(mv(V(-7.0, 1.0, 2.0), V(-7.2, 1.0, 1.9), u), headOf(pakrt).add(V(0, 0.1, 0)), 46, 0.004));
	feat(pakrt);
	// --- N005 you ---
	shot(22.6, B, (_t, u) => fixed(mv(V(-10.0, 4.4, 9.5), V(-9.6, 4.2, 9.0), u), V(-5.0, 1.3, 0.8), 46, 0.002));
	feat();
	shot(T_POINT, B, (_t, u) => fixed(mv(V(-0.7, 4.8, 4.6), V(-0.8, 4.7, 4.2), u), V(-4.8, 1.3, 0.6), 46, 0.002));
	feat(rex);
	shot(T_KAMU, B, (_t, u) => drift(faceCam(rex, 2.4, 0.0, 0.1, 40, -0.05), u, 0.14));
	feat(rex);
	shot(T_WIG, B, (_t, u) => drift(faceCam(rex, 2.0, 0.35, 0.3, 36, 0.05, 0.006, 3.4), u, 0.05));
	feat(rex);
	shot(T_SKIRT, B, (_t, u) => fixed(mv(V(-0.6, 1.6, 5.6), V(-0.7, 1.6, 5.2), u), headOf(rex).add(V(0, -1.0, 0)), 46, 0.003));
	feat(rex);
	shot(26.8, B, (_t, u) => fixed(mv(V(-0.5, 2.0, 6.4), V(-0.5, 2.0, 6.1), u), headOf(rex).add(V(0, -0.6, 0)), 44, 0.002));
	feat(rex);
	shot(27.55, B, (_t, u) => fixed(mv(V(-0.3, 3.0, 9.4), V(-0.3, 3.1, 9.0), u), V(0, 3.0, 1.0), 44, 0.002));
	feat(rex);
	// --- N006 inside ---
	shot(T_IN, G, (_t, u) => fixed(mv(V(2.6, 2.8, 9.0), V(2.5, 2.8, 8.6), u), V(1.6, 1.6, 0.8), 46, 0.002));
	feat(rex);
	shot(29.4, G, (_t, u) => fixed(mv(V(6.0, 2.8, -4.4), V(6.2, 2.7, -4.1), u), FOUNTAIN.clone().setY(1.4), 40, 0.004));
	feat();
	shot(30.35, G, (_t, u) => drift(faceCam(rex, 2.4, 0.4, 0.1, 40, -0.05), u, 0.08));
	feat(rex);
	shot(31.05, G, (_t, u) => fixed(mv(V(13.0, 3.4, 8.4), V(13.0, 3.2, 7.9), u), V(13.0, 0.5, 3.4), 42, 0.003));
	feat();
	shot(T_LILY, G, (_t, u) => fixed(mv(V(2.0, 2.6, 7.4), V(2.0, 2.6, 7.1), u), headOf(lily).add(V(0, -0.4, 0)), 44, 0.002));
	feat(lily);
	shot(33.15, G, (_t, u) => fixed(mv(V(1.0, 2.2, 6.6), V(1.1, 2.2, 6.3), u), headOf(lily).add(V(0, -0.1, 0)), 40, 0.003));
	feat(lily);
	// --- N007 the secret ---
	shot(T_WHISPER, G, (_t, u) => drift(pairCam(rex, lily, 9.5, -1, 0.4, 42), u, 0.03));
	feat(rex, lily);
	shot(35.4, G, (_t, u) => drift(faceCam(lily, 2.2, -0.7, 0.05, 38, -0.05), u, 0.06));
	feat(lily);
	shot(T_ROCKET, G, (_t, u) => fixed(mv(V(10.6, 1.0, 1.6), V(10.7, 1.1, 1.2), u), ROCKET.clone().setY(lerp(1.5, 5.2, u)), 46, 0.002));
	feat();
	shot(37.3, G, (_t, u) => drift(faceCam(rex, 2.2, -0.9, 0.1, 38, -0.05), u, 0.1));
	feat(rex);
	shot(38.1, G, (_t, u) => fixed(mv(V(11.6, 0.7, -0.6), V(11.8, 0.7, -0.9), u), ROCKET.clone().setY(4.6), 48, 0.002));
	feat();
	// --- R001 ---
	shot(S('R001') - 0.05, G, (_t, u) => drift(faceCam(rex, 2.2, -1.0, 0.05, 38, -0.05), u, 0.1));
	feat(rex);
	shot(40.05, G, (_t, u) => drift(pairCam(lily, rex, 8.5, 1, 0.3, 42), u, 0.03));
	feat(rex, lily);
	// --- N008 the burp ---
	shot(T_POCKET, G, (_t, u) => drift(faceCam(rex, 2.4, -0.8, 0.15, 40, 0.0), u, 0.06));
	feat(rex);
	shot(T_INHALE - 0.1, G, (_t, u) => drift(faceCam(rex, 2.8, -1.0, -0.2, 40, 0.1), u, 0.05));
	feat(rex);
	shot(T_BURP + 0.4, G, (t, u) => {
		const c = drift(faceCam(rex, 2.6, -0.75, 0.1, 42, -0.05), u, 0.04);
		const sh = Math.max(0, 1 - (t - T_BURP - 0.4) / 0.6) * 0.05;
		c.pos.add(V(Math.sin(t * 50) * sh, Math.cos(t * 43) * sh, 0));
		return c;
	});
	feat(rex);
	shot(44.25, B, (_t, u) => fixed(mv(V(-1.2, 4.8, 11.0), V(-1.8, 4.6, 10.5), u), V(-4.0, 2.6, 0.8), 46, 0.002));
	feat();
	shot(T_BACK, B, (_t, u) => drift(faceCam(boys[1], 2.6, -0.6, 0.1, 40, -0.05), u, 0.06));
	feat(boys[1]);
	shot(46.35, B, (_t, u) => fixed(mv(V(-0.7, 3.0, 6.8), V(-0.8, 3.0, 6.4), u), V(-4.8, 1.8, 0.8), 44, 0.002));
	feat();
	shot(47.2, B, (_t, u) => fixed(mv(V(-8.2, 1.5, -2.8), V(-8.4, 1.5, -2.5), u), headOf(pakrt).add(V(0, -0.1, 0)), 42, 0.004));
	feat(pakrt);
	shot(T_PIZZA + 0.05, B, (_t, u) => fixed(mv(V(-1.0, 3.0, 11.5), V(-1.4, 3.1, 10.9), u), V(-4.6, 1.8, 0), 46, 0.002));
	feat();
	// --- N009 caught ---
	shot(T_STARE, G, (_t, u) => fixed(mv(V(9.5, 3.6, 9.5), V(9.1, 3.5, 8.9), u), V(3.0, 1.4, 1.4), 46, 0.002));
	feat();
	shot(50.15, G, (_t, u) => drift(faceCam(lily, 2.2, -0.7, 0.05, 38, -0.05), u, 0.1));
	feat(lily);
	shot(51.1, G, (_t, u) => fixed(mv(V(2.2, 1.6, -2.0), V(2.4, 1.6, -2.2), u), V(6.4, 1.9, 3.0), 44, 0.003));
	feat();
	shot(51.95, G, (_t, u) => drift(faceCam(rex, 2.2, -0.9, 0.05, 38, -0.05), u, 0.1));
	feat(rex);
	shot(T_WIGOFF + 0.2, G, (_t, u) => fixed(mv(V(5.2, 1.8, -1.6), V(5.0, 1.75, -1.5), u), headOf(rex).add(V(0, -0.7, 0.4)), 44, 0.003));
	feat(rex);
	// --- R002 ---
	shot(T_PLEAD, G, (_t, u) => drift(faceCam(rex, 2.2, -0.9, 0.05, 38, -0.05), u, 0.08));
	feat(rex);
	shot(54.6, G, (_t, u) => drift(pairCam(rex, lily, 9.5, -1, 0.3, 42), u, 0.03));
	feat(rex, lily);
	shot(55.35, G, (_t, u) => drift(faceCam(lily, 2.2, -1.1, 0.05, 38, -0.05), u, 0.08));
	feat(lily);
	// --- N010 the old photo ---
	shot(T_PHOTO, G, (_t, u) => fixed(mv(V(7.6, 3.0, -6.4), V(7.4, 3.0, -6.0), u), V(3.0, 1.4, -1.6), 46, 0.002));
	feat();
	shot(57.6, G, (_t, u) => fixed(mv(V(3.1, 2.8, 2.4), V(3.1, 2.7, 1.8), u), V(3.0, 1.9, -5.4), 42, 0.002));
	feat();
	shot(58.55, G, (_t, u) => insertAt(BOARD, V(0, 0.05, 2.0), u, 38));
	feat();
	shot(59.55, G, (_t, u) => drift(faceCam(lily, 2.2, 1.0, 0.05, 38, -0.05), u, 0.08));
	feat(lily);
	shot(60.45, G, (_t, u) => insertAt(BOARD.clone().add(V(-0.3, 0, 0)), V(0.3, 0.1, 1.5), u, 34));
	feat();
	shot(T_NENEK + 0.3, G, (_t, u) => fixed(mv(V(3.4, 2.4, 1.8), V(3.5, 2.4, 1.5), u), headOf(nenek).add(V(0, -0.3, 0)), 44, 0.003));
	feat(nenek);
	shot(62.2, G, (_t, u) => drift(faceCam(nenek, 2.2, 0.7, 0.05, 38, -0.05), u, 0.06));
	feat(nenek);
	shot(63.0, G, (_t, u) => drift(faceCam(kakek, 2.2, 0.5, 0.05, 38, -0.05), u, 0.06));
	feat(kakek);
	shot(63.85, G, (_t, u) => fixed(mv(V(3.5, 3.0, 9.5), V(3.5, 3.0, 9.0), u), V(3.5, 1.6, -3.0), 50, 0.002));
	feat();
	// --- E001 ---
	shot(T_LAUGH, G, (_t, u) => drift(faceCam(nenek, 2.2, 0.0, 0.05, 38, -0.05), u, 0.08));
	feat(nenek);
	shot(65.9, G, (_t, u) => fixed(mv(V(3.5, 3.0, 9.2), V(3.5, 3.0, 8.7), u), V(3.5, 1.6, -3.0), 50, 0.002));
	feat();
	shot(66.9, G, (_t, u) => drift(faceCam(nenek, 2.0, 0.7, 0.05, 36, -0.05), u, 0.08));
	feat(nenek);
	shot(67.95, G, (_t, u) => drift(faceCam(kakek, 2.2, -0.6, 0.05, 38, -0.05), u, 0.08));
	feat(kakek);
	shot(68.9, G, (_t, u) => drift(pairCam(rex, lily, 9.0, 1, 0.3, 42), u, 0.03));
	feat(rex, lily);
	// --- N011 Friday ---
	shot(T_FRI, G, (_t, u) => fixed(mv(V(6.0, 1.2, 4.0), V(6.3, 1.2, 3.6), u), ROCKET.clone().setY(3.0), 44, 0.002));
	feat();
	shot(T_LAUNCH, G, (_t, u) => fixed(mv(V(8.0, 0.6, 2.0), V(8.1, 0.6, 1.8), u), set.rocket.g.position.clone().add(V(0, 2.6, 0)), 50, 0.001));
	feat();
	shot(71.85, G, (_t, u) => tele(V(18, 1.2, -4), set.rocket.g.position.clone().add(V(0, 2.6, 0)), lerp(40, 46, u)));
	feat();
	shot(72.6, G, (_t, u) => fixed(mv(V(0, 2.0, 21.0), V(0, 2.0, 20.5), u), V(0, 2.6, 12.6), 46, 0.002));
	feat(rex, lily);
	shot(T_BOOM, G, (_t, u) => fixed(mv(V(0, 1.6, 5.6), V(0, 1.6, 5.3), u), V(2, 26, 22), 56, 0.0008));
	feat();
	shot(74.25, G, (_t, u) => fixed(mv(V(7.6, 2.4, 6.6), V(7.2, 2.4, 6.7), u), V(0, 1.8, 7.0), 44, 0.003));
	feat(nenek, kakek);
	shot(75.2, G, (_t, u) => fixed(mv(V(-7.6, 2.0, 7.6), V(-7.2, 2.0, 7.5), u), V(0, 1.9, 7.0), 44, 0.003));
	feat(nenek, kakek);
	shot(T_EAT - 0.85, G, (_t, u) => fixed(mv(V(6.5, 4.6, 4.5), V(6.1, 4.4, 4.9), u), V(0, 1.2, 12.0), 46, 0.0015));
	feat();
	shot(T_EAT, G, (_t, u) => drift(faceCam(rex, 2.2, 0.0, 0.1, 38, -0.05), u, 0.06));
	feat(rex);
	// --- N012 final + comments panel ---
	shot(T_FINAL, G, (_t, u) => fixed(mv(V(0, 1.9, 31.8), V(0, 1.9, 31.2), u), V(0, 2.6, 14), 44, 0.0015));
	feat(rex, lily);
	shot(79.65, G, (_t, u) => fixed(mv(V(0, 1.55, 23.9), V(0, 1.55, 23.6), u), V(0, 3.1, 15.6), 44, 0.003));
	feat(rex, lily);
	shot(80.85, G, (_t, u) => fixed(mv(V(0.6, 1.9, 31.0), V(0.6, 1.9, 30.4), u), V(0.2, 2.6, 14), 46, 0.002));
	feat(rex, lily);

	// ---------- per-frame apply ----------
	const apply = (t: number): FrameInfo => {
		const { id, sh, u } = K.shotAt(t, DURATION);
		story.clear();
		for (const a of featMap.get(id) ?? DEFAULT_FEAT) story.add(a);
		F = { cam: null as unknown as Cam, shot: id, set: sh.set, warm: 0, contacts: [], air: new Set(), held: new Set(), flash: 0 };
		set.update(t);
		stageAll(t);
		scene.updateMatrixWorld(true);
		F.cam = sh.cam(t, u);
		return F;
	};
	return { apply, shots: K.shots, all, story, counters, scene, L, props, named: { rex, pakrt, lily, nenek, kakek } };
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

