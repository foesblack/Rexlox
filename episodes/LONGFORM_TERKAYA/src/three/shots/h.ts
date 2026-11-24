import { OFF, type Place } from '../places.ts';
import type { Ref, ShotSpec, V3 } from '../shotTypes.ts';

/** Shot authored in the local coordinates of a place (shifted to world here). */
export type Extra = Omit<Partial<ShotSpec>, 'id' | 'from' | 'framing' | 'cam' | 'look' | 'fov' | 'purpose' | 'action'>;
export const shotIn = (place: Place) => {
	const g = (v: V3): V3 => [v[0] + OFF[place], v[1], v[2]];
	return (id: string, from: Ref, framing: ShotSpec['framing'], cam: V3, look: V3, fov: number, purpose: string, action: string, x: Extra = {}): ShotSpec => ({
		id,
		from,
		framing,
		cam: x.track ? cam : g(cam),
		look: x.track ? look : g(look),
		fov,
		purpose,
		action,
		...x,
		...(x.cam2 ? { cam2: x.track ? x.cam2 : g(x.cam2) } : {}),
		...(x.look2 ? { look2: x.track ? x.look2 : g(x.look2) } : {}),
	});
};
/** Written exception helpers. */
export const off = (reason: string, from?: Ref, to?: Ref) => [
	{ rule: 'speaker', from, to, reason },
	{ rule: 'margin', from, to, reason },
];
export const ex = (rule: string, reason: string, from?: Ref, to?: Ref) => [{ rule, from, to, reason }];
