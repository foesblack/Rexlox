import * as THREE from 'three';
import { mat, rbox } from './Rig3D';
import { Cloud3D, Gate3D, GiantBridge3D, House3D, ResetPost3D, School3D, Sign, Tree3D, WaitingRoom3D } from './props3d';
import { ContactShadow } from './Stage3D';

const INK3 = '#0F121C';

/**
 * The two 3D sets. ONE fixed geography for the whole film so the chasm,
 * table, house, broom and reset post stay consistent across shots:
 *
 * ARENA (x → east, z → toward the usual camera side; ground y = 0)
 *   house (-22, -3) · school (-6, -12) · spawn field x -3…6 · gate x 8 ·
 *   obby blocks x 11…17 · CHASM x 19…22 · reset post (25.5, 0) ·
 *   waiting room floating at (2, 6.5, -7).
 * HOME: back wall z = -4, sofa centred at x 0 (seat y 0.62), kitchen doorway x 6…8.
 */

const LAMP_DAY = new THREE.MeshStandardMaterial({ color: '#FFE9A8', emissive: '#FFD27A', emissiveIntensity: 0.4 });
const LAMP_ON = new THREE.MeshStandardMaterial({ color: '#FFE9A8', emissive: '#FFD27A', emissiveIntensity: 0.9 });

export const A = {
	house: { x: -22, z: -3 },
	school: { x: -6, z: -12 },
	gateX: 8,
	chasm: { l: 19, r: 22 },
	post: { x: 25.5, z: 0 },
	waiting: { x: 2, y: 6.5, z: -7 },
	bridge: { x: 28.3, z: 0 },
} as const;

export const HOME = { seatY: 0.62, sofaZ: -2.6, kitchen: { x: 7, z: -4.6 } } as const;

export type ArenaState = {
	bell?: number;
	gateLocked?: number;
	bridge?: number;
	house?: number;
	houseBlueGlow?: number;
	waiting?: number;
	schoolMode?: number;
	postGlow?: number;
	postPress?: number;
	/** 0..1 red accent on the sky (emergency mode). */
	emergency?: number;
};

const OBBY: [number, number, number, number, string][] = [
	// x, z, w, h, color
	[11.2, -1.6, 1.2, 0.7, '#FF4B5C'],
	[12.8, 1.4, 1.2, 1.1, '#FFD43B'],
	[14.3, -2.4, 1.2, 1.5, '#2865E8'],
	[16.0, 2.2, 1.2, 1.1, '#9A8DF0'],
	[17.3, -1.2, 1.0, 0.7, '#3FBF4F'],
];

export const Arena3D = ({ f, st }: { f: number; st: ArenaState }) => {
	const { bell = 0, gateLocked = 0, bridge = 0, house = 1, houseBlueGlow = 0, waiting = 0, schoolMode = 1, postGlow = 1, postPress = 0 } = st;
	const drift = (x0: number, sp: number) => ((((x0 + f * sp) % 160) + 160) % 160) - 70;
	return (
		<group>
			{/* ground with the chasm (a real gap) */}
			<mesh receiveShadow position={[(A.chasm.l - 80) / 2, -3, 0]} geometry={rbox(80 + A.chasm.l, 6, 120, 0.02)} material={mat('#5FBF4A', 0.95)} />
			<mesh receiveShadow position={[(A.chasm.r + 80) / 2, -3, 0]} geometry={rbox(80 - A.chasm.r, 6, 120, 0.02)} material={mat('#5FBF4A', 0.95)} />
			<mesh position={[(A.chasm.l + A.chasm.r) / 2, -6.2, 0]} geometry={rbox(A.chasm.r - A.chasm.l + 0.2, 0.4, 120, 0.01)} material={mat('#2B2238', 1)} />
			{/* edge trim of the chasm */}
			{[A.chasm.l - 0.15, A.chasm.r + 0.15].map((x) => (
				<mesh key={x} receiveShadow castShadow position={[x, -0.05, 0]} geometry={rbox(0.3, 0.2, 120, 0.02)} material={mat('#E9C46A', 0.8)} />
			))}
			{/* checker path (blue / yellow tiles) from spawn to the chasm */}
			{Array.from({ length: 22 }, (_, i) =>
				[-1, 0, 1].map((r) => (
					<mesh key={`${i}-${r}`} receiveShadow position={[-3 + i * 1.0 + 0.5, 0.012, r * 1.0]} rotation={[-Math.PI / 2, 0, 0]}>
						<planeGeometry args={[0.98, 0.98]} />
						<meshStandardMaterial color={(i + r) % 2 ? '#3B6FE0' : '#FFD43B'} roughness={0.8} />
					</mesh>
				)),
			)}
			{/* distant hills + trees */}
			{[
				[-40, -45, 30, 8],
				[-5, -50, 40, 11],
				[35, -46, 34, 9],
				[70, -52, 40, 12],
			].map(([x, z, w, h]) => (
				<mesh key={x} position={[x, h / 2 - 1, z]} geometry={rbox(w, h, 10, 1.2)} material={mat('#7CC765', 1)} />
			))}
			{[
				[-30, -10],
				[-14, -18],
				[3, -20],
				[12, -14],
				[30, -12],
				[-34, 4],
				[33, 6],
			].map(([x, z], i) => (
				<Tree3D key={i} pos={[x, 0, z]} s={1 + (i % 3) * 0.2} />
			))}
			{/* sky clouds drifting */}
			{[0, 37, 71, 104, 133].map((x0, i) => (
				<Cloud3D key={i} pos={[drift(x0, 0.03 + i * 0.006), 16 + (i % 3) * 3, -38 - (i % 2) * 10]} s={1.6} />
			))}
			<School3D pos={[A.school.x, 0, A.school.z]} bell={bell * f * 0.1} banner={schoolMode} />
			<Gate3D pos={[A.gateX, 0, 0]} locked={gateLocked} />
			{OBBY.map(([x, z, w, h, c]) => (
				<mesh key={x} castShadow receiveShadow position={[x, h / 2, z]} geometry={rbox(w, h, w, 0.05)} material={mat(c, 0.7)} />
			))}
			{/* flag at the near edge of the chasm */}
			<group position={[A.chasm.l - 0.8, 0, -3.5]}>
				<mesh castShadow geometry={rbox(0.1, 3.2, 0.1, 0.01)} material={mat('#DCE3EC')} position={[0, 1.6, 0]} />
				<mesh castShadow geometry={rbox(0.8, 0.5, 0.04, 0.01)} material={mat('#E63946')} position={[0.42, 2.9, 0]} rotation={[0, Math.sin(f / 12) * 0.25, 0]} />
			</group>
			<ResetPost3D pos={[A.post.x, 0, A.post.z]} glow={postGlow} press={postPress} t={f} />
			<House3D pos={[A.house.x, 0, A.house.z]} show={house} glowBlue={houseBlueGlow} />
			<WaitingRoom3D pos={[A.waiting.x, A.waiting.y, A.waiting.z]} show={waiting} />
			<GiantBridge3D pos={[A.bridge.x, 0, A.bridge.z]} grow={bridge} />
			<ArenaDecor f={f} />
			<SchoolGrounds3D f={f} />
		</group>
	);
};

/**
 * Background dressing for the arena (revision 22 Nov 2026): the first render's
 * wide shots were mostly empty grass. Fences, bushes, flower patches, lamp
 * posts and a row of distant block houses give every frame depth layers
 * (foreground path · mid fences/bushes · far houses/hills). Everything stays
 * behind z ≈ −6 or far to the sides, away from the action lane (z −3…3) and
 * the chasm (x 19…22), so no geography changes.
 */
const DECOR_HOUSES: [number, number, string, string][] = [
	[-44, -34, '#FF8A65', '#D7343F'],
	[-30, -38, '#9ED8FF', '#2F4FC0'],
	[12, -36, '#FFD43B', '#E0A800'],
	[26, -40, '#C9B8FF', '#6A5BC8'],
	[42, -34, '#8FE3A8', '#2E8B57'],
	[58, -38, '#FFB3C7', '#D7343F'],
];
const BUSHES: [number, number, number][] = [
	[-12, -7, 1.1], [-9, -8, 0.8], [-1, -7.5, 1.0], [4, -8, 1.2], [9.5, -7.4, 0.9], [14, -8.2, 1.1], [24, -7.2, 1.0], [29, -8, 1.3],
	[-16, 6, 1.2], [-14, 8, 0.9], [30, 6.5, 1.1], [34, 8, 0.9],
];
const FLOWERS: [number, number][] = [
	[-8, -6.2], [-4.5, -6.5], [2, -6.1], [6.5, -6.4], [12, -6.3], [16.5, -6.2], [24.5, -6.4], [28, -6.2],
];
const FLOWER_COLORS = ['#FF4B5C', '#FFD43B', '#FF8AC4', '#FFFFFF', '#9A8DF0'];

const Fence = ({ x0, x1, z }: { x0: number; x1: number; z: number }) => {
	const n = Math.max(1, Math.round((x1 - x0) / 1.2));
	return (
		<group>
			{Array.from({ length: n + 1 }, (_, i) => (
				<mesh key={i} castShadow position={[x0 + ((x1 - x0) * i) / n, 0.45, z]} geometry={rbox(0.16, 0.9, 0.16, 0.02)} material={mat('#FFFFFF', 0.6)} />
			))}
			{[0.35, 0.7].map((y) => (
				<mesh key={y} castShadow position={[(x0 + x1) / 2, y, z]} geometry={rbox(x1 - x0, 0.1, 0.08, 0.01)} material={mat('#F4F1EA', 0.6)} />
			))}
		</group>
	);
};

export const ArenaDecor = ({ f }: { f: number }) => (
	<group>
		{/* fences behind the action lane (gap over the chasm, a gate onto the school walk at x −7.6…−4.4) */}
		<Fence x0={-14} x1={-7.6} z={-6.6} />
		<Fence x0={-4.4} x1={18} z={-6.6} />
		{[-7.6, -4.4].map((x) => (
			<group key={x} position={[x, 0, -6.6]}>
				<mesh castShadow receiveShadow geometry={rbox(0.36, 1.4, 0.36, 0.04)} material={mat('#F4F1EA', 0.6)} position={[0, 0.7, 0]} />
				<mesh castShadow geometry={rbox(0.46, 0.14, 0.46, 0.03)} material={mat('#E9C46A', 0.6)} position={[0, 1.46, 0]} />
			</group>
		))}
		<Fence x0={23} x1={36} z={-6.6} />
		{BUSHES.map(([x, z, k], i) => (
			<group key={i} position={[x, 0, z]} scale={k}>
				<mesh castShadow receiveShadow geometry={rbox(1.4, 0.9, 1.1, 0.25)} material={mat('#3FA046', 0.95)} position={[0, 0.45, 0]} />
				<mesh castShadow geometry={rbox(0.9, 0.7, 0.9, 0.25)} material={mat('#56C25A', 0.95)} position={[0.45, 0.75, 0.1]} />
			</group>
		))}
		{FLOWERS.map(([x, z], i) => (
			<group key={i} position={[x, 0, z]}>
				{[0, 1, 2, 3].map((j) => (
					<group key={j} position={[(j - 1.5) * 0.35, 0, ((j * 7) % 3) * 0.2 - 0.2]} rotation={[0, 0, Math.sin(f / 30 + i + j) * 0.08]}>
						<mesh geometry={rbox(0.05, 0.4, 0.05, 0.01)} material={mat('#3B8A2C')} position={[0, 0.2, 0]} />
						<mesh geometry={rbox(0.2, 0.14, 0.2, 0.05)} material={mat(FLOWER_COLORS[(i + j) % FLOWER_COLORS.length], 0.6)} position={[0, 0.45, 0]} />
					</group>
				))}
			</group>
		))}
		{/* lamp posts along the path */}
		{[-6, 4, 14, 30].map((x) => (
			<group key={x} position={[x, 0, -4.6]}>
				<mesh castShadow geometry={rbox(0.14, 3.4, 0.14, 0.02)} material={mat('#4C5566')} position={[0, 1.7, 0]} />
				<mesh geometry={rbox(0.5, 0.4, 0.5, 0.08)} material={LAMP_DAY} position={[0, 3.5, 0]} />
			</group>
		))}
		{/* distant block houses (behind the hills' foot, in the haze) */}
		{DECOR_HOUSES.map(([x, z, wall, roof], i) => (
			<group key={i} position={[x, 0, z]}>
				<mesh castShadow receiveShadow geometry={rbox(6, 4, 5, 0.06)} material={mat(wall, 0.85)} position={[0, 2, 0]} />
				<mesh castShadow geometry={rbox(6.8, 0.8, 5.8, 0.1)} material={mat(roof, 0.8)} position={[0, 4.4, 0]} />
				{[-1.6, 1.6].map((wx) => (
					<mesh key={wx} geometry={rbox(1.1, 1.0, 0.05, 0.02)} material={mat('#BFE6FF', 0.3)} position={[wx, 2.4, 2.53]} />
				))}
			</group>
		))}
	</group>
);

/* ---------------- HOME ---------------- */

const Portrait = ({ pos, w, h, frame }: { pos: [number, number, number]; w: number; h: number; frame: string }) => (
	<group position={pos}>
		<mesh geometry={rbox(w, h, 0.08, 0.02)} material={mat(frame)} />
		<mesh position={[0, 0, 0.045]} geometry={rbox(w * 0.82, h * 0.78, 0.01, 0.005)} material={mat('#9ED8FF')} />
		{[-0.18, 0.18].map((x, i) => (
			<group key={x} position={[x * w, -0.05 * h, 0.06]}>
				<mesh geometry={rbox(0.16 * w, 0.16 * w, 0.02, 0.01)} material={mat('#F8D038')} position={[0, 0.1 * h, 0]} />
				<mesh geometry={rbox(0.2 * w, 0.16 * w, 0.02, 0.01)} material={mat(i ? '#18A04E' : '#2865E8')} position={[0, -0.08 * h, 0]} />
			</group>
		))}
	</group>
);

export const Home3D = ({ f, evening = false }: { f: number; evening?: boolean }) => {
	const sway = Math.sin(f / 40) * 0.06;
	return (
		<group>
			{/* floor + rug */}
			<mesh receiveShadow position={[1, -0.1, 1]} geometry={rbox(22, 0.2, 14, 0.01)} material={mat('#C98A55', 0.85)} />
			{Array.from({ length: 11 }, (_, i) => (
				<mesh key={i} position={[-9.5 + i * 2, 0.002, 1]} rotation={[-Math.PI / 2, 0, 0]}>
					<planeGeometry args={[0.03, 14]} />
					<meshBasicMaterial color="#A86D3E" />
				</mesh>
			))}
			<mesh receiveShadow position={[0, 0.01, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
				<planeGeometry args={[6.5, 3.6]} />
				<meshStandardMaterial color="#7CC7B8" roughness={0.95} />
			</mesh>
			{/* back wall with wainscot, window, kitchen doorway */}
			<mesh receiveShadow position={[-3.5, 3, -4.1]} geometry={rbox(13, 6, 0.2, 0.01)} material={mat('#FBE7C1', 0.95)} />
			<mesh receiveShadow position={[9.6, 3, -4.1]} geometry={rbox(3.2, 6, 0.2, 0.01)} material={mat('#FBE7C1', 0.95)} />
			<mesh receiveShadow position={[7, 5.2, -4.1]} geometry={rbox(2.2, 1.6, 0.2, 0.01)} material={mat('#FBE7C1', 0.95)} />
			<mesh position={[-3.5, 0.9, -3.98]} geometry={rbox(13, 1.8, 0.06, 0.01)} material={mat('#7CC7B8', 0.9)} />
			<mesh position={[9.6, 0.9, -3.98]} geometry={rbox(3.2, 1.8, 0.06, 0.01)} material={mat('#7CC7B8', 0.9)} />
			{/* left wall */}
			<mesh receiveShadow position={[-10, 3, 1]} geometry={rbox(0.2, 6, 10.4, 0.01)} material={mat('#F7DDB0', 0.95)} />
			{/* window: frame, sky with a drifting cloud */}
			<group position={[0.6, 3.1, -3.95]}>
				<mesh position={[0, 0, -0.05]}>
					<planeGeometry args={[3.2, 2.4]} />
					<meshBasicMaterial color={evening ? '#FFB36B' : '#9ED8FF'} toneMapped={false} />
				</mesh>
				<mesh position={[-1.6 + ((f * 0.004) % 3.6), 0.4, -0.04]} geometry={rbox(0.9, 0.35, 0.01, 0.1)} material={mat('#FFFFFF')} />
				<mesh position={[0, -0.95, -0.03]}>
					<planeGeometry args={[3.2, 0.5]} />
					<meshBasicMaterial color="#7CCB5B" toneMapped={false} />
				</mesh>
				<mesh geometry={rbox(3.4, 0.14, 0.14, 0.02)} material={mat('#8A5A3A')} position={[0, 1.25, 0.05]} />
				<mesh geometry={rbox(3.4, 0.14, 0.14, 0.02)} material={mat('#8A5A3A')} position={[0, -1.25, 0.05]} />
				<mesh geometry={rbox(0.1, 2.5, 0.1, 0.02)} material={mat('#8A5A3A')} position={[0, 0, 0.05]} />
				{/* curtains (sway) */}
				<mesh castShadow geometry={rbox(0.8, 2.9, 0.1, 0.04)} material={mat('#F07B6A')} position={[-1.95, -0.1, 0.18]} rotation={[0, 0, sway]} />
				<mesh castShadow geometry={rbox(0.8, 2.9, 0.1, 0.04)} material={mat('#F07B6A')} position={[1.95, -0.1, 0.18]} rotation={[0, 0, -sway]} />
			</group>
			<Portrait pos={[-6.5, 3.4, -3.95]} w={1.8} h={1.3} frame="#C98A4B" />
			<Portrait pos={[-4.4, 3.6, -3.95]} w={1.1} h={1.2} frame="#E06A55" />
			{/* clock (second hand turns) */}
			<group position={[3.3, 3.9, -3.95]}>
				<mesh rotation={[Math.PI / 2, 0, 0]} material={mat('#FFFFFF')}>
					<cylinderGeometry args={[0.45, 0.45, 0.08, 32]} />
				</mesh>
				<mesh position={[0, 0, 0.05]} rotation={[0, 0, -(f / 30) * (Math.PI / 30)]}>
					<boxGeometry args={[0.03, 0.38, 0.01]} />
					<meshBasicMaterial color="#E63946" />
				</mesh>
				<mesh position={[0.1, 0.06, 0.05]} rotation={[0, 0, -0.9]}>
					<boxGeometry args={[0.05, 0.28, 0.01]} />
					<meshBasicMaterial color="#0F121C" />
				</mesh>
			</group>
			{/* kitchen behind the doorway: counter, shelf, pot */}
			<mesh receiveShadow position={[7, 3, -6.6]} geometry={rbox(4, 6, 0.2, 0.01)} material={mat('#FFF3D6')} />
			<mesh castShadow receiveShadow position={[7, 0.55, -6.0]} geometry={rbox(3.6, 1.1, 1, 0.04)} material={mat('#B07A50')} />
			<mesh castShadow position={[6.3, 1.3, -6.0]} material={mat('#D7343F', 0.5)}>
				<cylinderGeometry args={[0.28, 0.25, 0.4, 20]} />
			</mesh>
			<mesh castShadow position={[7.6, 2.4, -6.35]} geometry={rbox(2, 0.12, 0.4, 0.02)} material={mat('#8A5A3A')} />
			<mesh castShadow position={[7.3, 2.65, -6.35]} geometry={rbox(0.4, 0.4, 0.3, 0.04)} material={mat('#7FDCD6')} />
			{/* sofa */}
			<group position={[0, 0, HOME.sofaZ]}>
				<mesh castShadow receiveShadow position={[0, 0.31, 0.15]} geometry={rbox(5.6, 0.62, 1.5, 0.12)} material={mat('#7B6CD9', 0.9)} />
				<mesh castShadow receiveShadow position={[0, 1.15, -0.55]} geometry={rbox(5.6, 1.4, 0.45, 0.15)} material={mat('#7B6CD9', 0.9)} />
				{[-2.95, 2.95].map((x) => (
					<mesh key={x} castShadow receiveShadow position={[x, 0.75, 0.05]} geometry={rbox(0.4, 1.0, 1.6, 0.12)} material={mat('#6A5BC8', 0.9)} />
				))}
				{[-1.4, 1.4].map((x) => (
					<mesh key={x} castShadow position={[x, 0.68, 0.2]} geometry={rbox(2.6, 0.14, 1.3, 0.06)} material={mat('#9A8DF0', 0.9)} />
				))}
			</group>
			{/* coffee table */}
			<mesh castShadow receiveShadow position={[0, 0.5, 0.2]} geometry={rbox(2.4, 0.12, 1.0, 0.04)} material={mat('#B07A50')} />
			{[-1, 1].map((x) => (
				<mesh key={x} castShadow position={[x, 0.22, 0.2]} geometry={rbox(0.12, 0.45, 0.8, 0.02)} material={mat('#8A5A3A')} />
			))}
			{/* lamp */}
			<group position={[-3.6, 0, -3.2]}>
				<mesh castShadow geometry={rbox(0.12, 2.4, 0.12, 0.02)} material={mat('#4C5566')} position={[0, 1.2, 0]} />
				<mesh position={[0, 2.6, 0]} material={evening ? LAMP_ON : LAMP_DAY}>
					<cylinderGeometry args={[0.25, 0.45, 0.5, 20]} />
				</mesh>
			</group>
		</group>
	);
};

/* ---------------- S01 school grounds (production revision, 23 Nov 2026) ---------------- */

/**
 * Dressing that turns the empty field in front of the school into a place, without changing the
 * geography: a stone walk from the field to the school door through the fence gate (where the
 * players go with their books in S01 h), curbs that give the grass a real edge, and a few school
 * props that belong there (flagpole, notice board "PR DULU, BARU MAIN", bench, bike rack). Trees
 * are placed on purpose: large ones frame the school's flanks, smaller ones recede behind it.
 * Every prop drops a soft contact shadow.
 */
const WALK: [number, number][] = [
	[-6, -9.15],
	[-6, -7.3],
	[-4.7, -5.5],
	[-2.7, -3.4],
	[-1.7, -1.6],
];
export const SCHOOL_WALK = WALK;

const Seg = ({ a, b, w, y, h, color, inset = 0 }: { a: [number, number]; b: [number, number]; w: number; y: number; h: number; color: string; inset?: number }) => {
	const dx = b[0] - a[0];
	const dz = b[1] - a[1];
	const len = Math.hypot(dx, dz) + inset;
	return <mesh receiveShadow castShadow={h > 0.04} position={[(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2]} rotation={[0, Math.atan2(dx, dz), 0]} geometry={rbox(w, h, len, 0.01)} material={mat(color, 0.9)} />;
};

export const SchoolGrounds3D = ({ f }: { f: number }) => {
	const off = (a: [number, number], b: [number, number], d: number): [[number, number], [number, number]] => {
		const dx = b[0] - a[0];
		const dz = b[1] - a[1];
		const l = Math.hypot(dx, dz) || 1;
		const nx = dz / l;
		const nz = -dx / l;
		return [
			[a[0] + nx * d, a[1] + nz * d],
			[b[0] + nx * d, b[1] + nz * d],
		];
	};
	return (
		<group>
			{/* walk: pale stone slab with a joint every metre, curbs on both sides */}
			{WALK.slice(0, -1).map((a, i) => {
				const b = WALK[i + 1];
				const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
				const n = Math.max(1, Math.round(len));
				return (
					<group key={i}>
						<Seg a={a} b={b} w={1.7} y={0.02} h={0.04} color="#E6D9BF" inset={0.3} />
						{Array.from({ length: n - 1 }, (_, j) => {
							const t = (j + 1) / n;
							const p: [number, number] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
							const q: [number, number] = [p[0] + (b[0] - a[0]) * 0.02, p[1] + (b[1] - a[1]) * 0.02];
							return <Seg key={j} a={p} b={q} w={1.66} y={0.043} h={0.004} color="#CDBF9F" />;
						})}
						{[-0.92, 0.92].map((d) => {
							const [p, q] = off(a, b, d);
							return <Seg key={d} a={p} b={q} w={0.16} y={0.04} h={0.08} color="#B9AB8C" inset={0.2} />;
						})}
					</group>
				);
			})}
			{/* curbs: the grass meets the checker field at a real edge */}
			{[-1.56, 1.56].map((z) => (
				<mesh key={z} receiveShadow castShadow position={[8, 0.03, z]} geometry={rbox(22.2, 0.06, 0.14, 0.01)} material={mat('#E8E2D0', 0.85)} />
			))}
			<mesh receiveShadow castShadow position={[-3.06, 0.03, 0]} geometry={rbox(0.14, 0.06, 3.26, 0.01)} material={mat('#E8E2D0', 0.85)} />
			{/* flagpole by the school, flag in the wind */}
			<group position={[-9.3, 0, -8.1]}>
				<mesh castShadow receiveShadow geometry={rbox(0.7, 0.25, 0.7, 0.04)} material={mat('#CFC6B8', 0.9)} position={[0, 0.12, 0]} />
				<mesh castShadow geometry={rbox(0.12, 6.2, 0.12, 0.02)} material={mat('#DCE3EC', 0.4)} position={[0, 3.2, 0]} />
				<group position={[0.06, 5.8, 0]} rotation={[0, Math.sin(f / 14) * 0.2, 0]}>
					<mesh castShadow geometry={rbox(1.3, 0.42, 0.03, 0.01)} material={mat('#E63946', 0.7)} position={[0.66, 0.21, 0]} />
					<mesh castShadow geometry={rbox(1.3, 0.42, 0.03, 0.01)} material={mat('#FFFFFF', 0.7)} position={[0.66, -0.21, 0]} />
				</group>
				<ContactShadow pos={[0, 0.013, 0]} w={1.3} d={1.3} opacity={0.35} />
			</group>
			{/* notice board beside the walk: the new rule, readable in the wide shot */}
			<group position={[-3.15, 0, -7.7]} rotation={[0, -0.55, 0]}>
				{[-0.95, 0.95].map((x) => (
					<mesh key={x} castShadow geometry={rbox(0.14, 2.1, 0.14, 0.02)} material={mat('#8A5A3A')} position={[x, 1.05, 0]} />
				))}
				<Sign lines={['PENGUMUMAN', 'PR DULU, BARU MAIN']} w={2.1} h={1.0} pos={[0, 1.65, 0.08]} bg="#FFFDF2" fg="#2F4FC0" border={INK3} />
				<ContactShadow pos={[0, 0.013, 0]} w={2.5} d={0.8} opacity={0.32} />
			</group>
			{/* bench facing the walk */}
			<group position={[-8.3, 0, -5.0]} rotation={[0, 0.9, 0]}>
				<mesh castShadow receiveShadow geometry={rbox(1.9, 0.12, 0.6, 0.02)} material={mat('#B07A50', 0.8)} position={[0, 0.62, 0]} />
				<mesh castShadow geometry={rbox(1.9, 0.5, 0.1, 0.02)} material={mat('#B07A50', 0.8)} position={[0, 1.0, -0.26]} />
				{[-0.8, 0.8].map((x) => (
					<mesh key={x} castShadow geometry={rbox(0.12, 0.6, 0.5, 0.02)} material={mat('#4C5566')} position={[x, 0.3, 0]} />
				))}
				<ContactShadow pos={[0, 0.013, 0]} w={2.3} d={1.0} opacity={0.38} />
			</group>
			{/* bike rack at the school wall */}
			<group position={[-10.6, 0, -9.0]}>
				{[0, 1, 2, 3].map((i) => (
					<mesh key={i} castShadow geometry={rbox(0.08, 0.7, 0.6, 0.03)} material={mat('#4C5566', 0.5)} position={[i * 0.45, 0.35, 0]} />
				))}
				<mesh castShadow geometry={rbox(1.5, 0.06, 0.06, 0.01)} material={mat('#4C5566', 0.5)} position={[0.68, 0.66, 0]} />
				<ContactShadow pos={[0.68, 0.013, 0]} w={2.0} d={0.9} opacity={0.3} />
			</group>
			{/* directed trees: big ones frame the school's flanks, smaller ones recede behind it */}
			<Tree3D pos={[-14.2, 0, -9.4]} s={1.6} />
			<Tree3D pos={[2.4, 0, -10.6]} s={1.2} />
			<Tree3D pos={[6.4, 0, -13.8]} s={0.95} />
			<Tree3D pos={[10.2, 0, -16.2]} s={0.8} />
			<Tree3D pos={[-18.5, 0, -14.5]} s={1.1} />
			{[
				[-14.2, -9.4, 1.6],
				[2.4, -10.6, 1.2],
				[6.4, -13.8, 0.95],
			].map(([x, z, k]) => (
				<ContactShadow key={x} pos={[x, 0.013, z]} w={3.2 * k} d={3.2 * k} opacity={0.3} />
			))}
		</group>
	);
};
