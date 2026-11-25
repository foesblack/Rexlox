import { useCurrentFrame } from 'remotion';
import { CommentsPanel } from '../master';
import { useShot } from '../engine';
import { chase, panicRun } from '../rig/poses';
import { GROUND, ScrollStreet } from '../sets/Ep14Sets';
import { UiBox } from '../props/Ep14Props';
import { Watermark } from '../props/Ui';
import { GURU_TAG, Guru, REX_TAG, Rex, chin, move } from './ep14';
import { CutShot } from './kit';

/** Cue 23 — "HAHAHA! Komentar GURU kalau kamu juga mau kabur!" The chase goes on under the official comments panel (SCENE_STYLE.md §0.9), as in every episode. No end screen. */
/** Smaller than usual so heads and nametags stay below the comments panel. */
const RUN_UNIT = 0.76;

export const S18 = () => {
	const { len, c } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={move(1.0, 1.05, 545, chin(GROUND, RUN_UNIT), 545, chin(GROUND, RUN_UNIT), 1060)}
			meta={{ type: 'TRACK', target: 'REXLOX + IBU_GURU', speaker: 'NARATOR', faces: ['REXLOX', 'IBU_GURU'] }}
			world={<Run />}
			screen={
				<>
					<CommentsPanel
						at={c(23).s + 10}
						count="31,8 rb"
						comments={[
							{ user: 'RexloxFans', text: 'GURU', likes: '18 rb', pinned: true },
							{ user: 'AnakKelas7', text: 'GURU!! ikut kabur dong', likes: '8,6 rb', avatar: { head: '#F2C08A', body: '#E63946' } },
							{ user: 'TimRemedial', text: 'PR di Roblox wkwk', likes: '5,4 rb', avatar: { head: '#F8D038', body: '#18A04E' } },
						]}
					/>
					{/* Panel area for the collision check (CommentsPanel: y 60–666) */}
					<UiBox name="comments" x={60} y={60} w={960} h={606}>
						{null}
					</UiBox>
					<Watermark />
				</>
			}
		/>
	);
};

const Run = () => {
	const f = useCurrentFrame();
	return (
		<ScrollStreet speed={17}>
			<Guru unit={RUN_UNIT} x={300 + Math.sin(f / 20) * 26} y={GROUND} anim="run" pose={chase} expr="senang" nametag={GURU_TAG} enter={0} />
			<Rex unit={RUN_UNIT} x={790 + Math.sin(f / 17 + 1) * 16} y={GROUND} anim="run" pose={panicRun} expr="kaget" fx={['sweat']} nametag={REX_TAG} enter={0} />
		</ScrollStreet>
	);
};
