import * as THREE from 'three';
import { BROW_HALF_SPAN, EYE_CENTERS_X, OUTLINE, PALETTE, type AnyDecal, type CharacterSpec, type Decal, type Geom, type ResolvedFace } from '../master';

/**
 * 2D → 3D bridge for the master character data.
 *
 *  - svgShape(): master hair / shape geometry (rect, circle, ellipse, polygon,
 *    path with M L H V Q C Z) → THREE.Shape, so hair meshes are EXTRUDED FROM
 *    THE MASTER OUTLINES (front silhouette identical to the 2D master).
 *  - paintDecals(): master torso decals (logo, strings, pocket, plaid, collar,
 *    tie, badge…) painted onto a canvas → texture on the torso front.
 *  - paintFace(): the master expression system (resolveFace numbers: brows,
 *    eyes with lids, mouths, glasses, lashes, stubble) painted onto the head's
 *    front face every frame. The face lives on the head surface and follows it.
 *
 * Deterministic: pure functions of their inputs (no time, no randomness).
 */

/* ---------------- SVG path / shape → THREE.Shape ---------------- */

const num = (s: string) => s.match(/-?\d*\.?\d+(?:e-?\d+)?/gi)?.map(Number) ?? [];

/** Parse an SVG path `d` (absolute M, L, H, V, Q, C, Z) into shapes (one per closed subpath). */
const parsePath = (d: string, map: (x: number, y: number) => [number, number]): THREE.Shape[] => {
	const shapes: THREE.Shape[] = [];
	let cur: THREE.Shape | null = null;
	let x = 0;
	let y = 0;
	const re = /([MLHVQCZmlhvqcz])([^MLHVQCZmlhvqcz]*)/g;
	let m: RegExpExecArray | null;
	while ((m = re.exec(d))) {
		const cmd = m[1];
		const a = num(m[2]);
		const up = cmd.toUpperCase();
		const rel = cmd !== up;
		if (up === 'M') {
			x = rel ? x + a[0] : a[0];
			y = rel ? y + a[1] : a[1];
			cur = new THREE.Shape();
			shapes.push(cur);
			cur.moveTo(...map(x, y));
			for (let i = 2; i + 1 < a.length; i += 2) {
				x = rel ? x + a[i] : a[i];
				y = rel ? y + a[i + 1] : a[i + 1];
				cur.lineTo(...map(x, y));
			}
		} else if (!cur) continue;
		else if (up === 'L') {
			for (let i = 0; i + 1 < a.length; i += 2) {
				x = rel ? x + a[i] : a[i];
				y = rel ? y + a[i + 1] : a[i + 1];
				cur.lineTo(...map(x, y));
			}
		} else if (up === 'H') {
			for (const v of a) {
				x = rel ? x + v : v;
				cur.lineTo(...map(x, y));
			}
		} else if (up === 'V') {
			for (const v of a) {
				y = rel ? y + v : v;
				cur.lineTo(...map(x, y));
			}
		} else if (up === 'Q') {
			for (let i = 0; i + 3 < a.length; i += 4) {
				const cx = rel ? x + a[i] : a[i];
				const cy = rel ? y + a[i + 1] : a[i + 1];
				x = rel ? x + a[i + 2] : a[i + 2];
				y = rel ? y + a[i + 3] : a[i + 3];
				cur.quadraticCurveTo(...map(cx, cy), ...map(x, y));
			}
		} else if (up === 'C') {
			for (let i = 0; i + 5 < a.length; i += 6) {
				const c1 = map(rel ? x + a[i] : a[i], rel ? y + a[i + 1] : a[i + 1]);
				const c2 = map(rel ? x + a[i + 2] : a[i + 2], rel ? y + a[i + 3] : a[i + 3]);
				x = rel ? x + a[i + 4] : a[i + 4];
				y = rel ? y + a[i + 5] : a[i + 5];
				cur.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], ...map(x, y));
			}
		} else if (up === 'Z') {
			cur.closePath();
		}
	}
	return shapes;
};

/** A master Geom as THREE shapes; `map` converts SVG units to the target space. */
export const svgShape = (g: Geom, map: (x: number, y: number) => [number, number]): THREE.Shape[] => {
	if (g.type === 'path') return parsePath(g.d, map);
	if (g.type === 'polygon') {
		const p = num(g.points);
		const s = new THREE.Shape();
		s.moveTo(...map(p[0], p[1]));
		for (let i = 2; i + 1 < p.length; i += 2) s.lineTo(...map(p[i], p[i + 1]));
		s.closePath();
		return [s];
	}
	if (g.type === 'rect') {
		const r = Math.min(g.rx ?? 0, g.width / 2, g.height / 2);
		const { x, y, width: w, height: h } = g;
		const d = r
			? `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`
			: `M${x} ${y} H${x + w} V${y + h} H${x} Z`;
		return parsePath(d, map);
	}
	if (g.type === 'circle' || g.type === 'ellipse') {
		const rx = g.type === 'circle' ? g.r : g.rx;
		const ry = g.type === 'circle' ? g.r : g.ry;
		const s = new THREE.Shape();
		for (let i = 0; i <= 32; i++) {
			const a = (i / 32) * Math.PI * 2;
			const pt = map(g.cx + Math.cos(a) * rx, g.cy + Math.sin(a) * ry);
			if (i === 0) s.moveTo(...pt);
			else s.lineTo(...pt);
		}
		return [s];
	}
	return [];
};

/* ---------------- Canvas painting of master decals ---------------- */

type Ctx = CanvasRenderingContext2D;

const geomPath = (g: Geom): Path2D => {
	const p = new Path2D();
	if (g.type === 'rect') {
		const r = Math.min(g.rx ?? 0, g.width / 2, g.height / 2);
		if (r) p.roundRect(g.x, g.y, g.width, g.height, r);
		else p.rect(g.x, g.y, g.width, g.height);
	} else if (g.type === 'circle') p.arc(g.cx, g.cy, g.r, 0, Math.PI * 2);
	else if (g.type === 'ellipse') p.ellipse(g.cx, g.cy, g.rx, g.ry, 0, 0, Math.PI * 2);
	else if (g.type === 'polygon') {
		const n = num(g.points);
		p.moveTo(n[0], n[1]);
		for (let i = 2; i + 1 < n.length; i += 2) p.lineTo(n[i], n[i + 1]);
		p.closePath();
	} else if (g.type === 'path') return new Path2D(g.d);
	else if (g.type === 'line') {
		p.moveTo(g.x1, g.y1);
		p.lineTo(g.x2, g.y2);
	}
	return p;
};

const paintDecal = (ctx: Ctx, d: AnyDecal) => {
	if (d.type === 'layered') {
		const path = geomPath(d.shape);
		ctx.save();
		ctx.fillStyle = d.base;
		ctx.fill(path);
		ctx.clip(path);
		for (const i of d.inner ?? []) paintDecal(ctx, i);
		ctx.restore();
		ctx.lineWidth = d.strokeWidth ?? OUTLINE.width;
		ctx.strokeStyle = OUTLINE.color;
		ctx.lineJoin = 'round';
		ctx.stroke(path);
		return;
	}
	const dd = d as Decal;
	const path = geomPath(dd);
	ctx.save();
	ctx.globalAlpha = dd.opacity ?? 1;
	if (dd.type !== 'line' && dd.fill !== 'none') {
		ctx.fillStyle = dd.fill ?? '#000';
		ctx.globalAlpha = (dd.opacity ?? 1) * (dd.fillOpacity ?? 1);
		ctx.fill(path, dd.fillRule ?? 'nonzero');
		ctx.globalAlpha = dd.opacity ?? 1;
	}
	if (dd.stroke && dd.stroke !== 'none') {
		ctx.strokeStyle = dd.stroke;
		ctx.lineWidth = dd.strokeWidth ?? 1;
		ctx.lineCap = dd.strokeLinecap ?? 'butt';
		ctx.lineJoin = dd.strokeLinejoin ?? 'miter';
		ctx.stroke(path);
	}
	ctx.restore();
};

const PX = 3; // texture pixels per master unit (head 250 units → 750 px)

const makeCanvas = (w: number, h: number) => {
	const c = document.createElement('canvas');
	c.width = Math.ceil(w * PX);
	c.height = Math.ceil(h * PX);
	return c;
};

const toTexture = (c: HTMLCanvasElement) => {
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	return t;
};

/**
 * Torso front texture: the master `top.inner` + `top.outer` decals (reference
 * torso coordinates, mapped onto this character's torso exactly like the 2D
 * system does), plus the apron bib when the spec has one.
 */
export const torsoFrontTexture = (spec: CharacterSpec, torso: { x: number; y: number; w: number; h: number }, refToBody: { w: number; h: number }) => {
	const c = makeCanvas(torso.w, torso.h);
	const ctx = c.getContext('2d')!;
	ctx.scale(PX, PX);
	ctx.translate(-torso.x, -torso.y);
	ctx.fillStyle = spec.top.tone.base;
	ctx.fillRect(torso.x, torso.y, torso.w, torso.h);
	ctx.save();
	// Reference body → this body (identity for the reference body).
	ctx.translate(331 - 331 * refToBody.w, 342 - 342 * refToBody.h);
	ctx.scale(refToBody.w, refToBody.h);
	for (const d of spec.top.inner ?? []) paintDecal(ctx, d);
	for (const d of spec.top.outer ?? []) paintDecal(ctx, d);
	ctx.restore();
	if (spec.apron) {
		const cx = torso.x + torso.w / 2;
		const bibW = torso.w * 0.56;
		ctx.fillStyle = spec.apron.tone.base;
		ctx.fillRect(cx - bibW / 2, torso.y + torso.h * 0.28, bibW, torso.h * 0.72);
		ctx.fillRect(cx - bibW / 2, torso.y, torso.w * 0.08, torso.h * 0.3);
		ctx.fillRect(cx + bibW / 2 - torso.w * 0.08, torso.y, torso.w * 0.08, torso.h * 0.3);
		ctx.fillStyle = spec.apron.pocket;
		ctx.fillRect(cx - bibW * 0.3, torso.y + torso.h * 0.6, bibW * 0.6, torso.h * 0.25);
		ctx.strokeStyle = OUTLINE.color;
		ctx.lineWidth = OUTLINE.detailWidth * 0.7;
		ctx.strokeRect(cx - bibW / 2, torso.y + torso.h * 0.28, bibW, torso.h * 0.72);
		ctx.strokeRect(cx - bibW * 0.3, torso.y + torso.h * 0.6, bibW * 0.6, torso.h * 0.25);
	}
	return toTexture(c);
};

/* ---------------- Face (master expression numbers → canvas) ---------------- */

export const HEAD_BOX = { x: 205, y: 130, w: 250, h: 220 } as const;

export type FaceCanvas = { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture };

export const makeFaceCanvas = (): FaceCanvas => {
	const canvas = makeCanvas(HEAD_BOX.w, HEAD_BOX.h);
	return { canvas, texture: toTexture(canvas) };
};

const INK = OUTLINE.color;

/**
 * Paint one face. `rf` = resolved master expression; `mouthOpen` 0..1 from the
 * spoken word activity (closed when silent); `lookX/lookY` move the pupils
 * (gaze, −1..1). Shapes follow Face.tsx of the master (brows, eyes + lids,
 * mouths, glasses, lashes, stubble).
 */
export const paintFace = (fc: FaceCanvas, spec: CharacterSpec, rf: ResolvedFace, mouthOpen: number, lookX: number, lookY: number, browLift = 0) => {
	const ctx = fc.canvas.getContext('2d')!;
	ctx.setTransform(PX, 0, 0, PX, -HEAD_BOX.x * PX, -HEAD_BOX.y * PX);
	ctx.fillStyle = spec.skin.base;
	ctx.fillRect(HEAD_BOX.x, HEAD_BOX.y, HEAD_BOX.w, HEAD_BOX.h);
	const face = spec.face ?? {};
	const eyelid = (spec.eyelid ?? spec.skin).base;

	// Stubble (Ayah): dots on the jaw and chin.
	if (face.beard) {
		ctx.fillStyle = face.beard.color;
		ctx.globalAlpha = face.beard.opacity ?? 1;
		for (let i = 0; i < 26; i++) {
			const a = Math.PI * (0.12 + 0.76 * (i / 25));
			const r = 104 + (i % 3) * 7;
			ctx.beginPath();
			ctx.arc(330 - Math.cos(a) * r, 250 + Math.sin(a) * (r * 0.78), 2.6, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.globalAlpha = 1;
	}

	// Eyes.
	const e = rf.eye;
	EYE_CENTERS_X.forEach((cx0, idx) => {
		const inner = idx === 0 ? 1 : -1;
		const cx = cx0;
		const cy = e.cy;
		ctx.save();
		if (e.smile > 0.5) {
			// Smile eyes "^ ^".
			ctx.strokeStyle = INK;
			ctx.lineWidth = 9;
			ctx.lineCap = 'round';
			ctx.beginPath();
			ctx.moveTo(cx - e.rx * 0.9, cy + 6);
			ctx.quadraticCurveTo(cx, cy - e.ry * 0.9, cx + e.rx * 0.9, cy + 6);
			ctx.stroke();
		} else {
			const eye = new Path2D();
			eye.ellipse(cx, cy, e.rx, e.ry, 0, 0, Math.PI * 2);
			ctx.fillStyle = PALETTE.eyeWhite.base;
			ctx.fill(eye);
			ctx.save();
			ctx.clip(eye);
			const px = cx + e.pupilDx * inner + e.pupilLookX + lookX * e.rx * 0.38;
			const py = cy + e.pupilDy + lookY * e.ry * 0.3;
			ctx.fillStyle = INK;
			ctx.beginPath();
			ctx.arc(px, py, e.pupilR, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = '#FFFFFF';
			ctx.beginPath();
			ctx.arc(px - e.pupilR * 0.35, py - e.pupilR * 0.4, e.pupilR * 0.3, 0, Math.PI * 2);
			ctx.fill();
			// Upper lid (coverage from the top, slant toward the nose, curved edge).
			if (e.upperLid > 0.001) {
				const top = cy - e.ry - 2;
				const edge = top + (2 * e.ry + 4) * Math.min(1.08, e.upperLid);
				const tilt = e.upperLidTilt * 2 * e.ry;
				const yIn = edge + tilt;
				const yOut = edge - tilt;
				const xIn = cx + inner * (e.rx + 3);
				const xOut = cx - inner * (e.rx + 3);
				ctx.fillStyle = eyelid;
				ctx.beginPath();
				ctx.moveTo(xOut, top - 4);
				ctx.lineTo(xIn, top - 4);
				ctx.lineTo(xIn, yIn);
				ctx.quadraticCurveTo(cx, (yIn + yOut) / 2 + e.upperLidCurve * e.ry * 0.35 * Math.min(1, e.upperLid * 3), xOut, yOut);
				ctx.closePath();
				ctx.fill();
				ctx.strokeStyle = INK;
				ctx.lineWidth = 5;
				ctx.beginPath();
				ctx.moveTo(xIn, yIn);
				ctx.quadraticCurveTo(cx, (yIn + yOut) / 2 + e.upperLidCurve * e.ry * 0.35 * Math.min(1, e.upperLid * 3), xOut, yOut);
				ctx.stroke();
			}
			if (e.lowerLid > 0.001) {
				const bot = cy + e.ry + 2;
				const edge = bot - (2 * e.ry) * e.lowerLid;
				ctx.fillStyle = eyelid;
				ctx.beginPath();
				ctx.moveTo(cx - e.rx - 3, bot + 4);
				ctx.lineTo(cx - e.rx - 3, edge + 6);
				ctx.quadraticCurveTo(cx, edge - 6, cx + e.rx + 3, edge + 6);
				ctx.lineTo(cx + e.rx + 3, bot + 4);
				ctx.closePath();
				ctx.fill();
			}
			ctx.restore();
			ctx.strokeStyle = INK;
			ctx.lineWidth = OUTLINE.detailWidth;
			ctx.stroke(eye);
			if (face.eyelashes) {
				const ox = cx - inner * e.rx * 0.8;
				ctx.lineWidth = 6;
				ctx.lineCap = 'round';
				for (let k = 0; k < face.eyelashes; k++) {
					ctx.beginPath();
					ctx.moveTo(ox, cy - e.ry * 0.55 - k * 9);
					ctx.lineTo(ox - inner * 16, cy - e.ry * 0.75 - k * 12);
					ctx.stroke();
				}
			}
		}
		ctx.restore();
	});

	// Brows (mirrored per eye; asymmetric when the expression says so).
	ctx.strokeStyle = face.brow?.color ?? INK;
	ctx.lineWidth = face.brow?.width ?? 13;
	ctx.lineCap = 'round';
	EYE_CENTERS_X.forEach((cx, idx) => {
		const b0 = idx === 0 ? rf.brow : rf.browImageRight;
		// Brows lift on stressed words (follows the dialogue), lids open a touch with them.
		const lift = 7 * Math.max(0, Math.min(1, browLift));
		const b = { outerY: b0.outerY - lift * 0.8, innerY: b0.innerY - lift, ctrlY: b0.ctrlY - lift * 1.2 };
		const inner = idx === 0 ? 1 : -1;
		const xi = cx + inner * BROW_HALF_SPAN;
		const xo = cx - inner * BROW_HALF_SPAN;
		ctx.beginPath();
		ctx.moveTo(xo, b.outerY);
		ctx.quadraticCurveTo(cx, b.ctrlY, xi, b.innerY);
		ctx.stroke();
	});

	// Glasses (Ayah): fixed to the head.
	if (face.glasses) {
		const lensW = 92;
		const lensH = 74;
		const top = 237 - lensH / 2;
		ctx.lineWidth = face.glasses.width ?? 9;
		ctx.strokeStyle = face.glasses.frame;
		ctx.fillStyle = `rgba(255,255,255,${face.glasses.lensOpacity ?? 0.12})`;
		for (const cx of EYE_CENTERS_X) {
			ctx.beginPath();
			ctx.roundRect(cx - lensW / 2, top, lensW, lensH, 12);
			ctx.fill();
			ctx.stroke();
		}
		const [c1, c2] = EYE_CENTERS_X;
		ctx.beginPath();
		ctx.moveTo(c1 + lensW / 2, 224);
		ctx.quadraticCurveTo((c1 + c2) / 2, 216, c2 - lensW / 2, 224);
		ctx.moveTo(205, 222);
		ctx.lineTo(c1 - lensW / 2, 222);
		ctx.moveTo(c2 + lensW / 2, 222);
		ctx.lineTo(455, 222);
		ctx.stroke();
	}

	// Mouth: speech opens an oval at the expression mouth's center; silent = expression mouth.
	const open = Math.max(0, Math.min(1, mouthOpen));
	for (const { mouth: m, opacity } of rf.mouths) {
		ctx.save();
		ctx.globalAlpha = opacity;
		const mcx = m.kind === 'curve' ? m.cx : m.kind === 'oval' ? m.cx : m.kind === 'teeth' ? m.x + m.w / 2 : m.cx;
		const mcy = m.kind === 'curve' ? (m.y1 + m.y2) / 2 + 6 : m.kind === 'oval' ? m.cy : m.kind === 'teeth' ? m.y + m.h / 2 : m.y + m.h / 2;
		if (open > 0.06 && m.kind !== 'grin') {
			const smile = m.kind === 'curve' && m.cy > m.y1 ? 1 : 0;
			const w = 24 + 14 * open + smile * 8;
			const h = 7 + 24 * open;
			ctx.fillStyle = PALETTE.mouthInside.base;
			ctx.beginPath();
			if (smile) {
				ctx.moveTo(mcx - w, mcy - h * 0.25);
				ctx.quadraticCurveTo(mcx, mcy - h * 0.45, mcx + w, mcy - h * 0.25);
				ctx.quadraticCurveTo(mcx, mcy + h * 1.6, mcx - w, mcy - h * 0.25);
			} else ctx.ellipse(mcx, mcy, w * 0.75, h, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = PALETTE.tongue.base;
			ctx.beginPath();
			ctx.ellipse(mcx, mcy + h * 0.55, w * 0.42, h * 0.32, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.strokeStyle = INK;
			ctx.lineWidth = OUTLINE.detailWidth;
			ctx.beginPath();
			if (smile) {
				ctx.moveTo(mcx - w, mcy - h * 0.25);
				ctx.quadraticCurveTo(mcx, mcy - h * 0.45, mcx + w, mcy - h * 0.25);
				ctx.quadraticCurveTo(mcx, mcy + h * 1.6, mcx - w, mcy - h * 0.25);
			} else ctx.ellipse(mcx, mcy, w * 0.75, h, 0, 0, Math.PI * 2);
			ctx.stroke();
		} else if (m.kind === 'curve') {
			ctx.strokeStyle = INK;
			ctx.lineWidth = OUTLINE.detailWidth + 1;
			ctx.lineCap = 'round';
			ctx.beginPath();
			ctx.moveTo(m.x1, m.y1);
			ctx.quadraticCurveTo(m.cx, m.cy, m.x2, m.y2);
			ctx.stroke();
		} else if (m.kind === 'oval') {
			ctx.fillStyle = PALETTE.mouthInside.base;
			ctx.strokeStyle = INK;
			ctx.lineWidth = OUTLINE.detailWidth;
			ctx.beginPath();
			ctx.ellipse(m.cx, m.cy, m.rx, m.ry * (0.8 + 0.4 * open), 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
		} else if (m.kind === 'teeth') {
			ctx.fillStyle = PALETTE.teeth.base;
			ctx.strokeStyle = INK;
			ctx.lineWidth = OUTLINE.detailWidth;
			ctx.beginPath();
			ctx.roundRect(m.x, m.y, m.w, m.h + open * 10, 6);
			ctx.fill();
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(m.x, m.y + (m.h + open * 10) / 2);
			ctx.lineTo(m.x + m.w, m.y + (m.h + open * 10) / 2);
			ctx.stroke();
		} else if (m.kind === 'grin') {
			const hh = m.h * (0.75 + 0.35 * open);
			ctx.fillStyle = PALETTE.grinInside.base;
			ctx.strokeStyle = INK;
			ctx.lineWidth = OUTLINE.detailWidth;
			ctx.beginPath();
			ctx.moveTo(m.cx - m.w / 2, m.y);
			ctx.lineTo(m.cx + m.w / 2, m.y);
			ctx.quadraticCurveTo(m.cx + m.w / 2, m.y + hh * 1.3, m.cx, m.y + hh * 1.3);
			ctx.quadraticCurveTo(m.cx - m.w / 2, m.y + hh * 1.3, m.cx - m.w / 2, m.y);
			ctx.closePath();
			ctx.fill();
			ctx.save();
			ctx.clip();
			ctx.fillStyle = PALETTE.teeth.base;
			ctx.fillRect(m.cx - m.w / 2, m.y, m.w, hh * 0.28);
			ctx.fillStyle = PALETTE.tongue.base;
			ctx.beginPath();
			ctx.ellipse(m.cx, m.y + hh * 1.15, m.w * 0.3, hh * 0.35, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();
			ctx.stroke();
		}
		ctx.restore();
	}
	fc.texture.needsUpdate = true;
};
