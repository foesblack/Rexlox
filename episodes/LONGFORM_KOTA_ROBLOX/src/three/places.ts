/**
 * Origins of the eight places of LONGFORM_KOTA_ROBLOX (pure data: sets, scenes and shot lists).
 * One city: ROOM (Rexlox's flat) → STREET → MARKET + bus stop → PLAZA (town centre, panel, counter tower)
 * → PLAY (roads broken into platforms) → OVERPASS (bus, balcony) → ROUTES (three switches, centre door);
 * GAME = a real Roblox game (S15). See docs/PLAN.md.
 */
export type Place = 'ROOM' | 'STREET' | 'MARKET' | 'PLAZA' | 'PLAY' | 'OVERPASS' | 'ROUTES' | 'GAME';
export type V3 = [number, number, number];
export const OFF: Record<Place, number> = { ROOM: 0, STREET: 120, MARKET: 240, PLAZA: 360, PLAY: 480, OVERPASS: 600, ROUTES: 720, GAME: 840 };
/** World x of a local x in a place. */
export const X = (p: Place, x: number) => OFF[p] + x;
/** World point of a local point. */
export const P = (p: Place, x: number, y: number, z: number): V3 => [OFF[p] + x, y, z];
