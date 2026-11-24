import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/** S15 — SEKARANG KAMU PUNYA APA? Arena telur yang sama, kini hidup. Garis awal di x = −6.4, rintangan pertama x = −2.6. */
const s = shotIn('EGG');
export const SHOTS: ShotSpec[] = [
	s('S15-01', 0, 'WIDE', [6.2, 3.2, 9.0], [0, 1.5, 1.6], 42, 'Rexlox masuk sebagai pemain biasa', 'Hoodie dan sepatu biasa; pemain berlari melewatinya', { cam2: [5.4, 3.0, 8.2], npc: 'berdagang, mencoba, memanggil teman' }),
	s('S15-02', 64, 'TRACK', [1.4, 1.2, 4.4], [0, 1.0, 0], 36, 'Sepatu biasa, langkah biasa', 'Kamera rendah mengikuti, sampai ke wajah', { track: 'REXLOX', fixed: true, cam2: [1.2, 2.1, 4.0], look2: [0, 1.8, 0], audio: 'langkah biasa' }),
	s('S15-03', 'line:PEMAIN_BARU_001-10', 'MEDIUM 3/4', [0.4, 2.2, 5.4], [2.0, 1.95, 2.6], 30, 'Kamu Rexlox, kan?', 'Berhenti berlari, mengenali', { subject: 'PEMAIN_BARU', gaze: 'Rexlox' }),
	s('S15-04', 'line:REXLOX_001-5', 'CLOSE', [1.2, 2.2, 5.2], [0, 2.0, 2.4], 28, 'Iya.', 'Sedikit malu, tangan ke tengkuk', { subject: 'REXLOX' }),
	s('S15-05', 'line:PEMAIN_BARU_002-4', 'MEDIUM 3/4', [0.6, 2.2, 5.4], [2.0, 1.95, 2.6], 30, 'Sekarang kamu punya apa?', 'Melihat pakaiannya, penasaran', { subject: 'PEMAIN_BARU' }),
	s('S15-06', 'lineEnd:PEMAIN_BARU_002+4', 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Inventaris hampir kosong', 'Satu kotak terisi, tempat sepatu emas kosong', { anchor: 'inv' }),
	s('S15-07', 408, 'CLOSE', [1.0, 2.2, 5.0], [0, 2.0, 2.4], 28, 'Hening singkat', 'Mata ke tempat sepatu emas dulu, lalu ke kakinya', { subject: 'REXLOX', hold: true }),
	s('S15-08', 'line:PEMAIN_TERAKHIR_001-3', 'MEDIUM 3/4', [-4.4, 2.2, 5.2], [-5.8, 1.95, 1.6], 34, 'Kurang satu orang. Ayo!', 'Melambai dari garis awal bersama kelompoknya', { subject: 'PEMAIN_TERAKHIR', gaze: 'Rexlox' }),
	s('S15-09', 'lineEnd:PEMAIN_TERAKHIR_001-4', 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Inventaris ditutup', 'Panel mengecil dan hilang', { anchor: 'tutup', exceptions: off('ekor kalimat panggilan') }),
	s('S15-10', 'line:REXLOX_002-8', 'CLOSE', [1.0, 2.2, 5.2], [0, 2.0, 2.4], 28, 'Tunggu aku!', 'Senyum penuh, sudah bergerak', { subject: 'REXLOX' }),
	s('S15-11', 'lineEnd:REXLOX_002', 'WIDE', [-1.6, 2.4, 8.2], [-3.6, 1.4, 2.0], 44, 'Berlari menyusul; mereka bergeser memberi tempat', 'Lari ke garis awal, dua orang bergeser', { cam2: [-3.4, 2.3, 8.0], hold: true }),
	s('S15-12', 686, 'WIDE', [-2.6, 2.0, 5.4], [-6.2, 1.5, 2.0], 40, 'Hitungan dimulai', 'Siap di garis, saling melirik', { cam2: [-2.2, 3.6, 7.6], audio: '3-2-1' }),
	s('S15-13', 742, 'HIGH', [-0.4, 4.4, 10.0], [-3.4, 1.0, 1.4], 46, 'Kamera naik: arena yang dahulu kosong kini ramai', 'Rexlox di tengah para pemain', { cam2: [2.6, 7.2, 13.2], look2: [-1.0, 0.6, 0.6], hold: true, npc: 'ramai' }),
];
