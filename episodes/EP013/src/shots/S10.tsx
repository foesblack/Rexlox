import { useCurrentFrame } from 'remotion';
import { GameBanner } from '../master';
import { ramp, useShot } from '../engine';
import { balance, celebrate, pointRight, seq } from '../rig/poses';
import { LivingLava } from '../sets/Ep13Sets';
import { CheckpointFlag } from '../props/Ep13Props';
import { Overlay } from '../props/Overlay';
import { SubscribeButton, Watermark } from '../props/Ui';
import { Rex, focus } from './ep13';
import { Sofas, sofaAt, useGlobalFrame } from './sofas';
import { CutShot } from './kit';

/**
 * Cues 30–31 — CTA: "Yang subscribe dapat satu CHECKPOINT gratis!"
 * A green CheckpointFlag pops up on the sofa Rexlox is riding; he touches it,
 * it lights up with a CHECKPOINT banner — a short game element inside the
 * story — while the subscribe button gets pressed. No end screen. Watermark on.
 */
export const S10 = () => {
	const { len, c } = useShot();
	const touch = c(31).s + 16;
	return (
		<CutShot
			from={0}
			to={len}
			keys={focus(1.2, 1.3, 760, 1040)}
			world={<Cta touch={touch} />}
			screen={<Ui touch={touch} />}
		/>
	);
};

const Cta = ({ touch }: { touch: number }) => {
	const f = useCurrentFrame();
	const g = useGlobalFrame();
	const s = sofaAt(1, g);
	return (
		<LivingLava
			platforms={
				<>
					<Sofas g={g} />
					<CheckpointFlag x={s.x + 120} y={s.y} at={6} active={ramp(f, touch, touch + 6)} />
				</>
			}
		>
			<Rex x={s.x - 40} y={s.y} pose={seq([[0, balance], [touch - 8, pointRight], [touch + 6, celebrate(30, 20)]], 8)} expr={[[0, 'kaget'], [touch, 'senang']]} enter={0} />
		</LivingLava>
	);
};

const Ui = ({ touch }: { touch: number }) => {
	const f = useCurrentFrame();
	return (
		<>
			<Overlay>
				<GameBanner label="CHECKPOINT!" value="GRATIS" tone="good" icon="check" at={touch} x={540} y={560} width={720} />
				<SubscribeButton x={540} y={330} pressed={ramp(f, touch + 2, touch + 6)} scale={0.92 + Math.sin(f / 8) * 0.02} />
			</Overlay>
			<Watermark />
		</>
	);
};
