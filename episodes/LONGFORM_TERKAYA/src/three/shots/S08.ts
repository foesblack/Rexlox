import type { ShotSpec } from '../shotTypes.ts';
import { ex, shotIn } from './h.ts';

/**
 * S08 — ACARA TERBESAR UNTUK TAK SEORANG PUN. Panggung emas di plaza arena telur; kejutan bangku kosong
 * ditahan sampai kamera berbalik; tiga tempat dipastikan nol; ruang pengelolaan; satu notifikasi.
 */
const s = shotIn('EGG');
const g = shotIn('GARDEN');
const v = shotIn('EVENT');
const o = shotIn('OFFICE');
export const SHOTS: ShotSpec[] = [
	s('S08-01', 0, 'WIDE', [-7.2, 4.0, 10.6], [0, 1.8, 0], 44, 'Montase: panggung emas tumbuh', 'Balok emas naik, pilar berdiri', { cam2: [-5.4, 3.4, 9.4] }),
	s('S08-02', 66, 'LOW', [3.6, 1.0, 5.2], [0, 2.6, -0.6], 42, 'Montase: gambar diri dan peti raksasa', 'Papan EVENT REXLOX menyala, peti raksasa mendarat', { cam2: [3.0, 1.0, 4.6], prop: 'peti raksasa' }),
	s('S08-03', 140, 'WIDE', [6.6, 3.0, 7.0], [0.4, 2.8, -0.4], 42, 'Montase: efek langit dan pengumuman', 'Percobaan kembang api; patung di kiri kanan', { cam2: [5.8, 2.8, 6.2] }),
	s('S08-04', 'line:NARATOR_001-4', 'MEDIUM 3/4', [1.4, 2.7, 3.6], [0, 2.5, 0.2], 32, 'Rexlox memeriksa kemegahan', 'Menata mahkota, menghitung peti; kamera tidak memperlihatkan bangku', { subject: 'REXLOX' }),
	s('S08-05', 'line:NARATOR_001+100', 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Saldo terpakai untuk acara', 'Biaya acara menanjak', { anchor: 'biaya' }),
	s('S08-06', 'line:REXLOX_001-4', 'MEDIUM 3/4', [1.6, 2.7, 3.6], [0, 2.5, 0.2], 30, 'Latihan menyapa', 'Pose pertama, dipotong sendiri', { subject: 'REXLOX' }),
	s('S08-07', 'line:REXLOX_002-6', 'LOW', [-1.6, 1.7, 3.8], [0, 2.4, 0.2], 34, 'Pose lebih megah', 'Tangan lebih tinggi, dagu lebih naik', { subject: 'REXLOX' }),
	s('S08-08', 'lineEnd:REXLOX_002', 'CLOSE', [0.8, 2.7, 3.2], [0, 2.6, 0.2], 28, 'Hitung mundur', 'Menarik napas, menatap angka', { subject: 'REXLOX', audio: '3-2-1' }),
	s('S08-09', 690, 'WIDE', [-4.2, 2.6, 6.2], [0, 2.4, -0.4], 42, 'Panggung terbuka, kembang api', 'Tirai terbuka, kembang api di belakang Rexlox', { cam2: [-3.6, 2.5, 5.6] }),
	s('S08-10', 'line:REXLOX_003+6', 'MEDIUM 3/4', [1.2, 2.7, 3.6], [0, 2.5, 0.2], 30, 'Siap mendapatkan semuanya?!', 'Dua tangan terangkat ke penonton', { subject: 'REXLOX' }),
	s('S08-11', 'lineEnd:REXLOX_003+16', 'WIDE', [3.0, 2.9, -0.9], [-4.4, 2.8, -0.6], 46, 'Kamera berbalik: bangku kosong', 'Dari kembang api berputar ke deretan bangku tanpa orang; musik pesta masih bunyi', { look2: [0.4, 0.7, 7.5], cam2: [2.4, 2.9, -0.8], hold: true, exceptions: ex('away', 'Rexlox di tepi bingkai menghadap bangku, tanpa dialog') }),
	s('S08-12', 'line:REXLOX_004-12', 'CLOSE', [0.9, 2.7, 3.0], [0, 2.6, 0.2], 28, 'Chat-nya… mati?', 'Tangan turun pelan, senyum tertinggal sebentar lalu hilang', { subject: 'REXLOX', hold: true }),
	s('S08-13', 'lineEnd:REXLOX_004+4', 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'PEMAIN PUBLIK: 0', 'Panel diperiksa: nol', { anchor: 'nol' }),
	g('S08-14', 990, 'WIDE', [-6.2, 3.0, 7.6], [0.6, 1.2, -1.0], 44, 'Game kedua: kebun kosong', 'Baling-baling berputar, tak seorang pun; Rexlox kecil di jalan', { cam2: [-5.4, 2.8, 7.0], npc: 'kosong' }),
	v('S08-15', 1044, 'WIDE', [5.6, 3.2, 9.0], [-3.0, 1.4, -1.0], 46, 'Game ketiga: jalan dan markas kosong', 'Ban berjalan bergerak sendiri; Rexlox memutar badan mencari', { cam2: [4.8, 3.0, 8.2], npc: 'kosong' }),
	o('S08-16', 1100, 'WIDE', [4.4, 2.8, 5.8], [0, 2.2, -2.4], 40, 'Ruang pengelolaan: tiga layar nol', 'Rexlox masuk, berdiri di depan tiga layar', { cam2: [3.4, 2.6, 4.8], hold: true }),
	o('S08-17', 'line:REXLOX_005-6', 'MEDIUM 3/4', [1.4, 2.1, 2.4], [0, 1.9, 0.0], 30, 'Kenapa kalian pergi?', 'Pelan, mata mencari jawaban', { subject: 'REXLOX' }),
	s('S08-18', 'lineEnd:REXLOX_005+4', 'WIDE', [-5.6, 2.6, 7.4], [0.4, 1.4, 1.2], 42, 'Peti terus turun ke arena kosong', 'Hadiah jatuh ke bangku kosong', { cam2: [-5.0, 2.4, 6.8], hold: true }),
	o('S08-19', 'line:REXLOX_006-4', 'CLOSE', [0.8, 2.0, 2.0], [0, 1.9, 0.0], 28, 'Aku sudah kasih semuanya…', 'Suara melemah, dagu turun', { subject: 'REXLOX', hold: true }),
	o('S08-20', 1374, 'INSERT', [0, 2, 3], [0, 2, 0], 30, '1 PEMAIN AKTIF', 'Satu notifikasi kecil', { anchor: 'satu', audio: 'ting' }),
	o('S08-21', 1414, 'MEDIUM 3/4', [1.8, 2.2, 3.0], [0, 1.9, 0.0], 34, 'Rexlox langsung bangkit', 'Kepala terangkat, badan berbalik ke pintu', { subject: 'REXLOX' }),
];
