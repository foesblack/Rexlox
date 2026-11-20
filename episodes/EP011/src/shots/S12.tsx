import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { panicHead } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { SpeedLines } from '../props/SpeedLines';
import { Wallet } from './ep11';
import { CutShot, cam, feetFor } from './kit';

/** Cue 25 — Rexlox, frustrated: "ADUH! SEKARANG GIMANA CARA NANGIS?!" */
export const S12 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.2, 1.08)}
			shakes={[{ at: 0, amplitude: 10, durationInFrames: 8 }]}
			world={
				<HomeScene table={false}>
					<Actor spec={REXLOX} x={540} y={feetFor(2.0, 1060)} unit={2.0} seed={1} speaker="REXLOX" pose={panicHead} expr="kaget" fx={['sweat']} />
				</HomeScene>
			}
			screen={
				<>
					<SpeedLines intensity={0.7} color="#FF4B5C" />
					<Wallet from={1000000} />
				</>
			}
		/>
	);
};
