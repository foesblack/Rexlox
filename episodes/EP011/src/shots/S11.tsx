import { useCurrentFrame } from 'remotion';
import { ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { gesture, laugh, seq, slump } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { SadTV } from '../props/Ep11Props';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep11';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 23–24 — "Tapi sekarang kamu sudah hafal semua adegan sedihnya! Dan kamu malah TERTAWA!"
 * Bored, mouthing along with the movie; then the sad scene comes — and he laughs. No tears.
 */
export const S11 = () => {
	const { len, c } = useShot();
	const c24 = c(24).s;
	return (
		<>
			<CutShot from={0} to={c24} keys={cam(1.0, 1.1, 0, 40)} world={<Bored />} screen={<Wallet from={1000000} />} />
			<CutShot
				from={c24}
				to={len}
				keys={cam(1.15, 1.05)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(1.9, 1060)} unit={1.9} seed={1} pose={laugh} expr="senang" />
						<Overlay>
							<ComicText text="HAHAHA!" x={780} y={520} at={4} life={24} size={100} />
						</Overlay>
					</HomeScene>
				}
				screen={<Wallet from={1000000} />}
			/>
		</>
	);
};

const Bored = () => {
	const f = useCurrentFrame();
	return (
		<HomeScene>
			<Actor spec={REXLOX} x={700} y={feetFor(1.0, 1150)} unit={1.0} seed={1} pose={seq([[0, slump], [40, gesture]], 12)} expr={[[0, 'penasaran'], [40, 'senang']]} eyesClosed={0.35} />
			<Overlay>
				<SadTV x={250} y={1640} s={0.72} t={f} />
				<ComicText text="HAFAL..." x={760} y={620} at={44} life={26} size={80} />
			</Overlay>
		</HomeScene>
	);
};
