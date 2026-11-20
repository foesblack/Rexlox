import { useCurrentFrame } from 'remotion';
import { REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { wail } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { CoinFlood } from '../rig/Tears';
import { Overlay } from '../props/Overlay';
import { SpeedLines } from '../props/SpeedLines';
import { Wallet } from './ep11';
import { CutShot, cam, feetFor } from './kit';

/** Cue 36 — Rexlox: "HUAAAAAAAA!!!" — intense crying: tears spray sideways, every drop a coin; coins start piling up. */
export const S19 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.25, 1.05)}
			shakes={[{ at: 0, amplitude: 14, durationInFrames: 40 }]}
			world={<Wail span={len} />}
			screen={
				<>
					<SpeedLines intensity={0.8} color="#7FD3F7" />
					<Wallet from={1000000} to={5000000} countFrames={len} scale={1.2} />
				</>
			}
		/>
	);
};

const Wail = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	return (
		<HomeScene table={false}>
			<Actor spec={REXLOX} x={540} y={feetFor(1.7, 1060)} unit={1.7} seed={1} speaker="REXLOX" pose={wail} expr="sedih" tears={{ mode: 'flood', at: 0, robux: true, coin: 'fall', floorY: 1900 }} enter={0} />
			<Overlay>
				<CoinFlood level={ramp(f, 10, span) * 160} floorY={1900} seed={2} />
			</Overlay>
		</HomeScene>
	);
};
