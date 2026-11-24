import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/** S02 — SATU MILIAR? BUNGKUS. Toko: etalase sepatu kiri (−3, −2), kasir kanan-belakang, pintu di dinding kanan. */
const s = shotIn('SHOP');
export const SHOTS: ShotSpec[] = [
	s('S02-01', 0, 'INSERT', [-5.6, 2.0, -0.9], [-3.0, 1.45, -2.0], 26, 'Kilau emas menjadi sepatu emas di etalase', 'Sepatu berputar pelan di balik kaca', { cam2: [-5.0, 1.85, -1.1], transition: 'kilau dari S01', exceptions: off('insert produk: sapaan Penjual mulai off-screen') }),
	s('S02-02', 46, 'MEDIUM 3/4', [0.4, 2.3, 2.6], [-0.6, 1.95, -1.6], 32, 'Penjual menawarkan dengan percaya diri', 'Tangan terbuka ke etalase', { subject: 'PENJUAL', gaze: 'Rexlox', listener: 'Rexlox menempel di kaca' }),
	s('S02-03', 112, 'MEDIUM 3/4', [-3.9, 2.0, -4.0], [-3.0, 1.9, 0.0], 34, 'Rexlox menempelkan wajah ke kaca (dari balik etalase)', 'Badan condong, mata mengikuti sepatu', { subject: 'REXLOX', exceptions: [...off('reaksi pendengar: suara Penjual off-screen'), ...ex('clearance', 'kamera di antara rak dan etalase')] }),
	s('S02-04', 'line:REXLOX_001-4', 'MEDIUM 3/4', [-0.8, 2.2, 2.6], [-3.0, 1.95, 0.0], 30, 'Harganya?', 'Rexlox menoleh ke Penjual lebih dulu dengan mata', { subject: 'REXLOX', gaze: 'Penjual' }),
	s('S02-05', 204, 'INSERT', [0.9, 2.0, 1.9], [0.75, 1.75, -1.1], 30, 'Papan harga dibalik', 'Papan berputar: 1.000.000.000 ROBUX', { prop: 'papan harga', ui: undefined, exceptions: off('insert papan: ekor kata "Harganya?" off-screen') }),
	s('S02-06', 'line:REXLOX_002-2', 'CLOSE', [-1.2, 2.2, 2.2], [-3.0, 1.95, 0.0], 28, 'Bungkus.', 'Wajah datar, alis satu naik', { subject: 'REXLOX' }),
	s('S02-07', 'lineEnd:REXLOX_002', 'MEDIUM 3/4', [-0.2, 2.2, 2.7], [-0.6, 1.9, -1.6], 32, 'Penjual memastikan', 'Papan hampir jatuh, tangan menahan, mata membesar', { subject: 'PENJUAL', gaze: 'Rexlox' }),
	s('S02-08', 'lineEnd:PENJUAL_002-4', 'INSERT', [-2.2, 2.2, 2.0], [-3.0, 2.0, 0.0], 30, 'Saldo', 'SALDO ROBUX: angka masih sangat panjang', { anchor: 'saldo', exceptions: off('insert saldo: ekor kalimat Penjual off-screen') }),
	s('S02-09', 'line:REXLOX_003-3', 'TWO-SHOT', [-1.6, 2.4, 4.2], [-1.8, 1.8, -0.8], 34, 'Ejekan santai', 'Rexlox mengangkat bahu, Penjual diam', { subject: ['REXLOX', 'PENJUAL'] }),
	s('S02-10', 'line:PEMAIN_A_001-5', 'MEDIUM 3/4', [4.4, 2.2, 2.4], [6.3, 1.9, 0.9], 32, 'Pemain di pintu berhenti', 'Pemain A menunjuk etalase yang kosong', { subject: 'PEMAIN_A', gaze: 'sepatu' }),
	s('S02-11', 'lineEnd:PEMAIN_A_001', 'INSERT', [-1.5, 0.7, 1.9], [-2.9, 0.35, 0.2], 34, 'Sepatu emas di kaki', 'Rexlox melangkah: cahaya emas di lantai', { cam2: [-0.4, 0.6, 2.4], look2: [-2.0, 0.3, 0.6], contact: 'telapak menapak', audio: 'langkah emas' }),
	s('S02-12', 584, 'MEDIUM 3/4', [1.6, 2.1, 3.4], [-1.0, 1.7, 1.0], 36, 'Langkah sengaja lambat', 'Dada naik, dagu naik, langkah pendek', { subject: 'REXLOX', listener: 'Pemain A mengikuti dengan mata' }),
	s('S02-13', 'line:REXLOX_004+50', 'TWO-SHOT', [3.4, 2.4, 5.4], [2.8, 1.7, 1.0], 38, 'Yang punya siapa', 'Rexlox pamer; Pemain A menatap sepatu', { subject: ['REXLOX', 'PEMAIN_A'] }),
	s('S02-14', 'line:NARATOR_001-5', 'WIDE', [-1.4, 3.2, 6.4], [0.6, 1.6, -1.4], 40, 'Montase 1: mahkota', 'Rexlox di kasir; mahkota naik ke kepala; Penjual menyerahkan', { cam2: [-0.6, 2.8, 5.2], npc: 'Penjual di balik kasir' }),
	s('S02-15', 870, 'WIDE', [0.6, 2.4, 6.6], [3.4, 1.4, 2.0], 38, 'Montase 2: kendaraan mewah', 'Rexlox mengelilingi mobil, menepuk kapnya', { cam2: [1.4, 2.2, 6.2], prop: 'mobil emas', exceptions: ex('away', 'montase: Rexlox mengelilingi mobil, tanpa dialog') }),
	s('S02-16', 966, 'WIDE', [-4.6, 2.6, 6.2], [-0.2, 1.1, 1.6], 38, 'Montase 3: troli penuh', 'Penjual mendorong troli yang makin penuh', { cam2: [-3.4, 2.4, 5.8], prop: 'troli' }),
	s('S02-17', 1098, 'WIDE', [4.8, 2.4, 6.0], [0.2, 1.2, 1.4], 40, 'Montase 4: troli kedua', 'Troli tambahan datang; Rexlox berjalan di depan', { cam2: [4.0, 2.3, 5.2], prop: 'dua troli' }),
	s('S02-18', 'line:PENJUAL_003-6', 'MEDIUM 3/4', [2.6, 2.2, 4.2], [2.2, 1.9, 0.8], 32, 'Yang ini juga?', 'Penjual mengangkat kotak', { subject: 'PENJUAL', gaze: 'Rexlox' }),
	s('S02-19', 'line:REXLOX_005-4', 'CLOSE', [-0.2, 2.2, 4.2], [-0.8, 2.0, 1.2], 28, 'Semuanya.', 'Tanpa melihat; tangan melambai sekali', { subject: 'REXLOX' }),
	s('S02-20', 'line:PEMAIN_B_001-4', 'MEDIUM 3/4', [-2.0, 2.2, 4.8], [-3.2, 1.9, 1.6], 30, 'Komentar iseng', 'Pemain B mengamati belanjaan', { subject: 'PEMAIN_B', gaze: 'troli lalu Rexlox' }),
	s('S02-21', 'line:REXLOX_006-4', 'CLOSE', [0.6, 2.2, 3.8], [-0.8, 2.0, 1.2], 28, 'Menunggu pujian', 'Dagu naik, tersenyum miring', { subject: 'REXLOX', gaze: 'Pemain B' }),
	s('S02-22', 'line:PEMAIN_B_002-4', 'TWO-SHOT', [-1.4, 2.4, 5.6], [-2.0, 1.8, 1.4], 34, 'Game punya orang lain', 'Pemain B santai; senyum Rexlox hilang', { subject: ['PEMAIN_B', 'REXLOX'] }),
	s('S02-23', 'lineEnd:PEMAIN_B_002-14', 'WIDE', [1.6, 2.6, 4.8], [6.2, 2.0, -1.2], 40, 'Pintu keluar dan pilihan game yang melayang', 'Rexlox berhenti, menoleh ke pintu', { exceptions: off('arah pandang: ekor kalimat Pemain B off-screen'), cam2: [2.4, 2.5, 4.2] }),
	s('S02-24', 'line:REXLOX_007+6', 'MEDIUM 3/4', [1.4, 2.3, 3.6], [-0.8, 1.95, 1.2], 30, 'Gamenya sekalian', 'Mata menyempit, senyum ide', { subject: 'REXLOX', gaze: 'pilihan game', cam2: [0.9, 2.2, 3.0] }),
];
