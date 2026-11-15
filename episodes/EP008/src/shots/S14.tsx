import { AYAH, ComicText, DayTitle, REXLOX, dayTitleText } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { pointRight, pressOnce } from '../rig/poses';
import { BlockWipe, diveKeys } from '../sets/Ambient';
import { Field } from '../sets/Ep8Sets';
import { Flash } from '../props/Ep8Props';
import { Overlay } from '../props/Overlay';
import { ButtonBeside, Hud, LAPTOP_SCREEN, SofaFamily, TwoPress } from './ep8';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 32–35 — "Hari keempat! Kamu dan Ayah menekan tombol itu lagi! Dan lagi! Dan lagi!" */
export const S14 = () => {
	const { len, c } = useShot();
	const c33 = c(33).s;
	const c34 = c(34).s;
	const c35 = c(35).s;
	const HIT = 6;
	return (
		<>
			{/* Cut 1: HARI 4 at home — Ayah leans in and points at the laptop; dive */}
			<CutShot from={0} to={c33} keys={diveKeys(LAPTOP_SCREEN.x, LAPTOP_SCREEN.y)} world={<SofaFamily paper={false} ayah={{ x: 420, pose: pointRight, expr: 'senang' }} rex={{ expr: 'senang' }} />} />
			{/* Cut 2: father and son take turns on the button */}
			<CutShot
				from={c33}
				to={c34}
				keys={cam(1.0, 1.08, 0, 80)}
				world={
					<>
						<Field seed={13} />
						<TwoPress unit={0.9} period={20} />
					</>
				}
				screen={
					<>
						<Hud from={1000000} to={1600000} at={10} countFrames={50} players={PLAYERS + 8} />
						<BlockWipe />
					</>
				}
			/>
			{/* Cut 3: "Dan lagi!" — Rexlox presses (close) */}
			<CutShot
				from={c34}
				to={c35}
				keys={cam(1.2, 1.28, 80, 100)}
				shakes={[{ at: HIT, amplitude: 12, durationInFrames: 8 }]}
				world={
					<>
						<Field />
						<ButtonBeside x={230} y={feetFor(1.4, 1060)} unit={1.4} hits={[HIT]} glow={1} />
						<Actor spec={REXLOX} x={230} y={feetFor(1.4, 1060)} unit={1.4} seed={1} pose={pressOnce(HIT, 22)} expr="tekad" enter={0} />
					</>
				}
				screen={
					<>
						<Hud from={1600000} to={1800000} at={HIT} countFrames={10} players={PLAYERS + 8} />
						<Overlay>
							<ComicText text="TING!" x={780} y={620} at={HIT} life={14} size={110} color="#FFD43B" />
						</Overlay>
					</>
				}
			/>
			{/* Cut 4: "Dan lagi!" — Ayah presses (close) */}
			<CutShot
				from={c35}
				to={len}
				keys={cam(1.2, 1.28, 80, 100)}
				shakes={[{ at: HIT, amplitude: 14, durationInFrames: 8 }]}
				world={
					<>
						<Field />
						<ButtonBeside x={220} y={feetFor(1.25, 1060, AYAH_H2F)} unit={1.25} ayah hits={[HIT]} glow={1} />
						<Actor spec={AYAH} x={220} y={feetFor(1.25, 1060, AYAH_H2F)} unit={1.25} seed={13} pose={pressOnce(HIT, 22)} expr="tekad" enter={0} />
					</>
				}
				screen={
					<>
						<Hud from={1800000} to={2000000} at={HIT} countFrames={10} players={PLAYERS + 8} />
						<Flash at={HIT} life={8} />
						<Overlay>
							<ComicText text="TING!" x={780} y={620} at={HIT} life={14} size={110} color="#FFD43B" />
						</Overlay>
					</>
				}
			/>
			<DayTitle text={dayTitleText(4)} at={0} hold={8} />
		</>
	);
};

