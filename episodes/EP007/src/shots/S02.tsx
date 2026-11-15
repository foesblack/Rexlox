import { useCurrentFrame } from 'remotion';
import { AYAH_TUKANG, ComicText, DayTitle, RobloxHud, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { build, hammer, hammerHits } from '../rig/poses';
import { BuildPlot } from '../sets/Ep7Sets';
import { House } from '../props/Buildings';
import { Overlay } from '../props/Overlay';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 2–3 — "Hari pertama! Ayah mencoba membangun rumah pertamanya!" */
export const S02 = () => {
	const { len, c } = useShot();
	const c3 = c(3).s;
	const B = c3 + 30;
	return (
		<>
			{/* Cut 1: establishing + HARI 1 */}
			<CutShot
				from={0}
				to={c3}
				keys={cam(0.95, 1.02, 0, -200, 0, 120)}
				world={<BuildPlot />}
				screen={
					<>
						<RobloxHud players={PLAYERS + 1} />
						<DayTitle text={dayTitleText(1)} at={0} hold={2} />
					</>
				}
			/>
			{/* Cut 2: Ayah building, the house grows block by block */}
			<CutShot
				from={c3}
				to={B}
				keys={cam(1.0, 1.08, 0, 60, 30, 0)}
				world={<Building pFrom={0} pTo={0.45} span={B - c3} pose="build" />}
				screen={<RobloxHud players={PLAYERS + 1} />}
			/>
			{/* Cut 3: hammering close-up, walls keep rising */}
			<CutShot
				from={B}
				to={len}
				keys={cam(1.15, 1.25, -120, 120, 20, 0)}
				world={<Building pFrom={0.45} pTo={0.7} span={len - B} pose="hammer" />}
				screen={<RobloxHud players={PLAYERS + 1} />}
			/>
		</>
	);
};

const Building = ({ pFrom, pTo, span, pose }: { pFrom: number; pTo: number; span: number; pose: 'build' | 'hammer' }) => {
	const f = useCurrentFrame();
	const p = pFrom + (pTo - pFrom) * ramp(f, 0, span);
	const hits = pose === 'hammer' ? hammerHits(span, 14) : [];
	return (
		<>
			<BuildPlot />
			<Overlay>
				<House x={640} y={1300} progress={p} />
			</Overlay>
			<Actor
				spec={AYAH_TUKANG}
				x={300}
				y={feetFor(0.95, 1180, AYAH_H2F)}
				unit={0.95}
				seed={13}
				pose={pose === 'hammer' ? hammer(14, 0, 'left') : build}
				expr="tekad"
				hold={pose === 'hammer' ? 'hammer' : undefined}
				holdArm="left"
			/>
			<Overlay>
				{hits.map((h) => (
					<ComicText key={h} text="TOK!" x={560 + (h % 2) * 40} y={960} at={h} life={12} size={90} />
				))}
			</Overlay>
		</>
	);
};
