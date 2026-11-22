import { useCurrentFrame } from 'remotion';
import { ComicText } from '../master';
import { ramp, useShot } from '../engine';
import { airborne, balance, hang, seq, shock } from '../rig/poses';
import { PLATFORM, StudyCorridor } from '../sets/Ep13Sets';
import { LavaSplash, StudyDesk } from '../props/Ep13Props';
import { Overlay } from '../props/Overlay';
import { Rex, camOn, focus, jumpArc } from './ep13';
import { CutShot } from './kit';

/**
 * Cues 19–21 — "Tapi tiba-tiba... MEJANYA RUNTUH!" / Rexlox: "AAAA! HAMPIR JATUH!"
 * Cut 1: the StudyDesk trembles, a crack runs up the leg, Rexlox notices.
 * Cut 2 (dramatic zoom): the leg snaps, the desk tips into the lava (splash);
 * Rexlox leaps for the living-room step and only just grabs the edge, legs
 * dangling over the lava, then pulls himself up and balances. The rig stays
 * whole: only pose values and his position change.
 */
export const S07 = () => {
	const { len, c } = useShot();
	const c20 = c(20).s;
	const L = len - c20;
	return (
		<>
			<CutShot
				from={0}
				to={c20}
				keys={focus(1.35, 1.6, PLATFORM.desk.x, 1100, PLATFORM.desk.x, 1150)}
				world={<Tremble />}
			/>
			<CutShot
				from={c20}
				to={len}
				keys={[camOn(0, 1.5, PLATFORM.desk.x, 1180), camOn(6, 1.25, PLATFORM.desk.x + 80, 1260), camOn(34, 1.3, 860, 1360), camOn(L, 1.38, 880, 1320)]}
				shakes={[{ at: 2, amplitude: 14, durationInFrames: 14 }]}
				world={<Collapse />}
				screen={
					<Overlay>
						<ComicText text="KRAK!" x={300} y={600} at={1} life={24} size={120} color="#FF4B5C" />
					</Overlay>
				}
			/>
		</>
	);
};

const Tremble = () => {
	const f = useCurrentFrame();
	return (
		<StudyCorridor desk={<StudyDesk x={PLATFORM.desk.x} y={PLATFORM.desk.y} wobble={0.7 + ramp(f, 0, 50) * 0.3} />}>
			<Rex x={PLATFORM.desk.x} y={PLATFORM.desk.y} pose={seq([[0, balance], [30, shock]], 8)} expr={[[0, 'senang'], [30, 'kaget']]} fx={f > 30 ? ['sweat'] : undefined} fxAt={30} />
		</StudyCorridor>
	);
};

/** Feet y when hanging from the step edge by the hands (unit 0.8: hands ≈ 498 px above the feet). */
const HANG = { x: 880, y: PLATFORM.corridorEnd.y + 498 };

const Collapse = () => {
	const f = useCurrentFrame();
	const col = ramp(f, 0, 22);
	const deskTop = PLATFORM.desk.y + 260 * col * col;
	// Phase 1 (0–10): rides the falling desk. Phase 2 (10–30): desperate leap to the step edge.
	// Phase 3 (30–62): hangs, legs kicking. Phase 4 (62–84): pulls up onto the step, then balances.
	const leap = jumpArc(f, { x: PLATFORM.desk.x, y: PLATFORM.desk.y + 26 }, HANG, 10, 30, 120);
	const up = ramp(f, 62, 84);
	let x: number = PLATFORM.desk.x;
	let y: number = deskTop;
	if (f >= 10) {
		x = leap.x;
		y = leap.y;
	}
	if (f >= 62) {
		x = HANG.x + (PLATFORM.corridorEnd.x - HANG.x) * up;
		y = HANG.y + (PLATFORM.corridorEnd.y - HANG.y) * up;
	}
	return (
		<StudyCorridor desk={<StudyDesk x={PLATFORM.desk.x} y={PLATFORM.desk.y} collapse={col} />}>
			<Rex
				x={x}
				y={y}
				pose={seq(
					[
						[0, shock],
						[10, airborne],
						[30, hang],
						[84, balance],
					],
					6,
				)}
				expr={[
					[0, 'kaget'],
					[84, 'sedih'],
				]}
				fx={['sweat']}
				enter={0}
			/>
			<Overlay>
				<LavaSplash x={PLATFORM.desk.x - 60} y={1450} at={16} size={1.2} />
				<LavaSplash x={PLATFORM.desk.x + 80} y={1450} at={20} size={0.9} />
			</Overlay>
		</StudyCorridor>
	);
};
