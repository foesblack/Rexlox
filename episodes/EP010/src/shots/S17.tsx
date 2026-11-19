import { useCurrentFrame } from 'remotion';
import { ComicText, REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor, blinkTimes } from '../rig/Actor';
import { pressOnce, proud, seq, shock } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { Blurred, ConfirmScreen } from '../props/Ep10Props';
import { Flash } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 34–36 — "Kamu langsung menekan tombol YA! TING! Tiba-tiba... MATAMU KEMBALI NORMAL!"
 * YA / TIDAK readable only for a moment; the press; the blinking stops exactly on TING;
 * the screen closes (no price ever shown); the view turns sharp.
 */
export const S17 = () => {
	const { len, c } = useShot();
	const c35 = c(35).s;
	const c36 = c(36).s;
	const PRESS = 40;
	return (
		<>
			{/* Cut 1: buttons legible for a moment — he presses YA */}
			<CutShot from={0} to={c35} keys={cam(1.0, 1.08, 0, 120)} world={<Pressing at={PRESS} span={c35} />} screen={<ConfirmAt press={PRESS} />} />
			{/* Cut 2: TING! — the last blink, the screen closes */}
			<CutShot
				from={c35}
				to={c36}
				keys={cam(1.3, 1.36)}
				shakes={[{ at: 1, amplitude: 10, durationInFrames: 6 }]}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.2, 1060)} unit={2.2} seed={1} pose={proud} expr="tekad" blinks={[1]} blinkFrames={4} enter={0} />
					</HomeScene>
				}
				screen={
					<>
						<Closing />
						<Flash at={1} life={8} />
						<Overlay>
							<ComicText text="TING!" x={780} y={520} at={1} life={14} size={110} color="#FFD43B" />
						</Overlay>
					</>
				}
			/>
			{/* Cut 3: eyes back to normal — the room comes into focus */}
			<CutShot from={c36} to={len} keys={cam(1.08, 1.0, 0, 30)} world={<Focus />} />
		</>
	);
};

const Pressing = ({ at, span }: { at: number; span: number }) => (
	<HomeScene>
		<Actor spec={REXLOX} x={360} y={feetFor(1.2, 1250)} unit={1.2} seed={1} pose={pressOnce(at, 24)} expr="tekad" blinks={blinkTimes(3, span - 2, 6).filter((t) => t < 12 || t > at + 4)} blinkFrames={4} />
	</HomeScene>
);

const ConfirmAt = ({ press }: { press: number }) => {
	const f = useCurrentFrame();
	// "sesaat": the buttons sharpen between ~12 and ~44, the text stays a blur.
	const buttons = ramp(f, 10, 18) * (1 - ramp(f, press + 4, press + 12));
	return <ConfirmScreen at={-60} buttons={buttons} pressed={ramp(f, press - 1, press + 2)} y={600} scale={0.78} />;
};

const Closing = () => {
	const f = useCurrentFrame();
	return <ConfirmScreen at={-80} buttons={0} pressed={1} closing={ramp(f, 2, 10)} y={600} scale={0.78} />;
};

const Focus = () => {
	const f = useCurrentFrame();
	return (
		<Blurred px={6 * (1 - ramp(f, 0, 18))}>
			<HomeScene>
				<Actor spec={REXLOX} x={540} y={feetFor(1.5, 1080)} unit={1.5} seed={1} pose={seq([[0, shock], [24, proud]], 10)} expr={[[0, 'kaget'], [24, 'senang']]} blinks={[]} fx={['sparkle']} fxAt={20} />
				<Overlay>
					<ComicText text="NORMAL!" x={540} y={560} at={22} life={22} size={110} color="#5EEA6A" />
				</Overlay>
			</HomeScene>
		</Blurred>
	);
};
