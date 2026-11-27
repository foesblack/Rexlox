import episodeJson from '../generated/episode.json';
import { CAR, RAMP } from '../world/space';
import { B } from './beats';
import { carPoint, DEBRIS, debrisState, cushionState, sF } from './car';
import { footsteps } from './cast';
import { CARTON_CONTACTS, CHICKEN_FLOOR_CONTACTS, REMOTE_CONTACTS, REMOTE_PRESS } from './props';

/**
 * EP015 sound design (REXLOX_SFX_RULES.md). Every event is tied to the frame of
 * the visible action it belongs to (the same constants the picture uses); the
 * file's own transient offset (`lead`, frames) is subtracted so the transient
 * lands ON the contact frame. `space`:
 *  - 'tv'   : sound from inside the TV (band-limited, small speaker colour),
 *  - 'room' : objects in the living room (full band, short room reflections),
 *  - 'portal' / 'ui': light tonal design (portal, countdown) — used sparingly.
 * All under the narration: volume ≤ 0.35 and ducked while any VO cue is active.
 */

export type SfxSpace = 'tv' | 'room' | 'portal' | 'ui';
export type Sfx = {
	id: string;
	file: string;
	/** Global frame of the visible event (contact / action). */
	at: number;
	/** Frames from the file start to its main transient. */
	lead: number;
	volume: number;
	space: SfxSpace;
	/** Shot id and what sounds (for the hand-over table). */
	shot: string;
	what: string;
	/** Optional play length in frames (beds / loops stop at a cut or switch). */
	dur?: number;
};

const ep = episodeJson as unknown as { cues: { startMs: number; endMs: number }[]; audio: { durationInFrames: number } };
const F = (ms: number) => Math.round((ms / 1000) * 30);

/** 1 while a VO cue is speaking (with 4-frame ramps), else 0. */
export const voActive = (g: number) => {
	let v = 0;
	for (const c of ep.cues) {
		const a = F(c.startMs) - 3;
		const b = F(c.endMs) + 3;
		if (g >= a - 4 && g <= b + 4) v = Math.max(v, g < a ? 1 - (a - g) / 4 : g > b ? 1 - (g - b) / 4 : 1);
	}
	return Math.max(0, Math.min(1, v));
};
/** Ducking gain under VO: beds drop to 45 %, events to 62 %. */
export const duck = (g: number, space: SfxSpace, bed: boolean) => 1 - (1 - (bed ? 0.45 : space === 'ui' ? 0.85 : 0.62)) * voActive(g);

const steps = (who: 'REXLOX' | 'AYAH' | 'IBU', from: number, to: number, shot: string, vol: number): Sfx[] =>
	footsteps(who, from, to).map((at, i) => ({
		id: `step-${who}-${at}`,
		file: who === 'IBU' ? `step_heel_${(i % 2) + 1}.wav` : `step_wood_${(i % 3) + 1}.wav`,
		at,
		lead: 0,
		volume: vol,
		space: 'room' as const,
		shot,
		what: `${who === 'IBU' ? 'Ibu shoe heel' : who === 'AYAH' ? 'Ayah shoe' : 'Rexlox sneaker'} on wood floor (foot lands)`,
	}));

/** First frame the car's front wheels roll on the room floor (past the portal ramp). */
export const TIRE_ON_FLOOR = (() => {
	for (let g = B.NOSE_OUT; g < B.SOFA_HIT; g++) if (carPoint(g, CAR.axleF, 0, 0).z >= RAMP.len) return g;
	return B.SOFA_HIT;
})();

export const SFX: Sfx[] = [
	/* Beds: one room tone for the whole film, TV channel audio from the TV only */
	{ id: 'room-tone', file: 'room_tone.wav', at: 0, lead: 0, volume: 0.08, space: 'room', shot: 'ALL', what: 'living room ambience (soft air, far street)', dur: ep.audio.durationInFrames },
	{ id: 'tv-cook', file: 'tv_cook.wav', at: 0, lead: 0, volume: 0.15, space: 'tv', shot: 'TV-01–03', what: 'cooking show from the TV: sizzle + light music (filtered)', dur: B.CH_PHONE },
	{ id: 'tv-phone', file: 'tv_phone.wav', at: B.CH_PHONE, lead: 0, volume: 0.12, space: 'tv', shot: 'TV-03–04', what: 'phone ad from the TV: soft chimes (filtered)', dur: B.CH_CAR - B.CH_PHONE },
	{ id: 'tv-car', file: 'tv_car.wav', at: B.CH_CAR, lead: 0, volume: 0.13, space: 'tv', shot: 'TV-04–06', what: 'car ad from the TV: engine rev + beat (filtered)', dur: B.CH_FLASH - B.CH_CAR },
	{ id: 'tv-dino', file: 'tv_dino.wav', at: B.CH_DINO, lead: 0, volume: 0.12, space: 'tv', shot: 'TV-06–08', what: 'dinosaur show from the TV: jungle, birds (filtered)', dur: B.PORTAL_CLOSE - B.CH_DINO },
	{ id: 'tv-dino-flat', file: 'tv_dino.wav', at: B.PORTAL_CLOSE, lead: 0, volume: 0.05, space: 'tv', shot: 'TV-08–10', what: 'the show runs on quietly after the portal closed', dur: ep.audio.durationInFrames - B.PORTAL_CLOSE },
	/* TV-01 / TV-02 */
	{ id: 'portal-touch', file: 'portal_touch.wav', at: B.TOUCH, lead: 0, volume: 0.2, space: 'portal', shot: 'TV-01', what: 'fingertips touch the screen: ripple + thin hum at the TV' },
	{ id: 'chicken-grip', file: 'chicken_grip.wav', at: B.CHICKEN_GRIP, lead: 0, volume: 0.16, space: 'tv', shot: 'TV-02', what: 'hand grips the crispy chicken skin (inside the TV)' },
	{ id: 'chicken-out', file: 'portal_out.wav', at: B.CHICKEN_OUT, lead: 0, volume: 0.18, space: 'portal', shot: 'TV-02', what: 'chicken leaves the screen plane: short portal pop' },
	{ id: 'toss', file: 'whoosh_small.wav', at: B.TOSS, lead: 3, volume: 0.1, space: 'room', shot: 'TV-02', what: 'arm swing, chicken thrown' },
	{ id: 'chicken-sofa', file: 'soft_land.wav', at: B.CHICKEN_SOFA, lead: 0, volume: 0.1, space: 'room', shot: 'TV-02', what: 'chicken lands on the fabric seat' },
	/* TV-03 */
	{ id: 'remote-click-1', file: 'remote_click.wav', at: B.PRESS_PHONE, lead: 0, volume: 0.2, space: 'room', shot: 'TV-03', what: 'plastic remote button pressed' },
	{ id: 'zap-phone', file: 'channel_zap.wav', at: B.CH_PHONE, lead: 0, volume: 0.15, space: 'tv', shot: 'TV-03', what: 'TV switches channel' },
	{ id: 'portal-touch-2', file: 'portal_touch.wav', at: B.CARTON_TOUCH, lead: 0, volume: 0.14, space: 'portal', shot: 'TV-03', what: 'hand back into the screen' },
	{ id: 'carton-grip', file: 'carton_grip.wav', at: B.CARTON_GRIP, lead: 0, volume: 0.16, space: 'tv', shot: 'TV-03', what: 'fingers on the dry cardboard (inside the TV)' },
	{ id: 'carton-slide', file: 'carton_slide.wav', at: B.CARTON_GRIP + 2, lead: 0, volume: 0.14, space: 'room', shot: 'TV-03', what: 'carton slides through the screen plane' },
	{ id: 'carton-out', file: 'portal_out.wav', at: B.CARTON_OUT, lead: 0, volume: 0.16, space: 'portal', shot: 'TV-03', what: 'carton leaves the screen plane' },
	/* TV-04 */
	...steps('AYAH', B.AYAH_IN, B.AYAH_LEFT + 10, 'TV-03–04', 0.1),
	{ id: 'snatch', file: 'remote_snatch.wav', at: B.SNATCH, lead: 2, volume: 0.18, space: 'room', shot: 'TV-04', what: 'sleeve swish + plastic remote changing hands' },
	{ id: 'remote-click-2', file: 'remote_click.wav', at: B.PRESS_CAR, lead: 0, volume: 0.18, space: 'room', shot: 'TV-04', what: 'Ayah presses the remote' },
	{ id: 'zap-car', file: 'channel_zap.wav', at: B.CH_CAR, lead: 0, volume: 0.15, space: 'tv', shot: 'TV-04', what: 'TV switches to the car ad' },
	...steps('REXLOX', 400, 494, 'TV-04', 0.08),
	{ id: 'carton-drop', file: 'carton_drop.wav', at: CARTON_CONTACTS[0], lead: 0, volume: 0.16, space: 'room', shot: 'TV-04', what: 'carton set down: cardboard on the wood floor' },
	{ id: 'nose-out', file: 'portal_stretch.wav', at: B.NOSE_OUT, lead: 0, volume: 0.22, space: 'portal', shot: 'TV-04', what: 'car nose bursts through the portal (stretch + rev through the TV)' },
	{ id: 'grip-ayah', file: 'metal_palm.wav', at: B.AYAH_GRIP, lead: 0, volume: 0.16, space: 'room', shot: 'TV-04', what: 'Ayah\'s palm on the hood edge (metal)' },
	/* TV-05 */
	{ id: 'grip-rex', file: 'metal_palm.wav', at: B.REX_GRIP, lead: 0, volume: 0.14, space: 'room', shot: 'TV-05', what: 'Rexlox\'s palm on the hood edge (metal)' },
	{ id: 'tire-roll', file: 'tire_roll.wav', at: TIRE_ON_FLOOR, lead: 0, volume: 0.14, space: 'room', shot: 'TV-05', what: 'tyres roll on the wood floor (only while the wheels move on it)', dur: B.SOFA_HIT - TIRE_ON_FLOOR },
	...steps('AYAH', B.AYAH_GRIP + 2, B.SOFA_HIT, 'TV-05', 0.08),
	{ id: 'bumper', file: 'bumper_fabric.wav', at: B.SOFA_HIT, lead: 0, volume: 0.3, space: 'room', shot: 'TV-05', what: 'bumper hits the sofa: heavy thump into upholstery' },
	{ id: 'sofa-crack', file: 'sofa_crack.wav', at: B.SOFA_BREAK, lead: 0, volume: 0.3, space: 'room', shot: 'TV-05', what: 'sofa wood frame cracks' },
	...DEBRIS.map((d) => ({
		id: `debris-${d.i}`,
		file: d.wood ? `debris_wood_${(d.i % 3) + 1}.wav` : 'debris_foam.wav',
		at: (debrisState(1e9, d) ?? { contacts: [B.SOFA_BREAK + 10] }).contacts[0],
		lead: 0,
		volume: d.wood ? 0.09 : 0.06,
		space: 'room' as const,
		shot: 'TV-05',
		what: d.wood ? 'wood splinter lands on the floor' : 'foam chunk lands',
	})),
	{ id: 'cushion', file: 'soft_land.wav', at: (cushionState(1e9) ?? { contacts: [600] }).contacts[0], lead: 0, volume: 0.14, space: 'room', shot: 'TV-05', what: 'seat cushion flops onto the floor' },
	{ id: 'chicken-floor', file: 'soft_land.wav', at: CHICKEN_FLOOR_CONTACTS[0], lead: 0, volume: 0.07, space: 'room', shot: 'TV-05', what: 'chicken drops onto the floor' },
	/* TV-06 */
	{ id: 'remote-hit-1', file: 'remote_hit_1.wav', at: REMOTE_CONTACTS[0], lead: 0, volume: 0.18, space: 'room', shot: 'TV-06', what: 'remote hits the wood floor (plastic)' },
	{ id: 'remote-hit-2', file: 'remote_hit_2.wav', at: REMOTE_CONTACTS[1], lead: 0, volume: 0.12, space: 'room', shot: 'TV-06', what: 'small bounce' },
	{ id: 'remote-press', file: 'remote_click.wav', at: REMOTE_PRESS, lead: 0, volume: 0.2, space: 'room', shot: 'TV-06', what: 'remote settles on its buttons: click' },
	{ id: 'zap-dino', file: 'channel_zap.wav', at: B.CH_FLASH, lead: 0, volume: 0.17, space: 'tv', shot: 'TV-06', what: 'TV switches to the dinosaur show' },
	/* TV-07 */
	{ id: 'trex-breath', file: 'trex_breath.wav', at: B.TREX_IN, lead: 0, volume: 0.14, space: 'tv', shot: 'TV-06–07', what: 'T-Rex breath from the TV direction' },
	{ id: 'bite', file: 'trex_bite.wav', at: B.BITE, lead: 0, volume: 0.3, space: 'room', shot: 'TV-07', what: 'jaw clamp + metal crunch on the rear deck (through the open portal)' },
	{ id: 'metal-bend', file: 'metal_bend.wav', at: B.BITE + 3, lead: 0, volume: 0.15, space: 'room', shot: 'TV-07', what: 'rear panel dents under the teeth' },
	{ id: 'drag', file: 'car_drag.wav', at: B.PULL_BACK, lead: 0, volume: 0.22, space: 'room', shot: 'TV-07', what: 'tyres skid backwards on the floor + body scrape', dur: B.PULL_BACK_END - B.PULL_BACK + 6 },
	...steps('REXLOX', 812, 950, 'TV-07', 0.09),
	{ id: 'drag-low', file: 'car_drag_low.wav', at: B.PULL_BACK_END, lead: 0, volume: 0.08, space: 'room', shot: 'TV-07–08', what: 'slow drag while Ayah holds on (under the dialogue)', dur: B.RELEASE - B.PULL_BACK_END },
	{ id: 'growl', file: 'trex_growl.wav', at: 917, lead: 0, volume: 0.14, space: 'tv', shot: 'TV-07', what: 'short growl from the TV in the gap between the lines' },
	/* TV-08 */
	{ id: 'catch', file: 'cloth_grab.wav', at: B.CATCH, lead: 0, volume: 0.16, space: 'room', shot: 'TV-08', what: 'Rexlox catches Ayah\'s hand / sleeve' },
	{ id: 'beep-3', file: 'count_beep.wav', at: B.COUNT_3, lead: 0, volume: 0.1, space: 'ui', shot: 'TV-08', what: 'countdown 3' },
	{ id: 'beep-2', file: 'count_beep.wav', at: B.COUNT_2, lead: 0, volume: 0.1, space: 'ui', shot: 'TV-08', what: 'countdown 2' },
	{ id: 'beep-1', file: 'count_beep_last.wav', at: B.COUNT_1, lead: 0, volume: 0.11, space: 'ui', shot: 'TV-08', what: 'countdown 1' },
	{ id: 'scuff-1', file: 'shoe_scuff.wav', at: 972, lead: 0, volume: 0.08, space: 'room', shot: 'TV-08', what: 'shoes slide on the floor (tug)' },
	{ id: 'scuff-2', file: 'shoe_scuff.wav', at: 998, lead: 0, volume: 0.08, space: 'room', shot: 'TV-08', what: 'shoes slide on the floor (tug)' },
	{ id: 'release', file: 'whoosh_small.wav', at: B.RELEASE, lead: 3, volume: 0.12, space: 'room', shot: 'TV-08', what: 'Ayah lets go, both fly backwards' },
	...steps('REXLOX', B.RELEASE, B.SAFE, 'TV-08', 0.08),
	...steps('AYAH', B.RELEASE, B.SAFE, 'TV-08', 0.08),
	{ id: 'car-in', file: 'portal_suck.wav', at: 1022, lead: 0, volume: 0.15, space: 'portal', shot: 'TV-08', what: 'the car is sucked back through the screen' },
	{ id: 'portal-close', file: 'portal_close.wav', at: B.PORTAL_CLOSE, lead: 0, volume: 0.22, space: 'portal', shot: 'TV-08', what: 'portal closes (only after Ayah is clear)' },
	/* TV-09 / TV-10 */
	{ id: 'door', file: 'door_open.wav', at: B.DOOR - 6, lead: 0, volume: 0.16, space: 'room', shot: 'TV-09', what: 'door handle + hinge' },
	...steps('IBU', B.DOOR, B.IBU_STOP + 2, 'TV-09', 0.11),
	...steps('REXLOX', B.CTA, 1450, 'TV-10', 0.07),
];

/** Start frame of the file so its transient lands on `at`. */
export const sfxStart = (s: Sfx) => Math.max(0, s.at - s.lead);
export const BEDS = new Set(['room-tone', 'tv-cook', 'tv-phone', 'tv-car', 'tv-dino', 'tv-dino-flat', 'tire-roll', 'drag', 'drag-low']);
export { sF };
