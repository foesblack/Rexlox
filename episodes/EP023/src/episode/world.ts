/**
 * EP023 "Di Dunia Ini, BEGADANG Bikin Kamu TUA" — direction (3D style).
 * Script LOCKED (naskah.txt), narration eleven_v4. All timing from src/data/utterances.json.
 *
 * Every hour awake adds a year, every hour asleep takes one away. The town goes to bed at
 * seven; Ayah naps so much he is six now, and you hold his hand across the street. Adik
 * skipped sleep for three days: she is a granny with her pink bow, glasses and a cane.
 * Ibu: you fix it. You read the most boring book: Ayah falls asleep and becomes a baby.
 * Three a.m.: Adik walks with her cane to your blanket fort ("DILARANG ANAK KECIL"). She
 * stayed up so she could play with you. You change the sign, she sleeps on your arm and
 * slowly grows small again.
 */
import * as THREE from 'three';
import { buildZzz } from '../three/bedroom';
import { buildBook } from '../three/kota';
import { daylight } from '../three/light';
import { buildPost } from '../three/post';
import { FORT, buildBench, buildBow, buildCane, buildClock, buildFort, buildSign, hairOf } from '../three/props';
import { type Actor, type Face, SPECS, type Spec, buildR6, breathe, heartTex } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { buildHome, buildTown } from '../three/sets';
import { dressHome, dressTown } from '../three/dressing';
import { type Cam, E, type FrameInfo, HAPPY, SAD, SHOCK, S, V, W, WORRY, createKit, faceTo, seg } from './kit';

export type { Cam, FrameInfo };

/** = narasi.mp3 length (47.78 s) */
export const DURATION = 47.75;
export const FLASHES: number[] = [];
export const FLASH_AT = -10;
export const PANEL_AT = S('N007') - 0.05;
export const HUD_RECT = { x0: 80, x1: 1060, y0: 100, y1: 410 };
export const hudAt = (_t: number): { text: string; good: boolean; pulse: number; start?: number; end?: number } | null => null;
export const floorAt = (x: number, z: number) => (x < 150 && Math.abs(z) >= 3.0 && Math.abs(z) <= 5.2 ? 0.18 : 0);

// ---- beats ----
const T_GREY = W('N001', 3) - 0.1;
const T_YEAR = W('N001', 10) - 0.15;
const T_YOUNG = W('N001', 12) - 0.1;
const T_SEVEN = S('N002') - 0.1;
const T_AYAH = W('N002', 7) - 0.1;
const T_AY0 = T_AYAH - 0.25;
const T_SIX = W('N002', 14) - 0.1;
const T_CROSS = W('N002', 16) - 0.1;
const T_HOME = S('N003') - 0.1;
const T_GRANNY = W('N003', 7) - 0.1;
const T_BOW = W('N003', 12) - 0.1;
const T_CANE = W('N003', 15) - 0.1;
const T_I1 = S('I001') - 0.1;
const T_READ = S('N004') - 0.1;
const T_AYSLEEP = W('N004', 5) - 0.1;
const T_BABY = W('N004', 9) - 0.1;
const T_NIGHT = S('N005') - 0.1;
const T_SIGN = W('N005', 12) - 0.1;
const T_R1 = S('R001') - 0.1;
const T_SWAP = W('N006', 1) - 0.1;
const T_SLEEP = W('N006', 9) - 0.15;
const T_SMALL = W('N006', 14) - 0.1;
const T_FIN = PANEL_AT;

// ---- places (town, x along the road, sidewalk z 3..5.2 at y 0.18) ----
const SW = 0.18;
const sideY = (z: number) => SW * (1 - Math.min(1, Math.max(0, (3.15 - Math.abs(z)) / 0.3)));
const REX_ST = V(-1.5, SW, 4.3);
const NPC1_AT = V(1.6, SW, 4.1);
const BENCH_AT = V(-5.6, SW, 4.75);
const CROSS_A = 4.3;
const CROSS_B = -4.3;
// home (HOME = x 300): sofa seat top 0.8 at z -4.6, table centre (0.2, -0.25)
const H = (x: number, z: number, y = 0) => V(300 + x, y, z);
/** camera points in the home: P(x, y, z) */
const P = (x: number, y: number, z: number) => V(300 + x, y, z);
const SOFA_TOP = 0.8;
const ADIK_SOFA = H(-3.35, -4.45);
const AYAH_SOFA = H(-4.75, -4.45);
const REX_READ = H(-2.05, -4.45);
const REX_H = H(-2.9, 1.9);
const IBU_H = H(2.3, 2.0);
const ADIK_A = H(4.2, -2.6);
const ADIK_B = H(1.3, -2.6);
const FORT_AT = H(3.9, 1.2);
const REX_FORT = H(3.35, 1.25);
const ADIK_FORT = H(4.5, 1.25);
const SIGN_AT = H(1.95, 2.75);
const ADIK_N0 = H(-3.2, -2.4);
const ADIK_N1 = H(-3.2, 3.6);
const ADIK_N2 = H(0.6, 3.9);

export function buildDirector(scene: THREE.Scene) {
	const town = buildTown(scene);
	const dt = dressTown(town.town);
	const home = buildHome(scene);
	const dh = dressHome(home.g);
	const L = daylight(scene);
	const K = createKit(scene);
	const { all, counters, props, mk, addProp, reset, place, hide, sit, lie, point, handsUp, walkTo, breatheIdle, speaks, faceOf, headOf, faceCam, drift, fixed, mv, insertAt, shot } = K;
	const skyM = town.skyDome.material as THREE.MeshBasicMaterial;

	// ---------- cast ----------
	const ADIK: Spec = {
		skin: 0xf8d038, top: 0xf46bbe, topTex: heartTex('#f46bbe'), sleeve: 0.4, pants: 0xf8d038, skirt: { color: 0x96479e, cover: 0.5 }, shoes: 0xf46bbe,
		hair: 'pigtails', bow: 0xf06bb4, hairColor: 0x7a4b2e, lashes: true, brow: '#5e3720',
		scale: { torsoW: 230 / 260, torsoH: 180 / 238, legH: 152 / 168, armH: 190 / 250, armW: 96 / 110 },
	};
	const rex = mk(buildRexActor());
	const adik = mk(buildR6(ADIK));
	const granny = mk(buildR6({ ...ADIK, hair: 'nenek', hairColor: 0xd8d5cf, glasses: 0x8a5a3a, brow: '#8e8880' }));
	const ibu = mk(buildR6(SPECS.ibu));
	const ayah = mk(buildR6(SPECS.ayah), 0.55);
	const npc1 = mk(buildR6(SPECS.warga2));
	const npc2 = mk(buildR6(SPECS.warga4));
	const npc3 = mk(buildR6(SPECS.warga1));
	const npc4 = mk(buildR6(SPECS.warga3));
	speaks(rex, 'R');
	speaks(ibu, 'I');
	const greyNpc1 = hairOf(npc1, SPECS.warga2.hairColor);
	const greyNpc2 = hairOf(npc2, SPECS.warga4.hairColor);
	const story = new Set<Actor>([rex]);
	const featMap = new Map<number, Actor[]>();

	// ---------- props ----------
	const clockT = buildClock(0.75, 3.2);
	clockT.g.position.set(2.2, SW + 4.0, -5.0);
	scene.add(clockT.g);
	const clockH = buildClock(0.45);
	clockH.g.position.copy(H(-0.4, -5.75, 3.4));
	scene.add(clockH.g);
	const bench = buildBench();
	bench.position.copy(BENCH_AT);
	scene.add(bench);
	const fort = buildFort();
	fort.position.copy(FORT_AT);
	scene.add(fort);
	const sign = buildSign('DILARANG\nANAK KECIL');
	sign.g.position.copy(SIGN_AT);
	scene.add(sign.g);
	const cane = addProp(buildCane(), granny.arms[1]);
	cane.position.set(0, -0.78, 0.12);
	const bow = addProp(buildBow(), granny.head);
	bow.position.set(0.32, 0.78, 0.18);
	bow.rotation.z = -0.4;
	const book = addProp(buildBook(), rex.arms[1]);
	book.position.set(0, -0.92, 0.32);
	book.rotation.x = -1.2;
	const zzz = [buildZzz(), buildZzz(), buildZzz(), buildZzz()];
	for (const z of zzz) addProp(z.g);
	const held = [cane, bow, book, ...zzz.map((z) => z.g)];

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
	/** granny pose: hunched a little, cane hand forward */
	const hunch = (a: Actor) => {
		a.body.rotation.x = 0.12;
		a.head.rotation.x -= 0.1;
		a.arms[1].rotation.x = -0.35;
	};
	const zAt = (i: number, a: Actor, t: number, k: number, size = 0.45) => {
		const h = headOf(a);
		zzz[i].g.position.copy(h).add(V(0.25, 0.25, 0));
		zzz[i].update(t, k, size);
	};

	// ---------- staging ----------
	const stageAll = (t: number) => {
		for (const a of all) reset(a);
		for (const p of props) p.visible = false;
		for (const h of held) F.held.add(h);
		hide(...all);
		greyNpc1(0xe8e8e8, 0);
		greyNpc2(0xe8e8e8, 0);
		town.update(t);
		dt.update(t);
		dh.update(t);
		clockT.set(t < T_SEVEN ? 6 : 7, t < T_SEVEN ? 40 + 15 * seg(t, 0, T_SEVEN) : 0);
		clockH.set(t < T_NIGHT ? 4 : 3, t < T_NIGHT ? 20 : 0);
		fort.visible = sign.g.visible = t >= T_NIGHT;
		sign.swap(t < T_SWAP + 0.5 ? 'DILARANG\nANAK KECIL' : 'ADIK BOLEH MASUK,\nUMUR BERAPA PUN');
		home.setNight(t >= T_NIGHT);
		if (t < T_HOME) stageTown(t);
		else if (t < T_NIGHT) stageDay(t);
		else stageNight(t);
	};

	const stageTown = (t: number) => {
		rex.root.visible = npc1.root.visible = npc2.root.visible = npc3.root.visible = true;
		const night = seg(t, T_SEVEN, T_SEVEN + 1.5);
		skyM.color.setRGB(1 - 0.75 * night, 1 - 0.7 * night, 1 - 0.5 * night);
		if (t < T_AY0) {
			// Rex on the sidewalk, npc1 greying, npc2 asleep on the bench (getting younger)
			stand(rex, REX_ST, t < T_YOUNG ? faceTo(REX_ST, NPC1_AT) : turn(faceTo(REX_ST, NPC1_AT), faceTo(REX_ST, BENCH_AT), t, T_YOUNG, 0.3), t, 1);
			faceOf(rex, t, t >= T_YEAR ? SHOCK : t >= T_GREY ? WORRY : { mouth: 'smile' });
			stand(npc1, NPC1_AT, Math.PI + 0.5, t, 2);
			greyNpc1(0xeeeeee, seg(t, T_GREY, T_YEAR + 0.6));
			npc1.head.rotation.x += 0.12 * seg(t, T_GREY, T_YEAR);
			faceOf(npc1, t, t >= T_YEAR ? { ...WORRY, sweat: 0.5 } : { mouth: 'flat', blink: 0.4 * Math.max(0, Math.sin(t * 2)) });
			place(npc2, V(BENCH_AT.x, SW, BENCH_AT.z), Math.PI);
			sit(npc2, SW + 0.55);
			breathe(npc2, t, 3, 0.6);
			npc2.head.rotation.x = 0.25;
			greyNpc2(0xeeeeee, 1 - seg(t, T_YOUNG, T_YOUNG + 1.2));
			faceOf(npc2, t, { mouth: 'flat', eyes: 'smile' });
			zAt(0, npc2, t, 1);
			walkTo(npc3, V(-12, SW, -4.1), V(8, SW, -4.1), t, 0, 9, 1.3);
			faceOf(npc3, t, { mouth: 'smile' });
		} else hide(npc1, npc2, npc3);
		if (t >= T_SEVEN && t < T_AY0) {
			// everyone yawns and heads home
			walkTo(npc1, NPC1_AT, V(7, SW, 4.1), t, T_SEVEN + 0.3, T_SEVEN + 4.0, 1.2);
			faceOf(npc1, t, { mouth: 'o', open: 0.8 * Math.max(0, Math.sin((t - T_SEVEN) * 2)), eyes: 'smile' });
		}
		if (t >= T_AY0) {
			ayah.root.visible = true;
			const ay0 = V(-1.0, SW, CROSS_A);
			const rx0 = V(-2.4, SW, CROSS_A);
			if (t < T_CROSS) {
				stand(ayah, ay0, Math.PI + 0.35, t, 4);
				stand(rex, rx0, Math.PI - 0.35, t, 1);
				const yawn = seg(t, T_AYAH + 0.2, T_AYAH + 0.6) * (1 - seg(t, T_SIX - 0.4, T_SIX));
				ayah.arms[0].rotation.x = -2.6 * yawn;
				ayah.arms[1].rotation.x = -2.6 * yawn;
				faceOf(ayah, t, yawn > 0.3 ? { mouth: 'o', open: 0.9, eyes: 'smile' } : t >= T_SIX ? { mouth: 'grin', open: 0.5, eyes: 'smile' } : { mouth: 'smile' });
				faceOf(rex, t, t >= T_SIX ? { mouth: 'o', open: 0.4, brow: 1, browTilt: 0.2 } : { mouth: 'flat', browTilt: 0.1 });
				if (t >= T_SIX) handsUp(rex, 0.4 * seg(t, T_SIX, T_SIX + 0.3));
			} else {
				// hand in hand across the road (Rex on the left = west)
				const k = seg(t, T_CROSS + 0.2, T_HOME - 0.1);
				const z = CROSS_A + (CROSS_B - CROSS_A) * k;
				const walking = seg(t, T_CROSS + 0.1, T_CROSS + 0.4) * (1 - seg(t, T_HOME - 0.4, T_HOME - 0.1));
				place(rex, V(-2.4, sideY(z), z), Math.PI);
				place(ayah, V(-1.0, sideY(z), z), Math.PI);
				if (walking > 0) {
					K.walkTo(rex, V(-2.4, 0, z), V(-2.4, 0, z - 0.01), t, t - 1, t + 1, 1.5);
					K.walkTo(ayah, V(-1.0, 0, z), V(-1.0, 0, z - 0.01), t, t - 1, t + 1, 2.0);
					rex.root.position.y = ayah.root.position.y = sideY(z);
				}
				rex.root.rotation.y = ayah.root.rotation.y = Math.PI;
				// joined hands
				rex.arms[0].rotation.set(0, 0, 0.42);
				ayah.arms[1].rotation.set(0, 0, -0.9);
				faceOf(rex, t, { mouth: 'smile', browTilt: 0.15 });
				faceOf(ayah, t, { mouth: 'grin', open: 0.4, eyes: 'smile' });
				F.contacts.push([rex, ayah]);
			}
			walkTo(npc4, V(9, SW, -4.2), V(-9, SW, -4.2), t, T_AYAH, T_HOME + 1, 1.3);
			npc4.root.visible = true;
			faceOf(npc4, t, { mouth: 'o', open: 0.6, eyes: 'smile' });
		}
	};

	const stageDay = (t: number) => {
		L.hemi.intensity = 1.1;
		if (t < T_READ) {
			// granny Adik shuffles across the room, Rex and Ibu by the door side
			granny.root.visible = rex.root.visible = true;
			if (t < T_I1 - 0.2) walkTo(granny, ADIK_A, ADIK_B, t, T_HOME, T_I1 - 0.2, 0.9);
			else stand(granny, ADIK_B, turn(faceTo(ADIK_A, ADIK_B), faceTo(ADIK_B, REX_H), t, T_I1 - 0.2, 0.5), t, 5);
			hunch(granny);
			cane.visible = bow.visible = true;
			faceOf(granny, t, { mouth: 'flat', eyes: 'open', blink: 0.5, browTilt: 0.2 });
			stand(rex, REX_H, faceTo(REX_H, ADIK_B), t, 1);
			let rf: Partial<Face> = SHOCK;
			if (t >= T_I1) {
				rf = { ...WORRY, sweat: 0.6 };
				rex.root.rotation.y = turn(faceTo(REX_H, ADIK_B), faceTo(REX_H, IBU_H), t, T_I1, 0.35);
			}
			faceOf(rex, t, rf);
			if (t >= T_I1 - 1.2) {
				ibu.root.visible = true;
				stand(ibu, IBU_H, faceTo(IBU_H, REX_H), t, 6);
				if (t >= T_I1) point(ibu, seg(t, T_I1, T_I1 + 0.25), t);
				faceOf(ibu, t, t >= T_I1 ? { mouth: 'yell', open: 0.5, brow: 1, browTilt: -0.3 } : { mouth: 'flat', browTilt: -0.2 });
			}
			return;
		}
		// reading time on the sofa
		granny.root.visible = rex.root.visible = ayah.root.visible = true;
		place(granny, ADIK_SOFA, 0);
		sit(granny, SOFA_TOP);
		breathe(granny, t, 5, 0.5);
		cane.visible = bow.visible = true;
		faceOf(granny, t, t >= T_AYSLEEP ? { mouth: 'o', open: 0.3, pupil: 1.1, eyes: 'open' } : { mouth: 'flat', eyes: 'open', pupil: 1.1 });
		const baby = seg(t, T_BABY, T_BABY + 1.0);
		ayah.root.scale.setScalar(0.55 - 0.22 * baby);
		place(ayah, AYAH_SOFA, 0);
		sit(ayah, SOFA_TOP);
		breathe(ayah, t, 4, 0.5);
		const asleep = seg(t, T_AYSLEEP, T_AYSLEEP + 0.5);
		ayah.head.rotation.x = 0.35 * asleep;
		ayah.head.rotation.z = 0.25 * asleep;
		faceOf(ayah, t, asleep > 0.5 ? { mouth: 'o', open: 0.25, eyes: 'smile' } : { mouth: 'flat', blink: 0.6 });
		zAt(1, ayah, t, asleep, 0.4);
		place(rex, REX_READ, 0);
		sit(rex, SOFA_TOP);
		breathe(rex, t, 1, 0.5);
		F.contacts.push([rex, granny], [granny, ayah]);
		book.visible = true;
		rex.arms[1].rotation.x = -1.1;
		rex.arms[0].rotation.x = -0.9;
		rex.arms[0].rotation.z = -0.3;
		const reading = t < T_AYSLEEP + 0.4;
		faceOf(rex, t, reading ? { mouth: Math.sin(t * 6) > 0 ? 'o' : 'flat', open: 0.4, eyes: 'open', lookY: -0.5 } : t >= T_BABY ? SHOCK : { mouth: 'flat', browTilt: 0.2 });
	};

	const stageNight = (t: number) => {
		L.hemi.intensity = 0.55;
		rex.root.visible = true;
		if (t < T_SLEEP - 0.3) {
			granny.root.visible = true;
			cane.visible = bow.visible = true;
			if (t < T_SIGN - 0.2) walkPath(granny, [ADIK_N0, ADIK_N1, ADIK_N2], t, T_NIGHT + 0.1, T_SIGN - 0.2, 0.95);
			else stand(granny, ADIK_N2, turn(faceTo(ADIK_N1, ADIK_N2), faceTo(ADIK_N2, REX_FORT), t, T_SIGN - 0.2, 0.5), t, 5);
			hunch(granny);
			let gf: Partial<Face> = { mouth: 'flat', eyes: 'open', blink: 0.4, browTilt: 0.25 };
			if (t >= T_R1) gf = { mouth: 'smile', browTilt: 0.35, eyes: 'open' };
			if (t >= T_SWAP + 0.5) gf = HAPPY;
			faceOf(granny, t, gf);
		}
		// Rex in the fort
		place(rex, REX_FORT, 0);
		sit(rex, 0.12);
		breathe(rex, t, 1, 0.5);
		let rf: Partial<Face> = { mouth: 'flat', browTilt: 0.1, blink: 0.3 };
		if (t >= T_SIGN) rf = { mouth: 'o', open: 0.4, brow: 1 };
		if (t >= T_R1) rf = { mouth: 'o', open: 0.3, browTilt: 0.35 };
		if (t >= T_SWAP) {
			rf = HAPPY;
			// reaches over and flips the sign
			const k = seg(t, T_SWAP, T_SWAP + 0.3) * (1 - seg(t, T_SWAP + 0.9, T_SWAP + 1.2));
			rex.arms[0].rotation.x = -1.2 * k;
			rex.arms[0].rotation.z = -0.5 * k;
		}
		if (t >= T_SLEEP - 0.3) {
			rf = { mouth: 'smile', browTilt: 0.2, eyes: 'smile' };
			const who = t < T_SMALL + 0.1 ? granny : adik;
			who.root.visible = true;
			place(who, ADIK_FORT, 0);
			sit(who, 0.12);
			breathe(who, t, 5, 0.4);
			who.body.rotation.z = 0.12;
			who.head.rotation.z = 0.32;
			who.head.rotation.x = 0.1;
			faceOf(who, t, { mouth: 'smile', eyes: 'smile' });
			F.contacts.push([rex, who]);
			if (who === granny) bow.visible = true;
			zAt(2, who, t, seg(t, T_SLEEP, T_SLEEP + 0.6), 0.35);
			if (t >= T_FIN) {
				rf = HAPPY;
				K.wave(rex, t, seg(t, T_FIN + 0.3, T_FIN + 0.7), 0);
			}
		}
		faceOf(rex, t, rf);
	};

	// ---------- shots ----------
	const T = 'town', I = 'home';
	const feat = (...as: Actor[]) => featMap.set(K.shots.length - 1, as);
	const fc = (a: Actor, d: number, ang: number, fov = 40, push = 0.06, up = 0.05) => (_t: number, u: number) => drift(faceCam(a, d, ang, up, fov, -0.05), u, push);
	const headY = (a: Actor, dy = -0.1) => headOf(a).add(V(0, dy, 0));
	// N001: the town at golden hour
	shot(0.0, T, (_t, u) => fixed(mv(V(-7, 4.2, -2.8), V(-5.8, 4.0, -2.4), u), V(-1.5, 1.5, 4.2), 46, 0.0015));
	feat();
	shot(1.1, T, fc(rex, 2.2, 0, 40, 0.08));
	feat(rex);
	shot(T_GREY + 0.15, T, fc(npc1, 2.2, -0.1, 40, 0.1));
	feat(npc1);
	shot(T_YEAR - 0.6, T, (_t, u) => insertAt(clockT.g.position.clone(), V(0.2, -0.3, 2.6), u, 40));
	feat();
	shot(T_YEAR + 0.4, T, fc(rex, 2.1, 0.9, 40, 0.1));
	feat(rex);
	shot(T_YOUNG, T, (_t, u) => drift(faceCam(npc2, 2.2, 0.2, 0.3, 40, -0.1), u, 0.06));
	feat(npc2);
	shot(T_YOUNG + 0.95, T, fc(rex, 2.2, -0.7, 38, 0.06));
	feat(rex);
	// N002: seven o'clock, the town goes to bed
	shot(T_SEVEN, T, (_t, u) => insertAt(clockT.g.position.clone(), V(-0.3, -0.2, 2.6), u, 40));
	feat();
	shot(T_SEVEN + 0.95, T, (_t, u) => fixed(mv(V(-8, 3.4, 1.5), V(-6.5, 3.2, 1.2), u), V(2, 1.4, 4), 44, 0.0015));
	feat();
	shot(T_AY0, T, (_t, u) => fixed(mv(V(5, 1.2, -6.5), V(4.6, 1.2, -6.2), u), V(-1.7, 1.2, 4.2), 34, 0.002));
	feat();
	shot(T_AYAH + 0.85, T, (_t, u) => drift(faceCam(ayah, 1.6, -0.2, 0.2, 30, -0.05), u, 0.06));
	feat(ayah);
	shot(T_SIX - 0.2, T, (_t, u) => drift(faceCam(ayah, 1.5, -0.35, 0.15, 28, -0.05), u, 0.08));
	feat(ayah);
	shot(T_SIX + 0.85, T, fc(rex, 2.2, 0.35));
	feat(rex);
	shot(T_CROSS + 0.05, T, (_t, u) => fixed(mv(V(6.0, 2.6, 0.8), V(5.6, 2.5, 0.4), u), V(-1.7, 1.1, CROSS_A + (CROSS_B - CROSS_A) * (0.15 + u * 0.45)), 40, 0.0015));
	feat();
	shot(T_CROSS + 1.15, T, (_t, u) => fixed(mv(V(6.5, 2.6, -3.8), V(6.2, 2.6, -3.7), u), V(-1.7, 1.3, -3.2), 40, 0.002));
	feat(rex, ayah);
	// N003: granny Adik
	shot(T_HOME, I, (_t, u) => fixed(mv(P(0.5, 3.6, 7.5), P(0.6, 3.4, 7.0), u), P(2.6, 1.3, -2.6), 46, 0.0015));
	feat();
	shot(T_HOME + 1.1, I, (_t, u) => drift(faceCam(granny, 1.7, -0.25, 0.25, 34, -0.05), u, 0.06));
	feat(granny);
	shot(T_GRANNY - 0.3, I, fc(rex, 2.2, 0.15));
	feat(rex);
	shot(T_GRANNY + 0.7, I, (_t, u) => fixed(mv(P(2.0, 2.6, 2.6), P(1.9, 2.4, 2.4), u), headY(granny, -0.5), 46, 0.002));
	feat(granny);
	shot(T_BOW - 0.05, I, (_t, u) => drift(faceCam(granny, 1.6, 0.35, 0.3, 32, 0.05), u, 0.06));
	feat(granny);
	shot(T_CANE - 0.05, I, (_t, u) => drift(faceCam(granny, 1.6, 0.35, 0.2, 34, -0.12), u, 0.08));
	feat(granny);
	// I001
	shot(T_I1, I, fc(ibu, 2.2, 0.1, 40, 0.08));
	feat(ibu);
	shot(T_I1 + 1.15, I, fc(rex, 2.1, -0.2, 38, 0.08));
	feat(rex);
	// N004: the boring book
	shot(T_READ, I, (_t, u) => fixed(mv(P(-0.5, 2.6, 2.5), P(-0.7, 2.6, 2.2), u), P(-2.6, 1.3, -3.6), 48, 0.0015));
	feat();
	shot(T_READ + 1.15, I, fc(rex, 2.2, -0.35, 40, 0.06));
	feat(rex);
	shot(W('N004', 4) - 0.05, I, fc(granny, 1.8, 0.25, 34, 0.08));
	feat(granny);
	shot(T_AYSLEEP + 0.05, I, (_t, u) => drift(faceCam(ayah, 1.4, 0.3, 0.3, 28, -0.05), u, 0.08));
	feat(ayah);
	shot(T_BABY - 0.3, I, (_t, u) => fixed(mv(P(-4.6, 2.0, -0.6), P(-4.6, 1.9, -1.0), u), headY(ayah, -0.3), 40, 0.003));
	feat(ayah);
	shot(T_BABY + 1.05, I, fc(rex, 2.1, -0.5, 38, 0.1));
	feat(rex);
	// N005: three a.m.
	shot(T_NIGHT, I, (_t, u) => insertAt(clockH.g.position.clone(), V(0.2, -0.2, 2.0), u, 40));
	feat();
	shot(T_NIGHT + 1.0, I, (_t, u) => fixed(mv(P(-6.5, 3.0, 7.0), P(-6.0, 2.9, 6.6), u), P(-2.5, 1.2, 0.5), 46, 0.0015));
	feat();
	shot(W('N005', 5) - 0.05, I, (_t, u) => fixed(mv(P(3.5, 2.2, 7.4), P(3.2, 2.2, 7.0), u), granny.root.position.clone().add(V(0, 1.2, 0)), 40, 0.002));
	feat();
	shot(W('N005', 9) - 0.1, I, (_t, u) => fixed(mv(P(2.4, 2.4, 7.2), P(2.6, 2.3, 6.8), u), P(3.6, 1.4, 1.6), 44, 0.0015));
	feat();
	shot(T_SIGN, I, (_t, u) => insertAt(sign.board.getWorldPosition(V(0, 0, 0)), V(0.9, 0.3, 2.6), u, 40));
	feat();
	shot(T_SIGN + 1.1, I, fc(rex, 2.2, 0.1, 40, 0.08));
	feat(rex);
	// R001
	shot(T_R1 + 0.2, I, (_t, u) => drift(faceCam(granny, 1.7, -0.9, 0.25, 34, -0.05), u, 0.06));
	feat(granny);
	shot(T_R1 + 1.4, I, fc(rex, 2.1, -0.15, 38, 0.08));
	feat(rex);
	shot(T_R1 + 2.5, I, (_t, u) => drift(faceCam(granny, 1.6, -1.1, 0.2, 32, -0.05), u, 0.06));
	feat(granny);
	// N006: the new sign, she falls asleep and grows small again
	shot(T_SWAP + 0.2, I, (_t, u) => insertAt(sign.board.getWorldPosition(V(0, 0, 0)), V(1.0, 0.35, 2.6), u, 40));
	feat();
	shot(T_SWAP + 1.3, I, (_t, u) => drift(faceCam(granny, 1.6, -0.8, 0.2, 32, -0.05), u, 0.06));
	feat(granny);
	shot(T_SWAP + 2.5, I, (_t, u) => fixed(mv(P(3.9, 2.4, 6.8), P(3.9, 2.3, 6.4), u), P(3.9, 1.6, 1.2), 40, 0.0015));
	feat(rex);
	shot(T_SLEEP + 0.5, I, (_t, u) => fixed(mv(P(5.0, 2.3, 5.4), P(4.9, 2.25, 5.2), u), headY(granny, -0.05), 40, 0.003));
	feat(granny);
	shot(T_SMALL + 0.1, I, (_t, u) => fixed(mv(P(5.2, 2.1, 5.9), P(5.1, 2.05, 5.7), u), headY(adik, -0.05), 40, 0.003));
	feat(adik);
	shot(T_SMALL + 1.2, I, fc(rex, 2.1, -0.25, 38, 0.06));
	feat(rex);
	// N007 + panel: faces below the panel (y > 800)
	shot(T_FIN, I, (_t, u) => fixed(mv(P(4.8, 1.6, 7.6), P(4.7, 1.6, 7.3), u), P(4.2, 2.4, 1.2), 46, 0.0015));
	feat(rex, adik);
	shot(T_FIN + 1.35, I, (_t, u) => fixed(mv(P(5.4, 1.6, 7.4), P(5.2, 1.6, 7.2), u), P(3.7, 2.4, 1.2), 44, 0.0015));
	feat(rex, adik);

	// ---------- per-frame apply ----------
	const apply = (t: number): FrameInfo => {
		const { id, sh, u } = K.shotAt(t, DURATION);
		story.clear();
		for (const a of featMap.get(id) ?? [rex]) story.add(a);
		F = { cam: null as unknown as Cam, shot: id, set: sh.set, warm: 0, contacts: [], air: new Set(), held: new Set(), flash: 0 };
		stageAll(t);
		const dusk = t < T_HOME ? seg(t, 0, T_SEVEN + 1.5) : 0;
		const night = t >= T_NIGHT;
		if (t < T_HOME) {
			L.hemi.intensity = 1.2 - 0.6 * dusk;
			L.sun.intensity = 2.6 - 1.5 * dusk;
			L.sun.color.setRGB(1, 0.85 - 0.3 * dusk, 0.6 - 0.15 * dusk);
		} else {
			L.sun.intensity = night ? 0.6 : 2.4;
			L.sun.color.setHex(night ? 0x8aa0ff : 0xfff0d6);
		}
		scene.updateMatrixWorld(true);
		F.cam = sh.cam(t, u);
		return F;
	};
	void E;
	void SAD;
	void lie;
	void FORT;
	return { apply, shots: K.shots, all, story, counters, scene, L, props, named: { rex, adik, granny, ibu, ayah, npc1, npc2, npc3, npc4 } };
}

export function createWorld(canvas: HTMLCanvasElement, w: number, h: number) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1);
	renderer.setSize(w, h, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0x1a2438);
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
