/**
 * The academy arena of babak 11-12 (shared by TEST A, B, C): set, light, cast,
 * crowd, judge table, storm cloud, post stack and VFX. Built in code + CC0 maps.
 */
import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { staticFile } from 'remotion';
import { buildPost } from '../three/post';
import { type Actor, buildR6 } from '../three/r6';
import { buildRexActor } from '../three/rexActor';
import { canvasTex, makeRng } from '../three/util';
import { buildAcademy } from '../uji/academy';
import { buildVfx, smokeTex } from '../uji/vfx';
import { buildAyah, buildIbu, dressRex } from '../lf/cast';
import { V, hash } from './engine';

const loadTex = (url: string) => new Promise<THREE.Texture>((res, rej) => new THREE.TextureLoader().load(url, res, undefined, rej));

export const jacket = (base: string, trim: string) => (g: CanvasRenderingContext2D, w: number, h: number) => {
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

export async function createArena(canvas: HTMLCanvasElement, w: number, h: number) {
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
		if (p.x < -8 && p.z > 0 && p.z < 5) continue; // keep the family (left stand) in clear view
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

	return { renderer, scene, camera, pmrem, fog, A, sun, rim, fxLight, cloudLight, rex, raka, penguji, ibu, ayah, dimas, table, chair, CHAIR, crowd, FAMILY, cloud, cloudM, cSeed, SN, post, blur, fx, jacket, buildR6 };
}
