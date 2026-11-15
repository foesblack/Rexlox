import { useCurrentFrame } from 'remotion';
import { DayTitle, REXLOX, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { bounce, seq, type PoseFn } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { BlockWipe, diveKeys } from '../sets/Ambient';
import { ButtonBeside, Hud, LAPTOP_SCREEN, SofaFamily } from './ep8';
import { CutShot, PLAYERS, cam, feetFor } from './kit';

/**
 * Cues 9–10 — "Hari kedua! Kamu menekan tombol itu lagi!" (the press lands on S06's TING!)
 * HARI 2 at home (Rexlox can't wait), dive into the laptop, then he hurries to the button.
 */
export const S05 = () => {
	const { len, c } = useShot();
	const c10 = c(10).s;
	return (
		<>
			{/* Cut 1: home, eager little bounce on the sofa; dive */}
			<CutShot from={0} to={c10} keys={diveKeys(LAPTOP_SCREEN.x, LAPTOP_SCREEN.y)} world={<SofaFamily rex={{ pose: bounce(8, 10), expr: 'senang', fx: ['sparkle'] }} ayah={{ expr: 'penasaran' }} />} />
			{/* Cut 2: Rexlox hurries back to the button and winds up */}
			<CutShot
				from={c10}
				to={len}
				keys={cam(1.0, 1.12, 20, 60, 30, 0)}
				world={<Approach />}
				screen={
					<>
						<Hud from={100} players={PLAYERS + 2} />
						<BlockWipe />
					</>
				}
			/>
			<DayTitle text={dayTitleText(2)} at={0} hold={8} />
		</>
	);
};

/** Arm raised high above the button, ready to press (eager bob). */
const windUp: PoseFn = (f) => ({ armLeft: -122 + Math.sin(f / 4) * 4, armRight: 20, torsoY: -3, headRotate: 3 });

const Approach = () => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, 24);
	const y = feetFor(1.1, 1060);
	return (
		<>
			<Field seed={5} />
			<ButtonBeside x={300} y={y} unit={1.1} glow={0.9} />
			<Actor spec={REXLOX} x={-80 + p * 380} y={y} unit={1.1} seed={1} anim={(t) => (t < 24 ? 'run' : 'idle')} pose={seq([[0, () => ({})], [24, windUp]], 8)} expr="tekad" enter={0} />
		</>
	);
};
