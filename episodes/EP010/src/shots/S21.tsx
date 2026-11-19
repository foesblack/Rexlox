import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { seq, shock, slump } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { NotificationPopup } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 44–45 — "Ternyata biaya menghentikan kedipan itu... SEPULUH JUTA ROBUX!"
 * Slow push in; the transaction detail appears ONLY on "SEPULUH JUTA ROBUX!" —
 * the first time the cost is shown to Rexlox and to the viewer.
 */
export const S21 = () => {
	const { len, c } = useShot();
	const c45 = c(45).s;
	return (
		<>
			{/* Cut 1: "Ternyata biaya menghentikan kedipan itu..." — dread */}
			<CutShot
				from={0}
				to={c45}
				keys={cam(1.0, 1.25, 0, 40, 0, -20)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.3, 1100)} unit={1.3} seed={1} pose={slump} expr="penasaran" fx={['sweat']} />
						<Overlay>
							<rect x={-400} y={-400} width={1880} height={2720} fill="#2B2238" opacity={0.25} />
						</Overlay>
					</HomeScene>
				}
				screen={<Wallet from={-9000000} />}
			/>
			{/* Cut 2: the bill — "Biaya menghentikan kedipan −10.000.000 R$" */}
			<CutShot
				from={c45}
				to={len}
				keys={cam(1.0, 1.06, 0, 120)}
				shakes={[{ at: 2, amplitude: 12, durationInFrames: 10 }]}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.1, 1250)} unit={1.1} seed={1} pose={seq([[0, slump], [2, shock]], 6)} expr={[[0, 'penasaran'], [2, 'kaget']]} fx={['shock']} fxAt={2} />
					</HomeScene>
				}
				screen={
					<>
						<Wallet from={-9000000} />
						<NotificationPopup
							at={1}
							title="TRANSAKSI"
							y={560}
							width={900}
							lines={[
								{ text: 'Biaya menghentikan kedipan', at: 0, size: 54 },
								{ text: '−10.000.000 R$', at: 6, size: 88, color: '#FF4B5C' },
							]}
						/>
					</>
				}
			/>
		</>
	);
};
