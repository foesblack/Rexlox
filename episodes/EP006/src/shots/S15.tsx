import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { shock } from '../rig/poses';
import { SchoolExterior } from '../sets/Sets';
import { Fence, Overlay } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cues 25–26 — Rexlox behind the bars: "BU! INI SEKOLAH APA PENJARA?!" */
export const S15 = () => {
	const { len, c } = useShot();
	const c26 = c(26).s;
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.2, x: 0, y: -60 },
				{ frame: c26, zoom: 1.06, x: 0, y: 0 },
				{ frame: len, zoom: 1.16, x: 30, y: -40 },
			]}
			shakes={[
				{ at: 0, amplitude: 12, durationInFrames: 10 },
				{ at: c26, amplitude: 8, durationInFrames: 8 },
			]}
			world={
				<>
					<SchoolExterior />
					<Actor
						spec={REXLOX}
						x={540}
						y={1880}
						unit={1.35}
						seed={1}
						speaker="REXLOX"
						expr={[
							[0, 'kaget'],
							[c26, 'sedih'],
						]}
						pose={shock}
					/>
					{/* Bars in front of Rexlox: he is stuck inside */}
					<Overlay>
						<Fence groundY={2300} height={2600} x0={110} x1={1000} gap={290} />
					</Overlay>
				</>
			}
		/>
	);
};
