import { CommentsPanel, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { slump } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { StickerTag } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { Watermark } from '../props/Ui';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cue 51 — "Komentar KEDIP kalau kamu mau satu Robux gratis!"
 * Hold on crying Rexlox and the minus balance; "KOMENTAR KEDIP" + comments panel. No end screen.
 */
export const S24 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.0, 1.08, 0, 140)}
			world={
				<HomeScene>
					<Actor spec={REXLOX} x={540} y={feetFor(1.1, 1180)} unit={1.1} seed={1} pose={slump} expr="sedih" fx={['tears']} />
				</HomeScene>
			}
			screen={
				<>
					<CommentsPanel
						at={12}
						count="29,6 rb"
						comments={[
							{ user: 'RexloxFans', text: 'KEDIP', likes: '14 rb', pinned: true },
							{ user: 'KedipTerus', text: 'KEDIP!! aku mau 1 robux', likes: '7,8 rb', avatar: { head: '#F8D038', body: '#2865E8' } },
							{ user: 'HematRobux', text: 'baca dulu tulisannya wkwk', likes: '6,3 rb', avatar: { head: '#F2C08A', body: '#18A04E' } },
						]}
					/>
					<Wallet from={-9000000} y={1470} scale={1.1} />
					<Overlay>
						<StickerTag x={800} y={760} at={4} text="KOMENTAR" sub="KEDIP" color="#FFD43B" rotate={6} />
					</Overlay>
					<Watermark />
				</>
			}
		/>
	);
};
