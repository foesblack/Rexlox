import type { ShotSpec } from '../shotTypes.ts';
import { off, shotIn } from './h.ts';

/** S04 — JANJI DI MANA-MANA. Kebun (area baru tertutup) → arena acara (jadwal bentrok, patung emas). */
const g = shotIn('GARDEN');
const v = shotIn('EVENT');
export const SHOTS: ShotSpec[] = [
	g('S04-01', 0, 'WIDE', [-6.2, 3.2, 7.4], [1.4, 1.5, -0.6], 42, 'Kebun: pemain menunjukkan area yang belum terbuka', 'Pemain Kebun menunjuk gerbang; tanaman bergoyang', { cam2: [-5.0, 2.9, 6.6], npc: 'dua warga merawat bedeng', exceptions: off('wide geografi: kalimat pertama menunjuk gerbang', 'line:PEMAIN_KEBUN_001', 'line:PEMAIN_KEBUN_001+20') }),
	g('S04-02', 'line:PEMAIN_KEBUN_001+20', 'MEDIUM 3/4', [0.8, 2.2, 4.4], [-1.4, 1.9, 1.4], 30, 'Harapan pemain', 'Menunjuk gerbang lalu menatap Rexlox', { subject: 'PEMAIN_KEBUN', gaze: 'gerbang lalu Rexlox' }),
	g('S04-03', 'line:REXLOX_001-4', 'MEDIUM 3/4', [-1.4, 2.2, 4.4], [0.6, 1.95, 1.2], 30, 'Janji mudah', 'Dagu naik, satu tangan menyapu area', { subject: 'REXLOX' }),
	g('S04-04', 'line:ADMIN_KEBUN_001-4', 'MEDIUM 3/4', [1.2, 2.2, 4.2], [2.9, 1.9, 1.0], 30, 'Admin Kebun hati-hati', 'Papan catatan, menunjuk tulisan SEDANG DIUJI', { subject: 'ADMIN_KEBUN', gaze: 'Rexlox' }),
	g('S04-05', 'line:ADMIN_KEBUN_001+92', 'TWO-SHOT', [1.2, 2.5, 5.8], [1.8, 1.8, 1.0], 34, 'Penjelasan terpotong', 'Rexlox sudah berbalik ke pemain', { subject: ['ADMIN_KEBUN', 'REXLOX'] }),
	g('S04-06', 'line:REXLOX_002-3', 'CLOSE', [-0.6, 2.2, 4.0], [0.6, 2.0, 1.2], 28, 'Tagih ke aku', 'Tangan menepis', { subject: 'REXLOX' }),
	g('S04-07', 'lineEnd:REXLOX_002', 'INSERT', [5.2, 2.8, 2.4], [5.2, 2.4, -2.6], 34, 'Gerbang tetap SEDANG DIUJI', 'Kamera mendekat ke tulisan gerbang', { cam2: [5.2, 2.9, 1.2], look2: [5.2, 2.9, -2.6] }),
	v('S04-08', 556, 'WIDE', [6.4, 3.4, 8.6], [0.2, 1.6, 0.6], 42, 'Arena acara: papan acara besar', 'Rexlox tiba, pemain menunjuk papan', { cam2: [5.4, 3.1, 7.6], transition: 'block wipe', npc: 'warga di markas' }),
	v('S04-09', 'line:PEMAIN_BRAINROT_001+10', 'MEDIUM 3/4', [0.2, 2.2, 4.8], [-1.9, 1.9, 1.8], 30, 'Seberapa besar?', 'Pemain Brainrot antusias, menunjuk panggung', { subject: 'PEMAIN_BRAINROT' }),
	v('S04-10', 'line:REXLOX_003-4', 'LOW', [-1.2, 1.2, 4.6], [0.2, 1.8, 1.6], 34, 'Membusungkan dada', 'Kamera rendah: Rexlox membesar', { subject: 'REXLOX' }),
	v('S04-11', 'line:ADMIN_ACARA_001-4', 'MEDIUM 3/4', [0.4, 2.2, 4.4], [2.3, 1.9, 1.4], 30, 'Jadwal bentrok', 'Admin Acara serius, tiga jari terangkat', { subject: 'ADMIN_ACARA', gaze: 'Rexlox' }),
	v('S04-12', 'line:REXLOX_004-4', 'MEDIUM 3/4', [-1.4, 2.2, 4.6], [0.2, 1.95, 1.6], 30, 'Bagus!', 'Rexlox melihat peluang dipuji', { subject: 'REXLOX' }),
	v('S04-13', 'line:ADMIN_ACARA_002-4', 'TWO-SHOT', [1.2, 2.5, 5.8], [1.2, 1.8, 1.5], 34, 'Menahan bingung', 'Admin Acara menatap, alis naik; Rexlox yakin', { subject: ['ADMIN_ACARA', 'REXLOX'] }),
	v('S04-14', 'line:REXLOX_005-4', 'MEDIUM 3/4', [-1.2, 2.2, 4.6], [0.2, 1.95, 1.6], 30, 'Tinggal pindah', 'Menunjuk panel perpindahan', { subject: 'REXLOX', gaze: 'panel perpindahan' }),
	v('S04-15', 'lineEnd:REXLOX_005-2', 'INSERT', [0, 2.4, 3], [0, 2.4, 0], 30, 'Tiga papan, satu jam mulai', 'STEAL AN EGG 19.00 / GROW A GARDEN 19.00 / STEAL A BRAINROT 19.00', { anchor: 'jam' }),
	v('S04-16', 1208, 'WIDE', [4.2, 2.4, 6.6], [3.4, 1.8, 0.8], 34, 'Para admin saling melihat', 'Kepala berpaling bergantian, tanpa kata', { gaze: 'Admin ↔ Admin' }),
	v('S04-17', 'line:REXLOX_006-6', 'MEDIUM 3/4', [0.2, 2.2, 4.6], [-1.6, 1.9, 1.0], 32, 'Memilih warna patung', 'Rexlox membandingkan tiga patung kecil', { subject: 'REXLOX', prop: 'tiga patung' }),
	v('S04-18', 'lineEnd:REXLOX_006-8', 'WIDE', [0.6, 2.6, 7.2], [0.2, 1.5, 0.2], 40, 'Patung emas vs kekhawatiran admin', 'Patung emas berputar di depan; admin di kanan menunduk ke jadwal', { cam2: [0.4, 2.3, 6.2], hold: true, exceptions: off('ekor kata: wide penutup') }),
];
