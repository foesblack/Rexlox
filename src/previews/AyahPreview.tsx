import type { ReactNode } from 'react';
import { AbsoluteFill, Series, useCurrentFrame } from 'remotion';
import { R6Character, R6CharacterRig } from '../characters/base/R6Character';
import type { AnimationName } from '../characters/base/rig';
import type { CharacterSpec } from '../characters/base/types';
import {
	EXPRESSIONS,
	EXPRESSION_LABELS,
	blinkPulse,
	expressionChange,
	staticFace,
	withBlink,
	type FaceState,
} from '../characters/base/face/expressions';
import { AYAH } from '../characters/presets/ayah';
import { REXLOX } from '../characters/presets/rexlox';
import { FONT, OUTLINE } from '../style/tokens';

/**
 * Ayah preview (not an episode): Ayah next to Rexlox at the SAME scale
 * (same pixels per unit), so their sizes are true to each other.
 * Segments: front view (master pose), idle, wave, walk, then all expressions
 * with blink transitions.
 */

/** Pixels per viewBox unit, shared by both characters. */
const UNIT_SCALE = 0.75;
/** Horizontal overlap of the two SVG boxes (their side margins are empty). */
const OVERLAP = 40;

const FRONT_FRAMES = 60;
const CLIP_FRAMES = 120;
const EXPR_SEGMENT = 50;
const EXPR_SEQUENCE = [...EXPRESSIONS, 'senang'] as const;
const EXPR_FRAMES = EXPR_SEGMENT * EXPR_SEQUENCE.length;

const CLIPS: { name: AnimationName; label: string }[] = [
	{ name: 'idle', label: 'IDLE' },
	{ name: 'wave', label: 'WAVE' },
	{ name: 'walk', label: 'WALK' },
];

export const AYAH_PREVIEW_FRAMES = FRONT_FRAMES + CLIP_FRAMES * CLIPS.length + EXPR_FRAMES;

const Title = ({ children }: { children: string }) => (
	<div
		style={{
			position: 'absolute',
			top: 140,
			width: '100%',
			textAlign: 'center',
			fontFamily: FONT.family,
			fontWeight: FONT.bold,
			fontSize: 72,
			letterSpacing: 4,
			color: OUTLINE.color,
		}}
	>
		{children}
	</div>
);

const Label = ({ children }: { children: string }) => (
	<div style={{ fontFamily: FONT.family, fontWeight: FONT.semibold, fontSize: 40, color: OUTLINE.color, marginTop: 8 }}>
		{children}
	</div>
);

/** Two characters side by side, feet on the same floor line. */
const Pair = ({ render }: { render: (spec: CharacterSpec) => ReactNode }) => (
	<AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
		<div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 120 }}>
			{[REXLOX, AYAH].map((spec, i) => (
				<div
					key={spec.name}
					style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginLeft: i === 0 ? 0 : -OVERLAP }}
				>
					{render(spec)}
					<Label>{spec.name.toUpperCase()}</Label>
				</div>
			))}
		</div>
	</AbsoluteFill>
);

const FrontView = () => (
	<>
		<Title>TAMPAK DEPAN</Title>
		<Pair render={(spec) => <R6Character spec={spec} unitScale={UNIT_SCALE} />} />
	</>
);

const Clip = ({ name, label }: { name: AnimationName; label: string }) => (
	<>
		<Title>{label}</Title>
		<Pair render={(spec) => <R6CharacterRig spec={spec} animation={name} durationInFrames={CLIP_FRAMES} unitScale={UNIT_SCALE} />} />
	</>
);

const faceAt = (frame: number): FaceState => {
	const k = Math.min(EXPR_SEQUENCE.length - 1, Math.floor(frame / EXPR_SEGMENT));
	const at = k * EXPR_SEGMENT;
	const to = EXPR_SEQUENCE[k];
	const state = k === 0 ? staticFace(to) : expressionChange({ frame, at, from: EXPR_SEQUENCE[k - 1], to });
	return withBlink(state, blinkPulse(frame, at + 30, 6, to === 'tekad' ? 0.5 : 1));
};

const Expressions = () => {
	const frame = useCurrentFrame();
	const face = faceAt(frame);
	return (
		<>
			<Title>{EXPRESSION_LABELS[face.to].toUpperCase()}</Title>
			<Pair
				render={(spec) => (
					<R6CharacterRig spec={spec} animation="idle" durationInFrames={EXPR_FRAMES} face={face} unitScale={UNIT_SCALE} />
				)}
			/>
		</>
	);
};

export const AyahPreview = () => (
	<AbsoluteFill style={{ background: 'linear-gradient(180deg, #FDF1D6 0%, #F6DFB0 100%)' }}>
		<Series>
			<Series.Sequence durationInFrames={FRONT_FRAMES}>
				<FrontView />
			</Series.Sequence>
			{CLIPS.map((clip) => (
				<Series.Sequence key={clip.name} durationInFrames={CLIP_FRAMES}>
					<Clip {...clip} />
				</Series.Sequence>
			))}
			<Series.Sequence durationInFrames={EXPR_FRAMES}>
				<Expressions />
			</Series.Sequence>
		</Series>
	</AbsoluteFill>
);
