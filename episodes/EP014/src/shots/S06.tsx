import { useCurrentFrame } from 'remotion';
import { ComicText, RobloxHud } from '../master';
import { ramp, useShot } from '../engine';
import { announce, build, headTurn, panicHead, seq, shock } from '../rig/poses';
import { GROUND, SchoolYard } from '../sets/Ep14Sets';
import { Overlay } from '../props/Overlay';
import { GURU_TAG, Guru, REX_TAG, Rex, chin, move, snap } from './ep14';
import { CutShot, PLAYERS } from './kit';

/** Cue 8 — "Tapi tiba-tiba... dia membangun SEKOLAH!" The school builds itself in stages; Rexlox cannot believe it. */
export const S06 = () => {
	const { len } = useShot();
	const B = 72;
	return (
		<>
			<CutShot
				from={0}
				to={B}
				keys={move(1.0, 1.08, 540, chin(GROUND, 0.85))}
				meta={{ type: 'WIDE', target: 'SEKOLAH', speaker: 'NARATOR', reacts: 'REXLOX', faces: ['IBU_GURU', 'REXLOX'] }}
				world={<Build />}
				screen={<RobloxHud players={PLAYERS + 2} />}
			/>
			<CutShot
				from={B}
				to={len}
				keys={snap(1.25, 1.5, 800, chin(GROUND, 0.85))}
				meta={{ type: 'REACTION', target: 'REXLOX', speaker: 'NARATOR', reacts: 'REXLOX', faces: ['REXLOX'], offscreen: ['IBU_GURU'] }}
				world={
					<SchoolYard>
						<Rex x={800} y={GROUND} unit={0.85} pose={panicHead} expr="kaget" fx={['shock']} nametag={REX_TAG} />
					</SchoolYard>
				}
				screen={
					<Overlay>
						<ComicText text="HAH?!" x={230} y={420} at={2} life={22} size={110} />
					</Overlay>
				}
			/>
		</>
	);
};

const Build = () => {
	const f = useCurrentFrame();
	return (
		<SchoolYard progress={ramp(f, 4, 20) * 0.3 + Math.min(1, Math.max(0, (f - 12) / 44)) * 0.7}>
			<Guru x={260} y={GROUND} unit={0.85} pose={seq([[0, build], [54, announce]], 10)} expr={[[0, 'tekad'], [54, 'senang']]} nametag={GURU_TAG} />
			<Rex x={830} y={GROUND} unit={0.85} pose={seq([[0, headTurn(-1, 0)], [34, shock]], 10)} expr={[[0, 'penasaran'], [34, 'kaget']]} nametag={REX_TAG} />
		</SchoolYard>
	);
};
