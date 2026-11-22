import { ComicText, RobloxHud } from '../master';
import { useShot } from '../engine';
import { command, scold, seq, shock } from '../rig/poses';
import { Sword } from '../props/Ep12Props';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, focus, quickZoom } from './ep12';
import { CutShot, PLAYERS, feetFor } from './kit';
import { FIGHT, Fighters } from './fight';

/**
 * Cues 21–22 — Ibu: "EH! Jangan berantem!" / "GANTIAN!"
 * Ibu steps in between, firm face, scolding fist; then "GANTIAN!" with a
 * quick zoom and shake — both players freeze in shock, the sword drops.
 */
export const S13 = () => {
	const { len, c } = useShot();
	const c22 = c(22).s;
	return (
		<>
			<CutShot
				from={0}
				to={c22}
				keys={focus(1.5, 1.6, 540, 880)}
				world={
					<Fighters left={{ pose: shock, expr: 'kaget' }} right={{ pose: shock, expr: 'kaget' }} dx={-40}>
						<Ibu x={540} y={feetFor(1.0, 1000)} unit={1.0} pose={scold} expr="marah" fx={['steam']} nametag={IBU_TAG} />
					</Fighters>
				}
				screen={
					<Overlay>
						<ComicText text="EH!" x={820} y={460} at={1} life={26} size={120} color="#FF4B5C" />
					</Overlay>
				}
			/>
			<CutShot
				from={c22}
				to={len}
				keys={quickZoom(1.0, 1.15, 540, 960, 4)}
				shakes={[{ at: 1, amplitude: 14, durationInFrames: 10 }]}
				world={
					<Fighters left={{ pose: shock, expr: 'kaget', fx: ['sweat'] }} right={{ pose: shock, expr: 'kaget', fx: ['sweat'] }} dx={-40}>
						<Overlay>
							<g transform={`translate(540 ${FIGHT.handY + 330})`}>
								<Sword s={0.6} rot={4} />
							</g>
						</Overlay>
						<Ibu x={540} y={feetFor(1.0, 1000)} unit={1.0} pose={seq([[0, scold], [2, command]], 6)} expr="marah" nametag={IBU_TAG} />
					</Fighters>
				}
				screen={<RobloxHud players={PLAYERS + 3} />}
			/>
		</>
	);
};
