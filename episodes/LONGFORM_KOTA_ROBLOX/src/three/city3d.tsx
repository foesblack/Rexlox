import { mat, rbox } from './Rig3D';
import { Box, Cyl, glow, Sign } from './props3d';
import { aabb, type OBB } from './kinematics';
import type { Vec3 } from './performer';

/**
 * City kit of LONGFORM_KOTA_ROBLOX (matte blocks, Roblox scale, original designs).
 * Every prop is a pure function of its props (frame-driven state comes from the scene).
 */

const INK = '#0F121C';
const hash = (i: number, k = 1) => {
	const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
	return v - Math.floor(v);
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Switch colours (fixed for the whole film): A red, B blue, C green. */
export const SWITCH_C = { A: '#E5484D', B: '#3B6FE0', C: '#3FBF4F' } as const;
/** Spare-block yellow (planted S10, paid off S12). */
export const SPARE_C = '#FFC83D';

/* ---------------- ground pieces ---------------- */

export const Slab = ({ p, s, c, r = 0.02 }: { p: Vec3; s: Vec3; c: string; r?: number }) => <mesh receiveShadow castShadow position={p} geometry={rbox(s[0], s[1], s[2], r)} material={mat(c, 0.9)} />;
export const Plane = ({ x, z, w, d, c, y = 0.012 }: { x: number; z: number; w: number; d: number; c: string; y?: number }) => (
	<mesh receiveShadow position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]} material={mat(c, 0.88)}>
		<planeGeometry args={[w, d]} />
	</mesh>
);
/** Road along X with lane dashes; `w` across Z. */
export const Road = ({ x, z, len, w = 6, y = 0 }: { x: number; z: number; len: number; w?: number; y?: number }) => (
	<group position={[x, y, z]}>
		<Plane x={0} z={0} w={len} d={w} c="#4A4F5C" y={0.014} />
		{Array.from({ length: Math.floor(len / 3) }, (_, i) => (
			<Plane key={i} x={-len / 2 + 1.5 + i * 3} z={0} w={1.4} d={0.16} c="#F2F2E8" y={0.018} />
		))}
		<Plane x={0} z={-w / 2 + 0.12} w={len} d={0.12} c="#E8E2C8" y={0.018} />
		<Plane x={0} z={w / 2 - 0.12} w={len} d={0.12} c="#E8E2C8" y={0.018} />
	</group>
);

/* ---------------- buildings ---------------- */

const WIN_C = ['#9FD6FF', '#BFE6FF', '#FFE6A8', '#8EC4F0'];
/** Block building: body, window grid on the front (+Z) face, roof cap; `seed` varies the windows. */
export const Building = ({ p, w, h, d, c, roof = '#3A3F52', seed = 0, wins = true, rot = 0 }: { p: Vec3; w: number; h: number; d: number; c: string; roof?: string; seed?: number; wins?: boolean; rot?: number }) => {
	const cols = Math.max(1, Math.floor(w / 1.6));
	const rows = Math.max(1, Math.floor((h - 1) / 1.7));
	return (
		<group position={p} rotation={[0, rot, 0]}>
			<mesh castShadow receiveShadow position={[0, h / 2, 0]} geometry={rbox(w, h, d, 0.05)} material={mat(c, 0.85)} />
			<mesh castShadow position={[0, h + 0.12, 0]} geometry={rbox(w + 0.2, 0.24, d + 0.2, 0.04)} material={mat(roof, 0.8)} />
			{wins
				? Array.from({ length: rows }, (_, r) =>
						Array.from({ length: cols }, (_, k) => {
							const lit = hash(seed * 31 + r * 7 + k, 2) > 0.55;
							return (
								<mesh key={`${r}-${k}`} position={[-w / 2 + (w / cols) * (k + 0.5), 1.3 + r * 1.7, d / 2 + 0.02]} geometry={rbox(0.8, 0.95, 0.06, 0.02)} material={lit ? glow(WIN_C[(((r + k + seed) % 4) + 4) % 4], 0.35) : mat(WIN_C[(((r + k + seed) % 4) + 4) % 4], 0.3)} />
							);
						}),
					)
				: null}
		</group>
	);
};
export const buildingBox = (name: string, p: Vec3, w: number, h: number, d: number, rot = 0): OBB => aabb(name, p[0], p[1] + h / 2, p[2], w / 2, h / 2, d / 2, rot);

/** Far skyline (low cost: plain boxes, a few lit windows as strips). */
export const Skyline = ({ z = -46, x0 = -60, n = 18, step = 7, seed = 0, tint = '#7F8FB2' }: { z?: number; x0?: number; n?: number; step?: number; seed?: number; tint?: string }) => (
	<group>
		{Array.from({ length: n }, (_, i) => {
			const h = 8 + hash(i + seed, 3) * 22;
			const w = 4 + hash(i + seed, 4) * 3.5;
			const zz = z - hash(i + seed, 5) * 12;
			return (
				<group key={i} position={[x0 + i * step, 0, zz]}>
					<mesh position={[0, h / 2, 0]} geometry={rbox(w, h, 4, 0.1)} material={mat(i % 3 === 0 ? tint : i % 3 === 1 ? '#95A3C2' : '#6E7EA3', 1)} />
					{Array.from({ length: Math.floor(h / 3) }, (_, r) => (
						<mesh key={r} position={[0, 2 + r * 3, 2.02]} geometry={rbox(w * 0.7, 0.35, 0.04, 0.01)} material={mat('#C8D6EE', 0.6)} />
					))}
				</group>
			);
		})}
	</group>
);

/* ---------------- street furniture ---------------- */

export const Lamp = ({ p, on = 0.3, rot = 0 }: { p: Vec3; on?: number; rot?: number }) => (
	<group position={p} rotation={[0, rot, 0]}>
		<Box p={[0, 1.8, 0]} s={[0.16, 3.6, 0.16]} c="#3A4052" />
		<Box p={[0.35, 3.62, 0]} s={[0.8, 0.12, 0.16]} c="#3A4052" />
		<Box p={[0.66, 3.5, 0]} s={[0.4, 0.14, 0.3]} m={glow('#FFF0C0', on)} />
	</group>
);
/** Low fence along X (len), height ~0.8; `gapAt` leaves an opening. */
export const Fence = ({ p, len, rot = 0, c = '#E8E0CC', h = 0.8 }: { p: Vec3; len: number; rot?: number; c?: string; h?: number }) => (
	<group position={p} rotation={[0, rot, 0]}>
		{Array.from({ length: Math.floor(len / 0.5) + 1 }, (_, i) => (
			<Box key={i} p={[-len / 2 + i * 0.5, h / 2, 0]} s={[0.12, h, 0.12]} c={c} />
		))}
		<Box p={[0, h - 0.12, 0]} s={[len, 0.1, 0.1]} c={c} />
		<Box p={[0, h * 0.4, 0]} s={[len, 0.1, 0.1]} c={c} />
	</group>
);
export const Bench = ({ p, rot = 0 }: { p: Vec3; rot?: number }) => (
	<group position={p} rotation={[0, rot, 0]}>
		<Box p={[0, 0.45, 0]} s={[1.8, 0.1, 0.5]} c="#9A6B42" />
		<Box p={[0, 0.8, -0.22]} s={[1.8, 0.4, 0.08]} c="#9A6B42" />
		{[-0.75, 0.75].map((x) => (
			<Box key={x} p={[x, 0.22, 0]} s={[0.1, 0.44, 0.45]} c="#3A4052" />
		))}
	</group>
);
export const Tree = ({ p, s = 1, f = 0 }: { p: Vec3; s?: number; f?: number }) => (
	<group position={p} scale={s}>
		<Box p={[0, 0.9, 0]} s={[0.4, 1.8, 0.4]} c="#8A5A3A" />
		<group rotation={[0, 0, 0.03 * Math.sin(f / 40 + p[0])]}>
			<Box p={[0, 2.4, 0]} s={[1.9, 1.6, 1.9]} c="#4FB04A" r={0.18} />
			<Box p={[0.15, 3.4, 0.05]} s={[1.2, 0.9, 1.2]} c="#5FC85A" r={0.14} />
		</group>
	</group>
);
/** Moving car along X (loops over `span`). */
export const TrafficCar = ({ f, z, x0, span, speed, c, phase = 0, dir = 1, y = 0 }: { f: number; z: number; x0: number; span: number; speed: number; c: string; phase?: number; dir?: 1 | -1; y?: number }) => {
	const t = (((f * speed + phase) % span) + span) % span;
	const x = dir > 0 ? x0 + t : x0 + span - t;
	return (
		<group position={[x, y, z]} rotation={[0, dir > 0 ? 0 : Math.PI, 0]}>
			<Box p={[0, 0.45, 0]} s={[2.4, 0.55, 1.2]} c={c} r={0.08} />
			<Box p={[-0.15, 0.92, 0]} s={[1.3, 0.45, 1.1]} c="#2B3346" r={0.08} />
			{[-0.8, 0.8].flatMap((dx) => [-0.6, 0.6].map((dz) => <Cyl key={`${dx}${dz}`} p={[dx, 0.24, dz]} rt={0.24} h={0.16} c="#1B1E2A" rot={[Math.PI / 2, 0, 0]} />))}
			<Box p={[1.2, 0.5, 0.35]} s={[0.04, 0.12, 0.22]} m={glow('#FFF3C4', 0.8)} />
			<Box p={[1.2, 0.5, -0.35]} s={[0.04, 0.12, 0.22]} m={glow('#FFF3C4', 0.8)} />
		</group>
	);
};

/* ---------------- Roblox blocks ---------------- */

/** One building block with studs on top (`k` 0..1 = placement pop). */
export const Block3D = ({ p, s = [1, 0.5, 1], c = '#A8B0BE', k = 1, studs = true }: { p: Vec3; s?: Vec3; c?: string; k?: number; studs?: boolean }) => {
	if (k <= 0.01) return null;
	const pop = k < 1 ? 0.6 + 0.4 * k + 0.12 * Math.sin(k * Math.PI) : 1;
	const nx = Math.max(1, Math.round(s[0] / 0.5));
	const nz = Math.max(1, Math.round(s[2] / 0.5));
	return (
		<group position={p} scale={pop}>
			<mesh castShadow receiveShadow geometry={rbox(s[0], s[1], s[2], 0.03)} material={mat(c, 0.7)} />
			{studs && nx * nz <= 16
				? Array.from({ length: nx }, (_, i) => Array.from({ length: nz }, (_, j) => <Cyl key={`${i}${j}`} p={[-s[0] / 2 + (s[0] / nx) * (i + 0.5), s[1] / 2 + 0.03, -s[2] / 2 + (s[2] / nz) * (j + 0.5)]} rt={0.11} h={0.06} c={c} n={10} />))
				: null}
		</group>
	);
};

/** Floating obby platform (thin, bright edge) — the city roads broken into pieces. */
export const Pad = ({ p, w = 1.6, d = 1.6, c = '#5EC3F0', bob = 0 }: { p: Vec3; w?: number; d?: number; c?: string; bob?: number }) => (
	<group position={[p[0], p[1] + bob, p[2]]}>
		<mesh castShadow receiveShadow position={[0, -0.2, 0]} geometry={rbox(w, 0.4, d, 0.04)} material={mat('#4A4F5C', 0.85)} />
		<mesh position={[0, 0.005, 0]} geometry={rbox(w - 0.06, 0.02, d - 0.06, 0.005)} material={mat(c, 0.6)} />
	</group>
);
/** Spawn pad (checkpoint ring that lights up on a respawn at `flash`). */
export const SpawnPad = ({ p, f, flash = [] }: { p: Vec3; f: number; flash?: number[] }) => {
	const k = flash.reduce((a, t) => Math.max(a, f >= t && f < t + 24 ? 1 - (f - t) / 24 : 0), 0);
	return (
		<group position={p}>
			<Cyl p={[0, 0.06, 0]} rt={1.1} h={0.12} c="#2B3346" n={28} />
			<Cyl p={[0, 0.13, 0]} rt={0.9} h={0.04} m={glow('#5EEAD4', 0.5 + 1.2 * k)} n={28} />
			{k > 0 ? <Cyl p={[0, 0.9 * k + 0.2, 0]} rt={1.0 + 0.3 * (1 - k)} h={0.04} m={glow('#5EEAD4', 1.4 * k)} n={28} /> : null}
		</group>
	);
};

/* ---------------- the counter tower (shared respawns) ---------------- */

/** Respawn counter tower: a lit number board on a lattice mast. `value` null = dark (before game mode). */
export const CounterTower = ({ p, value, f, flashAt = -999, rot = 0, h = 6 }: { p: Vec3; value: number | null; f: number; flashAt?: number; rot?: number; h?: number }) => {
	const fl = f >= flashAt && f < flashAt + 18 ? 1 - (f - flashAt) / 18 : 0;
	const low = value !== null && value <= 2;
	return (
		<group position={p} rotation={[0, rot, 0]}>
			<Box p={[0, h / 2, 0]} s={[0.5, h, 0.5]} c="#3A4052" />
			{[1.5, 3, 4.5].map((y) => (
				<Box key={y} p={[0, y, 0]} s={[1.0, 0.12, 1.0]} c="#2B3346" />
			))}
			<Box p={[0, h + 1.1, 0]} s={[3.6, 2.4, 0.4]} c="#14304F" />
			<Sign lines={['RESPAWN KOTA']} w={3.2} h={0.5} pos={[0, h + 1.95, 0.22]} bg="#10233A" fg="#FFFFFF" />
			<Sign lines={[value === null ? '—' : String(value)]} w={3.0} h={1.35} pos={[0, h + 0.85, 0.22]} bg={low ? '#5A1418' : '#0B1626'} fg={low ? '#FF9C9C' : '#5EEAD4'} />
			{fl > 0 ? <Box p={[0, h + 1.1, 0.3]} s={[3.8, 2.6, 0.04]} m={glow(low ? '#FF6B6B' : '#5EEAD4', 1.2 * fl)} /> : null}
			<Box p={[0, h + 2.5, 0]} s={[0.3, 0.3, 0.3]} m={glow(low ? '#FF6B6B' : '#FFD25A', 0.6 + 0.6 * Math.max(0, Math.sin(f / 6)))} />
		</group>
	);
};
export const towerBox = (p: Vec3, h = 6): OBB[] => [aabb('menara', p[0], h / 2, p[2], 0.5, h / 2, 0.5), aabb('menara-papan', p[0], h + 1.1, p[2], 1.8, 1.2, 0.25)];

/* ---------------- the bus ---------------- */

/**
 * City bus (local: front = +X, length 5.6, width 2.2, height 2.5, floor 0.5). Doors on the +Z side
 * (front) and an emergency door in the rear face (−X). `rear` 0..1 opens the rear door.
 */
export const BUS = { len: 5.6, w: 2.2, h: 2.5, floor: 0.5 } as const;
export const Bus3D = ({ p, yaw = 0, roll = 0, pitch = 0, door = 0, rear = 0, f = 0, heads = 0, brake = 0 }: { p: Vec3; yaw?: number; roll?: number; pitch?: number; door?: number; rear?: number; f?: number; heads?: number; brake?: number }) => (
	<group position={p} rotation={[0, yaw, 0]}>
		<group rotation={[roll, 0, pitch]}>
			<Box p={[0, 1.3, 0]} s={[5.6, 2.1, 2.2]} c="#2FA36B" r={0.12} />
			<Box p={[0, 0.45, 0]} s={[5.5, 0.5, 2.1]} c="#1F6E4A" r={0.08} />
			<Box p={[0, 2.42, 0]} s={[5.3, 0.16, 2.0]} c="#E8F0EC" r={0.05} />
			<Box p={[0.1, 1.08, 1.11]} s={[5.4, 0.12, 0.02]} c="#FFD43B" />
			<Box p={[0.1, 1.08, -1.11]} s={[5.4, 0.12, 0.02]} c="#FFD43B" />
			{/* side windows with passengers' heads */}
			{[-2.0, -1.0, 0.0, 1.0].map((x, i) => (
				<group key={x}>
					<Box p={[x, 1.75, 1.1]} s={[0.85, 0.7, 0.04]} c="#BFE6FF" r={0.02} />
					<Box p={[x, 1.75, -1.1]} s={[0.85, 0.7, 0.04]} c="#BFE6FF" r={0.02} />
					{i < heads ? <Box p={[x - 0.1, 1.62, 0.6]} s={[0.42, 0.4, 0.4]} c={['#F5C85A', '#C98B5A', '#F2D3A8', '#8A5A3A'][i % 4]} r={0.06} /> : null}
				</group>
			))}
			{/* windscreen + lights */}
			<Box p={[2.81, 1.7, 0]} s={[0.04, 0.95, 1.9]} c="#BFE6FF" />
			<Box p={[2.82, 0.75, 0.75]} s={[0.04, 0.2, 0.36]} m={glow('#FFF3C4', 0.9)} />
			<Box p={[2.82, 0.75, -0.75]} s={[0.04, 0.2, 0.36]} m={glow('#FFF3C4', 0.9)} />
			<Box p={[-2.81, 0.8, 0.8]} s={[0.04, 0.2, 0.3]} m={glow('#FF4040', 0.4 + 1.0 * brake)} />
			<Box p={[-2.81, 0.8, -0.8]} s={[0.04, 0.2, 0.3]} m={glow('#FF4040', 0.4 + 1.0 * brake)} />
			<Sign lines={['KOTA 12']} w={1.4} h={0.32} pos={[2.83, 2.18, 0]} rot={[0, Math.PI / 2, 0]} bg="#10233A" fg="#FFD25A" />
			{/* front door (+Z side, near the front): two leaves slide */}
			<Box p={[2.0 + 0.3 * door, 1.25, 1.12]} s={[0.5, 1.6, 0.05]} c="#1F6E4A" />
			<Box p={[1.4 - 0.3 * door, 1.25, 1.12]} s={[0.5, 1.6, 0.05]} c="#1F6E4A" />
			{/* rear emergency door (−X face), hinged at the +Z edge */}
			<group position={[-2.82, 1.25, 0.6]} rotation={[0, -1.6 * rear, 0]}>
				<Box p={[0, 0, -0.6]} s={[0.06, 1.7, 1.2]} c="#E5484D" />
			</group>
			{[-1.8, 1.8].flatMap((x) => [-1.0, 1.0].map((z) => <Cyl key={`${x}${z}`} p={[x, 0.35, z]} rt={0.36} h={0.24} c="#1B1E2A" rot={[Math.PI / 2, f * 0, 0]} />))}
		</group>
	</group>
);
export const busBoxes = (p: Vec3, yaw = 0): OBB[] => [aabb('bus', p[0], p[1] + 1.25, p[2], 2.8, 1.25, 1.1, yaw)];

/* ---------------- switches, cables, door ---------------- */

/**
 * Lever switch: pedestal (0.7) + handle (pivot 0.78, length 0.6; `on` 0..1 swings it toward the puller on
 * the local +Z side) + coloured lamp. The handle grip is `leverGrip`.
 */
export const LEVER = { pivot: 0.78, len: 0.6 } as const;
const leverAngle = (on: number) => 0.9 - 1.6 * on;
export const Lever3D = ({ p, c, on = 0, rot = 0, f = 0 }: { p: Vec3; c: string; on?: number; rot?: number; f?: number }) => (
	<group position={p} rotation={[0, rot, 0]}>
		<Box p={[0, 0.35, 0]} s={[0.7, 0.7, 0.6]} c="#2B3346" />
		<Box p={[0, 0.74, 0]} s={[0.8, 0.08, 0.7]} c={c} />
		<group position={[0, LEVER.pivot, 0]} rotation={[-leverAngle(on), 0, 0]}>
			<Box p={[0, LEVER.len / 2, 0]} s={[0.1, LEVER.len, 0.1]} c="#C8CED8" />
			<Box p={[0, LEVER.len, 0]} s={[0.3, 0.16, 0.16]} c={c} r={0.05} />
		</group>
		<Box p={[0, 1.3, -0.25]} s={[0.26, 0.26, 0.26]} m={glow(c, on > 0.5 ? 1.4 + 0.3 * Math.sin(f / 5) : 0.15)} />
	</group>
);
/** World point of the lever grip for a lever at p turned by rot (handle swings in its local YZ plane). */
export const leverGrip = (p: Vec3, on: number, rot = 0): Vec3 => {
	const a = leverAngle(on);
	const ly = LEVER.pivot + Math.cos(a) * LEVER.len;
	const lz = -Math.sin(a) * LEVER.len;
	return [p[0] + Math.sin(rot) * lz, p[1] + ly, p[2] + Math.cos(rot) * lz];
};
export const leverBox = (p: Vec3): OBB => aabb('sakelar', p[0], p[1] + 0.4, p[2], 0.4, 0.4, 0.35);

/** Cable on the ground between points; lights up from the start up to `k` (0..1). */
export const Cable = ({ pts, c, k = 0, y = 0.03 }: { pts: [number, number][]; c: string; k?: number; y?: number }) => {
	const segs = pts.slice(1).map((b, i) => {
		const a = pts[i];
		return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) };
	});
	const total = segs.reduce((s, x) => s + x.len, 0);
	let acc = 0;
	return (
		<group>
			{segs.map((s, i) => {
				const lit = clamp01((k * total - acc) / s.len);
				acc += s.len;
				const ang = Math.atan2(s.b[0] - s.a[0], s.b[1] - s.a[1]);
				return (
					<group key={i}>
						<mesh position={[(s.a[0] + s.b[0]) / 2, y, (s.a[1] + s.b[1]) / 2]} rotation={[0, ang, 0]} geometry={rbox(0.14, 0.06, s.len, 0.02)} material={mat('#2B3346', 0.7)} />
						{lit > 0 ? <mesh position={[s.a[0] + ((s.b[0] - s.a[0]) * lit) / 2, y + 0.035, s.a[1] + ((s.b[1] - s.a[1]) * lit) / 2]} rotation={[0, ang, 0]} geometry={rbox(0.08, 0.03, s.len * lit, 0.01)} material={glow(c, 1.1)} /> : null}
					</group>
				);
			})}
		</group>
	);
};

/** Centre door in a wall (local: wall along X, door opening w 2.4 × h 3.2). `open` slides both leaves aside; three lamps A/B/C. */
export const CentreDoor = ({ p, open = 0, lamps = [0, 0, 0], f = 0 }: { p: Vec3; open?: number; lamps?: number[]; f?: number }) => (
	<group position={p}>
		<Box p={[-4.4, 2.4, 0]} s={[6.4, 4.8, 0.6]} c="#3B4A6B" />
		<Box p={[4.4, 2.4, 0]} s={[6.4, 4.8, 0.6]} c="#3B4A6B" />
		<Box p={[0, 4.3, 0]} s={[2.4, 1.0, 0.6]} c="#3B4A6B" />
		<Box p={[-0.6 - 1.2 * open, 1.9, 0.05]} s={[1.2, 3.2, 0.2]} c="#C8CED8" />
		<Box p={[0.6 + 1.2 * open, 1.9, 0.05]} s={[1.2, 3.2, 0.2]} c="#C8CED8" />
		<Box p={[0, 1.9, -0.1]} s={[2.3, 3.2, 0.05]} m={glow('#CFEFFF', 0.3 + 0.9 * open)} />
		{(['A', 'B', 'C'] as const).map((k, i) => (
			<group key={k} position={[-1.0 + i * 1.0, 5.2, 0.32]}>
				<Box p={[0, 0, 0]} s={[0.7, 0.7, 0.12]} c="#14304F" />
				<Box p={[0, 0, 0.07]} s={[0.5, 0.5, 0.04]} m={glow(SWITCH_C[k], lamps[i] > 0.5 ? 1.3 + 0.2 * Math.sin(f / 7 + i) : 0.12)} />
			</group>
		))}
		<Sign lines={['PUSAT']} w={2.0} h={0.5} pos={[0, 4.35, 0.32]} bg="#10233A" fg="#FFD25A" />
	</group>
);

/* ---------------- people props ---------------- */

/** Stiff Roblox newspaper (a flat board that refuses to fold): `fold` tries to bend it and springs back. */
export const Newspaper = ({ p, yaw = 0, pitch = 0, fold = 0 }: { p: Vec3; yaw?: number; pitch?: number; fold?: number }) => (
	<group position={p} rotation={[pitch, yaw, 0]}>
		<Box p={[0, 0, 0]} s={[0.9, 0.62, 0.04]} c="#F2EFE6" r={0.01} />
		<group rotation={[0, 0.12 * fold, 0]}>
			<Box p={[0.12, 0.16, 0.025]} s={[0.5, 0.12, 0.01]} c="#2B2F3F" />
			<Box p={[0, -0.05, 0.025]} s={[0.76, 0.05, 0.01]} c="#9AA0AE" />
			<Box p={[0, -0.15, 0.025]} s={[0.76, 0.05, 0.01]} c="#9AA0AE" />
		</group>
	</group>
);
/** Sack / crate pile (market goods); `k` shrinks it into an inventory slot. */
export const Goods = ({ p, k = 1, big = false }: { p: Vec3; k?: number; big?: boolean }) =>
	k <= 0.01 ? null : (
		<group position={p} scale={k}>
			{(big
				? [
						[0, 0.5, 0, 1.6, 1.0, 1.1, '#B98A4E'],
						[0, 1.35, 0, 1.3, 0.7, 0.9, '#C99A5E'],
						[0.1, 1.95, 0, 0.9, 0.5, 0.7, '#E5484D'],
					]
				: [
						[0, 0.22, 0, 0.6, 0.44, 0.5, '#B98A4E'],
						[0.05, 0.6, 0, 0.5, 0.32, 0.42, '#3FBF4F'],
						[-0.05, 0.9, 0.02, 0.42, 0.28, 0.36, '#FFD43B'],
					]
			).map(([x, y, z, w, h, d, c], i) => (
				<Box key={i} p={[x as number, y as number, z as number]} s={[w as number, h as number, d as number]} c={c as string} r={0.06} />
			))}
		</group>
	);
/** Market stall: counter + posts + striped awning. */
export const Stall = ({ p, rot = 0, c = '#E5484D', goods = true }: { p: Vec3; rot?: number; c?: string; goods?: boolean }) => (
	<group position={p} rotation={[0, rot, 0]}>
		<Box p={[0, 0.5, 0]} s={[2.6, 1.0, 1.0]} c="#9A6B42" />
		<Box p={[0, 1.04, 0]} s={[2.7, 0.08, 1.1]} c="#E8D8B0" />
		{[-1.25, 1.25].map((x) => (
			<Box key={x} p={[x, 1.6, -0.45]} s={[0.1, 2.2, 0.1]} c="#5A4030" />
		))}
		{[0, 1, 2, 3, 4, 5].map((i) => (
			<Box key={i} p={[-1.15 + i * 0.46, 2.7, -0.05]} s={[0.46, 0.08, 1.4]} c={i % 2 ? '#FFFFFF' : c} rot={[0.18, 0, 0]} />
		))}
		{goods
			? [-0.8, -0.2, 0.45, 1.0].map((x, i) => <Box key={x} p={[x, 1.25, 0.05]} s={[0.4, 0.34, 0.4]} c={['#FF8A1E', '#3FBF4F', '#FFD43B', '#9A8DF0'][i]} r={0.1} />)
			: null}
	</group>
);
export const stallBox = (name: string, p: Vec3, rot = 0): OBB => aabb(name, p[0], 0.55, p[2], 1.35, 0.55, 0.55, rot);

/** Hotbar of the inventory (in-world, floats over a character's hand): `fill` slots used, `pulse` on a new item. */
export const Hotbar = ({ p, fill, pulse = 0, yaw = 0 }: { p: Vec3; fill: number; pulse?: number; yaw?: number }) => (
	<group position={p} rotation={[0, yaw, 0]}>
		{[0, 1, 2, 3, 4].map((i) => (
			<group key={i} position={[-0.72 + i * 0.36, 0, 0]}>
				<Box p={[0, 0, 0]} s={[0.32, 0.32, 0.04]} c="#14304F" r={0.03} />
				{i < fill ? <Box p={[0, 0, 0.03]} s={[0.2, 0.2, 0.04]} c={['#B98A4E', '#3FBF4F', '#FFD43B', '#E5484D', '#9A8DF0'][i]} r={0.03} /> : null}
				{i === fill - 1 && pulse > 0 ? <Box p={[0, 0, 0.01]} s={[0.36 + 0.1 * pulse, 0.36 + 0.1 * pulse, 0.02]} m={glow('#FFD25A', 1.2 * pulse)} /> : null}
			</group>
		))}
	</group>
);

/** Small cloud of block particles (impact dust / pop). */
export const Puff = ({ p, f, at, n = 8, c = '#D8D2C4', r = 1 }: { p: Vec3; f: number; at: number; n?: number; c?: string; r?: number }) => {
	const t = (f - at) / 20;
	if (t < 0 || t > 1) return null;
	return (
		<group position={p}>
			{Array.from({ length: n }, (_, i) => {
				const a = (i / n) * Math.PI * 2;
				const s = 0.22 * (1 - t);
				return <mesh key={i} position={[Math.cos(a) * r * t * 1.4, 0.2 + t * 0.6 * (1 + (i % 3) * 0.3), Math.sin(a) * r * t * 1.4]} geometry={rbox(0.25, 0.25, 0.25, 0.04)} material={mat(c, 0.95)} scale={Math.max(0.01, s / 0.22)} />;
			})}
		</group>
	);
};

/** Cheap far figures (LOD): torso + head blocks only, no face (distant city crowds, > 25 units). */
export const FarCrowd = ({ n, x0, x1, z0, z1, f, seed = 0, y = 0, walk = 0.5 }: { n: number; x0: number; x1: number; z0: number; z1: number; f: number; seed?: number; y?: number; walk?: number }) => (
	<group>
		{Array.from({ length: n }, (_, i) => {
			const hx = hash(i + seed, 7);
			const hz = hash(i + seed, 8);
			const moving = hash(i + seed, 9) < walk;
			const span = x1 - x0;
			const sp = (0.02 + 0.03 * hash(i + seed, 10)) * (hash(i + seed, 11) < 0.5 ? 1 : -1);
			const x = moving ? x0 + ((((hx * span + f * sp) % span) + span) % span) : x0 + hx * span;
			const z = z0 + hz * (z1 - z0);
			const bob = moving ? Math.abs(Math.sin(f / 7 + i)) * 0.06 : 0;
			const c = ['#E5484D', '#3B6FE0', '#3FBF4F', '#FFD43B', '#9A8DF0', '#FF8A1E', '#22A6B3', '#F7F7F2'][i % 8];
			return (
				<group key={i} position={[x, y + bob, z]}>
					<mesh position={[0, 0.35, 0]} geometry={rbox(0.5, 0.7, 0.3, 0.03)} material={mat('#2B2F3F', 0.9)} />
					<mesh position={[0, 1.1, 0]} geometry={rbox(0.62, 0.8, 0.34, 0.03)} material={mat(c, 0.9)} />
					<mesh position={[0, 1.78, 0]} geometry={rbox(0.5, 0.5, 0.46, 0.06)} material={mat(['#F5C85A', '#C98B5A', '#F2D3A8', '#8A5A3A'][i % 4], 0.9)} />
				</group>
			);
		})}
	</group>
);

/** Outline helper for in-world callouts (the "REMOVE/RESET" glow ring on a target). */
export const Ring = ({ p, r = 0.8, c = '#FFD25A', k = 1 }: { p: Vec3; r?: number; c?: string; k?: number }) =>
	k <= 0.01 ? null : (
		<mesh position={p} rotation={[-Math.PI / 2, 0, 0]} userData={{ noCollide: true }}>
			<ringGeometry args={[r * 0.82, r, 32]} />
			<meshBasicMaterial color={c} transparent opacity={0.85 * k} toneMapped={false} depthWrite={false} />
		</mesh>
	);
export { INK };
