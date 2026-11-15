import { AYAH_TUKANG, DayTitle, RobloxHud, dayTitleText } from '../master';
import { MURID_BUDI, MURID_SINTA, NOOB } from '../npc/temporary';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { build, wave } from '../rig/poses';
import { TownStreet } from '../sets/Ep7Sets';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 16–17 — "Hari ketiga! Pesanan Ayah semakin banyak!" */
export const S09 = () => {
	const { len, c } = useShot();
	const c17 = c(17).s;
	return (
		<>
			{/* Cut 1: HARI 3 over the shopping street */}
			<CutShot
				from={0}
				to={c17}
				keys={cam(0.96, 1.04, 0, -60, 0, 60)}
				world={<TownStreet />}
				screen={
					<>
						<RobloxHud players={PLAYERS + 3} />
						<DayTitle text={dayTitleText(3)} at={0} hold={0} />
					</>
				}
			/>
			{/* Cut 2: a queue of customers, orders pouring into the chat */}
			<CutShot
				from={c17}
				to={len}
				keys={cam(1.0, 1.1, 0, 120, 40, 0)}
				world={
					<>
						<TownStreet />
						<Actor spec={MURID_SINTA} x={1000} y={1560} unit={0.62} seed={9} pose={wave} expr="senang" />
						<Actor spec={MURID_BUDI} x={830} y={1600} unit={0.66} seed={7} pose={wave} expr="senang" />
						<Actor spec={NOOB} x={660} y={1640} unit={0.7} seed={5} pose={wave} expr="senang" />
						<Actor spec={AYAH_TUKANG} x={290} y={feetFor(1.0, 1180, AYAH_H2F)} unit={1.0} seed={13} pose={build} expr="senang" />
					</>
				}
				screen={
					<RobloxHud
						players={PLAYERS + 3}
						chat={[
							{ user: 'Sinta', color: '#FF8AC4', text: 'pak, bikinin rumah!', at: 2 },
							{ user: 'Budi', color: '#5EEA6A', text: 'aku mau toko!', at: 12 },
							{ user: 'Noob', color: '#FFD43B', text: 'aku kastel dong', at: 22 },
							{ user: 'Dani', color: '#4CC9FF', text: 'antri ya!', at: 32 },
						]}
					/>
				}
			/>
		</>
	);
};
