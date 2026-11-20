import { ComicText, DayTitle, REXLOX, dayTitleText } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { angry, seq, shrug, slump, strain } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { Overlay } from '../props/Overlay';
import { SofaRex, Wallet } from './ep11';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 27–29 — "Hari keempat! Kamu mencoba segala cara agar bisa menangis lagi! Tapi tetap GAGAL!"
 * Funny face attempts: trembling lips, squeezed eyes, frowning — nothing. (No risky methods.)
 */
export const S14 = () => {
	const { len, c } = useShot();
	const c28 = c(28).s;
	const c29 = c(29).s;
	const half = Math.round((c29 - c28) / 2);
	return (
		<>
			<CutShot from={0} to={c28} keys={cam(0.95, 1.04, 0, 30)} world={<SofaRex laptop={false} pose={shrug} expr="penasaran" />} screen={<Wallet from={1000000} />} />
			{/* Attempt 1: squeeze the eyes, lips trembling */}
			<CutShot
				from={c28}
				to={c28 + half}
				keys={cam(1.2, 1.32, -40, 0)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.1, 1060)} unit={2.1} seed={1} pose={strain} expr="sedih" eyesClosed={0.85} quiver={1} fx={['sweat']} />
					</HomeScene>
				}
			/>
			{/* Attempt 2: the saddest face he can make */}
			<CutShot
				from={c28 + half}
				to={c29}
				keys={cam(1.2, 1.32, 40, 0)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.1, 1060)} unit={2.1} seed={1} pose={slump} expr="sedih" eyesClosed={0.3} quiver={0.8} />
					</HomeScene>
				}
			/>
			{/* GAGAL! */}
			<CutShot
				from={c29}
				to={len}
				keys={cam(1.0, 1.1, 0, 40)}
				shakes={[{ at: 4, amplitude: 10, durationInFrames: 8 }]}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.4, 1080)} unit={1.4} seed={1} pose={seq([[0, strain], [6, angry]], 8)} expr={[[0, 'sedih'], [6, 'marah']]} fx={['steam']} fxAt={6} />
						<Overlay>
							<ComicText text="GAGAL!" x={780} y={540} at={4} life={24} size={110} color="#FF4B5C" />
						</Overlay>
					</HomeScene>
				}
			/>
			<DayTitle text={dayTitleText(4)} at={0} hold={8} />
		</>
	);
};
