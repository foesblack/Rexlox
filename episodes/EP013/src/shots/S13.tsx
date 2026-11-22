import { useCurrentFrame } from 'remotion';
import { ComicText } from '../master';
import { useShot } from '../engine';
import { celebrate, land } from '../rig/poses';
import { PLATFORM } from '../sets/Ep13Sets';
import { DustCloud } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { Rex, camOn, jumpArc } from './ep13';
import { Day4Room, lastSofaFeet } from './day4';
import { FINAL_T0_FROM_END } from './S12';
import { useGlobalFrame } from './sofas';
import { CutShot } from './kit';

/**
 * Cue 37 — "HUP! BERHASIL!!!"
 * The final jump in slow motion (slowMo: slow around the apex), the camera
 * following the arc over the lava, and the landing on the safe KitchenFloor
 * (drawn by Day4Room / LivingLava kitchen) with a small impact: dust, a short
 * shake, landing squash → arms up.
 */
const AIR = 44; // frames in the air (same arc as S12)

export const S13 = () => {
	const { len } = useShot();
	const t0 = -FINAL_T0_FROM_END; // took off 10 frames before this shot
	const t1 = t0 + AIR;
	return (
		<CutShot
			from={0}
			to={len}
			keys={[camOn(0, 1.3, 560, 960), camOn(14, 1.35, 700, 900), camOn(t1, 1.3, 880, 1080), camOn(len, 1.42, PLATFORM.kitchen.x - 40, 1040)]}
			shakes={[{ at: t1, amplitude: 10, durationInFrames: 10 }]}
			world={<Final t0={t0} t1={t1} />}
			screen={
				<Overlay>
					<ComicText text="HUP!" x={300} y={560} at={0} life={22} size={130} />
				</Overlay>
			}
		/>
	);
};

const Final = ({ t0, t1 }: { t0: number; t1: number }) => {
	const f = useCurrentFrame();
	const g = useGlobalFrame();
	const start = lastSofaFeet(g - f + t0);
	const pos = jumpArc(f, start, PLATFORM.kitchen, t0, t1, 260, true);
	return (
		<Day4Room g={g}>
			<Rex x={pos.x} y={pos.y} pose={land(t1, celebrate(26, 18))} expr={[[0, 'tekad'], [t1, 'senang']]} enter={0} />
			<Overlay>
				<DustCloud x={PLATFORM.kitchen.x} y={PLATFORM.kitchen.y} progress={Math.min(1, Math.max(0, (f - t1) / 16))} size={0.35} />
			</Overlay>
		</Day4Room>
	);
};
