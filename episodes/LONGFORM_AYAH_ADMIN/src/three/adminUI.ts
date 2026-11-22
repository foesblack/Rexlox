/**
 * REXLOX admin UI (original design, production direction §4): one readable
 * panel — header "ADMIN · 24 JAM" with a home-made grid icon and tab boxes,
 * command rows whose state is shown as TEXT + ICON + switch (readable without
 * colour), an optional stage/goal line and a system card (e.g. "SERAGAM AKTIF").
 * Dark navy / teal REXLOX palette, thin lines, bold type. The same painter is
 * used for the world-space panel and the full-screen insert card, so their
 * state is always identical. Pure canvas 2D — no images, no copied HUD.
 */

export type UIRowState = 'on' | 'off' | 'warn' | 'queue' | 'locked';
export type UIRow = { cmd: string; state?: UIRowState; note?: string; hl?: number };
export type UIData = {
	title?: string;
	rows: UIRow[];
	/** Stage / goal indicator (e.g. "TAHAP 1 · ATURAN SERVER"). */
	phase?: string;
	/** System card (e.g. "SERAGAM AKTIF"). */
	card?: string;
	cardTone?: 'ok' | 'danger' | 'info';
	/** Legacy big line (shown as a card). */
	big?: string;
	bigTone?: 'info' | 'danger' | 'ok';
	buttons?: { label: string; tone: 'ok' | 'danger' | 'neutral' }[];
	pick?: number;
	press?: number;
	queue?: number;
	mode?: 'normal' | 'warning' | 'error' | 'confirm';
	flash?: number;
};

export const UI_COLORS = {
	bg: '#0B1626',
	header: '#10233A',
	line: '#2DD4BF',
	text: '#FFFFFF',
	sub: '#B8C7DA',
	teal: '#5EEAD4',
	cardOk: '#0E3B37',
	cardDanger: '#4A1520',
	cardInfo: '#14304F',
	danger: '#FF8A8A',
	warn: '#FFD27A',
} as const;

/* ---------------- contrast (WCAG 2.x) ---------------- */

const lum = (hex: string) => {
	const n = parseInt(hex.slice(1), 16);
	const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
		const s = v / 255;
		return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const contrast = (a: string, b: string) => {
	const x = lum(a);
	const y = lum(b);
	return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
/** Every text/background pair the panel uses (checked ≥ 4.5 : 1 by the checker). */
export const UI_TEXT_PAIRS: [string, string, string][] = [
	['judul', UI_COLORS.text, UI_COLORS.header],
	['perintah', UI_COLORS.text, UI_COLORS.bg],
	['status', UI_COLORS.teal, UI_COLORS.bg],
	['catatan', UI_COLORS.sub, UI_COLORS.bg],
	['tahap', UI_COLORS.teal, UI_COLORS.bg],
	['kartu ok', UI_COLORS.text, UI_COLORS.cardOk],
	['kartu bahaya', UI_COLORS.text, UI_COLORS.cardDanger],
	['kartu info', UI_COLORS.text, UI_COLORS.cardInfo],
	['status bahaya', UI_COLORS.danger, UI_COLORS.bg],
	['status peringatan', UI_COLORS.warn, UI_COLORS.bg],
];

/** Canvas px of the main action labels (commands / status / card) at 1280 px width. */
export const UI_LABEL_PX = { cmd: 50, status: 40, card: 58, header: 56 } as const;

const HEAD = '"Lilita One", "Fredoka", sans-serif';
const MONO = 'Consolas, "Courier New", monospace';

const STATUS_TEXT: Record<UIRowState, string> = { on: 'AKTIF', off: 'NONAKTIF', warn: 'PERHATIAN', queue: 'ANTRE', locked: 'TERKUNCI' };

/** Height (px at 1280 wide) that fits the content. */
export const uiHeight = (d: UIData) => {
	let y = 118;
	if (d.phase) y += 58;
	for (const r of d.rows) y += r.note ? 132 : 104;
	if (d.card || d.big) y += 132;
	y += Math.min(9, Math.floor(d.queue ?? 0)) * 62;
	if (d.buttons) y += 176;
	return Math.max(360, Math.min(1280, y + 30));
};

/** Status icon drawn with lines (✓ on, ✕ off, ! warn, hourglass queue, lock). */
const icon = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, st: UIRowState, col: string) => {
	ctx.save();
	ctx.strokeStyle = col;
	ctx.lineWidth = 6;
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';
	ctx.strokeRect(x, y, s, s);
	ctx.beginPath();
	const m = s * 0.25;
	if (st === 'on') {
		ctx.moveTo(x + m, y + s * 0.52);
		ctx.lineTo(x + s * 0.43, y + s - m);
		ctx.lineTo(x + s - m, y + m);
	} else if (st === 'off') {
		ctx.moveTo(x + m, y + m);
		ctx.lineTo(x + s - m, y + s - m);
		ctx.moveTo(x + s - m, y + m);
		ctx.lineTo(x + m, y + s - m);
	} else if (st === 'warn') {
		ctx.moveTo(x + s / 2, y + m);
		ctx.lineTo(x + s / 2, y + s * 0.58);
		ctx.moveTo(x + s / 2, y + s - m);
		ctx.lineTo(x + s / 2, y + s - m + 0.5);
	} else if (st === 'queue') {
		ctx.moveTo(x + m, y + m);
		ctx.lineTo(x + s - m, y + m);
		ctx.lineTo(x + m, y + s - m);
		ctx.lineTo(x + s - m, y + s - m);
		ctx.closePath();
	} else {
		ctx.rect(x + m, y + s * 0.48, s - 2 * m, s * 0.3);
		ctx.moveTo(x + s * 0.35, y + s * 0.48);
		ctx.arc(x + s / 2, y + s * 0.42, s * 0.15, Math.PI, 0);
		ctx.lineTo(x + s * 0.65, y + s * 0.48);
	}
	ctx.stroke();
	ctx.restore();
};

export const paintAdminUI = (c: HTMLCanvasElement, d: UIData) => {
	const ctx = c.getContext('2d')!;
	const w = c.width;
	const h = Math.min(c.height, uiHeight(d));
	const C = UI_COLORS;
	ctx.clearRect(0, 0, c.width, c.height);
	// body
	ctx.fillStyle = C.bg;
	ctx.globalAlpha = 0.96;
	ctx.beginPath();
	ctx.roundRect(4, 4, w - 8, h - 8, 28);
	ctx.fill();
	ctx.globalAlpha = 1;
	const alert = d.mode === 'error' || d.mode === 'warning';
	ctx.lineWidth = 4;
	ctx.strokeStyle = d.mode === 'error' ? C.danger : d.mode === 'warning' ? C.warn : C.line;
	ctx.stroke();
	// header
	ctx.fillStyle = C.header;
	ctx.beginPath();
	ctx.roundRect(4, 4, w - 8, 104, [28, 28, 0, 0]);
	ctx.fill();
	ctx.strokeStyle = C.line;
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.moveTo(24, 108);
	ctx.lineTo(w - 24, 108);
	ctx.stroke();
	// grid icon (3×3)
	ctx.fillStyle = C.teal;
	for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) ctx.fillRect(34 + i * 18, 30 + j * 18, 13, 13);
	ctx.fillStyle = C.text;
	ctx.font = `${UI_LABEL_PX.header}px ${HEAD}`;
	ctx.textBaseline = 'middle';
	ctx.fillText(d.title ?? 'ADMIN · 24 JAM', 106, 58);
	// tab boxes (first = active) + mode tag
	for (let i = 0; i < 3; i++) {
		ctx.strokeStyle = C.line;
		ctx.lineWidth = 3;
		ctx.strokeRect(w - 214 + i * 46, 38, 34, 34);
		if (i === 0) {
			ctx.fillStyle = alert ? (d.mode === 'error' ? C.danger : C.warn) : C.teal;
			ctx.fillRect(w - 207, 45, 20, 20);
		}
	}
	let y = 118;
	if (d.phase) {
		ctx.fillStyle = C.teal;
		ctx.font = `36px ${HEAD}`;
		ctx.fillText(d.phase, 34, y + 28);
		y += 58;
	}
	for (const r of d.rows) {
		const st: UIRowState = r.state ?? 'queue';
		const col = st === 'on' ? C.teal : st === 'off' ? C.sub : st === 'warn' ? C.warn : st === 'locked' ? C.sub : C.danger;
		const rowH = r.note ? 120 : 92;
		if (r.hl) {
			ctx.fillStyle = `rgba(94,234,212,${0.16 * r.hl})`;
			ctx.fillRect(14, y, w - 28, rowH);
		}
		icon(ctx, 30, y + 22, 48, st, col);
		ctx.fillStyle = C.text;
		ctx.font = `bold ${UI_LABEL_PX.cmd}px ${MONO}`;
		ctx.fillText(r.cmd, 100, y + 46);
		// status text + switch (readable without colour)
		ctx.fillStyle = col;
		ctx.font = `${UI_LABEL_PX.status}px ${HEAD}`;
		ctx.textAlign = 'right';
		ctx.fillText(STATUS_TEXT[st], w - 150, y + 46);
		ctx.textAlign = 'left';
		ctx.strokeStyle = col;
		ctx.lineWidth = 4;
		ctx.beginPath();
		ctx.roundRect(w - 128, y + 26, 92, 40, 20);
		ctx.stroke();
		ctx.fillStyle = col;
		ctx.beginPath();
		ctx.arc(st === 'on' ? w - 56 : w - 108, y + 46, 13, 0, Math.PI * 2);
		ctx.fill();
		if (r.note) {
			ctx.fillStyle = C.sub;
			ctx.font = `32px ${HEAD}`;
			ctx.fillText(r.note, 100, y + 96);
		}
		ctx.strokeStyle = 'rgba(184,199,218,0.25)';
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(30, y + rowH + 6);
		ctx.lineTo(w - 30, y + rowH + 6);
		ctx.stroke();
		y += rowH + 12;
	}
	const card = d.card ?? d.big;
	if (card) {
		const tone = d.card ? (d.cardTone ?? 'ok') : d.bigTone === 'danger' ? 'danger' : d.bigTone === 'ok' ? 'ok' : 'info';
		ctx.fillStyle = tone === 'ok' ? C.cardOk : tone === 'danger' ? C.cardDanger : C.cardInfo;
		ctx.beginPath();
		ctx.roundRect(24, y + 8, w - 48, 112, 18);
		ctx.fill();
		ctx.strokeStyle = tone === 'danger' ? C.danger : C.line;
		ctx.lineWidth = 4;
		ctx.stroke();
		icon(ctx, 48, y + 38, 52, tone === 'danger' ? 'warn' : 'on', tone === 'danger' ? C.danger : C.teal);
		ctx.fillStyle = C.text;
		ctx.font = `${UI_LABEL_PX.card}px ${HEAD}`;
		ctx.fillText(card, 126, y + 66);
		y += 132;
	}
	const q = Math.min(9, Math.floor(d.queue ?? 0));
	for (let i = 0; i < q; i++) {
		ctx.globalAlpha = Math.min(1, (d.queue ?? 0) - i);
		icon(ctx, 34, y + 12, 36, 'queue', C.danger);
		ctx.fillStyle = C.danger;
		ctx.font = `bold 38px ${MONO}`;
		ctx.fillText(`${['/clean stop', '/spawn meja', '/gate open', '/freeze', '/clean stop', '/gate lock', '/spawn meja', '/undo', '/freeze'][i]} — ANTRE`, 86, y + 30);
		y += 62;
	}
	ctx.globalAlpha = 1;
	if (d.buttons) {
		const bw = (w - 60 - 30 * (d.buttons.length - 1)) / d.buttons.length;
		d.buttons.forEach((b, i) => {
			const x = 30 + i * (bw + 30);
			const pr = d.pick === i ? (d.press ?? 0) : 0;
			const col = b.tone === 'danger' ? C.cardDanger : b.tone === 'ok' ? C.cardOk : C.cardInfo;
			ctx.fillStyle = col;
			ctx.beginPath();
			ctx.roundRect(x + pr * 6, y + 18 + pr * 6, bw - pr * 12, 132 - pr * 12, 22);
			ctx.fill();
			ctx.strokeStyle = d.pick === i ? C.warn : C.line;
			ctx.lineWidth = d.pick === i ? 8 : 3;
			ctx.stroke();
			ctx.fillStyle = C.text;
			ctx.font = `50px ${HEAD}`;
			ctx.textAlign = 'center';
			ctx.fillText(b.label, x + bw / 2, y + 86);
			ctx.textAlign = 'left';
		});
	}
};
