import { ComicText, RobloxHud } from '../master';
import { MURID_BUDI, MURID_SINTA, NOOB } from '../npc/temporary';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { bounce, cheer, wave } from '../rig/poses';
import { CitySite } from '../sets/Ep7Sets';
import { Skyscraper } from '../props/Buildings';
import { Hearts } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { CutShot, PLAYERS, cam } from './kit';

/** Cue 31 — "Dan anehnya... semua pemain MALAH SUKA!" */
export const S18 = () => {
	const { len } = useShot();
	const A = 40;
	const crowd = [
		{ spec: NOOB, x: 180, y: 1700, u: 0.7, seed: 5 },
		{ spec: MURID_SINTA, x: 420, y: 1740, u: 0.74, seed: 9 },
		{ spec: MURID_BUDI, x: 680, y: 1720, u: 0.72, seed: 7 },
		{ spec: NOOB, x: 920, y: 1700, u: 0.7, seed: 21 },
	];
	return (
		<>
			{/* Cut 1: "Dan anehnya..." — players gather under the leaning tower */}
			<CutShot
				from={0}
				to={A}
				keys={cam(0.82, 0.9, 0, -200, 0, 80)}
				world={
					<>
						<CitySite />
						<Overlay>
							<Skyscraper x={600} y={1400} s={0.8} floors={14} lean={12} crane={false} />
						</Overlay>
						{crowd.map((p) => (
							<Actor key={p.seed} spec={p.spec} x={p.x} y={p.y} unit={p.u} seed={p.seed} expr="penasaran" />
						))}
					</>
				}
				screen={<RobloxHud players={PLAYERS + 12} />}
			/>
			{/* Cut 2: they love it — hearts, cheering, chat */}
			<CutShot
				from={A}
				to={len}
				keys={cam(1.0, 1.08, 0, 140)}
				world={
					<>
						<CitySite />
						<Overlay>
							<Skyscraper x={600} y={1400} s={0.8} floors={14} lean={12} crane={false} />
							<Hearts x={540} y={1300} at={0} count={10} spread={800} />
						</Overlay>
						{crowd.map((p, i) => (
							<Actor key={p.seed} spec={p.spec} x={p.x} y={p.y} unit={p.u} seed={p.seed} pose={i % 3 === 0 ? cheer : i % 3 === 1 ? bounce(24, 9 + i) : wave} expr="senang" />
						))}
					</>
				}
				screen={
					<>
						<RobloxHud
							players={PLAYERS + 12}
							chat={[
								{ user: 'Sinta', color: '#FF8AC4', text: 'keren bangettt', at: 2 },
								{ user: 'Budi', color: '#5EEA6A', text: 'foto dulu!', at: 12 },
								{ user: 'Noob', color: '#FFD43B', text: 'gedung miring terbaik', at: 22 },
							]}
						/>
						<Overlay>
							<ComicText text="SUKA!" x={540} y={760} at={4} life={22} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
