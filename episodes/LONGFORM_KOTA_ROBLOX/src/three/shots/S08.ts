import type { ShotSpec } from '../shotTypes.ts';
import { ex, off, shotIn } from './h.ts';

/**
 * S08 — JANGAN LOMPAT. Geografi tetap: dek aman (kiri, x < 0) → celah → segmen bergeser + bus →
 * celah → balkon (kanan, tepi x 11,2) → jalan tertutup di bawah. Sisipan pusat kota 124–330.
 * Rexlox menggantung di (10,7; kaki y 3,83). Evakuasi lewat jembatan berpagar dari pintu belakang bus.
 */
const o = shotIn('OVERPASS');
const p = shotIn('PLAZA');
export const SHOTS: ShotSpec[] = [
	o('S08-01', 0, 'WIDE', [-20, 9.5, 15], [2, 5, 0], 42, 'Geografi: dek aman, celah, segmen bergeser dengan bus, balkon', 'Rexlox berlari di dek; bus miring di segmen; angka papan turun', { cam2: [-16, 8.8, 13.4], npc: 'warga menunggu di dek aman, warga berkumpul di jalan bawah', exceptions: off('wide geografi tanpa dialog') }),
	o('S08-02', 40, 'TRACK', [-3.2, 1.6, 4.6], [0.8, 1.2, 0], 36, 'Rexlox melompati celah pertama ke segmen', 'Lompatan pendek, mendarat, lari di sisi bus', { track: 'REXLOX', exceptions: ex('away', 'kamera mengikuti dari samping-belakang saat berlari') }),
	o('S08-03', 92, 'INSERT', [-9, 8.3, 3.4], [-9, 8.4, -2.0], 30, 'Papan RESPAWN KOTA di atas dek: 3 → 2', 'Kegagalan jauh terakhir, angka berhenti di 2', { ui: 'RESPAWN KOTA 3 → 2', exceptions: off('insert papan') }),
	p('S08-04', 124, 'WIDE', [4.2, 3.2, 9.2], [-0.6, 2.0, -2.2], 40, 'Pusat kota: penjaga mengumumkan ke seluruh kota', 'Penjaga di meja pengaturan; warga berhenti dan menoleh', { transition: 'block wipe', npc: 'warga berhenti bermain', exceptions: off('kalimat pertama di wide', 'line:PENJAGA_001', 'line:PENJAGA_001+30') }),
	p('S08-05', 'line:PENJAGA_001+30', 'MEDIUM 3/4', [0.6, 2.4, 3.2], [-1.3, 2.2, -1.2], 30, 'Perintah tegas: jangan gunakan respawn', 'Satu ketukan tangan pada kata terpenting', { subject: 'PENJAGA', gaze: 'warga' }),
	p('S08-06', 'line:PENJAGA_001+122', 'INSERT', [5.4, 7.0, -0.4], [7.6, 7.1, -6.2], 28, 'Menara: 2', 'Angka merah 2 tidak bergerak lagi', { ui: 'RESPAWN KOTA 2 (berhenti)', exceptions: off('insert menara: penjaga melanjutkan off-screen') }),
	p('S08-07', 'line:PENJAGA_001+164', 'WIDE', [-7.4, 2.8, 8.4], [0.4, 1.6, 0.4], 40, 'Warga menurut, menjauh dari tepi', 'Kerumunan berdiri diam', { exceptions: off('wide reaksi warga: ekor kalimat penjaga') }),
	o('S08-08', 330, 'TWO-SHOT', [7.6, 6.4, 6.4], [7.4, 5.8, 1.2], 32, 'Pengemudi menahan pintu: penumpang sudah di belakang', 'Pengemudi menunjuk ke belakang bus; Rexlox mendengarkan', { subject: ['PENGEMUDI_BUS', 'REXLOX'], transition: 'block wipe' }),
	o('S08-09', 'line:PENGEMUDI_BUS_001+64', 'INSERT', [-1.4, 6.6, 3.6], [2.6, 6.2, 0.6], 30, 'Penumpang berkumpul di belakang bus', 'Kepala-kepala di jendela belakang; segmen bergeser sedikit', { exceptions: off('insert penumpang: pengemudi melanjutkan off-screen'), audio: 'derit beton' }),
	o('S08-10', 'line:REXLOX_001-4', 'MEDIUM 3/4', [9.8, 6.6, 4.8], [8.2, 6.5, 0.9], 30, 'Rencana Rexlox: lompat ke gedung', 'Menunjuk balkon, lalu kembali ke pengemudi', { subject: 'REXLOX', gaze: 'balkon → pengemudi' }),
	o('S08-11', 'line:PENGEMUDI_BUS_002-3', 'CLOSE', [5.8, 6.6, 4.4], [6.8, 6.4, 1.5], 28, 'Jangan lompat! (pengulangan cold open)', 'Pengemudi mengulurkan tangan', { subject: 'PENGEMUDI_BUS', gaze: 'Rexlox' }),
	o('S08-12', 'line:REXLOX_002-3', 'LOW', [9.0, 5.6, 4.2], [8.2, 6.6, 0.8], 34, 'Tinggal respawn! (percaya diri yang salah)', 'Tangan di pinggang, senyum yakin', { subject: 'REXLOX' }),
	o('S08-13', 812, 'WIDE', [9.6, 6.2, 12.4], [9.8, 5.0, 0], 40, 'Lompatan dari ujung segmen ke balkon', 'Mundur, lari, lompat — tangan mencapai tepi', { cam2: [9.8, 6.4, 11.6], exceptions: off('aksi tanpa dialog'), audio: 'whoosh' }),
	o('S08-14', 850, 'INSERT', [18.4, 9.8, -9.2], [24, 9.2, -16], 26, 'Cross-cut: di platform jauh seorang warga tergelincir', 'Satu sosok jatuh; cahaya respawn di pad-nya', { cut: 'bersamaan dengan lompatan', exceptions: off('insert jauh') }),
	o('S08-15', 868, 'MEDIUM 3/4', [8.8, 5.2, 4.0], [10.7, 5.6, 0], 32, 'Rexlox tertahan di tepi balkon (tidak jatuh)', 'Dua tangan di tepi, kaki menggantung, napas terengah', { subject: 'REXLOX', contact: 'dua tangan di tepi pelat balkon', exceptions: off('sistem bicara off-screen') }),
	o('S08-16', 'line:SISTEM_001+4', 'INSERT', [-9, 8.2, 3.2], [-9, 8.4, -2.0], 30, 'Papan: 2 → 1', 'Angka merah 1', { ui: 'RESPAWN KOTA 1', exceptions: off('insert papan'), audio: 'alert' }),
	o('S08-17', 'line:REXLOX_003-4', 'CLOSE', [8.9, 5.6, 3.4], [10.7, 6.0, 0.1], 28, 'Satu… buat siapa?', 'Mata dari angka ke warga di bawah', { subject: 'REXLOX', gaze: 'papan → warga di bawah' }),
	o('S08-18', 'lineEnd:REXLOX_003', 'HIGH', [10.2, 7.0, -0.8], [8.6, 0.8, 4.6], 40, 'Dari atas: petugas dan pemain kecil berlari datang', 'Warga di bawah menunjuk; dua penolong tiba', { exceptions: ex('away', 'pandangan ke bawah dari balkon'), npc: 'warga menunjuk ke atas' }),
	o('S08-19', 'line:PETUGAS_JALAN_001-4', 'LOW', [7.8, 1.3, 8.2], [9.6, 2.2, 4.0], 34, 'Jangan bergerak! Pegang terus!', 'Petugas menunjuk ke atas', { subject: 'PETUGAS_JALAN', gaze: 'Rexlox' }),
	o('S08-20', 1182, 'WIDE', [5.6, 3.6, 9.4], [10.4, 2.6, 0.4], 38, 'Penyangga tumbuh dari bawah', 'Empat balok muncul satu per satu sampai menyentuh kaki Rexlox', { cam2: [6.2, 4.0, 8.8], contact: 'kaki Rexlox di balok teratas (f1320)', exceptions: off('aksi membangun tanpa dialog') }),
	o('S08-21', 'line:PEMAIN_KECIL_001-4', 'MEDIUM 3/4', [7.2, 1.5, 6.8], [8.4, 1.7, 3.4], 30, 'Jangan naik dulu, tunggu baloknya', 'Pemain kecil mengangkat dua tangan menahan', { subject: 'PEMAIN_KECIL', gaze: 'Rexlox' }),
	o('S08-22', 'lineEnd:PEMAIN_KECIL_001', 'CLOSE', [9.1, 5.5, 3.2], [10.7, 6.0, 0.1], 28, 'Rexlox menunggu', 'Berhenti mencoba naik; kaki diam di penyangga', { subject: 'REXLOX', exceptions: off('reaksi tanpa dialog') }),
	o('S08-23', 1462, 'WIDE', [4.4, 4.6, 13.0], [10.2, 3.0, 3.2], 40, 'Tangga balok dibangun di samping', 'Petugas dan pemain kecil memasang anak tangga', { cam2: [5.0, 4.8, 12.2], exceptions: off('aksi membangun tanpa dialog') }),
	o('S08-24', 1600, 'WIDE', [6.8, 5.2, 7.2], [10.7, 4.0, 3.6], 36, 'Petugas menaiki tangga', 'Lari menaiki anak tangga ke samping Rexlox', { cam2: [7.4, 7.2, 4.6], look2: [10.7, 6.4, 1.4], exceptions: off('aksi tanpa dialog') }),
	o('S08-25', 1650, 'MEDIUM 3/4', [8.2, 7.2, 3.8], [10.9, 6.3, 0.6], 32, 'Dibantu naik', 'Petugas berlutut meraih; Rexlox naik ke balkon', { subject: ['REXLOX', 'PETUGAS_JALAN'], contact: 'tangan petugas ↔ lengan Rexlox', exceptions: off('aksi tanpa dialog') }),
	o('S08-26', 'line:REXLOX_004-4', 'MEDIUM 3/4', [9.0, 7.8, 4.6], [11.2, 7.3, 0.9], 30, 'Makasih', 'Rexlox mengangguk ke petugas', { subject: 'REXLOX', gaze: 'petugas' }),
	o('S08-27', 'line:PETUGAS_JALAN_002-4', 'MEDIUM 3/4', [9.4, 7.8, 5.2], [10.7, 7.5, 1.7], 30, 'Bantu kami. Busnya masih di sana.', 'Petugas menunjuk bus', { subject: 'PETUGAS_JALAN', gaze: 'bus' }),
	o('S08-28', 1865, 'WIDE', [-6.6, 7.8, 9.2], [0.6, 5.4, 0.4], 40, 'Evakuasi: jembatan berpagar dari dek ke pintu belakang', 'Petugas memasang balok kuning (bekas tangga) melintasi celah', { transition: 'block wipe', npc: 'warga di dek aman memberi ruang' }),
	o('S08-29', 1972, 'MEDIUM 3/4', [-2.8, 6.8, 4.8], [1.4, 6.0, 0.6], 32, 'Pintu belakang terbuka, penumpang pertama keluar', 'Satu per satu, berpegangan pagar', { npc: 'penumpang menunggu giliran' }),
	o('S08-30', 2036, 'MEDIUM 3/4', [-3.8, 7.0, 5.2], [-1.5, 6.6, 2.0], 30, 'Rexlox menuntun, tidak terburu-buru', 'Tangan terbuka memberi arah', { subject: 'REXLOX', gaze: 'penumpang' }),
	o('S08-31', 2104, 'WIDE', [-9.6, 7.4, -3.6], [0.6, 5.6, 0.8], 40, 'Barisan penumpang menyeberang', 'Pemain kecil menunjuk tempat aman', { exceptions: ex('away', 'dari sisi belakang dek: barisan adalah subjek') }),
	o('S08-32', 2204, 'MEDIUM 3/4', [-1.2, 6.8, 5.0], [-0.6, 6.0, 0.8], 32, 'Penumpang terakhir', 'Warga Penumpang menyeberang; Rexlox di sampingnya', { subject: ['WARGA_PENUMPANG', 'REXLOX'] }),
	o('S08-33', 2272, 'TWO-SHOT', [-2.8, 7.0, 5.4], [0.4, 6.0, 0.6], 34, 'Pengemudi keluar paling akhir', 'Menoleh sekali ke busnya, lalu menyeberang', { subject: ['PENGEMUDI_BUS', 'REXLOX'] }),
	o('S08-34', 2350, 'WIDE', [-4.4, 7.6, 13.4], [6.2, 3.4, 0], 40, 'Semua aman — bus kosong tergelincir dan jatuh', 'Segmen menukik; bus jatuh ke jalan tertutup kosong', { cam2: [-3.8, 7.2, 12.6], hold: true, shake: 0.3, audio: 'derit + dentum' }),
	o('S08-35', 2462, 'MEDIUM 3/4', [-4.8, 7.0, 5.8], [-3.0, 6.3, 1.0], 34, 'Lega; angka tetap 1', 'Pemain kecil bersorak kecil, Rexlox menatap papan', { subject: ['REXLOX', 'PEMAIN_KECIL'], ui: 'RESPAWN KOTA 1 (tetap)' }),
];
