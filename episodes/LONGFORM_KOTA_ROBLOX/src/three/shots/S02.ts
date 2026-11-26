import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/**
 * S02 — PAGI PALING MENYENANGKAN. Kamar (kasur kiri, lampu gantung (−0,7; −0,6), jendela di dinding
 * belakang x 1,7) → jalan kampung-kota (kios koran kiri, pagar rendah melintang di x 3,6, jalan raya di
 * depan, toko di seberang). Tiga lapis kedalaman warga di jalan.
 */
const r = shotIn('ROOM');
const s = shotIn('STREET');
export const SHOTS: ShotSpec[] = [
	r('S02-01', 0, 'WIDE', [2.6, 2.2, 3.8], [-1.8, 1.3, -1.4], 42, 'Pagi di kamar: Rexlox bangun dalam tubuh R6', 'Duduk di tepi kasur menatap tangan kotaknya; lampu gantung, tirai, cahaya pagi', { exceptions: off('kalimat pendek pertama di wide', 'line:REXLOX_001', 'lineEnd:REXLOX_001') }),
	r('S02-02', 'lineEnd:REXLOX_001', 'MEDIUM 3/4', [-1.2, 1.9, 1.9], [-2.4, 1.75, -1.05], 32, 'Tangan kotak, kaki kotak', 'Membalik tangan, menunduk ke kaki', { subject: 'REXLOX', gaze: 'tangan → kaki' }),
	r('S02-03', 'line:REXLOX_002-4', 'CLOSE', [-1.6, 1.85, 0.9], [-2.4, 1.85, -1.05], 30, 'Tunggu…', 'Mata melebar, alis naik', { subject: 'REXLOX' }),
	r('S02-04', 'lineEnd:REXLOX_002+6', 'MEDIUM 3/4', [1.4, 2.3, 3.4], [-0.75, 2.2, -0.55], 38, 'Mencoba melompat di bawah lampu', 'Berdiri, berjalan ke tengah, jongkok, lompat', { cam2: [1.0, 2.4, 3.0], exceptions: off('aksi tanpa dialog') }),
	r('S02-05', 190, 'CLOSE', [0.6, 2.9, 1.8], [-0.75, 2.8, -0.55], 34, 'Kepala membentur lampu', 'Lampu berayun, Rexlox mengusap kepala', { shake: 0.4, contact: 'kepala ↔ kap lampu (f196)', audio: 'bonk', exceptions: off('aksi tanpa dialog', 190, 'line:REXLOX_003') }),
	r('S02-06', 'line:REXLOX_003-2', 'MEDIUM 3/4', [0.7, 2.3, 2.6], [-0.75, 2.05, -0.55], 32, 'Ini baru bangun tidur!', 'Sakit berubah jadi girang, dua tangan terangkat', { subject: 'REXLOX' }),
	r('S02-07', 318, 'TRACK', [1.8, 1.0, 3.0], [0, 0.9, -1.2], 38, 'Berlari ke jendela', 'Kamera mengikuti dari samping-belakang', { track: 'REXLOX', exceptions: ex('away', 'mengikuti dari belakang ke jendela') }),
	r('S02-08', 370, 'OTS', [2.6, 2.6, -0.4], [1.7, 2.3, -4.2], 40, 'Tirai dibuka: kota sudah jadi Roblox', 'Tirai bergeser; gedung warna-warni, platform melayang', { cam2: [2.1, 2.5, -1.6], look2: [1.7, 3.2, -14], exceptions: ex('away', 'reveal dari balik bahu: kota adalah subjek'), transition: 'block wipe ke jalan' }),
	s('S02-09', 432, 'WIDE', [-13, 3.4, 10.4], [-4.4, 1.5, -1.0], 42, 'Jalan pagi: tiga lapis warga', 'Rexlox keluar pintu; warga lewat di depan, tengah, dan seberang jalan', { cam2: [-11.4, 3.2, 9.6], npc: 'berjalan, berdagang, membungkuk — tidak serempak', exceptions: off('wide pembuka jalan', 'line:WARGA_KORAN_001', 'line:WARGA_KORAN_001+20') }),
	s('S02-10', 'line:WARGA_KORAN_001+20', 'MEDIUM 3/4', [-3.0, 2.2, 4.0], [-4.4, 1.85, 0.5], 30, 'Koran kaku tidak bisa dilipat', 'Ibu pekerja menekan koran, koran memantul lurus', { subject: 'WARGA_KORAN', prop: 'koran kaku', gaze: 'koran → Rexlox' }),
	s('S02-11', 'line:REXLOX_004-4', 'TWO-SHOT', [-5.2, 2.5, 6.0], [-5.2, 1.8, 0.8], 34, 'Nggak usah dibuka!', 'Rexlox menepuk pinggang, telapak terbuka', { subject: ['REXLOX', 'WARGA_KORAN'] }),
	s('S02-12', 552, 'INSERT', [-4.0, 2.5, 3.0], [-4.4, 2.2, 0.8], 30, 'Koran masuk inventaris', 'Koran mengecil ke slot hotbar yang berkedip', { prop: 'koran → slot 1', ui: 'hotbar slot 1 terisi (f566)', exceptions: off('insert benda') }),
	s('S02-13', 600, 'TRACK', [-2.4, 1.5, 4.6], [1.0, 1.2, 0], 36, 'Rexlox berjalan riang melewati warga', 'Warga lewat di depan kamera; mobil melintas di belakang', { track: 'REXLOX', exceptions: ex('away', 'tracking samping-belakang tanpa dialog') }),
	s('S02-14', 'line:WARGA_PAGAR_001-4', 'MEDIUM 3/4', [1.6, 2.1, 4.2], [2.8, 1.8, 0.4], 30, 'Bisa begitu?', 'Warga lansia di depan pagar, heran', { subject: 'WARGA_PAGAR', gaze: 'Rexlox' }),
	s('S02-15', 'line:REXLOX_005-4', 'LOW', [0.2, 1.2, 3.8], [1.3, 2.0, 0.4], 34, 'Sekarang semuanya Roblox!', 'Dua tangan terangkat, badan memantul', { subject: 'REXLOX' }),
	s('S02-16', 'line:REXLOX_006-4', 'WIDE', [3.0, 2.4, 7.6], [3.4, 1.1, -0.2], 38, 'Contoh: dekati pagar dulu, baru lompat', 'Rexlox mendekat, berhenti di depan pagar, melompat, menoleh', { cam2: [3.4, 2.4, 7.0] }),
	s('S02-17', 'lineEnd:REXLOX_006+6', 'MEDIUM 3/4', [1.6, 2.1, 5.6], [3.4, 1.4, 0.8], 34, 'Warga lansia mencoba dan berhasil', 'Mendekat, lompat kecil, tertawa', { subject: 'WARGA_PAGAR', exceptions: off('aksi tanpa dialog') }),
];
