import { useCurrentFrame } from 'remotion';
import { AYAH, ComicText, GameBanner, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { celebrate, cheer, laugh, shock } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { CoinRain } from '../props/Effects';
import { Flash, LightRays } from '../props/Ep8Props';
import { Overlay } from '../props/Overlay';
import { Hud, TwoPress } from './ep8';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 36–40 — "Robux kamu terus bertambah! TIGA JUTA! LIMA JUTA! TUJUH JUTA! SEPULUH JUTA ROBUX!!!" */
export const S15 = () => {
	const { len, c } = useShot();
	const c37 = c(37).s;
	const c38 = c(38).s;
	const c39 = c(39).s;
	const c40 = c(40).s;
	const P = PLAYERS + 8;
	return (
		<>
			{/* Cut 1: pressing on, the counter climbs */}
			<CutShot
				from={0}
				to={c37}
				keys={cam(1.0, 1.1, 0, 80)}
				world={
					<>
						<Field />
						<TwoPress unit={0.9} period={16} />
					</>
				}
				screen={<Hud from={2000000} to={2900000} at={0} countFrames={Math.max(10, c37 - 4)} players={P} />}
			/>
			{/* Cut 2: TIGA JUTA — Rexlox */}
			<CutShot
				from={c37}
				to={c38}
				keys={cam(1.1, 1.22)}
				world={
					<>
						<Field />
						<Actor spec={REXLOX} x={540} y={feetFor(1.7, 1060)} unit={1.7} seed={1} pose={cheer} expr="kaget" />
					</>
				}
				screen={<Jump from={2900000} to={3000000} text="3 JUTA!" x={760} players={P} />}
			/>
			{/* Cut 3: LIMA JUTA — Ayah */}
			<CutShot
				from={c38}
				to={c39}
				keys={cam(1.1, 1.22)}
				world={
					<>
						<Field />
						<Actor spec={AYAH} x={540} y={feetFor(1.5, 1060, AYAH_H2F)} unit={1.5} seed={13} pose={laugh} expr="senang" />
					</>
				}
				screen={<Jump from={3000000} to={5000000} text="5 JUTA!" x={320} players={P} />}
			/>
			{/* Cut 4: TUJUH JUTA — both */}
			<CutShot
				from={c39}
				to={c40}
				keys={cam(1.0, 1.12, 0, 60)}
				world={
					<>
						<Field />
						<Actor spec={AYAH} x={320} y={feetFor(1.05, 1120, AYAH_H2F)} unit={1.05} seed={13} pose={cheer} expr="senang" />
						<Actor spec={REXLOX} x={780} y={feetFor(1.05, 1140)} unit={1.05} seed={1} pose={shock} expr="kaget" />
					</>
				}
				screen={<Jump from={5000000} to={7000000} text="7 JUTA!" x={760} players={P} />}
			/>
			{/* Cut 5: SEPULUH JUTA — dramatic zoom, rays, banner, coin storm */}
			<CutShot
				from={c40}
				to={len}
				keys={(l) => [
					{ frame: 0, zoom: 0.95, x: 0, y: 60 },
					{ frame: Math.min(12, l), zoom: 1.28, x: 0, y: 20 },
					{ frame: l, zoom: 1.34, x: 0, y: 20 },
				]}
				shakes={[{ at: 0, amplitude: 18, durationInFrames: 14 }]}
				world={<TenMillion />}
				screen={
					<>
						<Hud from={7000000} to={10000000} at={0} countFrames={12} players={P} scale={1.25} />
						<GameBanner label="ROBUX KAMU" value="10.000.000" tone="good" icon="star" at={12} y={560} width={800} />
						<Flash at={0} />
						<Overlay>
							<CoinRain at={4} count={34} seed={15} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};

/** Counter jumps to the next million with a big green sound word (each cue). */
const Jump = ({ from, to, text, x, players }: { from: number; to: number; text: string; x: number; players: number }) => (
	<>
		<Hud from={from} to={to} at={0} countFrames={8} players={players} scale={1.25} />
		<Overlay>
			<ComicText text={text} x={x} y={600} at={2} life={16} size={110} color="#5EEA6A" />
		</Overlay>
	</>
);

const TenMillion = () => {
	const f = useCurrentFrame();
	return (
		<>
			<Field mood="party" seed={12} />
			<Overlay>
				<LightRays x={540} y={1100} r={1100} t={f * 1.5} opacity={0.55} />
			</Overlay>
			<Actor spec={AYAH} x={320} y={feetFor(1.0, 1120, AYAH_H2F)} unit={1.0} seed={13} pose={celebrate(40, 20)} expr="senang" fx={['sparkle']} />
			<Actor spec={REXLOX} x={780} y={feetFor(1.0, 1140)} unit={1.0} seed={1} pose={celebrate(56, 18)} expr="senang" fx={['sparkle']} />
		</>
	);
};
