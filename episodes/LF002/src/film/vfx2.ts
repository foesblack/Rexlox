/**
 * LF002 cinematic VFX. Every effect is a pure function of absolute time and a seed (no per-frame state, no
 * unseeded random), so any frame renders identically alone, repeated, or resumed from a checkpoint, and segments
 * join seamlessly. Effects have a lifecycle (birth, growth, peak, dissipation), momentum and evolving shape.
 *  - Volume: raymarched smoke / fire / explosion / dust / storm (animated 3D fbm noise with domain warping,
 *    density evolution, 4-tap self-shadowing toward the key light, temperature ramp emission in HDR for bloom).
 *  - Bolt: anime lightning (white core, coloured energy layers, soft glow), organic midpoint branching whose
 *    shape drifts continuously, leader growth, decay flicker on a smooth curve, interactive light.
 *  - Sparks / debris (ballistic, seeded), shockwave ring + screen shock, ground cracks, space cracks.
 */
import * as THREE from 'three';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** smooth 1D value noise: continuous in x, so shapes drift instead of re-randomising */
const n1 = (x: number, s: number) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (h1(i + s * 17.3) * (1 - u) + h1(i + 1 + s * 17.3) * u) * 2 - 1; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------ volumes
const VOL_VS = /* glsl */`
varying vec3 vO; varying vec3 vCam;
uniform vec3 uCamO;
void main(){ vO = position; vCam = uCamO; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const VOL_FS = /* glsl */`
precision highp float;
varying vec3 vO; varying vec3 vCam;
uniform float uT, uAge, uDen, uFire, uSeed, uRise, uSwirl, uSteps, uOpacity, uKind;
uniform vec3 uCol, uCol2, uLight, uLightCol, uAmb;
float hash(vec3 p){ p = fract(p*0.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*noise(p); p = p*2.03 + vec3(1.7,9.2,3.1); a *= .5; } return s; }
// density in object space [-0.5,0.5]^3; evolves with age: expands, rises, billows, thins out
float dens(vec3 p){
 float age = uAge; vec3 q = p;
 q.y -= age*uRise*0.25;
 float r = 0.12 + 0.36*sqrt(age);                       // expansion
 if (uKind > 1.5 && uKind < 2.5) { r = 0.08 + 0.42*pow(age,0.35); }  // explosion: fast burst, slow spread
 if (uKind > 3.5) { r = 0.5; }                           // storm / sheet: fills the box
 float a = uSwirl*(q.y+0.5)*2.0 + uT*0.3*uSwirl;          // swirl around the axis
 q.xz = mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;
 vec3 w = q*3.0 + vec3(uSeed, uSeed*1.7, -uSeed) + vec3(0.0,-uT*0.35*uRise,0.0);
 vec3 warp = vec3(fbm(w+vec3(0,0,uT*0.15)), fbm(w+vec3(5.2,1.3,uT*0.12)), fbm(w+vec3(1.1,7.7,-uT*0.1)));
 float n = fbm(w*1.6 + warp*1.8);
 float sh = 1.0 - length(q*vec3(1.0, uKind>3.5?3.0:1.1, 1.0))/r;
 if (uKind > 3.5) sh = 1.0 - abs(q.y)*2.6;
 float d = clamp(sh*1.6 + (n-0.55)*2.2, 0.0, 1.0);
 return d * uDen * (1.0 - smoothstep(0.55, 1.0, age));    // dissipation
}
vec2 box(vec3 ro, vec3 rd){ vec3 m = 1.0/rd, n = m*ro, k = abs(m)*0.5; vec3 t1 = -n-k, t2 = -n+k; return vec2(max(max(t1.x,t1.y),t1.z), min(min(t2.x,t2.y),t2.z)); }
void main(){
 vec3 ro = vCam, rd = normalize(vO - vCam);
 vec2 tt = box(ro, rd); tt.x = max(tt.x, 0.0); if (tt.x >= tt.y) discard;
 float steps = uSteps, dt = (tt.y-tt.x)/steps;
 float jit = hash(vec3(gl_FragCoord.xy, 1.0))*dt;  // stable per pixel (no temporal flicker)
 vec3 col = vec3(0.0); float tr = 1.0;
 for (int i=0;i<96;i++){ if (float(i) >= steps || tr < 0.02) break;
  vec3 p = ro + rd*(tt.x + jit + dt*float(i));
  float d = dens(p); if (d < 0.01) continue;
  // self-shadowing: 4 taps toward the light
  float sd = 0.0; for (int j=1;j<=4;j++) sd += dens(p + uLight*0.07*float(j));
  float lit = exp(-sd*1.6);
  vec3 c = uCol*(uAmb + uLightCol*lit) ;
  // fire: hot core emits (temperature ramp), cools with height and age
  float temp = uFire * clamp(d*1.8 - (p.y+0.5)*0.6 - uAge*0.7, 0.0, 1.0);
  vec3 em = mix(vec3(0.9,0.12,0.02), mix(vec3(1.0,0.55,0.1), vec3(1.6,1.4,1.0), smoothstep(0.5,1.0,temp)), smoothstep(0.1,0.6,temp)) * temp * 4.0;
  em = mix(em, uCol2*temp*4.0, step(0.5, length(uCol2)) * 0.6);
  float a = 1.0 - exp(-d*dt*9.0);
  col += tr * a * (c + em);
  tr *= 1.0 - a;
 }
 float alpha = (1.0 - tr) * uOpacity;
 if (alpha < 0.003) discard;
 gl_FragColor = vec4(col/(max(1.0-tr,1e-3)), alpha);
}`;
export type VolKind = 'smoke' | 'fire' | 'explosion' | 'dust' | 'storm' | 'mist';
const KIND: Record<VolKind, number> = { smoke: 1, fire: 1, explosion: 2, dust: 3, storm: 4, mist: 4 };
type Vol = { t0: number; t1: number; pos: (t: number) => THREE.Vector3; size: THREE.Vector3; m: THREE.Mesh; u: Record<string, THREE.IUniform>; fade: number };

// ------------------------------------------------------------------ ribbons (lightning, cracks)
const GLOW = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 4; const g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 4); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t; })();
class Ribbon {
	geo = new THREE.BufferGeometry(); m: THREE.Mesh; cap: number; pos: Float32Array; uv: Float32Array; col: Float32Array; n = 0;
	constructor(cap: number, scene: THREE.Scene) {
		this.cap = cap; this.pos = new Float32Array(cap * 4 * 3); this.uv = new Float32Array(cap * 4 * 2); this.col = new Float32Array(cap * 4 * 3);
		const idx = new Uint32Array(cap * 6); for (let i = 0; i < cap; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
		this.geo.setIndex(new THREE.BufferAttribute(idx, 1));
		this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.geo.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2)); this.geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
		this.m = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ map: GLOW, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
		this.m.frustumCulled = false; this.m.renderOrder = 10; scene.add(this.m);
	}
	reset() { this.n = 0; }
	/** camera-facing segment a→b, width w, HDR colour c */
	seg(a: THREE.Vector3, b: THREE.Vector3, w: number, c: THREE.Color, cam: THREE.Vector3) {
		if (this.n >= this.cap) return; const i = this.n++;
		const d = b.clone().sub(a); const mid = a.clone().add(b).multiplyScalar(0.5); const side = d.clone().cross(cam.clone().sub(mid)).normalize().multiplyScalar(w / 2);
		const ext = d.clone().normalize().multiplyScalar(w * 0.25); const A = a.clone().sub(ext), Bp = b.clone().add(ext);
		const P = [A.clone().sub(side), A.clone().add(side), Bp.clone().sub(side), Bp.clone().add(side)];
		P.forEach((p, k) => { this.pos.set([p.x, p.y, p.z], (i * 4 + k) * 3); this.uv.set([k % 2, k < 2 ? 0 : 1], (i * 4 + k) * 2); this.col.set([c.r, c.g, c.b], (i * 4 + k) * 3); });
	}
	flush() { this.geo.setDrawRange(0, this.n * 6); (this.geo.attributes.position as THREE.BufferAttribute).needsUpdate = true; (this.geo.attributes.uv as THREE.BufferAttribute).needsUpdate = true; (this.geo.attributes.color as THREE.BufferAttribute).needsUpdate = true; this.m.visible = this.n > 0; }
}

type Bolt = { t0: number; t1: number; from: (t: number) => THREE.Vector3; to: (t: number) => THREE.Vector3; col: THREE.Color; w: number; seed: number; branches: number; leader: number };
type Burst = { t: number; p: THREE.Vector3; col: THREE.Color; n: number; seed: number; speed: number; ground: THREE.Color; debris: boolean; ring: boolean; power: number };
type Crack = { t0: number; t1: number; p: THREE.Vector3; n: THREE.Vector3; size: number; col: THREE.Color; seed: number };

export function buildVfx2(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
	const vols: Vol[] = []; const bolts: Bolt[] = []; const bursts: Burst[] = []; const cracks: Crack[] = [];
	const rib = new Ribbon(9000, scene);
	const light = new THREE.PointLight(0xffffff, 0, 30, 1.6); scene.add(light);
	const light2 = new THREE.PointLight(0xffffff, 0, 24, 1.6); scene.add(light2);
	// debris + sparks share one instanced box mesh each
	const DEB = 600, deb = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.9 }), DEB); deb.castShadow = true; deb.frustumCulled = false; scene.add(deb);
	const ringM = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 96), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); ringM.rotation.x = -Math.PI / 2; ringM.renderOrder = 9; scene.add(ringM);
	const ringM2 = ringM.clone(); ringM2.material = (ringM.material as THREE.MeshBasicMaterial).clone(); scene.add(ringM2);
	const shock = { x: 0.5, y: 0.5, r: 0, s: 0 };
	const lightDir = V(-0.5, 0.8, 0.3).normalize();

	function addVolume(o: { t0: number; t1: number; pos: (t: number) => THREE.Vector3; size: number | [number, number, number]; kind: VolKind; color?: number; color2?: number; density?: number; steps?: number; rise?: number; swirl?: number; seed?: number; opacity?: number }) {
		const sz = typeof o.size === 'number' ? V(o.size, o.size, o.size) : V(...o.size);
		const u: Record<string, THREE.IUniform> = {
			uT: { value: 0 }, uAge: { value: 0 }, uDen: { value: o.density ?? (o.kind === 'mist' ? 0.35 : o.kind === 'storm' ? 0.9 : 1) }, uFire: { value: o.kind === 'fire' ? 1 : o.kind === 'explosion' ? 0.9 : 0 },
			uSeed: { value: o.seed ?? h1(o.t0) * 50 }, uRise: { value: o.rise ?? (o.kind === 'fire' ? 2.2 : o.kind === 'smoke' ? 1.4 : o.kind === 'explosion' ? 0.9 : 0.3) }, uSwirl: { value: o.swirl ?? (o.kind === 'storm' ? 0.6 : 0.25) },
			uSteps: { value: o.steps ?? 48 }, uOpacity: { value: o.opacity ?? 1 }, uKind: { value: KIND[o.kind] }, uCol: { value: new THREE.Color(o.color ?? (o.kind === 'dust' ? 0xb8a890 : o.kind === 'storm' ? 0x3a4058 : o.kind === 'fire' || o.kind === 'explosion' ? 0x3a3438 : 0x8a8c94)) },
			uCol2: { value: new THREE.Color(o.color2 ?? 0x000000) }, uLight: { value: lightDir }, uLightCol: { value: new THREE.Color(1.1, 1.05, 0.95) }, uAmb: { value: new THREE.Color(0.35, 0.38, 0.45) }, uCamO: { value: V() },
		};
		const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial({ vertexShader: VOL_VS, fragmentShader: VOL_FS, uniforms: u, transparent: true, depthWrite: false, side: THREE.BackSide }));
		m.scale.copy(sz); m.visible = false; m.renderOrder = 5; m.frustumCulled = false; scene.add(m);
		vols.push({ t0: o.t0, t1: o.t1, pos: o.pos, size: sz, m, u, fade: o.kind === 'explosion' ? 0.05 : 0.25 });
	}
	const addBolt = (o: { t0: number; t1: number; from: (t: number) => THREE.Vector3; to: (t: number) => THREE.Vector3; color?: number; width?: number; seed?: number; branches?: number; leader?: number }) =>
		bolts.push({ t0: o.t0, t1: o.t1, from: o.from, to: o.to, col: new THREE.Color(o.color ?? 0x5fa8ff), w: o.width ?? 0.12, seed: o.seed ?? Math.floor(o.t0 * 37), branches: o.branches ?? 5, leader: o.leader ?? 0.12 });
	const addBurst = (o: { t: number; p: THREE.Vector3; color?: number; n?: number; seed?: number; speed?: number; ground?: number; debris?: boolean; ring?: boolean; power?: number }) =>
		bursts.push({ t: o.t, p: o.p.clone(), col: new THREE.Color(o.color ?? 0x8fc8ff), n: o.n ?? 80, seed: o.seed ?? Math.floor(o.t * 91), speed: o.speed ?? 6, ground: new THREE.Color(o.ground ?? 0x9a948a), debris: o.debris ?? true, ring: o.ring ?? true, power: o.power ?? 1 });
	const addCrack = (o: { t0: number; t1: number; p: THREE.Vector3; n?: THREE.Vector3; size?: number; color?: number; seed?: number }) =>
		cracks.push({ t0: o.t0, t1: o.t1, p: o.p.clone(), n: (o.n ?? V(0, 0, 1)).clone().normalize(), size: o.size ?? 2, col: new THREE.Color(o.color ?? 0x9a7aff), seed: o.seed ?? Math.floor(o.t0 * 13) });

	/** a jagged polyline a→b with continuous drift (midpoint displacement driven by smooth noise) */
	function zig(a: THREE.Vector3, b: THREE.Vector3, seed: number, t: number, depth: number, amp: number): THREE.Vector3[] {
		let pts = [a.clone(), b.clone()]; const L = a.distanceTo(b); const dir = b.clone().sub(a).normalize();
		const up = Math.abs(dir.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0); const s1 = dir.clone().cross(up).normalize(), s2 = dir.clone().cross(s1).normalize();
		for (let d = 0; d < depth; d++) {
			const nx: THREE.Vector3[] = [pts[0]]; const k = amp * L * Math.pow(0.55, d);
			for (let i = 0; i < pts.length - 1; i++) {
				const m = pts[i].clone().add(pts[i + 1]).multiplyScalar(0.5); const id = seed * 7.1 + d * 31 + i * 3.3;
				m.addScaledVector(s1, n1(t * 6 + id, seed + d) * k).addScaledVector(s2, n1(t * 6 + id + 50, seed + d + 9) * k);
				nx.push(m, pts[i + 1]);
			}
			pts = nx;
		}
		return pts;
	}
	function drawBolt(pts: THREE.Vector3[], w: number, col: THREE.Color, inten: number, upto: number) {
		const cam = camera.position; const n = Math.max(1, Math.floor((pts.length - 1) * upto));
		const core = new THREE.Color(1, 1, 1).multiplyScalar(2.4 * inten), mid = col.clone().multiplyScalar(1.5 * inten), glow = col.clone().multiplyScalar(0.3 * inten);
		for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1]; rib.seg(a, b, w * 4.5, glow, cam); rib.seg(a, b, w * 2.0, mid, cam); rib.seg(a, b, w * 0.6, core, cam); }
	}
	function drawCrack(c: Crack, k: number, t: number) {
		const cam = camera.position; const u = V(0, 1, 0).cross(c.n).normalize(); if (u.lengthSq() < 0.1) u.set(1, 0, 0); const v = c.n.clone().cross(u).normalize();
		const arms = 7, grow = ss(k / 0.5), fade = 1 - ss((k - 0.85) / 0.15);
		for (let a = 0; a < arms; a++) {
			const ang = (a / arms) * Math.PI * 2 + h1(c.seed + a) * 0.6; const len = c.size * (0.5 + h1(c.seed * 3 + a) * 0.6) * grow;
			const end = c.p.clone().addScaledVector(u, Math.cos(ang) * len).addScaledVector(v, Math.sin(ang) * len);
			const pts = zig(c.p, end, c.seed * 11 + a, 0.0, 4, 0.18);
			const col = c.col.clone().multiplyScalar(fade * (0.9 + 0.1 * Math.sin(t * 7 + a)));
			for (let i = 0; i < pts.length - 1; i++) { rib.seg(pts[i], pts[i + 1], 0.16, col.clone().multiplyScalar(0.5), cam); rib.seg(pts[i], pts[i + 1], 0.04, new THREE.Color(1.6, 1.6, 1.8).multiplyScalar(fade), cam); }
			if (a % 2 === 0) { const mid = pts[Math.floor(pts.length * 0.5)]; const e2 = mid.clone().addScaledVector(u, Math.cos(ang + 0.8) * len * 0.4).addScaledVector(v, Math.sin(ang + 0.8) * len * 0.4); const p2 = zig(mid, e2, c.seed + a * 5, 0, 3, 0.2); for (let i = 0; i < p2.length - 1; i++) rib.seg(p2[i], p2[i + 1], 0.03, col, cam); }
		}
	}
	const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S3 = V(), P3 = V(), C3 = new THREE.Color();
	// ------------------------------------------------------------ elemental effects (Visual Bible: seven powers)
	type Elem = { kind: string; el: string; t0: number; t1: number; pos: (t: number) => THREE.Vector3; to?: (t: number) => THREE.Vector3; size: number; seed: number };
	const elems: Elem[] = [];
	const ECOL: Record<string, [number, number, number][]> = { // core, mid, edge (HDR)
		fire: [[2.4, 2.0, 0.9], [2.0, 0.75, 0.12], [1.1, 0.16, 0.02]], water: [[1.6, 2.0, 2.2], [0.25, 0.95, 1.4], [0.06, 0.35, 0.8]], wind: [[0.9, 1.3, 1.1], [0.35, 0.85, 0.65], [0.15, 0.45, 0.35]],
		leaf: [[1.0, 1.8, 0.5], [0.3, 1.0, 0.2], [0.1, 0.45, 0.08]], earth: [[1.5, 1.1, 0.6], [0.7, 0.45, 0.2], [0.3, 0.18, 0.08]], shadow: [[1.1, 0.9, 1.7], [0.55, 0.35, 1.1], [0.2, 0.08, 0.45]],
		bolt: [[2.4, 2.6, 3.0], [0.6, 1.0, 2.4], [0.3, 0.25, 1.4]], gold: [[2.4, 2.0, 1.0], [1.6, 1.1, 0.3], [0.7, 0.4, 0.05]], time: [[1.8, 1.8, 2.0], [0.9, 0.9, 1.3], [0.4, 0.4, 0.7]], rain: [[1, 1.1, 1.3], [0.5, 0.6, 0.8], [0.2, 0.3, 0.4]],
	};
	const ec = (el: string, i: number, k = 1) => new THREE.Color(...(ECOL[el] ?? ECOL.gold)[i]).multiplyScalar(k);
	const addElem = (o: Omit<Elem, 'seed' | 'size'> & { seed?: number; size?: number }) => elems.push({ ...o, size: o.size ?? 1, seed: o.seed ?? Math.floor(o.t0 * 53 + o.kind.length) });
	/** tapered, curling tongue along a path; colour runs core→mid→edge from base to tip */
	function tongue(base: THREE.Vector3, dir: THREE.Vector3, len: number, w0: number, seed: number, t: number, el: string, inten: number, curl = 0.35, segs = 12) {
		const cam = camera.position; const up = Math.abs(dir.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0); const s1 = dir.clone().cross(up).normalize(), s2 = dir.clone().cross(s1).normalize();
		let prev = base.clone();
		for (let i = 1; i <= segs; i++) {
			const f = i / segs; const wob = curl * len * f * f;
			const p = base.clone().addScaledVector(dir, len * f).addScaledVector(s1, n1(t * 3.1 - f * 2.2 + seed, seed) * wob).addScaledVector(s2, n1(t * 2.7 - f * 1.9 + seed * 1.3, seed + 4) * wob * 0.7);
			const w = w0 * (1 - f * 0.85) * (0.85 + 0.15 * Math.sin(t * 9 + seed + f * 5));
			const c = f < 0.35 ? ec(el, 0).lerp(ec(el, 1), f / 0.35) : ec(el, 1).lerp(ec(el, 2), (f - 0.35) / 0.65);
			rib.seg(prev, p, w * 2.2, c.clone().multiplyScalar(0.35 * inten), cam); rib.seg(prev, p, w, c.multiplyScalar(inten), cam);
			prev = p;
		}
	}
	function circle(c: THREE.Vector3, r: number, w: number, col: THREE.Color, n = 48, tilt = 0) {
		const cam = camera.position; let prev: THREE.Vector3 | null = null;
		for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; const p = c.clone().add(V(Math.cos(a) * r, Math.sin(a) * r * tilt, Math.sin(a) * r * (1 - Math.abs(tilt)))); if (prev) rib.seg(prev, p, w, col, cam); prev = p; }
	}
	function drawElem(e: Elem, t: number) {
		const life = e.t1 - e.t0, lt = t - e.t0, u = lt / life; const inten = ss(lt / 0.25) * (1 - ss((u - 0.85) / 0.15)); if (inten <= 0.001) return;
		const P = e.pos(t); const cam = camera.position; const S = e.size;
		switch (e.kind) {
			case 'flame': case 'jet': { // fire: tongues + rising embers; smoke is a separate non-emissive volume
				const dir = e.to ? e.to(t).clone().sub(P).normalize() : V(0, 1, 0); const len = (e.kind === 'jet' ? 2.6 : 1.1) * S;
				const n = e.kind === 'jet' ? 10 : 7;
				for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + e.seed; const r0 = 0.12 * S; const b = P.clone().add(V(Math.cos(a) * r0, 0, Math.sin(a) * r0)); const d2 = dir.clone().add(V(Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18)).normalize();
					const L = len * (0.55 + 0.45 * (0.5 + 0.5 * n1(t * 2.3 + i * 1.7, e.seed + i))); tongue(b, d2, L, 0.28 * S * (i % 3 === 0 ? 1.2 : 0.8), e.seed + i * 3.1, t, 'fire', inten, e.kind === 'jet' ? 0.18 : 0.4); }
				for (let i = 0; i < 26; i++) { const lf = 1.2 + h1(e.seed + i) * 0.8, ph = ((lt + h1(i * 7 + e.seed) * lf) % lf) / lf; const q = P.clone().addScaledVector(dir, len * (0.3 + ph * 1.2)).add(V(n1(ph * 3 + i, i) * 0.5 * S, 0, n1(ph * 3 + i + 9, i) * 0.5 * S));
					const c = new THREE.Color(2.2, 1.0, 0.25).lerp(new THREE.Color(0.6, 0.08, 0.02), ph).multiplyScalar(inten * (1 - ph)); rib.seg(q, q.clone().add(V(0, 0.05 * S, 0)), 0.03 * S, c, cam); }
				break;
			}
			case 'water': { // heavy cyan ribbon with white crest, secondary droplets follow the direction change
				const tgt = e.to ? e.to(t) : P.clone().add(V(0, 2.5 * S, 0));
				for (let j = 0; j < 3; j++) { let prev = P.clone(); for (let i = 1; i <= 18; i++) { const f = i / 18; const arc = Math.sin(f * Math.PI) * 0.8 * S; const p = P.clone().lerp(tgt, f * ss(u / 0.4)).add(V(Math.sin(f * 9 + t * 4 + j * 2.1) * 0.22 * S, arc, Math.cos(f * 7 + t * 3 + j) * 0.22 * S));
					rib.seg(prev, p, (0.22 - j * 0.05) * S * (1 - f * 0.4), (j === 0 ? ec('water', 1) : ec('water', 2)).multiplyScalar(inten), cam); if (j === 0 && i % 3 === 0) rib.seg(prev, p, 0.04 * S, ec('water', 0).multiplyScalar(inten), cam); prev = p; } }
				for (let i = 0; i < 30; i++) { const ph = (lt * 1.4 + h1(i + e.seed)) % 1; const q = P.clone().lerp(tgt, ph).add(V((h1(i * 3) - 0.5) * 0.8 * S, Math.sin(ph * Math.PI) * 0.8 * S - ph * ph * 0.6 * S, (h1(i * 5) - 0.5) * 0.8 * S)); rib.seg(q, q.clone().add(V(0, -0.06 * S, 0)), 0.035 * S, ec('water', 0).multiplyScalar(0.7 * inten), cam); }
				break;
			}
			case 'wind': { // nearly clear mint arcs that spiral and drift; leaves lag behind the gust
				for (let j = 0; j < 6; j++) { const r = (0.6 + j * 0.35) * S; const a0 = t * (2.4 - j * 0.2) + j * 1.3; let prev: THREE.Vector3 | null = null;
					for (let i = 0; i <= 16; i++) { const a = a0 + (i / 16) * 2.2; const p = P.clone().add(V(Math.cos(a) * r, (j - 2.5) * 0.25 * S + Math.sin(a * 2) * 0.1 * S, Math.sin(a) * r)); if (prev) rib.seg(prev, p, 0.06 * S * Math.sin((i / 16) * Math.PI), ec('wind', 1).multiplyScalar(0.45 * inten), cam); prev = p; } }
				for (let i = 0; i < 14; i++) { const a = t * 2.0 - 0.6 + i * 0.45, r = (0.9 + h1(i) * 1.4) * S; const q = P.clone().add(V(Math.cos(a) * r, (h1(i * 3) - 0.3) * 1.4 * S, Math.sin(a) * r)); rib.seg(q, q.clone().add(V(0.08 * S, 0.03 * S, 0)), 0.07 * S, new THREE.Color(0.25, 0.55, 0.15).multiplyScalar(inten), cam); }
				break;
			}
			case 'leaf': { // vines grow root→tip; leaves open as the tip slows; root stays put
				for (let j = 0; j < 5; j++) { const g = ss((lt - j * 0.08) / 0.9); let prev = P.clone(); const a0 = j * 1.257 + e.seed;
					for (let i = 1; i <= 16; i++) { const f = i / 16; if (f > g) break; const p = P.clone().add(V(Math.cos(a0 + f * 4) * (0.25 + 0.5 * f) * S, f * 2.2 * S, Math.sin(a0 + f * 4) * (0.25 + 0.5 * f) * S));
						rib.seg(prev, p, 0.09 * S * (1 - f * 0.7), new THREE.Color(0.12, 0.45, 0.1).multiplyScalar(1.4 * inten), cam); if (i % 4 === 0 && g > f + 0.15) rib.seg(p, p.clone().add(V(0.12 * S, 0.04 * S, 0.05 * S)), 0.12 * S, ec('leaf', 1).multiplyScalar(0.7 * inten), cam); prev = p; } }
				break;
			}
			case 'shadow': { // Sunyi: one thin pale-violet circle, faint wisps
				circle(P.clone().setY(P.y - 1.2 * S), 1.1 * S * (0.8 + 0.2 * ss(u * 3)), 0.03 * S, ec('shadow', 0).multiplyScalar(0.8 * inten));
				for (let i = 0; i < 8; i++) { const ph = (lt * 0.5 + i / 8) % 1; const a = i * 0.785 + e.seed; const b = P.clone().add(V(Math.cos(a) * 0.9 * S, -1.1 * S + ph * 1.6 * S, Math.sin(a) * 0.9 * S)); rib.seg(b, b.clone().add(V(0, 0.25 * S, 0)), 0.05 * S, ec('shadow', 1).multiplyScalar(0.5 * inten * Math.sin(ph * Math.PI)), cam); }
				break;
			}
			case 'aura': { // element signature around a character: thin ring + rising streaks in the element's colour
				const el = e.el; circle(P.clone().setY(P.y - 1.3 * S), 0.9 * S, 0.025 * S, ec(el, 1).multiplyScalar(0.7 * inten));
				for (let i = 0; i < 14; i++) { const ph = (lt * (0.6 + 0.3 * h1(i)) + h1(i * 3 + e.seed)) % 1; const a = i * 0.449 + e.seed; const r = (0.55 + 0.3 * h1(i * 5)) * S;
					const b = P.clone().add(V(Math.cos(a) * r, -1.3 * S + ph * 2.2 * S, Math.sin(a) * r)); rib.seg(b, b.clone().add(V(0, 0.22 * S, 0)), 0.035 * S, ec(el, i % 3 ? 1 : 0).multiplyScalar(0.6 * inten * Math.sin(ph * Math.PI)), cam); }
				if (el === 'fire') tongue(P.clone().setY(P.y - 1.3 * S), V(0, 1, 0), 0.5 * S, 0.12 * S, e.seed, t, 'fire', inten * 0.5);
				break;
			}
			case 'sparkle': { // small four-point stars that twinkle on a smooth curve
				for (let i = 0; i < 12; i++) { const a = h1(i + e.seed) * 6.28, r = (0.2 + h1(i * 3 + e.seed) * 0.6) * S; const q = P.clone().add(V(Math.cos(a) * r, (h1(i * 7 + e.seed) - 0.3) * 0.9 * S + lt * 0.15, Math.sin(a) * r));
					const tw = Math.max(0, Math.sin(lt * (3 + h1(i) * 3) + i * 1.7)) ** 2 * inten; if (tw < 0.02) continue; const L = 0.09 * S * tw; const c = ec(e.el, 0).multiplyScalar(tw);
					rib.seg(q.clone().add(V(-L, 0, 0)), q.clone().add(V(L, 0, 0)), 0.02 * S, c, cam); rib.seg(q.clone().add(V(0, -L, 0)), q.clone().add(V(0, L, 0)), 0.02 * S, c, cam); }
				break;
			}
			case 'earthrise': { // Batu Agung: rock columns rise in steps, chips fall, dark faces kept (lit boxes via debris pool)
				break;
			}
		}
	}


	function update(t: number) {
		rib.reset(); let li = 0, lc = new THREE.Color(), lp = V(), li2 = 0, lc2 = new THREE.Color(), lp2 = V(); shock.s = 0;
		const camO = (m: THREE.Mesh) => { m.updateMatrixWorld(); return m.worldToLocal(camera.position.clone()); };
		for (const v of vols) {
			const on = t >= v.t0 && t < v.t1 + v.fade * 4; v.m.visible = on; if (!on) continue;
			const life = v.t1 - v.t0; const age = cl((t - v.t0) / (life + v.fade * 4));
			v.m.position.copy(v.pos(t)); v.u.uT.value = t; v.u.uAge.value = age; v.u.uCamO.value.copy(camO(v.m));
			v.u.uOpacity.value = ss((t - v.t0) / 0.15);
		}
		for (const b of bolts) {
			if (t < b.t0 || t >= b.t1) continue; const k = (t - b.t0) / (b.t1 - b.t0);
			const lead = ss(k / Math.max(0.01, b.leader)); // leader grows from the source
			// smooth decay with re-strokes (anime flicker on a continuous curve, never random per frame)
			const inten = k < b.leader ? 1 : (0.55 + 0.45 * Math.cos((k - b.leader) * 38)) * (1 - ss((k - 0.7) / 0.3)) + 0.15 * (1 - k);
			const a = b.from(t), c = b.to(t); const pts = zig(a, c, b.seed, t, 6, 0.22);
			drawBolt(pts, b.w, b.col, inten, lead);
			for (let i = 0; i < b.branches; i++) {
				const at = 0.15 + 0.7 * h1(b.seed + i * 3.7); const idx = Math.floor(at * (pts.length - 1)); if (idx / (pts.length - 1) > lead) continue;
				const p0 = pts[idx]; const L = a.distanceTo(c) * (0.18 + 0.25 * h1(b.seed * 2 + i));
				const dir = c.clone().sub(a).normalize().applyAxisAngle(V(h1(i + b.seed), 1, h1(i * 2 + b.seed)).normalize(), (h1(b.seed + i * 9) - 0.5) * 2.4);
				const br = zig(p0, p0.clone().addScaledVector(dir, L), b.seed * 3 + i, t, 4, 0.3);
				drawBolt(br, b.w * 0.45, b.col, inten * 0.8, ss((lead - idx / (pts.length - 1)) * 4));
			}
			if (inten > li) { li = inten; lc = b.col; lp = c.clone().lerp(a, 0.15); }
		}
		for (const c of cracks) if (t >= c.t0 && t < c.t1) drawCrack(c, (t - c.t0) / (c.t1 - c.t0), t);
		for (const e of elems) if (t >= e.t0 && t < e.t1 + 0.3) drawElem(e, t);
		// bursts: sparks (streaks), debris (lit boxes), ground ring, screen shockwave, flash light
		let di = 0; ringM.visible = false; ringM2.visible = false;
		for (const b of bursts) {
			const lt = t - b.t; if (lt < 0 || lt > 2.6) continue;
			const fl = Math.exp(-lt * 7) * b.power; if (fl * 6 > li2) { li2 = fl * 6; lc2 = b.col; lp2 = b.p.clone().add(V(0, 0.6, 0)); }
			for (let i = 0; i < b.n; i++) { // sparks: ballistic streaks, cooling white→colour
				const th = h1(b.seed + i) * Math.PI * 2, ph = Math.acos(1 - 2 * h1(b.seed * 3 + i) * 0.85), sp = b.speed * (0.4 + h1(b.seed * 5 + i));
				const life = 0.35 + 0.6 * h1(b.seed * 7 + i); if (lt > life) continue; const u = lt / life;
				const vv = V(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)).multiplyScalar(sp);
				const pa = b.p.clone().addScaledVector(vv, lt).add(V(0, -4.9 * lt * lt, 0)); const vel = vv.clone().add(V(0, -9.8 * lt, 0));
				const pb = pa.clone().addScaledVector(vel, -0.035 * (1 + sp * 0.05));
				C3.setRGB(1, 1, 1).lerp(b.col, ss(u * 1.6)).multiplyScalar(2.6 * (1 - u));
				rib.seg(pb, pa, 0.035 * (1 - u * 0.5), C3, camera.position);
			}
			if (b.debris) for (let i = 0; i < Math.min(40, b.n / 2) && di < DEB; i++, di++) { // debris chunks matched to the ground colour
				const th = h1(b.seed * 11 + i) * Math.PI * 2, sp = b.speed * 0.5 * (0.3 + h1(b.seed * 13 + i)), up = 3 + 5 * h1(b.seed * 17 + i) * b.power;
				const tt = Math.min(lt, up / 4.9); const land = lt > up / 4.9; // lands and rests (no popping out)
				P3.set(b.p.x + Math.cos(th) * sp * tt, Math.max(0.05, b.p.y + up * tt - 4.9 * tt * tt), b.p.z + Math.sin(th) * sp * tt);
				const sz = 0.06 + 0.16 * h1(b.seed * 19 + i); E.set(tt * 9 * h1(i), tt * 7, tt * 5 * h1(i + 3)); Q.setFromEuler(E); S3.setScalar(sz * (land ? Math.max(0, 1 - (lt - up / 4.9) / 1.2) : 1));
				M4.compose(P3, Q, S3); deb.setMatrixAt(di, M4); C3.copy(b.ground).multiplyScalar(0.7 + 0.4 * h1(i * 5 + b.seed)); deb.setColorAt(di, C3);
			}
			if (b.ring) { const r = ringM.visible ? ringM2 : ringM; r.visible = true; const rr = 0.3 + lt * 9 * Math.sqrt(b.power); r.scale.setScalar(rr); r.position.set(b.p.x, 0.04, b.p.z); (r.material as THREE.MeshBasicMaterial).color.copy(b.col).multiplyScalar(2.5 * Math.exp(-lt * 3)); }
			if (lt < 0.6) { const q = b.p.clone().project(camera); shock.x = q.x * 0.5 + 0.5; shock.y = q.y * 0.5 + 0.5; shock.r = lt * 1.4; shock.s = 0.06 * b.power * (1 - lt / 0.6); }
		}
		deb.count = di; deb.instanceMatrix.needsUpdate = true; if (deb.instanceColor) deb.instanceColor.needsUpdate = true;
		rib.flush();
		light.intensity = li * 28; light.color.copy(lc); light.position.copy(lp);
		light2.intensity = li2 * 14; light2.color.copy(lc2); light2.position.copy(lp2);
	}
	return { addVolume, addBolt, addBurst, addCrack, addElem, update, shock, flash: () => Math.max(light.intensity / 28, light2.intensity / 14) };
}
export type Vfx2 = ReturnType<typeof buildVfx2>;
