import type { V3 } from '../story/ease';
import { COIN_R } from '../story/stage';
import { shadowHand } from '../story/shadows';

/**
 * Critical frames of the story (contact, reaction, payoff) and what must be
 * readable on screen there. Sizes are shares of the frame width (2160 px):
 * coin ≥ 5 %, a hand acting ≥ 10 %, a reacting face ≥ 22 % (starting points
 * from the revision brief; tune after the owner's preview, not to make a shot pass).
 */
export type Target = {
	kind: 'coin' | 'face' | 'hand' | 'silFace' | 'silBody' | 'thiefHand' | 'bag' | 'bucketMouth' | 'bucketLip' | 'point';
	id?: string;
	side?: 'L' | 'R';
	at?: (f: number) => V3;
	/** world size measured on screen (coin diameter, head width, hand width) */
	size?: number;
	minShare?: number;
	minSeen?: number;
	minSafe?: number;
	/** occluder names that ARE the target (not counted as blocking) */
	self?: string[];
};
export type Probe = { f: number; what: string; target: Target };

const COIN = (id: string, extra: Partial<Target> = {}): Target => ({ kind: 'coin', id, size: 2 * COIN_R, minShare: 0.05, ...extra });
const FACE: Target = { kind: 'face', size: 1.0, minShare: 0.22, self: ['rex.head', 'rex.hair'] };
const FACE_ANY: Target = { kind: 'face', size: 1.0, minShare: 0.12, self: ['rex.head', 'rex.hair'] };
const handshake = (f: number): V3 => {
	const a = shadowHand('A', 'R', f);
	const b = shadowHand('B', 'L', f);
	return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
};

/** Frames follow the CURRENT story timing (src/story) — update with any retiming. */
export const PROBES: Probe[] = [
	// SH01 the first theft: coin, the thief, its hand on the coin, the bag, Rexlox
	{ f: 4, what: 'C01 di pedestal', target: COIN('C01') },
	{ f: 18, what: 'pencuri A (seluruh badan)', target: { kind: 'silBody', id: 'A', minSeen: 0.8 } },
	{ f: 18, what: 'wajah pencuri A', target: { kind: 'silFace', id: 'A' } },
	{ f: 18, what: 'tangan pencuri di C01', target: { kind: 'thiefHand', id: 'A', side: 'R' } },
	{ f: 24, what: 'C01 ikut tangan pencuri', target: COIN('C01', { minShare: 0.04 }) },
	{ f: 34, what: 'kantong (C01 masuk)', target: { kind: 'bag' } },
	{ f: 30, what: 'wajah Rexlox (terhenti)', target: FACE_ANY },
	// SH02 empty hand → the thief shows off C01
	{ f: 60, what: 'wajah Rexlox (heran)', target: FACE },
	{ f: 60, what: 'tangan kosong Rexlox', target: { kind: 'hand', side: 'L', size: 0.44, minShare: 0.1, self: ['rex.armL'] } },
	{ f: 90, what: 'pencuri A meniru (OTS)', target: { kind: 'silBody', id: 'A', minSeen: 0.8 } },
	{ f: 116, what: 'C01 dipamerkan pencuri', target: COIN('C01') },
	// SH03 race
	{ f: 196, what: 'tangan karet di tumpukan', target: { kind: 'thiefHand', id: 'A', side: 'R' } },
	{ f: 206, what: 'wajah Rexlox (rem, kosong)', target: FACE_ANY },
	// SH04 bucket trap
	{ f: 274, what: 'C05 baru diletakkan (tangan ke ember)', target: COIN('C05') },
	{ f: 300, what: 'ember menutup C05', target: { kind: 'bucketMouth', minSeen: 0.6, self: ['bucket'] } },
	{ f: 318, what: 'jari pencuri di bibir ember', target: { kind: 'thiefHand', id: 'A', side: 'R' } },
	{ f: 331, what: 'tangan pencuri di C05', target: { kind: 'thiefHand', id: 'A', side: 'L' } },
	{ f: 330, what: 'C05 diambil dari bawah ember', target: COIN('C05') },
	{ f: 376, what: 'wajah Rexlox (ember kosong)', target: FACE },
	// SH05 last coin
	{ f: 402, what: 'C06 di telapak', target: COIN('C06') },
	{ f: 412, what: 'telapak dengan C06', target: { kind: 'hand', side: 'L', size: 0.44, minShare: 0.1, self: ['rex.armL'] } },
	{ f: 440, what: 'wajah Rexlox (ide)', target: FACE_ANY },
	// SH06–SH07 light off / on
	{ f: 486, what: 'C06 di pedestal saat lampu mati', target: COIN('C06') },
	{ f: 470, what: 'pencuri A sebelum OFF', target: { kind: 'silBody', id: 'A', minSeen: 0.8 } },
	{ f: 474, what: 'tangan di sakelar A (OFF)', target: { kind: 'hand', side: 'R', size: 0.44, minShare: 0.05, self: ['rex.armR'] } },
	{ f: 530, what: 'wajah Rexlox (lega)', target: FACE_ANY },
	{ f: 567, what: 'tangan di sakelar A (ON)', target: { kind: 'hand', side: 'R', size: 0.44, minShare: 0.05, self: ['rex.armR'] } },
	{ f: 590, what: 'tangan pencuri ke C06', target: { kind: 'thiefHand', id: 'A', side: 'R' } },
	{ f: 597, what: 'C06 disambar', target: COIN('C06') },
	{ f: 630, what: 'wajah Rexlox (gagal lagi)', target: FACE },
	{ f: 670, what: 'wajah Rexlox (tatapan ke lampu)', target: FACE_ANY },
	{ f: 762, what: 'tangan di sakelar B', target: { kind: 'hand', side: 'R', size: 0.44, minShare: 0.05, self: ['rex.armR'] } },
	// SH09 two thieves
	{ f: 780, what: 'pencuri A (wide)', target: { kind: 'silBody', id: 'A', minSeen: 0.8 } },
	{ f: 780, what: 'pencuri B (wide)', target: { kind: 'silBody', id: 'B', minSeen: 0.8 } },
	{ f: 836, what: 'kantong di antara keduanya', target: { kind: 'bag' } },
	// SH10 tug
	{ f: 913, what: 'kantong + dua pegangan (tarikan 2)', target: { kind: 'bag' } },
	{ f: 960, what: 'kantong + dua pegangan (tarikan 3)', target: { kind: 'bag' } },
	{ f: 960, what: 'wajah pencuri A', target: { kind: 'silFace', id: 'A' } },
	{ f: 960, what: 'wajah pencuri B', target: { kind: 'silFace', id: 'B' } },
	{ f: 1000, what: 'jahitan kantong', target: { kind: 'bag' } },
	// SH11 payoff
	{ f: 1016, what: 'mulut ember di bawah kantong', target: { kind: 'bucketMouth', self: ['bucket'] } },
	{ f: 1022, what: 'koin jatuh (C02)', target: COIN('C02', { minShare: 0.04 }) },
	{ f: 1036, what: 'koin jatuh (C04)', target: COIN('C04', { minShare: 0.04 }) },
	{ f: 1052, what: 'koin jatuh (C06)', target: COIN('C06', { minShare: 0.04 }) },
	{ f: 1080, what: 'wajah Rexlox (menang)', target: FACE },
	// SH12 ending
	{ f: 1205, what: 'titik jabat tangan', target: { kind: 'point', at: handshake } },
	{ f: 1205, what: 'wajah pencuri A (jabat)', target: { kind: 'silFace', id: 'A' } },
	{ f: 1205, what: 'wajah pencuri B (jabat)', target: { kind: 'silFace', id: 'B' } },
	{ f: 1290, what: 'C06 di tangan Rexlox', target: COIN('C06') },
	{ f: 1290, what: 'tangan pencuri A mendekat', target: { kind: 'thiefHand', id: 'A', side: 'L' } },
	{ f: 1290, what: 'tangan pencuri B mendekat', target: { kind: 'thiefHand', id: 'B', side: 'R' } },
	{ f: 1316, what: 'tangan A di dekat C06', target: { kind: 'thiefHand', id: 'A', side: 'L' } },
	{ f: 1316, what: 'tangan B di dekat C06', target: { kind: 'thiefHand', id: 'B', side: 'R' } },
	{ f: 1290, what: 'wajah pencuri A (akhir)', target: { kind: 'silFace', id: 'A' } },
	{ f: 1290, what: 'wajah pencuri B (akhir)', target: { kind: 'silFace', id: 'B' } },
];
