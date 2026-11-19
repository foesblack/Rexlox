import { useCurrentFrame } from 'remotion';
import { ComicText, REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { gesture, holdUp, seq, shock } from '../rig/poses';
import { ShopInterior } from '../sets/Ep9Sets';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/** Cues 6–7 — "Kamu mencoba membeli sepatu mahal! Dan ternyata... BENARAN CUMA SATU ROBUX!" */
export const S04 = () => {
	const { len, c } = useShot();
	const c7 = c(7).s;
	const PAY = 34; // cut-relative in cut 2: "SATU ROBUX"
	return (
		<>
			{/* Cut 1: inside — Rexlox grabs the expensive golden sneakers */}
			<CutShot from={0} to={c7} keys={cam(1.0, 1.1, -40, 40, 30, 0)} world={<Grab />} screen={<Wallet from={100} />} />
			{/* Cut 2: at the magic register — only 1 Robux */}
			<CutShot
				from={c7}
				to={len}
				keys={cam(1.05, 1.18, 120, 80, 40, 0)}
				shakes={[{ at: PAY, amplitude: 10, durationInFrames: 8 }]}
				world={<Pay at={PAY} />}
				screen={
					<>
						<Wallet from={100} to={99} at={PAY} countFrames={8} scale={1.15} />
						<Overlay>
							<ComicText text="KA-CHING!" x={760} y={620} at={PAY} life={20} color="#5EEA6A" />
							<CoinRain at={PAY + 2} count={6} seed={4} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};

const Grab = () => {
	const f = useCurrentFrame();
	return (
		<>
			<ShopInterior screen="?" />
			<Actor spec={REXLOX} x={-60 + ramp(f, 0, 20) * 360} y={feetFor(1.1, 1080)} unit={1.1} seed={1} anim={(t) => (t < 20 ? 'walk' : 'idle')} pose={seq([[0, () => ({})], [20, holdUp]], 8)} hold="sneakers" holdArm="left" expr="senang" fx={['sparkle']} fxAt={24} enter={0} />
			<Overlay>
				<ComicText text="MAHAL?" x={820} y={560} at={26} life={18} size={90} />
			</Overlay>
		</>
	);
};

const Pay = ({ at }: { at: number }) => {
	const f = useCurrentFrame();
	return (
		<>
			<ShopInterior screen="1 R$" flash={f >= at && f < at + 8 ? 1 : 0} />
			<Actor spec={REXLOX} x={330} y={feetFor(1.1, 1080)} unit={1.1} seed={1} pose={seq([[0, gesture], [at, shock]], 8)} hold="sneakers" holdArm="left" expr={[[0, 'senang'], [at, 'kaget']]} fx={['shock']} fxAt={at} />
		</>
	);
};

