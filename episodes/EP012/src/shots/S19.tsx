import { useCurrentFrame } from 'remotion';
import { ComicText } from '../master';
import { ramp, useShot } from '../engine';
import { angry, protest, proud, seq, slump } from '../rig/poses';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, REX_TAG, Rex, focus, quickZoom } from './ep12';
import { CutShot, feetFor } from './kit';
import { HouseScene } from './house';

/**
 * Cues 30–31 — Rexlox: "BU! KUNCINYA NGGAK KETEMU-KETEMU!" / Ibu: "Coba Ibu yang cari!"
 * Rexlox frustrated and exhausted (steam, quick zoom); Ibu walks in calm and
 * confident and offers to help.
 */
export const S19 = () => {
	const { len, c } = useShot();
	const c31 = c(31).s;
	return (
		<>
			<CutShot
				from={0}
				to={c31}
				keys={quickZoom(1.3, 1.6, 300, 900)}
				shakes={[{ at: 4, amplitude: 8, durationInFrames: 8 }]}
				world={
					<HouseScene>
						<Rex x={300} y={feetFor(1.0, 1000)} unit={1.0} pose={seq([[0, protest], [40, angry]], 12)} expr="marah" fx={['steam']} nametag={REX_TAG} />
					</HouseScene>
				}
				screen={
					<Overlay>
						<ComicText text="ARGH!" x={760} y={460} at={4} life={30} size={110} color="#FF4B5C" />
					</Overlay>
				}
			/>
			<CutShot from={c31} to={len} keys={focus(1.15, 1.25, 460, 960)} world={<Help span={len - c31} />} />
		</>
	);
};

const Help = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, Math.min(20, span));
	return (
		<HouseScene>
			<Rex x={230} y={feetFor(0.95, 1000)} unit={0.95} pose={slump} expr="sedih" nametag={REX_TAG} />
			<Ibu x={760 - p * 160} y={feetFor(1.0, 1000)} unit={1.0} anim={(t) => (t < 20 ? 'walk' : 'idle')} pose={(t, b) => (t < 20 ? {} : proud(t, b))} expr="senang" fx={['sparkle']} fxAt={22} nametag={IBU_TAG} enter={0} />
		</HouseScene>
	);
};
