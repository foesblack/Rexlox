/**
 * Rexlox in 3D (STYLE_3D.md §2). Front view, colours and proportions follow
 * REXLOX_CHARACTER_BIBLE.md (unit H = head width = 1). Depth, side and back
 * follow the 3D model below, approved by the owner on 5 December 2026 from the
 * 10-second style test.
 *
 * Built facing +z with the feet at y = 0. Total height ≈ 2.95 H.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { box, canvasTex, ease, mat, rbox, roundHead, shell } from './util';

export const REX = {
	skin: 0xf8d038,
	hair: 0x181020,
	strap: 0x183070,
	strapHi: 0x2f4fc0,
	ring: 0x737e84,
	lens: 0x38c8e8,
	hood: 0x2865e8,
	pants: 0x181820,
	shoe: 0xf8f8f8,
	ink: '#0f121c',
};

/** Face state, drawn onto the face decal. Values 0..1 unless noted. */
export type Face = {
	blink: number;
	brow: number; // raise
	browTilt: number; // radians, + = worried
	pupil: number; // pupil size, 0.95 normal, 0.4 scared
	lookX: number; // -1..1
	lookY: number; // -1..1
	mouth: 'smile' | 'flat' | 'o';
	open: number;
	sweat: number; // 0 = none, 0..1 = drop sliding down
};

export const FACE_DEFAULT: Face = { blink: 0, brow: 0, browTilt: 0, pupil: 0.95, lookX: 0, lookY: 0, mouth: 'smile', open: 1, sweat: 0 };

export type Rexlox3D = ReturnType<typeof buildRexlox>;

export function buildRexlox() {
	const skinM = mat(REX.skin, { roughness: 0.45 });
	const hoodM = mat(REX.hood, { roughness: 0.7 });
	const pantsM = mat(REX.pants, { roughness: 0.7 });
	const shoeM = mat(REX.shoe, { roughness: 0.5 });
	const hairM = mat(REX.hair, { roughness: 0.5 });

	const root = new THREE.Group();
	const body = new THREE.Group();
	root.add(body);

	// legs: pivot at the hip, shoe = bottom 0.17 H
	const legs: THREE.Group[] = [];
	for (const s of [-1, 1]) {
		const piv = new THREE.Group();
		piv.position.set(s * 0.26, 0.67, 0);
		body.add(piv);
		const lg = rbox(0.5, 0.5, 0.5, 0.06, pantsM);
		lg.position.y = -0.25;
		piv.add(lg);
		const sh = rbox(0.51, 0.17, 0.54, 0.06, shoeM);
		sh.position.set(0, -0.585, 0.01);
		piv.add(sh);
		legs.push(piv);
	}

	// torso: front decal = collar, drawstrings, kangaroo pocket, white "R"
	const hoodieTex = canvasTex(512, 456, (g, w, h) => {
		g.fillStyle = '#2865e8';
		g.fillRect(0, 0, w, h);
		g.fillStyle = '#1b46b7';
		g.beginPath();
		g.ellipse(w / 2, 0, 120, 34, 0, 0, Math.PI);
		g.fill();
		g.fillStyle = '#1048b0';
		g.beginPath();
		g.moveTo(120, h - 140);
		g.lineTo(w - 120, h - 140);
		g.lineTo(w - 70, h);
		g.lineTo(70, h);
		g.closePath();
		g.fill();
		g.strokeStyle = '#fff';
		g.lineWidth = 9;
		g.lineCap = 'round';
		for (const x of [w / 2 - 70, w / 2 + 70]) {
			g.beginPath();
			g.moveTo(x, 30);
			g.lineTo(x, 150);
			g.stroke();
			g.fillStyle = '#fff';
			g.beginPath();
			g.arc(x, 156, 9, 0, 7);
			g.fill();
		}
		g.font = '700 190px Fredoka, Arial Black, sans-serif';
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.lineWidth = 16;
		g.strokeStyle = REX.ink;
		g.lineJoin = 'round';
		g.strokeText('R', w / 2, 200);
		g.fillStyle = '#fff';
		g.fillText('R', w / 2, 200);
	});
	const torsoMats = [hoodM, hoodM, hoodM, hoodM, mat(0xffffff, { map: hoodieTex, roughness: 0.7 }), hoodM];
	const torso = new THREE.Mesh(new RoundedBoxGeometry(1.04, 0.93, 0.52, 3, 0.07), torsoMats);
	torso.castShadow = torso.receiveShadow = true;
	torso.position.y = 1.135;
	body.add(torso);
	const buckle = box(0.1, 0.12, 0.02, mat(0x949199, { metalness: 0.5, roughness: 0.4 }));
	buckle.position.set(0, 0.64, 0.255);
	body.add(buckle);

	// arms: pivot at the shoulder, yellow block hand at the end
	const arms: THREE.Group[] = [];
	for (const s of [-1, 1]) {
		const piv = new THREE.Group();
		piv.position.set(s * 0.745, 1.48, 0);
		body.add(piv);
		const a = rbox(0.44, 0.69, 0.44, 0.06, hoodM);
		a.position.y = -0.105;
		piv.add(a);
		const hnd = rbox(0.43, 0.3, 0.43, 0.08, skinM);
		hnd.position.y = -0.595;
		piv.add(hnd);
		arms.push(piv);
	}

	// head: classic Roblox cylinder (owner decision 2026-12-06), spiky black hair, goggles on the forehead
	const head = new THREE.Group();
	head.position.y = 1.6;
	body.add(head);
	head.add(roundHead(0.5, 0.95, 0.16, skinM));
	const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.535, 0.535, 0.3, 40), hairM);
	cap.castShadow = true;
	cap.position.y = 0.87;
	head.add(cap);
	// hair covers the sides and the whole back of the head (bible §0.1: back view)
	for (const sgn of [-1, 1]) {
		const sd = shell(0.54, 0.32, sgn * Math.PI / 2 - 0.85, 1.7, hairM);
		sd.position.y = 0.7;
		head.add(sd);
	}
	const backHair = shell(0.545, 0.62, Math.PI / 2, Math.PI, hairM);
	backHair.position.y = 0.6;
	head.add(backHair);
	for (let i = 0; i < 6; i++) {
		// spiky tips hanging down at the back
		const a = Math.PI / 2 + 0.3 + (i / 5) * (Math.PI - 0.6);
		const c = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), hairM);
		c.position.set(Math.sin(a) * 0.52, 0.2, Math.cos(a) * 0.52);
		c.rotation.set(Math.PI + Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3);
		c.castShadow = true;
		head.add(c);
	}
	// spikes: three rows, the middle ones tallest (bible §1 "Rambut")
	for (const [row, z, hs] of [
		[0, 0.3, 1],
		[1, 0, 1.1],
		[2, -0.3, 0.9],
	]) {
		for (let i = 0; i < 5; i++) {
			const x = -0.4 + i * 0.2 + (row % 2) * 0.1 - 0.05;
			if (x > 0.45) continue;
			const hgt = (0.32 + (1 - Math.abs(x) * 1.6) * 0.28) * hs;
			const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, hgt, 6), hairM);
			c.castShadow = true;
			c.position.set(x, 0.98 + hgt / 2 - 0.04, z);
			c.rotation.set(z * 0.5, 0, -x * 0.7);
			head.add(c);
		}
	}
	// goggle strap goes all the way round the head (bible §0.1)
	const band = shell(0.56, 0.13, 0, Math.PI * 2, mat(REX.strap, { roughness: 0.6 }));
	band.position.y = 0.75;
	head.add(band);
	for (const a of [-1.0, 0, 1.0]) {
		const seg = box(0.1, 0.14, 0.03, mat(REX.strapHi));
		seg.position.set(Math.sin(a) * 0.572, 0.75, Math.cos(a) * 0.572);
		seg.rotation.y = a;
		head.add(seg);
	}
	for (const x of [-0.23, 0.23]) {
		const a = Math.asin(x / 0.57);
		const zc = Math.cos(a) * 0.57;
		const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.07, 28), mat(REX.ring, { metalness: 0.6, roughness: 0.35 }));
		ring.rotation.set(Math.PI / 2, 0, 0);
		const g = new THREE.Group();
		g.position.set(x, 0.76, zc);
		g.rotation.y = a;
		g.add(ring);
		head.add(g);
		const lens = new THREE.Mesh(
			new THREE.CylinderGeometry(0.12, 0.12, 0.075, 28),
			new THREE.MeshPhysicalMaterial({ color: REX.lens, roughness: 0.08, metalness: 0.1, clearcoat: 1, emissive: 0x0a3a48, emissiveIntensity: 0.6 }),
		);
		lens.rotation.x = Math.PI / 2;
		lens.position.z = 0.01;
		g.add(lens);
		const hl = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
		hl.position.set(0.05, 0.04, 0.05);
		g.add(hl);
	}
	// hood resting on the back of the hoodie (bible §0.1)
	const hood = rbox(0.78, 0.34, 0.22, 0.1, hoodM);
	hood.position.set(0, 1.5, -0.33);
	hood.rotation.x = 0.25;
	body.add(hood);

	// face decal, redrawn only when the expression changes
	const faceC = document.createElement('canvas');
	faceC.width = 512;
	faceC.height = 360;
	const faceTex = new THREE.CanvasTexture(faceC);
	faceTex.colorSpace = THREE.SRGBColorSpace;
	faceTex.anisotropy = 8;
	const face = new THREE.Mesh(
		new THREE.CylinderGeometry(0.503, 0.503, 0.605, 32, 1, true, -0.86 / 0.503 / 2, 0.86 / 0.503),
		new THREE.MeshStandardMaterial({
			map: faceTex,
			emissiveMap: faceTex,
			emissive: 0x0a0a0a,
			transparent: true,
			roughness: 0.45,
			polygonOffset: true,
			polygonOffsetFactor: -2,
		}),
	);
	face.position.set(0, 0.36, 0);
	face.userData.face = true;
	head.add(face);
	let lastFace = '';
	const setFace = (e: Face) => {
		const key = JSON.stringify(e);
		if (key === lastFace) return;
		lastFace = key;
		const g = faceC.getContext('2d')!;
		const w = 512;
		g.clearRect(0, 0, w, 360);
		for (const s of [-1, 1]) {
			const cx = w / 2 + s * 108;
			const cy = 150;
			const rx = 62;
			const ry = 76 * (1 - e.blink);
			g.save();
			g.translate(cx, 52 - e.brow * 18);
			g.rotate(s * e.browTilt);
			g.fillStyle = REX.ink;
			g.beginPath();
			g.roundRect(-62, -10, 124, 20, 10);
			g.fill();
			g.restore();
			if (ry < 6) {
				g.strokeStyle = REX.ink;
				g.lineWidth = 10;
				g.lineCap = 'round';
				g.beginPath();
				g.moveTo(cx - rx, cy);
				g.lineTo(cx + rx, cy);
				g.stroke();
				continue;
			}
			g.fillStyle = '#fff';
			g.strokeStyle = REX.ink;
			g.lineWidth = 9;
			g.beginPath();
			g.ellipse(cx, cy, rx, ry, 0, 0, 7);
			g.fill();
			g.stroke();
			g.save();
			g.beginPath();
			g.ellipse(cx, cy, rx - 4, ry - 4, 0, 0, 7);
			g.clip();
			const pr = 46 * e.pupil;
			const px = cx + e.lookX * (rx - pr - 6);
			const py = cy - e.lookY * (ry - pr - 6); // +lookY = up (canvas y points down)
			g.fillStyle = REX.ink;
			g.beginPath();
			g.arc(px, py, pr, 0, 7);
			g.fill();
			g.fillStyle = '#fff';
			g.beginPath();
			g.arc(px + pr * 0.38, py - pr * 0.4, Math.max(5, pr * 0.24), 0, 7);
			g.fill();
			g.restore();
		}
		g.strokeStyle = REX.ink;
		g.fillStyle = '#3a1424';
		g.lineWidth = 9;
		g.lineCap = 'round';
		if (e.mouth === 'smile') {
			g.beginPath();
			g.arc(w / 2, 238, 52, 0.25 * Math.PI, 0.75 * Math.PI);
			g.stroke();
		} else if (e.mouth === 'flat') {
			g.beginPath();
			g.moveTo(w / 2 - 34, 290);
			g.quadraticCurveTo(w / 2, 284, w / 2 + 34, 290);
			g.stroke();
		} else {
			g.beginPath();
			g.ellipse(w / 2, 292, 24, 30 * e.open, 0, 0, 7);
			g.fill();
			g.stroke();
		}
		if (e.sweat > 0) {
			const sy = 40 + e.sweat * 60;
			g.fillStyle = '#9be3f7';
			g.strokeStyle = '#2a6f8a';
			g.lineWidth = 5;
			g.beginPath();
			g.moveTo(w - 30, sy - 34);
			g.quadraticCurveTo(w - 6, sy, w - 30, sy + 12);
			g.quadraticCurveTo(w - 54, sy, w - 30, sy - 34);
			g.fill();
			g.stroke();
		}
		faceTex.needsUpdate = true;
	};
	setFace(FACE_DEFAULT);

	/**
	 * R6 walk cycle. `t` in seconds, `amount` 0..1 (0 = standing still).
	 * `freeze` 0..1 stiffens the arms (fear). No fast jitter (CLAUDE.md "Gerakan").
	 */
	const walk = (t: number, amount: number, freeze = 0) => {
		const ph = t * 2 * Math.PI * 1.45;
		body.position.y = Math.abs(Math.sin(ph)) * 0.06 * amount;
		legs[0].rotation.x = Math.sin(ph) * 0.55 * amount;
		legs[1].rotation.x = -Math.sin(ph) * 0.55 * amount;
		arms[0].rotation.x = -Math.sin(ph) * 0.5 * amount;
		arms[1].rotation.x = Math.sin(ph) * 0.5 * amount;
		head.rotation.z = Math.sin(ph) * 0.025 * amount;
		const k = ease(freeze);
		arms[0].rotation.z = -0.08 * k;
		arms[1].rotation.z = 0.08 * k;
	};

	return { root, body, head, legs, arms, setFace, walk };
}
