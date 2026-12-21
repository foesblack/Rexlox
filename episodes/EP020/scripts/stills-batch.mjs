import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition, openBrowser } from '@remotion/renderer';
import path from 'node:path';
const EP = process.cwd();
const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({ entryPoint: path.join(EP, 'src/index.ts') });
const browser = await openBrowser('chrome', { browserExecutable: process.env.REXLOX_BROWSER, chromiumOptions: { gl: 'swangle' } });
const comp = await selectComposition({ serveUrl, id: 'REXLOX-EPISODE', puppeteerInstance: browser, chromiumOptions: { gl: 'swangle' } });
for (const f of frames) {
  await renderStill({ composition: comp, serveUrl, frame: f, output: path.join(EP, `out/stills/f${f}.png`), puppeteerInstance: browser, chromiumOptions: { gl: 'swangle' }, scale: 0.5 });
  console.log('ok', f);
}
await browser.close({ silent: true });
