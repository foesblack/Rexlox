import { ComicText, RobloxHud } from '../master';
import { useShot } from '../engine';
import { celebrate, laugh, seq } from '../rig/poses';
import { RobloxWorld } from '../sets/Ep12Sets';
import { Confetti } from '../props/Ep9Props';
import { Overlay } from '../props/Overlay';
import { REX_TAG, Rex, chin, move } from './ep14';
import { CutShot, PLAYERS } from './kit';

/** Cue 19 — Rexlox: "HAHAHA! AKHIRNYA BEBAS!" Light zoom-out while he celebrates. */
export const S15 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={move(1.45, 1.0, 540, chin(1400))}
			meta={{ type: 'MEDIUM', target: 'REXLOX', speaker: 'REXLOX', faces: ['REXLOX'] }}
			world={
				<RobloxWorld crowd={7} seed={15} mood="party">
					<Rex x={540} y={1400} pose={seq([[0, laugh], [30, celebrate(46, 22)]], 10)} expr="senang" fx={['sparkle']} nametag={REX_TAG} />
				</RobloxWorld>
			}
			screen={
				<>
					<RobloxHud players={PLAYERS + 2} />
					<Overlay>
						<Confetti at={26} count={36} seed={15} />
						<ComicText text="BEBAS!" x={830} y={350} at={40} life={30} size={110} color="#5EEA6A" />
					</Overlay>
				</>
			}
		/>
	);
};
