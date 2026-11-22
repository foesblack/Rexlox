import { useCurrentFrame } from 'remotion';
import { ramp, useShot } from '../engine';
import { eat, gesture, hungry, seq } from '../rig/poses';
import { focus } from './ep13';
import { KitchenScene } from './kitchen';
import { CutShot } from './kit';

/**
 * Cues 46–50 — Ayah: "Lho, Nak? Empat hari ini kamu ke mana? Kok nggak pernah makan?"
 * Two-shot: Ayah lowers the newspaper, glances at the exhausted Rexlox and
 * asks casually, taking another bite.
 */
export const S16 = () => {
	const { len, c } = useShot();
	return <CutShot from={0} to={len} keys={focus(1.1, 1.2, 640, 1040, 680, 1030)} world={<Ask bite={c(49).s} />} />;
};

const Ask = ({ bite }: { bite: number }) => {
	const f = useCurrentFrame();
	return (
		<KitchenScene
			rex={{ x: 330, pose: hungry, expr: 'sedih', fx: ['sweat'] }}
			ayah={{ pose: seq([[0, gesture], [bite - 6, eat(30)]], 8), expr: [[0, 'penasaran']] }}
			paper={1 - ramp(f, 0, 12)}
			bite={0.6 + ramp(f, bite, bite + 10) * 0.3}
		/>
	);
};
