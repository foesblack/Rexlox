import { useCurrentFrame } from 'remotion';
import { AYAH, REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { flail, seq, shock, wail } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { CoinFlood } from '../rig/Tears';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep11';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/**
 * Cues 37–38 — "AIR MATAMU LANGSUNG BERUBAH MENJADI BANJIR ROBUX! SELURUH RUMAH PENUH ROBUX!"
 * Wide living room: the coin flood rises step by step, Ayah gets caught in it.
 */
export const S20 = () => {
	const { len, c } = useShot();
	const c38 = c(38).s;
	return (
		<>
			<CutShot from={0} to={c38} keys={cam(1.0, 0.92, 0, 40, 0, -40)} world={<Flood from={120} to={420} span={c38} />} screen={<Wallet from={5000000} to={30000000} countFrames={c38} scale={1.2} />} />
			<CutShot
				from={c38}
				to={len}
				keys={cam(0.9, 0.82, 0, -80, 0, -60)}
				world={<Flood from={420} to={760} span={len - c38} rain />}
				screen={<Wallet from={30000000} to={60000000} countFrames={len - c38} scale={1.2} />}
			/>
		</>
	);
};

const Flood = ({ from, to, span, rain = false }: { from: number; to: number; span: number; rain?: boolean }) => {
	const f = useCurrentFrame();
	const level = from + (to - from) * ramp(f, 0, span);
	return (
		<HomeScene table={false}>
			<Actor spec={AYAH} x={260} y={feetFor(0.95, 1240, AYAH_H2F)} unit={0.95} seed={13} pose={seq([[0, shock], [20, flail]], 10)} expr="kaget" fx={['sweat']} />
			<Actor spec={REXLOX} x={780} y={feetFor(1.0, 1180)} unit={1.0} seed={1} pose={wail} expr="sedih" tears={{ mode: 'flood', at: -30, robux: true, coin: 'fall', floorY: 1700 - level + 40 }} />
			<Overlay>
				<CoinFlood level={level} floorY={1700} seed={3} />
				{rain ? <CoinRain at={0} count={22} seed={20} /> : null}
			</Overlay>
		</HomeScene>
	);
};
