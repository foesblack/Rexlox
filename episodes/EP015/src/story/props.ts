import { CAR, PROP, SOFA, TV, type V3 } from '../world/space';
import { B } from './beats';
import { BITE_AT, carPoint, carVisible, sF, sofaHalfFrame } from './car';
import { castAt, handWorld, PORTAL_HAND, REX_TV } from './cast';
import { bounce, clamp01, ease, lerp, rampF } from './tracks';

/**
 * EP015 props (world cm, global frames): remote, fried chicken, iPhone carton,
 * T-Rex head, portal ripples and the TV channel. A prop is always in exactly one
 * state: held (its grip point = the holder's drawn fist), resting on a surface,
 * falling (ballistic, declared), or inside the TV world.
 */

export type PropState = {
	pos: V3;
	/** Rotation in the picture plane (deg) — for the falling tumble. */
	rot: number;
	state: 'held' | 'rest' | 'fall' | 'tv';
	holder?: { id: 'REXLOX' | 'AYAH'; arm: 'R' | 'L' };
	/** Height of the support surface under a resting prop (cm). */
	support?: number;
	/** Bottom of the prop relative to pos.y (cm, ≤ 0). */
	bottom: number;
};

/* ---------------- Remote ---------------- */

const REMOTE_FALL = (() => {
	const h = handWorld('AYAH', B.REMOTE_DROP, 'R');
	return { at: h, contacts: bounce(1e9, B.REMOTE_DROP, h.y, PROP.remote.h / 2, 0.3, 0).contacts };
})();
/** Frames the remote hits the floor (first two) and the bounce on which the button is pressed. */
export const REMOTE_CONTACTS = REMOTE_FALL.contacts;
export const REMOTE_PRESS = REMOTE_CONTACTS[Math.min(2, REMOTE_CONTACTS.length - 1)];

export const remoteAt = (g: number): PropState => {
	const bottom = -PROP.remote.h / 2;
	if (g < B.SNATCH) return { pos: handWorld('REXLOX', g, 'L'), rot: 0, state: 'held', holder: { id: 'REXLOX', arm: 'L' }, bottom };
	if (g < B.REMOTE_DROP) return { pos: handWorld('AYAH', g, 'R'), rot: 0, state: 'held', holder: { id: 'AYAH', arm: 'R' }, bottom };
	const { at } = REMOTE_FALL;
	const b = bounce(g, B.REMOTE_DROP, at.y, PROP.remote.h / 2, 0.3, 0);
	const t = clamp01((g - B.REMOTE_DROP) / Math.max(1, REMOTE_PRESS - B.REMOTE_DROP));
	return {
		pos: { x: at.x - 6 * ease(t), y: b.y, z: at.z + 4 * ease(t) },
		rot: 160 * ease(t),
		state: b.resting || g >= REMOTE_PRESS ? 'rest' : 'fall',
		support: 0,
		bottom,
	};
};

/* ---------------- Fried chicken ---------------- */

/** Chicken on the cooking show plate, inside the TV world just behind the portal plane. */
const CHICKEN_TV: V3 = { x: PORTAL_HAND.x, y: PORTAL_HAND.y - 2, z: -6 };
const chickenSofaSpot = () => {
	const fr = sofaHalfFrame(B.CHICKEN_SOFA, 'R');
	return { x: fr.o.x + 55, y: 58 + 4.5, z: fr.o.z + 34 };
};
const CHICKEN_FLOOR = { x: -150, y: 4.5, z: 560 };

export const chickenAt = (g: number): PropState | null => {
	const bottom = -4.5;
	if (g < B.CHICKEN_GRIP) return { pos: CHICKEN_TV, rot: 0, state: 'tv', bottom };
	if (g < B.TOSS) {
		const h = handWorld('REXLOX', g, 'R');
		return { pos: { ...h, y: h.y - 5 }, rot: -20, state: 'held', holder: { id: 'REXLOX', arm: 'R' }, bottom };
	}
	if (g < B.CHICKEN_SOFA) {
		const h = handWorld('REXLOX', B.TOSS, 'R');
		const s = chickenSofaSpot();
		const t = (g - B.TOSS) / (B.CHICKEN_SOFA - B.TOSS);
		// Parabola: rises 70 cm above the straight line at the middle.
		return { pos: { x: lerp(h.x, s.x, t), y: lerp(h.y - 5, s.y, t) + 4 * 70 * t * (1 - t), z: lerp(h.z, s.z, t) }, rot: -20 + 400 * t, state: 'fall', bottom };
	}
	if (g < B.SOFA_BREAK) {
		const s = chickenSofaSpot();
		return { pos: s, rot: 20, state: 'rest', support: 58, bottom };
	}
	const s = chickenSofaSpot();
	const all = bounce(1e9, B.SOFA_BREAK, s.y, CHICKEN_FLOOR.y, 0.3, 220);
	const b = bounce(g, B.SOFA_BREAK, s.y, CHICKEN_FLOOR.y, 0.3, 220);
	const t = clamp01((g - B.SOFA_BREAK) / Math.max(1, all.contacts[0] - B.SOFA_BREAK));
	return {
		pos: { x: lerp(s.x, CHICKEN_FLOOR.x, t), y: b.y, z: lerp(s.z, CHICKEN_FLOOR.z, t) },
		rot: 20 + 300 * ease(t),
		state: b.resting || g > all.contacts[0] + 8 ? 'rest' : 'fall',
		support: 0,
		bottom,
	};
};
export const CHICKEN_FLOOR_CONTACTS = bounce(1e9, B.SOFA_BREAK, 58 + 4.5, 4.5, 0.3, 220).contacts;

/* ---------------- iPhone carton ---------------- */

/** One carton of new iPhones: 40 × 28 × 30 cm, gripped at its top edge. */
const CARTON_TV: V3 = { x: PORTAL_HAND.x, y: PORTAL_HAND.y - 16, z: -10 };
const CARTON_FALL = (() => {
	const h = handWorld('REXLOX', B.CARTON_DROP, 'R');
	const y0 = h.y - 2 - PROP.carton.h / 2;
	return { at: { ...h, y: y0 }, contacts: bounce(1e9, B.CARTON_DROP, y0, PROP.carton.h / 2, 0.12, 0).contacts };
})();
export const CARTON_CONTACTS = CARTON_FALL.contacts;

export const cartonAt = (g: number): PropState | null => {
	const bottom = -PROP.carton.h / 2;
	if (g < B.CH_PHONE) return null;
	if (g < B.CARTON_GRIP) return { pos: CARTON_TV, rot: 0, state: 'tv', bottom };
	if (g < B.CARTON_DROP) {
		const h = handWorld('REXLOX', g, 'R');
		return { pos: { ...h, y: h.y - 2 - PROP.carton.h / 2 }, rot: 0, state: 'held', holder: { id: 'REXLOX', arm: 'R' }, bottom };
	}
	const { at } = CARTON_FALL;
	const b = bounce(g, B.CARTON_DROP, at.y, PROP.carton.h / 2, 0.12, 0);
	return { pos: { ...at, y: b.y }, rot: 0, state: b.resting || g > CARTON_CONTACTS[0] + 4 ? 'rest' : 'fall', support: 0, bottom };
};

/* ---------------- T-Rex (inside the TV world only) ---------------- */

/**
 * Head pose: the jaw point (between the jaws) and an opening 0..1. Approaches
 * from the right deep inside the jungle, bites the rear deck edge at B.BITE and
 * stays clamped while it drags the car back; leaves with the car.
 */
export const trexAt = (g: number) => {
	if (g < B.TREX_IN || g >= B.PORTAL_CLOSE) return null;
	const bite = carPoint(Math.max(g, B.TREX_IN), BITE_AT.u, BITE_AT.v, BITE_AT.w);
	const start: V3 = { x: 520, y: 150, z: -700 };
	if (g < B.BITE) {
		const t = ease((g - B.TREX_IN) / (B.BITE - B.TREX_IN));
		const target = carPoint(B.BITE, BITE_AT.u, BITE_AT.v, BITE_AT.w);
		const jaw = { x: lerp(start.x, target.x, t), y: lerp(start.y, target.y + 10, t), z: lerp(start.z, target.z - 20, t) };
		return { jaw, open: g < B.BITE - 10 ? 0.25 + 0.75 * rampF(g, B.BITE - 30, B.BITE - 10) : 1 - rampF(g, B.BITE - 6, B.BITE), clamped: false };
	}
	// Clamped: jaw follows the bitten point; tug sway while pulling.
	return { jaw: { ...bite, y: bite.y + 1 }, open: 0, clamped: true };
};

/* ---------------- Portal ---------------- */

export const portalOpen = (g: number) => g >= B.TOUCH && g < B.PORTAL_CLOSE;
/** Portal glow strength 0..1 (opens at the touch, closes at "tertutup"). */
export const portalGlow = (g: number) => (g < B.TOUCH ? 0 : g < B.PORTAL_CLOSE ? Math.min(1, (g - B.TOUCH) / 6) : Math.max(0, 1 - (g - B.PORTAL_CLOSE) / 8));

/** Ripple discs on the screen plane: where something crosses, covering the part that is inside. */
export type Ripple = { id: string; x: number; y: number; r: number };
export const ripplesAt = (g: number): Ripple[] => {
	const out: Ripple[] = [];
	/** Splash at the entry point (where the fist first met the plane): full size at once, then holds and shrinks. */
	const disc = (id: string, at: number, dy: number, r0: number, close: number, shrink: number) => {
		if (g < at || g >= shrink) return;
		const h = handWorld('REXLOX', at + 2, 'R');
		const r = g < at + 6 ? r0 * (0.75 + 0.25 * ((g - at) / 6)) : g < close ? r0 : r0 * (1 - (g - close) / Math.max(1, shrink - close));
		if (r > 0.5) out.push({ id, x: h.x, y: h.y + dy, r });
	};
	disc('rex-hand', B.TOUCH, 0, 15, B.CHICKEN_OUT - 4, B.CHICKEN_OUT + 6);
	disc('carton', B.CARTON_TOUCH, -8, 30, B.CARTON_OUT - 2, B.CARTON_OUT + 8);
	// Ayah's fist while it is behind the portal plane (dragged in at the end).
	const ah = handWorld('AYAH', g, 'L');
	const inside = g >= B.AYAH_GRIP && g < B.RELEASE && ah.z < 0.5;
	if (inside) out.push({ id: 'ayah-hand', x: ah.x, y: ah.y, r: 13 });
	return out;
};

/** Is the hand at the portal plane inside a ripple (the declared crossing)? */
export const inRipple = (g: number, p: V3) => ripplesAt(g).some((r) => Math.hypot(p.x - r.x, p.y - r.y) <= r.r + 2);

/* ---------------- TV channel ---------------- */

export type Channel = 'cook' | 'phone' | 'car' | 'dino';
export const channelAt = (g: number): Channel => (g < B.CH_PHONE ? 'cook' : g < B.CH_CAR ? 'phone' : g < B.CH_DINO ? 'car' : 'dino');
/** White channel flash 0..1 (one short flash at every switch). */
export const channelFlash = (g: number) => {
	const at = [B.CH_PHONE, B.CH_CAR, B.CH_FLASH];
	for (const a of at) if (g >= a && g < a + 8) return 1 - (g - a) / 8;
	return 0;
};

/** Ibu's door on the right wall: 0 closed … 1 open. */
export const doorOpen = (g: number) => rampF(g, B.DOOR - 6, B.DOOR + 6) * (1 - rampF(g, B.IBU_STOP + 10, B.IBU_STOP + 30) * 0.6);

export const SUPPORTS = { floor: 0, sofaSeat: SOFA.seat + 14, tvFloor: TV.ay0 };
export { carVisible, sF, CAR, castAt, REX_TV };
