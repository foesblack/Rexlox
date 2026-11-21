import * as M from '../three/motion';
import type { Member3D } from '../three/performer';
import { HoloPanel, type PanelData } from '../three/props3d';
import { Arena3D } from '../three/sets3d';
import { SHOTS } from '../three/shots/S01.ts';
import { Watermark4K } from '../ui';
import { Scene3D, inFront, panelAnchor, spec, still, useScene3D } from './common3d';

/**
 * S01 — AYAH MENGAMBIL ALIH (3D). Cold open on the consequence: Ayah's hand
 * presses /seragam semua on the floating ADMIN panel, the bell rings, the
 * field is now a school. Rexlox reacts in three-quarter; the NPCs each react
 * differently (Budi checks his uniform, Sinta likes it, Dani sulks).
 */
export const S01 = () => {
	const { L, E, f } = useScene3D();
	const bell = E('S01_bell');
	const R001 = L('S01_R001');
	const A001 = L('S01_A001');
	const R002 = L('S01_R002');
	const A002 = L('S01_A002');
	const R003 = L('S01_R003');

	const members: Member3D[] = [
		{
			who: 'AYAH',
			spec: spec('AYAH'),
			path: still(0.5, 0.4),
			yaw: [[0, 1.15]],
			look: [
				[0, [1.4, 2.1, 0.45]],
				[bell.e + 6, 'speaker'],
			],
			acts: [
				{ from: 0, to: 26, clip: M.pressAt(12, 'L', 1.35), blendIn: 1 },
				{ from: A001.s + 4, to: A001.s + 60, clip: M.proudStance },
				{ from: A001.s + 60, to: A001.e, clip: M.point('L', 0.1) },
				{ from: A002.s + 30, to: A002.s + 60, clip: M.pressAt(16, 'L', 1.3) },
			],
			expr: [
				[0, 'tekad'],
				[bell.e + 4, 'senang'],
				[A002.s, 'auto'],
			],
			seed: 13,
		},
		{
			who: 'REXLOX',
			spec: spec('REXLOX'),
			path: [
				[0, 4.5, 1.2],
				[R003.s + 18, 4.5, 1.2],
				[R003.s + 62, 3.3, 2.1],
			],
			yaw: [
				[0, -1.25],
				[R003.s + 70, -1.0],
			],
			look: [
				[0, [1.4, 2.1, 0.45]],
				[bell.s + 8, 'BUDI'],
				[R001.s, 'AYAH'],
				[R001.s + 40, 'BUDI'],
				[R001.s + 64, 'AYAH'],
				[R003.s + 64, 'BUDI'],
			],
			acts: [
				{ from: bell.s + 16, to: R001.s + 45, clip: M.startle, blendIn: 2 },
				{ from: R002.s, to: R002.e, clip: M.handsOnHead, blendIn: 3 },
				{ from: R003.s + 66, to: R003.e - 6, clip: M.point('R') },
			],
			seed: 1,
		},
		{
			who: 'BUDI',
			spec: spec('BUDI'),
			path: still(6.7, -0.8),
			yaw: [[0, -0.7]],
			look: [[0, 'AYAH']],
			acts: [
				{ from: bell.e, to: R001.e + 20, clip: M.lookAtFeet },
				{ from: R001.e + 20, to: R001.e + 46, clip: M.shrug },
			],
			expr: [[0, 'penasaran']],
			talk: false,
			seed: 7,
		},
		{
			who: 'SINTA',
			spec: spec('SINTA'),
			path: [
				[0, 7.6, 1.6],
				[A002.s + 20, 7.6, 1.6],
				[A002.s + 70, 6.9, 2.6],
			],
			yaw: [
				[0, -1.0],
				[A002.s + 20, -0.4],
				[A002.s + 90, -1.2],
			],
			look: [[0, 'speaker']],
			acts: [{ from: bell.e + 10, to: A001.e, clip: M.proudStance }],
			expr: [[0, 'senang']],
			talk: false,
			seed: 9,
		},
		{
			who: 'DANI',
			spec: spec('DANI'),
			path: still(5.6, -2.7),
			yaw: [[0, -0.5]],
			look: [[0, null]],
			acts: [{ from: bell.e, to: 9999, clip: M.slump }],
			expr: [[0, 'sedih']],
			talk: false,
			seed: 11,
		},
	];

	const homework = f >= A001.s + 24;
	const panelData: PanelData = {
			rows: [
				{ cmd: '/seragam semua', state: f >= 12 ? 'on' : 'queue' },
				...(homework ? [{ cmd: '/homework', state: 'on' as const, note: 'kerjakan PR sebelum main' }] : []),
			],
		};

	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			inserts={{ panel: { type: 'panel', data: panelData } }}
			anchors={(cast) => ({ panel: panelAnchor(inFront(cast.AYAH.pose, 0.85, 2.15, 0.35), cast.AYAH.pose.yaw - 0.7) })}
			light="arena"
			background="#8FD0FF"
			world={(cast) => {
				const ay = cast.AYAH.pose;
				const pos = inFront(ay, 0.85, 2.15, 0.35);
				return (
					<>
						<Arena3D f={f} st={{ bell: f < bell.e + 40 ? 1 : 0, schoolMode: 1, gateLocked: 0 }} />
						<HoloPanel
							pos={pos}
							yaw={ay.yaw - 0.7}
							width={1.8}
							show={Math.min(1, (f + 6) / 6)}
							data={panelData}
						/>
					</>
				);
			}}
			overlay={<Watermark4K opacity={0.8} />}
		/>
	);
};
