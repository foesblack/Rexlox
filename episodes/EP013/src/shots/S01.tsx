import { useCurrentFrame } from 'remotion';
import { ComicText } from '../master';
import { ramp, useShot } from '../engine';
import { seq, shock, type PoseFn } from '../rig/poses';
import { BlanketFront } from '../sets/Ep10Sets';
import { FLOOR, LavaBedroom, PLATFORM } from '../sets/Ep13Sets';
import { Overlay } from '../props/Overlay';
import { Watermark } from '../props/Ui';
import { Rex, focus } from './ep13';
import { CutShot } from './kit';

/**
 * Cues 1–3 — "Bagaimana kalau KAMAR kamu berubah menjadi OBBY ROBLOX?!"
 * Straight into the hook (no intro): Rexlox asleep in bed, then the floor
 * cracks open into glowing LavaFloor from the centre; he wakes in shock; fast
 * zoom down into the lava on "OBBY ROBLOX?!". Watermark on.
 */
export const S01 = () => {
	const { len, c } = useShot();
	const c3 = c(3).s;
	return (
		<>
			<CutShot
				from={0}
				to={c3}
				keys={focus(1.25, 1.05, 260, 1080, 520, 1180)}
				shakes={[{ at: 34, amplitude: 8, durationInFrames: 14 }]}
				world={<Wake />}
				screen={<Watermark />}
			/>
			<CutShot
				from={c3}
				to={len}
				keys={(l) => [
					{ frame: 0, zoom: 1.0, x: 0, y: 220 },
					{ frame: 8, zoom: 1.7, x: 40, y: (1520 - 960) * 1.7 },
					{ frame: l, zoom: 1.85, x: 40, y: (1530 - 960) * 1.85 },
				]}
				world={
					<LavaBedroom>
						<Rex x={PLATFORM.bed.x + 20} y={PLATFORM.bed.y + 110} pose={shock} expr="kaget" fx={['sweat']} />
						<BlanketFront y={PLATFORM.bed.y - 4} x0={-60} x1={430} />
					</LavaBedroom>
				}
				screen={
					<>
						<Overlay>
							<ComicText text="OBBY?!" x={760} y={620} at={6} life={30} size={130} color="#FF4B5C" />
						</Overlay>
						<Watermark />
					</>
				}
			/>
		</>
	);
};

const sleep: PoseFn = (f) => ({ headRotate: -10 + Math.sin(f / 14) * 2, torsoY: 4 + Math.sin(f / 12) * 2, armRight: 10, armLeft: -10 });

const Wake = () => {
	const f = useCurrentFrame();
	const lava = ramp(f, 30, 58);
	return (
		<LavaBedroom lava={lava}>
			<Rex
				x={PLATFORM.bed.x + 20}
				y={PLATFORM.bed.y + 110}
				pose={seq([[0, sleep], [36, shock]], 8)}
				expr={[[0, 'senang'], [36, 'kaget']]}
				eyesClosed={f < 34 ? 1 : 0}
				fx={f > 36 ? ['shock'] : undefined}
				fxAt={36}
			/>
			<BlanketFront y={PLATFORM.bed.y - 4} x0={-60} x1={430} />
			<Overlay>
				{f < 36 ? <ComicText text="Zzz" x={420} y={860} at={0} life={36} size={70} color="#FFFFFF" rotate={8} /> : null}
				{/* Cracks across the floor just before the lava breaks through */}
				{f > 22 && f < 40 ? <path d={`M560 ${FLOOR + 10} l-80 60 l40 50 l-120 90 M560 ${FLOOR + 10} l90 40 l-20 70 l130 80`} fill="none" stroke="#FF6A1A" strokeWidth={10} strokeLinecap="round" opacity={ramp(f, 22, 30)} /> : null}
			</Overlay>
		</LavaBedroom>
	);
};
