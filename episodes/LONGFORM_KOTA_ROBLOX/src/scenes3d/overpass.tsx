import { OVER, segY } from '../three/sets3d';
import { X } from '../three/places';
import type { Vec3 } from '../three/performer';
import { ramp } from './common3d';

/**
 * Shared clock of the flyover crisis (S01 cold open mirrors S08). All values are in S08 frames;
 * S01 maps its frames with `S01_TO_S08` (the jump of S01 at f198 = the jump of S08 at f842).
 */
export const S01_TO_S08 = 644;
/** Segment shift (+X, the segment keeps sliding) and tilt (front end sinks) at an S08 frame. */
export const shiftAt = (f8: number) => 0.2 + 0.6 * ramp(f8, 0, 2300);
export const tiltAt = (f8: number) => 0.035 + 0.02 * ramp(f8, 0, 1800) + 0.32 * ramp(f8, 2372, 2420);
/** Local (place) y on the segment / deck at local x. */
export const yAt = (x: number, f8: number) => (x < OVER.segX0 + shiftAt(f8) - 0.05 ? OVER.deckY : segY(x, shiftAt(f8), tiltAt(f8)));
/** World point on the flyover. */
export const onDeck = (x: number, z: number, f8: number): Vec3 => [X('OVERPASS', x), yAt(x, f8), z];

/** Bus on the segment (centre at segment-local x 3.3) or falling after f8 2380 (empty by then). */
export const BUS_FALL = 2380;
export const BUS_LAND = 2452;
export const busPose = (f8: number) => {
	const sh = shiftAt(f8);
	const t = tiltAt(f8);
	const at = (q: number) => {
		const lx = 3.3 + 4 * q * q;
		let x = OVER.segX0 + sh + lx * Math.cos(t);
		let y = OVER.deckY - lx * Math.sin(t);
		let pitch = -t;
		if (q > 0.45) {
			const d = (q - 0.45) / 0.55;
			y -= y * d * d;
			x += 0.6 * d;
			pitch = -t - 0.7 * d;
		}
		return { x, y, pitch };
	};
	if (f8 < BUS_FALL) return at(0);
	if (f8 < BUS_LAND) return at((f8 - BUS_FALL) / (BUS_LAND - BUS_FALL));
	// on the closed road below: lies flat after the slam (nobody under it, nobody inside)
	return { x: at(1).x, y: 0, pitch: -0.08 * Math.max(0, 1 - (f8 - BUS_LAND) / 10) };
};
/** Rear (emergency) door of the bus, local place coords (the passengers step out here, onto the bridge). */
export const rearDoor = (f8: number): [number, number] => [OVER.segX0 + shiftAt(f8) + 0.3, 0.6];
