import type { ReactNode } from 'react';
import { FONT, UI } from '../style/tokens';
import { INK, OW, PAD, SetSvg, W } from './SetSvg';

/**
 * Classroom, style v2 (SCENE_STYLE.md §0.3), in two layers:
 * - <Classroom board={…} />: wall with whiteboard (content slot, plain SVG in
 *   frame coordinates, board area x 136..944, y 316..764), clock, alphabet
 *   poster, bookshelf, plant, window, floor. Draw BEHIND characters.
 * - <ClassroomForeground />: front desk edge with books and a pencil cup,
 *   cropped by the frame. Draw AFTER characters for depth.
 */
export const Classroom = ({ board }: { board?: ReactNode }) => (
	<SetSvg>
		<rect x={-PAD} y={-PAD} width={W + PAD * 2} height={1260 + PAD} fill="#CFEBD9" />
		<rect x={-PAD} y={1000} width={W + PAD * 2} height={260} fill="#A8D8BC" />
		<line x1={-PAD} y1={1000} x2={W + PAD} y2={1000} stroke={INK} strokeWidth={5} />
		{/* Alphabet poster (left, off the main frame) */}
		<g transform="translate(-330 300)">
			<rect x={0} y={0} width={260} height={340} rx={10} fill="#FFF6C9" stroke={INK} strokeWidth={OW} />
			{['A', 'B', 'C', 'D'].map((ch, i) => (
				<text key={ch} x={70 + (i % 2) * 120} y={130 + Math.floor(i / 2) * 150} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={110} fill={['#D7343F', '#2F4FC0', '#1F9E4A', '#FF8A1E'][i]}>
					{ch}
				</text>
			))}
		</g>
		{/* Whiteboard */}
		<rect x={110} y={290} width={860} height={500} rx={16} fill="#8A5A3A" stroke={INK} strokeWidth={OW} />
		<rect x={136} y={316} width={808} height={448} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
		<rect x={900} y={320} width={40} height={440} fill="#EEF2F6" />
		<rect x={160} y={790} width={760} height={26} rx={8} fill="#B07A50" stroke={INK} strokeWidth={5} />
		{board}
		{/* Clock */}
		<g transform="translate(940 170)">
			<circle r={72} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
			<line x1={0} y1={0} x2={0} y2={-46} stroke={INK} strokeWidth={8} strokeLinecap="round" />
			<line x1={0} y1={0} x2={34} y2={12} stroke={INK} strokeWidth={8} strokeLinecap="round" />
			<circle r={8} fill="#E5384B" />
		</g>
		{/* Bookshelf (right, partly off frame) */}
		<g transform="translate(1110 520)">
			<rect x={0} y={0} width={300} height={560} fill="#B07A50" stroke={INK} strokeWidth={OW} />
			{[0, 1, 2].map((r) => (
				<g key={r}>
					<rect x={10} y={30 + r * 180} width={280} height={14} fill="#8A5A3A" />
					{['#D7343F', '#2F4FC0', '#1F9E4A', '#FFD43B', '#7B6CD9'].map((c, i) => (
						<rect key={c} x={20 + i * 52} y={50 + r * 180} width={40} height={120} rx={4} fill={c} stroke={INK} strokeWidth={4} />
					))}
				</g>
			))}
		</g>
		{/* Plant */}
		<g transform="translate(40 1000)">
			<path d="M-40 0 L40 0 L30 90 L-30 90 Z" fill="#E06A55" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<path d="M0 0 Q-60 -80 -20 -150 Q0 -90 0 0 Q20 -120 70 -130 Q40 -60 0 0" fill="#4EA83B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		</g>
		{/* Floor */}
		<rect x={-PAD} y={1260} width={W + PAD * 2} height={2400} fill="#E9CFA0" />
		{Array.from({ length: 8 }, (_, i) => (
			<line key={i} x1={-PAD} y1={1330 + i * 120} x2={W + PAD} y2={1330 + i * 120} stroke="#D4B47E" strokeWidth={6} />
		))}
		<line x1={-PAD} y1={1260} x2={W + PAD} y2={1260} stroke={INK} strokeWidth={OW} />
	</SetSvg>
);

/** Front desk edge with books and a pencil cup (draw after the characters). */
export const ClassroomForeground = ({ y = 1700 }: { y?: number }) => (
	<SetSvg>
		<rect x={-100} y={y} width={1280} height={70} rx={14} fill="#C98A4B" stroke={INK} strokeWidth={OW} />
		<rect x={-96} y={y + 46} width={1272} height={22} fill="#A86D3E" />
		<rect x={-100} y={y + 70} width={1280} height={500} fill="#8A5A3A" stroke={INK} strokeWidth={OW} />
		{/* Books */}
		<g transform={`translate(70 ${y})`}>
			<rect x={0} y={-40} width={220} height={40} rx={6} fill="#2F4FC0" stroke={INK} strokeWidth={5} />
			<rect x={14} y={-76} width={190} height={36} rx={6} fill="#D7343F" stroke={INK} strokeWidth={5} />
		</g>
		{/* Pencil cup */}
		<g transform={`translate(930 ${y})`}>
			<rect x={-14} y={-150} width={10} height={90} fill="#FFD43B" stroke={INK} strokeWidth={4} transform="rotate(-10 -9 -105)" />
			<rect x={8} y={-160} width={10} height={100} fill="#1F9E4A" stroke={INK} strokeWidth={4} transform="rotate(8 13 -110)" />
			<rect x={-46} y={-90} width={92} height={90} rx={10} fill="#4CC9FF" stroke={INK} strokeWidth={6} />
		</g>
	</SetSvg>
);
