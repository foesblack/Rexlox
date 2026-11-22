import { useCurrentFrame } from 'remotion';
import { ComicText, DayTitle, RobloxHud, dayTitleText } from '../master';
import { useShot } from '../engine';
import { tug } from '../rig/poses';
import { BlockWipe } from '../sets/Ambient';
import { ChatBubble, Sword } from '../props/Ep12Props';
import { DustCloud } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { CutShot, PLAYERS, cam } from './kit';
import { FIGHT, Fighters } from './fight';

/**
 * Cues 19–20 — "Hari ketiga!" / "Dua pemain berebut pedang!"
 * Two players play tug-of-war over a Sword on the plaza (dust, "PUNYAKU!"
 * bubbles), the crowd stares.
 */
export const S12 = () => {
	const { len } = useShot();
	return (
		<>
			<CutShot
				from={0}
				to={len}
				keys={cam(1.0, 1.12, 0, 60)}
				world={<Tug />}
				screen={
					<>
						<RobloxHud players={PLAYERS + 3} />
						<BlockWipe />
						<Overlay>
							<ComicText text="TARIK!" x={540} y={560} at={40} life={30} size={96} />
						</Overlay>
					</>
				}
			/>
			<DayTitle text={dayTitleText(3)} at={0} hold={8} />
		</>
	);
};

const Tug = () => {
	const f = useCurrentFrame();
	const heave = Math.sin((f / 20) * Math.PI * 2);
	return (
		<Fighters left={{ pose: tug(1), expr: 'marah' }} right={{ pose: tug(-1, 10), expr: 'marah' }}>
			<Overlay>
				<g transform={`translate(${540 - heave * 10} ${FIGHT.handY})`}>
					<Sword s={0.7} rot={heave * 3} />
				</g>
				<DustCloud x={540} y={1420} progress={((f % 40) / 40) * 0.8 + 0.1} size={1.1} />
				<ChatBubble x={190} y={600} text="PUNYAKU!" at={14} size={44} />
				<ChatBubble x={890} y={640} text="AKU DULUAN!" at={28} size={44} />
			</Overlay>
		</Fighters>
	);
};
