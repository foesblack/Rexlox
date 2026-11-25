import path from 'node:path';
import { Config } from '@remotion/cli/config';

/**
 * EP006 render config.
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
Config.setConcurrency(null);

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
		},
	},
}));
