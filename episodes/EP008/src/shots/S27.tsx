import { CommentsPanel, IBU } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { angry, pointRight, shrug } from '../rig/poses';
import { Watermark } from '../props/Ui';
import { SofaFamily } from './ep8';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cue 61 — "Komentar TOMBOL kalau kamu berani menekannya!"
 * Back home: Ayah caught and sheepish on the sofa, Ibu standing guard, Rexlox
 * pointing at the laptop; the comments panel pops up. No end screen.
 */
export const S27 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.0, 1.08, 0, 140)}
			world={
				<SofaFamily
					paper={false}
					ayah={{ x: 240, pose: shrug, expr: 'sedih', fx: ['sweat'] }}
					rex={{ x: 580, pose: pointRight, expr: 'marah' }}
					extra={<Actor spec={IBU} x={930} y={feetFor(0.92, 1180)} unit={0.92} seed={17} pose={angry} expr="marah" fx={['steam']} />}
				/>
			}
			screen={
				<>
					<CommentsPanel
						at={12}
						count="28,4 rb"
						comments={[
							{ user: 'RexloxFans', text: 'TOMBOL', likes: '15 rb', pinned: true },
							{ user: 'PencetTerus', text: 'TOMBOL!! aku berani', likes: '7,4 rb', avatar: { head: '#F8D038', body: '#E63946' } },
							{ user: 'NoobKaya', text: 'ayahnya beneran beli garam?', likes: '5,2 rb', avatar: { head: '#F2C08A', body: '#18A04E' } },
						]}
					/>
					<Watermark />
				</>
			}
		/>
	);
};
