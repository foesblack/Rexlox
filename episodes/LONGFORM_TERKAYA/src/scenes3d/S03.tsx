import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Console3D, consoleBox, Egg3D, GiftRain, Panel3D, panelBox, Sign, type PanelAt } from '../three/props3d';
import { At, eggColliders, EggArena3D, Office3D, officeColliders, shiftBoxes } from '../three/sets3d';
import { SHOTS } from '../three/shots/S03.ts';
import type { UIData, UITone } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { BlockWipe, CornerCard } from '../ui';
import { mem, pressContact, pressK, pressSpot, ramp, Scene3D, useScene3D } from './common3d';

/** S03 — PEMILIK BARU: tanggung jawab diabaikan, kepemilikan beralih (kontak @430), sambutan, peringatan ditepis. */
const PAY = 430;
const SEAT = 0.9;
export const S03 = () => {
	const { sc, f, lines, L } = useScene3D();
	const G1 = L('PENGELOLA_001');
	const R1 = L('REXLOX_001');
	const G2 = L('PENGELOLA_002');
	const R2 = L('REXLOX_002');
	const T1 = L('PEMAIN_TELUR_001');
	const R3 = L('REXLOX_003');
	const A1 = L('ADMIN_TELUR_001');
	const R4 = L('REXLOX_004');
	const R5 = L('REXLOX_005');
	const N = L('NARATOR_001');
	const EGG_AT = 530;
	const BACK = N.s + 4;
	const inEgg = f >= EGG_AT && f < BACK;
	const stand = G2.s + 8;
	const crowd: Figure[] = [
		{ x: -8, z: 4.5, act: 'enter', from: 536, x2: -3.9, z2: 2.6, yaw: 1.3 },
		{ x: 8.5, z: 5, act: 'enter', from: 545, x2: 4.2, z2: 2.4, yaw: -1.3 },
		{ x: -7.5, z: -1.0, act: 'enter', from: 552, x2: -3.0, z2: 0.0, yaw: 1.4 },
		{ x: -4.8, z: 0.6, yaw: 1.3, act: 'cheer', from: R3.s + 70, to: BACK },
		{ x: 5.4, z: 0.4, yaw: -1.3, act: 'cheer', from: R3.s + 78, to: BACK },
		{ x: -2.2, z: -0.6, yaw: 0.8, act: 'cheer', from: R3.s + 82, to: BACK },
		{ x: 4.6, z: -1.6, yaw: -1.0, act: 'cheer', from: R3.s + 74, to: BACK },
		{ x: -7.0, z: 2.4, yaw: 1.6, act: 'cheer', from: R3.s + 90, to: BACK },
		{ x: 6.2, z: 3.6, yaw: -1.7, act: 'cheer', from: R3.s + 86, to: BACK },
		{ x: 10, z: -4, act: 'walk', x2: 10, z2: 4 },
		{ x: -12, z: 2, act: 'run', x2: -12, z2: -5 },
	];
	const members: Member3D[] = [
		mem(
			'REXLOX',
			[
				[0, X('OFFICE', 0), -1.4],
				[stand - 2, X('OFFICE', 0), -1.4],
				[stand + 14, X('OFFICE', 0), -0.75],
				[stand + 18, X('OFFICE', 0), -0.75],
				[stand + 48, X('OFFICE', 0.1), -0.1],
				[EGG_AT, X('EGG', 3.2), -1.2, 0, 'cut'],
				[EGG_AT + 18, X('EGG', 3.2), -1.2],
				[EGG_AT + 92, X('EGG', 0.6), 1.0],
				[BACK, X('OFFICE', 0), -1.4, 0, 'cut'],
			],
			{
				yaw: [
					[0, 0.1],
					[stand + 54, 0.15],
					[R2.s + 8, 0.2],
					[EGG_AT, -0.6],
					[EGG_AT + 98, -0.15],
					[A1.s + 30, 0.15],
					[R4.s, -0.2],
					[BACK, 0],
				],
				look: [
					[0, P('OFFICE', 1.6, 1.8, 3.0)],
					[G1.s + 20, 'PENGELOLA'],
					[G1.s + 112, P('OFFICE', 1.4, 1.3, 2.6)],
					[G2.s + 20, P('OFFICE', -0.5, 1.2, 0.9)],
					[PAY + 12, 'PENGELOLA'],
					[R2.s + 30, P('OFFICE', 0.8, 2.0, 5)],
					[EGG_AT, 'PEMAIN_TELUR'],
					[R3.s, P('EGG', 1.8, 1.6, 2.4)],
					[R3.s + 26, P('EGG', -1.2, 1.9, 4.5)],
					[A1.s + 12, 'ADMIN_TELUR'],
					[R4.s - 2, P('EGG', -1.0, 1.9, 4.5)],
					[R5.s - 10, P('EGG', 0.9, 2.0, 5)],
					[BACK, P('OFFICE', 0.3, 2.4, 5)],
				],
				acts: [
					{ from: -10, to: stand - 4, clip: M.sitOn(SEAT), blendIn: 1, blendOut: 14 },
					{ from: R1.s - 10, to: R1.e + 4, clip: M.sitTap(SEAT), blendIn: 6 },
					{ from: PAY - 24, to: PAY + 14, clip: M.pressAt(24, 'R', 1.55) },
					{ from: R2.s + 6, to: R2.e, clip: M.proudStance },
					{ from: R3.s + 30, to: R3.s + 96, clip: M.command },
					{ from: R3.s + 100, to: A1.s - 4, clip: M.proudStance },
					{ from: R4.s + 2, to: R4.e, clip: M.waveOff },
					{ from: R4.e + 8, to: R5.s - 6, clip: M.command },
					{ from: BACK, to: 9999, clip: M.sitOn(SEAT), blendIn: 1 },
				],
				face: [
					[0, { eyes: 'smug', brows: 'neutral', mouth: 'smug' }],
					[G1.s + 60, { eyes: 'smug', brows: 'neutral', mouth: 'firm' }],
					[PAY + 6, { eyes: 'pleased', brows: 'up', mouth: 'smug' }],
					[EGG_AT, { eyes: 'pleased', brows: 'up', mouth: 'smile' }],
					[A1.s + 20, { eyes: 'smug', brows: 'neutral', mouth: 'firm' }],
					[R4.e + 6, { eyes: 'pleased', brows: 'up', mouth: 'smile' }],
					[R5.e + 6, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }],
				],
				wear: () => ({ gold: true, crown: true }),
			},
		),
		mem('PENGELOLA', [[0, X('OFFICE', -2.7), 0.3]], {
			yaw: [[0, 0.7]],
			visible: (fr) => (fr < EGG_AT ? 1 : 0),
			look: [
				[0, 'REXLOX'],
				[G1.s + 100, P('OFFICE', -3.6, 2.0, -0.2)],
				[R1.s, 'REXLOX'],
			],
			acts: [
				{ from: G1.s + 10, to: G1.s + 96, clip: M.explain('L') },
				{ from: G1.s + 102, to: G1.e, clip: M.pointSide('R', -0.3) },
				{ from: G2.s + 4, to: G2.e - 8, clip: M.protest },
				{ from: PAY + 4, to: R2.e, clip: M.slump },
			],
			face: [[PAY + 2, { eyes: 'wide', brows: 'worried', mouth: 'closed' }], [R2.s + 20, { eyes: 'listen', brows: 'worried', mouth: 'firm' }]],
		}),
		mem('PEMAIN_TELUR', [[0, X('EGG', -5.0), 4.6], [548, X('EGG', -5.0), 4.6], [T1.s - 14, X('EGG', -1.9), 1.5]], {
			yaw: [[0, 1.0], [T1.s - 6, 1.0]],
			visible: (fr) => (fr >= EGG_AT && fr < BACK ? 1 : 0),
			look: [[0, 'REXLOX']],
			acts: [{ from: T1.s, to: T1.e, clip: M.point('R', 0.3) }, { from: R3.s + 90, to: A1.s - 6, clip: M.cheer }, { from: R4.e + 12, to: BACK, clip: M.cheer }],
		}),
		mem('ADMIN_TELUR', [[0, X('EGG', 3.1), 0.9]], {
			yaw: [[0, -0.9]],
			visible: (fr) => (fr >= EGG_AT && fr < BACK ? 1 : 0),
			look: [[0, 'REXLOX']],
			acts: [{ from: A1.s + 8, to: A1.e - 6, clip: M.explain('R') }, { from: R4.s + 10, to: BACK, clip: M.slump }],
			face: [[R3.s + 80, { eyes: 'listen', brows: 'worried', mouth: 'closed' }], [R4.s + 20, { eyes: 'listen', brows: 'worried', mouth: 'firm' }]],
		}),
	];
	const top = pressSpot('S03', members, lines, sc.start, 'REXLOX', PAY);
	const docAt: PanelAt = { pos: P('OFFICE', -4.2, 2.0, -0.9), yaw: 0.5, w: 2.0 };
	const doc: UIData = { title: 'DOKUMEN PENGALIHAN', tone: 'plain', blocks: [{ k: 'rows', rows: [['Jadwal pembaruan', 'WAJIB', 'gold'], ['Tim pengembang', 'WAJIB', 'gold'], ['Layanan pemain', 'WAJIB', 'gold']] }, { k: 'doc', lines: 6, mark: 1 }, { k: 'rows', rows: [['Harga', '2,4 MILIAR', 'teal']] }] };
	const own = (t: string, tone: UITone, at: number): UIData => ({ title: t, tone, blocks: [{ k: 'stat', label: 'PEMILIK', value: f >= at ? 'REXLOX' : '—', tone: 'gold' }, { k: 'btn', text: f >= at ? 'DIALIHKAN' : 'BAYAR', on: f >= at, press: pressK(f, at) }] });
	const walls: { at: PanelAt; d: UIData }[] = (
		[
			['STEAL AN EGG', 'egg', -3.5, PAY],
			['GROW A GARDEN', 'garden', 0, N.s + 40],
			['STEAL A BRAINROT', 'event', 3.5, N.s + 118],
		] as [string, UITone, number, number][]
	).map(([t, tone, x, at]) => ({ at: { pos: P('OFFICE', x, 3.6, -5.05), yaw: 0, w: 2.9 }, d: { title: t, tone, blocks: [{ k: 'stat', label: 'PEMILIK', value: f >= at ? 'REXLOX' : '—', tone: 'gold' }] } }));
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={inEgg ? 'egg' : 'office'}
			background={inEgg ? '#FFE9CC' : '#151C30'}
			collide={(fr) => (fr >= EGG_AT && fr < BACK ? [...shiftBoxes('EGG', eggColliders()), ...crowdBoxes(crowd, fr, X('EGG', 0))] : [...shiftBoxes('OFFICE', officeColliders(1)), consoleBox(top), panelBox(docAt, doc)])}
			anchors={() => ({ doc: { pos: docAt.pos, normal: [0.5, 0, 1] }, own: { pos: P('OFFICE', 0, 2, 0), normal: [0, 0, 1] }, own2: { pos: P('OFFICE', 0, 2, 0), normal: [0, 0, 1] }, own3: { pos: P('OFFICE', 0, 2, 0), normal: [0, 0, 1] } })}
			inserts={{ doc: { type: 'panel', data: doc }, own: { type: 'panel', data: own('STEAL AN EGG', 'egg', PAY + 16) }, own2: { type: 'panel', data: own('GROW A GARDEN', 'garden', N.s + 46) }, own3: { type: 'panel', data: own('STEAL A BRAINROT', 'event', N.s + 120) } }}
			checks={{
				contacts: [pressContact('S03-bayar', 'REXLOX', PAY, top)],
				ui: [{ frame: PAY, state: 'pembayaran dikirim', contact: 'S03-bayar' }],
				intended: [{ who: 'REXLOX', part: 'legL', with: 'chair', from: 0, to: stand + 14, reason: 'duduk di kursi' }, { who: 'REXLOX', part: 'legR', with: 'chair', from: 0, to: stand + 14, reason: 'duduk di kursi' }, { who: 'REXLOX', part: 'torso', with: 'chair', from: 0, to: 9999, reason: 'duduk di kursi' }],
			}}
			world={() => (
				<>
					{inEgg ? (
						<At place="EGG">
							<EggArena3D f={f} board={<Sign lines={['SELAMAT DATANG', 'PEMILIK BARU']} w={5.2} h={1.5} pos={[0, 4.6, -6.2]} bg="#A34E2B" fg="#FFF3D6" border="#FFD25A" />} />
							<Crowd3D figures={crowd} f={f} />
							<GiftRain f={f} from={R4.e + 8} cx={0} cz={1.6} w={13} d={7} n={18} />
							{f > R4.e + 6 ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Egg3D key={i} pos={[-4.5 + i * 1.3, 0.36 + 5 * (1 - ramp(f, R4.e + 8 + i * 4, R4.e + 30 + i * 4)), 3.6 + (i % 2) * 0.7]} s={0.34} c={['#E3A8FF', '#8FE3F0', '#FFC58A'][i % 3]} />) : null}
						</At>
					) : (
						<>
							<At place="OFFICE">
								<Office3D f={f} throne={1} />
							</At>
							<Panel3D at={docAt} data={doc} stand />
							<Console3D top={top} press={pressK(f, PAY)} />
							{walls.map((w, i) => (
								<Panel3D key={i} at={w.at} data={w.d} />
							))}
						</>
					)}
				</>
			)}
			overlay={
				<>
					<CornerCard text="PEMILIK" value="REXLOX" from={R2.s + 20} to={EGG_AT - 6} />
					<BlockWipe at={EGG_AT} color="#A34E2B" />
					<BlockWipe at={BACK} color="#151C30" />
				</>
			}
		/>
	);
};
