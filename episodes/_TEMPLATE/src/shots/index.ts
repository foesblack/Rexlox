import type { FC } from 'react';

/**
 * Shot id (src/data/timeline.json "shots") → component.
 * Add one line per shot, e.g.:
 *   import { S01 } from './S01';
 *   export const SHOT_COMPONENTS: Record<string, FC> = { S01 };
 * See src/shots/_ContohShot.tsx for a full style v2 example.
 */
export const SHOT_COMPONENTS: Record<string, FC> = {};
