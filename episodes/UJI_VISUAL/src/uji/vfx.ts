/**
 * Action VFX built in code (deterministic: the picture depends only on t).
 * Fire jets / auras (additive soft particles), sparks (streaks with gravity),
 * branching lightning (camera-facing ribbons, re-rolled every 50 ms), smoke,
 * shockwave rings and ground cracks.
 */
import * as THREE from 'three';
import { canvasTex } from '../three/util';

/** hash → [0,1) */
export const hash = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

const softTex = () =>
	canvasTex(128, 128, (g, w) => {
		const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
		gr.addColorStop(0, 'rgba(255,255,255,1)');
		gr.addColorStop(0.35, 'rgba(255,255,255,.55)');
		gr.addColorStop(1, 'rgba(255,255,255,0)');
		g.fillStyle = gr;
		g.fillRect(0, 0, w, w);
	});
export const smokeTex = () =>
	canvasTex(128, 128, (g, w) => {
		for (let i = 0; i < 9; i++) {
			const x = w / 2 + Math.cos(i * 2.4) * 14 * hash(i + 3), y = w / 2 + Math.sin(i * 2.4) * 14 * hash(i + 9);
			const gr = g.createRadialGradient(x, y, 0, x, y, 30);
			gr.addColorStop(0, 'rgba(255,255,255,.5)');
			gr.addColorStop(1, 'rgba(255,255,255,0)');
			g.fillStyle = gr;
			g.fillRect(0, 0, w, w);
		}
	});

type Emitter = { on: boolean; t0: number; t1: number; pos: (t: number) => THREE.Vector3; dir: (t: number) => THREE.Vector3; speed: number; spread: number; life: number; rate: number; size: number; grow: number; seed: number; core: THREE.Color; edge: THREE.Color; gravity?: number; streak?: boolean };

export function buildVfx(scene: THREE.Scene, camera: THREE.Camera) {
	const soft = softTex();
	const MAX = 4000;
	const geo = new THREE.PlaneGeometry(1, 1);
	const addM = new THREE.MeshBasicMaterial({ map: soft, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
	const glow = new THREE.InstancedMesh(geo, addM, MAX);
	glow.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
	glow.frustumCulled = false;
	glow.renderOrder = 5;
	scene.add(glow);
	const smokeM = new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, color: 0x6a7388, opacity: 0.5, fog: true });
	const SM = 300;
	const smoke = new THREE.InstancedMesh(geo, smokeM, SM);
	smoke.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(SM * 3), 3);
	smoke.frustumCulled = false;
	smoke.renderOrder = 4;
	scene.add(smoke);

	// lightning ribbons (core + glow), rebuilt every frame
	const LMAX = 1200;
	const lgeo = new THREE.BufferGeometry();
	const lpos = new Float32Array(LMAX * 6 * 3);
	const lcol = new Float32Array(LMAX * 6 * 3);
	lgeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3));
	lgeo.setAttribute('color', new THREE.BufferAttribute(lcol, 3));
	const lightning = new THREE.Mesh(lgeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }));
	lightning.frustumCulled = false;
	lightning.renderOrder = 6;
	scene.add(lightning);

	// shockwave ring + ground cracks
	const ringM = new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g, w) => {
		const gr = g.createRadialGradient(w / 2, w / 2, w * 0.3, w / 2, w / 2, w / 2);
		gr.addColorStop(0, 'rgba(255,255,255,0)');
		gr.addColorStop(0.8, 'rgba(255,255,255,.9)');
		gr.addColorStop(1, 'rgba(255,255,255,0)');
		g.fillStyle = gr;
		g.fillRect(0, 0, w, w);
	}), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
	const crackTex = canvasTex(1024, 1024, (g, w) => {
		g.clearRect(0, 0, w, w);
		g.strokeStyle = 'rgba(20,22,28,.95)';
		g.lineCap = 'round';
		const branch = (x: number, y: number, a: number, len: number, wdt: number, d: number, s: number) => {
			if (d > 4 || len < 8) return;
			let cx = x, cy = y;
			const n = 6;
			g.lineWidth = wdt;
			g.beginPath();
			g.moveTo(cx, cy);
			for (let i = 0; i < n; i++) {
				const aa = a + (hash(s + i) - 0.5) * 0.9;
				cx += Math.cos(aa) * (len / n);
				cy += Math.sin(aa) * (len / n);
				g.lineTo(cx, cy);
				if (hash(s + i * 7) < 0.3) branch(cx, cy, aa + (hash(s + i * 3) - 0.5) * 2, len * 0.5, wdt * 0.6, d + 1, s * 1.7 + i);
			}
			g.stroke();
		};
		for (let i = 0; i < 9; i++) branch(w / 2, w / 2, (i / 9) * Math.PI * 2 + hash(i) * 0.5, w * 0.42, 9, 0, i * 13 + 1);
	});
	type Impact = { at: THREE.Vector3; t0: number; size: number; color: THREE.Color; crack: boolean };
	const impacts: Impact[] = [];
	const rings: THREE.Mesh[] = [];
	const cracks: THREE.Mesh[] = [];

	const emitters: Emitter[] = [];
	type Bolt = { t0: number; t1: number; from: (t: number) => THREE.Vector3; to: (t: number) => THREE.Vector3; width: number; seed: number; arc?: boolean };
	const bolts: Bolt[] = [];

	const m4 = new THREE.Matrix4();
	const q = new THREE.Quaternion();
	const tmp = new THREE.Vector3();
	const camQ = new THREE.Quaternion();
	const c0 = new THREE.Color();

	const addEmitter = (e: Partial<Emitter> & Pick<Emitter, 't0' | 't1' | 'pos' | 'dir'>) => {
		const full: Emitter = { on: true, speed: 8, spread: 0.25, life: 0.5, rate: 500, size: 0.5, grow: 2, seed: emitters.length * 101 + 7, core: new THREE.Color(0.9, 1.1, 1.6), edge: new THREE.Color(0.04, 0.22, 1.0), ...e };
		emitters.push(full);
		return full;
	};
	const addImpact = (at: THREE.Vector3, t0: number, size = 6, color = new THREE.Color(0.6, 0.8, 1.6), crack = true) => {
		impacts.push({ at, t0, size, color, crack });
		const r = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ringM.clone());
		r.rotation.x = -Math.PI / 2;
		r.position.copy(at).setY(0.05);
		r.renderOrder = 5;
		scene.add(r);
		rings.push(r);
		const c = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: crackTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
		c.rotation.x = -Math.PI / 2;
		c.rotation.z = hash(t0) * 6;
		c.position.copy(at).setY(0.025);
		c.visible = crack;
		scene.add(c);
		cracks.push(c);
	};
	const addBolt = (b: Bolt) => bolts.push(b);

	const update = (t: number) => {
		(camera as THREE.Camera).getWorldQuaternion(camQ);
		let n = 0;
		const col = glow.instanceColor!;
		const put = (p: THREE.Vector3, s: number, c: THREE.Color, k: number, rot = 0) => {
			if (n >= MAX || k <= 0.001) return;
			q.copy(camQ).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rot));
			m4.compose(p, q, tmp.set(s, s, s));
			glow.setMatrixAt(n, m4);
			col.setXYZ(n, c.r * k, c.g * k, c.b * k);
			n++;
		};
		for (const e of emitters) {
			if (t < e.t0 || t > e.t1 + e.life) continue;
			const k0 = Math.floor(Math.max(e.t0, t - e.life) * e.rate);
			const k1 = Math.floor(Math.min(e.t1, t) * e.rate);
			const o = e.pos(t);
			const d = e.dir(t).normalize();
			const side = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize();
			const up = new THREE.Vector3().crossVectors(side, d);
			for (let k = k0; k <= k1; k++) {
				const born = k / e.rate;
				const age = t - born;
				if (age < 0 || age > e.life) continue;
				const r1 = hash(k * 1.31 + e.seed), r2 = hash(k * 2.17 + e.seed), r3 = hash(k * 3.71 + e.seed);
				const a = age / e.life;
				const sp = e.speed * (0.7 + r3 * 0.6);
				const ang = r1 * Math.PI * 2, rad = Math.sqrt(r2) * e.spread;
				const p = o.clone().addScaledVector(d, sp * age).addScaledVector(side, Math.cos(ang) * rad * sp * age).addScaledVector(up, Math.sin(ang) * rad * sp * age);
				// turbulence
				p.x += Math.sin(born * 31 + age * 9) * 0.25 * a;
				p.y += Math.cos(born * 23 + age * 7) * 0.25 * a + (e.gravity ?? 0.6) * age * age * (e.gravity ? -1 : 1);
				const s = e.size * (0.4 + e.grow * a) * (0.6 + r3 * 0.8);
				c0.copy(e.core).lerp(e.edge, Math.min(1, a * 1.6));
				const fade = Math.min(1, age / 0.04) * (1 - a) * (1 - a);
				if (e.streak) {
					for (let j = 0; j < 3; j++) put(p.clone().addScaledVector(d, -j * 0.12), s * (1 - j * 0.25), c0, fade * (1 - j * 0.3));
				} else put(p, s, c0, fade * 0.38, r1 * 6);
			}
		}
		// impact flashes + rings
		impacts.forEach((im, i) => {
			const a = (t - im.t0) / 0.9;
			const r = rings[i];
			const ck = cracks[i];
			r.visible = a > 0 && a < 1;
			ck.visible = im.crack && t > im.t0;
			const ca = Math.min(1, (t - im.t0) / 0.12);
			ck.scale.setScalar(im.size * 0.9 * ca);
			if (!r.visible) return;
			r.scale.setScalar(im.size * 2.2 * (1 - Math.pow(1 - a, 3)));
			(r.material as THREE.MeshBasicMaterial).color.copy(im.color).multiplyScalar((1 - a) * 1.4);
			if (a < 0.35) put(im.at.clone().add(new THREE.Vector3(0, 0.6, 0)), im.size * (0.3 + a * 0.8), im.color, (1 - a / 0.35) * 0.8);
		});
		for (let i = n; i < MAX; i++) {
			m4.makeScale(0, 0, 0);
			glow.setMatrixAt(i, m4);
		}
		glow.instanceMatrix.needsUpdate = true;
		col.needsUpdate = true;

		// smoke from impacts
		let sn = 0;
		const sc = smoke.instanceColor!;
		impacts.forEach((im, ii) => {
			for (let k = 0; k < 24; k++) {
				const born = im.t0 + hash(k + ii * 50) * 0.25;
				const age = t - born;
				if (age < 0 || age > 2.4 || sn >= SM) continue;
				const a = age / 2.4;
				const ang = hash(k * 3 + ii) * Math.PI * 2;
				const out = (1 - Math.exp(-age * 3)) * im.size * (0.5 + hash(k * 5) * 0.6);
				const p = im.at.clone().add(new THREE.Vector3(Math.cos(ang) * out, 0.4 + age * (0.5 + hash(k * 7)) * 1.2, Math.sin(ang) * out));
				const s = (1.2 + a * 3) * (0.7 + hash(k * 11) * 0.6);
				q.copy(camQ).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), hash(k) * 6 + age * 0.5));
				m4.compose(p, q, tmp.set(s, s, s));
				smoke.setMatrixAt(sn, m4);
				const v = 0.9 * (1 - a) * Math.min(1, age / 0.1);
				sc.setXYZ(sn, v, v, v);
				sn++;
			}
		});
		for (let i = sn; i < SM; i++) {
			m4.makeScale(0, 0, 0);
			smoke.setMatrixAt(i, m4);
		}
		smoke.instanceMatrix.needsUpdate = true;
		sc.needsUpdate = true;
		

		// lightning
		let ln = 0;
		const camP = new THREE.Vector3();
		camera.getWorldPosition(camP);
		const seg = (a: THREE.Vector3, b: THREE.Vector3, w: number, c: THREE.Color) => {
			if (ln >= LMAX) return;
			const dir = b.clone().sub(a);
			const s = new THREE.Vector3().crossVectors(dir, camP.clone().sub(a)).normalize().multiplyScalar(w / 2);
			const v = [a.clone().add(s), a.clone().sub(s), b.clone().add(s), a.clone().sub(s), b.clone().sub(s), b.clone().add(s)];
			v.forEach((p, j) => {
				lpos.set([p.x, p.y, p.z], (ln * 6 + j) * 3);
				lcol.set([c.r, c.g, c.b], (ln * 6 + j) * 3);
			});
			ln++;
		};
		const coreC = new THREE.Color(1.6, 1.7, 2.4), glowC = new THREE.Color(0.3, 0.25, 1.2);
		for (const b of bolts) {
			if (t < b.t0 || t > b.t1) continue;
			const roll = Math.floor(t / 0.05);
			const flick = 0.55 + 0.45 * hash(roll * 3.3 + b.seed);
			const A = b.from(t), B = b.to(t);
			const path = (P: THREE.Vector3, Q: THREE.Vector3, w: number, depth: number, s: number) => {
				const N = 12;
				const L = P.distanceTo(Q);
				let prev = P.clone();
				for (let i = 1; i <= N; i++) {
					const u = i / N;
					const p = P.clone().lerp(Q, u);
					if (i < N) {
						const env = Math.sin(u * Math.PI);
						p.add(new THREE.Vector3(hash(s + i * 1.7) - 0.5, hash(s + i * 2.9) - 0.5, hash(s + i * 4.3) - 0.5).multiplyScalar(L * 0.18 * env));
						if (b.arc) p.y += env * L * 0.12;
					}
					seg(prev, p, w * 4.5, glowC.clone().multiplyScalar(flick * 0.6));
					seg(prev, p, w, coreC.clone().multiplyScalar(flick));
					if (depth < 2 && hash(s + i * 9.1) < 0.28) {
						const end = p.clone().add(new THREE.Vector3(hash(s + i) - 0.5, hash(s + i * 5) - 0.7, hash(s + i * 8) - 0.5).multiplyScalar(L * 0.35));
						path(p, end, w * 0.55, depth + 1, s * 1.37 + i);
					}
					prev = p;
				}
			};
			path(A, B, b.width, 0, roll * 17.3 + b.seed);
		}
		for (let i = ln * 6; i < LMAX * 6; i++) lpos.set([0, 0, 0], i * 3);
		lgeo.attributes.position.needsUpdate = true;
		lgeo.attributes.color.needsUpdate = true;
	};
	return { addEmitter, addImpact, addBolt, update };
}
