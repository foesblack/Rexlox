import type { ShotSpec } from '../shotTypes.ts';
import { shotIn } from './h.ts';

/** S10 — KEMBALIKAN GAMENYA. Ruang pengelolaan malam: Rexlox kiri (−2.4, 0.4), admin sebagai proyeksi panggilan di kanan. */
const o = shotIn('OFFICE');
const rex = [0.4, 2.2, 3.8] as [number, number, number];
export const SHOTS: ShotSpec[] = [
	o('S10-01', 0, 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Pesan diketik lalu dihapus', 'Kata "Maaf" muncul, hilang, lalu tombol TELEPON', { anchor: 'pesan' }),
	o('S10-02', 44, 'MEDIUM 3/4', [-0.4, 2.2, 3.8], [-2.4, 1.95, 0.4], 30, 'Panggilan yang sulit', 'Menarik napas, menekan telepon', { subject: 'REXLOX', prop: 'ponsel' }),
	o('S10-03', 'line:ADMIN_TELUR_001-5', 'MEDIUM 3/4', [-1.0, 2.2, 3.2], [0.4, 1.9, 0.0], 30, 'Ada apa?', 'Proyeksi Admin Telur muncul, berjarak', { subject: 'ADMIN_TELUR', gaze: 'Rexlox' }),
	o('S10-04', 'line:REXLOX_001-4', 'MEDIUM 3/4', rex, [-2.4, 1.95, 0.4], 30, 'Aku butuh bantuan', 'Canggung, mata turun lalu naik', { subject: 'REXLOX' }),
	o('S10-05', 'line:ADMIN_TELUR_002-4', 'MEDIUM 3/4', [-1.0, 2.2, 3.2], [0.4, 1.9, 0.0], 30, 'Kami sudah melihat', 'Serius, tanpa bergerak', { subject: 'ADMIN_TELUR' }),
	o('S10-06', 'line:REXLOX_002-4', 'TWO-SHOT', [-0.8, 2.5, 5.0], [-1.0, 1.8, 0.2], 34, 'Kebiasaan lama', 'Tangan sudah membuka tawaran uang', { subject: ['REXLOX', 'ADMIN_TELUR'] }),
	o('S10-07', 'lineEnd:REXLOX_002-10', 'CLOSE', [-1.0, 2.2, 3.4], [-2.4, 2.0, 0.4], 28, 'Berhenti sendiri', 'Kalimat putus, tangan turun, mata ke tombol pengalihan', { subject: 'REXLOX', hold: true }),
	o('S10-08', 'line:REXLOX_003+20', 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Tombol pengalihan kepemilikan', 'ALIHKAN KEPEMILIKAN, belum ditekan', { anchor: 'alih', exceptions: [{ rule: 'speaker', from: 'line:REXLOX_003+20', to: 'line:REXLOX_003+58', reason: 'insert tombol: kata "Tunggu" off-screen' }] }),
	o('S10-09', 'lineEnd:REXLOX_003+4', 'MEDIUM 3/4', [-0.8, 2.3, 4.4], [-2.4, 1.8, 0.6], 34, 'Mahkota dilepas', 'Dua tangan mengangkat mahkota, menaruhnya di meja', { subject: 'REXLOX', contact: 'mahkota menyentuh meja', hold: true }),
	o('S10-10', 'line:REXLOX_004-4', 'CLOSE', [-1.0, 2.2, 3.4], [-2.4, 2.0, 0.4], 28, 'Jujur', 'Menatap Admin Telur, suara pelan', { subject: 'REXLOX', hold: true }),
	o('S10-11', 'line:ADMIN_TELUR_003-4', 'CLOSE', [-0.6, 2.2, 2.8], [0.4, 2.0, 0.0], 28, 'Mereka juga ingin bermain', 'Wajah melunak sedikit', { subject: 'ADMIN_TELUR' }),
	o('S10-12', 'line:REXLOX_005-4', 'MEDIUM 3/4', rex, [-2.4, 1.95, 0.4], 30, 'Aku baru melihatnya', 'Menyesal, menunduk lalu menatap', { subject: 'REXLOX' }),
	o('S10-13', 'line:ADMIN_ACARA_001-8', 'WIDE', [0.2, 2.7, 6.6], [0.6, 1.7, 0.2], 40, 'Admin lain bergabung', 'Dua proyeksi menyala', { cam2: [0.4, 2.6, 6.2] }),
	o('S10-14', 'line:ADMIN_ACARA_001+36', 'MEDIUM 3/4', [0.8, 2.2, 3.6], [2.2, 1.9, 0.5], 30, 'Syarat yang tegas', 'Tangan menggariskan rencana', { subject: 'ADMIN_ACARA', gaze: 'Rexlox' }),
	o('S10-15', 'line:ADMIN_ACARA_001+146', 'MEDIUM 3/4', rex, [-2.4, 1.95, 0.4], 32, 'Rexlox mendengarkan sampai selesai', 'Tidak memotong, mengangguk kecil', { subject: 'REXLOX', exceptions: [{ rule: 'speaker', reason: 'reaksi pendengar: suara Admin Acara off-screen' }, { rule: 'margin', reason: 'reaksi pendengar' }] }),
	o('S10-16', 'line:REXLOX_006-4', 'CLOSE', [-1.0, 2.2, 3.4], [-2.4, 2.0, 0.4], 28, 'Kalian yang pegang', 'Mantap, satu anggukan', { subject: 'REXLOX' }),
	o('S10-17', 'lineEnd:REXLOX_006', 'WIDE', [-0.4, 2.8, 6.0], [0.8, 2.2, -0.6], 42, 'Panel pengalihan muncul di layar para admin', 'Tiga panel menyala di depan mereka', { cam2: [-0.1, 2.7, 5.6] }),
	o('S10-18', 'line:ADMIN_KEBUN_001-4', 'MEDIUM 3/4', [2.6, 2.2, 3.4], [3.9, 1.9, 0.0], 30, 'Terkejut', 'Menatap panel, lalu Rexlox', { subject: 'ADMIN_KEBUN' }),
	o('S10-19', 'line:REXLOX_007-4', 'MEDIUM 3/4', rex, [-2.4, 1.95, 0.4], 30, 'Aku kembalikan. Gratis.', 'Tenang, bahu rileks', { subject: 'REXLOX' }),
	o('S10-20', 'lineEnd:REXLOX_007', 'MEDIUM 3/4', [-0.6, 2.4, 4.0], [-2.6, 1.7, 0.6], 34, 'Mengonfirmasi satu per satu', 'Tiga tekanan; label pemilik di atas namanya menghilang', { subject: 'REXLOX', contact: 'tiga tekanan konsol', hold: true }),
	o('S10-21', 1498, 'INSERT', [0, 2, 3], [0, 2, 0], 30, 'Kepemilikan beralih', 'Tiga baris: TIM ADMIN', { anchor: 'tiga' }),
	o('S10-22', 'line:REXLOX_008-3', 'MEDIUM 3/4', rex, [-2.4, 1.95, 0.4], 30, 'Sisa Robuxku juga', 'Membuka tangan, tanpa pamer', { subject: 'REXLOX' }),
	o('S10-23', 'line:REXLOX_008+74', 'TWO-SHOT', [-0.8, 2.5, 5.0], [-1.0, 1.8, 0.2], 34, 'Dana diserahkan', 'Admin Telur mendengar', { subject: ['REXLOX', 'ADMIN_TELUR'] }),
	o('S10-24', 'line:ADMIN_TELUR_004-4', 'MEDIUM 3/4', [-1.0, 2.2, 3.2], [0.4, 1.9, 0.0], 30, 'Pemain belum tentu percaya', 'Hati-hati, jujur', { subject: 'ADMIN_TELUR' }),
	o('S10-25', 'line:REXLOX_009-4', 'CLOSE', [-1.0, 2.2, 3.4], [-2.4, 2.0, 0.4], 28, 'Aku bantu sampai selesai', 'Menerima', { subject: 'REXLOX' }),
	o('S10-26', 'lineEnd:REXLOX_009-6', 'WIDE', [0.0, 2.6, 6.8], [-0.4, 1.5, 0.2], 40, 'Mahkota tertinggal di meja', 'Rexlox tanpa mahkota menghadap tiga admin', { cam2: [-0.6, 2.2, 5.6], hold: true }),
];
