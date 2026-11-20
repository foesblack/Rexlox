import { useCurrentFrame } from 'remotion';
import { AYAH, CommentsPanel, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { flail, wail } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { CoinFlood } from '../rig/Tears';
import { Overlay } from '../props/Overlay';
import { Watermark } from '../props/Ui';
import { Wallet } from './ep11';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/**
 * Cue 42 — "Komentar NANGIS kalau kamu mau satu Robux gratis!"
 * Rexlox still crying coins, Ayah's hands waving out of the pile; comments panel. No end screen.
 */
export const S23 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.0, 1.06, 0, 120)}
			world={<End />}
			screen={
				<>
					<CommentsPanel
						at={12}
						count="33,1 rb"
						comments={[
							{ user: 'RexloxFans', text: 'NANGIS', likes: '17 rb', pinned: true },
							{ user: 'TisuGratis', text: 'NANGIS!! mau 1 robux', likes: '8,8 rb', avatar: { head: '#F8D038', body: '#2865E8' } },
							{ user: 'AnakMTK', text: 'kasian ayahnya wkwk', likes: '6,4 rb', avatar: { head: '#F2C08A', body: '#18A04E' } },
						]}
					/>
					<Wallet from={99000000} y={1480} />
					<Watermark />
				</>
			}
		/>
	);
};

const End = () => {
	const f = useCurrentFrame();
	return (
		<HomeScene table={false}>
			<Actor spec={AYAH} x={330} y={feetFor(1.0, 1300, AYAH_H2F)} unit={1.0} seed={13} pose={flail} expr="kaget" />
			<Actor spec={REXLOX} x={760} y={feetFor(1.0, 1080)} unit={1.0} seed={1} pose={wail} expr="sedih" tears={{ mode: 'flood', at: -30, robux: true, coin: 'fall', floorY: 1100 }} />
			<Overlay>
				<CoinFlood level={520 + Math.sin(f / 24) * 8} floorY={1700} seed={6} />
			</Overlay>
		</HomeScene>
	);
};
