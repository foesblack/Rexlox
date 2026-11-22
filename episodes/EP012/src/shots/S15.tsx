import { useCurrentFrame } from 'remotion';
import { RobloxHud, type CharacterSpec } from '../master';
import { ramp, useShot } from '../engine';
import { BUILDERMAN, MURID_BUDI, MURID_DANI, MURID_SINTA, NOOB } from '../npc/temporary';
import { Actor } from '../rig/Actor';
import { cheer, gesture, offer, wave } from '../rig/poses';
import { RobloxWorld } from '../sets/Ep12Sets';
import { ChatBubble } from '../props/Ep12Props';
import { Hearts } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, focus } from './ep12';
import { CutShot, PLAYERS, cam, feetFor } from './kit';

/**
 * Cues 24–25 — "Bahkan sekarang satu server memanggilnya IBU!" /
 * "Ada yang curhat, sampai minta dibantu PR!"
 * Wide shot: players come running from everywhere and gather around Ibu;
 * the RobloxHud chat fills with "BU!", "BU, MAU CURHAT!", "PR-KU GIMANA?".
 * Then closer: bubbles over the players while Ibu listens like a mom.
 */
export const S15 = () => {
	const { len, c } = useShot();
	const c25 = c(25).s;
	return (
		<>
			<CutShot from={0} to={c25} keys={cam(1.0, 1.04, 0, 20)} world={<Gather span={c25} />} />
			<CutShot from={c25} to={len} keys={focus(1.25, 1.35, 540, 940)} world={<Listen />} />
			{/* Chat over both cuts (shot frames) */}
			<RobloxHud
				players={PLAYERS + 9}
				joinAt={6}
				chat={[
					{ user: 'Noob123', color: '#5EEA6A', text: 'BU!', at: 10 },
					{ user: 'SintaXD', color: '#FF8AC4', text: 'BUUU!!', at: 36 },
					{ user: 'DaniGG', color: '#FFD43B', text: 'BU, MAU CURHAT!', at: c25 + 2 },
					{ user: 'ProBuilder', color: '#7FD3F7', text: 'PR-KU GIMANA?', at: c25 + 30 },
				]}
				playerList={['IbuRexlox', 'Rexlox', 'Noob123', 'SintaXD', 'DaniGG']}
			/>
		</>
	);
};

type Fan = { spec: CharacterSpec; from: [number, number]; to: [number, number]; unit: number; tag: string };

const FANS: Fan[] = [
	{ spec: NOOB, from: [-200, 1120], to: [190, 1120], unit: 0.62, tag: 'Noob123' },
	{ spec: MURID_SINTA, from: [1280, 1140], to: [890, 1140], unit: 0.62, tag: 'SintaXD' },
	{ spec: MURID_DANI, from: [-260, 1330], to: [130, 1330], unit: 0.74, tag: 'DaniGG' },
	{ spec: MURID_BUDI, from: [1340, 1340], to: [950, 1340], unit: 0.74, tag: 'ProBuilder' },
	{ spec: BUILDERMAN, from: [540, 700], to: [380, 1010], unit: 0.5, tag: 'KakBos' },
	{ spec: NOOB, from: [700, 680], to: [700, 1000], unit: 0.5, tag: 'Noob777' },
];

const Gather = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	return (
		<RobloxWorld crowd={5} seed={10} mood="walk">
			{FANS.slice(4).map((n, i) => (
				<FanActor key={i} n={n} p={ramp(f, i * 4, span * 0.7)} i={i + 4} />
			))}
			<Ibu x={540} y={feetFor(0.8, 940)} unit={0.8} pose={offer} expr={[[0, 'kaget'], [30, 'senang']]} nametag={IBU_TAG} />
			{FANS.slice(0, 4).map((n, i) => (
				<FanActor key={i} n={n} p={ramp(f, i * 5, span * 0.6 + i * 4)} i={i} />
			))}
		</RobloxWorld>
	);
};

const FanActor = ({ n, p, i }: { n: Fan; p: number; i: number }) => (
	<Actor
		spec={n.spec}
		x={n.from[0] + (n.to[0] - n.from[0]) * p}
		y={n.from[1] + (n.to[1] - n.from[1]) * p}
		unit={n.unit}
		seed={50 + i}
		anim={p < 1 ? 'run' : 'idle'}
		pose={p < 1 ? undefined : i % 2 ? wave : cheer}
		expr="senang"
		nametag={n.tag}
		enter={0}
	/>
);

const Listen = () => {
	const f = useCurrentFrame();
	return (
		<RobloxWorld crowd={4} seed={11} mood="stare">
			{FANS.slice(4).map((n, i) => (
				<FanActor key={i} n={n} p={1} i={i + 4} />
			))}
			<Ibu x={540} y={feetFor(0.8, 940)} unit={0.8} pose={gesture} expr="senang" nametag={IBU_TAG} />
			{FANS.slice(0, 4).map((n, i) => (
				<FanActor key={i} n={n} p={1} i={i} />
			))}
			<Overlay>
				<Hearts x={540} y={760} at={0} count={6} spread={360} seed={3} />
				<ChatBubble x={250} y={760} text="BU, MAU CURHAT!" at={2} size={38} />
				<ChatBubble x={820} y={820} text="PR-KU GIMANA?" at={30} size={38} />
				{f > 50 ? <ChatBubble x={540} y={560} text="BU!" at={50} size={52} /> : null}
			</Overlay>
		</RobloxWorld>
	);
};
