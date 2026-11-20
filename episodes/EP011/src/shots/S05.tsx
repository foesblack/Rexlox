import { ComicText, DayTitle, REXLOX, dayTitleText } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { angry, seq, shrug, strain } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { Overlay } from '../props/Overlay';
import { SofaRex, Wallet } from './ep11';
import { CutShot, cam, feetFor } from './kit';

/** Cues 9–11 — "Hari kedua! Kamu mencoba menangis lagi! Tapi ternyata... AIR MATAMU NGGAK MAU KELUAR!" */
export const S05 = () => {
	const { len, c } = useShot();
	const c10 = c(10).s;
	const c11 = c(11).s;
	return (
		<>
			{/* Cut 1: the living room, Rexlox ready to cry again */}
			<CutShot from={0} to={c10} keys={cam(0.95, 1.04, 0, 30)} world={<SofaRex laptop={false} pose={shrug} expr="tekad" />} screen={<Wallet from={300} />} />
			{/* Cut 2: squeezing, trembling lips — trying to cry */}
			<CutShot
				from={c10}
				to={c11}
				keys={cam(1.15, 1.3)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.1, 1060)} unit={2.1} seed={1} pose={strain} expr="sedih" eyesClosed={0.7} quiver={1} fx={['sweat']} />
					</HomeScene>
				}
			/>
			{/* Cut 3: nothing comes out — frustrated */}
			<CutShot
				from={c11}
				to={len}
				keys={cam(1.0, 1.1, 0, 40)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.4, 1080)} unit={1.4} seed={1} pose={seq([[0, strain], [34, angry]], 10)} expr={[[0, 'sedih'], [34, 'marah']]} eyesClosed={0} quiver={0.5} fx={['steam']} fxAt={34} />
						<Overlay>
							<ComicText text="KERING?!" x={800} y={560} at={30} life={24} size={96} color="#FF4B5C" />
						</Overlay>
					</HomeScene>
				}
				screen={<Wallet from={300} />}
			/>
			<DayTitle text={dayTitleText(2)} at={0} hold={8} />
		</>
	);
};
