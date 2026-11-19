import { useCurrentFrame } from 'remotion';
import { AYAH, ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { proud, seq, shock } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { Flash, NotificationPopup } from '../props/Ep8Props';
import { Overlay } from '../props/Overlay';
import { Hud } from './ep8';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/**
 * Cues 45–47 — "SELAMAT! MASA PERCOBAAN TOMBOL GRATIS SUDAH HABIS!
 * SEKARANG KAMU HARUS MEMBAYAR SEPULUH JUTA ROBUX!" → counter 10.000.000 → 0 (sudden zoom).
 */
export const S18 = () => {
	const { len, c } = useShot();
	const c46 = c(46).s;
	const c47 = c(47).s;
	const P = PLAYERS + 8;
	return (
		<>
			{/* Cut 1: the notification reads out (slow push) */}
			<CutShot
				from={0}
				to={c47}
				keys={cam(1.0, 1.1, 0, 140)}
				world={<Pair hit={c46 + 30} />}
				screen={
					<>
						<Hud from={10000000} players={P} />
						<NotificationPopup
							at={0}
							y={520}
							width={900}
							lines={[
								{ text: 'SELAMAT!', at: 0, size: 80, color: '#FFD43B' },
								{ text: 'MASA PERCOBAAN', at: c46, size: 62 },
								{ text: 'TOMBOL GRATIS', at: c46 + 14, size: 62 },
								{ text: 'SUDAH HABIS!', at: c46 + 30, size: 78, color: '#FF4B5C' },
							]}
						/>
					</>
				}
			/>
			{/* Cut 2: the bill — and the balance drains to 0 */}
			<CutShot from={c47} to={len} keys={(l) => [{ frame: 0, zoom: 1.0, x: 0, y: 140 }, { frame: DRAIN - 2, zoom: 1.05, x: 0, y: 140 }, { frame: DRAIN + 6, zoom: 1.3, x: 0, y: 160 }, { frame: l, zoom: 1.33, x: 0, y: 160 }]} shakes={[{ at: DRAIN, amplitude: 20, durationInFrames: 16 }]} world={<Pair hit={DRAIN} />} screen={<Bill />} />
		</>
	);
};

const DRAIN = 48;

const Pair = ({ hit }: { hit: number }) => (
	<>
		<Field sky="gloom" />
		<Actor spec={AYAH} x={300} y={feetFor(1.0, 1180, AYAH_H2F)} unit={1.0} seed={13} pose={seq([[0, proud], [hit, shock]], 8)} expr={[[0, 'penasaran'], [hit, 'kaget']]} fx={['sweat']} fxAt={hit} />
		<Actor spec={REXLOX} x={790} y={feetFor(1.0, 1200)} unit={1.0} seed={1} pose={seq([[0, proud], [hit, shock]], 8)} expr={[[0, 'penasaran'], [hit, 'kaget']]} fx={['shock']} fxAt={hit} />
	</>
);

const Bill = () => {
	const f = useCurrentFrame();
	return (
		<>
			<Hud from={10000000} to={0} at={DRAIN} countFrames={18} players={PLAYERS + 8} danger={f >= DRAIN} scale={f >= DRAIN ? 1.2 : 1} />
			<NotificationPopup
				at={0}
				title="TAGIHAN"
				y={520}
				width={900}
				shake={f >= DRAIN && f < DRAIN + 16 ? 8 : 0}
				lines={[
					{ text: 'KAMU HARUS MEMBAYAR', at: 4, size: 56 },
					{ text: '10.000.000 ROBUX', at: 22, size: 82, color: '#FF4B5C' },
				]}
			/>
			<Flash at={DRAIN} color="#FF4B5C" life={10} />
			<Overlay>
				<ComicText text="-10 JUTA!" x={800} y={860} at={DRAIN + 4} life={26} size={96} color="#FF4B5C" rotate={8} />
			</Overlay>
		</>
	);
};
