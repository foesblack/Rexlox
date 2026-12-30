import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { Stage3D } from '../Stage3D';
import { createTestA } from './testA';

export const TestA = ({ audio = true }: { audio?: boolean }) => (
	<AbsoluteFill style={{ backgroundColor: '#000' }}>
		<Stage3D factory={createTestA} />
		{audio ? <Audio src={staticFile('sinema/testA.wav')} /> : null}
	</AbsoluteFill>
);
