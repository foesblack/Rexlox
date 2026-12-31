import type * as T from 'three';
export function restPose(actor: { bones: Record<string, T.Object3D>; face: (v: Record<string, number>) => void }): () => void;
export function divine(actor: { root: T.Object3D }, visible?: boolean, intensity?: number): void;
export const expressions: Record<string, Record<string, number>>;
