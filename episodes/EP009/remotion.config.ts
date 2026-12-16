import { Config } from '@remotion/cli/config';

/**
 * REXLOX 3D render config (STYLE_3D.md §7).
 * WebGL: "angle" uses the GPU on Windows (fast). On a machine without a GPU,
 * set REXLOX_GL=swangle (software, slower but identical picture).
 * REXLOX_BROWSER: optional path to a Chrome Headless Shell, for machines that
 * cannot download Remotion's own browser.
 */
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setConcurrency(null);
Config.setChromiumOpenGlRenderer((process.env.REXLOX_GL as 'angle' | 'swangle' | 'egl' | 'swiftshader' | 'vulkan' | undefined) ?? 'angle');
if (process.env.REXLOX_BROWSER) Config.setBrowserExecutable(process.env.REXLOX_BROWSER);
