import { useCurrentFrame } from 'remotion';
import { ComicText } from '../master';
import { useShot } from '../engine';
import { give, seq, type PoseFn } from '../rig/poses';
import { ChatBubble, PriceSwap } from '../props/Ep12Props';
import { Flash } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, focus } from './ep12';
import { CutShot, feetFor } from './kit';
import { SELLER, ShopScene } from './shop';

/**
 * Cues 15–16 — "Penjualnya terdiam..." / "Lalu setuju!"
 * The shopkeeper freezes with a "..." bubble (sweat), Ibu stares him down;
 * then a push-in as he nods and the price tag swaps 1.000 R$ → 200 R$
 * (PriceSwap, cash register).
 */
export const S10 = () => {
	const { len, c } = useShot();
	const c16 = c(16).s;
	return (
		<>
			{/* Cut 1: silence */}
			<CutShot
				from={0}
				to={c16}
				keys={focus(1.45, 1.6, SELLER.x - 60, 900)}
				world={
					<ShopScene seller={{ pose: frozen, expr: 'kaget', fx: ['sweat'] }} display={false}>
						<Ibu x={330} y={feetFor(1.0, 1040)} unit={1.0} expr="tekad" nametag={IBU_TAG} />
						<Overlay>
							<ChatBubble x={SELLER.x} y={600} dots at={4} />
						</Overlay>
					</ShopScene>
				}
			/>
			{/* Cut 2: push-in — he agrees, the price changes */}
			<CutShot
				from={c16}
				to={len}
				keys={focus(1.05, 1.3, 600, 1000, 640, 960)}
				world={<Agree />}
				screen={
					<>
						<Flash at={4} life={8} />
						<Overlay>
							<ComicText text="DEAL!" x={830} y={480} at={6} life={30} size={110} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
		</>
	);
};

const frozen: PoseFn = (f) => ({ armRight: 8, armLeft: -8, headRotate: Math.sin(f / 18) * 1.2, torsoY: 0 });

/** Nod (slow, eased) with a thumbs-up arm. */
const nod: PoseFn = (f) => ({ headY: Math.max(0, Math.sin(f / 4.5)) * 7, armLeft: -120 + Math.sin(f / 10) * 4, armRight: 10 });

const Agree = () => {
	useCurrentFrame();
	return (
		<ShopScene seller={{ pose: seq([[0, frozen], [4, nod]], 6), expr: 'senang' }}>
			<Ibu x={300} y={feetFor(1.0, 1040)} unit={1.0} pose={give} expr="senang" nametag={IBU_TAG} />
			<Overlay>
				<PriceSwap x={640} y={880} at={4} s={0.75} />
			</Overlay>
		</ShopScene>
	);
};
