import { useShot } from '../engine';
import { pointEyes, shock } from '../rig/poses';
import { Sparkles } from '../props/Ep12Props';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, REX_TAG, Rex, focus } from './ep12';
import { CutShot, feetFor } from './kit';
import { HouseScene } from './house';

/**
 * Cue 36 — Ibu: "Makanya, kalau nyari barang pakai MATA!"
 * Ibu, proud and smug, points at her eyes with the golden key in the other
 * hand; Rexlox stands there dumbfounded.
 */
export const S22 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={focus(1.2, 1.35, 560, 950, 600, 930)}
			world={
				<HouseScene lift={1}>
					<Rex x={250} y={feetFor(0.9, 1000)} unit={0.9} pose={shock} expr="kaget" fx={['sweat']} nametag={REX_TAG} />
					<Ibu x={680} y={feetFor(1.0, 1000)} unit={1.0} pose={pointEyes} hold="goldkey" holdArm="right" expr="senang" nametag={IBU_TAG} />
					<Overlay>
						<Sparkles x={680} y={720} r={260} count={7} />
					</Overlay>
				</HouseScene>
			}
		/>
	);
};
