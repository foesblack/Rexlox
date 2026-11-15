import { useCurrentFrame } from 'remotion';
import { AYAH_TUKANG, FONT, INK, UI } from '../master';
import { usePop, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { pointLeft, proud } from '../rig/poses';
import { CitySite } from '../sets/Ep7Sets';
import { LeaningTower, Skyscraper } from '../props/Buildings';
import { Overlay } from '../props/Overlay';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/** Cues 29–30 — Ayah: "Tenang! Ini mirip Menara Pisa di Italia!" */
export const S17 = () => {
	const { len, c } = useShot();
	const c30 = c(30).s;
	return (
		<>
			{/* Cut 1: Ayah close-up, calm and proud */}
			<CutShot
				from={0}
				to={c30}
				keys={cam(1.12, 1.02)}
				world={
					<>
						<CitySite />
						<Actor spec={AYAH_TUKANG} x={540} y={feetFor(1.6, 1050, AYAH_H2F)} unit={1.6} seed={13} speaker="AYAH" pose={proud} expr="tekad" />
					</>
				}
			/>
			{/* Cut 2: side-by-side comparison card, Ayah points at it */}
			<CutShot
				from={c30}
				to={len}
				keys={cam(1.0, 1.06, 0, 40)}
				world={
					<>
						<CitySite />
						<Actor spec={AYAH_TUKANG} x={800} y={feetFor(1.1, 1260, AYAH_H2F)} unit={1.1} seed={13} speaker="AYAH" pose={pointLeft} expr="senang" />
					</>
				}
				screen={<Compare />}
			/>
		</>
	);
};

/** Comparison card: Ayah's leaning tower vs a generic leaning tower labelled "MENARA PISA, ITALIA". */
const Compare = () => {
	const f = useCurrentFrame();
	const pop = usePop(2, 11);
	const label = (x: number, text: string) => (
		<text x={x} y={1030} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={38} fill={INK}>
			{text}
		</text>
	);
	return (
		<Overlay>
			<g transform={`translate(380 640) scale(${0.3 + 0.7 * pop}) translate(-380 -640)`}>
				<rect x={60} y={200} width={640} height={880} rx={36} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
				<line x1={380} y1={240} x2={380} y2={980} stroke="#D5DCE6" strokeWidth={6} strokeDasharray="20 16" />
				<g transform="translate(220 960)">
					<Skyscraper x={0} y={0} s={0.24} floors={14} lean={12} crane={false} />
				</g>
				<g transform="translate(540 960)">
					<LeaningTower x={0} y={0} s={1.05} lean={6 + Math.sin(f / 12)} />
				</g>
				{label(220, 'GEDUNG AYAH')}
				{label(540, 'MENARA PISA')}
				<text x={540} y={1066} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={28} fill="#6C7480">
					ITALIA
				</text>
				<text x={380} y={290} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={56} fill="#2F4FC0">
					MIRIP, KAN?
				</text>
			</g>
		</Overlay>
	);
};
