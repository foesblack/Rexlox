import { INK } from '../master';
import { sin } from '../story/tracks';
import { project, type V3 } from './space';

/**
 * EP015 prop sprites, drawn in centimetres and placed with the episode camera
 * (translate to the projected point, scale = px per cm at that depth). Own
 * flat designs, no brand logos.
 */

const at = (p: V3) => project(p.x, p.y, p.z);

/** Fried drumstick, 18 cm long, centred on p. */
export const ChickenSprite = ({ p, rot = 0 }: { p: V3; rot?: number }) => {
	const q = at(p);
	return (
		<g transform={`translate(${q.x} ${q.y}) scale(${q.s}) rotate(${rot})`}>
			<rect x={4} y={-1.6} width={8} height={3.2} rx={1.5} fill="#F6F1E6" stroke={INK} strokeWidth={0.7} />
			<circle cx={12.5} cy={-1.6} r={1.8} fill="#F6F1E6" stroke={INK} strokeWidth={0.7} />
			<circle cx={12.5} cy={1.6} r={1.8} fill="#F6F1E6" stroke={INK} strokeWidth={0.7} />
			<path d="M-9 0 C-9 -6 -2 -5.5 5 -2.4 L5 2.4 C-2 5.5 -9 6 -9 0 Z" fill="#C8782A" stroke={INK} strokeWidth={0.8} />
			<path d="M-6.5 -2.6 L-4.8 -1.4 M-3.5 -3 L-2 -1.6 M-6 1.6 L-4.4 2.8" stroke="#8A4A14" strokeWidth={0.7} />
		</g>
	);
};

/** One carton of new phones: 40 × 28 cm front, gripped at the top edge. Centre = p. */
export const CartonSprite = ({ p }: { p: V3 }) => {
	const q = at(p);
	return (
		<g transform={`translate(${q.x} ${q.y}) scale(${q.s})`}>
			<polygon points="-20,-14 20,-14 26,-19 -14,-19" fill="#E2BF85" stroke={INK} strokeWidth={0.9} />
			<polygon points="20,-14 26,-19 26,9 20,14" fill="#B98F55" stroke={INK} strokeWidth={0.9} />
			<rect x={-20} y={-14} width={40} height={28} fill="#D6AE6E" stroke={INK} strokeWidth={0.9} />
			<rect x={-2} y={-14} width={4} height={28} fill="#E9D3A8" />
			<rect x={-14} y={-8} width={8} height={14} rx={1.5} fill="#20263A" />
			<rect x={6} y={-8} width={8} height={14} rx={1.5} fill="#20263A" />
		</g>
	);
};

/** TV remote, 19 × 5 cm, seen from above at an angle; rot in the picture plane. */
export const RemoteSprite = ({ p, rot = 0, pressed = 0 }: { p: V3; rot?: number; pressed?: number }) => {
	const q = at(p);
	return (
		<g transform={`translate(${q.x} ${q.y}) scale(${q.s}) rotate(${rot - 70})`}>
			<rect x={-9.5} y={-2.6} width={19} height={5.2} rx={2} fill="#22252F" stroke={INK} strokeWidth={0.7} />
			<circle cx={-6} cy={0} r={1.2} fill="#E63946" />
			{[-2, 1, 4, 7].map((x) => (
				<rect key={x} x={x - 0.8} y={-1.2} width={1.6} height={2.4} rx={0.5} fill={x === 1 && pressed > 0 ? '#9FF3FF' : '#8A90A0'} />
			))}
		</g>
	);
};

/**
 * T-Rex head and part of the neck (realistic scale: head 150 cm long, 90 cm high),
 * blocky style. Jaw point (between the jaws) at `jaw`; the snout points to the
 * image left. open 0..1 opens the lower jaw. Drawn only inside the TV layer.
 */
export const TRexHead = ({ jaw, open, g }: { jaw: V3; open: number; g: number }) => {
	const q = at(jaw);
	const a = 6 + open * 24;
	const breathe = sin(g, 40) * 1.5;
	return (
		<g transform={`translate(${q.x} ${q.y}) scale(${q.s})`}>
			{/* Neck going up and back (right), continues out of the picture */}
			<polygon points={`110,-30 170,-60 260,-160 300,-120 200,10 120,30`} fill="#5E8C3E" stroke={INK} strokeWidth={2.4} />
			<polygon points={`150,-20 230,-120 245,-108 170,-8`} fill="#4E7A32" />
			{/* Lower jaw (rotates open about the hinge at 110, 18) */}
			<g transform={`rotate(${a} 110 18)`}>
				<polygon points="-30,2 110,8 120,34 -18,22" fill="#5E8C3E" stroke={INK} strokeWidth={2.4} />
				{[-18, -2, 14, 30, 46, 62].map((x) => (
					<polygon key={x} points={`${x},3 ${x + 6},3 ${x + 3},-6`} fill="#FFFDF2" stroke={INK} strokeWidth={0.8} />
				))}
			</g>
			{/* Skull / upper jaw */}
			<g transform={`translate(0 ${breathe * 0.3})`}>
				<polygon points="-40,-2 -36,-40 20,-62 110,-70 140,-40 130,10 110,4" fill="#6FA34A" stroke={INK} strokeWidth={2.6} />
				<polygon points="20,-62 110,-70 118,-58 30,-52" fill="#86BC5E" />
				{[-34, -18, -2, 14, 30, 46, 62, 78].map((x) => (
					<polygon key={x} points={`${x},-3 ${x + 7},-3 ${x + 3.5},7`} fill="#FFFDF2" stroke={INK} strokeWidth={0.8} />
				))}
				{/* Eye and brow ridge */}
				<polygon points="78,-56 104,-60 104,-50 80,-48" fill="#4E7A32" />
				<circle cx={92} cy={-42} r={7} fill="#FFD23A" stroke={INK} strokeWidth={1.6} />
				<rect x={90} y={-48} width={4} height={12} fill={INK} />
				<circle cx={-24} cy={-30} r={3} fill={INK} />
			</g>
		</g>
	);
};

/** Ripple disc on the portal plane: covers the part of a hand / prop that is already inside. */
export const RippleDisc = ({ x, y, r, g }: { x: number; y: number; r: number; g: number }) => {
	const q = project(x, y, 0);
	const R = r * q.s;
	return (
		<g>
			<ellipse cx={q.x} cy={q.y} rx={R} ry={R} fill="#BDF6FF" opacity={0.92} />
			{[0, 1, 2].map((i) => {
				const k = ((g * 0.05 + i / 3) % 1);
				return <ellipse key={i} cx={q.x} cy={q.y} rx={R * (0.4 + k * 0.75)} ry={R * (0.4 + k * 0.75)} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={1 - k} />;
			})}
			<ellipse cx={q.x} cy={q.y} rx={R} ry={R} fill="none" stroke="#5FD9F0" strokeWidth={3} />
		</g>
	);
};
