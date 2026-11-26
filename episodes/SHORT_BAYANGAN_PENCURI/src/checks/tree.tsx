import { renderToString } from 'react-dom/server';
import { SceneAt } from '../Film';
import { DURATION } from '../timeline';

/**
 * Non-render tree check: builds the whole 3D scene element tree (set, props,
 * Rexlox rig with his painted face, both ShadowActors, bag, coins, bucket,
 * lamps) for every 6th frame in Node — no browser, no WebGL, no image — and
 * fails on exceptions or NaN in any numeric prop.
 */
export const walkTrees = () => {
	const out: string[] = [];
	let n = 0;
	for (let f = 0; f < DURATION; f += 6) {
		const html = renderToString(<SceneAt f={f} />);
		if (/NaN|Infinity/.test(html)) throw new Error(`frame ${f}: NaN/Infinity in scene props`);
		n++;
	}
	const last = renderToString(<SceneAt f={DURATION - 1} />);
	if (/NaN|Infinity/.test(last)) throw new Error(`frame ${DURATION - 1}: NaN/Infinity`);
	out.push(`${n + 1} frame (setiap 6 frame + frame terakhir) terbentuk tanpa galat atau NaN`);
	return out;
};
