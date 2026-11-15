import { useCurrentFrame } from 'remotion';
import { AYAH_TUKANG, ComicText, DayTitle, GameBanner, RobloxHud, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { hammer, hammerHits } from '../rig/poses';
import { CitySite } from '../sets/Ep7Sets';
import { Skyscraper } from '../props/Buildings';
import { Overlay } from '../props/Overlay';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 23–24 — "Hari keempat! Ayah mendapat proyek membangun gedung tertinggi!" */
export const S14 = () => {
	const { len, c } = useShot();
	const c24 = c(24).s;
	const B = c24 + 34;
	return (
		<>
			{/* Cut 1: HARI 4 over the city construction site */}
			<CutShot
				from={0}
				to={c24}
				keys={cam(0.95, 1.02, 0, -260, 0, 160)}
				world={
					<>
						<CitySite />
						<Overlay>
							<Skyscraper x={430} y={1400} s={0.8} floors={1} />
						</Overlay>
					</>
				}
				screen={
					<>
						<RobloxHud players={PLAYERS + 5} />
						<DayTitle text={dayTitleText(4)} at={0} hold={0} />
					</>
				}
			/>
			{/* Cut 2: project banner, Ayah hammering at the base */}
			<CutShot
				from={c24}
				to={B}
				keys={cam(1.05, 1.12, -60, 120, 30, 0)}
				world={<Rising fromFloor={1} toFloor={5} span={B - c24} />}
				screen={
					<>
						<RobloxHud players={PLAYERS + 5} />
						<GameBanner label="PROYEK BARU" value="GEDUNG TERTINGGI" tone="neutral" icon="star" at={2} y={330} width={860} />
					</>
				}
			/>
			{/* Cut 3: tracking up as floors stack */}
			<CutShot
				from={B}
				to={len}
				keys={(l) => [
					{ frame: 0, zoom: 0.95, x: 0, y: 0 },
					{ frame: l, zoom: 0.85, x: 0, y: -520 },
				]}
				world={<Rising fromFloor={5} toFloor={10} span={len - B} />}
				screen={<RobloxHud players={PLAYERS + 5} />}
			/>
		</>
	);
};

const Rising = ({ fromFloor, toFloor, span }: { fromFloor: number; toFloor: number; span: number }) => {
	const f = useCurrentFrame();
	const floors = fromFloor + (toFloor - fromFloor) * ramp(f, 0, span);
	return (
		<>
			<CitySite />
			<Overlay>
				<Skyscraper x={560} y={1400} s={0.8} floors={floors} />
			</Overlay>
			<Actor spec={AYAH_TUKANG} x={230} y={feetFor(0.85, 1260, AYAH_H2F)} unit={0.85} seed={13} pose={hammer(12, 0, 'left')} expr="tekad" hold="hammer" holdArm="left" />
			<Overlay>
				{hammerHits(span, 12).map((h) => (
					<ComicText key={h} text="TOK!" x={470} y={1080} at={h} life={9} size={74} />
				))}
			</Overlay>
		</>
	);
};
