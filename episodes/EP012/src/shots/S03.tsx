import { useCurrentFrame } from 'remotion';
import { ComicText, DayTitle, RobloxHud, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { shrug, walkBack } from '../rig/poses';
import { BlockWipe } from '../sets/Ambient';
import { BumpTree, RobloxWorld } from '../sets/Ep12Sets';
import { Sparkles } from '../props/Ep12Props';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, SERVER_PLAYERS, focus } from './ep12';
import { CutShot, PLAYERS, feetFor } from './kit';

/**
 * Cues 4–5 — "Hari pertama!" / "Baru masuk server, Ibu malah jalan MUNDUR!"
 * Straight from the family scene into Roblox (block wipe). Ibu spawns with
 * the nametag "IbuRexlox", looks around confused, then walks BACKWARD — away
 * from the camera, toward the tree behind her. The camera follows her.
 */
export const S03 = () => {
	const { len, c } = useShot();
	const c5 = c(5).s;
	return (
		<>
			{/* Cut 1: spawn */}
			<CutShot
				from={0}
				to={c5}
				keys={focus(1.0, 1.08, 540, 960)}
				world={<Spawn />}
				screen={
					<>
						<RobloxHud players={PLAYERS} joinAt={6} playerList={SERVER_PLAYERS} />
						<BlockWipe />
					</>
				}
			/>
			{/* Cut 2: walking backward toward the tree, camera follows */}
			<CutShot
				from={c5}
				to={len}
				keys={focus(1.05, 1.25, 560, 1000, 640, 860)}
				world={<Backward span={len - c5} />}
				screen={
					<>
						<RobloxHud players={PLAYERS + 1} />
						<Overlay>
							<ComicText text="MUNDUR?!" x={300} y={520} at={18} life={40} size={100} color="#FF4B5C" />
						</Overlay>
					</>
				}
			/>
			<DayTitle text={dayTitleText(1)} at={0} hold={8} />
		</>
	);
};

export const TREE = { x: 690, y: 1120, s: 0.9 };

const Spawn = () => {
	const f = useCurrentFrame();
	const pop = ramp(f, 4, 14);
	return (
		<RobloxWorld crowd={6} seed={2}>
			<Overlay>
				<BumpTree x={TREE.x} y={TREE.y} s={TREE.s} />
				<Sparkles x={540} y={1100} r={200} at={4} />
			</Overlay>
			<Ibu x={540} y={feetFor(1.0, 1040)} unit={0.4 + 0.6 * pop} pose={shrug} expr={[[0, 'kaget'], [16, 'penasaran']]} nametag={IBU_TAG} enter={0} />
		</RobloxWorld>
	);
};

const Backward = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, span);
	// Away from the camera: higher on screen and smaller with every step.
	const unit = 1.0 - p * 0.28;
	return (
		<RobloxWorld crowd={5} seed={3}>
			<Overlay>
				<BumpTree x={TREE.x} y={TREE.y} s={TREE.s} />
			</Overlay>
			<Ibu x={560 + p * 70} y={feetFor(1.0, 1040) - p * 300} unit={unit} anim="walk" animSpeed={0.8} pose={walkBack} expr="penasaran" nametag={IBU_TAG} enter={0} />
		</RobloxWorld>
	);
};
