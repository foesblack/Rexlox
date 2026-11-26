import type { ShotSpec } from '../shotTypes.ts';
import { off, shotIn } from './h.ts';

/** S05 — PEMBERIAN PERTAMA. Panggung kecil di plaza arena telur; gembira sungguhan dulu, lalu "terus cari apa?". */
const s = shotIn('EGG');
export const SHOTS: ShotSpec[] = [
	s('S05-01', 0, 'WIDE', [-6.6, 3.4, 8.8], [0.2, 1.6, 0.8], 42, 'Event dimulai, pemain berdesakan', 'Rexlox naik panggung kecil, kerumunan mendekat', { cam2: [-5.4, 3.0, 7.8], npc: 'berdesakan melihat hadiah' }),
	s('S05-02', 'line:REXLOX_001+14', 'MEDIUM 3/4', [1.8, 2.6, 4.4], [0, 2.3, 0.6], 30, 'Siapa yang lama mencari?', 'Rexlox meriah, tangan ke pemain', { subject: 'REXLOX' }),
	s('S05-03', 'line:PEMAIN_TELUR_001-4', 'MEDIUM 3/4', [-0.6, 2.2, 4.6], [-2.4, 1.9, 1.5], 30, 'Tinggal satu lagi', 'Memeluk telur biasa, satu tangan terangkat', { subject: 'PEMAIN_TELUR', prop: 'telur biasa', gaze: 'Rexlox' }),
	s('S05-04', 'line:REXLOX_002-4', 'MEDIUM 3/4', [1.4, 2.6, 4.2], [0, 2.3, 0.6], 30, 'Nggak perlu menunggu', 'Tangan terangkat memberi perintah', { subject: 'REXLOX' }),
	s('S05-05', 'lineEnd:REXLOX_002-2', 'WIDE', [5.6, 3.4, 8.2], [0, 1.4, 1.4], 42, 'Cahaya penetasan memenuhi arena', 'Telur langka turun ke setiap pemain, cangkang bercahaya', { cam2: [4.6, 3.0, 7.2], npc: 'bersorak' }),
	s('S05-06', 382, 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Koleksi berubah lengkap', 'Kisi koleksi 15/16 → 16/16', { anchor: 'koleksi', audio: 'ting berurutan' }),
	s('S05-07', 412, 'WIDE', [-4.8, 2.4, 6.4], [0.6, 1.5, 1.4], 38, 'Gembira sungguhan', 'Melompat, memamerkan peliharaan baru', { npc: 'bersorak' }),
	s('S05-08', 'line:PEMAIN_A_001-5', 'TWO-SHOT', [3.6, 2.3, 5.6], [3.6, 1.8, 1.6], 34, 'Akhirnya dapat!', 'Pemain A dan B gembira', { subject: ['PEMAIN_A', 'PEMAIN_B'] }),
	s('S05-09', 'lineEnd:PEMAIN_B_001+2', 'MEDIUM 3/4', [1.0, 2.6, 4.0], [0, 2.3, 0.6], 30, 'Rexlox membaca pujian', 'Memperbesar jendela chat, tersenyum', { subject: 'REXLOX', gaze: 'jendela chat', prop: 'chat' }),
	s('S05-10', 606, 'INSERT', [-1.2, 2.8, 2.0], [-1.9, 2.7, -0.2], 30, 'Chat: ADMIN TERBAIK', 'Pesan pujian bergulir', { anchor: 'chat', dist: 2.5 }),
	s('S05-11', 'line:PEMAIN_A_002-12', 'TWO-SHOT', [3.8, 2.3, 5.4], [3.6, 1.8, 1.6], 34, 'Jeda: terus cari apa?', 'Keduanya berhenti, melihat sekeliling', { subject: ['PEMAIN_A', 'PEMAIN_B'], hold: true }),
	s('S05-12', 'line:PEMAIN_B_002-3', 'MEDIUM 3/4', [2.8, 2.2, 4.6], [4.5, 1.9, 1.7], 30, 'Punyaku juga sudah semua', 'Pemain B membuka koleksinya, bahu turun', { subject: 'PEMAIN_B' }),
	s('S05-13', 'line:PEMAIN_A_003-3', 'MEDIUM 3/4', [4.2, 2.2, 4.6], [2.8, 1.9, 1.6], 30, 'Pindah dulu?', 'Santai, ibu jari ke luar arena', { subject: 'PEMAIN_A' }),
	s('S05-14', 'lineEnd:PEMAIN_A_003-2', 'WIDE', [-3.4, 2.6, 6.2], [2.6, 1.6, 1.8], 42, 'Dua pemain pergi; Rexlox tidak melihat', 'Rexlox di depan menatap chat, dua pemain berjalan keluar di belakang', { cam2: [-2.9, 2.5, 5.8], exceptions: off('ekor kalimat Pemain A, wide'), hold: true }),
	s('S05-15', 872, 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Jumlah pemain turun sedikit', 'PEMAIN PUBLIK 18.420 → 18.402', { anchor: 'jumlah' }),
];
