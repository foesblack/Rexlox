import { OUTLINE, PALETTE, REXLOX, type AnyDecal, type CharacterSpec, type Tone } from '../master';

/**
 * Cast of LONGFORM_KOTA_ROBLOX (see docs/cast_visual.json). REXLOX is the repository master, untouched.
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

/** Child proportions (same head, smaller body): the head stays the R6 head, the body is ~80 %. */
const CHILD = { torso: { w: 0.9, h: 0.8 }, arm: { h: 0.82 }, leg: { h: 0.74 } };
/** Hi-vis vest + reflective bands (petugas jalan). */
const vest = (c: string): AnyDecal[] => [{ type: 'rect', x: 201, y: 342, width: 260, height: 238, fill: c, opacity: 0.94 }, ...stripe('#E8EEF2', 470, 22), ...stripe('#E8EEF2', 520, 22), ink('M331 346 V578')];
/** Shoulder bag strap (commuters, school bag). */
const strap = (c: string): AnyDecal[] => [{ type: 'polygon', points: '236,342 266,342 432,580 402,580', fill: c, stroke: OUTLINE.color, strokeWidth: 4 }];
/** Apron (pedagang). */
const apron = (c: string): AnyDecal[] => [{ type: 'path', d: 'M250 400 H412 V580 H250 Z', fill: c, stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth }, { type: 'rect', x: 296, y: 470, width: 70, height: 42, rx: 6, fill: '#00000022' }];
/** Uniform shirt with pocket flaps and a badge (penjaga, pengemudi). */
const uniform = (badgeFill: string): AnyDecal[] => [ink('M331 346 V578'), ink('M262 342 L331 376 L400 342'), { type: 'rect', x: 230, y: 410, width: 70, height: 46, rx: 6, fill: '#00000026' }, { type: 'rect', x: 362, y: 410, width: 70, height: 46, rx: 6, fill: '#00000026' }, ...badge(badgeFill)];
/** Glasses (older citizens). */
const GLASSES = { glasses: { frame: '#3A3A44', width: 7 } };
const hardHat = (t: Tone): Hair => ({ tone: t, shape: { type: 'path', d: 'M180 172 L180 150 L214 146 Q222 70 330 64 Q438 70 446 146 L480 150 L480 172 Z' }, top: { x: 330, y: 64 } });
const bun = (t: Tone): Hair => ({ tone: t, shape: { type: 'path', d: 'M198 236 L198 138 Q206 88 262 86 L300 84 Q296 40 330 36 Q364 40 360 84 L398 86 Q456 90 462 138 L462 236 L440 236 L440 166 Q330 150 222 166 L222 236 Z' }, top: { x: 330, y: 36 } });

export const SPECS: Record<string, CharacterSpec> = {
	REXLOX,
	// Bus (S01, S05, S07, S08, S10–S12, S14): middle-aged driver, light-blue uniform, driver cap
	PENGEMUDI_BUS: make('Pengemudi Bus', SKIN.tan, cap(tone('#1F3F7A', '#142C57', '#3D63A8')), tone('#9CC7F0', '#77A6D6', '#C2DEF7'), uniform('#FFD43B'), dark, { face: { beard: { color: '#3A2A1E', opacity: 0.55 } } }),
	// S02: working mother with the stiff newspaper
	WARGA_KORAN: make('Warga Koran', SKIN.light, bun(K.brown), tone('#6B4FA8', '#4E3880', '#8E74C8'), [...tie, ...strap('#7A4B2E')], tone('#3B3B46', '#26262F'), { sleeve: 'long' }),
	// S02: elderly man at the fence
	WARGA_PAGAR: make('Warga Pagar', SKIN.brown, short(K.grey), tone('#D9C59A', '#B9A577', '#EDE0BF'), zip, tone('#5A5248', '#3F3931'), { sleeve: 'long', face: GLASSES }),
	// Market (S03, S14): adult trader with an apron
	PEDAGANG: make('Pedagang', SKIN.tan, side(K.black), tone('#F0E4C8', '#D2C29C', '#FFF6E2'), apron('#2E9E6B'), tone('#6B4226', '#4A2C18')),
	// Road worker (S03–S11): orange vest + hard hat
	PETUGAS_JALAN: make('Petugas Jalan', SKIN.brown, hardHat(tone('#FFD43B', '#E0A800', '#FFE680')), tone('#3D5A99', '#2C4377', '#6683BF'), vest('#FF7A1A'), jeans, { sleeve: 'long' }),
	// Small player (S03–S14): schoolchild, smaller body, school-bag strap
	PEMAIN_KECIL: make('Pemain Kecil', SKIN.yellow, bob(K.black), tone('#F7F7F2', '#D9D9D0', '#FFFFFF'), [...stripe('#E5484D', 342, 28), ...strap('#2FB6E8'), ...star('#E5484D')], tone('#E5484D', '#B8323A'), { scale: CHILD }),
	// S03: teenager who asks Rexlox to lead
	WARGA_PEMANGGIL: make('Warga Pemanggil', SKIN.light, spiky(K.brown), tone('#22A6B3', '#187A84', '#5FCCD6'), stripe('#FFFFFF', 440, 36), jeans),
	// Town centre (S04, S06–S09, S11, S13): uniformed guard
	PENJAGA: make('Penjaga', SKIN.tan, cap(tone('#2B2F3F', '#1B1E2A', '#4A5064')), tone('#4B5568', '#364052', '#6B778C'), uniform('#FFD25A'), dark, { sleeve: 'long' }),
	// S05: young office worker with a tie
	PEGAWAI: make('Pegawai', SKIN.yellow, side(K.black), tone('#FFFFFF', '#DDE2EA', '#FFFFFF'), tie, tone('#2B2F3F', '#1B1E2A'), { sleeve: 'long' }),
	// S05: teenager whose miss uses the first respawn (100 → 99)
	WARGA_PELONCAT: make('Warga Peloncat', SKIN.brown, cap(tone('#E5484D', '#B8323A', '#F27C80')), tone('#FFD43B', '#E0A800', '#FFE680'), bolt('#E5484D'), jeans),
	// S09: bus passenger, older woman
	WARGA_PENUMPANG: make('Warga Penumpang', SKIN.light, bun(K.grey), tone('#C8452E', '#9B2F1E', '#E2705A'), [], tone('#4A3A2E', '#33281F'), { sleeve: 'long', face: GLASSES }),
	// S15 (a real Roblox game): friend
	TEMAN: make('Teman', SKIN.yellow, spiky(K.orange), tone('#3FBF4F', '#2E9A3C', '#7CDB87'), star('#FFD43B'), tone('#3B6FE0', '#2A52AB')),
};

/** Named cast (framing / eyeline rules apply). Crowd figures are set dressing (Crowd3D). */
export const MAIN_CAST = Object.keys(SPECS);

/**
 * 16 crowd variants (npc_plan.json): ages, clothes and jobs differ; all keep the R6 build.
 * Index order is stable (Crowd3D picks `s` or the figure index).
 */
export const CROWD_SPECS: CharacterSpec[] = [
	make('Anak sekolah', SKIN.yellow, short(K.black), tone('#F7F7F2', '#D9D9D0'), stripe('#3B6FE0', 342, 26), tone('#E5484D', '#B8323A'), { scale: CHILD }),
	make('Anak sekolah 2', SKIN.tan, long(K.black), tone('#F7F7F2', '#D9D9D0'), stripe('#3FBF4F', 342, 26), tone('#3B6FE0', '#2A52AB'), { scale: CHILD }),
	make('Remaja', SKIN.light, spiky(K.violet), tone('#D63AA0', '#A82B7D'), bolt('#FFE14D'), jeans),
	make('Remaja 2', SKIN.brown, cap(tone('#22A6B3', '#187A84')), tone('#FF8A1E', '#D96E0E'), star('#FFFFFF'), dark),
	make('Pegawai muda', SKIN.yellow, side(K.brown), tone('#E8EEF7', '#C6D0E0'), tie, dark, { sleeve: 'long' }),
	make('Pegawai muda 2', SKIN.tan, bob(K.black), tone('#9A8DF0', '#7B6CD9'), strap('#2B2F3F'), tone('#3B3B46', '#26262F'), { sleeve: 'long' }),
	make('Pedagang dewasa', SKIN.brown, short(K.black), tone('#F0E4C8', '#D2C29C'), apron('#C8452E'), tone('#6B4226', '#4A2C18')),
	make('Pedagang dewasa 2', SKIN.light, bun(K.brown), tone('#FFD43B', '#E0A800'), apron('#3B6FE0'), dark),
	make('Ibu pekerja', SKIN.tan, long(K.brown), tone('#2E9E6B', '#1F7850'), strap('#7A4B2E'), tone('#3B3B46', '#26262F'), { sleeve: 'long' }),
	make('Bapak komuter', SKIN.yellow, short(K.grey), tone('#5D6B82', '#45526A'), [...tie, ...strap('#2B2F3F')], dark, { sleeve: 'long' }),
	make('Lansia', SKIN.light, short(tone('#E8E8E8', '#C8C8C8')), tone('#C9A46A', '#A8864E'), zip, tone('#5A5248', '#3F3931'), { sleeve: 'long', face: GLASSES }),
	make('Lansia 2', SKIN.brown, bun(tone('#D8D8D8', '#B8B8B8')), tone('#8E5BC8', '#6E43A0'), [], tone('#4A3A2E', '#33281F'), { sleeve: 'long', face: GLASSES }),
	make('Petugas', SKIN.tan, hardHat(tone('#FFD43B', '#E0A800')), tone('#3D5A99', '#2C4377'), vest('#FF7A1A'), jeans, { sleeve: 'long' }),
	make('Penjaga', SKIN.light, cap(tone('#2B2F3F', '#1B1E2A')), tone('#4B5568', '#364052'), uniform('#FFD25A'), dark, { sleeve: 'long' }),
	make('Pengemudi', SKIN.brown, cap(tone('#1F3F7A', '#142C57')), tone('#9CC7F0', '#77A6D6'), uniform('#FFFFFF'), dark),
	make('Pemain', SKIN.yellow, spiky(K.red), tone('#3FBF4F', '#2E9A3C'), stripe('#FFFFFF', 440, 40), tone('#3B6FE0', '#2A52AB')),
];
