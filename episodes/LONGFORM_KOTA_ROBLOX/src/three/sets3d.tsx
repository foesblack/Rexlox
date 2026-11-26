import type { ReactNode } from 'react';
import * as THREE from 'three';
import { mat, rbox } from './Rig3D';
import { Box, Cloud3D, Cyl, glow, Sign } from './props3d';
import { aabb, type OBB } from './kinematics';
import { OFF, type Place } from './places';
import type { Vec3 } from './performer';
import {
	Bench,
	Block3D,
	Building,
	buildingBox,
	Bus3D,
	Cable,
	CentreDoor,
	CounterTower,
	Fence,
	Goods,
	Lamp,
	Lever3D,
	leverBox,
	Pad,
	Plane,
	Road,
	Skyline,
	Slab,
	SPARE_C,
	SpawnPad,
	Stall,
	stallBox,
	SWITCH_C,
	towerBox,
	TrafficCar,
	Tree,
} from './city3d';

/**
 * The eight places of LONGFORM_KOTA_ROBLOX (one city). Every place has its own origin (OFF) so a
 * scene can cut between them; only the place in use is drawn. Local axes: +Z = the usual camera
 * side, −Z = the back of the set, y = height (ground 0).
 *
 *  ROOM      Rexlox's flat (3rd floor): bed, hanging lamp, window + curtains → the city outside
 *  STREET    kampung-kota street: houses, kiosk, lamp posts, a low fence across the pavement
 *  MARKET    market + bus stop: stalls, sacks, road works with blocks
 *  PLAZA     town centre: control building, the two-button desk + panel, the counter tower
 *  PLAY      roads broken into platforms: spawn pad, petugas bridge lane, Rexlox's gap lane, parked bus
 *  OVERPASS  flyover (deck y 5) + moving segment with the bus + apartment balcony + safe deck
 *  ROUTES    three lanes to three switches (A red bridge, B blue service path, C green pattern stairs)
 *            + the centre lane with a moving seat to the centre door and the recovery console
 *  GAME      a real Roblox obby (S15) with a rules board
 */
export { OFF, P, X, type Place } from './places';
export const shiftBoxes = (p: Place, b: OBB[]): OBB[] => b.map((o) => ({ ...o, c: o.c.clone().add(new THREE.Vector3(OFF[p], 0, 0)) }));
export const At = ({ place, children }: { place: Place; children: ReactNode }) => <group position={[OFF[place], 0, 0]}>{children}</group>;

const Clouds = ({ f, y = 18 }: { f: number; y?: number }) => (
	<>
		{[0, 37, 71, 104, 133].map((x0, i) => (
			<Cloud3D key={i} pos={[((((x0 + f * (0.03 + i * 0.006)) % 160) + 160) % 160) - 70, y + (i % 3) * 3, -42 - (i % 2) * 10]} s={1.6} />
		))}
	</>
);
/** Roblox-ified sky decoration: floating obby pieces drifting far away (the whole city is a game now). */
const FloatBits = ({ f, z = -30, n = 7 }: { f: number; z?: number; n?: number }) => (
	<>
		{Array.from({ length: n }, (_, i) => (
			<group key={i} position={[-36 + i * 12, 9 + (i % 3) * 3 + 0.4 * Math.sin(f / 50 + i), z - (i % 2) * 6]} rotation={[0, f / 400 + i, 0]}>
				<Box p={[0, 0, 0]} s={[2.2, 0.5, 2.2]} c={['#5EC3F0', '#FFD43B', '#3FBF4F', '#E5484D'][i % 4]} />
			</group>
		))}
	</>
);
const Ground = ({ w, d, c, x = 0, z = 0 }: { w: number; d: number; c: string; x?: number; z?: number }) => <mesh receiveShadow position={[x, -0.25, z]} geometry={rbox(w, 0.5, d, 0.01)} material={mat(c, 0.92)} />;

/* ================================================= ROOM */

export const ROOM = { bed: { x: -2.7, z: -2.0, top: 0.62 }, lamp: { x: -0.7, z: -0.6, y: 3.0 }, win: { x: 1.7, z: -3.5, w: 2.8, sill: 0.9, top: 2.9 }, ceil: 3.5 } as const;
/** Bedroom: `curtain` 0..1 opens, `lamp` = swing angle (after the bump), `city` 0..1 = Roblox city outside. */
export const Room3D = ({ f, curtain = 0, lamp = 0 }: { f: number; curtain?: number; lamp?: number }) => {
	const W = ROOM.win;
	return (
		<group>
			<Ground w={10} d={9} c="#C9A27A" z={0} />
			{Array.from({ length: 9 }, (_, i) => (
				<Plane key={i} x={-4.5 + i * 1.12} z={0} w={0.04} d={9} c="#B38D66" y={0.014} />
			))}
			<Plane x={0.4} z={0.4} w={3.4} d={2.4} c="#3B6FE0" y={0.018} />
			{/* back wall with the window opening */}
			<Box p={[-2.75, 1.75, -3.6]} s={[4.5, 3.5, 0.2]} c="#E8DCC8" />
			<Box p={[4.35, 1.75, -3.6]} s={[2.5, 3.5, 0.2]} c="#E8DCC8" />
			<Box p={[W.x, W.sill / 2, -3.6]} s={[W.w, W.sill, 0.2]} c="#E8DCC8" />
			<Box p={[W.x, (W.top + ROOM.ceil) / 2, -3.6]} s={[W.w, ROOM.ceil - W.top, 0.2]} c="#E8DCC8" />
			<Box p={[W.x, W.sill + 0.04, -3.45]} s={[W.w + 0.3, 0.08, 0.35]} c="#FFFFFF" />
			<Box p={[W.x, (W.sill + W.top) / 2, -3.62]} s={[0.06, W.top - W.sill, 0.06]} c="#FFFFFF" />
			{/* curtains slide apart */}
			{[-1, 1].map((s) => (
				<Box key={s} p={[W.x + s * (W.w / 4 + (W.w / 4) * 0.82 * curtain), (W.sill + W.top) / 2 + 0.25, -3.4]} s={[W.w / 2 - (W.w / 2) * 0.62 * curtain, W.top - W.sill + 0.7, 0.06]} c="#E5484D" r={0.02} rot={[0, 0, 0.012 * Math.sin(f / 30 + s)]} />
			))}
			<Box p={[W.x, W.top + 0.42, -3.38]} s={[W.w + 0.8, 0.06, 0.06]} c="#3A4052" />
			{/* side walls, ceiling (only the back half, the camera lives in the front half) */}
			<Box p={[-5.0, 1.75, -1.2]} s={[0.2, 3.5, 5.0]} c="#DCCFBA" />
			<Box p={[5.0, 1.75, -1.6]} s={[0.2, 3.5, 4.2]} c="#DCCFBA" />
			<Box p={[0, ROOM.ceil + 0.1, -1.6]} s={[10.2, 0.2, 4.2]} c="#F2EADC" />
			{/* bed */}
			<Box p={[ROOM.bed.x, 0.25, ROOM.bed.z]} s={[2.6, 0.5, 1.7]} c="#7A4B2E" />
			<Box p={[ROOM.bed.x, 0.56, ROOM.bed.z]} s={[2.5, 0.14, 1.6]} c="#FFFFFF" />
			<Box p={[ROOM.bed.x + 0.25, 0.66, ROOM.bed.z + 0.1]} s={[1.9, 0.1, 1.5]} c="#3B6FE0" />
			<Box p={[ROOM.bed.x - 1.0, 0.72, ROOM.bed.z]} s={[0.5, 0.18, 1.0]} c="#F2EFE6" />
			<Box p={[ROOM.bed.x - 1.35, 0.9, ROOM.bed.z]} s={[0.1, 1.3, 1.7]} c="#7A4B2E" />
			{/* desk with a laptop, shelf, poster */}
			<Box p={[3.6, 0.75, -2.9]} s={[1.8, 0.08, 0.9]} c="#9A6B42" />
			{[-0.8, 0.8].map((x) => (
				<Box key={x} p={[3.6 + x, 0.37, -2.9]} s={[0.08, 0.74, 0.8]} c="#5A4030" />
			))}
			<Box p={[3.5, 0.82, -2.85]} s={[0.7, 0.04, 0.45]} c="#2B3346" />
			<Box p={[3.5, 1.05, -3.08]} s={[0.7, 0.45, 0.04]} m={glow('#7AE0FF', 0.5)} rot={[-0.2, 0, 0]} />
			<Box p={[-4.88, 2.2, -1.6]} s={[0.04, 1.2, 0.9]} c="#FFD43B" />
			<Sign lines={['R']} w={0.6} h={0.6} pos={[-4.85, 2.2, -1.6]} rot={[0, Math.PI / 2, 0]} bg="#2F6BE0" fg="#FFFFFF" />
			{/* hanging lamp (swings after the bump) */}
			<group position={[ROOM.lamp.x, ROOM.ceil, ROOM.lamp.z]} rotation={[lamp * 0.6, 0, lamp]}>
				<Box p={[0, -0.12, 0]} s={[0.03, 0.24, 0.03]} c="#3A4052" />
				<Cyl p={[0, -0.38, 0]} rt={0.12} rb={0.36} h={0.3} c="#FFD43B" />
				<Box p={[0, -0.5, 0]} s={[0.22, 0.05, 0.22]} m={glow('#FFF0C0', 1.0)} />
			</group>
			{/* outside: the Roblox city behind the window */}
			<group position={[0, -8, 0]}>
				{[-14, -7, 0, 7, 14, 21].map((x, i) => (
					<Building key={x} p={[x + 1.7, 0, -14 - (i % 2) * 5]} w={5} h={14 + (i % 3) * 5} d={4} c={['#5EC3F0', '#FFD43B', '#E5484D', '#3FBF4F', '#9A8DF0', '#FF8A1E'][i]} seed={i} />
				))}
				<Skyline z={-36} x0={-40} n={14} step={6.5} seed={3} />
			</group>
			<FloatBits f={f} z={-24} n={6} />
			<Clouds f={f} y={12} />
		</group>
	);
};
export const roomColliders = (): OBB[] => [aabb('dinding-belakang', 0, 1.75, -3.6, 5, 1.75, 0.1), aabb('dinding-kiri', -5, 1.75, -1.2, 0.1, 1.75, 2.5), aabb('dinding-kanan', 5, 1.75, -1.6, 0.1, 1.75, 2.1), aabb('kasur', ROOM.bed.x, 0.35, ROOM.bed.z, 1.3, 0.35, 0.85), aabb('meja', 3.6, 0.45, -2.9, 0.9, 0.45, 0.45)];

/* ================================================= STREET */

export const STREET = { fence: { x: 3.6, z0: -3.4, z1: 1.8 }, door: { x: -8.2, z: -3.4 }, kiosk: { x: -5.6, z: -2.8 } } as const;
export const Street3D = ({ f }: { f: number }) => (
	<group>
		<Ground w={60} d={40} c="#8A9E7A" z={-4} />
		<Plane x={0} z={-0.4} w={60} d={5.6} c="#C8C2B4" y={0.014} />
		{Array.from({ length: 30 }, (_, i) => (
			<Plane key={i} x={-29 + i * 2} z={-0.4} w={0.05} d={5.6} c="#B4AE9E" y={0.016} />
		))}
		<Road x={0} z={5.6} len={60} w={6} />
		{/* house row (behind the pavement) */}
		{[-16, -10.4, -4.8, 0.8, 6.4, 12, 17.6].map((x, i) => (
			<Building key={x} p={[x, 0, -6.4]} w={5.2} h={i % 2 ? 5.4 : 7.6} d={4.4} c={['#F2D3A8', '#BFE3C8', '#F5B8A8', '#C8D6F2', '#FFE6A8', '#D8C8F0', '#F2D3A8'][i]} roof={['#C8452E', '#3A4052', '#2E9E6B'][i % 3]} seed={i + 10} />
		))}
		{/* Rexlox's building door */}
		<Box p={[STREET.door.x, 1.2, -4.15]} s={[1.3, 2.4, 0.12]} c="#7A4B2E" />
		<Sign lines={['NO. 3']} w={0.8} h={0.3} pos={[STREET.door.x, 2.65, -4.12]} bg="#10233A" fg="#FFFFFF" />
		{/* kiosk with newspapers */}
		<Box p={[STREET.kiosk.x, 0.55, STREET.kiosk.z]} s={[1.8, 1.1, 1.0]} c="#2E9E6B" />
		<Box p={[STREET.kiosk.x, 2.3, STREET.kiosk.z]} s={[2.0, 0.12, 1.3]} c="#FFD43B" />
		{[-0.85, 0.85].map((x) => (
			<Box key={x} p={[STREET.kiosk.x + x, 1.7, STREET.kiosk.z - 0.4]} s={[0.08, 1.2, 0.08]} c="#3A4052" />
		))}
		{[-0.5, 0, 0.5].map((x) => (
			<Box key={x} p={[STREET.kiosk.x + x, 1.16, STREET.kiosk.z + 0.1]} s={[0.4, 0.04, 0.3]} c="#F2EFE6" />
		))}
		<Sign lines={['KORAN']} w={1.2} h={0.36} pos={[STREET.kiosk.x, 2.6, STREET.kiosk.z + 0.66]} bg="#10233A" fg="#FFD25A" />
		{/* the low fence across the pavement */}
		<Fence p={[STREET.fence.x, 0, (STREET.fence.z0 + STREET.fence.z1) / 2]} len={STREET.fence.z1 - STREET.fence.z0} rot={Math.PI / 2} />
		{[-12, -2, 8, 16].map((x) => (
			<Lamp key={x} p={[x, 0, 2.0]} rot={Math.PI} on={0.2} />
		))}
		{[-14, 10.5].map((x) => (
			<Tree key={x} p={[x, 0, -3.4]} f={f} />
		))}
		<Bench p={[-0.6, 0, -3.0]} />
		<TrafficCar f={f} z={4.2} x0={-30} span={60} speed={0.12} c="#E5484D" />
		<TrafficCar f={f} z={7.0} x0={-30} span={60} speed={0.09} c="#3B6FE0" dir={-1} phase={20} />
		<TrafficCar f={f} z={4.2} x0={-30} span={60} speed={0.12} c="#FFD43B" phase={31} />
		{/* across the road: shops and the skyline */}
		{[-18, -11, -4, 3, 10, 17].map((x, i) => (
			<Building key={x} p={[x, 0, 12]} w={6} h={6 + (i % 3) * 3} d={3} c={['#C8D6F2', '#F5B8A8', '#FFE6A8', '#BFE3C8', '#D8C8F0', '#F2D3A8'][i]} rot={Math.PI} seed={i + 30} />
		))}
		<Skyline z={-30} x0={-50} n={16} step={6.6} seed={11} />
		<FloatBits f={f} z={-26} />
		<Clouds f={f} />
	</group>
);
export const streetColliders = (): OBB[] => [
	...[-16, -10.4, -4.8, 0.8, 6.4, 12, 17.6].map((x, i) => buildingBox(`rumah${i}`, [x, 0, -6.4], 5.2, i % 2 ? 5.4 : 7.6, 4.4)),
	aabb('kios', STREET.kiosk.x, 1.1, STREET.kiosk.z, 1.0, 1.2, 0.65),
	aabb('pagar', STREET.fence.x, 0.4, (STREET.fence.z0 + STREET.fence.z1) / 2, 0.08, 0.4, (STREET.fence.z1 - STREET.fence.z0) / 2),
];

/* ================================================= MARKET */

export const MARKET = { trader: { x: -2.4, z: -0.6 }, pile: { x: -3.6, z: -0.9 }, works: { x: 4.4, z: 0.6 }, stop: { x: 8.6, z: -1.8 }, busZ: 4.4 } as const;
const STALLS: [number, number, number, string][] = [
	[-8.6, -4.6, 0, '#E5484D'],
	[-5.4, -4.6, 0, '#3B6FE0'],
	[-2.2, -4.6, 0, '#3FBF4F'],
	[1.0, -4.6, 0, '#FF8A1E'],
	[-11.6, -1.0, Math.PI / 2, '#9A8DF0'],
	[-3.4, -2.4, 0, '#FFD43B'],
];
/** Market + bus stop. `normal` = after the recovery (S14): no Roblox road works, softer colours. */
export const Market3D = ({ f, normal = false, works = 1 }: { f: number; normal?: boolean; works?: number }) => (
	<group>
		<Ground w={60} d={40} c="#B8AD96" z={-4} />
		{Array.from({ length: 12 }, (_, i) => Array.from({ length: 5 }, (_, j) => ((i + j) % 2 ? <Plane key={`${i}-${j}`} x={-13 + i * 2} z={-5 + j * 2} w={1.96} d={1.96} c="#A89C84" y={0.014} /> : null)))}
		<Road x={0} z={MARKET.busZ + 0.4} len={60} w={6} />
		{STALLS.map(([x, z, r, c], i) => (
			<Stall key={i} p={[x, 0, z]} rot={r} c={c} />
		))}
		<Building p={[-6, 0, -9.5]} w={14} h={6} d={4} c="#E8D8B0" roof="#C8452E" seed={41} />
		<Building p={[8, 0, -9.5]} w={10} h={8} d={4} c="#C8D6F2" seed={42} />
		<Sign lines={['PASAR KOTA']} w={4} h={0.8} pos={[-6, 5.2, -7.45]} bg="#C8452E" fg="#FFFFFF" />
		{/* sack piles around the stalls */}
		{[
			[-7.2, -3.2],
			[0.2, -3.2],
			[-10.2, 0.8],
		].map(([x, z], i) => (
			<Goods key={i} p={[x, 0, z]} />
		))}
		{/* bus stop shelter */}
		<group position={[MARKET.stop.x, 0, MARKET.stop.z]}>
			<Box p={[0, 2.5, 0]} s={[3.6, 0.14, 1.6]} c="#3B6FE0" />
			{[-1.7, 1.7].map((x) => (
				<Box key={x} p={[x, 1.25, -0.7]} s={[0.12, 2.5, 0.12]} c="#3A4052" />
			))}
			<Box p={[0, 1.4, -0.75]} s={[3.4, 1.6, 0.05]} c="#BFE6FF" />
			<Bench p={[0, 0, -0.35]} />
			<Sign lines={['HALTE']} w={1.2} h={0.36} pos={[1.4, 2.9, 0.1]} bg="#10233A" fg="#FFFFFF" />
		</group>
		{/* road works with Roblox blocks (S03) */}
		{!normal && works > 0 ? (
			<group position={[MARKET.works.x, 0, MARKET.works.z]}>
				{[
					[-0.6, 0, -0.9],
					[0.4, 0, -0.9],
				].map(([x, y, z], i) => (
					<Block3D key={i} p={[x, 0.25 + y, z]} s={[0.9, 0.5, 0.9]} c="#A8B0BE" />
				))}
				<Block3D p={[-0.1, 0.75, -0.9]} s={[0.9, 0.5, 0.9]} c="#FFC83D" />
				{[-1.4, 1.3].map((x) => (
					<group key={x} position={[x, 0, 0.2]}>
						<Cyl p={[0, 0.35, 0]} rt={0.06} rb={0.28} h={0.7} c="#FF7A1A" />
						<Box p={[0, 0.02, 0]} s={[0.6, 0.04, 0.6]} c="#2B2F3F" />
					</group>
				))}
			</group>
		) : null}
		{[-14, -1, 12].map((x) => (
			<Lamp key={x} p={[x, 0, 2.2]} rot={Math.PI} />
		))}
		<TrafficCar f={f} z={3.6} x0={-30} span={60} speed={0.1} c="#9A8DF0" phase={10} />
		<TrafficCar f={f} z={6.6} x0={-30} span={60} speed={0.11} c="#FFFFFF" dir={-1} phase={40} />
		{[-18, -11, -4, 3, 10, 17].map((x, i) => (
			<Building key={x} p={[x, 0, 13]} w={6} h={5 + (i % 3) * 3} d={3} c={['#F5B8A8', '#FFE6A8', '#BFE3C8', '#D8C8F0', '#F2D3A8', '#C8D6F2'][i]} rot={Math.PI} seed={i + 50} />
		))}
		<Skyline z={-30} x0={-50} n={16} step={6.6} seed={21} />
		{!normal ? <FloatBits f={f} z={-24} /> : null}
		<Clouds f={f} />
	</group>
);
export const marketColliders = (): OBB[] => [...STALLS.map(([x, z, r], i) => stallBox(`lapak${i}`, [x, 0, z], r)), buildingBox('pasar', [-6, 0, -9.5], 14, 6, 4), aabb('halte', MARKET.stop.x, 1.3, MARKET.stop.z - 0.7, 1.8, 1.3, 0.2)];

/* ================================================= PLAZA */

export const PLAZA = { desk: { x: -1.0, z: -2.3, top: 1.0 }, tower: [7.6, 0, -6.2] as Vec3, hall: { z: -9.5 } } as const;
/**
 * Two-button desk; the user stands on its +Z side facing −Z (the panel above faces the user and the camera
 * side). MODE (red) at local x +0.5 = under the user's right hand, PULIHKAN (green) at x −0.5.
 * `p` = (centre x, top height, centre z).
 */
export const Desk3D = ({ p, yaw = 0, pressMode = 0, pressRestore = 0, modeOn = false }: { p: Vec3; yaw?: number; pressMode?: number; pressRestore?: number; modeOn?: boolean }) => (
	<group position={[p[0], 0, p[2]]} rotation={[0, yaw, 0]}>
		<Box p={[0, (p[1] - 0.12) / 2, 0]} s={[1.9, p[1] - 0.12, 0.8]} c="#33405C" />
		<Box p={[0, p[1] - 0.06, 0]} s={[2.0, 0.12, 0.9]} c="#202A40" />
		{[
			[0.5, '#E5484D', pressMode, modeOn],
			[-0.5, '#3FBF4F', pressRestore, false],
		].map(([x, c, pr, on], i) => (
			<group key={i}>
				<Cyl p={[x as number, p[1] + 0.02, 0]} rt={0.26} h={0.06} c="#10182A" />
				<Cyl p={[x as number, p[1] + 0.06 - 0.04 * (pr as number), 0]} rt={0.21} h={0.08} m={glow(c as string, (on as boolean) || (pr as number) > 0.4 ? 1.3 : 0.45)} />
			</group>
		))}
		<Sign lines={['MODE']} w={0.7} h={0.22} pos={[0.5, p[1] - 0.3, 0.46]} bg="#5A1418" fg="#FFFFFF" />
		<Sign lines={['PULIHKAN']} w={0.7} h={0.22} pos={[-0.5, p[1] - 0.3, 0.46]} bg="#14502A" fg="#FFFFFF" />
	</group>
);
/** Plaza tiles that lift into obby platforms when MODE PERMAINAN starts (`k` 0..1, staggered). */
const LIFT: [number, number, number][] = [
	[-8.8, 3.2, 0.9],
	[-6.6, 5.2, 1.6],
	[-4.4, 6.4, 0.6],
	[5.4, 5.6, 1.2],
	[7.6, 3.8, 2.0],
	[9.8, 1.6, 0.8],
	[-10.6, -1.0, 1.4],
	[11.2, -2.4, 2.4],
];
export const Plaza3D = ({ f, tower, towerFlash = -999, hall = 1, lift = 0 }: { f: number; tower: number | null; towerFlash?: number; hall?: number; lift?: number }) => (
	<group>
		<Ground w={70} d={50} c="#B8B4A8" z={-4} />
		{Array.from({ length: 10 }, (_, i) => Array.from({ length: 6 }, (_, j) => ((i + j) % 2 ? <Plane key={`${i}-${j}`} x={-10 + i * 2.2} z={-6 + j * 2.2} w={2.16} d={2.16} c="#A8A498" y={0.014} /> : null)))}
		<Cyl p={[0, 0.02, 0.6]} rt={3.2} h={0.04} c="#C8C2B0" n={40} />
		{/* control building */}
		{hall > 0 ? (
			<group>
				<Building p={[0, 0, PLAZA.hall.z]} w={16} h={7} d={4} c="#3B4A6B" roof="#22304A" seed={61} />
				<Box p={[0, 1.6, PLAZA.hall.z + 2.02]} s={[2.4, 3.2, 0.1]} c="#14304F" />
				<Sign lines={['PUSAT PENGATURAN KOTA']} w={7} h={0.9} pos={[0, 5.4, PLAZA.hall.z + 2.08]} bg="#10233A" fg="#5EEAD4" />
			</group>
		) : null}
		<CounterTower p={PLAZA.tower} value={tower} f={f} flashAt={towerFlash} rot={-0.35} />
		{lift > 0
			? LIFT.map(([x, z, h], i) => {
					const k = Math.max(0, Math.min(1, lift * 1.6 - i * 0.08));
					return k > 0 ? <Pad key={i} p={[x, h * k * k * (3 - 2 * k), z]} w={2.1} d={2.1} c={['#5EC3F0', '#FFD43B', '#3FBF4F', '#E5484D'][i % 4]} bob={0.05 * Math.sin(f / 26 + i) * k} /> : null;
				})
			: null}
		{[-9, 9].map((x) => (
			<Tree key={x} p={[x, 0, -3.6]} f={f} />
		))}
		{[-6.5, 4].map((x) => (
			<Bench key={x} p={[x, 0, 2.6]} rot={Math.PI} />
		))}
		{[-12, 12].map((x) => (
			<Lamp key={x} p={[x, 0, 1]} rot={x > 0 ? Math.PI : 0} />
		))}
		{[-22, -14, 14, 22].map((x, i) => (
			<Building key={x} p={[x, 0, -12 - (i % 2) * 3]} w={6} h={9 + (i % 3) * 4} d={4} c={['#C8D6F2', '#FFE6A8', '#F5B8A8', '#BFE3C8'][i]} seed={i + 70} />
		))}
		<Skyline z={-34} x0={-50} n={16} step={6.6} seed={31} />
		<FloatBits f={f} z={-28} />
		<Clouds f={f} />
	</group>
);
export const plazaColliders = (hall = 1): OBB[] => [...(hall > 0 ? [buildingBox('gedung-pusat', [0, 0, PLAZA.hall.z], 16, 7, 4)] : []), ...towerBox(PLAZA.tower), aabb('meja', PLAZA.desk.x, 0.55, PLAZA.desk.z, 1.0, 0.6, 0.45)];

/* ================================================= PLAY */

export const PLAY = { spawn: [-9, 0, 1.2] as Vec3, laneP: -3.4, laneR: 0.9, pads: [-3.4, -0.8, 1.8, 4.4] as const, x0: -5.4, x1: 6.2, bus: [10.4, 0, -4.4] as Vec3, tower: [12.6, 0, -9.5] as Vec3, laneFast: 4.2 } as const;
/**
 * The roads broken into platforms. `bridge` 0..1 = petugas' continuous bridge built (lane P), `gaps` =
 * Rexlox removed the filler blocks between his pads (lane R), `fast` = speed lane on.
 */
export const Play3D = ({ f, tower, towerFlash = -999, bridge = 1, gaps = 1, spawnFlash = [], dull = 0 }: { f: number; tower: number | null; towerFlash?: number; bridge?: number; gaps?: number; spawnFlash?: number[]; dull?: number }) => {
	const fill = 1 - gaps;
	return (
		<group>
			{/* the void (fog floor far below) */}
			<mesh position={[0, -7, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noCollide: true }}>
				<planeGeometry args={[140, 90]} />
				<meshStandardMaterial color={dull ? '#3A4A68' : '#6E8FC8'} roughness={1} />
			</mesh>
			{/* start ground and end ground (pieces of the old road) */}
			<Slab p={[-10, -0.4, 0]} s={[9.2, 0.8, 14]} c="#5A6070" />
			<Slab p={[11.6, -0.4, -1]} s={[10.8, 0.8, 16]} c="#5A6070" />
			<Road x={-10} z={0} len={9.2} w={5} y={0.002} />
			<Road x={11.6} z={0} len={10.8} w={5} y={0.002} />
			<SpawnPad p={PLAY.spawn} f={f} flash={spawnFlash} />
			<Sign lines={['TITIK AMAN']} w={1.8} h={0.42} pos={[PLAY.spawn[0], 2.4, PLAY.spawn[2] - 1.4]} bg="#10233A" fg="#5EEAD4" />
			<Box p={[PLAY.spawn[0], 1.2, PLAY.spawn[2] - 1.42]} s={[0.12, 2.4, 0.12]} c="#3A4052" />
			{/* lane P: petugas' continuous bridge grows from the start ground */}
			{Array.from({ length: 12 }, (_, i) => {
				const k = Math.max(0, Math.min(1, bridge * 12 - i));
				return <Block3D key={i} p={[PLAY.x0 + 0.5 + i, -0.25, PLAY.laneP]} s={[1, 0.5, 1.6]} c={i % 2 ? '#A8B0BE' : '#B8C0CE'} k={k} />;
			})}
			{/* lane R: Rexlox's pads + the filler blocks he removes */}
			{PLAY.pads.map((x, i) => (
				<Pad key={x} p={[x, 0, PLAY.laneR]} c={['#5EC3F0', '#FFD43B', '#3FBF4F', '#E5484D'][i]} bob={0.04 * Math.sin(f / 30 + i)} />
			))}
			{fill > 0 ? [-4.6, -2.1, 0.5, 3.1, 5.4].map((x) => <Block3D key={x} p={[x, -0.25, PLAY.laneR]} s={[0.9, 0.5, 1.6]} c="#A8B0BE" k={fill} />) : null}
			{/* speed lane (pegawai's fast route) */}
			{Array.from({ length: 12 }, (_, i) => (
				<Block3D key={i} p={[PLAY.x0 + 0.5 + i, -0.25, PLAY.laneFast]} s={[1, 0.5, 1.2]} c="#22A6B3" studs={false} />
			))}
			{Array.from({ length: 6 }, (_, i) => (
				<Box key={i} p={[PLAY.x0 + 1 + i * 2 + ((f * 0.05) % 2), 0.03, PLAY.laneFast]} s={[0.5, 0.04, 0.5]} m={glow('#5EEAD4', 0.9)} rot={[0, Math.PI / 4, 0]} />
			))}
			{/* parked bus + its settings board */}
			<Bus3D p={PLAY.bus} yaw={0} f={f} door={0.8} />
			<CounterTower p={PLAY.tower} value={tower} f={f} flashAt={towerFlash} rot={-0.4} />
			<Building p={[-14, 0, -12]} w={8} h={10} d={4} c="#C8D6F2" seed={81} />
			<Building p={[18, 0, -12]} w={7} h={13} d={4} c="#FFE6A8" seed={82} />
			<Skyline z={-36} x0={-50} n={16} step={6.6} seed={41} />
			<FloatBits f={f} z={-26} />
			<Clouds f={f} />
		</group>
	);
};
export const playColliders = (): OBB[] => [...towerBox(PLAY.tower), aabb('bus', PLAY.bus[0], 1.25, PLAY.bus[2], 2.8, 1.25, 1.1)];
/** Top height of lane R at x (pads + gaps). */
export const padTop = () => 0;

/* ================================================= OVERPASS */

/**
 * Flyover: main deck (top y 5) x −26…0; gap; moving segment (length 7.6) from x 1.2 + shift, carrying the
 * bus (segment-local x 0.5…6.1); apartment building with the balcony slab (top y 6) whose front edge is at
 * x 11.2. Rexlox hangs at x 10.7 (feet y 3.83, head clear of the slab edge); the support column and block stairs rise beneath.
 */
export const OVER = { deckY: 5, deckEnd: 0, segX0: 1.2, segLen: 7.6, busC: 3.3, edgeX: 11.2, slabTop: 6.0, hangX: 10.7, hangY: 3.83, safe: [-16, -6] as const } as const;
/** World y of the segment top at a world x for a shift / tilt (front end sinks). */
export const segY = (x: number, shift: number, tilt: number) => OVER.deckY - Math.sin(tilt) * Math.max(0, x - (OVER.segX0 + shift));
/** Support column under the hang (4 blocks, bottom up) + block stairs (12 steps) beside it. */
export const SUPPORT_H = OVER.hangY / 4;
export const SUPPORT: Vec3[] = [0, 1, 2, 3].map((i) => [OVER.hangX, SUPPORT_H / 2 + i * SUPPORT_H, 0] as Vec3);
export const STAIRS: Vec3[] = Array.from({ length: 12 }, (_, i) => [OVER.hangX, 0.25 + i * 0.5, 7.0 - i * 0.48] as Vec3);
export const Overpass3D = ({
	f,
	shift,
	tilt,
	gantry,
	gantryFlash = -999,
	support = 0,
	stairs = 0,
	bridge = 0,
	ground = true,
}: {
	f: number;
	shift: number;
	tilt: number;
	gantry: number | null;
	gantryFlash?: number;
	/** blocks of the support column placed (0..4, fractional = pop) */
	support?: number;
	/** steps placed (0..12) */
	stairs?: number;
	/** railed bridge from the deck end to the segment (0..1) */
	bridge?: number;
	ground?: boolean;
}) => {
	const D = OVER.deckY;
	const bLen = OVER.segX0 + shift + 0.6;
	return (
		<group>
			{/* ground level: closed road + safe area */}
			{ground ? (
				<>
					<Ground w={90} d={50} c="#8A9E7A" z={0} />
					<Road x={0} z={0} len={90} w={7} />
					<Plane x={-8} z={8.5} w={26} d={7} c="#C8C2B4" y={0.016} />
					{[-30, -20, -10].map((x) => (
						<Building key={x} p={[x, 0, -11]} w={8} h={11 + (x % 3)} d={5} c={['#C8D6F2', '#F5B8A8', '#BFE3C8'][Math.abs(x / 10) % 3]} seed={x} />
					))}
					<Skyline z={-34} x0={-60} n={18} step={7} seed={51} />
				</>
			) : null}
			{/* main deck with pillars and rails */}
			<Slab p={[-13, D - 0.4, 0]} s={[26, 0.8, 4.8]} c="#7A8090" />
			<Plane x={-13} z={0} w={26} d={4.6} c="#4A4F5C" y={D + 0.012} />
			{Array.from({ length: 8 }, (_, i) => (
				<Plane key={i} x={-25 + i * 3.2} z={0} w={1.4} d={0.14} c="#F2F2E8" y={D + 0.02} />
			))}
			{[-22, -14, -6].map((x) => (
				<Box key={x} p={[x, (D - 0.8) / 2, 0]} s={[1.2, D - 0.8, 1.6]} c="#6A7080" />
			))}
			{[-2.45, 2.45].map((z) => (
				<Box key={z} p={[-13, D + 0.45, z]} s={[26, 0.9, 0.16]} c="#C8CED8" />
			))}
			<Box p={[-0.15, D - 0.4, 0]} s={[0.3, 0.9, 4.9]} c="#FFD43B" />
			{/* gantry with the counter (over the safe deck) */}
			<group position={[-9, D, -2.2]}>
				<CounterTower p={[0, 0, 0]} value={gantry} f={f} flashAt={gantryFlash} h={2.4} />
			</group>
			<Box p={[-4.2, D + 0.4, -1.6]} s={[0.9, 0.8, 0.9]} c="#FF7A1A" />
			{/* moving segment + its pillar stub */}
			<group position={[OVER.segX0 + shift, D, 0]} rotation={[0, 0, -tilt]}>
				<Slab p={[OVER.segLen / 2, -0.4, 0]} s={[OVER.segLen, 0.8, 4.8]} c="#7A8090" />
				<Plane x={OVER.segLen / 2} z={0} w={OVER.segLen} d={4.6} c="#4A4F5C" y={0.012} />
				{[-2.45, 2.45].map((z) => (
					<Box key={z} p={[OVER.segLen / 2, 0.45, z]} s={[OVER.segLen, 0.9, 0.16]} c="#C8CED8" />
				))}
				<Box p={[OVER.segLen - 0.1, -0.4, 0]} s={[0.2, 0.9, 4.9]} c="#E5484D" />
				<Box p={[0.1, -0.4, 0]} s={[0.2, 0.9, 4.9]} c="#E5484D" />
			</group>
			<Box p={[5, (D - 1.6) / 2, 0]} s={[1.0, D - 1.6, 1.4]} c="#6A7080" />
			{/* railed bridge (blocks) over the gap */}
			{bridge > 0
				? Array.from({ length: Math.ceil(bLen / 0.6) }, (_, i) => {
						const k = Math.max(0, Math.min(1, bridge * Math.ceil(bLen / 0.6) - i));
						return (
							<group key={i}>
								<Block3D p={[-0.3 + i * 0.6, D - 0.25, 0.6]} s={[0.6, 0.5, 2.0]} c={SPARE_C} k={k} studs={false} />
								<Block3D p={[-0.3 + i * 0.6, D + 0.5, 1.65]} s={[0.6, 1.0, 0.12]} c="#E8EEF2" k={k} studs={false} />
								<Block3D p={[-0.3 + i * 0.6, D + 0.5, -0.45]} s={[0.6, 1.0, 0.12]} c="#E8EEF2" k={k} studs={false} />
							</group>
						);
					})
				: null}
			{/* apartment building with the balcony */}
			<group>
				<mesh castShadow receiveShadow position={[16, 7, 0]} geometry={rbox(6.4, 14, 9, 0.05)} material={mat('#F2D3A8', 0.85)} />
				{Array.from({ length: 7 }, (_, r) =>
					[-3, 0, 3].map((z) => <Box key={`${r}${z}`} p={[12.79, 1.4 + r * 1.9, z]} s={[0.04, 1.0, 1.0]} c={r % 2 ? '#BFE6FF' : '#9FD6FF'} />),
				)}
				<Slab p={[12.0, OVER.slabTop - 0.1, 0]} s={[1.6, 0.2, 3.4]} c="#E8E0CC" />
				{[-1.65, 1.65].map((z) => (
					<Box key={z} p={[12.0, OVER.slabTop + 0.45, z]} s={[1.6, 0.9, 0.1]} c="#C8CED8" />
				))}
				{[-1.2, 1.2].map((z) => (
					<Box key={z} p={[11.25, OVER.slabTop + 0.45, z]} s={[0.1, 0.9, 1.0]} c="#C8CED8" />
				))}
				<Box p={[12.78, OVER.slabTop + 1.1, 0]} s={[0.06, 2.2, 1.0]} c="#7A4B2E" />
			</group>
			{/* support column + block stairs (built from below during the hang) */}
			{SUPPORT.map((p, i) => (
				<Block3D key={`s${i}`} p={p} s={[0.95, SUPPORT_H, 1.0]} c="#A8B0BE" k={Math.max(0, Math.min(1, support - i))} />
			))}
			{STAIRS.map((p, i) => (
				<Block3D key={`t${i}`} p={p} s={[1.0, 0.5, 0.6]} c={i % 2 ? '#FFC83D' : '#FFD86A'} k={Math.max(0, Math.min(1, stairs - i))} />
			))}
			{STAIRS.map((p, i) => {
				const k = Math.max(0, Math.min(1, stairs - i));
				return k > 0 && i > 0 ? <Block3D key={`u${i}`} p={[p[0], p[1] / 2 - 0.125, p[2]]} s={[1.0, Math.max(0.01, p[1] - 0.25), 0.6]} c="#E0C070" k={k} studs={false} /> : null;
			})}
			<FloatBits f={f} z={-28} />
			<Clouds f={f} y={20} />
		</group>
	);
};
export const overpassColliders = (shift: number): OBB[] => [
	aabb('dek', -13, OVER.deckY - 0.4, 0, 13, 0.4, 2.4),
	aabb('segmen', OVER.segX0 + shift + OVER.segLen / 2, OVER.deckY - 0.4, 0, OVER.segLen / 2, 0.4, 2.4),
	aabb('gedung', 16, 7, 0, 3.2, 7, 4.5),
	aabb('balkon', 12.0, OVER.slabTop - 0.1, 0, 0.8, 0.1, 1.7),
];

/* ================================================= ROUTES */

/**
 * Three lanes from the meeting point (front, z 2…7) to the switches, and the centre lane to the door.
 *  A red   x −8: gap z −2.4…−6.2 bridged by petugas from the low building (x −11)   → lever at (−8, 0, −8)
 *  C green x −3: pattern stairs (5 risers, two up / one down) → top platform y 2   → lever at (−3, 2, −8.4)
 *  centre  x  2: gap z −5…−8 with the moving seat at z −6.5 → platform → door (z −11) → console (z −13.4)
 *  B blue  x  9.4: service path behind the block at x 5…8                          → lever at (9.4, 0, −10)
 */
export const ROUTES = {
	A: { lever: [-8, 0, -8] as Vec3, gap: [-2.4, -6.2] as const },
	B: { lever: [9.4, 0, -10] as Vec3 },
	C: { lever: [-3, 2, -8.4] as Vec3, steps: [-2.6, -3.5, -4.4, -5.3, -6.2] as const },
	mid: { x: 2, gap: [-5, -8] as const, seatZ: -6.5, door: -11, console: [3.3, 0, -13.4] as Vec3 },
	/** spare pile beside the centre lane, at the near edge of its gap */
	spare: [3.9, 0, -2.4] as Vec3,
} as const;
/** Pattern of the green stairs / the moving seat: two up, one down, repeat (period 90 frames). Height 0..1 of riser i. */
export const patternAt = (f: number, i: number) => {
	const ph = (((f + i * 30) % 90) + 90) % 90;
	const t = ph / 90;
	// up (0→1) over the first two thirds, down over the last third, smooth
	const u = t < 2 / 3 ? t / (2 / 3) : 1 - (t - 2 / 3) / (1 / 3);
	return u * u * (3 - 2 * u);
};
export const Routes3D = ({
	f,
	bridgeA = 0,
	levers = [0, 0, 0],
	door = 0,
	spare = 4,
	gapFill = 0,
	seatY = 0,
	lamps = [0, 0, 0],
	restore = 0,
}: {
	f: number;
	/** petugas bridge on lane A (0..1) */
	bridgeA?: number;
	levers?: number[];
	door?: number;
	/** spare blocks still in the pile (0..4) */
	spare?: number;
	/** spare blocks laid in the centre gap (0..3) */
	gapFill?: number;
	/** moving seat height 0..1 (its cycle) */
	seatY?: number;
	lamps?: number[];
	/** recovery wave 0..1 (S13): floating bits sink, colours soften */
	restore?: number;
}) => {
	const R = ROUTES;
	return (
		<group>
			<mesh position={[0, -7, -4]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noCollide: true }}>
				<planeGeometry args={[140, 90]} />
				<meshStandardMaterial color="#6E8FC8" roughness={1} />
			</mesh>
			{/* front meeting ground */}
			<Slab p={[0, -0.4, 4.6]} s={[26, 0.8, 7.2]} c="#8A8F9E" />
			{/* lane A */}
			<Slab p={[-8, -0.4, 0]} s={[2.4, 0.8, 4.0]} c="#7A8090" />
			<Slab p={[-8, -0.4, -8.2]} s={[3.0, 0.8, 4.0]} c="#7A8090" />
			{Array.from({ length: 8 }, (_, i) => (
				<Block3D key={i} p={[-8, -0.25, R.A.gap[0] - 0.24 - i * 0.48]} s={[1.6, 0.5, 0.48]} c="#A8B0BE" k={Math.max(0, Math.min(1, bridgeA * 8 - i))} studs={false} />
			))}
			<Building p={[-11.6, 0, -4.2]} w={3} h={3} d={5} c="#BFE3C8" seed={91} />
			<Slab p={[-11.6, -0.4, -4.2]} s={[3.2, 0.8, 5.4]} c="#7A8090" />
			{/* lane C: pattern stairs */}
			<Slab p={[-3, -0.4, -0.6]} s={[2.0, 0.8, 3.0]} c="#7A8090" />
			{R.C.steps.map((z, i) => {
				const h = 0.25 + 0.4 * i + 0.5 * patternAt(f, i);
				return <Block3D key={z} p={[-3, h / 2 - 0.4, z]} s={[1.6, h + 0.8, 0.8]} c={['#3FBF4F', '#5FD06A', '#3FBF4F', '#5FD06A', '#3FBF4F'][i]} studs={false} />;
			})}
			<Slab p={[-3, 1.6, -8.4]} s={[2.6, 0.8, 2.4]} c="#7A8090" />
			{/* centre lane */}
			<Slab p={[R.mid.x, -0.4, -1.5]} s={[2.4, 0.8, 7.0]} c="#7A8090" />
			<Slab p={[R.mid.x, -0.4, -10.2]} s={[3.2, 0.8, 4.4]} c="#7A8090" />
			<Slab p={[R.mid.x + 0.3, -0.4, -13.6]} s={[5.0, 0.8, 3.0]} c="#7A8090" />
			<Block3D p={[R.mid.x, -0.25 - 0.6 + 0.6 * seatY, R.mid.seatZ]} s={[1.6, 0.5, 0.9]} c="#9A8DF0" studs={false} />
			<Box p={[R.mid.x, -0.62 + 0.6 * seatY, R.mid.seatZ]} s={[0.4, 0.06, 0.4]} m={glow('#E3A8FF', 0.8)} />
			{[-5.5, -7.5].map((z, i) => (
				<Block3D key={z} p={[R.mid.x, -0.25, z]} s={[1.6, 0.5, 1.0]} c={SPARE_C} k={Math.max(0, Math.min(1, gapFill - i))} />
			))}
			<CentreDoor p={[R.mid.x, 0, R.mid.door]} open={door} lamps={lamps} f={f} />
			{/* recovery console beyond the door */}
			<group position={[R.mid.console[0], 0, R.mid.console[2]]}>
				<Box p={[0, 0.55, 0]} s={[0.8, 1.1, 1.4]} c="#33405C" />
				<Box p={[-0.05, 1.14, 0]} s={[0.9, 0.08, 1.5]} c="#202A40" />
			</group>
			{/* lane B: block building + service path */}
			<Building p={[6.5, 0, -5]} w={3.2} h={6} d={6} c="#C8D6F2" seed={92} />
			<Slab p={[9.4, -0.4, -4.6]} s={[2.0, 0.8, 13]} c="#7A8090" />
			<Slab p={[6.4, -0.4, -5]} s={[3.6, 0.8, 6.4]} c="#7A8090" />
			{/* levers */}
			<Lever3D p={R.A.lever} c={SWITCH_C.A} on={levers[0]} f={f} />
			<Lever3D p={R.B.lever} c={SWITCH_C.B} on={levers[1]} f={f} />
			<Lever3D p={R.C.lever} c={SWITCH_C.C} on={levers[2]} f={f} />
			{[
				['A', R.A.lever],
				['B', R.B.lever],
				['C', R.C.lever],
			].map(([k, p]) => (
				<Sign key={k as string} lines={[k as string]} w={0.6} h={0.6} pos={[(p as Vec3)[0] + 0.8, (p as Vec3)[1] + 1.9, (p as Vec3)[2] - 0.3]} bg={SWITCH_C[k as 'A' | 'B' | 'C']} fg="#FFFFFF" />
			))}
			{/* cables from each lever to the door lamps */}
			<Cable pts={[[-8, -9], [-8, -10.7], [0.6, -10.7]]} c={SWITCH_C.A} k={lamps[0]} />
			<Cable pts={[[9.4, -10.7], [3.6, -10.7]]} c={SWITCH_C.B} k={lamps[1]} />
			<Cable pts={[[-3, -9.6], [-3, -10.6], [0.8, -10.6]]} c={SWITCH_C.C} k={lamps[2]} y={0.03} />
			{/* the spare pile (planted in S10) */}
			{Array.from({ length: 4 }, (_, i) => (
				<Block3D key={i} p={[R.spare[0], 0.25 + Math.floor(i / 2) * 0.5, R.spare[2] + (i % 2) * 1.05]} s={[1.0, 0.5, 1.0]} c={SPARE_C} k={i < spare ? 1 : 0} />
			))}
			<Building p={[-18, 0, -14]} w={7} h={12} d={4} c="#FFE6A8" seed={93} />
			<Building p={[17, 0, -15]} w={8} h={15} d={4} c="#F5B8A8" seed={94} />
			<Skyline z={-34} x0={-50} n={16} step={6.6} seed={61} />
			{restore < 1 ? (
				<group position={[0, -12 * restore, 0]}>
					<FloatBits f={f} z={-26} />
				</group>
			) : null}
			<Clouds f={f} y={20} />
		</group>
	);
};
export const routesColliders = (): OBB[] => [
	buildingBox('gedung-B', [6.5, 0, -5], 3.2, 6, 6),
	buildingBox('gedung-bawah', [-11.6, 0, -4.2], 3, 3, 5),
	leverBox(ROUTES.A.lever),
	leverBox(ROUTES.B.lever),
	leverBox(ROUTES.C.lever),
	aabb('dinding-pintu-kiri', ROUTES.mid.x - 4.4, 2.4, ROUTES.mid.door, 3.2, 2.4, 0.3),
	aabb('dinding-pintu-kanan', ROUTES.mid.x + 4.4, 2.4, ROUTES.mid.door, 3.2, 2.4, 0.3),
	aabb('konsol', ROUTES.mid.console[0], 0.6, ROUTES.mid.console[2], 0.4, 0.6, 0.7),
];

/* ================================================= GAME (S15) */

export const GAME = { edge: 3.4, board: [1.2, 1.9, -2.3] as Vec3 } as const;
export const Game3D = ({ f }: { f: number }) => (
	<group>
		<Slab p={[-1.5, -0.5, 0]} s={[9.8, 1.0, 7]} c="#3FBF4F" />
		<Plane x={-1.5} z={0} w={9.6} d={6.8} c="#5FD06A" y={0.012} />
		<Box p={[GAME.edge - 0.1, 0.02, 0]} s={[0.2, 0.04, 6.8]} c="#FFFFFF" />
		{[
			[6.4, 0.6, -0.4, '#E5484D'],
			[9.6, 1.2, 0.6, '#FFD43B'],
			[12.8, 1.6, -0.6, '#3B6FE0'],
			[16.4, 2.0, 0.2, '#9A8DF0'],
		].map(([x, y, z, c], i) => (
			<Pad key={i} p={[x as number, y as number, z as number]} w={1.8} d={1.8} c={c as string} bob={0.05 * Math.sin(f / 25 + i)} />
		))}
		<Box p={[GAME.board[0], 0.9, GAME.board[2] - 0.08]} s={[0.12, 1.8, 0.12]} c="#3A4052" />
		<Slab p={[-14, -0.5, -3]} s={[8, 1, 8]} c="#9A8DF0" />
		<Slab p={[-10, 3.5, -16]} s={[6, 1, 6]} c="#FFD43B" />
		<Slab p={[14, 4, -18]} s={[7, 1, 5]} c="#5EC3F0" />
		<FloatBits f={f} z={-30} n={8} />
		<Clouds f={f} y={14} />
	</group>
);
export const gameColliders = (): OBB[] => [aabb('papan', GAME.board[0], 1.4, GAME.board[2] - 0.1, 0.1, 1.4, 0.1)];
