export const presets: Record<string, { group: string; action: string; side: number; gain: number; tempo: number }>;
export function motion(actor: { bones: Record<string, import('three').Object3D>; face: (v: Record<string, number>) => void }): (name: string, t: number, mouth?: number) => void;
