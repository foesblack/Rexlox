import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { Captions3D } from './Captions3D';
import { Stage3D } from './Stage3D';

/**
 * A 3D-style episode: three.js world + captions + narasi.mp3 (untouched)
 * + bed.wav (ambience and SFX, always quieter than the narration).
 */
export const Episode = () => (
	<AbsoluteFill style={{ backgroundColor: '#000' }}>
		<Stage3D />
		<Captions3D />
		<Audio src={staticFile('narasi.mp3')} />
		<Audio src={staticFile('bed.wav')} volume={0.8} />
	</AbsoluteFill>
);
