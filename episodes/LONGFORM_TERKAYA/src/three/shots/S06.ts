import type { ShotSpec } from '../shotTypes.ts';
import { off, shotIn } from './h.ts';

/** S06 — TERLALU BANYAK TOMBOL. Kebun (publikasi terhenti) → panggung acara (hadiah kosong) → ruang pengelolaan (grafik dibalik). */
const g = shotIn('GARDEN');
const v = shotIn('EVENT');
const o = shotIn('OFFICE');
export const SHOTS: ShotSpec[] = [
	g('S06-01', 0, 'WIDE', [6.4, 3.2, 7.6], [1.2, 1.5, -0.4], 42, 'Kembali ke kebun: gerbang masih tertutup', 'Rexlox muncul di samping konsol, Pemain Kebun menunggu', { cam2: [5.4, 2.9, 6.8] }),
	g('S06-02', 'line:PEMAIN_KEBUN_001+14', 'MEDIUM 3/4', [0.6, 2.2, 4.4], [-1.2, 1.9, 1.4], 30, 'Menuntut jawaban', 'Dua tangan terbuka ke gerbang', { subject: 'PEMAIN_KEBUN', gaze: 'Rexlox' }),
	g('S06-03', 'line:REXLOX_001-4', 'MEDIUM 3/4', [-0.8, 2.2, 4.2], [1.0, 1.95, 1.2], 30, 'Aku buka sekarang!', 'Rexlox berbalik ke tombol publikasi', { subject: 'REXLOX' }),
	g('S06-04', 'line:ADMIN_KEBUN_001-3', 'MEDIUM 3/4', [1.4, 2.2, 4.2], [3.3, 1.9, 1.0], 30, 'Tunggu!', 'Admin Kebun mengangkat tangan menghentikan', { subject: 'ADMIN_KEBUN', gaze: 'tangan Rexlox' }),
	g('S06-05', 'line:ADMIN_KEBUN_001+62', 'TWO-SHOT', [1.4, 2.5, 5.6], [2.0, 1.8, 1.1], 36, 'Tangan berhenti di atas tombol', 'Jari Rexlox menggantung, menoleh ke panel lain', { subject: ['ADMIN_KEBUN', 'REXLOX'] }),
	g('S06-06', 'line:PEMAIN_BRAINROT_001-3', 'INSERT', [-0.6, 2.4, 2.6], [-0.6, 2.4, -0.6], 30, 'Panggilan dari panel', 'Panel Steal a Brainrot berkedip: SEMUA SUDAH NUNGGU', { anchor: 'call', dist: 3.2, exceptions: off('suara dari panel') }),
	g('S06-07', 'line:PEMAIN_BRAINROT_001+40', 'MEDIUM 3/4', [-0.8, 2.2, 4.2], [1.0, 1.95, 1.2], 32, 'Keputusan terputus notifikasi', 'Tatapan berpindah, tangan ditarik dari tombol', { subject: 'REXLOX', exceptions: off('suara dari panel: wajah Rexlox yang dibaca') }),
	g('S06-08', 'lineEnd:PEMAIN_BRAINROT_001', 'WIDE', [5.8, 2.8, 6.4], [2.4, 1.5, 0.2], 40, 'Konsol ditinggalkan belum selesai', 'Rexlox pergi; layar: BELUM SELESAI; Admin Kebun menatap konsol', { cam2: [5.2, 2.6, 5.6], exceptions: [{ rule: 'away', reason: 'Admin Kebun menatap konsol yang ditinggalkan, tanpa dialog' }] }),
	v('S06-09', 436, 'WIDE', [-5.8, 3.4, 6.8], [0.2, 2.0, -2.4], 42, 'Panggung acara: efek pesta, tempat hadiah kosong', 'Lampu menyala, alas hadiah kosong', { cam2: [-4.8, 3.1, 5.8], transition: 'block wipe' }),
	v('S06-10', 'line:REXLOX_002+4', 'MEDIUM 3/4', [1.4, 2.8, 1.8], [0, 2.6, -2.0], 30, 'Berusaha meriah', 'Tangan terangkat, senyum dipaksa', { subject: 'REXLOX' }),
	v('S06-11', 'line:ADMIN_ACARA_001-6', 'MEDIUM 3/4', [0.8, 2.7, 1.4], [2.3, 2.5, -1.7], 30, 'Hadiah belum dipasang', 'Admin Acara menunjuk alas kosong', { subject: 'ADMIN_ACARA', gaze: 'Rexlox' }),
	v('S06-12', 'line:ADMIN_ACARA_001+74', 'TWO-SHOT', [1.0, 2.9, 2.8], [1.2, 2.4, -1.9], 34, 'Kamu yang mengubah', 'Rexlox membuang muka', { subject: ['ADMIN_ACARA', 'REXLOX'] }),
	v('S06-13', 'line:REXLOX_003-3', 'CLOSE', [1.2, 2.8, 1.2], [0, 2.6, -2.0], 28, 'Pakai saja yang ada', 'Alis turun, kesal', { subject: 'REXLOX' }),
	v('S06-14', 'lineEnd:REXLOX_003-2', 'MEDIUM 3/4', [-2.2, 2.8, 1.2], [-0.4, 2.3, -1.8], 34, 'Pembagian dijalankan (wajah, tangan, konsol)', 'Menekan tombol', { subject: 'REXLOX', contact: 'tangan kanan menekan konsol' }),
	v('S06-15', 764, 'INSERT', [0, 2.4, 2], [0, 2.4, 0], 30, 'Koleksi langsung penuh', 'Kisi terisi sekaligus', { anchor: 'penuh' }),
	v('S06-16', 790, 'WIDE', [2.2, 3.2, -1.0], [-0.6, 1.5, 4.0], 46, 'Sebagian bersorak, sebagian bingung', 'Dua warga bersorak, yang lain membuka daftar koleksi', { exceptions: [{ rule: 'away', reason: 'kerumunan dari sisi panggung, tanpa dialog' }], npc: 'terbelah: sorak vs membuka daftar' }),
	v('S06-17', 'line:PEMAIN_BRAINROT_002-4', 'MEDIUM 3/4', [-0.4, 2.4, -0.9], [-1.4, 1.95, 1.7], 30, 'Cuma ambil barang?', 'Pemain Brainrot bingung, tangan terbuka', { subject: 'PEMAIN_BRAINROT', gaze: 'Rexlox' }),
	v('S06-18', 'line:REXLOX_004-4', 'MEDIUM 3/4', [1.4, 2.8, 1.8], [0, 2.6, -2.0], 30, 'Defensif', 'Tangan menunjuk hadiah, badan condong', { subject: 'REXLOX' }),
	v('S06-19', 'line:PEMAIN_TELUR_001-4', 'INSERT', [-1.4, 2.8, -0.2], [-2.6, 2.75, -2.8], 30, 'Notifikasi Steal An Egg', 'Panel: MINTA EVENT LAGI', { anchor: 'telur', dist: 3.0, exceptions: off('suara melalui panel') }),
	v('S06-20', 'line:PEMAIN_TELUR_001+42', 'MEDIUM 3/4', [1.6, 2.8, 1.4], [0, 2.6, -2.0], 32, 'Tekan sekali lagi', 'Melirik panel, tangan langsung ke tombol', { subject: 'REXLOX', exceptions: off('suara melalui panel: wajah Rexlox yang dibaca') }),
	g('S06-21', 1066, 'WIDE', [-5.4, 2.8, 6.0], [-0.6, 1.3, 0.2], 40, 'Seluruh bibit diberikan di kebun', 'Bibit berjatuhan ke bedeng yang tak tersentuh', { cam2: [-4.9, 2.6, 5.4] }),
	o('S06-22', 1096, 'WIDE', [3.4, 2.6, 4.8], [0.4, 1.7, -1.2], 38, 'Tiga baris turun; Rexlox membalik grafik', 'Dari kursi emas ia memutar layar grafik menjauh', { cam2: [2.9, 2.4, 4.2], contact: 'tangan di tepi layar', hold: true }),
	o('S06-23', 1140, 'INSERT', [1.6, 2.1, 2.2], [1.6, 1.8, -0.4], 32, 'Penurunan tidak hilang', 'Dari sisi lain grafik tetap turun', { anchor: 'grafik', dist: 2.8 }),
];
