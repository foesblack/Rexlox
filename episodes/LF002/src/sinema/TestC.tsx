import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { Stage3D } from '../Stage3D';
import { createTestC } from './testC';

export const TestC = ({ audio = true }: { audio?: boolean }) => (
	<AbsoluteFill style={{ backgroundColor: '#000' }}>
		<Stage3D factory={createTestC} />
		{audio ? <Audio src={staticFile('sinema/testC.wav')} /> : null}
	</AbsoluteFill>
);
