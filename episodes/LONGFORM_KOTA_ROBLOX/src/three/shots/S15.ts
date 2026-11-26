import type { ShotSpec } from '../shotTypes.ts';
import { off, shotIn } from './h.ts';

/**
 * S15 — JATAH SIAPA. Platform awal obby (tepi di x 3,4), papan aturan (1,2; 1,9; −2,3) menghadap +Z/+X,
 * pad berikutnya di kanan. Penutup berhenti pada dua orang yang membungkuk membaca.
 */
const g = shotIn('GAME');
export const SHOTS: ShotSpec[] = [
	g('S15-01', 0, 'WIDE', [-8.4, 3.6, 9.2], [1.6, 1.2, -0.6], 40, 'Di game Roblox sungguhan: obby baru', 'Teman berlari ke tepi; pemain lain melompat di pad jauh', { npc: 'pemain lain di pad', exceptions: off('wide pembuka', 0, 'line:TEMAN_001+10') }),
	g('S15-02', 'line:TEMAN_001+10', 'MEDIUM 3/4', [1.0, 2.2, 3.8], [2.7, 2.0, 0.6], 30, 'Ayo! Aku nemu obby baru', 'Teman di tepi platform, melambai', { subject: 'TEMAN', gaze: 'Rexlox' }),
	g('S15-03', 'line:TEMAN_002+20', 'TWO-SHOT', [0.0, 2.6, 7.4], [0.4, 1.6, 0.4], 34, 'Langsung saja. Tinggal respawn.', 'Teman jongkok siap lompat; Rexlox mendekat', { subject: ['TEMAN', 'REXLOX'] }),
	g('S15-04', 222, 'MEDIUM 3/4', [-3.2, 2.2, 3.4], [-1.6, 2.0, 0.6], 30, 'Rexlox berhenti', 'Kaki berhenti, mata ke papan aturan', { subject: 'REXLOX', gaze: 'papan aturan', exceptions: off('reaksi tanpa dialog') }),
	g('S15-05', 'line:TEMAN_003-4', 'MEDIUM 3/4', [1.0, 2.2, 3.8], [2.7, 2.0, 0.6], 30, 'Kok belum jalan?', 'Teman mengangkat bahu', { subject: 'TEMAN' }),
	g('S15-06', 'line:REXLOX_001-4', 'CLOSE', [1.5, 2.1, -1.7], [0.5, 1.95, -0.7], 28, 'Respawn-nya jatah sendiri…', 'Rexlox membaca dengan dahi berkerut', { subject: 'REXLOX' }),
	g('S15-07', 'lineEnd:REXLOX_001+4', 'INSERT', [2.4, 1.9, 0.2], [1.2, 1.9, -2.3], 30, 'Papan aturan', 'RESPAWN: BACA DI BAWAH', { anchor: 'board', ui: 'ATURAN OBBY', exceptions: off('insert papan') }),
	g('S15-08', 'line:REXLOX_002-4', 'TWO-SHOT', [0.6, 2.4, 5.6], [1.4, 1.7, -0.2], 34, '…atau satu server?', 'Rexlox menunjuk papan; teman membeku di tepi', { subject: ['REXLOX', 'TEMAN'] }),
	g('S15-09', 'lineEnd:REXLOX_002+6', 'MEDIUM 3/4', [1.4, 2.0, 4.0], [2.6, 1.6, 0.6], 32, 'Teman mundur dari tepi', 'Langkah mundur, lengan terayun', { subject: 'TEMAN', exceptions: off('reaksi tanpa dialog', 'lineEnd:REXLOX_002+6', 'line:TEMAN_004') }),
	g('S15-10', 'line:TEMAN_004-4', 'TWO-SHOT', [2.6, 2.3, -1.6], [1.2, 1.8, -0.4], 32, 'Coba baca dulu.', 'Teman menunjuk papan, berjalan ke samping Rexlox', { subject: ['TEMAN', 'REXLOX'] }),
	g('S15-11', 'lineEnd:TEMAN_004+10', 'WIDE', [-4.8, 2.8, 5.8], [1.0, 1.4, -1.2], 38, 'Keduanya membungkuk membaca', 'Diam yang lucu; obby menunggu', { hold: true, exceptions: off('penutup tanpa dialog') }),
];
