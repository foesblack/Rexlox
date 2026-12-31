/**
 * LF002 3D title reveal, built from code geometry (three.js TextGeometry with the MIT-licensed helvetiker typeface
 * shipped in three/examples/fonts). Layout follows Visual Bible V2: small spaced white top line, GENETIK in brushed
 * silver italic with blue emissive cracks, SEMUA DEWA in gold, ≥7% side margins, one light sweep, blue flare between
 * lines, gold embers. Attached to the camera so it always sits in frame; everything is a pure function of local time.
 */
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import bold from 'three/examples/fonts/helvetiker_bold.typeface.json';
import reg from 'three/examples/fonts/helvetiker_regular.typeface.json';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const back = (x: number) => { const k = cl(x); const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function brushed(seed: number) { // code-generated brushed-metal roughness/bump map (horizontal streaks)
	const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d')!;
	g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 128);
	for (let i = 0; i < 900; i++) { const y = h1(i + seed) * 128, v = 90 + h1(i * 3 + seed) * 90; g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.fillRect(h1(i * 7) * 512 - 100, y, 120 + h1(i * 5) * 400, 0.6 + h1(i * 11) * 1.2); }
	const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.25, 1); return t;
}
function word(text: string, font: ReturnType<FontLoader['parse']>, size: number, depth: number, italic: number, spacing = 0) {
	const geos: THREE.BufferGeometry[] = []; let x = 0;
	for (const ch of text) {
		if (ch === ' ') { x += size * 0.42 + spacing; continue; }
		const g = new TextGeometry(ch, { font, size, depth, curveSegments: 8, bevelEnabled: depth > 0.02, bevelThickness: depth * 0.18, bevelSize: size * 0.028, bevelSegments: 3 });
		g.computeBoundingBox(); const w = g.boundingBox!.max.x - g.boundingBox!.min.x; g.translate(x - g.boundingBox!.min.x, 0, 0); x += w + size * 0.06 + spacing; geos.push(g);
	}
	const merged = new THREE.Group(); for (const g of geos) { g.applyMatrix4(new THREE.Matrix4().makeShear(italic, 0, 0, 0, 0, 0)); merged.add(new THREE.Mesh(g)); }
	return { g: merged, w: x - size * 0.06 - spacing };
}

export function buildTitle3D(camera: THREE.PerspectiveCamera) {
	const fb = new FontLoader().parse(bold as never), fr = new FontLoader().parse(reg as never);
	const root = new THREE.Group(); root.visible = false; camera.add(root);
	const silver = new THREE.MeshStandardMaterial({ color: 0xdfe4ec, metalness: 1, roughness: 0.32, roughnessMap: brushed(3), bumpMap: brushed(9), bumpScale: 0.6, envMapIntensity: 1.6 });
	const gold = new THREE.MeshStandardMaterial({ color: 0xffc35a, metalness: 1, roughness: 0.3, roughnessMap: brushed(5), envMapIntensity: 1.5, emissive: 0x3a2200, emissiveIntensity: 0.4 });
	const white = new THREE.MeshBasicMaterial({ color: 0xfff6e8, transparent: true, toneMapped: false });
	const Z = -12; // title plane distance from the lens
	const top = word('BAGAIMANA JIKA KAMU LAHIR DENGAN', fr, 0.36, 0.0, 0, 0.14); top.g.traverse((o) => ((o as THREE.Mesh).material = white));
	const gen = word('GENETIK', fb, 2.5, 0.6, 0.2, 0.06); gen.g.traverse((o) => ((o as THREE.Mesh).material = silver));
	const dew = word('SEMUA DEWA', fb, 1.15, 0.3, 0.2, 0.12); dew.g.traverse((o) => ((o as THREE.Mesh).material = gold));
	const lay = (o: { g: THREE.Group; w: number }, y: number) => { const p = new THREE.Group(); o.g.position.set(-o.w / 2, 0, 0); p.add(o.g); p.position.set(0, y, Z); root.add(p); return p; };
	const YT = 2.0, YG = -0.95, YD = -2.75;
	const pTop = lay(top, YT), pGen = lay(gen, YG), pDew = lay(dew, YD);
	// scale the block so its widest line fills ≤86% of the frame width (≥7% margins)
	const fitW = () => { const hw = Math.tan((camera.fov * Math.PI) / 360) * -Z * camera.aspect; return Math.min(1, (hw * 2 * 0.86) / Math.max(gen.w, top.w, dew.w)); };
	// blue emissive cracks over GENETIK (thin glowing polylines in front of the face)
	const crackM = new THREE.LineBasicMaterial({ color: new THREE.Color(0.6, 1.4, 3.2), transparent: true, toneMapped: false, blending: THREE.AdditiveBlending, depthTest: false });
	const crackG = new THREE.Group(); pGen.add(crackG); const cracks: THREE.Line[] = [];
	for (let i = 0; i < 9; i++) {
		const pts: THREE.Vector3[] = []; let x = h1(i) * gen.w, y = 2.5 * (0.15 + 0.7 * h1(i * 3)); const dx = (h1(i * 5) - 0.5) * 0.9, dy = (h1(i * 7) - 0.5) * 0.7;
		for (let k = 0; k < 14; k++) { pts.push(new THREE.Vector3(x, y, 0.72)); x += dx + (h1(i * 13 + k) - 0.5) * 0.35; y += dy + (h1(i * 17 + k) - 0.5) * 0.3; }
		const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), crackM); l.renderOrder = 20; crackG.add(l); cracks.push(l);
	}
	crackG.position.x = -gen.w / 2;
	// flare between lines, light sweep, embers
	const flareTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const g = c.getContext('2d')!; const gr = g.createRadialGradient(128, 16, 0, 128, 16, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(140,200,255,0.8)'); gr.addColorStop(1, 'rgba(40,90,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 32); return new THREE.CanvasTexture(c); })();
	const flare = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: flareTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, color: new THREE.Color(2, 2.4, 3) })); flare.position.set(0, -1.1, Z + 0.6); root.add(flare);
	const sweep = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 6), new THREE.MeshBasicMaterial({ map: flareTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, color: new THREE.Color(0.9, 0.85, 0.75) })); sweep.rotation.z = -0.35; sweep.position.z = Z + 0.8; root.add(sweep);
	const N = 140, ember = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.03), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.9, 0.6), toneMapped: false }), N); root.add(ember);
	const key = new THREE.SpotLight(0xffffff, 0, 40, 0.6, 0.5, 1.2); key.position.set(-4, 6, Z + 9); key.target.position.set(0, 0, Z); root.add(key, key.target);
	const blue = new THREE.PointLight(0x5fa8ff, 0, 14, 1.4); blue.position.set(0, -1.1, Z + 2); root.add(blue);
	const warm = new THREE.PointLight(0xffb050, 0, 12, 1.4); warm.position.set(3, -3, Z + 3); root.add(warm);
	const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();

	/** lt: seconds since the title shot started; dur: shot length */
	function update(on: boolean, lt: number, dur: number) {
		root.visible = on; if (!on) return;
		const s = fitW(); root.scale.setScalar(1);
		const push = 1 + 0.05 * ss(lt / dur);
		// GENETIK slams in from depth with overshoot; SEMUA DEWA rises; top line letter-spaces in
		const g = back(lt / 0.32); pGen.position.z = Z - 26 * (1 - g); pGen.scale.setScalar(s * push * (lt < 0.32 ? 1 : 1 + 0.012 * Math.sin(lt * 2)));
		pGen.rotation.x = 0.06 * (1 - ss(lt / 0.5));
		const d = ss((lt - 0.28) / 0.45); pDew.position.y = YD * s - 0.6 * (1 - d); pDew.scale.setScalar(s * push); gold.opacity = d; gold.transparent = d < 1; pDew.visible = d > 0.01;
		const tp = ss((lt - 0.5) / 0.6); pTop.position.y = YT * s; pTop.scale.set(s * push * (0.9 + 0.1 * tp), s * push, 1); white.opacity = tp; pTop.visible = tp > 0.01;
		pGen.position.y = YG * s;
		// cracks crawl after the slam, glow breathes
		const cg = ss((lt - 0.22) / 0.9);
		cracks.forEach((l, i) => { (l.geometry as THREE.BufferGeometry).setDrawRange(0, Math.floor(14 * cl(cg * 1.3 - h1(i) * 0.3))); });
		crackM.opacity = cl(cg * 2) * (0.75 + 0.25 * Math.sin(lt * 5.3));
		// flare + lights
		const fl = ss((lt - 0.2) / 0.35); flare.scale.set(s * gen.w * 1.4 * (0.6 + 0.4 * fl), 0.22 * s, 1); flare.position.y = (YG - 0.35) * s; (flare.material as THREE.MeshBasicMaterial).opacity = fl * (0.55 + 0.15 * Math.sin(lt * 3));
		key.intensity = 220 * ss(lt / 0.25); blue.intensity = 60 * fl; warm.intensity = 30 * d;
		// one light sweep across the metal
		const sw = cl((lt - 1.3) / 0.9); sweep.visible = sw > 0 && sw < 1; sweep.position.x = (-0.55 + 1.1 * sw) * gen.w * s; (sweep.material as THREE.MeshBasicMaterial).opacity = Math.sin(sw * Math.PI);
		key.position.x = -4 + 8 * ss(sw);
		// embers drift up and cool
		for (let i = 0; i < N; i++) {
			const life = 2.2 + 1.6 * h1(i), ph = (lt * (0.5 + 0.3 * h1(i * 2)) + h1(i * 3) * life) % life, u = ph / life;
			P.set((h1(i * 5) - 0.5) * gen.w * s * 1.3 + Math.sin(lt * 0.8 + i) * 0.2, -2.6 * s + u * 5.2 * s, Z + 0.5 + h1(i * 7) * 2);
			S.setScalar((1 - u) * (0.6 + h1(i * 11)) * ss(lt / 0.6)); Q.setFromEuler(new THREE.Euler(lt * 2 + i, lt * 3, 0)); M.compose(P, Q, S); ember.setMatrixAt(i, M);
		}
		ember.instanceMatrix.needsUpdate = true;
	}
	return { update, root };
}
