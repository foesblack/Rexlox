import { lerp3, smooth, type V3 } from './ease';
import { rexBody, rexGrip } from './rexlox';
import { SWITCH_A_POS } from './geometry';
import { bagAt } from './coins';
import { C05_FLOOR } from './stage';

/**
 * The 12 storyboard shots (timing.json; start inclusive, end exclusive) with
 * their camera set-ups. A shot may contain a planned cut (setup), e.g. SH02
 * close-up → over-the-shoulder; every setup is a hand-placed camera with
 * eased keys — no autoShots, no constant orbit/zoom/shake. Changes of light
 * (SH06, SH07, SH09) are filmed with a locked wide camera.
 */
export type CamKey = [frame: number, pos: V3, look: V3, fov: number];
export type Setup = { shot: string; id: string; from: number; framing: string; keys: CamKey[] | ((f: number) => [V3, V3, number]); purpose: string };

export const SHOTS = [
	{ id: 'SH01', start: 0, end: 54, title: 'Koin dicuri lebih dulu' },
	{ id: 'SH02', start: 54, end: 126, title: 'Siapa yang bergerak sendiri?' },
	{ id: 'SH03', start: 126, end: 252, title: 'Balapan ke tumpukan koin' },
	{ id: 'SH04', start: 252, end: 384, title: 'Jebakan ember gagal' },
	{ id: 'SH05', start: 384, end: 462, title: 'Menemukan sakelar' },
	{ id: 'SH06', start: 462, end: 558, title: 'Lampu padam, bayangan hilang' },
	{ id: 'SH07', start: 558, end: 654, title: 'Menyala, dicuri lagi' },
	{ id: 'SH08', start: 654, end: 750, title: 'Dua lampu' },
	{ id: 'SH09', start: 750, end: 858, title: 'Bayangan kedua muncul' },
	{ id: 'SH10', start: 858, end: 1014, title: 'Berebut kantong yang sama' },
	{ id: 'SH11', start: 1014, end: 1140, title: 'Koin kembali ke Rexlox' },
	{ id: 'SH12', start: 1140, end: 1320, title: 'Dua pencuri bekerja sama' },
] as const;

/** Rexlox's head (for close-ups that follow him). */
const head = (f: number, dy = 1.95): V3 => {
	const p = rexBody(f);
	return [p.x, dy + p.hipY, p.z];
};

export const SETUPS: Setup[] = [
	{
		shot: 'SH01', id: 'SH01', from: 0, framing: 'MEDIUM 3/4',
		purpose: 'Rexlox (kiri depan), koin C01 dan pencuri (kanan) dalam satu frame sejak frame 0.',
		keys: [
			[0, [-1.55, 2.25, 4.7], [1.3, 1.75, -1.0], 50],
			[54, [-1.35, 2.2, 4.35], [1.3, 1.75, -1.0], 49],
		],
	},
	{
		shot: 'SH02', id: 'SH02a', from: 54, framing: 'CLOSE',
		purpose: 'Reaksi: menatap tangan kosong, alis naik lalu curiga.',
		keys: [
			[54, [1.75, 2.05, 2.65], [0.3, 1.95, 0.05], 34],
			[86, [1.7, 2.05, 2.55], [0.3, 1.95, 0.05], 33],
		],
	},
	{
		shot: 'SH02', id: 'SH02b', from: 86, framing: 'OTS',
		purpose: 'Dari balik bahu kanan Rexlox ke siluet di dinding (posisi dinding tetap).',
		keys: [
			[86, [-0.95, 2.5, 2.8], [1.25, 2.8, -2.5], 52],
			[126, [-0.9, 2.5, 2.65], [1.25, 2.85, -2.5], 51],
		],
	},
	{
		shot: 'SH03', id: 'SH03', from: 126, framing: 'TRACK',
		purpose: 'Balapan: kamera ikut Rexlox ke kiri; lengan karet bayangan menyeberangi dinding; lalu mundur memperlihatkan kantong.',
		keys: [
			[126, [0.6, 2.5, 5.6], [0.4, 1.9, -1.2], 54],
			[146, [0.4, 2.5, 5.6], [0.1, 1.9, -1.2], 54],
			[196, [-1.6, 2.6, 5.7], [-1.9, 1.8, -1.3], 56],
			[214, [-1.4, 2.8, 6.4], [-1.2, 2.0, -1.4], 58],
			[251, [-0.6, 3.0, 7.6], [-0.2, 2.2, -1.6], 60],
		],
	},
	{
		shot: 'SH04', id: 'SH04a', from: 252, framing: 'LOW',
		purpose: 'Medium rendah: C05 di lantai dekat dinding, ember ditutup, Rexlox duduk bersedekap.',
		keys: [
			[252, [-0.6, 1.25, 3.6], [-2.6, 0.9, -1.0], 50],
			[304, [-0.4, 1.2, 3.4], [-2.2, 0.9, -1.2], 50],
		],
	},
	{
		shot: 'SH04', id: 'SH04b', from: 306, framing: 'INSERT',
		purpose: 'Insert bibir ember: jari bayangan di bawah bibir, mengangkat, mengambil C05, menutup.',
		keys: [
			[306, [-1.35, 0.62, 0.35], [C05_FLOOR[0], 0.3, C05_FLOOR[2] - 0.1], 40],
			[350, [-1.3, 0.66, 0.25], [C05_FLOOR[0], 0.32, C05_FLOOR[2] - 0.1], 39],
		],
	},
	{
		shot: 'SH04', id: 'SH04c', from: 350, framing: 'LOW',
		purpose: 'Bayangan pura-pura tidak tahu; Rexlox mengangkat ember: kosong.',
		keys: [
			[350, [0.1, 1.5, 3.3], [-1.9, 1.1, -1.3], 52],
			[384, [0.0, 1.45, 3.0], [-1.9, 1.0, -1.3], 50],
		],
	},
	{
		shot: 'SH05', id: 'SH05', from: 384, framing: 'INSERT',
		purpose: 'Insert C06 di telapak dan saku terbalik, lalu pan (rack) mengikuti arah cahaya ke lampu A dan sakelarnya.',
		keys: (f) => {
			// 384-422: on the palm; 422-438: along the beam to lamp A; 438-450: down the cable to the switch; then the walk
			const palm = rexGrip(Math.min(f, 420), 'L');
			const pPalm: V3 = [palm[0] + 0.75, palm[1] + 0.35, palm[2] + 1.55];
			const lPalm: V3 = [palm[0] - 0.05, palm[1] - 0.05, palm[2]];
			const pLamp: V3 = [0.6, 2.1, 2.9];
			const lLamp: V3 = [-3.6, 2.9, 2.5];
			const pSw: V3 = [0.7, 2.0, 3.6];
			const lSw: V3 = [SWITCH_A_POS[0], SWITCH_A_POS[1] - 0.1, SWITCH_A_POS[2]];
			const pEnd: V3 = [1.3, 2.25, 4.6];
			const lEnd: V3 = [-0.4, 1.55, -0.3];
			const k1 = smooth((f - 422) / 14);
			const k2 = smooth((f - 438) / 10);
			const k3 = smooth((f - 448) / 13);
			let pos = lerp3(pPalm, pLamp, k1);
			let look = lerp3(lPalm, lLamp, k1);
			pos = lerp3(pos, pSw, k2);
			look = lerp3(look, lSw, k2);
			pos = lerp3(pos, pEnd, k3);
			look = lerp3(look, lEnd, k3);
			return [pos, look, 40 + 10 * k1];
		},
	},
	{
		shot: 'SH06', id: 'SH06', from: 462, framing: 'WIDE',
		purpose: 'Wide terkunci: C06 di pedestal, OFF, siluet dan kantong hilang, C06 diambil kembali.',
		keys: [[462, [0.55, 2.75, 7.9], [0.35, 2.05, -1.4], 53]],
	},
	{
		shot: 'SH07', id: 'SH07', from: 558, framing: 'WIDE',
		purpose: 'Komposisi sama; ON, siluet muncul, C06 disambar; kamera sedikit mendekat setelah reaksi.',
		keys: [
			[558, [0.55, 2.75, 7.9], [0.35, 2.05, -1.4], 53],
			[612, [0.55, 2.75, 7.9], [0.35, 2.05, -1.4], 53],
			[653, [0.55, 2.4, 5.4], [0.45, 1.9, -1.0], 50],
		],
	},
	{
		shot: 'SH08', id: 'SH08a', from: 654, framing: 'CLOSE',
		purpose: 'Insert tatapan: lampu A, lalu lampu B.',
		keys: [
			[654, [0.5, 2.05, 2.6], [0.18, 1.95, -0.13], 36],
			[684, [0.55, 2.05, 2.55], [0.18, 1.95, -0.13], 35],
		],
	},
	{
		shot: 'SH08', id: 'SH08b', from: 684, framing: 'TWO-SHOT',
		purpose: 'Rexlox dan lampu B: berjalan, menggulung B ke sudut berlawanan, mengunci roda, meraih sakelar B.',
		keys: [
			[684, [-0.4, 2.5, 7.0], [2.2, 1.6, 0.6], 54],
			[716, [0.2, 2.5, 7.6], [2.9, 1.7, 1.2], 54],
			[749, [0.6, 2.4, 7.8], [3.0, 1.7, 1.8], 52],
		],
	},
	{
		shot: 'SH09', id: 'SH09a', from: 750, framing: 'MEDIUM 3/4',
		purpose: 'Sakelar B ditekan (762).',
		keys: [
			[750, [0.6, 2.4, 7.8], [3.0, 1.7, 1.8], 52],
			[766, [0.7, 2.4, 7.9], [3.0, 1.7, 1.9], 52],
		],
	},
	{
		shot: 'SH09', id: 'SH09b', from: 766, framing: 'WIDE',
		purpose: 'Wide vertikal: Rexlox bawah-tengah, dua siluet kiri/kanan atas; satu kantong.',
		keys: [[766, [0.25, 3.2, 10.6], [0.2, 2.35, -1.6], 56]],
	},
	{
		shot: 'SH10', id: 'SH10a', from: 858, framing: 'MEDIUM',
		purpose: 'Dua bayangan tarik-menarik, kepala Rexlox di bawah frame; ia mengambil ember yang sama.',
		keys: [
			[858, [0.2, 4.4, 6.4], [0.15, 2.25, -2.0], 54],
			[968, [0.2, 4.3, 6.0], [0.15, 2.25, -2.0], 53],
		],
	},
	{
		shot: 'SH10', id: 'SH10b', from: 968, framing: 'INSERT',
		purpose: 'Insert jahitan kantong menegang lalu terbuka (1002).',
		keys: (f) => {
			const b = bagAt(Math.min(f, 1001));
			const look: V3 = [b.cx, b.cy - 0.1, -2.55];
			return [[look[0] + 0.25, look[1] + 0.35, look[2] + 3.4 - 0.25 * smooth((f - 968) / 45)], look, 34];
		},
	},
	{
		shot: 'SH11', id: 'SH11a', from: 1014, framing: 'TILT',
		purpose: 'Tilt mengikuti enam koin jatuh ke ember (enam kontak).',
		keys: [
			[1014, [0.55, 3.6, 2.0], [0.15, 2.4, -2.5], 44],
			[1040, [0.55, 3.4, 1.8], [0.15, 1.6, -2.2], 44],
			[1062, [0.55, 3.3, 1.8], [0.15, 1.45, -2.0], 44],
		],
	},
	{
		shot: 'SH11', id: 'SH11b', from: 1062, framing: 'MEDIUM',
		purpose: 'Rexlox berbalik dengan ember sebagai bukti, menuang ke saku; bayangan saling menyalahkan.',
		keys: [
			[1062, [0.45, 2.6, 4.6], [0.15, 2.0, -1.8], 50],
			[1100, [0.4, 2.3, 3.6], [0.15, 1.6, -1.6], 46],
		],
	},
	{
		shot: 'SH11', id: 'SH11c', from: 1132, framing: 'CLOSE',
		purpose: 'Close-up senyum Rexlox (ikut dua langkah).',
		keys: (f) => {
			const h = head(f);
			return [[h[0] + 0.15, h[1] + 0.1, h[2] + 2.7], [h[0], h[1] - 0.05, h[2]], 36];
		},
	},
	{
		shot: 'SH12', id: 'SH12a', from: 1140, framing: 'WIDE',
		purpose: 'Rexlox (kanan depan) tidak melihat; dua bayangan berhenti, saling menatap, berjabat tangan.',
		keys: [
			[1140, [0.45, 2.3, 8.8], [0.4, 2.45, -1.6], 55],
			[1240, [0.5, 2.25, 8.4], [0.45, 2.4, -1.6], 54],
		],
	},
	{
		shot: 'SH12', id: 'SH12b', from: 1244, framing: 'MEDIUM',
		purpose: 'Akhir: tangan dan C06; dua tangan bayangan merayap dari sisi frame, berhenti sebelum menyentuh. Potong.',
		keys: [
			[1244, [1.35, 2.15, 3.9], [1.3, 1.85, 0.6], 44],
			[1319, [1.35, 2.1, 3.55], [1.3, 1.85, 0.6], 42],
		],
	},
];

export const setupAt = (f: number) => {
	let s = SETUPS[0];
	for (const x of SETUPS) if (x.from <= f) s = x;
	return s;
};
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.start && f < s.end) ?? SHOTS[SHOTS.length - 1];

export const cameraAt = (f: number): { pos: V3; look: V3; fov: number; setup: Setup } => {
	const s = setupAt(f);
	if (typeof s.keys === 'function') {
		const [pos, look, fov] = s.keys(f);
		return { pos, look, fov, setup: s };
	}
	const keys = s.keys;
	if (f <= keys[0][0]) return { pos: keys[0][1], look: keys[0][2], fov: keys[0][3], setup: s };
	for (let i = 1; i < keys.length; i++) {
		if (f < keys[i][0]) {
			const t = smooth((f - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]));
			return { pos: lerp3(keys[i - 1][1], keys[i][1], t), look: lerp3(keys[i - 1][2], keys[i][2], t), fov: keys[i - 1][3] + (keys[i][3] - keys[i - 1][3]) * t, setup: s };
		}
	}
	const k = keys[keys.length - 1];
	return { pos: k[1], look: k[2], fov: k[3], setup: s };
};
