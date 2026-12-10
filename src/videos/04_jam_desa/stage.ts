// Staging for "Jam Desa" (04_jam_desa). Desa: menara jam toska x -3.8 (muka jam y 5.9, z 3.62), balai desa x -2.6..5.4
// (pintu x 1.4, jam dinding x 3.6), rumah Pak Lurah x -14.5..-8.5 (jam teras x -9.6, y 2.25), kentongan x 5.9 z 4.4,
// halaman z 2..6.2, jalan tanah z 6.2..9.5, sawah berundak z < -4. Tangga menara di depan menara (z 4.55 -> 3.75, y 0 -> 5.0):
// yang memanjat p[1] > 0, jadi FLOOR di-waive tertulis di solids.ts untuk key tangga saja.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
const CLOCK: V3 = [-3.8, 5.9, 3.62], WALL: V3 = [3.6, 2.3, 2.1], PORCH: V3 = [-9.6, 2.25, 2.1], KENT: V3 = [5.9, 1.5, 4.4];
const cl = (x: number) => Math.min(1, Math.max(0, x)), ease = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
type Act = PersonP['act']; type Expr = PersonP['expr'];
/** aksi berulang besar: memutar jarum / memukul kentongan = point-up <-> pull/push bergantian tiap ~10 frame */
const hit = (lf: number, a: Act, b: Act, expr: Expr, n = 24): [number, Act, Expr][] =>
  Array.from({length: n}, (_, i) => [i * 10, i % 2 ? b : a, expr] as [number, Act, Expr]);
/** posisi memanjat tangga: u 0..1 -> kaki naik 0..3.85 m, z merapat ke menara */
const climb = (u: number): V3 => [-3.8, 3.85 * ease(u), 4.35 - 0.4 * ease(u)];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, L = s.len, at = (u: number) => Math.round(L * u), u = cl(lf / Math.max(1, L)), P: PersonP[] = [];
  const extra: string[] = [];
  switch (s.name) {
    case 'hook':   // Lurah besar di depan, menunjuk jam menara sambil senyum licik; anak melompat di kaki menara
      P.push({who: 'lurah', p: [-2.1, 0, 5.6], ...seq(lf, [[0, 'point', 'smug'], [at(0.55), 'cheer', 'smug'], [at(0.8), 'proud', 'proud']]), pointUp: true, gaze: CLOCK, talk: true});
      P.push({who: 'anak', p: [-5.1, 0, 5.0], ...seq(lf, [[0, 'bounce', 'happy']]), gaze: CLOCK}); break;
    case 'setup': { // rapat molor: Lurah melipat tangan menatap jam dinding, warga datang berurutan santai; matahari menyapu
      extra.push('sunsweep');
      P.push({who: 'lurah', p: [0.1, 0, 4.3], ...seq(lf, [[0, 'cross', 'worried'], [at(0.5), 'point', 'angry'], [at(0.75), 'cross', 'sad']]), pointUp: true, gaze: WALL, talk: true});
      P.push({who: 'petani', p: [8.5 - 5.3 * ease((u - 0.15) / 0.7), 0, 5.7], ...seq(lf, [[0, 'walk', 'neutral'], [at(0.88), 'shrug', 'neutral']]), pace: 1.0, dir: -1});
      P.push({who: 'bakul', p: [-7.5 + 5.6 * ease((u - 0.35) / 0.6), 0, 6.0], ...seq(lf, [[0, 'walk', 'happy'], [at(0.95), 'wave', 'happy']]), pace: 1.0, dir: 1, basket: true});
      P.push({who: 'anak', p: [10.5 - 6.2 * ease((u - 0.55) / 0.45), 0, 5.2], ...seq(lf, [[0, 'walk', 'happy']]), pace: 1.6, dir: -1}); break; }
    case 'try':    // menegur + memukul kentongan berkali-kali; warga melambai santai, tidak berubah
      P.push({who: 'lurah', p: [5.3, 0, 4.6], ...seq(lf, [[0, 'point', 'angry'], ...hit(Math.max(0, lf - at(0.25)), 'point', 'push', 'angry').map(([t, a, e]) => [t + at(0.25), a, e] as [number, Act, Expr])], 4), pointUp: true, gaze: KENT, talk: true});
      P.push({who: 'petani', p: [2.2, 0, 6.5], ...seq(lf, [[0, 'wave', 'happy'], [at(0.6), 'shrug', 'neutral']]), gaze: KENT});
      P.push({who: 'bakul', p: [0.7, 0, 6.6], ...seq(lf, [[0, 'shrug', 'neutral'], [at(0.5), 'wave', 'happy']]), gaze: KENT, basket: true}); break;
    case 'act': {  // MALAM: memanjat tangga menara, lalu memutar jarum besar +10 menit dengan dua tangan bergantian
      const cu = cl(u / 0.5);
      if (u < 0.5) P.push({who: 'lurah', p: climb(cu), ...seq(lf, [[0, 'walk', 'smug']]), pace: 2.3, view: 'front', gaze: CLOCK});
      else P.push({who: 'lurah', p: climb(1), ...seq(lf - at(0.5), hit(lf - at(0.5), 'point', 'pull', 'smug'), 4), pointUp: true, view: 'front', gaze: CLOCK, talk: u > 0.85});
      break; }
    case 'effect': { // pagi: 40 warga tepat waktu (4 tokoh penuh berlari kecil + kerumunan di set), Lurah bangga di pintu
      P.push({who: 'lurah', p: [1.4, 0, 3.8], ...seq(lf, [[0, 'proud', 'proud'], [at(0.5), 'cheer', 'grin']]), gaze: 'cam', talk: true});
      P.push({who: 'petani', p: [-6.5 + 4.9 * ease(u / 0.8), 0, 5.9], ...seq(lf, [[0, 'walk', 'happy'], [at(0.85), 'cheer', 'happy']]), pace: 2.2, dir: 1});
      P.push({who: 'bakul', p: [8.0 - 3.4 * ease(u / 0.8), 0, 5.8], ...seq(lf, [[0, 'walk', 'happy'], [at(0.85), 'wave', 'happy']]), pace: 2.2, dir: -1, basket: true});
      P.push({who: 'anak', p: [-4.5 + 2.7 * ease((u - 0.1) / 0.75), 0, 6.3], ...seq(lf, [[0, 'walk', 'grin'], [at(0.9), 'bounce', 'grin']]), pace: 2.6, dir: 1}); break; }
    case 'gag': {  // yang paling akhir justru Lurah: berlari dari rumahnya, tiba terengah; warga melambai dari teras balai
      const ru = ease(u / 0.62);
      P.push({who: 'lurah', p: [-9.6 + 9.4 * ru, 0, 4.6 + 0.7 * Math.sin(ru * Math.PI)], ...seq(lf, [[0, 'walk', 'surprised'], [at(0.62), 'tired', 'sad'], [at(0.85), 'slump', 'sad']]), pace: 2.7, dir: 1, sweat: true, gaze: [2.6, 1.2, 3.6]});
      P.push({who: 'petani', p: [2.6, 0, 3.6], ...seq(lf, [[0, 'wave', 'happy'], [at(0.7), 'cheer', 'grin']]), gaze: [-4, 1.2, 5]});
      P.push({who: 'bakul', p: [4.1, 0, 3.6], ...seq(lf, [[0, 'wave', 'grin']]), gaze: [-4, 1.2, 5], basket: true});
      P.push({who: 'anak', p: [4.7, 0, 4.6], ...seq(lf, [[0, 'bounce', 'grin']]), gaze: [-4, 1.2, 5]}); break; }
    case 'mech':   // ILUSTRASI: guru menunjuk kalender raksasa yang halamannya berputar; petani+anak menatap
      P.push({who: 'guru', p: [-0.6, 0, 5.2], ...seq(lf, [[0, 'point', 'neutral'], [at(0.5), 'present', 'neutral']]), pointUp: true, gaze: [1.4, 2.0, 4.2], talk: true});
      P.push({who: 'petani', p: [2.7, 0, 5.8], ...seq(lf, [[0, 'cross', 'neutral'], [at(0.6), 'lookSide', 'surprised']]), gaze: [1.4, 2.0, 4.2]});
      P.push({who: 'anak', p: [1.8, 0, 6.2], ...seq(lf, [[0, 'idle', 'neutral'], [at(0.5), 'bounce', 'surprised']]), gaze: [1.4, 2.0, 4.2]}); break;
    case 'numbers': // ILUSTRASI bars 33,9 vs 55,5: guru mempresentasikan, warga kaget lalu mengangguk
      P.push({who: 'guru', p: [-0.6, 0, 5.2], ...seq(lf, [[0, 'present', 'neutral'], [at(0.45), 'point', 'neutral'], [at(0.8), 'proud', 'happy']]), pointUp: true, gaze: 'cam', talk: true});
      P.push({who: 'petani', p: [2.7, 0, 5.8], ...seq(lf, [[0, 'idle', 'neutral'], [at(0.4), 'slump', 'sad'], [at(0.75), 'shrug', 'surprised']]), gaze: [1.4, 2.0, 4.2]});
      P.push({who: 'bakul', p: [3.8, 0, 6.1], ...seq(lf, [[0, 'cross', 'neutral'], [at(0.55), 'wave', 'surprised']]), gaze: [1.4, 2.0, 4.2], basket: true});
      P.push({who: 'anak', p: [1.8, 0, 6.2], ...seq(lf, [[0, 'bounce', 'happy'], [at(0.6), 'cheer', 'grin']]), gaze: [1.4, 2.0, 4.2]}); break;
    case 'turn': { // guru baru memanjat dan memutar jarum MUNDUR dengan sopan; Lurah mengintip dari bawah, anak memegang tangga
      const cu = cl(u / 0.35);
      if (u < 0.35) P.push({who: 'guru', p: climb(cu), ...seq(lf, [[0, 'walk', 'neutral']]), pace: 2.1, view: 'front', gaze: CLOCK});
      else P.push({who: 'guru', p: climb(1), ...seq(lf - at(0.35), hit(lf - at(0.35), 'pull', 'point', 'happy'), 4), pointUp: true, view: 'front', gaze: CLOCK, talk: u > 0.8});
      P.push({who: 'lurah', p: [-1.5, 0, 5.4], ...seq(lf, [[0, 'point', 'surprised'], [at(0.45), 'cross', 'worried'], [at(0.8), 'slump', 'sad']]), pointUp: true, gaze: CLOCK});
      P.push({who: 'anak', p: [-5.2, 0, 5.1], ...seq(lf, [[0, 'push', 'happy'], [at(0.6), 'cheer', 'grin']]), gaze: CLOCK}); break; }
    case 'relapse': // rapat molor lagi: warga masuk santai sambil mengobrol, Lurah melipat tangan
      P.push({who: 'lurah', p: [0.1, 0, 4.3], ...seq(lf, [[0, 'cross', 'angry'], [at(0.6), 'slump', 'sad']]), gaze: WALL, talk: true});
      P.push({who: 'petani', p: [7.5 - 4.3 * ease(u), 0, 5.7], ...seq(lf, [[0, 'walk', 'happy']]), pace: 0.75, dir: -1, gaze: [1.1, 1.1, 6.1]});
      P.push({who: 'bakul', p: [-6.5 + 7.6 * ease(u), 0, 6.1], ...seq(lf, [[0, 'walk', 'happy']]), pace: 0.75, dir: 1, basket: true, gaze: [3.2, 1.1, 5.7]});
      P.push({who: 'anak', p: [9.0 - 5.6 * ease((u - 0.2) / 0.8), 0, 5.2], ...seq(lf, [[0, 'walk', 'neutral'], [at(0.9), 'shrug', 'neutral']]), pace: 0.9, dir: -1}); break;
    case 'end': {  // senja: Lurah memanjat lagi memajukan jam menara, whip ke teras: jam rumahnya juga dimajukan
      if (u < 0.48) {
        const cu = cl(u / 0.3);
        if (u < 0.3) P.push({who: 'lurah', p: climb(cu), ...seq(lf, [[0, 'walk', 'smug']]), pace: 2.5, view: 'front', gaze: CLOCK});
        else P.push({who: 'lurah', p: climb(1), ...seq(lf - at(0.3), hit(lf - at(0.3), 'point', 'pull', 'smug'), 4), pointUp: true, view: 'front', gaze: CLOCK});
      } else {
        P.push({who: 'lurah', p: [-9.6, 0.45, 3.15], ...seq(lf - at(0.48), hit(lf - at(0.48), 'point', 'pull', 'grin'), 4), pointUp: true, view: 'front', gaze: PORCH, talk: u > 0.85});
        P.push({who: 'anak', p: [-11.2, 0, 4.6], ...seq(lf, [[0, 'bounce', 'grin'], [at(0.75), 'cheer', 'grin']]), gaze: PORCH});
      }
      break; }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [] as MeterP[], things: {}, clock: 8 + f / 30 / 120, nStoryCars: 0};
}
