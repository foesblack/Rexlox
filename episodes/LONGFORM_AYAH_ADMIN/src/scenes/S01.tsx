import { useCurrentFrame } from 'remotion';
import { autoShots } from '../acting';
import { useScene } from '../engine';
import { AdminPanel } from '../props/Admin';
import { cheer, shock } from '../rig/poses';
import { Arena, GROUND } from '../sets/Arena';
import { Stage, type CastMember } from '../stage';
import { Pop, Screen, Watermark4K } from '../ui';
import { at, e01, moving, path, sinf, shot, UN, wide, type Key } from './common';

/**
 * S01 — AYAH MENGAMBIL ALIH (cold open, school field inside the server).
 * Bell rings, everyone in uniform; Ayah's ADMIN panel is on screen and
 * Rexlox's face is on screen inside the first 3 seconds.
 */
export const S01 = () => {
	const f = useCurrentFrame();
	const sc = useScene();
	const bell = sc.ev('S01_bell');
	const R001 = sc.line('S01_R001');
	const A001 = sc.line('S01_A001');
	const R003 = sc.line('S01_R003');

	const pos = { REXLOX: at(2950, GROUND), AYAH: at(1800, GROUND) };
	const sinta: Key[] = [
		[0, 3700],
		[200, 3950],
		[330, 3950],
		[520, 3600],
	];
	const cast: CastMember[] = [
		{ who: 'BUDI', pos: at(3380, GROUND, UN), side: -1, actions: [{ from: R001.s, to: R001.s + 40, pose: shock, expr: 'kaget' }] },
		{ who: 'SINTA', pos: path(sinta, GROUND, UN), anim: moving(sinta), animSpeed: 0.8, side: -1 },
		{ who: 'DANI', pos: at(4250, GROUND, UN), side: -1 },
		{ who: 'AYAH', pos: pos.AYAH, side: 1, actions: [{ from: 0, to: bell.e + 10, pose: cheer, expr: 'senang' }] },
		{ who: 'REXLOX', pos: pos.REXLOX, side: -1, actions: [{ from: bell.s + 4, to: R001.s, pose: shock, expr: 'kaget' }] },
	];

	const explicit = [
		// Wide: bell tower, field, uniforms, Rexlox — panel pops in at frame 6.
		shot(0, bell.e, wide(-300, 4500, 1150), wide(200, 4300, 1250)),
	];
	const shots = autoShots(sc.lines.map((d) => sc.line(d.id)), pos, explicit);

	const homework = f >= A001.s + 20;
	// Panel steps back (smaller, top-right) for Rexlox's long worried line.
	const panelFade = 1 - 0.35 * e01(f, R003.s - 10, R003.s + 6);
	return (
		<Stage
			world={<Arena bell={1 - e01(f, bell.e + 10, bell.e + 50)} schoolMode={1} gateLocked={0} />}
			cast={cast}
			shots={shots}
			screen={
				<>
					<Screen>
						<g opacity={panelFade}>
							<AdminPanel
								at={6}
								s={0.85}
								x={2780}
								y={140}
								rows={[
									{ cmd: '/seragam semua', state: 'on' },
									...(homework ? [{ cmd: '/homework', state: 'on' as const, note: 'kerjakan PR sebelum main' }] : []),
								]}
							/>
						</g>
						<Pop text="TENG! TENG!" x={760 + sinf(f, 6) * 6} y={520} at={0} life={bell.e + 6} size={210} rot={-8} />
					</Screen>
					<Watermark4K opacity={0.8} />
				</>
			}
		/>
	);
};
