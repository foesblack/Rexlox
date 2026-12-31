import type * as T from 'three';
export function smoke(scene: T.Object3D, o?: { color?: number; count?: number; size?: number; opacity?: number }): { root: T.Group; seek(t: number): void };
export function grade(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera): { draw(): void; dispose(): void };
