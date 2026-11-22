import { useCurrentFrame } from 'remotion';
import { ramp, useShot } from '../engine';
import { raiseTwo, seq, typing } from '../rig/poses';
import { ChatBubble, DominoCrown, RareLimited, Sparkles } from '../props/Ep12Props';
import { LightRays } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { LivingRoom, focus } from './ep12';
import { CutShot } from './kit';

/**
 * Cues 39–40 — Ibu: "Sebentar, Pak!" / "Ibu lagi nawar Domino Crown!"
 * Ibu on the sofa, absorbed in the game (one hand up: "wait"), then the
 * item itself: the Domino Crown (Roblox limited hat — drawn as a stand-in
 * from its description, a golden crown with a domino band) with a
 * RARE LIMITED badge and Ibu's bargain bubble. The bargain is comedy
 * fiction, not a real feature of limited items.
 */
export const S25 = () => {
	const { len, c } = useShot();
	const c40 = c(40).s;
	return (
		<>
			<CutShot
				from={0}
				to={c40}
				keys={focus(1.4, 1.5, 700, 940)}
				world={<LivingRoom night ibu={{ sit: true, laptop: true, x: 760, pose: seq([[0, typing], [4, raiseTwo], [22, typing]], 8), expr: 'tekad' }} />}
			/>
			<CutShot from={c40} to={len} keys={focus(1.0, 1.12, 540, 900)} world={<Crown />} />
		</>
	);
};

const Crown = () => {
	const f = useCurrentFrame();
	const pop = ramp(f, 0, 10);
	return (
		<Overlay>
			<defs>
				<radialGradient id="ep12-showcase" cx="0.5" cy="0.4" r="0.7">
					<stop offset="0" stopColor="#3B2A8A" />
					<stop offset="1" stopColor="#120C33" />
				</radialGradient>
			</defs>
			<rect x={-400} y={-400} width={1880} height={2720} fill="url(#ep12-showcase)" />
			<LightRays x={540} y={760} r={760} t={f} opacity={0.35} />
			{/* Pedestal */}
			<rect x={360} y={1000} width={360} height={60} rx={14} fill="#DCE3EC" stroke="#0F121C" strokeWidth={8} />
			<rect x={400} y={1060} width={280} height={300} fill="#B9C3D2" stroke="#0F121C" strokeWidth={8} />
			<g transform={`translate(540 ${1000 + Math.sin(f / 9) * 8}) scale(${0.6 + 0.4 * pop})`}>
				<DominoCrown s={1.15} t={f} />
			</g>
			<Sparkles x={540} y={820} r={300} count={10} />
			<RareLimited x={540} y={420} at={4} />
			<ChatBubble x={540} y={1560} text="IbuRexlox: 200 R$ AJA?" at={16} size={44} />
		</Overlay>
	);
};
