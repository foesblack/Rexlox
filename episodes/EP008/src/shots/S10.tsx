import { useCurrentFrame } from 'remotion';
import { AYAH, ComicText } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { headTurn, nudged, offer, playDevice, proud, seq, shock, wave, type PoseFn } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { Overlay } from '../props/Overlay';
import { SEAT, SofaFamily } from './ep8';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/**
 * Cues 22–25 — "Tiba-tiba Ayah datang!" / Ayah: "Nak! Geser dikit! Ayah mau coba juga!"
 * Real home: Ayah walks in, squeezes onto the sofa, nudges Rexlox aside and takes the laptop.
 */
export const S10 = () => {
	const { len, c } = useShot();
	const c23 = c(23).s;
	const c24 = c(24).s;
	const c25 = c(25).s;
	return (
		<>
			{/* Cut 1: Ayah walks into the living room */}
			<CutShot from={0} to={c23} keys={cam(1.0, 1.06, 0, 40, 30, 0)} world={<Arrive />} />
			{/* Cut 2: "Nak!" — Ayah close-up */}
			<CutShot
				from={c23}
				to={c24}
				keys={cam(1.14, 1.06)}
				world={
					<HomeScene table={false}>
						<Actor spec={AYAH} x={540} y={feetFor(1.6, 1050, AYAH_H2F)} unit={1.6} seed={13} speaker="AYAH" pose={wave} expr="senang" />
					</HomeScene>
				}
			/>
			{/* Cut 3: "Geser dikit!" — Ayah squeezes onto the sofa, Rexlox gets nudged aside */}
			<CutShot from={c24} to={c25} keys={cam(1.0, 1.08, 0, 60)} world={<Squeeze />} />
			{/* Cut 4: "Ayah mau coba juga!" — Ayah has the laptop now */}
			<CutShot
				from={c25}
				to={len}
				keys={cam(1.02, 1.12, 40, 60, 20, 0)}
				world={
					<SofaFamily
						laptop="ayah"
						paper={false}
						ayah={{ x: 660, pose: eager, expr: 'senang', speaker: 'AYAH', fx: ['sparkle'] }}
						rex={{ x: 250, pose: shock, expr: 'kaget', fx: ['sweat'] }}
					/>
				}
			/>
		</>
	);
};

/** Ayah eager: rubbing-hands feel (both arms bobbing in front), small bob. */
const eager: PoseFn = (f) => ({
	armRight: 55 + Math.sin(f / 4) * 10,
	armLeft: -55 + Math.sin(f / 4 + 1.5) * 10,
	torsoY: -2 + Math.sin(f / 8) * 2,
	headRotate: Math.sin(f / 10) * 3,
});

const Arrive = () => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, 30);
	return (
		<SofaFamily
			ayah={null}
			rex={{
				pose: seq([[0, playDevice], [26, headTurn(1, 26)]], 8),
				expr: [
					[0, 'senang'],
					[26, 'penasaran'],
				],
			}}
			extra={
				<>
					<Actor spec={AYAH} x={1220 - p * 360} y={feetFor(1.0, 1180, AYAH_H2F)} unit={1.0} seed={13} anim={(t) => (t < 30 ? 'walk' : 'idle')} pose={seq([[0, () => ({})], [30, wave]], 8)} expr="senang" enter={0} />
					<Overlay>
						<ComicText text="AYAH?!" x={320} y={620} at={30} life={16} size={90} />
					</Overlay>
				</>
			}
		/>
	);
};

const Squeeze = () => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, 10);
	return (
		<SofaFamily
			paper={false}
			laptop="rex"
			rex={{ x: SEAT.rexX - 120, pose: nudged(-150, 4), expr: 'kaget', fx: ['sweat'], fxAt: 6 }}
			ayah={{ x: 1100 - p * 280, pose: seq([[0, offer], [12, proud]], 8), expr: 'senang', speaker: 'AYAH' }}
			extra={
				<Overlay>
					<ComicText text="GESER!" x={300} y={600} at={4} life={16} size={90} />
				</Overlay>
			}
		/>
	);
};
