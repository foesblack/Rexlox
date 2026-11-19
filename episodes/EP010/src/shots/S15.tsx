import { ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor, blinkTimes } from '../rig/Actor';
import { seq, shock, type PoseFn } from '../rig/poses';
import { ConfirmScreen } from '../props/Ep10Props';
import { Overlay } from '../props/Overlay';
import { SofaRex } from './ep10';
import { CutShot, cam, feetFor } from './kit';
import { HomeScene } from '../sets/Ambient';

/**
 * Cues 30–31 — "Akhirnya, kamu mencari cara untuk menghentikannya! Dan ternyata... KETEMU!"
 * Searching on the laptop, then the mysterious confirmation screen appears (its text is never readable).
 */
export const S15 = () => {
	const { len, c } = useShot();
	const c31 = c(31).s;
	const KETEMU = 24;
	return (
		<>
			{/* Cut 1: searching on the laptop, blinking */}
			<CutShot from={0} to={c31} keys={cam(1.0, 1.14, 120, 120)} world={<SofaRex pose={tapping} expr="tekad" blinks={blinkTimes(3, c31 - 2, 6)} />} />
			{/* Cut 2: KETEMU! the screen pops up in front of him */}
			<CutShot
				from={c31}
				to={len}
				keys={cam(1.0, 1.06, 0, 120)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.2, 1250)} unit={1.2} seed={1} pose={seq([[0, () => ({})], [KETEMU, shock]], 8)} expr={[[0, 'tekad'], [KETEMU, 'kaget']]} blinks={blinkTimes(3, len - c31 - 2, 6)} blinkFrames={4} fx={['shock']} fxAt={KETEMU} />
					</HomeScene>
				}
				screen={
					<>
						<ConfirmScreen at={KETEMU} buttons={0} y={600} scale={0.78} />
						<Overlay>
							<ComicText text="KETEMU!" x={540} y={300} at={KETEMU} life={22} size={110} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
		</>
	);
};

/** Seated, tapping the laptop fast (both hands bob, smooth). */
const tapping: PoseFn = (f) => ({ armRight: 40 + Math.sin(f / 1.8) * 6, armLeft: -40 + Math.sin(f / 1.8 + 1.6) * 6, headY: 2, headRotate: Math.sin(f / 12) * 2 });
