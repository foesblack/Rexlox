import { e01 } from '../scenes/common';
import { homeColliders } from '../three/colliders';
import * as M from '../three/motion';
import type { Member3D } from '../three/performer';
import { Tablet3D, type TabletScreen } from '../three/props3d';
import { Home3D, HOME } from '../three/sets3d';
import { SHOTS } from '../three/shots/S02.ts';
import { TitleCard } from '../ui';
import { Scene3D, handsOf, overShoulderAnchor, screenAnchor, spec, still, useScene3D } from './common3d';

/**
 * S02 — SALAH PILIH HADIAH (home, 3D). Rexlox walks in with the tablet and
 * teaches; Ayah bends to look, takes it, falls in the game, then — eyes on
 * the ADMIN button, finger approaching — presses it. Ibu cooks in the
 * kitchen and steps to the doorway for her line.
 */
export const S02 = () => {
	const { L, E, f } = useScene3D();
	const flash = E('S02_flashback');
	const fall = E('S02_fall');
	const prs = E('S02_press');
	const A001 = L('S02_A001');
	const R001 = L('S02_R001');
	const A002 = L('S02_A002');
	const A003 = L('S02_A003');
	const R002 = L('S02_R002');
	const A004 = L('S02_A004');
	const A005 = L('S02_A005');
	const R004 = L('S02_R004');
	const A006 = L('S02_A006');
	const I001 = L('S02_I001');
	const A007 = L('S02_A007');

	const handover = A002.s + 22;
	const pressHit = prs.s + 12;
	const seat = M.sitOn(HOME.seatY);
	const members: Member3D[] = [
		{
			who: 'AYAH',
			spec: spec('AYAH'),
			path: still(-0.9, -2.3),
			yaw: [[0, 0.15]],
			look: [
				[0, 'speaker'],
				[R001.s + 20, [0.1, 1.5, -1.65]],
				[A002.s, 'speaker'],
				[handover, [-0.75, 1.4, -1.5]],
				[A003.s + 20, 'REXLOX'],
				[A004.s, [-0.75, 1.4, -1.5]],
				[A005.e, 'REXLOX'],
				[prs.s - 20, [-0.75, 1.4, -1.5]],
				[A006.s, 'speaker'],
				[I001.s, 'IBU'],
				[A007.s, 'IBU'],
			],
			acts: [
				{ from: -20, to: 99999, clip: seat, blendIn: 1 },
				{ from: A001.s + 10, to: A001.e, clip: M.thinking },
				{ from: R001.s + 20, to: A002.s - 8, clip: M.bendToLook }, // upright again before he speaks
				{ from: handover - 6, to: fall.e, clip: M.holdDevice },
				{ from: fall.e, to: A003.s + 40, clip: M.startle, blendIn: 2 },
				{ from: A003.s + 40, to: prs.s - 20, clip: M.holdDevice },
				{ from: prs.s - 20, to: prs.e + 4, clip: M.pressAt(pressHit - (prs.s - 20), 'R', 0.95) },
				{ from: prs.e + 4, to: A006.e, clip: M.proudStance },
				{ from: A007.s, to: A007.e, clip: M.proudStance },
			],
			seed: 13,
		},
		{
			who: 'REXLOX',
			spec: spec('REXLOX'),
			path: [
				// enters from the back of the room (kitchen side) walking TOWARD the camera, not past it
				[0, 4.6, -3.4],
				[22, 4.6, -3.4],
				[A001.s + 46, 1.0, -1.05], // in front of the sofa beside the coffee table: clear of the seat and of Ayah's arms
			],
			yaw: [
				[0, -2.0],
				// at the sofa he opens toward the camera (V staging with Ayah); the eyeline cheat does the rest
				[A001.s + 50, -1.3],
			],
			look: [
				[0, [-0.9, 2.0, -0.9]], // Ayah, cheated toward the camera like every eyeline
				[R001.s, 'AYAH'],
				[A002.e, [-0.75, 1.4, -1.5]],
				[A003.s, 'AYAH'],
				[I001.s - 14, 'IBU'], // turns as she calls (anticipation)
				[A007.s, 'AYAH'],
			],
			acts: [
				{ from: 0, to: handover, clip: M.holdDevice },
				{ from: R002.s, to: R002.e, clip: M.laugh },
				{ from: R004.s, to: prs.e + 6, clip: M.point('R', -0.2), blendIn: 3 },
				{ from: A006.s + 6, to: A006.e + 30, clip: M.handsOnHead },
				{ from: A007.s + 40, to: A007.e, clip: M.thinking },
			],
			seed: 1,
		},
		{
			who: 'IBU',
			spec: spec('IBU'),
			path: [
				[0, 7, -5.4],
				[I001.s - 40, 7, -5.4],
				[I001.s - 4, 6.6, -3.7],
			],
			yaw: [
				[0, Math.PI],
				[I001.s - 40, Math.PI],
				[I001.s - 4, -0.7],
			],
			look: [
				[0, [7, 1.3, -6]],
				[I001.s - 4, 'AYAH'],
			],
			acts: [{ from: 0, to: I001.s - 40, clip: M.build(34) }],
			listenTurn: false,
			seed: 17,
		},
	];

	const fallP = e01(f, fall.s + 18, fall.s + 50);
	const screen: TabletScreen =
		f < A004.s + 30
			? { mode: 'obby', t: Math.max(0, f - (handover + 20)), fall: fallP }
			: { mode: 'prize', t: f, pick: f >= A005.s + 40 ? 1 : -1, press: 1 - Math.min(1, Math.abs(f - pressHit) / 6) };

	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			collide={() => homeColliders()}
			inserts={{ tablet: { type: 'tablet', screen } }}
			anchors={(cast) => {
				const holder = f < handover ? 'REXLOX' : 'AYAH';
				const p = cast[holder].pose;
				const yaw = holder === 'REXLOX' ? p.yaw : p.yaw + Math.PI;
				const tilt = holder === 'REXLOX' ? -0.2 : -0.75;
				const mid = handsOf(p, holder).mid;
				// Ayah holds the screen toward himself: frame it over his shoulder. Rexlox shows it to Ayah: frame the screen face.
				return { tablet: holder === 'AYAH' ? overShoulderAnchor(mid, p, 'AYAH', -1) : screenAnchor(mid, yaw, tilt) };
			}}
			light="home"
			background="#FBE7C1"
			world={(cast) => {
				const holder = f < handover ? 'REXLOX' : 'AYAH';
				const p = cast[holder].pose;
				const h = handsOf(p, holder).mid;
				// Rexlox shows the screen to Ayah; Ayah holds it facing himself, tilted up.
				const yaw = holder === 'REXLOX' ? p.yaw : p.yaw + Math.PI;
				const tilt = holder === 'REXLOX' ? -0.2 : -0.75;
				return (
					<>
						<Home3D f={f} />
						<group position={h} rotation={[0, yaw, 0]}>
							<group rotation={[tilt, 0, 0]}>
								<Tablet3D pos={[0, 0, 0.06]} rot={[0, 0, 0]} screen={screen} />
							</group>
						</group>
					</>
				);
			}}
			overlay={<TitleCard text="BEBERAPA MENIT SEBELUMNYA" from={0} to={flash.e} />}
		/>
	);
};
