import { INK } from '../master';
import { doorOpen } from '../story/props';
import { sin } from '../story/tracks';
import { project, ROOM } from './space';

/**
 * EP015 living room (flat SVG in world-layer px, every point projected from cm).
 * Wide room with a free lane for a full-size car; door on the right wall for Ibu.
 * Ambient motion (SCENE_STYLE §0.14): curtain sway, clock pendulum, plant leaves.
 */

const pt = (x: number, y: number, z: number) => {
	const p = project(x, y, z);
	return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
};
const poly = (pts: [number, number, number][]) => pts.map(([x, y, z]) => pt(x, y, z)).join(' ');
const FAR = 1000;
const OWS = 3;

export const RoomBack = ({ g }: { g: number }) => {
	const { x0, x1, back, ceiling } = ROOM;
	const planks = Array.from({ length: 19 }, (_, i) => x0 + (i * (x1 - x0)) / 18);
	const rows = [60, 140, 240, 360, 500, 680, 900];
	const sway = sin(g, 90) * 6;
	const pend = Math.sin((g / 30) * Math.PI) * 14;
	const door = doorOpen(g);
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
			{/* Ceiling */}
			<polygon points={poly([[x0, ceiling, back], [x1, ceiling, back], [x1, ceiling, FAR], [x0, ceiling, FAR]])} fill="#FFF3E2" />
			{/* Side walls */}
			<polygon points={poly([[x0, 0, back], [x0, ceiling, back], [x0, ceiling, FAR], [x0, 0, FAR]])} fill="#F2D9B8" stroke={INK} strokeWidth={OWS} />
			<polygon points={poly([[x1, 0, back], [x1, ceiling, back], [x1, ceiling, FAR], [x1, 0, FAR]])} fill="#EFD3AF" stroke={INK} strokeWidth={OWS} />
			{/* Back wall */}
			<polygon points={poly([[x0, 0, back], [x1, 0, back], [x1, ceiling, back], [x0, ceiling, back]])} fill="#F7E1C2" stroke={INK} strokeWidth={OWS} />
			{/* Wainscot band */}
			<polygon points={poly([[x0, 0, back], [x1, 0, back], [x1, 90, back], [x0, 90, back]])} fill="#E9C99F" />
			<polyline points={poly([[x0, 90, back], [x1, 90, back]])} stroke="#C9A57C" strokeWidth={4} />
			{/* Floor (wood) */}
			<polygon points={poly([[x0, 0, back], [x1, 0, back], [x1, 0, FAR], [x0, 0, FAR]])} fill="#D9A56E" />
			{planks.map((x) => (
				<polyline key={`p${x}`} points={poly([[x, 0, back], [x, 0, FAR]])} stroke="#C08A55" strokeWidth={2.5} />
			))}
			{rows.map((z, i) =>
				planks.slice(0, -1).map((x, j) =>
					(i + j) % 2 === 0 ? <polyline key={`r${z}-${x}`} points={poly([[x, 0, z], [planks[j + 1], 0, z]])} stroke="#C08A55" strokeWidth={2} /> : null,
				),
			)}
			{/* Rug in front of the sofa */}
			<polygon points={poly([[-340, 0.3, 250], [80, 0.3, 250], [80, 0.3, 560], [-340, 0.3, 560]])} fill="#D96B5A" stroke={INK} strokeWidth={OWS} />
			<polygon points={poly([[-310, 0.4, 275], [50, 0.4, 275], [50, 0.4, 535], [-310, 0.4, 535]])} fill="none" stroke="#F4C9A0" strokeWidth={5} />
			{/* Window with curtains (left of the TV) */}
			<polygon points={poly([[-430, 105, back], [-250, 105, back], [-250, 235, back], [-430, 235, back]])} fill="#9ED8FF" stroke={INK} strokeWidth={OWS} />
			<polyline points={poly([[-340, 105, back], [-340, 235, back]])} stroke={INK} strokeWidth={OWS} />
			<polygon points={poly([[-445, 100, back], [-405 + sway, 100, back], [-410 + sway * 0.6, 245, back], [-445, 245, back]])} fill="#F6B04A" stroke={INK} strokeWidth={OWS} />
			<polygon points={poly([[-235, 100, back], [-275 - sway, 100, back], [-270 - sway * 0.6, 245, back], [-235, 245, back]])} fill="#F6B04A" stroke={INK} strokeWidth={OWS} />
			{/* Shelf with books (right) */}
			<polygon points={poly([[225, 128, back], [405, 128, back], [405, 134, back], [225, 134, back]])} fill="#8A5A3A" stroke={INK} strokeWidth={OWS} />
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<polygon key={`b${i}`} points={poly([[235 + i * 26, 134, back], [255 + i * 26, 134, back], [255 + i * 26, 160 + (i % 3) * 6, back], [235 + i * 26, 160 + (i % 3) * 6, back]])} fill={['#2865E8', '#E63946', '#18A04E', '#F8D038', '#7B4BD6', '#FF8A1E'][i]} stroke={INK} strokeWidth={2} />
			))}
			{/* Clock with pendulum (motion) */}
			{(() => {
				const c = project(330, 225, back);
				const r = 22 * c.s;
				return (
					<g>
						<line x1={c.x} y1={c.y + r} x2={c.x + Math.sin((pend * Math.PI) / 180) * r * 1.6} y2={c.y + r + Math.cos((pend * Math.PI) / 180) * r * 1.6} stroke={INK} strokeWidth={3} />
						<circle cx={c.x + Math.sin((pend * Math.PI) / 180) * r * 1.6} cy={c.y + r + Math.cos((pend * Math.PI) / 180) * r * 1.6} r={r * 0.25} fill="#F8D038" stroke={INK} strokeWidth={2} />
						<circle cx={c.x} cy={c.y} r={r} fill="#FFFFFF" stroke={INK} strokeWidth={OWS} />
						<line x1={c.x} y1={c.y} x2={c.x} y2={c.y - r * 0.7} stroke={INK} strokeWidth={3} />
						<line x1={c.x} y1={c.y} x2={c.x + r * 0.5} y2={c.y} stroke={INK} strokeWidth={3} />
					</g>
				);
			})()}
			{/* Door on the right wall (opens for Ibu) */}
			<polygon points={poly([[ROOM.x1, 0, ROOM.doorZ0], [ROOM.x1, ROOM.doorH, ROOM.doorZ0], [ROOM.x1, ROOM.doorH, ROOM.doorZ1], [ROOM.x1, 0, ROOM.doorZ1]])} fill={door > 0.02 ? '#5A4636' : '#B8875A'} stroke={INK} strokeWidth={OWS} />
			{(() => {
				// Door leaf hinged at doorZ1, swinging into the room.
				const a = door * 1.25;
				const w = ROOM.doorZ1 - ROOM.doorZ0;
				const hx = ROOM.x1 - Math.sin(a) * w;
				const hz = ROOM.doorZ1 - Math.cos(a) * w;
				return <polygon points={poly([[ROOM.x1, 0, ROOM.doorZ1], [ROOM.x1, ROOM.doorH, ROOM.doorZ1], [hx, ROOM.doorH, hz], [hx, 0, hz]])} fill="#C89060" stroke={INK} strokeWidth={OWS} />;
			})()}
			{/* Skirting */}
			<polyline points={poly([[x0, 6, back], [x1, 6, back]])} stroke="#B98A5A" strokeWidth={5} />
		</svg>
	);
};

/** Furniture that stands in the room (drawn in depth order with the cast): plant (right corner) and floor lamp (left corner). */
export const PLANT = { x: 425, z: 40, r: 22 };
export const LAMP = { x: -435, z: 40, r: 16 };

export const Plant = ({ g }: { g: number }) => {
	const base = project(PLANT.x, 0, PLANT.z);
	const s = base.s;
	const leaf = (i: number) => sin(g, 70, i) * 4;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
			<g transform={`translate(${base.x} ${base.y}) scale(${s})`}>
				{[-40, -15, 10, 35].map((a, i) => (
					<path key={a} d={`M0 -48 Q${a * 0.8 + leaf(i)} -110 ${a + leaf(i)} -150 Q${a * 0.3} -110 0 -48`} fill="#3FAE55" stroke={INK} strokeWidth={2.4} transform={`rotate(${leaf(i)} 0 -48)`} />
				))}
				<path d="M-22 -50 L22 -50 L17 0 L-17 0 Z" fill="#C8643C" stroke={INK} strokeWidth={2.6} />
			</g>
		</svg>
	);
};

export const Lamp = () => {
	const base = project(LAMP.x, 0, LAMP.z);
	const s = base.s;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
			<g transform={`translate(${base.x} ${base.y}) scale(${s})`}>
				<rect x={-16} y={-4} width={32} height={4} fill="#3A3A44" stroke={INK} strokeWidth={2} />
				<rect x={-2} y={-150} width={4} height={146} fill="#3A3A44" />
				<path d="M-22 -150 L22 -150 L14 -182 L-14 -182 Z" fill="#FFE7A8" stroke={INK} strokeWidth={2.4} />
			</g>
		</svg>
	);
};
