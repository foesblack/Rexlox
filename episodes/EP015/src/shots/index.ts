import type { FC } from 'react';
import { TV01 } from './TV01';
import { TV02 } from './TV02';
import { TV03 } from './TV03';
import { TV04 } from './TV04';
import { TV05 } from './TV05';
import { TV06 } from './TV06';
import { TV07 } from './TV07';
import { TV08 } from './TV08';
import { TV09 } from './TV09';
import { TV10 } from './TV10';

/** Shot id (src/data/timeline.json "shots") → component. IDs follow the storyboard rows TV-01 … TV-10. */
export const SHOT_COMPONENTS: Record<string, FC> = { TV01, TV02, TV03, TV04, TV05, TV06, TV07, TV08, TV09, TV10 };
