// Solids for the checkers. Desa: balai x -2.6..5.4 z -2.5..2.0, menara x -4.7..-2.9 z 1.7..3.5, rumah lurah x -14.5..-8.5 z -2.5..2.0.
// Orang selalu di halaman/teras/tangga (z >= 3.15), tidak pernah di dalam bangunan.
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [
  [-2.6, 5.4, 0, 3.4, -2.5, 2.0, 'balai desa'],
  [-4.7, -2.9, 0, 7.0, 1.7, 3.5, 'menara jam'],
  [-14.5, -8.5, 0, 3.2, -2.5, 2.0, 'rumah lurah'],
  [5.75, 6.05, 0, 2.2, 4.25, 4.55, 'tiang kentongan'],
  [6.7, 6.9, 0, 6.0, 3.3, 3.5, 'tiang bendera'],
  [-7.2, -6.8, 0, 5.5, 0.3, 0.7, 'kelapa'],
  [7.6, 8.0, 0, 5.5, 0.8, 1.2, 'kelapa'],
  // kursi rapat + kalender ILUSTRASI tidak dimasukkan: kondisional per shot dan rendah/terbuka, bukan penghalang kamera
];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
// FLOOR waiver: yang memanjat tangga menara (act/turn/end key awal) dan berdiri di undakan teras (end key teras)
// memang p[1] > 0 karena di atas tangga/undakan yang digambar di set — bukan melayang.
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...['act0', 'act0~', 'act1', 'act1~', 'turn0', 'turn0~', 'turn1', 'turn1~', 'turn2', 'turn2~', 'end0', 'end0~', 'end1', 'end1~', 'end2', 'end2~'].map((key) => ({
    key, kind: 'FLOOR', why: 'memanjat tangga menara / berdiri di undakan teras (p[1]>0 di atas tangga yang digambar)',
  })),
];
