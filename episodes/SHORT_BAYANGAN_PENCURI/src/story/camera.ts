import { lerp3, smooth, type V3 } from './ease';
import { bagAt } from './coins';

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

/**
 * V2 (after the audit of the first render): THREE kinds of set-up only —
 *   MEDIUM 3/4  theft + reaction: Rexlox on one side, the active thief on the other;
 *   INSERT      a prop beat seen with nothing in front of it (trap, seam);
 *   WIDE        locked, for light changes and the two thieves.
 * No back-of-the-head angles, no camera flights, no shots shorter than 0.8 s.
 * Every camera, and every frame of every move, is checked by check-visibility.
 */
const MEDIUM_A: CamKey = [0, [0.85, 2.6, 8.2], [0.35, 1.95, -0.9], 54];
export const SETUPS: Setup[] = [
	{
		shot: 'SH01', id: 'SH01', from: 0, framing: 'MEDIUM 3/4',
		purpose: 'Rexlox (kiri) meraih C01 di pedestal; pencuri A di dinding kanan menyambar duluan, koin masuk kantong. Rexlox, koin, tangan pencuri dan kantong terlihat bersama.',
		keys: [MEDIUM_A, [54, [0.8, 2.55, 7.9], [0.3, 1.95, -0.9], 52]],
	},
	{
		shot: 'SH02', id: 'SH02', from: 54, framing: 'MEDIUM 3/4',
		purpose: 'Framing yang sama sedikit lebih dekat: tangan kosong, lalu tatapan ke pencuri; pencuri meniru, lalu memamerkan C01 dan memasukkannya lagi.',
		keys: [
			[54, [0.8, 2.55, 7.9], [0.3, 1.95, -0.9], 52],
			[126, [0.75, 2.55, 7.6], [0.28, 1.95, -0.9], 53],
		],
	},
	{
		shot: 'SH03', id: 'SH03', from: 126, framing: 'WIDE',
		purpose: 'Wide terkunci: Rexlox berlari ke tumpukan di kiri; lengan karet pencuri melengkung tinggi di dinding, di atas kepalanya, lalu keluar ke tumpukan.',
		keys: [[126, [-0.95, 3.0, 10.0], [-0.95, 2.05, -1.0], 55]],
	},
	{
		shot: 'SH04', id: 'SH04a', from: 252, framing: 'MEDIUM 3/4',
		purpose: 'Medium tinggi: C05 diletakkan, ember menutup, Rexlox duduk bersedekap di kiri; pencuri menyelinap di dinding kanan.',
		keys: [[252, [0.0, 2.4, 5.6], [-1.85, 0.8, -1.0], 48]],
	},
	{
		shot: 'SH04', id: 'SH04b', from: 306, framing: 'INSERT',
		purpose: 'Insert ember dari depan-kanan: jari pencuri di bibir kanan ember, ember terangkat, C05 diambil, ember turun. Tidak ada tubuh di depan.',
		keys: [[306, [-0.85, 1.35, 2.05], [-1.75, 0.3, -1.0], 42]],
	},
	{
		shot: 'SH04', id: 'SH04c', from: 350, framing: 'MEDIUM 3/4',
		purpose: 'Kembali ke medium: pencuri pura-pura tidak tahu; Rexlox mengangkat ember — kosong.',
		keys: [[350, [0.0, 2.4, 5.6], [-1.85, 0.8, -1.0], 48]],
	},
	{
		shot: 'SH05', id: 'SH05', from: 384, framing: 'MEDIUM 3/4',
		purpose: 'Satu medium: C06 di telapak (di sisi tubuh, lepas dari dada), saku terbalik, tatapan ke pencuri → lampu A (kiri) → sakelar; berjalan ke titik kerja.',
		keys: [
			[384, [-1.6, 2.45, 5.9], [-2.55, 1.55, -0.3], 48],
			[440, [-1.6, 2.45, 5.9], [-2.5, 1.55, -0.3], 48],
			[461, [-1.0, 2.5, 6.3], [-1.8, 1.6, -0.4], 48],
		],
	},
	{
		shot: 'SH06', id: 'SH06', from: 462, framing: 'WIDE',
		purpose: 'Wide terkunci: C06 di pedestal, sakelar A OFF, siluet dan kantong hilang, C06 diambil kembali, lega.',
		keys: [[462, [-0.3, 2.75, 9.8], [-0.3, 1.85, -1.0], 52]],
	},
	{
		shot: 'SH07', id: 'SH07', from: 558, framing: 'WIDE',
		purpose: 'Komposisi sama: ON, siluet dan kantong kembali, C06 disambar dari tangan kirinya; kamera sedikit mendekat setelah reaksi.',
		keys: [
			[558, [-0.3, 2.75, 9.8], [-0.3, 1.85, -1.0], 52],
			[612, [-0.3, 2.75, 9.8], [-0.3, 1.85, -1.0], 52],
			[640, [-0.55, 2.55, 7.4], [-0.55, 1.85, -0.9], 50],
		],
	},
	{
		shot: 'SH08', id: 'SH08', from: 654, framing: 'MEDIUM 3/4',
		purpose: 'Rexlox menatap lampu A lalu lampu B, mendorong kereta B ke sudut kanan-depan, mengunci roda, meraih sakelar B.',
		keys: [
			[654, [-0.2, 2.6, 8.4], [0.1, 1.7, -0.3], 48],
			[749, [1.2, 2.6, 8.8], [1.9, 1.6, 0.4], 48],
		],
	},
	{
		shot: 'SH09', id: 'SH09a', from: 750, framing: 'MEDIUM 3/4',
		purpose: 'Sakelar B ditekan (762).',
		keys: [[750, [1.2, 2.6, 8.8], [1.9, 1.6, 0.4], 48]],
	},
	{
		shot: 'SH09', id: 'SH09b', from: 774, framing: 'WIDE',
		purpose: 'Wide vertikal tinggi: dua pencuri di kiri/kanan atas, Rexlox di bawah-kanan, satu kantong di tengah atas.',
		keys: [[774, [0.0, 5.0, 10.6], [0.0, 1.95, -1.2], 53]],
	},
	{
		shot: 'SH10', id: 'SH10a', from: 858, framing: 'WIDE',
		purpose: 'Tarik-menarik: kedua wajah dan kedua ujung kantong di frame; Rexlox diam-diam mengambil ember yang sama.',
		keys: [
			[858, [0.0, 5.0, 10.6], [0.0, 1.95, -1.2], 53],
			[966, [0.0, 4.85, 10.0], [0.0, 1.95, -1.3], 53],
		],
	},
	{
		shot: 'SH10', id: 'SH10b', from: 968, framing: 'INSERT',
		purpose: 'Insert jahitan dari depan-kanan: jahitan meregang lalu sobek (1002); kepala Rexlox di kiri bawah, tidak di depan kantong.',
		keys: (f) => {
			const b = bagAt(Math.min(f, 1001));
			const look: V3 = [b.cx, b.cy, -2.37];
			return [[look[0] + 1.3, look[1] + 0.8, 3.6], look, 50];
		},
	},
	{
		shot: 'SH11', id: 'SH11', from: 1014, framing: 'MEDIUM 3/4',
		purpose: 'Payoff dari depan-kanan, tinggi: kantong sobek, enam koin jatuh ke mulut ember, wajah Rexlox tiga-perempat; ia berbalik menunjukkan isi ember lalu menuang ke saku.',
		keys: [
			[1014, [2.6, 4.0, 4.3], [-0.2, 1.6, -1.95], 46],
			[1062, [2.6, 4.0, 4.3], [-0.2, 1.6, -1.95], 46],
			[1100, [2.1, 3.4, 4.9], [-0.25, 1.45, -1.6], 46],
		],
	},
	{
		shot: 'SH12', id: 'SH12', from: 1140, framing: 'WIDE',
		purpose: 'Rexlox (kiri depan) puas, tidak melihat; dua pencuri berjabat tangan di ruang kosong di antara mereka, lalu dua tangan merayap ke C06 — pencuri dan koin tetap satu frame.',
		keys: [
			[1140, [0.0, 5.0, 10.6], [0.0, 1.95, -1.1], 53],
			[1236, [0.0, 5.0, 10.6], [0.0, 1.95, -1.1], 53],
			[1319, [0.0, 4.85, 10.1], [0.0, 1.95, -1.0], 53],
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
