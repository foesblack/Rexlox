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
	/** Inside of the wide laugh mouth ('grin', signature Senang). From the family concept SVGs v1.1. */
	grinInside: { base: '#5B1F2E', shade: '#5B1F2E' },
	/** Tongue in the wide laugh mouth. From the family concept SVGs v1.1. */
	tongue: { base: '#F27A8A', shade: '#F27A8A' },
	/** FX: one tear drop (Sedih). Style Pass v2, design decision. */
	fxTear: { base: '#9BE3F7', shade: '#52BCE3', highlight: '#FFFFFF' },
	/** FX: anger vein symbol (Marah). Style Pass v2, design decision. */
	fxVein: { base: '#E5384B', shade: '#B3203A' },
	ink: { base: '#0F121C', shade: '#0F121C' },

	/* ===== Family design v1.1 (characters/*.md §3) ===== */
	/** Ayah (AYAH.md §3). */
	ayahHair: { base: '#1E1A26', shade: '#0E0B12', highlight: '#4A4258' },
	ayahShirt: { base: '#18A04E', shade: '#0F7A39', highlight: '#5FCB85' },
	/** Plaid lines: base = dark band (drawn at 50%), highlight = thin light line. */
	ayahPlaid: { base: '#0F7A39', shade: '#0F7A39', highlight: '#9BE0B3' },
	/** Collar and chest pocket. */
	ayahCollar: { base: '#14904A', shade: '#14904A' },
	ayahPants: { base: '#8C5530', shade: '#6B3E22', highlight: '#B07A50' },
	ayahShoes: { base: '#4A2E1C', shade: '#331F12' },
	/** Stubble dots (drawn at 80%). */
	ayahBeard: { base: '#B8860F', shade: '#B8860F' },
	/** Ibu (IBU.md §3). Pants: same color as Ayah's (PALETTE.ayahPants). Brows: hair shade. */
	ibuHair: { base: '#7A4B2E', shade: '#5E3720', highlight: '#A8714A' },
	ibuShirt: { base: '#F5DEB8', shade: '#DCC096', highlight: '#FFF1DA' },
	ibuApron: { base: '#F98F5C', shade: '#DD7243', highlight: '#FDB48C' },
	ibuApronPocket: { base: '#DD7243', shade: '#DD7243' },
	ibuShoes: { base: '#5C3A22', shade: '#3E2616' },
	/** Adik (ADIK.md §3). Hair and brows: same as Ibu (PALETTE.ibuHair). */
	adikRibbon: { base: '#F06BB4', shade: '#E0559E', highlight: '#F48CC6' },
	adikShirt: { base: '#F46BBE', shade: '#D64B9F', highlight: '#FBA3D8' },
	adikSkirt: { base: '#96479E', shade: '#74347B', highlight: '#B677BD' },
	adikShoes: { base: '#F46BBE', shade: '#D64B9F' },
	/** Ibu Guru (IBU_GURU.md §3). Skin: kuning langsat (not the family yellow). Shoes: same as Ibu (PALETTE.ibuShoes). */
	guruSkin: { base: '#F2C08A', shade: '#D9A06B', highlight: '#FADBB3' },
	/** Hair; the shade is also the brow color (IBU_GURU.md §3). */
	guruHair: { base: '#6B4026', shade: '#4E2D19', highlight: '#93613E' },
	guruHairTie: { base: '#F06BB4', shade: '#F06BB4' },
	guruGlasses: { base: '#E0322F', shade: '#E0322F' },
	guruBatik: { base: '#C7832E', shade: '#9E6420', highlight: '#E7AE5E' },
	/** Batik motif: base = dark motif (drawn at 85%), highlight = gold dot. */
	guruBatikMotif: { base: '#6B3F14', shade: '#6B3F14', highlight: '#EDB55A' },
	guruCollar: { base: '#9E6420', shade: '#9E6420' },
	guruButton: { base: '#F2C14E', shade: '#F2C14E' },
	/** Name plate: dark plate with one white line (the name is not defined yet, IBU_GURU.md §7). */
	guruNamePlate: { base: '#1E1B2E', shade: '#1E1B2E', highlight: '#FFFFFF' },
	guruSkirt: { base: '#2E252B', shade: '#1C161A', highlight: '#4C4148' },
	/** Ayah, builder costume for the Roblox world (owner request EP007, AYAH.md §8). Head, face and hair stay AYAH's. */
	tukangShirt: { base: '#4F79B8', shade: '#3A5E94', highlight: '#7FA3D8' },
	tukangVest: { base: '#FF8A1E', shade: '#E06A00', highlight: '#FFB066' },
	tukangReflective: { base: '#EEF2F6', shade: '#C9D3DE' },
	tukangPants: { base: '#4A4F5C', shade: '#343844', highlight: '#6E7484' },
	tukangHat: { base: '#FFC93C', shade: '#E0A800', highlight: '#FFE58A' },
	tukangBelt: { base: '#8A5A3A', shade: '#6B4229' },
	/** Nenek (NENEK.md §3), DRAFT design pending owner approval. Skin: family yellow. Shoes: PALETTE.ibuShoes. */
	nenekHair: { base: '#D8D5CF', shade: '#AEA9A1', highlight: '#F4F2EE' },
	nenekBrow: { base: '#8E8880', shade: '#8E8880' },
	nenekKebaya: { base: '#B48ACB', shade: '#92689F', highlight: '#D3B5E2' },
	nenekKebayaTrim: { base: '#FFFFFF', shade: '#E9E2EE' },
	nenekBrooch: { base: '#F2C14E', shade: '#C9952A', highlight: '#FFE7A3' },
	nenekGlasses: { base: '#8A5A3A', shade: '#8A5A3A' },
	nenekJarik: { base: '#7A4B2E', shade: '#5E3720', highlight: '#A8714A' },
} satisfies Record<string, Tone>;

/** Soft ground shadow under the feet (not part of the character design). */
export const GROUND_SHADOW = {
	color: '#0F121C',
	opacity: 0.18,
} as const;

/**
 * Scene font: Fredoka (OFL), loaded from public/fonts by src/style/fonts.ts.
 * Fallbacks only matter if the font file is missing.
 */
export const FONT = {
	name: 'Fredoka',
	family: '"Fredoka", "Arial Rounded MT Bold", "Arial Black", Arial, sans-serif',
	bold: 700,
	semibold: 600,
} as const;

/**
 * UI and scene tokens (captions, stat cards, nametags, backgrounds).
 * Same render rules as the character (bible §3): dark navy outline, one hard
 * cel shadow, at most one shine band. These are not part of the character design.
 */
export const UI = {
	ink: OUTLINE.color,
	/** Caption text: white fill with a thick dark outline. */
	caption: {
		fill: '#FFFFFF',
		stroke: OUTLINE.color,
		/** Named colors for marked words: {kuning:kata}. `{kata}` uses `accent`. */
		colors: {
			kuning: '#FFD43B',
			hijau: '#5EEA6A',
			merah: '#FF4B5C',
			biru: '#4CC9FF',
			oranye: '#FF9F2E',
		},
		accent: '#FFD43B',
	},
	/** Game-style panel (stat card). */
	panel: { base: '#2F4FC0', shade: '#213A96', highlight: '#5A7BEA' },
	/** Stat number. */
	statNumber: '#FFD43B',
	/** Icon disc behind stat-card icons. */
	iconDisc: { base: '#FFFFFF', shade: '#CDD5E0' },
	/** Nametag: dark translucent pill with white text (Roblox-style). */
	nametag: { fill: 'rgba(15, 18, 28, 0.72)', text: '#FFFFFF' },
	/** Rounded display font (Fredoka, see FONT). */
	fontFamily: FONT.family,
} as const;

export const SCENE = {
	sky: { top: '#79C6FF', bottom: '#D6F0FF' },
	floor: { base: '#F0DDB5', shade: '#D8BE8E', edge: '#C9AB78' },
} as const;
