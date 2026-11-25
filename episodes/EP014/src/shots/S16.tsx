import { RobloxHud } from '../master';
import { useShot } from '../engine';
import { announce, fingerWag, headTurn, proud, seq, shock } from '../rig/poses';
import { RobloxWorld } from '../sets/Ep12Sets';
import { SystemPopup } from '../props/Ep14Props';
import { GURU_TAG, Guru, REX_TAG, Rex, chin, move, snap } from './ep14';
import { CutShot, PLAYERS } from './kit';

/**
 * Cues 20–21 — "Tapi tiba-tiba... muncul NOTIFIKASI!" / Ibu Guru: "Besok ULANGAN DADAKAN di Roblox!"
 * Rexlox senses something; the [SYSTEM] popup drops in (quick zoom); then Ibu
 * Guru announces it, confident, with ULANGAN DADAKAN pulsing.
 */
export const S16 = () => {
	const { len, c } = useShot();
	const N = 40;
	const G = c(21).s - 6;
	return (
		<>
			<CutShot
				from={0}
				to={N}
				keys={move(1.15, 1.25, 540, chin(1400))}
				meta={{ type: 'MEDIUM', target: 'REXLOX', speaker: 'NARATOR', reacts: 'REXLOX', faces: ['REXLOX'] }}
				world={
					<RobloxWorld crowd={6} seed={16}>
						<Rex x={540} y={1400} pose={seq([[0, proud], [12, headTurn(1, 12)]], 10)} expr={[[0, 'senang'], [12, 'penasaran']]} nametag={REX_TAG} />
					</RobloxWorld>
				}
				screen={<RobloxHud players={PLAYERS + 2} />}
			/>
			<CutShot
				from={N}
				to={G}
				keys={snap(1.1, 1.28, 540, chin(1400))}
				shakes={[{ at: 1, amplitude: 8, durationInFrames: 10 }]}
				meta={{ type: 'REACTION', target: 'REXLOX', speaker: 'NARATOR', reacts: 'REXLOX', faces: ['REXLOX'] }}
				world={
					<RobloxWorld crowd={6} seed={16} mood="stare">
						<Rex x={540} y={1400} pose={seq([[0, proud], [4, shock]], 8)} expr={[[0, 'penasaran'], [4, 'kaget']]} fx={['shock']} nametag={REX_TAG} />
					</RobloxWorld>
				}
				screen={<SystemPopup at={1} />}
			/>
			<CutShot
				from={G}
				to={len}
				keys={move(1.15, 1.28, 540, chin(1400))}
				meta={{ type: 'MEDIUM', target: 'IBU_GURU', speaker: 'IBU_GURU', faces: ['IBU_GURU'] }}
				world={
					<RobloxWorld crowd={6} seed={17} mood="stare">
						<Guru x={540} y={1400} pose={seq([[0, announce], [34, fingerWag]], 10)} expr={[[0, 'senang'], [6, 'tekad'], [40, 'senang']]} nametag={GURU_TAG} />
					</RobloxWorld>
				}
				screen={<SystemPopup at={-30} emphasis={1} />}
			/>
		</>
	);
};
