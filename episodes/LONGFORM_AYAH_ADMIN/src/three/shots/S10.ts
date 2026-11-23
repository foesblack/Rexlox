import { q34, type ShotSpec } from '../shotTypes.ts';

/**
 * S10 — MAIN BERSAMA. Restored arena (no uniforms, panel, broom, house, table).
 * Rexlox (16.3, −0.4); Ayah jumps back across the chasm to (16.85, −1.2) — close enough for the hand on Rexlox's shoulder (contact check).
 * Build site (4.0, −4.5). Then HOME (evening): Ayah (−0.9, −2.3) and Rexlox
 * (0.9, −2.3) on the sofa; Ibu from the kitchen to (2.6, −0.4).
 */
export const SHOTS: ShotSpec[] = [
	{
		id: 'S10-01',
		from: 0,
		framing: 'WIDE',
		cam: [11.5, 5.2, 16.5],
		look: [12, 1.6, -1],
		fov: 42,
		cam2: [12.5, 4.6, 15],
		purpose: 'Perubahan set jelas setelah reset',
		action: 'Spanduk sekolah, jeruji, ruang tunggu, sapu, rumah virtual hilang; pemain muncul kembali',
		audio: 'pop ×3, musik hangat',
	},
	{ id: 'S10-02', from: 'line:S10_R001-2', framing: 'MEDIUM 3/4', ...q34(16.3, -0.4, 1.1, -1, 3.6, 2.0, 1.9, 34), purpose: 'Lompat kembali bisa', action: 'Rexlox melompat sungguhan, bersorak', audio: 'S10_R001' },
	{
		id: 'S10-03', exceptions: [{ rule: 'margin', from: 'line:S10_R001+100', to: 'line:S10_R001+106', reason: 'transisi: rambut Ayah menyentuh tepi atas 3 frame saat kamera bergerak' }],
		from: 'line:S10_R001+62',
		framing: 'WIDE',
		cam: [20.5, 2.8, 11.0],
		look: [20.6, 1.8, 0],
		fov: 36,
		purpose: 'Ayah melompat menyeberang jurang (tanpa admin)',
		action: 'Ayah ancang-ancang lalu lompat dari pos ke sisi Rexlox',
	},
	{ id: 'S10-04', from: 'line:S10_A001-2', framing: 'MEDIUM 3/4', ...q34(16.85, -1.2, -1.1, 1, 3.4, 2.3, 2.1), purpose: 'Tombol admin hilang', action: 'Ayah meraba udara tempat panel dulu', audio: 'S10_A001' },
	{ id: 'S10-05', from: 'line:S10_R002-2', framing: 'TWO-SHOT', cam: [17.1, 2.5, 7.2], look: [17.1, 1.7, -0.4], fov: 32, purpose: 'Penjelasan: hadiah berakhir karena pilihan Ayah', action: 'Rexlox menjelaskan; Ayah mengangguk', audio: 'S10_R002' },
	{ id: 'S10-06', fixed: true, from: 'line:S10_A002-2', framing: 'CLOSE', cam: [16.0, 2.35, 2.35], look: [16.85, 2.3, -1.2], fov: 30, purpose: 'Refleksi Ayah', action: 'Ayah menunduk sebentar', audio: 'S10_A002', hold: true },
	{ id: 'S10-07', exceptions: [{ rule: 'away', from: 'line:S10_A003-16', to: 'line:S10_A003-1', reason: 'aksi: Ayah melangkah ke Rexlox untuk memegang bahunya, membelakangi kamera sesaat' }], from: 'line:S10_R003-2', framing: 'CLOSE', subject: 'REXLOX', cam: [16.8, 2.05, 0.65], look: [14.8, 1.95, -1.0], fov: 30, /* Rexlox's face side, Ayah off the line */ purpose: 'Pertanyaan lembut Rexlox', action: 'Rexlox menatap Ayah', audio: 'S10_R003', hold: true },
	{ id: 'S10-08', fixed: true, exceptions: [{ rule: 'speaker', from: 'line:S10_A003+18', to: 'line:S10_A003+65', reason: 'tangan di bahu (berdiri 0,9 dari Rexlox): satu mata Ayah tersentuh tepi kepala Rexlox di 3 frame yang tersebar; wajah terbaca di frame lainnya' }, { rule: 'speaker', from: 'line:S10_A003-2', to: 'line:S10_A003+18', reason: 'aksi: Ayah melangkah mendekat lalu meletakkan tangan di bahu Rexlox di awal kalimat' }, { rule: 'speaker', from: 'lineEnd:S10_A003-8', to: 'lineEnd:S10_A003+10', reason: 'aksi: Ayah melepas bahu Rexlox dan mundur selangkah di akhir kalimat' }, { rule: 'away', from: 'lineEnd:S10_A003-8', to: 'lineEnd:S10_A003+10', reason: 'aksi: sama (mundur selangkah)' }], from: 'line:S10_A003-2', framing: 'TWO-SHOT', subject: ['AYAH', 'REXLOX'], cam: [17.5, 2.3, 2.9], look: [15.3, 2.0, -1.0], fov: 34, /* hand on the shoulder (0.9 apart): front-right, Ayah's eyes clear Rexlox's head; his eyeline is cheated outward */ purpose: 'Ayah minta diajari', action: 'Tangan Ayah di bahu Rexlox', audio: 'S10_A003' },
	{
		id: 'S10-09',
		exceptions: [{ rule: 'listener', from: 'lineEnd:S10_R004-4', to: 'lineEnd:S10_R004+2', reason: 'antisipasi: Ayah mulai berbalik ke arah jalan ke tempat membangun tepat di akhir kalimat Rexlox' }, { rule: 'speaker', from: 'line:S10_R004-2', to: 'line:S10_R004+4', reason: 'transisi: Ayah selesai mundur selangkah, kepalanya lewat di depan Rexlox (3 frame)' }, { rule: 'away', from: 'lineEnd:S10_R004', reason: 'aksi tanpa dialog: setelah kalimat Rexlox mereka berjalan ke tempat membangun, membelakangi kamera' }],
		from: 'line:S10_R004-2',
		// Rexlox now says this line standing: a medium on his face side, Ayah off the line (was a track)
		framing: 'MEDIUM 3/4',
		subject: 'REXLOX',
		cam: [16.95, 2.1, 1.1],
		look: [14.8, 1.95, -1.0],
		fov: 32,
		purpose: 'Rencana Rexlox, lalu berjalan bersama ke tempat membangun',
		action: 'Rexlox menjelaskan sambil berdiri menghadap Ayah; setelah kalimat selesai Rexlox memimpin, Ayah mengikuti; NPC bergabung',
		audio: 'S10_R004',
		hold: true,
	},
	{ id: 'S10-10', from: 'line:S10_A004-2', framing: 'MEDIUM 3/4', ...q34(1.6, -2.4, 0.6, -1, 3.4, 2.3, 1.9), /* front of Ayah: the NPC builders (+X) stay off the line */ purpose: 'Ayah memilih teras', action: 'Ayah memasang balok teras dengan palu', audio: 'S10_A004' },
	{
		id: 'S10-11',
		from: 'event:S10_build',
		framing: 'WIDE',
		cam: [4.2, 4.2, 9.5],
		look: [4.0, 2.0, -4.5],
		fov: 40,
		purpose: 'Montase membangun bersama',
		action: 'Balok rumah naik satu per satu; Budi, Sinta, Dani membantu',
		audio: 'palu ×3',
	},
	{ id: 'S10-12', fixed: true, from: 'event:S10_build+32', framing: 'CLOSE', cam: [10.2, 3.4, 2.6], look: [6.0, 2.7, -4.5], fov: 26, cam2: [9.8, 3.3, 2.0], purpose: 'Jendela biru dipasang Rexlox sendiri', action: 'Blok jendela biru masuk ke tempatnya', prop: 'blok jendela biru' },
	{ id: 'S10-13', from: 'event:S10_build+62', framing: 'WIDE', cam: [3.6, 3.8, 11.5], look: [4.0, 2.2, -4.5], fov: 40, purpose: 'Rumah jadi', action: 'Semua bersorak di depan rumah baru' },
	{
		id: 'S10-14',
		from: 'line:S10_I001-2',
		framing: 'WIDE',
		cam: [1.2, 3.1, 8.8],
		look: [1.0, 1.6, -2.2],
		fov: 38,
		purpose: 'Kembali ke rumah nyata (callback koran)',
		action: 'Ayah membaca koran di sofa; Ibu datang membawa PR',
		audio: 'S10_I001',
		transition: 'cut dari game ke rumah',
	},
	{ id: 'S10-15', from: 'line:S10_R005-2', framing: 'MEDIUM 3/4', ...q34(0.9, -2.3, -0.2, -1, 3.0, 2.0, 1.75), /* front-left: Ibu (right) off the line */ purpose: 'Harapan Rexlox', action: 'Rexlox menoleh ke Ibu penuh harap', audio: 'S10_R005' },
	{ id: 'S10-16', from: 'line:S10_I002-2', framing: 'MEDIUM 3/4', ...q34(2.6, -0.4, -0.9, 1, 3.2, 2.0, 1.85), /* Ibu now arrives facing the sofa and the camera (yaw −0.9) */ purpose: 'Admin asli', action: 'Ibu menyodorkan PR', audio: 'S10_I002' },
	{ id: 'S10-17', from: 'line:S10_A005-2', framing: 'CLOSE', ...q34(-0.9, -2.3, 0.15, -1, 2.3, 2.05, 1.95), purpose: 'Ayah geli', action: 'Ayah menurunkan koran, tertawa', audio: 'S10_A005' },
	{ id: 'S10-18', from: 'line:S10_R006-2', framing: 'CLOSE', subject: 'REXLOX', cam: [-0.6, 1.95, 0.0], look: [0.9, 1.75, -2.3], fov: 30, /* front-left of the sofa: Ibu (right) off the line */ purpose: 'Punchline', action: 'Rexlox lemas', audio: 'S10_R006' },
	{ id: 'S10-19', from: 'event:S10_end', framing: 'WIDE', cam: [1.0, 3.0, 9.4], look: [1.0, 1.6, -2.0], fov: 38, cam2: [1.0, 3.2, 10.6], purpose: 'Penutup', action: 'Ibu menyerahkan PR, Ayah tertawa, Rexlox merosot di sofa', transition: 'selesai (tanpa CTA)' },
];
