import * as THREE from 'three';
import { REXLOX } from '../master';
import { kinematics, pointOBB } from '../three/kinematics';
import { bez3, dist3, type V3 } from '../story/ease';
import { bucketAt, bucketPoint } from '../story/bucket';
import { cameraAt, SETUPS, SHOTS } from '../story/camera';
import { bagAt, COIN_IDS, COIN_SEGS, coinAt, type CoinId } from '../story/coins';
import { GRIP, gripAt } from '../story/ik';
import { lampOn, LAMP_EVENTS } from '../story/lamps';
import { REACH, rexPose } from '../story/rexlox';
import { SHADOW_REACHES, shadowAt, shadowHand } from '../story/shadows';
import { BUCKET, WALL_Z } from '../story/stage';
import { DURATION, FPS, H, W } from '../timeline';
import { CUES } from '../story/audio';
import { footPlants } from '../story/rexlox';
import timing from '../data/timing.json';
import continuity from '../data/continuity_events.json';

/**
 * Non-render checks of the story logic (no browser, no WebGL, no image):
 * timeline, lamps, the six coins and their owners, the single bag, hand /
 * prop contacts, feet, shadow arms vs Rexlox's body, framing of the key
 * subjects in the vertical safe area, determinism.
 */
export type Report = { lines: string[]; errors: string[]; warnings: string[] };

export const runStoryChecks = (): Report => {
	const lines: string[] = [];
	const errors: string[] = [];
	const warnings: string[] = [];
	const ok = (cond: boolean, msg: string) => {
		if (!cond) errors.push(msg);
	};

	/* 1. timeline = package timing.json */
	ok(FPS === timing.fps && W === timing.width && H === timing.height, `format ${W}x${H}@${FPS} ≠ paket ${timing.width}x${timing.height}@${timing.fps}`);
	ok(DURATION >= timing.duration_frames, `durasi ${DURATION} < paket ${timing.duration_frames}`);
	ok(SHOTS.length === 12, `jumlah shot ${SHOTS.length} ≠ 12`);
	SHOTS.forEach((s, i) => {
		const t = timing.shots[i];
		ok(t && t.shot_id === s.id && t.start_frame === s.start && t.end_frame_exclusive === s.end, `${s.id} ${s.start}–${s.end} ≠ paket`);
		if (i > 0) ok(SHOTS[i - 1].end === s.start, `celah/tumpang tindih sebelum ${s.id}`);
	});
	ok(SHOTS[0].start === 0 && SHOTS[11].end === DURATION, 'shot tidak menutup 0…durasi');
	for (const su of SETUPS) ok(SHOTS.some((s) => su.from >= s.start && su.from < s.end && s.id === su.shot), `setup ${su.id} di luar shot ${su.shot}`);
	lines.push(`timeline: 12 shot berurutan 0–${DURATION} (${(DURATION / FPS).toFixed(1)} s), ${SETUPS.length} setup kamera`);

	/* 2. lamps */
	for (const e of continuity.lamp_events) {
		const s = lampOn(e.frame);
		ok(s.A === e.A && s.B === e.B, `lampu f${e.frame}: A=${s.A} B=${s.B} ≠ paket A=${e.A} B=${e.B}`);
	}
	ok(LAMP_EVENTS.length === continuity.lamp_events.length, 'jumlah event lampu ≠ paket');
	lines.push(`lampu: ${continuity.lamp_events.map((e) => `f${e.frame} A${e.A ? '●' : '○'} B${e.B ? '●' : '○'}`).join(', ')}`);

	/* 3. coins: one owner each frame, checkpoints, no teleport */
	const ownerName = (id: CoinId, f: number) => {
		const c = coinAt(id, f);
		if (c.owner === 'shadow_bag') return c.hidden ? 'hidden_shadow_bag' : 'shadow_bag';
		return c.owner;
	};
	for (const cp of continuity.coin_owners) {
		for (const [key, ids] of Object.entries(cp)) {
			if (key === 'frame') continue;
			for (const id of ids as string[]) {
				const got = ownerName(id as CoinId, cp.frame);
				ok(got === key, `checkpoint f${cp.frame}: ${id} = ${got}, paket = ${key}`);
			}
		}
		const listed = Object.entries(cp).filter(([k]) => k !== 'frame').flatMap(([, v]) => v as string[]);
		if (listed.length) ok(listed.length === 6 || cp.frame < 1056 || listed.length === 6, `checkpoint f${cp.frame}: ${listed.length} koin`);
	}
	let maxJump = 0;
	let jumpAt = '';
	for (const id of COIN_IDS) {
		let prev = coinAt(id, 0);
		for (let f = 1; f < DURATION; f++) {
			const c = coinAt(id, f);
			if (c.visible && prev.visible) {
				const d = dist3(c.pos, prev.pos);
				// a magic snatch may be a fast swipe; a hand-held coin never jumps
				const limit = c.owner === 'shadow_hand' ? 0.75 : 0.45;
				if (d > maxJump) {
					maxJump = d;
					jumpAt = `${id} f${f} (${prev.owner}→${c.owner})`;
				}
				ok(d <= limit, `${id} melompat ${d.toFixed(2)} di f${f} (${prev.owner}→${c.owner})`);
			}
			prev = c;
		}
	}
	lines.push(`koin: 6 ID, ${continuity.coin_owners.length} checkpoint kepemilikan dicek; gerak terbesar per frame ${maxJump.toFixed(3)} (${jumpAt})`);
	// hand-offs: where a coin changes owner, the old and new positions must meet
	for (const id of COIN_IDS) {
		for (const s of COIN_SEGS[id].slice(1)) {
			const a = coinAt(id, s.from - 1);
			const b = coinAt(id, s.from);
			if (!a.visible || !b.visible) continue;
			const d = dist3(a.pos, b.pos);
			ok(d < (a.owner === 'falling' ? 0.4 : 0.16), `${id} serah-terima f${s.from} (${a.owner}→${b.owner}) berjarak ${d.toFixed(3)}`);
		}
	}

	/* 4. one bag */
	let bagFrames = 0;
	for (let f = 0; f < DURATION; f++) {
		const b = bagAt(f);
		if (b.vis > 0.02) bagFrames++;
		if (b.holders.length === 2) ok(Math.abs(b.grips[0][0] - b.grips[1][0]) > 0.3, `kantong f${f}: dua pegangan bertumpuk`);
	}
	lines.push(`kantong: 1 objek (komponen tunggal), terlihat ${bagFrames} frame; tersembunyi saat A&B mati`);
	for (const f of [480, 520, 560]) ok(bagAt(f).vis < 0.05, `kantong masih terlihat saat lampu mati f${f}`);

	/* 5. contacts */
	let worst = 0;
	for (const r of REACH) {
		if (r.contact === undefined) continue;
		const g = gripAt(rexPose(r.contact), r.side);
		const t = r.target(r.contact);
		const d = dist3(g, t);
		worst = Math.max(worst, d);
		ok(d < 0.09, `kontak Rexlox ${r.id} f${r.contact}: tangan ${d.toFixed(3)} dari target`);
	}
	for (const r of SHADOW_REACHES) {
		if (r.hit >= DURATION || r.stopShort) continue;
		const h = shadowHand(r.who, r.side, r.hit);
		const d = dist3(h, r.target(r.hit));
		ok(d < 0.05, `kontak bayangan ${r.id} f${r.hit}: ${d.toFixed(3)}`);
	}
	lines.push(`kontak tangan: ${REACH.filter((r) => r.contact !== undefined).length} Rexlox (terjauh ${worst.toFixed(3)}), ${SHADOW_REACHES.length} lengan bayangan`);
	// ending: the two hands stop short of C06
	const endA = dist3(shadowHand('A', 'L', DURATION - 1), coinAt('C06', DURATION - 1).pos);
	const endB = dist3(shadowHand('B', 'R', DURATION - 1), coinAt('C06', DURATION - 1).pos);
	ok(endA > 0.07 && endB > 0.07 && endA < 0.6 && endB < 0.6, `akhir: tangan bayangan ${endA.toFixed(2)} / ${endB.toFixed(2)} dari C06 (harus dekat tapi tidak menyentuh)`);
	lines.push(`akhir: tangan A ${endA.toFixed(2)}, tangan B ${endB.toFixed(2)} dari C06 (berhenti sebelum menyentuh)`);

	/* 6. shadow arms do not pass through Rexlox */
	let armHits = 0;
	for (let f = 0; f < DURATION; f++) {
		const parts = kinematics(REXLOX, rexPose(f)).parts;
		for (const id of ['A', 'B'] as const) {
			const st = shadowAt(id, f);
			for (const r of [st.reachL, st.reachR]) {
				if (!r) continue;
				for (let i = 1; i <= 12; i++) {
					const p = bez3(r.root, r.via, r.target, (r.k * i) / 12);
					const v = new THREE.Vector3(p[0], p[1], p[2]);
					for (const part of parts) {
						// the thief's fingers may meet Rexlox's own hand at the target (taking a coin from it)
						// (taking a coin from his hand: the thief's fingers may touch his fist / forearm right at the coin)
						const nearTarget = dist3(p, r.target) < 0.6 && part.name.startsWith('arm');
						if (pointOBB(v, part) < 0.06 && !nearTarget) {
							armHits++;
							if (armHits <= 8) errors.push(`lengan bayangan ${id} menembus ${part.name} Rexlox di f${f} (titik ${i}/12)`);
						}
					}
				}
			}
		}
	}
	lines.push(`lengan bayangan vs tubuh Rexlox: ${armHits} titik tembus`);

	/* 7. feet: no sinking, no skating on planted feet */
	let sink = 0;
	let slide = 0;
	let prev = kinematics(REXLOX, rexPose(0));
	for (let f = 1; f < DURATION; f++) {
		const k = kinematics(REXLOX, rexPose(f));
		for (const s of ['footL', 'footR'] as const) {
			if (k[s].y < -0.04) {
				sink++;
				if (sink <= 3) warnings.push(`kaki ${s} di bawah lantai ${k[s].y.toFixed(3)} f${f}`);
			}
			if (k[s].y < 0.006 && prev[s].y < 0.006) {
				const d = Math.hypot(k[s].x - prev[s].x, k[s].z - prev[s].z);
				if (d > 0.05) {
					slide++;
					if (slide <= 5) warnings.push(`kaki ${s} bergeser ${d.toFixed(3)} saat menapak f${f}`);
				}
			}
		}
		prev = k;
	}
	lines.push(`kaki: ${sink} frame tenggelam, ${slide} frame bergeser saat menapak`);

	/* 8. bucket: on the floor when resting, never inside Rexlox's torso */
	for (const f of [0, 300, 400, 800, 1200]) {
		const b = bucketAt(f);
		const base = bucketPoint(f, [0, 0, 0]);
		const top = bucketPoint(f, [0, BUCKET.h, 0]);
		ok(Math.min(base[1], top[1]) > -0.03 && Math.min(base[1], top[1]) < 0.05, `ember f${f} tidak menapak lantai (${b.mode}) y=${Math.min(base[1], top[1]).toFixed(3)}`);
	}
	let bucketHits = 0;
	for (let f = 0; f < DURATION; f++) {
		const torso = kinematics(REXLOX, rexPose(f)).parts.find((p) => p.name === 'torso')!;
		// bucket axis vs torso: the bucket wall (radius) may touch the chest, not pass into it
		const c = bucketPoint(f, [0, BUCKET.h / 2, 0]);
		if (pointOBB(new THREE.Vector3(c[0], c[1], c[2]), torso) < (BUCKET.rTop + BUCKET.rBot) / 2 - 0.08) bucketHits++;
	}
	if (bucketHits) warnings.push(`ember sangat dekat/di dalam torso Rexlox selama ${bucketHits} frame`);
	lines.push(`ember: satu objek; ${bucketHits} frame terlalu dekat torso`);

	/* 9. framing: subjects inside the vertical safe area */
	const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 400);
	const proj = (f: number, p: V3) => {
		const c = cameraAt(f);
		cam.fov = c.fov;
		cam.position.set(...c.pos);
		cam.lookAt(...c.look);
		cam.updateProjectionMatrix();
		cam.updateMatrixWorld(true);
		const v = new THREE.Vector3(...p).project(cam);
		return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, behind: v.z > 1 };
	};
	const SAFE = { x0: 160, x1: 2000, y0: 260, y1: 3300 };
	const inSafe = (q: { x: number; y: number; behind: boolean }) => !q.behind && q.x >= SAFE.x0 && q.x <= SAFE.x1 && q.y >= SAFE.y0 && q.y <= SAFE.y1;
	const headOf = (f: number): V3 => {
		const k = kinematics(REXLOX, rexPose(f));
		return [(k.eyeL.x + k.eyeR.x) / 2, (k.eyeL.y + k.eyeR.y) / 2, (k.eyeL.z + k.eyeR.z) / 2];
	};
	const silHead = (id: 'A' | 'B', f: number): V3 => {
		const s = shadowAt(id, f);
		return [s.x, s.y + (0.672 + s.crouch + 0.92 + 0.42) * s.s, WALL_Z];
	};
	type Probe = { f: number; what: string; p: (f: number) => V3 };
	const probes: Probe[] = [
		{ f: 4, what: 'wajah Rexlox', p: headOf },
		{ f: 4, what: 'C01', p: (f) => coinAt('C01', f).pos },
		{ f: 18, what: 'tangan pencuri di C01', p: (f) => shadowHand('A', 'R', f) },
		{ f: 20, what: 'kepala siluet A', p: (f) => silHead('A', f) },
		{ f: 70, what: 'wajah Rexlox (close-up)', p: headOf },
		{ f: 112, what: 'C01 dipamerkan', p: (f) => coinAt('C01', f).pos },
		{ f: 196, what: 'tangan karet di tumpukan', p: (f) => shadowHand('A', 'R', f) },
		{ f: 200, what: 'wajah Rexlox (rem)', p: headOf },
		{ f: 268, what: 'C05 di lantai', p: () => coinAt('C05', 268).pos },
		{ f: 316, what: 'jari di bibir ember', p: (f) => shadowHand('A', 'R', f) },
		{ f: 331, what: 'C05 diambil', p: (f) => coinAt('C05', f).pos },
		{ f: 376, what: 'wajah Rexlox (ember kosong)', p: headOf },
		{ f: 412, what: 'C06 di telapak', p: (f) => coinAt('C06', f).pos },
		{ f: 471, what: 'C06 di pedestal', p: (f) => coinAt('C06', f).pos },
		{ f: 474, what: 'tangan di sakelar A', p: (f) => gripAt(rexPose(f), 'R') },
		{ f: 470, what: 'kepala siluet A (sebelum OFF)', p: (f) => silHead('A', f) },
		{ f: 540, what: 'wajah Rexlox (lega)', p: headOf },
		{ f: 597, what: 'C06 disambar', p: (f) => coinAt('C06', f).pos },
		{ f: 640, what: 'wajah Rexlox (gagal)', p: headOf },
		{ f: 670, what: 'wajah Rexlox (tatapan)', p: headOf },
		{ f: 762, what: 'tangan di sakelar B', p: (f) => gripAt(rexPose(f), 'R') },
		{ f: 800, what: 'kepala siluet A (wide)', p: (f) => silHead('A', f) },
		{ f: 800, what: 'kepala siluet B (wide)', p: (f) => silHead('B', f) },
		{ f: 800, what: 'wajah Rexlox (wide)', p: headOf },
		{ f: 913, what: 'kantong (tarikan 2)', p: (f) => [bagAt(f).cx, bagAt(f).cy, WALL_Z] },
		{ f: 1000, what: 'jahitan kantong', p: (f) => [bagAt(f).cx, bagAt(f).cy, WALL_Z] },
		{ f: 1034, what: 'koin jatuh', p: (f) => coinAt('C03', f).pos },
		{ f: 1055, what: 'ember (koin keenam)', p: (f) => bucketPoint(f, [0, BUCKET.h, 0]) },
		{ f: 1120, what: 'wajah Rexlox (senyum)', p: headOf },
		{ f: 1210, what: 'jabat tangan', p: (f) => shadowHand('A', 'R', f) },
		{ f: 1210, what: 'kepala siluet A (jabat)', p: (f) => silHead('A', f) },
		{ f: 1210, what: 'kepala siluet B (jabat)', p: (f) => silHead('B', f) },
		{ f: 1300, what: 'C06 di tangan Rexlox', p: (f) => coinAt('C06', f).pos },
	];
	let outside = 0;
	for (const pr of probes) {
		const q = proj(pr.f, pr.p(pr.f));
		const s = cameraAt(pr.f).setup.id;
		if (!inSafe(q)) {
			outside++;
			errors.push(`framing ${s} f${pr.f}: ${pr.what} di (${q.x.toFixed(0)}, ${q.y.toFixed(0)}) — di luar area aman ${SAFE.x0}–${SAFE.x1} × ${SAFE.y0}–${SAFE.y1}${q.behind ? ' (di belakang kamera)' : ''}`);
		}
	}
	lines.push(`framing: ${probes.length - outside}/${probes.length} subjek kunci di area aman Shorts`);

	/* 10. audio V2: every cue inside the film, at a visible cause */
	const plants = new Set(footPlants());
	for (const c of CUES) {
		ok(c.frame >= 0 && c.frame + 15 <= DURATION, `cue ${c.id} f${c.frame} di luar durasi`);
		if (c.asset.endsWith('footstep.wav')) ok(plants.has(c.frame), `langkah ${c.id} f${c.frame} tanpa telapak menapak`);
		if (c.asset.endsWith('coin_ping.wav')) {
			const moved = COIN_IDS.some((id) => COIN_SEGS[id].some((s) => s.from === c.frame && ['bag', 'bucket', 'pocket'].includes(s.kind)));
			ok(moved, `coin ping ${c.id} f${c.frame} tidak pada frame koin masuk kantong/ember/saku`);
		}
	}
	ok(!CUES.some((c) => /music|reference/.test(c.asset)), 'musik/referensi masih diputar');
	lines.push(`audio v2: ${CUES.length} cue SFX (tanpa musik), langkah = ${[...plants].length} telapak menapak, coin ping hanya saat koin masuk kantong/ember/saku`);

	/* 11. determinism */
	const snap = (f: number) => JSON.stringify([rexPose(f), shadowAt('A', f), shadowAt('B', f), COIN_IDS.map((id) => coinAt(id, f).pos), bagAt(f).cx, cameraAt(f).pos]);
	const a = [0, 333, 777, 1111, 1319].map(snap).join();
	const b = [0, 333, 777, 1111, 1319].map(snap).join();
	ok(a === b, 'evaluasi frame tidak deterministik');
	lines.push('deterministik: evaluasi ulang frame identik');
	void GRIP;
	return { lines, errors, warnings };
};
