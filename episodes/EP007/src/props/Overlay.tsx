import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';

/** Full-frame SVG overlay (1080x1920) for ComicText, props and other SVG-in-frame-coordinates parts. */
export const Overlay = ({ children }: { children: ReactNode }) => (
	<AbsoluteFill style={{ pointerEvents: 'none' }}>
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
			{children}
		</svg>
	</AbsoluteFill>
);
