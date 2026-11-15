import { useCurrentFrame } from 'remotion';
import { MURID_BUDI, MURID_SINTA, NOOB } from '../npc/temporary';
import { REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { WindowWall } from '../sets/Sets';
import { DayBadge } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cues 22–23 — "Hari keempat! Seluruh murid mencoba kabur lewat jendela!" Everyone runs to the window. */
export const S13 = () => {
	const f = useCurrentFrame();
	const { len, c } = useShot();
	const c23 = c(23).s;
	const run = ramp(f, c23, len);
	const open = ramp(f, c23 - 6, c23 + 10);
	const runner = (x0: number, delay: number) => {
		const p = ramp(f, c23 + delay, len + delay);
		return { x: x0 + (540 - x0) * p * 0.75, y: 1720 - 420 * p, unit: 0.72 - 0.3 * p };
	};
	const kids = [
		{ spec: NOOB, x0: 150, d: 0, seed: 5 },
		{ spec: MURID_SINTA, x0: 930, d: 4, seed: 9 },
		{ spec: MURID_BUDI, x0: 380, d: 8, seed: 7 },
		{ spec: REXLOX, x0: 720, d: 2, seed: 1 },
	];
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.0, x: 0, y: 60 },
				{ frame: c23, zoom: 1.02, x: 0, y: 40 },
				{ frame: len, zoom: 1.18, x: 0, y: -180 },
			]}
			world={
				<>
					<WindowWall open={open} />
					{kids
						.map((k) => ({ ...k, ...runner(k.x0, k.d) }))
						.sort((a, b) => a.y - b.y)
						.map((k) => (
							<Actor
								key={k.seed}
								spec={k.spec}
								x={k.x}
								y={k.y}
								unit={k.unit}
								seed={k.seed}
								anim={run > 0 ? 'walk' : 'idle'}
								expr={run > 0 ? 'tekad' : 'senang'}
							/>
						))}
				</>
			}
			screen={<DayBadge day={4} at={0} />}
		/>
	);
};
