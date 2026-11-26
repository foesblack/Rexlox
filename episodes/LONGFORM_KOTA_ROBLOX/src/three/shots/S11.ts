import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/** S11 — HARGA YANG BENAR-BENAR DIBAYAR. Ruang pengelolaan siang → penjualan koleksi → toko awal (lebih sederhana). */
const o = shotIn('OFFICE');
const s = shotIn('SHOP');
export const SHOTS: ShotSpec[] = [
	o('S11-01', 0, 'WIDE', [4.6, 2.9, 6.4], [-0.4, 1.7, 0.2], 42, 'Para admin meninjau kerusakan', 'Daftar pekerjaan panjang terbuka', { cam2: [3.8, 2.7, 5.6] }),
	o('S11-02', 'line:ADMIN_KEBUN_001-4', 'MEDIUM 3/4', [0.2, 2.2, 4.0], [-1.6, 1.9, 0.4], 30, 'Koleksi jangan dihapus', 'Menunjuk daftar', { subject: 'ADMIN_KEBUN', gaze: 'daftar lalu Rexlox' }),
	o('S11-03', 'line:ADMIN_KEBUN_001+86', 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Daftar pekerjaan', 'Perkembangan, hadiah, konten, pengujian, penyimpanan', { anchor: 'daftar', exceptions: off('insert daftar: Admin Kebun off-screen') }),
	o('S11-04', 'line:ADMIN_KEBUN_001+146', 'TWO-SHOT', [0.8, 2.5, 5.4], [0.6, 1.8, 0.6], 36, 'Sesuatu untuk dikejar', 'Rexlox mendengarkan sampai selesai', { subject: ['ADMIN_KEBUN', 'REXLOX'] }),
	o('S11-05', 'line:ADMIN_ACARA_001-4', 'MEDIUM 3/4', [-0.4, 2.2, 3.8], [0.9, 1.9, -0.2], 30, 'Satu game dulu', 'Menunjuk jadwal', { subject: 'ADMIN_ACARA' }),
	o('S11-06', 'line:ADMIN_ACARA_001+84', 'MEDIUM 3/4', [0.8, 2.2, 4.2], [2.7, 1.95, 0.9], 32, 'Rexlox mengangguk', 'Mencatat, tidak memotong', { subject: 'REXLOX', exceptions: off('reaksi pendengar: Admin Acara off-screen') }),
	o('S11-07', 'lineEnd:ADMIN_ACARA_001', 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Sisa dana dipakai', 'Bilah anggaran pemulihan naik sebagian', { anchor: 'dana' }),
	o('S11-08', 500, 'WIDE', [-1.8, 2.6, 6.4], [-3.4, 1.1, 1.4], 40, 'Koleksi pribadi dijual', 'Mobil, mahkota, aksesori hilang satu per satu', { cam2: [-2.0, 2.5, 6.0], prop: 'mobil, mahkota, kotak aksesori' }),
	o('S11-09', 596, 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Belum cukup', 'Anggaran 71 %: masih kurang', { anchor: 'kurang' }),
	s('S11-10', 652, 'WIDE', [5.6, 2.8, 5.0], [1.8, 1.6, -0.8], 40, 'Kembali ke toko awal', 'Lampu lebih redup, etalase kosong; Rexlox berjalan ke kasir', { cam2: [4.8, 2.6, 4.4], transition: 'block wipe', exceptions: ex('away', 'Rexlox berjalan menjauh ke kasir, tanpa dialog') }),
	s('S11-11', 'line:PENJUAL_001-5', 'MEDIUM 3/4', [1.2, 2.2, 1.6], [2.5, 1.95, -2.9], 30, 'Mau lihat koleksi baru?', 'Penjual mengenali, ramah', { subject: 'PENJUAL' }),
	s('S11-12', 'lineEnd:PENJUAL_001-6', 'INSERT', [0.8, 1.9, 0.4], [1.7, 1.2, -1.5], 32, 'Sepatu emas di meja', 'Dua tangan menaruh sepatu di kasir', { contact: 'sepatu menyentuh meja', exceptions: off('ekor kalimat Penjual') }),
	s('S11-13', 'line:REXLOX_001+12', 'MEDIUM 3/4', [3.4, 2.2, -3.9], [1.6, 1.95, -0.6], 32, 'Aku mau jual ini', 'Berat, tetapi pasti', { subject: 'REXLOX' }),
	s('S11-14', 'lineEnd:REXLOX_001', 'TWO-SHOT', [4.8, 2.5, 1.4], [2.1, 1.8, -1.8], 36, 'Penjual memeriksa', 'Mengangkat satu sepatu, menimbang', { subject: ['PENJUAL', 'REXLOX'], hold: true, exceptions: ex('away', 'Rexlox menghadap kasir, tanpa dialog') }),
	s('S11-15', 'line:PENJUAL_002-6', 'MEDIUM 3/4', [1.2, 2.2, 1.6], [2.5, 1.95, -2.9], 30, 'Nggak seharga dulu', 'Penjual menyesal, papan harga baru', { subject: 'PENJUAL' }),
	s('S11-16', 'lineEnd:PENJUAL_002', 'INSERT', [2.7, 2.0, -0.5], [1.75, 1.22, -1.5], 30, 'Pantulan di sepatu emas', 'Harga tawaran 210.000.000; tangan mendekat', { cam2: [2.4, 1.8, -0.8], hold: true }),
	s('S11-17', 1028, 'MEDIUM 3/4', [3.4, 2.1, -3.8], [1.6, 1.8, -0.6], 32, 'Tangan berhenti', 'Hampir menyentuh, berhenti, ditarik', { subject: 'REXLOX', hold: true, contact: 'tidak jadi menyentuh' }),
	s('S11-18', 'line:REXLOX_002-4', 'MEDIUM 3/4', [3.4, 2.2, -3.9], [1.6, 1.95, -0.6], 34, 'Cukup. Lanjutkan.', 'Menerima, napas keluar', { subject: 'REXLOX' }),
	s('S11-19', 'lineEnd:REXLOX_002', 'INSERT', [4.4, 0.8, 2.6], [3.4, 0.35, 0.6], 36, 'Sepatu biasa melangkah keluar', 'Langkah putih ke arah pintu', { cam2: [5.6, 0.8, 2.6], look2: [5.2, 0.35, 0.6], audio: 'langkah biasa' }),
	s('S11-20', 1214, 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Dana dikirim', 'TAHAP BERIKUTNYA: TERKIRIM', { anchor: 'kirim' }),
];
