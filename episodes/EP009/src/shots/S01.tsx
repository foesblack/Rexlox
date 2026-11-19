import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { proud, seq, shock } from '../rig/poses';
import { Crowd } from '../sets/Ambient';
import { ShopFront, Street } from '../sets/Ep9Sets';
import { Watermark } from '../props/Ui';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cue 1 — Hook: "Bagaimana kalau kamu menemukan TOKO MISTERIUS yang menjual SEMUA BARANG cuma SATU ROBUX?!"
 * Dolly in on the glowing shop → Rexlox's reaction → pan along the display window (1 R$ tags).
 */
export const S01 = () => {
	const { len } = useShot();
	const A = 56;
	const B = 100;
	return (
		<>
			{/* Cut 1: the mysterious shop, dolly in */}
			<CutShot from={0} to={A} keys={cam(0.9, 1.08, 0, 60, 0, -60)} world={<ShopFront />} screen={<Watermark />} />
			{/* Cut 2: Rexlox stops dead in front of it */}
			<CutShot
				from={A}
				to={B}
				keys={cam(1.12, 1.02, 0, 0, 0, 20)}
				shakes={[{ at: 4, amplitude: 10, durationInFrames: 8 }]}
				world={
					<>
						<Street />
						<Crowd count={4} yMin={1130} yMax={1170} unit={0.32} seed={3} tags={0} />
						<Actor spec={REXLOX} x={540} y={feetFor(1.7, 1050)} unit={1.7} seed={1} pose={seq([[0, proud], [4, shock]], 6)} expr={[[0, 'senang'], [4, 'kaget']]} fx={['shock']} fxAt={4} />
					</>
				}
			/>
			{/* Cut 3: pan along the display window — everything costs 1 R$ */}
			<CutShot
				from={B}
				to={len}
				keys={(l) => [
					{ frame: 0, zoom: 1.7, x: -330, y: -110 },
					{ frame: l, zoom: 1.75, x: 40, y: -60 },
				]}
				world={<ShopFront />}
				screen={<Watermark />}
			/>
		</>
	);
};
