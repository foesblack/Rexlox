import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/** S09 — PEMAIN TERAKHIR. Jalur z = −3: MULAI (−8) → 3 balok (palang berayun di balok 2) → pintu 3 → balok 4 → sarang hadiah (6.9). */
const s = shotIn('EGG');
export const SHOTS: ShotSpec[] = [
	s('S09-01', 0, 'WIDE', [-3.6, 2.6, 5.2], [-3.4, 1.3, -3], 46, 'Tujuan dan rute: balok, palang, hadiah di ujung', 'Pemain Terakhir melompat, dihantam palang, jatuh', { cam2: [-3.2, 2.5, 4.6], hold: true, npc: 'server kosong', contact: 'palang mengenai badan @47' }),
	s('S09-02', 76, 'TRACK', [2.6, 1.9, 6.4], [0.6, 1.3, 0], 34, 'Percobaan kedua', 'Menunggu ayunan, lompat saat palang di ujung', { track: 'PEMAIN_TERAKHIR', fixed: true }),
	s('S09-03', 150, 'WIDE', [4.8, 2.6, 4.4], [1.2, 1.5, -2.4], 42, 'Hampir sampai; Rexlox muncul', 'Rexlox datang dari plaza, Pemain mengamati dari balok 3', { cam2: [4.4, 2.5, 4.0] }),
	s('S09-04', 'line:REXLOX_001-3', 'MEDIUM 3/4', [1.6, 2.2, 3.8], [0.9, 1.95, -0.6], 30, 'Masih ada kamu', 'Lega, mendekat', { subject: 'REXLOX', gaze: 'Pemain Terakhir' }),
	s('S09-05', 'line:PEMAIN_TERAKHIR_001-4', 'MEDIUM 3/4', [3.2, 2.1, 0.8], [2.6, 1.9, -2.9], 32, 'Sebentar. Sedikit lagi.', 'Tatapan tetap pada balok terakhir', { subject: 'PEMAIN_TERAKHIR', gaze: 'balok 4 dan hadiah', exceptions: ex('listener', 'Rexlox baru selesai melangkah dan sedang berpaling', 310, 326) }),
	s('S09-06', 'line:REXLOX_002-3', 'TWO-SHOT', [3.2, 2.5, 4.4], [2.6, 1.8, -1.6], 38, 'Nggak perlu capek-capek', 'Di belakang pemain bersiap melompat, Rexlox membuka panel', { subject: 'REXLOX' }),
	s('S09-07', 'lineEnd:REXLOX_002-18', 'MEDIUM 3/4', [0.6, 2.1, 2.2], [1.8, 1.7, -0.6], 34, 'Nih! (wajah, tangan, tombol)', 'Menekan tombol hadiah', { subject: 'REXLOX', contact: 'tangan kanan menekan tombol' }),
	s('S09-08', 'lineEnd:REXLOX_002+4', 'WIDE', [8.6, 2.6, 1.6], [4.2, 1.5, -2.8], 40, 'Hadiah masuk; ia berhenti tepat sebelum tujuan', 'Telur-telur muncul di sekelilingnya; badan yang siap melompat berhenti', { cam2: [8.2, 2.5, 1.2] }),
	s('S09-09', 462, 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Seluruh koleksi terisi', 'Kisi penuh sekaligus', { anchor: 'koleksi' }),
	s('S09-10', 'line:PEMAIN_TERAKHIR_002-6', 'CLOSE', [4.6, 2.6, 0.6], [4.0, 2.5, -3], 28, 'Kecewa, pelan', 'Menatap hadiah, lalu tangannya sendiri', { subject: 'PEMAIN_TERAKHIR', hold: true }),
	s('S09-11', 'line:REXLOX_003-4', 'MEDIUM 3/4', [1.0, 2.2, 3.4], [1.8, 1.95, -0.6], 30, 'Tapi sekarang kamu punya semuanya', 'Bingung, tangan terbuka', { subject: 'REXLOX' }),
	s('S09-12', 'line:PEMAIN_TERAKHIR_003-4', 'CLOSE', [4.8, 2.6, 0.8], [4.0, 2.5, -3], 28, 'Iya. Jadi sudah selesai.', 'Datar, bahu turun', { subject: 'PEMAIN_TERAKHIR' }),
	s('S09-13', 'lineEnd:PEMAIN_TERAKHIR_003', 'WIDE', [6.0, 2.8, 5.0], [2.8, 1.5, -2.4], 42, 'Pemain keluar', 'Memudar oleh teleportasi; Rexlox mengulurkan tangan terlambat', { cam2: [5.6, 2.7, 4.6] }),
	s('S09-14', 838, 'INSERT', [0, 2, 3], [0, 2, 0], 30, '1 → 0', 'PEMAIN PUBLIK berubah nol', { anchor: 'nol' }),
	s('S09-15', 874, 'WIDE', [7.6, 2.4, 1.4], [4.2, 1.5, -1.6], 40, 'Hening panjang di depan hadiah', 'Rexlox berdiri di depan telur yang tidak jadi diambil; menutup panel', { cam2: [7.2, 2.3, 1.0], hold: true }),
	s('S09-16', 934, 'WIDE', [-4.6, 2.6, 4.6], [-4.8, 1.4, -3], 44, 'Rexlox di garis MULAI; gagal sekali', 'Melompat, dihantam palang, jatuh', { cam2: [-4.2, 2.5, 4.2], contact: 'palang mengenai badan', hold: true }),
	s('S09-17', 1006, 'TRACK', [2.4, 1.8, 6.0], [0.6, 1.2, 0], 34, 'Mencoba lagi', 'Mengamati ayunan, melompat tepat', { track: 'REXLOX', fixed: true }),
	s('S09-18', 1062, 'WIDE', [-3.6, 2.5, -0.6], [5.2, 1.4, -3], 40, 'Melihat hadiah di ujung', 'Dari belakang bahunya: hadiah yang tadi diincar pemain', { exceptions: [...ex('away', 'sudut pandang Rexlox ke hadiah, tanpa dialog'), ...ex('clearance', 'kamera di antara tiang palang')] }),
	s('S09-19', 'line:REXLOX_004-8', 'CLOSE', [0.6, 2.6, 0.4], [-0.4, 2.4, -3], 28, 'Aku bahkan nggak membiarkan dia menang', 'Sadar untuk pertama kali; mata turun', { subject: 'REXLOX', hold: true }),
	s('S09-20', 'lineEnd:REXLOX_004', 'WIDE', [3.6, 3.0, 6.2], [0.4, 1.4, -2.6], 44, 'Sendiri di jalur', 'Rexlox kecil di balok, hadiah jauh di ujung', { cam2: [4.2, 3.3, 7.2], hold: true, exceptions: off('wide penutup') }),
];
