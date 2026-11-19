import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { useShot } from '../engine';
import { blinkTimes } from '../rig/Actor';
import { HomeScene } from '../sets/Ambient';
import { Blurred, ConfirmScreen, EyelidPOV } from '../props/Ep10Props';
import { CutShot, cam } from './kit';

/**
 * Cues 32–33 — "Tapi karena matamu terus berkedip... Kamu nggak bisa membaca tulisannya!"
 * Rexlox's point of view on the confirmation screen: everything blurred, eyelids closing.
 * Nothing readable — and no price, anywhere.
 */
export const S16 = () => {
	const { len } = useShot();
	const lids = blinkTimes(5, len - 3, 8, 5);
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.1, 1.2)}
			world={<BlurRoom />}
			screen={
				<>
					<Wobble>
						<ConfirmScreen at={-30} buttons={0} blur={9} />
					</Wobble>
					<EyelidPOV at={lids} dur={5} />
				</>
			}
		/>
	);
};

const BlurRoom = () => {
	const f = useCurrentFrame();
	return (
		<Blurred px={7 + Math.sin(f / 8) * 2}>
			<HomeScene />
		</Blurred>
	);
};

/** The screen drifts a little, like trying to focus. */
const Wobble = ({ children }: { children: ReactNode }) => {
	const f = useCurrentFrame();
	return <div style={{ position: 'absolute', inset: 0, transform: `translate(${Math.sin(f / 11) * 14}px, ${Math.sin(f / 13) * 10}px) scale(${1.05 + Math.sin(f / 17) * 0.02})`, filter: `blur(${2 + Math.abs(Math.sin(f / 9)) * 3}px)` }}>{children}</div>;
};
