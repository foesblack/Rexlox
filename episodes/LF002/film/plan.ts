// node: dump shot timing for every babak -> film/out/plan.json (used by stills QC and scenes.json)
import { writeFileSync } from 'fs';
import { babakSpan, shotTimes } from '../src/film/timeline';
const out: unknown[] = []; const bad: string[] = [];
for (let b = 1; b <= 20; b++) {
	const [s, e] = babakSpan(b); let prev = s;
	shotTimes(b).forEach(({ sh, t0, t1 }, i) => {
		if (t1 - t0 < 0.3 || t0 < prev - 1e-6) bad.push(`${b}:${i}:${sh.at} ${t0.toFixed(2)}-${t1.toFixed(2)}`);
		prev = t0;
		out.push({ bab: b, i, at: sh.at, set: sh.set, cam: sh.cam, t0, t1, sfx: (sh.sfx ?? []).map(([id, at, g, p]) => ({ id, t: at && at.startsWith('%') ? t0 + (t1 - t0) * parseFloat(at.slice(1)) : t0, g, p })), title: sh.title ?? null, n: sh.c.length });
	});
	void e;
}
writeFileSync('film/out/plan.json', JSON.stringify(out));
console.log('shots', out.length, 'bad', bad.length, bad.join(' | '));
