import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { Stage3D } from '../Stage3D';
import { createTestB } from './testB';

export const TestB = ({ audio = true }: { audio?: boolean }) => (
	<AbsoluteFill style={{ backgroundColor: '#000' }}>
		<Stage3D factory={createTestB} />
		{audio ? <Audio src={staticFile('sinema/testB.wav')} /> : null}
	</AbsoluteFill>
);
