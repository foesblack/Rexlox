import { useCurrentFrame } from 'remotion';
import { ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { holdUp, pointRight, seq, shock } from '../rig/poses';
import { ShopInterior } from '../sets/Ep9Sets';
import { CoinRain } from '../props/Effects';
import { SportsCar } from '../props/Ep9Props';
import { LightRays } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/** Cues 13–14 — "Kali ini kamu membeli MOBIL SPORT! Dan harganya tetap... SATU ROBUX!" */
export const S07 = () => {
	const { len, c } = useShot();
	const c14 = c(14).s;
	const PAY = 32;
	return (
		<>
			{/* Cut 1: a red sports car in the shop, 1 R$ tag */}
			<CutShot from={0} to={c14} keys={cam(0.95, 1.08, 0, 140, 0, -40)} world={<Showroom />} screen={<Wallet from={99} />} />
			{/* Cut 2: paid — 1 Robux, the key */}
			<CutShot
				from={c14}
				to={len}
				keys={cam(1.05, 1.14, 0, 40)}
				shakes={[{ at: PAY, amplitude: 10, durationInFrames: 8 }]}
				world={<KeyShot at={PAY} />}
				screen={
					<>
						<Wallet from={99} to={98} at={PAY} countFrames={8} scale={1.15} />
						<Overlay>
							<ComicText text="KA-CHING!" x={300} y={620} at={PAY} life={20} color="#5EEA6A" />
							<CoinRain at={PAY + 2} count={6} seed={7} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};

const Showroom = () => {
	const f = useCurrentFrame();
	return (
		<>
			<ShopInterior screen="1 R$" />
			<Overlay>
				<LightRays x={600} y={1400} r={900} t={f} opacity={0.35} />
				<SportsCar x={620} y={1760} s={0.95} t={f} moving={false} tag />
			</Overlay>
			<Actor spec={REXLOX} x={170} y={feetFor(0.95, 1180)} unit={0.95} seed={1} pose={seq([[0, shock], [24, pointRight]], 8)} expr={[[0, 'kaget'], [24, 'senang']]} fx={['shock']} />
		</>
	);
};

const KeyShot = ({ at }: { at: number }) => {
	const f = useCurrentFrame();
	return (
		<>
			<ShopInterior screen="1 R$" flash={f >= at && f < at + 8 ? 1 : 0} />
			<Actor spec={REXLOX} x={330} y={feetFor(1.3, 1060)} unit={1.3} seed={1} pose={seq([[0, () => ({})], [at, holdUp]], 8)} hold="key" holdArm="left" expr={[[0, 'tekad'], [at, 'senang']]} fx={['sparkle']} fxAt={at} />
		</>
	);
};
