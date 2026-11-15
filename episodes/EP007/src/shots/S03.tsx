import { useCurrentFrame } from 'remotion';
import { AYAH_TUKANG, ComicText, RobloxHud } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { proud, shock } from '../rig/poses';
import { BuildPlot } from '../sets/Ep7Sets';
import { House } from '../props/Buildings';
import { DustCloud } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 4–6 — "Tapi begitu selesai... BRUK! ATAPNYA MALAH ROBOH!" */
export const S03 = () => {
	const { len, c } = useShot();
	const c5 = c(5).s; // BRUK!
	const c6 = c(6).s;
	return (
		<>
			{/* Cut 1: roof drops in, the house is finished, Ayah proud */}
			<CutShot
				from={0}
				to={c5}
				keys={cam(1.0, 1.06, 0, 40, 0, -20)}
				world={<Finished />}
				screen={<RobloxHud players={PLAYERS + 1} />}
			/>
			{/* Cut 2: BRUK! the roof caves in, big shake */}
			<CutShot
				from={c5}
				to={c6}
				keys={cam(1.12, 1.18, 60, -40)}
				shakes={[{ at: 0, amplitude: 22, durationInFrames: 14 }]}
				world={<Collapse cFrom={0} cTo={0.45} span={c6 - c5} />}
				screen={
					<Overlay>
						<ComicText text="BRUK!" x={540} y={520} at={0} life={18} size={150} color="#FF4B5C" />
					</Overlay>
				}
			/>
			{/* Cut 3: the whole house falls apart; Ayah shocked in front */}
			<CutShot
				from={c6}
				to={len}
				keys={cam(1.0, 1.08, 0, 40, -20, 0)}
				shakes={[{ at: 4, amplitude: 14, durationInFrames: 16 }]}
				world={<Collapse cFrom={0.45} cTo={1} span={len - c6} withAyah />}
				screen={<RobloxHud players={PLAYERS + 1} />}
			/>
		</>
	);
};

const Finished = () => {
	const f = useCurrentFrame();
	return (
		<>
			<BuildPlot />
			<Overlay>
				<House x={600} y={1300} progress={0.7 + 0.3 * ramp(f, 0, 22)} />
			</Overlay>
			<Actor spec={AYAH_TUKANG} x={270} y={feetFor(0.9, 1200, AYAH_H2F)} unit={0.9} seed={13} pose={proud} expr="senang" hold="hammer" fx={f > 24 ? ['sparkle'] : undefined} />
		</>
	);
};

const Collapse = ({ cFrom, cTo, span, withAyah = false }: { cFrom: number; cTo: number; span: number; withAyah?: boolean }) => {
	const f = useCurrentFrame();
	const cc = cFrom + (cTo - cFrom) * ramp(f, 0, Math.max(1, span * 0.8));
	return (
		<>
			<BuildPlot />
			<Overlay>
				<House x={600} y={1300} collapse={cc} />
				<DustCloud x={600} y={1300} progress={withAyah ? ramp(f, 0, span) : ramp(f, 4, span + 10) * 0.6} size={0.9} />
			</Overlay>
			{withAyah ? (
				<Actor spec={AYAH_TUKANG} x={290} y={feetFor(1.0, 1180, AYAH_H2F)} unit={1.0} seed={13} pose={shock} expr="kaget" hold="hammer" fx={['sweat']} />
			) : null}
		</>
	);
};
