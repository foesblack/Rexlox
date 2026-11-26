import type { ShotSpec } from '../shotTypes.ts';
import { off, shotIn } from './h.ts';

/**
 * S09 — KAMU BILANG BISA DIULANG. Dek aman (y 5): penumpang di kiri (−9,4), Rexlox (−7,2; 0,8), pemain kecil
 * dan petugas di kanan, penjaga datang dari kiri dengan peta jalur. Bus kosong tergeletak di jalan bawah.
 * Kamera lebih diam: dorongan pelan saja.
 */
const o = shotIn('OVERPASS');
export const SHOTS: ShotSpec[] = [
	o('S09-01', 0, 'WIDE', [-4.0, 7.6, 9.4], [-9.0, 5.8, 0.2], 40, 'Tempat aman setelah evakuasi', 'Penumpang duduk dan berdiri diam; di bawah, bus kosong tergeletak', { cam2: [-4.4, 7.4, 8.8], npc: 'penumpang lelah, tidak bersorak', exceptions: off('wide pembuka', 0, 'line:WARGA_PENUMPANG_001') }),
	o('S09-02', 'line:WARGA_PENUMPANG_001-4', 'MEDIUM 3/4', [-7.4, 7.2, 3.6], [-9.4, 6.9, 0.9], 30, 'Kamu bilang kalau salah bisa diulang', 'Penumpang menatap Rexlox, satu tangan terbuka', { subject: 'WARGA_PENUMPANG', gaze: 'Rexlox' }),
	o('S09-03', 'line:REXLOX_001-4', 'CLOSE', [-8.8, 7.2, 2.8], [-7.2, 7.0, 0.8], 28, 'Aku kira aturannya sama…', 'Mata turun, lalu kepala terangkat menghadapi', { subject: 'REXLOX', hold: true }),
	o('S09-04', 'line:WARGA_PENUMPANG_002-4', 'TWO-SHOT', [-8.2, 7.4, 5.6], [-8.3, 6.6, 0.8], 34, 'Kami juga.', 'Penumpang menunduk; Rexlox tidak bisa menjawab', { subject: ['WARGA_PENUMPANG', 'REXLOX'] }),
	o('S09-05', 'lineEnd:WARGA_PENUMPANG_002+10', 'WIDE', [-17, 8.0, 6.4], [-9.0, 5.8, 0], 40, 'Penjaga datang membawa peta', 'Penjaga berjalan dari ujung dek; warga memberi jalan', { exceptions: off('aksi tanpa dialog', 'lineEnd:WARGA_PENUMPANG_002+10', 'line:PENJAGA_001') }),
	o('S09-06', 'line:PENJAGA_001', 'MEDIUM 3/4', [-7.2, 7.4, 2.6], [-9.2, 7.0, -1.4], 30, 'Jalur ke tiga sakelar terlihat, tapi putus', 'Penjaga menunjuk peta hologram', { subject: 'PENJAGA', prop: 'peta jalur' }),
	o('S09-07', 'line:PENJAGA_001+80', 'INSERT', [-7.8, 7.1, 1.0], [-8.4, 7.1, -0.6], 30, 'Peta: A, B, C — PUTUS', 'Tiga jalur berwarna, semua bertanda putus', { anchor: 'map', ui: 'JALUR A/B/C PUTUS', exceptions: off('insert peta: penjaga melanjutkan off-screen') }),
	o('S09-08', 'line:REXLOX_002-4', 'MEDIUM 3/4', [-5.0, 7.2, 3.4], [-6.6, 7.0, 0.7], 30, 'Aku coba. Kalian tunggu di sini.', 'Rexlox maju selangkah, kebiasaan lama', { subject: 'REXLOX' }),
	o('S09-09', 'line:PEMAIN_KECIL_001-4', 'MEDIUM 3/4', [-6.6, 6.6, 4.2], [-5.6, 6.5, 2.0], 30, 'Sakelarnya harus ditahan bersamaan', 'Pemain kecil menunjuk catatan di peta', { subject: 'PEMAIN_KECIL', gaze: 'Rexlox' }),
	o('S09-10', 'lineEnd:PEMAIN_KECIL_001+6', 'CLOSE', [-8.4, 7.2, 2.6], [-7.0, 7.0, 0.8], 28, 'Diam yang menimbang', 'Rexlox menatap tiga warna di peta, lalu ke orang-orang', { subject: 'REXLOX', hold: true, exceptions: off('jeda tanpa dialog', 'lineEnd:PEMAIN_KECIL_001+6', 'line:REXLOX_003') }),
	o('S09-11', 'line:REXLOX_003', 'MEDIUM 3/4', [-8.6, 7.2, 3.2], [-7.0, 6.9, 0.8], 30, 'Aku nggak bisa sendirian.', 'Bahu turun, mata ke penumpang', { subject: 'REXLOX' }),
	o('S09-12', 'line:PETUGAS_JALAN_001-4', 'TWO-SHOT', [-4.2, 7.4, 4.4], [-6.0, 6.8, 0.0], 34, 'Jelaskan yang kamu tahu; kita bagi pekerjaan', 'Petugas melangkah ke samping Rexlox; Rexlox mengangkat kepala', { subject: ['PETUGAS_JALAN', 'REXLOX'] }),
];
