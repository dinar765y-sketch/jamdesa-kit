// Camera for "Jam Desa". Signature of THIS video: arc mengitari menara jam toska + tilt/push ke jarum besar;
// whip malam (act) -> pagi (effect) -> grafik ILUSTRASI (mech). Times are fractions of each shot.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {shotEndReal} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
const S = (n: string, u: number) => R[n] + u * (shotEndReal(n) - R[n]);
export const PROPS: Props = {
  clock: [[-3.8, 5.9, 3.62], [1.15, 1.15, 0.3]],
  tower: [[-3.8, 3.6, 2.6], [1.3, 3.6, 1.0]],
  balai: [[1.4, 1.9, 2.0], [4.2, 1.9, 0.6]],
  wallClock: [[3.6, 2.3, 2.1], [0.55, 0.55, 0.25]],
  porchClock: [[-9.6, 2.25, 2.1], [0.6, 0.6, 0.25]],
  kentongan: [[5.9, 1.5, 4.4], [0.45, 0.8, 0.45]],
  yard: [[0.6, 1.1, 5.2], [4.2, 1.25, 1.0]],
  calendar: [[1.4, 1.9, 4.2], [1.6, 1.9, 0.4]],
  endWide: [[-6.8, 3.2, 3.0], [5.2, 3.4, 1.0]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'push ke Lurah menunjuk jam, arc naik ke muka jam toska, kembali ke Lurah bangga', keys: [
    K(R.hook, 'lurah', 'MS', -14, 4, 42, {push: 1.07}),
    K(S('hook', 0.42), 'prop:clock', 'MS', 16, 6, 44, {move: 'arc', lead: 0.35, dur: 1.1, push: 1.08}),
    K(S('hook', 0.78), ['lurah', 'anak'], 'MS', -8, 4, 44, {move: 'pullpush', lead: 0.3, dur: 0.9, push: 1.05})]},
  {name: 'setup', why: 'pan menyusuri kursi kosong + warga datang berurutan, berakhir di Lurah menatap jam dinding', keys: [
    K(R.setup, 'prop:balai', 'FS', -10, 9, 46, {push: 1.04}),
    K(S('setup', 0.38), ['petani', 'bakul'], 'MS', 14, 4, 44, {move: 'dolly', lead: 0.35, dur: 1.2, push: 1.05}),
    K(S('setup', 0.72), 'lurah', 'MS', -12, 3, 42, {move: 'pullpush', lead: 0.3, dur: 0.9, push: 1.07})]},
  {name: 'try', why: 'tracking mengelilingi Lurah memukul kentongan, lalu warga yang melambai santai', keys: [
    K(R.try, 'lurah', 'MS', 22, 4, 44, {push: 1.06}),
    K(S('try', 0.45), 'lurah', 'MS', -20, 5, 44, {move: 'arc', lead: 0.4, dur: 1.3, push: 1.05}),
    K(S('try', 0.8), ['petani', 'bakul'], 'MS', -10, 4, 44, {move: 'pullpush', lead: 0.25, dur: 0.7, push: 1.05})]},
  {name: 'act', why: 'MALAM whip masuk: tilt dari kaki menara mengikuti panjatan, push ke jarum yang diputar', keys: [
    K(R.act, 'lurah', 'FS', -16, 2, 46, {push: 1.05}),
    K(S('act', 0.45), 'lurah', 'MS', 26, 6, 44, {move: 'arc', lead: 0.4, dur: 1.2, push: 1.09})]},
  {name: 'effect', why: 'PAGI whip masuk: pullback lebar 40 warga masuk balai, push ke Lurah bangga', keys: [
    K(R.effect, 'prop:yard', 'FS', 8, 10, 46, {push: 1.03}),
    K(S('effect', 0.55), 'lurah', 'MS', -10, 3, 42, {move: 'pullpush', lead: 0.35, dur: 1.0, push: 1.08})]},
  {name: 'gag', why: 'tracking dari rumah Lurah (jam teras) mengikuti lari ke balai, warga melambai', keys: [
    K(R.gag, ['lurah', 'prop:porchClock'], 'MS', -14, 5, 44, {push: 1.05}),
    K(S('gag', 0.35), 'lurah', 'MS', 16, 4, 44, {move: 'dolly', lead: 0.4, dur: 1.4, push: 1.05}),
    K(S('gag', 0.72), ['lurah', 'petani', 'bakul'], 'MS', -8, 4, 44, {move: 'pullpush', lead: 0.3, dur: 0.9, push: 1.06})]},
  {name: 'mech', why: 'ILUSTRASI whip masuk: dorong lambat ke kalender berputar + guru menunjuk', keys: [
    K(R.mech, ['guru', 'prop:calendar'], 'MS', -12, 5, 44, {push: 1.07}),
    K(S('mech', 0.55), 'prop:calendar', 'MS', 10, 6, 44, {move: 'arc', lead: 0.3, dur: 0.9, push: 1.08})]},
  {name: 'numbers', why: 'bars 33,9 vs 55,5 di atas kalender; dorong lambat, reaksi warga', keys: [
    K(R.numbers, ['guru', 'prop:calendar'], 'MS', 8, 5, 44, {push: 1.06}),
    K(S('numbers', 0.45), ['guru', 'petani', 'anak'], 'MS', -12, 9, 44, {move: 'dolly', lead: 0.4, dur: 1.2, push: 1.05}),
    K(S('numbers', 0.8), 'guru', 'MS', -8, 3, 42, {move: 'pullpush', lead: 0.3, dur: 0.9, push: 1.07})]},
  {name: 'turn', why: 'arc rendah ke atas: Lurah mengintip di bawah, guru memutar jarum mundur di puncak tangga', keys: [
    K(R.turn, ['lurah', 'anak'], 'MS', -14, 3, 44, {push: 1.05}),
    K(S('turn', 0.4), 'guru', 'MS', 26, 7, 44, {move: 'arc', lead: 0.45, dur: 1.4, push: 1.08}),
    K(S('turn', 0.82), 'lurah', 'MS', -10, 3, 42, {move: 'pullpush', lead: 0.3, dur: 0.8, push: 1.06})]},
  {name: 'relapse', why: 'pan cepat mengikuti warga santai, lalu diam di Lurah + stamp MOLOR LAGI', keys: [
    K(R.relapse, ['petani', 'bakul'], 'MS', 16, 4, 44, {push: 1.04}),
    K(S('relapse', 0.5), ['lurah', 'prop:wallClock'], 'MS', -10, 5, 44, {move: 'whip', lead: 0.2, dur: 0.35, push: 1.05})]},
  {name: 'end', why: 'senja: jarum menara dimajukan, whip ke teras rumah, pullback siluet menara+rumah', keys: [
    K(R.end, ['lurah', 'prop:clock'], 'MS', -14, 6, 44, {push: 1.07}),
    K(S('end', 0.5), ['lurah', 'prop:porchClock'], 'MS', 12, 5, 44, {move: 'whip', lead: 0.15, dur: 0.35, push: 1.07}),
    K(S('end', 0.82), 'prop:endWide', 'FS', -6, 5, 48, {move: 'pullpush', lead: 0.35, dur: 1.0, push: 1.02})]},
];
export const KICKS: Kick[] = [{t: R.act + 3.4, a: 0.5, z: 0.12}, {t: R.try + 1.6, a: 0.35, z: 0.1}];
// hidden cuts: whip malam (act), whip pagi (effect), whip ke grafik ILUSTRASI (mech), whip senja penutup (end)
export const WHIPS: Whip[] = [[R.act, 1], [R.effect, -1], [R.mech, 1], [R.end, -1]].map(([t, s]) => ({t, s}));
export const FLASHES: Flash[] = [{t: R.effect + 0.05, a: 0.45}];
