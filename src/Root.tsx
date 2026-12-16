import { Composition } from 'remotion';
// Loads the Fredoka font from public/fonts before any frame renders.
import './style/fonts';
import { RexloxPreview } from './previews/RexloxPreview';
import { RexloxRigPreview, RIG_PREVIEW_FRAMES } from './previews/RexloxRigPreview';
import { EXPRESSION_PREVIEW_FRAMES, RexloxExpressionPreview } from './previews/RexloxExpressionPreview';
import { DEMO_FRAMES, RexloxDemo } from './demo/RexloxDemo';
import { AYAH_PREVIEW_FRAMES, AyahPreview } from './previews/AyahPreview';
import { IBU_PREVIEW_FRAMES, IbuPreview } from './previews/IbuPreview';
import { FAMILY_PREVIEW_FRAMES, FamilyPreview } from './previews/FamilyPreview';
import { NENEK_PREVIEW_FRAMES, NenekPreview } from './previews/NenekPreview';

// Video format per CLAUDE.md: 1080x1920 (9:16), 30 fps.
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const FPS = 30;

export const RemotionRoot = () => {
	return (
		<>
			{/* Character preview only, not an episode */}
			<Composition
				id="RexloxPreview"
				component={RexloxPreview}
				width={VIDEO_WIDTH}
				height={VIDEO_HEIGHT}
				fps={FPS}
				durationInFrames={FPS * 3}
			/>
			{/* Animation rig preview: idle, wave, walk (not an episode) */}
			<Composition
				id="RexloxRigPreview"
				component={RexloxRigPreview}
				width={VIDEO_WIDTH}
				height={VIDEO_HEIGHT}
				fps={FPS}
				durationInFrames={RIG_PREVIEW_FRAMES}
			/>
			{/* Expression preview: bible §6 expressions with blink transitions (not an episode) */}
			<Composition
				id="RexloxExpressionPreview"
				component={RexloxExpressionPreview}
				width={VIDEO_WIDTH}
				height={VIDEO_HEIGHT}
				fps={FPS}
				durationInFrames={EXPRESSION_PREVIEW_FRAMES}
			/>
			{/* Ayah next to Rexlox at the same scale: front, idle, wave, walk, expressions (not an episode) */}
			<Composition
				id="AyahPreview"
				component={AyahPreview}
				width={VIDEO_WIDTH}
				height={VIDEO_HEIGHT}
				fps={FPS}
				durationInFrames={AYAH_PREVIEW_FRAMES}
			/>
			{/* Ibu next to Rexlox and Ayah at the same scale: front, idle, wave, walk, expressions (not an episode) */}
			<Composition
				id="IbuPreview"
				component={IbuPreview}
				width={VIDEO_WIDTH}
				height={VIDEO_HEIGHT}
				fps={FPS}
				durationInFrames={IBU_PREVIEW_FRAMES}
			/>
			{/* Rexlox, Ayah, Ibu and Adik at the same scale: front, idle, wave, walk, expressions incl. Penasaran (not an episode) */}
			<Composition
				id="FamilyPreview"
				component={FamilyPreview}
				width={VIDEO_WIDTH}
				height={VIDEO_HEIGHT}
				fps={FPS}
				durationInFrames={FAMILY_PREVIEW_FRAMES}
			/>
			{/* Nenek (DRAFT design) next to Rexlox and Ibu at the same scale (not an episode) */}
			<Composition
				id="NenekPreview"
				component={NenekPreview}
				width={VIDEO_WIDTH}
				height={VIDEO_HEIGHT}
				fps={FPS}
				durationInFrames={NENEK_PREVIEW_FRAMES}
			/>
			{/* 6 s component demo: background, camera, nametag, stat card, captions from demo.srt (not an episode) */}
			<Composition
				id="RexloxDemo"
				component={RexloxDemo}
				width={VIDEO_WIDTH}
				height={VIDEO_HEIGHT}
				fps={FPS}
				durationInFrames={DEMO_FRAMES}
			/>
		</>
	);
};
