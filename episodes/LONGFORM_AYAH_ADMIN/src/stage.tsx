import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { AYAH, IBU, REXLOX, type CharacterSpec } from './master';
import { MURID_BUDI, MURID_DANI, MURID_SINTA, NOOB } from './npc/temporary';
import { BUDI_CASUAL, DANI_CASUAL, SINTA_CASUAL } from './npc/casual';
import { buildActing, type ActionWindow, type CastPos } from './acting';
import { ShotCam, useScene, type Shot } from './engine';
import { Actor, type ActorProps } from './rig/Actor';
import type { PoseFn } from './rig/poses';
import { AYAH_H2F_UNITS } from './units';

/**
 * Stage: one scene world + its cast + camera. Cast members are placed by
 * position functions (scene-relative frames) and act automatically from the
 * script tags plus the scene's action windows.
 */

export const SPECS: Record<string, CharacterSpec> = { REXLOX, AYAH, IBU, BUDI: MURID_BUDI, SINTA: MURID_SINTA, DANI: MURID_DANI, NOOB, BUDI_C: BUDI_CASUAL, SINTA_C: SINTA_CASUAL, DANI_C: DANI_CASUAL };
const SEEDS: Record<string, number> = { REXLOX: 1, AYAH: 13, IBU: 17, BUDI: 7, SINTA: 9, DANI: 11, NOOB: 5, BUDI_C: 7, SINTA_C: 9, DANI_C: 11 };

export type CastMember = {
	/** REXLOX / AYAH / IBU, or an NPC key (BUDI, SINTA, DANI, NOOB). */
	who: string;
	pos: CastPos;
	/** Walk/run when moving; idle otherwise. */
	anim?: ActorProps['anim'];
	animSpeed?: number;
	actions?: ActionWindow[];
	side?: 1 | -1;
	/** Extra Actor props (hold, tears, fx, blinks, eyesClosed, style...). */
	extra?: Partial<ActorProps>;
	/** Always-on pose layer merged over the acting (e.g. crouching behind a table: bodyY only). */
	basePose?: PoseFn;
	/** Hide outside [from, to). */
	visible?: (f: number) => number;
};

/** Feet y helper: AYAH stands taller (his preset is scaled), others use their own units. */
export { AYAH_H2F_UNITS };

const Member = ({ m }: { m: CastMember }) => {
	const f = useCurrentFrame();
	const { lines } = useSceneLines();
	const v = m.visible ? m.visible(f) : 1;
	if (v <= 0) return null;
	const p = m.pos(f);
	const acting = buildActing(m.who, lines, m.actions ?? [], m.side ?? 1, true);
	const speaker = ['REXLOX', 'AYAH', 'IBU'].includes(m.who) ? m.who : undefined;
	return (
		<Actor
			spec={SPECS[m.who]}
			x={p.x}
			y={p.y}
			unit={p.u}
			seed={SEEDS[m.who] ?? 3}
			anim={m.anim ?? 'idle'}
			animSpeed={m.animSpeed}
			pose={m.basePose ? (fr, b) => ({ ...acting.pose(fr, b), ...m.basePose!(fr, b) }) : acting.pose}
			expr={acting.expr}
			speaker={speaker}
			style={v < 1 ? { opacity: v } : undefined}
			{...m.extra}
		/>
	);
};

const useSceneLines = () => {
	const sc = useScene();
	return { lines: sc.lines.map((d) => sc.line(d.id)) };
};

/**
 * world  = set (and props behind the cast)
 * cast   = characters
 * front  = props in front of the cast (tables, sofa front, coins…)
 * screen = UI on top of the camera (panel, cards) — not moved by the camera
 */
export const Stage = ({ world, cast, front, shots, screen }: { world: ReactNode; cast: CastMember[]; front?: ReactNode; shots: Shot[]; screen?: ReactNode }) => (
	<AbsoluteFill style={{ backgroundColor: '#79C6FF' }}>
		<ShotCam shots={shots}>
			{world}
			{cast.map((m, i) => (
				<Member key={`${m.who}-${i}`} m={m} />
			))}
			{front}
		</ShotCam>
		{screen}
	</AbsoluteFill>
);
