import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Rexlox } from '../characters/Rexlox';
import { blinkPulse, expressionChange, staticFace, withBlink } from '../characters/base/face/expressions';
import { REXLOX_ANIMATIONS, poseToPartTransforms } from '../characters/rexloxPoses';
import { Background } from '../components/Background';
import { Camera } from '../components/Camera';
import { Caption } from '../components/caption/Caption';
import { cueEndFrame, cueStartFrame } from '../components/caption/srt';
import { useSrt } from '../components/caption/useSrt';
import { Nametag, rexloxHeadTop, rexloxToFrame, type RexloxPlacement } from '../components/Nametag';
import { StatCard } from '../components/StatCard';
import { REXLOX_ANCHORS } from '../characters/Rexlox';

/** Demo length: 6 s at 30 fps (no end screen; the demo ends with the content). */
export const DEMO_FRAMES = 180;

/** Demo subtitles (sample file, not the episode narration). */
const SRT = 'demo/demo.srt';

/** Rexlox placement in the 1080x1920 frame: torso centered, feet on the floor. */
const CHAR_HEIGHT = 940;
const PLACE: RexloxPlacement = { left: 174.9, top: 573, height: CHAR_HEIGHT };

/**
 * Demo (not an episode). All timing comes from the .srt cues:
 * - cue 4 ("dan menyapa semua") starts the wave;
 * - cue 5 ("TIBA-TIBA...") switches Senang → Kaget, with a short camera shake;
 * - cue 6 ("999 pemain") pops the stat card, which counts up for the length of the cue.
 * The camera zooms in slowly over the whole demo.
 */
export const RexloxDemo = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const cues = useSrt(SRT);
	if (!cues) return null;

	const waveAt = cueStartFrame(cues, 4, fps);
	const kagetAt = cueStartFrame(cues, 5, fps);
	const statAt = cueStartFrame(cues, 6, fps);
	const statEnd = cueEndFrame(cues, 6, fps);

	// Body: idle until the wave cue, then wave until the end (both clips end in the master pose).
	const pose =
		frame < waveAt
			? REXLOX_ANIMATIONS.idle({ frame, fps, durationInFrames: waveAt })
			: REXLOX_ANIMATIONS.wave({ frame: frame - waveAt, fps, durationInFrames: DEMO_FRAMES - waveAt });

	// Face: Senang (one blink in the middle of cue 2), then Kaget with a blink transition at cue 5.
	const face =
		frame < kagetAt
			? withBlink(staticFace('senang'), blinkPulse(frame, cueStartFrame(cues, 2, fps) + 4, 6))
			: expressionChange({ frame, at: kagetAt, from: 'senang', to: 'kaget' });

	const head = rexloxHeadTop(PLACE, pose);
	const feet = rexloxToFrame(PLACE, REXLOX_ANCHORS.feet);

	return (
		<AbsoluteFill style={{ backgroundColor: '#D6F0FF' }}>
			{/* World layer (zoomed by the camera) */}
			<Camera
				keys={[
					{ frame: 0, zoom: 1, x: 0, y: 0 },
					{ frame: DEMO_FRAMES, zoom: 1.1, x: 0, y: -30 },
				]}
				shakes={[{ at: kagetAt, durationInFrames: 10, amplitude: 14 }]}
				origin={{ x: 540, y: 1000 }}
			>
				<Background floorY={1300} shadowX={feet.x} shadowY={feet.y + 6} />
				<div style={{ position: 'absolute', left: PLACE.left, top: PLACE.top }}>
					<Rexlox height={CHAR_HEIGHT} partTransforms={poseToPartTransforms(pose)} face={face} />
				</div>
				<Nametag text="Rexlox" x={head.x} y={head.y} />
			</Camera>

			{/* Screen layer (not zoomed) */}
			<StatCard icon="player" label="Pemain online" to={999} startFrame={statAt} countFrames={statEnd - statAt - 6} />
			<Caption cues={cues} />
		</AbsoluteFill>
	);
};
