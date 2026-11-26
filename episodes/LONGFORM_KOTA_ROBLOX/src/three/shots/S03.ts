import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/**
 * S03 — ORANG YANG PALING TAHU. Pasar: lapak pedagang kiri (tumpukan karung di −3,6), perbaikan jalan
 * kanan (4,4; 0,6), halte di x 8,6, jalan raya di depan. Rombongan berangkat ke kanan (+X) menuju pusat.
 */
const m = shotIn('MARKET');
export const SHOTS: ShotSpec[] = [
	m('S03-01', 0, 'WIDE', [3.6, 3.0, 8.6], [-1.8, 1.4, -0.6], 40, 'Pasar ramai; pedagang kepayahan mengangkat karung', 'Pedagang mengangkat tumpukan berat; Rexlox datang', { npc: 'jual beli, warga lewat di depan dan di seberang jalan', exceptions: off('kalimat pertama di wide', 'line:REXLOX_001', 'line:REXLOX_001+18') }),
	m('S03-02', 'line:REXLOX_001+18', 'MEDIUM 3/4', [0.9, 2.2, 3.6], [-0.6, 2.0, 0.7], 30, 'Masukkan inventaris saja', 'Rexlox menepuk pinggang, telapak terbuka', { subject: 'REXLOX', gaze: 'pedagang' }),
	m('S03-03', 'line:PEDAGANG_001-4', 'MEDIUM 3/4', [-0.8, 2.2, 3.2], [-2.4, 1.95, -0.4], 30, 'Masuk mana?', 'Pedagang bingung, menatap pinggangnya sendiri', { subject: 'PEDAGANG', gaze: 'Rexlox' }),
	m('S03-04', 186, 'INSERT', [-2.6, 1.9, 2.4], [-3.4, 1.0, -0.8], 32, 'Tumpukan masuk slot', 'Karung mengecil masuk slot 1 hotbar', { prop: 'karung → slot 1', ui: 'hotbar slot 1 (f204)', exceptions: off('insert benda') }),
	m('S03-05', 'line:PEDAGANG_002-6', 'MEDIUM 3/4', [-1.0, 2.2, 3.4], [-2.4, 2.0, -0.4], 32, 'Lho! Ringan!', 'Tangan terangkat tanpa beban, nyaris terjungkal', { subject: 'PEDAGANG' }),
	m('S03-06', 'line:REXLOX_002-4', 'TWO-SHOT', [-1.6, 2.4, 5.6], [-2.2, 1.6, -0.2], 34, 'Muatan raksasa — belum tentu muat', 'Rexlox mengulurkan tangan menahan; muatan besar bergeser', { subject: ['REXLOX', 'PEDAGANG'] }),
	m('S03-07', 338, 'WIDE', [-1.2, 2.6, 7.4], [-4.2, 1.2, -0.4], 38, 'Muatan berayun, nyaris menyenggol warga', 'Warga lewat menghindar; muatan masuk slot', { npc: 'warga lewat mengelak', exceptions: off('aksi tanpa dialog', 338, 'line:PEDAGANG_003') }),
	m('S03-08', 'line:PEDAGANG_003', 'MEDIUM 3/4', [-1.0, 2.2, 3.4], [-2.4, 2.0, -0.4], 30, 'Muat! Muat!', 'Pedagang bersorak', { subject: 'PEDAGANG' }),
	m('S03-09', 466, 'TRACK', [-2.2, 1.5, 4.4], [1.2, 1.2, 0], 36, 'Rexlox menuju perbaikan jalan', 'Melewati lapak, warga menoleh', { track: 'REXLOX', exceptions: ex('away', 'tracking tanpa dialog') }),
	m('S03-10', 'line:REXLOX_003-4', 'MEDIUM 3/4', [1.6, 2.2, 5.0], [3.0, 1.95, 1.8], 30, 'Pak, sekarang bisa pakai balok', 'Rexlox menunjuk lubang jalan', { subject: 'REXLOX', gaze: 'petugas' }),
	m('S03-11', 'line:PETUGAS_JALAN_001-4', 'OTS', [2.4, 2.4, 3.0], [5.6, 2.0, 1.2], 30, 'Bisa dilepas lagi?', 'Dari bahu Rexlox: petugas ragu', { subject: 'PETUGAS_JALAN', ots: { shoulder: 'REXLOX', face: 'PETUGAS_JALAN' } }),
	m('S03-12', 'line:REXLOX_004-4', 'WIDE', [4.4, 2.6, 6.8], [4.2, 0.8, 0.8], 36, 'Pasang, pindah, bongkar', 'Balok kuning muncul, bergeser, hilang — tepat pada tiap kata', { prop: 'balok demo', contact: 'bidikan alat bangun ke lubang' }),
	m('S03-13', 'lineEnd:REXLOX_004+20', 'MEDIUM 3/4', [4.0, 2.0, 4.8], [5.2, 1.4, 0.4], 32, 'Petugas mencoba sendiri', 'Tiga balok abu menutup lubang', { subject: 'PETUGAS_JALAN', exceptions: off('aksi tanpa dialog', 'lineEnd:REXLOX_004+20', 'line:PETUGAS_JALAN_002') }),
	m('S03-14', 'line:PETUGAS_JALAN_002-4', 'MEDIUM 3/4', [4.4, 2.3, 4.6], [5.6, 2.0, 1.2], 30, 'Ini berguna', 'Petugas mengangguk puas', { subject: 'PETUGAS_JALAN' }),
	m('S03-15', 'line:PEMAIN_KECIL_001-6', 'MEDIUM 3/4', [0.4, 1.8, 6.2], [1.7, 1.6, 3.2], 30, 'Pertanyaan pemain kecil', 'Kak, tahu cara mengembalikan kotanya?', { subject: 'PEMAIN_KECIL', gaze: 'Rexlox' }),
	m('S03-16', 'line:SISTEM_001', 'LOW', [2.6, 1.0, 7.4], [1.0, 5.4, -4.4], 44, 'Panel di langit: pengaturan di pusat kota', 'Semua menengadah; warga berkumpul', { exceptions: off('sistem off-screen; semua menengadah'), ui: 'TRANSFORMASI SELESAI → PUSAT KOTA' }),
	m('S03-17', 'line:WARGA_PEMANGGIL_001-4', 'MEDIUM 3/4', [3.6, 2.2, 6.6], [4.6, 1.95, 3.2], 30, 'Bantu kami, ya?', 'Remaja menunjuk Rexlox', { subject: 'WARGA_PEMANGGIL', gaze: 'Rexlox' }),
	m('S03-18', 'line:REXLOX_005-4', 'LOW', [2.2, 1.3, 5.6], [2.9, 2.1, 2.2], 34, 'Ikuti aku', 'Rexlox membusungkan dada, melambai', { subject: 'REXLOX' }),
	m('S03-19', 'lineEnd:REXLOX_005', 'TRACK', [-3.0, 2.0, 5.4], [2.0, 1.4, 0], 38, 'Rombongan mengikuti (narator)', 'Rexlox di depan, pedagang, petugas, pemain kecil, warga di belakang', { track: 'REXLOX', exceptions: ex('away', 'narator di atas tracking rombongan'), hold: true }),
];
