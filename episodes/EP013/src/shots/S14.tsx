import { useShot } from '../engine';
import { celebrate, laugh, seq } from '../rig/poses';
import { ObbyComplete } from '../props/Ep13Props';
import { Confetti } from '../props/Ep9Props';
import { Overlay } from '../props/Overlay';
import { focus, quickZoom } from './ep13';
import { KitchenScene } from './kitchen';
import { CutShot } from './kit';

/**
 * Cues 38–41 — "Akhirnya kamu berhasil melewati OBBY!" / Rexlox: "HAHAHA! AKHIRNYA MENANG!!!"
 * OBBY COMPLETE! banner slams in (quick zoom), confetti; Rexlox celebrates
 * in the kitchen — laughing, then jumping with both arms up.
 */
export const S14 = () => {
	const { len, c } = useShot();
	const c40 = c(40).s;
	return (
		<>
			<CutShot from={0} to={c40} keys={quickZoom(1.5, 1.65, 250, 1000, 8)} world={<Win pose="celebrate" />} />
			<CutShot from={c40} to={len} keys={focus(1.65, 1.75, 250, 980)} world={<Win pose="laugh" />} />
			{/* OBBY COMPLETE banner over both cuts (shot frames) */}
			<Banner />
		</>
	);
};

/** Ayah is already at the table (off frame to the right) — revealed by the pan in S15. */
const Win = ({ pose }: { pose: 'celebrate' | 'laugh' }) => (
	<KitchenScene rex={{ x: 250, pose: pose === 'celebrate' ? celebrate(40, 22) : seq([[0, laugh], [33, celebrate(46, 20)]], 8), expr: 'senang', fx: ['sparkle'] }} />
);

const Banner = () => (
	<Overlay>
		<Confetti at={2} count={46} seed={13} />
		<ObbyComplete at={0} x={540} y={430} />
	</Overlay>
);
