/**
 * EP026 "Desaku Pura-Pura MISKIN, Padahal Paling KAYA di Dunia" — direction (3D style).
 * Script LOCKED (naskah.txt), narration eleven_v4. All timing from src/data/utterances.json.
 *
 * Your village is the richest in the world but has pretended to be poor for 400 years behind
 * an invisible wall: from a plane you only see rice fields and goats; underneath, a golden
 * carriage, a modern hospital, free ice cream. Grandpa, the village head, has one rule:
 * help no one, tell no one. He retires; you are the new head. A ragged kid from the next
 * village walks through the wall: your COUSIN. "You have everything... and you just watch."
 * Everyone looks down. You open the gate: the carriage rolls out, the hospital is open to
 * all, and the ice cream is shared in two.
 */
import * as THREE from 'three';
import { daylight } from '../three/light';
import { buildPost } from '../three/post';
import { type Actor, type Face, SPECS, type Spec, batikTex, buildR6 } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { canvasTex, mat } from '../three/util';
import { CART, COVER_Y, HOSP, PAV, WALL_Z, buildCarriage, buildGoldBar, buildIceCream, buildSash, buildVillage } from '../three/village';
import { type Cam, type FrameInfo, HAPPY, SAD, SHOCK, S, V, W, WORRY, createKit, faceTo, seg } from './kit';

export type { Cam, FrameInfo };

/** = narasi.mp3 length (51.15 s) */
export const DURATION = 51.12;
export const FLASHES: number[] = [];
export const FLASH_AT = -10;
export const PANEL_AT = S('N008') - 0.05;
export const HUD_RECT = { x0: 80, x1: 1060, y0: 100, y1: 410 };
export const hudAt = (_t: number): { text: string; good: boolean; pulse: number; start?: number; end?: number } | null => null;
export const floorAt = (x: number, z: number) => (Math.abs(x - PAV.x) < PAV.w / 2 && Math.abs(z - PAV.z) < PAV.d / 2 ? PAV.h : 0);

// ---- beats ----
const T_RICH = W('N001', 4) - 0.1;
const T_POOR = W('N001', 12) - 0.15;
const T_WALL = S('N002') - 0.1;
const T_PLANE = W('N002', 4) - 0.1;
const T_FIELD = W('N002', 8) - 0.1;
const T_UNDER = W('N002', 11) - 0.1;
const T_CARR = W('N002', 13) - 0.1;
const T_HOSP = W('N002', 15) - 0.1;
const T_ICE = W('N002', 18) - 0.1;
const T_KAKEK = S('N003') - 0.1;
const T_RULE = W('N003', 4) - 0.1;
const T_NOHELP = W('N003', 7) - 0.1;
const T_NOTELL = W('N003', 12) - 0.1;
const T_RETIRE = S('N004') - 0.1;
const T_NEWHEAD = W('N004', 2) - 0.1;
const T_KID = S('N005') - 0.1;
const T_THROUGH = W('N005', 6) - 0.1;
const T_TORN = W('N005', 8) - 0.1;
const T_SANDAL = W('N005', 10) - 0.1;
const T_COUSIN = W('N005', 12) - 0.1;
const T_STARE = S('N006') - 0.1;
const T_SAYS = W('N006', 6) - 0.1;
const T_SAYS1 = W('N006', 12) + 0.5;
const T_BOW = W('N006', 13) - 0.1;
const T_RIGHT = W('N006', 16) - 0.1;
const T_R1 = S('R001') - 0.1;
const T_OPEN = W('R001', 5) - 0.1;
const T_OUT = S('N007') - 0.1;
const T_HOSP2 = W('N007', 7) - 0.1;
const T_SHARE = W('N007', 13) - 0.1;
const T_FIN = PANEL_AT;

// ---- places ----
const REX_A = V(1.6, 0, -1.2);
const REX_WALL = V(5.0, 0, WALL_Z - 0.75);
const REX_CART = V(CART.x + 1.4, 0, CART.z + 3.0);
const KAKEK_P = V(-0.6, PAV.h, -8.4);
const REX_P0 = V(1.8, 0, -5.4);
const REX_P1 = V(1.4, PAV.h, -8.2);
const REX_G = V(-1.4, 0, 5.6);
const KID0 = V(8.0, 0, 17);
const KID1 = V(1.6, 0, 9.0);
const RICH: [number, number, number][] = [
	[-2.4, 0.6, 0.2],
	[4.6, -3.4, -0.6],
	[-8.5, -3.5, 0.8],
	[-0.6, -5.2, 0.2],
];
const CROWD: [number, number][] = [
	[-5.0, 3.8],
	[-2.6, 2.3],
	[3.4, 3.6],
	[5.6, 4.0],
];
const OPEN_CROWD: [number, number][] = [
	[-6.0, 2.6],
	[-4.0, 0.6],
	[-8.0, 4.0],
	[-3.2, -2.0],
];
const KAKEK_C = V(-7.4, 0, 5.4);
const HALL: [number, number][] = [
	[-6.6, -6.0],
	[4.8, -4.0],
	[-6.2, -2.2],
	[6.0, -2.4],
];
const CARR_Y = 0;

export function buildDirector(scene: THREE.Scene) {
	const vil = buildVillage(scene);
	const L = daylight(scene);
	const K = createKit(scene);
	const { all, counters, props, mk, addProp, reset, place, hide, walkTo, breatheIdle, speaks, faceOf, faceCam, pairCam, drift, fixed, mv, insertAt, shot } = K;

	// ---------- cast ----------
	const KID = { torsoW: 230 / 260, torsoH: 180 / 238, legH: 152 / 168, armH: 190 / 250, armW: 96 / 110 };
	const tornTex = canvasTex(256, 256, (g, w, h) => {
		g.fillStyle = '#8a6a4a';
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#6a4a30';
		for (const [x, y, r] of [
			[60, 80, 22],
			[180, 150, 28],
			[90, 200, 18],
		]) {
			g.beginPath();
			for (let k = 0; k < 9; k++) {
				const a = (k / 9) * Math.PI * 2;
				const rr = r * (k % 2 ? 0.55 : 1);
				g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
			}
			g.fill();
		}
		g.fillStyle = '#b8946a';
		g.fillRect(140, 40, 40, 34); // patch
	});
	void tornTex;
	const COUSIN: Spec = {
		skin: 0xe0ac69, top: 0x8a6a4a, topTex: (g, w, h) => {
			g.fillStyle = '#8a6a4a';
			g.fillRect(0, 0, w, h);
			g.fillStyle = '#5a3a22';
			for (const [x, y, r] of [
				[0.25, 0.35, 0.09],
				[0.7, 0.6, 0.11],
				[0.35, 0.8, 0.07],
			]) {
				g.beginPath();
				for (let k = 0; k < 10; k++) {
					const a = (k / 10) * Math.PI * 2;
					const rr = r * (k % 2 ? 0.5 : 1) * w;
					g.lineTo(x * w + Math.cos(a) * rr, y * h + Math.sin(a) * rr);
				}
				g.fill();
			}
			g.fillStyle = '#b8946a';
			g.fillRect(0.55 * w, 0.15 * h, 0.16 * w, 0.13 * h);
		},
		sleeve: 0.3, pants: 0x5a4a3a, shoes: 0x7a5a3a, hair: 'short', hairColor: 0x1a1414, brow: '#2a1a10', scale: KID,
	};
	const KAKEK: Spec = { skin: 0xf8d038, top: 0x7a3a1a, topTex: batikTex, sleeve: 0.9, pants: 0x2a2a30, shoes: 0x3a2a1a, hair: 'peci', hairColor: 0xe8e8e8, beard: true, glasses: 0x8a5a3a, brow: '#dddddd', scale: SPECS.ayah.scale };
	const rex = mk(buildRexActor());
	const cousin = mk(buildR6(COUSIN));
	const kakek = mk(buildR6(KAKEK));
	const rich = [
		mk(buildR6({ ...SPECS.warga2, top: 0xf2c14e })),
		mk(buildR6({ ...SPECS.warga1, top: 0xf2c14e, sleeveColor: 0xd4a017 })),
		mk(buildR6({ ...SPECS.warga3, top: 0xd4a017 })),
		mk(buildR6({ ...SPECS.warga4, top: 0xf6d36b })),
	];
	const poor = [mk(buildR6({ ...SPECS.warga1, top: 0x9a8a7a })), mk(buildR6({ ...SPECS.warga2, top: 0x7a8a6a }))];
	speaks(rex, 'R');
	const story = new Set<Actor>([rex]);
	const featMap = new Map<number, Actor[]>();

	// ---------- props ----------
	const carr = buildCarriage();
	addProp(carr.g);
	for (const d of vil.doors) props.push(d);
	const gold = addProp(buildGoldBar(), rex.arms[1]);
	gold.position.set(0, -0.92, 0.12);
	const caping = addProp(new THREE.Mesh(new THREE.ConeGeometry(0.82, 0.34, 16), mat(0xd9b86a, { roughness: 0.9 })), rex.head);
	caping.position.set(0, 1.22, 0);
	const sash = addProp(buildSash(), rex.body);
	sash.position.set(0, 1.08, 0.27);
	const sashK = addProp(buildSash(), kakek.body);
	sashK.position.set(0, 1.18, 0.3);
	const ice = addProp(buildIceCream(), rex.arms[1]);
	ice.position.set(0, -0.95, 0.16);
	const iceC = addProp(buildIceCream(), cousin.arms[1]);
	iceC.position.set(0, -0.8, 0.14);
	const sandal = addProp(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.38), mat(0x3a6ea5)), cousin.arms[0]);
	sandal.position.set(0, -0.8, 0.18);
	sandal.rotation.x = 1.2;
	const held = [gold, caping, sash, sashK, ice, iceC, sandal];

	// ---------- helpers ----------
	let F: FrameInfo;
	const stand = (a: Actor, p: THREE.Vector3, ry: number, t: number, seed: number) => {
		a.root.visible = true;
		place(a, p, ry);
		breatheIdle(a, t, seed);
	};
	const turn = (from: number, to: number, t: number, t0: number, dur = 0.35) => {
		let d = to - from;
		while (d > Math.PI) d -= 2 * Math.PI;
		while (d < -Math.PI) d += 2 * Math.PI;
		return from + d * seg(t, t0, t0 + dur);
	};
	const talkF = (t: number, base: Partial<Face> = {}): Partial<Face> => ({ ...base, mouth: 'o', open: 0.25 + 0.45 * Math.abs(Math.sin(t * 13)) });
	const cheat = (ry: number, k = 0.6) => ry - Math.sign(ry) * k;
	const clap = (a: Actor, t: number, k: number, seed: number) => {
		const c = Math.abs(Math.sin(t * 9 + seed));
		a.arms[0].rotation.x = a.arms[1].rotation.x = -1.2 * k;
		a.arms[0].rotation.z = (0.2 + 0.25 * c) * k;
		a.arms[1].rotation.z = -(0.2 + 0.25 * c) * k;
	};

	// ---------- staging ----------
	const stageAll = (t: number) => {
		for (const a of all) reset(a);
		for (const p of props) p.visible = false;
		for (const h of held) F.held.add(h);
		hide(...all);
		vil.update(t);
		// the wall shimmers only when touched or crossed
		const sh = Math.max(seg(t, T_WALL, T_WALL + 0.3) * (1 - seg(t, T_PLANE - 0.3, T_PLANE)), seg(t, T_THROUGH - 0.3, T_THROUGH) * (1 - seg(t, T_TORN - 0.2, T_TORN + 0.2)));
		vil.wallM.opacity = sh * (0.32 + 0.1 * Math.sin(t * 9));
		vil.cover.visible = t >= T_PLANE - 0.05 && t < T_UNDER + 0.45;
		vil.plane.visible = t >= T_PLANE - 0.05 && t < T_FIELD + 0.5;
		vil.plane.position.set(-16 + (t - T_PLANE) * 9, 34, -6);
		// the gate opens at "BUKA"
		const open = seg(t, T_OPEN, T_OPEN + 0.8);
		for (const d of vil.doors) d.visible = true;
		vil.doors[0].rotation.y = -1.6 * open;
		vil.doors[1].rotation.y = 1.6 * open;
		// golden carriage
		carr.g.visible = t < T_ICE - 0.4 || t >= T_OUT;
		if (t < T_OUT) {
			const x = -26 + Math.max(0, t - T_CARR + 1.2) * 6;
			carr.g.position.set(Math.min(x, 30), CARR_Y, 6.5);
			carr.g.rotation.y = 0;
			carr.roll(x);
		} else {
			const z = 1.0 + Math.max(0, t - T_OUT) * 6.5;
			carr.g.position.set(0, CARR_Y, z);
			carr.g.rotation.y = -Math.PI / 2;
			carr.roll(z);
		}
		if (t < T_KAKEK) stageVillage(t);
		else if (t < T_KID) stageHall(t);
		else if (t < T_OUT) stageGate(t);
		else stageOpen(t);
	};

	const richIdle = (t: number) => {
		rich.forEach((a, i) => {
			const [x, z, ry] = RICH[i];
			stand(a, V(x, 0, z), ry, t, i + 4);
			faceOf(a, t, HAPPY);
		});
	};

	const stageVillage = (t: number) => {
		if (t < T_WALL || t >= T_ICE - 0.4) richIdle(t);
		if (t < T_WALL) {
			stand(rex, REX_A, 0.3, t, 1);
			gold.visible = true;
			let rf: Partial<Face> = HAPPY;
			rex.arms[1].rotation.x = -1.2;
			if (t >= T_POOR) {
				// hides the gold behind the back, straw hat on, innocent face
				const k = seg(t, T_POOR, T_POOR + 0.3);
				rex.arms[1].rotation.x = -1.2 + 1.7 * k;
				gold.visible = k < 0.5;
				caping.visible = k > 0.2;
				rf = { mouth: 'flat', eyes: 'open', pupil: 0.7, lookX: 0.4, brow: 1, browTilt: 0.2 };
			}
			faceOf(rex, t, rf);
			return;
		}
		if (t < T_ICE - 0.4) {
			// touches the invisible wall
			stand(rex, REX_WALL, 0, t, 1);
			const touch = seg(t, T_WALL + 0.2, T_WALL + 0.5);
			rex.arms[1].rotation.x = -1.5 * touch;
			faceOf(rex, t, { mouth: 'o', open: 0.5, eyes: 'open', brow: 1 });
			return;
		}
		// free ice cream
		stand(rex, REX_CART, faceTo(REX_CART, V(-3, 0, -6)), t, 1);
		ice.visible = true;
		const lick = Math.max(0, Math.sin((t - T_ICE) * 5));
		rex.arms[1].rotation.x = -1.6 - 0.3 * lick;
		faceOf(rex, t, { mouth: lick > 0.5 ? 'o' : 'grin', open: 0.5, eyes: 'smile' });
	};

	const stageHall = (t: number) => {
		rich.forEach((a, i) => {
			const [x, z] = HALL[i];
			stand(a, V(x, 0, z), faceTo(V(x, 0, z), V(0, 0, -9)), t, i + 4);
			faceOf(a, t, HAPPY);
			if (t >= T_NEWHEAD + 0.3) clap(a, t, seg(t, T_NEWHEAD + 0.3, T_NEWHEAD + 0.6), i);
		});
		stand(kakek, KAKEK_P, t < T_RETIRE ? 0.15 : cheat(faceTo(KAKEK_P, REX_P1)), t, 3);
		let kf: Partial<Face> = { mouth: 'flat', brow: 1, browTilt: -0.15 };
		if (t < T_RETIRE) {
			sashK.visible = true;
			if (t >= T_RULE && t < T_NOHELP) {
				K.point(kakek, seg(t, T_RULE, T_RULE + 0.25), 0);
				kakek.arms[1].rotation.x = -2.6 * seg(t, T_RULE, T_RULE + 0.25); // one finger up
			}
			if (t >= T_NOHELP && t < T_NOTELL) {
				kakek.arms[1].rotation.x = -2.2;
				kakek.arms[1].rotation.z = Math.sin(t * 10) * 0.25; // wagging
				kf = { mouth: 'yell', open: 0.4, brow: 1, browTilt: -0.3 };
			}
			if (t >= T_NOTELL) {
				kakek.arms[1].rotation.x = -2.0 * seg(t, T_NOTELL, T_NOTELL + 0.3); // finger to the lips
				kakek.arms[1].rotation.z = 0.35 * seg(t, T_NOTELL, T_NOTELL + 0.3);
				kf = { mouth: 'flat', brow: 1, browTilt: -0.1, eyes: 'smile' };
			}
		} else {
			// hands the sash to you
			const give = seg(t, T_RETIRE + 0.4, T_RETIRE + 0.8) * (1 - seg(t, T_NEWHEAD - 0.3, T_NEWHEAD));
			kakek.arms[1].rotation.x = -1.4 * give;
			if (give > 0) F.contacts.push([rex, kakek]);
			sashK.visible = t < T_RETIRE + 0.5;
			kf = { mouth: 'smile', eyes: 'smile', browTilt: 0.2 };
		}
		faceOf(kakek, t, kf);
		if (t < T_RETIRE) {
			stand(rex, REX_P0, faceTo(REX_P0, KAKEK_P), t, 1);
			faceOf(rex, t, t >= T_NOHELP ? { mouth: 'flat', brow: 1, browTilt: 0.15 } : { mouth: 'smile' });
		} else {
			stand(rex, REX_P1, cheat(faceTo(REX_P1, KAKEK_P), 0.7), t, 1);
			sash.visible = t >= T_NEWHEAD - 0.1;
			faceOf(rex, t, t >= T_NEWHEAD ? HAPPY : { mouth: 'o', open: 0.4 });
			if (t >= T_NEWHEAD + 0.3) K.wave(rex, t, seg(t, T_NEWHEAD + 0.3, T_NEWHEAD + 0.6), 0, 0.6);
		}
	};

	const crowdAt = (t: number, bow: number) => {
		rich.forEach((a, i) => {
			const [x, z] = CROWD[i];
			const p = V(x, 0, z);
			stand(a, p, faceTo(p, cousin.root.position), t, i + 4);
			a.head.rotation.x = 0.45 * bow;
			faceOf(a, t, bow > 0.5 ? { ...SAD, eyes: 'open' } : t >= T_COUSIN ? SHOCK : WORRY);
		});
		stand(kakek, KAKEK_C, faceTo(KAKEK_C, cousin.root.position), t, 3);
		kakek.head.rotation.x = 0.45 * bow;
		faceOf(kakek, t, bow > 0.5 ? SAD : WORRY);
	};

	const stageGate = (t: number) => {
		sash.visible = true;
		// the kid walks through the wall
		if (t < T_TORN - 0.2) {
			walkTo(cousin, KID0, KID1, t, T_KID + 0.2, T_TORN - 0.2, 1.3);
			cousin.root.visible = true;
		} else stand(cousin, KID1, t < T_STARE ? faceTo(KID1, REX_G) : faceTo(KID1, V(0, 0, 2)) + 0.5 * Math.sin((t - T_STARE) * 1.6) * (1 - seg(t, T_SAYS, T_SAYS + 0.3)), t, 2);
		let cf: Partial<Face> = { ...SAD, sweat: 0.4 };
		if (t >= T_SANDAL - 0.4 && t < T_COUSIN) {
			sandal.visible = true;
			cousin.arms[0].rotation.x = -1.3;
		}
		if (t >= T_STARE) cf = { mouth: 'flat', brow: 1, browTilt: -0.2, pupil: 0.8 };
		if (t >= T_SAYS && t < T_SAYS1) {
			cf = talkF(t, { brow: 1, browTilt: -0.25 });
			cousin.arms[1].rotation.x = -0.9 * seg(t, T_SAYS + 0.4, T_SAYS + 0.7) * (1 - seg(t, T_SAYS1 - 0.3, T_SAYS1));
		}
		if (t >= T_SAYS1) cf = { mouth: 'frown', brow: 1, browTilt: 0.3 };
		faceOf(cousin, t, cf);
		crowdAt(t, seg(t, T_BOW, T_BOW + 0.4));
		const ry = t < T_R1 ? faceTo(REX_G, KID1) : turn(faceTo(REX_G, KID1), 0.25, t, T_R1, 0.4);
		stand(rex, REX_G, ry, t, 1);
		let rf: Partial<Face> = WORRY;
		if (t >= T_COUSIN) rf = SHOCK;
		if (t >= T_COUSIN + 1.0) rf = { mouth: 'o', open: 0.4, brow: 1, browTilt: 0.3 };
		if (t >= T_BOW) {
			rf = SAD;
			rex.head.rotation.x = 0.45 * seg(t, T_BOW, T_BOW + 0.4) * (1 - seg(t, T_RIGHT + 0.6, T_RIGHT + 1.0));
		}
		if (t >= T_R1) {
			rf = { mouth: 'yell', open: 0.4, brow: 1, browTilt: -0.3 };
			K.point(rex, seg(t, T_R1 + 0.6, T_R1 + 0.9), t);
		}
		faceOf(rex, t, rf);
	};

	const stageOpen = (t: number) => {
		sash.visible = true;
		if (t < T_SHARE - 0.05) {
			// neighbours walk into the open hospital; the crowd watches the carriage roll out
			poor.forEach((a, i) => {
				const p0 = V(HOSP.x - 3 - i * 1.6, 0, HOSP.z + 9 + i), p1 = V(HOSP.x - 3.6, 0, HOSP.z + 0.6 + i * 1.6);
				a.root.visible = true;
				walkTo(a, p0, p1, t, T_OUT + 0.6 + i * 0.4, T_SHARE - 0.5, 1.4);
				faceOf(a, t, HAPPY);
			});
			rich.forEach((a, i) => {
				const [x, z] = CROWD[i];
				const p = V(OPEN_CROWD[i][0], 0, OPEN_CROWD[i][1]);
				void x;
				void z;
				stand(a, p, faceTo(p, V(0, 0, 9)), t, i + 4);
				faceOf(a, t, HAPPY);
			});
			stand(rex, V(-2.6, 0, 5.0), faceTo(V(-2.6, 0, 5.0), V(0, 0, 10)), t, 1);
			stand(cousin, V(3.0, 0, 5.2), faceTo(V(3.0, 0, 5.2), V(0, 0, 10)), t, 2);
			K.cheer(cousin, t, seg(t, T_OUT + 0.6, T_OUT + 0.9), 1);
			faceOf(rex, t, HAPPY);
			faceOf(cousin, t, HAPPY);
			return;
		}
		// sharing ice cream at the cart
		const pr = V(CART.x - 0.3, 0, CART.z + 3.1), pc = V(CART.x + 2.0, 0, CART.z + 3.1);
		stand(rex, pr, cheat(faceTo(pr, pc)), t, 1);
		stand(cousin, pc, cheat(faceTo(pc, pr)), t, 2);
		ice.visible = true;
		iceC.visible = t >= T_SHARE + 0.2;
		rex.arms[1].rotation.x = -1.4;
		cousin.arms[1].rotation.x = -1.4 * seg(t, T_SHARE, T_SHARE + 0.3);
		if (t >= T_FIN) {
			K.wave(rex, t, 0, 0);
			rex.arms[0].rotation.z = (2.3 + Math.sin(t * 9) * 0.3) * seg(t, T_FIN + 0.3, T_FIN + 0.7);
		}
		faceOf(rex, t, HAPPY);
		faceOf(cousin, t, HAPPY);
	};

	// ---------- shots ----------
	const VI = 'village', SK = 'sky', HA = 'hall', GA = 'gate', OP = 'open';
	const feat = (...as: Actor[]) => featMap.set(K.shots.length - 1, as);
	const fc = (a: Actor, d: number, ang: number, fov = 40, push = 0.06, up = 0.05) => (_t: number, u: number) => drift(faceCam(a, d, ang, up, fov, -0.05), u, push);
	// N001
	shot(0.0, VI, (_t, u) => fixed(mv(V(-9, 7.5, 16), V(-8, 7.0, 15), u), V(1, 1.5, -4), 46, 0.0015));
	feat();
	shot(T_RICH - 0.05, VI, fc(rex, 2.2, 0.2, 38, 0.08));
	feat(rex);
	shot(T_RICH + 0.95, VI, (_t, u) => fixed(mv(V(5.0, 3.4, 8.0), V(4.6, 3.2, 7.5), u), V(-1, 2.0, -8), 44, 0.0015));
	feat();
	shot(T_RICH + 2.0, VI, (_t, u) => fixed(mv(V(-4.5, 2.2, 3.4), V(-4.2, 2.2, 3.0), u), V(-3.5, 1.2, -4.5), 38, 0.002));
	feat();
	shot(T_POOR - 0.1, VI, fc(rex, 2.2, -0.2, 40, 0.06, 0.25));
	feat(rex);
	// N002
	shot(T_WALL, VI, (_t, u) => fixed(mv(V(1.4, 1.8, WALL_Z - 4.2), V(1.6, 1.8, WALL_Z - 3.8), u), V(5.0, 1.7, WALL_Z), 40, 0.002));
	feat();
	shot(T_WALL + 0.95, VI, (_t, u) => fixed(mv(V(7.8, 1.6, WALL_Z + 2.6), V(7.5, 1.6, WALL_Z + 2.3), u), V(5.0, 1.7, WALL_Z - 0.5), 38, 0.002));
	feat();
	shot(T_PLANE, SK, (_t, u) => fixed(mv(V(-14, 37, 2), V(-12, 36.5, 1), u), vil.plane.position.clone(), 40, 0.002));
	feat();
	shot(T_PLANE + 0.75, SK, (_t, u) => fixed(mv(V(0, 50, 3), V(0, 49, 2.5), u), V(0, COVER_Y, -12), 46, 0.0015));
	feat();
	shot(T_FIELD + 0.05, SK, (_t, u) => fixed(mv(V(-1, 21, 0), V(-1.2, 20.5, -0.6), u), V(-4, COVER_Y + 0.8, -8), 36, 0.003));
	feat();
	shot(T_UNDER, SK, (_t, u) => fixed(mv(V(-2, 21.5, 5), V(-2, 14.2, 4.2), u), mv(V(-2, COVER_Y, -10), V(0, 2.5, -6), u), 46, 0.0015));
	feat();
	shot(T_CARR, VI, (_t, u) => fixed(mv(V(-6, 1.6, 12.5), V(-5.5, 1.6, 12.0), u), carr.g.position.clone().add(V(0, 1.4, 0)), 40, 0.002));
	feat();
	shot(T_HOSP - 0.05, VI, (_t, u) => fixed(mv(V(1.5, 1.4, 6.5), V(2.0, 1.6, 6.0), u), HOSP.clone().add(V(0, 3.0, 0)), 44, 0.0015));
	feat();
	shot(T_ICE - 0.3, VI, (_t, u) => fixed(mv(V(CART.x - 1.2, 1.8, CART.z + 4.6), V(CART.x - 0.9, 1.8, CART.z + 4.2), u), CART.clone().add(V(0.3, 1.3, 0.8)), 40, 0.002));
	feat();
	shot(T_ICE + 0.5, VI, fc(rex, 2.1, 0.0, 38, 0.06));
	feat(rex);
	// N003 grandpa's rule
	shot(T_KAKEK, HA, (_t, u) => fixed(mv(V(5.5, 2.4, -1.0), V(5.0, 2.3, -1.4), u), V(-0.3, 1.8, -8.0), 42, 0.0015));
	feat();
	shot(T_KAKEK + 0.95, HA, fc(kakek, 2.4, -0.2, 38, 0.06));
	feat(kakek);
	shot(T_RULE - 0.1, HA, fc(kakek, 2.4, -0.3, 40, 0.06));
	feat(kakek);
	shot(T_RULE + 0.85, HA, fc(rex, 2.1, 0.8, 38, 0.06));
	feat(rex);
	shot(T_NOHELP - 0.1, HA, fc(kakek, 2.3, -0.35, 36, 0.08));
	feat(kakek);
	shot(T_NOHELP + 0.9, HA, fc(kakek, 2.2, -0.2, 34, 0.08));
	feat(kakek);
	shot(T_NOTELL - 0.05, HA, fc(kakek, 2.1, -0.3, 32, 0.08));
	feat(kakek);
	// N004
	shot(T_RETIRE, HA, (_t, u) => drift(pairCam(kakek, rex, 6.5, 1, 0.4, 48), u, 0.04));
	feat(kakek, rex);
	shot(T_RETIRE + 1.0, HA, fc(kakek, 2.3, -0.5, 38, 0.06));
	feat(kakek);
	shot(T_NEWHEAD - 0.1, HA, fc(rex, 2.1, 0.5, 36, 0.08));
	feat(rex);
	shot(T_NEWHEAD + 0.85, HA, (_t, u) => fixed(mv(V(0.8, 2.0, -1.0), V(0.8, 2.0, -1.6), u), V(0.8, 2.2, -8.2), 44, 0.0015));
	feat();
	shot(T_NEWHEAD + 1.75, HA, fc(rex, 2.2, 0.5, 40, 0.06, 0.2));
	feat(rex);
	// N005 the kid through the wall
	shot(T_KID, GA, (_t, u) => fixed(mv(V(0.6, 2.4, 1.2), V(0.8, 2.4, 1.6), u), V(2.4, 1.4, 14.5), 40, 0.002));
	feat();
	shot(T_KID + 1.0, GA, (_t, u) => fixed(mv(V(-1.4, 1.6, 10.6), V(-1.3, 1.6, 10.9), u), cousin.root.position.clone().add(V(0, 1.3, 0)), 38, 0.003));
	feat();
	shot(T_THROUGH + 0.1, GA, (_t, u) => fixed(mv(V(7.6, 1.6, 9.2), V(7.3, 1.6, 9.4), u), V(3.6, 1.3, 12.0), 40, 0.002));
	feat();
	shot(T_TORN - 0.1, GA, fc(cousin, 1.8, 0.6, 36, 0.06));
	feat(cousin);
	shot(T_SANDAL - 0.05, GA, (_t, u) => insertAt(cousin.arms[0].localToWorld(V(0, -0.8, 0.18)), V(-0.9, 0.3, -1.0), u, 36));
	feat();
	shot(T_SANDAL + 0.75, GA, fc(rex, 2.1, 0.6, 38, 0.06));
	feat(rex);
	shot(T_COUSIN - 0.1, GA, fc(cousin, 1.7, -0.6, 32, 0.08));
	feat(cousin);
	shot(T_COUSIN + 1.0, GA, fc(rex, 2.0, -0.6, 34, 0.1));
	feat(rex);
	// N006
	shot(T_STARE, GA, (_t, u) => fixed(mv(V(0.6, 2.4, 13.6), V(0.6, 2.4, 13.2), u), V(-0.5, 1.1, 3.8), 46, 0.0015));
	feat();
	shot(T_STARE + 1.0, GA, fc(cousin, 1.7, -0.75, 34, 0.06));
	feat(cousin);
	shot(T_SAYS - 0.1, GA, fc(cousin, 1.6, -0.75, 30, 0.08));
	feat(cousin);
	shot(T_SAYS + 0.9, GA, (_t, u) => fixed(mv(V(3.4, 1.8, 10.6), V(3.5, 1.8, 10.9), u), V(-0.5, 1.3, 4.0), 40, 0.002));
	feat();
	shot(T_SAYS + 1.85, GA, fc(cousin, 1.5, -0.75, 32, 0.04));
	feat(cousin);
	shot(T_SAYS + 2.8, GA, fc(rex, 2.0, 0.6, 36, 0.06));
	feat(rex);
	shot(T_BOW - 0.05, GA, (_t, u) => fixed(mv(V(-1.2, 3.0, 11.4), V(-1.2, 3.0, 11.0), u), V(-0.5, 1.0, 3.8), 44, 0.0015));
	feat();
	shot(T_BOW + 0.9, GA, fc(kakek, 2.2, 0.3, 36, 0.06, -0.3));
	feat();
	shot(T_RIGHT - 0.05, GA, fc(rex, 2.0, 0.6, 46, 0.03, -0.25));
	feat(rex);
	// R001
	shot(T_R1, GA, fc(rex, 2.0, -0.6, 34, 0.1));
	feat(rex);
	shot(T_R1 + 1.0, GA, fc(rex, 2.2, -0.7, 38, 0.06));
	feat(rex);
	shot(T_OPEN - 0.15, GA, (_t, u) => fixed(mv(V(0.8, 2.0, 3.8), V(0.8, 2.1, 4.6), u), V(0, 1.8, WALL_Z), 40, 0.002));
	feat();
	// N007
	shot(T_OUT, OP, (_t, u) => fixed(mv(V(-1.0, 2.2, 16.5), V(-0.8, 2.2, 16.0), u), V(0, 1.4, 11.0), 42, 0.0015));
	feat();
	shot(T_OUT + 1.0, OP, (_t, u) => fixed(mv(V(5.5, 4.5, 30), V(5.0, 4.2, 29), u), carr.g.position.clone().add(V(0, 1.2, 0)), 40, 0.002));
	feat();
	shot(T_HOSP2 - 0.1, OP, (_t, u) => fixed(mv(V(1.0, 1.8, 7.0), V(1.4, 1.8, 6.6), u), HOSP.clone().add(V(-2.5, 1.6, 0.8)), 42, 0.0015));
	feat();
	shot(T_HOSP2 + 0.9, OP, (_t, u) => fixed(mv(V(2.5, 7.5, 7.5), V(2.7, 7.4, 7.2), u), HOSP.clone().add(V(-2.3, 2.6, 0.65)), 26, 0.0015));
	feat();
	shot(T_HOSP2 + 1.75, OP, fc(cousin, 1.8, 0.2, 36, 0.06));
	feat(cousin);
	shot(T_SHARE - 0.05, OP, (_t, u) => drift(pairCam(rex, cousin, 8.5, 1, 0.4, 46), u, 0.03));
	feat(rex, cousin);
	shot(T_SHARE + 0.95, OP, fc(cousin, 1.7, 0.45, 32, 0.06));
	feat(cousin);
	// N008 + panel: faces below the panel
	const finLook = V(CART.x + 0.85, 2.7, CART.z + 3.2);
	shot(T_FIN, OP, (_t, u) => fixed(mv(V(CART.x + 0.85, 1.6, CART.z + 11.0), V(CART.x + 0.85, 1.6, CART.z + 10.6), u), finLook, 50, 0.0015));
	feat(rex, cousin);
	shot(T_FIN + 1.1, OP, (_t, u) => fixed(mv(V(CART.x + 2.4, 1.6, CART.z + 10.8), V(CART.x + 2.2, 1.6, CART.z + 10.5), u), finLook, 50, 0.0015));
	feat(rex, cousin);
	shot(T_FIN + 2.2, OP, (_t, u) => fixed(mv(V(CART.x - 0.6, 1.6, CART.z + 10.8), V(CART.x - 0.4, 1.6, CART.z + 10.5), u), finLook, 50, 0.0015));
	feat(rex, cousin);

	// ---------- per-frame apply ----------
	const apply = (t: number): FrameInfo => {
		const { id, sh, u } = K.shotAt(t, DURATION);
		story.clear();
		for (const a of featMap.get(id) ?? [rex]) story.add(a);
		F = { cam: null as unknown as Cam, shot: id, set: sh.set, warm: 0, contacts: [], air: new Set(), held: new Set(), flash: 0 };
		stageAll(t);
		L.hemi.intensity = 1.2;
		L.sun.intensity = 2.8;
		scene.updateMatrixWorld(true);
		F.cam = sh.cam(t, u);
		return F;
	};
	void insertAt;
	return { apply, shots: K.shots, all, story, counters, scene, L, props, named: { rex, cousin, kakek } };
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
