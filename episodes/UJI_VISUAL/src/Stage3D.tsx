import { useLayoutEffect, useRef, useState } from 'react';
import { continueRender, delayRender, useCurrentFrame, useVideoConfig } from 'remotion';
import { fontsReady } from './fonts';
import { createWorld } from './episode/world';

type W = { render: (t: number) => void; dispose: () => void };
type Factory = (c: HTMLCanvasElement, w: number, h: number) => W | Promise<W>;

/**
 * The three.js canvas. The world is built once per tab, then every Remotion
 * frame calls world.render(seconds) synchronously, so the screenshot always
 * shows exactly that frame (deterministic: order and parallel tabs don't matter).
 */
export const Stage3D = ({ factory = createWorld as Factory }: { factory?: Factory }) => {
	const frame = useCurrentFrame();
	const { fps, width, height } = useVideoConfig();
	const canvas = useRef<HTMLCanvasElement>(null);
	const world = useRef<W | null>(null);
	const [handle] = useState(() => delayRender('Membangun dunia 3D'));
	const frameRef = useRef(frame);
	frameRef.current = frame;

	useLayoutEffect(() => {
		let alive = true;
		fontsReady.then(() => {
			if (!alive || !canvas.current) return;
			return Promise.resolve(factory(canvas.current, width, height)).then((wd) => {
				if (!alive) return wd.dispose();
				world.current = wd;
				wd.render(frameRef.current / fps);
				continueRender(handle);
			});
		});
		return () => {
			alive = false;
			world.current?.dispose();
			world.current = null;
		};
	}, [fps, width, height, handle, factory]);

	useLayoutEffect(() => {
		world.current?.render(frame / fps);
	}, [frame, fps]);

	return <canvas ref={canvas} width={width} height={height} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};
