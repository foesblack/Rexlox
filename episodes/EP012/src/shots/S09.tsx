import { ComicText, RobloxHud } from '../master';
import { useShot } from '../engine';
import { bargain, raiseTwo, seq, shock } from '../rig/poses';
import { BigPriceTag, ChatBubble } from '../props/Ep12Props';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, focus, quickZoom } from './ep12';
import { CutShot, PLAYERS, feetFor } from './kit';
import { ShopScene } from './shop';

/**
 * Cues 12–14 — Ibu: "SERIBU?!" / "Bang, dua ratus aja!" / "Beli dua!"
 * Shock quick zoom, then the bargain in Roblox chat bubbles (fiction: shops
 * in Roblox don't really haggle), then two fingers up: "BELI 2!".
 */
export const S09 = () => {
	const { len, c } = useShot();
	const c13 = c(13).s;
	const c14 = c(14).s;
	return (
		<>
			{/* Cut 1: SERIBU?! */}
			<CutShot
				from={0}
				to={c13}
				keys={quickZoom(1.3, 1.65, 300, 900)}
				shakes={[{ at: 2, amplitude: 8, durationInFrames: 8 }]}
				world={
					<ShopScene>
						<Ibu x={260} y={feetFor(1.0, 1040)} unit={1.0} pose={shock} expr="kaget" fx={['shock']} nametag={IBU_TAG} />
						<Overlay>
							<BigPriceTag x={640} y={950} text="1.000 R$" s={0.75} ink="#18A04E" />
						</Overlay>
					</ShopScene>
				}
				screen={
					<Overlay>
						<ComicText text="!!" x={180} y={520} at={1} life={24} size={130} />
					</Overlay>
				}
			/>
			{/* Cut 2: "Bang, dua ratus aja!" — bargaining gesture + chat bubble */}
			<CutShot
				from={c13}
				to={c14}
				keys={focus(1.15, 1.25, 540, 960, 560, 960)}
				world={
					<ShopScene seller={{ expr: 'kaget' }}>
						<Ibu x={300} y={feetFor(1.0, 1040)} unit={1.0} pose={bargain} expr="tekad" nametag={IBU_TAG} />
						<Overlay>
							<ChatBubble x={330} y={560} text="200 AJA, BANG!" at={2} size={46} />
						</Overlay>
					</ShopScene>
				}
			/>
			{/* Cut 3: "Beli dua!" */}
			<CutShot
				from={c14}
				to={len}
				keys={focus(1.35, 1.45, 360, 940)}
				world={
					<ShopScene seller={{ expr: 'kaget' }}>
						<Ibu x={300} y={feetFor(1.0, 1040)} unit={1.0} pose={seq([[0, bargain], [3, raiseTwo]], 6)} expr="senang" nametag={IBU_TAG} />
						<Overlay>
							<ChatBubble x={380} y={560} text="BELI 2!" at={1} size={56} />
						</Overlay>
					</ShopScene>
				}
				screen={<RobloxHud players={PLAYERS + 2} />}
			/>
		</>
	);
};
