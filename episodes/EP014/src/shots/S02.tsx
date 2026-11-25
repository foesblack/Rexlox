import { useCurrentFrame } from 'remotion';
import { ComicText, DayTitle, RobloxHud, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { fall, gesture, headTurn, seq, shock } from '../rig/poses';
import { GROUND, LAVA_Y, ObbyWorld } from '../sets/Ep14Sets';
import { LavaSplash } from '../props/Ep13Props';
import { Overlay } from '../props/Overlay';
import { GURU_TAG, Guru, REX_TAG, Rex, at, chin } from './ep14';
import { CutShot, PLAYERS } from './kit';

/**
 * Cues 2–3 — "Hari pertama!" / "Ibu Guru baru masuk server, tapi langsung jatuh ke LAVA!"
 * She strolls along the first platform, misses the edge and falls into the lava
 * (splash on "LAVA!"). The camera follows her down. Real fall: the lava is drawn
 * in front, so she sinks in.
 */
export const EDGE = 620;
export const SUNK = { x: 700, feet: 1800 };
const STEP_OFF = 92;
const SPLASH = 118;

export const S02 = () => {
	const { len } = useShot();
	return (
		<>
			<CutShot
				from={0}
				to={len}
				keys={[at(0, 1.0, 330, chin(GROUND)), at(78, 1.06, 560, chin(GROUND)), at(SPLASH, 1.12, 660, chin(SUNK.feet), 1030), at(len, 1.25, SUNK.x, chin(SUNK.feet), 1030)]}
				shakes={[{ at: SPLASH, amplitude: 12, durationInFrames: 12 }]}
				meta={{ type: 'TRACK', target: 'IBU_GURU', speaker: 'NARATOR', reacts: 'REXLOX', faces: ['IBU_GURU', 'REXLOX@0-40'], offscreen: ['REXLOX'] }}
				world={<WalkOff />}
				screen={
					<>
						<RobloxHud players={PLAYERS} joinAt={10} />
						<Overlay>
							<ComicText text="PLUNG!" x={830} y={470} at={SPLASH} life={30} size={110} color="#FF4B5C" />
						</Overlay>
					</>
				}
			/>
			<DayTitle text={dayTitleText(1)} at={0} hold={8} y={360} size={190} />
		</>
	);
};

const WalkOff = () => {
	const f = useCurrentFrame();
	const walk = ramp(f, 8, STEP_OFF);
	const drop = Math.min(1, Math.max(0, (f - STEP_OFF) / (SPLASH - STEP_OFF)));
	const x = 400 + (EDGE + 30 - 400) * walk + (SUNK.x - EDGE - 30) * drop;
	const bob = f > SPLASH ? Math.sin((f - SPLASH) / 7) * 8 : 0;
	const y = GROUND + (SUNK.feet - GROUND) * drop * drop + bob;
	return (
		<ObbyWorld platforms={[[-420, EDGE], [1040, 1500, '#FF8A65']]} front={<LavaSplash x={SUNK.x} y={LAVA_Y} at={SPLASH} size={1.3} count={14} />}>
			<Rex x={110} y={GROUND} pose={seq([[0, gesture], [STEP_OFF - 10, shock]], 8)} expr={[[0, 'senang'], [STEP_OFF - 10, 'kaget']]} nametag={REX_TAG} />
			<Guru
				x={x}
				y={y}
				anim={(t) => (t > 8 && t < STEP_OFF ? 'walk' : 'idle')}
				pose={seq([[0, headTurn(1, 0)], [8, () => ({})], [STEP_OFF, fall], [SPLASH + 6, shock]], 6)}
				expr={[[0, 'senang'], [STEP_OFF - 4, 'kaget']]}
				nametag={GURU_TAG}
				shadow={f < STEP_OFF}
				enter={0}
			/>
		</ObbyWorld>
	);
};
