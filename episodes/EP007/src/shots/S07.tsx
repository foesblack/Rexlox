import { useCurrentFrame } from 'remotion';
import { AYAH_TUKANG, ComicText, GameBanner, RobloxHud } from '../master';
import { NOOB } from '../npc/temporary';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { bounce, offer, wave } from '../rig/poses';
import { BuildPlot } from '../sets/Ep7Sets';
import { House } from '../props/Buildings';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { RobuxCounter, SoldStamp } from '../props/Ui';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cue 13 — "Seorang Noob langsung membelinya seharga SEPULUH RIBU ROBUX!" */
export const S07 = () => {
	const { len } = useShot();
	const A = 34;
	const SOLD = 40; // cut-relative in cut 2
	return (
		<>
			{/* Cut 1: a Noob walks up to the mansion */}
			<CutShot
				from={0}
				to={A}
				keys={cam(1.0, 1.06, 0, 40, 40, 0)}
				world={<NoobArrives />}
				screen={<RobloxHud players={PLAYERS + 1} chat={[{ user: 'Noob', color: '#FFD43B', text: 'aku beli rumahnya!', at: 8 }]} />}
			/>
			{/* Cut 2: deal — sold stamp, counter jumps to 10.000, coins */}
			<CutShot
				from={A}
				to={len}
				keys={cam(1.02, 1.1, 0, 60, 0, -20)}
				shakes={[{ at: SOLD, amplitude: 10, durationInFrames: 8 }]}
				world={
					<>
						<BuildPlot />
						<Overlay>
							<House x={560} y={1280} s={0.85} variant="mansion" progress={1} />
							<SoldStamp x={560} y={940} at={SOLD} />
						</Overlay>
						<Actor spec={AYAH_TUKANG} x={240} y={feetFor(0.95, 1230, AYAH_H2F)} unit={0.95} seed={13} pose={offer} expr="senang" />
						<Actor spec={NOOB} x={850} y={feetFor(0.95, 1240)} unit={0.95} seed={5} pose={bounce(26, 10)} expr="senang" nametag="Noob" />
					</>
				}
				screen={
					<>
						<RobuxCounter from={0} to={10000} at={SOLD} countFrames={24} y={330} />
						<GameBanner label="RUMAH TERJUAL" value="10.000 ROBUX" tone="good" icon="check" at={SOLD + 26} y={560} width={720} />
						<Overlay>
							<CoinRain at={SOLD} count={16} seed={2} />
							<ComicText text="KA-CHING!" x={540} y={760} at={SOLD} life={20} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
		</>
	);
};

const NoobArrives = () => {
	const f = useCurrentFrame();
	const walk = ramp(f, 0, 30);
	return (
		<>
			<BuildPlot />
			<Overlay>
				<House x={520} y={1280} s={0.85} variant="mansion" progress={1} />
			</Overlay>
			<Actor spec={NOOB} x={1180 - walk * 330} y={feetFor(0.95, 1240)} unit={0.95} seed={5} anim={walk < 1 ? 'walk' : 'idle'} pose={walk >= 1 ? wave : undefined} expr="senang" nametag="Noob" />
		</>
	);
};
