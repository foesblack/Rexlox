import type { ShotSpec } from '../shotTypes.ts';
import { off, shotIn } from './h.ts';

/**
 * S07 — KESEMPATAN SEMUA ORANG. Meja + panel S04 (≈ −1; −2,3; panel menghadap +Z), penjaga di sisi depan
 * meja (0,1; −1,3), Rexlox (1,6; −0,6), menara kanan-belakang terus turun (kegagalan di platform jauh).
 */
const p = shotIn('PLAZA');
export const SHOTS: ShotSpec[] = [
	p('S07-01', 0, 'WIDE', [5.4, 3.6, 10.2], [1.6, 3.2, -3.8], 42, 'Menara terus turun; platform jauh di langit', 'Rexlox menatap menara; satu sosok jauh jatuh, angka turun', { npc: 'warga menatap menara', exceptions: off('wide pembuka', 0, 'line:REXLOX_001') }),
	p('S07-02', 'line:REXLOX_001-4', 'MEDIUM 3/4', [-0.6, 2.3, 2.4], [1.6, 2.0, -0.6], 30, 'Bersama?', 'Rexlox menoleh dari menara ke penjaga', { subject: 'REXLOX', gaze: 'menara → penjaga' }),
	p('S07-03', 'line:PENJAGA_001-4', 'MEDIUM 3/4', [2.4, 2.4, 2.0], [0.1, 2.1, -1.3], 30, 'Satu persediaan untuk seluruh penduduk', 'Penjaga menunjuk panel', { subject: 'PENJAGA', gaze: 'panel → Rexlox' }),
	p('S07-04', 'line:REXLOX_002-4', 'MEDIUM 3/4', [-0.6, 2.3, 2.4], [1.6, 2.0, -0.6], 30, 'Kalau angkanya habis?', 'Rexlox menunjuk menara di belakang', { subject: 'REXLOX' }),
	p('S07-05', 'line:PENJAGA_002-4', 'MEDIUM 3/4', [2.4, 2.4, 2.0], [0.1, 2.1, -1.3], 30, 'Ruang tunggu sampai kota dipulihkan', 'Penjaga menjelaskan dengan satu tangan', { subject: 'PENJAGA' }),
	p('S07-06', 'line:PENJAGA_002+90', 'INSERT', [-1.0, 2.4, 1.2], [-1.0, 2.4, -2.9], 30, 'Panel: HABIS → TUNGGU DI RUANG TUNGGU', 'Angka persediaan turun di panel', { anchor: 'panel', ui: 'PERSEDIAAN + catatan ruang tunggu', exceptions: off('insert panel: penjaga off-screen') }),
	p('S07-07', 'line:REXLOX_003-4', 'CLOSE', [-0.2, 2.2, 1.6], [1.6, 2.05, -0.6], 28, 'Pulihkan sekarang!', 'Dua lengan terbuka mendesak', { subject: 'REXLOX' }),
	p('S07-08', 'line:PENJAGA_003-4', 'TWO-SHOT', [3.4, 2.6, 4.8], [0.6, 2.0, -1.2], 36, 'Pengaman tersebar di jalur pusat kota', 'Penjaga menunjuk jalur kiri, tengah, kanan; mata Rexlox mengikuti', { subject: ['PENJAGA', 'REXLOX'], gaze: 'jalur A → pusat → B' }),
	p('S07-09', 'line:PENJAGA_003+100', 'INSERT', [-1.0, 2.4, 1.2], [-1.0, 2.4, -2.9], 30, 'Diagram tiga jalur di panel dunia', 'A merah, B biru, C hijau; TAHAN TIGA SAKELAR', { anchor: 'panel', ui: 'JALUR A/B/C + TAHAN TIGA SAKELAR', exceptions: off('insert panel singkat') }),
	p('S07-10', 'line:REXLOX_004-4', 'MEDIUM 3/4', [3.0, 2.3, 2.4], [1.6, 2.0, -0.6], 30, 'Aku ke sana.', 'Rexlox berbalik hendak pergi tanpa rencana', { subject: 'REXLOX' }),
	p('S07-11', 'line:PENJAGA_004-4', 'MEDIUM 3/4', [2.4, 2.4, 2.0], [0.1, 2.1, -1.3], 30, 'Kita perlu rencana—', 'Penjaga mengangkat tangan menahan; terpotong', { subject: 'PENJAGA' }),
	p('S07-12', 'line:PENGEMUDI_BUS_001-6', 'INSERT', [-1.0, 2.4, 1.2], [-1.0, 2.4, -2.9], 30, 'Panggilan darurat: bus tersangkut', 'Kartu PANGGILAN MASUK — BUS KOTA 12; suara pengemudi lewat panggilan', { anchor: 'panel', ui: 'PANGGILAN MASUK / DARURAT', exceptions: off('pengemudi hanya suara lewat panggilan panel') }),
	p('S07-13', 'line:PENGEMUDI_BUS_001+60', 'WIDE', [-4.8, 2.8, 7.2], [0.8, 1.9, -0.8], 38, 'Semua menoleh ke panel', 'Penjaga, pemain kecil, petugas, Rexlox menatap panggilan', { exceptions: off('suara pengemudi off-screen') }),
	p('S07-14', 'line:REXLOX_005-4', 'MEDIUM 3/4', [3.2, 2.3, 2.8], [1.6, 2.0, -0.6], 30, 'Aku paling dekat.', 'Rexlox mengangguk sekali lalu berlari keluar bingkai', { subject: 'REXLOX' }),
];
