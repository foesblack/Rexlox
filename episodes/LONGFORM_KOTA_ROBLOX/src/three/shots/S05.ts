import type { ShotSpec } from '../shotTypes.ts';
import { off, shotIn } from './h.ts';

/**
 * S05 — KOTA TEMPAT BERMAIN. Jalan yang pecah: tanah awal kiri (titik aman −9; 1,2), jalur petugas
 * (z −3,4), jalur Rexlox berpad (z 0,9), jalur cepat (z 4,2), tanah akhir kanan dengan bus (10,4; −4,4) dan
 * menara angka (12,6; −9,5).
 */
const s = shotIn('PLAY');
export const SHOTS: ShotSpec[] = [
	s('S05-01', 0, 'WIDE', [-14, 4.2, 12], [0, 0.6, 1.0], 40, 'Kota jadi permainan: jalur cepat', 'Pegawai melesat di jalur cepat; warga di dua sisi celah', { cam2: [-6, 3.8, 11], npc: 'warga bersorak, berlari, berdagang', exceptions: off('montase tanpa dialog') }),
	s('S05-02', 'line:PEGAWAI_001-6', 'TWO-SHOT', [8.4, 2.4, 6.4], [8.1, 1.9, 2.0], 32, 'Dua puluh menit → dua puluh detik', 'Pegawai terengah girang; Rexlox membusungkan dada', { subject: ['PEGAWAI', 'REXLOX'] }),
	s('S05-03', 'line:REXLOX_001-4', 'MEDIUM 3/4', [9.0, 2.3, 4.2], [7.4, 2.0, 1.6], 30, 'Sekarang dua puluh detik!', 'Tangan di pinggang', { subject: 'REXLOX' }),
	s('S05-04', 250, 'WIDE', [15.6, 3.0, 6.0], [11.6, 1.2, -0.4], 38, 'Pedagang memindah barang lewat inventaris', 'Karung hilang di satu tempat, muncul di tempat lain', { exceptions: off('montase tanpa dialog') }),
	s('S05-05', 'line:PENGEMUDI_BUS_001-6', 'MEDIUM 3/4', [7.2, 2.4, 2.8], [8.8, 1.9, -2.4], 32, 'Kalau bensinnya habis?', 'Pengemudi menatap papan pengaturan bus', { subject: 'PENGEMUDI_BUS', prop: 'papan pengaturan bus' }),
	s('S05-06', 'line:REXLOX_002-4', 'MEDIUM 3/4', [9.6, 2.3, 2.0], [8.0, 2.0, -1.6], 30, 'Lihat pengaturannya', 'Rexlox menunjuk papan: BENSIN TAK TERBATAS', { subject: 'REXLOX', ui: 'BENSIN ??? → TAK TERBATAS' }),
	s('S05-07', 'lineEnd:REXLOX_002+10', 'WIDE', [-2, 4.4, 9.6], [-1.0, 0, -1.2], 42, 'Petugas menyambung jembatan; Rexlox membongkar balok jalurnya', 'Jembatan kontinu tumbuh; balok pengisi di jalur Rexlox menghilang', { cam2: [-2.6, 4.0, 8.8], exceptions: off('montase tanpa dialog') }),
	s('S05-08', 'line:PETUGAS_JALAN_001-4', 'MEDIUM 3/4', [-5.0, 2.2, 1.6], [-6.2, 2.0, -2.8], 30, 'Kenapa nggak disambung saja?', 'Petugas menunjuk jembatannya', { subject: 'PETUGAS_JALAN', gaze: 'Rexlox' }),
	s('S05-09', 'line:REXLOX_003-4', 'MEDIUM 3/4', [-5.2, 2.2, 4.4], [-6.0, 2.0, 1.9], 30, 'Kalau terlalu gampang, nggak seru!', 'Bahu terangkat, senyum', { subject: 'REXLOX' }),
	s('S05-10', 'line:PEMAIN_KECIL_001-4', 'MEDIUM 3/4', [-6.4, 1.6, 3.4], [-7.4, 1.6, 0.4], 30, 'Ini jauh.', 'Pemain kecil menatap celah', { subject: 'PEMAIN_KECIL', gaze: 'celah → Rexlox' }),
	s('S05-11', 'line:REXLOX_004-2', 'WIDE', [-1.0, 3.2, 9.0], [-0.6, 0.6, 0.9], 40, 'Begini! — Rexlox melompati pad', 'Empat lompatan; peloncat menyusul di belakangnya', { cam2: [0.6, 3.0, 8.6] }),
	s('S05-12', 996, 'MEDIUM 3/4', [-3.4, 1.6, 5.4], [-2.4, 0.2, 0.9], 34, 'Peloncat meleset dan jatuh dari pandangan', 'Tangan terayun, tubuh turun di celah', { exceptions: off('aksi tanpa dialog'), audio: 'whoosh turun' }),
	s('S05-13', 1034, 'MEDIUM 3/4', [-6.6, 2.0, 5.2], [-9.0, 1.4, 1.2], 32, 'Muncul lagi di TITIK AMAN: 100 → 99', 'Cincin cahaya di pad; HUD berdenyut 99', { subject: 'WARGA_PELONCAT', ui: 'RESPAWN KOTA 100 → 99 (f1040)', exceptions: off('aksi sebelum kalimat', 1034, 'line:WARGA_PELONCAT_001') }),
	s('S05-14', 'lineEnd:WARGA_PELONCAT_001', 'WIDE', [3.6, 2.8, 8.4], [6.0, 1.2, 0.4], 38, 'Rexlox di seberang, girang', 'Rexlox mengepalkan tangan; warga bersorak', { exceptions: off('reaksi sebelum kalimat', 'lineEnd:WARGA_PELONCAT_001', 'line:REXLOX_005') }),
	s('S05-15', 'line:REXLOX_005', 'MEDIUM 3/4', [5.2, 2.3, 4.2], [6.8, 2.0, 0.9], 30, 'Tuh! Nggak usah takut mencoba!', 'Dua tangan terangkat ke arah pemain kecil', { subject: 'REXLOX', gaze: 'pemain kecil' }),
	s('S05-16', 'lineEnd:REXLOX_005-10', 'MEDIUM 3/4', [-6.2, 1.5, 3.6], [-7.4, 1.6, 0.4], 30, 'Pemain kecil menatap menara: 99', 'Bukan tersenyum — mata ke menara di kejauhan', { subject: 'PEMAIN_KECIL', exceptions: off('ekor kalimat Rexlox off-screen; reaksi') }),
];
