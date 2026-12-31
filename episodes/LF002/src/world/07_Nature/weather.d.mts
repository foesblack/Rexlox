import type * as T from 'three';
export const modes: string[];
export function weather(mode?: string, n?: number): { root: T.Group; update: (t: number) => void };
