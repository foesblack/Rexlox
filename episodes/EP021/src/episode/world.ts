/**
 * EP021 "Di Dunia Ini, AIR Lebih Mahal dari RUMAH" — direction (3D style).
 * Script LOCKED (naskah.txt), narration eleven_v4. All timing from src/data/utterances.json.
 *
 * A dry town: one bottle of water costs more than a house. Every family gets one small
 * jerrycan a day; the fountain is closed. You follow a dripping pipe from the old station
 * into a tunnel and find an underground lake full to the ceiling, a closed valve and
 * Juragan Air's notebook. His guards catch you; he offers free water for life if you keep
 * quiet. "If the lake is yours, why are you afraid?" Your friend puts the notebook on the
 * hall screen. The whole town comes, Juragan bows and turns the tap, the fountain runs.
 */
import * as THREE from 'three';
import { BOARD, CAVE, CONTROL, DESK, FOUNTAIN, HALL, HOME, KITCHEN_TABLE, OFFICE, PEDESTAL, SALE_HOUSE, SCREEN, SHORE_Z, STAND, STATION, VALVE, buildBottle, buildBucket, buildJerrycan, buildNotebook, buildPhone, buildStream, buildWorld } from '../three/water';
import { daylight } from '../three/light';
import { buildPost } from '../three/post';
import { type Actor, type Face, SPECS, type Spec, buildR6 } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { makeRng } from '../three/util';
import { ANGRY, type Cam, E, type FrameInfo, HAPPY, SAD, SHOCK, S, V, W, WORRY, createKit, faceTo, lerp, seg } from './kit';

export type { Cam, FrameInfo };

/** = narasi.mp3 length (77.43 s) */
export const DURATION = 77.4;
export const FLASHES: number[] = [];
export const FLASH_AT = -10;
export const PANEL_AT = 74.66;
export const HUD_RECT = { x0: 80, x1: 1060, y0: 100, y1: 410 };
export const hudAt = (_t: number): { text: string; good: boolean; pulse: number; start?: number; end?: number } | null => null;
export const floorAt = (_x: number, _z: number) => 0;

// ---- beats ----
const T_DRY = S('N002') - 0.05;
const T_QUEUE = S('N003') - 0.1;
const T_GIVE = W('N003', 6) - 0.1;
const T_HOME = W('N003', 9) - 0.1;
const T_POUR = W('N003', 14) - 0.15;
const T_ANN = S('N004') - 0.1;
const T_CLOSED = W('N004', 6) - 0.05;
const T_JUR = W('N004', 7) - 0.15;
const T_STATION = S('N005') - 0.1;
const T_DRIP = W('N005', 6) - 0.1;
const T_FOLLOW = W('N005', 10) - 0.1;
const T_TUNNEL = W('N005', 13) - 0.15;
const T_LAKE = W('N006', 3) - 0.15;
const T_CTRL = S('N007') - 0.1;
const T_VALVE = W('N007', 3) - 0.1;
const T_BOOK = W('N007', 6) - 0.1;
const T_PICK = W('N007', 8) + 0.1;
const T_GUARDS = S('N008') - 0.1;
const T_OFFICE = W('N008', 6) - 0.25;
const T_OFFER = W('N008', 10) - 0.1;
const T_HUSH = W('N008', 15) - 0.1;
const T_R1 = S('R001') - 0.1;
const T_NOANS = S('N009') - 0.1;
const T_HALL = W('N009', 8) - 0.2;
const T_SCREEN = W('N009', 15) - 0.1;
const T_TOWN2 = S('N010') - 0.1;
const T_BOW = W('N010', 5) - 0.1;
const T_TURN = W('N010', 7) - 0.1;
const T_FLOW = W('N010', 11) - 0.05;
const T_CHEER = W('N010', 16) - 0.1;
const T_ADIK = S('N011') - 0.1;
const T_PLAY = W('N011', 10) - 0.1;
const T_FIN = PANEL_AT - 0.02;

type SetName = 'town' | 'home' | 'station' | 'tunnel' | 'lake' | 'ctrl' | 'office' | 'hall' | 'town2';
const setAt = (t: number): SetName => {
	if (t < T_HOME) return 'town';
	if (t < T_ANN) return 'home';
	if (t < T_STATION) return 'town';
	if (t < T_TUNNEL) return 'station';
	if (t < T_LAKE) return 'tunnel';
	if (t < T_CTRL) return 'lake';
	if (t < T_OFFICE) return 'ctrl';
	if (t < T_HALL) return 'office';
	if (t < T_TOWN2) return 'hall';
	return 'town2';
};

// ---- places ----
const REX_PED = V(-4.6, 0, 6.0);
const ADIK_SKY = V(2.3, 0, 6.2);
const REX_SKY = V(-0.2, 0, 7.0);
const Q0 = V(STAND.x, 0, STAND.z + 1.25); // front of the queue (Rex)
const KEEPER = V(STAND.x, 0, STAND.z - 1.15);
const IBU_K = V(KITCHEN_TABLE.x + 0.3, 0, KITCHEN_TABLE.z - 1.35);
const REX_K = V(KITCHEN_TABLE.x + 2.2, 0, KITCHEN_TABLE.z + 1.0);
const ADIK_K = V(KITCHEN_TABLE.x - 2.0, 0, KITCHEN_TABLE.z + 1.4);
const JUR_TALK = V(1.6, 0, -6.8);
const REX_ANN = V(0.6, 0, 6.2);
const ADIK_ANN = V(-1.6, 0, 6.8);
const ST_A = V(STATION.x - 4.0, 0, STATION.z - 1.4);
const ST_B = V(STATION.x + 3.5, 0, STATION.z - 1.8);
const TN_A = V(CAVE.x, 0, CAVE.z + 11.5);
const TN_B = V(CAVE.x, 0, CAVE.z + 0.6);
const SHORE = V(CAVE.x, 0, SHORE_Z + 0.9);
const CT_IN = V(CONTROL.x - 1.2, 0, CONTROL.z - 0.4);
const CT_DESK = V(CONTROL.x + 0.6, 0, CONTROL.z + 0.35);
const G1_A = V(CONTROL.x - 4.8, 0, CONTROL.z - 0.1);
const G1_B = V(CONTROL.x - 0.95, 0, CONTROL.z - 0.1);
const G2_A = V(CONTROL.x + 1.3, 0, CONTROL.z - 3.9);
const G2_B = V(CONTROL.x + 1.3, 0, CONTROL.z - 0.6);
const REX_OFF = V(DESK.x, 0, DESK.z + 2.4);
const G1_OFF = V(DESK.x - 1.8, 0, DESK.z + 3.6);
const G2_OFF = V(DESK.x + 1.8, 0, DESK.z + 3.6);
const JUR_OFF = V(DESK.x, 0, DESK.z - 1.1);
const FRIEND_H = V(HALL.x + 2.6, 0, HALL.z - 3.2);
const arc = (th: number, r: number, y = 0) => V(Math.sin(th) * r, y, Math.cos(th) * r);
const JUR_VALVE = arc(1.6, 4.9);
const JUR_BOW = arc(0.3, 4.9);
const REX_F = arc(-0.3, 4.9);
const IBU_F = arc(-1.2, 4.9);
const AYAH_F = arc(-1.65, 4.9);
const ADIK_F = arc(1.0, 1.85, FOUNTAIN.floor);
const FRIEND_F = arc(-0.75, 4.9);

export function buildDirector(scene: THREE.Scene) {
	const W0 = buildWorld(scene);
	const L = daylight(scene);
	const K = createKit(scene);
	const { all, counters, props, mk, addProp, reset, place, sit, waveCam, cheer, armsCrossed, point, handsUp, walkTo, breatheIdle, speaks, faceOf, headOf, faceCam, drift, fixed, mv, insertAt, shot } = K;

	// ---------- cast ----------
	const rex = mk(buildRexActor());
	const heartTex = (g: CanvasRenderingContext2D, w: number, h: number) => {
		g.fillStyle = '#f46bbe';
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#ffffff';
		const cx = w / 2, cy = h * 0.45, r = 34;
		g.beginPath();
		g.arc(cx - r * 0.55, cy - r * 0.2, r * 0.6, Math.PI, 0);
		g.arc(cx + r * 0.55, cy - r * 0.2, r * 0.6, Math.PI, 0);
		g.lineTo(cx, cy + r * 0.95);
		g.closePath();
		g.fill();
	};
	const KID = { torsoW: 230 / 260, torsoH: 180 / 238, legH: 152 / 168, armH: 190 / 250, armW: 96 / 110 };
	const adik = mk(buildR6({ skin: 0xf8d038, top: 0xf46bbe, topTex: heartTex, sleeve: 0.4, pants: 0xf8d038, skirt: { color: 0x96479e, cover: 0.5 }, shoes: 0xf46bbe, hair: 'pigtails', bow: 0xf06bb4, hairColor: 0x7a4b2e, lashes: true, brow: '#5e3720', scale: KID }));
	const ibu = mk(buildR6(SPECS.ibu));
	const ayah = mk(buildR6(SPECS.ayah));
	const juragan = mk(buildR6({ skin: 0xf8d038, top: 0x23283a, sleeve: 1, pants: 0x23283a, shoes: 0x111114, hair: 'ayah', hairColor: 0x1a120c, tie: 0xe8b830, beard: true, brow: '#2a1a10' }));
	const guardSpec: Spec = { skin: 0xf8d038, top: 0x3c4a5c, sleeve: 1, pants: 0x2a3340, shoes: 0x111114, hair: 'cap', capColor: 0x22303e, hairColor: 0x1a120c, brow: '#2a1a10' };
	const g1 = mk(buildR6(guardSpec));
	const g2 = mk(buildR6({ ...guardSpec, skin: 0xe0ac69 }));
	const friend = mk(buildR6({ skin: 0xf8d038, top: 0x4fbf5a, sleeve: 0.45, pants: 0x2a3a6a, shoes: 0xffffff, hair: 'kid', hairColor: 0x3a2414, scale: KID }));
	const keeper = mk(buildR6({ skin: 0xe0ac69, top: 0x2f7fe0, sleeve: 0.45, pants: 0x3a3a44, shoes: 0x222228, hair: 'cap', capColor: 0xffffff, hairColor: 0x1a120c, faceStyle: 'classic' }));
	const rng = makeRng(77);
	const tops = [0xe8443a, 0xf0a020, 0x8a5ad0, 0x30a0a0, 0xd06a9a, 0x6a8a3a, 0xc8a96a, 0x4a6ad0, 0xe07040, 0x50b080];
	const hairs: Spec['hair'][] = ['short', 'long', 'kid', 'pony', 'bacon', 'cap', 'short', 'pony', 'bald', 'long'];
	const crowd: Actor[] = tops.map((top, i) =>
		mk(buildR6({ skin: [0xf8d038, 0xe0ac69, 0xffdbac, 0xc68642][i % 4], top, sleeve: 0.45 + (i % 3) * 0.2, pants: [0x2a3a6a, 0x3a3a44, 0x6b4a2a][i % 3], shoes: 0x222228, hair: hairs[i], capColor: 0xe8443a, hairColor: [0x1a120c, 0x5a3a1a, 0x2a1a10][i % 3], faceStyle: 'classic' }), i % 4 === 3 ? 0.9 : 1),
	);
	void rng;
	speaks(rex, 'R');
	const story = new Set<Actor>([rex]);
	const featMap = new Map<number, Actor[]>();

	// ---------- props ----------
	const jerry = addProp(buildJerrycan(0x2f7fe0, 0.8), rex.arms[1]);
	jerry.position.set(0, -1.05, 0.05);
	const keeperJerry = addProp(buildJerrycan(0x2f7fe0, 0.8), keeper.arms[1]);
	keeperJerry.position.set(0, -1.05, 0.05);
	const bowl = buildBucket();
	addProp(bowl.g, ibu.arms[1]);
	bowl.g.position.set(0, -1.0, 0.25);
	bowl.g.scale.setScalar(0.7);
	const bucket = buildBucket();
	addProp(bucket.g);
	const stream = buildStream(0.035);
	scene.add(stream);
	const offerBottle = addProp(buildBottle(1.3), juragan.arms[1]);
	offerBottle.position.set(0, -1.1, 0.15);
	const phone = addProp(buildPhone(), friend.arms[1]);
	phone.position.set(0, -0.8, 0.22);
	phone.rotation.x = -0.6;
	const heldBook = buildNotebook(W0.book.tex);
	addProp(heldBook.g);
	const held = [jerry, keeperJerry, bowl.g, offerBottle, phone, heldBook.g];
	const jerries = crowd.slice(0, 5).map((a) => {
		const j = addProp(buildJerrycan([0x2f7fe0, 0xe8443a, 0x4fbf5a, 0xf0a020, 0x8a5ad0][crowd.indexOf(a)], 0.8), a.arms[0]);
		j.position.set(0, -1.05, 0.05);
		return j;
	});
	held.push(...jerries);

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
	const mime = (t: number, t0: number, t1: number) => (t < t0 || t > t1 ? 0 : 0.3 + 0.5 * Math.abs(Math.sin((t - t0) * 11)));
	const lookUp = (a: Actor, k: number) => (a.head.rotation.x = -0.35 * k);

	// ---------- staging ----------
	const stageAll = (t: number) => {
		for (const a of all) {
			reset(a);
			a.root.visible = false;
		}
		for (const p of props) p.visible = false;
		for (const h of held) F.held.add(h);
		stream.visible = false;
		const set = setAt(t);
		const fountain = set === 'town2' ? seg(t, T_FLOW, T_FLOW + 0.8) : 0;
		W0.update(t, { closed: t >= T_CLOSED && set !== 'town2' ? true : t >= T_CLOSED && t < T_FLOW, fountain, dripT: set === 'station' ? 1 : 0, cave: set === 'tunnel' || set === 'lake' || set === 'ctrl' ? 1 : 0, screen: t >= T_SCREEN ? 1 : 0 });
		W0.valveWheel.rotation.z = set === 'town2' ? -Math.PI * 2.5 * seg(t, T_TURN + 0.5, T_FLOW) : 0;
		W0.book.g.visible = !(t >= T_PICK && set === 'ctrl');
		W0.board.visible = set !== 'town2';
		if (set === 'town') stageTown(t);
		else if (set === 'home') stageHome(t);
		else if (set === 'station') stageStation(t);
		else if (set === 'tunnel') stageTunnel(t);
		else if (set === 'lake') stageLake(t);
		else if (set === 'ctrl') stageCtrl(t);
		else if (set === 'office') stageOffice(t);
		else if (set === 'hall') stageHall(t);
		else stageEnd(t);
	};
	const show = (...as: Actor[]) => as.forEach((a) => (a.root.visible = true));

	// N001..N004 in the dry town
	const stageTown = (t: number) => {
		show(rex, adik);
		// crowd: queue at the stand, a few at the board
		crowd.forEach((a, i) => {
			show(a);
			if (i < 5) {
				stand(a, V(STAND.x + (i % 2 ? 0.15 : -0.15), 0, Q0.z + 1.6 * (i + 1)), Math.PI, t, i);
				jerries[i].visible = true;
				a.arms[0].rotation.x = 0;
			} else if (t < T_ANN) {
				a.root.visible = false;
			} else {
				const k = i - 7;
				const p = V(BOARD.x + Math.sin(0.5) * (2.6 + (i % 2) * 0.9) + Math.cos(0.5) * k * 1.6, 0, BOARD.z + Math.cos(0.5) * (2.6 + (i % 2) * 0.9) - Math.sin(0.5) * k * 1.6);
				stand(a, p, faceTo(p, BOARD), t, i);
				faceOf(a, t, t >= T_CLOSED ? SAD : {});
			}
		});
		show(keeper);
		stand(keeper, KEEPER, 0, t, 9);
		faceOf(keeper, t, {});
		if (t < T_DRY) {
			// the precious bottle
			stand(rex, REX_PED, faceTo(REX_PED, PEDESTAL), t, 1);
			rex.root.rotation.y = turn(faceTo(REX_PED, PEDESTAL), faceTo(REX_PED, SALE_HOUSE), t, W('N001', 8) - 0.4, 0.4);
			faceOf(rex, t, t >= W('N001', 5) - 0.1 ? SHOCK : { mouth: 'o', open: 0.3 });
			stand(adik, ADIK_SKY, Math.PI * 0.9, t, 3);
			faceOf(adik, t, {});
		} else if (t < T_QUEUE) {
			// dry sea, dry river, no rain
			stand(rex, REX_SKY, 0.4, t, 1);
			faceOf(rex, t, SAD);
			stand(adik, ADIK_SKY, -0.25, t, 3);
			lookUp(adik, seg(t, W('N002', 5) - 0.3, W('N002', 5)));
			faceOf(adik, t, { mouth: 'o', open: 0.25, lookY: 0.6 });
		} else if (t < T_HOME) {
			// the queue: Rex at the front gets one small jerrycan
			stand(rex, Q0, Math.PI, t, 1);
			stand(adik, V(Q0.x - 2.0, 0, Q0.z + 0.8), Math.PI * 0.8, t, 3);
			faceOf(adik, t, SAD);
			const k = seg(t, T_GIVE - 0.4, T_GIVE);
			keeperJerry.visible = t < T_GIVE + 0.2;
			keeper.arms[1].rotation.x = -1.2 * k * (1 - seg(t, T_GIVE + 0.2, T_GIVE + 0.5));
			jerry.visible = t >= T_GIVE + 0.2;
			rex.arms[1].rotation.x = -1.1 * seg(t, T_GIVE - 0.2, T_GIVE + 0.1) * (1 - seg(t, T_GIVE + 0.5, T_GIVE + 0.9));
			faceOf(rex, t, t >= T_GIVE + 0.4 ? SAD : { mouth: 'flat' });
		} else {
			// N004: the notice, Juragan's speech
			stand(rex, REX_ANN, Math.PI, t, 1);
			stand(adik, ADIK_ANN, Math.PI * 1.05, t, 3);
			faceOf(adik, t, t >= T_CLOSED ? SAD : {});
			let rf: Partial<Face> = { mouth: 'flat' };
			if (t >= T_CLOSED) rf = SHOCK;
			if (t >= W('N004', 10) - 0.1) rf = { mouth: 'flat', browTilt: -0.25, lookX: 0.2 };
			faceOf(rex, t, rf);
			show(juragan);
			stand(juragan, JUR_TALK, 0, t, 5);
			const sad = t >= W('N004', 10) - 0.2;
			juragan.arms[0].rotation.x = juragan.arms[1].rotation.x = -0.7 * seg(t, T_JUR, T_JUR + 0.3) + (sad ? 0.4 * seg(t, W('N004', 10) - 0.2, W('N004', 10) + 0.1) : 0);
			juragan.arms[0].rotation.z = 0.4 * seg(t, T_JUR, T_JUR + 0.3);
			juragan.arms[1].rotation.z = -0.4 * seg(t, T_JUR, T_JUR + 0.3);
			const m = mime(t, T_JUR + 0.1, E('N004') - 0.05);
			faceOf(juragan, t, sad ? { mouth: 'o', open: m * 0.6, browTilt: 0.35, brow: 1 } : { mouth: 'grin', open: m * 0.7 });
		}
	};

	const stageHome = (t: number) => {
		show(ibu, rex, adik);
		stand(ibu, IBU_K, 0, t, 4);
		const pour = seg(t, T_POUR, T_POUR + 0.3);
		bowl.g.visible = true;
		ibu.arms[1].rotation.x = -1.0 - 0.35 * pour;
		ibu.arms[1].rotation.z = 0.25 * pour;
		bucket.g.visible = true;
		bucket.g.position.set(IBU_K.x + 0.55, 0, IBU_K.z + 0.95);
		bucket.water.position.y = 0.1 + 0.06 * seg(t, T_POUR + 0.3, T_POUR + 1.3);
		if (t >= T_POUR + 0.25) {
			stream.visible = true;
			stream.position.set(IBU_K.x + 0.55, 1.0, IBU_K.z + 0.95);
			stream.scale.y = 0.85;
		}
		faceOf(ibu, t, { mouth: 'smile', browTilt: 0.3, brow: 1, lookY: -0.4 });
		stand(rex, REX_K, faceTo(REX_K, IBU_K), t, 1);
		faceOf(rex, t, SAD);
		stand(adik, ADIK_K, faceTo(ADIK_K, IBU_K), t, 3);
		faceOf(adik, t, SAD);
	};

	const stageStation = (t: number) => {
		show(rex);
		if (t < T_FOLLOW) {
			stand(rex, ST_A, 2.3, t, 1);
			lookUp(rex, seg(t, T_DRIP - 0.3, T_DRIP + 0.1));
			faceOf(rex, t, t >= T_DRIP ? { mouth: 'o', open: 0.5, lookY: 0.5, brow: 1 } : { mouth: 'flat' });
		} else {
			walkTo(rex, ST_A, ST_B, t, T_FOLLOW, T_TUNNEL + 0.3, 1.5);
			faceOf(rex, t, { mouth: 'flat', browTilt: -0.15 });
		}
	};
	const stageTunnel = (t: number) => {
		show(rex);
		walkTo(rex, TN_A, TN_B, t, T_TUNNEL - 0.2, T_LAKE + 0.1, 1.5);
		faceOf(rex, t, { mouth: 'o', open: 0.25, pupil: 0.85 });
	};
	const stageLake = (t: number) => {
		show(rex);
		walkTo(rex, TN_B, SHORE, t, T_LAKE - 0.1, T_LAKE + 1.0, 1.2);
		if (t >= T_LAKE + 1.0) stand(rex, SHORE, Math.PI, t, 1);
		lookUp(rex, seg(t, W('N006', 6) - 0.2, W('N006', 6) + 0.3) * (1 - seg(t, W('N006', 10) - 0.4, W('N006', 10))));
		faceOf(rex, t, t >= T_LAKE + 0.1 ? { ...SHOCK, pupil: 0.7 } : {});
	};
	const stageCtrl = (t: number) => {
		show(rex);
		if (t < T_BOOK) {
			if (t < T_CTRL + 0.9) walkTo(rex, V(CONTROL.x - 3.6, 0, CONTROL.z - 2.2), CT_IN, t, T_CTRL - 0.1, T_CTRL + 0.9, 1.4);
			else stand(rex, CT_IN, turn(faceTo(V(CONTROL.x - 3.6, 0, CONTROL.z - 2.2), CT_IN), Math.PI / 2, t, T_CTRL + 0.9, 0.35), t, 1);
			faceOf(rex, t, t >= T_VALVE + 0.3 ? { mouth: 'o', open: 0.4, browTilt: -0.2 } : { mouth: 'flat' });
		} else if (t < T_PICK) {
			walkTo(rex, CT_IN, CT_DESK, t, T_BOOK, T_PICK - 0.05, 1.4);
			faceOf(rex, t, { mouth: 'flat' });
		} else {
			stand(rex, CT_DESK, turn(0, Math.PI, t, T_PICK, 0.4), t, 1);
			heldBook.g.visible = true;
			const ry = rex.root.rotation.y;
			heldBook.g.position.copy(CT_DESK).add(V(Math.sin(ry) * 0.62, 1.2, Math.cos(ry) * 0.62));
			heldBook.g.rotation.order = 'YXZ';
			heldBook.g.rotation.set(-0.35, ry, 0);
			rex.arms[0].rotation.x = rex.arms[1].rotation.x = -1.1;
			rex.arms[0].rotation.z = 0.25;
			rex.arms[1].rotation.z = -0.25;
			lookUp(rex, -1);
			faceOf(rex, t, t >= W('N007', 13) ? SHOCK : { mouth: 'o', open: 0.35, lookY: -0.6 });
			if (t >= W('N007', 17)) faceOf(rex, t, { ...ANGRY, open: 0.3, lookY: -0.3 });
		}
		// guards arrive
		if (t >= T_GUARDS) {
			show(g1, g2);
			walkTo(g1, G1_A, G1_B, t, T_GUARDS, T_GUARDS + 1.0, 1.6);
			walkTo(g2, G2_A, G2_B, t, T_GUARDS, T_GUARDS + 1.0, 1.6);
			if (t >= T_GUARDS + 1.0) {
				g1.root.rotation.y = turn(faceTo(G1_A, G1_B), faceTo(G1_B, CT_DESK), t, T_GUARDS + 1.0, 0.3);
				g2.root.rotation.y = turn(faceTo(G2_A, G2_B), faceTo(G2_B, CT_DESK), t, T_GUARDS + 1.0, 0.3);
			}
			faceOf(g1, t, { mouth: 'flat', browTilt: -0.3 });
			faceOf(g2, t, { mouth: 'flat', browTilt: -0.3 });
			heldBook.g.visible = false;
			handsUp(rex, seg(t, T_GUARDS + 0.3, T_GUARDS + 0.6));
			rex.arms[0].rotation.x = rex.arms[1].rotation.x = -2.6 * seg(t, T_GUARDS + 0.3, T_GUARDS + 0.6);
			faceOf(rex, t, SHOCK);
		}
	};
	const stageOffice = (t: number) => {
		show(rex, juragan, g1, g2);
		stand(rex, REX_OFF, Math.PI, t, 1);
		stand(g1, G1_OFF, Math.PI * 0.95, t, 6);
		stand(g2, G2_OFF, -Math.PI * 0.95, t, 7);
		armsCrossed(g1, 1);
		armsCrossed(g2, 1);
		faceOf(g1, t, { mouth: 'flat', browTilt: -0.3 });
		faceOf(g2, t, { mouth: 'flat', browTilt: -0.3 });
		place(juragan, JUR_OFF, 0);
		sit(juragan, 0.7);
		let jf: Partial<Face> = { mouth: 'grin', open: 0.3, browTilt: -0.2 };
		if (t >= T_OFFER - 0.1 && t < T_R1) {
			offerBottle.visible = t < T_HUSH;
			juragan.arms[1].rotation.x = -1.3 * seg(t, T_OFFER - 0.1, T_OFFER + 0.25) * (1 - seg(t, T_HUSH - 0.2, T_HUSH));
			jf = { mouth: 'grin', open: mime(t, T_OFFER, T_HUSH - 0.1) * 0.6 + 0.2, eyes: 'open', browTilt: -0.2 };
		}
		if (t >= T_HUSH - 0.1 && t < T_R1) {
			juragan.arms[1].rotation.x = -2.5 * seg(t, T_HUSH - 0.1, T_HUSH + 0.2);
			juragan.arms[1].rotation.z = 0.35 * seg(t, T_HUSH - 0.1, T_HUSH + 0.2);
			jf = { mouth: 'flat', browTilt: -0.3, eyes: 'open' };
		}
		if (t >= T_R1) jf = { mouth: 'flat', browTilt: 0.2, pupil: 0.8 };
		if (t >= W('R001', 6) - 0.1) jf = { ...WORRY, sweat: seg(t, W('R001', 6), W('R001', 8)) };
		if (t >= T_NOANS) jf = { mouth: 'o', open: 0.35 + 0.1 * Math.sin(t * 9), brow: 1, browTilt: 0.4, sweat: 1, pupil: 0.6 };
		faceOf(juragan, t, jf);
		let rf: Partial<Face> = { mouth: 'flat', browTilt: 0.2 };
		if (t >= T_OFFER) rf = { mouth: 'o', open: 0.3, brow: 1 };
		if (t >= T_HUSH) rf = { mouth: 'frown', browTilt: 0.25 };
		if (t >= T_R1) rf = { mouth: 'flat', browTilt: W('R001', 6) - 0.1 <= t ? -0.35 : 0.2 };
		if (t >= W('R001', 6) - 0.1 && t < E('R001')) point(rex, seg(t, W('R001', 6) - 0.1, W('R001', 6) + 0.2), t);
		if (t >= T_NOANS) rf = { mouth: 'smile', browTilt: -0.25 };
		faceOf(rex, t, rf);
		if (t >= T_NOANS + 0.9) {
			g1.head.rotation.y = 0.6 * seg(t, T_NOANS + 0.9, T_NOANS + 1.2);
			g2.head.rotation.y = -0.6 * seg(t, T_NOANS + 0.9, T_NOANS + 1.2);
			faceOf(g1, t, { mouth: 'o', open: 0.3, brow: 1 });
			faceOf(g2, t, { mouth: 'o', open: 0.3, brow: 1 });
		}
	};
	const stageHall = (t: number) => {
		show(friend);
		stand(friend, FRIEND_H, 0, t, 8);
		phone.visible = true;
		friend.arms[1].rotation.x = -1.2;
		faceOf(friend, t, t >= T_SCREEN ? HAPPY : { mouth: 'grin', open: 0.3, eyes: 'open', lookY: -0.4 });
		crowd.forEach((a, i) => {
			show(a);
			const p = V(HALL.x - 4.5 + (i % 5) * 2.25 + (i >= 5 ? 1.1 : 0), 0, HALL.z + 1.0 + Math.floor(i / 5) * 2.0);
			stand(a, p, Math.PI, t, i);
			if (t >= T_SCREEN + 0.3) {
				a.head.rotation.x = -0.15;
				cheer(a, t, seg(t, T_SCREEN + 0.4 + (i % 3) * 0.1, T_SCREEN + 0.8) * (i % 2), i);
			}
		});
	};
	const stageEnd = (t: number) => {
		show(rex, ibu, ayah, adik, juragan, friend);
		// crowd walks in, then stands in a ring around the fountain
		crowd.forEach((a, i) => {
			show(a);
			const p = arc(2.4 + 0.44 * Math.floor(i / 2) + (i % 2) * 0.22, i % 2 ? 7.2 : 5.6);
			const from = p.clone().multiplyScalar(1.2);
			if (t < T_TOWN2 + 1.3) walkTo(a, from, p, t, T_TOWN2 - 0.3, T_TOWN2 + 1.3, 1.6);
			else stand(a, p, faceTo(p, V(0, 0, 0)), t, i);
			faceOf(a, t, t >= T_FLOW ? HAPPY : {});
			if (t >= T_CHEER) cheer(a, t, seg(t, T_CHEER + (i % 4) * 0.08, T_CHEER + 0.4), i);
		});
		const center = V(0, 0, 0);
		stand(rex, REX_F, faceTo(REX_F, center), t, 1);
		stand(ibu, IBU_F, faceTo(IBU_F, center), t, 4);
		stand(ayah, AYAH_F, faceTo(AYAH_F, center), t, 5);
		stand(friend, FRIEND_F, faceTo(FRIEND_F, center) + 0.4, t, 8);
		for (const a of [rex, ibu, ayah, friend]) {
			faceOf(a, t, t >= T_FLOW ? HAPPY : { mouth: 'smile' });
			if (t >= T_CHEER) cheer(a, t, seg(t, T_CHEER, T_CHEER + 0.4), all.indexOf(a));
		}
		if (t >= T_FIN - 0.5) {
			rex.root.rotation.y = turn(faceTo(REX_F, center), 0, t, T_FIN - 0.5, 0.4);
			waveCam(rex, t, seg(t, T_FIN + 0.3, T_FIN + 0.7), 0);
		}
		// Adik under the fountain
		place(adik, ADIK_F, 1.0);
		breatheIdle(adik, t, 3);
		adik.root.position.y = FOUNTAIN.floor;
		faceOf(adik, t, t >= T_FLOW ? { mouth: 'grin', open: 0.5 + 0.4 * Math.abs(Math.sin(t * 6)), eyes: 'smile' } : { mouth: 'flat', lookY: 0.4 });
		if (t >= T_FLOW + 0.3) cheer(adik, t, seg(t, T_FLOW + 0.3, T_FLOW + 0.7), 2);
		// Juragan bows, then turns the tap
		if (t < T_TURN) {
			stand(juragan, JUR_BOW, faceTo(JUR_BOW, center), t, 5);
			const b = seg(t, T_BOW, T_BOW + 0.4);
			juragan.body.rotation.x = 0.35 * b;
			juragan.head.rotation.x = 0.3 * b;
			faceOf(juragan, t, SAD);
		} else if (t < T_TURN + 0.5) {
			walkTo(juragan, JUR_BOW, JUR_VALVE, t, T_TURN, T_TURN + 0.5, 1.4);
			faceOf(juragan, t, SAD);
		} else {
			stand(juragan, JUR_VALVE, Math.PI, t, 5);
			const k = seg(t, T_TURN + 0.5, T_TURN + 0.7) * (1 - seg(t, T_FLOW + 0.1, T_FLOW + 0.4));
			juragan.arms[0].rotation.x = juragan.arms[1].rotation.x = -1.1 * k;
			juragan.arms[0].rotation.z = 0.3 * k + Math.sin(t * 6) * 0.1 * k;
			juragan.arms[1].rotation.z = -0.3 * k - Math.sin(t * 6) * 0.1 * k;
			if (t >= T_FLOW + 0.4) juragan.root.rotation.y = turn(Math.PI, 0.4, t, T_FLOW + 0.4, 0.4);
			faceOf(juragan, t, t >= T_FLOW ? { mouth: 'smile', browTilt: 0.2 } : { mouth: 'flat', browTilt: 0.3 });
		}
	};

	// ---------- shots ----------
	const T = 'town';
	const feat = (...as: Actor[]) => featMap.set(K.shots.length - 1, as);
	const headY = (a: Actor, dy = -0.1) => headOf(a).add(V(0, dy, 0));
	// N001
	shot(0.0, T, (_t, u) => fixed(mv(V(-9.5, 6.0, 15.0), V(-9.0, 5.6, 14.0), u), V(-3.0, 1.0, 0.0), 44, 0.0015));
	feat();
	shot(1.0, T, (_t, u) => drift(faceCam(rex, 2.2, 0.6, 0.05, 40, -0.05), u, 0.06));
	feat(rex);
	shot(1.7, T, (_t, u) => insertAt(PEDESTAL.clone().add(V(0, 1.4, 0)), V(0.6, 0.15, 1.6), u, 38));
	feat();
	shot(2.55, T, (_t, u) => drift(faceCam(rex, 2.2, 0.2, 0.05, 40, -0.05), u, 0.1));
	feat(rex);
	shot(3.3, T, (_t, u) => fixed(mv(V(-7.2, 2.0, -1.2), V(-7.4, 2.0, -1.6), u), V(-10.4, 1.6, -6.3), 40, 0.002));
	feat();
	// N002
	shot(T_DRY, T, (_t, u) => fixed(mv(V(-14.0, 2.4, 23.0), V(-14.6, 2.6, 22.2), u), V(-24.0, 1.4, 14.0), 44, 0.0015));
	feat();
	shot(5.75, T, (_t, u) => fixed(mv(V(11.6, 0.9, 4.8), V(11.3, 0.9, 4.6), u), V(9.0, 1.8, 6.0), 44, 0.0015));
	feat();
	shot(7.05, T, (_t, u) => fixed(mv(V(-6.0, 1.6, 11.0), V(-6.0, 1.6, 10.8), u), V(-10.0, 8.0, -2.0), 50, 0.001));
	feat();
	shot(8.15, T, (_t, u) => drift(faceCam(adik, 2.4, 0.2, -0.2, 40, 0.0), u, 0.06));
	feat(adik);
	shot(9.25, T, (_t, u) => drift(faceCam(rex, 2.2, -0.3, 0.05, 40, -0.05), u, 0.06));
	feat(rex);
	// N003
	shot(T_QUEUE, T, (_t, u) => fixed(mv(V(11.8, 3.2, 6.4), V(11.4, 3.2, 5.8), u), V(6.5, 1.2, -1.0), 44, 0.0015));
	feat();
	shot(11.55, T, (_t, u) => fixed(mv(V(STAND.x + 2.6, 2.4, STAND.z + 1.6), V(STAND.x + 2.5, 2.4, STAND.z + 1.5), u), headY(keeper), 40, 0.003));
	feat(keeper);
	shot(12.45, T, (_t, u) => insertAt(Q0.clone().add(V(0, 1.0, -0.6)), V(1.4, 0.5, 0.6), u, 40));
	feat();
	shot(13.3, T, (_t, u) => drift(faceCam(rex, 2.2, 1.0, 0.05, 40, -0.05), u, 0.06));
	feat(rex);
	shot(T_HOME, 'home', (_t, u) => drift(faceCam(ibu, 2.4, 0.15, 0.1, 40, -0.05), u, 0.06));
	feat(ibu);
	shot(15.05, 'home', (_t, u) => fixed(mv(V(HOME.x + 4.0, 2.6, HOME.z + 4.0), V(HOME.x + 3.7, 2.6, HOME.z + 3.6), u), V(HOME.x, 1.2, HOME.z - 1.2), 44, 0.0015));
	feat();
	shot(15.95, 'home', (_t, u) => insertAt(V(IBU_K.x + 0.55, 0.45, IBU_K.z + 0.95), V(-0.9, 0.9, 1.4), u, 40));
	feat();
	shot(16.75, 'home', (_t, u) => fixed(mv(V(ADIK_K.x + 0.4, 2.1, KITCHEN_TABLE.z - 1.6), V(ADIK_K.x + 0.35, 2.1, KITCHEN_TABLE.z - 1.5), u), headY(adik), 40, 0.003));
	feat(adik);
	// N004
	shot(T_ANN, T, (_t, u) => fixed(mv(V(-1.0, 2.4, 3.2), V(-1.3, 2.4, 2.8), u), BOARD.clone().add(V(0, 1.6, 0)), 40, 0.002));
	feat();
	shot(18.75, T, (_t, u) => drift(faceCam(adik, 2.4, 0.1, 0.05, 40, -0.05), u, 0.06));
	feat(adik);
	shot(19.75, T, (_t, u) => insertAt(BOARD.clone().add(V(0, 1.85, 0)), V(Math.sin(0.5) * 2.4, 0.1, Math.cos(0.5) * 2.4), u, 40));
	feat();
	shot(20.65, T, (_t, u) => drift(faceCam(juragan, 2.4, 0.0, 0.1, 40, -0.05), u, 0.06));
	feat(juragan);
	shot(21.7, T, (_t, u) => drift(faceCam(juragan, 2.2, 0.35, 0.05, 38, -0.05), u, 0.08));
	feat(juragan);
	shot(22.5, T, (_t, u) => drift(faceCam(rex, 2.2, 0.2, 0.05, 40, -0.05), u, 0.06));
	feat(rex);
	// N005 station
	shot(T_STATION, 'station', (_t, u) => fixed(mv(V(STATION.x - 9.0, 2.6, STATION.z + 3.0), V(STATION.x - 8.6, 2.6, STATION.z + 2.6), u), V(STATION.x - 2.0, 1.4, STATION.z - 3.0), 44, 0.0015));
	feat();
	shot(24.45, 'station', (_t, u) => fixed(mv(V(STATION.x - 0.4, 2.2, STATION.z + 1.6), V(STATION.x - 0.5, 2.2, STATION.z + 1.4), u), headY(rex), 40, 0.003));
	feat(rex);
	shot(25.2, 'station', (_t, u) => insertAt(V(STATION.x - 1.5, 2.2, STATION.z - 3.85), V(0.6, -0.1, 1.6), u, 40));
	feat();
	shot(26.0, 'station', (_t, u) => fixed(mv(V(STATION.x - 0.6, 2.1, STATION.z + 1.8), V(STATION.x - 0.5, 2.1, STATION.z + 1.7), u), headY(rex), 42, 0.003));
	feat(rex);
	shot(26.75, 'station', (_t, u) => fixed(mv(V(STATION.x - 0.5, 2.0, STATION.z + 4.2), V(STATION.x + 0.5, 2.0, STATION.z + 4.0), u), headY(rex, -0.4), 44, 0.002));
	feat();
	shot(T_TUNNEL, 'tunnel', (_t, u) => fixed(mv(V(CAVE.x + 0.6, 2.1, CAVE.z + 3.0), V(CAVE.x + 0.6, 2.1, CAVE.z + 2.6), u), headY(rex, -0.2), 42, 0.003));
	feat(rex);
	shot(28.4, 'tunnel', (_t, u) => fixed(mv(V(CAVE.x - 0.8, 2.0, CAVE.z - 2.4), V(CAVE.x - 0.8, 2.0, CAVE.z - 2.7), u), headY(rex, -0.2), 40, 0.003));
	feat(rex);
	// N006 the lake
	shot(T_LAKE, 'lake', (_t, u) => fixed(mv(V(CAVE.x + 0.8, 2.4, CAVE.z + 2.6), V(CAVE.x + 0.8, 2.6, CAVE.z + 2.0), u), V(CAVE.x, 2.0, SHORE_Z - 12), 50, 0.001));
	feat();
	shot(30.95, 'lake', (_t, u) => fixed(V(CAVE.x - 2.0, 1.4, SHORE_Z - 0.4), V(CAVE.x + 1.0, lerp(2.0, 7.0, u), SHORE_Z - 14), 50, 0.001));
	feat();
	shot(32.0, 'lake', (_t, u) => fixed(mv(V(CAVE.x + 0.8, 2.0, SHORE_Z - 2.9), V(CAVE.x + 0.7, 2.0, SHORE_Z - 2.6), u), headY(rex), 40, 0.003));
	feat(rex);
	shot(33.3, 'lake', (_t, u) => fixed(mv(V(CAVE.x - 6.0, 3.6, SHORE_Z + 1.0), V(CAVE.x - 5.0, 3.8, SHORE_Z + 0.4), u), V(CAVE.x + 2.0, 2.0, SHORE_Z - 10), 50, 0.001));
	feat();
	// N007 control room
	shot(T_CTRL, 'ctrl', (_t, u) => fixed(mv(V(CONTROL.x - 3.0, 2.6, CONTROL.z - 6.0), V(CONTROL.x - 2.6, 2.6, CONTROL.z - 5.6), u), V(CONTROL.x, 1.4, CONTROL.z), 44, 0.0015));
	feat();
	shot(35.95, 'ctrl', (_t, u) => fixed(mv(V(CONTROL.x + 1.4, 2.1, CONTROL.z - 2.9), V(CONTROL.x + 1.3, 2.1, CONTROL.z - 2.7), u), headY(rex), 40, 0.003));
	feat(rex);
	shot(36.6, 'ctrl', (_t, u) => insertAt(V(CONTROL.x + 2.2, 1.45, CONTROL.z - 0.4), V(-1.6, 0.2, -0.5), u, 40));
	feat();
	shot(37.6, 'ctrl', (_t, u) => fixed(mv(V(CONTROL.x - 1.6, 2.3, CONTROL.z - 3.0), V(CONTROL.x - 1.4, 2.3, CONTROL.z - 2.8), u), V(CONTROL.x + 0.4, 1.3, CONTROL.z + 0.8), 44, 0.002));
	feat();
	shot(38.5, 'ctrl', (_t, u) => fixed(mv(V(CT_DESK.x + 0.3, 2.3, CT_DESK.z - 3.8), V(CT_DESK.x + 0.25, 2.3, CT_DESK.z - 3.6), u), headY(rex), 40, 0.003));
	feat(rex);
	shot(39.3, 'ctrl', (_t, u) => insertAt(heldBook.g.position.clone(), V(0, 1.25, -0.75), u, 40));
	feat();
	shot(40.25, 'ctrl', (_t, u) => fixed(mv(V(CT_DESK.x - 1.0, 2.2, CT_DESK.z - 3.5), V(CT_DESK.x - 0.95, 2.2, CT_DESK.z - 3.3), u), headY(rex), 40, 0.003));
	feat(rex);
	shot(41.0, 'ctrl', (_t, u) => insertAt(heldBook.g.position.clone(), V(0.5, 1.2, -0.95), u, 38));
	feat();
	shot(41.95, 'ctrl', (_t, u) => fixed(mv(V(CT_DESK.x + 0.9, 2.2, CT_DESK.z - 3.4), V(CT_DESK.x + 0.85, 2.2, CT_DESK.z - 3.1), u), headY(rex), 40, 0.003));
	feat(rex);
	// N008 caught, the office
	shot(T_GUARDS, 'ctrl', (_t, u) => fixed(mv(V(CONTROL.x - 2.0, 2.6, CONTROL.z - 3.9), V(CONTROL.x - 1.9, 2.6, CONTROL.z - 3.7), u), V(CONTROL.x + 0.4, 1.6, CONTROL.z), 44, 0.002));
	feat(rex);
	shot(44.1, 'ctrl', (_t, u) => fixed(mv(V(CT_DESK.x - 0.6, 2.6, CT_DESK.z - 3.95), V(CT_DESK.x - 0.55, 2.6, CT_DESK.z - 3.75), u), headY(rex), 40, 0.003));
	feat(rex);
	shot(T_OFFICE, 'office', (_t, u) => fixed(mv(V(OFFICE.x + 3.6, 3.0, OFFICE.z + 5.6), V(OFFICE.x + 3.2, 3.0, OFFICE.z + 5.2), u), V(OFFICE.x, 1.4, OFFICE.z - 1.2), 44, 0.0015));
	feat();
	shot(45.75, 'office', (_t, u) => fixed(mv(V(DESK.x + 1.7, 2.3, DESK.z + 2.0), V(DESK.x + 1.6, 2.3, DESK.z + 1.9), u), headY(juragan), 40, 0.003));
	feat(juragan);
	shot(46.75, 'office', (_t, u) => insertAt(offerBottle.getWorldPosition(new THREE.Vector3()).add(V(0, 0.2, 0)), V(0.6, 0.3, 1.4), u, 40));
	feat();
	shot(47.6, 'office', (_t, u) => fixed(mv(V(DESK.x - 1.6, 2.3, DESK.z + 2.0), V(DESK.x - 1.5, 2.3, DESK.z + 1.9), u), headY(juragan), 40, 0.003));
	feat(juragan);
	shot(48.6, 'office', (_t, u) => fixed(mv(V(DESK.x - 2.0, 2.2, DESK.z - 0.4), V(DESK.x - 1.9, 2.2, DESK.z - 0.5), u), headY(rex), 40, 0.003));
	feat(rex);
	// R001
	shot(49.6, 'office', (_t, u) => fixed(mv(V(DESK.x + 2.0, 2.2, DESK.z - 0.3), V(DESK.x + 1.9, 2.2, DESK.z - 0.4), u), headY(rex), 40, 0.003));
	feat(rex);
	shot(50.8, 'office', (_t, u) => fixed(mv(V(DESK.x + 1.5, 2.2, DESK.z + 2.1), V(DESK.x + 1.4, 2.2, DESK.z + 2.0), u), headY(juragan), 40, 0.003));
	feat(juragan);
	shot(51.9, 'office', (_t, u) => fixed(mv(V(DESK.x - 1.9, 2.1, DESK.z - 0.6), V(DESK.x - 1.75, 2.1, DESK.z - 0.65), u), headY(rex), 38, 0.004));
	feat(rex);
	shot(53.0, 'office', (_t, u) => fixed(mv(V(DESK.x + 2.1, 2.1, DESK.z - 0.4), V(DESK.x + 1.95, 2.1, DESK.z - 0.45), u), headY(rex), 38, 0.004));
	feat(rex);
	// N009
	shot(T_NOANS, 'office', (_t, u) => fixed(mv(V(DESK.x - 1.4, 2.2, DESK.z + 2.0), V(DESK.x - 1.3, 2.2, DESK.z + 1.85), u), headY(juragan), 38, 0.004));
	feat(juragan);
	shot(54.8, 'office', (_t, u) => fixed(mv(V(OFFICE.x, 2.8, OFFICE.z + 6.4), V(OFFICE.x, 2.8, OFFICE.z + 6.0), u), V(OFFICE.x, 1.5, OFFICE.z + 0.5), 46, 0.0015));
	feat();
	shot(T_HALL, 'hall', (_t, u) => drift(faceCam(friend, 2.2, 0.2, 0.1, 40, -0.05), u, 0.06));
	feat(friend);
	shot(57.15, 'hall', (_t, u) => insertAt(phone.getWorldPosition(new THREE.Vector3()), V(0.3, 0.6, 0.8), u, 38));
	feat();
	shot(T_SCREEN, 'hall', (_t, u) => fixed(mv(V(HALL.x + 0.6, 2.3, HALL.z + 9.0), V(HALL.x + 0.4, 2.35, HALL.z + 8.2), u), SCREEN.clone().add(V(0, 0.3, 0)), 46, 0.0015));
	feat();
	// N010 the town comes
	shot(T_TOWN2, T, (_t, u) => fixed(mv(V(0.0, 7.0, 17.0), V(0.0, 6.4, 15.6), u), V(0, 1.0, 0), 46, 0.0015));
	feat();
	shot(60.95, T, (_t, u) => fixed(mv(arc(-0.15, 1.2, 2.1), arc(-0.15, 1.4, 2.1), u), headY(juragan), 40, 0.003));
	feat(juragan);
	shot(62.25, T, (_t, u) => fixed(mv(arc(-0.3, 1.0, 2.0), arc(-0.3, 1.2, 2.0), u), headY(rex), 40, 0.003));
	feat(rex);
	shot(63.0, T, (_t, u) => fixed(mv(V(VALVE.x + 1.8, 2.6, VALVE.z + 2.8), V(VALVE.x + 1.75, 2.6, VALVE.z + 2.6), u), V(VALVE.x - 0.2, 1.2, VALVE.z), 40, 0.002));
	feat();
	shot(63.85, T, (_t, u) => insertAt(V(VALVE.x, 1.04, VALVE.z), V(-0.9, 0.9, 0.9), u, 40));
	feat();
	shot(T_FLOW, T, (_t, u) => fixed(mv(V(5.4, 1.6, 7.6), V(5.0, 1.9, 7.0), u), V(0, 2.6, 0), 46, 0.0015));
	feat();
	shot(65.5, T, (_t, u) => fixed(mv(V(-4.0, 3.0, 9.4), V(-3.6, 3.0, 9.0), u), V(-1.2, 1.6, 2.0), 46, 0.0015));
	feat();
	shot(66.55, T, (_t, u) => fixed(mv(arc(-0.15, 1.0, 2.1), arc(-0.15, 1.2, 2.1), u), headY(rex), 40, 0.003));
	feat(rex);
	shot(67.4, T, (_t, u) => fixed(mv(arc(-1.2, 1.1, 2.1), arc(-1.2, 1.3, 2.1), u), headY(ibu), 40, 0.003));
	feat(ibu);
	// N011 Adik under the fountain
	shot(T_ADIK, T, (_t, u) => fixed(mv(arc(1.0, 6.4, 2.0), arc(1.0, 6.0, 2.0), u), headY(adik), 40, 0.003));
	feat(adik);
	shot(69.3, T, (_t, u) => fixed(mv(V(3.4, 1.8, 7.8), V(3.2, 1.8, 7.4), u), V(0.8, 2.0, 0.6), 46, 0.0015));
	feat();
	shot(70.3, T, (_t, u) => fixed(mv(arc(0.8, 5.9, 1.8), arc(0.8, 5.6, 1.8), u), headY(adik), 40, 0.003));
	feat(adik);
	shot(71.3, T, (_t, u) => fixed(mv(arc(-0.45, 1.0, 2.0), arc(-0.45, 1.2, 2.0), u), headY(rex), 40, 0.003));
	feat(rex);
	shot(T_PLAY, T, (_t, u) => fixed(mv(V(-7.0, 5.0, 11.0), V(-6.4, 4.8, 10.2), u), V(0, 1.4, 0.5), 48, 0.0015));
	feat();
	shot(73.1, T, (_t, u) => fixed(mv(arc(-1.65, 1.1, 2.1), arc(-1.65, 1.3, 2.1), u), headY(ayah), 40, 0.003));
	feat(ayah);
	shot(73.85, T, (_t, u) => fixed(mv(V(3.6, 2.4, 9.0), V(3.4, 2.4, 8.6), u), V(0.4, 1.8, 1.0), 46, 0.0015));
	feat();
	// N012 final + panel: faces below y 800
	shot(T_FIN, T, (_t, u) => fixed(mv(V(-1.8, 2.4, 14.5), V(-1.75, 2.4, 14.1), u), V(-1.2, 3.5, 1.0), 44, 0.0015));
	feat(rex);
	shot(75.95, T, (_t, u) => fixed(mv(V(2.6, 1.6, 7.6), V(2.5, 1.6, 7.3), u), V(0.9, 2.9, 0.6), 44, 0.0015));
	feat(adik);
	void [HALL];

	// ---------- per-frame apply ----------
	const sky: Record<string, number> = { town: 0xf0d9a8, town2: 0xbfe0ff, home: 0xf0d9a8, station: 0xd8c8a8, tunnel: 0x07080c, lake: 0x07080c, ctrl: 0x07080c, office: 0xe0d0b0, hall: 0xe0d0b0 };
	const apply = (t: number): FrameInfo => {
		const { id, sh, u } = K.shotAt(t, DURATION);
		story.clear();
		for (const a of featMap.get(id) ?? [rex]) story.add(a);
		F = { cam: null as unknown as Cam, shot: id, set: sh.set, warm: 0, contacts: [[rex, g1], [rex, g2]], air: new Set(), held: new Set(), flash: 0 };
		stageAll(t);
		const set = setAt(t);
		const dark = set === 'tunnel' || set === 'lake' || set === 'ctrl';
		L.hemi.intensity = dark ? 0.35 : 1.25;
		L.sun.intensity = dark ? 0.2 : set === 'town' ? 3.2 : 2.8;
		L.sun.color.setHex(dark ? 0x8fb0ff : set === 'town' ? 0xffdca0 : 0xfff0d6);
		if (scene.background instanceof THREE.Color) scene.background.setHex(sky[set]);
		if (scene.fog instanceof THREE.Fog) scene.fog.color.setHex(dark ? 0x07080c : sky[set]);
		scene.updateMatrixWorld(true);
		F.cam = sh.cam(t, u);
		return F;
	};
	return { apply, shots: K.shots, all, story, counters, scene, L, props, named: { rex, adik, ibu, ayah, juragan, g1, g2, friend, keeper } };
}

export function createWorld(canvas: HTMLCanvasElement, w: number, h: number) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1);
	renderer.setSize(w, h, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0xf0d9a8);
	scene.fog = new THREE.Fog(0xf0d9a8, 60, 200);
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
