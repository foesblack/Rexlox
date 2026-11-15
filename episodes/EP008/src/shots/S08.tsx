import { ComicText, DayTitle, REXLOX, dayTitleText } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { press, pressHits, type PoseFn } from '../rig/poses';
import { BlockWipe, diveKeys } from '../sets/Ambient';
import { Field } from '../sets/Ep8Sets';
import { Overlay } from '../props/Overlay';
import { ButtonBeside, Hud, LAPTOP_SCREEN, SofaFamily } from './ep8';
import { CutShot, PLAYERS, cam, feetFor } from './kit';

/**
 * Cues 16–18 — "Hari ketiga! Kamu mulai menekan tombol itu berkali-kali! Robux kamu naik terus!"
 * HARI 3 at home (tapping the laptop), dive, then rapid presses in the game.
 */
export const S08 = () => {
	const { len, c } = useShot();
	const c17 = c(17).s;
	const c18 = c(18).s;
	return (
		<>
			{/* Cut 1: home — Rexlox taps away on the laptop, Ayah peeks; dive */}
			<CutShot from={0} to={c17} keys={diveKeys(LAPTOP_SCREEN.x, LAPTOP_SCREEN.y)} world={<SofaFamily rex={{ pose: tapping, expr: 'tekad' }} ayah={{ expr: 'penasaran' }} />} />
			{/* Cut 2: rapid presses (period 12) */}
			<CutShot
				from={c17}
				to={c18}
				keys={cam(1.0, 1.1, 20, 60, 20, 0)}
				world={<Pressing unit={1.1} period={12} seed={6} />}
				screen={
					<>
						<Counter from={1000} to={3000} span={c18 - c17} />
						<BlockWipe />
					</>
				}
			/>
			{/* Cut 3: even faster, closer (period 10) */}
			<CutShot from={c18} to={len} keys={cam(1.15, 1.25, 80, 100)} world={<Pressing unit={1.4} period={10} seed={7} />} screen={<Counter from={3000} to={5000} span={len - c18} />} />
			<DayTitle text={dayTitleText(3)} at={0} hold={8} />
		</>
	);
};

/** Seated, tapping the laptop fast (both hands bob, smooth). */
const tapping: PoseFn = (f) => ({ armRight: 40 + Math.sin(f / 1.8) * 6, armLeft: -40 + Math.sin(f / 1.8 + 1.6) * 6, headY: 2, headRotate: Math.sin(f / 12) * 2 });

const Pressing = ({ unit, period, seed }: { unit: number; period: number; seed: number }) => {
	const hits = pressHits(240, period, 0);
	const x = unit > 1.2 ? 240 : 300;
	const y = feetFor(unit, 1060);
	return (
		<>
			<Field seed={seed} />
			<ButtonBeside x={x} y={y} unit={unit} hits={hits} glow={1} />
			<Actor spec={REXLOX} x={x} y={y} unit={unit} seed={1} pose={press(period, 0, 'left')} expr="senang" />
			<Overlay>
				{hits.map((h, i) => (
					<ComicText key={h} text="TING!" x={700 + (i % 2) * 120} y={700 - (i % 3) * 60} at={h} life={10} size={70} color="#FFD43B" />
				))}
			</Overlay>
		</>
	);
};

const Counter = ({ from, to, span }: { from: number; to: number; span: number }) => <Hud from={from} to={to} at={6} countFrames={Math.max(8, span - 8)} players={PLAYERS + 5} />;
