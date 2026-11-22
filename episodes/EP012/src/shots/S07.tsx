import { useCurrentFrame } from 'remotion';
import { RobloxHud } from '../master';
import { ramp, useShot } from '../engine';
import { sneak } from '../rig/poses';
import { RobloxWorld } from '../sets/Ep12Sets';
import { KeyQuest } from '../props/Ep12Props';
import { Overlay } from '../props/Overlay';
import { REX_TAG, Rex } from './ep12';
import { CutShot, PLAYERS, cam, feetFor } from './kit';

/**
 * Cue 9 — "Tapi kamu masih sibuk mencari KUNCI EMAS yang hilang!"
 * The mission is introduced on Day 1: Rexlox sneaks around searching; the
 * quest panel shows a GoldenKey silhouette with "?" — where it is stays a
 * secret until Day 4.
 */
export const S07 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.1, 1.2, 0, 60, 40, 0)}
			world={<Search span={len} />}
			screen={
				<>
					<RobloxHud players={PLAYERS + 1} />
					<Overlay>
						{/* GoldenKey goal panel (KeyQuest draws the GoldenKey silhouette) */}
						<KeyQuest at={8} x={540} y={420} />
					</Overlay>
				</>
			}
		/>
	);
};

const Search = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, span);
	return (
		<RobloxWorld crowd={6} seed={6}>
			<Rex x={260 + p * 420} y={feetFor(1.0, 1060)} unit={1.0} anim="walk" animSpeed={0.55} pose={sneak} expr="penasaran" nametag={REX_TAG} enter={0} />
		</RobloxWorld>
	);
};
