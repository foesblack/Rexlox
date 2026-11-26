import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/**
 * S13 — PILIHAN TERAKHIR. Di balik pintu pusat (dinding z −11): konsol pemulihan (3,3; −13,4), panel di
 * atasnya menghadap −X ke Rexlox (2,3; −13,55). Kamera di dalam ambang pintu. Sisipan jalan layang
 * 744–822: bus kembali di jalan, warga kembali.
 */
const r = shotIn('ROUTES');
const o = shotIn('OVERPASS');
export const SHOTS: ShotSpec[] = [
	r('S13-01', 0, 'WIDE', [-0.4, 2.8, -11.9], [3.0, 1.6, -13.6], 40, 'Konsol pemulihan di balik pintu', 'Rexlox masuk, tangan terulur lalu tertahan', { exceptions: off('aksi tanpa dialog') }),
	r('S13-02', 100, 'INSERT', [1.6, 2.35, -13.4], [3.65, 2.35, -13.4], 30, 'Panel konfirmasi: kota kembali normal', 'PULIHKAN KOTA? — MODE PERMAINAN BERAKHIR', { anchor: 'panel', ui: 'PULIHKAN KOTA?', exceptions: off('insert panel') }),
	r('S13-03', 146, 'MEDIUM 3/4', [1.4, 2.4, 7.8], [0.4, 2.0, 4.6], 30, 'Rexlox? (radio)', 'Penjaga di persimpangan, radio di tangan', { subject: 'PENJAGA' }),
	r('S13-04', 196, 'CLOSE', [1.0, 2.2, -12.2], [2.3, 2.0, -13.55], 28, 'Aku tadi benar-benar senang', 'Senyum kecil yang sedih', { subject: 'REXLOX', hold: false, exceptions: off('jeda sebelum kalimat', 196, 'line:REXLOX_001') }),
	r('S13-05', 'lineEnd:REXLOX_001', 'OTS', [2.6, 2.7, -13.2], [-2.0, 1.4, -6.0], 40, 'Yang ia lihat: tiga orang masih menahan; jalan masih kacau', 'Dari bahu Rexlox lewat pintu: sakelar A, B, C, celah', { exceptions: ex('away', 'sudut pandang Rexlox, tanpa dialog') }),
	r('S13-06', 'line:REXLOX_002+10', 'MEDIUM 3/4', [2.6, 2.3, -11.9], [2.3, 2.0, -13.55], 30, 'Aku pikir semua orang pasti mau main seperti aku', 'Kepala tertunduk, lalu terangkat', { subject: 'REXLOX', hold: true }),
	r('S13-07', 'line:REXLOX_002+90', 'MEDIUM 3/4', [-3.0, 3.9, -10.6], [-3.6, 3.4, -7.4], 34, 'Pemain kecil masih bertahan', 'Lengan pegal, tetap memegang', { subject: 'PEMAIN_KECIL', exceptions: off('Rexlox bicara off-screen: yang ia pikirkan') }),
	r('S13-08', 'line:REXLOX_003-4', 'CLOSE', [2.6, 2.3, -12.0], [2.3, 2.0, -13.55], 28, 'Terima kasih sudah bantu', 'Ragu berubah jadi lega', { subject: 'REXLOX' }),
	r('S13-09', 610, 'MEDIUM 3/4', [1.0, 2.4, -12.0], [3.0, 1.4, -13.2], 34, 'Tangan menekan PULIHKAN', 'Tangan turun ke tombol hijau (f630)', { contact: 'tangan kanan ↔ tombol PULIHKAN', exceptions: off('aksi tanpa dialog') }),
	r('S13-10', 636, 'INSERT', [1.6, 2.35, -13.4], [3.65, 2.35, -13.4], 30, 'PEMULIHAN berjalan; antarmuka permainan hilang', 'Bilah KOTA KEMBALI bergerak; HUD 1 hilang', { anchor: 'panel', ui: 'PEMULIHAN + SEMUA WARGA KEMBALI', exceptions: off('insert panel') }),
	r('S13-11', 662, 'HIGH', [0, 9.0, 12.4], [0, 1.0, -6.0], 44, 'Gelombang pemulihan', 'Platform melayang turun, lampu padam; penahan melepas tuas dan bersorak', { exceptions: ex('away', 'wide tinggi tanpa dialog'), npc: 'warga bersorak bergantian' }),
	o('S13-12', 744, 'WIDE', [-14, 8.0, 14], [-2, 3.0, 1.0], 42, 'Bus kembali di jalan; tak seorang pun hilang', 'Jalan layang utuh; bus berdiri di jalan bawah; warga kembali', { exceptions: off('sisipan tanpa dialog') }),
	r('S13-13', 822, 'MEDIUM 3/4', [2.4, 2.3, -6.4], [2.0, 2.0, -10.6], 32, 'Rexlox keluar pintu, lega', 'Bahu turun, senyum kecil', { subject: 'REXLOX', exceptions: off('aksi tanpa dialog') }),
];
