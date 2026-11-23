import type { ShotSpec } from '../shotTypes.ts';

/**
 * S06 — LIMA PERINTAH SEKALIGUS. Under table T1 (14.6, 3.4): Rexlox (14.15, 3.35),
 * Ayah (15.1, 3.45), both ducked, facing +Z. Panel floats low in front of Ayah ≈ (15.35, 1.25, 4.3).
 */
const panelInsert = { cam: [16.2, 1.5, 6.8] as [number, number, number], look: [15.35, 1.25, 4.3] as [number, number, number], fov: 30 };
const two = { cam: [14.6, 1.1, 8.4] as [number, number, number], look: [14.65, 1.3, 4.2] as [number, number, number], fov: 30 };
const rexC = { cam: [12.8, 1.45, 6.6] as [number, number, number], look: [13.85, 1.45, 4.2] as [number, number, number], fov: 30 };
const ayahC = { cam: [16.55, 1.45, 6.7] as [number, number, number], look: [15.35, 1.45, 4.3] as [number, number, number], fov: 30 };

export const SHOTS: ShotSpec[] = [
	{ id: 'S06-01', fixed: true, from: 0, framing: 'TWO-SHOT', ...two, purpose: 'Masih di bawah meja', action: 'Rexlox mendesak Ayah mematikan pembersih', audio: 'S06_R001' },
	{
		id: 'S06-02', fixed: true,
		from: 'line:S06_A001-2',
		framing: 'MEDIUM 3/4',
		...ayahC,
		cam2: [16.15, 1.45, 6.3],
		purpose: 'Ayah mencoba banyak perintah, makin panik',
		action: 'Jari mengetuk panel makin cepat',
		audio: 'S06_A001 + ketukan',
	},
	{
		id: 'S06-03', exceptions: [{ rule: 'speaker', reason: 'insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah' }, { rule: 'margin', reason: 'insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah' }], fixed: true, anchor: 'panel',
		from: 'line:S06_A001+62',
		framing: 'INSERT',
		...panelInsert,
		purpose: 'Antrean perintah bertambah',
		action: 'Baris merah ANTRE muncul satu per satu',
		prop: 'panel holo',
	},
	{ id: 'S06-04', fixed: true, from: 'line:S06_R002-2', framing: 'CLOSE', ...rexC, purpose: 'Rexlox: satu-satu!', action: 'Rexlox menahan lengan Ayah', audio: 'S06_R002' },
	{
		id: 'S06-05', fixed: true, anchor: 'panel',
		from: 'event:S06_queue',
		framing: 'INSERT',
		...panelInsert,
		shake: 6,
		purpose: 'Panel terkunci, mode darurat',
		action: 'Panel berubah merah: PERINTAH BERTABRAKAN',
		audio: 'alarm',
	},
	{
		id: 'S06-06', fixed: true,
		from: 'line:S06_A002-2',
		// a medium from the front (the OTS from under the table pushed his face to the edge, into the caption band)
		framing: 'MEDIUM 3/4',
		subject: 'AYAH',
		cam: [16.6, 1.5, 6.7],
		look: [15.3, 1.45, 3.1],
		fov: 32,
		purpose: 'Sadar masalah',
		action: 'Ayah menatap panel merah',
		listener: 'bahu Rexlox foreground',
		audio: 'S06_A002',
	},
	{ id: 'S06-07', fixed: true, from: 'line:S06_R003-2', framing: 'MEDIUM 3/4', ...rexC, cam2: [13.3, 1.45, 6.2], purpose: 'Rexlox membaca aturan kunci', action: 'Rexlox mencondongkan badan ke panel', audio: 'S06_R003' },
	{ id: 'S06-08', fixed: true, from: 'line:S06_A003-2', framing: 'MEDIUM 3/4', ...ayahC, purpose: 'Harapan naif', action: 'Ayah menoleh ke Rexlox', audio: 'S06_A003' },
	{ id: 'S06-09', fixed: true, from: 'line:S06_R004-2', framing: 'CLOSE', ...rexC, purpose: 'Tak percaya', action: 'Rexlox menoleh perlahan ke panel', audio: 'S06_R004' },
	{
		id: 'S06-10', exceptions: [{ rule: 'speaker', reason: 'insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah' }, { rule: 'margin', reason: 'insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah' }], fixed: true, anchor: 'panel',
		from: 'line:S06_R004+60',
		framing: 'INSERT',
		cam: [15.65, 1.35, 5.1],
		look: [15.35, 1.2, 4.3],
		fov: 26,
		purpose: 'Angka 23 JAM terbaca',
		action: 'SISA ANTREAN: 23 JAM',
		prop: 'panel holo',
	},
	{
		id: 'S06-11', fixed: true,
		from: 'line:S06_A004-2',
		framing: 'CLOSE',
		...ayahC,
		cam2: [16.0, 1.45, 6.0],
		purpose: 'Hening singkat — “Oh.”',
		action: 'Ayah terdiam, bahu turun',
		audio: 'S06_A004 (musik turun)',
		hold: true,
	},
	{ id: 'S06-12', exceptions: [{ rule: 'speaker', reason: 'insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah' }, { rule: 'margin', reason: 'insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah' }], fixed: true, anchor: 'panel', from: 'event:S06_options', framing: 'INSERT', ...panelInsert, purpose: 'Dua pilihan', action: 'TUNGGU ANTREAN / RESET SESI; catatan: akun & Robux aman', prop: 'panel holo' },
	{ id: 'S06-13', fixed: true, from: 'line:S06_R005+30', framing: 'TWO-SHOT', ...two, cam2: [14.6, 1.1, 7.6], purpose: 'Rexlox menjelaskan reset', action: 'Rexlox menunjuk tombol RESET SESI', audio: 'S06_R005' },
	{ id: 'S06-14', fixed: true, from: 'line:S06_A005-2', framing: 'MEDIUM 3/4', ...ayahC, purpose: 'Ayah lega', action: 'Ayah hendak menekan', audio: 'S06_A005' },
	{
		id: 'S06-15', fixed: true,
		from: 'line:S06_R006-2',
		framing: 'CLOSE',
		...rexC,
		cam2: [13.35, 1.45, 5.9],
		purpose: 'Taruhan emosional',
		action: 'Rexlox ragu; Ayah menoleh ke arah rumah',
		audio: 'S06_R006',
		transition: 'cut ke perjalanan ke rumah',
	},
];
