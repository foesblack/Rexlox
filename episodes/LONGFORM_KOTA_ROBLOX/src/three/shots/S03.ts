import type { ShotSpec } from '../shotTypes.ts';
import { off, shotIn } from './h.ts';

/** S03 — PEMILIK BARU. Ruang pengelolaan (dokumen tanggung jawab) → arena telur → panel pengambilalihan 2 dan 3. */
const o = shotIn('OFFICE');
const e = shotIn('EGG');
export const SHOTS: ShotSpec[] = [
	o('S03-01', 0, 'WIDE', [3.6, 3.0, 6.0], [-0.2, 1.6, -0.8], 38, 'Ruang pengelolaan: penawaran pengambilalihan', 'Rexlox duduk santai, Pengelola berdiri di samping dokumen', { cam2: [3.0, 2.8, 5.2], exceptions: off('wide ruang: kalimat pertama Pengelola, geografi', 'line:PENGELOLA_001') }),
	o('S03-02', 'line:PENGELOLA_001+24', 'MEDIUM 3/4', [0.4, 2.3, 3.6], [-2.2, 1.9, -0.2], 30, 'Pengelola profesional', 'Tangan menunjuk dokumen', { subject: 'PENGELOLA', gaze: 'Rexlox' }),
	o('S03-03', 'line:PENGELOLA_001+112', 'INSERT', [-3.4, 2.1, 2.2], [-4.0, 2.1, -1.0], 30, 'Dokumen: tanggung jawab memenuhi halaman', 'Baris jadwal, tim, layanan pemain', { anchor: 'doc', exceptions: off('insert dokumen: penjelasan Pengelola off-screen') }),
	o('S03-04', 'line:REXLOX_001-5', 'MEDIUM 3/4', [1.9, 2.1, 2.2], [0, 1.6, -1.5], 30, 'Mata Rexlox hanya ke harga', 'Jari mengetuk lengan kursi, tidak sabar', { subject: 'REXLOX', gaze: 'kolom harga' }),
	o('S03-05', 'line:PENGELOLA_002-4', 'TWO-SHOT', [1.2, 2.5, 4.6], [-1.0, 1.8, -0.8], 34, 'Pengelola mencoba menjelaskan', 'Rexlox sudah bangkit ke arah konsol', { subject: ['PENGELOLA', 'REXLOX'] }),
	o('S03-06', 'lineEnd:PENGELOLA_002-8', 'MEDIUM 3/4', [2.6, 2.3, 3.0], [0.4, 1.7, -0.1], 34, 'Bayar (wajah, tangan, konsol)', 'Rexlox menekan BAYAR sebelum kalimat selesai', { subject: 'REXLOX', exceptions: off('kalimat Pengelola terputus off-screen'), contact: 'tangan kanan menekan konsol' }),
	o('S03-07', 440, 'INSERT', [0, 2.2, 3], [0, 2.1, -0.4], 30, 'PEMBAYARAN BERHASIL', 'Pemilik berubah: REXLOX', { anchor: 'own', exceptions: off('insert transfer') }),
	o('S03-08', 'line:REXLOX_002+10', 'MEDIUM 3/4', [1.9, 2.2, 3.2], [0.3, 1.9, -0.1], 30, 'Sekarang kita mulai', 'Rexlox puas, Pengelola di belakang menurunkan dokumen', { subject: 'REXLOX' }),
	e('S03-09', 530, 'WIDE', [7.2, 4.2, 10.2], [0, 1.6, 0.4], 42, 'Arena telur: pemilik baru datang', 'Banner menyambut; Rexlox masuk, pemain berkumpul', { cam2: [5.2, 3.4, 8.6], npc: 'pemain berlari mendekat', transition: 'block wipe' }),
	e('S03-10', 'line:PEMAIN_TELUR_001-5', 'MEDIUM 3/4', [0.4, 2.2, 4.6], [-1.9, 1.9, 1.4], 30, 'Pemain Telur antusias', 'Melompat kecil, menunjuk mahkota', { subject: 'PEMAIN_TELUR', gaze: 'Rexlox' }),
	e('S03-11', 'line:REXLOX_003-4', 'MEDIUM 3/4', [-1.2, 2.2, 4.4], [0.6, 1.95, 1.0], 30, 'Janji besar', 'Rexlox melirik panel, lalu membuka tangan', { subject: 'REXLOX', gaze: 'pemain' }),
	e('S03-12', 'line:REXLOX_003+96', 'WIDE', [-4.4, 3.0, 7.0], [0.4, 1.5, 0.8], 40, 'Kerumunan meledak', 'Pemain melompat mengelilingi Rexlox, chat ramai', { npc: 'bersorak' }),
	e('S03-13', 'line:ADMIN_TELUR_001-4', 'TWO-SHOT', [1.8, 2.3, 5.2], [1.7, 1.8, 0.8], 32, 'Admin mengingatkan pelan', 'Admin Telur condong, suara rendah; Rexlox hanya setengah menoleh', { subject: ['ADMIN_TELUR', 'REXLOX'] }),
	e('S03-14', 'line:REXLOX_004-4', 'MEDIUM 3/4', [-0.8, 2.2, 4.4], [0.6, 1.95, 1.0], 30, 'Nggak usah pelit', 'Tangan menepis tanpa menatap', { subject: 'REXLOX' }),
	e('S03-15', 'lineEnd:REXLOX_004', 'WIDE', [-5.4, 3.4, 7.2], [0.4, 1.5, 0.4], 42, 'Hadiah pertama dibagikan', 'Telur berjatuhan, sorakan membesar', { cam2: [-4.4, 3.0, 6.4], npc: 'bersorak' }),
	e('S03-16', 'line:REXLOX_005-4', 'CLOSE', [0.4, 2.2, 3.8], [0.6, 2.0, 1.0], 28, 'Ternyata gampang', 'Senyum kecil untuk diri sendiri', { subject: 'REXLOX', cam2: [0.5, 2.15, 3.4] }),
	o('S03-17', 'line:NARATOR_001+8', 'INSERT', [0, 2.2, 3], [0, 2.1, -0.4], 30, 'Panel pengambilalihan kedua: GROW A GARDEN', 'Tombol BAYAR → DIALIHKAN', { anchor: 'own2', transition: 'block wipe' }),
	o('S03-18', 'line:NARATOR_001+84', 'INSERT', [0, 2.2, 3], [0, 2.1, -0.4], 30, 'Panel ketiga: STEAL A BRAINROT', 'Tombol BAYAR → DIALIHKAN', { anchor: 'own3' }),
	o('S03-19', 'line:NARATOR_001+154', 'WIDE', [3.2, 3.2, 5.6], [0, 2.0, -2.0], 40, 'Tiga layar, satu pemilik', 'Rexlox di kursi emas, tiga label REXLOX menyala', { cam2: [1.2, 2.7, 4.2], hold: true }),
];
