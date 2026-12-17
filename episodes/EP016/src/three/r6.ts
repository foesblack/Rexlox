/**
 * Generic R6 character in the 3D style (STYLE_3D.md, REXLOX_CHARACTER_BIBLE.md §9,
 * CHARACTER_SYSTEM.md). One body for everyone; only the spec changes.
 * Rexlox is built by rexlox3d.ts (owner-approved model) and gets the same
 * extras (number decal on the hand, talking mouth) through `extendRexlox`.
 *
 * Unit H = head width = 1. Faces +z, feet at y = 0.
 * Family designs: characters/AYAH.md, IBU.md, IBU_GURU.md (front view, palette,
 * proportions). Depth and back follow the Rexlox 3D model (bible §9).
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { box, canvasTex, ease, mat, rbox, roundHead, shell } from './util';

export type Face = {
	blink: number;
	brow: number;
	browTilt: number; // + worried / sad, - angry
	pupil: number;
	lookX: number;
	lookY: number;
	mouth: 'smile' | 'flat' | 'o' | 'grin' | 'frown' | 'yell';
	open: number; // 0..1 (talking amount for o / yell / grin)
	eyes: 'open' | 'smile';
	sweat: number;
};
export const FACE: Face = { blink: 0, brow: 0, browTilt: 0, pupil: 0.95, lookX: 0, lookY: 0, mouth: 'smile', open: 0.6, eyes: 'open', sweat: 0 };

export type Spec = {
	skin: number;
	top: number;
	topTex?: (g: CanvasRenderingContext2D, w: number, h: number) => void;
	sleeve: number; // 0..1 of arm length covered by the top
	sleeveColor?: number;
	pants: number;
	/** top/bottom: radius factors of the 4-sided skirt (× torso width). Default 0.62 / 0.74. */
	skirt?: { color: number; cover: number; top?: number; bottom?: number };
	shoes: number;
	apron?: { color: number; pocket: number };
	hair: 'ayah' | 'ibu' | 'guru' | 'short' | 'kid' | 'nenek' | 'peci' | 'long' | 'bacon' | 'pony' | 'cap' | 'bald' | 'pigtails';
	/** rosy cheeks (cute characters) */
	blush?: boolean;
	/** ribbon colour for 'pigtails' */
	bow?: number;
	/** baseball cap colour (hair 'cap') */
	capColor?: number;
	/** 'classic' = the plain default-avatar face: two small oval eyes and a thin smile (crowd variety) */
	faceStyle?: 'cartoon' | 'classic';
	hairColor: number;
	glasses?: number;
	beard?: boolean;
	lashes?: boolean;
	brow?: string;
	tie?: number; // school tie
	/** head shape: 'cyl' = classic Roblox (default), 'box' = blocky (variety for NPCs) */
	head?: 'cyl' | 'box';
	scale?: { torsoW?: number; torsoH?: number; legH?: number; armH?: number; armW?: number };
};

const INK = '#0f121c';
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');

/** Glowing step counter on the back of the right hand ("1.000.000"). */
export function numberDecal(size = 0.36) {
	const c = document.createElement('canvas');
	c.width = 512;
	c.height = 256;
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size / 2), m);
	let last = '';
	const set = (n: number, color = '#5ff0ff', glow = 1) => {
		const s = Math.max(0, Math.round(n)).toLocaleString('de-DE');
		const key = s + color + glow.toFixed(2);
		if (key === last) return;
		last = key;
		const g = c.getContext('2d')!;
		g.clearRect(0, 0, 512, 256);
		const fs = s.length > 7 ? 118 : s.length > 4 ? 150 : 190;
		g.font = `700 ${fs}px Fredoka, Arial Black, sans-serif`;
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.shadowColor = color;
		g.shadowBlur = 40 * glow;
		g.fillStyle = color;
		g.fillText(s, 256, 134);
		g.shadowBlur = 12 * glow;
		g.fillStyle = '#ffffff';
		g.globalAlpha = 0.85;
		g.fillText(s, 256, 134);
		g.globalAlpha = 1;
		tex.needsUpdate = true;
	};
	set(1000000);
	return { mesh, set };
}

/** Face decal shared by every character (Rexlox Style Pass v2 eyes). */
export function makeFace(spec: { lashes?: boolean; brow?: string; beard?: boolean; skin?: number; curved?: number; size?: number; classic?: boolean; blush?: boolean }) {
	const K = spec.size ?? 1;
	const faceC = document.createElement('canvas');
	faceC.width = 512;
	faceC.height = 360;
	const faceTex = new THREE.CanvasTexture(faceC);
	faceTex.colorSpace = THREE.SRGBColorSpace;
	faceTex.anisotropy = 8;
	// curved = radius of the cylinder head: the decal wraps the head (no floating plane)
	const geo = spec.curved
		? new THREE.CylinderGeometry(spec.curved, spec.curved, 0.605 * K, 32, 1, true, (-0.86 * K) / spec.curved / 2, (0.86 * K) / spec.curved)
		: new THREE.PlaneGeometry(0.86 * K, 0.605 * K);
	const mesh = new THREE.Mesh(
		geo,
		new THREE.MeshStandardMaterial({ map: faceTex, emissiveMap: faceTex, emissive: 0x0a0a0a, transparent: true, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 }),
	);
	mesh.userData.face = true;
	let lastFace = '';
	const set = (e: Face) => {
		const key = JSON.stringify(e);
		if (key === lastFace) return;
		lastFace = key;
		const g = faceC.getContext('2d')!;
		const w = 512;
		g.clearRect(0, 0, w, 360);
		if (spec.beard) {
			g.fillStyle = 'rgba(184,134,15,.8)';
			for (let i = 0; i < 40; i++) {
				const a = (i / 40) * Math.PI;
				const r = 150 + (i % 3) * 14;
				g.beginPath();
				g.arc(w / 2 + Math.cos(a) * r * 1.25, 200 + Math.sin(a) * r * 0.85, 4.5, 0, 7);
				g.fill();
			}
		}
		if (spec.classic) {
			// default-avatar face: small solid oval eyes, thin brows only when the mood needs them
			for (const s of [-1, 1]) {
				const cx = w / 2 + s * 70 + e.lookX * 10;
				const cy = 150 - e.lookY * 12;
				g.fillStyle = INK;
				g.strokeStyle = INK;
				g.lineCap = 'round';
				if (Math.abs(e.browTilt) > 0.12 || e.brow > 0.2) {
					g.save();
					g.translate(cx, 92 - e.brow * 14);
					g.rotate(s * e.browTilt);
					g.lineWidth = 9;
					g.beginPath();
					g.moveTo(-30, 0);
					g.lineTo(30, 0);
					g.stroke();
					g.restore();
				}
				if (e.eyes === 'smile') {
					g.lineWidth = 10;
					g.beginPath();
					g.arc(cx, cy + 14, 26, 1.15 * Math.PI, 1.85 * Math.PI);
					g.stroke();
					continue;
				}
				const ry = 34 * (1 - e.blink);
				if (ry < 5) {
					g.lineWidth = 9;
					g.beginPath();
					g.moveTo(cx - 20, cy);
					g.lineTo(cx + 20, cy);
					g.stroke();
					continue;
				}
				g.beginPath();
				g.ellipse(cx, cy, 19, ry, 0, 0, 7);
				g.fill();
			}
		}
		for (const s of spec.classic ? [] : [-1, 1]) {
			const cx = w / 2 + s * 108;
			const cy = 150;
			const rx = 62;
			const ry = 76 * (1 - e.blink);
			g.save();
			g.translate(cx, 52 - e.brow * 18);
			g.rotate(s * e.browTilt);
			g.fillStyle = spec.brow ?? INK;
			g.beginPath();
			g.roundRect(-62, -10, 124, 20, 10);
			g.fill();
			g.restore();
			g.strokeStyle = INK;
			g.lineCap = 'round';
			if (e.eyes === 'smile') {
				g.lineWidth = 11;
				g.beginPath();
				g.arc(cx, cy + 22, 46, 1.15 * Math.PI, 1.85 * Math.PI);
				g.stroke();
				if (spec.lashes) {
					g.lineWidth = 7;
					g.beginPath();
					g.moveTo(cx + s * 44, cy + 6);
					g.lineTo(cx + s * 66, cy - 6);
					g.stroke();
				}
				continue;
			}
			if (ry < 6) {
				g.lineWidth = 10;
				g.beginPath();
				g.moveTo(cx - rx, cy);
				g.lineTo(cx + rx, cy);
				g.stroke();
				continue;
			}
			g.fillStyle = '#fff';
			g.lineWidth = 9;
			g.beginPath();
			g.ellipse(cx, cy, rx, ry, 0, 0, 7);
			g.fill();
			g.stroke();
			if (spec.lashes) {
				g.lineWidth = 7;
				g.beginPath();
				g.moveTo(cx + s * rx * 0.86, cy - ry * 0.5);
				g.lineTo(cx + s * (rx + 18), cy - ry * 0.78);
				g.stroke();
			}
			g.save();
			g.beginPath();
			g.ellipse(cx, cy, rx - 4, ry - 4, 0, 0, 7);
			g.clip();
			const pr = 46 * e.pupil;
			const px = cx + e.lookX * (rx - pr - 6);
			const py = cy - e.lookY * (ry - pr - 6); // +lookY = up (canvas y points down)
			g.fillStyle = INK;
			g.beginPath();
			g.arc(px, py, pr, 0, 7);
			g.fill();
			g.fillStyle = '#fff';
			g.beginPath();
			g.arc(px + pr * 0.38, py - pr * 0.4, Math.max(5, pr * 0.24), 0, 7);
			g.fill();
			g.restore();
		}
		g.strokeStyle = INK;
		g.fillStyle = '#3a1424';
		g.lineWidth = 9;
		g.lineCap = 'round';
		g.lineJoin = 'round';
		const op = Math.max(0, Math.min(1, e.open));
		if (e.mouth === 'smile') {
			g.beginPath();
			g.arc(w / 2, 238, 52, 0.25 * Math.PI, 0.75 * Math.PI);
			g.stroke();
		} else if (e.mouth === 'flat') {
			g.beginPath();
			g.moveTo(w / 2 - 34, 290);
			g.quadraticCurveTo(w / 2, 284, w / 2 + 34, 290);
			g.stroke();
		} else if (e.mouth === 'frown') {
			g.beginPath();
			g.arc(w / 2, 330, 46, 1.25 * Math.PI, 1.75 * Math.PI);
			g.stroke();
		} else if (e.mouth === 'grin') {
			// wide open smile with upper teeth and tongue (Ayah's happy face)
			const hh = 20 + 50 * op;
			g.beginPath();
			g.moveTo(w / 2 - 70, 262);
			g.lineTo(w / 2 + 70, 262);
			g.quadraticCurveTo(w / 2 + 64, 262 + hh * 1.3, w / 2, 262 + hh * 1.3);
			g.quadraticCurveTo(w / 2 - 64, 262 + hh * 1.3, w / 2 - 70, 262);
			g.closePath();
			g.fill();
			g.save();
			g.clip();
			g.fillStyle = '#fff';
			g.fillRect(w / 2 - 70, 258, 140, 18);
			g.fillStyle = '#e8687a';
			g.beginPath();
			g.ellipse(w / 2, 262 + hh * 1.3, 40, 22, 0, 0, 7);
			g.fill();
			g.restore();
			g.stroke();
		} else {
			const big = e.mouth === 'yell';
			const rw = big ? 40 + 6 * op : 22 + 6 * op;
			const rh = (big ? 26 + 30 * op : 8 + 26 * op);
			g.beginPath();
			g.ellipse(w / 2, 292, rw, rh, 0, 0, 7);
			g.fill();
			g.stroke();
		}
		if (spec.blush) {
			g.fillStyle = 'rgba(255,120,150,.45)';
			for (const s of [-1, 1]) {
				g.beginPath();
				g.ellipse(w / 2 + s * 150, 232, 42, 24, 0, 0, 7);
				g.fill();
			}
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
	return { mesh, set };
}

export type Actor = {
	root: THREE.Group;
	body: THREE.Group;
	head: THREE.Group;
	torso: THREE.Object3D;
	legs: THREE.Group[];
	arms: THREE.Group[];
	hip: number; // leg pivot height
	shoulder: number;
	headY: number;
	setFace: (f: Face) => void;
	num: ReturnType<typeof numberDecal>;
	numHand: THREE.Object3D; // the right hand (decal holder)
	skirt?: THREE.Mesh;
};

export function buildR6(spec: Spec): Actor {
	const sc = { torsoW: 1, torsoH: 1, legH: 1, armH: 1, armW: 1, ...spec.scale };
	const skinM = mat(spec.skin, { roughness: 0.45 });
	const topM = mat(spec.top, { roughness: 0.7 });
	const sleeveM = mat(spec.sleeveColor ?? spec.top, { roughness: 0.7 });
	const pantsM = mat(spec.pants, { roughness: 0.7 });
	const shoeM = mat(spec.shoes, { roughness: 0.5 });
	const hairM = mat(spec.hairColor, { roughness: 0.5 });

	const legH = 0.67 * sc.legH;
	const tw = 1.04 * sc.torsoW;
	const th = 0.93 * sc.torsoH;
	const root = new THREE.Group();
	const body = new THREE.Group();
	root.add(body);

	const legs: THREE.Group[] = [];
	const lw = tw / 2 - 0.02;
	for (const s of [-1, 1]) {
		const piv = new THREE.Group();
		piv.position.set(s * tw * 0.25, legH, 0);
		body.add(piv);
		const shoeH = 0.17;
		const cover = spec.skirt ? spec.skirt.cover : 0;
		const upper = legH - shoeH;
		const lg = rbox(lw, upper, 0.5, 0.06, spec.skirt ? skinM : pantsM);
		lg.position.y = -upper / 2;
		piv.add(lg);
		if (cover > 0) {
			/* skin under the skirt is hidden by the skirt itself */
		}
		const sh = rbox(lw + 0.01, shoeH, 0.54, 0.06, shoeM);
		sh.position.set(0, -legH + shoeH / 2, 0.01);
		piv.add(sh);
		legs.push(piv);
	}

	const torsoY = legH + th / 2;
	let torsoFront: THREE.Material = topM;
	if (spec.topTex) {
		torsoFront = mat(0xffffff, { map: canvasTex(512, Math.round(512 * (th / tw)), spec.topTex), roughness: 0.7 });
	}
	const torso = new THREE.Mesh(new RoundedBoxGeometry(tw, th, 0.52, 3, 0.07), [topM, topM, topM, topM, torsoFront, topM]);
	torso.castShadow = torso.receiveShadow = true;
	torso.position.y = torsoY;
	body.add(torso);

	let skirt: THREE.Mesh | undefined;
	if (spec.skirt) {
		const skGeo = new THREE.CylinderGeometry(tw * (spec.skirt.top ?? 0.62), tw * (spec.skirt.bottom ?? 0.74), legH * spec.skirt.cover + 0.06, 4, 1);
		// turn the 4-sided cylinder into an axis-aligned square in the geometry itself, then flatten its depth;
		// rotating the mesh after a non-uniform scale skewed the skirt into a leaning parallelogram
		skGeo.rotateY(Math.PI / 4);
		const sk = new THREE.Mesh(skGeo, mat(spec.skirt.color, { roughness: 0.7 }));
		sk.scale.set(1, 1, 0.52 / tw + 0.08);
		sk.position.y = legH - (legH * spec.skirt.cover) / 2 + 0.03;
		sk.castShadow = true;
		sk.userData.y = sk.position.y;
		sk.userData.h = legH * spec.skirt.cover + 0.06;
		body.add(sk);
		skirt = sk;
	}
	if (spec.apron) {
		// bib + straps are drawn on the torso texture (apronTex); lower part covers ±45% of the legs
		const am = mat(spec.apron.color, { roughness: 0.7 });
		const lowH = legH * 0.45 + 0.12;
		const low = rbox(tw * 0.9, lowH, 0.06, 0.03, am);
		low.position.set(0, legH + 0.1 - lowH / 2, 0.285);
		body.add(low);
		const pk = rbox(tw * 0.36, 0.2, 0.03, 0.02, mat(spec.apron.pocket));
		pk.position.set(0, legH - 0.04, 0.32);
		body.add(pk);
	}
	if (spec.tie) {
		const tm = mat(spec.tie);
		const k = box(0.1, 0.08, 0.03, tm);
		k.position.set(0, legH + th - 0.08, 0.27);
		body.add(k);
		const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.03, 0.36, 4), tm);
		t2.scale.z = 0.25;
		t2.rotation.y = Math.PI / 4;
		t2.position.set(0, legH + th - 0.3, 0.27);
		body.add(t2);
	}

	const arms: THREE.Group[] = [];
	const armL = 0.99 * sc.armH;
	const aw = 0.44 * sc.armW;
	const shoulder = legH + th - 0.12;
	const num = numberDecal(aw * 0.95);
	for (const s of [-1, 1]) {
		const piv = new THREE.Group();
		piv.position.set(s * (tw / 2 + aw / 2 + 0.005), shoulder, 0);
		body.add(piv);
		const cloth = Math.max(0.12, armL * spec.sleeve);
		const top = 0.12;
		const a = rbox(aw, cloth, aw, 0.06, sleeveM);
		a.position.y = top - cloth / 2;
		piv.add(a);
		const skinLen = armL - cloth;
		if (skinLen > 0.02) {
			const hnd = rbox(aw - 0.01, skinLen, aw - 0.01, 0.08, skinM);
			hnd.position.y = top - cloth - skinLen / 2;
			piv.add(hnd);
		}
		arms.push(piv);
	}
	// decal on the outer face of the right hand, near the end of the arm
	const handEnd = new THREE.Object3D();
	arms[1].add(handEnd);
	handEnd.position.set(aw / 2 + 0.006, 0.12 - armL + 0.2, 0);
	handEnd.rotation.y = Math.PI / 2;
	handEnd.add(num.mesh);
	num.mesh.visible = false;

	const head = new THREE.Group();
	const headY = legH + th;
	head.position.y = headY;
	body.add(head);
	const cyl = (spec.head ?? 'cyl') === 'cyl';
	if (cyl) head.add(roundHead(0.5, 0.95, 0.16, skinM));
	else {
		const hb = rbox(1.0, 0.95, 0.92, 0.2, skinM);
		hb.position.y = 0.475;
		head.add(hb);
	}
	const face = makeFace({ lashes: spec.lashes, brow: spec.brow, beard: spec.beard, curved: cyl ? 0.503 : undefined, classic: spec.faceStyle === 'classic', blush: spec.blush });
	face.mesh.position.set(0, 0.36, cyl ? 0 : 0.462);
	head.add(face.mesh);
	buildHair(head, spec, hairM, cyl);
	if (spec.glasses !== undefined) {
		const gm = mat(spec.glasses, { roughness: 0.4 });
		for (const s of [-1, 1]) {
			const cx = s * 0.211;
			const parts: [number, number, number, number][] = [
				[cx, 0.53, 0.3, 0.045],
				[cx, 0.24, 0.3, 0.04],
				[cx - 0.15, 0.385, 0.04, 0.33],
				[cx + 0.15, 0.385, 0.04, 0.33],
			];
			for (const [x, y, w, h] of parts) {
				const p = box(w, h, 0.03, gm);
				p.castShadow = false;
				p.position.set(x, y, cyl ? Math.sqrt(0.25 - x * x) + 0.025 : 0.48);
				if (cyl) p.rotation.y = Math.asin(x / 0.5);
				head.add(p);
			}
			const arm = box(0.03, 0.04, 0.5, gm);
			arm.position.set(s * 0.5, 0.5, 0.22);
			head.add(arm);
		}
		const bridge = box(0.12, 0.035, 0.03, gm);
		bridge.position.set(0, 0.45, cyl ? 0.525 : 0.48);
		head.add(bridge);
	}
	face.set(FACE);
	return { root, body, head, torso, legs, arms, hip: legH, shoulder, headY, setFace: face.set, num, numHand: handEnd, skirt };
}

function buildHair(head: THREE.Group, spec: Spec, hairM: THREE.Material, cyl = false) {
	const add = (m: THREE.Mesh, x: number, y: number, z: number) => {
		m.position.set(x, y, z);
		head.add(m);
		return m;
	};
	// on a cylinder head, wide caps become round discs and back plates become curved shells
	const rb = (w: number, h: number, d: number, r: number, m: THREE.Material, z = 0) => {
		if (cyl && w >= 1.0 && d >= 0.9) {
			// rounded dome cap (not a flat drum); centred like the box it replaces
			const c = roundHead(0.535 + (w - 1.06) / 2, h + 0.08, Math.min(0.14, (h + 0.08) / 2 - 0.01), m);
			c.geometry.translate(0, -(h + 0.08) / 2 + 0.04, 0);
			return c;
		}
		if (cyl && w >= 1.0 && d <= 0.2 && z < -0.3) return shell(0.535, h, Math.PI / 2, Math.PI, m);
		return rbox(w, h, d, r, m);
	};
	const capTop = () => addR([1.06, 0.26, 0.98, 0.1, hairM], 0, 0.86, 0);
	const addR = (a: [number, number, number, number, THREE.Material], x: number, y: number, z: number) => {
		const [w, h, d, r, m] = a;
		const isShell = cyl && w >= 1.0 && d <= 0.2 && z < -0.3;
		const isCap = cyl && w >= 1.0 && d >= 0.9;
		if (cyl && w <= 0.14 && Math.abs(x) >= 0.45) {
			// side locks follow the round head
			const len = d / 0.54;
			return add(shell(0.545, h, Math.atan2(x, z) - len / 2, len, m), 0, y, 0);
		}
		return add(rb(w, h, d, r, m, z), isShell || isCap ? 0 : x, y, isShell || isCap ? 0 : z);
	};
	switch (spec.hair) {
		case 'ayah': {
			// short, neat, swept to the right of the picture
			capTop();
			addR([1.06, 0.2, 0.98, 0.08, hairM], 0, 0.74, -0.01);
			const sweep = addR([0.7, 0.16, 0.2, 0.06, hairM], 0.16, 0.8, 0.43);
			sweep.rotation.z = -0.12;
			for (const s of [-1, 1]) addR([0.1, 0.36, 0.8, 0.04, hairM], s * 0.5, 0.62, -0.06);
			addR([1.04, 0.5, 0.12, 0.05, hairM], 0, 0.62, -0.45);
			break;
		}
		case 'short':
		case 'kid': {
			capTop();
			addR([1.04, 0.14, 0.98, 0.06, hairM], 0, 0.76, -0.01);
			for (const s of [-1, 1]) addR([0.1, 0.3, 0.7, 0.04, hairM], s * 0.5, 0.62, -0.1);
			addR([1.04, 0.45, 0.12, 0.05, hairM], 0, 0.6, -0.45);
			if (spec.hair === 'kid') {
				const f = addR([0.5, 0.14, 0.16, 0.05, hairM], -0.18, 0.74, 0.44);
				f.rotation.z = 0.15;
			}
			break;
		}
		case 'ibu':
		case 'guru':
		case 'nenek':
		case 'long': {
			capTop();
			addR([1.08, 0.16, 1.0, 0.07, hairM], 0, 0.76, 0);
			// side-swept fringe
			const fr = addR([0.66, 0.15, 0.16, 0.06, hairM], -0.12, 0.72, 0.45);
			fr.rotation.z = 0.18;
			// side locks down to mouth level, framing the face
			for (const s of [-1, 1]) addR([0.13, 0.6, 0.3, 0.05, hairM], s * 0.5, 0.48, 0.3);
			for (const s of [-1, 1]) addR([0.12, 0.55, 0.62, 0.05, hairM], s * 0.5, 0.56, -0.14);
			addR([1.06, 0.6, 0.12, 0.05, hairM], 0, 0.55, -0.46);
			if (spec.hair === 'ibu' || spec.hair === 'long') {
				// long back hair behind the shoulders
				addR([1.0, 0.85, 0.14, 0.06, hairM], 0, 0.2, -0.5);
			}
			if (spec.hair !== 'long') {
				const bun = new THREE.Mesh(new THREE.SphereGeometry(spec.hair === 'guru' ? 0.185 : 0.175, 20, 14), hairM);
				bun.castShadow = true;
				// Nenek's bun sits in the middle of the crown (NENEK.md §1); Ibu/Guru slightly to the right
				add(bun, spec.hair === 'nenek' ? 0 : 0.08, 1.12, -0.05);
				if (spec.hair === 'guru') {
					const tie = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 20), mat(0xf06bb4));
					tie.rotation.x = Math.PI / 2;
					add(tie, 0.08, 1.0, -0.05);
				}
			}
			break;
		}
		case 'bacon': {
			// the classic starter "bacon" hair: chunky side-swept fringe and wavy top locks
			capTop();
			addR([1.06, 0.18, 0.98, 0.07, hairM], 0, 0.76, -0.01);
			for (const s of [-1, 1]) addR([0.11, 0.34, 0.72, 0.04, hairM], s * 0.5, 0.62, -0.1);
			addR([1.04, 0.5, 0.12, 0.05, hairM], 0, 0.6, -0.45);
			const locks: [number, number, number, number][] = [
				[-0.26, 0.8, 0.42, 0.32], [0.04, 0.78, 0.44, 0.2], [0.3, 0.76, 0.42, 0.05],
			];
			for (const [x, y, z, rz] of locks) {
				const l = addR([0.36, 0.22, 0.2, 0.07, hairM], x, y, z);
				l.rotation.z = rz;
				l.rotation.x = -0.25;
			}
			for (const [x, z, rz] of [[-0.22, 0.12, 0.35], [0.12, -0.08, -0.25], [0.3, 0.2, -0.45]] as [number, number, number][]) {
				const tuft = addR([0.34, 0.16, 0.42, 0.07, hairM], x, 1.03, z);
				tuft.rotation.z = rz;
			}
			break;
		}
		case 'pony': {
			capTop();
			addR([1.08, 0.16, 1.0, 0.07, hairM], 0, 0.76, 0);
			const fr = addR([0.7, 0.18, 0.16, 0.06, hairM], 0.1, 0.74, 0.45);
			fr.rotation.z = -0.2;
			for (const s of [-1, 1]) addR([0.12, 0.5, 0.62, 0.05, hairM], s * 0.5, 0.58, -0.12);
			addR([1.06, 0.6, 0.12, 0.05, hairM], 0, 0.55, -0.46);
			const pt = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.5, 6, 12), hairM);
			pt.castShadow = true;
			add(pt, 0, 0.62, -0.66).rotation.x = 0.35;
			const band = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 8, 16), mat(0x2a2a30));
			add(band, 0, 0.92, -0.58).rotation.x = Math.PI / 2 + 0.35;
			break;
		}
		case 'cap': {
			const cm = mat(spec.capColor ?? 0xd8332f, { roughness: 0.6 });
			for (const s of [-1, 1]) addR([0.1, 0.3, 0.7, 0.04, hairM], s * 0.5, 0.62, -0.1);
			addR([1.04, 0.45, 0.12, 0.05, hairM], 0, 0.6, -0.45);
			const crown = addR([1.08, 0.3, 1.0, 0.1, cm], 0, 0.9, 0);
			crown.castShadow = true;
			const brim = add(rbox(0.86, 0.06, 0.42, 0.03, cm), 0, 0.8, 0.62);
			brim.rotation.x = 0.08;
			const btn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), cm);
			add(btn, 0, 1.12, 0);
			break;
		}
		case 'bald':
			break;
		case 'pigtails': {
			// two side pigtails with ribbons, soft fringe (cute girl)
			capTop();
			addR([1.08, 0.16, 1.0, 0.07, hairM], 0, 0.76, 0);
			const fr = addR([0.86, 0.17, 0.16, 0.07, hairM], 0, 0.75, 0.45);
			fr.rotation.z = 0.04;
			for (const s of [-1, 1]) addR([0.12, 0.42, 0.62, 0.05, hairM], s * 0.5, 0.6, -0.1);
			addR([1.06, 0.55, 0.12, 0.05, hairM], 0, 0.58, -0.46);
			const bm = mat(spec.bow ?? 0xff6fae, { roughness: 0.5 });
			for (const s of [-1, 1]) {
				const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.42, 6, 12), hairM);
				tail.castShadow = true;
				add(tail, s * 0.66, 0.5, -0.08).rotation.z = s * 0.35;
				for (const k of [-1, 1]) {
					const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), bm);
					lobe.scale.set(1.3, 0.8, 0.6);
					add(lobe, s * 0.6 + k * 0.12, 0.86, -0.05);
				}
				const knot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), bm);
				add(knot, s * 0.6, 0.86, -0.02);
			}
			break;
		}
		case 'peci': {
			const pm = mat(0x1a1a20, { roughness: 0.8 });
			const p = add(cyl ? new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.53, 0.3, 40), pm) : rbox(1.04, 0.3, 0.96, 0.04, pm), 0, 0.98, 0);
			p.castShadow = true;
			addR([1.04, 0.12, 0.96, 0.05, hairM], 0, 0.8, -0.01);
			for (const s of [-1, 1]) addR([0.1, 0.24, 0.6, 0.04, hairM], s * 0.5, 0.66, -0.12);
			break;
		}
	}
}

/** Horizontal stripes (classic starter tee). */
export const stripesTex = (a: string, b: string, n = 7) => (g: CanvasRenderingContext2D, w: number, h: number) => {
	g.fillStyle = a;
	g.fillRect(0, 0, w, h);
	g.fillStyle = b;
	for (let i = 0; i < n; i++) g.fillRect(0, (i + 0.5) * (h / n), w, h / n / 2);
};
/** Plain tee with a simple chest star (own design). */
export const starTex = (base: string, star: string) => (g: CanvasRenderingContext2D, w: number, h: number) => {
	g.fillStyle = base;
	g.fillRect(0, 0, w, h);
	g.fillStyle = star;
	g.beginPath();
	for (let i = 0; i < 10; i++) {
		const r = i % 2 ? 40 : 95;
		const a = -Math.PI / 2 + (i * Math.PI) / 5;
		g.lineTo(w / 2 + Math.cos(a) * r, h * 0.45 + Math.sin(a) * r);
	}
	g.closePath();
	g.fill();
};

/** Batik-like repeating motif (own design, IBU_GURU.md §1) or plaid (AYAH.md §1). */
export const plaidTex = (base: string, line: string, hi: string, collar: string) => (g: CanvasRenderingContext2D, w: number, h: number) => {
	g.fillStyle = base;
	g.fillRect(0, 0, w, h);
	g.globalAlpha = 0.5;
	g.fillStyle = line;
	for (let x = 20; x < w; x += 64) g.fillRect(x, 0, 18, h);
	for (let y = 20; y < h; y += 64) g.fillRect(0, y, w, 18);
	g.globalAlpha = 1;
	g.strokeStyle = hi;
	g.lineWidth = 3;
	for (let x = 46; x < w; x += 64) {
		g.beginPath();
		g.moveTo(x, 0);
		g.lineTo(x, h);
		g.stroke();
	}
	g.fillStyle = collar;
	g.beginPath();
	g.moveTo(w / 2 - 120, 0);
	g.lineTo(w / 2, 70);
	g.lineTo(w / 2 + 120, 0);
	g.closePath();
	g.fill();
	g.fillRect(w * 0.6, 120, 100, 90); // chest pocket
	g.strokeStyle = '#0f7a39';
	g.lineWidth = 6;
	g.beginPath();
	g.moveTo(w / 2, 70);
	g.lineTo(w / 2, h);
	g.stroke();
	g.fillStyle = '#fff';
	for (let i = 0; i < 4; i++) {
		g.beginPath();
		g.arc(w / 2 + 16, 110 + i * ((h - 140) / 3.2), 9, 0, 7);
		g.fill();
	}
};

export const batikTex = (g: CanvasRenderingContext2D, w: number, h: number) => {
	g.fillStyle = '#c7832e';
	g.fillRect(0, 0, w, h);
	for (let y = 30; y < h; y += 60)
		for (let x = ((y / 60) % 2) * 40 + 20; x < w; x += 80) {
			g.strokeStyle = 'rgba(107,63,20,.85)';
			g.lineWidth = 6;
			g.beginPath();
			g.arc(x, y, 16, Math.PI, 2 * Math.PI);
			g.stroke();
			g.fillStyle = '#edb55a';
			g.beginPath();
			g.arc(x, y + 6, 6, 0, 7);
			g.fill();
		}
	g.fillStyle = '#9e6420';
	g.beginPath();
	g.moveTo(w / 2 - 110, 0);
	g.lineTo(w / 2, 64);
	g.lineTo(w / 2 + 110, 0);
	g.closePath();
	g.fill();
	g.fillStyle = '#f2c14e';
	for (let i = 0; i < 4; i++) {
		g.beginPath();
		g.arc(w / 2, 100 + i * ((h - 130) / 3.2), 9, 0, 7);
		g.fill();
	}
	g.fillStyle = '#1e1b2e';
	g.fillRect(w * 0.16, 110, 110, 30);
	g.fillStyle = '#fff';
	g.fillRect(w * 0.16 + 14, 122, 80, 6);
};

/** pink top with a white collar and a small white heart (Dina, EP011) */
export const heartTex = (base: string) => (g: CanvasRenderingContext2D, w: number, h: number) => {
	g.fillStyle = base;
	g.fillRect(0, 0, w, h);
	g.fillStyle = '#ffffff';
	g.beginPath();
	g.ellipse(w / 2, 0, 120, 46, 0, 0, Math.PI);
	g.fill();
	const hx = w / 2, hy = h * 0.42, s = 34;
	g.beginPath();
	g.moveTo(hx, hy + s);
	g.bezierCurveTo(hx - s * 1.6, hy - s * 0.2, hx - s * 0.6, hy - s * 1.3, hx, hy - s * 0.4);
	g.bezierCurveTo(hx + s * 0.6, hy - s * 1.3, hx + s * 1.6, hy - s * 0.2, hx, hy + s);
	g.fill();
};

/** Nenek's lavender kebaya: white V trim, centre line and three gold brooches (NENEK.md §1, §3). */
export const kebayaTex = (g: CanvasRenderingContext2D, w: number, h: number) => {
	g.fillStyle = '#b48acb';
	g.fillRect(0, 0, w, h);
	const vy = h * 0.38;
	g.lineJoin = 'round';
	g.strokeStyle = '#ffffff';
	g.lineWidth = 26;
	g.beginPath();
	g.moveTo(w * 0.27, 0);
	g.lineTo(w / 2, vy);
	g.lineTo(w * 0.73, 0);
	g.stroke();
	g.strokeStyle = 'rgba(15,18,28,.55)';
	g.lineWidth = 5;
	g.beginPath();
	g.moveTo(w / 2, vy);
	g.lineTo(w / 2, h);
	g.stroke();
	for (const k of [0.48, 0.65, 0.82]) {
		g.fillStyle = '#f2c14e';
		g.beginPath();
		g.arc(w / 2, h * k, 15, 0, 7);
		g.fill();
		g.fillStyle = '#ffe7a3';
		g.beginPath();
		g.arc(w / 2 - 4, h * k - 4, 5, 0, 7);
		g.fill();
	}
};

export const SPECS: Record<string, Spec> = {
	ayah: {
		skin: 0xf8d038,
		top: 0x18a04e,
		topTex: plaidTex('#18a04e', '#0f7a39', '#9be0b3', '#14904a'),
		sleeve: 0.45,
		pants: 0x8c5530,
		shoes: 0x4a2e1c,
		hair: 'ayah',
		hairColor: 0x1e1a26,
		glasses: 0x0f121c,
		beard: true,
		scale: { torsoW: 272 / 260, torsoH: 252 / 238, legH: 218 / 168, armH: 1.02, armW: 114 / 110 },
	},
	ibu: {
		skin: 0xf8d038,
		top: 0xf5deb8,
		sleeve: 0.48,
		pants: 0x8c5530,
		shoes: 0x5c3a22,
		apron: { color: 0xf98f5c, pocket: 0xdd7243 },
		topTex: (g, w, h) => {
			g.fillStyle = '#f5deb8';
			g.fillRect(0, 0, w, h);
			g.fillStyle = '#ffffff';
			g.beginPath();
			g.ellipse(w / 2, 0, 110, 40, 0, 0, Math.PI);
			g.fill();
			g.fillStyle = '#f98f5c';
			g.beginPath();
			g.moveTo(w * 0.3, h * 0.36);
			g.lineTo(w * 0.7, h * 0.36);
			g.lineTo(w * 0.8, h);
			g.lineTo(w * 0.2, h);
			g.closePath();
			g.fill();
			g.strokeStyle = '#f98f5c';
			g.lineWidth = 22;
			g.beginPath();
			g.moveTo(w * 0.32, h * 0.38);
			g.lineTo(w * 0.22, 0);
			g.moveTo(w * 0.68, h * 0.38);
			g.lineTo(w * 0.78, 0);
			g.stroke();
		},
		hair: 'ibu',
		hairColor: 0x7a4b2e,
		lashes: true,
		brow: '#5e3720',
	},
	guru: {
		skin: 0xf2c08a,
		top: 0xc7832e,
		topTex: batikTex,
		sleeve: 0.72,
		pants: 0x2e252b,
		skirt: { color: 0x2e252b, cover: 0.5 },
		shoes: 0x5c3a22,
		hair: 'guru',
		hairColor: 0x6b4026,
		glasses: 0xe0322f,
		lashes: true,
		brow: '#4e2d19',
	},
	anak: {
		skin: 0xc68642,
		top: 0xffffff,
		sleeve: 0.45,
		pants: 0xc0282d,
		shoes: 0x222228,
		hair: 'kid',
		hairColor: 0x1a1414,
		tie: 0xc0282d,
		scale: { torsoW: 230 / 260, torsoH: 180 / 238, legH: 152 / 168, armH: 190 / 250, armW: 96 / 110 },
	},
	/** Nenek, design v1 approved 16 Dec 2026 (characters/NENEK.md): family yellow skin, lavender kebaya, brown jarik, silver bun, thin brown glasses. */
	nenek: {
		skin: 0xf8d038,
		top: 0xb48acb,
		topTex: kebayaTex,
		sleeve: 173 / 245,
		pants: 0xf8d038,
		// straight jarik, wide enough to hide both legs (half width ≈ 0.55 > leg edge ≈ 0.51)
		skirt: { color: 0x7a4b2e, cover: 0.8, top: 0.75, bottom: 0.79 },
		shoes: 0x5c3a22,
		hair: 'nenek',
		hairColor: 0xd8d5cf,
		glasses: 0x8a5a3a,
		lashes: true,
		brow: '#8e8880',
	},
	pakrt: {
		skin: 0xc68642,
		top: 0x3a6ea5,
		sleeve: 0.45,
		pants: 0x2b2b33,
		shoes: 0x2a2a2a,
		hair: 'peci',
		hairColor: 0x1a1414,
	},
	warga1: { skin: 0xf2c08a, top: 0xf06ba8, sleeve: 0.45, pants: 0x3a4a7a, shoes: 0xf2f2f2, hair: 'long', hairColor: 0x7a4b2e, lashes: true, brow: '#5e3720' },
	warga2: { skin: 0x8d5524, top: 0xe8c547, sleeve: 0.45, pants: 0x333344, shoes: 0x222222, hair: 'short', hairColor: 0x111111 },
	warga3: { skin: 0xf8d038, top: 0x4fb3a9, sleeve: 0.45, pants: 0x555566, shoes: 0x333333, hair: 'long', hairColor: 0x222222, lashes: true },
	/** Dina (EP011): fair skin, rosy cheeks, pigtails with pink bows, pink top + skirt ("putih cantik, imut lucu") */
	dina: {
		skin: 0xffe6d6, top: 0xff9cc9, topTex: heartTex('#ff9cc9'), sleeve: 0.45, pants: 0xffe6d6, skirt: { color: 0xff6fae, cover: 0.55 }, shoes: 0xff5fa2,
		hair: 'pigtails', hairColor: 0x3a2418, bow: 0xff4f9a, lashes: true, blush: true, brow: '#4a2a1a', head: 'cyl',
	},
	warga4: { skin: 0xe0ac69, top: 0xd9534f, sleeve: 0.45, pants: 0x2b2b33, shoes: 0x5c3a22, hair: 'short', hairColor: 0x3a2a20 },
};

/** Shared walk / run cycle for every actor. amount 0..1, speed in cycles/s. */
export function walkCycle(a: Pick<Actor, 'body' | 'legs' | 'arms' | 'head'> & { hip?: number }, t: number, amount: number, speed = 1.45, swing = 0.55) {
	const ph = t * 2 * Math.PI * speed;
	const th = Math.abs(Math.sin(ph)) * swing * amount;
	// feet stay ON the floor (VISUAL_VALIDATION: no sinking): the lowest point of a straight R6 leg at angle th
	// is the shoe corner at hip·cos th + d·sin th below the hip (d = half shoe depth minus the rounding),
	// so the body is placed to keep exactly that corner on the floor
	const hip = a.hip ?? 0.67;
	const drop = hip - (hip * Math.cos(th) + 0.235 * Math.sin(th));
	// runs (swing > 0.8) get a short flight phase when the legs cross
	const flight = swing > 0.8 ? Math.max(0, Math.cos(2 * ph)) * 0.09 * amount : 0;
	a.body.position.y = -drop + flight;
	a.legs[0].rotation.x = Math.sin(ph) * swing * amount;
	a.legs[1].rotation.x = -Math.sin(ph) * swing * amount;
	// arms trail the legs slightly (secondary motion)
	a.arms[0].rotation.x = -Math.sin(ph - 0.35) * (swing - 0.05) * amount;
	a.arms[1].rotation.x = Math.sin(ph - 0.35) * (swing - 0.05) * amount;
	a.body.rotation.y = Math.sin(ph) * 0.06 * amount;
	a.head.rotation.y = -Math.sin(ph) * 0.05 * amount;
	a.head.rotation.z = Math.sin(ph) * 0.03 * amount;
}

/** Idle breathing so a still pose never looks dead (CLAUDE.md "Gerakan"). */
export function breathe(a: Pick<Actor, 'body' | 'head' | 'arms'>, t: number, seed = 0, k = 1) {
	const b = Math.sin(t * 2.1 + seed) * k;
	a.body.position.y += b * 0.012;
	a.head.rotation.x += b * 0.015;
	a.arms[0].rotation.z += -0.02 - b * 0.012;
	a.arms[1].rotation.z += 0.02 + b * 0.012;
}

/** easing with a small overshoot (anticipation/settle, owner decision: motion was too stiff) */
export const backOut = (x: number, s = 1.6) => {
	const k = x < 0 ? 0 : x > 1 ? 1 : x;
	const q = k - 1;
	return 1 + q * q * ((s + 1) * q + s);
};
/** quick jolt for reactions (0 → peak → settle) over `dur` seconds after t0 */
export const jolt = (t: number, t0: number, dur = 0.45) => {
	const k = (t - t0) / dur;
	return k <= 0 || k >= 1 ? 0 : Math.sin(k * Math.PI) * Math.exp(-k * 2.2);
};
export { ease, hex };
