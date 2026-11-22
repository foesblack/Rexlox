import { useCurrentFrame } from 'remotion';
import { useShot } from '../engine';
import { MovingSofa } from '../props/Ep13Props';

/**
 * Day 3/4 moving sofas. Their motion is a pure function of the GLOBAL frame,
 * so it continues across cuts and shots, and a character riding a sofa uses
 * exactly the same numbers (feet = seat top + the same bob).
 *   sofa 0 (purple) slides around x 300, sofa 1 (teal) around x 720, opposite phase.
 * `moving` 0..1 fades the slide in (they start still on Day 3).
 */
export const SEAT_Y = 1300;
const SOFA_BASE = [300, 720];
const SOFA_AMP = [90, 80];
const SOFA_PERIOD = 96;

export const sofaAt = (i: 0 | 1, g: number, moving = 1) => {
	const x = SOFA_BASE[i] + Math.sin((g / SOFA_PERIOD) * Math.PI * 2 + (i ? Math.PI : 0)) * SOFA_AMP[i] * moving;
	const bob = Math.sin((g / 40) * Math.PI * 2) * 6 * moving;
	return { x, y: SEAT_Y + bob };
};

/** Global frame inside a shot / cut. */
export const useGlobalFrame = () => {
	const f = useCurrentFrame();
	const { from } = useShot();
	return from + f;
};

/** Both sofas (SVG, inside an Overlay / the set's platform slot). */
export const Sofas = ({ g, moving = 1, only }: { g: number; moving?: number; only?: 0 | 1 }) => (
	<>
		{([0, 1] as const)
			.filter((i) => only === undefined || only === i)
			.map((i) => {
				const p = sofaAt(i, g, moving);
				// MovingSofa draws its own bob from t; pass the seat without bob and t = g·moving so both agree.
				return <MovingSofa key={i} x={p.x} y={SEAT_Y} t={g} rock={moving} color={i ? '#3FB5A8' : '#7B6CD9'} />;
			})}
	</>
);
