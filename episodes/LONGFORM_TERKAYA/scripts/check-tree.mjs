/**
 * Non-render check: builds the React tree of every scene in Node with a stubbed canvas (no browser, no
 * WebGL, no image is produced) and fails on any exception or NaN.   node scripts/check-tree.mjs
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = new Proxy({}, { get: (_t, k) => (k === 'measureText' ? () => ({ width: 100 }) : k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }), createElementNS: () => ({ width: 0, height: 0, getContext: () => ctx }) };
globalThis.Path2D = class {
	constructor() {
		return new Proxy({}, { get: () => () => {} });
	}
};
const outFile = path.join(EP, 'out', 'check-tree.bundle.mjs');
fs.mkdirSync(path.dirname(outFile), { recursive: true });
await build({
	stdin: { contents: "export { walkTrees } from './src/checks/tree.tsx';", resolveDir: EP, loader: 'ts' },
	bundle: true, platform: 'node', format: 'esm', outfile: outFile, jsx: 'automatic', logLevel: 'error',
	plugins: [{ name: 'fonts', setup(b) {
		b.onResolve({ filter: /style\/fonts$|^\.\/fonts$|^\.\.\/fonts$|^@remotion\/fonts$/ }, (a) => ({ path: a.path, namespace: 'stub' }));
		b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const loadFont = () => Promise.resolve(); export const CAPTION_FONT = "x"; export const lilitaReady = Promise.resolve();', loader: 'js' }));
	} }],
	loader: { '.json': 'json', '.png': 'empty', '.woff2': 'empty', '.ttf': 'empty' },
	banner: { js: "import { createRequire as __cr } from 'module'; const require = __cr(import.meta.url);" },
	nodePaths: [path.join(EP, 'node_modules')],
	alias: { react: path.join(EP, 'node_modules/react'), 'react-dom': path.join(EP, 'node_modules/react-dom'), remotion: path.join(EP, 'node_modules/remotion'), three: path.join(EP, 'node_modules/three') },
});
const err = console.error;
console.error = (...a) => (/is using incorrect casing|unrecognized|non-boolean|React does not recognize|Invalid value for prop|unknown event handler/i.test(String(a[0])) ? undefined : err(...a));
const { walkTrees } = await import(pathToFileURL(outFile).href);
for (const l of walkTrees()) console.log(`[check-tree] ${l}`);
console.log('[check-tree] LULUS — semua komponen adegan terbentuk tanpa galat (tanpa render).');
