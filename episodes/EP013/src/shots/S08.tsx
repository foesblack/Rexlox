import { ComicText, DayTitle, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { headTurn, panicHead, proud, seq } from '../rig/poses';
import { LivingLava, PLATFORM } from '../sets/Ep13Sets';
import { MoveArrow } from '../props/Ep13Props';
import { Overlay } from '../props/Overlay';
import { Rex, focus } from './ep13';
import { Sofas, useGlobalFrame } from './sofas';
import { CutShot } from './kit';

/**
 * Cues 22–26 — "Hari ketiga!" / "Kamu akhirnya sampai di RUANG TAMU!" /
 * "Tapi sofanya BERGERAK SENDIRI!"
 * Rexlox arrives on the doorway step: the living room is lava, two sofas float
 * in it (still) — wide shot. Then the sofas start sliding by themselves
 * (arrows show the direction) and he panics.
 */
export const S08 = () => {
	const { len, c } = useShot();
	const c25 = c(25).s;
	return (
		<>
			<CutShot from={0} to={c25} keys={focus(1.05, 1.15, 420, 1080, 380, 1080)} world={<Arrive />} />
			<CutShot
				from={c25}
				to={len}
				keys={focus(1.05, 0.98, 520, 1180, 540, 1160)}
				world={<Moving />}
				screen={
					<Overlay>
						<ComicText text="HAH?!" x={240} y={620} at={4} life={30} size={110} />
					</Overlay>
				}
			/>
			<DayTitle text={dayTitleText(3)} at={0} hold={8} />
		</>
	);
};

const Arrive = () => {
	const g = useGlobalFrame();
	return (
		<LivingLava platforms={<Sofas g={g} moving={0} />}>
			<Rex x={PLATFORM.livingStart.x} y={PLATFORM.livingStart.y} pose={seq([[0, proud], [40, headTurn(1, 40)]], 10)} expr={[[0, 'senang'], [40, 'penasaran']]} />
		</LivingLava>
	);
};

const Moving = () => {
	const g = useGlobalFrame();
	const { from } = useShot();
	const m = ramp(g - from, 0, 20);
	return (
		<LivingLava
			platforms={
				<>
					<Sofas g={g} moving={m} />
					<MoveArrow x={300} y={1080} dir={1} at={4} />
					<MoveArrow x={720} y={1080} dir={-1} at={10} />
				</>
			}
		>
			<Rex x={PLATFORM.livingStart.x} y={PLATFORM.livingStart.y} pose={panicHead} expr="kaget" fx={['sweat']} />
		</LivingLava>
	);
};
