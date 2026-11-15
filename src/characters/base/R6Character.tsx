import { useId, useMemo, type CSSProperties } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { GROUND_SHADOW } from '../../style/tokens';
import { buildFacePoses, resolveFace, staticFace, type Expression, type FaceState } from './face/expressions';
import { Face, FxLayer } from './face/Face';
import { computeLayout, leftArmMasterPivot, type BodyLayout } from './layout';
import { ApronBib, ApronLower, Arm, HipDecals, Leg, Skirt, Torso } from './parts/body';
import { Bun, Goggles, Hair, HairBack, HardHat, Head, Pigtails, Ribbon } from './parts/head';
import { cssId } from './primitives';
import { createRig, type AnimationName, type PartTransforms, type Pose } from './rig';
import type { CharacterSpec } from './types';

/**
 * R6Character: the shared blocky R6 body for every character.
 *
 * Built from the Rexlox master component (REXLOX_CHARACTER_BIBLE.md): same
 * head, body construction, cel shading (bible §3), face, expressions and
 * blink (bible §6), and the same rig groups. Everything that differs per
 * character comes from a CharacterSpec (see types.ts and CHARACTER_SYSTEM.md).
 *
 * Draw order (back to front): ground shadow, long back hair, arms, legs, hips
 * (skirt, lower apron, buckle), torso (top, apron bib), head group (bun and
 * pigtails behind the head, head, face, hair, ribbon, accessories, FX).
 *
 * Front view only. Side/back views are NOT DEFINED YET.
 */

/** Layout numbers for placing UI (nametags, effects) relative to a character. */
export const describeCharacter = (spec: CharacterSpec, layout?: BodyLayout) => {
	const L = layout ?? computeLayout(spec.scale, spec.top.sleeve.length);
	// Highest point of the head (hair, bun or ribbon), for nametags and the view top.
	let hairTop = spec.hair?.top ?? { x: 330, y: 130 };
	if (spec.bun && spec.bun.cy - spec.bun.r < hairTop.y) hairTop = { x: spec.bun.cx, y: spec.bun.cy - spec.bun.r };
	if (spec.ribbon) {
		const top = spec.ribbon.y - 30 * (spec.ribbon.size ?? 1);
		if (top < hairTop.y) hairTop = { x: spec.ribbon.x, y: top };
	}
	// A hard hat sits above the hair (only characters wearing one are affected).
	const hat = (spec.headAccessories ?? []).find((a) => a.type === 'hardhat');
	if (hat && hat.type === 'hardhat') {
		const hatTop = (hat.brimY ?? 158) - 136;
		if (hatTop < hairTop.y) hairTop = { x: 330, y: hatTop };
	}
	// The view starts at y 0 unless something sticks out above it (e.g. a bun).
	// Margin 10 = Rexlox's spike top (y 10) at view top 0, so Rexlox is unchanged.
	const viewY = Math.min(L.view.y, hairTop.y - 10);
	const v = viewY === L.view.y ? L.view : { ...L.view, y: viewY, h: L.view.h + (L.view.y - viewY) };
	return {
		layout: L,
		view: v,
		viewBox: `${v.x} ${v.y} ${v.w} ${v.h}`,
		aspectRatio: v.w / v.h,
		anchors: {
			hairTop,
			feet: L.feet,
		},
		pivots: { ...L.pivots, armLeft: leftArmMasterPivot(L, spec.masterPose) },
	};
};

export type R6CharacterProps = {
	spec: CharacterSpec;
	/** Width in px. If only width is set, height follows the aspect ratio. */
	width?: number | string;
	/** Height in px. If only height is set, width follows the aspect ratio. */
	height?: number | string;
	/**
	 * Pixels per viewBox unit. Use the same value for every character in a
	 * shot so their sizes stay true to each other. Ignored when width/height is set.
	 */
	unitScale?: number;
	className?: string;
	style?: CSSProperties;
	/** Extra SVG transform per group, for animation. Applied on top of the master pose. */
	partTransforms?: PartTransforms;
	/** Soft ellipse shadow under the feet. Default: true. */
	groundShadow?: boolean;
	/** Facial expression (bible §6). Default: 'senang'. */
	expression?: Expression;
	/** Full face state (blend between expressions + blink). Overrides `expression`. */
	face?: FaceState;
	/** Accessible title. Default: spec.name. */
	title?: string;
};

export const R6Character = ({
	spec,
	width,
	height,
	unitScale,
	className,
	style,
	partTransforms = {},
	groundShadow = true,
	expression = 'senang',
	face,
	title = spec.name,
}: R6CharacterProps) => {
	const uid = cssId(useId());
	const info = useMemo(() => describeCharacter(spec), [spec]);
	const poses = useMemo(() => buildFacePoses(spec.face), [spec.face]);
	const resolvedFace = resolveFace(face ?? staticFace(expression), poses);
	const L = info.layout;
	const t = partTransforms;
	const P = info.pivots;
	const master = spec.masterPose;
	const lid = spec.eyelid ?? { base: spec.skin.base, shade: spec.skin.shade };
	const sleeveTone = spec.top.sleeve.tone ?? spec.top.tone;
	const legTone = spec.bottom.kind === 'pants' ? spec.bottom.tone : spec.skin;

	const fromScale = width === undefined && height === undefined && unitScale !== undefined;
	const resolvedWidth = fromScale
		? info.view.w * unitScale
		: (width ?? (typeof height === 'number' ? height * info.aspectRatio : undefined));
	const resolvedHeight = fromScale
		? info.view.h * unitScale
		: (height ?? (typeof width === 'number' ? width / info.aspectRatio : undefined));

	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox={info.viewBox}
			width={resolvedWidth}
			height={resolvedHeight}
			className={className}
			style={style}
			role="img"
			aria-label={title}
		>
			<title>{title}</title>

			{/* ===== GROUND SHADOW (stays on the ground; not part of the character) ===== */}
			{groundShadow ? (
				<g data-part="shadow" transform={t.shadow}>
					<ellipse
						cx={L.groundShadow.cx}
						cy={L.groundShadow.cy}
						rx={L.groundShadow.rx}
						ry={L.groundShadow.ry}
						fill={GROUND_SHADOW.color}
						opacity={GROUND_SHADOW.opacity}
					/>
				</g>
			) : null}

			<g data-part="root" transform={t.root}>
				{/* ===== LONG BACK HAIR (behind the body, follows the head) ===== */}
				{spec.hairBack ? (
					<g data-part="hairBack" transform={t.hairBack}>
						<HairBack uid={uid} hair={spec.hairBack} />
					</g>
				) : null}

				{/* ===== ARMS (behind the torso) ===== */}
				{/* Character's right arm (left side of the image) */}
				<g data-part="armRight" transform={t.armRight}>
					<g transform={`translate(${P.armRight.x} ${P.armRight.y}) rotate(${master.armRight})`}>
						<Arm uid={`${uid}-ar`} L={L} skin={spec.skin} sleeve={sleeveTone} />
					</g>
				</g>
				{/* Character's left arm (right side of the image) */}
				<g data-part="armLeft" transform={t.armLeft}>
					<g transform={`translate(${P.armLeft.x} ${P.armLeft.y}) rotate(${master.armLeft})`}>
						<Arm uid={`${uid}-al`} L={L} skin={spec.skin} sleeve={sleeveTone} />
					</g>
				</g>

				{/* ===== LEGS: pants (or skin under a skirt) + shoes ===== */}
				<g data-part="legRight" transform={t.legRight}>
					<Leg uid={`${uid}-lr`} L={L} x={L.leg.rightX} shoeX={L.shoe.rightX} tone={legTone} shoes={spec.shoes} />
				</g>
				<g data-part="legLeft" transform={t.legLeft}>
					<Leg uid={`${uid}-ll`} L={L} x={L.leg.leftX} shoeX={L.shoe.leftX} tone={legTone} shoes={spec.shoes} />
				</g>

				{/* ===== HIPS: skirt, lower apron, belt details; stay with the hips, not the legs ===== */}
				<g data-part="hips" transform={t.hips}>
					{spec.bottom.kind === 'skirt' ? <Skirt uid={`${uid}-sk`} L={L} skirt={spec.bottom} /> : null}
					{spec.apron ? <ApronLower uid={`${uid}-ap`} L={L} apron={spec.apron} /> : null}
					{spec.bottom.details ? <HipDecals uid={`${uid}-hip`} L={L} decals={spec.bottom.details} /> : null}
				</g>

				{/* ===== TORSO: top (+ apron bib) ===== */}
				<g data-part="torso" transform={t.torso}>
					<Torso uid={uid} L={L} top={spec.top} />
					{spec.apron ? <ApronBib uid={`${uid}-bib`} L={L} apron={spec.apron} /> : null}
				</g>

				{/* ===== HEAD GROUP: everything on the head follows it ===== */}
				<g data-part="head" transform={t.head}>
					{spec.bun ? <Bun uid={uid} bun={spec.bun} /> : null}
					{spec.pigtails ? <Pigtails uid={uid} pigtails={spec.pigtails} /> : null}
					<Head uid={uid} skin={spec.skin} />

					{/* Face (bible §6): beard, eyes with lids, brows, glasses, mouth */}
					<g data-part="face" transform={t.face}>
						<Face uid={`${uid}-face`} face={resolvedFace} spec={spec.face} lid={lid} />
					</g>

					{spec.hair ? (
						<g data-part="hair" transform={t.hair}>
							<Hair uid={uid} hair={spec.hair} />
						</g>
					) : null}

					{spec.ribbon || (spec.headAccessories && spec.headAccessories.length > 0) ? (
						<g data-part="accessories" transform={t.accessories}>
							{spec.ribbon ? <Ribbon ribbon={spec.ribbon} /> : null}
							{(spec.headAccessories ?? []).map((a, i) =>
								a.type === 'goggles' ? (
									<Goggles key={i} uid={uid} goggles={a} />
								) : a.type === 'hardhat' ? (
									<HardHat key={i} uid={`${uid}-${i}`} hat={a} />
								) : null,
							)}
						</g>
					) : null}

					{/* FX layer (bible §3 exception): tear / anger vein, above hair and accessories */}
					{resolvedFace.fx.length > 0 ? (
						<g data-part="fx" transform={t.fx}>
							<FxLayer uid={`${uid}-fx`} fx={resolvedFace.fx} />
						</g>
					) : null}
				</g>
			</g>
		</svg>
	);
};

export type R6CharacterRigProps = Omit<R6CharacterProps, 'partTransforms'> & {
	/** Built-in animation, driven by the current Remotion frame. */
	animation?: AnimationName;
	/** Explicit pose. Overrides `animation` when given. */
	pose?: Pose;
	/**
	 * Clip length in frames, used to ease back to the master pose at the end.
	 * Pass the <Sequence> length when used inside one (useVideoConfig() returns the
	 * whole composition length). Defaults to the composition length.
	 */
	durationInFrames?: number;
};

/**
 * Animated R6 character: the static component moved by the rig.
 * Must be used inside a Remotion composition or <Sequence> (frame is local).
 */
export const R6CharacterRig = ({ animation, pose, durationInFrames, ...rest }: R6CharacterRigProps) => {
	const frame = useCurrentFrame();
	const { fps, durationInFrames: compositionFrames } = useVideoConfig();
	const rig = useMemo(() => createRig(rest.spec), [rest.spec]);

	const resolvedPose =
		pose ??
		(animation
			? rig.animations[animation]({
					frame,
					fps,
					durationInFrames: durationInFrames ?? compositionFrames,
				})
			: rig.MASTER_POSE);

	return <R6Character {...rest} partTransforms={rig.poseToPartTransforms(resolvedPose)} />;
};
