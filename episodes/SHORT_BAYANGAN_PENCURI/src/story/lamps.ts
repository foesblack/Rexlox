import { clamp, lerp, ramp, smooth, type V3 } from './ease';
import { LAMP_A, LAMP_B_PARK, LAMP_B_SET, LAMP_H } from './stage';

/**
 * Lamp controller (continuity_events.json lamp_events): A on at 0, OFF at 474,
 * ON at 567; B off until 762, then on. A switch press is a contact frame:
 * the light changes on the frame after the click (warm-up / fall-off over a
 * few frames, never an instant pop of the whole picture).
 */
export const LAMP_EVENTS = [
	{ frame: 0, A: true, B: false },
	{ frame: 474, A: false, B: false },
	{ frame: 567, A: true, B: false },
	{ frame: 762, A: true, B: true },
] as const;

export const lampOn = (f: number) => {
	let s: { A: boolean; B: boolean } = { A: true, B: false };
	for (const e of LAMP_EVENTS) if (f >= e.frame) s = { A: e.A, B: e.B };
	return s;
};

/** Light level 0..1 (filament ramp: 3 frames up, 4 frames down). */
export const lampLevel = (f: number, which: 'A' | 'B') => {
	let level = which === 'A' ? 1 : 0;
	let prev = level;
	let at = -1e9;
	for (const e of LAMP_EVENTS) {
		if (e.frame > f) break;
		const v = e[which] ? 1 : 0;
		if (v !== level) {
			prev = level;
			level = v;
			at = e.frame;
		}
	}
	const t = f - at;
	if (t >= 6) return level;
	return level ? lerp(prev, 1, smooth(t / 3)) : lerp(prev, 0, smooth(t / 4));
};

/** Switch rocker 0 (off) / 1 (on), animated by the press (flips over 2 frames ending at the click). */
export const switchState = (f: number, which: 'A' | 'B') => {
	const evs = LAMP_EVENTS.filter((e, i) => i === 0 || e[which] !== LAMP_EVENTS[i - 1][which]);
	let v = evs[0][which] ? 1 : 0;
	for (const e of evs.slice(1)) {
		const target = e[which] ? 1 : 0;
		v = lerp(v, target, clamp((f - (e.frame - 2)) / 2));
	}
	return v;
};

/**
 * Lamp B transform: parked at the right, turned toward the right wing (off),
 * rolled AND turned by Rexlox (both hands on the pole) to the opposite front
 * corner, then the wheel lock. The stand never moves without his hands on it.
 */
export const B_ROLL = { from: 716, to: 738, lock: 742 };
export const lampB = (f: number) => {
	const k = ramp(f, B_ROLL.from, B_ROLL.to);
	const base: V3 = [lerp(LAMP_B_PARK.base[0], LAMP_B_SET.base[0], k), 0, lerp(LAMP_B_PARK.base[2], LAMP_B_SET.base[2], k)];
	const aim = LAMP_B_SET.aim;
	const yawSet = Math.atan2(aim[0] - LAMP_B_SET.base[0], aim[2] - LAMP_B_SET.base[2]);
	const pitchSet = Math.atan2(aim[1] - LAMP_H, Math.hypot(aim[0] - LAMP_B_SET.base[0], aim[2] - LAMP_B_SET.base[2]));
	// the head is set once on its pole; the cart rolls without turning (it only moves with his hands on the handle)
	return { base, yaw: yawSet, pitch: pitchSet };
};

export const lampA = () => {
	const yaw = Math.atan2(LAMP_A.aim[0] - LAMP_A.base[0], LAMP_A.aim[2] - LAMP_A.base[2]);
	const pitch = Math.atan2(LAMP_A.aim[1] - LAMP_H, Math.hypot(LAMP_A.aim[0] - LAMP_A.base[0], LAMP_A.aim[2] - LAMP_A.base[2]));
	return { base: LAMP_A.base, yaw, pitch };
};

/** World position of the lamp head (light source) for a stand transform. */
export const lampHead = (l: { base: V3; yaw: number; pitch: number }): V3 => [l.base[0], LAMP_H, l.base[2]];
/** Point the lamp light aims at (along yaw/pitch, 6 units out). */
export const lampTarget = (l: { base: V3; yaw: number; pitch: number }): V3 => {
	const h = Math.cos(l.pitch);
	return [l.base[0] + Math.sin(l.yaw) * h * 6, LAMP_H + Math.sin(l.pitch) * 6, l.base[2] + Math.cos(l.yaw) * h * 6];
};
/** Switch of lamp B: a box on its pole at hand height, on the side that faces the stage after the roll (turns with the stand). */
export const SWITCH_B_H = 1.22;
export const SWITCH_B_LOCAL: V3 = [0.12, SWITCH_B_H, 0.0];
export const switchBPos = (f: number): V3 => {
	const l = lampB(f);
	const c = Math.cos(l.yaw);
	const s = Math.sin(l.yaw);
	const [x, y, z] = SWITCH_B_LOCAL;
	return [l.base[0] + x * c + z * s, y, l.base[2] - x * s + z * c];
};
