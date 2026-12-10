// HD 2D graphics + caption keywords for this video (see engine/render/overlay.tsx). Empty = none.
// Times are story seconds. Example items:
//   {kind: 'tag', t: 20, d: 4, text: 'ILUSTRASI'}
//   {kind: 'counter', t: 30, d: 3.5, from: 0, to: 2000, suffix: '%', label: 'PENJUALAN NAIK'}
//   {kind: 'stamp', t: 12, d: 2, text: 'GRATIS'}
//   {kind: 'bars', t: 40, d: 4, title: 'ANTREAN', rows: [{name: 'Warung A', value: 8}, {name: 'Warung B', value: 25}]}
import type {G} from '../../engine/render/overlay';
export const GRAPHICS: G[] = [];
/** caption words shown in yellow (lowercase, punctuation ignored) */
export const HIGHLIGHT: string[] = [];
