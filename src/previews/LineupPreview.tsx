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
	type Expression,
	type FaceState,
} from '../characters/base/face/expressions';
import { FONT, OUTLINE } from '../style/tokens';

/**
 * Character lineup preview (not an episode): characters side by side at the
 * SAME scale (same pixels per unit), so their sizes are true to each other.
 * Segments: front view (master pose), idle, wave, walk, then all expressions
 * with blink transitions.
 */

const FRONT_FRAMES = 60;
const CLIP_FRAMES = 120;
const EXPR_SEGMENT = 50;

const CLIPS: { name: AnimationName; label: string }[] = [
	{ name: 'idle', label: 'IDLE' },
	{ name: 'wave', label: 'WAVE' },
	{ name: 'walk', label: 'WALK' },
];

/** Extra expression shown only by some characters; the others keep Senang during it. */
export type ExtraExpression = { expression: Expression; specs: CharacterSpec[] };

/** Expression order: the five core ones, the extras, then back to Senang. */
const sequenceOf = (extras: ExtraExpression[] = []): Expression[] => [...EXPRESSIONS, ...extras.map((x) => x.expression), 'senang'];

/** Total length of a lineup preview with the given extra expressions. */
export const lineupPreviewFrames = (extras: ExtraExpression[] = []) =>
	FRONT_FRAMES + CLIP_FRAMES * CLIPS.length + EXPR_SEGMENT * sequenceOf(extras).length;

export const LINEUP_PREVIEW_FRAMES = lineupPreviewFrames();

export type LineupPreviewProps = {
	specs: CharacterSpec[];
	/** Pixels per viewBox unit, shared by every character. */
	unitScale: number;
	/** Horizontal overlap of neighboring SVG boxes in px (their side margins are empty). */
	overlap: number;
	/** Extra expressions (e.g. Penasaran for Adik). */
	extras?: ExtraExpression[];
};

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

/** Characters side by side, feet on the same floor line. */
const Row = ({ specs, overlap, render }: Pick<LineupPreviewProps, 'specs' | 'overlap'> & { render: (spec: CharacterSpec) => ReactNode }) => (
	<AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
		<div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 120 }}>
			{specs.map((spec, i) => (
				<div
					key={spec.name}
					style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginLeft: i === 0 ? 0 : -overlap }}
				>
					{render(spec)}
					<Label>{spec.name.toUpperCase()}</Label>
				</div>
			))}
		</div>
	</AbsoluteFill>
);

/** Segment index and the expression shown in it. */
const segmentAt = (sequence: Expression[], frame: number) => {
	const k = Math.min(sequence.length - 1, Math.floor(frame / EXPR_SEGMENT));
	return { k, at: k * EXPR_SEGMENT, label: sequence[k] };
};

/** Face of one character: extras it does not use are shown as Senang. */
const faceAt = (sequence: Expression[], frame: number, show: (e: Expression) => Expression): FaceState => {
	const { k, at, label } = segmentAt(sequence, frame);
	const to = show(label);
	const from = k === 0 ? to : show(sequence[k - 1]);
	const state = k === 0 || from === to ? staticFace(to) : expressionChange({ frame, at, from, to });
	return withBlink(state, blinkPulse(frame, at + 30, 6, to === 'tekad' ? 0.5 : 1));
};

const Expressions = ({ specs, unitScale, overlap, extras = [] }: LineupPreviewProps) => {
	const frame = useCurrentFrame();
	const sequence = sequenceOf(extras);
	const frames = EXPR_SEGMENT * sequence.length;
	const showFor = (spec: CharacterSpec) => (e: Expression) => {
		const extra = extras.find((x) => x.expression === e);
		return extra && !extra.specs.includes(spec) ? 'senang' : e;
	};
	return (
		<>
			<Title>{EXPRESSION_LABELS[segmentAt(sequence, frame).label].toUpperCase()}</Title>
			<Row
				specs={specs}
				overlap={overlap}
				render={(spec) => (
					<R6CharacterRig
						spec={spec}
						animation="idle"
						durationInFrames={frames}
						face={faceAt(sequence, frame, showFor(spec))}
						unitScale={unitScale}
					/>
				)}
			/>
		</>
	);
};

export const LineupPreview = (props: LineupPreviewProps) => {
	const { specs, unitScale, overlap, extras } = props;
	return (
		<AbsoluteFill style={{ background: 'linear-gradient(180deg, #FDF1D6 0%, #F6DFB0 100%)' }}>
			<Series>
				<Series.Sequence durationInFrames={FRONT_FRAMES}>
					<Title>TAMPAK DEPAN</Title>
					<Row specs={specs} overlap={overlap} render={(spec) => <R6Character spec={spec} unitScale={unitScale} />} />
				</Series.Sequence>
				{CLIPS.map(({ name, label }) => (
					<Series.Sequence key={name} durationInFrames={CLIP_FRAMES}>
						<Title>{label}</Title>
						<Row
							specs={specs}
							overlap={overlap}
							render={(spec) => (
								<R6CharacterRig spec={spec} animation={name} durationInFrames={CLIP_FRAMES} unitScale={unitScale} />
							)}
						/>
					</Series.Sequence>
				))}
				<Series.Sequence durationInFrames={EXPR_SEGMENT * sequenceOf(extras).length}>
					<Expressions {...props} />
				</Series.Sequence>
			</Series>
		</AbsoluteFill>
	);
};
