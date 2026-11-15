import { AYAH_TUKANG, ComicText, GameBanner, RobloxHud, RobloxPlaza } from '../master';
import { MURID_BUDI, MURID_SINTA, NOOB } from '../npc/temporary';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { bounce, cheer, proud, wave } from '../rig/poses';
import { Hearts } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cue 35 — "Semua pemain mengenalnya sebagai tukang bangunan paling hebat!" */
export const S21 = () => {
	const { len } = useShot();
	const A = 34;
	const B = 68;
	return (
		<>
			{/* Cut 1: fans around Ayah, chat full of praise */}
			<CutShot
				from={0}
				to={A}
				keys={cam(1.0, 1.06, 0, 160)}
				world={
					<>
						<RobloxPlaza />
						<Actor spec={MURID_SINTA} x={170} y={1700} unit={0.66} seed={9} pose={wave} expr="senang" />
						<Actor spec={NOOB} x={910} y={1700} unit={0.66} seed={5} pose={cheer} expr="senang" />
						<Actor spec={AYAH_TUKANG} x={540} y={feetFor(0.95, 1240, AYAH_H2F)} unit={0.95} seed={13} pose={wave} expr="senang" />
					</>
				}
				screen={
					<RobloxHud
						players={PLAYERS + 20}
						chat={[
							{ user: 'Sinta', color: '#FF8AC4', text: 'tukang terhebat!!', at: 2 },
							{ user: 'Noob', color: '#FFD43B', text: 'bikinin rumah lagi pak', at: 12 },
							{ user: 'Budi', color: '#5EEA6A', text: 'legend!', at: 22 },
						]}
					/>
				}
			/>
			{/* Cut 2: the title banner */}
			<CutShot
				from={A}
				to={B}
				keys={cam(1.1, 1.0)}
				world={
					<>
						<RobloxPlaza />
						<Actor spec={AYAH_TUKANG} x={540} y={feetFor(1.5, 1060, AYAH_H2F)} unit={1.5} seed={13} pose={proud} expr="senang" hold="hammer" fx={['sparkle']} />
					</>
				}
				screen={
					<>
						<RobloxHud players={PLAYERS + 20} />
						<GameBanner label="GELAR BARU" value="TUKANG TERHEBAT" tone="good" icon="star" at={2} y={330} width={880} />
					</>
				}
			/>
			{/* Cut 3: crowd cheering, hearts */}
			<CutShot
				from={B}
				to={len}
				keys={cam(0.95, 1.02, 0, 120, 0, -40)}
				world={
					<>
						<RobloxPlaza />
						<Overlay>
							<Hearts x={540} y={1100} count={12} spread={900} seed={3} />
						</Overlay>
						<Actor spec={NOOB} x={150} y={1660} unit={0.6} seed={5} pose={bounce(26, 9)} expr="senang" />
						<Actor spec={MURID_BUDI} x={360} y={1720} unit={0.64} seed={7} pose={cheer} expr="senang" />
						<Actor spec={MURID_SINTA} x={930} y={1680} unit={0.62} seed={9} pose={cheer} expr="senang" />
						<Actor spec={AYAH_TUKANG} x={650} y={feetFor(0.9, 1260, AYAH_H2F)} unit={0.9} seed={13} pose={cheer} expr="senang" hold="hammer" />
					</>
				}
				screen={
					<Overlay>
						<ComicText text="HEBAT!" x={540} y={560} at={2} life={24} color="#5EEA6A" />
					</Overlay>
				}
			/>
		</>
	);
};
