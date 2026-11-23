import { frameH, q34, type ShotSpec } from '../shotTypes.ts';

/**
 * S08 — TOMBOL YANG TIDAK TERJANGKAU. Chasm x 19–22, post (25.5, 0).
 * Ayah (17.6, 1.2) · Rexlox (16.6, 2.0). Table T1 (14.6, 3.4) → pushed +x.
 * Book stack near the table (13.2, 1.9).
 */
const ayah34 = q34(17.6, 1.2, -0.9, 1, 3.4, 2.35, 2.1);
const rex34 = q34(16.6, 2.0, 1.0, -1, 3.2, 2.0, 1.8);

export const SHOTS: ShotSpec[] = [
	{
		id: 'S08-01',
		from: 0,
		framing: 'WIDE',
		cam: [13.8, 5.6, 14.5],
		look: [20.5, 1.0, 0.5],
		fov: 40,
		cam2: [14.4, 5.0, 13.4],
		purpose: 'Geografi: jurang, pos reset menyala di seberang, meja di belakang',
		action: 'Ayah dan Rexlox berdiri di tepi; tombol merah berdenyut di seberang',
		audio: 'dengung pos',
	},
	{ id: 'S08-02', from: 'line:S08_A001-2', framing: 'MEDIUM 3/4', ...ayah34, purpose: 'Pertanyaan Ayah', action: 'Ayah menunjuk pos di seberang', audio: 'S08_A001' },
	{
		id: 'S08-03', exceptions: [{ rule: 'speaker', reason: 'insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah' }, { rule: 'margin', reason: 'insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah' }], anchor: 'panel',
		from: 'line:S08_R001+20',
		framing: 'INSERT',
		cam: [17.4, 2.3, 3.2],
		look: [17.0, 2.15, 1.4],
		fov: 30,
		purpose: 'Syarat reset terbaca',
		action: 'Panel: RESET SESI — perlu konfirmasi pemilik di pos',
		prop: 'panel holo',
		audio: 'S08_R001',
	},
	{ id: 'S08-04', exceptions: [{ rule: 'ui', from: 'line:S08_R001+133', to: 'line:S08_R001+137', reason: 'transisi: panel lewat di pita caption saat kamera bergerak (4 frame)' }], from: 'line:S08_R001+90', framing: 'MEDIUM 3/4', ...rex34, purpose: 'Berarti Ayah yang harus menekan', action: 'Rexlox menoleh ke Ayah' },
	{
		id: 'S08-05', exceptions: [{ rule: 'speaker', from: 'line:S08_A002+76', to: 'line:S08_A002+80', reason: 'aksi: Ayah melompat (tryJump), wajah sesaat menengadah (4 frame)' }, { rule: 'speaker', from: 'line:S08_A002+138', to: 'line:S08_A002+143', reason: 'transisi: kepala Rexlox lewat saat Ayah mendarat (2 frame)' }],
		from: 'line:S08_A002-2',
		framing: 'WIDE',
		cam: [18.0, 1.7, 6.4],
		look: [19.0, 1.2, 1.0],
		fov: 36,
		purpose: 'Ayah mencoba lompat — gagal karena aturannya sendiri',
		action: 'Ayah ambil ancang-ancang di tepi, kaki tidak terangkat, lalu malu',
		audio: 'S08_A002',
	},
	{
		id: 'S08-06', exceptions: [{ rule: 'speaker', reason: 'POV Ayah menilai benda: Rexlox bicara di luar fokus' }, { rule: 'margin', reason: 'POV Ayah menilai benda: Rexlox bicara di luar fokus' }],
		from: 'line:S08_R002-2',
		framing: 'POV',
		cam: [17.6, 2.4, 1.0],
		look: [14.2, 1.3, 3.0],
		fov: 34,
		purpose: 'Menilai benda yang ada',
		action: 'Pandangan Rexlox: meja dan tumpukan buku',
		prop: 'meja, buku',
		audio: 'S08_R002',
	},
	{ id: 'S08-07', from: 'line:S08_A003-2', framing: 'MEDIUM 3/4', ...ayah34, purpose: 'Ayah salah tangkap', action: 'Ayah menyilangkan tangan, ragu', audio: 'S08_A003' },
	{
		id: 'S08-08',
		exceptions: [{ rule: 'speaker', from: 'line:S08_R003', to: 'line:S08_R003+22', reason: 'aksi: Rexlox mulai bicara sambil berjalan ke meja tinggi; kaki meja melintas di depan wajahnya 20 frame pertama' }],
		from: 'line:S08_R003-2',
		framing: 'MEDIUM 3/4',
		cam: [10.9, 2.6, 6.0],
		look: [12.6, 1.6, 3.2],
		fov: 32,
		purpose: 'Menguji beban meja',
		action: 'Rexlox mendorong meja: meja bergeser sedikit, kaki menopang',
		prop: 'meja',
		audio: 'S08_R003 + gesekan meja',
	},
	{ id: 'S08-09', from: 'line:S08_A004-2', framing: 'TWO-SHOT', cam: [14.6, 2.5, 9.0], look: [14.8, 1.6, 2.6], fov: 32, purpose: 'Callback jalan tol', action: 'Ayah tertawa kecil, Rexlox nyengir', audio: 'S08_A004' },
	{
		id: 'S08-10', exceptions: [{ rule: 'away', from: 'line:S08_R004-2', to: 'line:S08_R004+1', reason: 'transisi: Rexlox masih berbalik di awal shot (2 frame)' }],
		from: 'line:S08_R004-2',
		// Rexlox speaks the plan: a medium on his face side, his pointing in frame (was an OTS looking away from him)
		framing: 'MEDIUM 3/4',
		subject: 'REXLOX',
		cam: [12.7, 2.1, 6.1],
		look: [11.7, 1.9, 3.0],
		fov: 36,
		purpose: 'Rencana dengan geografi jelas',
		action: 'Rexlox menunjuk buku (alihkan sapu), lalu meja → tepi jurang',
		audio: 'S08_R004',
	},
	{ id: 'S08-11', from: 'line:S08_A005-2', framing: 'CLOSE', ...frameH(13.4, 2.3, 0.9, -0.4, 1.2, 2.3), purpose: 'Ayah khawatir', action: 'Ayah menatap Rexlox', audio: 'S08_A005' },
	{
		id: 'S08-12',
		exceptions: [{ rule: 'speaker', from: 'line:S08_R005+12', to: 'line:S08_R005+34', reason: 'aksi: Rexlox bicara sambil mendorong meja tinggi (wajah menghadap meja, berdiri tepat di tepinya); kaki meja melintas sebentar' }],
		from: 'line:S08_R005-2',
		// Rexlox speaks while pushing: his face points at the table, so the view is from the table side, ABOVE its top
		// (the low camera looked between the table legs)
		framing: 'HIGH',
		cam: [17.5, 5.6, 6.6],
		look: [12.6, 1.9, 3.9],
		fov: 36,
		cam2: [17.3, 5.4, 6.2],
		purpose: 'Mendorong bersama',
		action: 'Keduanya mendorong meja; meja meluncur ke arah jurang',
		audio: 'S08_R005 + gesekan meja',
	},
];
