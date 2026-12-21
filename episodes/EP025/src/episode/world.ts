/**
 * EP025 "Kalau SAHABATMU Menolak, Kamu Jadi ES Selamanya" — direction (3D style).
 * Script LOCKED (naskah.txt), narration eleven_v4. All timing from src/data/utterances.json.
 *
 * In this town every ten-year-old gets a best friend from Pak RT; if your friend refuses,
 * you turn to ICE forever. You get Lala. The night before the ceremony she begs you to
 * refuse her: she is sick, there is no cure yet, and as ice she can wait. You refuse her
 * with a shaking voice and she freezes. You study day and night for sixty years, grow into
 * a grandpa, find the cure, melt the ice. "Still want to be my best friend?" She nods.
 */
import * as THREE from 'three';
import { DESK, CHAIR, CHAIR_SEAT, ICE, LAB, PEDESTAL, PED_H, buildBottle, buildCure, buildIce, buildLab, buildMoustache } from '../three/ice';
import { daylight } from '../three/light';
import { STAGE, STAGE_FRONT, buildPlaza } from '../three/plaza';
import { buildPost } from '../three/post';
import { hairOf } from '../three/props';
import { type Actor, type Face, SPECS, type Spec, buildR6, breathe } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { REX } from '../three/rexlox3d';
import { type Cam, type FrameInfo, HAPPY, SAD, SHOCK, S, V, W, WORRY, createKit, faceTo, seg } from './kit';

export type { Cam, FrameInfo };

/** = narasi.mp3 length (48.30 s) */
export const DURATION = 48.27;
export const FLASHES: number[] = [];
export const FLASH_AT = -10;
export const PANEL_AT = S('N008') - 0.05;
export const HUD_RECT = { x0: 80, x1: 1060, y0: 100, y1: 410 };
export const hudAt = (_t: number): { text: string; good: boolean; pulse: number; start?: number; end?: number } | null => null;
export const floorAt = (x: number, z: number) => {
	if (Math.abs(x - STAGE.x) < STAGE.w / 2 && Math.abs(z - STAGE.z) < STAGE.d / 2) return STAGE.h;
	if (Math.abs(x - PEDESTAL.x) < 0.9 && Math.abs(z - PEDESTAL.z) < 0.8) return PED_H;
	return 0;
};

// ---- beats ----
const T_KIDS = W('N001', 3) - 0.1;
const T_GIFT = W('N001', 8) - 0.1;
const T_REFUSE0 = W('N001', 13) - 0.1;
const T_ES = W('N001', 16) - 0.1;
const T_LALA = W('N002', 2) - 0.1;
const T_HAPPY = W('N002', 9) - 0.1;
const T_NIGHT = S('N003') - 0.1;
const T_LALA_N = W('N003', 4) - 0.1;
const T_BEG = W('N003', 6) - 0.1;
const T_R1 = S('R001') - 0.1;
const T_SICK = S('N004') - 0.1;
const T_BOTTLE = W('N004', 3) - 0.1;
const T_POINT = W('N004', 6) - 0.1;
const T_WAIT = W('N004', 12) - 0.1;
const T_DAY = S('N005') - 0.1;
const T_TREMBLE = W('N005', 1) - 0.1;
const T_REFUSE = W('N005', 5) - 0.1;
const T_FREEZE = W('N005', 7) - 0.1;
const T_LAB = S('N006') - 0.1;
const T_YEARS = W('N006', 6) - 0.1;
const T_OLD = W('N006', 11) - 0.1;
const T_FOUND = W('N006', 14) - 0.1;
const T_MELT = S('N007') - 0.1;
const T_POUR = W('N007', 1) - 0.1;
const T_EYES = W('N007', 4) - 0.1;
const T_LTALK = W('N007', 6) - 0.05;
const T_LTALK1 = W('N007', 10) + 0.4;
const T_RTALK = W('N007', 11) - 0.05;
const T_RTALK1 = W('N007', 17) + 0.5;
const T_NOD = W('N007', 19) - 0.1;
const T_FIN = PANEL_AT;

// ---- places ----
const PAKRT = V(0, STAGE.h, -7.4);
const REX_C = V(-1.0, 0, -3.0);
const LALA_C = V(1.0, 0, -3.0);
const STATUE = V(7.2, 0, -1.2);
const REX_N = V(3.6, 0, 0.7);
const LALA_N = V(5.5, 0, 0.4);
const REX_S = V(-0.6, STAGE.h, -6.3);
const LALA_S = V(1.5, STAGE.h, -6.3);
const PAK_S = V(-2.2, STAGE.h, -7.6);
const L = (x: number, z: number, y = 0) => V(LAB.x + x, y, LAB.z + z);
const LC = (x: number, y: number, z: number) => V(LAB.x + x, y, LAB.z + z);
const LALA_LAB = V(PEDESTAL.x, PED_H, PEDESTAL.z);
const REX_STAND = L(-0.5, -1.4);
const REX_ICE = V(PEDESTAL.x - 1.9, 0, PEDESTAL.z + 0.7);
/** turn a facing toward the camera side (+z) so two people talking both read */
const cheat = (ry: number, k = 0.6) => ry - Math.sign(ry) * k;
const KIDS: [number, number, number][] = [
	[-4.6, -3.2, 0.2],
	[-3.0, -3.0, 0.1],
	[3.6, -3.4, -0.15],
	[5.4, -3.4, -0.2],
	[4.2, -1.4, 0.0],
	[-6.0, -1.0, 0.1],
];

export function buildDirector(scene: THREE.Scene) {
	const plaza = buildPlaza(scene);
	const lab = buildLab(scene);
	const Lt = daylight(scene);
	const K = createKit(scene);
	const { all, counters, props, mk, addProp, reset, place, hide, sit, walkTo, breatheIdle, speaks, faceOf, faceCam, pairCam, drift, fixed, mv, insertAt, shot } = K;

	// ---------- cast ----------
	const KID = { torsoW: 230 / 260, torsoH: 180 / 238, legH: 152 / 168, armH: 190 / 250, armW: 96 / 110 };
	const LALA: Spec = {
		skin: 0xf8d038, top: 0xc07ae0, sleeve: 0.45, pants: 0xf8d038, skirt: { color: 0x6a4aa0, cover: 0.5 }, shoes: 0xc07ae0,
		hair: 'pony', hairColor: 0x3a2418, lashes: true, blush: true, brow: '#4a2a1a', scale: KID,
	};
	const rex = mk(buildRexActor());
	const lala = mk(buildR6(LALA));
	const pak = mk(buildR6({ ...SPECS.pakrt, scale: SPECS.ayah.scale }));
	const kidSpecs: Spec[] = [
		{ ...SPECS.anak, top: 0xe8443a, tie: undefined },
		{ ...SPECS.anak, skin: 0xf8d038, top: 0x4fbf5a, hair: 'cap', capColor: 0x2865e8, tie: undefined },
		{ ...SPECS.anak, skin: 0xe0ac69, top: 0xf2a93b, hair: 'pigtails', bow: 0xf06bb4, hairColor: 0x3a2418, lashes: true, skirt: { color: 0xf06bb4, cover: 0.5 }, pants: 0xe0ac69, tie: undefined },
		{ ...SPECS.anak, skin: 0x8d5524, top: 0x3bb8e8, tie: undefined },
		{ ...SPECS.anak, skin: 0xf8d038, top: 0xf06ba8, hair: 'long', hairColor: 0x222222, lashes: true, tie: undefined },
		{ ...SPECS.anak, skin: 0xffdbac, top: 0x9a6ae8, hair: 'short', hairColor: 0x7a4b2e, tie: undefined },
	];
	const kids = kidSpecs.map((s) => mk(buildR6(s)));
	const frozenKid = mk(buildR6({ ...SPECS.anak, skin: 0xf8d038, top: 0x6a8a9a, hair: 'kid', hairColor: 0x2a2a30, tie: undefined }));
	speaks(rex, 'R');
	const story = new Set<Actor>([rex]);
	const featMap = new Map<number, Actor[]>();

	// ---------- props ----------
	const statueIce = buildIce();
	statueIce.g.position.copy(STATUE);
	scene.add(statueIce.g);
	const lalaIce = buildIce();
	scene.add(lalaIce.g);
	const bottle = addProp(buildBottle(), lala.arms[1]);
	bottle.position.set(0, -0.78, 0.12);
	bottle.rotation.x = Math.PI / 2;
	const cure = buildCure();
	const cureP = addProp(cure.g, rex.arms[1]);
	cureP.position.set(0, -0.92, 0.1);
	cureP.rotation.x = Math.PI;
	const stache = addProp(buildMoustache(), rex.head);
	stache.position.set(0, 0.3, 0.51);
	const mic = addProp(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 0.32, 10), new THREE.MeshStandardMaterial({ color: 0x2a2a30 })), pak.arms[1]);
	mic.position.set(0, -0.85, 0.12);
	mic.rotation.x = Math.PI / 2;
	const held = [bottle, cureP, stache, mic];
	const rexHair = hairOf(rex, REX.hair);
	void DESK;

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
	const talkF = (t: number, base: Partial<Face> = {}): Partial<Face> => ({ ...base, mouth: 'o', open: 0.25 + 0.45 * Math.abs(Math.sin(t * 13)) });
	/** frozen pose: no breathing, eyes shut */
	const frozen = (a: Actor) => {
		a.arms[0].rotation.x = a.arms[1].rotation.x = -0.15;
		a.arms[0].rotation.z = 0.12;
		a.arms[1].rotation.z = -0.12;
	};

	// ---------- staging ----------
	const stageAll = (t: number) => {
		for (const a of all) reset(a);
		for (const p of props) p.visible = false;
		for (const h of held) F.held.add(h);
		hide(...all);
		lalaIce.g.visible = false;
		statueIce.g.visible = t < T_LAB;
		statueIce.set(0);
		plaza.update(t);
		const night = t >= T_NIGHT - 0.05 && t < T_DAY ? 1 : 0;
		plaza.setMood(0, night);
		rexHair(0xf2f2ee, 0);
		if (t < T_LAB) {
			frozenKid.root.visible = true;
			// the frozen kid statue (a kid whose friend refused, long ago)
			stand(frozenKid, STATUE, faceTo(STATUE, V(0, 0, 4)), 0, 0);
			frozen(frozenKid);
			faceOf(frozenKid, t, { mouth: 'o', open: 0.4, blink: 1, eyes: 'open' });
			frozenKid.body.position.y = 0;
		}
		if (t < T_NIGHT) stageDay1(t);
		else if (t < T_DAY) stageNight(t);
		else if (t < T_LAB) stageCeremony(t);
		else stageLab(t);
	};

	const crowd = (t: number, cheer = 0) => {
		kids.forEach((k, i) => {
			const [x, z, ry] = KIDS[i];
			k.root.visible = true;
			stand(k, V(x, 0, z), Math.PI + ry, t, i + 3);
			if (cheer > 0) K.cheer(k, t, cheer, i);
			faceOf(k, t, cheer > 0 ? HAPPY : { mouth: 'smile' });
		});
	};

	const stageDay1 = (t: number) => {
		rex.root.visible = pak.root.visible = true;
		mic.visible = true;
		stand(pak, PAKRT, 0, t, 7);
		pak.arms[1].rotation.x = -1.3;
		const gift = seg(t, T_GIFT, T_GIFT + 0.3) * (1 - seg(t, T_REFUSE0 - 0.3, T_REFUSE0));
		pak.arms[0].rotation.x = -1.4 * gift;
		faceOf(pak, t, t >= T_REFUSE0 && t < T_LALA ? { mouth: 'flat', brow: 1, browTilt: -0.1 } : HAPPY);
		const cheerK = t >= T_HAPPY ? seg(t, T_HAPPY, T_HAPPY + 0.3) : 0;
		crowd(t, cheerK);
		// Lala walks up to stand next to you
		lala.root.visible = true;
		if (t < T_LALA - 0.4) {
			stand(lala, V(2.4, 0, -0.9), Math.PI, t, 2);
			faceOf(lala, t, { mouth: 'smile' });
			lala.root.visible = t >= T_LALA - 1.4;
			if (t >= T_LALA - 1.4) walkTo(lala, V(2.4, 0, -0.9), LALA_C, t, T_LALA - 1.4, T_LALA - 0.4, 1.6);
		} else {
			stand(lala, LALA_C, turn(faceTo(V(2.4, 0, -0.9), LALA_C), cheat(faceTo(LALA_C, REX_C)), t, T_LALA - 0.4, 0.4), t, 2);
			K.wave(lala, t, seg(t, T_LALA + 0.1, T_LALA + 0.4) * (1 - seg(t, T_HAPPY - 0.4, T_HAPPY)), 1);
			if (t >= T_HAPPY) {
				K.cheer(lala, t, cheerK, 2);
				F.contacts.push([rex, lala]);
			}
			faceOf(lala, t, HAPPY);
		}
		const rexRy = t < T_LALA ? Math.PI : turn(Math.PI, cheat(faceTo(REX_C, LALA_C)), t, T_LALA + 0.2, 0.4);
		stand(rex, REX_C, rexRy, t, 1);
		let rf: Partial<Face> = { mouth: 'smile' };
		if (t >= T_ES - 0.1 && t < T_LALA) rf = { ...WORRY, sweat: 0.4 };
		if (t >= T_LALA) rf = HAPPY;
		if (t >= T_HAPPY) {
			K.cheer(rex, t, cheerK, 0);
			rex.root.position.y += Math.abs(Math.sin((t - T_HAPPY) * 6)) * 0.25 * cheerK;
			F.air.add(rex);
		}
		faceOf(rex, t, rf);
		// a kid shakes the head at another one (what refusing looks like)
		if (t >= T_REFUSE0 - 0.2 && t < T_ES) {
			const k0 = kids[0], k1 = kids[1];
			k0.root.rotation.y = faceTo(k0.root.position, k1.root.position);
			k1.root.rotation.y = faceTo(k1.root.position, k0.root.position);
			k0.head.rotation.y = Math.sin(t * 9) * 0.35;
			faceOf(k0, t, { mouth: 'frown', brow: 1, browTilt: -0.2 });
			faceOf(k1, t, SHOCK);
		}
	};

	const stageNight = (t: number) => {
		rex.root.visible = lala.root.visible = true;
		stand(rex, REX_N, cheat(faceTo(REX_N, LALA_N)), t, 1);
		let ry = cheat(faceTo(LALA_N, REX_N));
		if (t >= T_POINT && t < T_WAIT - 0.3) ry = turn(ry, faceTo(LALA_N, STATUE), t, T_POINT, 0.35);
		if (t >= T_WAIT - 0.3) ry = turn(faceTo(LALA_N, STATUE), cheat(faceTo(LALA_N, REX_N)), t, T_WAIT - 0.3, 0.3);
		stand(lala, LALA_N, ry, t, 2);
		let lf: Partial<Face> = { ...WORRY, mouth: 'flat' };
		if (t >= T_BEG && t < T_R1) {
			// hands together, begging
			lala.arms[0].rotation.x = lala.arms[1].rotation.x = -1.2;
			lala.arms[0].rotation.z = 0.45;
			lala.arms[1].rotation.z = -0.45;
			lf = { mouth: 'o', open: 0.4, browTilt: 0.45, brow: 1, pupil: 0.8 };
		}
		if (t >= T_SICK && t < T_BOTTLE) {
			// coughs
			const c = Math.max(0, Math.sin((t - T_SICK) * 9));
			lala.body.rotation.x = 0.15 * c;
			lala.arms[0].rotation.x = -1.6;
			lala.arms[0].rotation.z = 0.5;
			lf = { mouth: 'o', open: 0.3 + 0.4 * c, browTilt: 0.4, brow: 1, sweat: 0.4 };
		}
		if (t >= T_BOTTLE && t < T_POINT) {
			bottle.visible = true;
			lala.arms[1].rotation.x = -1.3;
			lala.head.rotation.x = 0.25;
			lf = { ...SAD };
		}
		if (t >= T_POINT && t < T_WAIT - 0.3) {
			K.point(lala, seg(t, T_POINT, T_POINT + 0.3), t);
			lf = { mouth: 'flat', browTilt: 0.3, brow: 1 };
		}
		if (t >= T_WAIT) lf = { mouth: 'smile', browTilt: 0.35, brow: 1 };
		faceOf(lala, t, lf);
		let rf: Partial<Face> = { mouth: 'smile' };
		if (t >= T_LALA_N) rf = WORRY;
		if (t >= T_BEG) rf = { ...SHOCK, open: 0.5 };
		if (t >= T_R1) rf = SHOCK;
		if (t >= T_R1 + 0.9) rf = { ...SAD, sweat: 0.3 };
		if (t >= T_R1 && t < T_SICK) K.handsUp(rex, seg(t, T_R1, T_R1 + 0.2));
		faceOf(rex, t, rf);
	};

	const stageCeremony = (t: number) => {
		rex.root.visible = lala.root.visible = pak.root.visible = true;
		mic.visible = true;
		crowd(t, 0);
		stand(pak, PAK_S, faceTo(PAK_S, V(0, STAGE.h, -5)), t, 7);
		pak.arms[1].rotation.x = -1.3;
		faceOf(pak, t, t >= T_FREEZE ? SHOCK : { mouth: 'smile' });
		stand(rex, REX_S, cheat(faceTo(REX_S, LALA_S)), t, 1);
		let rf: Partial<Face> = { ...SAD };
		if (t >= T_TREMBLE) {
			rf = { mouth: 'frown', browTilt: 0.5, brow: 1, sweat: 0.5, pupil: 0.8 };
			rex.head.rotation.z = Math.sin(t * 18) * 0.02;
		}
		if (t >= T_REFUSE && t < T_FREEZE) {
			rex.head.rotation.y = Math.sin((t - T_REFUSE) * 8) * 0.35 * seg(t, T_REFUSE, T_REFUSE + 0.2);
			rf = { mouth: 'frown', browTilt: 0.55, brow: 1, sweat: 0.6 };
		}
		if (t >= T_FREEZE) rf = { mouth: 'o', open: 0.6, browTilt: 0.5, brow: 1, sweat: 0.5 };
		faceOf(rex, t, rf);
		const lry = cheat(faceTo(LALA_S, REX_S));
		const ice = seg(t, T_FREEZE, T_FREEZE + 0.7);
		if (ice > 0) {
			place(lala, LALA_S, lry);
			frozen(lala);
			lalaIce.g.visible = true;
			lalaIce.g.position.copy(LALA_S);
			lalaIce.g.rotation.y = lry;
			lalaIce.set(1 - ice);
			faceOf(lala, t, { mouth: 'smile', blink: Math.min(1, ice * 1.5), eyes: 'open', browTilt: 0.3, brow: 1 });
		} else {
			stand(lala, LALA_S, lry, t, 2);
			faceOf(lala, t, t >= T_REFUSE ? { mouth: 'smile', browTilt: 0.4, brow: 1, eyes: 'smile' } : { mouth: 'smile', browTilt: 0.3, brow: 1 });
			if (t >= T_REFUSE + 0.3) lala.head.rotation.x = Math.max(0, Math.sin((t - T_REFUSE - 0.3) * 6)) * 0.2;
		}
	};

	const stageLab = (t: number) => {
		rex.root.visible = lala.root.visible = true;
		// Lala frozen on the pedestal, until the cure melts the ice
		const melt = seg(t, T_POUR + 0.3, T_EYES - 0.2);
		const lry = t < T_LTALK - 0.3 ? 0 : turn(0, cheat(faceTo(LALA_LAB, REX_ICE), 0.7), t, T_LTALK - 0.3, 0.4);
		lalaIce.g.position.copy(LALA_LAB);
		lalaIce.g.rotation.y = 0;
		lalaIce.set(melt);
		if (t < T_EYES) {
			place(lala, LALA_LAB, 0);
			frozen(lala);
			faceOf(lala, t, { mouth: 'smile', blink: 1, eyes: 'open', browTilt: 0.3, brow: 1 });
		} else {
			stand(lala, LALA_LAB, lry, t, 2);
			let lf: Partial<Face> = { mouth: 'o', open: 0.3, blink: 1 - seg(t, T_EYES, T_EYES + 0.5) };
			if (t >= T_EYES + 0.6) lf = { mouth: 'o', open: 0.3, pupil: 0.8 };
			if (t >= T_LTALK && t < T_LTALK1) lf = talkF(t, { browTilt: 0.2, brow: 1 });
			if (t >= T_LTALK1) lf = { mouth: 'o', open: 0.5, pupil: 0.7, brow: 1 };
			if (t >= T_RTALK1 - 0.4) lf = { ...HAPPY, open: 0.4 };
			if (t >= T_NOD) lala.head.rotation.x = Math.max(0, Math.sin((t - T_NOD) * 7)) * 0.28 * (1 - seg(t, T_NOD + 1.2, T_NOD + 1.5));
			faceOf(lala, t, lf);
		}
		// you: sixty years at the desk
		const year = 1 + 59 * seg(t, T_LAB + 0.3, T_FOUND - 0.4);
		const old = seg(t, T_YEARS, T_OLD + 0.2);
		rexHair(0xf2f2ee, old);
		stache.visible = old > 0.5;
		stache.scale.setScalar(0.5 + 0.5 * seg(old, 0.5, 1));
		const night = t < T_FOUND ? 0.5 + 0.5 * Math.sin((t - T_LAB) * 4.2) : 0.15;
		lab.update(Math.max(0, Math.min(1, night)), year, Math.min(9, 2 + Math.floor(seg(t, T_LAB, T_FOUND) * 8)));
		if (t < T_FOUND - 0.05) {
			place(rex, CHAIR, Math.PI);
			sit(rex, CHAIR_SEAT);
			breathe(rex, t, 1, 0.5);
			rex.arms[0].rotation.x = rex.arms[1].rotation.x = -0.7;
			rex.arms[1].rotation.x += Math.sin(t * 7) * 0.08; // writing
			rex.head.rotation.x = 0.12;
			rex.body.rotation.x = 0.03 + 0.07 * old;
			faceOf(rex, t, t < T_YEARS ? { mouth: 'flat', brow: 1, browTilt: -0.1 } : { mouth: 'flat', brow: 1, browTilt: 0.15, pupil: 0.8 });
			return;
		}
		cureP.visible = true;
		if (t < T_MELT) {
			// eureka: stands up with the glowing cure
			stand(rex, REX_STAND, 0.4, t, 1);
			const up = seg(t, T_FOUND, T_FOUND + 0.35);
			rex.arms[1].rotation.x = -2.9 * up;
			cure.glow(up);
			rex.body.rotation.x = 0.12 * (1 - up);
			faceOf(rex, t, { ...HAPPY, open: 0.8 });
			return;
		}
		// pours the cure on the ice, then talks to her
		const fromP = REX_STAND, toP = REX_ICE;
		if (t < T_POUR) walkTo(rex, fromP, toP, t, T_MELT - 0.25, T_POUR, 1.2);
		else stand(rex, REX_ICE, cheat(faceTo(REX_ICE, LALA_LAB)), t, 1);
		rex.body.rotation.x = 0.12;
		const pour = seg(t, T_POUR, T_POUR + 0.3) * (1 - seg(t, T_EYES - 0.4, T_EYES));
		rex.arms[1].rotation.x = -1.5 * pour;
		cure.glow(pour);
		if (pour > 0) F.contacts.push([rex, lala]);
		cureP.visible = t < T_EYES;
		let rf: Partial<Face> = { mouth: 'smile', browTilt: 0.3, brow: 1 };
		if (t >= T_EYES) rf = { ...HAPPY, browTilt: 0.35 };
		if (t >= T_RTALK && t < T_RTALK1) rf = talkF(t, { eyes: 'smile', browTilt: 0.3 });
		if (t >= T_NOD) rf = HAPPY;
		if (t >= T_FIN) K.wave(rex, t, seg(t, T_FIN + 0.3, T_FIN + 0.7), 0);
		faceOf(rex, t, rf);
		if (t >= T_FIN) K.wave(lala, t, seg(t, T_FIN + 0.5, T_FIN + 0.9), 1.5);
	};

	// ---------- shots ----------
	const D1 = 'plaza', NI = 'night', CE = 'stage', LB = 'lab';
	const feat = (...as: Actor[]) => featMap.set(K.shots.length - 1, as);
	const fc = (a: Actor, d: number, ang: number, fov = 40, push = 0.06, up = 0.05) => (_t: number, u: number) => drift(faceCam(a, d, ang, up, fov, -0.05), u, push);
	const statueHead = STATUE.clone().add(V(0, 1.55, 0));
	// N001
	shot(0.0, D1, (_t, u) => fixed(mv(V(6.5, 4.6, 9.5), V(5.8, 4.3, 8.8), u), V(0, 1.6, -4.5), 44, 0.0015));
	feat();
	shot(T_KIDS - 0.05, D1, (_t, u) => fixed(mv(V(-4.6, 1.5, 4.6), V(-4.2, 1.5, 4.2), u), V(-0.5, 1.0, -2.0), 40, 0.002));
	feat();
	shot(T_GIFT - 0.6, D1, fc(pak, 2.4, 0.2, 38, 0.06));
	feat(pak);
	shot(T_GIFT + 0.4, D1, (_t, u) => fixed(mv(V(0.4, 1.6, -1.0), V(0.4, 1.7, -1.4), u), V(0, 2.5, -7.0), 42, 0.002));
	feat();
	shot(T_REFUSE0 - 0.15, D1, (_t, u) => fixed(mv(V(-3.6, 1.4, 1.6), V(-3.65, 1.4, 1.2), u), V(-3.8, 1.1, -3.1), 34, 0.003));
	feat();
	shot(T_REFUSE0 + 0.85, D1, (_t, u) => fixed(mv(V(5.2, 1.0, 2.6), V(5.5, 1.1, 2.2), u), statueHead.clone().add(V(0, -0.3, 0)), 38, 0.002));
	feat();
	shot(T_ES - 0.05, D1, (_t, u) => fixed(mv(STATUE.clone().add(V(1.3, 1.8, 4.4)), STATUE.clone().add(V(1.2, 1.8, 4.0)), u), statueHead, 38, 0.003));
	feat();
	shot(T_ES + 0.95, D1, fc(rex, 2.1, 0.3, 40, 0.08));
	feat(rex);
	// N002
	shot(T_LALA - 0.55, D1, fc(pak, 2.3, -0.3, 38, 0.06));
	feat(pak);
	shot(T_LALA + 0.2, D1, fc(lala, 1.8, 0.40, 34, 0.08));
	feat(lala);
	shot(T_LALA + 1.2, D1, (_t, u) => drift(pairCam(rex, lala, 7.5, 1, 0.4, 50), u, 0.04));
	feat(rex, lala);
	shot(T_LALA + 2.1, D1, fc(lala, 1.6, 0.50, 30, 0.08));
	feat(lala);
	shot(T_HAPPY - 0.05, D1, fc(rex, 2.3, -0.60, 42, 0.06, 0.2));
	feat(rex);
	shot(T_HAPPY + 0.75, D1, (_t, u) => fixed(mv(V(0.0, 2.6, 6.5), V(0.0, 2.5, 5.9), u), V(0, 1.2, -2.0), 44, 0.0015));
	feat();
	// N003 night
	shot(T_NIGHT, NI, (_t, u) => fixed(mv(V(9.8, 3.4, 7.4), V(9.2, 3.2, 6.8), u), V(5.2, 1.0, 0.0), 42, 0.0015));
	feat();
	shot(T_LALA_N - 0.25, NI, fc(lala, 1.7, 0.40, 34, 0.06));
	feat(lala);
	shot(T_LALA_N + 0.6, NI, fc(rex, 2.1, -0.50, 38, 0.06));
	feat(rex);
	shot(T_BEG - 0.1, NI, fc(lala, 1.6, 0.40, 32, 0.1));
	feat(lala);
	shot(T_BEG + 0.75, NI, fc(lala, 1.4, 0.60, 28, 0.03));
	feat(lala);
	// R001
	shot(T_R1, NI, fc(rex, 2.0, -0.40, 36, 0.12));
	feat(rex);
	// N004
	shot(T_SICK, NI, fc(lala, 1.7, 0.45, 34, 0.06));
	feat(lala);
	shot(T_BOTTLE + 0.05, NI, (_t, u) => insertAt(lala.arms[1].localToWorld(V(0, -0.78, 0.2)), V(0.35, 0.25, 1.1), u, 36));
	feat();
	shot(T_BOTTLE + 0.75, NI, fc(rex, 2.0, -0.50, 36, 0.08));
	feat(rex);
	shot(T_POINT - 0.1, NI, (_t, u) => fixed(mv(V(2.0, 1.9, 3.6), V(2.2, 1.9, 3.3), u), V(6.4, 1.2, -0.6), 40, 0.002));
	feat();
	shot(T_POINT + 0.85, NI, (_t, u) => fixed(mv(V(5.4, 1.1, 2.4), V(5.6, 1.15, 2.0), u), statueHead.clone().add(V(0, -0.2, 0)), 34, 0.003));
	feat();
	shot(T_WAIT + 0.15, NI, fc(lala, 1.6, 0.40, 32, 0.08));
	feat(lala);
	shot(T_WAIT + 0.85, NI, (_t, u) => drift(pairCam(rex, lala, 7.5, 1, 0.4, 50), u, 0.04));
	feat(rex, lala);
	// N005 ceremony
	shot(T_DAY, CE, (_t, u) => fixed(mv(V(3.5, 2.6, 2.0), V(3.0, 2.5, 1.5), u), V(0, 2.0, -6.8), 42, 0.0015));
	feat();
	shot(T_TREMBLE - 0.1, CE, fc(rex, 2.0, -0.50, 34, 0.1));
	feat(rex);
	shot(T_TREMBLE + 0.85, CE, fc(lala, 1.7, 0.50, 32, 0.08));
	feat(lala);
	shot(T_REFUSE - 0.2, CE, fc(rex, 1.9, -0.40, 32, 0.08));
	feat(rex);
	shot(T_REFUSE + 0.65, CE, fc(lala, 1.6, 0.40, 30, 0.08));
	feat(lala);
	shot(T_FREEZE - 0.05, CE, (_t, u) => fixed(mv(V(-1.6, 2.6, -2.2), V(-1.4, 2.5, -2.6), u), LALA_S.clone().add(V(0, 1.2, 0)), 40, 0.002));
	feat();
	shot(T_FREEZE + 0.75, CE, (_t, u) => fixed(mv(LALA_S.clone().add(V(-0.6, 1.5, 3.8)), LALA_S.clone().add(V(-0.5, 1.5, 3.4)), u), LALA_S.clone().add(V(0, 1.3, 0)), 34, 0.003));
	feat();
	// N006 lab
	shot(T_LAB, LB, (_t, u) => fixed(mv(LC(2.4, 2.6, 3.4), LC(2.0, 2.5, 3.0), u), LC(-1.2, 1.1, -2.6), 44, 0.0015));
	feat();
	shot(T_LAB + 0.95, LB, (_t, u) => fixed(mv(LC(-0.2, 2.1, -3.9), LC(-0.4, 2.1, -3.9), u), CHAIR.clone().add(V(0, 1.85, 0)), 50, 0.004));
	feat();
	shot(T_YEARS - 0.3, LB, (_t, u) => insertAt(LC(0.6, 2.4, -4.5), V(0.0, 0.0, 2.6), u, 38));
	feat();
	shot(T_YEARS + 0.5, LB, (_t, u) => insertAt(LC(-1.4, 2.45, -4.5), V(1.0, 0.1, 1.3), u, 36));
	feat();
	shot(T_YEARS + 1.3, LB, (_t, u) => fixed(mv(LC(2.0, 2.3, 1.8), LC(1.7, 2.2, 1.5), u), LC(-0.4, 1.3, -2.6), 44, 0.0015));
	feat();
	shot(T_OLD - 0.1, LB, (_t, u) => fixed(mv(LC(-0.6, 2.1, -3.9), LC(-0.8, 2.1, -3.9), u), CHAIR.clone().add(V(0, 1.85, 0)), 46, 0.004));
	feat();
	shot(T_OLD + 0.85, LB, (_t, u) => fixed(mv(LC(-4.3, 2.3, -3.4), LC(-4.2, 2.3, -3.3), u), CHAIR.clone().add(V(0, 1.5, -0.3)), 48, 0.003));
	feat();
	shot(T_FOUND - 0.05, LB, fc(rex, 2.3, 0.0, 42, 0.06, 0.3));
	feat(rex);
	shot(T_FOUND + 0.8, LB, (_t, u) => insertAt(rex.arms[1].localToWorld(V(0, -0.92, 0.1)).add(V(0, 0.2, 0)), V(0.4, -0.2, 1.4), u, 36));
	feat();
	// N007
	shot(T_MELT, LB, (_t, u) => fixed(mv(LC(-0.2, 2.2, 2.8), LC(0.1, 2.1, 2.4), u), V(PEDESTAL.x - 0.8, 1.3, PEDESTAL.z), 42, 0.0015));
	feat();
	shot(T_POUR + 0.5, LB, (_t, u) => fixed(mv(V(PEDESTAL.x + 0.4, 1.8, PEDESTAL.z + 3.6), V(PEDESTAL.x + 0.4, 1.8, PEDESTAL.z + 3.2), u), LALA_LAB.clone().add(V(0, 1.3, 0)), 36, 0.003));
	feat();
	shot(T_EYES - 0.35, LB, fc(lala, 1.6, 0.0, 30, 0.08));
	feat(lala);
	shot(T_EYES + 0.6, LB, fc(rex, 2.0, -0.40, 36, 0.06));
	feat(rex);
	shot(T_LTALK + 0.2, LB, fc(lala, 1.6, 0.40, 32, 0.06));
	feat(lala);
	shot(T_LTALK + 1.2, LB, (_t, u) => drift(pairCam(rex, lala, 7.5, 1, 0.4, 50), u, 0.04));
	feat(rex, lala);
	shot(T_RTALK - 0.1, LB, fc(rex, 2.0, -0.50, 34, 0.08));
	feat(rex);
	shot(T_RTALK + 0.9, LB, fc(lala, 1.6, 0.45, 30, 0.06));
	feat(lala);
	shot(T_RTALK + 1.8, LB, fc(rex, 2.2, -0.60, 40, 0.03));
	feat(rex);
	shot(T_NOD - 0.3, LB, fc(lala, 1.5, 0.40, 32, 0.03));
	feat(lala);
	// N008 + panel: faces below the panel
	shot(T_FIN, LB, (_t, u) => fixed(mv(V(PEDESTAL.x - 0.8, 1.7, PEDESTAL.z + 6.4), V(PEDESTAL.x - 0.8, 1.7, PEDESTAL.z + 6.0), u), V(PEDESTAL.x - 0.95, 2.75, PEDESTAL.z + 0.35), 44, 0.0015));
	feat(rex, lala);
	shot(T_FIN + 1.5, LB, (_t, u) => fixed(mv(V(PEDESTAL.x - 0.3, 1.7, PEDESTAL.z + 6.8), V(PEDESTAL.x - 0.4, 1.7, PEDESTAL.z + 6.5), u), V(PEDESTAL.x - 0.75, 2.75, PEDESTAL.z + 0.35), 42, 0.0015));
	feat(rex, lala);
	shot(T_FIN + 2.5, LB, (_t, u) => fixed(mv(V(PEDESTAL.x - 2.2, 1.7, PEDESTAL.z + 6.0), V(PEDESTAL.x - 2.0, 1.7, PEDESTAL.z + 5.7), u), V(PEDESTAL.x - 0.95, 2.75, PEDESTAL.z + 0.35), 42, 0.0015));
	feat(rex, lala);

	// ---------- per-frame apply ----------
	const apply = (t: number): FrameInfo => {
		const { id, sh, u } = K.shotAt(t, DURATION);
		story.clear();
		for (const a of featMap.get(id) ?? [rex]) story.add(a);
		F = { cam: null as unknown as Cam, shot: id, set: sh.set, warm: 0, contacts: [], air: new Set(), held: new Set(), flash: 0 };
		stageAll(t);
		const night = t >= T_NIGHT - 0.05 && t < T_DAY;
		const inLab = t >= T_LAB;
		Lt.hemi.intensity = night ? 0.45 : inLab ? 1.1 : 1.2;
		Lt.sun.intensity = night ? 0.35 : inLab ? 2.0 : 2.8;
		Lt.sun.color.setRGB(night ? 0.6 : 1, night ? 0.7 : 0.94, night ? 1 : 0.84);
		scene.updateMatrixWorld(true);
		F.cam = sh.cam(t, u);
		return F;
	};
	void STAGE_FRONT;
	void ICE;
	void SAD;
	return { apply, shots: K.shots, all, story, counters, scene, L: Lt, props, named: { rex, lala } };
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
	scene.fog = new THREE.Fog(0xd8e6f2, 60, 240);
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
