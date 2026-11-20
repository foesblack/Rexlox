import type { CharacterSpec, Tone } from '../master';
import { MURID_BUDI, MURID_DANI, MURID_SINTA } from './temporary';

/**
 * ⚠ NPC SEMENTARA — BUKAN MASTER RESMI ⚠
 * Longform S10 only: the same three temporary NPCs after the reset, back in
 * their own (non-uniform) clothes. Same heads / hair / skin; only the top and
 * bottom tones change (plain tee, no tie or badge). Not a design decision for
 * the official NPCs — replace when NPC masters exist.
 */
const tone = (base: string, shade: string, highlight?: string): Tone => ({ base, shade, highlight });

export const BUDI_CASUAL: CharacterSpec = {
	...MURID_BUDI,
	name: 'Budi (NPC sementara, baju bebas)',
	top: { tone: tone('#3FBF4F', '#2E9A3C', '#6FD67B'), sleeve: { length: 'short' } },
	bottom: { kind: 'pants', tone: tone('#3D5A99', '#2C4377', '#6683BF') },
};

export const SINTA_CASUAL: CharacterSpec = {
	...MURID_SINTA,
	name: 'Sinta (NPC sementara, baju bebas)',
	top: { tone: tone('#9A8DF0', '#7B6CD9', '#BDB3F7'), sleeve: { length: 'short' } },
	bottom: { kind: 'skirt', tone: tone('#FF8A1E', '#D96E0E', '#FFAA5A'), legCover: 0.45, flare: 1.12, pleats: 3 },
};

export const DANI_CASUAL: CharacterSpec = {
	...MURID_DANI,
	name: 'Dani (NPC sementara, baju bebas)',
	top: { tone: tone('#FFD43B', '#E0A800', '#FFE680'), sleeve: { length: 'short' } },
	bottom: { kind: 'pants', tone: tone('#2A2A33', '#16161C') },
};
