import { useCurrentFrame } from 'remotion';
import { Cloud, INK, OW, PAD, SetSvg } from '../master';
import { Overlay } from '../props/Overlay';

/**
 * EP010 locations (real world, REXLOX cartoon R6 style). Reuses the EP009
 * street/school/classroom and the living room from Ambient; new here:
 * Rexlox's bedroom for "Hari kedua! Kamu bangun tidur...". Everything is
 * alive (SCENE_STYLE.md §0.14): sunrise clouds, swaying curtains, a ringing
 * alarm clock, a ceiling lamp swinging slightly.
 */
const W = 1080;
const sin = (f: number, period: number, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase);

/** Bedroom wall, window with morning sky, posters, shelf, floor. Bed headboard drawn here; use <BlanketFront /> after the actor. */
export const Bedroom = ({ alarm = false, floorY = 1500 }: { alarm?: boolean; floorY?: number }) => {
	const f = useCurrentFrame();
	const ring = alarm ? sin(f, 3) * 8 : 0;
	const cloudX = ((f * 0.6) % 520) + 560;
	return (
		<SetSvg>
			<rect x={-PAD} y={-PAD * 3} width={W + PAD * 2} height={floorY + PAD * 3} fill="#CFE3FF" />
			<rect x={-PAD} y={floorY - 280} width={W + PAD * 2} height={280} fill="#B4CDF2" />
			<rect x={-PAD} y={floorY - 296} width={W + PAD * 2} height={20} fill="#F4D49A" stroke={INK} strokeWidth={5} />
			{/* Window with sunrise */}
			<defs>
				<clipPath id="ep10-bed-window">
					<rect x={620} y={180} width={380} height={420} />
				</clipPath>
			</defs>
			<rect x={610} y={170} width={400} height={440} rx={12} fill="#FFD9A0" stroke={INK} strokeWidth={OW} />
			<g clipPath="url(#ep10-bed-window)">
				<rect x={620} y={180} width={380} height={420} fill="#FFC98A" />
				<circle cx={810} cy={520} r={90} fill="#FFE066" stroke={INK} strokeWidth={6} />
				<Cloud x={cloudX} y={300} s={0.45} />
				<rect x={620} y={540} width={380} height={60} fill="#8FD07A" />
			</g>
			<line x1={810} y1={180} x2={810} y2={600} stroke={INK} strokeWidth={OW} />
			<line x1={620} y1={390} x2={1000} y2={390} stroke={INK} strokeWidth={OW} />
			{/* Curtains swaying */}
			<path d={`M570 150 L670 150 Q${660 + sin(f, 70) * 10} 380 ${690 + sin(f, 70) * 14} 640 L570 640 Z`} fill="#2865E8" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
			<path d={`M950 150 L1050 150 L1050 640 L${930 - sin(f, 70, 1) * 14} 640 Q${960 - sin(f, 70, 1) * 10} 380 950 150 Z`} fill="#2865E8" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
			<rect x={550} y={136} width={520} height={20} rx={8} fill="#8A5A3A" stroke={INK} strokeWidth={5} />
			{/* Posters: a big R and a game controller (own simple designs) */}
			<g transform="translate(150 260) rotate(-4)">
				<rect x={-110} y={-130} width={220} height={260} rx={10} fill="#2865E8" stroke={INK} strokeWidth={OW} />
				<text x={0} y={60} textAnchor="middle" fontFamily='"Lilita One", "Fredoka", sans-serif' fontSize={180} fill="#FFFFFF" stroke={INK} strokeWidth={10} paintOrder="stroke">
					R
				</text>
			</g>
			<g transform="translate(400 330) rotate(5)">
				<rect x={-90} y={-80} width={180} height={160} rx={10} fill="#FFD43B" stroke={INK} strokeWidth={OW} />
				<rect x={-60} y={-20} width={120} height={50} rx={24} fill="#2B2238" stroke={INK} strokeWidth={5} />
				<circle cx={-30} cy={5} r={8} fill="#5EEA6A" />
				<circle cx={30} cy={5} r={8} fill="#E63946" />
			</g>
			{/* Bed headboard */}
			<rect x={-60} y={floorY - 520} width={760} height={330} rx={40} fill="#B07A50" stroke={INK} strokeWidth={OW} />
			<rect x={-30} y={floorY - 490} width={700} height={40} rx={16} fill="#D79A60" />
			{/* Pillow */}
			<rect x={20} y={floorY - 300} width={300} height={110} rx={50} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
			{/* Bedside table + alarm clock */}
			<rect x={760} y={floorY - 260} width={240} height={260} fill="#8A5A3A" stroke={INK} strokeWidth={OW} />
			<g transform={`translate(880 ${floorY - 330}) rotate(${ring})`}>
				<circle cx={-46} cy={-62} r={22} fill="#FFD43B" stroke={INK} strokeWidth={5} />
				<circle cx={46} cy={-62} r={22} fill="#FFD43B" stroke={INK} strokeWidth={5} />
				<circle r={66} fill="#E63946" stroke={INK} strokeWidth={OW} />
				<circle r={48} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
				<line x1={0} y1={0} x2={0} y2={-32} stroke={INK} strokeWidth={6} strokeLinecap="round" />
				<line x1={0} y1={0} x2={24} y2={8} stroke={INK} strokeWidth={6} strokeLinecap="round" />
			</g>
			{alarm ? (
				<g stroke={INK} strokeWidth={6} strokeLinecap="round">
					{[-1, 1].map((sd) => (
						<path key={sd} d={`M${880 + sd * 100} ${floorY - 380} q${sd * 20} 20 0 40 M${880 + sd * 120} ${floorY - 400} q${sd * 30} 40 0 80`} fill="none" opacity={0.5 + 0.5 * Math.abs(sin(f, 12))} />
					))}
				</g>
			) : null}
			{/* Floor + rug */}
			<rect x={-PAD} y={floorY} width={W + PAD * 2} height={2400} fill="#D9A066" />
			<line x1={-PAD} y1={floorY} x2={W + PAD} y2={floorY} stroke={INK} strokeWidth={OW} />
			<ellipse cx={540} cy={floorY + 260} rx={520} ry={120} fill="#FF8AC4" stroke={INK} strokeWidth={OW} />
		</SetSvg>
	);
};

/** Blanket over the bed in front of the sitting character (hides the legs). Top edge at y. */
export const BlanketFront = ({ y = 1320, x0 = -80, x1 = 720 }: { y?: number; x0?: number; x1?: number }) => {
	const f = useCurrentFrame();
	const w = sin(f, 60) * 4;
	return (
		<Overlay>
			<path d={`M${x0} ${y + 10} Q${(x0 + x1) / 2} ${y - 20 + w} ${x1} ${y + 10} L${x1} ${y + 260} L${x0} ${y + 260} Z`} fill="#FF8A65" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
			{Array.from({ length: 5 }, (_, i) => (
				<rect key={i} x={x0 + 60 + i * 150} y={y + 50} width={70} height={70} rx={12} fill="#FFD43B" opacity={0.6} />
			))}
			<rect x={x0} y={y + 200} width={x1 - x0} height={60} fill="#B07A50" stroke={INK} strokeWidth={OW} />
		</Overlay>
	);
};
