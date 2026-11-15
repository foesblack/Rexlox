import { useCurrentFrame } from 'remotion';
import { AYAH_TUKANG, ComicText, DayTitle, RobloxHud, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { build, hammer, hammerHits, proud } from '../rig/poses';
import { BuildPlot } from '../sets/Ep7Sets';
import { House } from '../props/Buildings';
import { Overlay } from '../props/Overlay';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 11–12 — "Hari kedua! Ayah akhirnya berhasil membangun rumah mewah!" */
export const S06 = () => {
	const { len, c } = useShot();
	const c12 = c(12).s;
	const B = c12 + 40;
	return (
		<>
			{/* Cut 1: HARI 2 over the cleared plot */}
			<CutShot
				from={0}
				to={c12}
				keys={cam(0.95, 1.03, 0, -160, 0, 100)}
				world={<BuildPlot />}
				screen={
					<>
						<RobloxHud players={PLAYERS + 1} />
						<DayTitle text={dayTitleText(2)} at={0} hold={0} />
					</>
				}
			/>
			{/* Cut 2: Ayah hammering, the mansion rises fast */}
			<CutShot from={c12} to={B} keys={cam(1.05, 1.12, 40, 80, -30, 0)} world={<Mansion span={B - c12} />} screen={<RobloxHud players={PLAYERS + 1} />} />
			{/* Cut 3: big reveal, Ayah proud */}
			<CutShot
				from={B}
				to={len}
				keys={cam(1.12, 0.98, 0, -60, 0, 60)}
				world={
					<>
						<BuildPlot />
						<Overlay>
							<House x={560} y={1320} variant="mansion" progress={1} />
						</Overlay>
						<Actor spec={AYAH_TUKANG} x={880} y={feetFor(0.85, 1260, AYAH_H2F)} unit={0.85} seed={13} pose={proud} expr="senang" hold="hammer" fx={['sparkle']} />
					</>
				}
				screen={
					<>
						<RobloxHud players={PLAYERS + 1} />
						<Overlay>
							<ComicText text="WAH!" x={300} y={520} at={2} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
		</>
	);
};

const Mansion = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, span) * 0.95;
	return (
		<>
			<BuildPlot />
			<Overlay>
				<House x={640} y={1320} variant="mansion" progress={p} />
			</Overlay>
			<Actor
				spec={AYAH_TUKANG}
				x={260}
				y={feetFor(0.95, 1200, AYAH_H2F)}
				unit={0.95}
				seed={13}
				pose={f % 40 < 20 ? hammer(10, 0, 'left') : build}
				expr="tekad"
				hold="hammer"
				holdArm="left"
			/>
			<Overlay>
				{hammerHits(span, 10)
					.filter((h) => h % 40 < 20)
					.map((h) => (
						<ComicText key={h} text="TOK!" x={500} y={980} at={h} life={9} size={80} />
					))}
			</Overlay>
		</>
	);
};
