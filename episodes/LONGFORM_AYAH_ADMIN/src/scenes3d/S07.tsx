import * as M from '../three/motion';
import { arenaColliders, broomColliders, tableColliders } from '../three/colliders';
import type { Member3D } from '../three/performer';
import { Broom3D, Table3D } from '../three/props3d';
import { Arena3D } from '../three/sets3d';
import { SHOTS } from '../three/shots/S07.ts';
import { Pop, Screen } from '../ui';
import { Scene3D, spec, useScene3D } from './common3d';
import { T1, UNDER } from './S05';

/**
 * S07 — RUMAH DI TEPI ARENA (3D). A real crawl (torso horizontal, hands and
 * knees alternating) out of cover; the sneeze threat freezes them while the
 * broom turns toward the sound — Ayah pinches his nose (no mustache on the
 * master Ayah). Time cut to the house: Ayah steps onto the porch, touches the
 * newspaper, walks under the blue window. Emotion through looks and a hand on
 * the shoulder — no automatic tears.
 */
export const S07 = () => {
	const { L, E, f } = useScene3D();
	const cr = E('S07_crawl');
	const ps = E('S07_pause');
	const A001 = L('S07_A001');
	const R001 = L('S07_R001');
	const A002 = L('S07_A002');
	const R002 = L('S07_R002');
	const A003 = L('S07_A003');
	const R003 = L('S07_R003');
	const A004 = L('S07_A004');
	const R004 = L('S07_R004');
	const A005 = L('S07_A005');

	const sneezeAt = cr.s + 62;
	const freezeEnd = sneezeAt + 22;
	const blue: [number, number, number] = [-18.9, 2.9, -0.5];
	const paper: [number, number, number] = [-24.55, 1.0, 0.6];
	const houseC: [number, number, number] = [-22, 2.4, -2.5];

	const members: Member3D[] = [
		{
			who: 'AYAH',
			cheat: -1.4, // the house scene is filmed from the house side (−Z): eyelines cheat toward it
			spec: spec('AYAH'),
			path: [
				[0, UNDER.ayah.x, UNDER.ayah.z],
				[cr.s, UNDER.ayah.x - 0.6, UNDER.ayah.z + 0.2],
				[sneezeAt - 4, 12.2, 3.75], // out between the legs (TABLE legs at z 2.4 / 4.4)
				[freezeEnd, 12.2, 3.75],
				[cr.e - 1, 11.0, 3.8],
				[cr.e, -23.0, 3.0],
				[A001.s + 10, -23.0, 3.0],
				[A001.s + 40, -24.1, 1.6, 0.25],
				[A002.s + 10, -24.1, 1.6, 0.25],
				[A002.s + 50, -19.9, 2.4],
			],
			gait: (fr) => (fr < cr.e ? 'crawl' : 'walk'),
			yaw: [
				[0, 0.15],
				[cr.s + 6, -Math.PI / 2],
				// V toward the house-side cameras and toward Rexlox (he stands at −X)
				[cr.e, -2.69],
				[A002.s + 56, -2.69],
				[A005.s + 30, Math.PI / 2 + 0.25],
			],
			look: [
				[0, null],
				[cr.e, paper],
				[R001.s, 'REXLOX'],
				[A002.s, blue],
				[R002.s + 30, 'REXLOX'],
				[A003.s, houseC],
				[R003.s + 20, 'REXLOX'],
				[A004.s, null],
				[R004.s + 30, 'REXLOX'],
				[ps.s, blue],
				[A005.s + 20, 'REXLOX'],
			],
			acts: [
				{ from: sneezeAt - 18, to: freezeEnd, clip: M.sneeze(18), blendIn: 4 },
				{ from: A001.s + 40, to: R001.s + 10, clip: M.reachLow },
				{ from: A004.s, to: A004.e + 20, clip: M.slump },
				{ from: A005.s + 10, to: A005.e, clip: M.proudStance },
			],
			expr: [
				[sneezeAt - 18, 'kaget'],
				[freezeEnd, 'auto'],
				[ps.s, 'sedih'],
				[A005.s, 'auto'],
			],
			seed: 13,
		},
		{
			who: 'REXLOX',
			cheat: -1.4, // the house scene is filmed from the house side (−Z): eyelines cheat toward it
			spec: spec('REXLOX'),
			path: [
				[0, UNDER.rex.x, UNDER.rex.z],
				[cr.s - 4, UNDER.rex.x - 0.4, UNDER.rex.z + 0.1],
				[sneezeAt - 4, 11.1, 2.95],
				[freezeEnd, 11.1, 2.95],
				[cr.e - 1, 10.0, 2.9],
				[cr.e, -21.6, 3.2],
				[R004.s - 44, -21.6, 3.2],
				[R004.s - 10, -21.3, 2.7], // 1.4 from Ayah (was 1.0); repositions BEFORE his line
			],
			gait: (fr) => (fr < cr.e ? 'crawl' : 'walk'),
			yaw: [
				[0, 0.15],
				[cr.s + 2, -Math.PI / 2],
				[cr.e, -2.1],
				[A002.s + 60, 2.5], // Ayah has gone to the window (+X): turns to him
				[R004.s - 6, 2.69], // V toward the house-side cameras and toward Ayah (+X)
				[A005.s + 30, -Math.PI / 2 - 0.3],
			],
			look: [
				[0, null],
				[sneezeAt, 'AYAH'],
				[freezeEnd, null],
				[cr.e, 'AYAH'],
				[R002.s, blue],
				[R002.s + 50, 'AYAH'],
				[R004.s + 30, houseC],
				[R004.s + 60, 'AYAH'],
			],
			acts: [
				{ from: R003.s + 30, to: R003.e, clip: M.point('L') },
				{ from: R004.s + 26, to: A005.s + 20, clip: M.handOnShoulder('R'), blendIn: 10 },
			],
			expr: [
				[sneezeAt, 'kaget'],
				[freezeEnd, 'auto'],
			],
			seed: 1,
		},
	];

	// Broom: patrol, turns toward the sneeze, loses interest (they froze = not moving).
	const bAngle = f < sneezeAt ? -Math.PI / 2 : f < freezeEnd ? Math.PI : Math.PI / 2;
	const bx = f < sneezeAt ? 10.2 - (f - cr.s) * 0.02 : f < freezeEnd ? 9.8 + (f - sneezeAt) * 0.04 : 10.7 + (f - freezeEnd) * 0.05;
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			collide={(f) => [
				...arenaColliders({ gateLocked: 1, waiting: 1 }),
				...tableColliders('T1', T1.x, T1.z),
				...broomColliders(f < sneezeAt ? 10.2 - (f - cr.s) * 0.02 : f < freezeEnd ? 9.8 + (f - sneezeAt) * 0.04 : f < cr.e + 2 ? 10.7 + (f - freezeEnd) * 0.05 : 4 + Math.sin(f / 90) * 3, f < cr.e + 2 ? -1.0 : 1),
			]}
			light="arena"
			background="#8FD0FF"
			world={() => (
				<>
					<Arena3D f={f} st={{ schoolMode: 1, gateLocked: 1, waiting: 1, houseBlueGlow: f >= A002.s + 30 && f < R002.e + 40 ? 0.8 : 0.2 }} />
					<Table3D pos={[T1.x, 0, T1.z]} />
					{f < cr.e + 2 ? <Broom3D pos={[bx, 0, -1.0]} yaw={bAngle} t={f} /> : <Broom3D pos={[4 + Math.sin(f / 90) * 3, 0, 1]} yaw={Math.cos(f / 90) > 0 ? Math.PI / 2 : -Math.PI / 2} t={f} />}
				</>
			)}
			overlay={
				<Screen>
					<Pop text="HA... HMMPH!" x={1900} y={430} at={sneezeAt} life={24} size={150} color="#FFFFFF" />
					{f >= cr.e && f < cr.e + 36 ? (
						<text x={180} y={260} opacity={Math.min(1, (f - cr.e) / 6, (cr.e + 36 - f) / 6)} fontFamily='"Lilita One", sans-serif' fontSize={110} fill="#FFFFFF" stroke="#0F121C" strokeWidth={18} paintOrder="stroke">
							BEBERAPA SAAT KEMUDIAN...
						</text>
					) : null}
				</Screen>
			}
		/>
	);
};
