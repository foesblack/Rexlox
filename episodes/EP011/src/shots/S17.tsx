import { AYAH } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { angry, seq, showCard } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { ScoreReveal } from '../props/Ep11Props';
import { Overlay } from '../props/Overlay';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/** Cue 33 — Ayah, shocked: "MATEMATIKA KAMU DAPAT NOL?!" — the paper: MATEMATIKA: 0 */
export const S17 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.0, 1.1, 0, 60)}
			shakes={[{ at: 6, amplitude: 14, durationInFrames: 10 }]}
			world={
				<HomeScene table={false}>
					<Actor spec={AYAH} x={760} y={feetFor(1.2, 1220, AYAH_H2F)} unit={1.2} seed={13} speaker="AYAH" pose={seq([[0, showCard], [10, angry]], 8)} expr={[[0, 'kaget'], [10, 'marah']]} fx={['shock']} fxAt={6} />
				</HomeScene>
			}
			screen={
				<Overlay>
					<ScoreReveal at={4} x={330} y={760} />
				</Overlay>
			}
		/>
	);
};
