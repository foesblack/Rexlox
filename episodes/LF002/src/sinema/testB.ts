/**
 * TEST B — Dialogue, expression and comedy (babak 11–12, naskah lines 220–227, ~21 s,
 * 1920x1080). Continues TEST C: seven gods kneel; the headmaster drops the microphone,
 * Dimas peeks with one eye, Raksa greets "Yang Mulia", Rexlox checks behind himself.
 * Comedy timing: holds on reactions, cuts on the beat after the line, lip sync.
 */
import * as THREE from 'three';
import { type Actor, type Face, buildR6 } from '../three/r6';
import { GODS, buildGod } from '../lf/cast';
import TIMING from './testB.timing.json';
import { createArena } from './arena';
import { type Cam, type Hit, type Shot, V, faceOf, onFace, rel, alive, apply, director, eIO, eOut, faceTrack, hash, lerp, mouthAt, span, track } from './engine';

type Line = { id: string; phrases: { start: number; end: number }[] };
const LINES = TIMING.lines as unknown as Line[];
const P = (id: string, i: number): [number, number] => {
	const p = LINES.find((l) => l.id === id)!.phrases[i];
	return [p.start, p.end];
};

export async function createTestB(canvas: HTMLCanvasElement, w: number, h: number) {
	const W = await createArena(canvas, w, h);
	const { renderer, scene, camera, fog, A, sun, rim, fxLight, cloudLight, rex, raka, penguji, ibu, ayah, dimas, chair, CHAIR, crowd, FAMILY, cloud, cloudM, cSeed, SN, post, blur, fx } = W;
	const MOUTH = (TIMING as unknown as { mouth: Record<string, number[]> }).mouth;
	const END = TIMING.total;

	const [MIC0] = P('N140', 0); // headmaster drops the mic
	const [EYE0] = P('N140', 1); // Dimas opens one eye
	const [D1a, D1b] = P('D30', 0); // "Rex?"
	const [R1a, R1b] = P('R18', 0); // "Iya?"
	const [D2a, D2b] = P('D31', 0); // "Kayaknya kamu naik level."
	const [HD0, HD1] = P('N141', 0); // Raksa raises his head
	const [RSa, RSb] = P('RS02', 0); // "Selamat datang kembali, Yang Mulia."
	const [LB0] = P('N142', 0); // you look behind
	const [NB0] = P('N142', 1); // nobody
	const [R2a, R2b] = P('R19', 0); // "Saya?"
	const DROP = MIC0 + 1.15, LAND = DROP + 0.5;

	const REX0 = V(-3.6, 0, 0);
	const head = (a: Actor) => {
		a.root.updateMatrixWorld(true);
		return a.head.getWorldPosition(V(0, 0, 0));
	};
	const hand = (a: Actor, i: number) => {
		a.root.updateMatrixWorld(true);
		return a.arms[i].localToWorld(V(0, -0.95, 0.05));
	};

	// ---------------- gods (end state of TEST C) ----------------
	const gods = GODS.map((_, i) => buildGod(i));
	gods.forEach((g) => scene.add(g.root));
	gods[0].root.traverse((o) => {
		const me = o as THREE.Mesh;
		if (!me.isMesh || o.userData.face) return;
		me.material = new THREE.MeshStandardMaterial({ color: 0x7f9be0, emissive: new THREE.Color(0x3a6cff), emissiveIntensity: 0.6, roughness: 0.3 });
	});
	const ring = [0, -1, 1, -2, 2, -3, 3];
	const GPOS = ring.map((r) => V(REX0.x + Math.cos(r * 0.55) * 5.4, 0, REX0.z + Math.sin(r * 0.55) * 5.4));
	const gYaw = (i: number) => Math.atan2(REX0.x - GPOS[i].x, REX0.z - GPOS[i].z);
	const gKneel = (k: number) => ({ llx: 1.45 * k, rlx: 1.45 * k, by: -(0.67 - 0.26) * k, brx: 0.12 * k, hx: 0.35 * k, lax: -0.5 * k, rax: -0.25 * k });
	const raksaT = track([
		[0, { ...GPOS[0], yaw: gYaw(0), ...gKneel(1), hx: 0.3 }],
		[HD0 + 0.1, { hx: 0.35 }],
		[HD1 + 0.1, { hx: -0.12, brx: 0.02 }, 'io'], // slow, heavy head lift
		[RSb + 0.2, { hx: -0.08 }],
	]);
	const raksaFace = faceTrack([[0, { mouth: 'flat', open: 0 }], [RSa, { mouth: 'o' }], [RSb + 0.1, { mouth: 'flat', open: 0 }]], 7);
	const godT = [1, 2, 3, 4, 5, 6].map((i, k) => track([[0, { ...GPOS[i], yaw: gYaw(i), ...gKneel(1) }], [HD1 + 0.3 + k * 0.08, { hx: 0.35 }], [HD1 + 0.9 + k * 0.08, { hx: 0.0 }, 'io']]));
	// lingering environment from TEST C (fire, water, roots), calmer now
	const FIRE_P = V(3.5, 0, -5.5);
	const WATER_P = V(3.5, 0, 5.5);
	const ROOT_P = V(-4.6, 0, 7.4);
	fx.addEmitter({ t0: -1, t1: END + 1, pos: () => FIRE_P.clone(), dir: () => V(0, 1, 0), speed: 3, spread: 0.2, life: 0.8, rate: 260, size: 0.6, grow: 1.6, core: new THREE.Color(2.0, 1.4, 0.5), edge: new THREE.Color(1.0, 0.25, 0.02) });
	fx.addEmitter({ t0: -1, t1: END + 1, pos: () => WATER_P.clone().add(V(0, 0.4, 0)), dir: () => V(0, 1, 0), speed: 1.5, spread: 2, life: 1.2, rate: 50, size: 1.0, grow: 1.5, core: new THREE.Color(0.9, 1.1, 1.3), edge: new THREE.Color(0.2, 0.4, 0.7) });
	fx.addEmitter({ t0: -1, t1: END + 1, pos: () => head(gods[0]).add(V(0, -1.2, 0)), dir: () => V(0, 1, 0), speed: 0.5, spread: 1.2, life: 0.7, rate: 60, size: 0.3, grow: 1.0, core: new THREE.Color(1.4, 1.7, 2.6), edge: new THREE.Color(0.15, 0.3, 1.4) });
	const rootM = new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.85 });
	for (let i = 0; i < 7; i++) {
		const a = (i / 7) * Math.PI * 2 + hash(i) * 0.6;
		const base = ROOT_P.clone().add(V(Math.cos(a) * (0.6 + hash(i * 3) * 1.6), -0.6, Math.sin(a) * (0.6 + hash(i * 3) * 1.6)));
		const pts = [0, 1, 2, 3, 4].map((k) => base.clone().add(V(Math.cos(a) * k * 0.45 + Math.sin(k * 1.7 + i) * 0.3, k * (0.9 + hash(i * 7) * 0.6), Math.sin(a) * k * 0.45)));
		const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.22 - i * 0.012, 8, false), rootM);
		m.castShadow = true;
		scene.add(m);
	}
	const pool = new THREE.Mesh(new THREE.CircleGeometry(2.8, 48), new THREE.MeshStandardMaterial({ color: 0x2a6f8a, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.8 }));
	pool.rotation.x = -Math.PI / 2;
	pool.position.copy(WATER_P).setY(0.02);
	scene.add(pool);
	const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 4.5, 40, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
	beam.position.copy(REX0).setY(20);
	scene.add(beam);

	// ---------------- headmaster + microphone ----------------
	const kepsek = buildR6({ skin: 0xeec39c, top: 0x4a2a5a, sleeve: 1, pants: 0x2a2030, shoes: 0x1a1410, hair: 'peci', hairColor: 0x181818, beard: true, glasses: 0x333333 });
	scene.add(kepsek.root);
	const micM = new THREE.MeshStandardMaterial({ color: 0x9aa0aa, metalness: 0.6, roughness: 0.4 });
	const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.32, 12), micM);
	scene.add(mic);
	const KEP = V(2.6, 0, CHAIR.z - 0.55);
	const kepT = track([
		[0, { ...KEP, yaw: Math.PI, rax: -1.1, raz: 0.1 }],
		[MIC0 + 0.6, { rax: -1.0 }],
		[DROP, { rax: -0.75, raz: 0.15 }, 'io'], // grip loosens, the arm sinks
		[DROP + 0.5, { rax: -0.2, raz: 0.05, brx: 0.03 }, 'io'],
	]);
	const kepFace = faceTrack([[0, { mouth: 'o', open: 0.5, brow: 0.7, browTilt: 0.3, pupil: 0.5 }], [MIC0 + 0.5, { open: 0.85, pupil: 0.4 }]], 8.8);
	const micPos = (t: number) => {
		if (t < DROP) {
			kepsek.root.updateMatrixWorld(true);
			return { p: kepsek.arms[1].localToWorld(V(0, -0.92, 0.12)), r: -0.4, ry: 0 };
		}
		kepsek.root.updateMatrixWorld(true);
		const a = t - DROP;
		const from = kepsek.arms[1].localToWorld(V(0, -0.92, 0.12));
		const fall = Math.min(a, LAND - DROP);
		const p = V(KEP.x - 0.05, Math.max(0.05, 1.05 - 0.5 * 9.8 * fall * fall), KEP.z - 0.6);
		if (a < 0.05) p.lerp(from, 1 - a / 0.05);
		// bounce once
		const b = a - (LAND - DROP);
		if (b > 0 && b < 0.3) p.y = 0.05 + Math.sin((b / 0.3) * Math.PI) * 0.18;
		return { p, r: b > 0 ? Math.PI / 2 + Math.min(b, 0.3) * 2 : -0.4 - a * 6, ry: 0.6 };
	};

	// ---------------- choreography ----------------
	const RY = Math.PI / 2;
	const STAND = { lax: -0.2, laz: 0.2, rax: -0.2, raz: -0.2, by: -0.04 };
	const rexT = track([
		[0, { ...REX0, yaw: RY, ...STAND, brx: -0.05 }],
		[D1b + 0.05, { hy: 0.15 }],
		[R1a - 0.08, { hy: 0.2, bry: 0.1, yaw: RY + 2.9 }, 'out'], // turns to the stands at "Rex?"
		[D2b + 0.4, { hy: 0.8 }],
		[HD0 + 0.3, { hy: 0, bry: 0, yaw: RY }, 'io'], // back to Raksa
		[LB0 + 0.1, { yaw: RY }],
		[LB0 + 0.6, { yaw: RY + 2.6, hy: 0.4, bry: 0.2 }, 'io'], // looks behind himself
		[NB0 + 0.9, { hy: 0.1 }], // nobody there
		[R2a - 0.25, { yaw: RY, hy: 0, bry: 0 }, 'io'], // turns back
		[R2a + 0.05, { rax: -1.0, raz: -1.0, brx: -0.05 }, 'back'], // points at himself
		[END, { rax: -1.0, raz: -1.0 }],
	]);
	const rexFace = faceTrack([
		[0, { mouth: 'o', open: 0.8, brow: 0.3, browTilt: 0.3, pupil: 0.45 }],
		[MIC0 + 1.4, { blink: 1 }], [MIC0 + 1.6, { blink: 0 }],
		[R1a - 0.1, { mouth: 'flat', brow: -0.5, browTilt: 0.2, pupil: 0.8 }],
		[D2b + 0.1, { mouth: 'flat', open: 0, brow: -0.7, browTilt: 0.35, pupil: 0.75 }], // ...level up?
		[RSb, { mouth: 'flat', brow: -0.3, browTilt: 0.45, pupil: 0.7 }],
		[LB0, { lookX: 0.6 }],
		[NB0 + 0.5, { lookX: 0, brow: -0.6, browTilt: 0.5 }],
		[R2a, { mouth: 'o', brow: 0.0, browTilt: 0.5, pupil: 0.65 }],
		[R2b + 0.2, { mouth: 'flat', open: 0.05, brow: -0.4, browTilt: 0.55, pupil: 0.6, sweat: 0.6 }],
	], 1.3);
	const famY = Math.PI / 2;
	const dimT = track([
		[0, { ...FAMILY[0], yaw: famY, lax: -2.9, laz: 0.55, rax: -2.9, raz: -0.55, hx: 0.25, brx: 0.15 }],
		[EYE0 + 0.1, { rax: -2.9 }],
		[EYE0 + 0.75, { rax: -0.4, raz: -0.15, hx: 0.05, brx: 0.05 }, 'io'], // one hand down: peeks with one eye
		[D1a - 0.1, { brx: 0.12, hx: 0 }, 'io'], // leans toward the arena
		[D2b + 0.4, { lax: -0.5, laz: 0.2 }, 'io'], // both hands down now
		[END, { lax: -0.5 }],
	]);
	const dimFace = faceTrack([
		[0, { mouth: 'frown', open: 0.3, blink: 1 }],
		[EYE0 + 0.6, { blink: 0, pupil: 0.5, brow: 0.6, browTilt: 0.4, mouth: 'o', open: 0.3 }],
		[D2a, { brow: 0.3, browTilt: 0.2, mouth: 'smile' }],
		[D2b + 0.1, { mouth: 'smile', open: 0.2, brow: 0.5, browTilt: 0.1 }],
	], 6.6);
	const ibuT = track([[0, { ...FAMILY[1], yaw: famY, lax: -1.8, laz: 0.5, rax: -1.8, raz: -0.5 }], [D2b + 0.2, { lax: -1.0, rax: -1.0, hx: 0.1 }, 'io']]);
	const ibuFace = faceTrack([[0, { mouth: 'flat', open: 0.1, brow: 0.6, browTilt: 0.5 }], [D2b + 0.3, { mouth: 'flat', brow: 0.2, browTilt: 0.55 }]], 4.1);
	const ayahT = track([[0, { ...FAMILY[2], yaw: famY, lax: -0.3 }], [D2b + 0.4, { hx: 0.1, bry: -0.2 }, 'io']]);
	const ayahFace = faceTrack([[0, { mouth: 'flat', open: 0, brow: 0.5, browTilt: 0.45 }], [D2b + 0.4, { mouth: 'o', open: 0.3 }]], 5.2);
	const pengT = track([[0, { x: 0, z: CHAIR.z - 0.55, yaw: Math.PI, rax: -0.2 }], [DROP + 0.3, { hy: 0.5 }, 'io'], [LAND + 0.8, { hy: 0 }, 'io']]); // glances at the dropped mic
	const pengFace = faceTrack([[0, { mouth: 'o', open: 0.8, brow: 0.8, browTilt: 0.3, pupil: 0.5 }]], 3.3);
	const rakaT = track([[0, { x: 5.4, z: 0, yaw: -Math.PI / 2, by: -0.15, rax: -0.4, lax: -0.5 }], [RSa + 0.2, { by: -0.3, brx: 0.15, llx: 0.4, rlx: -0.2 }, 'io']]); // knees buckle a little
	const rakaFace = faceTrack([[0, { mouth: 'o', open: 0.8, brow: 0.9, browTilt: 0.45, pupil: 0.45, sweat: 1 }]], 2.1);

	// ---------------- camera ----------------
	const C = (pos: THREE.Vector3, look: THREE.Vector3, fov: number, ap = 0.0015, focus?: number): Cam => ({ pos, look, fov, ap, focus: focus ?? pos.distanceTo(look) });
	const BEHIND = REX0.clone().add(V(-4.5, 0, -1.5));
	const shots: Shot[] = [
		{ t0: 0, t1: MIC0, why: 'continuity with TEST C: the gods kneeling around Rexlox', hand: 0.004, cam: (k) => C(V(-9 - 0.5 * k, 14 - 0.5 * k, 16 - 0.5 * k), REX0.clone().add(V(2.4, 0.5, 0)), 46, 0.0006) },
		{ t0: MIC0, t1: DROP + 0.05, why: 'the headmaster, frozen, grip loosening on the microphone', cam: (k) => C(rel(kepsek, -0.6, 1.15, 2.6 - 0.4 * eIO(k)), faceOf(kepsek).add(V(0, -0.45, 0)), 34, 0.0024) },
		{ t0: DROP + 0.05, t1: EYE0 - 0.25, why: 'payoff: low close as the mic hits the floor and bounces', cam: () => C(V(KEP.x - 0.9, 0.16, KEP.z - 1.3), V(KEP.x - 0.05, 0.08, KEP.z - 0.6), 30, 0.006) },
		{ t0: EYE0 - 0.25, t1: D1a - 0.15, why: 'Dimas lowers one hand: one eye peeks', cam: (k) => C(onFace(dimas, 0.3, -0.05, 2.1 - 0.3 * eIO(k)), faceOf(dimas), 32, 0.0026) },
		{ t0: D1a - 0.15, t1: R1a - 0.15, why: '"Rex?" (lip sync)', cam: (k) => C(onFace(dimas, 0.25, -0.05, 1.45 - 0.08 * k), faceOf(dimas), 30, 0.003) },
		{ t0: R1a - 0.15, t1: D2a - 0.1, why: '"Iya?" Rexlox turns to the stands, gods out of focus behind', cam: (k) => C(onFace(rex, 0.5, -0.05, 1.9 - 0.1 * k), faceOf(rex), 32, 0.0028) },
		{ t0: D2a - 0.1, t1: HD0 - 0.1, why: '"Kayaknya kamu naik level." two-shot Dimas + Ibu: understatement, hold for the laugh', cam: (k) => C(rel(dimas, -1.6, 1.6, 3.4 - 0.2 * k), faceOf(dimas).add(V(0, -0.1, 0.6)), 36, 0.002) },
		{ t0: HD0 - 0.1, t1: RSa - 0.1, why: 'Raksa lifts his head: low and slow', cam: (k) => C(faceOf(rex).add(V(0.5, -0.5 + 0.1 * k, 0.9)), faceOf(gods[0]), 32, 0.0024) },
		{ t0: RSa - 0.1, t1: LB0, why: '"Selamat datang kembali, Yang Mulia." reverse over Raksa: Rexlox small and puzzled', cam: (k) => C(rel(gods[0], -0.8, 1.5, -0.8 + 0.1 * k), faceOf(rex), 34, 0.002) },
		{ t0: LB0, t1: NB0 - 0.1, why: 'he turns to check behind himself', cam: (k) => C(rel(rex, 2.2 - 0.2 * k, 1.4, 1.8), faceOf(rex).add(V(0, -0.2, 0)), 38, 0.002) },
		{ t0: NB0 - 0.1, t1: R2a - 0.3, why: 'his view: empty floor behind him, a petal drifts; deadpan hold', hand: 0.006, cam: (k) => C(faceOf(rex).add(V(-0.4, 0, 0)), BEHIND.clone().add(V(-0.3 * k, 0.8, 0)), 46, 0.002, 4.5) },
		{ t0: R2a - 0.3, t1: END + 1, why: '"Saya?" turns back, points at himself; hold on the face', cam: (k) => C(rel(rex, -0.5, 1.4, 4.4 - 0.8 * eIO(k)), faceOf(rex).add(V(0, -0.45, 0)), 34, 0.0022) },
	];
	const hits: Hit[] = [[LAND, 0.02, 0.25]];
	const dir = director(shots, hits);

	// ---------------- per-frame ----------------
	const reset = (a: Actor) => {
		a.body.position.set(0, 0, 0);
		a.body.rotation.set(0, 0, 0);
		a.head.rotation.set(0, 0, 0);
		a.legs.forEach((l) => l.rotation.set(0, 0, 0));
		a.arms.forEach((l) => l.rotation.set(0, 0, 0));
	};
	const talk = (who: string, t: number, a: number, b: number) => (t > a - 0.05 && t < b + 0.1 ? mouthAt(MOUTH[who], t) : undefined);
	const pose = (t: number) => {
		apply(rex, rexT(t)); alive(rex, t, 0.3); rex.setFace(rexFace(t, talk('Rexlox', t, R1a, R1b) ?? talk('Rexlox', t, R2a, R2b)));
		apply(gods[0], raksaT(t)); alive(gods[0], t, 7, 0.4); gods[0].setFace(raksaFace(t, talk('Raksa', t, RSa, RSb)));
		gods[0].root.scale.setScalar(1.45);
		for (let k = 0; k < 6; k++) { const g = gods[k + 1]; apply(g, godT[k](t)); alive(g, t, 10 + k, 0.4); g.root.scale.setScalar(1.45); g.setFace({ blink: 0, brow: 0, browTilt: 0, pupil: 0.9, lookX: 0, lookY: 0, mouth: 'flat', open: 0, eyes: 'open', sweat: 0 } as Face); }
		apply(dimas, dimT(t)); alive(dimas, t, 6); dimas.setFace(dimFace(t, talk('Dimas', t, D1a, D1b) ?? talk('Dimas', t, D2a, D2b)));
		for (const [a, tr, fc, s] of [[ibu, ibuT, ibuFace, 4], [ayah, ayahT, ayahFace, 5], [penguji, pengT, pengFace, 2.2], [kepsek, kepT, kepFace, 8.8], [raka, rakaT, rakaFace, 1.7]] as const) {
			apply(a, tr(t)); alive(a, t, s); a.setFace(fc(t));
		}
		chair.position.set(CHAIR.x, 0, CHAIR.z + 0.45);
		chair.rotation.x = -1.35;
		const m = micPos(t);
		mic.position.copy(m.p);
		mic.rotation.set(m.r, m.ry, 0);
		for (const c of crowd) {
			const a = c.a;
			reset(a);
			alive(a, t, c.seed);
			a.head.rotation.x = -0.12;
			const bow = hash(c.seed * 3) > 0.6 ? 1 : 0;
			a.body.rotation.x = 0.3 * bow;
			const peek = eOut(span(t, MIC0 + 1.6 + c.react, MIC0 + 2 + c.react)) * (c.p.z > 5 ? 1 : 0); // ones near the table look at the mic
			a.head.rotation.y = 0.4 * peek;
			a.setFace({ blink: Math.abs(((t + c.seed) % 2.9) - 0.08) < 0.07 ? 1 : 0, brow: 0.7, browTilt: 0.4, pupil: 0.55, lookX: 0, lookY: 0, mouth: 'o', open: 0.5, eyes: 'open', sweat: 0 } as Face);
		}
	};

	const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), camQ = new THREE.Quaternion(), tmp = new THREE.Vector3();
	const updateCloud = (t: number) => {
		cloudM.opacity = 0.92 * 0.45;
		camera.getWorldQuaternion(camQ);
		for (let i = 0; i < SN; i++) {
			const [a, b, c, d] = cSeed[i];
			const r = 3 + a * 20 + (a < 0.35 ? 10 : 3);
			const an = b * Math.PI * 2 + t * (0.12 + 0.25 * (1 - a));
			const p = V(Math.cos(an) * r, 13 + c * 3 - a * 1.5, Math.sin(an) * r);
			q.copy(camQ).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), d * 6 + t * 0.2));
			const s = 6 + d * 7;
			m4.compose(p, q, tmp.set(s, s, s));
			cloud.setMatrixAt(i, m4);
		}
		cloud.instanceMatrix.needsUpdate = true;
	};

	const prevCam = new THREE.PerspectiveCamera();
	const render = (t: number) => {
		pose(t);
		A.update(t * 1.6, 0);
		updateCloud(t);
		renderer.toneMappingExposure = 0.55;
		scene.environmentIntensity = 0.45;
		scene.backgroundIntensity = 0.6;
		sun.intensity = 1.1;
		rim.intensity = 0.3;
		fog.color.setRGB(0.4, 0.45, 0.55);
		fog.near = 22;
		const { s, c, fov, look } = dir.at(t);
		camera.position.copy(c.pos);
		camera.fov = fov;
		camera.updateProjectionMatrix();
		camera.lookAt(look);
		camera.updateMatrixWorld();
		const tp = t - 1 / 30;
		let bx = 0, by = 0;
		if (tp >= s.t0) {
			pose(tp);
			const pc = dir.at(tp);
			prevCam.copy(camera);
			prevCam.position.copy(pc.c.pos);
			prevCam.fov = pc.fov;
			prevCam.updateProjectionMatrix();
			prevCam.lookAt(pc.look);
			prevCam.updateMatrixWorld();
			const Pp = pc.look.clone().project(camera), Qp = pc.look.clone().project(prevCam);
			bx = (Qp.x - Pp.x) * 0.5;
			by = (Qp.y - Pp.y) * 0.5;
			pose(t);
		}
		const bl = Math.min(0.012, Math.hypot(bx, by));
		const bn = Math.hypot(bx, by) || 1;
		(blur.uniforms.dir.value as THREE.Vector2).set((bx / bn) * bl, (by / bn) * bl);
		fx.update(t);
		fxLight.position.copy(head(gods[0]).add(V(0, -0.8, 0)));
		fxLight.intensity = 28;
		fxLight.distance = 20;
		cloudLight.position.copy(FIRE_P).setY(2);
		cloudLight.color.set(0xff8a3a);
		cloudLight.intensity = 40 + 12 * Math.sin(t * 23);
		cloudLight.distance = 20;
		post.bloom.strength = 0.4;
		post.bloom.threshold = 0.9;
		post.lens(c.focus, c.ap);
		post.look(t, 0.45, Math.min(1, t / 0.3, (END - t) / 0.4), 0.03);
		renderer.setRenderTarget(null);
		post.composer.render();
	};
	const dispose = () => {
		post.composer.dispose();
		W.pmrem.dispose();
		renderer.dispose();
	};
	void hand; void lerp;
	return { render, dispose, shots };
}
