import { createElement, type FC } from 'react';
import { renderToString } from 'react-dom/server';
import { TL } from '../engine';
import { CAPTURE, type CaptureOut } from '../scenes3d/common3d';
import { Rig3D } from '../three/Rig3D';
import * as ALL from './scenes';

/** Walks the element tree of every scene (sets, props, crowd, rigs) in Node — no WebGL, no image. Throws on a broken component. */
export const walkTrees = (step = 60) => {
	const out: string[] = [];
	for (const sc of TL.scenes) {
		let n = 0;
		let frames = 0;
		for (let f = 0; f < sc.end - sc.start; f += step) {
			CAPTURE.scene = sc;
			CAPTURE.f = f;
			CAPTURE.out = null;
			renderToString(createElement((ALL as unknown as Record<string, FC>)[sc.id]));
			const o = CAPTURE.out as unknown as CaptureOut;
			const html = renderToString(<group>{o.tree()}{o.members.map((m) => <Rig3D key={m.who} spec={m.spec} pose={o.cast[m.who].pose} face={o.cast[m.who].face} visible={o.cast[m.who].visible} wear={o.cast[m.who].wear} />)}</group>);
			n = Math.max(n, (html.match(/<mesh/g) ?? []).length);
			if (/NaN/.test(html)) throw new Error(`${sc.id} f${f}: NaN`);
			frames++;
		}
		out.push(`${sc.id}: ${frames} frame diperiksa, maks ${n} mesh`);
	}
	return out;
};
