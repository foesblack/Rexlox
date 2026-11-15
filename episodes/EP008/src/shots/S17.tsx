import { AYAH, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { celebrate, headTurn, proud, seq, shock } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { NotificationPopup } from '../props/Ep8Props';
import { Hud } from './ep8';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 43–44 — "Tapi tiba-tiba... Muncul NOTIFIKASI MISTERIUS!" */
export const S17 = () => {
	const { len, c } = useShot();
	const c44 = c(44).s;
	const P = PLAYERS + 8;
	return (
		<>
			{/* Cut 1: "Tapi tiba-tiba..." — the party freezes (record scratch), slow push */}
			<CutShot
				from={0}
				to={c44}
				keys={cam(1.0, 1.14, 0, 40)}
				world={
					<>
						<Field />
						<Actor spec={AYAH} x={320} y={feetFor(1.05, 1120, AYAH_H2F)} unit={1.05} seed={13} pose={seq([[0, celebrate(30, 20)], [8, proud]], 10)} expr={[[0, 'senang'], [12, 'penasaran']]} />
						<Actor spec={REXLOX} x={780} y={feetFor(1.05, 1140)} unit={1.05} seed={1} pose={seq([[0, celebrate(40, 18)], [8, proud]], 10)} expr={[[0, 'senang'], [12, 'penasaran']]} />
					</>
				}
				screen={<Hud from={10000000} players={P} />}
			/>
			{/* Cut 2: a mysterious notification pops up; both turn to it */}
			<CutShot
				from={c44}
				to={len}
				keys={cam(1.0, 1.08, 0, 120)}
				world={
					<>
						<Field sky="gloom" />
						<Actor spec={AYAH} x={300} y={feetFor(1.0, 1160, AYAH_H2F)} unit={1.0} seed={13} pose={seq([[0, headTurn(1, 0)], [20, shock]], 10)} expr={[[0, 'penasaran'], [20, 'kaget']]} />
						<Actor spec={REXLOX} x={790} y={feetFor(1.0, 1180)} unit={1.0} seed={1} pose={seq([[0, headTurn(-1, 0)], [16, shock]], 10)} expr={[[0, 'penasaran'], [16, 'kaget']]} fx={['shock']} fxAt={16} />
					</>
				}
				screen={
					<>
						<Hud from={10000000} players={P} />
						<NotificationPopup at={3} y={560} width={820} lines={[{ text: '1 PESAN BARU', at: 10, size: 64, color: '#FFD43B' }]} />
					</>
				}
			/>
		</>
	);
};
