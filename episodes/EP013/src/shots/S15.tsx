import { useCurrentFrame } from 'remotion';
import { ramp, useShot } from '../engine';
import { celebrate, eat, readPaper, seq, shock } from '../rig/poses';
import { camOn } from './ep13';
import { KitchenScene } from './kitchen';
import { CutShot } from './kit';

/**
 * Cues 42–45 — "Tapi ternyata..." / "Ayah sedang santai makan sambil BACA KORAN!"
 * Rexlox, still celebrating, freezes — the camera slowly pans right and
 * reveals Ayah, relaxed at the dining table: breakfast, Newspaper up, taking
 * a bite now and then. Not panicking at all.
 */
export const S15 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={[camOn(0, 1.55, 250, 1000), camOn(14, 1.55, 260, 1000), camOn(62, 1.35, 840, 1030), camOn(len, 1.42, 870, 1030)]}
			world={<Reveal />}
		/>
	);
};

const Reveal = () => {
	const f = useCurrentFrame();
	return (
		<KitchenScene
			rex={{ x: 250, pose: seq([[0, celebrate(30, 22)], [10, shock]], 10), expr: [[0, 'senang'], [10, 'kaget']] }}
			ayah={{ pose: seq([[0, readPaper], [80, eat(36)], [118, readPaper]], 8), expr: 'senang' }}
			bite={ramp(f, 86, 96) * 0.6}
			paper={f < 80 ? 1 : f < 118 ? 0.6 : 1}
		/>
	);
};
