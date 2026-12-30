import { SHOTS } from './shots';
import LINES from '../../film/out/lines.json';

export type Line = { id: string; bab: number; spk: string; start: number; end: number; cap: [number, number, string][] };
export const LN = LINES.lines as unknown as Line[];
const BY = new Map(LN.map((l) => [l.id, l]));
const FPS = 30;

/** babak boundaries in seconds (midpoint of the gap between babak) */
export function babakSpan(b: number): [number, number] {
	const first = LN.find((l) => l.bab === b)!; const prevLast = [...LN].reverse().find((l) => l.bab === b - 1);
	const next = LN.find((l) => l.bab === b + 1); const last = [...LN].reverse().find((l) => l.bab === b)!;
	const s = prevLast ? (prevLast.end + first.start) / 2 : 0; const e = next ? (last.end + next.start) / 2 : LINES.total;
	return [Math.round(s * FPS) / FPS, Math.round(e * FPS) / FPS];
}
/** time reference: L042, L042e, L042c2, L042c2e, with optional +/-offset */
export function tref(r: string): number {
	const f = r.match(/^L(\d{3})%([\d.]+)$/); if (f) { const l = BY.get(f[1])!; return l.start + (l.end - l.start) * parseFloat(f[2]); }
	const m = r.match(/^L(\d{3})(?:c(\d+))?(e)?([+-][\d.]+)?$/); if (!m) throw new Error('tref ' + r);
	const l = BY.get(m[1]); if (!l) throw new Error('line ' + m[1]);
	let t = m[2] !== undefined ? l.cap[Math.min(+m[2], l.cap.length - 1)][m[3] ? 1 : 0] : m[3] ? l.end : l.start;
	if (m[4]) t += parseFloat(m[4]);
	return t;
}
export const shotTimes = (b: number) => {
	const [s, e] = babakSpan(b); const list = SHOTS[b] ?? [];
	return list.map((sh, i) => ({ sh, t0: i === 0 ? s : tref(sh.at), t1: i + 1 < list.length ? tref(list[i + 1].at) : e }));
};

