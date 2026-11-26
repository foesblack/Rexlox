import type { ShotSpec } from '../shotTypes.ts';
import { off, shotIn } from './h.ts';

/**
 * S04 — JANGAN DIKEMBALIKAN DULU. Pusat kota: gedung pengaturan di belakang (z −9,5), meja dua tombol
 * (≈ −1; −2,3) dengan panel menghadap +Z, menara angka kanan-belakang (7,6; −6,2). Pemakai berdiri di sisi
 * depan meja (z −1,4) menghadap panel; kamera samping melihat tangan dan panel dari depan-miring.
 */
const p = shotIn('PLAZA');
export const SHOTS: ShotSpec[] = [
	p('S04-01', 0, 'WIDE', [6.2, 3.4, 10.4], [-0.6, 1.8, -1.6], 40, 'Pusat kota: meja pengaturan, panel, menara gelap', 'Rombongan tiba; penjaga di samping meja', { npc: 'warga berkumpul di plaza', exceptions: off('wide pembuka', 'line:PENJAGA_001', 'line:PENJAGA_001+24') }),
	p('S04-02', 'line:PENJAGA_001+24', 'MEDIUM 3/4', [-0.8, 2.3, 2.8], [-2.6, 2.0, -0.9], 30, 'Nah. Tinggal dikembalikan.', 'Penjaga menunjuk tombol PULIHKAN', { subject: 'PENJAGA', gaze: 'Rexlox' }),
	p('S04-03', 'line:REXLOX_001-3', 'MEDIUM 3/4', [-1.2, 2.3, 3.6], [0.2, 2.0, 0.8], 30, 'Sebentar!', 'Rexlox mengangkat tangan menahan', { subject: 'REXLOX' }),
	p('S04-04', 'line:REXLOX_002+60', 'WIDE', [0.8, 2.6, 6.8], [0.0, 1.8, 0.4], 38, 'Rexlox membujuk warga', 'Tangan terbuka ke kerumunan; warga saling pandang', { npc: 'warga saling pandang' }),
	p('S04-05', 'line:PETUGAS_JALAN_001-4', 'MEDIUM 3/4', [0.8, 2.3, 2.8], [2.6, 2.0, 0.2], 30, 'Orang perlu kembali bekerja', 'Petugas ragu, tangan terbuka', { subject: 'PETUGAS_JALAN', gaze: 'Rexlox' }),
	p('S04-06', 'line:REXLOX_003-4', 'MEDIUM 3/4', [2.0, 2.3, 3.8], [0.2, 2.0, 0.8], 30, 'Jalan, tas, ulang', 'Menunjuk jalan, menepuk pinggang, mengangkat bahu', { subject: 'REXLOX', gaze: 'petugas' }),
	p('S04-07', 'line:REXLOX_003+170', 'TWO-SHOT', [-0.4, 2.5, 6.0], [0.6, 1.8, 0.4], 34, 'Kalau salah, tinggal ulang', 'Rexlox santai; petugas dan penjaga tidak tersenyum', { subject: ['REXLOX', 'PETUGAS_JALAN'] }),
	p('S04-08', 'line:PEMAIN_KECIL_001-4', 'MEDIUM 3/4', [-1.8, 1.8, 2.8], [-0.4, 1.6, 0.0], 30, 'Keterangannya belum dibaca', 'Pemain kecil menunjuk catatan di panel', { subject: 'PEMAIN_KECIL', gaze: 'panel → Rexlox' }),
	p('S04-09', 'line:REXLOX_004-3', 'CLOSE', [0.6, 2.2, 3.0], [0.2, 2.05, 0.8], 28, 'Aku sudah tahu cara mainnya', 'Tangan menepis, mata tidak ke panel', { subject: 'REXLOX' }),
	p('S04-10', 'line:PENJAGA_002-4', 'MEDIUM 3/4', [-0.8, 2.3, 2.8], [-2.6, 2.0, -0.9], 30, 'Jangan semuanya sekaligus', 'Satu ketukan tangan tegas', { subject: 'PENJAGA', gaze: 'Rexlox' }),
	p('S04-11', 'line:REXLOX_005-3', 'MEDIUM 3/4', [1.6, 2.3, 3.6], [0.0, 2.0, 0.6], 32, 'Aku bantu.', 'Mengangguk lalu langsung berlari ke meja', { subject: 'REXLOX' }),
	p('S04-12', 946, 'MEDIUM 3/4', [1.9, 2.2, -0.6], [-0.9, 1.3, -2.0], 36, 'Tangan menekan MODE sebelum membaca', 'Antisipasi → tangan turun → tombol merah tertekan (f966); panel di depan, menghadap Rexlox', { contact: 'tangan kanan ↔ tombol MODE', prop: 'meja dua tombol + panel', exceptions: off('aksi tanpa dialog') }),
	p('S04-13', 972, 'INSERT', [-1.0, 2.2, 1.0], [-1.0, 2.2, -2.9], 30, 'Status berubah: MODE AKTIF; catatan respawn bersama 100', 'Tombol merah menyala, kartu MODE PERMAINAN AKTIF', { anchor: 'panel', ui: 'MODE AKTIF + RESPAWN BERSAMA 100', exceptions: off('insert panel') }),
	p('S04-14', 1010, 'WIDE', [2.6, 3.6, 11.4], [0, 2.4, -2.0], 42, 'Akibat: ubin plaza terangkat jadi platform; menara 100', 'Platform naik bergantian; warga bersorak; Rexlox merayakan', { cam2: [2.0, 3.2, 10.2], npc: 'warga bersorak, tidak serempak', exceptions: off('aksi tanpa dialog') }),
	p('S04-15', 1068, 'TWO-SHOT', [1.8, 2.3, 4.4], [-0.3, 1.9, -0.2], 34, 'Rexlox bersorak; pemain kecil membaca catatan', 'Rexlox menghadap warga; di belakangnya pemain kecil membungkuk ke panel', { subject: ['REXLOX', 'PEMAIN_KECIL'], exceptions: off('aksi tanpa dialog') }),
	p('S04-16', 1112, 'INSERT', [5.4, 7.0, -0.4], [7.6, 7.1, -6.2], 28, 'Menara: RESPAWN KOTA 100 (diabaikan Rexlox)', 'Angka 100 menyala', { ui: 'RESPAWN KOTA 100', exceptions: off('insert menara') }),
];
