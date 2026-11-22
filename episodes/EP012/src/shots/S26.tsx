import { interpolate, useCurrentFrame } from 'remotion';
import { ComicText } from '../master';
import { useShot } from '../engine';
import { seq, shock, tiredBag } from '../rig/poses';
import { Briefcase } from '../props/Ep12Props';
import { Flash } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { Ayah, LivingRoom, ayahFeet, quickZoom } from './ep12';
import { CutShot } from './kit';

/**
 * Cue 41 — Ayah: "HAAH?! IBU NAWAR ITEM SELANGKA ITU?!"
 * Comedy impact: quick zoom, camera shake, flash. Ayah's arms fly up in shock
 * and the Briefcase drops to the floor (BRUK!).
 */
const DROP = 6;

export const S26 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={quickZoom(1.1, 1.45, 330, 900)}
			shakes={[{ at: DROP, amplitude: 14, durationInFrames: 12 }]}
			world={<Shock />}
			screen={
				<>
					<Flash at={DROP} life={8} />
					<Overlay>
						<ComicText text="HAAH?!" x={760} y={440} at={DROP} life={40} size={120} />
					</Overlay>
				</>
			}
		/>
	);
};

const Shock = () => {
	const f = useCurrentFrame();
	const fall = interpolate(f, [DROP, DROP + 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const bagY = 1230 + fall * fall * 100;
	const landed = f >= DROP + 8;
	return (
		<LivingRoom night ibu={{ sit: true, laptop: true, x: 760, expr: 'kaget' }}>
			<Ayah
				x={330}
				y={ayahFeet(1.0, 1000)}
				unit={1.0}
				pose={seq([[0, tiredBag], [DROP, shock]], 4)}
				hold={f < DROP ? 'briefcase' : undefined}
				holdArm="right"
				expr={[[0, 'sedih'], [DROP, 'kaget']]}
				fx={['shock']}
				fxAt={DROP}
				enter={0}
			/>
			{f >= DROP ? (
				<Overlay>
					<g transform={`translate(195 ${bagY}) rotate(${landed ? 8 : fall * 20})`}>
						<Briefcase s={0.9} />
					</g>
					<ComicText text="BRUK!" x={200} y={1600} at={DROP + 8} life={26} size={80} color="#FFFFFF" />
				</Overlay>
			) : null}
		</LivingRoom>
	);
};
