import type { ShotSpec } from '../shotTypes.ts';
import { shotIn } from './h.ts';

/** S07 — KURANG BANYAK? Arena telur yang sepi → ruang pengelolaan: para admin mengelilingi Rexlox. */
const e = shotIn('EGG');
const o = shotIn('OFFICE');
export const SHOTS: ShotSpec[] = [
	e('S07-01', 0, 'WIDE', [6.2, 3.2, 8.6], [-0.2, 1.4, 1.0], 42, 'Arena lebih sepi, dekorasi acara masih menyala', 'Rexlox masuk dengan langkah dibuat santai', { cam2: [5.2, 2.9, 7.6], npc: 'dua warga saja' }),
	e('S07-02', 'line:REXLOX_001+12', 'MEDIUM 3/4', [-1.2, 2.2, 4.6], [0.6, 1.95, 1.4], 30, 'Santai yang dipaksakan', 'Tangan terbuka, senyum tipis', { subject: 'REXLOX' }),
	e('S07-03', 'line:PEMAIN_TELUR_001-5', 'MEDIUM 3/4', [0.4, 2.2, 4.6], [-1.6, 1.9, 1.5], 30, 'Jujur', 'Pemain Telur menggeleng pelan', { subject: 'PEMAIN_TELUR', gaze: 'Rexlox' }),
	e('S07-04', 'line:REXLOX_002-4', 'CLOSE', [-0.8, 2.2, 4.2], [0.6, 2.0, 1.4], 28, 'Versi emasnya', 'Cepat menawarkan', { subject: 'REXLOX' }),
	e('S07-05', 'line:PEMAIN_TELUR_002-4', 'TWO-SHOT', [-0.6, 2.4, 5.6], [-0.6, 1.8, 1.4], 34, 'Sudah. Kamu kasih tadi.', 'Menunjukkan inventaris penuh', { subject: ['PEMAIN_TELUR', 'REXLOX'], prop: 'inventaris' }),
	e('S07-06', 'lineEnd:PEMAIN_TELUR_002-2', 'WIDE', [3.6, 2.6, 6.4], [-1.6, 1.5, 1.2], 40, 'Berpamitan lalu pergi', 'Pemain Telur melambai ke temannya, berjalan keluar', { cam2: [3.2, 2.5, 6.0], gaze: 'Rexlox mengikuti sampai hilang' }),
	o('S07-07', 448, 'WIDE', [5.4, 3.2, 6.6], [0.4, 1.6, -0.4], 42, 'Ruang pengelolaan', 'Tiga admin berdiri menunggu', { cam2: [4.6, 2.9, 5.8], transition: 'block wipe' }),
	o('S07-08', 'line:REXLOX_003-3', 'MEDIUM 3/4', [0.4, 2.2, 3.8], [2.2, 1.95, 0.6], 30, 'Kenapa malah turun?', 'Kesal, tangan ke layar grafik', { subject: 'REXLOX', gaze: 'Admin Telur' }),
	o('S07-09', 'line:ADMIN_TELUR_001-4', 'MEDIUM 3/4', [1.6, 2.2, 3.4], [0.0, 1.9, -0.2], 30, 'Hadiah itu bagian dari permainan', 'Tenang, satu gerak tangan menjelaskan', { subject: 'ADMIN_TELUR', gaze: 'Rexlox', listener: 'Rexlox menyilang, Kebun mengangguk' }),
	o('S07-10', 'line:ADMIN_TELUR_001+96', 'TWO-SHOT', [1.2, 2.5, 5.2], [1.1, 1.8, 0.2], 34, 'Mereka perlu tujuan baru', 'Rexlox tidak menatap; Admin Telur tetap tenang', { subject: ['ADMIN_TELUR', 'REXLOX'] }),
	o('S07-11', 'line:REXLOX_004-4', 'CLOSE', [0.6, 2.2, 3.4], [2.2, 2.0, 0.6], 28, 'Menolak', 'Salah menafsirkan: barang baru', { subject: 'REXLOX' }),
	o('S07-12', 'line:ADMIN_KEBUN_001-4', 'MEDIUM 3/4', [0.2, 2.2, 4.2], [-1.8, 1.9, 0.8], 30, 'Tegas', 'Admin Kebun maju setengah langkah', { subject: 'ADMIN_KEBUN', gaze: 'Rexlox' }),
	o('S07-13', 'line:ADMIN_KEBUN_001+84', 'TWO-SHOT', [0.4, 2.6, 5.8], [0.2, 1.8, 0.6], 38, 'Kamu mengganti rencana', 'Rexlox tersinggung, dagu naik', { subject: ['ADMIN_KEBUN', 'REXLOX'] }),
	o('S07-14', 'line:REXLOX_005-4', 'MEDIUM 3/4', [0.6, 2.2, 3.6], [2.2, 1.95, 0.6], 30, 'Aku beli game ini', 'Menunjuk diri sendiri', { subject: 'REXLOX' }),
	o('S07-15', 'lineEnd:REXLOX_005', 'WIDE', [0.8, 2.8, 6.8], [1.0, 1.7, 0.2], 40, 'Hening', 'Para admin berhenti bicara, saling melihat, lalu menunduk', { hold: true, cam2: [0.9, 2.7, 6.4], gaze: 'Admin ↔ Admin' }),
	o('S07-16', 'line:ADMIN_ACARA_001-4', 'MEDIUM 3/4', [2.8, 2.2, 3.8], [4.6, 1.9, 0.2], 30, 'Menahan kecewa', 'Suara ditahan, tangan turun', { subject: 'ADMIN_ACARA', gaze: 'Rexlox' }),
	o('S07-17', 'line:REXLOX_006-4', 'MEDIUM 3/4', [0.4, 2.2, 3.6], [2.2, 1.95, 0.6], 32, 'Semua hadiah. Semua pemain. Semua game.', 'Membuktikan diri, tangan terangkat lalu ke tombol', { subject: 'REXLOX', contact: 'menekan konsol di akhir kalimat' }),
	o('S07-18', 'lineEnd:REXLOX_006-2', 'INSERT', [0, 2.2, 3], [0, 2.1, 0], 30, 'Acara global dibuka', 'SEMUA HADIAH / SEMUA PEMAIN / SEMUA GAME: AKTIF', { anchor: 'global' }),
];
