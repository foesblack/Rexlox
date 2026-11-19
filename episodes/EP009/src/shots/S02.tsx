import { useCurrentFrame } from 'remotion';
import { ComicText, DayTitle, REXLOX, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { headTurn, seq, shock } from '../rig/poses';
import { Birds, Crowd } from '../sets/Ambient';
import { ShopFront, Street } from '../sets/Ep9Sets';
import { Overlay } from '../props/Overlay';
import { CutShot, cam, feetFor } from './kit';

/** Cues 2–3 — "Hari pertama! Sepulang sekolah, kamu menemukan toko aneh di pinggir jalan!" */
export const S02 = () => {
	const { len, c } = useShot();
	const c3 = c(3).s;
	const B = c3 + 42;
	return (
		<>
			{/* Cut 1: late afternoon street, Rexlox walking home */}
			<CutShot from={0} to={c3} keys={cam(0.95, 1.03, 0, -60, 0, 40)} world={<WalkHome x0={-80} x1={260} span={c3} />} />
			{/* Cut 2: tracking along the street */}
			<CutShot from={c3} to={B} keys={cam(1.0, 1.06, -120, 40, 160, 0)} world={<WalkHome x0={260} x1={620} span={B - c3} />} />
			{/* Cut 3: he notices the strange shop */}
			<CutShot
				from={B}
				to={len}
				keys={cam(0.95, 1.06, 0, 120, 0, -40)}
				world={
					<>
						<ShopFront banner={0} />
						<Actor
							spec={REXLOX}
							x={300}
							y={1340}
							unit={0.95}
							seed={1}
							pose={seq([[0, headTurn(1, 0)], [14, shock]], 8)}
							expr={[
								[0, 'penasaran'],
								[14, 'kaget'],
							]}
							fx={['shock']}
							fxAt={14}
						/>
						<Overlay>
							<ComicText text="?!" x={200} y={820} at={14} size={130} />
						</Overlay>
					</>
				}
			/>
			<DayTitle text={dayTitleText(1)} at={0} hold={8} />
		</>
	);
};

const WalkHome = ({ x0, x1, span }: { x0: number; x1: number; span: number }) => {
	const f = useCurrentFrame();
	return (
		<>
			<Street />
			<Birds y={240} />
			<Crowd count={5} yMin={1130} yMax={1170} unit={0.32} seed={2} tags={0} />
			<Actor spec={REXLOX} x={x0 + (x1 - x0) * ramp(f, 0, span)} y={feetFor(1.0, 940)} unit={1.0} seed={1} anim="walk" expr="senang" enter={0} />
		</>
	);
};
