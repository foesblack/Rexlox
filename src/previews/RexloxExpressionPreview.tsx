import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { RexloxRig } from '../characters/RexloxRig';
import {
	REXLOX_EXPRESSIONS,
	REXLOX_EXPRESSION_LABELS,
	blinkPulse,
	expressionChange,
	staticFace,
	withBlink,
	type RexloxFaceState,
} from '../characters/base/face/expressions';

/** Frames per expression in the preview. */
const SEGMENT_FRAMES = 50;
/** Senang → Sedih → Kaget → Marah → Tekad → back to Senang. */
const SEQUENCE = [...REXLOX_EXPRESSIONS, 'senang'] as const;

export const EXPRESSION_PREVIEW_FRAMES = SEGMENT_FRAMES * SEQUENCE.length;

/**
 * Face state at a frame: a blink transition at the start of each segment,
 * one normal blink mid-segment (a half blink during Tekad, to show it is allowed).
 */
const faceAt = (frame: number): RexloxFaceState => {
	const k = Math.min(SEQUENCE.length - 1, Math.floor(frame / SEGMENT_FRAMES));
	const at = k * SEGMENT_FRAMES;
	const to = SEQUENCE[k];
	const state = k === 0 ? staticFace(to) : expressionChange({ frame, at, from: SEQUENCE[k - 1], to });
	const depth = to === 'tekad' ? 0.5 : 1;
	return withBlink(state, blinkPulse(frame, at + 30, 6, depth));
};

/** Expression preview (not an episode): all bible §6 expressions with blink transitions. */
export const RexloxExpressionPreview = () => {
	const frame = useCurrentFrame();
	const face = faceAt(frame);
	return (
		<AbsoluteFill
			style={{
				background: 'linear-gradient(180deg, #FDF1D6 0%, #F6DFB0 100%)',
				justifyContent: 'center',
				alignItems: 'center',
			}}
		>
			<div
				style={{
					position: 'absolute',
					top: 140,
					fontFamily: 'Arial Black, Arial, sans-serif',
					fontSize: 72,
					fontWeight: 900,
					letterSpacing: 4,
					color: '#0F121C',
				}}
			>
				{REXLOX_EXPRESSION_LABELS[face.to].toUpperCase()}
			</div>
			<RexloxRig animation="idle" durationInFrames={EXPRESSION_PREVIEW_FRAMES} face={face} height={1150} />
		</AbsoluteFill>
	);
};
