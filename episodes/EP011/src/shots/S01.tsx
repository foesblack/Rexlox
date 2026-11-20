import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { cryHands, slump } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { Watermark } from '../props/Ui';
import { Wallet } from './ep11';
import { CutShot, feetFor } from './kit';

/**
 * Cues 1–2 — Hook: "Bagaimana kalau setiap kali kamu MENANGIS, air matamu berubah menjadi ROBUX?!"
 * Eye close-up: a tear wells up, drips, and turns into a Robux coin in mid-air; then more.
 */
export const S01 = () => {
	const { len, c } = useShot();
	const c2 = c(2).s;
	// Rexlox close-up: unit 2.2, head bottom 1060 → his left eye (image left) ≈ (414, 875).
	const eye = { x: 414, y: 875 };
	return (
		<>
			{/* Cut 1: eye close-up — the first tear forms and becomes a coin */}
			<CutShot
				from={0}
				to={c2}
				keys={(l) => [
					{ frame: 0, zoom: 2.1, x: (eye.x - 540) * 2.1, y: (eye.y - 960) * 2.1 },
					{ frame: l, zoom: 1.7, x: (eye.x - 540) * 1.7, y: (eye.y + 120 - 960) * 1.7 },
				]}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.2, 1060)} unit={2.2} seed={1} pose={slump} expr="sedih" blinks={[]} tears={{ mode: 'form', at: 4, robux: true, coin: 'fall', floorY: 1500 }} enter={0} />
					</HomeScene>
				}
				screen={<Watermark />}
			/>
			{/* Cut 2: crying — every tear becomes Robux and flies away */}
			<CutShot
				from={c2}
				to={len}
				keys={(l) => [
					{ frame: 0, zoom: 1.15, x: 0, y: -40 },
					{ frame: l, zoom: 1.05, x: 0, y: 0 },
				]}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(1.6, 1060)} unit={1.6} seed={1} pose={cryHands} expr="sedih" tears={{ mode: 'stream', at: 0, robux: true, coin: 'fly', target: { x: 540, y: 160 } }} />
					</HomeScene>
				}
				screen={<Wallet from={0} to={24} at={12} countFrames={len - c2 - 14} />}
			/>
		</>
	);
};
