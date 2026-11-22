import { useCurrentFrame } from 'remotion';
import { ComicText } from '../master';
import { ramp, useShot } from '../engine';
import { playDevice, seq, headTurn, type PoseFn } from '../rig/poses';
import { Overlay } from '../props/Overlay';
import { Watermark } from '../props/Ui';
import { LivingRoom } from './ep12';
import { CutShot, cam } from './kit';

/**
 * Cue 1 — Narator: "Bagaimana kalau IBU kamu ikut main Roblox?!"
 * Home atmosphere: Rexlox plays on the sofa, Ibu walks in curious and peeks
 * at the game. Slow push-in. Watermark on.
 */
export const S01 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.0, 1.14, 0, 80, 0, 20)}
			world={<Hook />}
			screen={
				<>
					<Overlay>
						<ComicText text="?" x={300} y={560} at={44} life={34} size={150} rotate={8} />
					</Overlay>
					<Watermark />
				</>
			}
		/>
	);
};

const ibuIn: PoseFn = (f, b) => seq([[0, () => ({})], [36, headTurn(1, 36)]], 8)(f, b);

const Hook = () => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, 36);
	return (
		<LivingRoom
			rex={{ pose: playDevice, expr: 'senang' }}
			ibu={{ x: -160 + p * 460, pose: ibuIn, expr: [[0, 'senang'], [38, 'penasaran']] }}
		/>
	);
};
