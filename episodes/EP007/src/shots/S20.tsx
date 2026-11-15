import { AYAH_TUKANG, DayTitle, GameBanner, PLAZA_SPAWN, RobloxHud, RobloxPlaza, dayTitleText } from '../master';
import { MURID_BUDI, MURID_SINTA, NOOB } from '../npc/temporary';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { bounce, cheer, proud, wave } from '../rig/poses';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { RobuxCounter } from '../props/Ui';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 33–34 — "Hari kelima! Ayah akhirnya memiliki TIGA JUTA ROBUX!" */
export const S20 = () => {
	const { len, c } = useShot();
	const c34 = c(34).s;
	const B = c34 + 36;
	return (
		<>
			{/* Cut 1: HARI 5 over the plaza */}
			<CutShot
				from={0}
				to={c34}
				keys={cam(0.95, 1.03, 0, -80, 0, 60)}
				world={
					<>
						<RobloxPlaza buildings={[{ label: 'TOKO', color: '#FF8A65', roof: '#D7343F' }, { label: 'BALAI KOTA', color: '#4C7BE8', roof: '#2F4FC0' }, { label: 'ARCADE', color: '#FFD43B', roof: '#E0A800' }]} />
						<Actor spec={AYAH_TUKANG} x={PLAZA_SPAWN.x} y={PLAZA_SPAWN.y} unit={0.34} seed={13} pose={wave} expr="senang" />
					</>
				}
				screen={
					<>
						<RobloxHud players={PLAYERS + 20} />
						<DayTitle text={dayTitleText(5)} at={0} hold={0} />
					</>
				}
			/>
			{/* Cut 2: counter hits 3.000.000 */}
			<CutShot
				from={c34}
				to={B}
				keys={cam(1.0, 1.08, 0, 40)}
				world={
					<>
						<RobloxPlaza />
						<Actor spec={AYAH_TUKANG} x={540} y={feetFor(1.35, 1080, AYAH_H2F)} unit={1.35} seed={13} pose={proud} expr="senang" hold="hammer" fx={['sparkle']} />
					</>
				}
				screen={
					<>
						<RobloxHud players={PLAYERS + 20} />
						<RobuxCounter from={3000000} to={3000000} at={0} y={330} scale={1.2} />
						<Overlay>
							<CoinRain at={4} count={20} seed={7} />
						</Overlay>
					</>
				}
			/>
			{/* Cut 3: the crowd cheers, gold banner */}
			<CutShot
				from={B}
				to={len}
				keys={cam(1.0, 1.06, 0, 200)}
				world={
					<>
						<RobloxPlaza />
						<Actor spec={NOOB} x={160} y={1640} unit={0.62} seed={5} pose={cheer} expr="senang" />
						<Actor spec={MURID_SINTA} x={920} y={1640} unit={0.62} seed={9} pose={bounce(22, 10)} expr="senang" />
						<Actor spec={MURID_BUDI} x={760} y={1700} unit={0.66} seed={7} pose={cheer} expr="senang" />
						<Actor spec={AYAH_TUKANG} x={430} y={feetFor(0.9, 1280, AYAH_H2F)} unit={0.9} seed={13} pose={cheer} expr="senang" hold="hammer" />
					</>
				}
				screen={
					<>
						<RobloxHud players={PLAYERS + 20} />
						<GameBanner label="ROBUX AYAH" value="3.000.000" tone="good" icon="star" at={0} y={330} width={720} />
					</>
				}
			/>
		</>
	);
};
