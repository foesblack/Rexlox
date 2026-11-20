import { useCurrentFrame } from 'remotion';
import { AYAH, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { flail, wail } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { CoinFlood } from '../rig/Tears';
import { Overlay } from '../props/Overlay';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/** Cue 39 — Ayah, panicking: "NAK! BERHENTI NANGIS! AYAH NGGAK BISA KELUAR!" (stuck up to his chest) */
export const S21 = () => {
	const { len } = useShot();
	return <CutShot from={0} to={len} keys={cam(1.1, 1.2, -60, 0)} shakes={[{ at: 0, amplitude: 6, durationInFrames: 60 }]} world={<Stuck />} />;
};

const Stuck = () => {
	const f = useCurrentFrame();
	return (
		<HomeScene table={false}>
			<Actor spec={AYAH} x={420} y={feetFor(1.5, 1060, AYAH_H2F)} unit={1.5} seed={13} speaker="AYAH" pose={flail} expr="kaget" fx={['sweat']} />
			<Actor spec={REXLOX} x={950} y={feetFor(0.8, 1180)} unit={0.8} seed={1} pose={wail} expr="sedih" tears={{ mode: 'flood', at: -30, robux: true, coin: 'fall', floorY: 1500 }} />
			<Overlay>
				<CoinFlood level={640 + Math.sin(f / 20) * 10} floorY={1860} seed={4} />
			</Overlay>
		</HomeScene>
	);
};
