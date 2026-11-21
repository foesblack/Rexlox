import path from 'node:path';
import { Config } from '@remotion/cli/config';

/**
 * Longform render config (3D revision: WebGL via @remotion/three).
 *
 * The episode uses the repository master (characters, rig, captions, camera,
 * style tokens) straight from ../../src. Those files live outside this folder,
 * so webpack would look for `react` / `remotion` in ../../node_modules, which
 * may not exist. The aliases below make every import of these packages — from
 * the episode AND from the master — use this folder's node_modules, so there
 * is exactly one copy of React and Remotion in the bundle.
 */
const NM = path.resolve(process.cwd(), 'node_modules');

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
// WebGL needs a GPU-capable GL backend in headless Chrome; ANGLE works on Windows/macOS/Linux.
// (If a machine has no GPU, use 'swangle' — much slower.)
Config.setChromiumOpenGlRenderer('angle');
// 4K WebGL frames are heavy: a moderate concurrency avoids running out of GPU memory.
Config.setConcurrency(2);
Config.setDelayRenderTimeoutInMilliseconds(120000);

Config.overrideWebpackConfig((current) => ({
	...current,
	resolve: {
		...current.resolve,
		modules: [NM, 'node_modules'],
		alias: {
			...(current.resolve?.alias ?? {}),
			react: path.join(NM, 'react'),
			'react-dom': path.join(NM, 'react-dom'),
			remotion: path.join(NM, 'remotion'),
			'@remotion/fonts': path.join(NM, '@remotion/fonts'),
			'@remotion/media-utils': path.join(NM, '@remotion/media-utils'),
			three: path.join(NM, 'three'),
			'@react-three/fiber': path.join(NM, '@react-three/fiber'),
		},
	},
}));
