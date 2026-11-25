import { ComicText, RobloxHud } from '../master';
import { useShot } from '../engine';
import { angry, laugh, pointRight, seq } from '../rig/poses';
import { GROUND, ObbyWorld } from '../sets/Ep14Sets';
import { LavaDrips, SignPost } from '../props/Ep14Props';
import { Overlay } from '../props/Overlay';
import { GURU_TAG, Guru, REX_TAG, Rex, chin, move } from './ep14';
import { CutShot, PLAYERS } from './kit';

/** Cue 5 — Rexlox: "HAHAHA! Itu namanya OBBY, Bu!" Two-shot (she climbed out, dripping), then Rexlox and the OBBY sign. */
export const S04 = () => {
	const { len } = useShot();
	const B = 42;
	return (
		<>
			<CutShot
				from={0}
				to={B}
				keys={move(1.05, 1.12, 545, chin(GROUND))}
				meta={{ type: 'TWO-SHOT', target: 'REXLOX + IBU_GURU', speaker: 'REXLOX', reacts: 'IBU_GURU', faces: ['REXLOX', 'IBU_GURU'] }}
				world={
					<ObbyWorld platforms={[[-420, 1010]]}>
						<Rex x={310} y={GROUND} pose={laugh} expr="senang" nametag={REX_TAG} />
						<Guru x={780} y={GROUND} pose={angry} expr="marah" fx={['steam']} nametag={GURU_TAG} />
						<Overlay>
							<LavaDrips x={780} y={1120} />
						</Overlay>
					</ObbyWorld>
				}
				screen={
					<>
						<RobloxHud players={PLAYERS + 1} />
						<Overlay>
							<ComicText text="HAHAHA!" x={300} y={400} at={1} life={32} size={100} />
						</Overlay>
					</>
				}
			/>
			<CutShot
				from={B}
				to={len}
				keys={move(1.3, 1.4, 380, chin(GROUND))}
				meta={{ type: 'MEDIUM', target: 'REXLOX', speaker: 'REXLOX', faces: ['REXLOX'] }}
				world={
					<ObbyWorld platforms={[[-420, 1010]]}>
						<Overlay>
							<SignPost x={620} y={1170} text="OBBY" s={0.9} />
						</Overlay>
						<Rex x={310} y={GROUND} pose={seq([[0, laugh], [10, pointRight]], 8)} expr="senang" nametag={REX_TAG} />
					</ObbyWorld>
				}
				screen={<RobloxHud players={PLAYERS + 1} />}
			/>
		</>
	);
};
