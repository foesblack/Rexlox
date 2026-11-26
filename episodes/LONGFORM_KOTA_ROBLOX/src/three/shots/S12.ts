import type { ShotSpec } from '../shotTypes.ts';
import { ex, shotIn } from './h.ts';

/** S12 — PERCOBAAN YANG GAGAL. Uji jalur telur, kebun, arena acara → laporan → pembukaan pertama: nol → bunyi pemain masuk. */
const s = shotIn('EGG');
const g = shotIn('GARDEN');
const v = shotIn('EVENT');
export const SHOTS: ShotSpec[] = [
	s('S12-01', 0, 'TRACK', [2.4, 1.8, 6.2], [0.5, 1.3, 0], 34, 'Membawa telur melewati jalur baru', 'Rexlox melompat balok sambil memeluk telur', { track: 'REXLOX', fixed: true, prop: 'telur uji' }),
	s('S12-02', 62, 'MEDIUM 3/4', [2.8, 2.0, 1.2], [0.8, 1.7, -2.9], 36, 'Pintu ketiga macet', 'Mendorong, pintu tidak bergerak', { subject: 'REXLOX', contact: 'dua tangan di pintu', exceptions: ex('away', 'Rexlox menghadap pintu, tanpa dialog') }),
	s('S12-03', 102, 'MEDIUM 3/4', [2.4, 2.1, 1.0], [0.6, 1.8, -2.6], 32, 'Menulis laporan', 'Mencatat, melihat pintu lagi', { subject: 'REXLOX', prop: 'papan catatan' }),
	g('S12-04', 136, 'WIDE', [-5.2, 2.5, 4.4], [-7.0, 1.3, -2.0], 42, 'Kebun: hasil panen dan penyimpanan', 'Rexlox memanggul hasil panen ke gudang, memeriksa', { cam2: [-4.8, 2.4, 4.0], prop: 'labu' }),
	v('S12-05', 204, 'WIDE', [3.4, 2.4, 5.0], [0.6, 1.4, 0.4], 40, 'Arena acara: memeriksa pembagian hadiah', 'Membuka peti satu per satu, mencentang', { cam2: [3.0, 2.3, 4.5], prop: 'tiga peti' }),
	s('S12-06', 260, 'MEDIUM 3/4', [1.6, 2.2, 4.4], [-0.2, 1.95, 1.2], 30, 'Laporan yang fokus', 'Menunjuk ke arah pintu ketiga', { subject: 'REXLOX', gaze: 'Admin Telur' }),
	s('S12-07', 'line:ADMIN_TELUR_001-4', 'MEDIUM 3/4', [0.2, 2.2, 4.4], [2.0, 1.9, 1.2], 30, 'Sudah masuk daftar', 'Mencatat, menunjuk jalur sebelah', { subject: 'ADMIN_TELUR' }),
	s('S12-08', 'lineEnd:ADMIN_TELUR_001', 'WIDE', [3.4, 2.8, 6.2], [-1.6, 1.4, -1.4], 42, 'Mengulangi pengujian', 'Berbalik, berlari ke jalur; tak ada panel di tangannya', { cam2: [3.0, 2.7, 5.6], exceptions: ex('away', 'Rexlox berlari menjauh, tanpa dialog') }),
	s('S12-09', 548, 'WIDE', [6.4, 3.2, 8.4], [0.4, 1.5, 0.6], 42, 'Pembaruan pertama dibuka', 'Papan sederhana menggantikan panggung emas; Rexlox dan Admin menunggu', { cam2: [5.6, 3.0, 7.6], transition: 'block wipe' }),
	s('S12-10', 606, 'INSERT', [0, 2, 3], [0, 2, 0], 30, '0 PEMAIN', 'PEMAIN PUBLIK: 0', { anchor: 'nol' }),
	s('S12-11', 636, 'WIDE', [-4.8, 2.8, 7.6], [0.8, 1.5, 1.2], 40, 'Cahaya berubah, angka masih nol', 'Bayangan memanjang; keduanya masih berdiri', { cam2: [-4.4, 2.7, 7.2], hold: true }),
	s('S12-12', 'line:REXLOX_002-5', 'CLOSE', [1.0, 2.2, 4.4], [-0.2, 2.0, 1.4], 28, 'Belum ada', 'Kecewa, menahan diri', { subject: 'REXLOX' }),
	s('S12-13', 'line:ADMIN_TELUR_002-4', 'MEDIUM 3/4', [0.4, 2.2, 4.4], [2.0, 1.9, 1.2], 30, 'Kita tetap periksa', 'Tenang, menepuk papan catatan', { subject: 'ADMIN_TELUR' }),
	s('S12-14', 'lineEnd:ADMIN_TELUR_002+4', 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Inventaris hampir kosong', 'Tempat sepatu emas kosong; lalu ditutup', { anchor: 'inv' }),
	s('S12-15', 'line:REXLOX_003-8', 'MEDIUM 3/4', [1.4, 2.2, 4.4], [-0.2, 1.95, 1.4], 30, 'Aku coba dari awal lagi', 'Mengumpulkan semangat, bahu naik', { subject: 'REXLOX' }),
	s('S12-16', 'lineEnd:REXLOX_003', 'WIDE', [2.6, 2.4, 5.4], [-2.4, 1.4, 0.2], 42, 'Kembali berlari; bunyi pemain masuk', 'Lari ke jalur, berhenti, menoleh', { cam2: [2.2, 2.3, 4.8], audio: 'ting pemain masuk', exceptions: ex('away', 'Rexlox berlari menjauh lalu berhenti, tanpa dialog') }),
	s('S12-17', 1032, 'CLOSE', [-1.4, 2.2, 3.4], [-2.8, 2.0, 0.2], 30, 'Berhenti', 'Mata membesar, menoleh ke pintu masuk', { subject: 'REXLOX' }),
];
