import { IBU_GURU } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { pointRight, seq, shrug } from '../rig/poses';
import { SchoolFront } from '../sets/Ep9Sets';
import { SportsCar } from '../props/Ep9Props';
import { Overlay } from '../props/Overlay';
import { CutShot, cam, feetFor } from './kit';

/** Cue 17 — Ibu Guru, suspicious: "KAMU DAPAT MOBIL DARI MANA?!" */
export const S10 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.12, 1.02, 0, 0, 0, 20)}
			world={
				<>
					<SchoolFront />
					<Overlay>
						<SportsCar x={900} y={1900} s={0.8} moving={false} />
					</Overlay>
					<Actor
						spec={IBU_GURU}
						x={480}
						y={feetFor(1.6, 1050)}
						unit={1.6}
						seed={3}
						speaker="IBU_GURU"
						pose={seq([[0, shrug], [22, pointRight]], 10)}
						expr={[
							[0, 'penasaran'],
							[22, 'marah'],
						]}
						fx={['sweat']}
					/>
				</>
			}
		/>
	);
};
