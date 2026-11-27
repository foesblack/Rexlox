import { CommentsPanel } from '../master';
import { UiBox } from '../props/Ui15';
import { B } from '../story/beats';
import { BITE_AT, carPoint } from '../story/car';
import { castAt, handWorld, PORTAL_HAND } from '../story/cast';
import { remoteAt, REMOTE_PRESS } from '../story/props';
import type { CastId } from '../world/body';
import { Overlay } from './_overlay';
import { ComicText } from '../master';
import { aim, follow, move, type CutDef } from './kit15';

/**
 * EP015 cuts TV-01 … TV-10 (storyboard rows), global frames from the actual
 * recording. Every cut carries its blocking sheet. Camera = zoom / pan of the
 * whole projected world (no asset is scaled on its own).
 */

/** Face centre height (cm): face box centre of the rig (Rexlox 119, Ayah 133, Ibu 120). */
const FACE: Record<CastId, number> = { REXLOX: 119, AYAH: 133, IBU: 120 };
const face = (id: CastId) => (g: number) => {
	const c = castAt(id, g);
	return { x: c.x, y: FACE[id], z: c.z };
};

/** Midpoint of two cast members (for two-shots). */
const pair = (a: CastId, b: CastId, y = 105) => (g: number) => {
	const p = castAt(a, g);
	const q = castAt(b, g);
	return { x: (p.x + q.x) / 2, y, z: (p.z + q.z) / 2 };
};

const comic = (text: string, x: number, y: number, at: number) => (g: number, from: number) =>
	g >= at && g < at + 22 ? (
		<Overlay>
			<ComicText text={text} x={x} y={y} at={at - from} />
		</Overlay>
	) : null;

export const CUTS: Record<string, CutDef[]> = {
	/* TV-01 — hook: Rexlox and the TV; the hand goes through the screen, timer 30 */
	TV01: [
		{ from: 0, to: 46, meta: { type: 'ESTABLISHING', target: 'TV + REXLOX', speaker: 'NARATOR', faces: ['REXLOX'] }, cam: move(0, 46, aim(70, 110, 20, 1.3, 540, 760), aim(90, 110, 20, 1.42, 540, 760)) },
		{ from: 46, to: B.TOUCH, meta: { type: 'MEDIUM', target: 'REXLOX reaches for the screen', speaker: 'NARATOR', faces: ['REXLOX'] }, cam: move(46, B.TOUCH, aim(170, 112, 20, 2.0, 540, 760), aim(160, 108, 15, 2.35, 540, 770)) },
		{ from: B.TOUCH, to: 141, meta: { type: 'CLOSE', target: 'hand through the portal (TV-01)', speaker: 'NARATOR', faces: ['REXLOX'], see: ['rex-hand'] }, cam: move(B.TOUCH, 141, aim(168, 108, 12, 2.9, 540, 760), aim(165, 106, 12, 3.1, 540, 760)), shakes: [{ at: B.TOUCH, amplitude: 6, durationInFrames: 8 }] },
	],
	/* TV-02 — grab the fried chicken and pull it out */
	TV02: [
		{ from: 141, to: B.CHICKEN_PULL, meta: { type: 'CLOSE', target: 'hand grips the chicken inside (TV-02)', speaker: 'NARATOR', faces: ['REXLOX'], see: ['rex-hand'] }, cam: move(141, B.CHICKEN_PULL, aim(165, 106, 12, 3.1, 540, 760), aim(160, 104, 10, 3.3, 540, 760)) },
		{ from: B.CHICKEN_PULL, to: 198, meta: { type: 'MEDIUM', target: 'chicken comes out', speaker: 'NARATOR', faces: ['REXLOX'], see: ['chicken'] }, cam: move(B.CHICKEN_PULL, 198, aim(180, 115, 15, 2.4, 540, 760), aim(190, 118, 18, 2.2, 540, 760)), screen: comic('PLOP!', 300, 470, B.CHICKEN_OUT) },
		{ from: 198, to: 223, meta: { type: 'WIDE', target: 'REXLOX tosses the chicken onto the sofa', speaker: 'NARATOR', faces: ['REXLOX'] }, cam: move(198, 223, aim(80, 100, 120, 1.45, 540, 760), aim(40, 95, 160, 1.35, 540, 760)) },
	],
	/* TV-03 — timer 25, remote to the phone ad, one carton comes out */
	TV03: [
		{ from: 223, to: B.REMOTE_RAISE, meta: { type: 'MEDIUM', target: 'REXLOX, timer 25', speaker: 'NARATOR', faces: ['REXLOX'] }, cam: move(223, B.REMOTE_RAISE, aim(205, 118, 30, 2.3, 540, 780), aim(210, 118, 30, 2.5, 540, 780)) },
		{ from: B.REMOTE_RAISE, to: 290, meta: { type: 'CLOSE', target: 'remote click → phone ad (TV-03)', speaker: 'NARATOR', faces: ['REXLOX'], see: ['remote'] }, cam: move(B.REMOTE_RAISE, 290, aim(170, 110, 20, 2.0, 540, 760), aim(150, 110, 15, 2.1, 540, 760)), screen: comic('KLIK!', 820, 520, B.PRESS_PHONE) },
		{ from: 290, to: B.CARTON_OUT, meta: { type: 'MEDIUM', target: 'hand pulls one carton out (TV-03)', speaker: 'NARATOR', faces: ['REXLOX'], see: ['rex-hand'] }, cam: move(290, B.CARTON_OUT, aim(170, 108, 15, 2.3, 540, 760), aim(180, 108, 18, 2.5, 540, 760)) },
		{ from: B.CARTON_OUT, to: 352, meta: { type: 'WIDE', target: 'REXLOX with the carton; AYAH comes in', speaker: 'NARATOR', faces: ['REXLOX', 'AYAH'] }, cam: move(B.CARTON_OUT, 352, aim(250, 110, 150, 1.25, 540, 760), aim(260, 110, 160, 1.3, 540, 760)) },
	],
	/* TV-04 — Ayah snatches the remote; "Cari iklan mobil! Ayah mau Lamborghini!" */
	TV04: [
		{ from: 352, to: 400, meta: { type: 'TWO-SHOT', target: 'AYAH snatches the remote (TV-04)', speaker: 'NARATOR', faces: ['REXLOX', 'AYAH'], see: ['remote'] }, cam: move(352, 400, aim(270, 118, 50, 1.75, 540, 760), aim(275, 118, 50, 1.95, 540, 760)), shakes: [{ at: B.SNATCH, amplitude: 5, durationInFrames: 6 }] },
		{ from: 400, to: 430, meta: { type: 'CLOSE', target: 'TV: phone ad → car ad (AYAH runs past)', speaker: 'AYAH', faces: [], offscreen: ['AYAH'] }, cam: move(400, 430, aim(-40, 108, 0, 2.8, 540, 760), aim(-40, 108, 0, 2.95, 540, 760)) },
		{ from: 430, to: B.NOSE_OUT, meta: { type: 'CLOSE', target: 'push-in on AYAH aiming at the car', speaker: 'AYAH', faces: ['AYAH'] }, cam: follow(face('AYAH'), 2.6, 3.0, 430, B.NOSE_OUT, 540, 720) },
		{ from: B.NOSE_OUT, to: 482, meta: { type: 'WIDE', target: 'the nose bursts out, AYAH grabs the hood (TV-05)', speaker: 'AYAH', faces: ['AYAH'], offscreen: ['REXLOX'], see: ['ayah-grip'] }, cam: move(B.NOSE_OUT, 482, aim(-60, 100, 60, 1.5, 540, 760), aim(-70, 100, 80, 1.4, 540, 760)), shakes: [{ at: B.NOSE_OUT, amplitude: 9, durationInFrames: 10 }] },
	],
	/* TV-05 — timer 15, both pull the car out; the bumper smashes the sofa */
	TV05: [
		{ from: 482, to: 530, meta: { type: 'WIDE', target: 'AYAH + REXLOX pull the car', speaker: 'NARATOR', faces: ['AYAH', 'REXLOX'], see: ['ayah-grip', 'rex-grip'] }, cam: move(482, 530, aim(-50, 100, 170, 1.15, 540, 760), aim(-70, 100, 200, 1.2, 540, 760)) },
		{ from: 530, to: B.SOFA_HIT, meta: { type: 'TWO-SHOT', target: 'tug, the front out, the rear still in the TV', speaker: 'NARATOR', faces: ['AYAH', 'REXLOX'], see: ['ayah-grip', 'rex-grip'] }, cam: move(530, B.SOFA_HIT, aim(-90, 100, 220, 1.3, 540, 760), aim(-100, 95, 240, 1.38, 540, 760)) },
		{ from: B.SOFA_HIT, to: 596, meta: { type: 'WIDE', target: 'bumper hits the sofa, frame breaks (TV-05)', speaker: 'NARATOR', faces: ['AYAH', 'REXLOX'], see: ['crash'] }, cam: move(B.SOFA_HIT, 596, aim(-120, 90, 300, 1.25, 540, 780), aim(-120, 90, 310, 1.3, 540, 780)), shakes: [{ at: B.SOFA_HIT, amplitude: 14, durationInFrames: 10 }, { at: B.SOFA_BREAK, amplitude: 10, durationInFrames: 9 }], screen: (g, from) => <>{comic('BRAK!', 300, 420, B.SOFA_HIT)(g, from)}{comic('KRAK!', 760, 470, B.SOFA_BREAK)(g, from)}</> },
		{ from: 596, to: 613, meta: { type: 'REACTION', target: 'AYAH proud, sofa in pieces', speaker: 'NARATOR', faces: ['AYAH'], offscreen: ['REXLOX'] }, cam: follow(face('AYAH'), 2.2, 2.3, 596, 613, 540, 760) },
	],
	/* TV-06 — the remote falls, the button is pressed, channel → dinosaurs */
	TV06: [
		{ from: 613, to: B.REMOTE_DROP + 2, meta: { type: 'MEDIUM', target: 'AYAH, remote slipping', speaker: 'NARATOR', faces: ['AYAH'] }, cam: follow(face('AYAH'), 2.2, 2.4, 613, B.REMOTE_DROP, 540, 760) },
		{ from: B.REMOTE_DROP + 2, to: B.CH_FLASH, meta: { type: 'CLOSE', target: 'remote hits the floor, button pressed (TV-06)', speaker: 'NARATOR', faces: [], offscreen: ['AYAH', 'REXLOX'], see: ['remote'] }, cam: (g) => { const r = remoteAt(Math.max(g, REMOTE_PRESS)).pos; return aim(r.x, 14, r.z, 4.2, 540, 900); }, screen: comic('KLIK!', 700, 640, REMOTE_PRESS) },
		{ from: B.CH_FLASH, to: 700, meta: { type: 'CLOSE', target: 'TV flash → dinosaur show', speaker: 'NARATOR', faces: [], see: ['tv'] }, cam: move(B.CH_FLASH, 700, aim(20, 105, 0, 2.3, 540, 760), aim(30, 105, 0, 2.15, 540, 760)) },
		{ from: 700, to: 734, meta: { type: 'WIDE', target: 'T-Rex appears behind the car', speaker: 'NARATOR', faces: ['AYAH', 'REXLOX'] }, cam: move(700, 734, aim(-135, 105, 230, 1.08, 540, 760), aim(-130, 105, 230, 1.14, 540, 760)) },
	],
	/* TV-07 — the bite; the car slides back; "Ayah! Lepasin mobilnya!" "Nggak mau! Mobil baru Ayah!" */
	TV07: [
		{ from: 734, to: 772, meta: { type: 'CLOSE', target: 'T-Rex jaws clamp the rear deck (TV-07)', speaker: 'NARATOR', faces: [], offscreen: ['REXLOX', 'AYAH'], see: ['bite'] }, cam: (g) => { const p = carPoint(B.BITE, BITE_AT.u, BITE_AT.v, BITE_AT.w); return move(734, 772, aim(p.x + 40, p.y + 20, p.z, 2.6, 540, 760), aim(p.x + 30, p.y + 15, p.z, 2.9, 540, 760))(g); }, shakes: [{ at: B.BITE, amplitude: 10, durationInFrames: 9 }], screen: comic('KRAUK!', 760, 420, B.BITE) },
		{ from: 772, to: 826, meta: { type: 'WIDE', target: 'the car slides back into the TV', speaker: 'NARATOR', faces: ['AYAH', 'REXLOX'] }, cam: move(772, 826, aim(-70, 100, 190, 1.15, 540, 760), aim(-110, 100, 170, 1.2, 540, 760)), shakes: [{ at: B.PULL_BACK, amplitude: 9, durationInFrames: 10 }] },
		{ from: 826, to: 860, meta: { type: 'TRACK', target: 'REXLOX runs round in front of everyone: "Ayah!"', speaker: 'REXLOX', faces: ['REXLOX'], offscreen: ['AYAH'] }, cam: follow(face('REXLOX'), 1.35, 1.25, 826, 860, 540, 800) },
		{ from: 860, to: 898, meta: { type: 'TWO-SHOT', target: 'REXLOX reaches for AYAH', speaker: 'REXLOX', faces: ['AYAH'], offscreen: ['REXLOX'] }, cam: move(860, 898, aim(-260, 110, 120, 1.25, 540, 760), aim(-270, 110, 110, 1.4, 540, 760)) },
		{ from: 898, to: 964, meta: { type: 'CLOSE', target: 'AYAH holds on: "Nggak mau!"', speaker: 'AYAH', faces: ['AYAH'] }, cam: follow(face('AYAH'), 2.8, 3.1, 898, 964, 540, 760) },
	],
	/* TV-08 — three, two, one; Rexlox pulls Ayah out; the portal closes */
	TV08: [
		{ from: 964, to: B.RELEASE, meta: { type: 'WIDE', target: 'tug of war, AYAH\'s hand at the portal (TV-08)', speaker: 'NARATOR', faces: ['AYAH', 'REXLOX'], see: ['catch', 'ayah-grip'] }, cam: move(964, B.RELEASE, aim(-210, 105, 90, 1.55, 540, 760), aim(-200, 105, 90, 1.7, 540, 760)) },
		{ from: B.RELEASE, to: 1062, meta: { type: 'WIDE', target: 'AYAH lets go and is pulled clear; the car vanishes', speaker: 'NARATOR', faces: ['AYAH', 'REXLOX'] }, cam: follow(pair('REXLOX', 'AYAH'), 1.3, 1.2, B.RELEASE, 1062, 540, 760) },
		{ from: 1062, to: 1119, meta: { type: 'WIDE', target: 'the portal closes', speaker: 'NARATOR', faces: ['AYAH', 'REXLOX'], see: ['tv'] }, cam: move(1062, 1119, aim(-200, 110, 210, 1.15, 540, 760), aim(-180, 110, 200, 1.22, 540, 760)), shakes: [{ at: B.PORTAL_CLOSE, amplitude: 6, durationInFrames: 8 }] },
	],
	/* TV-09 — the mess; Ibu comes home; punchline */
	TV09: [
		{ from: 1119, to: B.DOOR, meta: { type: 'WIDE', target: 'TV normal, sofa broken, room a mess', speaker: 'NARATOR', faces: ['AYAH', 'REXLOX'] }, cam: move(1119, B.DOOR, aim(-200, 95, 300, 1.1, 540, 760), aim(-170, 95, 300, 1.16, 540, 760)) },
		{ from: B.DOOR, to: 1240, meta: { type: 'WIDE', target: 'IBU comes in through the door', speaker: 'NARATOR', faces: ['IBU@26-60'], offscreen: ['IBU', 'AYAH', 'REXLOX'] }, cam: move(B.DOOR, 1240, aim(260, 105, 470, 1.0, 540, 760), aim(120, 105, 420, 1.12, 540, 760)) },
		{ from: 1240, to: 1284, meta: { type: 'CLOSE', target: 'IBU: "Siapa yang menghancurkan sofa?!"', speaker: 'IBU', faces: ['IBU'] }, cam: follow(face('IBU'), 2.5, 2.8, 1240, 1284, 540, 740), shakes: [{ at: 1250, amplitude: 6, durationInFrames: 8 }] },
		{ from: 1284, to: 1339, meta: { type: 'CLOSE', target: 'AYAH: "Dinosaurus, Bu…" (hold)', speaker: 'AYAH', faces: ['AYAH'], offscreen: ['REXLOX'] }, cam: follow(face('AYAH'), 2.4, 2.6, 1284, 1339, 540, 740) },
	],
	/* TV-10 — Ibu scolds; CTA in the same living room (official comments panel), no end screen */
	TV10: [
		{ from: 1339, to: B.CTA, meta: { type: 'WIDE', target: 'IBU scolds AYAH and REXLOX', speaker: 'IBU', faces: ['IBU', 'AYAH', 'REXLOX'] }, cam: move(1339, B.CTA, aim(-150, 100, 340, 1.0, 540, 760), aim(-148, 100, 340, 1.04, 540, 760)) },
		{
			from: B.CTA,
			to: 1497,
			meta: { type: 'WIDE', target: 'CTA in the living room', speaker: 'NARATOR', faces: ['REXLOX', 'AYAH', 'IBU'] },
			cam: move(B.CTA, 1497, aim(-148, 95, 345, 0.97, 540, 900), aim(-148, 95, 345, 1.0, 540, 900)),
			screen: (_g, from) => (
				<>
					<CommentsPanel
						at={B.CTA + 12 - from}
						count="27,4 rb"
						comments={[
							{ user: 'RexloxFans', text: 'LAMBORGHINI!!', likes: '16 rb', pinned: true },
							{ user: 'TimAyamGoreng', text: 'ayam goreng 10 ember', likes: '7,9 rb', avatar: { head: '#F2C08A', body: '#E63946' } },
							{ user: 'DinoLover', text: 'jangan pindah ke dino 😂', likes: '5,1 rb', avatar: { head: '#F8D038', body: '#18A04E' } },
						]}
					/>
					{_g >= B.CTA + 12 ? (
						<UiBox name="comments" x={60} y={60} w={960} h={606}>
							{null}
						</UiBox>
					) : null}
				</>
			),
		},
	],
};

export const handAt = handWorld;
export const PH = PORTAL_HAND;
