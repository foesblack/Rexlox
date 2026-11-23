import { TABLE } from './props3d';
import { aabb, type OBB } from './kinematics';

/**
 * Collision / occlusion boxes of the sets and props, as pure data matching
 * sets3d.tsx and props3d.tsx (same positions and sizes). Used by the camera
 * spring arm (camera.ts) and by the framing checker — so the camera that is
 * rendered and the camera that is checked meet the SAME geometry.
 * Thin decoration (flowers, fence rails, grass tiles) is left out on purpose.
 */

export const OBBY_BLOCKS: [number, number, number, number][] = [
	[11.2, -1.6, 1.2, 0.7],
	[12.8, 1.4, 1.2, 1.1],
	[14.3, -2.4, 1.2, 1.5],
	[16.0, 2.2, 1.2, 1.1],
	[17.3, -1.2, 1.0, 0.7],
];
const TREES: [number, number][] = [
	[-30, -10],
	[-14, -18],
	[3, -20],
	[12, -14],
	[30, -12],
	[-34, 4],
	[33, 6],
];

export type ArenaColliderState = { gateLocked?: number; bridge?: number; house?: number; waiting?: number };

export const arenaColliders = (st: ArenaColliderState = {}): OBB[] => {
	const { gateLocked = 0, bridge = 0, house = 1, waiting = 0 } = st;
	const out: OBB[] = [
		// school + bell tower
		aabb('school', -6, 2.75, -12, 6, 2.75, 2.5),
		aabb('schoolRoof', -6, 6.7, -12, 6.2, 1.2, 2.6),
		aabb('bellTower', -1.5, 4.5, -12.5, 1.1, 4.5, 1.1),
		// school grounds (sets3d SchoolGrounds3D)
		aabb('flagpole', -9.3, 3.1, -8.1, 0.35, 3.1, 0.35),
		aabb('noticeBoard', -3.15, 1.2, -7.7, 1.1, 1.2, 0.2, -0.55),
		aabb('bench', -8.3, 0.6, -5.0, 0.95, 0.6, 0.35, 0.9),
		// gate
		aabb('gatePostN', 8, 2.5, -2.7, 0.3, 2.5, 0.3),
		aabb('gatePostS', 8, 2.5, 2.7, 0.3, 2.5, 0.3),
		aabb('gateBeam', 8, 5.2, 0, 0.4, 0.35, 3.1),
		// reset post
		aabb('post', 25.5, 0.4, 0, 0.65, 0.4, 0.65),
		aabb('postTop', 25.5, 0.95, 0, 0.75, 0.15, 0.75),
		aabb('postSign', 25.5, 2.6, -0.55, 1.05, 0.33, 0.08),
		// lamp posts
		...[-6, 4, 14, 30].map((x) => aabb(`lamp${x}`, x, 1.85, -4.6, 0.25, 1.85, 0.25)),
		// trees (trunk + crown)
		...TREES.flatMap(([x, z], i) => {
			const s = 1 + (i % 3) * 0.2;
			return [aabb(`tree${i}`, x, 1.2 * s, z, 0.3 * s, 1.2 * s, 0.3 * s), aabb(`treeTop${i}`, x, 3.6 * s, z, 1.3 * s, 1.4 * s, 1.3 * s)];
		}),
		...OBBY_BLOCKS.map(([x, z, w, h], i) => aabb(`obby${i}`, x, h / 2, z, w / 2, h / 2, w / 2)),
	];
	if (gateLocked > 0.3) out.push(aabb('gateBars', 8, 2.4 + (1 - gateLocked) * 5, 0, 0.08, 2.4, 2.3));
	if (house > 0.05) {
		out.push(aabb('house', -22, 2.3 * house, -3, 4, 2.3 * house, 2.5));
		out.push(aabb('houseRoof', -22, 5.9 * house, -3, 4.4, 1.3 * house, 3.2));
		out.push(aabb('porchRoof', -23.2, 3.35 * house, 0.7, 2.7, 0.12, 1.4));
	}
	if (waiting > 0.05) out.push(aabb('waitingRoom', 2, 6.5 + 1.6 * waiting, -7, 3 * waiting, 1.7 * waiting, 1.5 * waiting));
	if (bridge > 0.01) out.push(aabb('giantBridge', 28.3, 3.5 * bridge, 0, 9, 3.5 * bridge, 4.5));
	return out;
};

export const homeColliders = (): OBB[] => [
	aabb('wallBack', -3.5, 3, -4.1, 6.5, 3, 0.12),
	aabb('wallBackR', 9.6, 3, -4.1, 1.6, 3, 0.12),
	aabb('wallLintel', 7, 5.2, -4.1, 1.1, 0.8, 0.12),
	aabb('wallLeft', -10, 3, 1, 0.12, 3, 5.2),
	aabb('kitchenWall', 7, 3, -6.6, 2, 3, 0.12),
	aabb('counter', 7, 0.55, -6, 1.8, 0.55, 0.5),
	aabb('sofaSeat', 0, 0.31, -2.45, 2.8, 0.31, 0.75),
	aabb('sofaBack', 0, 1.15, -3.15, 2.8, 0.7, 0.23),
	aabb('sofaArmL', -2.95, 0.75, -2.55, 0.2, 0.5, 0.8),
	aabb('sofaArmR', 2.95, 0.75, -2.55, 0.2, 0.5, 0.8),
	aabb('coffeeTable', 0, 0.5, 0.2, 1.2, 0.06, 0.5),
	aabb('lamp', -3.6, 1.4, -3.2, 0.3, 1.4, 0.3),
];

/** School table (props3d TABLE) standing at (x, z), yaw. */
export const tableColliders = (name: string, x: number, z: number, yaw = 0): OBB[] => [
	aabb(`${name}Top`, x, TABLE.h - TABLE.top / 2, z, TABLE.w / 2, TABLE.top / 2, TABLE.d / 2, yaw),
	...[
		[-1, -1],
		[1, -1],
		[-1, 1],
		[1, 1],
	].map(([sx, sz]) => {
		const lx = sx * (TABLE.w / 2 - 0.2);
		const lz = sz * (TABLE.d / 2 - 0.2);
		return aabb(`${name}Leg`, x + lx * Math.cos(yaw) + lz * Math.sin(yaw), (TABLE.h - TABLE.top) / 2, z - lx * Math.sin(yaw) + lz * Math.cos(yaw), 0.09, (TABLE.h - TABLE.top) / 2, 0.09);
	}),
];

/** Flipped table lying across the chasm (legs up): top plate + four legs. */
export const flippedTableColliders = (x: number, z: number, y = 0): OBB[] => [
	aabb('plankTop', x, y + TABLE.top / 2, z, TABLE.w / 2, TABLE.top / 2, TABLE.d / 2),
	...[
		[-1, -1],
		[1, -1],
		[-1, 1],
		[1, 1],
	].map(([sx, sz]) => aabb('plankLeg', x + sx * (TABLE.w / 2 - 0.2), y + TABLE.top + (TABLE.h - TABLE.top) / 2, z + sz * (TABLE.d / 2 - 0.2), 0.09, (TABLE.h - TABLE.top) / 2, 0.09)),
];

/** Broom robot body (props3d Broom3D) at a ground point. */
export const broomColliders = (x: number, z: number, yaw = 0): OBB[] => [
	aabb('broomBody', x, 1.0, z, 0.7, 0.55, 0.55, yaw),
	aabb('broomHead', x + Math.sin(yaw) * 0.75, 0.25, z + Math.cos(yaw) * 0.75, 1.1, 0.25, 0.3, yaw),
	aabb('broomPole', x, 2.3, z, 0.08, 0.7, 0.08, yaw),
];

/** A world-space UI panel (square plane, width w, facing yaw). */
export const panelCollider = (x: number, y: number, z: number, yaw: number, w: number, h = w): OBB => aabb('uiPanel', x, y, z, w / 2, h / 2, 0.015, yaw);
