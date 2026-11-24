import * as M from '../three/motion';
import { P } from '../three/places';
import { Box, Car3D, Panel3D, panelBox, Sign, Trolley3D, type PanelAt } from '../three/props3d';
import { GOLD } from '../three/Rig3D';
import { aabb } from '../three/kinematics';
import { At, Shop3D, shopColliders } from '../three/sets3d';
import { SHOTS } from '../three/shots/S02.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { CornerCard, Flash } from '../ui';
import { count, mem, ramp, Scene3D, useScene3D } from './common3d';

/** S02 — SATU MILIAR? BUNGKUS. Percaya diri yang menikmati perhatian; montase belanja naik; ide membeli game. */
export const S02 = () => {
	const { f, L } = useScene3D();
	const P1 = L('PENJUAL_001');
	const R1 = L('REXLOX_001');
	const R2 = L('REXLOX_002');
	const P2 = L('PENJUAL_002');
	const R3 = L('REXLOX_003');
	const A1 = L('PEMAIN_A_001');
	const R4 = L('REXLOX_004');
	const N = L('NARATOR_001');
	const P3 = L('PENJUAL_003');
	const R5 = L('REXLOX_005');
	const B1 = L('PEMAIN_B_001');
	const R6 = L('REXLOX_006');
	const B2 = L('PEMAIN_B_002');
	const R7 = L('REXLOX_007');
	const WEAR = A1.e + 10;
	const CROWN = 812;
	const M2 = 870;
	const M3 = 966;
	const M4 = 1098;
	const T = P3.s - 6;
	const doorLook = P('SHOP', 6.4, 2.2, -0.4);
	const members: Member3D[] = [
		mem(
			'REXLOX',
			[
				[0, -3.0, 0.15],
				[584, -3.0, 0.15],
				[R4.s + 20, 0.0, 1.3],
				[N.s - 5, 0.0, 0.9, 0, 'cut'],
				[M2, 2.4, 3.4, 0, 'cut'],
				[M2 + 20, 2.4, 3.4],
				[M2 + 74, 4.2, 4.2],
				[M3, -5.6, 0.2, 0, 'cut'],
				[M4, -0.6, 4.0, 0, 'cut'],
				[M4 + 8, -0.6, 4.0],
				[T - 34, 3.2, 3.6],
				[T, -0.8, 1.2, 0, 'cut'],
			],
			{
				yaw: [
					[0, Math.PI],
					[R1.s - 14, Math.PI],
					[R1.s + 2, 0.75],
					[R4.s + 24, 0.9],
					[N.s - 5, 2.4],
					[N.s + 60, 2.2],
					[CROWN + 8, 0.6],
					[M2, 1.4],
					[M2 + 80, 2.6],
					[M3, 0.6],
					[M4, 1.3],
					[T, -0.35],
					[B1.s + 10, -0.45],
					[B2.e - 26, -0.4],
					[B2.e - 8, 0.9],
				],
				look: [
					[0, P('SHOP', -3.0, 1.4, -2.0)],
					[R1.s - 16, 'PENJUAL'],
					[A1.s + 10, 'PEMAIN_A'],
					[A1.e, P('SHOP', -2.8, 0.2, 0.9)],
					[584, 'PEMAIN_A'],
					[N.s - 5, 'PENJUAL'],
					[M2, P('SHOP', 5.0, 1.0, 2.6)],
					[M3, P('SHOP', 0, 1.0, 1.6)],
					[T, P('SHOP', -2.6, 1.8, 4.2)],
					[B1.s + 8, 'PEMAIN_B'],
					[B2.e - 30, doorLook],
				],
				acts: [
					{ from: -10, to: R1.s - 12, clip: M.bendToLook },
					{ from: R3.s + 6, to: R3.e, clip: M.shrug },
					{ from: A1.s + 8, to: A1.e - 6, clip: M.proudStance },
					{ from: A1.e + 2, to: WEAR + 12, clip: M.lookAtFeet },
					{ from: R4.s + 22, to: R4.e + 10, clip: M.proudStance },
					{ from: N.s + 10, to: CROWN - 6, clip: M.explain('R') },
					{ from: CROWN - 4, to: CROWN + 34, clip: M.adjustCrown },
					{ from: M2 + 72, to: M3 - 4, clip: M.tapSide(26, 'L', 0.9, 0.5) },
					{ from: M3 + 10, to: M4 - 6, clip: M.command },
					{ from: R5.s - 4, to: R5.e + 4, clip: M.waveOff },
					{ from: R6.s - 6, to: R6.e + 6, clip: M.proudStance },
					{ from: R7.s + 14, to: R7.e + 6, clip: M.thinking },
				],
				face: [
					[0, { eyes: 'wide', brows: 'up', mouth: 'smallSmile' }],
					[R2.s - 6, { eyes: 'smug', brows: 'skeptic', mouth: 'firm' }],
					[R3.s - 4, { eyes: 'smug', brows: 'skeptic', mouth: 'smug' }],
					[A1.s + 12, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }],
					[N.s, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }],
					[R5.s - 4, { eyes: 'smug', brows: 'neutral', mouth: 'firm' }],
					[R6.s - 6, { eyes: 'pleased', brows: 'up', mouth: 'smug' }],
					[B2.s + 70, { eyes: 'listen', brows: 'neutral', mouth: 'closed', blink: true }],
					[R7.s + 20, { eyes: 'smug', brows: 'skeptic', mouth: 'smug' }],
				],
				wear: (fr) => ({ gold: fr >= WEAR, crown: fr >= CROWN }),
			},
		),
		mem(
			'PENJUAL',
			[
				[0, -0.6, -1.45],
				[N.s - 5, 2.4, -3.3, 0, 'cut'],
				[M3, -3.4, 1.6, 0, 'cut'],
				[M3 + 12, -3.4, 1.6],
				[M4 - 6, 1.2, 1.6],
				[M4, -3.6, 1.6, 0, 'cut'],
				[M4 + 10, -3.6, 1.6],
				[T - 20, 0.6, 1.8],
				[T, 2.2, 0.8, 0, 'cut'],
			],
			{
				yaw: [
					[0, -0.5],
					[R1.e - 16, -0.5],
					[R1.e - 4, 0.3],
					[R2.s, -0.3],
					[N.s - 5, -0.4],
					[M3, Math.PI / 2],
					[M4, Math.PI / 2],
					[T, -0.7],
				],
				look: [
					[0, 'REXLOX'],
					[R1.e - 14, P('SHOP', 1.4, 1.7, -0.7)],
					[R2.s - 4, 'REXLOX'],
					[N.s - 5, 'REXLOX'],
				],
				acts: [
					{ from: P1.s + 6, to: P1.e - 6, clip: M.explain('R') },
					{ from: R1.e - 18, to: R2.s + 14, clip: M.pointSide('L', -0.5) },
					{ from: R2.e - 6, to: P2.s + 22, clip: M.startle },
					{ from: P2.s + 26, to: P2.e - 4, clip: M.explain('L') },
					{ from: N.s, to: M3 - 1, clip: M.carryBook },
					{ from: M3, to: T - 1, clip: M.carryBook },
					{ from: T, to: P3.e + 12, clip: M.explain('R') },
				],
				face: [[R2.e - 4, { eyes: 'wide', brows: 'up', mouth: 'open' }], [R3.s, { eyes: 'listen', brows: 'up', mouth: 'closed' }]],
			},
		),
		mem('PEMAIN_A', [[0, 6.4, 0.9]], { yaw: [[0, -1.1]], visible: (fr) => (fr < N.s - 5 ? 1 : 0), acts: [{ from: A1.s, to: A1.e, clip: M.point('R') }], look: [[0, 'REXLOX']] }),
		mem('PEMAIN_B', [[0, -3.2, 1.7]], { yaw: [[0, 0.7]], visible: (fr) => (fr >= T ? 1 : 0), look: [[0, P('SHOP', 3.6, 1.0, 1.4)], [B1.s + 20, 'REXLOX']], acts: [{ from: B2.s + 20, to: B2.e - 6, clip: M.explain('L') }] }),
	];
	const flip = ramp(f, R1.e - 14, R1.e + 2);
	const wob = f >= R2.e && f < P2.s + 24 ? Math.sin((f - R2.e) / 2.4) * 0.22 * Math.max(0, 1 - (f - R2.e) / 34) : 0;
	const saldo: UIData = { title: 'SALDO REXLOX', tone: 'gold', blocks: [{ k: 'big', text: f < P2.e + 22 ? '9.842.600.000' : count(f, P2.e + 22, P2.e + 34, 9842600000, 9842600000), px: 160 }, { k: 'note', text: 'ROBUX' }] };
	const games: [string, 'egg' | 'garden' | 'event', number][] = [
		['STEAL AN EGG', 'egg', -3.2],
		['GROW A GARDEN', 'garden', -1.4],
		['STEAL A BRAINROT', 'event', 3.0],
	];
	const gp = games.map(([t, tone, z], i): { at: PanelAt; d: UIData } => ({ at: { pos: P('SHOP', 7.2, 2.3 + 0.08 * Math.sin(f / 24 + i), z), yaw: -1.15, w: 1.7 }, d: { title: t, tone, blocks: [{ k: 'note', text: 'MASUK' }] } }));
	const trolley1 = f >= T ? P('SHOP', 3.9, 0, 1.6) : f >= M4 ? P('SHOP', -2.2 + 4.2 * ramp(f, M4 + 10, T - 20), 0, 1.6) : P('SHOP', -2.0 + 4.6 * ramp(f, M3 + 12, M4 - 6), 0, 1.6);
	const fill = f < M3 ? 0 : f < M4 ? 3 + 9 * ramp(f, M3 + 8, M4 - 8) : 14;
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="shop"
			background="#2A1D38"
			collide={(fr) => [...shopColliders(0), aabb('priceBoard', 1.45, 1.6, -0.7, 0.75, 0.35, 0.06), ...(fr >= M2 && fr < M3 + 1 ? [aabb('car', 5.0, 0.6, 2.4, 1.6, 0.6, 0.9)] : []), ...(fr >= T ? [aabb('trolley', 3.9, 0.7, 1.6, 0.5, 0.7, 0.7)] : []), ...gp.map((g) => panelBox(g.at, g.d))]}
			anchors={() => ({ saldo: { pos: P('SHOP', -3, 2, 0), normal: [0.3, 0, 1] } })}
			inserts={{ saldo: { type: 'panel', data: saldo } }}
			world={() => (
				<>
					<At place="SHOP">
						<Shop3D f={f} spin={f / 40} shoes={f < A1.e ? 1 : 1 - ramp(f, A1.e, A1.e + 8)} />
						{/* price board on its stand: turns to show the price */}
						<group position={[1.45, 0, -0.7]}>
							<Box p={[0, 0.6, 0]} s={[0.1, 1.2, 0.1]} m={GOLD} />
							<Box p={[0, 0.04, 0]} s={[0.6, 0.08, 0.5]} m={GOLD} />
							<group position={[0, 1.65, 0]} rotation={[0, Math.PI * (1 - flip), wob]}>
								<Sign lines={['1.000.000.000', 'ROBUX']} w={1.5} h={0.72} pos={[0, 0, 0.05]} bg="#5A1F33" fg="#FFD25A" border="#FFD25A" />
								<Sign lines={['HARGA']} w={1.5} h={0.72} pos={[0, 0, -0.05]} rot={[0, Math.PI, 0]} bg="#3B2A4A" fg="#FFFFFF" />
							</group>
						</group>
						{f >= M2 && f < M3 + 1 ? <Car3D pos={[5.0, 0, 2.4]} yaw={-0.5} /> : null}
						{f >= M3 ? <Trolley3D pos={[trolley1[0], 0, trolley1[2]]} yaw={f >= T ? -0.5 : Math.PI / 2} fill={fill} /> : null}
						{f >= M4 ? <Trolley3D pos={[f >= T ? 5.2 : -4.8 + 4.4 * ramp(f, M4 + 30, T - 10), 0, f >= T ? 2.6 : 2.9]} yaw={f >= T ? -0.4 : Math.PI / 2} fill={4 + 8 * ramp(f, M4 + 30, T - 10)} /> : null}
					</At>
					{gp.map((g, i) => (
						<Panel3D key={i} at={g.at} data={g.d} />
					))}
				</>
			)}
			overlay={
				<>
					<Flash at={0} len={26} color="#FFDFA0" />
					<CornerCard text="PEMBELIAN BERHASIL" from={R3.e - 2} to={A1.s + 46} color="#A6E57A" />
					<CornerCard text="MAHKOTA" from={CROWN - 2} to={M2 - 4} />
					<CornerCard text="KENDARAAN MEWAH" from={M2 + 8} to={M3 - 4} />
					<CornerCard text="AKSESORI LANGKA" from={M3 + 8} to={M4 - 4} />
					<CornerCard text="TROLI TAMBAHAN" from={M4 + 8} to={T - 6} />
					<Flash at={M2} len={5} max={0.35} />
					<Flash at={M3} len={5} max={0.35} />
					<Flash at={M4} len={5} max={0.35} />
				</>
			}
		/>
	);
};
