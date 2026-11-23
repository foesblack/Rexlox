import { e01 } from '../scenes/common';
import { arenaColliders, homeColliders } from '../three/colliders';
import * as M from '../three/motion';
import type { Member3D } from '../three/performer';
import { mat, rbox } from '../three/Rig3D';
import { BuildHouse3D, signTexture } from '../three/props3d';
import { Arena3D, Home3D, HOME } from '../three/sets3d';
import { SHOTS } from '../three/shots/S10.ts';
import { handsOf, onPartTop, Scene3D, showFrom, spec, still, useScene3D } from './common3d';

/**
 * S10 — MAIN BERSAMA (3D). After the reset the set visibly changes back and
 * the players pop back. Jumping works again (Rexlox hops; Ayah jumps back over
 * the chasm). Normal build mode: they walk to a site and build a house
 * together (Ayah the porch, Rexlox the blue-window room). Home, evening:
 * Ayah's newspaper (callback), Ibu brings the homework. No CTA.
 */
const BUILD = { x: 4.0, z: -4.5 };

const Paper = ({ pos, yaw, tilt, label }: { pos: [number, number, number]; yaw: number; tilt: number; label: string[] }) => (
	<group position={pos} rotation={[0, yaw, 0]}>
		<group rotation={[tilt, 0, 0]}>
			<mesh castShadow geometry={rbox(0.9, 0.62, 0.02, 0.005)} material={mat('#F4F4F0', 0.95)} />
			<mesh position={[0, 0, 0.012]}>
				<planeGeometry args={[0.86, 0.58]} />
				<meshStandardMaterial map={signTexture(label, { w: 512, h: 350, bg: '#F4F4F0', fg: '#0F121C' })} roughness={0.95} />
			</mesh>
		</group>
	</group>
);

export const S10 = () => {
	const { L, E, f } = useScene3D();
	const ret = E('S10_return');
	const bd = E('S10_build');
	const end = E('S10_end');
	const R001 = L('S10_R001');
	const A001 = L('S10_A001');
	const R002 = L('S10_R002');
	const A002 = L('S10_A002');
	const R003 = L('S10_R003');
	const A003 = L('S10_A003');
	const R004 = L('S10_R004');
	const A004 = L('S10_A004');
	const I001 = L('S10_I001');
	const R005 = L('S10_R005');
	const I002 = L('S10_I002');
	const A005 = L('S10_A005');
	const R006 = L('S10_R006');

	const home = bd.e;
	const inGame = f < home;
	const jumpA = R001.s + 70;
	const seat = M.sitOn(HOME.seatY);

	const game: Member3D[] = [
		{
			who: 'AYAH',
			spec: spec('AYAH'),
			path: [
				[0, 24.75, 0.45],
				[jumpA, 23.0, 0.0],
				[jumpA + 8, 23.0, 0.0],
				[jumpA + 36, 16.85, -1.2],
				// steps in to Rexlox for the hand on his shoulder (A003), stays there for Rexlox's answer
				[A003.s - 4, 16.85, -1.2],
				[A003.s + 14, 15.72, -1.1],
				// steps back out after the hand on the shoulder: standing that close put his head in front of Rexlox's face
				[A003.e + 4, 15.72, -1.1],
				[A003.e + 22, 16.6, -1.25],
				[R004.e + 10, 16.6, -1.25], // listens to Rexlox's whole line standing, then walks to the build spot
				[A004.s - 10, BUILD.x - 2.4, BUILD.z + 2.1],
			],
			yaw: [
				[0, -Math.PI / 2],
				[jumpA + 40, -0.9], // V staging toward the camera
				[A003.e + 18, -0.9], // after stepping back: facing Rexlox again (else he keeps the step's facing)
				[A004.s, 0.6],
			],
			look: [
				[0, 'REXLOX'],
				[A001.s, [16.2, 2.1, 0.2]], // the ground at his front, toward the camera
				[R002.s, 'REXLOX'],
				// hand on the shoulder (they stand 0.9 apart): his eyeline cheats well in front of Rexlox so his face turns out
				[A003.s, [14.9, 2.2, 0.5]],
				[A003.e + 4, 'REXLOX'],
				[A004.s, [BUILD.x - 2.2, 0.8, BUILD.z + 0.6]],
			],
			acts: [
				{ from: jumpA + 6, to: jumpA + 40, clip: M.jumpOnce(1.6, 32), blendIn: 2 },
				{ from: A001.s, to: A001.s + 60, clip: M.reachLow },
				{ from: A002.s, to: A002.e, clip: M.slump },
				{ from: A003.s + 20, to: A003.e, clip: M.handOnShoulder('R', 1.95) },
				{ from: A004.s, to: home, clip: M.build(20) },
			],
			seed: 13,
		},
		{
			who: 'REXLOX',
			spec: spec('REXLOX'),
			path: [
				[0, 18.0, -0.8],
				// 2 units beside Ayah at the same depth (was 1 unit, in front of him: one face always hid the other)
				[ret.e, 14.8, -1.0],
				[R004.e + 10, 14.8, -1.0], // says his line standing (walking turned him away), then goes to build
				[A004.s - 20, BUILD.x + 2.2, BUILD.z + 2.0],
			],
			yaw: [
				[0, -0.6],
				[jumpA + 40, 0.9], // V staging toward the camera
				[A004.s, -0.5],
			],
			look: [
				[0, [20.5, 1.5, 0]],
				[R001.s + 60, 'AYAH'],
				[A004.s, [BUILD.x + 2.0, 2.6, BUILD.z]],
			],
			acts: [
				{ from: R001.s, to: R001.s + 30, clip: M.jumpOnce(1.1, 28), blendIn: 1 },
				{ from: R001.s + 30, to: R001.e, clip: M.cheer },
				{ from: R003.s, to: R003.e, clip: M.explain('L') },
				{ from: R004.s, to: R004.s + 40, clip: M.point('L', 0.1) },
				{ from: A004.s - 10, to: home, clip: M.build(17) },
			],
			seed: 1,
		},
		...(['BUDI_C', 'SINTA_C', 'DANI_C'] as const).map(
			(k, i): Member3D => ({
				who: k,
				spec: spec(k),
				path: [
					[0, 11.6 + i * 1.3, -3.2 + i * 0.3],
					[R004.s + 40 + i * 10, 11.6 + i * 1.3, -3.2 + i * 0.3],
					[bd.s - 10, BUILD.x + 0.5 + i * 1.2, BUILD.z - 1.4], // behind the build site (in front they hid Ayah's face)
				],
				visible: showFrom(ret.s + 4 + i * 8, 99999, 6),
				look: [
					[0, 'speaker'],
					[bd.s, [BUILD.x, 2, BUILD.z]],
				],
				acts: [
					{ from: ret.s + 10 + i * 8, to: ret.s + 40 + i * 8, clip: M.jumpOnce(0.9, 26) },
					{ from: bd.s, to: home, clip: i === 1 ? M.cheer : M.build(19 + i * 3) },
				],
				talk: false,
				seed: 7 + i * 2,
			}),
		),
	];

	const homeCast: Member3D[] = [
		{
			who: 'AYAH',
			spec: spec('AYAH'),
			path: still(-0.9, -2.3),
			yaw: [[0, 0.15]],
			look: [
				[0, [-0.75, 1.4, -1.5]],
				[I001.s + 30, 'IBU'],
				[R005.s, 'REXLOX'],
				[I002.s, 'IBU'],
				[A005.s, 'REXLOX'],
			],
			acts: [
				{ from: -20, to: 99999, clip: seat, blendIn: 1 },
				{ from: -20, to: I001.s + 30, clip: M.holdDevice, blendIn: 1 },
				{ from: A005.s, to: 99999, clip: M.laugh },
			],
			seed: 13,
		},
		{
			who: 'REXLOX',
			spec: spec('REXLOX'),
			path: still(0.9, -2.3),
			yaw: [[0, -0.2]],
			look: [
				[0, [1.0, 1.3, -1.6]],
				[I001.s + 20, 'IBU'],
			],
			acts: [
				{ from: -20, to: 99999, clip: seat, blendIn: 1 },
				{ from: R005.s, to: R005.e, clip: M.explain('L') },
				{ from: R006.s, to: 99999, clip: M.dismay, blendIn: 3 },
			],
			seed: 1,
		},
		{
			who: 'IBU',
			spec: spec('IBU'),
			path: [
				[0, 7, -5.6],
				[I001.s - 44, 7, -5.6], // a slower walk to the doorway (a short fast one slid the planted foot)
				[I001.s + 10, 6.6, -3.7],
				[I001.s + 16, 6.6, -3.7], // planted stop in the doorway before she walks in
				[I001.s + 60, 2.6, -0.4],
			],
			yaw: [
				[0, Math.PI],
				[I001.s - 30, Math.PI],
				[I001.s + 64, -0.9], // arrives facing Ayah and Rexlox, open to the camera (was −2.3: her back)
			],
			look: [
				[0, [7, 1.3, -6]],
				[I001.s - 30, null], // looks where she walks (not back at the stove)
				[I001.s + 64, 'AYAH'], // looks where she walks first, then at Ayah once she has arrived
				[R005.s, 'REXLOX'],
			],
			acts: [
				{ from: I002.s + 20, to: end.s, clip: M.holdDevice },
				{ from: end.s, to: 99999, clip: M.point('R', -0.35) },
			],
			seed: 17,
		},
	];

	return (
		<Scene3D
			members={inGame ? game : homeCast}
			shots={SHOTS}
			checks={{ contacts: inGame ? [{ id: 'tangan-di-bahu', who: 'AYAH', part: 'handR', frame: A003.s + 40, target: onPartTop('REXLOX', 'torso'), tol: 0.12 }] : [] }}
			collide={(f) => (f < bd.e ? arenaColliders({ gateLocked: 0, house: 0 }) : homeColliders())}
			light={inGame ? 'arena' : 'homeEvening'}
			background={inGame ? '#8FD0FF' : '#FBE7C1'}
			world={(cast) => {
				if (inGame)
					return (
						<>
							<Arena3D f={f} st={{ schoolMode: 0, gateLocked: 0, waiting: 0, house: 0, postGlow: 0.15 }} />
							<BuildHouse3D pos={[BUILD.x, 0, BUILD.z]} progress={e01(f, A004.s, bd.e - 4)} />
						</>
					);
				const ay = cast.AYAH.pose;
				const ayH = handsOf(ay, 'AYAH').mid;
				const ibu = cast.IBU.pose;
				const ibuH = handsOf(ibu, 'IBU').mid;
				const lower = e01(f, I001.s + 20, I001.s + 40);
				return (
					<>
						<Home3D f={f} evening />
						{/* Ayah's newspaper (callback): up while reading, lowered when Ibu arrives */}
						<Paper pos={[ayH[0], ayH[1] + 0.18 - lower * 0.35, ayH[2] + 0.1]} yaw={ay.yaw} tilt={-0.15 - lower * 1.1} label={['KORAN', '— — — —', '— — —']} />
						{/* Ibu's homework sheet */}
						<Paper pos={[ibuH[0], ibuH[1] + 0.1, ibuH[2]]} yaw={ibu.yaw} tilt={-0.4} label={['PR MATEMATIKA', '1. 12 + 7 =', '2. 9 × 4 =']} />
						{/* Rexlox's tablet on the lap (Roblox closed) */}
						<mesh position={[0.9, 0.98, -1.75]} rotation={[-1.2, -0.2, 0]} geometry={rbox(0.9, 0.62, 0.05, 0.04)} material={mat('#2B2238', 0.5)} />
					</>
				);
			}}
		/>
	);
};

