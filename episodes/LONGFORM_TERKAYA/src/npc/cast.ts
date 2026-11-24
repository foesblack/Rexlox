import { OUTLINE, PALETTE, REXLOX, type AnyDecal, type CharacterSpec, type Tone } from '../master';

/**
 * Cast of LONGFORM_TERKAYA (see docs/cast_visual.json). REXLOX is the repository master, untouched.
 * The supporting roles have no master in the repository: these specs are episode avatars built on the
 * shared R6 body, face system and outline token (adaptation only — not official NPC masters).
 * Roles that share a voice are still separate avatars.
 */
const tone = (base: string, shade: string, highlight?: string): Tone => ({ base, shade, highlight });
const SKIN = { yellow: PALETTE.skin, tan: tone('#C98A55', '#A86D3E', '#DDA878'), light: tone('#F2C79A', '#D6A472', '#FBDDBB'), brown: tone('#8C5A38', '#6E4328', '#AB7650') };
const K = {
	black: tone('#1E1A26', '#0E0B12', '#4A4258'),
	brown: tone('#6B4226', '#4A2C18', '#8E5E3C'),
	red: tone('#C8452E', '#9B2F1E', '#E2705A'),
	grey: tone('#9AA3B0', '#757E8C', '#BCC4CF'),
	straw: tone('#E9C46A', '#C49A3A', '#F6DE9C'),
	orange: tone('#F08A24', '#C96A12', '#F7B060'),
	mint: tone('#E8F6F1', '#BFDCD2', '#FFFFFF'),
	violet: tone('#6A4BC8', '#4C329B', '#9277E0'),
};
const ink = (d: string, w: number = OUTLINE.detailWidth): AnyDecal => ({ type: 'path', d, fill: 'none', stroke: OUTLINE.color, strokeWidth: w, strokeLinejoin: 'round' });

/* ---------- hair / hats (head x 205..455, top y 130) ---------- */
type Hair = NonNullable<CharacterSpec['hair']>;
const short = (t: Tone): Hair => ({ tone: t, shape: { type: 'path', d: 'M199 206 L199 140 Q204 92 262 90 L398 90 Q458 92 462 140 L462 206 L440 206 L440 162 Q392 176 344 150 Q300 176 222 164 L222 206 Z' }, top: { x: 330, y: 90 } });
const side = (t: Tone): Hair => ({ tone: t, shape: { type: 'path', d: 'M198 214 L198 136 Q206 84 280 80 L410 92 Q462 104 463 150 L463 190 L442 190 L440 150 Q340 168 250 134 Q226 150 222 214 Z' }, top: { x: 320, y: 80 } });
const spiky = (t: Tone): Hair => ({ tone: t, shape: { type: 'polygon', points: '199,172 203,112 226,80 248,104 268,58 300,94 330,44 360,94 392,60 412,100 440,76 460,112 462,172 446,172 446,150 216,150 216,172' }, top: { x: 330, y: 44 } });
const long = (t: Tone): Hair => ({ tone: t, shape: { type: 'path', d: 'M197 300 L197 140 Q202 90 262 88 L398 88 Q460 90 464 140 L464 300 Q452 312 440 300 L440 168 Q380 172 330 140 Q290 176 222 170 L222 300 Q210 312 197 300 Z' }, top: { x: 330, y: 88 } });
const brim = (t: Tone): Hair => ({ tone: t, shape: { type: 'path', d: 'M166 176 L166 154 L208 150 Q214 84 330 78 Q446 84 452 150 L494 154 L494 176 Z' }, top: { x: 330, y: 78 } });
const cap = (t: Tone): Hair => ({ tone: t, shape: { type: 'path', d: 'M198 176 L198 130 Q210 84 330 80 Q450 84 462 130 L462 176 Z' }, top: { x: 330, y: 80 } });
const bob = (t: Tone): Hair => ({ tone: t, shape: { type: 'path', d: 'M196 262 L196 136 Q204 84 330 82 Q456 84 464 136 L464 262 L438 262 L438 170 Q330 150 222 170 L222 262 Z' }, top: { x: 330, y: 82 } });

/* ---------- chest decals (torso x 201..461, y 342..580) ---------- */
const badge = (fill: string): AnyDecal[] => [{ type: 'path', d: 'M386 392 H432 V420 Q432 442 409 450 Q386 442 386 420 Z', fill, stroke: OUTLINE.color, strokeWidth: 5, strokeLinejoin: 'round' }];
const zip: AnyDecal[] = [ink('M331 346 V578'), ink('M262 342 L331 380 L400 342')];
const egg = (fill: string, cx = 331, cy = 470, r = 42): AnyDecal[] => [{ type: 'ellipse', cx, cy, rx: r * 0.8, ry: r, fill, stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth }];
const leaf = (fill: string): AnyDecal[] => [{ type: 'path', d: 'M331 520 Q262 486 290 420 Q360 416 372 470 Q372 504 331 520 Z', fill, stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth }, ink('M331 518 L318 450', 6)];
const poly = (points: string, fill: string): AnyDecal[] => [{ type: 'polygon', points, fill, stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth, strokeLinejoin: 'round' }];
const bolt = (fill: string) => poly('350,400 292,476 326,476 310,528 376,448 340,448', fill);
const star = (fill: string) => poly('331,404 348,446 394,448 358,476 371,520 331,495 291,520 304,476 268,448 314,446', fill);
const stripe = (fill: string, y: number, h: number): AnyDecal[] => [{ type: 'rect', x: 201, y, width: 260, height: h, fill }];
const tie: AnyDecal[] = [ink('M262 342 L331 376 L400 342'), ...poly('318,352 344,352 338,374 352,462 331,486 310,462 324,374', '#2F4FC0')];

const make = (name: string, skin: Tone, hair: Hair | undefined, top: Tone, outer: AnyDecal[], bottom: Tone, o: Partial<CharacterSpec> & { sleeve?: 'long' | 'short'; inner?: CharacterSpec['top']['inner'] } = {}): CharacterSpec => {
	const { sleeve, inner, ...rest } = o;
	return {
		name: `${name} (avatar episode)`,
		skin,
		masterPose: { armRight: 6, armLeft: -6 },
		hair,
		top: { tone: top, sleeve: { length: sleeve ?? 'short' }, inner, outer },
		bottom: { kind: 'pants', tone: bottom },
		shoes: { tone: tone('#2A2A33', '#16161C') },
		...rest,
	};
};
const dark = tone('#2B2F3F', '#1B1E2A');
const jeans = tone('#3D5A99', '#2C4377', '#6683BF');

export const SPECS: Record<string, CharacterSpec> = {
	REXLOX,
	// Toko
	PENJUAL: make('Penjual', SKIN.light, side(K.brown), tone('#F7F1E4', '#D9CFB8', '#FFFFFF'), tie, dark, {
		sleeve: 'long',
		inner: [
			{ type: 'rect', x: 201, y: 342, width: 78, height: 238, fill: '#7A2E3B' },
			{ type: 'rect', x: 383, y: 342, width: 78, height: 238, fill: '#7A2E3B' },
		],
	}),
	// Pengalihan kepemilikan
	PENGELOLA: make('Pengelola', SKIN.tan, short(K.grey), tone('#4B5568', '#364052', '#6B778C'), tie, dark, { sleeve: 'long', face: { glasses: { frame: '#1E1A26', width: 8 } } }),
	// Admin
	ADMIN_TELUR: make('Admin Telur', SKIN.tan, short(K.black), tone('#1FA6A0', '#157A76', '#57CFC9'), [...zip, ...badge('#FFF3C4')], dark, { sleeve: 'long' }),
	ADMIN_KEBUN: make('Admin Kebun', SKIN.brown, brim(K.straw), tone('#4E9A3F', '#37752C', '#7CC46B'), [...zip, ...badge('#C6F2A0')], tone('#7A5230', '#5C3C20'), { sleeve: 'long' }),
	ADMIN_ACARA: make('Admin Acara', SKIN.light, bob(K.red), tone('#6A4BC8', '#4C329B', '#9277E0'), [...zip, ...badge('#FFD43B')], dark, { sleeve: 'long' }),
	// Pemain
	PEMAIN_A: make('Pemain A', SKIN.yellow, spiky(K.orange), tone('#E5484D', '#B8323A', '#F27C80'), stripe('#FFFFFF', 440, 40), jeans),
	PEMAIN_B: make('Pemain B', SKIN.tan, long(K.black), tone('#2FB6E8', '#1C8AB5', '#7AD6F7'), star('#FFFFFF'), dark),
	PEMAIN_TELUR: make('Pemain Telur', SKIN.yellow, cap(tone('#FFD43B', '#E0A800', '#FFE680')), tone('#F6F2E6', '#D8D1BD', '#FFFFFF'), egg('#FFB347'), jeans),
	PEMAIN_KEBUN: make('Pemain Kebun', SKIN.light, side(K.brown), tone('#8BC34A', '#689F38', '#AED581'), leaf('#2E7D32'), tone('#5D4037', '#3E2723')),
	PEMAIN_BRAINROT: make('Pemain Brainrot', SKIN.brown, spiky(K.violet), tone('#D63AA0', '#A82B7D', '#EE7CC4'), bolt('#FFE14D'), dark, { sleeve: 'long' }),
	// Avatar yang SAMA di S09, S13 dan S15
	PEMAIN_TERAKHIR: make('Pemain Terakhir', SKIN.tan, cap(tone('#2E9E6B', '#1F7850', '#62C896')), K.mint, [...stripe('#2E9E6B', 342, 34), ...egg('#2E9E6B', 331, 482, 34)], tone('#4A5A78', '#35425C')),
	PEMAIN_BARU: make('Pemain Baru', SKIN.yellow, bob(K.brown), tone('#B39DDB', '#8E76BF', '#D3C5EE'), star('#FFD43B'), tone('#F08A24', '#C96A12')),
};

/** Named cast (framing / eyeline rules apply). Crowd figures are set dressing (Crowd3D). */
export const MAIN_CAST = Object.keys(SPECS);

/** Crowd avatars: simple, deliberately less detailed than the cast. */
export const CROWD_SPECS: CharacterSpec[] = [
	make('Warga 1', SKIN.yellow, short(K.black), tone('#3B6FE0', '#2A52AB'), [], jeans),
	make('Warga 2', SKIN.tan, long(K.brown), tone('#FF8A1E', '#D96E0E'), [], dark),
	make('Warga 3', SKIN.light, spiky(K.black), tone('#3FBF4F', '#2E9A3C'), [], tone('#6B4226', '#4A2C18')),
	make('Warga 4', SKIN.brown, cap(tone('#E5484D', '#B8323A')), tone('#FFD43B', '#E0A800'), [], jeans),
	make('Warga 5', SKIN.yellow, bob(K.orange), tone('#9A8DF0', '#7B6CD9'), [], dark),
	make('Warga 6', SKIN.tan, side(K.black), tone('#22A6B3', '#187A84'), [], tone('#7DBA3C', '#5E9A28')),
];
