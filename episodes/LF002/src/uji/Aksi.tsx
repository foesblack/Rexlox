import { AbsoluteFill } from 'remotion';
import { Stage3D } from '../Stage3D';
import { createAksi } from './action';

export const Aksi = () => (
	<AbsoluteFill style={{ backgroundColor: '#000' }}>
		<Stage3D factory={createAksi} />
	</AbsoluteFill>
);
