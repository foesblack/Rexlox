import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { pointUp, seq, shock } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { Flash } from '../props/Fx';
import { SpeedLines } from '../props/SpeedLines';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 40–41 — "Tapi saat melihat saldo Robux... MINUS SEMBILAN JUTA ROBUX!!!"
 * The balance goes from 1.000.000 straight to −9.000.000 (no in-between numbers,
 * no transaction details yet). Hold on the red balance and Rexlox's face.
 */
export const S19 = () => {
	const { len, c } = useShot();
	const c41 = c(41).s;
	const DROP = 2;
	return (
		<>
			{/* Cut 1: he looks up at his balance — still 1.000.000 */}
			<CutShot
				from={0}
				to={c41}
				keys={cam(1.0, 1.12, 0, 20)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.3, 1100)} unit={1.3} seed={1} pose={pointUp} expr="senang" />
					</HomeScene>
				}
				screen={<Wallet from={1000000} scale={1.2} />}
			/>
			{/* Cut 2: MINUS SEMBILAN JUTA — sudden zoom, red */}
			<CutShot
				from={c41}
				to={len}
				keys={(l) => [
					{ frame: 0, zoom: 1.0, x: 0, y: 40 },
					{ frame: DROP + 5, zoom: 1.32, x: 0, y: 20 },
					{ frame: l, zoom: 1.36, x: 0, y: 20 },
				]}
				shakes={[{ at: DROP, amplitude: 22, durationInFrames: 16 }]}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(1.6, 1060)} unit={1.6} seed={1} pose={seq([[0, pointUp], [DROP, shock]], 6)} expr={[[0, 'senang'], [DROP, 'kaget']]} fx={['shock', 'sweat']} fxAt={DROP} enter={0} />
					</HomeScene>
				}
				screen={
					<>
						<SpeedLines intensity={0.8} color="#FF4B5C" />
						<Wallet from={1000000} to={-9000000} at={DROP} countFrames={1} scale={1.35} />
						<Flash at={DROP} color="#FF4B5C" life={10} />
					</>
				}
			/>
		</>
	);
};
