import { CommentsPanel } from '../master';
import { useShot } from '../engine';
import { eat, readPaper, seq, slump } from '../rig/poses';
import { Watermark } from '../props/Ui';
import { focus } from './ep13';
import { KitchenScene } from './kitchen';
import { CutShot } from './kit';

/**
 * Cues 60–63 — "HAHAHA! Komentar OBBY kalau kamu juga bakal kesel!"
 * The kitchen: Rexlox slumped, Ayah still eating and reading, unbothered;
 * the comments panel with OBBY. No end screen. Watermark on.
 */
export const S20 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={focus(1.0, 1.06, 620, 1200, 620, 1180)}
			world={<KitchenScene rex={{ x: 330, pose: slump, expr: 'sedih' }} ayah={{ pose: seq([[0, eat(36)], [60, readPaper]], 8), expr: 'senang' }} paper={0.8} bite={1} />}
			screen={
				<>
					<CommentsPanel
						at={10}
						count="27,4 rb"
						comments={[
							{ user: 'RexloxFans', text: 'OBBY', likes: '15 rb', pinned: true },
							{ user: 'LavaMaster', text: 'OBBY!! kesel bgt sama ayahnya', likes: '8,2 rb', avatar: { head: '#F8D038', body: '#2865E8' } },
							{ user: 'TukangLompat', text: 'harusnya lewat jendela wkwk', likes: '5,9 rb', avatar: { head: '#F2C08A', body: '#18A04E' } },
						]}
					/>
					<Watermark />
				</>
			}
		/>
	);
};
