import { AbsoluteFill } from 'remotion';
import { UI } from '../style/tokens';

/**
 * Vignette (SCENE_STYLE.md §0.10): slightly darker frame edges (radial, at most
 * ≈18% dark in the corners). Scene layer: place it above the world and below
 * captions and HUD.
 */
export const Vignette = ({ strength = 0.18 }: { strength?: number }) => (
	<AbsoluteFill
		style={{
			pointerEvents: 'none',
			background: `radial-gradient(ellipse 75% 62% at 50% 46%, rgba(15,18,28,0) 58%, ${hexToRgba(UI.ink, strength)} 100%)`,
		}}
	/>
);

const hexToRgba = (hex: string, a: number) => {
	const n = parseInt(hex.slice(1), 16);
	return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
