import { useCurrentFrame } from 'remotion';
import { RobloxHud } from '../master';
import { ramp, useShot } from '../engine';
import { laugh, pointRight, seq } from '../rig/poses';
import { RobloxWorld } from '../sets/Ep12Sets';
import { KeyCap } from '../props/Ep12Props';
import { Overlay } from '../props/Overlay';
import { REX_TAG, Rex, focus } from './ep12';
import { CutShot, PLAYERS, feetFor } from './kit';

/**
 * Cue 7 — Rexlox: "HAHA! Pencet W, Bu!"
 * Rexlox (in Roblox, nametag) laughs, then points: a big "W" key pops up with
 * a "forward" arrow and gets pressed (UI click).
 */
export const S05 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={focus(1.3, 1.4, 440, 960, 500, 960)}
			world={
				<RobloxWorld crowd={6} seed={4}>
					<Rex x={360} y={feetFor(1.0, 1040)} unit={1.0} pose={seq([[0, laugh], [30, pointRight]], 10)} expr="senang" nametag={REX_TAG} />
				</RobloxWorld>
			}
			screen={
				<>
					<RobloxHud players={PLAYERS + 1} />
					<WKey />
				</>
			}
		/>
	);
};

const WKey = () => {
	const f = useCurrentFrame();
	return (
		<Overlay>
			<KeyCap x={800} y={800} at={30} pressed={ramp(f, 36, 39) - ramp(f, 44, 48)} s={0.9} />
		</Overlay>
	);
};
