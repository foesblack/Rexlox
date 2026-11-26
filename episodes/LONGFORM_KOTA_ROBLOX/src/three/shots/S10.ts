import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/**
 * S10 — RENCANA BISA DIIKUTI. Persimpangan jalur: kelompok di depan (z 3–5) menghadap kamera, jalur di
 * belakang mereka: A merah kiri (x −8, celah + bangunan bawah), C hijau tangga pola (x −3), pusat (x 2) ke
 * pintu (z −11), B biru di balik gedung kanan (x 9,4). Tumpukan kuning di samping petugas (−4,8; 3,0);
 * cadangan diletakkan di samping jalur tengah (3,9; −2,4).
 */
const r = shotIn('ROUTES');
export const SHOTS: ShotSpec[] = [
	r('S10-01', 0, 'WIDE', [0, 4.8, 13.4], [0, 1.4, -4.0], 44, 'Persimpangan: tiga jalur dan pintu pusat di belakang kelompok', 'Kelompok berkumpul; jalur terlihat nyata', { npc: 'warga menonton dari tepi', exceptions: off('wide pembuka', 0, 'line:REXLOX_001+24') }),
	r('S10-02', 'line:REXLOX_001+24', 'MEDIUM 3/4', [1.8, 2.3, 6.2], [0.4, 2.0, 3.0], 30, 'Tiga sakelar membuka pintu pusat', 'Rexlox menunjuk kiri, kanan, lalu pintu', { subject: 'REXLOX', gaze: 'jalur A → B → pintu' }),
	r('S10-03', 'line:REXLOX_001+128', 'OTS', [1.0, 2.7, 4.8], [2.0, 2.4, -11], 34, 'Pintu pusat di ujung jalur tengah', 'Dari bahu Rexlox: celah, dudukan, pintu', { exceptions: off('bingkai dari bahu Rexlox ke pintu') }),
	r('S10-04', 'line:PETUGAS_JALAN_001-4', 'MEDIUM 3/4', [-2.0, 2.3, 6.4], [-3.4, 2.0, 3.6], 30, 'Jembatan disambung dari bangunan bawah', 'Petugas menunjuk ke kiri', { subject: 'PETUGAS_JALAN', gaze: 'bangunan bawah' }),
	r('S10-05', 'line:PETUGAS_JALAN_001+52', 'WIDE', [-5.4, 3.4, 4.2], [-9.0, 1.0, -4.4], 38, 'Jalur A: celah dan bangunan bawah', 'Garis pandang petugas ke tempat nyata', { exceptions: off('wide lokasi: petugas off-screen') }),
	r('S10-06', 'line:PENGEMUDI_BUS_001-4', 'MEDIUM 3/4', [5.8, 2.3, 6.6], [4.4, 2.0, 3.8], 30, 'Ada jalan servis di belakang gedung', 'Pengemudi menunjuk ke kanan', { subject: 'PENGEMUDI_BUS', gaze: 'gedung kanan' }),
	r('S10-07', 'line:PENGEMUDI_BUS_001+84', 'WIDE', [11.8, 3.6, 4.2], [8.6, 1.0, -6.0], 38, 'Jalur B: jalan servis, tanpa platform bergerak', 'Jalan di balik gedung, puing berserakan', { exceptions: off('wide lokasi: pengemudi off-screen') }),
	r('S10-08', 'line:PEMAIN_KECIL_001-4', 'MEDIUM 3/4', [-0.2, 1.8, 6.6], [-1.4, 1.6, 4.4], 30, 'Ini bukan tangga biasa', 'Pemain kecil menunjuk tangga hijau', { subject: 'PEMAIN_KECIL', gaze: 'tangga hijau' }),
	r('S10-09', 'line:PEMAIN_KECIL_001+64', 'INSERT', [0.6, 2.6, -0.4], [-3.0, 1.2, -4.4], 34, 'Tangga pola: balok naik bergantian', 'Lima anak tangga naik-turun', { exceptions: off('insert lokasi') }),
	r('S10-10', 'line:REXLOX_002-4', 'TWO-SHOT', [-0.8, 2.4, 7.6], [-0.5, 1.8, 3.6], 34, 'Kamu sudah lihat polanya?', 'Rexlox bertanya — kali ini mendengarkan', { subject: ['REXLOX', 'PEMAIN_KECIL'] }),
	r('S10-11', 'line:PEMAIN_KECIL_002-4', 'MEDIUM 3/4', [-0.2, 1.8, 6.4], [-1.4, 1.6, 4.4], 30, 'Dua naik. Satu turun. Terus ulang.', 'Jari menghitung mengikuti tangga', { subject: 'PEMAIN_KECIL' }),
	r('S10-12', 'lineEnd:PEMAIN_KECIL_002+6', 'INSERT', [0.6, 2.6, -0.4], [-3.0, 1.2, -4.4], 34, 'Pola terbukti', 'Dua anak tangga naik, satu turun', { exceptions: off('insert lokasi') }),
	r('S10-13', 'line:PETUGAS_JALAN_002-4', 'TWO-SHOT', [-2.4, 2.4, 7.8], [-4.0, 1.4, 3.2], 34, 'Ini cukup?', 'Petugas menepuk tumpukan balok kuning', { subject: ['PETUGAS_JALAN'], prop: 'tumpukan kuning (8)' }),
	r('S10-14', 'line:REXLOX_003-4', 'MEDIUM 3/4', [-1.4, 2.3, 6.4], [0.4, 2.0, 3.0], 30, 'Kita sisakan sebagian', 'Rexlox menunjuk tempat cadangan', { subject: 'REXLOX', gaze: 'tempat cadangan' }),
	r('S10-15', 1338, 'WIDE', [-1.6, 3.4, 7.6], [1.4, 1.0, -0.2], 40, 'Empat balok kuning disisihkan (ditanam untuk S12)', 'Rexlox menyimpan 4 balok ke inventaris, meletakkannya di samping celah jalur tengah', { prop: 'cadangan 4', ui: 'CADANGAN 4', exceptions: off('aksi tanpa dialog') }),
	r('S10-16', 1420, 'WIDE', [-4.4, 4.4, 5.0], [-8.6, 0.4, -4.0], 38, 'Montase: jembatan A bertambah balok demi balok', 'Petugas membangun, dua warga menahan', { hold: true, cam2: [-5.0, 4.0, 4.4], exceptions: off('narator di atas montase') }),
	r('S10-17', 1560, 'MEDIUM 3/4', [11.8, 2.6, 0.8], [9.4, 1.2, -3.6], 34, 'Montase: pengemudi membersihkan jalan servis', 'Puing diangkat dan hilang satu per satu', { exceptions: off('narator di atas montase') }),
	r('S10-18', 1700, 'WIDE', [-0.6, 2.4, 3.8], [-3.0, 1.2, -3.6], 38, 'Montase: pemain kecil menghafal pola', 'Mengangguk mengikuti irama tangga', { exceptions: off('narator di atas montase') }),
	r('S10-19', 1840, 'HIGH', [0, 8.4, 12.4], [0, 0.6, -5.0], 44, 'Semua di jalurnya; jembatan A tersambung', 'Petugas di A, pengemudi di B, pemain kecil di C, Rexlox di jalur tengah', { hold: true, exceptions: ex('away', 'wide tinggi penutup: posisi jalur adalah subjek') }),
];
