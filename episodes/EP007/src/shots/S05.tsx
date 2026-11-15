import { AYAH_TUKANG, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { proud, wave } from '../rig/poses';
import { BuildPlot } from '../sets/Ep7Sets';
import { House } from '../props/Buildings';
import { Overlay } from '../props/Overlay';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/** Cues 9–10 — Ayah: "Tenang, Nak! Namanya juga belajar!" */
export const S05 = () => {
	const { len, c } = useShot();
	const c10 = c(10).s;
	return (
		<>
			{/* Cut 1: Ayah close-up, confident */}
			<CutShot
				from={0}
				to={c10}
				keys={cam(1.1, 1.0, 0, 0, 0, 20)}
				world={
					<>
						<BuildPlot />
						<Actor spec={AYAH_TUKANG} x={540} y={feetFor(1.6, 1050, AYAH_H2F)} unit={1.6} seed={13} speaker="AYAH" pose={wave} expr="senang" />
					</>
				}
			/>
			{/* Cut 2: two-shot with the ruins behind; Rexlox sweats */}
			<CutShot
				from={c10}
				to={len}
				keys={cam(1.0, 1.1, 0, 60, -30, 0)}
				world={
					<>
						<BuildPlot />
						<Overlay>
							<House x={560} y={1260} s={0.8} collapse={1} />
						</Overlay>
						<Actor spec={REXLOX} x={800} y={feetFor(1.0, 1180)} unit={1.0} seed={1} expr="sedih" fx={['sweat']} />
						<Actor spec={AYAH_TUKANG} x={300} y={feetFor(1.05, 1150, AYAH_H2F)} unit={1.05} seed={13} speaker="AYAH" pose={proud} expr="senang" hold="hammer" />
					</>
				}
			/>
		</>
	);
};
