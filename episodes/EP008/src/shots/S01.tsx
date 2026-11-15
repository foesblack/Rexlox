import { useCurrentFrame } from 'remotion';
import { ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { playDevice, proud, shock } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { BlockWipe, diveKeys } from '../sets/Ambient';
import { CoinRain } from '../props/Effects';
import { LightRays, RedButton } from '../props/Ep8Props';
import { Overlay } from '../props/Overlay';
import { Watermark } from '../props/Ui';
import { ButtonBeside, Hud, LAPTOP_SCREEN, SofaFamily } from './ep8';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cue 1 — Hook: "Bagaimana kalau kamu menemukan TOMBOL MERAH yang bisa memberi ROBUX?!"
 * Home first (the family on the sofa, everything alive), the camera dives into
 * the laptop screen → Roblox: the glowing red button among the players → teaser.
 */
export const S01 = () => {
	const { len } = useShot();
	const A = 44;
	const B = 80;
	return (
		<>
			{/* Cut 1: real home — Ayah reads, Rexlox plays; dive into the laptop */}
			<CutShot
				from={0}
				to={A}
				keys={diveKeys(LAPTOP_SCREEN.x, LAPTOP_SCREEN.y)}
				world={
					<SofaFamily
						rex={{
							pose: playDevice,
							expr: [
								[0, 'senang'],
								[16, 'kaget'],
							],
							fx: ['shock'],
							fxAt: 16,
						}}
					/>
				}
				screen={<Watermark />}
			/>
			{/* Cut 2: inside Roblox — the mysterious red button, players around */}
			<CutShot from={A} to={B} keys={cam(1.0, 1.16, 0, 120, 0, -40)} world={<HeroButton />} screen={<BlockWipe />} />
			{/* Cut 3: Rexlox beside the button — Robux pour out (hook teaser) */}
			<CutShot
				from={B}
				to={len}
				keys={cam(0.98, 1.08, 0, 60)}
				shakes={[{ at: 4, amplitude: 8, durationInFrames: 8 }]}
				world={
					<>
						<Field mood="party" seed={2} />
						<ButtonBeside x={300} y={feetFor(1.0, 1100)} unit={1.0} glow={1} rays />
						<Actor spec={REXLOX} x={300} y={feetFor(1.0, 1100)} unit={1.0} seed={1} pose={shock} expr="kaget" fx={['shock']} />
					</>
				}
				screen={
					<>
						<Hud from={0} to={1000000} at={4} countFrames={26} />
						<Overlay>
							<CoinRain at={4} count={18} seed={1} />
						</Overlay>
						<Watermark />
					</>
				}
			/>
		</>
	);
};

const HeroButton = () => {
	const f = useCurrentFrame();
	return (
		<>
			<Field crowd={9} seed={1} />
			<Overlay>
				<LightRays x={540} y={1300} r={900} t={f} opacity={0.5} />
				<RedButton x={540} y={1500} s={1.55} glow={1} t={f} />
				<ComicText text="TOMBOL?!" x={540} y={760} at={12} life={24} size={120} color="#FF4B5C" />
			</Overlay>
			{/* A curious Rexlox avatar peeks in from the side */}
			<Actor spec={REXLOX} x={140} y={feetFor(0.9, 1200)} unit={0.9} seed={1} pose={proud} expr="penasaran" />
		</>
	);
};
