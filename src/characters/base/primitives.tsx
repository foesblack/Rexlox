import { cloneElement, type ReactElement, type ReactNode, type SVGProps } from 'react';
import { OUTLINE } from '../../style/tokens';
import type { AnyDecal, Decal, Geom, Paint } from './types';

/**
 * Drawing primitives shared by every R6 character (bible §3, render style):
 * base color, one hard cel shadow plus at most one shine band (clipped to the
 * part), then the outline.
 */

type ShapeElement = ReactElement<SVGProps<SVGElement>>;

/**
 * 3-layer part: base fill, cel shadow/shine clipped to the shape, outline on top.
 * `shape` is a geometry-only element (rect/path/polygon/circle).
 */
export const Layered = ({
	id,
	shape,
	base,
	children,
	strokeWidth = OUTLINE.width,
}: {
	id: string;
	shape: ShapeElement;
	base: string;
	children?: ReactNode;
	strokeWidth?: number;
}) => (
	<>
		<clipPath id={id}>{shape}</clipPath>
		{cloneElement(shape, { fill: base })}
		{children ? <g clipPath={`url(#${id})`}>{children}</g> : null}
		{cloneElement(shape, {
			fill: 'none',
			stroke: OUTLINE.color,
			strokeWidth,
			strokeLinejoin: OUTLINE.linejoin,
		})}
	</>
);

type ExtraProps = { key?: string | number; vectorEffect?: 'non-scaling-stroke' };

/** Turns a Geom (+ optional paint) into an SVG element. */
export const geomElement = (g: Geom, paint: Paint & ExtraProps = {}): ShapeElement => {
	const { key, ...p } = paint;
	switch (g.type) {
		case 'rect':
			return <rect key={key} x={g.x} y={g.y} width={g.width} height={g.height} rx={g.rx} {...p} />;
		case 'circle':
			return <circle key={key} cx={g.cx} cy={g.cy} r={g.r} {...p} />;
		case 'ellipse':
			return <ellipse key={key} cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry} {...p} />;
		case 'polygon':
			return <polygon key={key} points={g.points} {...p} />;
		case 'path':
			return <path key={key} d={g.d} {...p} />;
		case 'line':
			return <line key={key} x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} {...p} />;
	}
};

const splitDecal = (d: Decal): [Geom, Paint] => {
	const { fill, fillRule, fillOpacity, stroke, strokeWidth, strokeLinecap, strokeLinejoin, opacity, ...geom } = d;
	const paint: Paint = {};
	if (fill !== undefined) paint.fill = fill;
	if (fillRule !== undefined) paint.fillRule = fillRule;
	if (fillOpacity !== undefined) paint.fillOpacity = fillOpacity;
	if (stroke !== undefined) paint.stroke = stroke;
	if (strokeWidth !== undefined) paint.strokeWidth = strokeWidth;
	if (strokeLinecap !== undefined) paint.strokeLinecap = strokeLinecap;
	if (strokeLinejoin !== undefined) paint.strokeLinejoin = strokeLinejoin;
	if (opacity !== undefined) paint.opacity = opacity;
	return [geom as Geom, paint];
};

/** Flat decal. `keepStroke` keeps stroke widths constant under a scaling transform. */
export const decalElement = (d: Decal, key: string | number, keepStroke = false) => {
	const [geom, paint] = splitDecal(d);
	return geomElement(geom, { ...paint, key, ...(keepStroke && paint.stroke ? { vectorEffect: 'non-scaling-stroke' } : {}) });
};

/** A list of decals (flat or layered). */
export const Decals = ({ uid, decals, keepStroke = false }: { uid: string; decals: AnyDecal[]; keepStroke?: boolean }) => (
	<>
		{decals.map((d, i) =>
			d.type === 'layered' ? (
				<Layered
					key={i}
					id={`${uid}-d${i}`}
					base={d.base}
					strokeWidth={d.strokeWidth}
					shape={geomElement(d.shape, keepStroke ? { vectorEffect: 'non-scaling-stroke' } : {})}
				>
					{d.inner && d.inner.length > 0 ? d.inner.map((s, j) => decalElement(s, j, keepStroke)) : null}
				</Layered>
			) : (
				decalElement(d, i, keepStroke)
			),
		)}
	</>
);

/** Wraps reference-coordinate content in the body mapping transform (no wrapper when identical). */
export const InReference = ({ transform, children }: { transform: string | undefined; children: ReactNode }) =>
	transform ? <g transform={transform}>{children}</g> : <>{children}</>;

export const cssId = (raw: string) => `rx${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;
