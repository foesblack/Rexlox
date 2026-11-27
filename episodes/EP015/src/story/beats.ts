/**
 * EP015 beat frames (global, 30 fps). Every number comes from the actual
 * recording: SRT cue starts (public/narasi.srt) and word onsets
 * (src/data/words.json, local ASR of the untouched narasi.mp3). Visual events
 * and SFX both read these constants, so picture and sound stay locked.
 */
export const B = {
	/* TV-01 hook — "…selama tiga puluh detik?" ("30" spoken at f112) */
	REACH: 66,
	TOUCH: 108,
	COUNT_30: 112,
	/* TV-02 — "mengambil ayam goreng" (ayam 167, goreng 172) */
	CHICKEN_GRIP: 158,
	CHICKEN_PULL: 168,
	CHICKEN_OUT: 190,
	TOSS: 214,
	CHICKEN_SOFA: 232,
	/* TV-03 — "Sisa dua puluh lima detik" (25 at 227), "pindah ke iklan iPhone" (iPhone 276), "kardus" 314, "baru" 331 */
	COUNT_25: 227,
	REMOTE_RAISE: 262,
	PRESS_PHONE: 274,
	CH_PHONE: 276,
	CARTON_REACH: 290,
	CARTON_TOUCH: 302,
	CARTON_GRIP: 314,
	CARTON_OUT: 331,
	/* TV-04 — "merebut" 376; "Cari iklan mobil!" 402–427; "Ayah mau Lamborghini!" 438–472 */
	AYAH_IN: 268,
	AYAH_ARRIVE: 372,
	SNATCH: 376,
	AYAH_RUN: 394,
	PRESS_CAR: 418,
	CH_CAR: 420,
	CARTON_DROP: 432,
	AYAH_LEFT: 438,
	NOSE_OUT: 455,
	AYAH_GRIP: 468,
	/* TV-05 — "Sisa lima belas detik" (15 at 489), "sofa" 566, "hancur" 591 */
	COUNT_15: 489,
	REX_GRIP: 495,
	SOFA_HIT: 566,
	SOFA_BREAK: 578,
	/* TV-06 — "remot terjatuh" 623–649, "TV berpindah" 662 */
	REMOTE_DROP: 626,
	CH_FLASH: 656,
	CH_DINO: 660,
	/* TV-07 — "menggigit" 752, "menariknya kembali" 802–826, "Ayah!" 834, "Lepasin" 860, "Nggak mau" 898, "Mobil baru Ayah" 926 */
	TREX_IN: 700,
	BITE: 752,
	REX_LETGO: 797,
	PULL_BACK: 795,
	PULL_BACK_END: 826,
	/* TV-08 — "Tiga" 962, "dua" 986, "satu" 1011, "menarik ayah keluar" 1038, "tertutup" 1097 */
	COUNT_3: 962,
	CATCH: 962,
	COUNT_2: 986,
	COUNT_1: 1011,
	RELEASE: 1011,
	SAFE: 1046,
	CAR_GONE: 1050,
	PORTAL_CLOSE: 1097,
	/* TV-09 — "dan ibu baru saja pulang" 1186–1233, "Siapa…" 1240, "Dinosaurus, Bu…" 1298 */
	DOOR: 1186,
	IBU_STOP: 1240,
	/* TV-10 — "Kalian berdua…" 1337, CTA 1415 */
	SCOLD: 1340,
	CTA: 1415,
} as const;

/** Countdown anchors [frame, number] from the spoken words; the portal opens at B.TOUCH. */
export const COUNT_ANCHORS: [number, number][] = [
	[B.COUNT_30, 30],
	[B.COUNT_25, 25],
	[B.COUNT_15, 15],
	[B.COUNT_3, 3],
	[B.COUNT_2, 2],
	[B.COUNT_1, 1],
];

/**
 * Number on screen at frame g (null = hidden). Never rises, never resets on a
 * channel change; between anchors it falls with story time (it may skip
 * seconds); shown from the portal opening until the portal has closed.
 */
export const countdownAt = (g: number): number | null => {
	if (g < B.COUNT_30 || g >= B.PORTAL_CLOSE + 4) return null;
	const a = COUNT_ANCHORS;
	if (g >= a[a.length - 1][0]) return 1;
	for (let i = 0; i < a.length - 1; i++) {
		const [f0, v0] = a[i];
		const [f1, v1] = a[i + 1];
		if (g >= f0 && g < f1) {
			const v = v0 + ((v1 - v0) * (g - f0)) / (f1 - f0);
			return Math.min(v0, Math.max(v1 + 1, Math.ceil(v)));
		}
	}
	return 30;
};
