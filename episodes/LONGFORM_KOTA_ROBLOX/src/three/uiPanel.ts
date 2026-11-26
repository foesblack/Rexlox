/**
 * Episode UI (original design): short, big, readable panels — title bar + at most a few blocks.
 * One painter for the world panels and the full-screen inserts, so their state is always identical.
 * Player counts are always PUBLIC players (owner and staff are not counted).
 */
export type UITone = 'teal' | 'gold' | 'egg' | 'garden' | 'event' | 'red' | 'plain' | 'blue' | 'green';
export type UIBlock =
	| { k: 'big'; text: string; tone?: UITone; px?: number }
	| { k: 'stat'; label: string; value: string; tone?: UITone }
	| { k: 'btn'; text: string; on?: boolean; press?: number; tone?: UITone }
	| { k: 'rows'; rows: [string, string, UITone?][] }
	| { k: 'grid'; total: number; filled: number; kind: 'egg' | 'seed' | 'item' }
	| { k: 'graph'; pts: number[]; t?: number }
	| { k: 'bar'; label: string; v: number; tone?: UITone }
	| { k: 'doc'; lines: number; mark?: number }
	| { k: 'chat'; msgs: string[] }
	| { k: 'note'; text: string; tone?: UITone };
export type UIData = { title: string; tone?: UITone; blocks: UIBlock[]; /** notification card over the panel */ alert?: string };

export const UI_COLORS = { bg: '#0B1626', header: '#10233A', text: '#FFFFFF', sub: '#C3D0E0', card: '#14304F' } as const;
export const TONE: Record<UITone, string> = { teal: '#5EEAD4', gold: '#FFD25A', egg: '#FFC58A', garden: '#A6E57A', event: '#E3A8FF', red: '#FF9C9C', plain: '#FFFFFF', blue: '#9CC2FF', green: '#8EE89A' };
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
/** Every text/background pair the panel uses (checked ≥ 4.5 : 1). */
export const UI_TEXT_PAIRS: [string, string, string][] = [
	['judul', UI_COLORS.text, UI_COLORS.header],
	['teks', UI_COLORS.text, UI_COLORS.bg],
	['sub', UI_COLORS.sub, UI_COLORS.bg],
	...(Object.keys(TONE) as UITone[]).map((t): [string, string, string] => [`nada ${t}`, TONE[t], UI_COLORS.bg]),
	...(Object.keys(TONE) as UITone[]).map((t): [string, string, string] => [`tombol ${t}`, UI_COLORS.bg, TONE[t]]),
];
/** Canvas px of the main labels at 1280 px width. */
export const UI_LABEL_PX = { cmd: 66, status: 60, card: 66, header: 66 } as const;
const HEAD = '"Lilita One", "Fredoka", sans-serif';
const blockH = (b: UIBlock): number => {
	switch (b.k) {
		case 'big':
			return (b.px ?? 120) + 50;
		case 'stat':
			return 190;
		case 'btn':
			return 200;
		case 'rows':
			return b.rows.length * 104 + 10;
		case 'grid':
			return Math.ceil(b.total / 8) * 150 + 10;
		case 'graph':
			return 330;
		case 'bar':
			return 160;
		case 'doc':
			return b.lines * 40 + 30;
		case 'chat':
			return b.msgs.length * 100 + 10;
		case 'note':
			return 96;
	}
};
/** Height (px at 1280 wide) that fits the content. */
export const uiHeight = (d: UIData) => 170 + d.blocks.reduce((a, b) => a + blockH(b) + 14, 0);

const fitText = (ctx: CanvasRenderingContext2D, t: string, px: number, max: number) => {
	let s = px;
	ctx.font = `${s}px ${HEAD}`;
	while (s > 44 && ctx.measureText(t).width > max) {
		s -= 4;
		ctx.font = `${s}px ${HEAD}`;
	}
};
const ITEM = ['#FFC58A', '#8FE3F0', '#E3A8FF', '#A6E57A', '#FFD25A', '#FF9C9C'];

export const paintUI = (c: HTMLCanvasElement, d: UIData) => {
	const ctx = c.getContext('2d')!;
	const sc = c.width / 1280;
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.clearRect(0, 0, c.width, c.height);
	ctx.setTransform(sc, 0, 0, sc, 0, 0);
	const w = 1280;
	const h = Math.min(c.height / sc, uiHeight(d));
	const accent = TONE[d.tone ?? 'teal'];
	const card = (x: number, y: number, ww: number, hh: number, r: number, fill: string) => {
		ctx.fillStyle = fill;
		ctx.beginPath();
		ctx.roundRect(x, y, ww, hh, r);
		ctx.fill();
	};
	ctx.textBaseline = 'middle';
	ctx.textAlign = 'left';
	card(5, 5, w - 10, h - 10, 34, UI_COLORS.bg);
	ctx.lineWidth = 8;
	ctx.strokeStyle = accent;
	ctx.stroke();
	ctx.fillStyle = UI_COLORS.header;
	ctx.beginPath();
	ctx.roundRect(9, 9, w - 18, 118, [30, 30, 0, 0]);
	ctx.fill();
	ctx.fillStyle = accent;
	ctx.fillRect(36, 44, 46, 46);
	ctx.fillStyle = UI_COLORS.text;
	fitText(ctx, d.title, UI_LABEL_PX.header, w - 160);
	ctx.fillText(d.title, 108, 70);
	let y = 150;
	for (const b of d.blocks) {
		const bh = blockH(b);
		const tone = TONE[('tone' in b && b.tone) || d.tone || 'teal'];
		ctx.textAlign = 'left';
		if (b.k === 'big') {
			ctx.fillStyle = tone;
			ctx.textAlign = 'center';
			fitText(ctx, b.text, b.px ?? 120, w - 90);
			ctx.fillText(b.text, w / 2, y + bh / 2);
		} else if (b.k === 'stat') {
			card(34, y, w - 68, bh - 6, 24, UI_COLORS.card);
			ctx.fillStyle = UI_COLORS.text;
			fitText(ctx, b.label, 72, 700);
			ctx.fillText(b.label, 70, y + bh / 2);
			ctx.textAlign = 'right';
			ctx.fillStyle = tone;
			fitText(ctx, b.value, 130, 460);
			ctx.fillText(b.value, w - 76, y + bh / 2 + 4);
		} else if (b.k === 'btn') {
			const p = Math.max(0, Math.min(1, b.press ?? 0));
			card(44 + p * 12, y + 8 + p * 12, w - 88 - p * 24, bh - 22 - p * 24, 40, b.on ? UI_COLORS.card : tone);
			if (b.on || p > 0.05) {
				ctx.lineWidth = 10;
				ctx.strokeStyle = tone;
				ctx.stroke();
			}
			ctx.fillStyle = b.on ? tone : UI_COLORS.bg;
			ctx.textAlign = 'center';
			fitText(ctx, b.text, 100, w - 170);
			ctx.fillText(b.text, w / 2, y + bh / 2);
		} else if (b.k === 'rows') {
			b.rows.forEach(([a, v, t], i) => {
				const yy = y + i * 104 + 50;
				ctx.textAlign = 'left';
				ctx.fillStyle = UI_COLORS.text;
				fitText(ctx, a, UI_LABEL_PX.cmd, 720);
				ctx.fillText(a, 60, yy);
				ctx.textAlign = 'right';
				ctx.fillStyle = TONE[t ?? d.tone ?? 'teal'];
				fitText(ctx, v, UI_LABEL_PX.status, 430);
				ctx.fillText(v, w - 60, yy);
				ctx.fillStyle = 'rgba(195,208,224,0.25)';
				ctx.fillRect(50, yy + 49, w - 100, 3);
			});
		} else if (b.k === 'grid') {
			for (let i = 0; i < b.total; i++) {
				const x = 60 + (i % 8) * 147;
				const yy = y + Math.floor(i / 8) * 150;
				const on = i < b.filled;
				card(x, yy, 132, 132, 22, on ? UI_COLORS.card : '#0F1C2E');
				ctx.lineWidth = 5;
				ctx.strokeStyle = on ? tone : 'rgba(195,208,224,0.35)';
				ctx.stroke();
				if (!on) continue;
				ctx.fillStyle = ITEM[i % 6];
				ctx.beginPath();
				if (b.kind === 'egg') ctx.ellipse(x + 66, yy + 70, 34, 44, 0, 0, Math.PI * 2);
				else if (b.kind === 'seed') ctx.ellipse(x + 66, yy + 66, 26, 42, 0.6, 0, Math.PI * 2);
				else ctx.roundRect(x + 32, yy + 36, 68, 62, 14);
				ctx.fill();
			}
		} else if (b.k === 'graph') {
			const gx = 70;
			const gw = w - 140;
			const gh = bh - 50;
			ctx.strokeStyle = 'rgba(195,208,224,0.35)';
			ctx.lineWidth = 4;
			ctx.strokeRect(gx, y + 10, gw, gh);
			const n = b.pts.length;
			const upto = Math.max(0, Math.min(1, b.t ?? 1)) * (n - 1);
			ctx.strokeStyle = tone;
			ctx.lineWidth = 16;
			ctx.lineJoin = 'round';
			ctx.beginPath();
			for (let i = 0; i < n && i <= Math.floor(upto) + 1; i++) {
				const k = Math.min(i, upto);
				const i0 = Math.floor(k);
				const v = b.pts[i0] + ((b.pts[i0 + 1] ?? b.pts[i0]) - b.pts[i0]) * (k - i0);
				const px = gx + 14 + ((gw - 28) * k) / (n - 1);
				const py = y + 10 + gh - 14 - (gh - 28) * v;
				if (i === 0) ctx.moveTo(px, py);
				else ctx.lineTo(px, py);
			}
			ctx.stroke();
		} else if (b.k === 'bar') {
			ctx.fillStyle = UI_COLORS.text;
			fitText(ctx, b.label, 64, w - 120);
			ctx.fillText(b.label, 60, y + 40);
			card(60, y + 84, w - 120, 58, 29, UI_COLORS.card);
			card(60, y + 84, Math.max(58, (w - 120) * Math.min(1, b.v)), 58, 29, tone);
		} else if (b.k === 'doc') {
			for (let i = 0; i < b.lines; i++) {
				ctx.fillStyle = b.mark === i ? tone : 'rgba(230,238,247,0.55)';
				ctx.fillRect(70, y + 12 + i * 40, (w - 140) * [1, 0.92, 0.97, 0.6][i % 4], 16);
			}
		} else if (b.k === 'chat') {
			b.msgs.forEach((m, i) => {
				card(50, y + i * 100, w - 100, 86, 26, UI_COLORS.card);
				ctx.fillStyle = UI_COLORS.text;
				fitText(ctx, m, 62, w - 170);
				ctx.fillText(m, 82, y + i * 100 + 45);
			});
		} else {
			ctx.fillStyle = tone;
			ctx.textAlign = 'center';
			fitText(ctx, b.text, 66, w - 100);
			ctx.fillText(b.text, w / 2, y + bh / 2);
		}
		y += bh + 14;
	}
	if (d.alert) {
		const ay = Math.max(140, h / 2 - 100);
		card(60, ay, w - 120, 200, 34, '#4A1520');
		ctx.lineWidth = 8;
		ctx.strokeStyle = TONE.red;
		ctx.stroke();
		ctx.fillStyle = UI_COLORS.text;
		ctx.textAlign = 'center';
		fitText(ctx, d.alert, 84, w - 200);
		ctx.fillText(d.alert, w / 2, ay + 100);
	}
	ctx.textAlign = 'left';
};
