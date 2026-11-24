import type { ShotSpec } from '../shotTypes.ts';
import { ex, shotIn } from './h.ts';

/** S13 — SATU PEMAIN KEMBALI. Avatar yang sama dengan S09; tiga percobaan dengan kemajuan; Rexlox memberi ruang. */
const s = shotIn('EGG');
export const SHOTS: ShotSpec[] = [
	s('S13-01', 0, 'WIDE', [4.8, 2.9, 8.2], [-2.0, 1.5, 1.4], 42, 'Pemain terakhir masuk', 'Muncul, memeriksa papan; Rexlox hendak menyapa lalu menunggu', { cam2: [4.0, 2.7, 7.4], audio: 'ting pemain masuk' }),
	s('S13-02', 70, 'MEDIUM 3/4', [-0.6, 2.2, 5.0], [-2.4, 1.95, 2.4], 32, 'Membaca papan pembaruan', 'Kepala mengikuti tulisan', { subject: 'PEMAIN_TERAKHIR', gaze: 'papan' }),
	s('S13-03', 'line:PEMAIN_TERAKHIR_001+6', 'MEDIUM 3/4', [-0.4, 2.2, 5.0], [-2.4, 1.95, 2.4], 30, 'Langsung dibagikan lagi?', 'Hati-hati, menjaga jarak', { subject: 'PEMAIN_TERAKHIR', gaze: 'Rexlox' }),
	s('S13-04', 'line:REXLOX_001-4', 'MEDIUM 3/4', [-1.0, 2.2, 4.8], [0.6, 1.95, 1.8], 30, 'Nggak. Ada tantangan baru.', 'Jujur, tangan terbuka ke jalur', { subject: 'REXLOX' }),
	s('S13-05', 'line:PEMAIN_TERAKHIR_002-5', 'CLOSE', [-0.8, 2.2, 4.8], [-2.4, 2.0, 2.4], 28, 'Bisa dicoba?', 'Penasaran', { subject: 'PEMAIN_TERAKHIR' }),
	s('S13-06', 'line:REXLOX_002-4', 'TWO-SHOT', [-0.8, 2.5, 6.4], [-0.9, 1.8, 2.0], 34, 'Bisa.', 'Satu langkah mundur memberi ruang', { subject: ['REXLOX', 'PEMAIN_TERAKHIR'] }),
	s('S13-07', 384, 'WIDE', [-3.6, 2.6, 4.6], [-4.4, 1.4, -2.6], 44, 'Percobaan 1: dihantam palang', 'Lari ke MULAI, lompat terlalu cepat, jatuh', { cam2: [-3.4, 2.5, 4.2], contact: 'palang mengenai badan @450', exceptions: ex('away', 'Pemain berlari ke garis mulai, tanpa dialog') }),
	s('S13-08', 464, 'MEDIUM 3/4', [1.8, 2.2, 4.4], [0.4, 1.9, 1.4], 32, 'Refleks Rexlox', 'Tangan terangkat seolah membuka panel, lalu ia melihat tangannya sendiri', { subject: 'REXLOX', hold: true, gaze: 'pemain → tangannya' }),
	s('S13-09', 506, 'TRACK', [2.4, 1.9, 6.4], [0.8, 1.3, 0], 36, 'Percobaan 2: lebih jauh', 'Melewati palang pertama dan pintu', { track: 'PEMAIN_TERAKHIR', fixed: true }),
	s('S13-10', 576, 'WIDE', [6.4, 2.6, 2.6], [3.6, 1.5, -2.8], 42, 'Hampir berhasil', 'Palang kedua menyenggol, jatuh di samping balok 4', { cam2: [6.0, 2.5, 2.2], exceptions: ex('away', 'aksi jatuh, Admin menonton dari belakang, tanpa dialog') }),
	s('S13-11', 622, 'MEDIUM 3/4', [4.4, 2.1, 0.6], [2.7, 1.9, -3], 32, 'Berhenti sebentar, mengamati pola', 'Mata mengikuti ayunan, bibir menghitung tanpa suara', { subject: 'PEMAIN_TERAKHIR', hold: true }),
	s('S13-12', 652, 'WIDE', [5.0, 2.5, 3.0], [4.6, 1.5, -3], 42, 'Percobaan 3: berhasil', 'Melompat saat palang di ujung, sampai di sarang', { cam2: [5.4, 2.4, 2.4] }),
	s('S13-13', 'line:PEMAIN_TERAKHIR_003-6', 'MEDIUM 3/4', [6.2, 2.2, 0.8], [5.2, 1.95, -2.6], 32, 'Dapat!', 'Telur di tangan, melompat kegirangan', { subject: 'PEMAIN_TERAKHIR', prop: 'telur hadiah' }),
	s('S13-14', 'lineEnd:PEMAIN_TERAKHIR_003', 'WIDE', [7.6, 2.4, 2.6], [5.0, 1.5, -2.4], 40, 'Berputar memperlihatkan hadiah', 'Satu putaran penuh dengan telur diangkat', { cam2: [7.2, 2.3, 2.2], exceptions: ex('away', 'putaran penuh, sebagian membelakangi kamera, tanpa dialog') }),
	s('S13-15', 776, 'CLOSE', [1.6, 2.2, 4.0], [0.4, 2.0, 1.4], 30, 'Rexlox ikut tersenyum', 'Senyum kecil, tanpa mendekat', { subject: 'REXLOX' }),
	s('S13-16', 'line:PEMAIN_TERAKHIR_004-5', 'MEDIUM 3/4', [6.2, 2.2, 0.8], [5.2, 1.95, -2.6], 32, 'Mengajak teman', 'Mengetik pesan sambil bicara', { subject: 'PEMAIN_TERAKHIR' }),
	s('S13-17', 'lineEnd:PEMAIN_TERAKHIR_004', 'WIDE', [-5.6, 2.8, 7.6], [0.2, 1.5, 1.6], 42, 'Pemain kedua, lalu ketiga', 'Dua pemain masuk dari kiri', { cam2: [-5.0, 2.6, 7.0], audio: 'ting, ting' }),
	s('S13-18', 984, 'TWO-SHOT', [1.2, 2.4, 5.6], [1.4, 1.8, 1.4], 34, 'Anggukan kecil', 'Rexlox menoleh ke Admin; Admin mengangguk', { subject: ['REXLOX', 'ADMIN_TELUR'], hold: true }),
];
