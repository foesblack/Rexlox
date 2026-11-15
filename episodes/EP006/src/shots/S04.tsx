import { useCurrentFrame } from 'remotion';
import { MURID_BUDI, MURID_SINTA, NOOB } from '../npc/temporary';
import { IBU_GURU, REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { scold, sit } from '../rig/poses';
import { Classroom, Desks } from '../sets/Sets';
import { ExamPaper, Overlay, SpeedLines, BoardWords } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/**
 * Cues 5–7 — Ibu Guru: "HEI! SEMUA DUDUK! SEKARANG ULANGAN!"
 * Cut 1 (HEI): close-up, shake + speed lines. Cut 2 (DUDUK): students drop
 * behind their desks. Cut 3 (ULANGAN): close-up again, exam papers slam in.
 */
export const S04 = () => {
	const f = useCurrentFrame();
	const { len, c } = useShot();
	const c6 = c(6).s;
	const c7 = c(7).s;

	if (f >= c6 && f < c7) {
		const down = ramp(f, c6 + 4, c6 + 12);
		return (
			<ShotFrame
				keys={[
					{ frame: c6, zoom: 1.0, x: 0, y: 120 },
					{ frame: c7, zoom: 1.08, x: 0, y: 160 },
				]}
				shakes={[{ at: c6 + 12, amplitude: 10, durationInFrames: 8 }]}
				world={
					<>
						<Classroom board={<BoardWords lines={[{ text: 'ULANGAN', color: '#E5384B' }]} size={150} />} />
						<Actor spec={NOOB} x={170} y={1600} unit={0.62} seed={5} pose={sit(down)} expr="kaget" />
						<Actor spec={MURID_BUDI} x={420} y={1600} unit={0.62} seed={7} pose={sit(down)} expr="kaget" />
						<Actor spec={MURID_SINTA} x={670} y={1600} unit={0.62} seed={9} pose={sit(down)} expr="kaget" />
						<Actor spec={REXLOX} x={910} y={1600} unit={0.62} seed={1} pose={sit(down)} expr="kaget" />
						<Desks xs={[170, 420, 670, 910]} y={1440} w={230} />
					</>
				}
			/>
		);
	}

	const isUlangan = f >= c7;
	const papers = [0, 1, 2].map((i) => ramp(f, c7 + 4 + i * 4, c7 + 10 + i * 4));
	return (
		<ShotFrame
			keys={
				isUlangan
					? [
							{ frame: c7, zoom: 1.0, x: 0, y: 0 },
							{ frame: len, zoom: 1.1, x: 20, y: -20 },
						]
					: [
							{ frame: 0, zoom: 1.0, x: 0, y: 0 },
							{ frame: c6, zoom: 1.12, x: 0, y: -40 },
						]
			}
			shakes={[{ at: 0, amplitude: 14, durationInFrames: 12 }]}
			world={
				<>
					<Classroom board={<BoardWords lines={[{ text: 'ULANGAN', color: '#E5384B' }]} size={150} />} />
					<Actor
						spec={IBU_GURU}
						x={540}
						y={2050}
						unit={1.75}
						seed={3}
						speaker="IBU_GURU"
						expr={isUlangan ? 'tekad' : 'marah'}
						pose={scold}
					/>
				</>
			}
			screen={
				<>
					<SpeedLines intensity={isUlangan ? 0 : 1 - ramp(f, 6, c6)} />
					{isUlangan ? (
						<Overlay>
							{papers.map((p, i) =>
								p > 0 ? (
									<ExamPaper
										key={i}
										x={200 + i * 340}
										y={-300 + p * (1250 + (i % 2) * 80)}
										rotate={(i - 1) * 14 + (1 - p) * 40}
										scale={0.95}
									/>
								) : null,
							)}
						</Overlay>
					) : null}
				</>
			}
		/>
	);
};
