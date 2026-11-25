import { ComicText, RobloxHud } from '../master';
import { useShot } from '../engine';
import { chase, panicRun } from '../rig/poses';
import { GROUND, ScrollStreet } from '../sets/Ep14Sets';
import { SpeedLines } from '../props/SpeedLines';
import { Overlay } from '../props/Overlay';
import { Guru, Rex, chin, snap } from './ep14';
import { CutShot, PLAYERS } from './kit';

/** Cue 15 — Ibu Guru: "HEI! PR KAMU BELUM SELESAI!" Running close-up, then Rexlox's panicked reaction. */
export const S12 = () => {
	const { len } = useShot();
	const B = 42;
	return (
		<>
			<CutShot
				from={0}
				to={B}
				keys={snap(1.2, 1.45, 540, chin(GROUND))}
				shakes={[{ at: 2, amplitude: 9, durationInFrames: 12 }]}
				meta={{ type: 'CLOSE', target: 'IBU_GURU', speaker: 'IBU_GURU', faces: ['IBU_GURU'] }}
				world={
					<ScrollStreet speed={18}>
						<Guru x={540} y={GROUND} anim="run" pose={chase} expr="marah" fx={['steam']} enter={0} />
					</ScrollStreet>
				}
				screen={
					<>
						<RobloxHud players={PLAYERS + 2} />
						<Overlay>
							<ComicText text="HEI!" x={230} y={380} at={1} life={30} size={120} color="#FF4B5C" />
						</Overlay>
					</>
				}
			/>
			<CutShot
				from={B}
				to={len}
				keys={snap(1.25, 1.45, 540, chin(GROUND))}
				meta={{ type: 'REACTION', target: 'REXLOX', speaker: 'IBU_GURU', reacts: 'REXLOX', faces: ['REXLOX'] }}
				world={
					<ScrollStreet speed={20}>
						<Rex x={540} y={GROUND} anim="run" pose={panicRun} expr="kaget" fx={['sweat']} enter={0} />
					</ScrollStreet>
				}
				screen={<SpeedLines intensity={0.6} />}
			/>
		</>
	);
};
