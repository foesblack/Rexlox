import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/**
 * S12 — KALI INI TUNGGU. Jalur tengah: tepi celah z −5, balok cadangan di (3,9; −2,4), dudukan bergerak di
 * z −6,5, platform pintu dari z −8. Rexlox menghadap −Z (ke pintu), jadi kamera wajah dari sisi pintu.
 */
const r = shotIn('ROUTES');
export const SHOTS: ShotSpec[] = [
	r('S12-01', 0, 'WIDE', [8.6, 2.6, -4.6], [2.0, 1.2, -5.6], 40, 'Cocok dengan pembuka: posisi siap lompat di tepi celah', 'Rexlox jongkok siap melompat; celah dan dudukan di depannya', { exceptions: off('aksi tanpa dialog') }),
	r('S12-02', 50, 'MEDIUM 3/4', [-8.0, 2.2, -10.7], [-8.7, 1.6, -6.7], 34, 'Petugas masih menahan A', 'Tangan di gagang, menatap ke jalur tengah', { subject: 'PETUGAS_JALAN', exceptions: off('potongan tanpa dialog') }),
	r('S12-03', 74, 'MEDIUM 3/4', [9.2, 2.2, -12.0], [8.66, 1.6, -8.7], 34, 'Pengemudi masih menahan B', 'Lengan tegang, tidak melepas', { subject: 'PENGEMUDI_BUS', exceptions: off('potongan tanpa dialog') }),
	r('S12-04', 98, 'MEDIUM 3/4', [-3.0, 3.9, -10.6], [-3.6, 3.4, -7.4], 34, 'Pemain kecil menahan C: Kak?', 'Menatap Rexlox yang siap melompat', { subject: 'PEMAIN_KECIL', gaze: 'Rexlox' }),
	r('S12-05', 160, 'CLOSE', [2.4, 2.2, -7.6], [2.0, 2.0, -4.2], 30, 'Kaki diturunkan: jangan lompat, kita sambung', 'Rexlox berdiri dari posisi siap, menoleh ke tumpukan cadangan', { subject: 'REXLOX', hold: false, exceptions: off('keputusan tanpa dialog', 160, 'line:REXLOX_001') }),
	r('S12-06', 266, 'TRACK', [2.4, 1.6, 4.0], [0, 1.0, -1.4], 38, 'Mengambil balok cadangan dari S10', 'Rexlox ke tumpukan kuning, mengambil satu', { track: 'REXLOX', prop: 'balok cadangan', exceptions: ex('away', 'tracking tanpa dialog') }),
	r('S12-07', 340, 'INSERT', [4.0, 1.8, -3.2], [2.0, 0.4, -5.4], 34, 'Balok pertama dipasang di tepi celah', 'Tangan meletakkan balok kuning; balok menempel', { contact: 'tangan ↔ balok (f362)', exceptions: off('insert tanpa dialog') }),
	r('S12-08', 404, 'MEDIUM 3/4', [2.4, 2.2, -8.8], [2.0, 1.6, -5.4], 34, 'Dudukannya bergerak', 'Rexlox menguji pijakan, menunjuk dudukan naik-turun', { subject: 'REXLOX' }),
	r('S12-09', 'line:PEMAIN_KECIL_002-4', 'MEDIUM 3/4', [-3.0, 3.9, -10.6], [-3.6, 3.4, -7.4], 34, 'Polanya sama seperti tangga tadi!', 'Pemain kecil girang mengenali pola', { subject: 'PEMAIN_KECIL' }),
	r('S12-10', 598, 'TRACK', [2.6, 1.6, 4.0], [0, 1.0, -1.4], 38, 'Balok kedua', 'Rexlox mengambil balok kedua, kembali ke tepi', { track: 'REXLOX', exceptions: ex('away', 'tracking tanpa dialog') }),
	r('S12-11', 'line:PEMAIN_KECIL_003-4', 'INSERT', [4.2, 1.4, -5.4], [2.0, -0.4, -6.5], 34, 'Dua naik… satu turun… (dudukan)', 'Dudukan ungu naik dua hitungan, turun satu', { exceptions: off('insert dudukan: hitungan pemain kecil off-screen') }),
	r('S12-12', 'lineEnd:PEMAIN_KECIL_003+10', 'CLOSE', [2.4, 2.2, -8.8], [2.0, 2.0, -5.7], 30, 'Menunggu aba-aba', 'Rexlox memegang balok, mata mengikuti dudukan', { subject: 'REXLOX', exceptions: off('menunggu; aba-aba off-screen') }),
	r('S12-13', 804, 'INSERT', [4.2, 1.4, -6.0], [2.0, -0.1, -7.0], 34, 'Sekarang! — jangkar dipasang di puncak dudukan', 'Balok kuning menempel melintasi dudukan yang sejajar', { prop: 'balok jangkar', exceptions: off('insert aksi') }),
	r('S12-14', 840, 'WIDE', [8.4, 2.6, -6.4], [2.0, 0.8, -7.0], 40, 'Uji pijakan, tunggu, lalu menyeberang', 'Kaki mengetuk balok; saat dudukan sejajar ia melangkah — tanpa lompat jauh', { cam2: [8.0, 2.6, -7.4], contact: 'kaki ↔ dudukan (f902)', exceptions: off('aksi tanpa dialog') }),
	r('S12-15', 960, 'WIDE', [2.0, 3.0, -4.4], [2.0, 1.8, -10.6], 38, 'Sampai di pintu', 'Rexlox di ambang pintu yang terbuka', { exceptions: ex('away', 'dari belakang: pintu adalah subjek'), audio: 'radio' }),
	r('S12-16', 'line:PENGEMUDI_BUS_001-4', 'MEDIUM 3/4', [9.2, 2.2, -12.0], [8.66, 1.6, -8.7], 34, 'Sudah sampai?', 'Pengemudi bertanya sambil tetap menahan', { subject: 'PENGEMUDI_BUS' }),
	r('S12-17', 'line:REXLOX_003-4', 'MEDIUM 3/4', [2.6, 2.3, -6.8], [2.0, 2.0, -10.2], 30, 'Sudah.', 'Rexlox menoleh ke belakang, mengangguk', { subject: 'REXLOX' }),
	r('S12-18', 1080, 'WIDE', [2.0, 3.0, -4.0], [2.0, 1.6, -11.8], 38, 'Masuk lewat pintu', 'Rexlox melangkah masuk menuju konsol', { exceptions: ex('away', 'dari belakang tanpa dialog') }),
];
