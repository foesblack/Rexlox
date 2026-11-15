import { AYAH, CommentsPanel, IBU, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { angry, laugh, shrug } from '../rig/poses';
import { LeakyLivingRoom, SofaSeatFront } from '../sets/Ep7Sets';
import { Watermark } from '../props/Ui';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/**
 * Cue 44 — "Komentar AYAH kalau ayahmu juga jago bangun rumah!"
 * Comments panel over the family (no end screen: the video ends with the narration).
 */
export const S27 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.0, 1.08, 0, 120)}
			world={
				<>
					<LeakyLivingRoom leakX={540} floorY={1420} />
					<Actor spec={AYAH} x={260} y={feetFor(1.05, 1180, AYAH_H2F)} unit={1.05} seed={13} pose={shrug} expr="senang" />
					<SofaSeatFront x0={-80} x1={1160} y={1410} />
					<Actor spec={IBU} x={560} y={feetFor(0.95, 1200)} unit={0.95} seed={17} pose={angry} expr="tekad" />
					<Actor spec={REXLOX} x={840} y={feetFor(1.05, 1180)} unit={1.05} seed={1} pose={laugh} expr="senang" />
				</>
			}
			screen={
				<>
					<CommentsPanel
						at={14}
						count="31,2 rb"
						comments={[
							{ user: 'RexloxFans', text: 'AYAH', likes: '12 rb', pinned: true },
							{ user: 'TukangCilik', text: 'AYAH!! ayahku jago', likes: '6,1 rb', avatar: { head: '#F8D038', body: '#4F79B8' } },
							{ user: 'MuridRajin', text: 'atapnya diperbaiki dulu pak', likes: '4,8 rb', avatar: { head: '#F2C08A', body: '#18A04E' } },
						]}
					/>
					<Watermark />
				</>
			}
		/>
	);
};
