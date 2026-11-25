import { useCurrentFrame } from 'remotion';
import { cueStart, ramp, useShot } from '../engine';
import { headTurn, seq, shock, wave } from '../rig/poses';
import { RobloxWorld } from '../sets/Ep12Sets';
import { Sparkles } from '../props/Ep12Props';
import { ViewerComment } from '../props/Ep14Props';
import { Overlay } from '../props/Overlay';
import { Watermark } from '../props/Ui';
import { GURU_TAG, Guru, REX_TAG, Rex, chin, move } from './ep14';
import { CutShot } from './kit';

/**
 * Cue 1 — "Bagaimana kalau IBU GURU kamu ikut main ROBLOX?!"
 * The viewer's comment is on screen from frame 0 (picture only) and gone before
 * "Hari pertama!". Ibu Guru spawns as a new player; Rexlox turns and is shocked.
 */
const SPAWN = 5;

export const S01 = () => {
	const { len, from } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={move(1.0, 1.1, 545, chin(1400), 560)}
			meta={{ type: 'ESTABLISHING', target: 'REXLOX + IBU_GURU', speaker: 'NARATOR', reacts: 'REXLOX', faces: ['REXLOX', 'IBU_GURU@14-999'] }}
			world={<Spawn />}
			screen={
				<>
					<ViewerComment goneAt={cueStart(2) - from - 1} />
					<Watermark />
				</>
			}
		/>
	);
};

const Spawn = () => {
	const f = useCurrentFrame();
	const pop = ramp(f, SPAWN, SPAWN + 9);
	return (
		<RobloxWorld crowd={6} seed={2}>
			<Rex x={310} y={1400} pose={seq([[0, wave], [10, headTurn(1, 10)], [24, shock]], 8)} expr={[[0, 'senang'], [12, 'penasaran'], [24, 'kaget']]} fx={f > 24 ? ['shock'] : undefined} fxAt={24} nametag={REX_TAG} />
			{f >= SPAWN ? (
				<>
					<Overlay>
						<Sparkles x={790} y={1180} r={230} at={SPAWN} />
					</Overlay>
					<Guru x={790} y={1400 - (1 - pop) * 80} style={{ opacity: pop }} shadow={pop > 0.9} pose={seq([[0, headTurn(-1, 0)], [40, wave]], 10)} expr={[[0, 'penasaran'], [36, 'senang']]} nametag={f >= SPAWN + 9 ? GURU_TAG : undefined} enter={0} />
				</>
			) : null}
		</RobloxWorld>
	);
};
