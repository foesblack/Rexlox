import { useCurrentFrame } from 'remotion';
import { IBU_GURU } from '../master';
import { ramp, useShot, usePop } from '../engine';
import { Actor } from '../rig/Actor';
import { proud, seq, showCard } from '../rig/poses';
import { PrincipalCard } from '../props/Ep9Props';
import { Flash, LightRays } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { ClassScene } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 43–44 — "Tapi Ibu Guru malah mengeluarkan... KARTU KEPALA SEKOLAH!"
 * She only REVEALS the card she already owns (plot twist: bought earlier at the same shop).
 */
export const S24 = () => {
	const { len, c } = useShot();
	const c44 = c(44).s;
	return (
		<>
			{/* Cut 1: slow push — she reaches into her pocket and brings the card up */}
			<CutShot
				from={0}
				to={c44}
				keys={cam(1.0, 1.25, 0, 0, 0, -20)}
				world={
					<ClassScene students={false}>
						<Actor spec={IBU_GURU} x={540} y={feetFor(1.5, 1060)} unit={1.5} seed={3} pose={seq([[0, proud], [26, showCard]], 12)} hold="card" holdArm="left" expr="senang" />
					</ClassScene>
				}
			/>
			{/* Cut 2: dramatic reveal of the card */}
			<CutShot from={c44} to={len} keys={cam(1.0, 1.1)} shakes={[{ at: 0, amplitude: 10, durationInFrames: 10 }]} world={<CardReveal />} screen={<Flash at={0} life={10} />} />
		</>
	);
};

const CardReveal = () => {
	const f = useCurrentFrame();
	const pop = usePop(0, 10);
	return (
		<>
			<ClassScene students={false} />
			<Overlay>
				<rect x={-400} y={-400} width={1880} height={2720} fill="#2B2238" opacity={0.45 * ramp(f, 0, 6)} />
				<LightRays x={540} y={820} r={1100} t={f * 1.5} opacity={0.5} />
				<g transform={`translate(540 820) rotate(${-4 + Math.sin(f / 12) * 2}) scale(${0.4 + 1.6 * pop})`}>
					<PrincipalCard glow={1} />
				</g>
			</Overlay>
		</>
	);
};
