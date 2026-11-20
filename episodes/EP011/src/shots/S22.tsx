import { useCurrentFrame } from 'remotion';
import { AYAH, ComicText, REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { flail, wail } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { CoinFlood } from '../rig/Tears';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep11';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/**
 * Cues 40–41 — "HAHAHA! NIATNYA MAU KAYA DARI AIR MATA... MALAH BIKIN AYAH TENGGELAM DALAM ROBUX!"
 * The coins keep rising; Ayah sinks until only his flailing arms and head stick out.
 */
export const S22 = () => {
	const { len, c } = useShot();
	const c41 = c(41).s;
	return (
		<>
			<CutShot from={0} to={c41} keys={cam(0.95, 1.02, 0, 0)} world={<Sinking from={380} to={520} span={c41} />} screen={<Wallet from={60000000} to={80000000} countFrames={c41} />} />
			<CutShot
				from={c41}
				to={len}
				keys={cam(1.1, 1.25, -120, -80)}
				world={<Sinking from={520} to={600} span={len - c41} />}
				screen={
					<>
						<Wallet from={80000000} to={99000000} countFrames={len - c41} />
						<Overlay>
							<ComicText text="TOLONG!" x={760} y={560} at={10} life={30} size={100} color="#FF4B5C" />
						</Overlay>
					</>
				}
			/>
		</>
	);
};

const Sinking = ({ from, to, span }: { from: number; to: number; span: number }) => {
	const f = useCurrentFrame();
	const level = from + (to - from) * ramp(f, 0, span);
	return (
		<HomeScene table={false}>
			<Actor spec={AYAH} x={360} y={feetFor(1.0, 1240, AYAH_H2F)} unit={1.0} seed={13} pose={flail} expr="kaget" fx={['sweat']} />
			<Actor spec={REXLOX} x={820} y={feetFor(0.9, 1000)} unit={0.9} seed={1} pose={wail} expr="sedih" tears={{ mode: 'flood', at: -30, robux: true, coin: 'fall', floorY: 1700 - level + 40 }} />
			<Overlay>
				<CoinFlood level={level} floorY={1700} seed={5} />
				<CoinRain at={0} count={16} seed={21} />
			</Overlay>
		</HomeScene>
	);
};
