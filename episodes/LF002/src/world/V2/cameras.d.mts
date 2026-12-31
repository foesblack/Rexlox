import type * as T from 'three';
export const views: Record<string, number[]>;
export function visibility(camera: T.Camera, points: Record<string, T.Vector3>, solid?: T.Object3D[], margin?: number): { name: string; inside: boolean; blocked: boolean; by?: string; screen: number[] }[];
