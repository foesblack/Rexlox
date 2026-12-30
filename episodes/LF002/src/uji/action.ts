/**
 * UJI AKSI (10 s, silent): action test in the approved academy set.
 * Duel: the rival throws lightning, it cracks the floor next to Rexlox; Rexlox answers
 * with blue fire; the two beams clash in the middle, a shockwave throws the rival back.
 * VFX are code-built particles (vfx.ts); camera shakes on every impact.
 */
import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { staticFile } from 'remotion';
import { SHOCK, cl, V } from '../episode/kit';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { buildPost } from '../three/post';
import { type Actor, type Face, FACE, breathe, buildR6, walkCycle } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { canvasTex, makeRng } from '../three/util';
import { buildAcademy } from './academy';
import { buildVfx } from './vfx';

/** the action was too fast (owner): everything runs on story time = t / SLOW */
export const SLOW = 1.4;
export const AKSI_LEN = 10 * SLOW;
type Shot = { t0: number; t1: number; cam: (k: number, t: number) => { pos: THREE.Vector3; look: THREE.Vector3; fov: number; focus: number; ap: number } };

const loadTex = (url: string) =>
	new Promise<THREE.Texture>((res, rej) => new THREE.TextureLoader().load(url, res, undefined, rej));

const SMIRK: Partial<Face> = { mouth: 'smile', open: 0.2, brow: 1, browTilt: -0.35 };
// Rexlox (bible §6): brows stay UNDER the goggles (brow < 0 lowers them into view), mood comes from tilt, lids and mouth
const WARY: Partial<Face> = { mouth: 'flat', open: 0, brow: -0.7, browTilt: 0.22, pupil: 0.8 };
const REX_SHOCK: Partial<Face> = { mouth: 'o', open: 0.85, brow: 0.25, browTilt: 0.2, pupil: 0.5 };
const TEKAD: Partial<Face> = { mouth: 'flat', open: 0, brow: -1.1, browTilt: -0.28, pupil: 0.85, blink: 0.28 };
const MARAH: Partial<Face> = { mouth: 'yell', open: 0.4, brow: -1.2, browTilt: -0.45, pupil: 0.8, blink: 0.34 };
const RELIEF: Partial<Face> = { mouth: 'smile', open: 0.2, brow: -0.5, browTilt: 0.05, pupil: 0.95 };
const DETERMINED: Partial<Face> = { mouth: 'flat', open: 0, brow: 1, browTilt: -0.4, pupil: 0.8 };
const PAIN: Partial<Face> = { mouth: 'frown', open: 0.2, brow: 1, browTilt: 0.35, eyes: 'smile' };

export async function createAksi(canvas: HTMLCanvasElement, w: number, h: number) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1);
	renderer.setSize(w, h, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 0.78;
	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(40, w / h, 0.05, 600);

	// ---- CC0 assets ----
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
	const env = pmrem.fromEquirectangular(hdr).texture;
	scene.environment = env;
	scene.environmentIntensity = 0.9;
	scene.background = hdr;
	scene.backgroundIntensity = 1.0;
	scene.backgroundBlurriness = 0.02;
	scene.fog = new THREE.Fog(0xdbe5ee, 28, 120);

	const A = buildAcademy(scene, { tile, stone, cloth, wood, metal });

	// sun
	const sun = new THREE.DirectionalLight(0xffe2bc, 2.0);
	sun.position.set(-22, 17, -8);
	sun.castShadow = true;
	sun.shadow.mapSize.set(4096, 4096);
	sun.shadow.bias = -0.0006;
	sun.shadow.normalBias = 0.04;
	sun.shadow.radius = 2;
	const sc = sun.shadow.camera;
	sc.left = sc.bottom = -28;
	sc.right = sc.top = 28;
	sc.far = 90;
	scene.add(sun);
	const rim = new THREE.DirectionalLight(0xbfd8ff, 0.35);
	rim.position.set(10, 8, 14);
	scene.add(rim);

	const jacket = (base: string, trim: string) => (g: CanvasRenderingContext2D, w: number, h: number) => {
		g.fillStyle = base;
		g.fillRect(0, 0, w, h);
		// darker side panels + seams
		g.fillStyle = 'rgba(0,0,0,.22)';
		g.fillRect(0, 0, w * 0.12, h);
		g.fillRect(w * 0.88, 0, w * 0.12, h);
		// collar + white cravat
		g.fillStyle = '#f2efe8';
		g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.64, 0); g.lineTo(w * 0.5, h * 0.24); g.closePath(); g.fill();
		// gold trim down the front
		g.fillStyle = trim;
		g.fillRect(w * 0.47, h * 0.22, w * 0.06, h * 0.62);
		g.fillRect(w * 0.2, h * 0.02, w * 0.03, h * 0.6);
		g.fillRect(w * 0.77, h * 0.02, w * 0.03, h * 0.6);
		// buttons
		g.fillStyle = '#e8c766';
		for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w * 0.41, h * (0.3 + i * 0.13), 9, 0, 7); g.arc(w * 0.59, h * (0.3 + i * 0.13), 9, 0, 7); g.fill(); }
		// emblem
		g.fillStyle = trim; g.beginPath(); g.moveTo(w * 0.3, h * 0.3); g.lineTo(w * 0.34, h * 0.38); g.lineTo(w * 0.3, h * 0.46); g.lineTo(w * 0.26, h * 0.38); g.closePath(); g.fill();
		// brown belt + buckle
		g.fillStyle = '#5a3a22'; g.fillRect(0, h * 0.82, w, h * 0.1);
		g.fillStyle = '#c9a24a'; g.fillRect(w * 0.44, h * 0.81, w * 0.12, h * 0.12);
		g.fillStyle = '#5a3a22'; g.fillRect(w * 0.47, h * 0.84, w * 0.06, h * 0.06);
	};
	// ---- cast ----
	const rex = buildRexActor();
	// themed costume (bible §0 rule 3, owner 29 Dec 2026): only the goggles and the spiky hair stay;
	// academy theme = natural skin + academy jacket with goggle-blue trim so he still stands out
	{
		const jTex = canvasTex(512, 456, jacket('#1d2a4a', '#38c8e8'));
		const front = new THREE.MeshStandardMaterial({ map: jTex, roughness: 0.7 });
		const coat = new THREE.MeshStandardMaterial({ color: 0x1d2a4a, roughness: 0.7 });
		const skin = new THREE.MeshStandardMaterial({ color: 0xf0c8a0, roughness: 0.45 });
		const pants = new THREE.MeshStandardMaterial({ color: 0x232838, roughness: 0.7 });
		const boots = new THREE.MeshStandardMaterial({ color: 0x4a3020, roughness: 0.55 });
		const swap = (m: THREE.Material) => {
			const c = (m as THREE.MeshStandardMaterial).color?.getHex();
			if ((m as THREE.MeshStandardMaterial).map && c === 0xffffff) return front; // hoodie front with the "R"
			if (c === 0x2865e8) return coat;
			if (c === 0xf8d038) return skin;
			if (c === 0x181820) return pants;
			if (c === 0xf8f8f8) return boots;
			return m;
		};
		rex.root.traverse((o) => {
			const me = o as THREE.Mesh;
			if (!me.isMesh || o.userData.face) return;
			me.material = Array.isArray(me.material) ? me.material.map(swap) : swap(me.material);
		});
	}
	scene.add(rex.root);
	const rival = buildR6({ skin: 0xf3d3b5, top: 0x8e1a26, topTex: (g, w, h) => { jacket('#8e1a26', '#d9b45a')(g, w, h); g.fillStyle = '#2a2a30'; g.fillRect(w * 0.3, 0, w * 0.4, h * 0.8); g.fillStyle = '#9aa0a8'; for (let i = 0; i < 5; i++) g.fillRect(w * 0.34, h * (0.08 + i * 0.14), w * 0.32, h * 0.04); }, sleeve: 1, pants: 0x24242c, shoes: 0x3a2618, skirt: { color: 0x8e1a26, cover: 0.75 }, hair: 'pony', hairColor: 0x15121c, brow: '#15121c' });
	scene.add(rival.root);
	const rng = makeRng(11);
	const hairs = ['short', 'kid', 'long', 'bacon', 'pony', 'cap', 'pigtails'] as const;
	const skins = [0xf3d3b5, 0xeec39c, 0xe0ac69, 0xb07a4f, 0xf6dcc4, 0xeec39c];
	const hairCols = [0x15121c, 0x3a2418, 0x7a4b2e, 0xd8b04a, 0x2a2a2a, 0xb04a2a];
	const crowd: { a: Actor; seed: number; react: number }[] = [];
	const addStudent = (p: THREE.Vector3, ry: number) => {
		const hair = hairs[Math.floor(rng() * hairs.length)];
		const a = buildR6({
			skin: skins[Math.floor(rng() * skins.length)],
			top: 0x23408f,
			topTex: jacket('#24418f', '#d4ad55'),
			sleeve: 1,
			pants: 0x1f2c55,
			shoes: 0x6b4428,
			hair,
			hairColor: hairCols[Math.floor(rng() * hairCols.length)],
			bow: 0xff4f9a,
			capColor: 0x23408f,
			faceStyle: 'classic',
			lashes: hair === 'long' || hair === 'pigtails',
			head: rng() < 0.25 ? 'box' : 'cyl',
		});
		a.root.position.copy(p);
		a.root.rotation.y = ry;
		scene.add(a.root);
		crowd.push({ a, seed: rng() * 10, react: rng() * 0.25 });
	};
	// stands: 3 tiers each side, top at 0.5, 1.0, 1.5
	for (const side of [-1, 1])
		for (let k = 0; k < 3; k++)
			for (let i = 0; i < 9; i++) {
				const z = -6.6 + i * 1.65 + (rng() - 0.5) * 0.3;
				addStudent(V(side * (11.5 + k * 2) + (rng() - 0.5) * 0.3, 0.5 * (k + 1), z), side > 0 ? -Math.PI / 2 + (rng() - 0.5) * 0.4 : Math.PI / 2 + (rng() - 0.5) * 0.4);
			}
	// a ring of students on the floor behind the gold ring
	for (let i = 0; i < 16; i++) {
		const a = -Math.PI * 0.75 + (i / 15) * Math.PI * 1.5 + Math.PI;
		const R = 9.2 + (i % 2) * 1.1;
		const p = V(Math.sin(a) * R, 0, Math.cos(a) * R);
		if (Math.abs(p.x) < 2.5 && p.z < 0) continue; // keep the walkway clear
		addStudent(p, Math.atan2(-p.x, -p.z));
	}

	// ---- post ----
	const post = buildPost(renderer, scene, camera, w, h);
	const gtao = new GTAOPass(scene, camera, w, h);
	gtao.output = GTAOPass.OUTPUT.Default;
	gtao.blendIntensity = 0.9;
	gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1, thickness: 1, scale: 1 });
	post.composer.insertPass(gtao, 1);
	post.grade.uniforms.sat.value = 1.0;
	post.grade.uniforms.con.value = 1.0;
	post.bloom.strength = 0.06;
	post.bloom.threshold = 0.99;

	// action mood: dusk, darker and bluer so the effects carry the light (owner: too bright)
	renderer.toneMappingExposure = 0.5;
	scene.environmentIntensity = 0.45;
	scene.backgroundIntensity = 0.55;
	sun.intensity = 1.1;
	sun.color.set(0xc9d6ff);
	scene.fog = new THREE.Fog(0x26324a, 22, 90);
	post.grade.uniforms.sat.value = 1.15;
	const fxLight = new THREE.PointLight(0x4f8bff, 0, 16, 1.4);
	scene.add(fxLight);
	// GTAO also shades the transparent effect quads (dark shards): off in the action test
	gtao.enabled = false;
	A.plinth.visible = false;
	const fx = buildVfx(scene, camera);

	// ---- camera motion blur (screen-space streak along the camera's movement) ----
	const blur = new ShaderPass({
		uniforms: { tDiffuse: { value: null }, dir: { value: new THREE.Vector2(0, 0) } },
		vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
		fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 dir; varying vec2 vUv;
		  void main(){ vec4 c=vec4(0.); for(int i=0;i<12;i++){ float k=float(i)/11.-.5; c+=texture2D(tDiffuse, vUv+dir*k); } gl_FragColor=c/12.; }`,
	});
	post.composer.insertPass(blur, post.composer.passes.length - 2);

	// ---- beats (fast: peaks cut every 0.25–0.5 s, like the reference) ----
	const T_LAND = 0.35; // rival drops from the stand and lands
	const T_CH = 1.4; // charge
	const T_FIRE = 1.85; // bolt leaves the hand
	const T_HIT = 2.1; // bolt hits where Rexlox stood; he dives
	const T_KNEE = 2.45; // Rexlox lands on one knee
	const T_UP = 3.3; // stands, hands ignite
	const T_DASH = 3.75; // dash forward
	const T_BL = 4.1; // fire blast
	const T_CL = 4.5; // beams clash
	const T_BM = 6.6; // boom
	const T_CRASH = 7.55; // rival hits the floor
	const T_FIN = 8.4;

	const REX0 = V(-3.6, 0, 0);
	const REX_DIVE = V(-3.4, 0, -2.2);
	const REX_DASH = V(-2.2, 0, -1.2);
	const RIV = V(3.6, 0, 0);
	const RIV_AIR = V(5.5, 6.5, 1.5);
	const RIV_END = V(8.2, 0, 0.4);
	const MID = V(0.7, 1.55, -0.5);
	const STRIKE_AT = REX0.clone();
	const head = (a: Actor) => {
		a.root.updateMatrixWorld(true);
		return a.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.4, 0));
	};
	const hand = (a: Actor, i: number) => {
		a.root.updateMatrixWorld(true);
		return a.arms[i].localToWorld(V(0, -0.95, 0.05));
	};
	const fast = (t: number, a: number, b: number) => cl((t - a) / (b - a));
	const easeOut = (x: number) => 1 - (1 - x) * (1 - x) * (1 - x);
	const easeIn = (x: number) => x * x * x;

	const rexPos = (t: number) => {
		if (t < T_HIT - 0.05) return REX0.clone();
		if (t < T_KNEE) {
			const k = fast(t, T_HIT - 0.05, T_KNEE);
			return REX0.clone().lerp(REX_DIVE, easeOut(k)).add(V(0, Math.sin(k * Math.PI) * 0.9, 0));
		}
		if (t < T_DASH) return REX_DIVE.clone();
		return REX_DIVE.clone().lerp(REX_DASH, easeOut(fast(t, T_DASH, T_BL)));
	};
	const rivPos = (t: number) => {
		if (t < T_LAND) {
			const k = easeIn(fast(t, 0, T_LAND));
			return RIV_AIR.clone().lerp(RIV, k).setY(RIV_AIR.y * (1 - k));
		}
		if (t < T_BM) return RIV.clone().add(V(0.25 * fast(t, T_CL, T_BM) * (1 + Math.sin(t * 30) * 0.2), 0, 0));
		const k = fast(t, T_BM, T_CRASH);
		const p = RIV.clone().lerp(RIV_END, easeOut(k));
		p.y = Math.sin(k * Math.PI) * 1.6 * (1 - k * 0.3);
		if (t > T_CRASH) p.x += 0.6 * easeOut(fast(t, T_CRASH, T_CRASH + 0.5)); // slide
		return p;
	};

	// ---- effects ----
	const BLUE = { core: new THREE.Color(0.5, 0.95, 1.8), edge: new THREE.Color(0.02, 0.12, 1.0) };
	const DUST = new THREE.Color(0.5, 0.5, 0.55);
	fx.addImpact(RIV.clone(), T_LAND, 3.2, DUST, true);
	fx.addBolt({ t0: T_CH, t1: T_FIRE, from: () => hand(rival, 1), to: (t) => hand(rival, 1).add(V(Math.sin(t * 40) * 0.7, 0.8 + Math.cos(t * 33) * 0.5, Math.cos(t * 29) * 0.7)), width: 0.035, seed: 3 });
	fx.addBolt({ t0: T_CH + 0.1, t1: T_FIRE, from: () => hand(rival, 0), to: (t) => hand(rival, 0).add(V(-0.3, -0.9 + Math.sin(t * 37) * 0.3, Math.sin(t * 21) * 0.6)), width: 0.03, seed: 9 });
	fx.addBolt({ t0: T_FIRE, t1: T_HIT + 0.25, from: () => hand(rival, 1), to: () => STRIKE_AT.clone(), width: 0.1, seed: 21, arc: true });
	fx.addBolt({ t0: T_HIT - 0.04, t1: T_HIT + 0.2, from: () => STRIKE_AT.clone().add(V(0.8, 14, 1.5)), to: () => STRIKE_AT.clone(), width: 0.16, seed: 33 });
	fx.addImpact(STRIKE_AT.clone(), T_HIT, 5, new THREE.Color(0.7, 0.75, 1.8));
	fx.addImpact(REX_DIVE.clone(), T_KNEE, 2.2, DUST, false);
	for (const i of [0, 1]) fx.addEmitter({ t0: T_UP, t1: T_BM + 0.5, pos: () => hand(rex, i), dir: () => V(0, 1, 0), speed: 2.6, spread: 0.5, life: 0.4, rate: 220, size: 0.4, grow: 1.8, ...BLUE });
	fx.addEmitter({ t0: T_UP, t1: T_UP + 0.12, pos: () => hand(rex, 1), dir: () => V(0, 1, 0), speed: 7, spread: 2, life: 0.4, rate: 1500, size: 0.06, grow: 0.3, gravity: 7, streak: true, core: new THREE.Color(1.5, 1.8, 2.6), edge: new THREE.Color(0.1, 0.3, 1.5) });
	const toMid = () => MID.clone().sub(hand(rex, 1));
	fx.addEmitter({ t0: T_BL, t1: T_BM, pos: () => hand(rex, 1), dir: () => toMid(), speed: 14, spread: 0.1, life: 0.32, rate: 1300, size: 0.55, grow: 3.0, ...BLUE });
	fx.addEmitter({ t0: T_BL, t1: T_BM, pos: () => hand(rex, 1), dir: () => toMid(), speed: 18, spread: 0.3, life: 0.35, rate: 140, size: 0.08, grow: 0.3, gravity: 6, streak: true, core: new THREE.Color(1.8, 2.0, 2.6), edge: new THREE.Color(0.3, 0.5, 1.6) });
	fx.addBolt({ t0: T_CL - 0.1, t1: T_BM, from: () => hand(rival, 1), to: (t) => MID.clone().add(V(0.15 + Math.sin(t * 13) * 0.1, Math.sin(t * 17) * 0.15, 0)), width: 0.11, seed: 47 });
	fx.addBolt({ t0: T_CL, t1: T_BM, from: () => MID.clone(), to: (t) => MID.clone().add(V(Math.sin(t * 9) * 1.8, 2 + Math.cos(t * 7), Math.cos(t * 11) * 1.8)), width: 0.05, seed: 59 });
	fx.addBolt({ t0: T_CL + 0.6, t1: T_BM, from: () => MID.clone(), to: (t) => MID.clone().add(V(Math.cos(t * 7) * 2, -1.5, Math.sin(t * 5) * 2)), width: 0.04, seed: 71 });
	fx.addEmitter({ t0: T_CL, t1: T_BM, pos: () => MID.clone(), dir: () => V(0, 1, 0.2), speed: 10, spread: 1.6, life: 0.6, rate: 420, size: 0.07, grow: 0.3, gravity: 9, streak: true, core: new THREE.Color(2.0, 2.0, 2.6), edge: new THREE.Color(0.4, 0.6, 2) });
	fx.addEmitter({ t0: T_CL, t1: T_BM, pos: () => MID.clone(), dir: () => V(0, 1, 0), speed: 1.5, spread: 1.2, life: 0.3, rate: 110, size: 0.7, grow: 1.4, core: new THREE.Color(1.0, 1.0, 1.4), edge: new THREE.Color(0.2, 0.3, 1.2) });
	fx.addImpact(V(MID.x, 0, MID.z), T_BM, 10, new THREE.Color(1.2, 1.4, 2.4));
	fx.addEmitter({ t0: T_BM, t1: T_BM + 0.12, pos: () => MID.clone(), dir: () => V(0, 1, 0), speed: 18, spread: 3, life: 0.9, rate: 2200, size: 0.1, grow: 0.3, gravity: 8, streak: true, core: new THREE.Color(2.2, 2.2, 2.6), edge: new THREE.Color(0.3, 0.5, 2) });
	fx.addImpact(RIV_END.clone(), T_CRASH, 3.5, DUST, true);

	const hits: [number, number, number][] = [[T_LAND, 0.12, 0.35], [T_HIT, 0.2, 0.5], [T_KNEE, 0.08, 0.25], [T_UP, 0.05, 0.25], [T_BL, 0.08, 0.3], [T_CL, 0.1, 0.4], [T_BM, 0.32, 0.9], [T_CRASH, 0.14, 0.4]];
	const shakeAt = (t: number) => {
		let k = t > T_CL && t < T_BM ? 0.012 + 0.02 * fast(t, T_CL, T_BM) : 0; // clash rumble (handheld sway is separate)
		for (const [t0, amp, dur] of hits) {
			const d = t - t0;
			if (d > 0 && d < dur) k += amp * (1 - d / dur) * (1 - d / dur);
		}
		return k;
	};

	const resetA = (a: Actor) => {
		a.body.position.set(0, 0, 0);
		a.body.rotation.set(0, 0, 0);
		a.head.rotation.set(0, 0, 0);
		a.legs.forEach((l) => l.rotation.set(0, 0, 0));
		a.arms.forEach((r) => r.rotation.set(0, 0, 0));
	};
	const pose = (t: number) => {
		resetA(rex);
		resetA(rival);
		// ---- Rexlox ----
		rex.root.position.copy(rexPos(t));
		rex.root.rotation.y = Math.PI / 2 - 0.3 * fast(t, T_DASH, T_BL);
		const dive = t > T_HIT - 0.05 && t < T_KNEE ? Math.sin(fast(t, T_HIT - 0.05, T_KNEE) * Math.PI) : 0;
		rex.body.rotation.z = 0.9 * dive;
		rex.arms[0].rotation.x = rex.arms[1].rotation.x = -2.2 * dive;
		const kneel = t >= T_KNEE ? (1 - easeOut(fast(t, T_UP - 0.15, T_UP + 0.1))) * easeOut(fast(t, T_KNEE, T_KNEE + 0.08)) : 0;
		rex.legs[0].rotation.x += -1.4 * kneel;
		rex.legs[1].rotation.x += 0.9 * kneel;
		rex.body.position.y += -0.42 * kneel;
		rex.body.rotation.x += 0.25 * kneel;
		rex.arms[1].rotation.x += 0.4 * kneel;
		rex.arms[0].rotation.z += 0.6 * kneel;
		const stance = easeOut(fast(t, T_UP, T_UP + 0.12));
		rex.legs[0].rotation.x += -0.4 * stance;
		rex.legs[1].rotation.x += 0.4 * stance;
		rex.body.position.y += -0.06 * stance;
		rex.arms[0].rotation.x += -1.0 * stance;
		rex.arms[0].rotation.z += 0.35 * stance;
		rex.arms[1].rotation.x += -1.0 * stance;
		rex.arms[1].rotation.z += -0.35 * stance;
		if (t > T_DASH && t < T_BL) walkCycle(rex, t, 1, 3.2, 1.0);
		const blast = easeOut(fast(t, T_BL - 0.06, T_BL + 0.04));
		rex.arms[1].rotation.x += -0.6 * blast;
		rex.arms[1].rotation.z += 0.35 * blast;
		rex.arms[0].rotation.x += -0.5 * blast;
		if (t > T_CL && t < T_BM) rex.body.position.x = Math.sin(t * 26) * 0.02;
		breathe(rex, t, 0.3, 1 - stance * 0.7);
		const yell = (t > T_BL - 0.05 && t < T_BL + 0.35) || (t > T_CL + 1.2 && t < T_BM);
		const rf: Partial<Face> =
			t < T_LAND + 0.4 ? { mouth: 'flat', open: 0, brow: -0.5 } // calm
			: t < T_HIT - 0.1 ? WARY // sees the rival, worried
			: t < T_KNEE + 0.25 ? REX_SHOCK // dodging the bolt
			: t < T_FIN ? (yell ? MARAH : TEKAD) // fights back
			: RELIEF;
		rex.setFace({ ...FACE, ...rf });

		// ---- rival ----
		rival.root.position.copy(rivPos(t));
		rival.root.rotation.y = -Math.PI / 2 + 0.3;
		const land = t > T_LAND ? Math.exp(-(t - T_LAND) * 7) : 0;
		const air = t < T_LAND ? 1 : 0;
		rival.legs[0].rotation.x = -0.8 * air - 1.0 * land;
		rival.legs[1].rotation.x = 0.4 * air + 0.6 * land;
		rival.body.position.y = -0.35 * land;
		rival.arms[0].rotation.z = 1.2 * air + 0.8 * land;
		rival.arms[1].rotation.z = -1.2 * air - 0.8 * land;
		const raise = easeOut(fast(t, T_CH, T_CH + 0.12));
		rival.arms[1].rotation.x += -2.5 * raise;
		rival.arms[0].rotation.x += -0.7 * raise;
		const throwK = easeOut(fast(t, T_FIRE - 0.08, T_FIRE)) * (1 - fast(t, T_HIT + 0.3, T_HIT + 0.6));
		rival.arms[1].rotation.x += 1.0 * throwK;
		rival.body.rotation.x = 0.2 * throwK;
		const beam = easeOut(fast(t, T_CL - 0.2, T_CL - 0.05)) * (t < T_BM ? 1 : 0);
		rival.arms[1].rotation.x = rival.arms[1].rotation.x * (1 - beam) - 1.5 * beam;
		rival.legs[0].rotation.x += -0.35 * beam;
		rival.legs[1].rotation.x += 0.35 * beam;
		const fly = t > T_BM && t < T_CRASH + 0.6 ? 1 : 0;
		const kb = fast(t, T_BM, T_CRASH);
		rival.body.rotation.x = rival.body.rotation.x * (1 - fly) - (0.6 + 0.9 * Math.sin(kb * Math.PI)) * fly * (t < T_CRASH ? 1 : 1 - fast(t, T_CRASH, T_CRASH + 0.6));
		rival.arms[0].rotation.x -= 1.6 * fly;
		rival.arms[1].rotation.x -= 1.2 * fly;
		rival.legs[0].rotation.x += 0.6 * fly;
		breathe(rival, t, 1.7);
		rival.setFace({ ...FACE, ...(t < T_CL ? SMIRK : t < T_BM ? DETERMINED : t < T_CRASH + 0.6 ? SHOCK : PAIN) });

		// ---- crowd ----
		for (const c of crowd) {
			const a = c.a;
			resetA(a);
			breathe(a, t, c.seed);
			a.head.rotation.y = Math.sin(t * 0.9 + c.seed) * 0.2;
			const cov = (t0: number) => easeOut(fast(t, t0 + c.react * 0.3, t0 + 0.12 + c.react * 0.3)) * (1 - fast(t, t0 + 0.8, t0 + 1.2));
			const cover = Math.max(cov(T_HIT), cov(T_BM));
			a.arms[0].rotation.x = a.arms[1].rotation.x = -2.0 * cover;
			a.arms[0].rotation.z = -0.5 * cover;
			a.arms[1].rotation.z = 0.5 * cover;
			a.body.rotation.x = -0.15 * cover;
			const cheer = easeOut(fast(t, T_FIN + c.react, T_FIN + 0.2 + c.react));
			if (c.seed > 4) {
				a.arms[0].rotation.x += -2.6 * cheer;
				a.arms[1].rotation.x += -2.6 * cheer;
				a.body.position.y = Math.max(0, Math.sin((t - T_FIN) * 10 + c.seed)) * 0.12 * cheer;
			}
			a.setFace({ ...FACE, ...(t > T_LAND + 0.3 + c.react ? SHOCK : {}), blink: Math.abs(((t + c.seed) % 2.7) - 0.08) < 0.07 ? 1 : 0 });
		}
	};

	// ---- shots: builds ~0.5–1 s, peaks 0.25–0.4 s; z = crash zoom on the cut ----
	type S2 = Shot & { zoom?: number };
	const shots: S2[] = [
		{ t0: 0, t1: 0.5, zoom: 0, cam: (_k, t) => { const p = rivPos(t); return { pos: V(0.5, 1.6, -6.5), look: p.clone().add(V(0, 1.0, 0)).lerp(V(3.6, 1.4, 0), 0.4), fov: 54, focus: 6, ap: 0.001 }; } },
		{ t0: 0.5, t1: 0.9, zoom: 14, cam: (k) => ({ pos: head(rival).add(V(-2.8 + 0.3 * k, -0.7, -1.3)), look: head(rival).add(V(0, -0.1, 0)), fov: 36, focus: 3.1, ap: 0.0022 }) },
		{ t0: 0.9, t1: 1.4, zoom: 12, cam: (k) => ({ pos: head(rex).add(V(3.1 - 0.3 * k, -0.5, -1.8)), look: head(rex).add(V(0, -0.2, 0)), fov: 38, focus: 3.0, ap: 0.0022 }) },
		{ t0: 1.4, t1: 1.85, zoom: 18, cam: (k) => ({ pos: hand(rival, 1).add(V(-2.2 + 0.4 * k, -0.6, -1.6)), look: hand(rival, 1).add(V(0, -0.3, 0)), fov: 40, focus: 2.6, ap: 0.003 }) },
		{ t0: 1.85, t1: 2.1, zoom: 0, cam: (k) => ({ pos: V(0, 1.2, -6.5 + 0.4 * k), look: V(0, 1.8, 0), fov: 62, focus: 6.5, ap: 0.0008 }) },
		{ t0: 2.1, t1: 2.45, zoom: 10, cam: (k, t) => { const p = rexPos(t); return { pos: p.clone().add(V(-2.6, 0.9 + 0.3 * k, -3.6)), look: p.clone().add(V(0.4, 0.9, 0.6)), fov: 56, focus: 4.4, ap: 0.0012 }; } },
		{ t0: 2.45, t1: 3.0, zoom: 0, cam: (k) => ({ pos: V(-7.4 + 0.6 * k, 0.5, -4.6), look: V(-3.2, 0.9, -1.1), fov: 50, focus: 4.6, ap: 0.0014 }) },
		{ t0: 3.0, t1: 3.3, zoom: 16, cam: (k) => ({ pos: head(rex).add(V(2.9 - 0.2 * k, -0.4, -2.0)), look: head(rex).add(V(0, -0.2, 0)), fov: 36, focus: 3.4, ap: 0.0024 }) },
		{ t0: 3.3, t1: 3.75, zoom: 8, cam: (k) => ({ pos: head(rex).add(V(2.8, -1.4 + 0.3 * k, -2.4)), look: head(rex).add(V(0, -0.8, 0)), fov: 46, focus: 3.8, ap: 0.0013 }) },
		{ t0: 3.75, t1: 4.1, zoom: 0, cam: (_k, t) => { const p = rexPos(t); return { pos: p.clone().add(V(1.4, 0.7, -2.8)), look: p.clone().add(V(0.6, 1.2, 0.4)), fov: 58, focus: 3.1, ap: 0.0016 }; } },
		{ t0: 4.1, t1: 4.5, zoom: 12, cam: (k) => ({ pos: REX_DASH.clone().add(V(-1.6 + 0.3 * k, 0.5, -1.9)), look: MID.clone(), fov: 56, focus: 2.6, ap: 0.0015 }) },
		{ t0: 4.5, t1: 5.3, zoom: 0, cam: (k) => ({ pos: V(MID.x - 0.4, 0.7, -7.6 + 0.9 * k), look: MID.clone().add(V(0, 0.2, 0)), fov: 60, focus: 7, ap: 0.0009 }) },
		{ t0: 5.3, t1: 5.6, zoom: 10, cam: (k) => ({ pos: head(rival).add(V(-3.1, -0.5, -2.0 + 0.2 * k)), look: head(rival).add(V(0, -0.2, 0)), fov: 38, focus: 2.9, ap: 0.0024 }) },
		{ t0: 5.6, t1: 5.9, zoom: 10, cam: (k) => ({ pos: head(rex).add(V(3.1, -0.5, -2.1 + 0.2 * k)), look: head(rex).add(V(0, -0.2, 0)), fov: 38, focus: 3.0, ap: 0.0024 }) },
		{ t0: 5.9, t1: 6.6, zoom: 0, cam: (k) => ({ pos: V(MID.x + 0.3, 0.5, -5.8 + 2.6 * easeIn(k)), look: MID.clone(), fov: 58 - 10 * k, focus: 5.8 - 2.6 * k, ap: 0.001 }) },
		{ t0: 6.6, t1: 7.3, zoom: 0, cam: (k) => ({ pos: V(-3 + 1.2 * k, 7.5 + 1.5 * k, -10 + 0.8 * k), look: V(2, 0.5, 0), fov: 54, focus: 11, ap: 0.0006 }) },
		{ t0: 7.3, t1: 7.85, zoom: 0, cam: (_k, t) => { const p = rivPos(t); return { pos: V(p.x - 1.6, 1.2, p.z - 4.6), look: p.clone().add(V(0, 0.8, 0)), fov: 48, focus: 4.8, ap: 0.0016 }; } },
		{ t0: 7.85, t1: 8.4, zoom: 8, cam: (k) => ({ pos: V(5.5, 1.9, 3 - 1.5 * k), look: V(13, 1.9, 1 - 2 * k), fov: 46, focus: 8, ap: 0.0012 }) },
		{ t0: 8.4, t1: 10.01, zoom: 0, cam: (k) => ({ pos: head(rex).add(V(3.4 - 0.8 * k, -0.9, 1.3 - 0.3 * k)), look: head(rex).add(V(0, -0.35, 0)), fov: 42, focus: 3.5, ap: 0.002 }) },
	];

	const camAt = (t: number) => {
		const s = shots.find((x) => t >= x.t0 && t < x.t1) ?? shots[shots.length - 1];
		const k = (t - s.t0) / (s.t1 - s.t0);
		const c = s.cam(k, t);
		// crash zoom: the first 0.12 s of the shot punches in from a wider lens
		const z = s.zoom ? s.zoom * (1 - easeOut(cl((t - s.t0) / 0.12))) : 0;
		const sh = shakeAt(t) * Math.min(1, c.pos.distanceTo(c.look) / 7);
		const hh = 0.02 * Math.min(1, c.pos.distanceTo(c.look) / 7) * (t > T_CL && t < T_BM ? 2 : 1);
		const look = c.look.clone()
			.add(V(Math.sin(t * 4.1) + Math.sin(t * 6.7) * 0.5, Math.sin(t * 5.3 + 1) + Math.sin(t * 8.9) * 0.4, 0).multiplyScalar(hh))
			.add(V(Math.sin(t * 38) * sh, Math.sin(t * 33 + 1) * sh, 0));
		return { s, c, fov: c.fov + z, look };
	};
	const prevCam = new THREE.PerspectiveCamera();
	const render = (tr: number) => {
		const t = tr / SLOW;
		pose(t);
		A.update(t, 0);
		const { s, c, fov, look } = camAt(t);
		camera.position.copy(c.pos);
		camera.fov = fov;
		camera.updateProjectionMatrix();
		camera.lookAt(look);
		camera.updateMatrixWorld();
		// motion blur from how far the view moved since the previous frame (same shot only)
		const tp = t - 1 / 30 / SLOW;
		let bx = 0, by = 0;
		if (tp >= s.t0) {
			pose(tp);
			const pc = camAt(tp);
			prevCam.copy(camera);
			prevCam.position.copy(pc.c.pos);
			prevCam.fov = pc.fov;
			prevCam.updateProjectionMatrix();
			prevCam.lookAt(pc.look);
			prevCam.updateMatrixWorld();
			const P = pc.look.clone().project(camera);
			const Q = pc.look.clone().project(prevCam);
			bx = (Q.x - P.x) * 0.5;
			by = (Q.y - P.y) * 0.5;
			pose(t);
		}
		const bl = Math.min(0.014, Math.hypot(bx, by));
		const bn = Math.hypot(bx, by) || 1;
		(blur.uniforms.dir.value as THREE.Vector2).set((bx / bn) * bl, (by / bn) * bl);
		fx.update(t);
		const fire = fast(t, T_UP, T_UP + 0.1) * (1 - fast(t, T_BM + 0.4, T_BM + 1.2));
		const clashP = t > T_CL && t < T_BM + 0.3;
		fxLight.position.copy(clashP ? MID : hand(rex, 1));
		fxLight.intensity = 12 * fire + (clashP ? 18 + 8 * Math.sin(t * 40) : 0) + (Math.abs(t - T_HIT) < 0.2 ? 30 : 0) + (Math.abs(t - T_BM - 0.1) < 0.3 ? 50 : 0);
		if (Math.abs(t - T_HIT) < 0.2) fxLight.position.copy(STRIKE_AT).setY(1.5);
		post.bloom.strength = 0.35;
		post.bloom.threshold = 1.0;
		post.lens(c.focus, c.ap);
		// impact flash frames
		let flash = 0;
		for (const [t0, amp] of [[T_HIT, 0.5], [T_BL, 0.15], [T_CL, 0.25], [T_BM, 0.9], [T_LAND, 0.12]]) flash += Math.max(0, 1 - Math.abs(t - t0 - 0.02) / 0.07) * amp;
		post.look(t, 0.35, Math.min(1, t / 0.1 + 0.2, (AKSI_LEN / SLOW - t) / 0.2 + 0.3) * (1 + flash), 0.06);
		renderer.setRenderTarget(null);
		post.composer.render();
	};
	const dispose = () => {
		post.composer.dispose();
		pmrem.dispose();
		renderer.dispose();
	};
	return { render, dispose };
}
