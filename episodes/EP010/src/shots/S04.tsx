import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor, blinkTimes } from '../rig/Actor';
import { bounce, proud } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { PlusOnes } from '../props/Ep10Props';
import { SpeedLines } from '../props/SpeedLines';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 6–7 — "Kamu langsung berkedip secepat mungkin! Sampai akhirnya mendapat SERIBU ROBUX!"
 * A speeding-up blink montage (4 cuts, blinks every 9 → 3 frames); the counter stops at exactly 1.000.
 */
export const S04 = () => {
	const { len } = useShot();
	const q = Math.round(len / 4);
	const cuts = [
		{ from: 0, to: q, gap: [9, 7], w: [1, 60], unit: 1.6, x: 540, z: [1.05, 1.15] },
		{ from: q, to: q * 2, gap: [7, 5], w: [60, 240], unit: 2.0, x: 540, z: [1.1, 1.25] },
		{ from: q * 2, to: q * 3, gap: [5, 4], w: [240, 620], unit: 1.3, x: 380, z: [1.0, 1.1] },
		{ from: q * 3, to: len, gap: [4, 3], w: [620, 1000], unit: 2.3, x: 540, z: [1.2, 1.35] },
	];
	return (
		<>
			{cuts.map((k, i) => {
				const span = k.to - k.from;
				const b = blinkTimes(2, span - 2, k.gap[0], k.gap[1]);
				return (
					<CutShot
						key={i}
						from={k.from}
						to={k.to}
						keys={cam(k.z[0], k.z[1], i % 2 ? 40 : -40, 20)}
						shakes={i === 3 ? [{ at: span - 8, amplitude: 10, durationInFrames: 8 }] : undefined}
						world={
							<HomeScene table={k.unit < 1.5}>
								<Actor spec={REXLOX} x={k.x} y={feetFor(k.unit, k.unit > 1.9 ? 1060 : 1080)} unit={k.unit} seed={1} pose={i % 2 ? bounce(10, 8) : proud} expr="tekad" blinks={b} blinkFrames={Math.min(5, k.gap[1] + 1)} enter={0} />
							</HomeScene>
						}
						screen={
							<>
								{i >= 2 ? <SpeedLines intensity={0.4 + 0.2 * i} color="#FFF3A6" /> : null}
								<Wallet from={k.w[0]} to={k.w[1]} at={0} countFrames={i === 3 ? span - 8 : span} scale={1 + i * 0.05} />
								<PlusOnes at={b} x={780} y={640} life={14} size={64} />
							</>
						}
					/>
				);
			})}
		</>
	);
};
