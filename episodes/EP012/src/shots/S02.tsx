import { ComicText } from '../master';
import { useShot } from '../engine';
import { laugh, pointLeft, proud, seq, gesture } from '../rig/poses';
import { BlockCover } from '../sets/Ep12Sets';
import { Overlay } from '../props/Overlay';
import { LivingRoom, focus, quickZoom } from './ep12';
import { CutShot } from './kit';

/**
 * Cues 2–3 — Rexlox: "Ibu? Jalan aja belum tentu bisa!" / Ibu: "Sini! Ibu coba!"
 * Rexlox teases (laughs, points at Ibu); Ibu, confident, sits down and grabs
 * the laptop. No phone/screen insert: the blue block wipe of the next shot
 * jumps straight into the Roblox world.
 */
export const S02 = () => {
	const { len, c } = useShot();
	const c3 = c(3).s;
	return (
		<>
			{/* Cut 1: Rexlox mocking — reaction close-up */}
			<CutShot
				from={0}
				to={c3}
				keys={focus(1.45, 1.6, 720, 1000, 740, 1000)}
				world={<LivingRoom rex={{ pose: seq([[0, pointLeft], [40, laugh]], 10), expr: 'senang', fx: ['sweat'] }} ibu={{ x: 260, pose: proud, expr: 'tekad' }} />}
				screen={
					<Overlay>
						<ComicText text="HEHE" x={870} y={560} at={42} life={30} size={90} rotate={10} />
					</Overlay>
				}
			/>
			{/* Cut 2: Ibu, confident — quick zoom */}
			<CutShot from={c3} to={len} keys={quickZoom(1.1, 1.4, 330, 960)} world={<IbuTry />} screen={<BlockCover at={len - c3 - 8} life={8} />} />
		</>
	);
};

const IbuTry = () => (
	<LivingRoom rex={{ pose: laugh, expr: 'senang' }} ibu={{ x: 330, pose: seq([[0, gesture], [26, proud]], 10), expr: [[0, 'tekad'], [26, 'senang']], fx: ['sparkle'] }} />
);

