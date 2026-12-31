import type * as T from 'three';
export const reactions: string[];
export function crowd(rows?: number, cols?: number, seed?: number): { root: T.Group; update: (t: number, mode?: string) => void };
