import { useCurrentFrame } from 'remotion';
import { DayTitle, RobloxHud, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { panicRun, proud, seq } from '../rig/poses';
import { GROUND, SchoolYard } from '../sets/Ep14Sets';
import { REX_TAG, Rex, at, chin } from './ep14';
import { CutShot, PLAYERS } from './kit';

/** Cues 17–18 — "Hari keempat!" / "Kamu akhirnya berhasil kabur dari sekolah!" He bursts out of the school door toward us, then sighs with relief. */
const OUT = 76;

export const S14 = () => {
	const { len } = useShot();
	return (
		<>
			<CutShot
				from={0}
				to={len}
				keys={[at(0, 1.1, 540, chin(1200, 0.5)), at(OUT, 1.1, 540, chin(GROUND, 0.95)), at(len, 1.2, 540, chin(GROUND, 0.95))]}
				meta={{ type: 'TRACK', target: 'REXLOX', speaker: 'NARATOR', faces: ['REXLOX'] }}
				world={<Escape />}
				screen={<RobloxHud players={PLAYERS + 2} />}
			/>
			<DayTitle text={dayTitleText(4)} at={0} hold={6} y={300} size={180} />
		</>
	);
};

const Escape = () => {
	const f = useCurrentFrame();
	const p = ramp(f, 4, OUT);
	return (
		<SchoolYard>
			<Rex
				x={540 + Math.sin(f / 11) * 14 * (1 - p)}
				y={1200 + (GROUND - 1200) * p}
				unit={0.5 + 0.45 * p}
				anim={(t) => (t < OUT ? 'run' : 'idle')}
				pose={seq([[0, panicRun], [OUT, proud]], 10)}
				expr={[[0, 'kaget'], [OUT - 6, 'senang']]}
				fx={f < OUT ? ['sweat'] : undefined}
				nametag={f > 30 ? REX_TAG : undefined}
				enter={0}
			/>
		</SchoolYard>
	);
};
