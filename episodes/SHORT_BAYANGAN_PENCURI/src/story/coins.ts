import { bez3, clamp, easeIn, lerp, lerp3, smooth, type V3 } from './ease';
import { bucketPoint, bucketSlot } from './bucket';
import { pocketAt } from './ik';
import { lampLevel } from './lamps';
import { rexCoin, rexPose } from './rexlox';
import { shadowAt, shadowHand, silHand, silHip } from './shadows';
import { BAG_X } from './geometry';
import { C05_FLOOR, C_P1, C_STACK, COIN_TILT, SIL_Z } from './stage';

/**
 * Coin controller — SIX coins C01…C06, each with exactly one owner on every
 * frame (continuity_events.json). A coin moves only while a hand holds it,
 * or while it falls / is poured; it never teleports at a cut. Coins inside a
 * bag or a pocket are hidden (the bag shows a bulge and gold glints instead).
 */
export const COIN_IDS = ['C01', 'C02', 'C03', 'C04', 'C05', 'C06'] as const;
export type CoinId = (typeof COIN_IDS)[number];
export type Owner = 'pedestal' | 'bucket_trap' | 'rexlox_hand' | 'rexlox_pocket' | 'shadow_hand' | 'shadow_bag' | 'falling' | 'rexlox_bucket' | 'pouring';

type Seg =
	| { from: number; kind: 'rest'; at: V3; owner: 'pedestal' | 'bucket_trap' }
	| { from: number; kind: 'rex'; side: 'L' | 'R' }
	| { from: number; kind: 'pocket' }
	| { from: number; kind: 'shadow'; who: 'A' | 'B'; side: 'L' | 'R'; off?: V3 }
	| { from: number; kind: 'bag' }
	| { from: number; kind: 'fall'; land: number; slot: number }
	| { from: number; kind: 'bucket'; slot: number }
	| { from: number; kind: 'pour'; into: number };

/** Rip of the bag (SH10) and the six drops into the bucket (SH11, pings 1020…1055). */
export const RIP = 1002;
const drop = (i: number) => ({ leave: 1011 + 7 * i, land: 1020 + 7 * i });
const pour = (i: number) => ({ leave: 1098 + 3 * i, into: 1106 + 3 * i });

const tail = (i: number): Seg[] => [
	{ from: drop(i).leave, kind: 'fall', land: drop(i).land, slot: i },
	{ from: drop(i).land, kind: 'bucket', slot: i },
	{ from: pour(i).leave, kind: 'pour', into: pour(i).into },
	{ from: pour(i).into, kind: 'pocket' },
];

export const COIN_SEGS: Record<CoinId, Seg[]> = {
	C01: [
		{ from: 0, kind: 'rest', at: C_P1, owner: 'pedestal' },
		{ from: 18, kind: 'shadow', who: 'A', side: 'R' }, // snatched (contact 18), back to the wall by 27
		{ from: 36, kind: 'bag' },
		{ from: 106, kind: 'shadow', who: 'A', side: 'R' }, // shown off in SH02
		{ from: 127, kind: 'bag' },
		...tail(0),
	],
	C02: [{ from: 0, kind: 'rest', at: C_STACK[0], owner: 'pedestal' }, { from: 188, kind: 'shadow', who: 'A', side: 'R', off: [-0.2, 0, 0] }, { from: 207, kind: 'bag' }, ...tail(1)],
	C03: [{ from: 0, kind: 'rest', at: C_STACK[1], owner: 'pedestal' }, { from: 188, kind: 'shadow', who: 'A', side: 'R' }, { from: 207, kind: 'bag' }, ...tail(2)],
	C04: [{ from: 0, kind: 'rest', at: C_STACK[2], owner: 'pedestal' }, { from: 188, kind: 'shadow', who: 'A', side: 'R', off: [0.2, 0, 0] }, { from: 207, kind: 'bag' }, ...tail(3)],
	C05: [
		{ from: 0, kind: 'pocket' },
		{ from: 260, kind: 'rex', side: 'R' }, // out of the pocket
		{ from: 270, kind: 'rest', at: C05_FLOOR, owner: 'bucket_trap' }, // on the floor, bucket over it at 278
		{ from: 331, kind: 'shadow', who: 'A', side: 'L' }, // from under the lifted lip
		{ from: 340, kind: 'bag' },
		...tail(4),
	],
	C06: [
		{ from: 0, kind: 'pocket' },
		{ from: 402, kind: 'rex', side: 'L' }, // the last coin, in his palm
		{ from: 471, kind: 'rest', at: C_P1, owner: 'pedestal' },
		{ from: 519, kind: 'rex', side: 'L' },
		{ from: 597, kind: 'shadow', who: 'A', side: 'R' }, // snatched from his hand
		{ from: 610, kind: 'bag' },
		...tail(5),
		{ from: 1236, kind: 'rex', side: 'R' }, // out again to admire (the thieves' hands stop short)
	],
};

const segAt = (id: CoinId, f: number) => {
	const segs = COIN_SEGS[id];
	let i = 0;
	for (let k = 0; k < segs.length; k++) if (segs[k].from <= f) i = k;
	return { seg: segs[i], next: segs[i + 1] };
};

export type CoinFrame = { id: CoinId; owner: Owner; visible: boolean; pos: V3; rot: V3; hidden?: boolean };

/** World point where a coin sits in the bag (also where it leaves from the rip). */
export const bagMouth = (f: number): V3 => {
	const b = bagAt(f);
	return [b.cx, b.cy, SIL_Z + 0.05];
};

export const coinAt = (id: CoinId, f: number): CoinFrame => {
	const { seg, next } = segAt(id, f);
	const flat: V3 = [0, 0, 0];
	const faceCam: V3 = [Math.PI / 2, 0, 0];
	switch (seg.kind) {
		case 'rest':
			// on the easel / tray the coins stand three-quarter to the camera; C05 lies on the floor
			return { id, owner: seg.owner, visible: true, pos: seg.at, rot: seg.owner === 'pedestal' ? [COIN_TILT, 0, 0] : flat };
		case 'rex': {
			const g = rexCoin(f, seg.side);
			return { id, owner: 'rexlox_hand', visible: true, pos: g, rot: [COIN_TILT, 0, 0] };
		}
		case 'pocket': {
			return { id, owner: 'rexlox_pocket', visible: false, pos: pocketAt(rexPose(f)), rot: flat };
		}
		case 'shadow': {
			const h = shadowHand(seg.who, seg.side, f);
			const o = seg.off ?? [0, 0, 0];
			// on its way into the bag the coin rides the in-plane hand, flat to the wall
			return { id, owner: 'shadow_hand', visible: shadowAt(seg.who, f).vis > 0.02, pos: [h[0] + o[0], h[1] + o[1], h[2] + o[2]], rot: h[2] < SIL_Z + 0.2 ? faceCam : flat };
		}
		case 'bag': {
			const m = bagMouth(f);
			return { id, owner: 'shadow_bag', visible: false, hidden: lampLevel(f, 'A') < 0.5 && lampLevel(f, 'B') < 0.5, pos: m, rot: faceCam };
		}
		case 'fall': {
			const t = clamp((f - seg.from) / (seg.land - seg.from));
			const p0 = bagMouth(RIP);
			const p1 = bucketPoint(seg.land, bucketSlot(seg.slot));
			const p = lerp3([p0[0] + 0.12, p0[1] - 0.25, p0[2] + 0.05], p1, smooth(t));
			p[1] = lerp(p0[1] - 0.25, p1[1], easeIn(t));
			return { id, owner: 'falling', visible: true, pos: p, rot: [t * 5.5, 0, t * 2.2] };
		}
		case 'bucket':
			return { id, owner: 'rexlox_bucket', visible: true, pos: bucketPoint(f, bucketSlot(seg.slot)), rot: flat };
		case 'pour': {
			const t = clamp((f - seg.from) / (seg.into - seg.from));
			// from its place in the bucket, over the (tipped) rim, into the pocket
			const slot = COIN_SEGS[id].find((x) => x.kind === 'bucket') as { slot: number };
			const a = bucketPoint(f, bucketSlot(slot.slot));
			const rim = bucketPoint(f, [0, 0.56, -0.3]);
			const b = pocketAt(rexPose(f));
			const p = bez3(a, rim, b, smooth(t));
			return { id, owner: 'pouring', visible: t < 0.92, pos: p, rot: [t * 3, 0, 0] };
		}
	}
	void next;
	return { id, owner: 'pedestal', visible: true, pos: [0, 0, 0], rot: flat };
};

/** Coins inside the bag at f (for the bulge and the glints). */
export const bagCount = (f: number) => COIN_IDS.filter((id) => segAt(id, f).seg.kind === 'bag').length;

/* ---------------- THE bag (one, on the wall) ---------------- */
export type BagFrame = { vis: number; cx: number; cy: number; w: number; h: number; open: number; torn: number; stretch: number; tilt: number; holders: ('A' | 'B')[]; count: number; grips: V3[] };

/** Bag phases: on A's hip → in A's right hand (812) → B grabs the other end (840) → rip (1002), the six coins drop → let go (1050) → on the floor line (1074). */
export const BAG_PHASES = { toHand: 812, bGrab: 840, rip: RIP, release: 1047, landed: 1072 };

const bagCache = new Map<number, BagFrame>();
export const bagAt = (f: number): BagFrame => {
	const hit = bagCache.get(f);
	if (hit) return hit;
	const A = shadowAt('A', f);
	const Bs = shadowAt('B', f);
	const count = f >= RIP ? 0 : bagCount(f);
	// a soft pouch that visibly fills: 0.95 empty → 1.31 with six coins
	const size = 0.95 + 0.06 * Math.min(count, 6);
	const vis = f < 763 ? A.vis : Math.max(A.vis, Bs.vis);
	let out: BagFrame;
	if (f < BAG_PHASES.toHand) {
		const h = silHip(A);
		out = { vis, cx: h[0], cy: h[1] - size * 0.55, w: size, h: size * 1.12, open: 0, torn: 0, stretch: 0, tilt: 0, holders: ['A'], count, grips: [h] };
	} else if (f < BAG_PHASES.bGrab) {
		const g = silHand(A, 'R');
		const k = smooth((f - BAG_PHASES.toHand) / 4);
		const h0 = silHip(A);
		const gx = lerp(h0[0], g[0], k);
		const gy = lerp(h0[1], g[1], k);
		out = { vis, cx: gx, cy: gy - size * 0.55, w: size, h: size * 1.05, open: 0, torn: 0, stretch: 0, tilt: 0, holders: ['A'], count, grips: [[gx, gy, g[2]]] };
	} else if (f < BAG_PHASES.release) {
		const ga = silHand(A, 'R');
		const gb = silHand(Bs, 'L');
		const span = Math.abs(ga[0] - gb[0]);
		const stretch = clamp((span - size) / 1.2);
		const torn = smooth((f - RIP) / 4);
		out = { vis, cx: (ga[0] + gb[0]) / 2, cy: (ga[1] + gb[1]) / 2 - size * 0.45, w: Math.max(size, span), h: size * (1.05 - 0.25 * stretch), open: 0, torn, stretch, tilt: Math.atan2(ga[1] - gb[1], ga[0] - gb[0]) * 0.5, holders: ['A', 'B'], count, grips: [ga, gb] };
	} else {
		// let go: the torn, empty bag slides down the wall to the floor line and stays there
		const g = bagAt(BAG_PHASES.release - 1);
		const k = smooth((f - BAG_PHASES.release) / (BAG_PHASES.landed - BAG_PHASES.release));
		out = { ...g, vis, cx: lerp(g.cx, BAG_X + 0.25, k), cy: lerp(g.cy, 0.28, k), w: lerp(g.w, 0.75, k), stretch: lerp(g.stretch, 0, k), tilt: lerp(g.tilt, 1.35, k), torn: 1, holders: [], count: 0, grips: [] };
	}
	if (bagCache.size > 3000) bagCache.clear();
	bagCache.set(f, out);
	return out;
};
