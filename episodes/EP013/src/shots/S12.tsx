import { useCurrentFrame } from 'remotion';
import { ComicText } from '../master';
import { useShot } from '../engine';
import { crouch, hungry, seq, airborne, type PoseFn } from '../rig/poses';
import { PLATFORM } from '../sets/Ep13Sets';
import { Overlay } from '../props/Overlay';
import { Rex, focus, jumpArc } from './ep13';
import { Day4Room, lastSofaFeet } from './day4';
import { useGlobalFrame } from './sofas';
import { CutShot } from './kit';

/**
 * Cues 34–36 — "Tinggal satu lompatan terakhir menuju DAPUR!" / Rexlox: "AYO! DEMI SARAPAN!!!"
 * Cut 1: the gap — camera pans from the sofa across the lava to the kitchen.
 * Cut 2: extreme close-up on his eyes (determined).
 * Cut 3: anticipation crouch, then take-off right at the end of the shot (the
 * jump continues in S13, same arc).
 */
export const FINAL_T0_FROM_END = 10; // take-off 10 frames before S12 ends

export const S12 = () => {
	const { len, c } = useShot();
	const c35 = c(35).s;
	const c36 = c(36).s;
	return (
		<>
			<CutShot from={0} to={c35} keys={focus(1.1, 1.1, 400, 1150, 900, 1150)} world={<Gap />} />
			<CutShot from={c35} to={c36} keys={focus(2.8, 3.1, 400, 880)} world={<Gap pose={hungry} expr="tekad" />} />
			<CutShot
				from={c36}
				to={len}
				keys={focus(1.4, 1.2, 420, 1000, 520, 1020)}
				world={<Ready t0={len - c36 - FINAL_T0_FROM_END} />}
				screen={
					<Overlay>
						<ComicText text="AYO!" x={820} y={560} at={2} life={30} size={120} />
					</Overlay>
				}
			/>
		</>
	);
};

const Gap = ({ pose = hungry, expr = 'penasaran' }: { pose?: PoseFn; expr?: 'penasaran' | 'tekad' }) => {
	const g = useGlobalFrame();
	const p = lastSofaFeet(g);
	return (
		<Day4Room g={g}>
			<Rex x={p.x} y={p.y} pose={pose} expr={expr} />
		</Day4Room>
	);
};

const Ready = ({ t0 }: { t0: number }) => {
	const f = useCurrentFrame();
	const g = useGlobalFrame();
	const start = lastSofaFeet(g - f + t0);
	const pos = f < t0 ? lastSofaFeet(g) : jumpArc(f, start, PLATFORM.kitchen, t0, t0 + 44, 260, true);
	return (
		<Day4Room g={g}>
			<Rex x={pos.x} y={pos.y} pose={seq([[0, hungry], [8, crouch], [t0, airborne]], 6)} expr={[[0, 'tekad']]} enter={0} />
		</Day4Room>
	);
};
