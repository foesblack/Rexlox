import { useCurrentFrame } from 'remotion';
import { DayTitle, RobloxHud, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { angry, seq, slump, sneak } from '../rig/poses';
import { BlockWipe } from '../sets/Ambient';
import { KeyQuest } from '../props/Ep12Props';
import { Overlay } from '../props/Overlay';
import { REX_TAG, Rex, focus } from './ep12';
import { CutShot, PLAYERS, feetFor } from './kit';
import { HouseScene } from './house';

/**
 * Cues 28–29 — "Hari keempat!" / "Kamu sudah menyerah mencari KUNCI EMAS!"
 * Inside the Roblox house: crates searched and open, Rexlox gives up
 * (frustrated, then slumped and tired). The carpet is right there.
 */
export const S18 = () => {
	const { len } = useShot();
	const A = 44;
	return (
		<>
			<CutShot
				from={0}
				to={A}
				keys={focus(1.0, 1.06, 540, 960)}
				world={<Searching span={A} />}
				screen={
					<>
						<RobloxHud players={PLAYERS + 9} />
						<BlockWipe />
					</>
				}
			/>
			<CutShot
				from={A}
				to={len}
				keys={focus(1.45, 1.55, 300, 920)}
				world={
					<HouseScene>
						<Rex x={300} y={feetFor(1.0, 1000)} unit={1.0} pose={seq([[0, angry], [24, slump]], 12)} expr={[[0, 'marah'], [24, 'sedih']]} fx={['sweat']} fxAt={20} nametag={REX_TAG} />
					</HouseScene>
				}
				screen={
					<Overlay>
						<KeyQuest at={4} x={540} y={360} />
					</Overlay>
				}
			/>
			<DayTitle text={dayTitleText(4)} at={0} hold={8} />
		</>
	);
};

const Searching = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, span);
	return (
		<HouseScene>
			<Rex x={500 - p * 200} y={feetFor(1.0, 1000)} unit={1.0} anim="walk" animSpeed={0.9} pose={sneak} expr="penasaran" nametag={REX_TAG} enter={0} />
		</HouseScene>
	);
};
