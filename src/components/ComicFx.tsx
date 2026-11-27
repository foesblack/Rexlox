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
export type ComicFxKind = 'sweat' | 'steam' | 'sparkle' | 'rings' | 'shock' | 'tears';

export type ComicFxProps = {
	kind: ComicFxKind;
	x: number;
	y: number;
	size: number;
	/** Local frame it starts. */
	at?: number;
	seed?: number;
	/** Smooth-motion rule (SCENE_STYLE.md §0.13): grow in over 6 frames and fade loops at their ends. Default off so uploaded episodes stay identical; the template turns it on. */
	smooth?: boolean;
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

/** Loop fade: 0 at both ends of a 0..1 loop, so looping effects never jump (smooth-motion rule, SCENE_STYLE.md §0.13). */
const loopFade = (t: number) => Math.max(0, Math.min(1, t / 0.18, (1 - t) / 0.18));

export const ComicFx = (props: ComicFxProps) => {
	const frame = useCurrentFrame();
	const f = frame - (props.at ?? 0);
	if (f < 0) return null;
	// Every effect fades/grows in over 6 frames instead of popping on.
	if (!props.smooth) return fxBody(props, f);
	const appear = Math.min(1, (f + 1) / 6);
	return <g opacity={appear}>{fxBody(props, f)}</g>;
};

const fxBody = ({ kind, x, y, size, seed = 1, smooth = false }: ComicFxProps, f: number) => {
	const s = size / 250;
	const lf = (t: number) => (smooth ? loopFade(t) : 1);
	const rise = (t: number, edge: number) => (smooth ? Math.min(1, t / edge) : 1);
	switch (kind) {
		case 'sweat': {
			// Two drops at the upper side of the head, sliding down a little in a loop (fading at the loop ends).
			const t = (f % 24) / 24;
			const t2 = (t + 0.5) % 1;
			return (
				<g>
					<g opacity={lf(t)}>
						<Drop x={x + 120 * s} y={y - 70 * s + t * 30 * s} s={s * 1.2} />
					</g>
					<g opacity={lf(t2)}>
						<Drop x={x + 155 * s} y={y - 20 * s + t2 * 30 * s} s={s * 0.8} />
					</g>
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
						return <Puff key={i} x={x + side * (95 + t * 40) * s} y={y - (130 + t * 110) * s} r={(22 + t * 18) * s} o={rise(t, 0.15) * (1 - t)} />;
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
						return <circle key={i} cx={x} cy={y} r={(60 + t * 160) * s} stroke="#FFFFFF" strokeWidth={8 * (1 - t) + 2} opacity={rise(t, 0.12) * (1 - t)} />;
					})}
				</g>
			);
		}
		case 'tears': {
			// Crying (EP010): a stream of drops running down from under each eye, fading at the loop ends.
			return (
				<g>
					{[-1, 1].flatMap((side) =>
						[0, 1, 2].map((i) => {
							const t = ((f + i * 6 + (side > 0 ? 3 : 0)) % 18) / 18;
							return (
								<g key={`${side}${i}`} opacity={smooth ? loopFade(t) : 1 - t}>
									<Drop x={x + side * 62 * s} y={y + (40 + t * 150) * s} s={s * 0.9} />
								</g>
							);
						}),
					)}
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
