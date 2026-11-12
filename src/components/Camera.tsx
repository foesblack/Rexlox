import type { ReactNode } from 'react';
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from 'remotion';

/**
 * Camera (CLAUDE.md: dynamic camera — zoom, pan, shake; avoid long static shots).
 * Wraps the "world" layer; captions and UI stay outside so they are not zoomed.
 */
export type CameraKey = {
	frame: number;
	/** 1 = no zoom. */
	zoom: number;
	/** Pan in px (positive x moves the view to the right, positive y down). */
	x?: number;
	y?: number;
};

export type CameraShake = {
	/** Frame the shake starts. */
	at: number;
	durationInFrames?: number;
	/** Maximum offset in px. */
	amplitude?: number;
};

export type CameraProps = {
	keys: CameraKey[];
	shakes?: CameraShake[];
	/** Zoom origin in frame pixels (default: frame center). */
	origin?: { x: number; y: number };
	children: ReactNode;
};

const EASE = Easing.inOut(Easing.cubic);

const sample = (keys: CameraKey[], frame: number, pick: (k: CameraKey) => number) => {
	if (keys.length === 1) return pick(keys[0]);
	return interpolate(
		frame,
		keys.map((k) => k.frame),
		keys.map(pick),
		{ easing: EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
	);
};

/** Deterministic shake offset (same result on every render). */
const shakeOffset = (frame: number, shakes: CameraShake[]) => {
	let x = 0;
	let y = 0;
	for (const s of shakes) {
		const d = s.durationInFrames ?? 10;
		const t = frame - s.at;
		if (t < 0 || t >= d) continue;
		const decay = 1 - t / d;
		const a = (s.amplitude ?? 12) * decay;
		x += (random(`shake-x-${s.at}-${t}`) * 2 - 1) * a;
		y += (random(`shake-y-${s.at}-${t}`) * 2 - 1) * a;
	}
	return { x, y };
};

export const Camera = ({ keys, shakes = [], origin = { x: 540, y: 960 }, children }: CameraProps) => {
	const frame = useCurrentFrame();
	const sorted = [...keys].sort((a, b) => a.frame - b.frame);
	const zoom = sample(sorted, frame, (k) => k.zoom);
	const px = sample(sorted, frame, (k) => k.x ?? 0);
	const py = sample(sorted, frame, (k) => k.y ?? 0);
	const shake = shakeOffset(frame, shakes);
	return (
		<AbsoluteFill style={{ overflow: 'hidden' }}>
			<AbsoluteFill
				style={{
					transformOrigin: `${origin.x}px ${origin.y}px`,
					transform: `translate(${-px + shake.x}px, ${-py + shake.y}px) scale(${zoom})`,
				}}
			>
				{children}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
