import { useCurrentFrame } from 'remotion';
import { IBU_GURU } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { showCard } from '../rig/poses';
import { PrincipalCard } from '../props/Ep9Props';
import { Overlay } from '../props/Overlay';
import { ClassScene } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 45–46 — Ibu Guru: "Ibu sudah beli jabatan KEPALA SEKOLAH di toko itu! CUMA SATU ROBUX!"
 * She proudly shows the card she already had; cut 2 zooms onto the tiny 1 R$ sticker.
 */
export const S25 = () => {
	const { len, c } = useShot();
	const c46 = c(46).s;
	return (
		<>
			{/* Cut 1: proud, card beside her face */}
			<CutShot
				from={0}
				to={c46}
				keys={cam(1.08, 1.0, 0, 0, 0, 20)}
				world={
					<ClassScene students={false}>
						<Actor spec={IBU_GURU} x={400} y={feetFor(1.6, 1050)} unit={1.6} seed={3} speaker="IBU_GURU" pose={showCard} hold="card" holdArm="left" expr="senang" fx={['sparkle']} />
					</ClassScene>
				}
			/>
			{/* Cut 2: "CUMA SATU ROBUX!" — the 1 R$ sticker on the card */}
			<CutShot from={c46} to={len} keys={cam(1.0, 1.12)} world={<Sticker />} />
		</>
	);
};

const Sticker = () => {
	const f = useCurrentFrame();
	return (
		<>
			<ClassScene students={false} />
			<Overlay>
				<rect x={-400} y={-400} width={1880} height={2720} fill="#2B2238" opacity={0.35} />
				{/* Whole card visible, the 1 R$ sticker (card coords 140, −96) lands near the upper middle */}
				<g transform={`translate(420 980) rotate(${Math.sin(f / 14) * 1.5}) scale(2)`}>
					<PrincipalCard glow={0.6} />
				</g>
			</Overlay>
		</>
	);
};
