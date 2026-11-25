import { ComicText, RobloxHud } from '../master';
import { useShot } from '../engine';
import { fingerWag, panicHead, shock } from '../rig/poses';
import { RobloxWorld } from '../sets/Ep12Sets';
import { Overlay } from '../props/Overlay';
import { GURU_TAG, Guru, REX_TAG, Rex, chin, move, snap } from './ep14';
import { CutShot, PLAYERS } from './kit';

/** Cue 22 — Rexlox: "HAAAAH?! DI ROBLOX JUGA ULANGAN?!" Reaction zoom, then both: he panics, she smiles. */
export const S17 = () => {
	const { len } = useShot();
	const B = 32;
	return (
		<>
			<CutShot
				from={0}
				to={B}
				keys={snap(1.15, 1.5, 540, chin(1400))}
				shakes={[{ at: 1, amplitude: 12, durationInFrames: 12 }]}
				meta={{ type: 'CLOSE', target: 'REXLOX', speaker: 'REXLOX', faces: ['REXLOX'] }}
				world={
					<RobloxWorld crowd={6} seed={18}>
						<Rex x={540} y={1400} pose={shock} expr="kaget" fx={['shock']} />
					</RobloxWorld>
				}
				screen={
					<Overlay>
						<ComicText text="HAAAAH?!" x={540} y={330} at={1} life={28} size={130} color="#FF4B5C" />
					</Overlay>
				}
			/>
			<CutShot
				from={B}
				to={len}
				keys={move(1.0, 1.1, 545, chin(1400))}
				meta={{ type: 'TWO-SHOT', target: 'REXLOX + IBU_GURU', speaker: 'REXLOX', reacts: 'IBU_GURU', faces: ['REXLOX', 'IBU_GURU'] }}
				world={
					<RobloxWorld crowd={6} seed={18}>
						<Rex x={310} y={1400} pose={panicHead} expr="kaget" fx={['sweat']} nametag={REX_TAG} />
						<Guru x={785} y={1400} pose={fingerWag} expr="senang" nametag={GURU_TAG} />
					</RobloxWorld>
				}
				screen={<RobloxHud players={PLAYERS + 2} />}
			/>
		</>
	);
};
