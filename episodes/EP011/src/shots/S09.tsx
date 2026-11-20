import { useCurrentFrame } from 'remotion';
import { DayTitle, REXLOX, dayTitleText } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { cryHands, wail } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { SadTV } from '../props/Ep11Props';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep11';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 17–19 — "Hari ketiga! Kamu terus menonton film sedih sepanjang hari!
 * Robux-mu bertambah semakin banyak!" (marathon: the clock races, tears never stop)
 */
export const S09 = () => {
	const { len, c } = useShot();
	const c18 = c(18).s;
	const c19 = c(19).s;
	return (
		<>
			<CutShot from={0} to={c18} keys={cam(0.95, 1.04, 0, 20)} world={<Marathon unit={0.9} x={720} />} screen={<Wallet from={10000} />} />
			<CutShot from={c18} to={c19} keys={cam(1.05, 1.18, 60, 60)} world={<Marathon unit={1.1} x={700} />} screen={<Wallet from={10000} to={40000} countFrames={c19 - c18} />} />
			<CutShot
				from={c19}
				to={len}
				keys={cam(1.2, 1.32)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.0, 1060)} unit={2.0} seed={1} pose={wail} expr="sedih" tears={{ mode: 'stream', at: -10, robux: true, coin: 'fly', target: { x: 540, y: 160 } }} enter={0} />
					</HomeScene>
				}
				screen={<Wallet from={40000} to={90000} countFrames={len - c19} scale={1.1} />}
			/>
			<DayTitle text={dayTitleText(3)} at={0} hold={8} />
		</>
	);
};

const Marathon = ({ unit, x }: { unit: number; x: number }) => {
	const f = useCurrentFrame();
	return (
		<HomeScene>
			<Actor spec={REXLOX} x={x} y={feetFor(unit, 1150)} unit={unit} seed={1} pose={cryHands} expr="sedih" tears={{ mode: 'stream', at: -20, robux: true, coin: 'fly', target: { x: 540, y: 160 } }} />
			<Overlay>
				<SadTV x={250} y={1640} s={0.72} t={f} />
			</Overlay>
		</HomeScene>
	);
};
