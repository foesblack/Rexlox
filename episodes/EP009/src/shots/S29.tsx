import { CommentsPanel, IBU_GURU, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { showCard, slump } from '../rig/poses';
import { Watermark } from '../props/Ui';
import { BoardText, ClassScene } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cue 54 — "Komentar TOKO kalau kamu mau belanja satu Robux!"
 * The class doing the exam, Ibu Guru with her card, Rexlox slumped; comments panel. No end screen.
 */
export const S29 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.0, 1.08, 0, 140)}
			world={
				<ClassScene board={<BoardText lines={[{ text: 'UJIAN', size: 150, color: '#E63946' }, { text: 'MATEMATIKA', size: 96, color: '#2F4FC0' }]} />} mood="sad" moodAt={0}>
					<Actor spec={IBU_GURU} x={880} y={feetFor(0.95, 1150)} unit={0.95} seed={3} pose={showCard} hold="card" holdArm="left" expr="senang" />
					<Actor spec={REXLOX} x={300} y={feetFor(1.0, 1200)} unit={1.0} seed={1} pose={slump} expr="sedih" fx={['sweat']} />
				</ClassScene>
			}
			screen={
				<>
					<CommentsPanel
						at={12}
						count="31,7 rb"
						comments={[
							{ user: 'RexloxFans', text: 'TOKO', likes: '16 rb', pinned: true },
							{ user: 'BelanjaTerus', text: 'TOKO!! aku mau beli rumah', likes: '8,2 rb', avatar: { head: '#F8D038', body: '#6E4BC9' } },
							{ user: 'MuridRajin', text: 'ibu guru pintar banget wkwk', likes: '5,9 rb', avatar: { head: '#F2C08A', body: '#18A04E' } },
						]}
					/>
					<Watermark />
				</>
			}
		/>
	);
};
