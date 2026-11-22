import { ComicText, DayTitle, dayTitleText } from '../master';
import { useShot } from '../engine';
import { hungry } from '../rig/poses';
import { Overlay } from '../props/Overlay';
import { Rex, focus } from './ep13';
import { Day4Room, lastSofaFeet } from './day4';
import { useGlobalFrame } from './sofas';
import { CutShot } from './kit';

/**
 * Cues 32–33 — "Hari keempat!" / "Kamu sudah kelaparan!"
 * Rexlox on the last sofa, hands on his belly, weak and hungry; the stomach
 * growls ("KRUUUK"). The kitchen glows safe on the other side of the lava.
 */
export const S11 = () => {
	const { len, c } = useShot();
	return (
		<>
			<CutShot
				from={0}
				to={len}
				keys={focus(1.1, 1.35, 560, 1060, 420, 1000)}
				world={<Hungry />}
				screen={
					<Overlay>
						<ComicText text="KRUUUK" x={300} y={1600} at={c(33).s + 6} life={34} size={90} color="#FFFFFF" rotate={-10} />
					</Overlay>
				}
			/>
			<DayTitle text={dayTitleText(4)} at={0} hold={8} />
		</>
	);
};

const Hungry = () => {
	const g = useGlobalFrame();
	const p = lastSofaFeet(g);
	return (
		<Day4Room g={g}>
			<Rex x={p.x} y={p.y} pose={hungry} expr="sedih" fx={['sweat']} eyesClosed={0.25} />
		</Day4Room>
	);
};
