// HD 2D graphics for "Jam Desa". Own graphic skin (kulit cokelat kayu + toska) so it does not look like the other videos.
import type {G, Skin} from '../../engine/render/overlay';
import {SHOT_REAL as R} from './timeline';
export const SKIN: Partial<Skin> = {ink: '#241726', cream: '#f7ead0', yel: '#19b8c4', panel: '#4a3220'};
export const HL_COLOR = '#19b8c4';
export const GRAPHICS: G[] = [
  {kind: 'fiksi', t: 0.3, d: 59.5, text: 'CERITA FIKTIF'},
  {kind: 'stamp', t: R.act + 3.3, d: 2.6, text: '+10 MENIT', color: '#19b8c4', y: 0.34},
  {kind: 'counter', t: R.effect + 0.2, d: 4.2, from: 0, to: 40, label: 'WARGA TEPAT WAKTU', anim: 3.2, y: 0.3},
  {kind: 'tag', t: R.mech + 0.2, d: 11.6, text: 'ILUSTRASI'},
  {kind: 'bars', t: R.numbers + 0.8, d: 7.6, title: 'SKRIPSI: 33,9 vs 55,5 HARI', rows: [{name: 'perkiraan', value: 33.9, max: 60}, {name: 'kenyataan', value: 55.5, max: 60}], anim: 2.4, y: 0.2},
  {kind: 'label', t: R.numbers + 0.8, d: 7.6, text: 'RISET NYATA, 1994', size: 34, y: 0.37},
  {kind: 'stamp', t: R.relapse + 0.7, d: 2.6, text: 'MOLOR LAGI', color: '#ff5a3c', y: 0.34},
];
/** caption words shown in the highlight colour (lowercase, punctuation ignored) */
export const HIGHLIGHT: string[] = ['jam', 'terlambat', 'tepat', 'menara', 'sepuluh', 'empat', 'lima', 'meremehkan', 'kentongan', 'molor'];
