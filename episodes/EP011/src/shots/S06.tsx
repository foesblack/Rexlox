import { useCurrentFrame } from 'remotion';
import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { wail } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { SadMovie } from '../props/Ep11Props';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep11';
import { CutShot, cam, feetFor } from './kit';

/** Cues 12–13 — "Kamu pun menonton film sedih! HUAAAA!" (an original code-drawn sad movie) */
export const S06 = () => {
	const { len, c } = useShot();
	const c13 = c(13).s;
	return (
		<>
			{/* Cut 1: the sad movie fills the TV screen */}
			<CutShot from={0} to={c13} keys={cam(1.0, 1.12)} world={<MovieFull />} />
			{/* Cut 2: HUAAAA! — tears gush, every one a coin */}
			<CutShot
				from={c13}
				to={len}
				keys={cam(1.2, 1.08)}
				shakes={[{ at: 0, amplitude: 10, durationInFrames: 10 }]}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.0, 1060)} unit={2.0} seed={1} pose={wail} expr="sedih" tears={{ mode: 'stream', at: -6, robux: true, coin: 'fly', target: { x: 540, y: 160 } }} enter={0} />
					</HomeScene>
				}
				screen={<Wallet from={300} to={2000} at={4} countFrames={len - c13 - 6} />}
			/>
		</>
	);
};

const MovieFull = () => {
	const f = useCurrentFrame();
	return (
		<Overlay>
			<rect x={-400} y={-400} width={1880} height={2720} fill="#2B2238" />
			<rect x={40} y={420} width={1000} height={1080} rx={30} fill="#1E1A26" stroke="#0F121C" strokeWidth={10} />
			<defs>
				<clipPath id="ep11-movie-full">
					<rect x={70} y={450} width={940} height={1020} rx={14} />
				</clipPath>
			</defs>
			<g clipPath="url(#ep11-movie-full)">
				<SadMovie x={70} y={450} w={940} h={1020} t={f} />
			</g>
		</Overlay>
	);
};
