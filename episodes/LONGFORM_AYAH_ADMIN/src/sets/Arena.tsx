import { useCurrentFrame } from 'remotion';
import { Cloud, FONT, INK, UI } from '../master';
import { Svg4K } from '../engine';
import { Gate, GiantBridge, Newspaper, ResetPost, WaitingRoom } from '../props/Admin';

/**
 * The story server: an obby that Ayah turned into a "school". One wide 4K
 * world (x ≈ −3000…12000 px, ground y = GROUND) that every server scene
 * frames with its own camera shots. Landmarks (world px):
 *   school + bell tower  x −400…1700     waiting room box  x 900…1800, y 260
 *   obby gate            x 2300          obby blocks       x 2700…4300
 *   chasm (jurang)       x CHASM.l…r     reset post        x POST.x
 *   Ayah's house         x −3200…−1700 (left of the school; porch + newspaper, blue window = Rexlox's room)
 * Everything breathes: clouds drift, flags wave, the bell swings when rung.
 */

export const GROUND = 1800;
export const CHASM = { l: 4500, r: 5100 };
export const POST = { x: 5650 };
export const GATE = { x: 2300 };
export const HOUSE = { x: -3200, w: 1500, porchX: -2980, blueWindow: { x: -2140, y: GROUND - 760 } };
export const WAIT = { x: 900, y: 260, w: 900, h: 520 };

const sin = (f: number, p: number, ph = 0) => Math.sin((f / p) * Math.PI * 2 + ph);

export type ArenaState = {
	/** 0..1 bell ringing amount. */
	bell?: number;
	/** 0..1 homework lock on the gate. */
	gateLocked?: number;
	/** 0..1 the giant bridge (too big). */
	bridge?: number;
	/** 0..1 Ayah's virtual house visible (fades out in the reset). */
	house?: number;
	/** 0..1 waiting room visible. */
	waiting?: number;
	/** Admin rules active (uniform banner, red sky tint for emergency). */
	emergency?: number;
	/** 0..1 the reset post glow. */
	postGlow?: number;
	/** 0..1 reset button pressed. */
	resetPress?: number;
	/** Show the "SEKOLAH" banner on the obby (admin rules active). */
	schoolMode?: number;
};

export const Arena = (st: ArenaState) => {
	const f = useCurrentFrame();
	const { bell = 0, gateLocked = 0, bridge = 0, house = 1, waiting = 0, emergency = 0, postGlow = 1, resetPress = 0, schoolMode = 1 } = st;
	const drift = (x0: number, sp: number) => ((((x0 + f * sp) % 16000) + 16000) % 16000) - 3500;
	const swing = bell * sin(f, 10) * 22;
	return (
		<Svg4K>
			{/* Sky */}
			<rect x={-4000} y={-3000} width={20000} height={GROUND + 3000} fill="#79C6FF" />
			<rect x={-4000} y={GROUND - 900} width={20000} height={900} fill="#A9DBFF" />
			{emergency > 0 ? <rect x={-4000} y={-3000} width={20000} height={GROUND + 3000} fill="#E63946" opacity={0.18 * emergency} /> : null}
			{[0, 2600, 5400, 8300, 11000].map((x0, i) => (
				<g key={i} transform={`translate(${drift(x0, 1.2 + i * 0.2)} ${260 + (i % 3) * 140}) scale(2.2)`}>
					<Cloud x={0} y={0} s={1} />
				</g>
			))}
			{/* Distant blocky hills */}
			<path d={`M-4000 ${GROUND - 260} h1600 v-160 h1400 v120 h1700 v-220 h2000 v160 h1800 v-120 h2200 v200 h2000 V${GROUND} H-4000 Z`} fill="#8FD07A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />

			{/* School building + bell tower */}
			<g>
				<rect x={-400} y={GROUND - 900} width={2100} height={900} fill="#F6E3C0" stroke={INK} strokeWidth={12} />
				<path d={`M-460 ${GROUND - 900} L650 ${GROUND - 1240} L1760 ${GROUND - 900} Z`} fill="#D7343F" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
				{[-260, 120, 1000, 1380].map((wx) => (
					<rect key={wx} x={wx} y={GROUND - 720} width={240} height={220} fill="#BFE6F7" stroke={INK} strokeWidth={10} />
				))}
				<rect x={520} y={GROUND - 420} width={260} height={420} fill="#8A5A3A" stroke={INK} strokeWidth={12} />
				<rect x={500} y={GROUND - 1700} width={300} height={500} fill="#F6E3C0" stroke={INK} strokeWidth={12} />
				<path d={`M470 ${GROUND - 1700} L650 ${GROUND - 1880} L830 ${GROUND - 1700} Z`} fill="#D7343F" stroke={INK} strokeWidth={12} />
				<g transform={`translate(650 ${GROUND - 1640}) rotate(${swing})`}>
					<line x1={0} y1={0} x2={0} y2={60} stroke={INK} strokeWidth={10} />
					<path d="M-90 190 Q-80 60 0 60 Q80 60 90 190 Z" fill="#FFD43B" stroke={INK} strokeWidth={12} />
					<circle cx={0} cy={200} r={22} fill="#B07A50" stroke={INK} strokeWidth={8} />
				</g>
				{bell > 0
					? [-1, 1].map((sd) => (
							<path key={sd} d={`M${650 + sd * 150} ${GROUND - 1560} q${sd * 40} 40 0 80 M${650 + sd * 200} ${GROUND - 1600} q${sd * 60} 70 0 160`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" opacity={bell * (0.5 + 0.5 * Math.abs(sin(f, 8)))} />
						))
					: null}
				<circle cx={650} cy={GROUND - 1090} r={90} fill="#FFFFFF" stroke={INK} strokeWidth={12} />
				<line x1={650} y1={GROUND - 1090} x2={650} y2={GROUND - 1150} stroke={INK} strokeWidth={10} strokeLinecap="round" />
				<line x1={650} y1={GROUND - 1090} x2={700} y2={GROUND - 1070} stroke={INK} strokeWidth={10} strokeLinecap="round" />
				{schoolMode > 0 ? (
					<g opacity={schoolMode}>
						<rect x={140} y={GROUND - 880} width={1020} height={130} rx={24} fill="#2F4FC0" stroke={INK} strokeWidth={12} />
						<text x={650} y={GROUND - 790} textAnchor="middle" fontFamily='"Lilita One", "Fredoka", sans-serif' fontSize={92} fill="#FFFFFF">
							SEKOLAH SERVER
						</text>
					</g>
				) : null}
			</g>

			<WaitingRoom x={WAIT.x} y={WAIT.y} w={WAIT.w} h={WAIT.h} show={waiting} />

			{/* Ground (with the chasm) */}
			<rect x={-4000} y={GROUND} width={CHASM.l + 4000} height={1400} fill="#5FBF4A" />
			<rect x={CHASM.r} y={GROUND} width={16000 - CHASM.r} height={1400} fill="#5FBF4A" />
			<rect x={CHASM.l} y={GROUND} width={CHASM.r - CHASM.l} height={1400} fill="#1E1A26" />
			<path d={`M${CHASM.l} ${GROUND} L${CHASM.l + 60} ${GROUND + 1400} L${CHASM.r - 60} ${GROUND + 1400} L${CHASM.r} ${GROUND} Z`} fill="#2B2238" />
			<line x1={-4000} y1={GROUND} x2={CHASM.l} y2={GROUND} stroke={INK} strokeWidth={12} />
			<line x1={CHASM.r} y1={GROUND} x2={16000} y2={GROUND} stroke={INK} strokeWidth={12} />
			<line x1={CHASM.l} y1={GROUND} x2={CHASM.l} y2={GROUND + 1400} stroke={INK} strokeWidth={12} />
			<line x1={CHASM.r} y1={GROUND} x2={CHASM.r} y2={GROUND + 1400} stroke={INK} strokeWidth={12} />
			{Array.from({ length: 40 }, (_, i) => (
				<line key={i} x1={-4000 + i * 500} y1={GROUND + 120} x2={-4000 + i * 500 + 200} y2={GROUND + 1400} stroke="#54AD40" strokeWidth={8} opacity={i * 500 - 4000 > CHASM.l - 100 && i * 500 - 4000 < CHASM.r ? 0 : 1} />
			))}

			{/* Obby blocks */}
			{[
				[2700, 160, '#FF4B5C'],
				[3000, 240, '#FFD43B'],
				[3300, 320, '#2865E8'],
				[3650, 240, '#9A8DF0'],
				[3950, 160, '#3FBF4F'],
			].map(([bx, bh, c], i) => (
				<rect key={i} x={Number(bx)} y={GROUND - Number(bh)} width={220} height={Number(bh)} fill={String(c)} stroke={INK} strokeWidth={10} />
			))}
			{/* Flag at the chasm */}
			<g transform={`translate(${CHASM.l - 120} ${GROUND})`}>
				<rect x={-8} y={-520} width={16} height={520} fill="#DCE3EC" stroke={INK} strokeWidth={6} />
				<path d={`M8 -510 Q70 ${-530 + sin(f, 24) * 16} 150 -500 L150 -420 Q70 ${-450 + sin(f, 24) * 16} 8 -430 Z`} fill="#FF4B5C" stroke={INK} strokeWidth={6} />
			</g>

			<Gate x={GATE.x} y={GROUND} locked={gateLocked} />
			<ResetPost x={POST.x} y={GROUND} glow={postGlow} pressed={resetPress} t={f} />

			{/* Ayah's virtual house: simple, not a mansion */}
			{house > 0 ? (
				<g opacity={house} transform={`translate(${HOUSE.x} ${GROUND})`}>
					<rect x={0} y={-820} width={HOUSE.w} height={820} fill="#FFF3D6" stroke={INK} strokeWidth={12} />
					<path d={`M-80 -820 L${HOUSE.w / 2} -1180 L${HOUSE.w + 80} -820 Z`} fill="#7A4B2E" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
					{/* Porch (teras) with a chair and the newspaper */}
					<rect x={-120} y={-80} width={680} height={80} fill="#C98A4B" stroke={INK} strokeWidth={10} />
					<rect x={-120} y={-420} width={40} height={340} fill="#C98A4B" stroke={INK} strokeWidth={8} />
					<rect x={500} y={-420} width={40} height={340} fill="#C98A4B" stroke={INK} strokeWidth={8} />
					<rect x={-140} y={-450} width={720} height={40} fill="#B07A50" stroke={INK} strokeWidth={8} />
					<g transform="translate(220 -80)">
						<rect x={-90} y={-160} width={180} height={30} fill="#8A5A3A" stroke={INK} strokeWidth={7} />
						<rect x={-90} y={-300} width={30} height={300} fill="#8A5A3A" stroke={INK} strokeWidth={7} />
						<rect x={60} y={-130} width={30} height={130} fill="#8A5A3A" stroke={INK} strokeWidth={7} />
						<rect x={-90} y={-130} width={30} height={130} fill="#8A5A3A" stroke={INK} strokeWidth={7} />
					</g>
					<Newspaper x={220} y={-260} s={0.9} />
					<rect x={620} y={-460} width={220} height={460} fill="#8A5A3A" stroke={INK} strokeWidth={10} />
					<circle cx={810} cy={-230} r={14} fill="#FFD43B" />
					{/* Two rooms: Ayah's window and Rexlox's BLUE window */}
					<rect x={900} y={-700} width={220} height={200} fill="#FFE9A8" stroke={INK} strokeWidth={10} />
					<rect x={HOUSE.blueWindow.x - HOUSE.x - 110} y={-760} width={240} height={240} fill="#4C9BFF" stroke={INK} strokeWidth={12} />
					<line x1={HOUSE.blueWindow.x - HOUSE.x + 10} y1={-760} x2={HOUSE.blueWindow.x - HOUSE.x + 10} y2={-520} stroke={INK} strokeWidth={8} />
					<line x1={HOUSE.blueWindow.x - HOUSE.x - 110} y1={-640} x2={HOUSE.blueWindow.x - HOUSE.x + 130} y2={-640} stroke={INK} strokeWidth={8} />
					<rect x={HOUSE.blueWindow.x - HOUSE.x - 130} y={-530} width={280} height={30} rx={8} fill="#2865E8" stroke={INK} strokeWidth={8} />
					<text x={HOUSE.w / 2} y={-860} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={54} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">
						RUMAH AYAH
					</text>
				</g>
			) : null}

			<GiantBridge x={CHASM.l - 1500} y={GROUND} grow={bridge} />
		</Svg4K>
	);
};
