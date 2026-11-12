import { useEffect, useState } from 'react';
import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';
import { cuesOverWordLimit, parseSrt, plainText, type SrtCue } from './srt';

/**
 * Loads and parses an .srt file from /public (e.g. 'demo/demo.srt').
 * Rendering waits until the file is loaded (delayRender), so every frame
 * is timed from the .srt. Returns null only before the file has loaded.
 */
export const useSrt = (publicPath: string): SrtCue[] | null => {
	const [handle] = useState(() => delayRender(`Loading subtitles: ${publicPath}`));
	const [cues, setCues] = useState<SrtCue[] | null>(null);

	useEffect(() => {
		let alive = true;
		fetch(staticFile(publicPath))
			.then((res) => {
				if (!res.ok) throw new Error(`Cannot load ${publicPath}: HTTP ${res.status}`);
				return res.text();
			})
			.then((text) => {
				if (!alive) return;
				const parsed = parseSrt(text);
				const tooLong = cuesOverWordLimit(parsed);
				if (tooLong.length > 0) {
					// CLAUDE.md: each caption must have 1–3 words.
					console.warn(
						`[REXLOX] ${publicPath}: ${tooLong.length} cue(s) have more than 3 words:`,
						tooLong.map((c) => `#${c.index} "${plainText(c.text)}"`),
					);
				}
				setCues(parsed);
				continueRender(handle);
			})
			.catch((err) => cancelRender(err));
		return () => {
			alive = false;
		};
	}, [handle, publicPath]);

	return cues;
};
