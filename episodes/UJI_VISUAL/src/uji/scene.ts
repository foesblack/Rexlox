/**
 * UJI VISUAL (10 s, silent): new visual standard test.
 * Story: academy crystal test. Everyone is "LEVEL 1"; the rival smirks; Rexlox touches
 * the crystal, the rune circle wakes and the HUD jumps to LEVEL 99.
 * Look: HDRI sky + image-based light (CC0), normal-mapped stone/cloth/wood/metal,
 * GTAO contact shadows, bloom, shallow DOF, low wide-angle cameras, ~1.1 s cuts.
 */
import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { staticFile } from 'remotion';
import { HAPPY, SHOCK, seg, V } from '../episode/kit';
import { buildPost } from '../three/post';
import { type Actor, type Face, FACE, breathe, buildR6, walkCycle } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { canvasTex, makeRng } from '../three/util';
import { buildAcademy } from './academy';

export const UJI_LEN = 10;
type Shot = { t0: number; t1: number; cam: (k: number, t: number) => { pos: THREE.Vector3; look: THREE.Vector3; fov: number; focus: number; ap: number; shake?: number } };

// beats
const T_WALK0 = 3.4;
const T_REACH = 4.7;
const T_TOUCH = 5.5;
const T_WAKE = 5.7;
const T_99 = 7.9;
export const hudLevel = (t: number) => (t < T_99 ? 1 : 99);
export const HUD_FLASH = T_99;

const SMIRK: Partial<Face> = { mouth: 'smile', open: 0.2, brow: 1, browTilt: -0.35, lookX: 0.25 };
const FOCUS: Partial<Face> = { mouth: 'flat', open: 0, brow: 1, browTilt: -0.15 };

const loadTex = (url: string) =>
	new Promise<THREE.Texture>((res, rej) => new THREE.TextureLoader().load(url, res, undefined, rej));

export async function createUji(canvas: HTMLCanvasElement, w: number, h: number) {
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

	// ---- small floating level tags above heads (only in the wide shots, like the reference) ----
	const tagTex = (txt: string, gold: boolean) =>
		canvasTex(256, 112, (g, w, h) => {
			g.fillStyle = 'rgba(24,28,36,.9)';
			g.fillRect(0, 0, w, h - 12);
			g.fillStyle = gold ? '#e8b64a' : '#4fc3e8';
			g.fillRect(0, h - 22, w, 10);
			g.fillStyle = '#9fdcf0';
			g.font = '600 26px Fredoka';
			g.textAlign = 'center';
			g.fillText('LEVEL', w / 2, 32);
			g.fillStyle = '#fff';
			g.font = '700 50px Fredoka';
			g.fillText(txt, w / 2, 80);
		});
	const mkTag = (txt: string, gold = false) => {
		const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex(txt, gold), fog: false, depthWrite: false }));
		sp.scale.set(0.95, 0.42, 1);
		scene.add(sp);
		return sp;
	};
	const tags = crowd.filter((_, i) => i % 3 === 0).map((c) => ({ a: c.a, sp: mkTag(String(2 + Math.floor(rng() * 8))) }));
	const rexTag1 = mkTag('1');
	const rexTag99 = mkTag('99', true);
	const rivTag = mkTag('30');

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

	// ---- blocking ----
	const REX0 = V(0, 0, -7.2);
	const REXC = V(0, 0, -1.55);
	const RIV = V(2.3, 0, -3.4);
	const rexPos = (t: number) => REX0.clone().lerp(REXC, seg(t, T_WALK0, T_REACH));
	const head = (a: Actor) => a.root.position.clone().add(V(0, a.headY * a.root.scale.y + 0.42, 0));
	/** camera in the actor's own frame: d in front, s to its right, u above the face */
	const around = (a: Actor, d: number, s: number, u: number) => {
		const ry = a.root.rotation.y;
		const f = V(Math.sin(ry), 0, Math.cos(ry));
		const r = V(-Math.cos(ry), 0, Math.sin(ry));
		return head(a).add(f.multiplyScalar(d)).add(r.multiplyScalar(s)).add(V(0, u, 0));
	};

	const pose = (t: number) => {
		// Rexlox
		for (const a of [rex, rival]) {
			a.body.position.set(0, 0, 0);
			a.body.rotation.set(0, 0, 0);
			a.head.rotation.set(0, 0, 0);
			a.legs.forEach((l) => l.rotation.set(0, 0, 0));
			a.arms.forEach((r) => r.rotation.set(0, 0, 0));
		}
		const rp = rexPos(t);
		rex.root.position.copy(rp);
		rex.root.rotation.y = 0;
		const walking = t > T_WALK0 - 0.1 && t < T_REACH + 0.15;
		const wk = Math.min(seg(t, T_WALK0 - 0.2, T_WALK0 + 0.2), 1 - seg(t, T_REACH - 0.2, T_REACH + 0.15));
		if (walking) walkCycle(rex, t, wk, 1.5, 0.5);
		breathe(rex, t, 0.3, 1 - wk);
		// reach: right arm up toward the crystal, then the glow lifts both arms a little
		const reach = seg(t, T_REACH, T_TOUCH);
		rex.arms[1].rotation.x += -1.45 * reach;
		rex.arms[1].rotation.z += 0.05 * reach;
		const wake = seg(t, T_WAKE, T_WAKE + 0.8);
		rex.arms[0].rotation.z += -0.35 * wake;
		rex.arms[0].rotation.x += -0.2 * wake;
		rex.head.rotation.x = -0.18 * reach + 0.05 * Math.sin(t * 1.7);
		const rf: Partial<Face> = t < 1.2 ? FACE : t < T_WAKE ? FOCUS : t < T_99 ? SHOCK : { ...HAPPY, open: 0.7 };
		rex.setFace({ ...FACE, ...rf, blink: Math.abs(((t + 0.4) % 3.1) - 0.08) < 0.07 ? 1 : 0 });

		// rival: arms crossed-ish, smirk → shock
		rival.root.position.copy(RIV);
		rival.root.rotation.y = Math.atan2(rp.x - RIV.x, rp.z - RIV.z) * 0.7 - 0.6;
		const cross = 1 - seg(t, T_99 - 0.1, T_99 + 0.3);
		rival.arms[0].rotation.x = -0.9 * cross;
		rival.arms[0].rotation.z = 0.55 * cross;
		rival.arms[1].rotation.x = -0.9 * cross;
		rival.arms[1].rotation.z = -0.55 * cross;
		const shock = seg(t, T_99, T_99 + 0.3);
		rival.body.position.z = -0.12 * shock;
		rival.head.rotation.x = -0.12 * shock;
		breathe(rival, t, 1.7);
		rival.setFace({ ...FACE, ...(t < T_99 ? SMIRK : SHOCK) });

		// crowd: idle, glance at the crystal, shocked lean back on the wake
		for (const c of crowd) {
			const a = c.a;
			a.body.position.set(0, 0, 0);
			a.body.rotation.set(0, 0, 0);
			a.head.rotation.set(0, 0, 0);
			a.legs.forEach((l) => l.rotation.set(0, 0, 0));
			a.arms.forEach((r) => r.rotation.set(0, 0, 0));
			breathe(a, t, c.seed);
			a.head.rotation.y = Math.sin(t * 0.7 + c.seed) * 0.25;
			const s = seg(t, T_WAKE + c.react, T_WAKE + c.react + 0.4);
			a.body.rotation.x = -0.12 * s;
			a.arms[0].rotation.x = a.arms[1].rotation.x = -1.2 * s * (c.seed > 5 ? 1 : 0.3);
			a.arms[0].rotation.z = -0.3 * s;
			a.arms[1].rotation.z = 0.3 * s;
			const cheer = seg(t, T_99 + c.react, T_99 + c.react + 0.3);
			if (cheer > 0 && c.seed > 3) {
				a.arms[0].rotation.x = a.arms[1].rotation.x = -2.6 * cheer;
				a.body.position.y = Math.max(0, Math.sin((t - T_99) * 9 + c.seed)) * 0.12 * cheer;
			}
			a.setFace({ ...FACE, ...(t > T_WAKE + c.react ? SHOCK : c.seed > 6 ? { mouth: 'grin', open: 0.3 } : {}), blink: Math.abs(((t + c.seed) % 2.7) - 0.08) < 0.07 ? 1 : 0 });
		}
		return wake;
	};

	// ---- shots (~1.1 s, low and wide, always moving) ----
	const shots: Shot[] = [
		// 1 crane down over the wall into the courtyard, crowd and crystal
		{ t0: 0, t1: 1.2, cam: (k) => ({ pos: V(7.5 - 1.5 * k, 3.4 - 0.8 * k, -13 + 1.5 * k), look: V(-3, 1.6, -1), fov: 50, focus: 14, ap: 0.0006 }) },
		// 2 low medium close on Rexlox, slow push
		{ t0: 1.2, t1: 2.3, cam: (k) => ({ pos: around(rex, 4.4 - 0.8 * k, -1.2, -0.75), look: head(rex).add(V(0, -0.35, 0)), fov: 36, focus: 4.2 - 0.8 * k, ap: 0.0025 }) },
		// 3 rival smirk, low angle, slight arc
		{ t0: 2.3, t1: 3.4, cam: (k) => ({ pos: around(rival, 4.2, 0.9 - 0.8 * k, -0.95), look: head(rival).add(V(0, -0.3, 0)), fov: 34, focus: 4.1, ap: 0.0025 }) },
		// 4 tracking behind Rexlox to the crystal, crowd both sides
		{ t0: 3.4, t1: 4.7, cam: (k, t) => { const p = rexPos(t); return { pos: p.clone().add(V(1.1, 2.2, -5.4 + 0.6 * k)), look: V(0, 1.8, 0), fov: 48, focus: 5.2, ap: 0.0016 }; } },
		// 5 side insert: hand reaches the crystal
		{ t0: 4.7, t1: 5.7, cam: (k) => ({ pos: V(2.4 - 0.4 * k, 2.5, 1.9 - 0.3 * k), look: V(0, 2.1, -0.9), fov: 48, focus: 3.3, ap: 0.003 }) },
		// 6 wake: very low wide from the front, rune ring floods the floor, push in + shake
		{ t0: 5.7, t1: 6.8, cam: (k) => ({ pos: V(-3.2 + 1.0 * k, 0.45, 5.6 - 1.2 * k), look: V(0, 2.0, -0.8), fov: 60 - 6 * k, focus: 6.2, ap: 0.0012, shake: 1 - k * 0.6 }) },
		// 7 crowd stands react (pan across the left stand)
		{ t0: 6.8, t1: 7.9, cam: (k) => ({ pos: V(3, 1.8, 3.5 - 1.5 * k), look: V(-12, 2.0, 2.5 - 5 * k), fov: 46, focus: 15, ap: 0.0012 }) },
		// 8 hero arc in front of Rexlox, LEVEL 99
		{ t0: 7.9, t1: 9.0, cam: (k) => { const a = -1.65 + 0.5 * k; const c = REXC.clone().add(V(0, 1.5, 0)); return { pos: c.clone().add(V(Math.sin(a) * 4.6, -0.4, Math.cos(a) * 4.6)), look: c.clone().add(V(0.4, 0.3, 0.6)), fov: 46, focus: 4.6, ap: 0.0018 }; } },
		// 9 rival shock push-in
		{ t0: 9.0, t1: 10.01, cam: (k) => ({ pos: around(rival, 4.2 - 0.7 * k, 0.9, -0.45), look: head(rival).add(V(0, -0.2, 0)), fov: 36, focus: 4.2 - 0.7 * k, ap: 0.003 }) },
	];

	const render = (t: number) => {
		const wake = pose(t);
		A.update(t, wake);
		const s = shots.find((x) => t >= x.t0 && t < x.t1) ?? shots[shots.length - 1];
		const wideShot = t < 1.2 || (t >= 3.4 && t < 4.7) || (t >= 6.8 && t < 7.9);
		for (const { a: ac, sp } of tags) {
			sp.visible = wideShot;
			sp.position.copy(head(ac)).add(V(0, 0.95, 0));
		}
		for (const [sp, a2, on] of [[rexTag1, rex, t < T_99 - 0.3], [rexTag99, rex, t >= T_99], [rivTag, rival, true]] as const) {
			sp.visible = on && (wideShot || t >= T_99);
			sp.position.copy(head(a2)).add(V(0, 1.0, 0));
		}
		const k = (t - s.t0) / (s.t1 - s.t0);
		const ek = k * k * (3 - 2 * k) * 0.55 + k * 0.45; // eased but never stops
		const c = s.cam(ek, t);
		camera.position.copy(c.pos);
		if (c.shake) camera.position.add(V(Math.sin(t * 31) * 0.03, Math.sin(t * 27 + 1) * 0.03, 0).multiplyScalar(c.shake));
		camera.fov = c.fov;
		camera.updateProjectionMatrix();
		for (const { sp } of tags) if (sp.position.distanceTo(camera.position) < 7) sp.visible = false;
		camera.lookAt(c.look);
		post.lens(c.focus, c.ap);
		post.look(t, 0.3, Math.min(1, t / 0.25, (UJI_LEN - t) / 0.2 + 0.3), 0.12);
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
