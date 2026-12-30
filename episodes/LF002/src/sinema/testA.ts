/**
 * TEST A — Combat cinematic (babak 11, naskah lines 208–213, 36 s, 1920x1080).
 * Every action follows anticipation → preparation → execution → contact → reaction →
 * aftermath; all beats are tied to the voice phrases in testA.timing.json.
 */
import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { staticFile } from 'remotion';
import { buildPost } from '../three/post';
import { type Actor, type Face, buildR6 } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { canvasTex, makeRng } from '../three/util';
import { buildAcademy } from '../uji/academy';
import { buildVfx, smokeTex } from '../uji/vfx';
import { buildAyah, buildIbu, dressRex } from '../lf/cast';
import TIMING from './testA.timing.json';
import { type Cam, type Hit, type Shot, V, alive, apply, cl, director, eIO, eOut, faceTrack, hash, lerp, mouthAt, span, track } from './engine';

type Line = { id: string; phrases: { start: number; end: number }[] };
const LINES = TIMING.lines as unknown as Line[];
/** phrase i of line id: [start, end] */
const P = (id: string, i: number): [number, number] => {
	const p = LINES.find((l) => l.id === id)!.phrases[i];
	return [p.start, p.end];
};
export const TEST_A_FRAMES = TIMING.frames;

const loadTex = (url: string) => new Promise<THREE.Texture>((res, rej) => new THREE.TextureLoader().load(url, res, undefined, rej));

const jacket = (base: string, trim: string) => (g: CanvasRenderingContext2D, w: number, h: number) => {
	g.fillStyle = base;
	g.fillRect(0, 0, w, h);
	g.fillStyle = 'rgba(0,0,0,.22)';
	g.fillRect(0, 0, w * 0.12, h);
	g.fillRect(w * 0.88, 0, w * 0.12, h);
	g.fillStyle = '#f2efe8';
	g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.64, 0); g.lineTo(w * 0.5, h * 0.24); g.closePath(); g.fill();
	g.fillStyle = trim;
	g.fillRect(w * 0.47, h * 0.22, w * 0.06, h * 0.62);
	g.fillStyle = '#e8c766';
	for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w * 0.41, h * (0.3 + i * 0.13), 9, 0, 7); g.arc(w * 0.59, h * (0.3 + i * 0.13), 9, 0, 7); g.fill(); }
	g.fillStyle = '#5a3a22'; g.fillRect(0, h * 0.82, w, h * 0.1);
	g.fillStyle = '#c9a24a'; g.fillRect(w * 0.44, h * 0.81, w * 0.12, h * 0.12);
};

export async function createTestA(canvas: HTMLCanvasElement, w: number, h: number) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1);
	renderer.setSize(w, h, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(40, w / h, 0.05, 600);

	const [hdr, tile, stone, cloth, wood, metal] = await Promise.all([
		new EXRLoader().loadAsync(staticFile('cc0/sky.exr')),
		loadTex(staticFile('cc0/0025.webp')),
		loadTex(staticFile('cc0/0003.webp')),
		loadTex(staticFile('cc0/0018.webp')),
		loadTex(staticFile('cc0/0012.webp')),
		loadTex(staticFile('cc0/0009.webp')),
	]);
	hdr.mapping = THREE.EquirectangularReflectionMapping;
	const pmrem = new THREE.PMREMGenerator(renderer);
	scene.environment = pmrem.fromEquirectangular(hdr).texture;
	scene.background = hdr;
	scene.backgroundBlurriness = 0.02;
	const fog = new THREE.Fog(0xc9d3e0, 30, 120);
	scene.fog = fog;
	const A = buildAcademy(scene, { tile, stone, cloth, wood, metal });
	A.plinth.visible = false;

	const sun = new THREE.DirectionalLight(0xffe2bc, 1.6);
	sun.position.set(-22, 17, -8);
	sun.castShadow = true;
	sun.shadow.mapSize.set(4096, 4096);
	sun.shadow.bias = -0.0006;
	sun.shadow.normalBias = 0.04;
	const sc = sun.shadow.camera;
	sc.left = sc.bottom = -28;
	sc.right = sc.top = 28;
	sc.far = 90;
	scene.add(sun);
	const rim = new THREE.DirectionalLight(0xbfd8ff, 0.4);
	rim.position.set(10, 8, 14);
	scene.add(rim);
	const fxLight = new THREE.PointLight(0x7fa8ff, 0, 18, 1.4);
	scene.add(fxLight);
	const cloudLight = new THREE.PointLight(0x9fb8ff, 0, 60, 1.2);
	cloudLight.position.set(0, 13, 0);
	scene.add(cloudLight);

	// ---------------- cast ----------------
	const rex = buildRexActor();
	dressRex(rex, { top: 0x1d2a4a, topTex: canvasTex(512, 456, jacket('#1d2a4a', '#38c8e8')), pants: 0x232838, shoes: 0x4a3020 });
	scene.add(rex.root);
	const raka = buildR6({ skin: 0xeec39c, top: 0x8e1a26, topTex: jacket('#8e1a26', '#d9b45a'), sleeve: 1, pants: 0x24242c, shoes: 0x3a2618, hair: 'short', hairColor: 0x15121c, brow: '#15121c' });
	scene.add(raka.root);
	const penguji = buildR6({ skin: 0xe0ac69, top: 0x3a3f4f, sleeve: 1, pants: 0x2a2d38, shoes: 0x1a1410, hair: 'guru', hairColor: 0x9a9aa0, glasses: 0x222222, brow: '#55555a' });
	scene.add(penguji.root);
	const ibu = buildIbu(false);
	const ayah = buildAyah();
	const dimas = buildR6({ skin: 0xe0ac69, top: 0x23408f, topTex: jacket('#24418f', '#5fc96a'), sleeve: 1, pants: 0x1f2c55, shoes: 0x6b4428, hair: 'kid', hairColor: 0x3a2418, blush: true });
	for (const a of [ibu, ayah, dimas]) scene.add(a.root);

	// judge table + chair (penguji sits behind it, facing the arena)
	const wm = new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.7 });
	const cloth2 = new THREE.MeshStandardMaterial({ color: 0x8e1a26, roughness: 0.9 });
	const table = new THREE.Group();
	const top = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 1.1), wm);
	top.position.y = 1.0;
	const skirtT = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.06), cloth2);
	skirtT.position.set(0, 0.52, -0.52);
	table.add(top, skirtT);
	for (const sx of [-1.5, 1.5]) for (const sz of [-0.45, 0.45]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), wm); l.position.set(sx, 0.5, sz); table.add(l); }
	table.position.set(0, 0, 9.4);
	table.traverse((o) => ((o as THREE.Mesh).castShadow = (o as THREE.Mesh).receiveShadow = true));
	scene.add(table);
	const chair = new THREE.Group();
	const seat = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.8), wm);
	seat.position.y = 0.62;
	const back = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.08), wm);
	back.position.set(0, 1.1, 0.38);
	chair.add(seat, back);
	for (const sx of [-0.35, 0.35]) for (const sz of [-0.35, 0.35]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.62, 0.07), wm); l.position.set(sx, 0.31, sz); chair.add(l); }
	chair.traverse((o) => ((o as THREE.Mesh).castShadow = true));
	const CHAIR = V(0, 0, 10.3);
	chair.position.copy(CHAIR);
	scene.add(chair);

	// crowd: students in the stands + a ring on the floor (keeps the judge side clear)
	const rng = makeRng(11);
	const hairs = ['short', 'kid', 'long', 'bacon', 'pony', 'cap', 'pigtails'] as const;
	const skins = [0xf3d3b5, 0xeec39c, 0xe0ac69, 0xb07a4f, 0xf6dcc4];
	const hairCols = [0x15121c, 0x3a2418, 0x7a4b2e, 0xd8b04a, 0x2a2a2a, 0xb04a2a];
	const crowd: { a: Actor; seed: number; react: number; p: THREE.Vector3 }[] = [];
	const FAMILY = [V(-11.5, 0.5, 1.6), V(-11.5, 0.5, 2.8), V(-11.5, 0.5, 4.0)]; // dimas, ibu, ayah
	const addStudent = (p: THREE.Vector3, ry: number) => {
		if (FAMILY.some((f) => f.distanceTo(p) < 0.9)) return;
		const hair = hairs[Math.floor(rng() * hairs.length)];
		const red = rng() < 0.35;
		const a = buildR6({ skin: skins[Math.floor(rng() * skins.length)], top: red ? 0x8e1a26 : 0x23408f, topTex: red ? jacket('#8e1a26', '#d9b45a') : jacket('#24418f', '#d4ad55'), sleeve: 1, pants: 0x1f2c55, shoes: 0x6b4428, hair, hairColor: hairCols[Math.floor(rng() * hairCols.length)], bow: 0xff4f9a, capColor: 0x23408f, faceStyle: 'classic', lashes: hair === 'long' || hair === 'pigtails', head: rng() < 0.25 ? 'box' : 'cyl' });
		a.root.position.copy(p);
		a.root.rotation.y = ry;
		scene.add(a.root);
		crowd.push({ a, seed: rng() * 10, react: rng() * 0.3, p: p.clone() });
	};
	for (const side of [-1, 1])
		for (let k = 0; k < 3; k++)
			for (let i = 0; i < 9; i++) addStudent(V(side * (11.5 + k * 2) + (rng() - 0.5) * 0.3, 0.5 * (k + 1), -6.6 + i * 1.65 + (rng() - 0.5) * 0.3), side > 0 ? -Math.PI / 2 + (rng() - 0.5) * 0.4 : Math.PI / 2 + (rng() - 0.5) * 0.4);
	for (let i = 0; i < 18; i++) {
		const an = (i / 18) * Math.PI * 2;
		const R = 9.4 + (i % 2) * 1.0;
		const p = V(Math.sin(an) * R, 0, Math.cos(an) * R);
		if (p.z > 6.5 && Math.abs(p.x) < 4.5) continue; // judge table
		if (p.z < -6 && Math.abs(p.x) < 2.5) continue; // gate walkway
		addStudent(p, Math.atan2(-p.x, -p.z));
	}

	// ---------------- storm cloud (Environmental Reaction System) ----------------
	const SN = 260;
	const cloudM = new THREE.MeshBasicMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: 0x1a1d28, opacity: 0.0, fog: false });
	const cloud = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), cloudM, SN);
	cloud.frustumCulled = false;
	cloud.renderOrder = 3;
	scene.add(cloud);
	const cSeed = Array.from({ length: SN }, (_, i) => [hash(i * 3.1), hash(i * 5.7), hash(i * 9.3), hash(i * 1.9)]);

	// ---------------- post ----------------
	const post = buildPost(renderer, scene, camera, w, h);
	const blur = new ShaderPass({
		uniforms: { tDiffuse: { value: null }, dir: { value: new THREE.Vector2(0, 0) } },
		vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
		fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 dir; varying vec2 vUv;
		  void main(){ vec4 c=vec4(0.); for(int i=0;i<12;i++){ float k=float(i)/11.-.5; c+=texture2D(tDiffuse, vUv+dir*k); } gl_FragColor=c/12.; }`,
	});
	post.composer.insertPass(blur, post.composer.passes.length - 2);
	post.grade.uniforms.sat.value = 1.12;
	const fx = buildVfx(scene, camera);

	// ================= TIMELINE (from the voice) =================
	const [, START] = P('N131', 0); // "Pertandingan dimulai!"
	const GONG = START + 0.05;
	const [T1s] = P('N131', 1); // "Raka melemparkan petir kecil"
	const AN1 = T1s + 0.1, REL1 = T1s + 0.72, HIT1 = REL1 + 0.26;
	const [T2s] = P('N131', 3); // "Petir kedua"
	const AN2 = T2s - 0.15, REL2 = T2s + 0.2, HIT2 = REL2 + 0.3;
	const [T3s] = P('N131', 5); // "Petir ketiga…"
	const [K3s] = P('N131', 6); // "mengenai kakimu!"
	const AN3 = T3s + 0.05, REL3 = K3s - 0.12, HIT3 = K3s + 0.12;
	const [, W1] = P('N132', 0); // waiting for the pain
	const [NG0] = P('N132', 1); // "Nggak ada."
	const [GE0, GE1] = P('N132', 2); // "geli"
	const [KE0] = P('N133', 0); // "Raka mulai kesal"
	const [UP0, UP1] = P('N133', 1); // raises both hands
	const [CL0, CL1] = P('N133', 2); // clouds gather
	const [PG0] = P('N133', 3); // penguji stands
	const [SH0] = P('P04', 0);
	const [, SH1] = P('P04', 1);
	const [TL0] = P('N134', 0); // "Terlambat!"
	const [GB0, GB1] = P('N134', 1); // giant bolt
	const [IB0] = P('N134', 2); // ibu screams
	const [DM0] = P('N134', 3); // dimas covers eyes
	const [SM0, SM1] = P('N135', 0); // slow approach
	
	const END = TIMING.total;
	const DOWN = TL0 + 0.05; // raka throws the storm down
	const STOP = SM1 - 0.1; // the bolt freezes

	// positions
	const REX0 = V(-3.6, 0, 0), RAKA0 = V(3.6, 0, 0);
	const DODGE1 = V(-3.75, 0, -1.7); // sidestep
	const DIVE2 = V(-3.0, 0, 1.3); // dive-roll
	const FACE_PT = () => rex.head.getWorldPosition(V(0, 0, 0)).add(V(0.32, 0.02, 0));
	const hand = (a: Actor, i: number) => {
		a.root.updateMatrixWorld(true);
		return a.arms[i].localToWorld(V(0, -0.95, 0.05));
	};
	const shin = () => {
		rex.root.updateMatrixWorld(true);
		return rex.legs[1].localToWorld(V(0, -0.45, 0.12));
	};

	// ---------------- Rexlox choreography ----------------
	const RY = Math.PI / 2;
	const GUARD = { rax: -0.9, raz: -0.25, lax: -0.7, laz: 0.3, llx: -0.25, rlx: 0.25, by: -0.05, brx: 0.06 };
	const rexT = track([
		[0, { ...REX0, yaw: RY, lax: 0, rax: 0 }],
		[GONG, { yaw: RY }],
		[GONG + 0.45, GUARD, 'back'], // stance (preparation)
		// dodge 1: reads the release, crouches (anticipation), springs sideways (execution), lands off balance (reaction)
		[REL1 + 0.04, { by: -0.16, brx: 0.12 }, 'in'],
		[HIT1 - 0.02, { ...DODGE1, brz: 0.45, by: 0.12, y: 0, llz: 0.35, rlz: -0.15, lax: -1.6, laz: 0.9, rax: -0.6, raz: -0.6 }, 'out'],
		[HIT1 + 0.22, { brz: -0.12, by: -0.12, llz: 0.05, rlz: 0.0, lax: -0.6, laz: 0.4, rax: -0.7, raz: -0.3 }, 'out'],
		[HIT1 + 0.55, { brz: 0, ...GUARD }, 'io'],
		[P('N131', 2)[0] + 0.05, { hy: -0.9, bry: -0.25 }], // looks back at the scorch (aftermath)
		[P('N131', 2)[1] - 0.05, { hy: 0, bry: 0 }],
		// dodge 2: dive-roll under the bolt
		[REL2 + 0.02, { by: -0.22, brx: 0.3 }, 'in'],
		[HIT2 - 0.05, { ...DIVE2, by: -1.05, brx: 1.25, lax: -2.6, rax: -2.6, laz: 0.2, raz: -0.2, llx: 0.6, rlx: 0.9 }, 'out'],
		[HIT2 + 0.3, { by: -0.75, brx: 0.6, lax: -0.6, rax: -0.4, llx: -1.2, rlx: 0.8 }, 'io'],
		[HIT2 + 0.75, { ...GUARD, brx: 0.04 }, 'back'],
		[HIT2 + 1.2, { raz: -0.1, rax: -0.3, lax: -0.2, laz: 0.2 }], // confident, relaxes
		// third bolt: reacts too late
		[REL3 + 0.08, { ...GUARD, by: -0.1 }, 'io'],
		[HIT3, { by: -0.18, rlx: -0.55, brx: -0.05, lax: -0.5, rax: -0.5 }, 'out'], // contact: leg jerks
		[HIT3 + 0.25, { rlx: -0.2, by: -0.12, lax: -0.9, laz: 0.6, rax: -0.9, raz: -0.6, brx: 0.12 }, 'io'], // braces, eyes shut
		[W1, { by: -0.14 }],
		[NG0 + 0.1, { hx: 0.45, brx: 0.18 }, 'io'], // looks down at the leg
		[GE0, { hx: 0.35, by: -0.08 }],
		[GE1 + 0.2, { hx: 0.1, lax: -0.2, rax: -0.2, laz: 0.15, raz: -0.15, brx: 0.05 }],
		[UP0, { hx: -0.15 }], // looks up at the clouds
		[CL1, { hx: -0.45 }],
		[DOWN, { hx: -0.1, ...GUARD }],
		[GB1, { hx: -0.25, by: -0.12, lax: -1.4, laz: 0.5, rax: -1.4, raz: -0.5 }, 'out'], // shields himself
		[STOP, { hx: -0.25 }],
	]);
	const rexFace = faceTrack([
		[0, { mouth: 'flat', open: 0, brow: -0.6, browTilt: 0.15 }],
		[GONG, { mouth: 'flat', brow: -1.0, browTilt: -0.2, blink: 0.2 }],
		[REL1, { mouth: 'o', open: 0.6, brow: 0.2, browTilt: 0.25, pupil: 0.55, blink: 0 }],
		[HIT1 + 0.45, { mouth: 'flat', open: 0, brow: -0.8, browTilt: 0.1, pupil: 0.85 }],
		[REL2, { mouth: 'o', open: 0.7, brow: 0.1, browTilt: 0.2, pupil: 0.6 }],
		[HIT2 + 0.8, { mouth: 'smile', open: 0.15, brow: -0.7, browTilt: -0.15, pupil: 0.9 }],
		[REL3, { mouth: 'o', open: 0.8, brow: 0.25, browTilt: 0.3, pupil: 0.5 }],
		[HIT3 + 0.2, { mouth: 'frown', open: 0.3, brow: -1.2, browTilt: 0.35, blink: 1 }], // braces for pain
		[NG0, { mouth: 'flat', open: 0, brow: -0.6, browTilt: 0.2, blink: 0.45 }], // ...nothing
		[NG0 + 0.45, { blink: 0, pupil: 0.8, lookY: -0.6 }],
		[GE0 + 0.15, { mouth: 'grin', open: 0.55, eyes: 'smile', brow: -0.5, browTilt: 0.25, lookY: -0.5 }], // giggles
		[GE1 + 0.6, { mouth: 'smile', open: 0.2, eyes: 'open', lookY: 0 }],
		[CL0, { mouth: 'o', open: 0.4, brow: 0.1, browTilt: 0.3, pupil: 0.6, lookY: 0.6 }],
		[DOWN, { mouth: 'o', open: 0.9, brow: 0.3, browTilt: 0.35, pupil: 0.45, lookY: 0.4 }],
		[SM0, { pupil: 0.35, sweat: 1 }],
		[STOP + 0.9, { blink: 0.0, pupil: 0.3, mouth: 'o', open: 0.6 }],
	], 1.3);

	// ---------------- Raka ----------------
	const KY = -Math.PI / 2;
	const KG = { rax: -0.8, raz: 0.25, lax: -0.6, laz: -0.3, llx: -0.3, rlx: 0.3, by: -0.06 };
	const rakaT = track([
		[0, { ...RAKA0, yaw: KY }],
		[GONG + 0.45, KG, 'back'],
		// throw 1 (right): weight back + arm cocked (anticipation, held = preparation), whip forward (execution)
		[AN1 + 0.35, { rax: 1.1, raz: 0.5, bry: 0.45, brx: -0.12, llx: -0.6, rlx: 0.45, by: -0.12 }, 'in'],
		[REL1 - 0.06, { rax: 1.25, bry: 0.55 }],
		[REL1 + 0.08, { rax: -1.9, raz: 0.1, bry: -0.35, brx: 0.25, llx: -0.15, rlx: 0.7 }, 'out'],
		[REL1 + 0.6, { ...KG, bry: 0, brx: 0 }, 'io'], // follow-through settles
		// throw 2 (left), stepping in
		[AN2 + 0.25, { x: 3.2, lax: 1.1, laz: -0.5, bry: -0.45, brx: -0.1 }, 'in'],
		[REL2 + 0.08, { lax: -1.9, laz: -0.1, bry: 0.35, brx: 0.25 }, 'out'],
		[REL2 + 0.7, { ...KG, bry: 0, brx: 0 }],
		// throw 3: slow wind-up through the ellipsis, snap low throw
		[REL3 - 0.12, { rax: 1.4, raz: 0.3, bry: 0.6, by: -0.2, llx: -0.7, rlx: 0.5 }, 'in'],
		[REL3 + 0.06, { rax: -1.5, raz: 0.1, bry: -0.3, brx: 0.4, by: -0.25 }, 'out'],
		[REL3 + 0.6, { ...KG, bry: 0, brx: 0.05 }],
		[GE0 + 0.4, { hx: 0.05, brx: -0.05 }], // stunned by the giggle
		// angry: fists, steps in
		[KE0 + 0.4, { x: 3.0, by: -0.08, rax: -0.3, raz: 0.2, lax: -0.3, laz: -0.2, brx: 0.1 }, 'io'],
		// raises both hands (slow, heavy)
		[UP0 + 0.1, { rax: 0.3, lax: 0.3, by: -0.14 }, 'in'],
		[UP1, { rax: -2.95, raz: 0.18, lax: -2.95, laz: -0.18, by: 0.02, brx: -0.18, hx: -0.3, llx: -0.25, rlx: 0.25 }, 'out'],
		[DOWN - 0.15, { rax: -3.1, lax: -3.1, brx: -0.25, hx: -0.4 }, 'in'], // last pull up (anticipation)
		[DOWN + 0.12, { rax: -1.2, lax: -1.2, raz: 0.3, laz: -0.3, brx: 0.35, hx: 0.1, by: -0.2 }, 'out'], // hurls it down
		[GB1, { rax: -1.0, lax: -1.0, brx: 0.2 }],
		[STOP + 0.4, { rax: -0.7, lax: -0.7, brx: 0, hx: 0, by: -0.06 }],
	]);
	const rakaFace = faceTrack([
		[0, { mouth: 'smile', open: 0.2, brow: 1, browTilt: -0.35 }],
		[AN1, { mouth: 'grin', open: 0.3, brow: 0.6, browTilt: -0.4 }],
		[HIT2 + 0.4, { mouth: 'flat', open: 0, brow: 0.4, browTilt: -0.5 }],
		[GE0 + 0.4, { mouth: 'o', open: 0.5, brow: 0.8, browTilt: 0.2, pupil: 0.7 }],
		[KE0, { mouth: 'frown', open: 0.3, brow: 0.2, browTilt: -0.7, blink: 0.25 }],
		[UP1 - 0.4, { mouth: 'yell', open: 0.5, brow: 0, browTilt: -0.8, blink: 0.3 }],
		[STOP + 0.4, { mouth: 'o', open: 0.6, brow: 1, browTilt: 0.3, blink: 0, pupil: 0.55 }],
	], 2.1);

	// ---------------- Penguji ----------------
	const SIT = { y: 0, z: CHAIR.z - 0.05, x: 0, yaw: Math.PI, llx: -1.5, rlx: -1.5, by: -0.62, brx: 0.05, lax: -1.2, rax: -1.2 };
	const pengT = track([
		[0, SIT],
		[PG0 - 0.05, { by: -0.68, brx: 0.25 }, 'in'], // pushes on the table
		[PG0 + 0.3, { z: CHAIR.z - 0.55, by: 0, llx: 0, rlx: 0, brx: -0.05, lax: -0.3, rax: -0.3 }, 'back'],
		[SH0 + 0.05, { brx: 0.18, rax: -1.6, raz: -0.15, lax: -0.4 }, 'out'], // reaches toward Raka, shouting
		[SH1, { brx: 0.12, rax: -1.5 }],
		[STOP + 1, { brx: 0, rax: -0.6 }],
	]);
	const pengFace = faceTrack([
		[0, { mouth: 'flat', open: 0, brow: 0.2 }],
		[CL0, { mouth: 'o', open: 0.3, brow: 0.6, browTilt: 0.3, pupil: 0.6 }],
		[SH0, { mouth: 'yell', brow: 0.4, browTilt: -0.4 }],
		[SH1 + 0.1, { mouth: 'o', open: 0.4, brow: 0.8, browTilt: 0.3 }],
	], 3.3);
	const chairTip = (t: number) => eOut(span(t, PG0 + 0.1, PG0 + 0.45));

	// ---------------- family ----------------
	const famY = Math.PI / 2;
	const ibuT = track([
		[0, { ...FAMILY[1], yaw: famY }],
		[IB0 - 0.2, { lax: -0.3, rax: -0.3 }],
		[IB0 + 0.15, { lax: -2.4, laz: 0.4, rax: -2.4, raz: -0.4, brx: 0.12, by: 0.05 }, 'out'], // hands to the face
		[END, { lax: -2.3, rax: -2.3 }],
	]);
	const ibuFace = faceTrack([
		[0, { mouth: 'smile', open: 0.2 }],
		[KE0, { mouth: 'flat', open: 0, brow: 0.4, browTilt: 0.4 }],
		[IB0, { mouth: 'yell', open: 1, brow: 0.8, browTilt: 0.5, pupil: 0.5 }],
		[DM0 + 0.8, { mouth: 'o', open: 0.6 }],
	], 4.1);
	const ayahT = track([
		[0, { ...FAMILY[2], yaw: famY }],
		[IB0 + 0.1, { lax: -1.2, laz: -0.7, brx: 0.1, bry: 0.25 }, 'out'], // grabs her shoulder
	]);
	const ayahFace = faceTrack([[0, { mouth: 'smile', open: 0.1 }], [CL0, { mouth: 'flat', open: 0, brow: 0.3, browTilt: 0.3 }], [GB0, { mouth: 'o', open: 0.8, brow: 0.8, browTilt: 0.4, pupil: 0.5 }]], 5.2);
	const dimT = track([
		[0, { ...FAMILY[0], yaw: famY }],
		[HIT1 + 0.1, { lax: -2.6, rax: -2.6, by: 0.05 }, 'out'], // cheers
		[HIT1 + 0.9, { lax: -0.2, rax: -0.2, by: 0 }],
		[HIT3 + 0.1, { lax: -1.4, rax: -1.4, brx: 0.1 }, 'out'], // worried
		[GE0 + 0.4, { lax: -0.2, rax: -0.2, brx: 0 }],
		[DM0 - 0.05, { lax: -0.5, rax: -0.5 }],
		[DM0 + 0.35, { lax: -2.9, laz: 0.55, rax: -2.9, raz: -0.55, hx: 0.25, brx: 0.15 }, 'out'], // covers his eyes
		[END, { lax: -2.9, rax: -2.9 }],
	]);
	const dimFace = faceTrack([
		[0, { mouth: 'grin', open: 0.4 }],
		[HIT3, { mouth: 'o', open: 0.6, brow: 0.7, browTilt: 0.4 }],
		[GE0 + 0.4, { mouth: 'smile', open: 0.3, brow: 0, browTilt: 0 }],
		[CL0, { mouth: 'o', open: 0.5, brow: 0.6, browTilt: 0.5, pupil: 0.6 }],
		[DM0 + 0.2, { mouth: 'frown', open: 0.3, blink: 1 }],
	], 6.6);

	// ---------------- VFX + environment events ----------------
	const BLUE = new THREE.Color(0.7, 0.8, 1.9);

	// throw 1: charge crackle in the cocked hand, bolt to where Rexlox stood, scorch + sparks
	fx.addBolt({ t0: AN1 + 0.3, t1: REL1, from: () => hand(raka, 1), to: (t) => hand(raka, 1).add(V(Math.sin(t * 40) * 0.45, 0.4 + Math.cos(t * 33) * 0.3, Math.cos(t * 29) * 0.45)), width: 0.02, seed: 3 });
	const HIT1P = V(-3.6, 0.05, 0.1);
	fx.addBolt({ t0: REL1, t1: HIT1 + 0.12, from: () => hand(raka, 1), to: (t) => hand(raka, 1).lerp(HIT1P, cl((t - REL1) / (HIT1 - REL1))), width: 0.07, seed: 21 });
	fx.addImpact(HIT1P.clone(), HIT1, 2.4, BLUE, true);
	fx.addEmitter({ t0: HIT1, t1: HIT1 + 0.1, pos: () => HIT1P.clone(), dir: () => V(0, 1, 0), speed: 6, spread: 1.6, life: 0.5, rate: 1400, size: 0.05, grow: 0.3, gravity: 9, streak: true, core: new THREE.Color(1.8, 1.9, 2.6), edge: new THREE.Color(0.3, 0.4, 1.6) });
	// throw 2: over the diving Rexlox into the stand wall behind him
	const HIT2P = V(-10.6, 0.6, 1.0);
	fx.addBolt({ t0: AN2 + 0.1, t1: REL2, from: () => hand(raka, 0), to: (t) => hand(raka, 0).add(V(Math.cos(t * 37) * 0.4, 0.4, Math.sin(t * 31) * 0.4)), width: 0.02, seed: 7 });
	fx.addBolt({ t0: REL2, t1: HIT2 + 0.12, from: () => hand(raka, 0), to: (t) => hand(raka, 0).lerp(HIT2P, cl((t - REL2) / (HIT2 - REL2))), width: 0.08, seed: 37 });
	fx.addImpact(HIT2P.clone().setY(0.05), HIT2, 2.8, BLUE, false);
	fx.addEmitter({ t0: HIT2, t1: HIT2 + 0.12, pos: () => HIT2P.clone(), dir: () => V(1, 0.6, 0), speed: 7, spread: 1.4, life: 0.6, rate: 1400, size: 0.06, grow: 0.3, gravity: 9, streak: true, core: new THREE.Color(1.8, 1.9, 2.6), edge: new THREE.Color(0.3, 0.4, 1.6) });
	// throw 3: low snap to the shin; the shin keeps crackling (it tickles)
	fx.addBolt({ t0: AN3 + 0.2, t1: REL3, from: () => hand(raka, 1), to: (t) => hand(raka, 1).add(V(Math.sin(t * 43) * 0.5, 0.3 + Math.cos(t * 39) * 0.3, Math.cos(t * 27) * 0.5)), width: 0.025, seed: 11 });
	fx.addBolt({ t0: REL3, t1: HIT3 + 0.1, from: () => hand(raka, 1), to: (t) => hand(raka, 1).lerp(shin(), cl((t - REL3) / (HIT3 - REL3))), width: 0.07, seed: 51 });
	fx.addEmitter({ t0: HIT3, t1: HIT3 + 0.1, pos: () => shin(), dir: () => V(0.3, 1, 0), speed: 4, spread: 1.6, life: 0.4, rate: 1200, size: 0.045, grow: 0.3, gravity: 8, streak: true, core: new THREE.Color(1.8, 1.9, 2.6), edge: new THREE.Color(0.3, 0.4, 1.6) });
	for (let i = 0; i < 3; i++) fx.addBolt({ t0: HIT3 + 0.15, t1: GE1 + 0.6, from: () => shin(), to: (t) => shin().add(V(Math.sin(t * 23 + i * 2) * 0.22, Math.cos(t * 19 + i) * 0.25, Math.sin(t * 17 + i * 4) * 0.22)), width: 0.012, seed: 70 + i });
	// raised hands: crackle builds
	fx.addBolt({ t0: UP1 - 0.3, t1: DOWN, from: () => hand(raka, 0), to: (t) => hand(raka, 1).add(V(0, Math.sin(t * 29) * 0.3, 0)), width: 0.03, seed: 91 });
	for (const i of [0, 1]) fx.addBolt({ t0: UP1, t1: DOWN, from: () => hand(raka, i), to: (t) => hand(raka, i).add(V(Math.sin(t * 31 + i) * 0.7, 0.9 + Math.cos(t * 23) * 0.4, Math.cos(t * 41 + i) * 0.7)), width: 0.02, seed: 95 + i });
	// lightning inside the cloud
	const cloudFlash = [CL0 + 0.4, CL0 + 1.1, CL1 - 0.2, SH0 + 0.4, SH1 - 0.3, TL0 - 0.2];
	cloudFlash.forEach((t0, i) => fx.addBolt({ t0, t1: t0 + 0.16, from: () => V(-6 + i * 2.4, 15.5, -4 + (i % 3) * 3), to: () => V(-3 + i * 1.7, 13.2, -1 + (i % 2) * 2), width: 0.12, seed: 120 + i }));
	// THE giant bolt: from the cloud to Rexlox's face; fast, then slow motion, then frozen
	const ORIGIN = V(4, 15, -2);
	const prog = (t: number) => (t < DOWN + 0.1 ? 0 : t < GB1 ? 0.78 * eOut(span(t, DOWN + 0.1, GB1)) : t < STOP ? 0.78 + 0.21 * (1 - Math.pow(1 - span(t, GB1, STOP), 1.6)) : 0.99);
	const boltTip = () => {
		const f = FACE_PT();
		const p = ORIGIN.clone().lerp(f, prog(tNow));
		p.y += Math.sin(prog(tNow) * Math.PI) * 1.5;
		return p;
	};
	let tNow = 0;
	fx.addBolt({ t0: DOWN + 0.1, t1: END + 1, from: () => ORIGIN.clone(), to: () => boltTip(), width: 0.3, seed: 200, arc: true });
	fx.addBolt({ t0: DOWN + 0.1, t1: END + 1, from: () => ORIGIN.clone().add(V(0.3, 0, 0.2)), to: () => boltTip(), width: 0.12, seed: 211, arc: true });
	fx.addEmitter({ t0: DOWN + 0.1, t1: END + 1, pos: () => boltTip(), dir: () => V(0, 1, 0), speed: 0.6, spread: 2, life: 0.25, rate: 160, size: 0.35, grow: 1.2, core: new THREE.Color(1.6, 1.8, 2.6), edge: new THREE.Color(0.2, 0.3, 1.4) });

	const hits: Hit[] = [[GONG, 0.05, 0.4], [HIT1, 0.1, 0.35], [HIT2, 0.12, 0.4], [HIT3, 0.08, 0.3], [PG0 + 0.3, 0.04, 0.3], [DOWN + 0.1, 0.2, 0.6], ...cloudFlash.map((t): Hit => [t, 0.04, 0.4])];
	const flashes: [number, number][] = [[HIT1, 0.25], [HIT2, 0.3], [HIT3, 0.2], [DOWN + 0.1, 0.6], ...cloudFlash.map((t): [number, number] => [t, 0.35])];

	// ================= CAMERA DIRECTOR =================
	const head = (a: Actor) => {
		a.root.updateMatrixWorld(true);
		return a.head.getWorldPosition(V(0, 0, 0));
	};
	const C = (pos: THREE.Vector3, look: THREE.Vector3, fov: number, ap = 0.0015, focus?: number): Cam => ({ pos, look, fov, ap, focus: focus ?? pos.distanceTo(look) });
	const shots: Shot[] = [
		{ t0: 0, t1: START - 0.6, why: 'establish: arena, crowd, the two fighters face to face', hand: 0.01, cam: (k) => C(V(-14 + 6 * eIO(k), 11 - 4.5 * eIO(k), -15 + 4 * eIO(k)), V(0, 1, 0), 46, 0.0006) },
		{ t0: START - 0.6, t1: GONG, why: 'Raka over Rexlox shoulder: the smug favourite', cam: (k) => C(head(rex).add(V(-2.6, 0.45, -1.5 + 0.2 * k)), head(raka).add(V(0, -0.15, 0)), 30, 0.0022) },
		{ t0: GONG, t1: AN1 + 0.25, why: 'gong: profile wide, both drop into stance', zoom: 10, cam: (k) => C(V(0, 1.3, -9.5 + 0.8 * k), V(0, 1.2, 0), 50, 0.0008) },
		{ t0: AN1 + 0.25, t1: REL1 + 0.02, why: 'anticipation: low angle on Raka cocking the bolt', cam: (k) => C(head(raka).add(V(-2.6 + 0.4 * k, -1.3, -1.6)), head(raka).add(V(0, -0.5, 0)), 40, 0.002) },
		{ t0: REL1 + 0.02, t1: HIT1 + 0.45, why: 'execution + contact in one readable wide: bolt flies, Rexlox sidesteps, floor scorched', cam: (k) => C(V(-1.5 - 0.8 * k, 1.1, -7.5 + 0.5 * k), V(-2.6, 1.0, -0.6), 46, 0.0009) },
		{ t0: HIT1 + 0.45, t1: AN2 + 0.1, why: 'reaction: Rexlox looks back at the scorch mark he just escaped', cam: (k) => C(head(rex).add(V(2.6 - 0.3 * k, -0.4, -1.8)), head(rex).add(V(0, -0.3, 0.3)), 40, 0.0018) },
		{ t0: AN2 + 0.1, t1: REL2 + 0.12, why: 'Raka steps in with the left: over his shoulder toward Rexlox', cam: (k) => C(head(raka).add(V(1.3, 0.1, 1.0 - 0.3 * k)), head(rex).add(V(0, -0.4, 0)), 34, 0.002) },
		{ t0: REL2 + 0.12, t1: HIT2 + 0.6, why: 'ground camera: the bolt passes over the diving Rexlox and hits the stand', hand: 0.03, cam: (k) => C(V(-5.6 + 0.6 * k, 0.35, 3.8), V(-3.0, 0.7, 0.6), 54, 0.0012) },
		{ t0: HIT2 + 0.6, t1: AN3 + 0.2, why: 'aftermath: Rexlox up again, a small confident smile', cam: (k) => C(head(rex).add(V(2.4 - 0.3 * k, -0.35, 1.7)), head(rex).add(V(0, -0.25, 0)), 38, 0.002) },
		{ t0: AN3 + 0.2, t1: REL3 + 0.05, why: 'suspense: slow push on Raka winding up the third bolt', cam: (k) => C(head(raka).add(V(-2.4 + 1.0 * eIO(k), -0.3, -0.9 + 0.3 * k)), head(raka).add(V(0, -0.15, 0)), 32, 0.0025) },
		{ t0: REL3 + 0.05, t1: HIT3 + 0.55, why: 'contact: low close on the shin as the bolt hits', zoom: 8, cam: (k) => C(shin().add(V(1.1 + 0.1 * k, 0.15, -1.0)), shin().add(V(0, 0.2, 0)), 40, 0.004) },
		{ t0: HIT3 + 0.55, t1: NG0 - 0.05, why: 'comedy timing: hold on Rexlox bracing for pain that never comes', hand: 0.008, cam: (k) => C(head(rex).add(V(2.3 - 0.5 * eIO(k), -0.15, 0.4)), head(rex).add(V(0, -0.05, 0)), 30, 0.0028) },
		{ t0: NG0 - 0.05, t1: GE0 - 0.05, why: 'reveal: high angle, he peeks down at a leg fizzing with sparks', cam: (k) => C(head(rex).add(V(1.8, 0.9 - 0.2 * k, -1.2)), shin().add(V(0, 0.5, 0)), 40, 0.0022) },
		{ t0: GE0 - 0.05, t1: KE0 - 0.05, why: 'punchline: it tickles; Raka gapes in the background', cam: (k) => C(head(rex).add(V(2.9 - 0.3 * k, -0.6, -1.4)), head(rex).add(V(0.3, -0.45, -0.2)), 42, 0.0016, 3.1) },
		{ t0: KE0 - 0.05, t1: UP0 + 0.1, why: 'Raka loses his temper: tight close-up', zoom: 6, cam: (k) => C(head(raka).add(V(-1.8 + 0.3 * k, -0.15, 0.5)), head(raka).add(V(0, -0.1, 0)), 28, 0.003) },
		{ t0: UP0 + 0.1, t1: CL0, why: 'power: low hero angle as both hands rise against the sky', cam: (k) => C(V(1.0 - 0.6 * k, 0.4, 2.8), head(raka).add(V(0, 0.8, 0)), 52, 0.0012) },
		{ t0: CL0, t1: PG0 - 0.05, why: 'environment reacts: black cloud spirals over the whole arena, light drains', hand: 0.012, cam: (k) => C(V(-8 + 3 * k, 1.2, 9 - 1.5 * k), V(0, 9 + 2 * k, -2), 62, 0.0006) },
		{ t0: PG0 - 0.05, t1: SH0 - 0.05, why: 'the judge springs up, chair falling', cam: (k) => C(V(2.6 - 0.4 * k, 1.5, 6.2), V(0, 1.9, 9.8), 44, 0.0016) },
		{ t0: SH0 - 0.05, t1: TL0, why: 'judge shouts (lip sync), push in', cam: (k) => C(head(penguji).add(V(0.8 - 0.3 * eIO(k), -0.2, -2.2 + 0.6 * eIO(k))), head(penguji).add(V(0, -0.15, 0)), 32, 0.0025) },
		{ t0: TL0, t1: GB0 + 0.35, why: '"Terlambat!": Raka hurls the storm down, low wide', zoom: 12, cam: (k) => C(V(6.4 - 0.5 * k, 0.6, -4.5), head(raka).add(V(-0.5, 0.4, 0)), 50, 0.001) },
		{ t0: GB0 + 0.35, t1: GB1 + 0.05, why: 'scale: from behind Rexlox, the giant bolt comes down at him', hand: 0.03, cam: (k) => C(head(rex).add(V(-3.2 + 0.6 * k, 0.6, -1.6)), V(0, 7 - 3 * k, -0.5), 58, 0.0009) },
		{ t0: GB1 + 0.05, t1: IB0 - 0.05, why: 'slow motion begins: Rexlox face lit by the bolt', cam: (k) => C(head(rex).add(V(2.0 - 0.3 * k, 0.1, 0.9)), head(rex).add(V(0, -0.05, 0)), 30, 0.0028) },
		{ t0: IB0 - 0.05, t1: DM0 - 0.05, why: 'Ibu screams, Ayah grabs her', cam: (k) => C(head(ibu).add(V(3.0 - 0.3 * k, -0.2, -0.4)), head(ibu).add(V(0, -0.2, 0.3)), 34, 0.002) },
		{ t0: DM0 - 0.05, t1: SM0 - 0.05, why: 'Dimas cannot look', cam: (k) => C(head(dimas).add(V(2.6 - 0.2 * k, -0.25, -0.8)), head(dimas).add(V(0, -0.2, 0)), 32, 0.0022) },
		{ t0: SM0 - 0.05, t1: STOP, why: 'extreme slow push in profile: the bolt tip crawls toward his face', hand: 0.004, cam: (k) => C(FACE_PT().add(V(0.6, 0.05, -2.6 + 1.0 * eIO(k))), FACE_PT().add(V(0.35, 0, 0)), 34, 0.003) },
		{ t0: STOP, t1: END + 1, why: 'freeze: the bolt stops a hand-width from his nose; slow orbit, silence', hand: 0.003, cam: (k) => C(FACE_PT().add(V(1.6 - 0.2 * k, 0.15, -1.0 + 1.0 * eIO(k))), FACE_PT().add(V(0.2, 0, 0)), 30, 0.0032) },
	];
	const dir = director(shots, hits);

	// ================= per-frame =================
	const reset = (a: Actor) => {
		a.body.position.set(0, 0, 0);
		a.body.rotation.set(0, 0, 0);
		a.head.rotation.set(0, 0, 0);
		a.legs.forEach((l) => l.rotation.set(0, 0, 0));
		a.arms.forEach((l) => l.rotation.set(0, 0, 0));
	};
	const storm = (t: number) => eIO(span(t, CL0 - 0.3, CL1 + 0.6));
	const slowMo = (t: number) => (t > GB1 && t < STOP ? 0.3 : t >= STOP ? 0 : 1);
	let crowdClock = 0, lastT = -1;
	const MOUTH = (TIMING as unknown as { mouth: Record<string, number[]> }).mouth;

	const pose = (t: number) => {
		tNow = t;
		apply(rex, rexT(t));
		alive(rex, t, 0.3, t > STOP ? 0.2 : 1);
		if (t > HIT3 + 0.3 && t < GE1 + 0.4 && t > GE0) {
			const g = Math.sin((t - GE0) * 22) * eIO(span(t, GE0, GE0 + 0.2)) * (1 - span(t, GE1, GE1 + 0.4));
			rex.legs[1].rotation.x += 0.18 * g; // ticklish twitch
			rex.body.position.y += 0.02 * Math.abs(g);
		}
		rex.setFace(rexFace(t));
		apply(raka, rakaT(t));
		alive(raka, t, 1.7);
		if (t > UP1 - 0.3 && t < DOWN) { raka.arms[0].rotation.z += Math.sin(t * 31) * 0.03; raka.arms[1].rotation.z += Math.sin(t * 27) * 0.03; }
		raka.setFace(rakaFace(t));
		apply(penguji, pengT(t));
		if (t > PG0 + 0.3) alive(penguji, t, 2.2);
		penguji.setFace(pengFace(t, t > SH0 - 0.1 && t < SH1 + 0.1 ? mouthAt(MOUTH.Penguji, t) : undefined));
		chair.position.set(CHAIR.x, 0, CHAIR.z + 0.45 * chairTip(t));
		chair.rotation.x = -1.35 * chairTip(t) * chairTip(t);
		chair.position.y = Math.sin(chairTip(t) * Math.PI) * 0.1;
		for (const [a, tr, fc, s] of [[ibu, ibuT, ibuFace, 4], [ayah, ayahT, ayahFace, 5], [dimas, dimT, dimFace, 6]] as const) {
			apply(a, tr(t));
			alive(a, t, s);
			a.setFace(fc(t));
		}
		// crowd (slows down with the slow motion)
		if (lastT < 0 || t < lastT) crowdClock = t;
		else crowdClock += (t - lastT) * slowMo(t);
		lastT = t;
		const ct = crowdClock;
		for (const c of crowd) {
			const a = c.a;
			reset(a);
			alive(a, ct, c.seed);
			const near2 = c.p.x < -9 && Math.abs(c.p.z - HIT2P.z) < 3.5;
			const flinch = (t0: number, d = 0.9) => eOut(span(t, t0 + c.react * 0.3, t0 + 0.15 + c.react * 0.3)) * (1 - span(t, t0 + d, t0 + d + 0.5));
			const duck = near2 ? flinch(HIT2, 1.0) : 0;
			const cover = Math.max(duck, flinch(DOWN + 0.2, 99) * 0.85);
			a.arms[0].rotation.x = a.arms[1].rotation.x = -2.1 * cover;
			a.arms[0].rotation.z = -0.5 * cover;
			a.arms[1].rotation.z = 0.5 * cover;
			a.body.position.y = -0.25 * duck;
			a.body.rotation.x = -0.15 * cover + 0.35 * duck;
			const cheer = c.seed > 5 ? eOut(span(t, HIT1 + c.react, HIT1 + 0.2 + c.react)) * (1 - span(t, HIT1 + 1.0, HIT1 + 1.4)) : 0;
			a.arms[0].rotation.x += -2.4 * cheer;
			a.arms[1].rotation.x += -2.4 * cheer;
			const laugh = eOut(span(t, GE0 + 0.3 + c.react, GE0 + 0.6 + c.react)) * (1 - span(t, KE0 + 0.3, KE0 + 0.8));
			a.body.position.y += Math.abs(Math.sin(ct * 14 + c.seed)) * 0.04 * laugh;
			const up = eIO(span(t, CL0 + c.react, CL0 + 0.5 + c.react));
			a.head.rotation.x += -0.45 * up * (1 - cover);
			const scared = t > CL0 + c.react;
			a.setFace({ blink: Math.abs(((ct + c.seed) % 2.9) - 0.08) < 0.07 ? 1 : 0, brow: scared ? 0.7 : laugh > 0.3 ? -0.2 : 0, browTilt: scared ? 0.45 : 0, pupil: scared ? 0.6 : 0.95, lookX: 0, lookY: 0, mouth: scared ? 'o' : laugh > 0.3 ? 'grin' : 'smile', open: scared ? 0.6 : laugh > 0.3 ? 0.5 : 0.3, eyes: laugh > 0.3 && !scared ? 'smile' : 'open', sweat: 0 } as Face);
		}
	};

	const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), camQ = new THREE.Quaternion(), tmp = new THREE.Vector3();
	const updateCloud = (t: number) => {
		const k = storm(t);
		cloudM.opacity = 0.92 * k;
		camera.getWorldQuaternion(camQ);
		for (let i = 0; i < SN; i++) {
			const [a, b, c, d] = cSeed[i];
			const r = 3 + a * 20 * (0.35 + 0.65 * k);
			const an = b * Math.PI * 2 + t * (0.12 + 0.25 * (1 - a)) * (1 + k);
			const p = V(Math.cos(an) * r, 13 + c * 3 - a * 1.5 + (1 - k) * 4, Math.sin(an) * r);
			q.copy(camQ).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), d * 6 + t * 0.2));
			const s = (6 + d * 7) * (0.4 + 0.6 * k);
			m4.compose(p, q, tmp.set(s, s, s));
			cloud.setMatrixAt(i, m4);
		}
		cloud.instanceMatrix.needsUpdate = true;
	};

	const prevCam = new THREE.PerspectiveCamera();
	let windClock = 0, lastW = -1;
	const render = (t: number) => {
		pose(t);
		// wind: banners flap harder as the storm builds
		if (lastW < 0 || t < lastW) windClock = t;
		else windClock += (t - lastW) * (1 + 3.5 * storm(t));
		lastW = t;
		A.update(windClock, 0);
		updateCloud(t);
		// light drains under the cloud
		const k = storm(t);
		renderer.toneMappingExposure = lerp(0.62, 0.4, k);
		scene.environmentIntensity = lerp(0.6, 0.22, k);
		scene.backgroundIntensity = lerp(0.85, 0.25, k);
		sun.intensity = lerp(1.6, 0.25, k);
		rim.intensity = lerp(0.4, 0.2, k);
		fog.color.setRGB(lerp(0.79, 0.14, k), lerp(0.83, 0.16, k), lerp(0.88, 0.22, k));
		fog.near = lerp(30, 18, k);
		const { s, c, fov, look } = dir.at(t);
		camera.position.copy(c.pos);
		camera.fov = fov;
		camera.updateProjectionMatrix();
		camera.lookAt(look);
		if (c.roll) camera.rotateZ(c.roll);
		camera.updateMatrixWorld();
		// camera motion blur (same shot only)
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
		// effect lights
		let fl = 0;
		for (const [t0, a] of flashes) fl += Math.max(0, 1 - Math.abs(t - t0 - 0.02) / 0.09) * a;
		const charging = t > UP1 - 0.3 && t < DOWN;
		const bolting = t > DOWN + 0.1;
		if (bolting) fxLight.position.copy(boltTip());
		else if (charging) fxLight.position.copy(hand(raka, 1).add(V(0, 0.4, 0)));
		else if (Math.abs(t - HIT1) < 0.3) fxLight.position.copy(HIT1P).setY(1);
		else if (Math.abs(t - HIT2) < 0.3) fxLight.position.copy(HIT2P);
		else fxLight.position.copy(shin());
		fxLight.intensity = (charging ? 8 + 4 * Math.sin(t * 40) : 0) + (bolting ? 26 + 8 * Math.sin(t * 50) : 0) + (Math.abs(t - HIT1) < 0.2 ? 25 : 0) + (Math.abs(t - HIT2) < 0.2 ? 25 : 0) + (t > HIT3 && t < GE1 + 0.6 ? 3 + 2 * Math.sin(t * 60) : 0);
		cloudLight.intensity = cloudFlash.reduce((s2, t0) => s2 + Math.max(0, 1 - Math.abs(t - t0 - 0.05) / 0.12) * 900, 0);
		post.bloom.strength = 0.3 + 0.2 * k;
		post.bloom.threshold = 0.95;
		post.lens(c.focus, c.ap);
		const fade = Math.min(1, t / 0.6) * Math.min(1, (END - t) / 0.4 + 0.0);
		post.look(t, 0.42 + 0.2 * k, fade * (1 + fl), 0.06 * (1 - k));
		renderer.setRenderTarget(null);
		post.composer.render();
	};
	const dispose = () => {
		post.composer.dispose();
		pmrem.dispose();
		renderer.dispose();
	};
	return { render, dispose, shots };
}
