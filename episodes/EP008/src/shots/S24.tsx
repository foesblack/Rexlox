import { useCurrentFrame } from 'remotion';
import { ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { shock, shrug } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { EmptyCart } from '../props/Ep8Props';
import { Overlay } from '../props/Overlay';
import { Hud } from './ep8';
import { CutShot, PLAYERS, cam, feetFor } from './kit';

/**
 * Cues 55–57 — "HAHAHA! SEPULUH JUTA ROBUX LANGSUNG HABIS! PADAHAL BELUM SEMPAT BELI APA-APA!"
 * Back in the game: Rexlox frozen at 0, the drain replayed, an empty cart.
 */
export const S24 = () => {
	const { len, c } = useShot();
	const c56 = c(56).s;
	const c57 = c(57).s;
	const P = PLAYERS + 8;
	return (
		<>
			{/* Cut 1: "HAHAHA!" — Rexlox frozen, balance 0 */}
			<CutShot
				from={0}
				to={c56}
				keys={cam(1.0, 1.08, 0, 40)}
				world={
					<>
						<Field sky="gloom" />
						<Actor spec={REXLOX} x={540} y={feetFor(1.4, 1080)} unit={1.4} seed={1} pose={shock} expr="sedih" fx={['sweat']} />
					</>
				}
				screen={
					<>
						<Hud from={0} players={P} danger />
						<Overlay>
							<ComicText text="HAHAHA!" x={540} y={620} at={2} life={26} size={120} />
						</Overlay>
					</>
				}
			/>
			{/* Cut 2: the drain, replayed big */}
			<CutShot
				from={c56}
				to={c57}
				keys={cam(1.1, 1.24)}
				shakes={[{ at: 6, amplitude: 14, durationInFrames: 12 }]}
				world={<Field sky="gloom" />}
				screen={<Drain />}
			/>
			{/* Cut 3: "belum sempat beli apa-apa" — an empty cart */}
			<CutShot
				from={c57}
				to={len}
				keys={cam(1.0, 1.08, 0, 40)}
				world={<Cart />}
				screen={<Hud from={0} players={P} danger />}
			/>
		</>
	);
};

const Drain = () => {
	const f = useCurrentFrame();
	return (
		<>
			<Hud from={10000000} to={0} at={6} countFrames={24} players={PLAYERS + 8} danger={f >= 6} scale={1.5} />
			<Overlay>
				<ComicText text="HABIS!" x={540} y={760} at={30} life={26} size={150} color="#FF4B5C" />
			</Overlay>
		</>
	);
};

const Cart = () => {
	const f = useCurrentFrame();
	return (
		<>
			<Field sky="gloom" />
			<Actor spec={REXLOX} x={300} y={feetFor(1.1, 1120)} unit={1.1} seed={1} pose={shrug} expr="sedih" />
			<Overlay>
				<EmptyCart x={780} y={1560} s={1.1} t={f} />
			</Overlay>
		</>
	);
};
