import timing from './data/timing.json';

/**
 * Format and length come from the package's timing.json (authored action, no
 * speech, no SRT): 2160×3840 (vertical 4K, 9:16), 30 fps, 1320 frames.
 */
export const W = timing.width;
export const H = timing.height;
export const FPS = timing.fps;
export const DURATION = timing.duration_frames;
