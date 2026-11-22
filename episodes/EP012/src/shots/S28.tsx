import { CommentsPanel } from '../master';
import { useShot } from '../engine';
import { laugh, shock, typing } from '../rig/poses';
import { Watermark } from '../props/Ui';
import { Ayah, LivingRoom, ayahFeet } from './ep12';
import { CutShot, cam } from './kit';

/**
 * Cue 44 — "Komentar IBU kalau ibumu juga jago nawar!"
 * The family in the evening living room (Rexlox laughing, Ibu still
 * bargaining, Ayah stunned) under the comments panel. No end screen.
 */
export const S28 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.0, 1.06, 0, 160)}
			world={
				<LivingRoom night laptop={false} rex={{ x: 520, pose: laugh, expr: 'senang' }} ibu={{ sit: true, laptop: true, x: 860, pose: typing, expr: 'tekad' }}>
					<Ayah x={170} y={ayahFeet(0.95, 1020)} unit={0.95} pose={shock} expr="kaget" />
				</LivingRoom>
			}
			screen={
				<>
					<CommentsPanel
						at={10}
						count="41,2 rb"
						comments={[
							{ user: 'RexloxFans', text: 'IBU', likes: '21 rb', pinned: true },
							{ user: 'AnakPasar', text: 'IBU!! ibuku nawar sampe dapet bonus', likes: '9,7 rb', avatar: { head: '#F8D038', body: '#F98F5C' } },
							{ user: 'DominoHunter', text: 'ibu nawar limited wkwk', likes: '6,1 rb', avatar: { head: '#F2C08A', body: '#18A04E' } },
						]}
					/>
					<Watermark />
				</>
			}
		/>
	);
};
