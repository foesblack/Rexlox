import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/**
 * S11 — TIGA SAKELAR. Cross-cut A merah (−8; −8), B biru (9,4; −10), C hijau (−3; 2; −8,4) dan pintu pusat
 * (2; −11). Penahan berdiri di sisi depan tuas menghadap −Z, jadi kamera wajah diletakkan di balik tuas.
 */
const r = shotIn('ROUTES');
export const SHOTS: ShotSpec[] = [
	r('S11-01', 0, 'HIGH', [0, 9.2, 12.4], [0, 0.4, -5.0], 44, 'Tiga penahan menuju tiga sakelar', 'Petugas menyeberang jembatan A; pengemudi di jalan servis; Rexlox dan pemain kecil ke tangga hijau', { exceptions: ex('away', 'wide tinggi: rute adalah subjek') }),
	r('S11-02', 96, 'MEDIUM 3/4', [-8.0, 2.2, -10.7], [-8.7, 1.6, -6.7], 34, 'Sakelar A ditarik dan ditahan', 'Tangan meraih gagang → tarik → lampu merah menyala; tangan tetap di gagang', { subject: 'PETUGAS_JALAN', contact: 'tangan kanan ↔ gagang A (f124, tetap)', ui: 'lampu A', exceptions: off('aksi sebelum kalimat', 96, 'line:PETUGAS_JALAN_001') }),
	r('S11-03', 'lineEnd:PETUGAS_JALAN_001+8', 'INSERT', [-4.2, 2.6, -8.6], [-1.6, 0.6, -10.7], 34, 'Kabel merah menyala menuju pintu', 'Cahaya merambat di kabel; lampu A di atas pintu', { exceptions: off('insert kabel') }),
	r('S11-04', 236, 'MEDIUM 3/4', [9.2, 2.2, -12.0], [8.66, 1.6, -8.7], 34, 'Sakelar B ditarik dan ditahan', 'Pengemudi menarik, lampu biru, tangan tetap', { subject: 'PENGEMUDI_BUS', contact: 'tangan kanan ↔ gagang B (f284, tetap)', ui: 'lampu B', exceptions: off('aksi sebelum kalimat', 236, 'line:PENGEMUDI_BUS_001') }),
	r('S11-05', 'lineEnd:PENGEMUDI_BUS_001+6', 'INSERT', [2.0, 4.4, -6.4], [2.0, 5.2, -10.7], 30, 'Pintu: dua lampu menyala', 'Lampu A merah, B biru; C masih gelap', { ui: 'lampu A + B', exceptions: off('insert lampu') }),
	r('S11-06', 380, 'TWO-SHOT', [-0.4, 2.2, -4.2], [-2.6, 1.5, -1.0], 36, 'Menunggu irama tangga hijau', 'Pemain kecil menghitung; Rexlox mengangguk mengikuti', { subject: ['PEMAIN_KECIL', 'REXLOX'], gaze: 'anak tangga', hold: true, exceptions: off('menunggu sebelum kalimat', 380, 'line:PEMAIN_KECIL_001') }),
	r('S11-07', 'line:PEMAIN_KECIL_002+30', 'WIDE', [1.4, 2.8, -3.6], [-3.0, 1.4, -4.6], 38, 'Naik mengikuti pola', 'Pemain kecil melangkah saat anak tangga sejajar; Rexlox di belakangnya dua langkah lalu turun', { exceptions: off('aksi tanpa dialog') }),
	r('S11-08', 706, 'MEDIUM 3/4', [-3.0, 3.9, -10.6], [-3.6, 3.4, -7.4], 34, 'Sakelar C: Tiga!', 'Pemain kecil menarik tuas hijau dan bertahan', { subject: 'PEMAIN_KECIL', contact: 'tangan kanan ↔ gagang C (f732, tetap)', ui: 'lampu C' }),
	r('S11-09', 760, 'WIDE', [2.0, 3.6, -1.2], [2.0, 2.6, -11], 38, 'Pintu pusat terbuka', 'Tiga lampu menyala; daun pintu bergeser', { ui: 'PINTU TERBUKA', exceptions: off('penjaga mulai bicara off-screen') }),
	r('S11-10', 'line:PENJAGA_001+48', 'MEDIUM 3/4', [1.4, 2.4, 7.8], [0.4, 2.0, 4.6], 30, 'Semua tetap di posisi', 'Penjaga berbicara lewat radio', { subject: 'PENJAGA' }),
	r('S11-11', 'line:PENJAGA_001+100', 'MEDIUM 3/4', [2.6, 2.4, -8.6], [2.0, 2.0, -4.2], 34, 'Rexlox, jalurmu sudah siap', 'Rexlox di tepi celah; dudukan di tengah celah naik-turun', { subject: 'REXLOX', exceptions: off('penjaga off-screen; reaksi Rexlox') }),
	r('S11-12', 'lineEnd:PENJAGA_001+20', 'HIGH', [0, 9.0, 4.0], [0, 0.8, -7.0], 44, 'Tiga tangan tetap di tuas; celah terakhir', 'Wide tinggi: A, B, C bertahan; Rexlox di tepi celah', { exceptions: ex('away', 'wide tinggi penutup') }),
];
