import type * as T from 'three';
type XYZ = number[];
export function sky(scene: T.Object3D, eclipse?: boolean): (t: number) => number;
export function glowMap(): T.DataTexture;
export function flare(root: T.Object3D, map: T.Texture, c: number, pos: XYZ, size: number, alpha?: number, shadow?: boolean): T.Sprite;
export function dynamics(scene: T.Object3D): { clear(): void; bolt(A: XYZ, B: XYZ, t: number, col?: number, w?: number): void; stream(A: XYZ, B: XYZ, t: number, type?: string, width?: number): void; breakApart(o: XYZ, t: number, n?: number, scale?: number): void; motes(t: number, wet?: boolean): void; line(a: T.Vector3, b: T.Vector3, w: number, c: number): void; glow(a: T.Vector3, c: number, size: number, alpha: number): void; group: T.Group; map: T.Texture };
