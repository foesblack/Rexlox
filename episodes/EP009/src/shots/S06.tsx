import { useCurrentFrame } from 'remotion';
import { DayTitle, REXLOX, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { run } from '../rig/poses';
import { Birds, Crowd } from '../sets/Ambient';
import { ShopFront, Street } from '../sets/Ep9Sets';
import { HomeHallway } from '../sets/HomeHallway';
import { CutShot, cam, feetFor } from './kit';

/** Cues 10–12 — "Hari kedua! Pagi-pagi, sebelum berangkat sekolah... Kamu kembali ke toko misterius itu!" */
export const S06 = () => {
	const { len, c } = useShot();
	const c11 = c(11).s;
	const c12 = c(12).s;
	return (
		<>
			{/* Cut 1: bright morning street */}
			<CutShot
				from={0}
				to={c11}
				keys={cam(0.95, 1.03, 0, -80, 0, 50)}
				world={
					<>
						<Street time="pagi" />
						<Birds y={220} count={4} />
						<Crowd count={6} yMin={1130} yMax={1175} unit={0.32} seed={6} tags={0} />
					</>
				}
			/>
			{/* Cut 2: Rexlox bursts out of the front door */}
			<CutShot from={c11} to={c12} keys={cam(1.0, 1.06, -40, 40, 60, 0)} world={<OutTheDoor span={c12 - c11} />} />
			{/* Cut 3: he runs back to the mysterious shop */}
			<CutShot from={c12} to={len} keys={cam(0.95, 1.05, -60, 120, 80, -40)} world={<RunToShop span={len - c12} />} />
			<DayTitle text={dayTitleText(2)} at={0} hold={8} />
		</>
	);
};

const OutTheDoor = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	return (
		<>
			<HomeHallway floorY={1500} doorOpen={ramp(f, 0, 10)} />
			<Actor spec={REXLOX} x={100 + ramp(f, 4, span) * 700} y={feetFor(1.0, 1080)} unit={1.0} seed={1} anim="run" pose={run} expr="senang" enter={0} />
		</>
	);
};

const RunToShop = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, Math.max(1, span - 10));
	return (
		<>
			<ShopFront time="pagi" />
			<Actor spec={REXLOX} x={-120 + p * 440} y={1340} unit={0.95} seed={1} anim={(t) => (t < span - 10 ? 'run' : 'idle')} pose={run} expr="senang" enter={0} />
		</>
	);
};
