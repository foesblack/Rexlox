import type * as T from 'three';
export const shots: Record<string, [number, number, number, number]>;
export const ramp: (u: number) => number;
export function frame(cam: T.PerspectiveCamera, name: string, target: [number, number, number], u: number, obstacles?: T.Object3D[], yaw?: number): number | undefined;
