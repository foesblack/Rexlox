import type * as T from 'three';
export const effects: string[];
export function fx(type?: string, tint?: number): { root: T.Group; update: (t: number) => void };
