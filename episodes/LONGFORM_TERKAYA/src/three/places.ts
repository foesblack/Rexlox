/** Origins of the five places (pure data: used by sets, scenes and the shot lists). */
export type Place = 'SHOP' | 'OFFICE' | 'EGG' | 'GARDEN' | 'EVENT';
export type V3 = [number, number, number];
export const OFF: Record<Place, number> = { SHOP: 0, OFFICE: 120, EGG: 240, GARDEN: 360, EVENT: 480 };
/** World x of a local x in a place. */
export const X = (p: Place, x: number) => OFF[p] + x;
/** World point of a local point. */
export const P = (p: Place, x: number, y: number, z: number): V3 => [OFF[p] + x, y, z];
