import { useCurrentFrame } from 'remotion';
import { ComicText, DayTitle, REXLOX, RobloxHud, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { playDevice, pointRight, seq, shock } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { BlockWipe, diveKeys } from '../sets/Ambient';
import { RedButton } from '../props/Ep8Props';
import { Overlay } from '../props/Overlay';
import { ButtonBeside, LAPTOP_SCREEN, SofaFamily } from './ep8';
import { CutShot, PLAYERS, cam, feetFor } from './kit';

/**
 * Cues 2–3 — "Hari pertama! Kamu menemukan tombol merah misterius di tanah!"
 * HARI 1 over the home (the title spans the cuts, so it always finishes),
 * dive into the laptop, then Rexlox walks through the busy Roblox meadow and spots the button.
 */
export const S02 = () => {
	const { len, c } = useShot();
	const c3 = c(3).s;
	const B = c3 + 34;
	return (
		<>
			{/* Cut 1: home, Rexlox opens the game; dive into the laptop */}
			<CutShot from={0} to={c3} keys={diveKeys(LAPTOP_SCREEN.x, LAPTOP_SCREEN.y)} world={<SofaFamily rex={{ pose: playDevice, expr: 'senang' }} />} />
			{/* Cut 2: Rexlox walks over the field between other players */}
			<CutShot
				from={c3}
				to={B}
				keys={cam(1.0, 1.06, 0, 40, -30, 0)}
				world={<WalkIn span={B - c3} />}
				screen={
					<>
						<RobloxHud players={PLAYERS} joinAt={2} />
						<BlockWipe />
					</>
				}
			/>
			{/* Cut 3: he spots the button on the ground */}
			<CutShot
				from={B}
				to={len}
				keys={cam(1.02, 1.14, 60, 40, 30, 0)}
				shakes={[{ at: 2, amplitude: 8, durationInFrames: 8 }]}
				world={
					<>
						<Field seed={3} />
						<ButtonBeside x={300} y={feetFor(1.05, 1080)} unit={1.05} glow={0.9} rays />
						<Actor
							spec={REXLOX}
							x={300}
							y={feetFor(1.05, 1080)}
							unit={1.05}
							seed={1}
							pose={seq([[0, shock], [16, pointRight]], 10)}
							expr={[
								[0, 'kaget'],
								[16, 'penasaran'],
							]}
							fx={['shock']}
						/>
					</>
				}
				screen={
					<Overlay>
						<ComicText text="!" x={250} y={520} at={2} size={170} />
					</Overlay>
				}
			/>
			{/* Day title over the whole shot (it must finish even when cue 2 is short) */}
			<DayTitle text={dayTitleText(1)} at={0} hold={8} />
		</>
	);
};

const WalkIn = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, span);
	return (
		<>
			<Field patchX={760} seed={4} />
			<Overlay>
				<RedButton x={820} y={1390} s={0.6} glow={0.8} t={f} />
			</Overlay>
			<Actor spec={REXLOX} x={-120 + p * 520} y={feetFor(1.0, 1100)} unit={1.0} seed={1} anim="walk" expr="senang" nametag="Rexlox" enter={0} />
		</>
	);
};
