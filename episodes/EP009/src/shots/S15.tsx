import { useCurrentFrame } from 'remotion';
import { ComicText, REXLOX } from '../master';
import { ramp, useShot, usePop } from '../engine';
import { Actor } from '../rig/Actor';
import { celebrate, pointRight, run, seq, shock } from '../rig/poses';
import { SchoolBuilding, ShopFront, ShopInterior } from '../sets/Ep9Sets';
import { CoinRain } from '../props/Effects';
import { Deed } from '../props/Ep9Props';
import { LightRays } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 25–27 — "Sepulang sekolah, kamu kembali ke toko misterius! Dan membeli...
 * SELURUH GEDUNG SEKOLAH! HANYA SATU ROBUX!"
 */
export const S15 = () => {
	const { len, c } = useShot();
	const c26 = c(26).s;
	const c27 = c(27).s;
	return (
		<>
			{/* Cut 1: running back to the shop at sunset */}
			<CutShot from={0} to={c26} keys={cam(0.95, 1.05, -60, 120, 80, -40)} world={<RunBack span={c26} />} />
			{/* Cut 2: the big reveal: the whole school building + proof of purchase */}
			<CutShot from={c26} to={c27} keys={cam(0.95, 1.08, 0, 40)} shakes={[{ at: 30, amplitude: 12, durationInFrames: 10 }]} world={<BuyTheSchool />} />
			{/* Cut 3: 1 Robux — paid */}
			<CutShot
				from={c27}
				to={len}
				keys={cam(1.05, 1.15, 100, 80)}
				shakes={[{ at: 4, amplitude: 10, durationInFrames: 8 }]}
				world={<Paid />}
				screen={
					<>
						<Wallet from={98} to={97} at={4} countFrames={8} scale={1.15} />
						<Overlay>
							<ComicText text="KA-CHING!" x={760} y={620} at={4} life={20} color="#5EEA6A" />
							<CoinRain at={6} count={8} seed={15} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};

const RunBack = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, Math.max(1, span - 12));
	return (
		<>
			<ShopFront />
			<Actor spec={REXLOX} x={-120 + p * 440} y={1340} unit={0.95} seed={1} anim={(t) => (t < span - 12 ? 'run' : 'idle')} pose={run} expr="tekad" enter={0} />
		</>
	);
};

const BuyTheSchool = () => {
	const f = useCurrentFrame();
	const deed = usePop(30, 10);
	return (
		<>
			<ShopInterior screen="SEKOLAH?" />
			<Overlay>
				<LightRays x={540} y={900} r={900} t={f} opacity={0.4} />
				<g transform={`translate(540 ${1120 - ramp(f, 0, 24) * 80}) scale(${0.6 + 0.1 * ramp(f, 0, 24)})`}>
					<SchoolBuilding x={0} y={0} />
				</g>
				<g transform={`translate(800 820) rotate(8) scale(${deed})`}>
					<Deed s={0.9} stamp={ramp(f, 46, 52)} />
				</g>
			</Overlay>
			<Actor spec={REXLOX} x={200} y={feetFor(1.0, 1180)} unit={1.0} seed={1} pose={seq([[0, pointRight], [30, shock]], 8)} expr={[[0, 'tekad'], [30, 'kaget']]} fx={['shock']} fxAt={30} />
		</>
	);
};

const Paid = () => {
	const f = useCurrentFrame();
	return (
		<>
			<ShopInterior screen="1 R$" flash={f >= 4 && f < 12 ? 1 : 0} />
			<Actor spec={REXLOX} x={330} y={feetFor(1.2, 1060)} unit={1.2} seed={1} pose={celebrate(40, 18)} expr="senang" fx={['sparkle']} />
		</>
	);
};
