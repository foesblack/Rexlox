import type { ShotSpec } from '../shotTypes.ts';
import { off, shotIn } from './h.ts';

/**
 * S06 — ANGKA BERKURANG. Tempat yang sama dengan S05. Rexlox di tanah akhir (6,8; 0,9); peniru di tanah
 * awal; menara (12,6; −9,5) terlihat di wide; warga yang kembali menunggu di sekitar titik aman (−9; 1,2).
 */
const s = shotIn('PLAY');
export const SHOTS: ShotSpec[] = [
	s('S06-01', 0, 'WIDE', [-15, 5.6, 13], [1.0, 2.2, -3.0], 42, 'Warga meniru lompatan Rexlox; menara di kejauhan', 'Barisan peniru bersiap; Rexlox memanggil dari seberang', { npc: 'peniru antre, berdesakan di titik sempit', exceptions: off('wide pembuka', 0, 'line:REXLOX_001+20') }),
	s('S06-02', 'line:REXLOX_001+20', 'MEDIUM 3/4', [5.0, 2.3, 4.0], [6.8, 2.0, 0.9], 30, 'Lari, lompat, lanjut!', 'Rexlox melambai, tangan memberi ritme', { subject: 'REXLOX', gaze: 'peniru' }),
	s('S06-03', 'lineEnd:REXLOX_001', 'WIDE', [-4.4, 3.0, 8.6], [-2.4, 0.4, 0.9], 40, 'Peniru jatuh satu per satu (tidak serempak)', 'Satu meleset, satu lagi bertabrakan di pad sempit, keduanya hilang dari pandangan', { npc: 'yang kembali muncul di titik aman lalu menunggu', exceptions: off('aksi tanpa dialog') }),
	s('S06-04', 266, 'MEDIUM 3/4', [-7.0, 2.2, 5.4], [-9.4, 1.4, 1.2], 34, 'Cahaya respawn di titik aman', 'Warga muncul di pad; yang lain berdiri menunggu', { exceptions: off('aksi tanpa dialog') }),
	s('S06-05', 300, 'TRACK', [-2.2, 1.4, 3.6], [1.0, 1.2, 0], 36, 'Pemain kecil memilih jembatan petugas', 'Berlari di jembatan kontinu, bukan di pad', { track: 'PEMAIN_KECIL', exceptions: off('tracking tanpa dialog') }),
	s('S06-06', 366, 'WIDE', [2.0, 6.4, 14], [8.6, 4.0, -6.0], 40, 'Hubungan kerumunan dan menara', 'Satu peniru lagi jatuh; angka menara turun bersamaan dengan cahaya respawn', { ui: 'RESPAWN KOTA turun setiap ada yang kembali', exceptions: off('aksi tanpa dialog') }),
	s('S06-07', 'line:PEMAIN_KECIL_001-4', 'MEDIUM 3/4', [4.0, 1.8, 5.0], [5.5, 1.6, 2.2], 30, 'Angka di menara berkurang setiap ada yang balik', 'Pemain kecil menunjuk menara', { subject: 'PEMAIN_KECIL', gaze: 'Rexlox → menara' }),
	s('S06-08', 'line:REXLOX_002-4', 'MEDIUM 3/4', [5.2, 2.3, 3.8], [6.8, 2.0, 0.9], 30, 'Mungkin skor kota', 'Rexlox mengangkat bahu, santai', { subject: 'REXLOX' }),
	s('S06-09', 'line:PEMAIN_KECIL_002-4', 'TWO-SHOT', [6.0, 2.2, 6.4], [6.2, 1.7, 1.6], 34, 'Skornya kok makin kecil?', 'Rexlox mengusap tengkuk, senyumnya hilang', { subject: ['PEMAIN_KECIL', 'REXLOX'] }),
	s('S06-10', 'line:PENJAGA_001-4', 'MEDIUM 3/4', [7.2, 2.4, 6.0], [9.0, 2.1, 2.8], 30, 'Penjaga datang: kembali ke pusat', 'Penjaga menunjuk arah pusat kota', { subject: 'PENJAGA', gaze: 'Rexlox' }),
	s('S06-11', 'line:REXLOX_003-4', 'MEDIUM 3/4', [5.0, 2.3, 3.6], [6.6, 2.0, 0.9], 30, 'Latihan dulu. Aku sebentar.', 'Rexlox menepis, setengah berbalik ke pad', { subject: 'REXLOX' }),
	s('S06-12', 'line:PETUGAS_JALAN_001-4', 'MEDIUM 3/4', [5.6, 2.4, 3.2], [7.2, 2.1, -1.0], 30, 'Jangan. Kita tunggu penjelasannya.', 'Petugas mengangkat telapak, menahan', { subject: 'PETUGAS_JALAN', gaze: 'Rexlox' }),
	s('S06-13', 'lineEnd:PETUGAS_JALAN_001', 'WIDE', [-13, 3.4, 9.6], [-10.4, 1.2, 1.0], 40, 'Warga yang kembali menunggu di tempat aman', 'Berdiri diam di sekitar titik aman; di langit jauh satu sosok lagi jatuh', { exceptions: off('wide penutup tanpa dialog') }),
];
