import { useCurrentFrame } from 'remotion';
import { AYAH_TUKANG, ComicText, RobloxHud } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { proud, shock } from '../rig/poses';
import { CitySite } from '../sets/Ep7Sets';
import { Skyscraper } from '../props/Buildings';
import { Overlay } from '../props/Overlay';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 25–26 — "Tapi saat hampir selesai... GEDUNGNYA MALAH MIRING!" */
export const S15 = () => {
	const { len, c } = useShot();
	const c26 = c(26).s;
	return (
		<>
			{/* Cut 1: wide, the last floors go on, Ayah proud at the base */}
			<CutShot
				from={0}
				to={c26}
				keys={cam(0.72, 0.78, 0, -560, 0, 40)}
				world={<Tower floorsFrom={10} floorsTo={14} span={c26} lean={0} />}
				screen={<RobloxHud players={PLAYERS + 5} />}
			/>
			{/* Cut 2: the tower leans! creak + shake, Ayah shocked */}
			<CutShot
				from={c26}
				to={len}
				keys={cam(0.74, 0.8, -40, -520, 40, 0)}
				shakes={[{ at: 2, amplitude: 16, durationInFrames: 20 }]}
				world={<Tower floorsFrom={14} floorsTo={14} span={len - c26} lean={12} />}
				screen={
					<Overlay>
						<ComicText text="KREEEK!" x={560} y={420} at={2} life={26} color="#FF4B5C" />
					</Overlay>
				}
			/>
		</>
	);
};

const Tower = ({ floorsFrom, floorsTo, span, lean }: { floorsFrom: number; floorsTo: number; span: number; lean: number }) => {
	const f = useCurrentFrame();
	const floors = floorsFrom + (floorsTo - floorsFrom) * ramp(f, 0, span * 0.85);
	const tilt = lean * ramp(f, 0, 16) + (lean ? Math.sin(f / 3) * 0.6 * (1 - ramp(f, 16, 40)) : 0);
	return (
		<>
			<CitySite />
			<Overlay>
				<Skyscraper x={600} y={1400} s={0.8} floors={floors} lean={tilt} crane={lean === 0} />
			</Overlay>
			<Actor
				spec={AYAH_TUKANG}
				x={230}
				y={feetFor(0.9, 1240, AYAH_H2F)}
				unit={0.9}
				seed={13}
				pose={lean ? shock : proud}
				expr={lean ? 'kaget' : 'senang'}
				hold="hammer"
				fx={lean ? ['sweat'] : undefined}
			/>
		</>
	);
};
