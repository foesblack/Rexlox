/**
 * REXLOX style tokens (render style).
 *
 * The STYLE (how things are drawn) follows references/style/style_reference.png:
 * a thick, uniform, dark navy outline with round joins, flat base colors with
 * one hard cel shadow (light from the top-left, so shadows sit on the right
 * side and the bottom), small soft highlights, and a ground shadow.
 *
 * The DESIGN (what Rexlox looks like) still follows references/rexlox-master.png
 * and REXLOX_CHARACTER_BIBLE.md. Base colors are the bible samples. Shade and
 * shine colors marked "derived" are not sampled from the master; they are the
 * official Style Pass v2 palette recorded in the bible (§3).
 *
 * Render rules (bible §3, "Aturan gaya render"): one hard cel shadow per part,
 * at most one hard shine band per block on the lit (left) side, no sparkles or
 * other details that are not in the master.
 */

export const OUTLINE = {
	/** Near-black dark navy (bible: ≈ #0F121C). */
	color: '#0F121C',
	/** Silhouette outline of every body part (≈3.2% of head width; bible: 1–1.5 px at 124x150 ≈ 6–9 units). */
	width: 8,
	/** Inner details: eyes, mouth, logo, pocket, strings. */
	detailWidth: 6,
	/** Thin curved line at the edge of an eyelid (bible §6, Kedip). */
	lidLineWidth: 4,
	linejoin: 'round',
	linecap: 'round',
} as const;

/** Corner radii in viewBox units (1H = head width = 250 units). */
export const RADIUS = {
	/** Bottom corners of the head (top is hidden by the hair). */
	head: 32,
	torso: 8,
	sleeve: 14,
	hand: 14,
	leg: 4,
	shoe: 7,
	strap: 5,
} as const;

export type Tone = {
	base: string;
	shade: string;
	highlight?: string;
};

export const PALETTE = {
	/** Bible: #F8D038 / shadow ≈ #EDB529 / shine #FCE68C (Style Pass v2, derived) */
	skin: { base: '#F8D038', shade: '#EDB529', highlight: '#FCE68C' },
	/** Bible: #181020 / highlight ≈ #29353A. Shade: derived. */
	hair: { base: '#181020', shade: '#0B0812', highlight: '#29353A' },
	/** Bible: strap ≈ #183070, lighter segments ≈ #2F4FC0 (master shows no strap shadow). */
	goggleStrap: { base: '#183070', shade: '#183070', highlight: '#2F4FC0' },
	/** Bible: silver-gray rim ≈ #737E84. Shade: derived. */
	goggleRim: { base: '#737E84', shade: '#5A646A' },
	/** Bible: lens #38C8E8 / highlight ≈ #A8F0F8. Shade: derived. */
	goggleLens: { base: '#38C8E8', shade: '#22A3C4', highlight: '#A8F0F8' },
	/** Bible: hoodie #2865E8, light ≈ #5888F8, dark ≈ #2050D0 */
	hoodie: { base: '#2865E8', shade: '#2050D0', highlight: '#5888F8' },
	/** Bible: collar ≈ #1B46B7 */
	collar: { base: '#1B46B7', shade: '#1B46B7' },
	/** Bible: pocket #1048B0. Shade: derived. */
	pocket: { base: '#1048B0', shade: '#0B3A93' },
	/** Bible: strings and "R" logo #FFFFFF */
	white: { base: '#FFFFFF', shade: '#FFFFFF' },
	/** Bible: pants #181820, highlight ≈ #737279, detail ≈ #949199. Shade: derived. */
	pants: { base: '#181820', shade: '#0C0C11', highlight: '#737279' },
	pantsDetail: { base: '#949199', shade: '#949199' },
	/** Bible: shoes #F8F8F8. Shade: derived (cool light gray). */
	shoes: { base: '#F8F8F8', shade: '#CDD5E0' },
	/** Eye white / pupils, brows, mouth (bible). */
	eyeWhite: { base: '#FFFFFF', shade: '#FFFFFF' },
	/** Eyelids (blink and expressions): skin + skin shade (bible §6, Kedip). */
	eyelid: { base: '#F8D038', shade: '#EDB529' },
	/** Inside of the open "O" mouth (Kaget). Style Pass v2, design decision. */
	mouthInside: { base: '#3A1424', shade: '#3A1424' },
	/** Clenched teeth (Marah). Style Pass v2, design decision. */
	teeth: { base: '#FFFFFF', shade: '#CDD5E0' },
	/** FX: one tear drop (Sedih). Style Pass v2, design decision. */
	fxTear: { base: '#9BE3F7', shade: '#52BCE3', highlight: '#FFFFFF' },
	/** FX: anger vein symbol (Marah). Style Pass v2, design decision. */
	fxVein: { base: '#E5384B', shade: '#B3203A' },
	ink: { base: '#0F121C', shade: '#0F121C' },
} satisfies Record<string, Tone>;

/** Soft ground shadow under the feet (not part of the character design). */
export const GROUND_SHADOW = {
	color: '#0F121C',
	opacity: 0.18,
} as const;
