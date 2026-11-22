import { useCurrentFrame } from 'remotion';
import { ComicText, RobloxHud } from '../master';
import { ramp, useShot } from '../engine';
import { proud, shock } from '../rig/poses';
import { RobloxWorld } from '../sets/Ep12Sets';
import { Sparkles } from '../props/Ep12Props';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, REX_TAG, Rex, focus, quickZoom } from './ep12';
import { CutShot, PLAYERS, feetFor } from './kit';
import { ShopScene } from './shop';

/**
 * Cues 17–18 — Rexlox: "HAH?! BISA DITAWAR?!" / Ibu: "Namanya juga Ibu!"
 * Reaction close-up of Rexlox (quick zoom, shake), then Ibu, proud, wearing
 * her new duck hat (Actor hat="duck"), sparkles.
 */
export const S11 = () => {
	const { len, c } = useShot();
	const c18 = c(18).s;
	return (
		<>
			<CutShot
				from={0}
				to={c18}
				keys={quickZoom(1.2, 1.6, 540, 900)}
				shakes={[{ at: 2, amplitude: 10, durationInFrames: 10 }]}
				world={
					<RobloxWorld crowd={5} seed={7}>
						<Rex x={540} y={feetFor(1.0, 1040)} unit={1.0} pose={shock} expr="kaget" fx={['shock']} nametag={REX_TAG} />
					</RobloxWorld>
				}
				screen={
					<>
						<RobloxHud players={PLAYERS + 2} />
						<Overlay>
							<ComicText text="HAH?!" x={820} y={480} at={2} life={30} size={110} />
						</Overlay>
					</>
				}
			/>
			<CutShot from={c18} to={len} keys={focus(1.35, 1.45, 520, 900)} world={<Proud />} />
		</>
	);
};

const Proud = () => {
	const f = useCurrentFrame();
	return (
		<ShopScene display={false}>
			<Ibu x={520} y={feetFor(1.0, 1040)} unit={1.0} pose={proud} expr="senang" nametag={IBU_TAG} hat="duck" hatIn={ramp(f, 0, 10)} />
			<Overlay>
				<Sparkles x={520} y={760} r={260} count={8} at={2} />
			</Overlay>
		</ShopScene>
	);
};
