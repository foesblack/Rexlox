import { random, useCurrentFrame } from 'remotion';
import { UI } from '../style/tokens';

/**
 * ComicFx (SCENE_STYLE.md §0.7): comic effects drawn in the SCENE layer
 * around a character's head or an action. They are not part of the
 * character's face (face FX stay in face/expressions.ts and need design
 * approval). Flat colors, dark outline, no gradients (bible §3).
 *
 * Draw inside an SVG in frame coordinates. (x, y) = head center; `size` ≈
 * head width in px (character unitScale × 250).
 */
export type ComicFxKind = 'sweat' | 'steam' | 'sparkle' | 'rings' | 'shock';

export type ComicFxProps = {
	kind: ComicFxKind;
	x: number;
	y: number;
	size: number;
	/** Local frame it starts. */
	at?: number;
	seed?: number;
};

const INK = UI.ink;

const Drop = ({ x, y, s }: { x: number; y: number; s: number }) => (
	<path
		d={`M${x} ${y - 34 * s} Q${x + 22 * s} ${y} ${x} ${y + 12 * s} Q${x - 22 * s} ${y} ${x} ${y - 34 * s} Z`}
		fill="#7FD3F7"
		stroke={INK}
		strokeWidth={5}
		strokeLinejoin="round"
	/>
);

const Puff = ({ x, y, r, o }: { x: number; y: number; r: number; o: number }) => (
	<g opacity={o}>
		<circle cx={x} cy={y} r={r} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
		<circle cx={x - r * 0.7} cy={y + r * 0.3} r={r * 0.7} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
		<circle cx={x + r * 0.7} cy={y + r * 0.3} r={r * 0.7} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
		<ellipse cx={x} cy={y + r * 0.45} rx={r * 1.25} ry={r * 0.45} fill="#FFFFFF" />
	</g>
);

const Star4 = ({ x, y, r, rot }: { x: number; y: number; r: number; rot: number }) => (
	<path
		transform={`translate(${x} ${y}) rotate(${rot})`}
		d={`M0 ${-r} Q${r * 0.18} ${-r * 0.18} ${r} 0 Q${r * 0.18} ${r * 0.18} 0 ${r} Q${-r * 0.18} ${r * 0.18} ${-r} 0 Q${-r * 0.18} ${-r * 0.18} 0 ${-r} Z`}
		fill="#FFF3A6"
		stroke={INK}
		strokeWidth={4}
		strokeLinejoin="round"
	/>
);

export const ComicFx = ({ kind, x, y, size, at = 0, seed = 1 }: ComicFxProps) => {
	const frame = useCurrentFrame();
	const f = frame - at;
	if (f < 0) return null;
	const s = size / 250;
	switch (kind) {
		case 'sweat': {
			// Two drops at the upper side of the head, sliding down a little in a loop.
			const t = (f % 24) / 24;
			return (
				<g>
					<Drop x={x + 120 * s} y={y - 70 * s + t * 30 * s} s={s * 1.2} />
					<Drop x={x + 155 * s} y={y - 20 * s + ((t + 0.5) % 1) * 30 * s} s={s * 0.8} />
				</g>
			);
		}
		case 'steam': {
			// Angry steam puffs rising from both top corners of the head.
			return (
				<g>
					{[0, 1, 2].map((i) => {
						const t = ((f + i * 9) % 27) / 27;
						const side = i % 2 === 0 ? -1 : 1;
						return <Puff key={i} x={x + side * (95 + t * 40) * s} y={y - (130 + t * 110) * s} r={(22 + t * 18) * s} o={1 - t} />;
					})}
				</g>
			);
		}
		case 'sparkle': {
			return (
				<g>
					{Array.from({ length: 5 }, (_, i) => {
						const a = random(`sp-a-${seed}-${i}`) * Math.PI * 2;
						const d = (120 + random(`sp-d-${seed}-${i}`) * 90) * s;
						const tw = Math.abs(Math.sin((f + i * 5) / 6));
						return <Star4 key={i} x={x + Math.cos(a) * d} y={y + Math.sin(a) * d} r={(16 + 16 * tw) * s} rot={f * 3 + i * 20} />;
					})}
				</g>
			);
		}
		case 'rings': {
			// Expanding motion rings (action / impact).
			return (
				<g fill="none">
					{[0, 1].map((i) => {
						const t = ((f + i * 8) % 16) / 16;
						return <circle key={i} cx={x} cy={y} r={(60 + t * 160) * s} stroke="#FFFFFF" strokeWidth={8 * (1 - t) + 2} opacity={1 - t} />;
					})}
				</g>
			);
		}
		case 'shock': {
			// Short shock lines bursting around the head (kaget).
			const len = Math.min(1, f / 5);
			return (
				<g stroke={INK} strokeWidth={8} strokeLinecap="round">
					{[-60, -30, 0, 30, 60].map((deg) => {
						const a = ((deg - 90) * Math.PI) / 180;
						const r0 = 165 * s;
						const r1 = r0 + 55 * s * len;
						return <line key={deg} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} />;
					})}
				</g>
			);
		}
	}
};
