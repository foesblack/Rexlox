import { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Stage3D } from '../Stage3D';
import { babakSpan, createFilm, LN, shotTimes } from './film';

const FPS = 30;
export const filmFrames = (bab: number) => { const [s, e] = babakSpan(bab); return Math.round((e - s) * FPS); };
const BABAK = ['', 'Lahir', 'Penjaga', 'Air', 'Brokoli', 'Dimas', 'Hujan', 'Pesawat', 'Akademi', 'Pulau', 'Arka', 'Duel', 'Retakan', 'Seratus Tahun', 'Gerhana', 'Ibu', 'Pertarungan', 'Pegangin', 'Meong', 'Pulang', 'Level Nol'];

/** Captions: 1–3 words, white with black stroke, lower third safe area (STYLE_3D). */
const Captions = ({ t, u }: { t: number; u: number }) => {
	let txt = '';
	for (const l of LN) { if (t < l.start - 0.05 || t > l.end + 0.1) continue; for (const c of l.cap) if (t >= c[0] - 0.03 && t < c[1] + 0.08) txt = c[2]; }
	if (!txt) return null;
	return <div style={{ position: 'absolute', left: 0, right: 0, top: 880 * u, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 78 * u, color: '#fff', WebkitTextStroke: `${10 * u}px #000`, paintOrder: 'stroke fill', letterSpacing: 1 * u, textTransform: 'uppercase', lineHeight: 1.05, padding: `0 ${60 * u}px` }}>{txt}</div>;
};
const Title = ({ text, k, u }: { text: string; k: number; u: number }) => {
	const big = text.length > 2;
	const a = Math.min(1, k / 0.12) * Math.min(1, (1 - k) / 0.12);
	const s = 0.92 + 0.08 * Math.min(1, k / 0.2);
	if (!big) return <div style={{ position: 'absolute', right: 80 * u, top: 70 * u, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 120 * u, color: '#ffd23a', opacity: a * 0.85, textShadow: `0 0 ${30 * u}px #ffb000` }}>{text}</div>;
	return <div style={{ position: 'absolute', left: 200 * u, right: 200 * u, top: 330 * u, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 110 * u, lineHeight: 1.08, color: '#ffd23a', WebkitTextStroke: `${9 * u}px #1a0e00`, paintOrder: 'stroke fill', opacity: a, transform: `scale(${s})`, textShadow: `0 ${8 * u}px ${30 * u}px rgba(0,0,0,.6)` }}>{text}</div>;
};
const BabakCard = ({ bab, k, u }: { bab: number; k: number; u: number }) => {
	const a = Math.min(1, k / 0.15) * Math.min(1, (1 - k) / 0.2);
	return <div style={{ position: 'absolute', left: 0, right: 0, top: 90 * u, textAlign: 'center', fontFamily: 'Fredoka', opacity: a }}>
		<div style={{ fontSize: 46 * u, fontWeight: 600, color: '#fff', letterSpacing: 8 * u, WebkitTextStroke: `${5 * u}px #000`, paintOrder: 'stroke fill' }}>BABAK {bab}</div>
		<div style={{ fontSize: 84 * u, fontWeight: 700, color: '#ffd23a', WebkitTextStroke: `${8 * u}px #000`, paintOrder: 'stroke fill' }}>{BABAK[bab].toUpperCase()}</div>
	</div>;
};

export const Film = ({ bab }: { bab: number; s?: number }) => {
	const frame = useCurrentFrame(); const { height } = useVideoConfig(); const u = height / 1080;
	const [s0] = babakSpan(bab); const t = s0 + frame / FPS;
	const factory = useMemo(() => async (c: HTMLCanvasElement, w: number, h: number) => { const f = await createFilm(bab, c, w, h); return { render: (tt: number) => f.render(s0 + tt), dispose: f.dispose }; }, [bab, s0]);
	const times = useMemo(() => shotTimes(bab), [bab]);
	const cur = times.find((x) => t >= x.t0 && t < x.t1);
	const tk = cur?.sh.title ? Math.min(1, (t - cur.t0) / Math.min(cur.t1 - cur.t0, 3.2)) : 0;
	const lt = t - s0;
	return <AbsoluteFill style={{ backgroundColor: '#000' }}>
		<div style={{ position: 'absolute', inset: 0, filter: 'saturate(1.12) contrast(1.05)' }}><Stage3D factory={factory} /></div>
		<div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.32) 100%)' }} />
		{bab > 1 && lt < 2.4 ? <BabakCard bab={bab} k={lt / 2.4} u={u} /> : null}
		{cur?.sh.title && tk < 1 ? <Title text={cur.sh.title} k={tk} u={u} /> : null}
		<Captions t={t} u={u} />
	</AbsoluteFill>;
};

/** QC composition: frame i = midpoint (or k) of shot i of this babak; logs one QC line per frame */
export const qcFrames = (bab: number) => shotTimes(bab).length;
export const QcFilm = ({ bab, k = 0.5 }: { bab: number; s?: number; k?: number }) => {
	const times = useMemo(() => shotTimes(bab), [bab]);
	const factory = useMemo(() => async (c: HTMLCanvasElement, w: number, h: number) => { const f = await createFilm(bab, c, w, h, { qc: true }); return { render: (tt: number) => { const x = times[Math.min(times.length - 1, Math.round(tt * FPS))]; f.render(x.t0 + (x.t1 - x.t0) * k); }, dispose: f.dispose }; }, [bab, times, k]);
	return <AbsoluteFill style={{ backgroundColor: '#000' }}><Stage3D factory={factory} /></AbsoluteFill>;
};
