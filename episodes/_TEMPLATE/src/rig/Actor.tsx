import { useMemo, type CSSProperties } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import {
	R6Character,
	blinkPulse,
	createRig,
	describeCharacter,
	expressionChange,
	withBlink,
	Nametag,
	ComicFx,
	type ComicFxKind,
	type CharacterSpec,
	type Expression,
	type MouthPose,
	type Pose,
} from '../master';
import { useMouthOpen, type Speaker } from '../engine';

/**
 * Actor: one master R6 character placed in a shot.
 *
 * - Body: the master rig (idle / walk) plus optional pose overrides.
 * - Face: expression timeline with the master blink-on-change, periodic blinks,
 *   and lip-sync (mouth opens with the narration audio while this actor's
 *   speaker has an SRT cue).
 * - The character design is never changed: only the mouth shape of the
 *   current expression is swapped while talking.
 */

export type ExprKey = [frame: number, expression: Expression];

export type ActorProps = {
	spec: CharacterSpec;
	/** Feet center in frame px (world layer). */
	x: number;
	y: number;
	/** Pixels per character unit. 1.2 ≈ SCENE_STYLE default (940 px tall). */
	unit?: number;
	anim?: 'idle' | 'walk' | 'none';
	/** Pose overrides on top of the animation (absolute values). */
	pose?: (frame: number, base: Pose) => Partial<Pose>;
	expr?: Expression | ExprKey[];
	speaker?: Speaker;
	seed?: number;
	nametag?: string;
	/** Prop held in a hand; it follows the arm angle (EP007: hammer). */
	hold?: 'hammer';
	/** Which arm holds the prop: 'right' = character's right arm (image left). Default 'right'. */
	holdArm?: 'right' | 'left';
	/** Comic FX around the head (style v2, SCENE_STYLE.md §0.7), drawn in the scene layer. */
	fx?: ComicFxKind[];
	style?: CSSProperties;
};

/** Mouth shape for a talking frame (open amount a = 0..1). Centered on the master mouth (x 331). */
const talkMouth = (expression: Expression, a: number): MouthPose => {
	switch (expression) {
		case 'marah':
			return { kind: 'oval', cx: 331, cy: 306, rx: 20 + 8 * a, ry: 5 + 20 * a };
		case 'kaget':
			return { kind: 'oval', cx: 331, cy: 306, rx: 15 + 5 * a, ry: 12 + 14 * a };
		case 'sedih':
			return { kind: 'oval', cx: 331, cy: 308, rx: 13 + 6 * a, ry: 4 + 15 * a };
		default:
			return { kind: 'oval', cx: 331, cy: 304, rx: 15 + 8 * a, ry: 4 + 18 * a };
	}
};

/** Same spec with the mouth of the given expressions replaced (face data only). */
const withMouth = (spec: CharacterSpec, exprs: Expression[], mouth: MouthPose): CharacterSpec => {
	const face = spec.face ?? {};
	const expressions = { ...(face.expressions ?? {}) };
	for (const e of exprs) expressions[e] = { ...(expressions[e] ?? {}), mouth };
	return {
		...spec,
		face: {
			...face,
			expressions,
			senang: exprs.includes('senang') ? { ...(face.senang ?? {}), mouth } : face.senang,
		},
	};
};

const resolveExpr = (expr: Expression | ExprKey[], frame: number) => {
	if (typeof expr === 'string') return { from: expr, to: expr, at: -999 };
	const keys = [...expr].sort((a, b) => a[0] - b[0]);
	let k = -1;
	for (let i = 0; i < keys.length; i++) if (keys[i][0] <= frame) k = i;
	if (k < 0) return { from: keys[0][1], to: keys[0][1], at: -999 };
	return { from: k > 0 ? keys[k - 1][1] : keys[k][1], to: keys[k][1], at: keys[k][0] };
};

export const Actor = ({
	spec,
	x,
	y,
	unit = 1.2,
	anim = 'idle',
	pose,
	expr = 'senang',
	speaker,
	seed = 1,
	nametag,
	fx,
	hold,
	holdArm = 'right',
	style,
}: ActorProps) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const rig = useMemo(() => createRig(spec), [spec]);
	const info = useMemo(() => describeCharacter(spec), [spec]);
	const open = useMouthOpen(speaker);

	// Body
	const input = { frame: frame + seed * 7, fps, durationInFrames: 100000 };
	const base =
		anim === 'walk' ? rig.walkPose(input) : anim === 'idle' ? rig.idlePose(input) : rig.MASTER_POSE;
	const p: Pose = { ...base, ...(pose ? pose(frame, base) : {}) };
	if (open > 0) {
		p.headRotate += Math.sin(frame * 0.9 + seed) * 2.2 * open;
		p.torsoY -= open * 3;
	}

	// Face
	const ex = resolveExpr(expr, frame);
	let face = expressionChange({ frame, at: ex.at, from: ex.from, to: ex.to, durationInFrames: 8 });
	const period = 84 + ((seed * 37) % 46);
	face = withBlink(face, blinkPulse((frame + seed * 23) % period, period - 8, 6));
	const talking = open > 0 ? withMouth(spec, [ex.from, ex.to], talkMouth(ex.to, open)) : spec;

	// Placement: feet at (x, y)
	const v = info.view;
	const left = x - (info.anchors.feet.x - v.x) * unit;
	const top = y - (info.anchors.feet.y - v.y) * unit;
	const head = info.anchors.hairTop;

	return (
		<>
			<R6Character
				spec={talking}
				unitScale={unit}
				partTransforms={rig.poseToPartTransforms(p)}
				face={face}
				style={{ position: 'absolute', left, top, overflow: 'visible', ...style }}
			/>
			{nametag ? (
				<Nametag
					text={nametag}
					x={left + (head.x - v.x + p.bodyX) * unit}
					y={top + (head.y - v.y + p.bodyY + p.torsoY + p.headY) * unit}
					fontSize={Math.max(34, 38 * unit)}
				/>
			) : null}
			{hold ? (
				<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
					<HeldProp
						kind={hold}
						angle={holdArm === 'right' ? p.armRight : p.armLeft}
						x={left + ((holdArm === 'right' ? info.pivots.armRight.x : info.pivots.armLeft.x) - v.x + p.bodyX) * unit}
						y={top + ((holdArm === 'right' ? info.pivots.armRight.y : info.pivots.armLeft.y) - v.y + p.bodyY + p.torsoY) * unit}
						armLength={info.layout.arm.length}
						unit={unit}
					/>
				</svg>
			) : null}
			{fx && fx.length > 0 ? (
				<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
					{fx.map((k) => (
						<ComicFx
							key={k}
							kind={k}
							x={left + (330 - v.x + p.bodyX) * unit}
							y={top + (240 - v.y + p.bodyY + p.torsoY + p.headY) * unit}
							size={250 * unit}
							seed={seed}
						/>
					))}
				</svg>
			) : null}
		</>
	);
};

/**
 * A prop held in the fist at the end of the arm. The arm hangs from its
 * shoulder pivot at `angle` (degrees, SVG clockwise, 0 = straight down), so the
 * hand is at pivot + rotate((0, armLength − 30), angle). The prop continues
 * along the arm direction beyond the hand.
 */
const HeldProp = ({ kind, angle, x, y, armLength, unit }: { kind: 'hammer'; angle: number; x: number; y: number; armLength: number; unit: number }) => {
	const ink = '#0F121C';
	const hand = armLength - 30;
	return (
		<g transform={`translate(${x} ${y}) scale(${unit}) rotate(${angle})`}>
			{kind === 'hammer' ? (
				<g transform={`translate(0 ${hand})`}>
					{/* Handle */}
					<rect x={-11} y={-20} width={22} height={150} rx={8} fill="#B07A50" stroke={ink} strokeWidth={8} />
					<rect x={2} y={-16} width={7} height={142} fill="#8A5A3A" />
					{/* Head */}
					<rect x={-58} y={118} width={116} height={46} rx={8} fill="#9AA6B8" stroke={ink} strokeWidth={8} />
					<rect x={-54} y={146} width={108} height={14} fill="#6E7888" />
					<rect x={-46} y={124} width={36} height={8} rx={4} fill="#DCE3EC" />
				</g>
			) : null}
		</g>
	);
};
