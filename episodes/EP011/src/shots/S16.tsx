import { AYAH, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { gesture, showCard } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/** Cues 31–32 — Ayah: "Nak... ini nilai ujian kamu?" / Rexlox, nervous: "Hehe... kenapa, Yah?" */
export const S16 = () => {
	const { len, c } = useShot();
	const c32 = c(32).s;
	return (
		<>
			<CutShot
				from={0}
				to={c32}
				keys={cam(1.12, 1.02)}
				world={
					<HomeScene table={false}>
						<Actor spec={AYAH} x={430} y={feetFor(1.5, 1050, AYAH_H2F)} unit={1.5} seed={13} speaker="AYAH" pose={showCard} hold="score" holdArm="left" expr="penasaran" />
					</HomeScene>
				}
			/>
			<CutShot
				from={c32}
				to={len}
				keys={cam(1.1, 1.2)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(1.9, 1060)} unit={1.9} seed={1} speaker="REXLOX" pose={gesture} expr="senang" fx={['sweat']} />
					</HomeScene>
				}
			/>
		</>
	);
};
