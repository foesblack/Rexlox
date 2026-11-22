import { useCurrentFrame } from 'remotion';
import { ComicText, RobloxHud } from '../master';
import { ramp, useShot } from '../engine';
import { celebrate, proud } from '../rig/poses';
import { RobloxWorld } from '../sets/Ep12Sets';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, REX_TAG, Rex, focus } from './ep12';
import { CutShot, PLAYERS, feetFor } from './kit';

/**
 * Cue 8 — "Setelah belajar, Ibu akhirnya bisa jalan!"
 * Ibu walks forward normally across the plaza; the camera follows her;
 * Rexlox cheers behind. "BISA!" at the end.
 */
export const S06 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={focus(1.15, 1.2, 300, 980, 740, 980)}
			world={<Walk span={len} />}
			screen={
				<>
					<RobloxHud players={PLAYERS + 1} />
					<Overlay>
						<ComicText text="BISA!" x={760} y={520} at={len - 26} life={26} size={110} color="#5EEA6A" />
					</Overlay>
				</>
			}
		/>
	);
};

const Walk = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const stop = span - 14;
	const p = ramp(f, 0, stop);
	return (
		<RobloxWorld crowd={6} seed={5}>
			<Rex x={120 + p * 320} y={feetFor(0.8, 960)} unit={0.8} pose={celebrate(30, 22)} expr="senang" nametag={REX_TAG} />
			<Ibu
				x={220 + p * 540}
				y={feetFor(1.0, 1040)}
				unit={1.0}
				anim={(t) => (t < stop ? 'walk' : 'idle')}
				pose={(t, b) => (t < stop ? {} : proud(t, b))}
				expr="senang"
				nametag={IBU_TAG}
				enter={0}
			/>
		</RobloxWorld>
	);
};
