import { FONT, UI } from '../style/tokens';
import { Cloud, INK, OW, PAD, SetSvg, W } from './SetSvg';

/**
 * Living room, style v2 "real world" set (SCENE_STYLE.md §0.3), in two layers:
 * - <HomeLivingRoom />: back wall (picture frames, curtained window,
 *   thermostat), wainscot band, sofa, floor and rug. Draw BEHIND characters.
 * - <HomeForeground />: coffee table with mug, newspaper and snack bowl,
 *   cropped by the frame edge. Draw AFTER characters for depth.
 * Picture frames show simple blocky family portraits drawn from shapes only.
 */
const WALL = '#FBE7C1';
const WAINSCOT = '#7CC7B8';
const WAINSCOT_SHADE = '#5EAE9F';
const SOFA = '#7B6CD9';
const SOFA_SHADE = '#5E50B8';
const SOFA_LIGHT = '#9A8DF0';
const FLOOR = '#D9A066';
const RUG = '#3FB6B0';

/** Tiny blocky portrait: yellow heads with dark hair in a frame. */
const Portrait = ({ x, y, w, h, frame = '#C98A4B' }: { x: number; y: number; w: number; h: number; frame?: string }) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={0} y={0} width={w} height={h} rx={8} fill={frame} stroke={INK} strokeWidth={OW} />
		<rect x={14} y={14} width={w - 28} height={h - 28} fill="#9ED8FF" stroke={INK} strokeWidth={5} />
		<rect x={14} y={h - 60} width={w - 28} height={46} fill="#7CCB5B" />
		{[0.3, 0.62].map((t, i) => (
			<g key={t} transform={`translate(${w * t} ${h * 0.58})`}>
				<rect x={-20} y={-34} width={40} height={36} rx={6} fill="#F8D038" stroke={INK} strokeWidth={4} />
				<rect x={-22} y={-40} width={44} height={14} rx={4} fill={i === 0 ? '#1E1A26' : '#7A4B2E'} stroke={INK} strokeWidth={4} />
				<rect x={-24} y={2} width={48} height={34} rx={6} fill={i === 0 ? '#18A04E' : '#F98F5C'} stroke={INK} strokeWidth={4} />
			</g>
		))}
	</g>
);

export const HomeLivingRoom = ({ sofaY = 1080 }: { sofaY?: number }) => (
	<SetSvg>
		{/* Wall + wainscot band */}
		<rect x={-PAD} y={-PAD} width={W + PAD * 2} height={sofaY + 260 + PAD} fill={WALL} />
		<rect x={-PAD} y={sofaY - 180} width={W + PAD * 2} height={440} fill={WAINSCOT} />
		{Array.from({ length: 16 }, (_, i) => (
			<rect key={i} x={-PAD + 20 + i * 120} y={sofaY - 160} width={84} height={400} rx={10} fill="none" stroke={WAINSCOT_SHADE} strokeWidth={6} />
		))}
		<rect x={-PAD} y={sofaY - 196} width={W + PAD * 2} height={22} fill="#F4D49A" stroke={INK} strokeWidth={5} />
		{/* Picture frames */}
		<Portrait x={40} y={170} w={300} h={220} />
		<Portrait x={380} y={150} w={150} h={180} frame="#E06A55" />
		<Portrait x={400} y={360} w={140} h={150} frame="#5E50B8" />
		{/* Window with curtains */}
		<rect x={640} y={150} width={360} height={420} rx={10} fill="#9ED8FF" stroke={INK} strokeWidth={OW} />
		<circle cx={930} cy={230} r={44} fill="#FFE066" stroke={INK} strokeWidth={5} />
		<Cloud x={760} y={300} s={0.5} />
		<rect x={642} y={470} width={356} height={98} fill="#7CCB5B" />
		<line x1={820} y1={152} x2={820} y2={568} stroke={INK} strokeWidth={OW} />
		<line x1={642} y1={360} x2={998} y2={360} stroke={INK} strokeWidth={OW} />
		<path d="M600 130 L700 130 Q690 350 720 600 L600 600 Z" fill="#F07B6A" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
		<path d="M940 130 L1040 130 L1040 600 L920 600 Q950 350 940 130 Z" fill="#F07B6A" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
		<rect x={580} y={116} width={480} height={22} rx={10} fill="#8A5A3A" stroke={INK} strokeWidth={5} />
		{/* Thermostat */}
		<rect x={60} y={560} width={90} height={60} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
		<rect x={74} y={574} width={62} height={26} rx={5} fill="#3FB6B0" />
		{/* Sofa (behind the characters) */}
		<rect x={-PAD + 60} y={sofaY - 120} width={W + PAD * 2 - 120} height={230} rx={40} fill={SOFA} stroke={INK} strokeWidth={OW} />
		<rect x={-PAD + 60} y={sofaY - 120} width={W + PAD * 2 - 120} height={26} rx={13} fill={SOFA_LIGHT} />
		<rect x={-PAD + 40} y={sofaY + 70} width={W + PAD * 2 - 80} height={150} rx={30} fill={SOFA} stroke={INK} strokeWidth={OW} />
		<rect x={-PAD + 44} y={sofaY + 170} width={W + PAD * 2 - 88} height={46} fill={SOFA_SHADE} />
		<rect x={-PAD + 40} y={sofaY + 70} width={W + PAD * 2 - 80} height={150} rx={30} fill="none" stroke={INK} strokeWidth={OW} />
		{/* Floor + rug */}
		<rect x={-PAD} y={sofaY + 260} width={W + PAD * 2} height={2400} fill={FLOOR} />
		<line x1={-PAD} y1={sofaY + 260} x2={W + PAD} y2={sofaY + 260} stroke={INK} strokeWidth={OW} />
		<ellipse cx={540} cy={sofaY + 560} rx={720} ry={190} fill={RUG} stroke={INK} strokeWidth={OW} />
		<ellipse cx={540} cy={sofaY + 560} rx={620} ry={140} fill="none" stroke="#7FDCD6" strokeWidth={10} strokeDasharray="30 22" />
	</SetSvg>
);

/** Coffee table in front of the camera (draw after the characters). */
export const HomeForeground = ({ y = 1640, mugText = '' }: { y?: number; mugText?: string }) => (
	<SetSvg>
		<rect x={-80} y={y} width={1240} height={60} rx={14} fill="#B07A50" stroke={INK} strokeWidth={OW} />
		<rect x={-76} y={y + 40} width={1232} height={18} fill="#8A5A3A" />
		<rect x={30} y={y + 58} width={44} height={400} fill="#8A5A3A" stroke={INK} strokeWidth={OW} />
		<rect x={1006} y={y + 58} width={44} height={400} fill="#8A5A3A" stroke={INK} strokeWidth={OW} />
		{/* Mug */}
		<g transform={`translate(170 ${y})`}>
			<path d="M60 -70 Q90 -70 90 -40 Q90 -10 60 -10" fill="none" stroke={INK} strokeWidth={12} />
			<path d="M60 -70 Q90 -70 90 -40 Q90 -10 60 -10" fill="none" stroke="#D7343F" strokeWidth={5} />
			<rect x={-40} y={-100} width={100} height={102} rx={12} fill="#D7343F" stroke={INK} strokeWidth={6} />
			{mugText ? (
				<text x={10} y={-38} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={30} fill="#FFFFFF">
					{mugText}
				</text>
			) : null}
		</g>
		{/* Newspaper */}
		<g transform={`translate(430 ${y - 16}) rotate(-4)`}>
			<rect x={0} y={0} width={230} height={30} rx={4} fill="#F4F4F0" stroke={INK} strokeWidth={5} />
			<rect x={16} y={9} width={120} height={8} rx={4} fill="#9AA6B8" />
		</g>
		{/* Snack bowl */}
		<g transform={`translate(860 ${y})`}>
			<ellipse cx={0} cy={-34} rx={74} ry={22} fill="#F2C14E" stroke={INK} strokeWidth={5} />
			<path d="M-80 -34 Q0 40 80 -34 Z" fill="#3FB6B0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		</g>
	</SetSvg>
);
