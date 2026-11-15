import { AYAH, ComicText, IBU, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { angry, laugh, shrug } from '../rig/poses';
import { LeakyLivingRoom, SofaSeatFront } from '../sets/Ep7Sets';
import { Bucket } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { CompareCard } from '../props/Ui';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/**
 * Cues 42–43 — Rexlox: "HAHAHA! AYAH KAYA DI ROBLOX, TAPI RUMAH KITA KEHUJANAN!"
 * Cut 1: Rexlox laughing. Cut 2: the family — Ayah under the drip with a
 * bucket, Ibu fuming, Rexlox laughing. Cut 3: comparison card.
 */
export const S26 = () => {
	const { len, c } = useShot();
	const c43 = c(43).s;
	const C = c43 + 64;
	return (
		<>
			{/* Cut 1: "HAHAHA!" */}
			<CutShot
				from={0}
				to={c43}
				keys={cam(1.12, 1.0)}
				shakes={[{ at: 0, amplitude: 8, durationInFrames: 8 }]}
				world={
					<>
						<LeakyLivingRoom leakX={880} floorY={1990} />
						<Actor spec={REXLOX} x={540} y={feetFor(2.0, 1060)} unit={2.0} seed={1} speaker="REXLOX" pose={laugh} expr="senang" />
					</>
				}
				screen={
					<Overlay>
						<ComicText text="HAHA!" x={250} y={420} at={0} life={24} />
					</Overlay>
				}
			/>
			{/* Cut 2: wide family shot */}
			<CutShot
				from={c43}
				to={C}
				keys={cam(1.0, 1.06, 0, 40, 20, 0)}
				world={
					<>
						<LeakyLivingRoom leakX={300} floorY={830} />
						<Actor spec={AYAH} x={300} y={feetFor(0.95, 1130, AYAH_H2F)} unit={0.95} seed={13} pose={shrug} expr="sedih" fx={['sweat']} />
						<Overlay>
							{/* A bucket upside down on Ayah's head; the drips land on it */}
							<g transform="rotate(180 300 840)">
								<Bucket x={300} y={840} s={0.75} />
							</g>
						</Overlay>
						<SofaSeatFront x0={-80} x1={620} y={1360} />
						<Actor spec={IBU} x={620} y={feetFor(0.95, 1130)} unit={0.95} seed={17} pose={angry} expr="marah" fx={['steam']} />
						<Actor spec={REXLOX} x={880} y={feetFor(0.95, 1160)} unit={0.95} seed={1} speaker="REXLOX" pose={laugh} expr="senang" />
					</>
				}
			/>
			{/* Cut 3: rich in Roblox vs leaking at home */}
			<CutShot
				from={C}
				to={len}
				keys={cam(1.0, 1.05, 0, 60)}
				world={
					<>
						<LeakyLivingRoom leakX={300} floorY={1300} />
						<Actor spec={AYAH} x={330} y={feetFor(1.15, 1150, AYAH_H2F)} unit={1.15} seed={13} pose={shrug} expr="sedih" fx={['sweat']} />
						<Actor spec={REXLOX} x={800} y={feetFor(1.1, 1160)} unit={1.1} seed={1} speaker="REXLOX" pose={laugh} expr="senang" />
					</>
				}
				screen={
					<CompareCard
						at={0}
						left={{ title: 'DI ROBLOX', value: '3 JUTA', good: true }}
						right={{ title: 'DI RUMAH', value: 'BOCOR!', good: false }}
					/>
				}
			/>
		</>
	);
};
