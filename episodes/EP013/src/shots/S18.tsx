import { useCurrentFrame } from 'remotion';
import { FONT, UI } from '../master';
import { ramp, useShot } from '../engine';
import { eat, pointRight, seq } from '../rig/poses';
import { ShortcutMap } from '../props/Ep13Props';
import { Overlay } from '../props/Overlay';
import { focus } from './ep13';
import { AYAH_SEAT, KitchenScene } from './kitchen';
import { CutShot } from './kit';

/**
 * Cues 54–56 — Ayah: "Lah, tinggal lompat lewat jendela, terus masuk pintu belakang!"
 * Cut 1: Ayah, deadpan, still chewing, points casually toward the back door.
 * Cut 2: Ayah's explanation as a quick cutaway — the house floor plan
 * (ShortcutMap): the long lava route Rexlox took (red dashes) and the
 * shortcut drawing itself in green: bedroom window → safe back yard → back
 * door → kitchen. Only an illustration; Rexlox never takes it in the story.
 */
export const S18 = () => {
	const { len, c } = useShot();
	const c55 = c(55).s;
	return (
		<>
			<CutShot
				from={0}
				to={c55}
				keys={focus(1.55, 1.65, AYAH_SEAT.x - 30, 1010)}
				world={<KitchenScene rex={{ x: 330 }} ayah={{ pose: seq([[0, eat(30)], [10, pointRight]], 8), expr: 'senang' }} paper={0} bite={0.9} />}
			/>
			<CutShot from={c55} to={len} keys={focus(1.0, 1.08, 540, 960)} world={<MapCut doorAt={c(56).s - c55} />} />
		</>
	);
};

const MapCut = ({ doorAt }: { doorAt: number }) => {
	const f = useCurrentFrame();
	// Window → yard by the end of "lewat jendela, terus", back door → kitchen on "masuk pintu belakang".
	const progress = f < doorAt ? ramp(f, 4, doorAt) * 0.68 : 0.68 + ramp(f, doorAt, doorAt + 26) * 0.32;
	return (
		<Overlay>
			<rect x={-400} y={-400} width={1880} height={2720} fill="#FFF6DD" />
			{Array.from({ length: 30 }, (_, i) => (
				<line key={i} x1={-400 + i * 70} y1={-400} x2={-400 + i * 70} y2={2320} stroke="#F0E2BC" strokeWidth={3} />
			))}
			<text x={540} y={560} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={58} fill="#0F121C">
				KATA AYAH:
			</text>
			<ShortcutMap x={540} y={900} progress={progress} s={1.08} />
		</Overlay>
	);
};
