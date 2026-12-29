import { AbsoluteFill } from 'remotion';
import { Stage3D } from '../Stage3D';
import { createUji } from './scene';
import { UjiHud } from './UjiHud';

export const Uji = () => (
	<AbsoluteFill style={{ backgroundColor: '#000' }}>
		<Stage3D factory={createUji} />
		<UjiHud />
	</AbsoluteFill>
);
