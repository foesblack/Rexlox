import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Box, Car3D, Panel3D, panelBox, Shoes3D, Sign, Teleport, type PanelAt } from '../three/props3d';
import { Crown3D } from '../three/Rig3D';
import { aabb } from '../three/kinematics';
import { At, Office3D, officeColliders, SHOP, Shop3D, shopColliders, shiftBoxes } from '../three/sets3d';
import { SHOTS } from '../three/shots/S11.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { BlockWipe } from '../ui';
import { handAt, mem, ramp, Scene3D, useScene3D } from './common3d';

/** S11 — HARGA YANG BENAR-BENAR DIBAYAR: daftar, dana, koleksi dijual, sepatu emas dilepas (kontak meja @770). */
const SHOPAT = 652;
const PUT = 772;
const SOLD = [530, 552, 574];
export const S11 = () => {
	const { sc, f, lines, L } = useScene3D();
	const AK = L('ADMIN_KEBUN_001');
	const AC = L('ADMIN_ACARA_001');
	const P1 = L('PENJUAL_001');
	const R1 = L('REXLOX_001');
	const P2 = L('PENJUAL_002');
	const R2 = L('REXLOX_002');
	const office = f < SHOPAT;
	const EXIT = R2.e + 6;
	const listAt: PanelAt = { pos: P('OFFICE', -3.5, 2.1, -0.6), yaw: 0.4, w: 1.9 };
	const rows: [string, string, 'gold' | 'teal'][] = [['Perkembangan pemain', 'RENCANA', 'gold'], ['Hadiah', 'RENCANA', 'gold'], ['Konten baru', 'RENCANA', 'gold'], ['Pengujian', 'RENCANA', 'gold'], ['Penyimpanan', 'RENCANA', 'gold']];
	const list: UIData = { title: 'DAFTAR PEMULIHAN', tone: 'teal', blocks: [{ k: 'rows', rows }] };
	const members: Member3D[] = [
		mem('REXLOX', [[0, X('OFFICE', 2.7), 0.9], [AC.e + 30, X('OFFICE', -1.4), 0.9, 0, 'cut'], [SHOPAT, 5.6, 0.8, 0, 'cut'], [SHOPAT + 4, 5.6, 0.8], [P1.s - 8, 1.6, -0.55], [EXIT, 1.6, -0.55], [EXIT + 76, 6.8, 0.8]], {
			yaw: [[0, -0.6], [AC.e + 30, -0.6], [SHOPAT, -1.6], [P1.s - 4, 2.75]],
			look: [[0, 'ADMIN_KEBUN'], [AC.s, 'ADMIN_ACARA'], [AC.e + 30, P('OFFICE', -3.6, 1.0, 1.6)], [SHOPAT, 'PENJUAL'], [PUT - 30, P('SHOP', 1.7, 1.2, -1.6)], [R1.s, 'PENJUAL'], [R1.e + 10, P('SHOP', 1.9, 1.3, -1.8)], [P2.s, 'PENJUAL'], [P2.e + 4, P('SHOP', 1.7, 1.2, -1.6)], [R2.s - 4, 'PENJUAL'], [EXIT, null]],
			acts: [{ from: AK.s + 130, to: AK.s + 170, clip: M.nod }, { from: AC.s + 70, to: AC.e, clip: M.nod }, { from: AC.e + 40, to: SHOPAT - 4, clip: M.slump }, { from: PUT - 40, to: PUT + 20, clip: M.putDown(40), blendIn: 6 }, { from: P2.e + 16, to: R2.s - 4, clip: M.reachAndStop }],
			face: [[0, { eyes: 'listen', brows: 'neutral', mouth: 'closed' }], [AC.e + 30, { eyes: 'listen', brows: 'worried', mouth: 'firm' }], [SHOPAT, { eyes: 'listen', brows: 'worried', mouth: 'firm' }], [P2.e + 10, { eyes: 'listen', brows: 'worried', mouth: 'closed', blink: true }], [1060, { eyes: 'listen', brows: 'neutral', mouth: 'firm', blink: true }], [R2.s - 4, { eyes: 'listen', brows: 'neutral', mouth: 'smallSmile' }]],
			cheat: f >= SHOPAT ? -1.2 : 1.4,
			wear: (fr) => ({ gold: fr < PUT - 16 }),
		}),
		mem('ADMIN_KEBUN', [[0, X('OFFICE', -1.6), 0.4]], { yaw: [[0, 0.5]], visible: (fr) => (fr < SHOPAT - 152 ? 1 : 0), look: [[0, P('OFFICE', -3.4, 2.0, 0.2)], [AK.s + 30, 'REXLOX'], [AC.s, 'ADMIN_ACARA']], acts: [{ from: AK.s + 4, to: AK.s + 70, clip: M.pointSide('R', -0.3) }, { from: AK.s + 90, to: AK.s + 160, clip: M.explain('L') }, { from: AK.s + 176, to: AK.e, clip: M.firmBeat(30, 'R') }] }),
		mem('ADMIN_ACARA', [[0, X('OFFICE', 0.9), -0.2]], { yaw: [[0, 0.5]], visible: (fr) => (fr < SHOPAT - 152 ? 1 : 0), look: [[0, 'ADMIN_KEBUN'], [AC.s + 20, 'REXLOX']], acts: [{ from: AC.s + 4, to: AC.e - 10, clip: M.explain('R') }] }),
		mem('ADMIN_TELUR', [[0, X('OFFICE', 4.6), 0.1]], { yaw: [[0, -0.7]], visible: (fr) => (fr < SHOPAT - 152 ? 1 : 0), acts: [{ from: -5, to: AC.e, clip: M.takeNotes }] }),
		mem('PENJUAL', [[0, 2.4, -2.95]], { yaw: [[0, -0.2]], visible: (fr) => (fr >= SHOPAT ? 1 : 0), look: [[0, 'REXLOX'], [R1.e, P('SHOP', 1.9, 1.3, -1.6)], [P2.s - 6, 'REXLOX'], [P2.e + 20, P('SHOP', 1.7, 1.2, -1.6)], [R2.s, 'REXLOX']], acts: [{ from: P1.s, to: P1.e, clip: M.explain('L') }, { from: R1.e + 6, to: P2.s - 8, clip: M.carryBook }, { from: P2.s + 4, to: P2.e, clip: M.shrug }, { from: R2.s + 10, to: R2.e + 20, clip: M.nod }], face: [[PUT, { eyes: 'wide', brows: 'up', mouth: 'closed' }], [P2.e, { eyes: 'listen', brows: 'worried', mouth: 'closed' }]] }),
	];
	const hL = handAt(members, lines, sc.start, 'REXLOX', PUT, 'L');
	const hR = handAt(members, lines, sc.start, 'REXLOX', PUT, 'R');
	const spot: [number, number, number] = [(hL[0] + hR[0]) / 2, SHOP.counter.top, Math.min(SHOP.counter.z + 0.3, (hL[2] + hR[2]) / 2)];
	const gone = (i: number) => 1 - ramp(f, SOLD[i], SOLD[i] + 10);
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={office ? 'office' : 'shopPlain'}
			background={office ? '#151C30' : '#2A1D38'}
			collide={(fr) => (fr < SHOPAT ? [...shiftBoxes('OFFICE', officeColliders(0)), ...(fr < AC.e + 30 ? [panelBox(listAt, list)] : [aabb('mobil', X('OFFICE', -5.6), 0.6, 2.2, 1.6, 0.6, 0.9), aabb('alas', X('OFFICE', -3.4), 0.5, 1.4, 0.45, 0.5, 0.45)])] : shopColliders(1))}
			anchors={() => Object.fromEntries(['daftar', 'dana', 'kurang', 'kirim'].map((k) => [k, { pos: P(office ? 'OFFICE' : 'SHOP', 0, 2, 0), normal: [0, 0, 1] as [number, number, number] }]))}
			inserts={{
				daftar: { type: 'panel', data: list },
				dana: { type: 'panel', data: { title: 'ANGGARAN PEMULIHAN', tone: 'teal', blocks: [{ k: 'bar', label: 'Sisa Robux Rexlox', v: 0.44 * ramp(f, AC.e + 6, AC.e + 40) }, { k: 'stat', label: 'TERPENUHI', value: `${Math.round(44 * ramp(f, AC.e + 6, AC.e + 40))}%`, tone: 'gold' }] } },
				kurang: { type: 'panel', data: { title: 'ANGGARAN PEMULIHAN', tone: 'gold', blocks: [{ k: 'rows', rows: [['Kendaraan', 'TERJUAL', 'teal'], ['Mahkota', 'TERJUAL', 'teal'], ['Aksesori', 'TERJUAL', 'teal']] }, { k: 'bar', label: 'Dana pemulihan', v: 0.44 + 0.27 * ramp(f, 600, 628) }, { k: 'note', text: f < 628 ? 'MENGHITUNG' : 'BELUM CUKUP', tone: 'red' }] } },
				kirim: { type: 'panel', data: { title: 'ANGGARAN PEMULIHAN', tone: 'teal', blocks: [{ k: 'bar', label: 'Tahap berikutnya', v: 0.71 + 0.14 * ramp(f, 1218, 1234) }, { k: 'btn', text: 'TERKIRIM', on: true }] } },
			}}
			checks={{ contacts: [{ id: 'S11-sepatu', who: 'REXLOX', part: 'anyHand', frame: PUT, target: (_c, q) => [q[0], Math.max(q[1] - 0.3, Math.min(q[1], SHOP.counter.top + 0.42)), q[2]], tol: 0.12 }] }}
			world={() =>
				office ? (
					<>
						<At place="OFFICE">
							<Office3D f={f} throne={0} />
							{f >= AC.e + 30 ? (
								<>
									{gone(0) > 0.02 ? (
										<group position={[-5.6, 0, 2.2]} scale={gone(0)}>
											<Car3D pos={[0, 0, 0]} yaw={0.5} />
										</group>
									) : null}
									<Box p={[-3.4, 0.5, 1.4]} s={[0.9, 1.0, 0.9]} c="#39456A" />
									{gone(1) > 0.02 ? <Crown3D pos={[-3.4, 1.1, 1.4]} yaw={f / 50} s={gone(1)} /> : null}
									{[0, 1, 2, 3].map((i) => (gone(2) > 0.02 ? <Box key={i} p={[-3.9 + i * 0.5, 0.25, 3.0 + (i % 2) * 0.3]} s={[0.44 * gone(2), 0.5 * gone(2), 0.44 * gone(2)]} c={['#E5484D', '#2FB6E8', '#9A8DF0', '#3FBF4F'][i]} /> : null))}
								</>
							) : null}
						</At>
						{f < AC.e + 30 ? <Panel3D at={listAt} data={list} stand /> : null}
						<Teleport f={f} at={SOLD[0] - 4} pos={P('OFFICE', -5.6, 0, 2.2)} c="#FFD25A" />
						<Teleport f={f} at={SOLD[1] - 4} pos={P('OFFICE', -3.4, 0.6, 1.4)} c="#FFD25A" />
						<Teleport f={f} at={SOLD[2] - 4} pos={P('OFFICE', -3.1, 0, 3.0)} c="#FFD25A" />
					</>
				) : (
					<At place="SHOP">
						<Shop3D f={f} plain={1} shoes={0} />
						{f >= PUT - 16 ? <Shoes3D pos={[spot[0], SHOP.counter.top + 0.5 * (1 - ramp(f, PUT - 14, PUT)), spot[2]]} yaw={-0.4} s={0.9} /> : null}
						{f >= P2.s - 12 ? <Sign lines={['210.000.000']} w={1.1} h={0.36} pos={[2.75, 1.36, -1.62]} rot={[-0.15, 0.1, 0]} bg="#F4EAD2" fg="#2B2F3F" border="#8A7A60" /> : null}
					</At>
				)
			}
			overlay={<BlockWipe at={SHOPAT} color="#2A1D38" />}
		/>
	);
};
