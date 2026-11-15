import { useCurrentFrame } from 'remotion';
import { AYAH_TUKANG, ComicText, REXLOX, RobloxHud } from '../master';
import { useShot, ramp } from '../engine';
import { Actor } from '../rig/Actor';
import { proud, shock } from '../rig/poses';
import { BuildPlot } from '../sets/Ep7Sets';
import { DustCloud } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { Watermark } from '../props/Ui';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cue 1 — Hook: "Bagaimana kalau AYAH kamu tiba-tiba jadi TUKANG BANGUNAN di ROBLOX?!" */
export const S01 = () => {
	const { len } = useShot();
	const A = 44;
	const B = 82;
	return (
		<>
			{/* Cut 1: Roblox build plot, Ayah spawns in his builder outfit */}
			<CutShot
				from={0}
				to={A}
				keys={cam(0.95, 1.06, 0, 120, 0, 40)}
				world={
					<>
						<BuildPlot />
						<SpawnAyah />
					</>
				}
				screen={
					<>
						<RobloxHud players={PLAYERS} joinAt={14} />
						<Watermark />
					</>
				}
			/>
			{/* Cut 2: Ayah close-up, proud, hammer in hand */}
			<CutShot
				from={A}
				to={B}
				keys={cam(1.08, 1.0, 0, 0, 0, 20)}
				world={
					<>
						<BuildPlot />
						<Actor spec={AYAH_TUKANG} x={540} y={feetFor(1.45, 1050, AYAH_H2F)} unit={1.45} seed={13} pose={proud} expr="senang" hold="hammer" fx={['sparkle']} />
					</>
				}
				screen={
					<Overlay>
						<ComicText text="TING!" x={830} y={430} at={4} />
					</Overlay>
				}
			/>
			{/* Cut 3: Rexlox reaction */}
			<CutShot
				from={B}
				to={len}
				keys={cam(1.12, 1.0, 0, 0, 0, 10)}
				shakes={[{ at: 0, amplitude: 12, durationInFrames: 10 }]}
				world={
					<>
						<BuildPlot />
						<Actor spec={REXLOX} x={540} y={feetFor(1.7)} unit={1.7} seed={1} pose={shock} expr="kaget" fx={['shock', 'sweat']} />
					</>
				}
				screen={
					<Overlay>
						<ComicText text="?!" x={250} y={460} at={2} size={150} />
					</Overlay>
				}
			/>
		</>
	);
};

const SpawnAyah = () => {
	const f = useCurrentFrame();
	const appear = ramp(f, 12, 18);
	return (
		<>
			{f >= 15 ? <Actor spec={AYAH_TUKANG} x={540} y={1460} unit={0.55} seed={13} pose={proud} expr="senang" hold="hammer" style={{ opacity: appear }} /> : null}
			<Overlay>
				<DustCloud x={540} y={1440} progress={ramp(f, 10, 30)} size={0.55} />
				<ComicText text="POOF!" x={540} y={820} at={12} />
			</Overlay>
		</>
	);
};
