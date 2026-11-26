import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/**
 * S01 — TINGGAL SATU (cold open, cermin S08). Bahaya di frame pertama: bus miring di segmen yang
 * bergeser, pengemudi di pintu, Rexlox di ujung segmen. Lompat → tangan menangkap tepi balkon →
 * 2 → 1 → mata Rexlox → narator, kamera mundur memperlihatkan kota yang sudah jadi Roblox.
 */
const o = shotIn('OVERPASS');
export const SHOTS: ShotSpec[] = [
	o('S01-01', 0, 'MEDIUM 3/4', [4.6, 6.6, 6.2], [6.8, 5.8, 1.2], 32, 'Bahaya langsung: bus miring, pengemudi menahan', 'Pengemudi di pintu, tangan terulur ke Rexlox; segmen berderit', { subject: 'PENGEMUDI_BUS', gaze: 'Rexlox', exceptions: off('9 frame pertama sebelum kalimat', 0, 'line:PENGEMUDI_BUS_001') }),
	o('S01-02', 'line:REXLOX_001-4', 'MEDIUM 3/4', [9.8, 6.6, 4.8], [8.2, 6.5, 0.9], 30, 'Rexlox yakin bisa respawn', 'Tangan di pinggang, lalu menoleh ke balkon', { subject: 'REXLOX', gaze: 'pengemudi → balkon' }),
	o('S01-03', 168, 'WIDE', [9.6, 6.2, 12.4], [9.8, 5.0, 0], 40, 'Lompatan', 'Mundur, lari, lompat; balkon di kanan, jalan jauh di bawah', { exceptions: off('ekor kalimat dan aksi lompat', 168, 'lineEnd:REXLOX_001'), audio: 'whoosh' }),
	o('S01-04', 208, 'INSERT', [10.0, 6.7, 2.4], [11.2, 6.0, 0], 24, 'Telapak tergelincir di tepi balkon', 'Dua tangan menahan di tepi; satu tergeser lalu mencengkeram', { contact: 'dua tangan di tepi pelat balkon', exceptions: off('insert tangan: sistem off-screen') }),
	o('S01-05', 'line:SISTEM_001+16', 'INSERT', [-9, 8.2, 3.2], [-9, 8.4, -2.0], 30, 'RESPAWN KOTA: 1', 'Angka merah 1 berkedip', { ui: 'RESPAWN KOTA 2 → 1', exceptions: off('insert papan') }),
	o('S01-06', 'line:REXLOX_002-4', 'CLOSE', [8.9, 5.6, 3.4], [10.7, 6.0, 0.1], 24, 'Satu… buat siapa?', 'Close-up mata: dari papan ke warga di bawah', { subject: 'REXLOX', gaze: 'papan → warga' }),
	o('S01-07', 'lineEnd:REXLOX_002', 'HIGH', [10.2, 7.0, -0.8], [5.0, 0.8, 8.0], 42, 'Warga di bawah menengadah', 'Kerumunan kecil di jalan tertutup', { exceptions: ex('away', 'pandangan ke bawah dari balkon') }),
	o('S01-08', 'line:NARATOR_001+30', 'WIDE', [2, 8.6, 15], [8.4, 5.2, 0], 40, 'Narator: kamera mundur, kota yang sudah jadi Roblox', 'Rexlox kecil menggantung; platform melayang di langit', { cam2: [-10, 15, 30], hold: true, exceptions: off('narator di atas wide') }),
	o('S01-09', 'line:NARATOR_001+190', 'WIDE', [-10, 15, 30], [8, 9, -10], 40, '…kesempatan mengulang bukan milikmu sendiri', 'Kamera naik ke langit, cahaya putih ke pagi sebelumnya', { cam2: [-8, 17, 26], look2: [10, 14, -30], transition: 'kilau putih', exceptions: off('narator di atas wide') }),
];
