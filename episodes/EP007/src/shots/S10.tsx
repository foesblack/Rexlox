import { ComicText, RobloxHud } from '../master';
import { useShot } from '../engine';
import { BuildPlot, TownStreet } from '../sets/Ep7Sets';
import { Castle, House, Shop } from '../props/Buildings';
import { Overlay } from '../props/Overlay';
import { RobuxCounter, SoldStamp } from '../props/Ui';
import { CutShot, PLAYERS, cam } from './kit';

/** Cue 18 — "Rumah, toko, sampai kastel semuanya laku!" Three quick sold cuts. */
export const S10 = () => {
	const { len } = useShot();
	const third = Math.round(len / 3);
	const cuts = [
		{ from: 0, to: third, value: [10000, 60000] as const },
		{ from: third, to: third * 2, value: [60000, 180000] as const },
		{ from: third * 2, to: len, value: [180000, 500000] as const },
	];
	return (
		<>
			{/* House */}
			<CutShot
				from={cuts[0].from}
				to={cuts[0].to}
				keys={cam(1.0, 1.12, 0, 80)}
				shakes={[{ at: 8, amplitude: 8, durationInFrames: 8 }]}
				world={
					<>
						<BuildPlot />
						<Overlay>
							<House x={540} y={1330} s={1.1} progress={1} />
							<SoldStamp x={540} y={1000} at={8} text="LAKU!" />
						</Overlay>
					</>
				}
				screen={<Hud v={cuts[0].value} />}
			/>
			{/* Shop */}
			<CutShot
				from={cuts[1].from}
				to={cuts[1].to}
				keys={cam(1.12, 1.0, 0, 80)}
				shakes={[{ at: 8, amplitude: 8, durationInFrames: 8 }]}
				world={
					<>
						<TownStreet />
						<Overlay>
							<Shop x={540} y={1360} s={1.3} />
							<SoldStamp x={540} y={1000} at={8} text="LAKU!" rotate={10} />
						</Overlay>
					</>
				}
				screen={<Hud v={cuts[1].value} />}
			/>
			{/* Castle */}
			<CutShot
				from={cuts[2].from}
				to={cuts[2].to}
				keys={cam(0.95, 1.08, 0, 20)}
				shakes={[{ at: 8, amplitude: 10, durationInFrames: 10 }]}
				world={
					<>
						<BuildPlot sign="KASTEL" />
						<Overlay>
							<Castle x={540} y={1400} s={1.1} />
							<SoldStamp x={540} y={900} at={8} text="LAKU!" />
						</Overlay>
					</>
				}
				screen={<Hud v={cuts[2].value} />}
			/>
		</>
	);
};

const Hud = ({ v }: { v: readonly [number, number] }) => (
	<>
		<RobloxHud players={PLAYERS + 3} />
		<RobuxCounter from={v[0]} to={v[1]} at={8} countFrames={14} y={330} />
		<Overlay>
			<ComicText text="KA-CHING!" x={540} y={560} at={8} life={16} size={90} color="#5EEA6A" />
		</Overlay>
	</>
);
