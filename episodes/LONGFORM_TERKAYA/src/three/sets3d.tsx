import type { ReactNode } from 'react';
import * as THREE from 'three';
import { GOLD, mat, rbox } from './Rig3D';
import { Box, Cloud3D, Cyl, Egg3D, GLASS, glow, Shoes3D, Sign, Tree3D } from './props3d';
import { aabb, type OBB } from './kinematics';
import { OFF, type Place } from './places';

/**
 * The five places of the film. Every place has its own origin (OFF) so a scene can cut between them;
 * only the place in use is drawn. Local axes: +Z = the usual camera side, −Z = the back of the set.
 *
 *  SHOP   toko sultan: case with the golden shoes (left), counter (right-back), exit door (right wall)
 *  OFFICE ruang pengelolaan: screen wall, long desk, golden chair, side desks
 *  EGG    arena telur: hatchery, nests, START arch → platforms → third door → prize nest
 *  GARDEN kebun: soil beds, greenhouse, storage shed, new area behind a gate
 *  EVENT  arena acara: stage with light arch, benches, bases, conveyor
 */
export { OFF, P, X, type Place } from './places';
export const shiftBoxes = (p: Place, b: OBB[]): OBB[] => b.map((o) => ({ ...o, c: o.c.clone().add(new THREE.Vector3(OFF[p], 0, 0)) }));
export const At = ({ place, children }: { place: Place; children: ReactNode }) => <group position={[OFF[place], 0, 0]}>{children}</group>;

const Floor = ({ w, d, c, y = 0, z = 0, x = 0 }: { w: number; d: number; c: string; y?: number; z?: number; x?: number }) => <mesh receiveShadow position={[x, y - 0.25, z]} geometry={rbox(w, 0.5, d, 0.01)} material={mat(c, 0.92)} />;
const Tile = ({ x, z, w, d, c, y = 0.012 }: { x: number; z: number; w: number; d: number; c: string; y?: number }) => (
	<mesh receiveShadow position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]} material={mat(c, 0.85)}>
		<planeGeometry args={[w, d]} />
	</mesh>
);
const Hills = ({ c, c2, z = -46 }: { c: string; c2: string; z?: number }) => (
	<>
		{[
			[-52, 34, 9],
			[-18, 40, 12],
			[24, 36, 8],
			[58, 42, 13],
		].map(([x, w, h], i) => (
			<mesh key={x} position={[x, h / 2 - 1, z - (i % 2) * 8]} geometry={rbox(w, h, 10, 1.4)} material={mat(i % 2 ? c2 : c, 1)} />
		))}
	</>
);
const Clouds = ({ f }: { f: number }) => (
	<>
		{[0, 37, 71, 104, 133].map((x0, i) => (
			<Cloud3D key={i} pos={[((((x0 + f * (0.03 + i * 0.006)) % 160) + 160) % 160) - 70, 17 + (i % 3) * 3, -40 - (i % 2) * 10]} s={1.6} />
		))}
	</>
);

/* ------------------------------------------------ SHOP */

/** Golden shoes pedestal (left) and the counter (right-back). */
export const SHOP = { pedestal: { x: -3.0, z: -2.0, top: 1.15 }, counter: { x: 2.6, z: -1.8, top: 1.12, w: 3.4, d: 0.9 }, door: { x: 7.4, z: 0.4 }, menu: { x: 6.2, y: 2.1, z: -3.6 } } as const;
export const Shop3D = ({ f, shoes = 1, spin = 0, plain = 0 }: { f: number; shoes?: number; spin?: number; /** 0 = grand opening mood, 1 = quieter (S11) */ plain?: number }) => (
	<group>
		<Floor w={17} d={14} c="#E9D9BC" z={0} />
		{Array.from({ length: 8 }, (_, i) => Array.from({ length: 6 }, (_, j) => ((i + j) % 2 ? <Tile key={`${i}${j}`} x={-7 + i * 2} z={-5 + j * 2} w={1.96} d={1.96} c="#D9C39B" /> : null)))}
		<Tile x={0} z={1.2} w={7.2} d={3.2} c="#8C2F45" y={0.016} />
		<Tile x={0} z={1.2} w={6.7} d={2.7} c="#A63C55" y={0.02} />
		{/* back wall with lit niches */}
		<Box p={[0, 2.9, -5.2]} s={[17, 5.8, 0.3]} c="#3B2A4A" />
		<Box p={[0, 0.35, -5.0]} s={[17, 0.7, 0.2]} c="#2A1D38" />
		<Box p={[0, 5.35, -5.0]} s={[17, 0.25, 0.25]} m={GOLD} />
		{[-6.2, -3.7, -1.2, 1.3, 3.8].map((x, i) => (
			<group key={x}>
				<Box p={[x, 2.75, -5.02]} s={[2.0, 2.5, 0.1]} c="#59406E" />
				<Box p={[x, 1.6, -4.75]} s={[1.9, 0.1, 0.6]} c="#E9C46A" />
				<Box p={[x, 2.85, -4.75]} s={[1.9, 0.1, 0.6]} c="#E9C46A" />
				<Box p={[x, 3.95, -4.9]} s={[1.6, 0.06, 0.12]} m={glow('#FFE9B8', 0.9)} />
				{[-0.5, 0.05, 0.55].map((dx, k) => (
					<Box key={dx} p={[x + dx, 1.65 + 0.22, -4.75]} s={[0.36, 0.42, 0.36]} c={['#2FB6E8', '#E5484D', '#9A8DF0', '#3FBF4F', '#FF8A1E'][(i + k) % 5]} r={0.08} />
				))}
				{[-0.4, 0.4].map((dx, k) => (
					<Box key={dx} p={[x + dx, 3.12, -4.75]} s={[0.46, 0.3, 0.4]} c={['#FFD43B', '#D63AA0', '#22A6B3'][(i + k) % 3]} r={0.06} />
				))}
			</group>
		))}
		{/* right wall: exit door with daylight, game choices float beside it */}
		<Box p={[8.3, 2.9, -2.9]} s={[0.3, 5.8, 4.8]} c="#46325A" />
		<Box p={[8.3, 2.9, 4.6]} s={[0.3, 5.8, 4.8]} c="#46325A" />
		<Box p={[8.3, 4.9, 0.9]} s={[0.3, 1.8, 2.8]} c="#46325A" />
		<Box p={[8.5, 2.0, 0.85]} s={[0.1, 4.0, 2.7]} m={glow('#CFEFFF', 0.5)} />
		{[-0.5, 2.2].map((z) => (
			<Box key={z} p={[8.2, 2.0, z]} s={[0.3, 4.0, 0.16]} c="#E9C46A" />
		))}
		<Sign lines={['KELUAR']} w={1.5} h={0.5} pos={[8.1, 4.4, 0.85]} rot={[0, -Math.PI / 2, 0]} bg="#1B7F4B" />
		{/* left wall with a window */}
		<Box p={[-8.3, 2.9, 0]} s={[0.3, 5.8, 10.4]} c="#46325A" />
		<Box p={[-8.12, 2.6, 1.2]} s={[0.08, 2.6, 3.4]} m={glow('#BFE6FF', 0.45)} />
		{[-0.4, 1.2, 2.8].map((z) => (
			<Box key={z} p={[-8.05, 2.6, z]} s={[0.1, 2.7, 0.1]} c="#E9C46A" />
		))}
		{/* the shoe case */}
		<Box p={[SHOP.pedestal.x, 0.5, SHOP.pedestal.z]} s={[1.9, 1.0, 1.5]} c="#2A1D38" r={0.06} />
		<Box p={[SHOP.pedestal.x, 1.06, SHOP.pedestal.z]} s={[2.0, 0.14, 1.6]} m={GOLD} />
		<Cyl p={[SHOP.pedestal.x, 1.2, SHOP.pedestal.z]} rt={0.55} h={0.14} c="#F4EAD2" n={28} />
		{shoes > 0 ? (
			<group position={[SHOP.pedestal.x, 1.28, SHOP.pedestal.z]} rotation={[0, spin, 0]} scale={shoes}>
				<Shoes3D pos={[0, 0, 0]} />
			</group>
		) : null}
		{plain < 0.5 ? (
			<>
				<mesh geometry={rbox(1.8, 1.15, 1.4, 0.02)} material={GLASS} position={[SHOP.pedestal.x, 1.72, SHOP.pedestal.z]} />
				{[-0.92, 0.92].flatMap((x) => [-0.72, 0.72].map((z) => <Box key={`${x}${z}`} p={[SHOP.pedestal.x + x, 1.72, SHOP.pedestal.z + z]} s={[0.06, 1.2, 0.06]} m={GOLD} />))}
			</>
		) : null}
		<Sign lines={['EDISI SULTAN']} w={1.7} h={0.34} pos={[SHOP.pedestal.x, 0.62, SHOP.pedestal.z + 0.78]} bg="#5A1F33" fg="#FFD25A" />
		{/* counter + register */}
		<Box p={[SHOP.counter.x, 0.52, SHOP.counter.z]} s={[3.4, 1.04, 0.9]} c="#6B4226" r={0.05} />
		<Box p={[SHOP.counter.x, 1.08, SHOP.counter.z]} s={[3.6, 0.1, 1.05]} c="#F4EAD2" />
		{[-1.2, -0.4, 0.4, 1.2].map((dx) => (
			<Box key={dx} p={[SHOP.counter.x + dx, 0.5, SHOP.counter.z + 0.46]} s={[0.62, 0.7, 0.05]} c="#82533A" />
		))}
		<Box p={[SHOP.counter.x + 1.25, 1.35, SHOP.counter.z]} s={[0.6, 0.45, 0.5]} c="#2B2F3F" />
		<Box p={[SHOP.counter.x + 1.25, 1.64, SHOP.counter.z - 0.12]} s={[0.55, 0.3, 0.08]} m={glow('#7AE0FF', 0.6)} rot={[-0.3, 0, 0]} />
		{/* stands with goods (foreground depth), plants, pendant lamps */}
		<Box p={[-6.4, 0.45, 3.4]} s={[1.6, 0.9, 1.1]} c="#6B4226" />
		{[-0.45, 0.1, 0.6].map((dx, i) => (
			<Box key={dx} p={[-6.5 + dx, 1.05, 3.4]} s={[0.36, 0.34, 0.5]} c={['#E5484D', '#2FB6E8', '#FFD43B'][i]} r={0.07} />
		))}
		{[
			[-7.4, -3.6],
			[7.3, -3.9],
			[7.2, 3.6],
		].map(([x, z]) => (
			<group key={`${x}${z}`} position={[x, 0, z]}>
				<Box p={[0, 0.3, 0]} s={[0.6, 0.6, 0.6]} c="#F4EAD2" />
				<Box p={[0, 1.0, 0]} s={[0.9, 0.9, 0.9]} c="#3F9B52" r={0.2} rot={[0, 0.3 + Math.sin(f / 60 + x) * 0.04, 0]} />
				<Box p={[0.1, 1.6, 0]} s={[0.6, 0.6, 0.6]} c="#52B565" r={0.16} />
			</group>
		))}
		{[-4.5, 0, 4.5].map((x, i) => (
			<group key={x} position={[x, 5.4, -1]}>
				<Box p={[0, 0.15, 0]} s={[0.05, 1.1, 0.05]} c="#2A1D38" />
				<Cyl p={[0, -0.55, 0]} rt={0.18} rb={0.45} h={0.45} c={plain > 0.5 ? '#8A7A60' : '#E9C46A'} />
				<Box p={[0, -0.8, 0]} s={[0.4, 0.05, 0.4]} m={glow('#FFE9B8', plain > 0.5 ? 0.5 : 1.2)} rot={[0, i, 0]} />
			</group>
		))}
	</group>
);
export const shopColliders = (plain = 0): OBB[] => [
	aabb('wallBack', 0, 2.9, -5.2, 8.5, 2.9, 0.2),
	aabb('wallLeft', -8.3, 2.9, 0, 0.15, 2.9, 5.2),
	aabb('wallRightA', 8.3, 2.9, -2.9, 0.15, 2.9, 2.4),
	aabb('wallRightB', 8.3, 2.9, 4.6, 0.15, 2.9, 2.4),
	aabb('shelf', -1.2, 2.2, -4.75, 6.0, 1.6, 0.32),
	aabb('pedestal', SHOP.pedestal.x, 0.56, SHOP.pedestal.z, 1.0, 0.56, 0.8),
	...(plain < 0.5 ? [-0.92, 0.92].flatMap((dx) => [-0.72, 0.72].map((dz) => aabb('tiangKaca', SHOP.pedestal.x + dx, 1.72, SHOP.pedestal.z + dz, 0.04, 0.6, 0.04))) : []),
	aabb('counter', SHOP.counter.x, 0.56, SHOP.counter.z, 1.8, 0.56, 0.52),
	aabb('register', SHOP.counter.x + 1.25, 1.4, SHOP.counter.z, 0.32, 0.4, 0.3),
	aabb('stand', -6.4, 0.6, 3.4, 0.8, 0.65, 0.55),
	aabb('pot', 7.2, 1.0, 3.6, 0.5, 1.0, 0.5),
	aabb('pot', -7.4, 1.0, -3.6, 0.5, 1.0, 0.5),
	aabb('lampuGantung', -4.5, 4.8, -1, 0.45, 0.5, 0.45),
	aabb('lampuGantung', 0, 4.8, -1, 0.45, 0.5, 0.45),
	aabb('lampuGantung', 4.5, 4.8, -1, 0.45, 0.5, 0.45),
];

/* ------------------------------------------------ OFFICE */

export const OFFICE = { chair: { x: 0, z: -1.6 }, desk: { z: -3.4 }, wall: -5.0, table: { x: -6.0, z: 0.4, top: 1.0 } } as const;
export const Office3D = ({ f, throne = 1, night = 0 }: { f: number; throne?: number; night?: number }) => (
	<group>
		<Floor w={22} d={16} c="#2C3550" />
		{Array.from({ length: 11 }, (_, i) => (
			<Tile key={i} x={-10 + i * 2} z={0} w={0.05} d={15.6} c="#3B4668" />
		))}
		{Array.from({ length: 8 }, (_, i) => (
			<Tile key={i} x={0} z={-7 + i * 2} w={21.6} d={0.05} c="#3B4668" />
		))}
		<Tile x={0} z={1.0} w={8} d={4.6} c="#3E4C78" y={0.016} />
		<Box p={[0, 3.2, -5.4]} s={[22, 6.4, 0.4]} c="#1E2740" />
		<Box p={[0, 6.0, -5.1]} s={[22, 0.18, 0.2]} m={glow('#5EEAD4', 0.7)} />
		<Box p={[0, 0.25, -5.1]} s={[22, 0.5, 0.25]} c="#151C30" />
		{[-10.6, 10.6].map((x) => (
			<group key={x}>
				<Box p={[x, 3.2, 0]} s={[0.4, 6.4, 11]} c="#242E4C" />
				{[-3, 0, 3].map((z) => (
					<group key={z}>
						<Box p={[x * 0.975, 3.2, z]} s={[0.1, 3.0, 2.2]} m={glow(night > 0.5 ? '#27407A' : '#8CC8F5', night > 0.5 ? 0.3 : 0.5)} />
						<Box p={[x * 0.97, 3.2, z]} s={[0.12, 3.0, 0.1]} c="#151C30" />
					</group>
				))}
			</group>
		))}
		{/* long control desk under the screens */}
		<Box p={[0, 0.48, OFFICE.desk.z]} s={[11, 0.96, 0.9]} c="#39456A" r={0.05} />
		<Box p={[0, 1.0, OFFICE.desk.z + 0.05]} s={[11.2, 0.1, 1.1]} c="#C9D3E8" />
		{[-4.4, -2.2, 2.2, 4.4].map((x, i) => (
			<group key={x}>
				<Box p={[x, 1.14, OFFICE.desk.z - 0.1]} s={[1.1, 0.18, 0.5]} c="#1A2236" rot={[0.25, 0, 0]} />
				{[-0.35, 0, 0.35].map((dx, k) => (
					<Box key={dx} p={[x + dx, 1.25, OFFICE.desk.z - 0.06]} s={[0.16, 0.05, 0.14]} m={glow(['#5EEAD4', '#FFD25A', '#FF9C9C'][(i + k) % 3], 0.4 + 0.4 * Math.max(0, Math.sin(f / 14 + i * 2 + k)))} />
				))}
			</group>
		))}
		{/* golden chair (only while Rexlox rules from it) */}
		{throne > 0.02 ? (
			<group position={[OFFICE.chair.x, 0, OFFICE.chair.z]} scale={throne}>
				<Box p={[0, 0.28, -0.15]} s={[2.3, 0.56, 1.1]} m={GOLD} />
				<Box p={[0, 0.6, -0.15]} s={[2.0, 0.1, 1.0]} c="#8C2F45" r={0.05} />
				<Box p={[0, 1.7, -0.95]} s={[2.4, 2.6, 0.22]} m={GOLD} />
				<Box p={[0, 1.7, -0.82]} s={[2.0, 2.1, 0.08]} c="#8C2F45" r={0.05} />
				{[-1.2, 1.2].map((x) => (
					<Box key={x} p={[x, 0.85, -0.2]} s={[0.22, 0.7, 1.2]} m={GOLD} />
				))}
				{[-0.8, 0, 0.8].map((x) => (
					<Box key={x} p={[x, 3.15, -0.95]} s={[0.28, 0.45, 0.22]} m={GOLD} />
				))}
			</group>
		) : null}
		{/* side table + work shelves + plants */}
		<Box p={[OFFICE.table.x, 0.94, OFFICE.table.z]} s={[2.2, 0.12, 1.3]} c="#C9D3E8" />
		{[-0.95, 0.95].flatMap((dx) => [-0.5, 0.5].map((dz) => <Box key={`${dx}${dz}`} p={[OFFICE.table.x + dx, 0.44, OFFICE.table.z + dz]} s={[0.12, 0.88, 0.12]} c="#39456A" />))}
		{[
			[-9.2, -3.2],
			[9.2, -3.2],
		].map(([x, z]) => (
			<group key={x} position={[x, 0, z]}>
				<Box p={[0, 1.4, 0]} s={[1.4, 2.8, 0.7]} c="#39456A" />
				{[0.6, 1.35, 2.1].map((y, i) => (
					<group key={y}>
						<Box p={[0, y, 0.1]} s={[1.25, 0.08, 0.7]} c="#C9D3E8" />
						{[-0.4, -0.1, 0.25].map((dx, k) => (
							<Box key={dx} p={[dx, y + 0.24, 0.15]} s={[0.22, 0.4, 0.4]} c={['#E5484D', '#2FB6E8', '#FFD43B', '#3FBF4F'][(i + k) % 4]} />
						))}
					</group>
				))}
			</group>
		))}
		{[
			[-8.6, 3.8],
			[8.6, 3.8],
		].map(([x, z]) => (
			<group key={x} position={[x, 0, z]}>
				<Box p={[0, 0.35, 0]} s={[0.8, 0.7, 0.8]} c="#C9D3E8" />
				<Box p={[0, 1.2, 0]} s={[1.1, 1.1, 1.1]} c="#3F9B52" r={0.25} rot={[0, Math.sin(f / 50 + x) * 0.05, 0]} />
			</group>
		))}
	</group>
);
export const officeColliders = (throne = 1): OBB[] => [
	aabb('wallBack', 0, 3.2, -5.4, 11, 3.2, 0.2),
	aabb('wallL', -10.6, 3.2, 0, 0.2, 3.2, 5.5),
	aabb('wallR', 10.6, 3.2, 0, 0.2, 3.2, 5.5),
	aabb('desk', 0, 0.52, OFFICE.desk.z, 5.6, 0.52, 0.55),
	aabb('table', OFFICE.table.x, 0.94, OFFICE.table.z, 1.1, 0.06, 0.65),
	...(throne > 0.5 ? [aabb('chairBack', OFFICE.chair.x, 1.6, OFFICE.chair.z - 0.95, 1.2, 1.6, 0.15), aabb('chairArmL', -1.2, 0.85, OFFICE.chair.z - 0.2, 0.11, 0.35, 0.6), aabb('chairArmR', 1.2, 0.85, OFFICE.chair.z - 0.2, 0.11, 0.35, 0.6), aabb('chairSeat', 0, 0.32, OFFICE.chair.z - 0.15, 1.15, 0.33, 0.55)] : []),
];

/* ------------------------------------------------ EGG ARENA */

/** Challenge lane (z = −3): START arch → pads → third door → prize nest. [x, half width, top height] */
export const EGG = { laneZ: -3.0, startX: -8.0, pads: [[-5.4, 0.8, 0.5], [-2.9, 0.8, 0.8], [-0.4, 0.8, 0.5]] as [number, number, number][], doorX: 1.9, pad4: [4.0, 0.9, 0.6] as [number, number, number], prizeX: 6.9, prizeTop: 0.5, stage: { x: 0, z: 1.2, top: 0.35 } } as const;
/** Phase of the second bar (S13: hits at local frame 598 with barF = f + 21). */
export const BAR2 = 2.715;
export const EggArena3D = ({ f, door = 1, egg = 1, bars = 1, gift = 0, board, barF, bar2 = false }: { f: number; /** second swinging bar over pad 4 (new challenge) */ bar2?: boolean; /** clock of the swinging bar (default f) */ barF?: number; /** third door open 0..1 */ door?: number; /** prize egg visible */ egg?: number; bars?: number; gift?: number; board?: ReactNode }) => (
	<group>
		<Floor w={120} d={90} c="#D8B98A" />
		{[
			[-14, 6, 18, 12, '#CDAA77'],
			[12, 8, 22, 10, '#E2C79C'],
			[0, -14, 40, 9, '#C99F6C'],
			[26, -6, 16, 14, '#CDAA77'],
		].map(([x, z, w, d, c]) => (
			<Tile key={`${x}${z}`} x={x as number} z={z as number} w={w as number} d={d as number} c={c as string} y={0.008} />
		))}
		{/* round plaza + stone path along the lane */}
		<Cyl p={[0, 0.02, 2.2]} rt={5.6} h={0.06} c="#F1E2C4" n={40} />
		<Cyl p={[0, 0.03, 2.2]} rt={4.9} h={0.06} c="#E7D0A4" n={40} />
		{Array.from({ length: 11 }, (_, i) => (
			<Tile key={i} x={-9 + i * 1.7} z={EGG.laneZ + 2.0} w={1.5} d={0.9} c={i % 2 ? '#B8A184' : '#C9B394'} y={0.02} />
		))}
		<Hills c="#C58F5E" c2="#B57F52" />
		<Clouds f={f} />
		{/* hatchery: giant shell dome + chimney + lit doorway */}
		<group position={[-9, 0, -14]}>
			<Cyl p={[0, 1.3, 0]} rt={4.2} rb={4.6} h={2.6} c="#F6E9D2" n={26} />
			<mesh castShadow receiveShadow position={[0, 2.5, 0]} scale={[4.2, 3.6, 4.2]} material={mat('#FFE3BF', 0.8)}>
				<sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
			</mesh>
			{[
				[-2, 4.6, 2.6],
				[1.6, 5.2, 2.0],
				[2.8, 3.9, 2.4],
			].map(([x, y, z]) => (
				<mesh key={x} castShadow position={[x, y, z]} scale={[0.7, 0.7, 0.4]} material={mat('#F2A65A', 0.8)}>
					<sphereGeometry args={[1, 16, 12]} />
				</mesh>
			))}
			<Box p={[0, 1.2, 4.4]} s={[1.8, 2.4, 0.4]} m={glow('#FFDFA0', 0.5)} r={0.2} />
			<Box p={[2.6, 6.2, -1]} s={[0.8, 2, 0.8]} c="#B86B3C" />
			<Sign lines={['RUMAH TETAS']} w={3.2} h={0.7} pos={[0, 3.0, 4.6]} bg="#A34E2B" fg="#FFF3D6" />
		</group>
		{/* nests with eggs, rock pillars, palms (varied sizes) */}
		{[
			[9.5, -9.5, 1.2],
			[13.5, -7, 0.9],
			[-15, -6, 1.1],
			[11.5, 5.2, 0.9],
			[-10.8, 5.6, 1.0],
		].map(([x, z, s], i) => (
			<group key={x} position={[x, 0, z]} scale={s}>
				<Cyl p={[0, 0.22, 0]} rt={1.25} rb={1.45} h={0.44} c="#8A5A3A" n={14} />
				<Cyl p={[0, 0.4, 0]} rt={1.0} h={0.16} c="#C89B5B" n={14} />
				{[
					[-0.35, 0.1],
					[0.4, -0.1],
					[0.05, 0.45],
				].map(([ex, ez], k) => (
					<Egg3D key={k} pos={[ex, 0.8, ez]} s={0.42} c={['#FFC58A', '#8FE3F0', '#E3A8FF', '#A6E57A', '#FF9C9C'][(i + k) % 5]} roll={0.15 * Math.sin(f / 26 + i + k)} />
				))}
			</group>
		))}
		{[
			[-20, -12, 4.6],
			[17, -13, 5.4],
			[22, 2, 3.8],
			[-19, 3, 3.4],
			[5, -18, 4.2],
		].map(([x, z, h], i) => (
			<group key={x}>
				<Box p={[x, h / 2, z]} s={[1.8, h, 1.6]} c={i % 2 ? '#B57F52' : '#A8744A'} r={0.25} rot={[0, i, 0]} />
				<Box p={[x + 0.9, h * 0.3, z + 0.8]} s={[1.3, h * 0.6, 1.2]} c="#BC8A5C" r={0.2} rot={[0, i * 0.6, 0]} />
			</group>
		))}
		{[
			[-13, -10, 1.0],
			[14.5, -11, 1.25],
			[-16.5, 1.5, 0.85],
			[18, -1.5, 1.1],
		].map(([x, z, s], i) => (
			<group key={x} position={[x, 0, z]} scale={s}>
				<Box p={[0.1, 1.6, 0]} s={[0.4, 3.2, 0.4]} c="#9A6B42" rot={[0, 0, 0.06]} />
				{[0, 1, 2, 3, 4].map((k) => (
					<Box key={k} p={[Math.cos(k * 1.26) * 0.8, 3.2, Math.sin(k * 1.26) * 0.8]} s={[1.6, 0.12, 0.55]} c={k % 2 ? '#4BAA5C' : '#5FC070'} rot={[0, -k * 1.26, -0.3 + 0.05 * Math.sin(f / 30 + k + i)]} />
				))}
			</group>
		))}
		{/* the challenge */}
		<group position={[0, 0, EGG.laneZ]}>
			{[-1.1, 1.1].map((dz) => (
				<Box key={dz} p={[EGG.startX, 1.6, dz]} s={[0.3, 3.2, 0.3]} c="#E5484D" />
			))}
			<Box p={[EGG.startX, 3.3, 0]} s={[0.34, 0.5, 2.6]} c="#F4F4F4" />
			<Sign lines={['MULAI']} w={2.2} h={0.5} pos={[EGG.startX, 3.3, 1.35]} bg="#E5484D" />
			<Tile x={EGG.startX} z={0} w={0.5} d={2.1} c="#FFFFFF" y={0.025} />
			<Tile x={-2.0} z={0} w={9.4} d={2.0} c="#7C5FA8" y={0.016} />
			{EGG.pads.map(([x, hw, h], i) => (
				<group key={x}>
					<Box p={[x, h / 2, 0]} s={[hw * 2, h, 1.7]} c={['#FF8A5C', '#4FB6E8', '#F2C14E'][i]} r={0.06} />
					<Box p={[x, h - 0.03, 0]} s={[hw * 2 + 0.06, 0.1, 1.76]} c={['#FFB08F', '#8FD4F5', '#FAE08F'][i]} />
				</group>
			))}
			{/* swinging bar over pad 2 (the pattern to learn) */}
			<group position={[-2.9, 0, 0]}>
				{[-1.15, 1.15].map((dz) => (
					<Box key={dz} p={[0, 2.35, dz]} s={[0.18, 4.7, 0.18]} c="#5A4378" />
				))}
				<Box p={[0, 4.7, 0]} s={[0.2, 0.2, 2.5]} c="#5A4378" />
				<group position={[0, 4.6, 0]} rotation={[0, 0, bars * 0.75 * Math.sin((barF ?? f) / 15)]}>
					<Box p={[0, -1.25, 0]} s={[0.08, 2.5, 0.08]} c="#3A2B52" />
					<Box p={[0, -2.5, 0]} s={[0.4, 0.4, 1.5]} c="#D63AA0" r={0.08} />
				</group>
			</group>
			{bar2 ? (
				<group position={[EGG.pad4[0], 0, 0]}>
					{[-1.15, 1.15].map((dz) => (
						<Box key={dz} p={[0, 2.25, dz]} s={[0.18, 4.5, 0.18]} c="#3F6B8C" />
					))}
					<Box p={[0, 4.5, 0]} s={[0.2, 0.2, 2.5]} c="#3F6B8C" />
					<group position={[0, 4.4, 0]} rotation={[0, 0, 0.75 * Math.sin((barF ?? f) / 15 + BAR2)]}>
						<Box p={[0, -1.22, 0]} s={[0.08, 2.44, 0.08]} c="#1F3B52" />
						<Box p={[0, -2.45, 0]} s={[0.4, 0.4, 1.5]} c="#2FB6E8" r={0.08} />
					</group>
				</group>
			) : null}
			{/* third door */}
			{[-1.15, 1.15].map((dz) => (
				<Box key={dz} p={[EGG.doorX, 1.6, dz]} s={[0.4, 3.2, 0.3]} c="#3F6B8C" />
			))}
			<Box p={[EGG.doorX, 3.3, 0]} s={[0.44, 0.4, 2.7]} c="#3F6B8C" />
			<Box p={[EGG.doorX, 1.5 + 3.0 * door, 0]} s={[0.22, 3.0 * (1 - 0.9 * door) + 0.05, 2.0]} c="#7FC4E8" />
			<Sign lines={['3']} w={0.5} h={0.5} pos={[EGG.doorX - 0.24, 3.3, 0.9]} rot={[0, -Math.PI / 2, 0]} bg="#1F3B52" />
			<Box p={[EGG.pad4[0], EGG.pad4[2] / 2, 0]} s={[EGG.pad4[1] * 2, EGG.pad4[2], 1.7]} c="#8BC34A" r={0.06} />
			{/* prize nest */}
			<Cyl p={[EGG.prizeX, 0.25, 0]} rt={1.2} rb={1.4} h={0.5} c="#8A5A3A" n={18} />
			<Cyl p={[EGG.prizeX, 0.5, 0]} rt={0.9} h={0.1} m={GOLD} n={18} />
			{egg > 0.02 ? <Egg3D pos={[EGG.prizeX, 1.05 + 0.06 * Math.sin(f / 18), 0]} s={0.5 * egg} c="#E3A8FF" spot="#FFF2A8" roll={0.1 * Math.sin(f / 20)} /> : null}
			{gift > 0.02 ? [0, 1, 2, 3, 4, 5].map((i) => <Egg3D key={i} pos={[EGG.prizeX - 1.4 + i * 0.5, 0.5 * gift, 1.6 + (i % 2) * 0.4]} s={0.36 * gift} c={['#FFC58A', '#8FE3F0', '#E3A8FF', '#A6E57A', '#FF9C9C', '#FFD25A'][i]} />) : null}
		</group>
		{/* low fence + lamps in front of the lane */}
		{[-9, -5, 5, 9].map((x) => (
			<group key={x}>
				<Box p={[x, 1.3, 7.2]} s={[0.16, 2.6, 0.16]} c="#5A4030" />
				<Box p={[x, 2.7, 7.2]} s={[0.44, 0.44, 0.44]} m={glow('#FFE9A8', 0.6)} />
			</group>
		))}
		{board}
	</group>
);
export const eggColliders = (): OBB[] => [
	...EGG.pads.map(([x, hw, h], i) => aabb(`pad${i}`, x, h / 2, EGG.laneZ, hw, h / 2, 0.85)),
	aabb('pad4', EGG.pad4[0], EGG.pad4[2] / 2, EGG.laneZ, EGG.pad4[1], EGG.pad4[2] / 2, 0.85),
	aabb('archA', EGG.startX, 1.6, EGG.laneZ - 1.1, 0.15, 1.6, 0.15),
	aabb('archB', EGG.startX, 1.6, EGG.laneZ + 1.1, 0.15, 1.6, 0.15),
	aabb('barPostA', -2.9, 2.35, EGG.laneZ - 1.15, 0.1, 2.35, 0.1),
	aabb('barPostB', -2.9, 2.35, EGG.laneZ + 1.15, 0.1, 2.35, 0.1),
	aabb('doorPostA', EGG.doorX, 1.6, EGG.laneZ - 1.15, 0.2, 1.6, 0.15),
	aabb('doorPostB', EGG.doorX, 1.6, EGG.laneZ + 1.15, 0.2, 1.6, 0.15),
	aabb('prize', EGG.prizeX, 0.27, EGG.laneZ, 1.2, 0.27, 1.2),
	aabb('hatchery', -9, 2.4, -14, 4.2, 2.6, 4.2),
	...[-9, -5, 5, 9].map((x) => aabb('lampu', x, 1.45, 7.2, 0.22, 1.45, 0.22)),
	aabb('sarang', -10.8, 0.6, 5.6, 1.4, 0.6, 1.4),
	aabb('sarang', 11.5, 0.6, 5.2, 1.3, 0.6, 1.3),
	aabb('batangAyun', -2.9, 4.7, EGG.laneZ, 0.12, 0.12, 1.25),
	aabb('pintuAtas', EGG.doorX, 3.3, EGG.laneZ, 0.25, 0.25, 1.4),
	aabb('gerbangAtas', EGG.startX, 3.3, EGG.laneZ, 0.2, 0.3, 1.3),
];

/* ------------------------------------------------ GARDEN */

export const GARDEN = { gate: { x: 5.2, z: -2.6 }, shed: { x: -8.4, z: -4.6 }, console: { x: 1.2, z: 0.2 } } as const;
const Bed = ({ x, z, n, kind, f, grow = 1, seed = 0 }: { x: number; z: number; n: number; kind: number; f: number; grow?: number; seed?: number }) => (
	<group position={[x, 0, z]}>
		<Box p={[0, 0.14, 0]} s={[n * 0.85 + 0.5, 0.28, 1.3]} c="#8A5A34" />
		<Box p={[0, 0.27, 0]} s={[n * 0.85 + 0.25, 0.1, 1.05]} c="#5E3B22" />
		{Array.from({ length: n }, (_, i) => {
			const px = (i - (n - 1) / 2) * 0.85;
			const s = grow * (0.8 + 0.25 * Math.sin(i * 2.1 + seed));
			const sw = 0.06 * Math.sin(f / 22 + i + seed);
			return (
				<group key={i} position={[px, 0.32, 0]} rotation={[0, i + seed, sw]} scale={Math.max(0.05, s)}>
					{kind === 0 ? (
						<>
							<Box p={[0, 0.35, 0]} s={[0.1, 0.7, 0.1]} c="#4E8F3A" />
							<Box p={[0.14, 0.7, 0]} s={[0.36, 0.32, 0.36]} c="#E5484D" r={0.12} />
							<Box p={[-0.16, 0.45, 0.05]} s={[0.3, 0.08, 0.2]} c="#6BB84F" rot={[0, 0, 0.4]} />
						</>
					) : kind === 1 ? (
						<>
							<Box p={[0, 0.22, 0]} s={[0.55, 0.42, 0.55]} c="#F08A24" r={0.18} />
							<Box p={[0, 0.48, 0]} s={[0.1, 0.16, 0.1]} c="#4E8F3A" />
							<Box p={[0.3, 0.14, 0.1]} s={[0.35, 0.06, 0.3]} c="#5FA544" rot={[0, 0.4, 0.2]} />
						</>
					) : (
						<>
							<Box p={[0, 0.5, 0]} s={[0.1, 1.0, 0.1]} c="#4E8F3A" />
							<Box p={[0, 1.05, 0.04]} s={[0.5, 0.5, 0.1]} c="#FFD43B" r={0.05} />
							<Box p={[0, 1.05, 0.1]} s={[0.22, 0.22, 0.06]} c="#6B4226" />
						</>
					)}
				</group>
			);
		})}
	</group>
);
export const Garden3D = ({ f, gate = 0, grow = 1, fresh = 0 }: { f: number; /** new area gate open 0..1 */ gate?: number; grow?: number; /** plants in the new area */ fresh?: number }) => (
	<group>
		<Floor w={120} d={90} c="#79B356" />
		{[
			[-16, 5, 20, 10, '#86BF60'],
			[14, 8, 18, 9, '#6FA84D'],
			[0, -16, 50, 10, '#6FA84D'],
		].map(([x, z, w, d, c]) => (
			<Tile key={`${x}${z}`} x={x as number} z={z as number} w={w as number} d={d as number} c={c as string} y={0.006} />
		))}
		{/* brown dirt path: an S from the front to the gate */}
		<Tile x={0} z={1.0} w={17} d={2.6} c="#C39A66" y={0.014} />
		<Tile x={5.2} z={-1.2} w={2.6} d={4.4} c="#C39A66" y={0.018} />
		<Tile x={-3.4} z={4.4} w={2.4} d={5.4} c="#B88C57" y={0.02} />
		{[-7, -4.4, -1.6, 1.4, 4.2, 7].map((x, i) => (
			<Box key={x} p={[x, 0.03, 0.7 + (i % 2) * 0.9]} s={[0.7, 0.08, 0.5]} c="#D8C4A0" r={0.03} rot={[0, i, 0]} />
		))}
		<Hills c="#6AA84F" c2="#5B9645" />
		<Clouds f={f} />
		<Bed x={-5.2} z={-2.4} n={5} kind={0} f={f} grow={grow} seed={1} />
		<Bed x={-0.6} z={-2.6} n={4} kind={2} f={f} grow={grow} seed={4} />
		<Bed x={-5.4} z={-4.8} n={5} kind={1} f={f} grow={grow} seed={2} />
		<Bed x={-0.4} z={-5.0} n={4} kind={0} f={f} grow={grow} seed={7} />
		<Bed x={-8.2} z={4.0} n={3} kind={1} f={f} grow={grow} seed={3} />
		<Bed x={8.6} z={4.6} n={3} kind={2} f={f} grow={grow} seed={5} />
		{/* greenhouse */}
		<group position={[-1.5, 0, -10]}>
			<Box p={[0, 0.3, 0]} s={[7.4, 0.6, 4.4]} c="#E8E1D2" />
			<mesh geometry={rbox(7, 3, 4, 0.05)} material={GLASS} position={[0, 2.1, 0]} />
			{[-3.5, -1.2, 1.2, 3.5].map((x) => (
				<Box key={x} p={[x, 2.1, 2.0]} s={[0.12, 3.0, 0.12]} c="#F4F4F4" />
			))}
			<Box p={[0, 3.7, 1.1]} s={[7.4, 0.12, 2.6]} c="#DCEFE6" rot={[0.42, 0, 0]} />
			<Box p={[0, 3.7, -1.1]} s={[7.4, 0.12, 2.6]} c="#DCEFE6" rot={[-0.42, 0, 0]} />
			{[-2, 0, 2].map((x) => (
				<Box key={x} p={[x, 1.2, 0]} s={[1.2, 1.2, 1.2]} c="#4E9A3F" r={0.3} />
			))}
		</group>
		{/* storage shed (hasil panen) */}
		<group position={[GARDEN.shed.x, 0, GARDEN.shed.z]}>
			<Box p={[0, 1.4, 0]} s={[3.0, 2.8, 2.4]} c="#A34E2B" />
			<Box p={[0, 3.0, 0.75]} s={[3.5, 0.18, 1.9]} c="#5C3C20" rot={[0.55, 0, 0]} />
			<Box p={[0, 3.0, -0.75]} s={[3.5, 0.18, 1.9]} c="#5C3C20" rot={[-0.55, 0, 0]} />
			<Box p={[0, 1.0, 1.22]} s={[1.4, 2.0, 0.08]} c="#E9D9BC" />
			<Sign lines={['PENYIMPANAN']} w={2.0} h={0.42} pos={[0, 2.35, 1.26]} bg="#5C3C20" fg="#FFF3D6" />
		</group>
		{/* windmill */}
		<group position={[12.5, 0, -10]}>
			<Cyl p={[0, 2.6, 0]} rt={0.9} rb={1.6} h={5.2} c="#F4EAD2" n={8} />
			<Cyl p={[0, 5.5, 0]} rt={0.1} rb={1.2} h={1.0} c="#A34E2B" n={8} />
			<group position={[0, 4.6, 1.2]} rotation={[0, 0, f / 60]}>
				{[0, 1, 2, 3].map((k) => (
					<group key={k} rotation={[0, 0, (k * Math.PI) / 2]}>
						<Box p={[0, 1.4, 0]} s={[0.5, 2.4, 0.06]} c="#FFFFFF" />
					</group>
				))}
			</group>
		</group>
		{/* the new area: fence + gate + soil ready behind */}
		<group position={[GARDEN.gate.x, 0, GARDEN.gate.z]}>
			{[-4.2, -3.0, -1.8, 1.8, 3.0, 4.2].map((dx) => (
				<Box key={dx} p={[dx, 0.7, 0]} s={[0.18, 1.4, 0.18]} c="#F4F4F4" />
			))}
			{[-3.0, 3.0].flatMap((dx) => [0.5, 1.05].map((y) => <Box key={`${dx}${y}`} p={[dx, y, 0]} s={[2.5, 0.14, 0.08]} c="#EDE6D6" />))}
			{[-1.35, 1.35].map((dx) => (
				<Box key={dx} p={[dx, 1.4, 0]} s={[0.3, 2.8, 0.3]} c="#7A5230" />
			))}
			<Box p={[0, 2.85, 0]} s={[3.2, 0.3, 0.3]} c="#7A5230" />
			{[-1, 1].map((sd) => (
				<group key={sd} position={[sd * 1.2, 0, 0]} rotation={[0, sd * gate * 1.5, 0]}>
					<Box p={[-sd * 0.58, 1.0, 0]} s={[1.14, 1.9, 0.1]} c="#B98552" />
					<Box p={[-sd * 0.58, 1.0, 0.07]} s={[1.1, 0.14, 0.06]} c="#7A5230" rot={[0, 0, sd * 0.9]} />
				</group>
			))}
			<Sign lines={[gate > 0.5 ? 'AREA BARU' : 'SEDANG DIUJI']} w={2.6} h={0.55} pos={[0, 3.35, 0.05]} bg={gate > 0.5 ? '#2E7D32' : '#C2601A'} />
			<group position={[0, 0, -3.4]}>
				{[-2.2, 0.6, 3.2].map((dx, i) => (
					<Bed key={dx} x={dx} z={-(i % 2) * 1.8} n={2} kind={i} f={f} grow={Math.max(0.05, fresh)} seed={i * 3} />
				))}
			</group>
		</group>
		<Tree3D pos={[-14, 0, -8]} s={1.1} c="#4E9A3F" c2="#63B04F" sway={0.02 * Math.sin(f / 40)} />
		<Tree3D pos={[9, 0, -15]} s={1.4} c="#E88FA8" c2="#F3B0C2" sway={0.02 * Math.sin(f / 46)} />
		<Tree3D pos={[18, 0, -4]} s={0.9} c="#4E9A3F" c2="#63B04F" sway={0.02 * Math.sin(f / 38)} />
		<Tree3D pos={[-18, 0, 2]} s={0.8} c="#E88FA8" c2="#F3B0C2" sway={0.02 * Math.sin(f / 42)} />
		{/* foreground props: cart, barrels */}
		<group position={[7.6, 0, 2.6]}>
			<Box p={[0, 0.55, 0]} s={[1.6, 0.5, 1.0]} c="#A97142" />
			{[-0.6, 0.6].map((x) => (
				<Cyl key={x} p={[x, 0.3, 0.55]} rt={0.3} h={0.1} c="#5C3C20" rot={[Math.PI / 2, 0, 0]} />
			))}
			{[-0.4, 0.1, 0.5].map((x, i) => (
				<Box key={x} p={[x, 0.95, 0]} s={[0.42, 0.36, 0.5]} c={['#E5484D', '#F08A24', '#E5484D'][i]} r={0.14} />
			))}
		</group>
	</group>
);
export const gardenColliders = (gate = 0): OBB[] => [
	aabb('bedA', -5.2, 0.2, -2.4, 2.4, 0.2, 0.65),
	aabb('bedB', -0.6, 0.2, -2.6, 1.95, 0.2, 0.65),
	aabb('shed', GARDEN.shed.x, 1.6, GARDEN.shed.z, 1.5, 1.6, 1.2),
	aabb('greenhouse', -1.5, 1.9, -10, 3.6, 1.9, 2.2),
	aabb('gatePostL', GARDEN.gate.x - 1.35, 1.4, GARDEN.gate.z, 0.15, 1.4, 0.15),
	aabb('gatePostR', GARDEN.gate.x + 1.35, 1.4, GARDEN.gate.z, 0.15, 1.4, 0.15),
	aabb('gateBeam', GARDEN.gate.x, 2.95, GARDEN.gate.z, 1.6, 0.35, 0.15),
	...(gate < 0.5 ? [aabb('gateDoors', GARDEN.gate.x, 1.0, GARDEN.gate.z, 1.2, 1.0, 0.06)] : []),
	aabb('cart', 7.6, 0.7, 2.6, 0.8, 0.5, 0.5),
	aabb('bedC', -8.2, 0.5, 4.0, 1.6, 0.5, 0.65),
	aabb('bedD', 8.6, 0.7, 4.6, 1.6, 0.7, 0.65),
	...[-4.2, -3.0, -1.8, 1.8, 3.0, 4.2].map((dx) => aabb('pagar', GARDEN.gate.x + dx, 0.7, GARDEN.gate.z, 0.1, 0.7, 0.1)),
];

/* ------------------------------------------------ EVENT ARENA */

export const EVENT = { stage: { z: -3.2, top: 0.6, w: 11, d: 4.2 }, benches: [4.4, 6.2, 8.0, 9.8] } as const;
/** `gold` 0..1 = Rexlox's golden stage (S08); `lights` 0..1 = show lights; `simple` = plain board instead of the golden stage (S12+). */
export const EventArena3D = ({ f, lights = 1, gold = 0, entry = 0, simple = 0 }: { f: number; lights?: number; gold?: number; entry?: number; simple?: number }) => (
	<group>
		<Floor w={120} d={90} c="#5B4B82" />
		<Tile x={0} z={5} w={16} d={14} c="#6B5A96" y={0.01} />
		<Tile x={0} z={5} w={2.6} d={14} c="#8B78B8" y={0.016} />
		<Tile x={-13} z={-2} w={9} d={16} c="#4F4074" y={0.01} />
		<Tile x={13} z={-2} w={9} d={16} c="#4F4074" y={0.01} />
		<Hills c="#4A3A78" c2="#3F3068" />
		{/* stage */}
		<Box p={[0, 0.3, EVENT.stage.z]} s={[EVENT.stage.w, 0.6, EVENT.stage.d]} c={simple > 0.5 ? '#7B6BA6' : '#3A2B5E'} r={0.05} />
		<Box p={[0, 0.58, EVENT.stage.z]} s={[EVENT.stage.w + 0.1, 0.08, EVENT.stage.d + 0.1]} m={gold > 0.5 ? GOLD : undefined} c="#A594D6" />
		{[-4.5, -3, -1.5, 0, 1.5, 3, 4.5].map((x, i) => (
			<Box key={x} p={[x, 0.3, EVENT.stage.z + EVENT.stage.d / 2 + 0.03]} s={[0.5, 0.3, 0.06]} m={glow(['#FF7AA8', '#FFD25A', '#5EEAD4'][i % 3], lights * (0.35 + 0.35 * Math.max(0, Math.sin(f / 9 + i))))} />
		))}
		{/* steps at the front-left of the stage */}
		<Box p={[-4.2, 0.15, EVENT.stage.z + 2.5]} s={[1.6, 0.3, 0.8]} c="#8B78B8" />
		{/* arch + truss */}
		{[-5.2, 5.2].map((x) => (
			<group key={x}>
				<Box p={[x, 2.9, -5.0]} s={[0.5, 5.8, 0.5]} c="#2B1F48" />
				{[1, 2.2, 3.4, 4.6].map((y, i) => (
					<Box key={y} p={[x, y, -4.7]} s={[0.36, 0.5, 0.08]} m={glow(['#FF7AA8', '#5EEAD4', '#FFD25A', '#A6E57A'][i], lights * 0.8)} />
				))}
			</group>
		))}
		<Box p={[0, 5.9, -5.0]} s={[11, 0.6, 0.6]} c="#2B1F48" />
		<Box p={[0, 3.0, -5.35]} s={[10, 5.2, 0.2]} c="#4C3A7C" />
		{[-3.3, 0, 3.3].map((x, i) => (
			<group key={x} position={[x, 5.5, -4.6]} rotation={[0.35, 0, 0.35 * Math.sin(f / 30 + i * 2) * lights]}>
				<Cyl p={[0, -0.25, 0]} rt={0.18} rb={0.32} h={0.5} c="#1B1430" />
				{lights > 0.1 ? (
					<mesh position={[0, -2.6, 0]} geometry={BEAM} material={beamMat(['#FF9CC0', '#FFE9A8', '#9CEBDD'][i])} renderOrder={3} />
				) : null}
			</group>
		))}
		{gold > 0.02 ? (
			<>
				{[-4.3, 4.3].map((x) => (
					<group key={x} position={[x, 0.62, -4.2]} scale={gold}>
						<Box p={[0, 1.5, 0]} s={[0.5, 3.0, 0.5]} m={GOLD} />
						<Box p={[0, 3.1, 0]} s={[0.8, 0.3, 0.8]} m={GOLD} />
					</group>
				))}
				<Sign lines={['REXLOX', 'SEMUA HADIAH']} w={5.2 * gold} h={1.5 * gold} pos={[0, 4.3, -5.1]} bg="#8C2F45" fg="#FFD25A" border="#FFD25A" />
			</>
		) : simple > 0.5 ? (
			<Sign lines={['PEMBARUAN 1', 'sesuai jadwal']} w={3.2} h={1.3} pos={[0, 3.2, -5.15]} bg="#F4EAD2" fg="#2B2F3F" border="#7B6BA6" />
		) : (
			<Sign lines={['PANGGUNG ACARA']} w={5} h={0.9} pos={[0, 4.4, -5.1]} bg="#6A4BC8" fg="#FFFFFF" border="#E3A8FF" />
		)}
		{/* entrance arch with Rexlox posters (S08) at the far end of the aisle */}
		<group position={[0, 0, 13]}>
			{[-2.6, 2.6].map((x) => (
				<Box key={x} p={[x, 2.2, 0]} s={[0.6, 4.4, 0.6]} c="#2B1F48" />
			))}
			<Box p={[0, 4.6, 0]} s={[5.8, 0.7, 0.6]} c="#2B1F48" />
			<Sign lines={[entry > 0.5 ? 'EVENT REXLOX' : 'PINTU MASUK']} w={4.2} h={0.6} pos={[0, 4.6, -0.34]} rot={[0, Math.PI, 0]} bg="#6A4BC8" fg="#FFD25A" />
		</group>
		{/* benches */}
		{EVENT.benches.map((z) =>
			[-4.2, 4.2].map((x) => (
				<group key={`${x}${z}`} position={[x, 0, z]}>
					<Box p={[0, 0.42, 0]} s={[5.0, 0.12, 0.7]} c="#C9A06A" />
					<Box p={[0, 0.8, 0.32]} s={[5.0, 0.5, 0.1]} c="#B68C56" rot={[0.12, 0, 0]} />
					{[-2.2, 0, 2.2].map((dx) => (
						<Box key={dx} p={[dx, 0.2, 0]} s={[0.14, 0.4, 0.6]} c="#4A3A78" />
					))}
				</group>
			)),
		)}
		{/* bases on both sides (markas): pads with a hut and a collection rack */}
		{[
			[-13, -5, '#FF8A5C'],
			[-13.5, 2.5, '#4FB6E8'],
			[13, -5, '#8BC34A'],
			[13.5, 2.5, '#F2C14E'],
		].map(([x, z, c], i) => (
			<group key={`${x}${z}`} position={[x as number, 0, z as number]}>
				<Box p={[0, 0.1, 0]} s={[5, 0.2, 4.4]} c={c as string} />
				<Box p={[0, 1.4, -1.5]} s={[4.4, 2.6, 1.0]} c="#EDE6F7" />
				<Box p={[0, 2.9, -1.5]} s={[4.8, 0.4, 1.4]} c={c as string} />
				{[-1.4, 0, 1.4].map((dx, k) => (
					<group key={dx} position={[dx, 0.2, 0.3]}>
						<Box p={[0, 0.2, 0]} s={[0.8, 0.4, 0.8]} c="#3A2B5E" />
						<Box p={[0, 0.75 + 0.05 * Math.sin(f / 17 + i + k), 0]} s={[0.5, 0.6, 0.5]} c={['#D63AA0', '#2FB6E8', '#FFD43B', '#8BC34A'][(i + k) % 4]} r={0.16} rot={[0, f / 40 + k, 0]} />
					</group>
				))}
			</group>
		))}
		{/* conveyor along the back with moving blocks */}
		<Box p={[0, 0.5, -9.5]} s={[34, 0.4, 1.6]} c="#2B1F48" />
		{Array.from({ length: 9 }, (_, i) => (
			<Box key={i} p={[((i * 4 + f * 0.03 * (0.2 + 0.8 * Math.min(1, lights + 0.3))) % 34) - 17, 1.05, -9.5]} s={[0.8, 0.8, 0.8]} c={['#D63AA0', '#2FB6E8', '#FFD43B', '#8BC34A', '#FF8A5C'][i % 5]} r={0.2} />
		))}
		{/* city blocks behind */}
		{[-24, -17, -10, -3, 5, 12, 19, 26].map((x, i) => (
			<group key={x}>
				<Box p={[x, 3 + (i % 3) * 1.6, -20 - (i % 2) * 3]} s={[5, 6 + (i % 3) * 3.2, 4]} c={['#6A5BC8', '#8B5AA8', '#4F6BB0'][i % 3]} />
				{[0, 1, 2].map((k) => (
					<Box key={k} p={[x - 1.2 + k * 1.2, 3.5 + (i % 2), -17.9 - (i % 2) * 3]} s={[0.6, 0.8, 0.1]} m={glow('#FFE9A8', 0.4 + 0.2 * ((i + k) % 2))} />
				))}
			</group>
		))}
	</group>
);
const BEAM = new THREE.CylinderGeometry(0.2, 1.1, 5, 20, 1, true);
const BM = new Map<string, THREE.MeshBasicMaterial>();
const beamMat = (c: string) => {
	let m = BM.get(c);
	if (!m) {
		m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide });
		BM.set(c, m);
	}
	return m;
};
export const eventColliders = (gold = 0): OBB[] => [
	aabb('stage', 0, 0.31, EVENT.stage.z, EVENT.stage.w / 2, 0.31, EVENT.stage.d / 2),
	aabb('stageBack', 0, 3.0, -5.35, 5.2, 3.0, 0.25),
	aabb('truss', 0, 5.9, -5.0, 5.5, 0.3, 0.3),
	aabb('archL', -5.2, 2.9, -5.0, 0.25, 2.9, 0.25),
	aabb('archR', 5.2, 2.9, -5.0, 0.25, 2.9, 0.25),
	...EVENT.benches.flatMap((z) => [aabb('bench', -4.2, 0.55, z + 0.15, 2.5, 0.5, 0.45), aabb('bench', 4.2, 0.55, z + 0.15, 2.5, 0.5, 0.45)]),
	...(gold > 0.5 ? [aabb('pillarL', -4.3, 2.2, -4.2, 0.4, 1.6, 0.4), aabb('pillarR', 4.3, 2.2, -4.2, 0.4, 1.6, 0.4)] : []),
];


/** Rexlox's golden stage for the empty event (S08), built on the egg plaza: grows with `k`, statues, chests' backdrop. */
export const GoldStage3D = ({ f, k = 1, open = 1 }: { f: number; k?: number; open?: number }) => {
	const seg = (a: number, b: number) => Math.max(0, Math.min(1, (k - a) / (b - a)));
	return (
		<group>
			<Box p={[0, 0.3 * Math.max(0.02, seg(0, 0.25)), -0.4]} s={[9, 0.6 * Math.max(0.02, seg(0, 0.25)), 3.6]} m={GOLD} r={0.05} />
			{[-4.0, 4.0].map((x) => (
				<group key={x} position={[x, 0.6, -1.6]} scale={Math.max(0.01, seg(0.2, 0.45))}>
					<Box p={[0, 1.7, 0]} s={[0.6, 3.4, 0.6]} m={GOLD} />
					<Box p={[0, 3.5, 0]} s={[0.9, 0.3, 0.9]} m={GOLD} />
				</group>
			))}
			{seg(0.4, 0.6) > 0.02 ? (
				<group position={[0, 0.6, -1.9]}>
					<Box p={[0, 3.6, 0]} s={[8.6, 0.4 + 1.2 * seg(0.4, 0.6), 0.3]} c="#8C2F45" />
					{/* curtain halves slide open at the start */}
					{[-1, 1].map((sd) => (
						<Box key={sd} p={[sd * (1.1 + 2.0 * open), 1.6, 0.0]} s={[2.2 * (1 - 0.6 * open), 3.2, 0.2]} c="#A63C55" />
					))}
				</group>
			) : null}
			{seg(0.55, 0.75) > 0.5 ? <Sign lines={['EVENT REXLOX']} w={6.4} h={0.9} pos={[0, 4.4, -1.7]} bg="#5A1F33" fg="#FFD25A" border="#FFD25A" /> : null}
			{[-3.0, -1.5, 0, 1.5, 3.0].map((x, i) => (
				<Box key={x} p={[x, 0.34, 1.42]} s={[0.6, 0.26, 0.06]} m={glow(['#FF7AA8', '#FFE9A8', '#5EEAD4'][i % 3], seg(0.6, 0.8) * (0.5 + 0.4 * Math.max(0, Math.sin(f / 9 + i))))} />
			))}
			{/* benches in front */}
			{[4.2, 5.8, 7.4, 9.0].map((z) =>
				[-3.6, 3.6].map((x) => (
					<group key={`${x}${z}`} position={[x, 0, z]} scale={[1, Math.max(0.02, seg(0.3, 0.5)), 1]}>
						<Box p={[0, 0.42, 0]} s={[4.4, 0.12, 0.7]} c="#C9A06A" />
						<Box p={[0, 0.8, 0.32]} s={[4.4, 0.5, 0.1]} c="#B68C56" rot={[0.12, 0, 0]} />
						{[-1.9, 0, 1.9].map((dx) => (
							<Box key={dx} p={[dx, 0.2, 0]} s={[0.14, 0.4, 0.6]} c="#7A5230" />
						))}
					</group>
				)),
			)}
		</group>
	);
};
export const goldStageBoxes = (): OBB[] => [
	aabb('panggungEmas', 0, 0.3, -0.4, 4.5, 0.3, 1.8),
	aabb('pilar', -4.0, 2.4, -1.6, 0.45, 1.9, 0.45),
	aabb('pilar', 4.0, 2.4, -1.6, 0.45, 1.9, 0.45),
	aabb('latar', 0, 2.6, -1.9, 4.3, 2.0, 0.2),
	...[4.2, 5.8, 7.4, 9.0].flatMap((z) => [aabb('bangku', -3.6, 0.55, z + 0.15, 2.2, 0.5, 0.45), aabb('bangku', 3.6, 0.55, z + 0.15, 2.2, 0.5, 0.45)]),
];
