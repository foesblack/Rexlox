import { ComicText, GameBanner, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { celebrate, cryHands, wail } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep11';
import { CutShot, cam, feetFor } from './kit';

/** Cues 20–22 — "SERATUS RIBU! LIMA RATUS RIBU! SATU JUTA ROBUX!" (one cut per number, quick zooms) */
export const S10 = () => {
	const { len, c } = useShot();
	const c21 = c(21).s;
	const c22 = c(22).s;
	const tears = { mode: 'stream' as const, at: -10, robux: true, coin: 'fly' as const, target: { x: 540, y: 160 } };
	return (
		<>
			<CutShot
				from={0}
				to={c21}
				keys={cam(1.05, 1.2)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(1.7, 1060)} unit={1.7} seed={1} pose={cryHands} expr="sedih" tears={tears} enter={0} />
					</HomeScene>
				}
				screen={
					<>
						<Wallet from={90000} to={100000} countFrames={6} scale={1.25} />
						<Overlay>
							<ComicText text="100 RIBU!" x={760} y={560} at={2} life={16} size={96} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
			<CutShot
				from={c21}
				to={c22}
				keys={cam(1.2, 1.35, 60, 40)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.0, 1060)} unit={2.0} seed={1} pose={wail} expr="sedih" tears={tears} enter={0} />
					</HomeScene>
				}
				screen={
					<>
						<Wallet from={100000} to={500000} countFrames={6} scale={1.3} />
						<Overlay>
							<ComicText text="500 RIBU!" x={300} y={560} at={2} life={16} size={96} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
			<CutShot
				from={c22}
				to={len}
				keys={(l) => [
					{ frame: 0, zoom: 0.95, x: 0, y: 40 },
					{ frame: Math.min(10, l), zoom: 1.2, x: 0, y: 20 },
					{ frame: l, zoom: 1.24, x: 0, y: 20 },
				]}
				shakes={[{ at: 0, amplitude: 12, durationInFrames: 10 }]}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.3, 1100)} unit={1.3} seed={1} pose={celebrate(50, 18)} expr="senang" fx={['sparkle']} />
					</HomeScene>
				}
				screen={
					<>
						<Wallet from={500000} to={1000000} countFrames={8} scale={1.3} />
						<GameBanner label="ROBUX KAMU" value="1.000.000" tone="good" icon="star" at={8} y={540} width={760} />
						<Overlay>
							<CoinRain at={0} count={26} seed={10} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
