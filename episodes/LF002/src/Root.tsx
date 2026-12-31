import { getAudioDurationInSeconds } from '@remotion/media-utils';
import { Composition, staticFile } from 'remotion';
import { AbsoluteFill } from 'remotion';
import { Episode } from './Episode';
import { Stage3D } from './Stage3D';
import { createLineup } from './lineup';
import { Uji } from './uji/Uji';
import { Aksi } from './uji/Aksi';
import { TestA } from './sinema/TestA';
import TA from './sinema/testA.timing.json';
import { TestC } from './sinema/TestC';
import TC from './sinema/testC.timing.json';
import { TestB } from './sinema/TestB';
import TB from './sinema/testB.timing.json';
import { QcFilm, qcFrames, Film, filmFrames } from './film/Film';

const Lineup = () => (
	<AbsoluteFill style={{ backgroundColor: '#000' }}>
		<Stage3D factory={createLineup} />
	</AbsoluteFill>
);

const FPS = 30;
const FILMS = Array.from({ length: 20 }, (_, i) => i + 1);

/**
 * REXLOX 3D episode. 1080x1920, 30 fps, length = narasi.mp3 (no end screen).
 */
export const RemotionRoot = () => (
	<>
	{FILMS.map((b) => <Composition key={b} id={`FILM-${String(b).padStart(2, '0')}`} component={Film} fps={FPS} width={1920} height={1080} durationInFrames={filmFrames(b)} defaultProps={{ bab: b, s: 1 }} calculateMetadata={({ props }) => ({ width: Math.round(1920 * (props.s ?? 1) / 2) * 2, height: Math.round(1080 * (props.s ?? 1) / 2) * 2 })} />)}
	{FILMS.map((b) => <Composition key={'q' + b} id={`QC-${String(b).padStart(2, '0')}`} component={QcFilm} fps={FPS} width={1920} height={1080} durationInFrames={qcFrames(b)} defaultProps={{ bab: b, s: 0.5, k: 0.5 }} calculateMetadata={({ props }) => ({ width: Math.round(1920 * (props.s ?? 1) / 2) * 2, height: Math.round(1080 * (props.s ?? 1) / 2) * 2 })} />)}
	<Composition id="TESTA" component={TestA} width={1920} height={1080} fps={FPS} durationInFrames={TA.frames} defaultProps={{ audio: true }} />
	<Composition id="TESTC" component={TestC} width={1920} height={1080} fps={FPS} durationInFrames={TC.frames} defaultProps={{ audio: true }} />
	<Composition id="TESTB" component={TestB} width={1920} height={1080} fps={FPS} durationInFrames={TB.frames} defaultProps={{ audio: true }} />
	<Composition id="AKSI" component={Aksi} width={1080} height={1920} fps={FPS} durationInFrames={420} />
	<Composition id="UJI" component={Uji} width={1080} height={1920} fps={FPS} durationInFrames={300} />
	<Composition id="LINEUP" component={Lineup} width={1080} height={1920} fps={FPS} durationInFrames={60} />
	<Composition
		id="REXLOX-EPISODE"
		component={Episode}
		width={1080}
		height={1920}
		fps={FPS}
		durationInFrames={300}
		calculateMetadata={async () => ({
			durationInFrames: Math.max(1, Math.ceil((await getAudioDurationInSeconds(staticFile('narasi.mp3'))) * FPS)),
		})}
	/>
	</>
);
