import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/**
 * S14 — LEWAT PINTU SAJA. Pasar yang kembali normal; bus berhenti di halte (x 7,2; z 4,6), menghadap −X,
 * pintu depan di sisi trotoar (5,5; 3,5). Kamera trotoar memandang ke arah jalan (+Z) untuk adegan bus.
 */
const m = shotIn('MARKET');
export const SHOTS: ShotSpec[] = [
	m('S14-01', 0, 'WIDE', [6.4, 3.0, 10.4], [-2.4, 1.4, 0], 40, 'Pasar berfungsi lagi', 'Rexlox dan pemain kecil berjalan di antara pembeli; tidak ada platform melayang', { cam2: [5.2, 2.8, 9.4], npc: 'jual beli normal', exceptions: off('wide pembuka', 0, 'line:PEDAGANG_001') }),
	m('S14-02', 'line:PEDAGANG_001-4', 'MEDIUM 3/4', [-0.8, 2.2, 3.4], [-2.4, 2.0, -0.6], 30, 'Bagian tas tadi sebenarnya lumayan', 'Pedagang menepuk pinggang, bercanda', { subject: 'PEDAGANG', gaze: 'Rexlox' }),
	m('S14-03', 'line:PEDAGANG_001+64', 'TWO-SHOT', [-1.2, 2.4, 6.8], [-2.0, 1.8, 1.4], 34, 'Rexlox tertawa kecil', 'Rexlox dan pemain kecil tertawa', { subject: ['REXLOX', 'PEMAIN_KECIL'] }),
	m('S14-04', 270, 'TRACK', [-2.4, 1.5, 4.4], [1.2, 1.2, 0], 36, 'Menuju halte', 'Berjalan berdampingan', { track: 'REXLOX', exceptions: ex('away', 'tracking tanpa dialog') }),
	m('S14-05', 'line:PEMAIN_KECIL_001-4', 'MEDIUM 3/4', [5.0, 1.8, 5.6], [3.2, 1.6, 2.6], 30, 'Tadi masih sisa satu', 'Pemain kecil mengangkat satu jari', { subject: 'PEMAIN_KECIL', gaze: 'Rexlox' }),
	m('S14-06', 'line:REXLOX_001-4', 'CLOSE', [3.4, 2.2, 4.4], [4.4, 2.0, 2.2], 28, 'Iya.', 'Rexlox mengangguk lega', { subject: 'REXLOX' }),
	m('S14-07', 'line:PEMAIN_KECIL_002-4', 'TWO-SHOT', [3.8, 2.3, 7.6], [3.8, 1.8, 2.4], 34, 'Nggak kita pakai.', 'Senyum keduanya; bus datang di belakang', { subject: ['PEMAIN_KECIL', 'REXLOX'] }),
	m('S14-08', 512, 'WIDE', [3.0, 2.2, -0.6], [6.0, 1.4, 4.0], 38, 'Bus berhenti, pintu terbuka', 'Lampu rem, pintu bergeser, pengemudi di ambang', { exceptions: off('aksi tanpa dialog', 512, 'line:PENGEMUDI_BUS_001') }),
	m('S14-09', 'line:PENGEMUDI_BUS_001-4', 'MEDIUM 3/4', [3.8, 2.4, 1.4], [6.1, 2.0, 3.1], 30, 'Mau ikut?', 'Pengemudi melambai ke dalam bus', { subject: 'PENGEMUDI_BUS', gaze: 'Rexlox' }),
	m('S14-10', 'line:PENGEMUDI_BUS_002+10', 'TWO-SHOT', [4.6, 2.4, -0.6], [5.2, 1.9, 2.8], 34, 'Kali ini lewat pintu saja', 'Pengemudi menunjuk pintu; Rexlox tertawa', { subject: ['PENGEMUDI_BUS', 'REXLOX'] }),
	m('S14-11', 698, 'MEDIUM 3/4', [3.6, 2.2, 0.2], [5.4, 2.2, 3.4], 34, 'Naik lewat pintu, menoleh ke pemain kecil', 'Kaki menapaki tangga; tangan melambai', { subject: 'REXLOX', exceptions: off('aksi tanpa dialog') }),
	m('S14-12', 760, 'WIDE', [-2.0, 2.6, -1.0], [4.0, 1.8, 4.0], 40, 'Bus melaju melewati kota yang ramai', 'Pemain kecil melambai; bus bergerak di depan toko seberang jalan', { cam2: [-2.8, 2.6, -0.6], look2: [-4.0, 1.8, 4.4], hold: true, exceptions: off('penutup tanpa dialog') }),
];
