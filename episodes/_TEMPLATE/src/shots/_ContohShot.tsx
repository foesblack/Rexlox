import { useCurrentFrame } from 'remotion';
import {
	ComicText,
	DayTitle,
	dayTitleText,
	HomeForeground,
	HomeLivingRoom,
	PLAZA_SPAWN,
	REXLOX,
	RobloxHud,
	RobloxPlaza,
} from '../master';
import { Cut, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { shock, wave } from '../rig/poses';
import { Overlay } from './_overlay';
import { ShotFrame } from './ShotFrame';

/**
 * CONTOH (example) of a style v2 shot — copy it to S01.tsx, S02.tsx, …
 * Not registered in src/shots/index.ts.
 *
 * Pattern (SCENE_STYLE.md §0.2): establishing wide → close-up → reaction,
 * one cut every ~1–1.5 s. Inside a <Cut>, frames and c(i) are cut-relative.
 *
 * This example assumes the shot covers SRT cues 1–2 (Rexlox speaks cue 2).
 */
export const ContohShot = () => {
	const { len, c } = useShot();
	const c2 = c(2).s; // shot-relative start of cue 2
	const mid = Math.round(c2 / 2);
	return (
		<>
			{/* Cut 1: game world establishing + HUD + day title */}
			<Cut from={0} to={mid}>
				<ShotFrame
					keys={[
						{ frame: 0, zoom: 0.95, x: 0, y: -60 },
						{ frame: mid, zoom: 1.05, x: 0, y: 0 },
					]}
					world={
						<>
							<RobloxPlaza />
							<Actor spec={REXLOX} x={PLAZA_SPAWN.x} y={PLAZA_SPAWN.y} unit={0.32} seed={1} pose={wave} nametag="Rexlox" />
						</>
					}
					screen={
						<>
							<RobloxHud players={24} />
							<DayTitle text={dayTitleText(1)} />
						</>
					}
				/>
			</Cut>

			{/* Cut 2: home two-shot with the foreground table */}
			<Cut from={mid} to={c2}>
				<ShotFrame
					keys={[
						{ frame: 0, zoom: 1.0, x: -20, y: 40 },
						{ frame: c2 - mid, zoom: 1.08, x: 10, y: 40 },
					]}
					world={
						<>
							<HomeLivingRoom />
							<Actor spec={REXLOX} x={540} y={1660} unit={1.0} seed={1} />
							<HomeForeground y={1640} />
						</>
					}
				/>
			</Cut>

			{/* Cut 3: close-up of the speaker (face above the caption), FX + sound word */}
			<Cut from={c2} to={len}>
				<CloseUp />
			</Cut>
		</>
	);
};

const CloseUp = () => {
	const f = useCurrentFrame(); // cut-relative
	const { len } = useShot(); // cut length inside a <Cut>
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.1, x: 0, y: 0 },
				{ frame: len, zoom: 1.0, x: 0, y: 20 },
			]}
			shakes={[{ at: 0, amplitude: 14, durationInFrames: 10 }]}
			world={
				<>
					<HomeLivingRoom />
					{/* u 2.3, feet ≈ y 1990 → bottom of the head ≈ y 1075 (SCENE_STYLE.md §0.1) */}
					<Actor spec={REXLOX} x={540} y={1990} unit={2.3} seed={1} speaker="REXLOX" expr="kaget" pose={shock} fx={f < 30 ? ['shock', 'sweat'] : ['sweat']} />
				</>
			}
			screen={
				<Overlay>
					<ComicText text="BRAK!" x={230} y={430} at={0} />
				</Overlay>
			}
		/>
	);
};
