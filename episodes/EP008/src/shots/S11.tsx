import { useCurrentFrame } from 'remotion';
import { AYAH, ComicText, GameBanner, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { cheer, celebrate, pressOnce, shock } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { BlockWipe } from '../sets/Ambient';
import { CoinRain } from '../props/Effects';
import { buttonPress, Flash, LightRays, RedButton } from '../props/Ep8Props';
import { Overlay } from '../props/Overlay';
import { SpeedLines } from '../props/SpeedLines';
import { ButtonBeside, Hud } from './ep8';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 26–28 — "Ayah langsung menekan tombolnya! TIIING! Robux kamu bertambah jadi SATU JUTA!" */
export const S11 = () => {
	const { len, c } = useShot();
	const c27 = c(27).s; // TIIING = contact
	const c28 = c(28).s;
	const B = c27 + 4;
	return (
		<>
			{/* Cut 1: Ayah's big wind-up, the press lands on TIIING */}
			<CutShot
				from={0}
				to={B}
				keys={cam(1.0, 1.14, 20, 80, 30, 0)}
				shakes={[{ at: c27, amplitude: 22, durationInFrames: 14 }]}
				world={
					<>
						<Field />
						<ButtonBeside x={260} y={feetFor(1.0, 1100, AYAH_H2F)} unit={1.0} ayah hits={[c27]} glow={1} />
						<Actor spec={AYAH} x={260} y={feetFor(1.0, 1100, AYAH_H2F)} unit={1.0} seed={13} pose={pressOnce(c27, 40)} expr="tekad" />
						<Actor spec={REXLOX} x={900} y={feetFor(0.7, 1180)} unit={0.7} seed={1} pose={shock} expr="penasaran" />
					</>
				}
				screen={
					<>
						<Hud from={100000} players={PLAYERS + 6} />
						<Flash at={c27} />
						<BlockWipe />
					</>
				}
			/>
			{/* Cut 2: impact close-up on the button — TIIING! */}
			<CutShot from={B} to={c28} keys={cam(1.25, 1.12)} shakes={[{ at: 0, amplitude: 16, durationInFrames: 10 }]} world={<Impact />} screen={<SpeedLines intensity={0.9} color="#FFF3A6" />} />
			{/* Cut 3: one million! banner + coin rain, both cheer */}
			<CutShot
				from={c28}
				to={len}
				keys={cam(1.0, 1.08, 0, 60)}
				world={
					<>
						<Field mood="party" seed={8} />
						<Actor spec={AYAH} x={330} y={feetFor(1.0, 1120, AYAH_H2F)} unit={1.0} seed={13} pose={cheer} expr="senang" />
						<Actor spec={REXLOX} x={790} y={feetFor(1.0, 1140)} unit={1.0} seed={1} pose={celebrate(46, 18)} expr="senang" fx={['sparkle']} />
					</>
				}
				screen={
					<>
						<Hud from={100000} to={1000000} at={6} countFrames={26} players={PLAYERS + 6} scale={1.2} />
						<GameBanner label="ROBUX KAMU" value="1.000.000" tone="good" icon="star" at={34} y={560} width={760} />
						<Overlay>
							<CoinRain at={30} count={26} seed={11} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};

const Impact = () => {
	const f = useCurrentFrame();
	return (
		<>
			<Field />
			<Overlay>
				<LightRays x={540} y={1260} r={1000} t={f * 2} opacity={0.6} />
				<RedButton x={540} y={1540} s={1.7} pressed={buttonPress(f, [-4])} glow={1} t={f} />
				<ComicText text="TIIING!" x={540} y={700} at={0} life={24} size={170} color="#FFD43B" />
			</Overlay>
		</>
	);
};
