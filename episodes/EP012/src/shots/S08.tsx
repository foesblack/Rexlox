import { useCurrentFrame } from 'remotion';
import { DayTitle, RobloxHud, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { headTurn, pointRight, seq, wave } from '../rig/poses';
import { BlockWipe } from '../sets/Ambient';
import { BigPriceTag, Sparkles } from '../props/Ep12Props';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, focus } from './ep12';
import { CutShot, PLAYERS, feetFor } from './kit';
import { ShopScene } from './shop';

/**
 * Cues 10–11 — "Hari kedua!" / "Ibu masuk toko dan melihat topi bebek seharga SERIBU ROBUX!"
 * Ibu walks into the hat shop, the shopkeeper waves, she spots the DuckHat on
 * its stand, then a close-up of the price tag: 1.000 R$.
 */
export const S08 = () => {
	const { len, c } = useShot();
	const c11 = c(11).s;
	const A = c11 + 40;
	const B = c11 + 72;
	return (
		<>
			{/* Cut 1: entering the shop */}
			<CutShot
				from={0}
				to={A}
				keys={focus(1.0, 1.06, 540, 960, 520, 960)}
				world={<Enter span={A} />}
				screen={
					<>
						<RobloxHud players={PLAYERS + 2} />
						<BlockWipe />
					</>
				}
			/>
			{/* Cut 2: she spots the duck hat (DuckHat on DuckDisplay) */}
			<CutShot
				from={A}
				to={B}
				keys={focus(1.3, 1.4, 400, 1000, 420, 1000)}
				world={
					<ShopScene>
						<Ibu x={250} y={feetFor(1.0, 1040)} unit={1.0} pose={seq([[0, headTurn(1, 0)], [12, pointRight]], 10)} expr="penasaran" nametag={IBU_TAG} />
					</ShopScene>
				}
			/>
			{/* Cut 3: close-up of the price — 1.000 R$ */}
			<CutShot from={B} to={len} keys={focus(1.75, 1.95, 560, 1050)} world={<PriceClose />} />
			<DayTitle text={dayTitleText(2)} at={0} hold={8} />
		</>
	);
};

const Enter = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, span - 10);
	return (
		<ShopScene seller={{ pose: wave, expr: 'senang' }}>
			<Ibu x={-160 + p * 400} y={feetFor(1.0, 1040)} unit={1.0} anim={(t) => (t < span - 10 ? 'walk' : 'idle')} expr="senang" nametag={IBU_TAG} enter={0} />
		</ShopScene>
	);
};

const PriceClose = () => {
	const f = useCurrentFrame();
	const pop = ramp(f, 4, 12);
	return (
		<ShopScene>
			<Overlay>
				<Sparkles x={520} y={1080} r={150} count={6} />
				<g opacity={pop} transform={`translate(0 ${(1 - pop) * 40})`}>
					<BigPriceTag x={640} y={950} text="1.000 R$" s={0.75} ink="#18A04E" />
				</g>
			</Overlay>
		</ShopScene>
	);
};
