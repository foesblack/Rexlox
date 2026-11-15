import { useCurrentFrame } from 'remotion';
import { AYAH_TUKANG, RobloxHud, RobloxPlaza } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { headTurn, proud } from '../rig/poses';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cue 36 — "Tapi tiba-tiba..." Slow push on proud Ayah, he senses something (head turn). */
export const S22 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.0, 1.18, 0, 0, 0, -30)}
			world={
				<>
					<RobloxPlaza />
					<TurningAyah />
				</>
			}
			screen={<RobloxHud players={PLAYERS + 20} />}
		/>
	);
};

const TurningAyah = () => {
	const f = useCurrentFrame();
	return (
		<Actor
			spec={AYAH_TUKANG}
			x={540}
			y={feetFor(1.6, 1050, AYAH_H2F)}
			unit={1.6}
			seed={13}
			pose={(fr, b) => ({ ...proud(fr, b), ...(fr >= 16 ? headTurn(1, 16)(fr, b) : {}) })}
			expr={[
				[0, 'senang'],
				[18, 'penasaran'],
			]}
			hold="hammer"
			fx={f >= 22 ? ['sweat'] : undefined}
		/>
	);
};
