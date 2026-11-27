import { B } from './beats';

/**
 * EP015 per-shot exceptions (REXLOX_VISUAL_RULES "Catat setiap kontak, occlusion
 * atau crop yang sengaja dibuat"; TV_30_DETIK_VISUAL_SHOTS.md). Frame bounds are
 * GLOBAL frames from the actual recording. scripts/check-world.mjs allows a
 * contact / crossing / overlap only for the listed pair, area and interval, and
 * reports how often each exception was actually used.
 */
export type Exception = {
	id: string;
	shot: string;
	beat: string;
	/** Pair key used by the checker (object A | object B). */
	pair: string;
	area: string;
	layer: string;
	reason: string;
	start: string;
	end: string;
	from: number;
	to: number;
};

export const EXCEPTIONS: Exception[] = [
	{ id: 'E-TV01-HAND', shot: 'TV-01/TV-02', beat: 'fingertips touch the screen … hand back out with the chicken', pair: 'REXLOX.handR|portal', area: 'ripple disc r ≤ 15 cm at (125, 95) cm on the portal plane', layer: 'hand in the room layer, ripple disc (screen surface) drawn over the part that is inside; aperture clip for the TV world', reason: 'premise: the hand goes into the TV', start: 'fingertips reach the plane (B.TOUCH)', end: 'ripple closed after the chicken is out (B.CHICKEN_OUT + 6)', from: B.TOUCH, to: B.CHICKEN_OUT + 6 },
	{ id: 'E-TV02-GRIP', shot: 'TV-02', beat: 'hand grips the chicken inside the TV', pair: 'REXLOX.handR|chicken', area: 'grip point = drumstick centre', layer: 'chicken in the TV layer until gripped, then follows the fist (room layer) under the ripple', reason: 'grab', start: 'B.CHICKEN_GRIP', end: 'toss release B.TOSS', from: B.CHICKEN_GRIP, to: B.TOSS },
	{ id: 'E-TV03-CARTON', shot: 'TV-03', beat: 'hand back in, grips one carton, pulls it out', pair: 'REXLOX.handR|portal', area: 'ripple disc r ≤ 30 cm at (125, 87) cm', layer: 'as E-TV01-HAND; carton stock stays in the TV layer, the taken carton follows the fist', reason: 'grab through the portal', start: 'B.CARTON_TOUCH', end: 'B.CARTON_OUT + 8', from: B.CARTON_TOUCH, to: B.CARTON_OUT + 8 },
	{ id: 'E-TV04-SNATCH', shot: 'TV-04', beat: 'Ayah takes the remote from Rexlox', pair: 'AYAH.handR|REXLOX.handL', area: 'remote body (19 × 5 cm) between both fists', layer: 'Ayah drawn in front (nearer), small part of the remote covered by the fists', reason: 'hand-over of the grip', start: 'Ayah\'s fist reaches the remote (B.SNATCH − 4)', end: 'grip changes hands (B.SNATCH)', from: B.SNATCH - 4, to: B.SNATCH },
	{ id: 'E-TV05-CAR-PORTAL', shot: 'TV-04 … TV-08', beat: 'the car crosses the portal (out, then dragged back in)', pair: 'car|portal', area: 'car cross-section inside the 332 × 187 cm aperture, wheels on the portal ramp', layer: 'car faces cut at z = 0: z < 0 in the clipped TV layer, z ≥ 0 in the room layer, glow on the cut edge; bezel solid', reason: 'premise', start: 'nose reaches the TV frame depth (B.NOSE_OUT)', end: 'last car point back behind the plane (f1041, measured by check-world)', from: B.NOSE_OUT, to: 1041 },
	{ id: 'E-TV05-GRIP-AYAH', shot: 'TV-04 … TV-08', beat: 'Ayah holds the right hood edge', pair: 'AYAH.handL|car', area: 'right hood edge, 110 cm behind the nose, height ≈ 65 cm', layer: 'Ayah behind the car (hidden flank side), fist on the far hood edge visible over the hood', reason: 'pulling, then not letting go', start: 'B.AYAH_GRIP', end: 'lets go on "satu" (B.RELEASE)', from: B.AYAH_GRIP, to: B.RELEASE },
	{ id: 'E-TV05-GRIP-REX', shot: 'TV-05 … TV-07', beat: 'Rexlox holds the left hood edge', pair: 'REXLOX.handR|car', area: 'left hood edge, 60 cm behind the nose, height ≈ 57 cm', layer: 'Rexlox in front of the visible flank', reason: 'pulling', start: 'B.REX_GRIP', end: 'lets go when the T-Rex pulls (B.REX_LETGO)', from: B.REX_GRIP, to: B.REX_LETGO },
	{ id: 'E-TV05-CRASH', shot: 'TV-05', beat: 'bumper hits the sofa and pushes it until the frame breaks', pair: 'car|sofaR', area: 'front-left bumper corner against the right half\'s front face (TV side)', layer: 'sofa drawn after the car (nearer); impact side hidden by the sofa back, reaction shown by push, sag, crack, cushion and debris', reason: 'story beat: sofa destroyed', start: 'B.SOFA_HIT (contact)', end: 'frame breaks, the sofa is pushed off the bumper (B.SOFA_BREAK)', from: B.SOFA_HIT, to: B.SOFA_BREAK },
	{ id: 'E-TV07-BITE', shot: 'TV-07 … TV-08', beat: 'T-Rex jaws clamp the rear deck edge and drag the car', pair: 'trex|car', area: 'rear deck edge, left rear corner (u −468, w +64), teeth only', layer: 'T-Rex head and neck only in the TV layer (aperture clip), jaws over the rear panel; bite dents on the deck', reason: 'story beat', start: 'B.BITE', end: 'portal closes (B.PORTAL_CLOSE)', from: B.BITE, to: B.PORTAL_CLOSE },
	{ id: 'E-TV08-CATCH', shot: 'TV-07/TV-08', beat: 'Rexlox catches Ayah\'s hand and pulls him clear', pair: 'REXLOX.handL|AYAH.handR', area: 'both fists', layer: 'by depth', reason: 'rescue', start: 'on "Tiga" (B.CATCH)', end: 'Ayah safe (B.SAFE)', from: B.CATCH, to: B.SAFE },
	{ id: 'E-TV08-AYAH-PORTAL', shot: 'TV-08', beat: 'Ayah\'s fist is dragged behind the portal plane', pair: 'AYAH.handL|portal', area: 'ripple disc r 13 cm around the fist', layer: 'ripple disc over the fist', reason: 'he will not let go', start: 'his grip point passes behind the plane (f981, measured)', end: 'lets go (B.RELEASE)', from: 981, to: B.RELEASE },
];
