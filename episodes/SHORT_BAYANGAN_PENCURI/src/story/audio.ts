import { BAG_PHASES, COIN_SEGS, RIP } from './coins';
import { LAMP_EVENTS } from './lamps';
import { footPlants } from './rexlox';
import { SHADOW_REACHES } from './shadows';

/**
 * AUDIO V2 (after the audit): NO continuous music. Only sounds caused by
 * something the camera shows, at the frame it happens (computed from the story
 * controllers, so a retiming moves the sound with it):
 *   coin into the bag / into the bucket / into the pocket, the thief's hand
 *   leaving the wall, the bucket hitting the floor, switches, the thieves
 *   appearing / vanishing with the light, footsteps only on planted steps,
 *   the three tugs, the rip; one short accent each for the idea and the
 *   handshake. Reactions (after each theft, the empty bucket, the lamp, the
 *   failed save, the payoff) are left SILENT on purpose.
 * The package's music bed and reference mix are not played. No room tone is
 * included (none is licensed in the repo yet) — noted as a placeholder.
 */
export type Cue = { id: string; frame: number; asset: string; gain: number; why: string };

const SFX = (n: string) => `audio/sfx/${n}.wav`;
const reach = (id: string) => SHADOW_REACHES.find((r) => r.id === id)!;
const coinInto = (coin: keyof typeof COIN_SEGS, kind: string, after = 0) => COIN_SEGS[coin].find((s) => s.kind === kind && s.from >= after)!.from;

const cues: Omit<Cue, 'id'>[] = [];
const add = (frame: number, name: string, gain: number, why: string) => cues.push({ frame, asset: SFX(name), gain, why });

// SH01 the first theft: the hand leaves the wall, the coin drops into the bag
add(reach('A-C01').from + 2, 'hand_swipe', 0.7, 'tangan pencuri keluar dari dinding ke C01');
add(coinInto('C01', 'bag'), 'coin_ping', 0.6, 'C01 masuk kantong');
// SH02 shown off and put back
add(coinInto('C01', 'bag', 100), 'coin_ping', 0.4, 'C01 dimasukkan lagi ke kantong');
// SH03 race
add(reach('A-stack').from + 2, 'hand_swipe', 0.75, 'lengan karet keluar ke tumpukan');
add(198, 'brake_squeak', 0.7, 'Rexlox mengerem (kaki menahan)');
add(coinInto('C02', 'bag'), 'coin_ping', 0.65, 'C02–C04 masuk kantong');
// SH04 trap
add(278, 'bucket_clonk', 0.8, 'ember dibanting menutup C05');
add(reach('A-lip').hit + 4, 'bucket_clonk', 0.3, 'bibir ember terangkat jari pencuri');
add(reach('A-C05').hit, 'hand_swipe', 0.5, 'tangan pencuri menyambar C05');
add(coinInto('C05', 'bag'), 'coin_ping', 0.6, 'C05 masuk kantong');
add(388, 'bucket_clonk', 0.45, 'Rexlox meletakkan ember kosong lagi');
// SH06–SH07 light
const off = LAMP_EVENTS[1].frame;
const on = LAMP_EVENTS[2].frame;
add(off, 'switch_click', 0.8, 'sakelar A OFF');
add(off + 1, 'shadow_vanish', 0.75, 'siluet + kantong hilang');
add(on, 'switch_click', 0.8, 'sakelar A ON');
add(on + 1, 'shadow_appear', 0.75, 'siluet + kantong muncul');
add(reach('A-C06').from + 3, 'hand_swipe', 0.75, 'tangan pencuri ke C06 di tangan Rexlox');
add(coinInto('C06', 'bag'), 'coin_ping', 0.6, 'C06 masuk kantong');
// SH08 idea (short accent on the grin, not a jingle)
add(706, 'idea_chime', 0.45, 'aksen ide: menatap lampu B');
// SH09
const bOn = LAMP_EVENTS[3].frame;
add(bOn, 'switch_click', 0.8, 'sakelar B ON');
add(bOn + 1, 'shadow_appear', 0.75, 'bayangan kedua muncul');
// SH10 three tugs and the rip
for (const t of [870, 913, 960]) add(t, 'rubber_tug', 0.8, 'tarikan kantong');
add(RIP, 'pouch_rip', 0.8, 'jahitan kantong sobek');
// SH11 six coins land in the bucket, then into the pocket
for (const id of ['C01', 'C02', 'C03', 'C04', 'C05', 'C06'] as const) add(coinInto(id, 'bucket'), 'coin_ping', 0.6, `${id} mendarat di ember`);
add(coinInto('C01', 'pocket', 1000), 'coin_ping', 0.35, 'koin pertama masuk saku');
add(coinInto('C06', 'pocket', 1000), 'coin_ping', 0.35, 'koin terakhir masuk saku');
void BAG_PHASES;
// SH12 the handshake
add(1210, 'conspiracy_sting', 0.6, 'aksen persekongkolan: jabat tangan');
add(reach('A-end').from + 4, 'hand_swipe', 0.4, 'dua tangan mulai merayap ke C06');
// footsteps only on planted steps
for (const f of footPlants()) add(f, 'footstep', 0.45, 'langkah terlihat');

export const CUES: Cue[] = cues.sort((a, b) => a.frame - b.frame).map((c, i) => ({ id: `V2-${String(i + 1).padStart(3, '0')}`, ...c }));
