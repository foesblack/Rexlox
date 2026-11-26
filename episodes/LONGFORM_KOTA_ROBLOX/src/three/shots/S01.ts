import type { ShotSpec } from '../shotTypes.ts';
import { off, shotIn } from './h.ts';

/**
 * S01 — SEMUA MEMANGGIL NAMAMU (cold open dari rangkaian S06). Panggung emas arena acara: Rexlox di
 * tengah panggung (0, −2.4), tiga layar game mengelilinginya, pemain di bawah panggung (z 1…3).
 */
const s = shotIn('EVENT');
export const SHOTS: ShotSpec[] = [
	s('S01-01', 0, 'WIDE', [5.2, 3.6, 6.6], [0, 2.1, -2.6], 40, 'Langsung konflik: Rexlox di panggung emas, tiga layar hitung mundur', 'Rexlox membuka tangan ke pemain; sepatu emas berkilau', { cam2: [4.2, 3.2, 5.0], npc: 'kerumunan menunggu, tidak serempak', exceptions: off('wide pembuka: wajah kecil, geografi panggung') }),
	s('S01-02', 72, 'MEDIUM 3/4', [1.4, 2.7, 1.6], [0, 2.6, -2.4], 30, 'Rexlox menikmati perhatian', 'Dada dibusungkan, senyum percaya diri', { subject: 'REXLOX', gaze: 'kerumunan' }),
	s('S01-03', 'lineEnd:REXLOX_001-4', 'INSERT', [-0.8, 2.9, -0.4], [-2.6, 2.75, -3.3], 30, 'Notifikasi menutup layar pertama', 'Kartu merah muncul di layar Steal An Egg', { anchor: 'panel1', dist: 3.4, exceptions: off('insert layar: Pemain Telur mulai bicara off-screen'), audio: 'notifikasi' }),
	s('S01-04', 'line:PEMAIN_TELUR_001+16', 'MEDIUM 3/4', [-1.2, 2.3, -1.2], [-2.4, 1.9, 1.3], 30, 'Tuntutan 1: telur', 'Pemain Telur menagih, dua tangan terbuka', { subject: 'PEMAIN_TELUR', gaze: 'Rexlox di panggung' }),
	s('S01-05', 'line:PEMAIN_KEBUN_001-3', 'MEDIUM 3/4', [0.9, 2.3, -1.0], [2.4, 1.9, 1.4], 30, 'Tuntutan 2: kebun', 'Pemain Kebun kesal; layar kedua berkedip di arah pandang', { subject: 'PEMAIN_KEBUN', gaze: 'Rexlox' }),
	s('S01-06', 'line:PEMAIN_BRAINROT_001-12', 'INSERT', [0.6, 3.2, -0.6], [2.6, 2.75, -3.3], 30, 'Layar ketiga memenuhi bingkai', 'Hitung mundur Steal a Brainrot merah', { anchor: 'panel3', dist: 2.6, exceptions: off('insert layar: teriakan dari kerumunan off-screen') }),
	s('S01-07', 'line:PEMAIN_BRAINROT_001+10', 'MEDIUM 3/4', [-0.6, 2.5, -0.9], [0.4, 1.95, 2.7], 30, 'Tuntutan 3: teriakan dari kerumunan', 'Pemain Brainrot meneriakkan admin abuse dengan tangan terangkat', { subject: 'PEMAIN_BRAINROT', gaze: 'Rexlox' }),
	s('S01-08', 'line:REXLOX_002-3', 'MEDIUM 3/4', [1.6, 2.8, 1.4], [0, 2.6, -2.4], 32, 'Rexlox kewalahan', 'Mata berpindah dari layar ke layar, tangan menahan, badan ikut berputar', { subject: 'REXLOX', gaze: 'layar 1 → 2 → 3' }),
	s('S01-09', 'line:REXLOX_002+84', 'MEDIUM 3/4', [-2.2, 2.7, 0.8], [-0.4, 2.2, -2.2], 34, 'Keputusan: tombol besar (wajah, tangan, konsol)', 'Menatap tombol → tangan turun → tekan', { subject: 'REXLOX', contact: 'tangan kanan menekan tombol konsol', prop: 'konsol', ui: undefined }),
	s('S01-10', 595, 'INSERT', [0, 2.7, 0], [0, 2.75, -3.3], 30, 'INSERT: BAGIKAN SEMUA HADIAH', 'Tombol berubah menjadi SEDANG DIBAGIKAN', { anchor: 'big', exceptions: off('insert pilihan: kata "Nah!" off-screen') }),
	s('S01-11', 622, 'MEDIUM 3/4', [1.5, 2.7, 1.5], [0, 2.6, -2.4], 30, 'Rexlox memaksakan yakin', 'Senyum dipaksakan ke pemain', { subject: 'REXLOX' }),
	s('S01-12', 'lineEnd:REXLOX_003', 'WIDE', [0.5, 4.6, -4.4], [0, 1.3, 4.4], 46, 'Hujan hadiah, kerumunan bersorak (dari belakang Rexlox)', 'Hadiah jatuh; pemain melompat tidak serempak; Rexlox di tepi bingkai', { exceptions: [{ rule: 'away', reason: 'bingkai dari punggung Rexlox: kerumunan adalah subjek, tanpa dialog' }], cam2: [1.2, 4.9, -4.4], npc: 'bersorak' }),
	s('S01-13', 'line:NARATOR_001-6', 'CLOSE', [1.0, 2.9, 0.4], [0, 2.6, -2.4], 28, 'Rexlox tersenyum lega', 'Bahu turun, menengok ke angka pemain', { subject: 'REXLOX', gaze: 'angka pemain di sudut' }),
	s('S01-14', 'line:NARATOR_001+120', 'WIDE', [-6.4, 3.0, 5.6], [0.4, 1.4, 0.6], 42, 'Angka pemain sempat naik lalu turun', 'Beberapa pemain di tepi mulai berjalan pergi di balik sorakan', { cam2: [-5.6, 2.7, 5.0], npc: 'tiga warga meninggalkan arena' }),
	s('S01-15', 'lineEnd:NARATOR_001-30', 'INSERT', [4.3, 2.2, 0.0], [2.9, 1.0, -1.6], 28, 'Kilau peti hadiah → kilau sepatu emas', 'Tutup peti terbuka, cahaya emas memenuhi bingkai', { cam2: [3.6, 1.7, -0.6], look2: [2.9, 1.1, -1.6], transition: 'kilau emas' }),
];
