import { useCurrentFrame } from 'remotion';
import { DayTitle, dayTitleText } from '../master';
import { useShot } from '../engine';
import { REXLOX } from '../master';
import { Actor } from '../rig/Actor';
import { playDevice, seq, slump, wail, type PoseFn } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { GameOverScreen } from '../props/Ep11Props';
import { SofaRex } from './ep11';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 3–5 — "Hari pertama! Kamu sedang menangis karena kalah bermain Roblox! Tapi tiba-tiba..."
 * Playing on the laptop → GAME OVER → crying (plain tears, no Robux yet) → suspense close-up.
 */
export const S02 = () => {
	const { len, c } = useShot();
	const c4 = c(4).s;
	const c5 = c(5).s;
	return (
		<>
			{/* Cut 1: playing intensely */}
			<CutShot from={0} to={c4} keys={cam(1.0, 1.12, 120, 140)} world={<SofaRex pose={tapping} expr="tekad" />} />
			{/* Cut 2: KALAH! — he bursts into tears */}
			<CutShot from={c4} to={c5} keys={cam(1.05, 1.15, 120, 120, -20, 0)} world={<Lost />} />
			{/* Cut 3: "Tapi tiba-tiba..." — slow push on the crying face */}
			<CutShot
				from={c5}
				to={len}
				keys={cam(1.2, 1.45)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.0, 1060)} unit={2.0} seed={1} pose={slump} expr="sedih" tears={{ mode: 'drip', at: -10 }} enter={0} />
					</HomeScene>
				}
			/>
			<DayTitle text={dayTitleText(1)} at={0} hold={8} />
		</>
	);
};

/** Seated, tapping the laptop fast (smooth). */
const tapping: PoseFn = (f) => ({ armRight: 40 + Math.sin(f / 1.8) * 6, armLeft: -40 + Math.sin(f / 1.8 + 1.6) * 6, headY: 2, headRotate: Math.sin(f / 12) * 2 });

const Lost = () => {
	const f = useCurrentFrame();
	return <SofaRex pose={seq([[0, playDevice], [14, wail]], 10)} expr={[[0, 'kaget'], [14, 'sedih']]} tears={{ mode: 'stream', at: 18 }} screen={<GameOverScreen t={f} />} />;
};
