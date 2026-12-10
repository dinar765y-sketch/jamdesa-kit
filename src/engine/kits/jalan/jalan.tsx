// ENGINE kit "jalan" (video 5, Antrean Bayaran): an Indonesian shop-house street. Ruko with roller doors and painted signs, a bakso cart (gerobak),
// a rival warung with an awning, queue posts with a rope, a power pole with sagging wires, parked motorbikes, trees, a Rp20.000 note, steam,
// hanging bulbs and a CROWD of cheap small figures (head + body + legs, bobbing) for long queues.
// Flat toon materials, dark ink outlines (automatic), pure functions of the frame. Sign textures are 2048 px so painted text stays sharp (HD rule).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
export type V3 = [number, number, number];

const INK = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 18), sph = new THREE.SphereGeometry(1, 16, 12);
const plane = new THREE.PlaneGeometry(1, 1), circ = new THREE.CircleGeometry(1, 24), cap = new THREE.CapsuleGeometry(0.5, 1, 4, 10);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

const makeMats = () => {
  const t = (c: string, g = 0) => lookToon({color: c}, g);
  return {
    asphalt: t('#4b4b56'), walk: t('#cdbfa8'), walkD: t('#b8a98e'), curb: t('#9a9488'), paint: t('#f4ead6'), yellowP: t('#f2b234'), drain: t('#3a3a44'),
    rukoA: t('#d8c7a8'), rukoB: t('#e8c9a0'), rukoC: t('#8fa0b8'), rukoD: t('#e0b8a0'), dark: t('#2a2630'), roller: t('#9aa0a8', 1), steel: t('#7e858d', 1), steelD: t('#4a4e58', 1),
    glass: t('#8fb4d0', 1), wood: t('#8a5a32'), woodD: t('#6b4226'), red: t('#e0592a'), redD: t('#b8431d'), yellow: t('#f2b234'), cream: t('#f4ead6'), green: t('#3a7a5a'),
    leaf: t('#3f8a46'), leafD: t('#2f7038'), trunk: t('#7a5a3a'), pole: t('#9a9488'), bowl: t('#f4ead6'), broth: t('#e0a23a'), pot: t('#aab0b8', 1), blue: t('#4a5a70'),
    awnB: t('#6a7a8a'), bill: t('#7fb86a'), head: t('#fbf6ee'), rope: t('#d0432a'),
    bulbOn: new THREE.MeshBasicMaterial({color: '#fff0a8'}), steam: new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false}),
    blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.22, depthWrite: false}),
  };
};
export type JalanMats = ReturnType<typeof makeMats>;
export const useJalan = () => useMemo(makeMats, []);

const textTex = (text: string, bg: string, fg: string, w = 2048, h = 1024) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 44; g.strokeStyle = INK; g.strokeRect(22, 22, w - 44, h - 44);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = text.split('|'), fs = (lines.length > 2 ? 0.2 : lines.length === 2 ? 0.27 : 0.36) * h * 1.35; g.font = `900 ${Math.round(fs)}px ${FONT}`;
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.16, w - 160));
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 16; return tx;
};
/** painted sign, lines separated by '|' (2048 px texture) */
export const Sign: React.FC<{m: JalanMats; p: V3; ry?: number; w?: number; h?: number; text: string; bg?: string; fg?: string}> = ({m, p, ry = 0, w = 2.4, h = 0.9, text, bg = '#f4ead6', fg = '#241726'}) => {
  const mat = useMemo(() => lookToon({map: textTex(text, bg, fg, 2048, Math.round(2048 * h / w))}), [text, bg, fg, w, h]);
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={box} material={m.steelD} scale={[w + 0.08, h + 0.08, 0.06]} castShadow />
    <mesh geometry={plane} material={mat} position={[0, 0, 0.034]} scale={[w, h, 1]} />
  </group>;
};

const Tb: React.FC<{a: V3; b: V3; r: number; mat: THREE.Material}> = ({a, b, r, mat}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh geometry={cyl} material={mat} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[r, len, r]} castShadow />;
};

/** road (z 8.3..22), sidewalk top at y 0 (z 4.1..8.3), curb, centre line, drain. people stand on the sidewalk; width w centred on x = cx */
export const Street: React.FC<{m: JalanMats; cx?: number; w?: number}> = ({m, cx = 0, w = 70}) => (
  <group position={[cx, 0, 0]}>
    <mesh geometry={box} material={m.walk} position={[0, -0.3, 6.2]} scale={[w, 0.6, 4.2]} receiveShadow />
    <mesh geometry={box} material={m.curb} position={[0, -0.06, 8.38]} scale={[w, 0.2, 0.16]} />
    <mesh geometry={box} material={m.asphalt} position={[0, -0.34, 15.6]} scale={[w, 0.6, 14.5]} receiveShadow />
    {Array.from({length: Math.floor(w / 6)}, (_, i) => <mesh key={i} geometry={box} material={m.paint} position={[-w / 2 + 3 + i * 6, -0.03, 16]} scale={[2.8, 0.02, 0.2]} />)}
    <mesh geometry={box} material={m.drain} position={[0, -0.02, 8.7]} scale={[w, 0.02, 0.3]} />
  </group>
);

/** shop-house: 3 floors, roller door + painted sign on the ground floor, windows, balcony rail, AC units, parapet. p = front face centre on the ground (building goes to -z) */
export const Ruko: React.FC<{m: JalanMats; p: V3; w?: number; h?: number; col?: 'rukoA' | 'rukoB' | 'rukoC' | 'rukoD'; sign: string; signBg?: string; signFg?: string; open?: boolean}> =
({m, p, w = 8, h = 9, col = 'rukoA', sign, signBg = '#f4ead6', signFg = '#241726', open = false}) => (
  <group position={p}>
    <mesh geometry={box} material={m[col]} position={[0, h / 2, -4]} scale={[w, h, 8]} castShadow receiveShadow />
    <mesh geometry={box} material={open ? m.dark : m.roller} position={[0, 1.3, 0.04]} scale={[w * 0.72, 2.6, 0.12]} />
    {!open && Array.from({length: 9}, (_, i) => <mesh key={i} geometry={box} material={m.steelD} position={[0, 0.3 + i * 0.28, 0.11]} scale={[w * 0.72, 0.03, 0.02]} />)}
    <Sign m={m} p={[0, 3.2, 0.1]} w={w * 0.78} h={0.9} text={sign} bg={signBg} fg={signFg} />
    {[1, 2].map((fl) => <group key={fl} position={[0, 3.9 + fl * 1.9 - 1.9, 0.05]}>
      {[-1, 1].map((s) => <group key={s}>
        <mesh geometry={box} material={m.glass} position={[s * w * 0.26, 0.9, 0]} scale={[w * 0.28, 1.25, 0.08]} />
        <mesh geometry={box} material={m.steelD} position={[s * w * 0.26, 0.9, 0.05]} scale={[w * 0.28 + 0.1, 0.06, 0.04]} />
      </group>)}
      <mesh geometry={box} material={m.steelD} position={[0, 0.2, 0.3]} scale={[w * 0.9, 0.05, 0.05]} />
      <mesh geometry={box} material={m.cream} position={[w * 0.36, 1.2, 0.22]} scale={[0.8, 0.5, 0.4]} castShadow />
    </group>)}
    <mesh geometry={box} material={m.dark} position={[0, h + 0.2, -0.05]} scale={[w + 0.1, 0.45, 0.3]} castShadow />
  </group>
);

/** the hero bakso cart. front toward +z. centre p on the ground. steam = frame number for the puffs */
export const Gerobak: React.FC<{m: JalanMats; p: V3; f?: number; steamK?: number}> = ({m, p, f = 0, steamK = 1}) => (
  <group position={p}>
    <mesh geometry={box} material={m.wood} position={[0, 0.5, 0]} scale={[2.2, 0.95, 0.9]} castShadow receiveShadow />
    <mesh geometry={box} material={m.woodD} position={[0, 1.0, 0]} scale={[2.3, 0.07, 1.0]} castShadow />
    <Sign m={m} p={[0, 0.5, 0.48]} w={2.0} h={0.62} text="BAKSO|PAK RUDI" bg="#e0592a" fg="#f4ead6" />
    {[-1.15, 1.15].map((x) => <mesh key={x} geometry={cyl} material={m.steelD} position={[x, 0.38, 0.1]} rotation={[0, 0, Math.PI / 2]} scale={[0.38, 0.1, 0.38]} castShadow />)}
    {[-1.05, 1.05].map((x) => <mesh key={'p' + x} geometry={box} material={m.woodD} position={[x, 1.7, -0.35]} scale={[0.07, 1.4, 0.07]} castShadow />)}
    <mesh geometry={box} material={m.red} position={[0, 2.45, 0]} rotation={[0.12, 0, 0]} scale={[2.8, 0.09, 1.7]} castShadow />
    {[-0.9, -0.3, 0.3, 0.9].map((x) => <mesh key={'s' + x} geometry={box} material={m.yellow} position={[x, 2.46, 0.02]} rotation={[0.12, 0, 0]} scale={[0.32, 0.095, 1.7]} />)}
    <mesh geometry={cyl} material={m.pot} position={[-0.6, 1.28, -0.05]} scale={[0.34, 0.42, 0.34]} castShadow />
    <mesh geometry={cyl} material={m.broth} position={[-0.6, 1.5, -0.05]} scale={[0.3, 0.02, 0.3]} />
    {[0.1, 0.5, 0.9].map((x, i) => <group key={i} position={[x, 1.1, 0.2]}>
      <mesh geometry={cyl} material={m.bowl} position={[0, 0.07, 0]} scale={[0.17, 0.14, 0.17]} castShadow />
      <mesh geometry={cyl} material={m.broth} position={[0, 0.15, 0]} scale={[0.14, 0.02, 0.14]} />
    </group>)}
    <Steam m={m} p={[-0.6, 1.55, -0.05]} f={f} k={steamK} />
    <mesh geometry={circ} material={m.blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={[1.7, 0.9, 1]} />
  </group>
);

/** steam puffs rising from p (white, grow and fade) */
export const Steam: React.FC<{m: JalanMats; p: V3; f: number; k?: number}> = ({m, p, f, k = 1}) => {
  const mats = useMemo(() => Array.from({length: 6}, () => m.steam.clone()), [m]);
  return <group position={p}>{mats.map((mt, i) => {
    const t = (f * 0.016 + i / 6) % 1; mt.opacity = 0.55 * (1 - t) * k;
    return <mesh key={i} geometry={sph} material={mt} position={[Math.sin(i * 2.3 + t * 3) * 0.14, t * 1.2, Math.cos(i * 1.7) * 0.08]} scale={0.06 + t * 0.2} />;
  })}</group>;
};

/** rival warung front: awning, posts, table with a pot, stools. open front, sign on the awning. p = centre on the ground at the building face */
export const Warung: React.FC<{m: JalanMats; p: V3; text: string; f?: number}> = ({m, p, text, f = 0}) => (
  <group position={p}>
    <mesh geometry={box} material={m.awnB} position={[0, 3.0, 0.9]} rotation={[0.22, 0, 0]} scale={[6.6, 0.1, 2.2]} castShadow />
    {[-3.1, 3.1].map((x) => <mesh key={x} geometry={box} material={m.steelD} position={[x, 1.5, 1.8]} scale={[0.1, 3.0, 0.1]} castShadow />)}
    <Sign m={m} p={[0, 2.5, 1.95]} w={4.2} h={0.8} text={text} bg="#4a5a70" fg="#e8eaf0" />
    <mesh geometry={box} material={m.woodD} position={[0, 0.5, 0.7]} scale={[3.2, 1.0, 0.9]} castShadow receiveShadow />
    <mesh geometry={cyl} material={m.pot} position={[-0.8, 1.3, 0.7]} scale={[0.4, 0.4, 0.4]} castShadow />
    <Steam m={m} p={[-0.8, 1.55, 0.7]} f={f} k={0.5} />
  </group>
);

/** queue posts with a red rope from a to b (n posts) */
export const QueueLine: React.FC<{m: JalanMats; a: V3; b: V3; n?: number}> = ({m, a, b, n = 6}) => {
  const pts: V3[] = Array.from({length: n}, (_, i) => [a[0] + (b[0] - a[0]) * (i / (n - 1)), 0, a[2] + (b[2] - a[2]) * (i / (n - 1))]);
  return <group>{pts.map((q, i) => <group key={i}>
    <mesh geometry={cyl} material={m.steelD} position={[q[0], 0.46, q[2]]} scale={[0.04, 0.92, 0.04]} castShadow />
    <mesh geometry={sph} material={m.yellow} position={[q[0], 0.95, q[2]]} scale={0.07} />
    <mesh geometry={cyl} material={m.steelD} position={[q[0], 0.02, q[2]]} scale={[0.16, 0.04, 0.16]} />
    {i < n - 1 && <Tb a={[q[0], 0.84, q[2]]} b={[pts[i + 1][0], 0.84, pts[i + 1][2]]} r={0.018} mat={m.rope} />}
  </group>)}</group>;
};

/** concrete power pole with a cross arm; wires go to another pole top with a sag */
export const PowerPole: React.FC<{m: JalanMats; p: V3; to?: V3}> = ({m, p, to}) => (
  <group>
    <mesh geometry={cyl} material={m.pole} position={[p[0], 4.2, p[2]]} scale={[0.14, 8.4, 0.14]} castShadow />
    <mesh geometry={box} material={m.steelD} position={[p[0], 8.0, p[2]]} scale={[2.2, 0.1, 0.1]} castShadow />
    {[-0.9, 0, 0.9].map((x) => <mesh key={x} geometry={cyl} material={m.cream} position={[p[0] + x, 8.2, p[2]]} scale={[0.05, 0.25, 0.05]} />)}
    {to && [-0.9, 0, 0.9].map((x) => {
      const a: V3 = [p[0] + x, 8.3, p[2]], b: V3 = [to[0] + x, 8.3, to[2]];
      return <group key={x}>{Array.from({length: 6}, (_, i) => { const u0 = i / 6, u1 = (i + 1) / 6, y = (u: number) => 8.3 - 0.8 * Math.sin(Math.PI * u);
        return <Tb key={i} a={[a[0] + (b[0] - a[0]) * u0, y(u0), a[2] + (b[2] - a[2]) * u0]} b={[a[0] + (b[0] - a[0]) * u1, y(u1), a[2] + (b[2] - a[2]) * u1]} r={0.02} mat={m.dark} />; })}</group>;
    })}
  </group>
);

/** parked motorbike, nose toward +x (ry rotates). centre on the ground */
export const Motor: React.FC<{m: JalanMats; p: V3; ry?: number; col?: 'red' | 'blue' | 'green' | 'yellow'}> = ({m, p, ry = 0, col = 'red'}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.62, 0.62].map((x) => <mesh key={x} geometry={cyl} material={m.dark} position={[x, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.3, 0.1, 0.3]} castShadow />)}
    <mesh geometry={box} material={m[col]} position={[0, 0.58, 0]} scale={[1.2, 0.35, 0.34]} castShadow />
    <mesh geometry={box} material={m.dark} position={[-0.2, 0.8, 0]} scale={[0.7, 0.12, 0.3]} castShadow />
    <mesh geometry={box} material={m[col]} position={[0.62, 0.62, 0]} scale={[0.14, 0.7, 0.3]} castShadow />
    <mesh geometry={box} material={m.steelD} position={[0.62, 1.0, 0]} scale={[0.1, 0.06, 0.7]} />
    <mesh geometry={circ} material={m.blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={[0.9, 0.35, 1]} />
  </group>
);

export const Tree: React.FC<{m: JalanMats; p: V3; h?: number}> = ({m, p, h = 5}) => (
  <group position={p}>
    <mesh geometry={cyl} material={m.trunk} position={[0, h * 0.4, 0]} scale={[0.2, h * 0.8, 0.2]} castShadow />
    <mesh geometry={sph} material={m.leaf} position={[0, h * 0.95, 0]} scale={[1.7, 1.2, 1.7]} castShadow />
    <mesh geometry={sph} material={m.leafD} position={[-1.0, h * 0.82, 0.3]} scale={[1.2, 0.9, 1.2]} castShadow />
    <mesh geometry={sph} material={m.leaf} position={[1.0, h * 0.84, -0.2]} scale={[1.2, 0.9, 1.2]} castShadow />
  </group>
);

/** hanging bulb on a cord (warm when on) */
export const Bulb: React.FC<{m: JalanMats; p: V3}> = ({m, p}) => (
  <group position={p}>
    <mesh geometry={cyl} material={m.dark} position={[0, 0.3, 0]} scale={[0.012, 0.6, 0.012]} />
    <mesh geometry={sph} material={m.bulbOn} position={[0, 0, 0]} scale={0.1} />
  </group>
);

/** Rp20.000 note (green), lying flat or held up. s = scale */
export const Money: React.FC<{m: JalanMats; p: V3; rx?: number; ry?: number; rz?: number; s?: number}> = ({m, p, rx = 0, ry = 0, rz = 0, s = 1}) => {
  const mat = useMemo(() => lookToon({map: textTex('20.000|RUPIAH', '#7fb86a', '#1f3d1a', 1024, 512)}), []);
  return <group position={p} rotation={[rx, ry, rz]} scale={[s, s, s]}>
    <mesh geometry={box} material={m.bill} scale={[0.34, 0.17, 0.006]} castShadow />
    <mesh geometry={plane} material={mat} position={[0, 0, 0.004]} scale={[0.32, 0.15, 1]} />
  </group>;
};

/** cheap small people for long queues: head + body + legs, bob in place (bob = 0..1). items: p (ground), col (shirt), s (scale), ph (phase) */
export const Crowd: React.FC<{m: JalanMats; items: {p: V3; col: string; s?: number; ph?: number; face?: number}[]; f: number; bob?: number}> = ({m, items, f, bob = 1}) => {
  const cols = useMemo(() => new Map<string, THREE.Material>(), []);
  const mat = (c: string) => { let q = cols.get(c); if (!q) { q = lookToon({color: c}); cols.set(c, q); } return q; };
  return <group>{items.map((q, i) => {
    const s = q.s ?? 1, y = Math.abs(Math.sin(f * 0.16 + (q.ph ?? i) * 1.7)) * 0.05 * bob;
    return <group key={i} position={[q.p[0], y, q.p[2]]} scale={[s, s, s]} rotation={[0, q.face ?? 0, 0]}>
      <mesh geometry={cyl} material={m.dark} position={[-0.09, 0.4, 0]} scale={[0.035, 0.8, 0.035]} />
      <mesh geometry={cyl} material={m.dark} position={[0.09, 0.4, 0]} scale={[0.035, 0.8, 0.035]} />
      <mesh geometry={cap} material={mat(q.col)} position={[0, 1.05, 0]} scale={[0.34, 0.42, 0.24]} castShadow />
      <mesh geometry={sph} material={m.head} position={[0, 1.58, 0]} scale={0.24} castShadow />
      <mesh geometry={sph} material={m.dark} position={[-0.085, 1.62, 0.21]} scale={0.03} />
      <mesh geometry={sph} material={m.dark} position={[0.085, 1.62, 0.21]} scale={0.03} />
    </group>;
  })}</group>;
};
