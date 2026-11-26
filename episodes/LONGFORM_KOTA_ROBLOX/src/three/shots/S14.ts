import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/** S14 — RAMAI LAGI. Tiga game pulih bertahap lewat beberapa pembaruan; Rexlox di samping admin, bukan di takhta. */
const s = shotIn('EGG');
const g = shotIn('GARDEN');
const v = shotIn('EVENT');
const o = shotIn('OFFICE');
export const SHOTS: ShotSpec[] = [
	s('S14-01', 0, 'WIDE', [-5.8, 2.9, 8.2], [0.4, 1.4, 0.6], 42, 'Steal An Egg: kelompok kecil', 'Memperlihatkan koleksi lama, memburu tujuan baru', { cam2: [-5.0, 2.7, 7.4], npc: 'enam warga, kegiatan berbeda' }),
	s('S14-02', 62, 'WIDE', [3.6, 2.4, 4.0], [-2.6, 1.4, -2.4], 42, 'Tantangan dipakai bergantian', 'Satu mencoba, dua menyemangati', { cam2: [3.2, 2.3, 3.6] }),
	o('S14-03', 108, 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Dasbor naik sedikit', 'PEMAIN PUBLIK 3 → 240', { anchor: 'd1' }),
	g('S14-04', 136, 'WIDE', [0.6, 2.8, 6.4], [5.0, 1.5, -3.4], 42, 'Grow a Garden: area baru dibuka setelah diuji', 'Gerbang terbuka, pemain masuk menanam', { cam2: [1.4, 2.6, 5.6], npc: 'menanam dan memeriksa hasil' }),
	g('S14-05', 190, 'WIDE', [8.4, 2.4, -0.6], [5.2, 1.0, -6.4], 42, 'Bereksperimen dengan kebun', 'Tanaman baru tumbuh, pemain kembali memeriksa', { cam2: [7.8, 2.2, -1.2] }),
	v('S14-06', 240, 'WIDE', [5.4, 3.2, 8.6], [0, 1.6, -0.6], 42, 'Steal a Brainrot: acara dijalankan tim yang siap', 'Admin Acara memimpin, hadiah sesuai aturan', { cam2: [4.6, 3.0, 7.8], npc: 'menonton lalu tetap bermain' }),
	v('S14-07', 296, 'WIDE', [-6.8, 2.8, 5.6], [-12, 1.4, -1.4], 44, 'Bertahan setelah acara', 'Pemain kembali ke markas, berdagang', { cam2: [-7.2, 2.7, 5.0] }),
	o('S14-08', 344, 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Dasbor bertambah bertahap', 'Grafik naik bertangga', { anchor: 'd2' }),
	o('S14-09', 374, 'WIDE', [4.4, 2.8, 6.2], [0, 1.8, -0.8], 40, 'Ruang tim: Rexlox di samping admin', 'Kursi emas sudah tak ada', { cam2: [3.8, 2.6, 5.6], exceptions: off('wide ruang: awal kalimat Admin Acara', 'line:ADMIN_ACARA_001', 'line:ADMIN_ACARA_001+12') }),
	o('S14-10', 'line:ADMIN_ACARA_001+12', 'MEDIUM 3/4', [0.8, 2.2, 3.6], [2.3, 1.9, 0.0], 30, 'Server tambahan dibuka', 'Lega, bahu turun', { subject: 'ADMIN_ACARA' }),
	o('S14-11', 'line:ADMIN_KEBUN_001-4', 'MEDIUM 3/4', [3.4, 2.2, 3.8], [4.7, 1.9, 0.5], 30, 'Masih ada laporan', 'Senang sambil terus mencatat', { subject: 'ADMIN_KEBUN', prop: 'papan catatan' }),
	o('S14-12', 'lineEnd:ADMIN_KEBUN_001', 'MEDIUM 3/4', [-0.8, 2.2, 3.8], [-2.5, 1.95, 0.6], 30, 'Hampir bicara, lalu hanya tersenyum', 'Menarik napas, mulut tetap tertutup, senyum', { subject: 'REXLOX', hold: true, gaze: 'layar kerumunan' }),
	o('S14-13', 'line:ADMIN_TELUR_001-5', 'MEDIUM 3/4', [-1.2, 2.2, 3.6], [-0.1, 1.9, 0.0], 30, 'Kamu mau masuk?', 'Menoleh ke Rexlox', { subject: 'ADMIN_TELUR', gaze: 'Rexlox' }),
	o('S14-14', 'line:REXLOX_001-4', 'CLOSE', [-1.2, 2.2, 3.6], [-2.5, 2.0, 0.6], 28, 'Boleh?', 'Antusias seperti pemain biasa', { subject: 'REXLOX' }),
	o('S14-15', 'line:ADMIN_TELUR_002-4', 'TWO-SHOT', [-1.0, 2.4, 5.0], [-1.0, 1.8, 0.3], 34, 'Nggak perlu beli gamenya buat main', 'Tersenyum; Rexlox tertawa kecil', { subject: ['ADMIN_TELUR', 'REXLOX'] }),
	o('S14-16', 'lineEnd:ADMIN_TELUR_002+2', 'WIDE', [3.0, 2.5, 5.6], [-1.6, 1.6, 0.4], 40, 'Berangkat main', 'Rexlox berlari kecil ke pad', { cam2: [2.4, 2.4, 5.0], exceptions: ex('away', 'Rexlox berlari ke pad, tanpa dialog') }),
];
