/**
 * TEST C — Divine power awakening + environmental destruction (babak 11, naskah lines
 * 214–219, ~41 s, 1920x1080). Continues TEST A: the frozen bolt becomes Raksa, the
 * ground answers (fire, water, wind, roots) and the six other gods arrive one by one.
 */
import * as THREE from 'three';
import { type Actor, type Face, buildR6 } from '../three/r6';
import { GODS, buildGod } from '../lf/cast';
import TIMING from './testC.timing.json';
import { createArena } from './arena';
import { type Cam, type Hit, type Shot, V, faceOf, onFace, rel, alive, apply, cl, director, eIO, eIn, eOut, faceTrack, hash, lerp, mouthAt, span, track } from './engine';

type Line = { id: string; phrases: { start: number; end: number }[] };
const LINES = TIMING.lines as unknown as Line[];
const P = (id: string, i: number): [number, number] => {
	const p = LINES.find((l) => l.id === id)!.phrases[i];
	return [p.start, p.end];
};

export async function createTestC(canvas: HTMLCanvasElement, w: number, h: number) {
	const W = await createArena(canvas, w, h);
	const { renderer, scene, camera, fog, A, sun, rim, fxLight, cloudLight, rex, raka, penguji, ibu, ayah, dimas, chair, CHAIR, crowd, FAMILY, cloud, cloudM, cSeed, SN, post, blur, fx } = W;
	const MOUTH = (TIMING as unknown as { mouth: Record<string, number[]> }).mouth;
	const END = TIMING.total;

	// ---------------- timeline ----------------
	const [SIL0] = P('N136', 0); // "Seluruh arena terdiam."
	const [MO0] = P('N136', 1); // bolt changes shape
	const [FO0, FO1] = P('N136', 2); // becomes a figure of light
	const [LK0] = P('N136', 3); // looks at you
	const [KN0] = P('N136', 4); // kneels
	const [RS0, RS1] = P('RS01', 1).map((x, i) => (i === 0 ? P('RS01', 0)[0] : x)) as [number, number];
	const [BK0, BK1] = P('N137', 0); // raka steps back
	const [RK0, RK1] = P('RK03', 0).map((x, i) => (i === 0 ? x : P('RK03', 1)[1])) as [number, number];
	const [QK0] = P('N138', 1); // ground shakes
	const [FW0] = P('N138', 2); // fire ... water
	const [WI0] = P('N138', 3); // wind
	const [RO0] = P('N138', 4); // roots
	const [OB0] = P('N139', 0); // "Dan satu per satu"
	const [, GO1] = P('N139', 1); // "keenam dewa lainnya muncul"
	const [AK0] = P('N139', 2); // all kneel
	const [BN0] = P('N139', 3); // "sama seperti malam ketika kamu lahir"
	const FIRE_T = FW0 + 0.15, WATER_T = FW0 + 1.75, ROOT_T = RO0 + 0.25;
	const KNEEL = KN0 + 0.15;

	const REX0 = V(-3.6, 0, 0);
	const FACE_PT = () => rex.head.getWorldPosition(V(0, 0, 0)).add(V(0.32, 0.02, 0));
	const head = (a: Actor) => {
		a.root.updateMatrixWorld(true);
		return a.head.getWorldPosition(V(0, 0, 0));
	};

	// ---------------- the gods ----------------
	const gods = GODS.map((_, i) => buildGod(i));
	gods.forEach((g) => scene.add(g.root));
	// Raksa is made of light: every surface glows blue
	const raksa = gods[0];
	const lightMats: THREE.MeshStandardMaterial[] = [];
	raksa.root.traverse((o) => {
		const me = o as THREE.Mesh;
		if (!me.isMesh || o.userData.face) return;
		const m = new THREE.MeshStandardMaterial({ color: 0x7f9be0, emissive: new THREE.Color(0x3a6cff), emissiveIntensity: 2.0, roughness: 0.3, transparent: true, opacity: 0 });
		me.material = m;
		lightMats.push(m);
	});
	// semicircle in front of Rexlox, Raksa in the middle
	const ring = [0, -1, 1, -2, 2, -3, 3];
	const GPOS = ring.map((r) => {
		const a = r * 0.55;
		return V(REX0.x + Math.cos(a) * 5.4, 0, REX0.z + Math.sin(a) * 5.4);
	});
	const gYaw = (i: number) => Math.atan2(REX0.x - GPOS[i].x, REX0.z - GPOS[i].z);
	// arrival order and where each one comes from (fire, water, wind, roots, earth, shadow)
	const ARR = [1, 2, 3, 4, 5, 6].map((_i, k) => OB0 + 0.2 + k * ((GO1 + 1.0 - OB0) / 6));
	const KNEEL_ALL = AK0 + 0.1;

	// ---------------- environment: fire, water, wind, roots, cracks ----------------
	const FIRE_P = V(3.5, 0, -5.5);
	const WATER_P = V(3.5, 0, 5.5);
	const ROOT_P = V(-4.6, 0, 7.4);
	const EARTH_P = GPOS[5].clone().add(V(-0.6, 0, -1.6));
	// roots: brown tubes that grow out of the floor
	const rootM = new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.85 });
	const roots: { m: THREE.Mesh; t0: number; n: number }[] = [];
	for (let i = 0; i < 7; i++) {
		const a = (i / 7) * Math.PI * 2 + hash(i) * 0.6;
		const base = ROOT_P.clone().add(V(Math.cos(a) * (0.6 + hash(i * 3) * 1.6), -0.6, Math.sin(a) * (0.6 + hash(i * 3) * 1.6)));
		const pts = [0, 1, 2, 3, 4].map((k) => base.clone().add(V(Math.cos(a) * k * 0.45 + Math.sin(k * 1.7 + i) * 0.3, k * (0.9 + hash(i * 7) * 0.6), Math.sin(a) * k * 0.45)));
		const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.22 - i * 0.012, 8, false);
		const m = new THREE.Mesh(geo, rootM);
		m.castShadow = true;
		scene.add(m);
		roots.push({ m, t0: ROOT_T + hash(i * 11) * 0.35, n: geo.index!.count });
	}
	// slab chunks thrown up by the roots and the earth god
	const slabM = new THREE.MeshStandardMaterial({ color: 0x9a9ea6, roughness: 0.85 });
	const chunks: { m: THREE.Mesh; p: THREE.Vector3; v: THREE.Vector3; r: THREE.Vector3; t0: number }[] = [];
	const addChunks = (at: THREE.Vector3, t0: number, n: number, pow: number) => {
		for (let i = 0; i < n; i++) {
			const s = 0.25 + hash(i + t0) * 0.45;
			const m = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.35, s * 0.8), slabM);
			m.castShadow = true;
			m.visible = false;
			scene.add(m);
			const a = hash(i * 3.3 + t0) * Math.PI * 2;
			chunks.push({ m, p: at.clone().add(V(Math.cos(a) * 0.5, 0.1, Math.sin(a) * 0.5)), v: V(Math.cos(a) * (1 + hash(i) * 2) * pow, (4 + hash(i * 7) * 4) * pow, Math.sin(a) * (1 + hash(i) * 2) * pow), r: V(hash(i), hash(i * 2), hash(i * 4)).multiplyScalar(9), t0 });
		}
	};
	addChunks(ROOT_P, ROOT_T, 14, 1);
	addChunks(WATER_P, WATER_T, 8, 0.8);
	addChunks(EARTH_P, ARR[4], 10, 1.1);
	// water: a pool that spreads from the geyser
	const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: 0x2a6f8a, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.8 }));
	pool.rotation.x = -Math.PI / 2;
	pool.position.copy(WATER_P).setY(0.02);
	scene.add(pool);
	// shadow pool for Sunyi
	const shade = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0x050308, transparent: true, opacity: 0 }));
	shade.rotation.x = -Math.PI / 2;
	shade.position.copy(GPOS[6]).setY(0.03);
	scene.add(shade);
	// light beam through the cloud (the end: like the night you were born)
	const fill = new THREE.PointLight(0xdfe8ff, 0, 14, 1.2);
	fill.position.copy(REX0).add(V(0.8, 2.6, 0));
	scene.add(fill);
	const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 4.5, 40, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
	beam.position.copy(REX0).setY(20);
	scene.add(beam);

	const ORANGE = { core: new THREE.Color(2.0, 1.4, 0.5), edge: new THREE.Color(1.0, 0.25, 0.02) };
	const WATERC = { core: new THREE.Color(1.3, 1.6, 1.9), edge: new THREE.Color(0.2, 0.5, 0.9) };
	const BLUE = { core: new THREE.Color(1.4, 1.7, 2.6), edge: new THREE.Color(0.15, 0.3, 1.4) };
	// the frozen bolt (from TEST A) pulls back and coils into a pillar where Raksa will stand
	const ORIGIN = V(4, 15, -2);
	const pillar = GPOS[0].clone();
	const tip = (t: number) => {
		const back = eIO(span(t, MO0, MO0 + 1.0));
		const f = FACE_PT();
		return f.lerp(pillar.clone().setY(1.6), back);
	};
	fx.addBolt({ t0: 0, t1: MO0 + 1.1, from: () => ORIGIN.clone(), to: (t) => tip(t), width: 0.3, seed: 200, arc: true });
	fx.addBolt({ t0: 0, t1: MO0 + 1.1, from: () => ORIGIN.clone().add(V(0.3, 0, 0.2)), to: (t) => tip(t), width: 0.12, seed: 211, arc: true });
	// the coil: a spinning column of small bolts that thickens into the body
	for (let i = 0; i < 6; i++)
		fx.addBolt({ t0: MO0 + 0.8 + i * 0.12, t1: FO1 - 0.2, from: (t) => pillar.clone().add(V(Math.cos(t * 9 + i) * 0.7, 0.1, Math.sin(t * 9 + i) * 0.7)), to: (t) => pillar.clone().add(V(Math.cos(t * 9 + i + 2) * 0.5, 3.4, Math.sin(t * 9 + i + 2) * 0.5)), width: 0.05, seed: 300 + i });
	fx.addEmitter({ t0: MO0 + 0.8, t1: FO1, pos: () => pillar.clone().add(V(0, 1.6, 0)), dir: () => V(0, 1, 0), speed: 1.2, spread: 1.5, life: 0.5, rate: 300, size: 0.45, grow: 1.5, ...BLUE });
	// Raksa's aura while he exists
	fx.addEmitter({ t0: FO0 + 1.0, t1: END + 1, pos: () => head(raksa).add(V(0, -1.2, 0)), dir: () => V(0, 1, 0), speed: 0.5, spread: 1.2, life: 0.7, rate: 70, size: 0.3, grow: 1.0, ...BLUE });
	fx.addImpact(GPOS[0].clone(), KNEEL, 4.5, new THREE.Color(0.5, 0.7, 1.6), false);
	// ground cracks while it shakes
	fx.addImpact(V(-0.5, 0, 1.5), QK0 + 0.2, 5, new THREE.Color(0.4, 0.4, 0.45), true);
	fx.addImpact(V(1.5, 0, -2.5), QK0 + 0.6, 4, new THREE.Color(0.4, 0.4, 0.45), true);
	// fire pillar
	fx.addEmitter({ t0: FIRE_T, t1: END + 1, pos: () => FIRE_P.clone(), dir: () => V(0, 1, 0), speed: 6, spread: 0.18, life: 0.9, rate: 700, size: 0.8, grow: 2.2, ...ORANGE });
	fx.addEmitter({ t0: FIRE_T, t1: FIRE_T + 0.15, pos: () => FIRE_P.clone(), dir: () => V(0, 1, 0), speed: 9, spread: 1.4, life: 0.8, rate: 2000, size: 0.08, grow: 0.3, gravity: 6, streak: true, ...ORANGE });
	fx.addImpact(FIRE_P.clone(), FIRE_T, 4, new THREE.Color(1.6, 0.7, 0.2), true);
	// water geyser
	fx.addEmitter({ t0: WATER_T, t1: END + 1, pos: () => WATER_P.clone(), dir: () => V(0, 1, 0), speed: 9, spread: 0.12, life: 1.4, rate: 600, size: 0.35, grow: 1.4, gravity: 5, ...WATERC });
	fx.addEmitter({ t0: WATER_T, t1: END + 1, pos: () => WATER_P.clone().add(V(0, 0.5, 0)), dir: () => V(0, 1, 0), speed: 2, spread: 2, life: 1.2, rate: 120, size: 1.2, grow: 2, ...WATERC });
	fx.addImpact(WATER_P.clone(), WATER_T, 4, new THREE.Color(0.6, 0.9, 1.4), true);
	// wind: streaks racing around the stadium
	for (let i = 0; i < 4; i++)
		fx.addEmitter({ t0: WI0 - 0.1, t1: END + 1, pos: (t) => { const a = t * 2.6 + i * 1.57; return V(Math.cos(a) * 12.5, 1.2 + i * 1.1, Math.sin(a) * 12.5); }, dir: (t) => { const a = t * 2.6 + i * 1.57; return V(-Math.sin(a), 0.05, Math.cos(a)); }, speed: 14, spread: 0.06, life: 0.5, rate: 240, size: 0.09, grow: 0.4, gravity: 0.01, streak: true, core: new THREE.Color(1.1, 1.15, 1.2), edge: new THREE.Color(0.4, 0.45, 0.5) });
	// roots burst
	fx.addImpact(ROOT_P.clone(), ROOT_T, 5, new THREE.Color(0.6, 0.9, 0.4), true);
	// arrivals: a flare in each god's element
	const ELC = [null, ORANGE, WATERC, { core: new THREE.Color(1.6, 1.7, 1.8), edge: new THREE.Color(0.5, 0.6, 0.7) }, { core: new THREE.Color(1.0, 1.8, 0.6), edge: new THREE.Color(0.2, 0.6, 0.1) }, { core: new THREE.Color(1.8, 1.3, 0.6), edge: new THREE.Color(0.5, 0.3, 0.1) }, { core: new THREE.Color(0.8, 0.6, 1.6), edge: new THREE.Color(0.15, 0.05, 0.4) }];
	for (let i = 1; i < 7; i++) {
		fx.addEmitter({ t0: ARR[i - 1] - 0.1, t1: ARR[i - 1] + 0.25, pos: () => GPOS[i].clone().add(V(0, 0.3, 0)), dir: () => V(0, 1, 0), speed: 5, spread: 0.8, life: 0.6, rate: 900, size: 0.5, grow: 2, ...ELC[i]! });
		fx.addImpact(GPOS[i].clone(), ARR[i - 1] + 0.05, 3, ELC[i]!.core.clone().multiplyScalar(0.7), i === 5);
	}
	fx.addImpact(REX0.clone().add(V(2, 0, 0)), KNEEL_ALL + 0.3, 9, new THREE.Color(0.8, 0.8, 1.2), false);

	// ---------------- choreography ----------------
	const RY = Math.PI / 2;
	const SHIELD = { lax: -1.4, laz: 0.5, rax: -1.4, raz: -0.5, by: -0.12, hx: -0.25 };
	const rexT = track([
		[0, { ...REX0, yaw: RY, ...SHIELD }],
		[SIL0 + 0.8, SHIELD],
		[MO0 + 0.6, { lax: -0.7, rax: -0.7, laz: 0.3, raz: -0.3, by: -0.06, hx: 0 }, 'io'], // lowers his arms as the bolt pulls back
		[FO0 + 0.3, { x: REX0.x - 0.35, brx: -0.08, hx: -0.15, llx: 0.2, rlx: -0.25 }, 'io'], // half-step back from the light
		[FO1, { hx: -0.3 }],
		[KNEEL + 0.1, { brx: -0.12, lax: -0.4, rax: -0.4 }, 'out'], // startled by the kneel
		[RS1 + 0.2, { brx: 0, hx: -0.1, llx: 0, rlx: 0 }],
		[BK0 + 0.3, { hy: 0.6 }], [BK1, { hy: 0.2 }], // looks at Raka
		[QK0 + 0.1, { hy: 0, lax: -0.6, laz: 1.0, rax: -0.6, raz: -1.0, by: -0.18, llz: 0.25, rlz: -0.25 }, 'out'], // balance against the quake
		[FIRE_T + 0.2, { hy: -0.5 }], [WATER_T + 0.2, { hy: 0.6 }], [WI0 + 0.3, { hy: 0, hx: -0.2 }], [ROOT_T + 0.2, { hy: 0.5, hx: 0.1 }],
		[OB0 + 0.3, { hy: 0, hx: 0, lax: -0.2, laz: 0.2, rax: -0.2, raz: -0.2, by: -0.04, llz: 0, rlz: 0 }],
		[KNEEL_ALL + 0.3, { brx: -0.06, hx: -0.05 }],
		[END, { brx: -0.03 }],
	]);
	const rexFace = faceTrack([
		[0, { mouth: 'o', open: 0.6, brow: 0.3, browTilt: 0.35, pupil: 0.3, sweat: 1 }],
		[SIL0 + 0.6, { blink: 1 }], [SIL0 + 0.9, { blink: 0 }],
		[MO0 + 0.4, { mouth: 'o', open: 0.4, pupil: 0.55, sweat: 0.6 }],
		[FO0 + 0.4, { mouth: 'o', open: 0.8, brow: 0.2, browTilt: 0.2, pupil: 0.45, lookY: 0.5 }],
		[KNEEL + 0.1, { mouth: 'flat', open: 0, brow: -0.4, browTilt: 0.4, pupil: 0.7, lookY: 0, sweat: 0.3 }], // confused
		[QK0, { mouth: 'o', open: 0.5, brow: 0.2, browTilt: 0.35, pupil: 0.55 }],
		[OB0 + 0.2, { mouth: 'o', open: 0.7, pupil: 0.5 }],
		[KNEEL_ALL + 0.3, { mouth: 'o', open: 0.9, brow: 0.3, browTilt: 0.3, pupil: 0.4 }],
		[BN0 + 0.3, { mouth: 'flat', open: 0.1, brow: -0.6, browTilt: 0.3, pupil: 0.7 }],
	], 1.3);
	const KY = -Math.PI / 2;
	const rakaT = track([
		[0, { x: 3.6, z: 0, yaw: KY, rax: -0.7, lax: -0.7, raz: 0.3, laz: -0.3, by: -0.06 }],
		[FO0 + 0.4, { rax: -0.2, lax: -0.2, hx: -0.15 }],
		// three stumbling steps back
		[BK0 + 0.45, { x: 4.2, brx: -0.15, llx: 0.5, rlx: -0.3 }, 'out'],
		[BK0 + 0.9, { x: 4.8, llx: -0.3, rlx: 0.5 }, 'out'],
		[BK1, { x: 5.4, llx: 0.3, rlx: -0.2, brx: -0.2, by: -0.12 }, 'out'],
		[RK0 + 0.2, { rax: -1.6, raz: 0.15, llx: 0, rlx: 0, brx: -0.1 }, 'out'], // points at Raksa
		[RK1 + 0.3, { rax: -1.3 }],
		[QK0 + 0.2, { rax: -0.4, lax: -0.5, laz: -0.8, raz: 0.8, by: -0.22 }, 'out'],
		[END, { by: -0.15 }],
	]);
	const rakaFace = faceTrack([[0, { mouth: 'o', open: 0.6, brow: 1, browTilt: 0.3, pupil: 0.55 }], [RK0, { mouth: 'o', brow: 0.9, browTilt: 0.45, pupil: 0.45, sweat: 1 }], [QK0, { mouth: 'o', open: 0.8 }]], 2.1);
	// Raksa: materialises (opacity + scale), looks, kneels, speaks
	const gKneel = (k: number) => ({ llx: 1.45 * k, rlx: 1.45 * k, by: -(0.67 - 0.26) * k, brx: 0.12 * k, hx: 0.35 * k, lax: -0.5 * k, rax: -0.25 * k });
	const raksaT = track([
		[0, { ...GPOS[0], yaw: gYaw(0) }],
		[KNEEL - 0.25, { brx: -0.08 }, 'in'],
		[KNEEL + 0.25, gKneel(1), 'out'],
		[RS0 + 0.2, { hx: 0.1 }, 'io'], // lifts his head to speak
		[RS1 + 0.3, { hx: 0.3 }],
		[END, { hx: 0.3 }],
	]);
	const raksaFace = faceTrack([[0, { mouth: 'flat', open: 0, brow: 0 }], [RS0, { mouth: 'o' }], [RS1 + 0.1, { mouth: 'flat', open: 0 }]], 7);
	// the other six: arrive, stand, kneel together
	const godT = [1, 2, 3, 4, 5, 6].map((i, k) => track([
		[0, { ...GPOS[i], yaw: gYaw(i), y: i === 3 ? 7 : i === 6 ? 0 : -3.2 }],
		[ARR[k] - 0.1, { y: i === 3 ? 7 : i === 6 ? 0 : -3.2 }],
		[ARR[k] + 0.45, { y: 0 }, i === 3 ? 'out' : 'back'],
		[KNEEL_ALL + k * 0.07, { y: 0 }],
		[KNEEL_ALL + k * 0.07 + 0.4, gKneel(1), 'out'],
		[END, gKneel(1)],
	]));
	// family / judge / crowd keep the end state of TEST A, then react
	const famY = Math.PI / 2;
	const ibuT = track([[0, { ...FAMILY[1], yaw: famY, lax: -2.3, laz: 0.4, rax: -2.3, raz: -0.4, brx: 0.12 }], [FO0 + 0.5, { lax: -1.2, rax: -1.2, laz: 0.2, raz: -0.2 }, 'io'], [QK0, { lax: -0.6, rax: -0.6, by: -0.1 }], [KNEEL_ALL, { lax: -1.8, rax: -1.8, laz: 0.5, raz: -0.5 }, 'io']]);
	const ayahT = track([[0, { ...FAMILY[2], yaw: famY, lax: -1.2, laz: -0.7, brx: 0.1, bry: 0.25 }], [QK0, { by: -0.1 }], [KNEEL_ALL, { lax: -0.3, laz: 0, bry: 0 }]]);
	const dimT = track([[0, { ...FAMILY[0], yaw: famY, lax: -2.9, laz: 0.55, rax: -2.9, raz: -0.55, hx: 0.25, brx: 0.15 }], [QK0, { by: -0.1 }], [END, { by: -0.05 }]]);
	const ibuFace = faceTrack([[0, { mouth: 'o', open: 0.6, brow: 0.8, browTilt: 0.5 }], [KNEEL_ALL, { mouth: 'flat', open: 0.1, brow: 0.6, browTilt: 0.5 }]], 4.1);
	const ayahFace = faceTrack([[0, { mouth: 'o', open: 0.8, brow: 0.8, browTilt: 0.4, pupil: 0.5 }], [KNEEL_ALL, { mouth: 'flat', open: 0, brow: 0.5, browTilt: 0.45 }]], 5.2);
	const dimFace = faceTrack([[0, { mouth: 'frown', open: 0.3, blink: 1 }]], 6.6);
	const pengT = track([[0, { x: 0, z: CHAIR.z - 0.55, yaw: Math.PI, rax: -0.6 }], [KN0, { rax: -0.2, brx: -0.05 }], [QK0, { by: -0.12, lax: -0.6, laz: -0.8, rax: -0.6, raz: 0.8 }]]);
	const pengFace = faceTrack([[0, { mouth: 'o', open: 0.4, brow: 0.8, browTilt: 0.3 }], [KN0, { open: 0.8, pupil: 0.5 }]], 3.3);
	// headmaster with the microphone (drops it in TEST B)
	const kepsek = buildR6({ skin: 0xeec39c, top: 0x4a2a5a, sleeve: 1, pants: 0x2a2030, shoes: 0x1a1410, hair: 'peci', hairColor: 0x181818, beard: true, glasses: 0x333333 });
	scene.add(kepsek.root);
	const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.32, 12), new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.6, roughness: 0.4 }));
	mic.position.set(0, -0.92, 0.12);
	mic.rotation.x = -0.4;
	kepsek.arms[1].add(mic);
	const kepT = track([[0, { x: 2.6, z: CHAIR.z - 0.55, yaw: Math.PI, rax: -1.1, raz: 0.1 }], [QK0, { by: -0.1 }]]);
	const kepFace = faceTrack([[0, { mouth: 'o', open: 0.5, brow: 0.7, browTilt: 0.3, pupil: 0.5 }]], 8.8);

	// ---------------- camera ----------------
	const C = (pos: THREE.Vector3, look: THREE.Vector3, fov: number, ap = 0.0015, focus?: number): Cam => ({ pos, look, fov, ap, focus: focus ?? pos.distanceTo(look) });
	const gF = (i: number) => faceOf(gods[i]);
	const shots: Shot[] = [
		{ t0: 0, t1: SIL0, why: 'continuity with TEST A: the bolt frozen at his face', hand: 0.003, cam: (k) => C(onFace(rex, 1.0 - 0.2 * k, 0.05, 3.0), faceOf(rex).add(V(0.15, 0, 0)), 32, 0.003) },
		{ t0: SIL0, t1: MO0 - 0.3, why: 'silence: very wide, the whole arena frozen', hand: 0.006, cam: (k) => C(V(-15 + 2 * k, 9 - 1 * k, 12 - 1.5 * k), V(-1, 1.5, 0), 48, 0.0006) },
		{ t0: MO0 - 0.3, t1: FO0, why: 'the bolt pulls back from his face and coils into a pillar', cam: (k) => C(V(-0.8 + 0.4 * k, 1.4, -7.4 + 0.4 * k), V(-0.9, 1.8, 0), 46, 0.0012) },
		{ t0: FO0, t1: LK0 - 0.3, why: 'reveal: low angle as the light takes a human shape', hand: 0.008, cam: (k) => C(V(-1.0, 0.35 + 0.5 * k, 3.0 - 0.4 * k), GPOS[0].clone().add(V(0, 1.8 + 1.4 * eIO(k), 0)), 52, 0.0012) },
		{ t0: LK0 - 0.3, t1: LK0 + 0.5, why: 'his glowing eyes find you', zoom: 8, cam: (k) => C(onFace(raksa, 0.3, 0.02, 2.4 - 0.2 * k), gF(0), 30, 0.003) },
		{ t0: LK0 + 0.5, t1: KN0, why: 'over the giant shoulder: Rexlox looks tiny', cam: (k) => C(rel(raksa, -0.9, 1.75, -0.9 + 0.15 * k), faceOf(rex), 36, 0.0018) },
		{ t0: KN0, t1: RS0 - 0.05, why: 'he kneels: side wide, dust ring on contact', cam: (k) => C(V(-0.9, 1.1, -8 + 0.4 * k), V(-0.9, 1.3, 0), 44, 0.001) },
		{ t0: RS0 - 0.05, t1: BK0, why: 'Raksa speaks, kneeling (lip sync); Rexlox behind the camera', cam: (k) => C(onFace(raksa, 0.6 - 0.1 * k, -0.1, 2.8), gF(0), 34, 0.0026) },
		{ t0: BK0, t1: RK0 - 0.05, why: 'Raka backs away, stumbling', cam: (k) => C(rel(raka, 1.6 - 0.3 * k, 1.5, 3.6), faceOf(raka).add(V(0, -0.5, 0)), 42, 0.0016) },
		{ t0: RK0 - 0.05, t1: QK0 - 0.6, why: '"Itu… dewa saya?" close, pointing (lip sync)', cam: (k) => C(onFace(raka, 1.4 - 0.1 * k, -0.15, 2.6), faceOf(raka).add(V(0, -0.2, 0)), 34, 0.0028) },
		{ t0: QK0 - 0.6, t1: FIRE_T - 0.1, why: 'the ground shakes: low wide, slabs hopping, everyone stumbles', hand: 0.03, cam: (k) => C(V(-6, 0.4, 6 - 0.6 * k), V(0, 1.0, -1), 56, 0.0009) },
		{ t0: FIRE_T - 0.1, t1: WATER_T - 0.15, why: 'fire erupts from the arena floor', zoom: 10, cam: (k) => C(V(6.2 - 0.4 * k, 1.0, -0.8), FIRE_P.clone().add(V(0, 3 + 1.2 * k, 0)), 52, 0.001) },
		{ t0: WATER_T - 0.15, t1: WI0 - 0.1, why: 'water bursts out under the floor, cracks run toward Rexlox', zoom: 10, cam: (k) => C(V(6.4, 0.9, 1.2 + 0.4 * k), WATER_P.clone().add(V(0, 2.5 + 1.5 * k, 0)), 54, 0.001) },
		{ t0: WI0 - 0.1, t1: RO0, why: 'wind: aerial orbit, the whole stadium wrapped in a gale', hand: 0.012, cam: (k) => { const a = 0.6 + 0.9 * k; return C(V(Math.cos(a) * 20, 12 - 2 * k, Math.sin(a) * 20), V(-1, 1.5, 0), 52, 0.0005); } },
		{ t0: RO0, t1: OB0, why: 'roots tear through the floor: low angle, chunks flying', hand: 0.025, cam: (k) => C(V(1.0 - 0.4 * k, 0.3, 6.8), ROOT_P.clone().add(V(0, 2.2 + 1.0 * k, 0)), 56, 0.0012) },
		...[1, 2, 3, 4, 5, 6].map((i, k): Shot => ({ t0: k === 0 ? OB0 : ARR[k] - 0.25, t1: k === 5 ? AK0 - 0.05 : ARR[k + 1] - 0.25, why: `${GODS[i].name} arrives from their element`, zoom: k % 2 ? 6 : 0, cam: (kk) => C(REX0.clone().lerp(GPOS[i], 0.15).add(V(-(GPOS[i].z - REX0.z), 0, GPOS[i].x - REX0.x).setLength(i % 2 ? 0.8 : -0.8)).add(V(0, 0.8 + 0.15 * kk, 0)), GPOS[i].clone().add(V(0, 2.9, 0)), 48, 0.0012) })),
		{ t0: AK0 - 0.05, t1: BN0 - 0.1, why: 'all seven kneel to Rexlox: from behind him', hand: 0.008, cam: (k) => C(REX0.clone().add(V(-3.0 + 0.5 * k, 2.6, 1.8)), REX0.clone().add(V(4, 1.0, 0)), 54, 0.001) },
		{ t0: BN0 - 0.1, t1: END + 1, why: 'pull back high: the same seven, the same light as the night he was born', hand: 0.004, cam: (k) => C(V(-9.5 - 5 * eIO(k), 4.5 + 9 * eIO(k), 0.5 + 2 * eIO(k)), REX0.clone().add(V(2.6, 0.8, 0)), 46, 0.0006) },
	];
	const quake = (t: number) => (t > QK0 ? eOut(span(t, QK0, QK0 + 0.4)) * (1 - span(t, OB0, OB0 + 1.2)) : 0);
	const hits: Hit[] = [[KNEEL + 0.25, 0.12, 0.5], [FIRE_T, 0.16, 0.6], [WATER_T, 0.16, 0.6], [ROOT_T, 0.2, 0.6], ...ARR.map((t): Hit => [t, 0.08, 0.4]), [KNEEL_ALL + 0.35, 0.2, 0.7]];
	const dir = director(shots, hits);

	// ---------------- per-frame ----------------
	const reset = (a: Actor) => {
		a.body.position.set(0, 0, 0);
		a.body.rotation.set(0, 0, 0);
		a.head.rotation.set(0, 0, 0);
		a.legs.forEach((l) => l.rotation.set(0, 0, 0));
		a.arms.forEach((l) => l.rotation.set(0, 0, 0));
	};
	const clearSky = (t: number) => eIO(span(t, KNEEL_ALL, END - 1));
	const pose = (t: number) => {
		const qk = quake(t);
		apply(rex, rexT(t)); alive(rex, t, 0.3); rex.setFace(rexFace(t));
		apply(raka, rakaT(t)); alive(raka, t, 1.7); raka.setFace(rakaFace(t, t > RK0 - 0.05 && t < RK1 + 0.1 ? mouthAt(MOUTH.Raka, t) : undefined));
		apply(raksa, raksaT(t)); alive(raksa, t, 7, 0.6);
		raksa.setFace(raksaFace(t, t > RS0 - 0.05 && t < RS1 + 0.1 ? mouthAt(MOUTH.Raksa, t) : undefined));
		const form = eIO(span(t, FO0, FO1));
		raksa.root.scale.setScalar(1.45 * (0.6 + 0.4 * form));
		for (const m of lightMats) { m.opacity = form; m.emissiveIntensity = 3.2 - 2.6 * form; }
		raksa.root.visible = form > 0.01;
		for (let k = 0; k < 6; k++) {
			const g = gods[k + 1];
			apply(g, godT[k](t));
			alive(g, t, 10 + k, 0.5);
			g.root.scale.setScalar(1.45);
			g.root.visible = t > ARR[k] - 0.12;
			if (k === 5) g.root.scale.setScalar(1.45 * eOut(span(t, ARR[5] - 0.1, ARR[5] + 0.5)) + 0.001); // Sunyi grows out of his shadow
			g.setFace({ blink: 0, brow: 0, browTilt: 0, pupil: 0.9, lookX: 0, lookY: 0, mouth: 'flat', open: 0, eyes: 'open', sweat: 0 } as Face);
		}
		for (const [a, tr, fc, s] of [[ibu, ibuT, ibuFace, 4], [ayah, ayahT, ayahFace, 5], [dimas, dimT, dimFace, 6], [penguji, pengT, pengFace, 2.2], [kepsek, kepT, kepFace, 8.8]] as const) {
			apply(a, tr(t)); alive(a, t, s); a.setFace(fc(t));
			a.body.position.x += Math.sin(t * 31 + s) * 0.015 * qk;
		}
		chair.position.set(CHAIR.x, 0, CHAIR.z + 0.45);
		chair.rotation.x = -1.35;
		for (const c of crowd) {
			const a = c.a;
			reset(a);
			alive(a, t, c.seed);
			const crouch = qk * (0.6 + 0.4 * hash(c.seed));
			a.body.position.y = -0.2 * crouch + Math.abs(Math.sin(t * 25 + c.seed)) * 0.03 * qk;
			a.arms[0].rotation.z = 0.9 * crouch;
			a.arms[1].rotation.z = -0.9 * crouch;
			const awe = eIO(span(t, FO0 + c.react, FO0 + 0.6 + c.react));
			a.head.rotation.x = -0.15 * awe;
			const bow = eIO(span(t, KNEEL_ALL + 0.6 + c.react, KNEEL_ALL + 1.4 + c.react)) * (hash(c.seed * 3) > 0.6 ? 1 : 0);
			a.body.rotation.x = 0.3 * bow;
			a.setFace({ blink: Math.abs(((t + c.seed) % 2.9) - 0.08) < 0.07 ? 1 : 0, brow: 0.7, browTilt: 0.4, pupil: 0.55, lookX: 0, lookY: 0, mouth: 'o', open: 0.5 + 0.3 * qk, eyes: 'open', sweat: 0 } as Face);
		}
	};

	const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), camQ = new THREE.Quaternion(), tmp = new THREE.Vector3();
	const updateCloud = (t: number) => {
		const k = 1 - 0.55 * clearSky(t);
		cloudM.opacity = 0.92 * k;
		camera.getWorldQuaternion(camQ);
		for (let i = 0; i < SN; i++) {
			const [a, b, c, d] = cSeed[i];
			const open = clearSky(t) * (a < 0.35 ? 1 : 0.3);
			const r = 3 + a * 20 + open * 10;
			const an = b * Math.PI * 2 + t * (0.12 + 0.25 * (1 - a)) * 2 + (t > WI0 ? (t - WI0) * 0.6 : 0);
			const p = V(Math.cos(an) * r, 13 + c * 3 - a * 1.5, Math.sin(an) * r);
			q.copy(camQ).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), d * 6 + t * 0.2));
			const s = 6 + d * 7;
			m4.compose(p, q, tmp.set(s, s, s));
			cloud.setMatrixAt(i, m4);
		}
		cloud.instanceMatrix.needsUpdate = true;
	};

	const prevCam = new THREE.PerspectiveCamera();
	let windClock = 0, lastW = -1;
	const render = (t: number) => {
		pose(t);
		if (lastW < 0 || t < lastW) windClock = t;
		else windClock += (t - lastW) * (4.5 + (t > WI0 ? 3 : 0));
		lastW = t;
		A.update(windClock, 0);
		updateCloud(t);
		// roots grow, chunks fly, pool spreads, shadow pool, beam
		for (const r of roots) {
			const g = eOut(span(t, r.t0, r.t0 + 0.7));
			r.m.geometry.setDrawRange(0, Math.floor(r.n * g / 3) * 3);
			r.m.visible = g > 0;
		}
		for (const c of chunks) {
			const a = t - c.t0;
			c.m.visible = a > 0 && a < 3;
			if (!c.m.visible) continue;
			const p = c.p.clone().addScaledVector(c.v, a);
			p.y -= 9.8 * 0.5 * a * a;
			if (p.y < 0.1) p.y = 0.1;
			c.m.position.copy(p);
			c.m.rotation.set(c.r.x * Math.min(a, 1), c.r.y * Math.min(a, 1), c.r.z * Math.min(a, 1));
		}
		pool.scale.setScalar(0.01 + 2.8 * eOut(span(t, WATER_T, WATER_T + 2.5)));
		pool.visible = t > WATER_T;
		shade.scale.setScalar(0.01 + 1.6 * eOut(span(t, ARR[5] - 0.5, ARR[5])));
		(shade.material as THREE.MeshBasicMaterial).opacity = 0.85 * span(t, ARR[5] - 0.5, ARR[5]);
		(beam.material as THREE.MeshBasicMaterial).opacity = 0.12 * eIO(span(t, BN0 - 0.3, BN0 + 1.5));
		// light: stays dark under the cloud, gods' glow carries the scene, slowly opens at the end
		const cs = clearSky(t);
		renderer.toneMappingExposure = lerp(0.5, 0.6, cs);
		scene.environmentIntensity = lerp(0.24, 0.45, cs);
		scene.backgroundIntensity = lerp(0.25, 0.6, cs);
		sun.intensity = lerp(0.3, 1.1, cs);
		rim.intensity = 0.25;
		fog.color.setRGB(lerp(0.14, 0.4, cs), lerp(0.16, 0.45, cs), lerp(0.22, 0.55, cs));
		fog.near = 18;
		const { s, c, fov, look } = dir.at(t);
		const qk = quake(t);
		camera.position.copy(c.pos).add(V(Math.sin(t * 37) * 0.04 * qk, Math.sin(t * 41) * 0.04 * qk, 0));
		camera.fov = fov;
		camera.updateProjectionMatrix();
		camera.lookAt(look.clone().add(V(Math.sin(t * 29) * 0.06 * qk, Math.sin(t * 34) * 0.05 * qk, 0)));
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
		const form = span(t, MO0, FO1);
		fxLight.position.copy(t < MO0 + 1 ? tip(t) : head(raksa).add(V(0, -0.8, 0)));
		fxLight.color.set(0x7fa8ff);
		fxLight.intensity = 24 + 10 * form + 6 * Math.sin(t * 40) * (1 - form);
		fxLight.distance = 20;
		cloudLight.position.copy(FIRE_P).setY(2);
		cloudLight.color.set(0xff8a3a);
		cloudLight.intensity = t > FIRE_T ? 60 + 20 * Math.sin(t * 23) : 0;
		cloudLight.distance = 22;
		fill.intensity = 10 + 30 * span(t, OB0, KNEEL_ALL + 0.5);
		post.bloom.strength = 0.42;
		post.bloom.threshold = 0.9;
		post.lens(c.focus, c.ap);
		post.look(t, 0.55 - 0.15 * cs, Math.min(1, (END - t) / 0.5), 0.02);
		renderer.setRenderTarget(null);
		post.composer.render();
	};
	const dispose = () => {
		post.composer.dispose();
		W.pmrem.dispose();
		renderer.dispose();
	};
	void eIn; void cl;
	return { render, dispose, shots };
}
