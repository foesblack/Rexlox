import { useCurrentFrame } from 'remotion';
import { ComicText, GameBanner } from '../master';
import { useShot } from '../engine';
import { holdUp, shock } from '../rig/poses';
import { Sparkles } from '../props/Ep12Props';
import { Flash, LightRays } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, REX_TAG, Rex, focus, quickZoom } from './ep12';
import { CutShot, feetFor } from './kit';
import { CARPET, HouseScene } from './house';

/**
 * Cues 34–35 — "KUNCI EMASNYA KETEMU!!!" / Rexlox: "HAH?! DARI TADI DI SITU?!"
 * Dramatic zoom: Ibu holds the golden key up high — flash, light rays, golden
 * glow, sparkles and the GameBanner "KETEMU!". Then Rexlox's reaction shot.
 */
export const S21 = () => {
	const { len, c } = useShot();
	const c35 = c(35).s;
	return (
		<>
			<CutShot
				from={0}
				to={c35}
				keys={focus(1.0, 1.4, 760, 1000, 800, 880)}
				world={<Found />}
				screen={
					<>
						<Flash at={0} life={10} color="#FFF3A6" />
						<Overlay>
							<GameBanner label="KETEMU!" value="KUNCI EMAS" tone="good" icon="star" at={4} x={540} y={300} width={760} />
						</Overlay>
					</>
				}
			/>
			<CutShot
				from={c35}
				to={len}
				keys={quickZoom(1.3, 1.65, 260, 900)}
				shakes={[{ at: 2, amplitude: 10, durationInFrames: 10 }]}
				world={
					<HouseScene lift={1}>
						<Rex x={260} y={feetFor(1.0, 1000)} unit={1.0} pose={shock} expr="kaget" fx={['shock']} nametag={REX_TAG} />
					</HouseScene>
				}
				screen={
					<Overlay>
						<ComicText text="?!" x={720} y={460} at={2} life={40} size={150} />
					</Overlay>
				}
			/>
		</>
	);
};

const Found = () => {
	const f = useCurrentFrame();
	const ix = CARPET.x + CARPET.w / 2 + 40;
	return (
		<HouseScene lift={1}>
			<Overlay>
				<LightRays x={ix + 120} y={700} r={620} t={f} />
			</Overlay>
			<Ibu x={ix} y={feetFor(1.0, 1000)} unit={1.0} pose={holdUp} hold="goldkey" holdArm="left" expr="senang" nametag={IBU_TAG} />
			<Overlay>
				<Sparkles x={ix + 130} y={640} r={180} count={10} />
			</Overlay>
		</HouseScene>
	);
};
