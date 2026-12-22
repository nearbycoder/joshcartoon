import type { Series, Toon } from '../engine/stage';
import blender from './blender';
import agents from './agents';
import money from './money';
import slop from './slop';
import house from './house';
import gov from './gov';
import office from './office';
import showbiz from './showbiz';
import year from './year';
import blender2 from './blender2';
import agents2 from './agents2';
import code2 from './code2';
import family2 from './family2';
import gov2 from './gov2';
import house2 from './house2';
import money2 from './money2';
import office2 from './office2';
import power2 from './power2';
import showbiz2 from './showbiz2';
import slop2 from './slop2';
export const SERIES: Series[] = ['In a Blender', 'Agents Gone Wild', 'House of Tomorrow', 'Showbiz', 'Office Hours', "Press n' Prompt", 'Big Money', 'The Government', 'Slop'];
const first = [...blender, ...house, ...agents, ...gov, ...money, ...slop, ...office, ...showbiz, ...year], second = [...blender2, ...house2, ...agents2, ...gov2, ...money2, ...slop2, ...office2, ...showbiz2, ...family2, ...code2, ...power2];
/** The second hundred. They wear a badge until you've seen them. */
export const NEW = new Set(second.map(t => t.id));
/** Shelf by shelf, old and new shuffled together like cards. */
export const TOONS: Toon[] = SERIES.flatMap(s => { const a = first.filter(t => t.series === s), b = second.filter(t => t.series === s); return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter(Boolean); });
