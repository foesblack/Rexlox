import type { FC, ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Camera, type CameraShake } from '../master';
import { Cut, useShot } from '../engine';
import { project } from '../world/space';
import { WorldView, type View } from '../world/WorldView';
import type { CutMeta } from './kit';
import { ease } from '../story/tracks';

/**
 * EP015 shot kit. A cut is defined in GLOBAL frames with a camera function
 * (global frame → zoom / pan of the whole projected world) and its blocking
 * sheet (CutMeta, read by scripts/check-tree.mjs). The world is the same for
 * every cut (WorldView), so continuity (remote, sofa, car, debris) can't drift.
 */

export type CutDef = {
	from: number;
	to: number;
	meta: CutMeta;
	cam: (g: number) => View;
	/** Global-frame shakes (impacts). */
	shakes?: { at: number; amplitude: number; durationInFrames: number }[];
	screen?: (g: number, cutFrom: number) => ReactNode;
};

/** Camera that shows world point (x, y, z) cm at screen (sx, sy) with the given zoom. */
export const aim = (x: number, y: number, z: number, zoom: number, sx = 540, sy = 760): View => {
	const p = project(x, y, z);
	return { zoom, x: 540 + (p.x - 540) * zoom - sx, y: 960 + (p.y - 960) * zoom - sy };
};

/** Eased move between two camera views over [a, b] (global frames). */
export const move = (a: number, b: number, v0: View, v1: View) => (g: number): View => {
	const t = ease((g - a) / Math.max(1, b - a));
	return { zoom: v0.zoom + (v1.zoom - v0.zoom) * t, x: v0.x + (v1.x - v0.x) * t, y: v0.y + (v1.y - v0.y) * t };
};

/** Camera that keeps following a moving point (e.g. a character), with a gentle zoom drift. */
export const follow = (pt: (g: number) => { x: number; y: number; z: number }, z0: number, z1: number, a: number, b: number, sx = 540, sy = 760) => (g: number): View => {
	const t = ease((g - a) / Math.max(1, b - a));
	const p = pt(g);
	return aim(p.x, p.y, p.z, z0 + (z1 - z0) * t, sx, sy);
};

const CutBody = ({ def }: { def: CutDef }) => {
	const t = useCurrentFrame();
	const { from } = useShot();
	const g = from + t;
	const v = def.cam(g);
	const shakes: CameraShake[] = (def.shakes ?? []).map((s) => ({ ...s, at: s.at - from }));
	return (
		<AbsoluteFill style={{ backgroundColor: '#F7E1C2' }}>
			<Camera keys={[{ frame: t, zoom: v.zoom, x: v.x, y: v.y }]} shakes={shakes}>
				<WorldView g={g} view={v} cutFrom={from} id={`${def.from}`} />
			</Camera>
			{def.screen ? def.screen(g, from) : null}
		</AbsoluteFill>
	);
};

/** One shot = its cuts (global frames), mapped onto the shot's local timeline. */
export const makeShot = (cuts: CutDef[]): FC => {
	const Shot = () => {
		const { from } = useShot();
		return (
			<>
				{cuts.map((c) => (
					<Cut key={c.from} from={c.from - from} to={c.to - from}>
						<i hidden data-cut={JSON.stringify(c.meta)} />
						<CutBody def={c} />
					</Cut>
				))}
			</>
		);
	};
	return Shot;
};
