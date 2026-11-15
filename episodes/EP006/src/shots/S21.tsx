import { NOOB } from '../npc/temporary';
import { AYAH, Background, IBU_GURU, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { wave } from '../rig/poses';
import { CommentBubble } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/**
 * Cue 36 — "Komentar GURU kalau ibumu cocok jadi guru Roblox!"
 * The whole cast lines up, a comment types "GURU". No end screen: the video
 * ends when the narration ends.
 */
export const S21 = () => {
	const { len, c } = useShot();
	const GURU = c(36).s + 18; // "GURU" is the second word
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.0, x: 0, y: 60 },
				{ frame: len, zoom: 1.1, x: 20, y: 30 },
			]}
			world={
				<>
					<Background floorY={1300} shadowY={1560} />
					<Actor spec={AYAH} x={170} y={1580} unit={0.6} seed={13} expr="senang" />
					<Actor spec={IBU_GURU} x={400} y={1580} unit={0.6} seed={3} expr="senang" />
					<Actor spec={REXLOX} x={650} y={1590} unit={0.6} seed={1} expr="senang" pose={wave} nametag="Rexlox" />
					<Actor spec={NOOB} x={890} y={1580} unit={0.6} seed={5} expr="senang" />
				</>
			}
			screen={<CommentBubble at={GURU} text="GURU" y={420} />}
		/>
	);
};
