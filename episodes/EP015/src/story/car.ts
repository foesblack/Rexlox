import { box, decal, prism, type Face, type Frame3 } from '../world/poly';
import { CAR, FWD, LEFT, rampHeight, SOFA, type V3 } from '../world/space';
import { B } from './beats';
import { bounce, ease, lerp, rampF, track } from './tracks';

/**
 * EP015 car and sofa: positions in world cm and their flat faces.
 * The car moves along one straight line (30° to the camera-left), its
 * centreline crossing the portal plane at x = 0; sF = how far the FRONT is
 * past the portal plane, measured along that line (cm).
 */

/** Front distance past the portal plane (cm). */
export const sF = (g: number) =>
	track(
		[
			[B.CH_CAR, -1500],
			// The leading (front-left) corner reaches the portal plane on B.NOSE_OUT …
			[B.NOSE_OUT, -68],
			// … and the ad car drives its nose ≈ 2 m out on its own before Ayah grabs the hood.
			[B.AYAH_GRIP, 200],
			[B.REX_GRIP, 236],
			[B.SOFA_HIT, 330],
			[B.SOFA_BREAK, 362],
			[B.BITE, 362],
			[B.PULL_BACK, 345],
			[B.PULL_BACK_END, 250],
			[B.CATCH, 175],
			[B.RELEASE, 150],
			[B.CAR_GONE, -80],
			[B.PORTAL_CLOSE, -600],
		],
		g,
	);

export const carVisible = (g: number) => g >= B.CH_CAR && g < B.PORTAL_CLOSE;
/** Portal ramp present while the car can cross. */
export const rampOn = (g: number) => g >= B.NOSE_OUT - 8 && g < B.PORTAL_CLOSE;

/** Ground height under a world point for the car (TV world floor = aperture bottom, ramp, room floor). */
export const groundAt = (z: number) => rampHeight(z);

/** Top line of the lower body (u ≤ 0 from the front, v up). */
const BODY_TOP: [number, number][] = [
	[0, 42],
	[-30, 52],
	[-140, 70],
	[-420, 86],
	[-480, 84],
];
export const bodyTopAt = (u: number) => {
	for (let i = 0; i < BODY_TOP.length - 1; i++) {
		const [u0, v0] = BODY_TOP[i];
		const [u1, v1] = BODY_TOP[i + 1];
		if (u <= u0 && u >= u1) return lerp(v0, v1, (u0 - u) / (u0 - u1));
	}
	return BODY_TOP[BODY_TOP.length - 1][1];
};

/**
 * Car frame at frame g: front-centre on the ground line. The body follows the
 * ground under each of its four wheels (portal ramp, TV-world floor at the
 * aperture bottom, room floor): bilinear lift over (u, w) = small pitch + roll.
 */
export const carFrame = (g: number): Frame3 => {
	const s = sF(g);
	const o: V3 = { x: s * FWD.x, y: 0, z: s * FWD.z };
	const zAt = (u: number, w: number) => o.z + FWD.z * u + LEFT.z * w;
	const wl = CAR.W / 2 - 13;
	// A tyre rests on the highest ground under its contact patch (± 24 cm along, ± 14 cm across).
	const h = (u: number, w: number) => {
		let m = -Infinity;
		for (const du of [-24, 0, 24]) for (const dw of [-14, 0, 14]) m = Math.max(m, groundAt(zAt(u + du, w + dw)));
		return m;
	};
	// Wheel heights [FL, FR, RL, RR]; the body is a bilinear surface over them (small pitch + roll).
	const wheels: [number, number][] = [
		[CAR.axleF, wl],
		[CAR.axleF, -wl],
		[CAR.axleR, wl],
		[CAR.axleR, -wl],
	];
	const ground = wheels.map(([u, w]) => h(u, w));
	const hw = [...ground];
	const liftOf = (hv: number[]) => (u: number, w: number) => {
		const a = (u - CAR.axleF) / (CAR.axleR - CAR.axleF);
		const b = (w + wl) / (2 * wl);
		const front = hv[1] + (hv[0] - hv[1]) * b;
		const rear = hv[3] + (hv[2] - hv[3]) * b;
		return front + (rear - front) * a;
	};
	// With roll / pitch a tyre touches with its lowest bottom corner: raise each wheel until that corner sits on its ground.
	for (let it = 0; it < 3; it++) {
		const L = liftOf(hw);
		wheels.forEach(([u, w], k) => {
			let low = Infinity;
			for (const du of [-13, 13]) for (const dw of [-13, 13]) low = Math.min(low, L(u + du, w + dw));
			hw[k] += Math.max(0, ground[k] - low);
		});
	}
	const lift = liftOf(hw);
	return { o, f: { x: FWD.x, y: 0, z: FWD.z }, l: { x: LEFT.x, y: 0, z: LEFT.z }, lift };
};

const HALF = CAR.W / 2;
/** Wheel centre height: the octagon's flat bottom edge sits exactly on the ground. */
const WHEEL_V = CAR.wheelR * Math.cos(Math.PI / 8);

/** World point on the car (local u back from the front, v up, w to the car's left). */
export const carPoint = (g: number, u: number, v: number, w: number): V3 => {
	const fr = carFrame(g);
	const y = v + (fr.lift ? fr.lift(u, w) : 0);
	return { x: fr.o.x + fr.f.x * u + fr.l.x * w, y, z: fr.o.z + fr.f.z * u + fr.l.z * w };
};

/** Grip points: Rexlox on the car's LEFT hood edge (visible flank, 60 cm back), Ayah on the RIGHT hood edge (110 cm back). */
export const GRIP = { REX: { u: -60, w: HALF }, AYAH: { u: -110, w: -HALF } } as const;
export const gripPoint = (g: number, who: 'REX' | 'AYAH') => {
	const k = GRIP[who];
	return carPoint(g, k.u, bodyTopAt(k.u), k.w);
};
/** Where the T-Rex bites: rear deck edge, left rear corner (visible). */
export const BITE_AT = { u: -468, v: 86, w: 64 } as const;

/** Car footprint corners (x, z) of the body, for collision checks. */
export const carFootprint = (g: number) => [carPoint(g, 0, 0, HALF), carPoint(g, 0, 0, -HALF), carPoint(g, -CAR.L, 0, -HALF), carPoint(g, -CAR.L, 0, HALF)];
/** Mirror footprints (they stick out 12 cm at u −150 … −166). */
export const mirrorFootprints = (g: number) =>
	[1, -1].map((s) => [carPoint(g, -150, 0, s * HALF), carPoint(g, -150, 0, s * (CAR.Wm / 2)), carPoint(g, -166, 0, s * (CAR.Wm / 2)), carPoint(g, -166, 0, s * HALF)]);

const ORANGE = { top: '#FFA23A', side: '#E8711A', front: '#F5841F', dark: '#7A3A0C' };
const GLASS = '#2B3A5C';
const GLASS2 = '#1F2B47';
const TIRE = { top: '#2A2E3A', side: '#1A1D26', front: '#22252F' };

const octagon = (cu: number, cv: number, r: number): [number, number][] =>
	Array.from({ length: 8 }, (_, i) => {
		const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
		return [cu + Math.cos(a) * r, cv + Math.sin(a) * r];
	});

/** All faces of the car at frame g (dent: 0..1 bite dent on the rear deck). */
export const carFaces = (g: number): Face[] => {
	const fr = carFrame(g);
	const faces: Face[] = [];
	const body: [number, number][] = [[0, 16], ...BODY_TOP, [-480, 26], [-460, 16]];
	faces.push(...prism(fr, body, -HALF, HALF, ORANGE, 'car.body', 'car'));
	const cab = prism(
		fr,
		[
			[-140, 70],
			[-215, 112],
			[-300, 114],
			[-415, 86],
		],
		-74,
		74,
		{ top: ORANGE.top, side: GLASS, front: GLASS },
		'car.cab',
		'car',
	).map((f) => (f.key === 'car.cab.e0' ? { ...f, fill: GLASS } : f.key === 'car.cab.e2' ? { ...f, fill: GLASS2 } : f.key === 'car.cab.e3' ? { ...f, fill: ORANGE.top } : f));
	faces.push(...cab);
	// Wing on two posts.
	faces.push(...box(fr, -476, -452, 104, 110, -92, 92, { top: '#2A2E3A', side: '#1A1D26', front: '#22252F' }, 'car.wing', 'car'));
	for (const s of [-1, 1]) faces.push(...box(fr, -466, -458, 85, 104, s > 0 ? 58 : -66, s > 0 ? 66 : -58, TIRE, `car.post${s}`, 'car'));
	// Mirrors.
	for (const s of [-1, 1]) faces.push(...box(fr, -166, -150, 74, 84, s > 0 ? HALF : -CAR.Wm / 2, s > 0 ? CAR.Wm / 2 : -HALF, ORANGE, `car.mirror${s}`, 'car'));
	// Wheels (octagonal tyres just inside the body sides) and rims on the outer caps.
	for (const [nm, cu] of [
		['f', CAR.axleF],
		['r', CAR.axleR],
	] as const) {
		for (const s of [-1, 1]) {
			const w0 = s > 0 ? HALF - 26 : -HALF - 1.5;
			const w1 = s > 0 ? HALF + 1.5 : -HALF + 26;
			faces.push(...prism(fr, octagon(cu, WHEEL_V, CAR.wheelR), w0, w1, TIRE, `car.wheel${nm}${s}`, 'car'));
			const wr = s > 0 ? HALF + 1.7 : -HALF - 1.7;
			const n = { x: fr.l.x * s, y: 0, z: fr.l.z * s };
			faces.push(decal(fr, octagon(cu, WHEEL_V, 18).map(([u, v]) => [u, v, wr] as [number, number, number]), '#C3CCD8', n, `car.rim${nm}${s}`, 'car'));
		}
	}
	// Front: headlights on the nose slope, air intakes on the bumper.
	const slopeN = { x: fr.f.x * 10, y: 30, z: fr.f.z * 10 };
	const frontN = { x: fr.f.x, y: 0, z: fr.f.z };
	for (const s of [-1, 1]) {
		const a = s * 52;
		const b = s * 92;
		const vAt = (u: number) => 42 + ((52 - 42) * -u) / 30 + 0.4;
		faces.push(
			decal(
				fr,
				[
					[-5, vAt(-5), a],
					[-5, vAt(-5), b],
					[-22, vAt(-22), b * 0.94],
					[-22, vAt(-22), a],
				],
				'#FFF6C8',
				slopeN,
				`car.light${s}`,
				'car',
			),
		);
		faces.push(
			decal(
				fr,
				[
					[0.4, 20, s * 28],
					[0.4, 20, s * 88],
					[0.4, 36, s * 80],
					[0.4, 36, s * 34],
				],
				'#191B22',
				frontN,
				`car.intake${s}`,
				'car',
			),
		);
	}
	// Side intakes behind the doors.
	for (const s of [-1, 1]) {
		const w = s * (HALF + 0.4);
		const n = { x: fr.l.x * s, y: 0, z: fr.l.z * s };
		faces.push(
			decal(
				fr,
				[
					[-250, 50, w],
					[-330, 54, w],
					[-330, 74, w],
					[-262, 70, w],
				],
				'#191B22',
				n,
				`car.side${s}`,
				'car',
			),
		);
	}
	// Bite marks on the rear deck after the bite (body reacts: dented, dark tooth holes).
	if (g >= B.BITE) {
		const top = { x: 0, y: 1, z: 0 };
		for (let i = 0; i < 5; i++) {
			const w = BITE_AT.w - 30 + i * 13;
			faces.push(
				decal(
					fr,
					[
						[-462, 85.2, w],
						[-462, 85.2, w + 7],
						[-474, 84.8, w + 5],
						[-474, 84.8, w + 2],
					],
					'#3A1C08',
					top,
					`car.bite${i}`,
					'car',
				),
			);
		}
	}
	return faces;
};

/* ---------------- Sofa ---------------- */

/** Sofa push (cm towards the camera) and break progress (0..1). */
export const sofaState = (g: number) => {
	const push = g < B.SOFA_HIT ? 0 : g < B.SOFA_BREAK ? 28 * ease((g - B.SOFA_HIT) / (B.SOFA_BREAK - B.SOFA_HIT)) : 28;
	const br = rampF(g, B.SOFA_BREAK, B.SOFA_BREAK + 14);
	return { push, br };
};

const FABRIC = { top: '#5CC0A4', side: '#3E9A82', front: '#4BAA90', dark: '#2C6E5D' };
const WOOD = { top: '#A87850', side: '#8A5A3A', front: '#97663F' };

/**
 * Frame of one sofa half. Left half x −260…−150, right half −150…−40 (u along x, w from the front
 * face (TV side) towards the camera). After the break the right half (hit at its right end) turns
 * about its left front corner and slides; the left half turns slightly about its right end.
 */
export const sofaHalfFrame = (g: number, half: 'L' | 'R'): Frame3 => {
	const { push, br } = sofaState(g);
	const yaw = half === 'R' ? 0.36 * br : -0.07 * br;
	const f = { x: Math.cos(yaw), y: 0, z: Math.sin(yaw) };
	const l = { x: -Math.sin(yaw), y: 0, z: Math.cos(yaw) };
	const z0 = SOFA.z0 + push + (half === 'R' ? 20 * br : 5 * br);
	// Pivot: right half turns about (−150, z0); left half about (−150, z0) too (its right end).
	const pivot = { x: -150, z: z0 };
	const u0 = half === 'R' ? 0 : -110;
	const o = { x: pivot.x + f.x * u0, y: 0, z: pivot.z + f.z * u0 };
	return { o, f, l };
};

export const sofaFaces = (g: number): Face[] => {
	const { br } = sofaState(g);
	const faces: Face[] = [];
	for (const half of ['L', 'R'] as const) {
		const fr = sofaHalfFrame(g, half);
		const k = `sofa${half}`;
		faces.push(...box(fr, 0, 110, 8, 44, 0, 90, FABRIC, `${k}.base`, k));
		// Back (towards the camera); the right half's frame is broken: it sags at the hit end.
		const sag = half === 'R' ? 26 * br : 0;
		faces.push(
			...prism(
				fr,
				[
					[0, 44],
					[0, 85],
					[110, 85 - sag],
					[110, 44],
				].map(([u, v]) => [u, v] as [number, number]),
				68,
				90,
				FABRIC,
				`${k}.back`,
				k,
			),
		);
		// Outer arm.
		const a0 = half === 'L' ? 0 : 90;
		faces.push(...box(fr, a0, a0 + 20, 44, 62, 0, 68, FABRIC, `${k}.arm`, k));
		// Seat cushion (the right one pops off at the break, drawn by cushionFaces).
		if (half === 'L' || br <= 0) faces.push(...box(fr, half === 'L' ? 20 : 2, half === 'L' ? 108 : 90, 44, 58, 4, 66, FABRIC, `${k}.cush`, k));
		// Legs.
		for (const [u, w] of [
			[4, 4],
			[96, 4],
			[4, 78],
			[96, 78],
		])
			if (!(half === 'R' && br > 0 && u > 50 && w < 50)) faces.push(...box(fr, u, u + 10, 0, 8, w, w + 8, WOOD, `${k}.leg${u}${w}`, k));
		// Crack in the broken back (decal on the camera-facing back panel).
		if (half === 'R' && br > 0) {
			const n = { x: fr.l.x, y: 0, z: fr.l.z };
			faces.push(
				decal(
					fr,
					[
						[8, 84, 90.4],
						[16, 70, 90.4],
						[10, 62, 90.4],
						[20, 50, 90.4],
						[14, 50, 90.4],
						[4, 62, 90.4],
						[10, 70, 90.4],
						[2, 84, 90.4],
					],
					'#1E3E36',
					n,
					`${k}.crack`,
					k,
				),
			);
		}
	}
	return faces;
};

/** Footprints (x, z corners) of the sofa halves for collision checks. */
export const sofaFootprints = (g: number) =>
	(['L', 'R'] as const).map((half) => {
		const fr = sofaHalfFrame(g, half);
		const P = (u: number, w: number) => ({ x: fr.o.x + fr.f.x * u + fr.l.x * w, z: fr.o.z + fr.f.z * u + fr.l.z * w });
		return { id: `sofa${half}`, pts: [P(0, 0), P(110, 0), P(110, 90), P(0, 90)] };
	});

/** The right seat cushion: flies off at the break and lands on the floor. */
export const cushionState = (g: number) => {
	const fr = sofaHalfFrame(B.SOFA_BREAK, 'R');
	const start = { x: fr.o.x + 46, z: fr.o.z + 35 };
	const end = { x: -95, z: 575 };
	if (g < B.SOFA_BREAK) return null;
	const b = bounce(g, B.SOFA_BREAK, 44, 0, 0.25, 260);
	const t = Math.min(1, (g - B.SOFA_BREAK) / Math.max(1, b.contacts[0] - B.SOFA_BREAK));
	return { x: lerp(start.x, end.x, t), z: lerp(start.z, end.z, t), y: b.y, spin: Math.min(1, t) * 0.9, landed: b.resting || g >= b.contacts[0], contacts: bounce(1e9, B.SOFA_BREAK, 44, 0, 0.25, 260).contacts };
};

export const cushionFaces = (g: number): Face[] => {
	const c = cushionState(g);
	if (!c) return [];
	const a = c.spin;
	const fr: Frame3 = { o: { x: c.x, y: c.y, z: c.z }, f: { x: Math.cos(a), y: 0, z: Math.sin(a) }, l: { x: -Math.sin(a), y: 0, z: Math.cos(a) } };
	return box(fr, -44, 44, 0, 14, -31, 31, FABRIC, 'cushion', 'cushion');
};

/* ---------------- Debris (wood splinters + foam) ---------------- */

const rnd = (i: number, k: number) => {
	const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
	return x - Math.floor(x);
};
export const DEBRIS = Array.from({ length: 9 }, (_, i) => {
	const wood = i % 3 !== 2;
	return {
		i,
		wood,
		size: wood ? { l: 16 + rnd(i, 1) * 10, h: 4, w: 5 } : { l: 10, h: 8, w: 9 },
		// From the crack in the right half's back (top edge, camera side) …
		x0: -146 + rnd(i, 2) * 22,
		z0: 452 + rnd(i, 3) * 8,
		y0: 66 + rnd(i, 4) * 14,
		// … onto the floor in front of the sofa back (never under the sofa).
		x1: -210 + rnd(i, 5) * 170,
		z1: 535 + rnd(i, 6) * 80,
		up: 150 + rnd(i, 7) * 160,
		delay: Math.round(rnd(i, 8) * 4),
	};
});
export const debrisState = (g: number, d: (typeof DEBRIS)[number]) => {
	const f0 = B.SOFA_BREAK + d.delay;
	if (g < f0) return null;
	const all = bounce(1e9, f0, d.y0, d.size.h / 2, 0.28, d.up);
	const b = bounce(g, f0, d.y0, d.size.h / 2, 0.28, d.up);
	const land = all.contacts[0];
	const t = Math.min(1, (g - f0) / Math.max(1, land - f0));
	const slide = Math.min(1, (g - land) / 10);
	return {
		x: lerp(d.x0, d.x1, t) + (g > land ? 6 * ease(slide) : 0),
		z: lerp(d.z0, d.z1, t),
		y: b.y,
		rot: (g - f0) * 0.12 * (d.i % 2 ? 1 : -1) * (1 - Math.min(1, Math.max(0, g - land) / 12)),
		contacts: all.contacts,
	};
};

export const debrisFaces = (g: number): Face[] =>
	DEBRIS.flatMap((d) => {
		const s = debrisState(g, d);
		if (!s) return [];
		const a = Math.min(s.rot, 2.4);
		const fr: Frame3 = { o: { x: s.x, y: s.y - d.size.h / 2, z: s.z }, f: { x: Math.cos(a), y: 0, z: Math.sin(a) }, l: { x: -Math.sin(a), y: 0, z: Math.cos(a) } };
		return box(fr, -d.size.l / 2, d.size.l / 2, 0, d.size.h, -d.size.w / 2, d.size.w / 2, d.wood ? WOOD : FABRIC, `debris${d.i}`, `debris${d.i}`);
	});
