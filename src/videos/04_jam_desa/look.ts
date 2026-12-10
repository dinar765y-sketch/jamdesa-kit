// Light story: pagi pucat -> siang terang -> senja (act malam = golden + bulan/lampu di set; engine tidak punya Tod 'night') -> pagi -> senja ending.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL} from './timeline';
export const TOD: [number, Tod][] = [[0, 'day'], [SHOT_REAL.act, 'golden'], [SHOT_REAL.effect, 'day'], [SHOT_REAL.end, 'golden']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [-3.8, 4.6, 3.8] as [number, number, number], lampPt: [-3.8, 4.5, 3.9] as [number, number, number], cool: [0, 2.2, -3] as [number, number, number], warm: [-3.8, 4.4, 3.8] as [number, number, number]};
/** night mood 0..1: act (malam) + end (senja) */
export const MOOD = (f: number) => { const t = f / 30; return (t >= SHOT_REAL.act && t < SHOT_REAL.effect) ? 1 : t >= SHOT_REAL.end ? 0.6 : 0; };
