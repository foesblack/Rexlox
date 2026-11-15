import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { Camera, type CameraKey, type CameraShake } from '../master';

/**
 * One shot: a world layer moved by the master Camera (zoom, pan, shake) and
 * a screen layer (UI) that the camera does not touch (SCENE_STYLE.md §7).
 */
export const ShotFrame = ({
	keys,
	shakes,
	origin,
	world,
	screen,
}: {
	keys: CameraKey[];
	shakes?: CameraShake[];
	origin?: { x: number; y: number };
	world: ReactNode;
	screen?: ReactNode;
}) => (
	<AbsoluteFill style={{ backgroundColor: '#79C6FF' }}>
		<Camera keys={keys} shakes={shakes} origin={origin}>
			{world}
		</Camera>
		{screen}
	</AbsoluteFill>
);

/** Default slow push-in over the whole shot (SCENE_STYLE.md §7: 1.0 → 1.1, ~30 px pan). */
export const push = (len: number, from = 1, to = 1.1, x = 0, y = 0, dx = 30, dy = 0): CameraKey[] => [
	{ frame: 0, zoom: from, x, y },
	{ frame: Math.max(1, len), zoom: to, x: x + dx, y: y + dy },
];
