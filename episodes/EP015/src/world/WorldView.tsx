import type { ReactNode } from 'react';
import { Actor } from '../rig/Actor';
import { B } from '../story/beats';
import { carFaces, carVisible, cushionFaces, debrisFaces, rampOn, sF, sofaFaces } from '../story/car';
import { castAt, exprAt, poseInput } from '../story/cast';
import { cartonAt, chickenAt, remoteAt, ripplesAt, REMOTE_PRESS, type PropState } from '../story/props';
import { SPECS, type CastId } from './body';
import { sortFar, splitAtPortal } from './poly';
import { Lamp, LAMP, Plant, PLANT, RoomBack } from './Room';
import { charUnit, CAM, FWD, LEFT, project } from './space';
import { CartonSprite, ChickenSprite, RemoteSprite, RippleDisc } from './Sprites';
import { Faces, Ramp, Svg, TvFrame, TvInside } from './TvSet';

/**
 * The whole EP015 world at one global frame, in depth order:
 * room shell → TV world (clipped to the aperture) → bezel → ramp → furniture,
 * car (room part), sofa, debris, props and cast sorted far → near.
 * `view` = the shot camera (zoom, pan) so characters fully outside the frame
 * are not drawn (they are not visible; this also keeps off-screen faces out
 * of the framing check).
 */

export type View = { zoom: number; x: number; y: number };
const dist = (x: number, z: number, y = 80) => Math.hypot(x - CAM.x, y - CAM.y, z - CAM.z);

const onScreen = (view: View, l: number, t: number, r: number, b: number) => {
	const X = (v: number) => 540 + (v - 540) * view.zoom - view.x;
	const Y = (v: number) => 960 + (v - 960) * view.zoom - view.y;
	return X(r) > -40 && X(l) < 1120 && Y(b) > -40 && Y(t) < 1960;
};

type Item = { key: string; d: number; node: ReactNode };

const SPEAKER: Record<CastId, string> = { REXLOX: 'REXLOX', AYAH: 'AYAH', IBU: 'IBU' };

export const WorldView = ({ g, view, cutFrom, id }: { g: number; view: View; cutFrom: number; id: string }) => {
	const items: Item[] = [];
	// Furniture in the corners.
	items.push({ key: 'plant', d: dist(PLANT.x, PLANT.z), node: <Plant g={g} /> });
	items.push({ key: 'lamp', d: dist(LAMP.x, LAMP.z), node: <Lamp /> });

	// Car (room part) — one block; people beside it are ordered by which side they stand on.
	const carOn = carVisible(g);
	const carRoom = carOn ? splitAtPortal(carFaces(g)).room : [];
	const s = sF(g);
	const front = { x: s * FWD.x, z: s * FWD.z };
	const carD = carRoom.length ? dist(front.x - FWD.x * 120, front.z - FWD.z * 120) : 0;
	if (carRoom.length)
		items.push({
			key: 'car',
			d: carD,
			node: (
				<Svg>
					<Faces faces={carRoom} glowCut />
				</Svg>
			),
		});
	// Sofa halves, cushion, debris.
	items.push({ key: 'sofa', d: dist(-150, 400), node: <Svg><Faces faces={sortFar(sofaFaces(g))} /></Svg> });
	const cushion = cushionFaces(g);
	if (cushion.length) items.push({ key: 'cushion', d: dist(-20, 470, 7) - 1, node: <Svg><Faces faces={sortFar(cushion)} /></Svg> });
	if (g >= B.SOFA_BREAK) items.push({ key: 'debris', d: dist(-60, 470, 4) - 2, node: <Svg><Faces faces={sortFar(debrisFaces(g))} /></Svg> });

	// Cast.
	const ripples = ripplesAt(g);
	for (const cid of ['IBU', 'AYAH', 'REXLOX'] as CastId[]) {
		const c = castAt(cid, g);
		if (!c.visible) continue;
		const p = project(c.x, 0, c.z);
		const u = charUnit(c.z);
		// Rough on-screen test of the body box (≈ 2.1 m tall, 1.2 m wide).
		const hh = 190 * p.s;
		if (!onScreen(view, p.x - 70 * p.s, p.y - hh, p.x + 70 * p.s, p.y)) continue;
		let d = dist(c.x, c.z);
		if (carRoom.length) {
			const rel = { x: c.x - front.x, z: c.z - front.z };
			const side = rel.x * LEFT.x + rel.z * LEFT.z;
			const ahead = rel.x * FWD.x + rel.z * FWD.z;
			// Visible flank side or ahead of the nose: in front of the car; hidden side: behind it.
			d = side > 0 || ahead > 20 ? Math.min(d, carD - 1) : Math.max(d, carD + 1);
		}
		const myRipples = ripples.filter((r) => (cid === 'REXLOX' ? r.id !== 'ayah-hand' : r.id === 'ayah-hand'));
		items.push({
			key: cid,
			d,
			node: (
				<>
					<Actor
						spec={SPECS[cid]}
						id={cid}
						x={p.x}
						y={p.y}
						unit={u}
						{...poseInput(cid, cutFrom)}
						expr={exprAt(cid, g).map(([f, e]) => [f - cutFrom, e] as [number, typeof e])}
						speaker={SPEAKER[cid]}
					/>
					<Held who={cid} g={g} />
					{myRipples.length ? (
						<Svg>
							{myRipples.map((r) => (
								<RippleDisc key={r.id} x={r.x} y={r.y} r={r.r} g={g} />
							))}
						</Svg>
					) : null}
				</>
			),
		});
	}

	// Loose props (not held).
	const loose = (key: string, st: PropState | null, node: (st: PropState) => ReactNode) => {
		if (!st || st.state === 'held' || st.state === 'tv') return;
		items.push({ key, d: dist(st.pos.x, st.pos.z, st.pos.y) - 0.5, node: <Svg>{node(st)}</Svg> });
	};
	loose('remote', remoteAt(g), (st) => <RemoteSprite p={st.pos} rot={st.rot} pressed={g >= REMOTE_PRESS ? 1 : 0} />);
	loose('chicken', chickenAt(g), (st) => <ChickenSprite p={st.pos} rot={st.rot} />);
	loose('carton', cartonAt(g), (st) => <CartonSprite p={st.pos} />);

	items.sort((a, b) => b.d - a.d);
	return (
		<>
			<RoomBack g={g} />
			<TvInside g={g} id={id} />
			<TvFrame g={g} />
			{rampOn(g) ? <Ramp g={g} /> : null}
			{items.map((it) => (
				<Layer key={it.key}>{it.node}</Layer>
			))}
		</>
	);
};

const Layer = ({ children }: { children: ReactNode }) => <>{children}</>;

/** Props held in a hand: drawn right after their holder (they follow the drawn fist). */
const Held = ({ who, g }: { who: CastId; g: number }) => {
	const r = remoteAt(g);
	const c = chickenAt(g);
	const k = cartonAt(g);
	const nodes: ReactNode[] = [];
	if (r.state === 'held' && r.holder?.id === who) nodes.push(<RemoteSprite key="r" p={r.pos} rot={r.rot} />);
	if (c && c.state === 'held' && c.holder?.id === who) nodes.push(<ChickenSprite key="c" p={c.pos} rot={c.rot} />);
	if (k && k.state === 'held' && k.holder?.id === who) nodes.push(<CartonSprite key="k" p={k.pos} />);
	return nodes.length ? <Svg>{nodes}</Svg> : null;
};
