import { useMemo, type CSSProperties } from 'react';
import { Easing, useCurrentFrame, useVideoConfig } from 'remotion';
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
	type Rig,
} from '../master';
import { useMouthOpen, type Speaker } from '../engine';
import { CarKey, Deed, ExamPaper, PrincipalCard, SneakerBox } from '../props/Ep9Props';
import { ScorePaper } from '../props/Ep11Props';
import { Briefcase, DominoCrown, DuckHat, GoldenKey } from '../props/Ep12Props';
import { EYE_SPOTS, TearLayer, rotateAroundNeck, type TearOptions } from './Tears';

/**
 * Actor: one master R6 character placed in a shot.
 *
 * - Body: the master rig (idle / walk) plus optional pose overrides.
 * - Face: expression timeline with the master blink-on-change, periodic blinks,
 *   and lip-sync (mouth opens with the narration audio while this actor's
 *   speaker has an SRT cue).
 * - The character design is never changed: only the mouth shape of the
 *   current expression is swapped while talking.
 * - Smooth motion (REXLOX rule, SCENE_STYLE.md §0.13): every pose is
 *   time-filtered (a short Gaussian over neighbouring frames), so pose
 *   switches blend over ~6 frames and nothing jitters; at the start of a cut
 *   the actor eases from the neutral idle into its pose with a small
 *   overshoot (`enter`, default 7 frames).
 */

/** Props a hand can hold. hammer follows the arm; the others stay upright (EP009: ID card, deed, shoe box, car key, exam paper). */
export type HoldKind = 'hammer' | 'card' | 'deed' | 'sneakers' | 'key' | 'paper' | 'score' | 'goldkey' | 'briefcase';
/** Accessory worn on top of the head (EP012); follows headRotate / headY around the neck pivot. */
export type HatKind = 'duck' | 'domino';

export type ExprKey = [frame: number, expression: Expression];
/** idle / walk come from the master rig; run = the master walk cycle at double speed (EP008); none = master pose. */
type Anim = 'idle' | 'walk' | 'run' | 'none';

const POSE_KEYS = ['bodyX', 'bodyY', 'torsoY', 'headRotate', 'headY', 'armRight', 'armLeft', 'legRightLift', 'legLeftLift', 'legRightRotate', 'legLeftRotate'] as const;
/** Gaussian weights over frame offsets −3..3 (σ ≈ 1.3): blends switches over ~6 frames, damps jitter faster than ~5 frames. */
const KERNEL = [-3, -2, -1, 0, 1, 2, 3].map((d) => ({ d, w: Math.exp(-(d * d) / (2 * 1.3 * 1.3)) }));
const KERNEL_SUM = KERNEL.reduce((a, k) => a + k.w, 0);
const ENTER_EASE = Easing.out(Easing.back(1.6));

export type ActorProps = {
	spec: CharacterSpec;
	/** Feet center in frame px (world layer). */
	x: number;
	y: number;
	/** Pixels per character unit. 1.2 ≈ SCENE_STYLE default (940 px tall). */
	unit?: number;
	/** Base animation; a function of the (cut-relative) frame lets walk → idle blend smoothly. */
	anim?: Anim | ((frame: number) => Anim);
	/** Speed of the walk / run cycle (1 = master). Sneaking ≈ 0.55. */
	animSpeed?: number;
	/** Pose overrides on top of the animation (absolute values). */
	pose?: (frame: number, base: Pose) => Partial<Pose>;
	expr?: Expression | ExprKey[];
	speaker?: Speaker;
	seed?: number;
	nametag?: string;
	/** Prop held in a hand; it follows the arm angle (EP007: hammer). */
	hold?: HoldKind;
	/** Which arm holds the prop: 'right' = character's right arm (image left). Default 'right'. */
	holdArm?: 'right' | 'left';
	/** Comic FX around the head (style v2, SCENE_STYLE.md §0.7), drawn in the scene layer. */
	fx?: ComicFxKind[];
	/** Frame at which the fx start (they animate in from there instead of popping). */
	fxAt?: number;
	/** Frames to ease from neutral into the pose at the start of the cut (0 = start in pose). */
	enter?: number;
	/**
	 * Story blinks (EP010): the eyes are fully closed at each listed (cut-relative)
	 * frame, with a smooth close/open of `blinkFrames`. Replaces the random blinks.
	 * Use blinkTimes() to build accelerating series.
	 */
	blinks?: number[];
	blinkFrames?: number;
	/** Extra eye closure 0..1 (sleepy / squeezing the eyes shut). */
	eyesClosed?: number;
	/** Tears from the eyes (EP011): forming / drip / stream / flood, optionally turning into Robux. */
	tears?: TearOptions;
	/** 0..1 trembling frown (trying to cry). */
	quiver?: number;
	/** Accessory on the head (EP012: duck hat, Domino Crown). */
	hat?: HatKind;
	/** 0..1 pop-in of the hat (0 = not worn). */
	hatIn?: number;
	style?: CSSProperties;
	/** Id used by scripts/check-tree.mjs for framing checks (REXLOX, IBU_GURU; default 'NPC'). */
	id?: string;
	/** Ground shadow under the feet (switch off in the air, in lava, …). */
	shadow?: boolean;
	/**
	 * EP015: global frame of this cut's frame 0. The walk / idle cycle runs on
	 * (frame + timeOffset), so a character's steps and breathing continue across
	 * cuts instead of restarting at every cut.
	 */
	timeOffset?: number;
};

/** Inputs of the body pose (pure, shared by Actor and the EP015 world checks). */
export type PoseInput = Pick<ActorProps, 'anim' | 'animSpeed' | 'pose' | 'seed' | 'enter' | 'timeOffset'>;

/** Unfiltered pose at (cut-relative) frame t: rig animation + overrides, eased in at the cut start. */
export const rawPose = (rig: Rig, inp: PoseInput, t: number, fps = 30): Pose => {
	const { anim = 'idle', animSpeed = 1, pose, seed = 1, enter = 7, timeOffset = 0 } = inp;
	const a = typeof anim === 'function' ? anim(t) : anim;
	const cycle = a === 'run' ? 2 * animSpeed : a === 'walk' ? animSpeed : 1;
	const input = { frame: (t + timeOffset) * cycle + seed * 7, fps, durationInFrames: 100000 };
	const b = a === 'walk' || a === 'run' ? rig.walkPose(input) : a === 'idle' ? rig.idlePose(input) : rig.MASTER_POSE;
	if (!pose) return b;
	const full: Pose = { ...b, ...pose(t, b) };
	if (enter <= 0 || t >= enter) return full;
	const k = ENTER_EASE(Math.max(0, t) / enter);
	const out = { ...full };
	for (const key of POSE_KEYS) out[key] = b[key] + (full[key] - b[key]) * k;
	return out;
};

/** The pose the Actor actually draws at frame t (temporal filter: smooth blends, no jitter). */
export const filteredPose = (rig: Rig, inp: PoseInput, t: number, fps = 30): Pose => {
	const p = { ...rig.MASTER_POSE } as Pose;
	for (const key of POSE_KEYS) p[key] = 0;
	for (const { d, w } of KERNEL) {
		const q = rawPose(rig, inp, t + d, fps);
		for (const key of POSE_KEYS) p[key] += (q[key] * w) / KERNEL_SUM;
	}
	return p;
};

/**
 * Blink frames from `from` to `to`, starting every `startGap` frames and
 * speeding up to every `endGap` frames (eased, so the acceleration is smooth).
 */
export const blinkTimes = (from: number, to: number, startGap: number, endGap = startGap) => {
	const out: number[] = [];
	let t = from;
	while (t < to) {
		out.push(Math.round(t));
		const p = (t - from) / Math.max(1, to - from);
		t += startGap + (endGap - startGap) * p;
	}
	return out;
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
	animSpeed = 1,
	pose,
	expr = 'senang',
	speaker,
	seed = 1,
	nametag,
	fx,
	fxAt = 0,
	enter = 7,
	hold,
	holdArm = 'right',
	blinks,
	blinkFrames = 6,
	eyesClosed = 0,
	tears,
	quiver = 0,
	hat,
	hatIn = 1,
	style,
	id = 'NPC',
	shadow = true,
	timeOffset = 0,
}: ActorProps) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const rig = useMemo(() => createRig(spec), [spec]);
	const info = useMemo(() => describeCharacter(spec), [spec]);
	const open = useMouthOpen(speaker);

	// Body: the same pure function the EP015 checks use (filteredPose).
	const poseAt = (t: number): Pose => rawPose(rig, { anim, animSpeed, pose, seed, enter, timeOffset }, t, fps);
	const p = filteredPose(rig, { anim, animSpeed, pose, seed, enter, timeOffset }, frame, fps);
	if (open > 0) {
		// Gentle talking head bob (slow sway, scaled by the smoothed mouth).
		p.headRotate += Math.sin(frame * 0.32 + seed) * 2.4 * open;
		p.torsoY -= open * 2.5;
	}

	// Face
	const ex = resolveExpr(expr, frame);
	let face = expressionChange({ frame, at: ex.at, from: ex.from, to: ex.to, durationInFrames: 8 });
	if (blinks) {
		// Story-driven blinks (EP010): fully closed at each listed frame; no random blinks.
		let b = 0;
		for (const at of blinks) b = Math.max(b, blinkPulse(frame, at - blinkFrames / 2, blinkFrames));
		face = withBlink(face, b);
	} else {
		const period = 84 + ((seed * 37) % 46);
		face = withBlink(face, blinkPulse((frame + seed * 23) % period, period - 8, 6));
	}
	if (eyesClosed > 0) face = withBlink(face, eyesClosed);
	const talking =
		open > 0
			? withMouth(spec, [ex.from, ex.to], talkMouth(ex.to, open))
			: quiver > 0
				? withMouth(spec, [ex.from, ex.to], {
						// Trembling frown (trying hard to cry): slow-ish wobble, never a jitter.
						kind: 'curve',
						x1: 300 + Math.sin(frame / 2.6) * 4 * quiver,
						y1: 314,
						cx: 331,
						cy: 296 + Math.sin(frame / 1.9) * 7 * quiver,
						x2: 362 - Math.sin(frame / 2.6 + 1) * 4 * quiver,
						y2: 314,
					})
				: spec;

	// Placement: feet at (x, y)
	const v = info.view;
	const left = x - (info.anchors.feet.x - v.x) * unit;
	const top = y - (info.anchors.feet.y - v.y) * unit;
	const head = info.anchors.hairTop;

	/** Tear origins (frame px) under both eyes for frame t, following the head pose (EP011). */
	const eyesAt = (t: number) => {
		const q = t === frame ? p : poseAt(t);
		const place = (pt: { x: number; y: number }) => {
			const r = rotateAroundNeck(pt, q.headRotate);
			return { x: left + (r.x + q.bodyX - v.x) * unit, y: top + (r.y + q.bodyY + q.torsoY + q.headY - v.y) * unit };
		};
		return { left: place(EYE_SPOTS.left), right: place(EYE_SPOTS.right), unit };
	};

	return (
		<>
			<R6Character
				spec={talking}
				unitScale={unit}
				partTransforms={rig.poseToPartTransforms(p)}
				face={face}
				groundShadow={shadow}
				style={{ position: 'absolute', left, top, overflow: 'visible', ...style }}
			/>
			{/* Invisible framing marker: face box and hair top in world px (read by scripts/check-tree.mjs). */}
			<svg
				width={0}
				height={0}
				style={{ position: 'absolute' }}
				data-face={id}
				data-box={[
					left + (205 - v.x + p.bodyX) * unit,
					top + (105 - v.y + p.bodyY + p.torsoY + p.headY) * unit,
					250 * unit,
					245 * unit,
					top + (head.y - v.y + p.bodyY + p.torsoY + p.headY) * unit,
				]
					.map((n) => n.toFixed(1))
					.join(' ')}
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
							at={fxAt}
							smooth
							seed={seed}
						/>
					))}
				</svg>
			) : null}
			{hat && hatIn > 0
				? (() => {
						// Head top (master anchor), rotated with the head around the neck pivot, then moved with the body.
						const crown = rotateAroundNeck({ x: 330, y: head.y + 6 }, p.headRotate);
						const hx = left + (crown.x + p.bodyX - v.x) * unit;
						const hyFrame = top + (crown.y + p.bodyY + p.torsoY + p.headY - v.y) * unit;
						return (
							<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
								<g transform={`translate(${hx} ${hyFrame}) rotate(${p.headRotate}) scale(${unit * (0.6 + 0.4 * hatIn)})`} opacity={Math.min(1, hatIn * 2)}>
									{hat === 'duck' ? <DuckHat s={0.9} t={frame} /> : <DominoCrown s={0.55} t={frame} glow={0} />}
								</g>
							</svg>
						);
					})()
				: null}
			{tears ? (
				<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
					<TearLayer opts={tears} eyes={eyesAt} />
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
const HeldProp = ({ kind, angle, x, y, armLength, unit }: { kind: HoldKind; angle: number; x: number; y: number; armLength: number; unit: number }) => {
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
			) : (
				/* Upright props: gripped at their lower edge, counter-rotated so they never tilt with the arm. */
				<g transform={`translate(0 ${hand}) rotate(${-angle})`}>
					{kind === 'card' ? (
						<g transform="translate(0 -64)">
							<PrincipalCard s={0.62} />
						</g>
					) : kind === 'deed' ? (
						<g transform="translate(0 -118)">
							<Deed s={0.58} />
						</g>
					) : kind === 'sneakers' ? (
						<g transform="translate(0 -40)">
							<SneakerBox s={0.72} />
						</g>
					) : kind === 'score' ? (
						<g transform="translate(0 -100)">
							<ScorePaper s={0.62} />
						</g>
					) : kind === 'goldkey' ? (
						<g transform="translate(0 -60) rotate(12)">
							<GoldenKey s={0.55} />
						</g>
					) : kind === 'briefcase' ? (
						<g transform="translate(0 -6)">
							<Briefcase s={0.9} />
						</g>
					) : kind === 'key' ? (
						<g transform="translate(0 -40)">
							<CarKey s={1} />
						</g>
					) : (
						<g transform="translate(0 -100)">
							<ExamPaper s={0.65} />
						</g>
					)}
				</g>
			)}
		</g>
	);
};
