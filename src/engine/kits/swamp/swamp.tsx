// ENGINE kit "swamp" (video 4, Pondasi Cakar Ayam): swamp ground with reeds + palms, lattice power towers, a block that sinks into the mud,
// the ILUSTRASI cutaway (soil layers, thin slab + concrete pipes, spreading load arrows, label tags), drawing table, airport (runway, hangar, plane),
// factories and a toll gate with a painted sign. Flat toon materials, dark ink outlines (automatic), pure functions of the frame.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
export type V3 = [number, number, number];

const INK = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 16), cone = new THREE.ConeGeometry(1, 1, 10);
const circ = new THREE.CircleGeometry(1, 28), plane = new THREE.PlaneGeometry(1, 1), sph = new THREE.SphereGeometry(1, 14, 10), ring = new THREE.RingGeometry(0.92, 1, 40);
const halfCyl = new THREE.CylinderGeometry(1, 1, 1, 28, 1, false, 0, Math.PI);   // axis = y, the half with +x... rotated by the hangar
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const t = cl(x); return t * t * (3 - 2 * t); };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const makeMats = () => {
  const t = (c: string, g = 0) => lookToon({color: c}, g);
  return {
    grass: t('#86a64e'), grassD: t('#6a8f3e'), mud: t('#7d6c46'), mudD: t('#5f5337'), dirt: t('#a58a58'),
    water: new THREE.MeshBasicMaterial({color: '#7f9c84', transparent: true, opacity: 0.8}),
    ripple: new THREE.MeshBasicMaterial({color: '#e8f0e0', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false}),
    reed: t('#8fae4c'), reedD: t('#6a8a3a'), trunk: t('#7a5a3a'), leaf: t('#3f8a46'),
    steel: t('#7e858d', 1), steelD: t('#4a4e58', 1), concrete: t('#c0bcb0'), concreteD: t('#8e8a80'), insul: t('#e4dcc6'),
    red: t('#c8432a'), yellow: t('#e8b83a'), white: t('#f4ead6'), wood: t('#8a5a32'), woodD: t('#6b4226'), paper: t('#f4ead6'),
    asphalt: t('#4b4b56'), asphaltL: t('#5c5c68'), roof: t('#9aa2ab', 1), wall: t('#dccfb2'), brick: t('#b2694c'), glass: t('#8fb4d0', 1),
    plane: t('#eceef2', 1), planeR: t('#c8432a', 1), soil1: t('#8f6e44'), soil2: t('#6f7e50'), soil3: t('#5d5f70'), arrow: t('#e8483a'),
    green: t('#2f7a4a'), blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.22, depthWrite: false}),
  };
};
export type SwampMats = ReturnType<typeof makeMats>;
export const useSwamp = () => useMemo(makeMats, []);

const canvasTex = (draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w = 768, h = 512) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!, w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
};
const textTex = (text: string, bg: string, fg: string) => canvasTex((g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 18; g.strokeStyle = INK; g.strokeRect(9, 9, w - 18, h - 18);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = text.split('|'), fs = lines.length > 2 ? 84 : lines.length === 2 ? 110 : 140; g.font = `900 ${fs}px ${FONT}`;
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.18, w - 70));
});

/** tube between two points */
const Tb: React.FC<{a: V3; b: V3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh geometry={cyl} material={m} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[r, len, r]} castShadow />;
};

/** painted flat sign (wall/gantry): lines separated by '|' */
export const Sign: React.FC<{m: SwampMats; p: V3; ry?: number; w?: number; h?: number; text: string; bg?: string; fg?: string}> = ({m, p, ry = 0, w = 1.6, h = 1.0, text, bg = '#f4ead6', fg = '#241726'}) => {
  const mat = useMemo(() => lookToon({map: textTex(text, bg, fg)}), [text, bg, fg]);
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={box} material={m.steelD} scale={[w + 0.08, h + 0.08, 0.06]} castShadow />
    <mesh geometry={plane} material={mat} position={[0, 0, 0.034]} scale={[w, h, 1]} />
  </group>;
};

/** ground tile, top at y = 0 (people stand on it) */
export const Ground: React.FC<{m: SwampMats; p: V3; w: number; d: number; col?: 'grass' | 'dirt' | 'asphalt' | 'mud'}> = ({m, p, w, d, col = 'grass'}) =>
  <mesh geometry={box} material={m[col]} position={[p[0], -0.25, p[2]]} scale={[w, 0.5, d]} receiveShadow />;

/** swamp patch: dark mud, water pools, reeds, a few palms. decorative only (flat on y = 0) */
export const Swamp: React.FC<{m: SwampMats; p: V3; w: number; d: number; f?: number; seed?: number}> = ({m, p, w, d, f = 0, seed = 1}) => {
  const pools = useMemo(() => Array.from({length: 9}, (_, i) => ({x: (rnd(seed * 31 + i) - 0.5) * w * 0.8, z: (rnd(seed * 17 + i + 5) - 0.5) * d * 0.8, rx: 1.4 + rnd(i + seed) * 2.6, rz: 0.8 + rnd(i * 3 + seed) * 1.6})), [w, d, seed]);
  const reeds = useMemo(() => Array.from({length: 90}, (_, i) => ({x: (rnd(seed * 7 + i) - 0.5) * w, z: (rnd(seed * 13 + i + 9) - 0.5) * d, h: 0.5 + rnd(i * 5 + seed) * 0.8})), [w, d, seed]);
  return <group position={[p[0], 0, p[2]]}>
    <mesh geometry={box} material={m.mud} position={[0, 0.004, 0]} scale={[w, 0.01, d]} receiveShadow />
    {pools.map((q, i) => <mesh key={'w' + i} geometry={circ} material={m.water} rotation={[-Math.PI / 2, 0, 0]} position={[q.x, 0.02, q.z]} scale={[q.rx, q.rz, 1]} />)}
    {reeds.map((q, i) => <mesh key={'r' + i} geometry={cone} material={i % 3 ? m.reed : m.reedD} position={[q.x, q.h / 2, q.z]} rotation={[Math.sin(f * 0.04 + i) * 0.06, 0, Math.sin(f * 0.05 + i * 2) * 0.05]} scale={[0.06, q.h, 0.06]} castShadow />)}
  </group>;
};
export const Palm: React.FC<{m: SwampMats; p: V3; h?: number}> = ({m, p, h = 5}) => (
  <group position={p}>
    <mesh geometry={cyl} material={m.trunk} position={[0, h / 2, 0]} rotation={[0, 0, 0.08]} scale={[0.16, h, 0.16]} castShadow />
    {Array.from({length: 6}, (_, i) => <mesh key={i} geometry={cone} material={m.leaf} position={[Math.cos(i * 1.05) * 0.8, h + 0.05, Math.sin(i * 1.05) * 0.8]} rotation={[Math.sin(i * 1.05) * 1.3, 0, -Math.cos(i * 1.05) * 1.3]} scale={[0.22, 1.9, 0.08]} castShadow />)}
  </group>
);

/** lattice power tower on a thin concrete slab. h = height (m). Base centre p on the ground */
export const Tower: React.FC<{m: SwampMats; p: V3; h?: number; slab?: boolean}> = ({m, p, h = 9, slab = true}) => {
  const n = 5, W = (i: number) => 1.1 - 0.85 * (i / n), Y = (i: number) => (i * h) / n, C: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]], parts: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const w0 = W(i), w1 = W(i + 1);
    C.forEach(([sx, sz], k) => { const [nx, nz] = C[(k + 1) % 4];
      parts.push(<Tb key={'l' + i + k} a={[sx * w0, Y(i) + 0.12, sz * w0]} b={[sx * w1, Y(i + 1) + 0.12, sz * w1]} r={0.045} m={m.steel} />);
      parts.push(<Tb key={'h' + i + k} a={[sx * w1, Y(i + 1) + 0.12, sz * w1]} b={[nx * w1, Y(i + 1) + 0.12, nz * w1]} r={0.03} m={m.steelD} />);
      parts.push(<Tb key={'x' + i + k} a={[sx * w0, Y(i) + 0.12, sz * w0]} b={[nx * w1, Y(i + 1) + 0.12, nz * w1]} r={0.025} m={m.steelD} />); });
  }
  return <group position={p}>
    {slab && <mesh geometry={box} material={m.concrete} position={[0, 0.06, 0]} scale={[3.4, 0.12, 3.4]} castShadow receiveShadow />}
    {parts}
    {[0.62, 0.8, 0.94].map((u, i) => <group key={i} position={[0, h * u, 0]}>
      <mesh geometry={box} material={m.steel} scale={[(3.4 - i * 0.7), 0.09, 0.09]} castShadow />
      {[-1, 1].map((s) => <mesh key={s} geometry={cyl} material={m.insul} position={[s * (1.7 - i * 0.35), -0.28, 0]} scale={[0.07, 0.5, 0.07]} />)}
    </group>)}
  </group>;
};

/** survey stakes with red flags: a tower site that is not built yet */
export const Site: React.FC<{m: SwampMats; p: V3}> = ({m, p}) => (
  <group position={p}>
    {[[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
      <mesh geometry={box} material={m.wood} position={[0, 0.5, 0]} scale={[0.06, 1.0, 0.06]} castShadow />
      <mesh geometry={box} material={m.red} position={[0.14, 0.9, 0]} scale={[0.28, 0.16, 0.02]} />
    </group>)}
    <mesh geometry={circ} material={m.mudD} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} scale={[1.5, 1.5, 1]} />
  </group>
);

/** hook: a thick concrete block sinks into the mud (sink 0..1) next to a thin slab that stays on top */
export const SinkBlock: React.FC<{m: SwampMats; p: V3; sink: number; f: number}> = ({m, p, sink, f}) => {
  const k = cl(sink), y = 0.5 - 1.5 * k;
  return <group position={p}>
    <mesh geometry={circ} material={m.mudD} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[1.2 + 0.9 * k, 1.2 + 0.9 * k, 1]} />
    <mesh geometry={box} material={m.concrete} position={[0, y, 0]} scale={[1.6, 1.0, 1.6]} castShadow />
    {k > 0.05 && [0, 1, 2].map((i) => { const t = (f * 0.02 + i / 3) % 1; return <mesh key={i} geometry={ring} material={m.ripple} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} scale={[0.9 + t * 1.6, 0.9 + t * 1.6, 1]} />; })}
  </group>;
};
export const ThinSlab: React.FC<{m: SwampMats; p: V3}> = ({m, p}) => (
  <group position={p}>
    <mesh geometry={box} material={m.concrete} position={[0, 0.06, 0]} scale={[1.9, 0.12, 1.9]} castShadow receiveShadow />
    <mesh geometry={box} material={m.concreteD} position={[0, 0.125, 0]} scale={[1.9, 0.01, 0.05]} />
  </group>
);

/** label tag (beige, ink border): "ILUSTRASI" and the diagram labels */
export const Tag: React.FC<{p: V3; text: string; w?: number; h?: number; bg?: string; fg?: string; pop?: number; ry?: number}> = ({p, text, w = 0.9, h = 0.26, bg = '#f1e6c8', fg = '#241726', pop = 1, ry = 0}) => {
  const mat = useMemo(() => lookToon({map: canvasTex((g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, cw - 14, ch - 14); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${Math.round(ch * 0.56)}px ${FONT}`; g.fillText(text, cw / 2, ch / 2 + 3, cw - 40); }, 512, Math.round(512 * h / w))}), [text, bg, fg, w, h]);
  const s = cl(pop, 0.001, 1.15);
  return <mesh geometry={plane} material={mat} position={p} rotation={[0, ry, 0]} scale={[w * s, h * s, 1]} />;
};

/** ILUSTRASI cutaway: soil layers, a THIN slab with concrete pipes under it, a tower stub, load arrows that spread (k 0..1 = progress). Front face toward +z */
export const Illustration: React.FC<{m: SwampMats; p: V3; k: number; f?: number}> = ({m, p, k, f = 0}) => {
  const pipes = [-1.0, -0.6, -0.2, 0.2, 0.6, 1.0], load = sm((k - 0.15) / 0.3), spread = sm((k - 0.4) / 0.35), arrows = [-60, -30, 0, 30, 60];
  return <group position={p}>
    {([[-0.3, 0.6, m.soil1], [-0.9, 0.6, m.soil2], [-1.5, 0.6, m.soil3]] as [number, number, THREE.Material][]).map(([y, h, mt], i) =>
      <mesh key={i} geometry={box} material={mt} position={[0, y + 0.15 - h / 2 + 0.0, 0]} scale={[2.8, 0.6, 0.4]} receiveShadow />)}
    {pipes.map((x, i) => <mesh key={i} geometry={cyl} material={m.concrete} position={[x, -0.2, 0.0]} scale={[0.07, 0.5, 0.07]} castShadow />)}
    <mesh geometry={box} material={m.concrete} position={[0, 0.07, 0]} scale={[2.4, 0.1, 0.4]} castShadow />
    <mesh geometry={box} material={m.steel} position={[0, 0.5, 0]} scale={[0.5, 0.75, 0.2]} castShadow />
    <mesh geometry={box} material={m.steel} position={[0, 0.98, 0]} scale={[0.9, 0.08, 0.2]} />
    {arrows.map((a, i) => { const L = (0.25 + 0.55 * Math.abs(Math.sin((a * Math.PI) / 360) * 2)) * (0.2 + 0.8 * spread) * load, r = (a * Math.PI) / 180, vis = i === 2 ? load : spread * load;
      return <group key={i} position={[0, -0.02, 0.24]} rotation={[0, 0, r]} scale={[vis, vis, vis]}>
        <mesh geometry={cyl} material={m.arrow} position={[0, -L / 2, 0]} scale={[0.025, Math.max(L, 0.01), 0.025]} />
        <mesh geometry={cone} material={m.arrow} position={[0, -L - 0.05, 0]} rotation={[Math.PI, 0, 0]} scale={[0.08, 0.14, 0.08]} />
      </group>; })}
    <Tag p={[-1.05, 1.45, 0.25]} text="ILUSTRASI" w={0.8} h={0.22} />
    <Tag p={[0, 1.2, 0.25]} text="BEBAN" w={0.6} h={0.22} bg="#f3c64a" pop={sm((k - 0.2) / 0.1)} />
    <Tag p={[-0.55, 0.33, 0.25]} text="PELAT TIPIS" w={0.9} h={0.22} bg="#f3c64a" pop={sm((k - 0.45) / 0.1)} />
    <Tag p={[0.75, -0.75, 0.25]} text="PIPA BETON" w={0.9} h={0.22} bg="#f3c64a" pop={sm((k - 0.6) / 0.1)} />
  </group>;
};

/** drafting table with a sketch of the idea on a tilted board. centre p on the floor */
export const DrawTable: React.FC<{m: SwampMats; p: V3}> = ({m, p}) => {
  const sheet = useMemo(() => lookToon({map: canvasTex((g, w, h) => {
    g.fillStyle = '#f4ead6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2b3a5a'; g.lineWidth = 7; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#9a8f78'; g.fillRect(90, 190, w - 180, 26);                       // thin slab
    g.fillStyle = '#7a7060'; for (let i = 0; i < 7; i++) g.fillRect(120 + i * 85, 216, 22, 110);    // pipes
    g.strokeStyle = '#2b3a5a'; g.lineWidth = 6; g.strokeRect(w / 2 - 36, 70, 72, 120);               // tower
    g.fillStyle = '#c8432a'; g.font = `900 46px ${FONT}`; g.textAlign = 'center'; g.fillText('CAKAR AYAM', w / 2, 400); }, 768, 512)}), []);
  return <group position={p}>
    {[[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]].map(([x, z], i) => <mesh key={i} geometry={box} material={m.woodD} position={[x, 0.45, z]} scale={[0.07, 0.9, 0.07]} castShadow />)}
    <group position={[0, 0.98, 0]} rotation={[-0.3, 0, 0]}>
      <mesh geometry={box} material={m.wood} scale={[1.7, 0.06, 0.95]} castShadow />
      <mesh geometry={plane} material={sheet} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]} scale={[1.55, 0.82, 1]} />
    </group>
  </group>;
};

/** runway strip along x (len m), centre line dashes + edge lines. top at y 0.01 */
export const Runway: React.FC<{m: SwampMats; p: V3; len?: number; w?: number}> = ({m, p, len = 90, w = 12}) => (
  <group position={p}>
    <mesh geometry={box} material={m.asphalt} position={[0, 0.0, 0]} scale={[len, 0.04, w]} receiveShadow />
    {Array.from({length: Math.floor(len / 6)}, (_, i) => <mesh key={i} geometry={box} material={m.white} position={[-len / 2 + 3 + i * 6, 0.03, 0]} scale={[2.6, 0.01, 0.3]} />)}
    {[-1, 1].map((s) => <mesh key={s} geometry={box} material={m.white} position={[0, 0.03, s * (w / 2 - 0.4)]} scale={[len, 0.01, 0.18]} />)}
  </group>
);
/** hangar: half-barrel shell along z, 10 m wide, 12 m long, 5 m high; open front (dark) toward +z */
export const Hangar: React.FC<{m: SwampMats; p: V3}> = ({m, p}) => (
  <group position={p}>
    <mesh geometry={halfCyl} material={m.roof} rotation={[Math.PI / 2, 0, Math.PI / 2]} position={[0, 0, 0]} scale={[5, 12, 5]} castShadow receiveShadow />
    <mesh geometry={circ} material={m.steelD} position={[0, 0, 6.02]} scale={[4.6, 4.6, 1]} />
    <mesh geometry={box} material={m.steelD} position={[0, 0.05, 6.02]} scale={[9.2, 0.1, 0.1]} />
  </group>
);
/** a small airliner, nose toward +x (ry rotates); centre on the ground */
export const Airplane: React.FC<{m: SwampMats; p: V3; ry?: number}> = ({m, p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={sph} material={m.plane} position={[0, 1.6, 0]} scale={[4.2, 0.85, 0.85]} castShadow />
    <mesh geometry={box} material={m.plane} position={[0.3, 1.45, 0]} scale={[1.8, 0.1, 8.0]} castShadow />
    <mesh geometry={box} material={m.planeR} position={[-3.8, 2.4, 0]} scale={[1.2, 1.7, 0.1]} castShadow />
    <mesh geometry={box} material={m.plane} position={[-3.8, 1.7, 0]} scale={[1.0, 0.08, 2.6]} />
    <mesh geometry={box} material={m.planeR} position={[0, 1.62, 0]} scale={[7.0, 0.07, 0.86]} />
    {Array.from({length: 8}, (_, i) => <mesh key={i} geometry={box} material={m.glass} position={[-2.3 + i * 0.55, 1.95, 0.84]} scale={[0.22, 0.2, 0.02]} />)}
    {[-1, 1].map((s) => <group key={s}><mesh geometry={cyl} material={m.steelD} position={[0.7, 1.15, s * 2.1]} rotation={[0, 0, Math.PI / 2]} scale={[0.32, 0.9, 0.32]} castShadow /><mesh geometry={cyl} material={m.steelD} position={[0.6, 0.2, s * 0.6]} scale={[0.07, 0.4, 0.07]} /></group>)}
    {[[2.4, 0], [-0.6, -0.7], [-0.6, 0.7]].map(([x, z], i) => <mesh key={i} geometry={cyl} material={m.steelD} position={[x, 0.2, z]} rotation={[Math.PI / 2, 0, 0]} scale={[0.22, 0.14, 0.22]} />)}
  </group>
);
/** an industrial block: warehouse with saw-tooth roof + chimney */
export const Factory: React.FC<{m: SwampMats; p: V3; w?: number; d?: number; h?: number; chimney?: boolean}> = ({m, p, w = 12, d = 8, h = 6, chimney = true}) => (
  <group position={p}>
    <mesh geometry={box} material={m.brick} position={[0, h / 2, 0]} scale={[w, h, d]} castShadow receiveShadow />
    {Array.from({length: 4}, (_, i) => <mesh key={i} geometry={box} material={m.roof} position={[-w / 2 + (i + 0.5) * (w / 4), h + 0.5, 0]} rotation={[0, 0, -0.25]} scale={[w / 4 + 0.1, 0.18, d + 0.4]} castShadow />)}
    {Array.from({length: 4}, (_, i) => <mesh key={'w' + i} geometry={box} material={m.glass} position={[-w / 2 + (i + 0.5) * (w / 4), h * 0.6, d / 2 + 0.02]} scale={[w / 6, 1.2, 0.04]} />)}
    {chimney && <mesh geometry={cyl} material={m.brick} position={[w / 2 - 1.2, h + 3, -1]} scale={[0.7, 6, 0.7]} castShadow />}
  </group>
);
/** toll gate: 3 booths on an island, a canopy over the lanes, a green gantry sign. Road along z; centre p on the ground (island at x = p.x) */
export const TollGate: React.FC<{m: SwampMats; p: V3; text: string}> = ({m, p, text}) => (
  <group position={p}>
    <mesh geometry={box} material={m.asphalt} position={[0, -0.02, 0]} scale={[14, 0.06, 70]} receiveShadow />
    {[-1, 0, 1].map((s) => <mesh key={'d' + s} geometry={box} material={m.white} position={[s * 3.5 * 0.5 + (s === 0 ? 0 : 0), 0.02, 0]} scale={[0.15, 0.01, 70]} />)}
    <mesh geometry={box} material={m.concreteD} position={[0, 0.12, 0]} scale={[2.2, 0.24, 9]} castShadow receiveShadow />
    <mesh geometry={box} material={m.wall} position={[0, 1.4, 0]} scale={[1.5, 2.3, 3.2]} castShadow />
    <mesh geometry={box} material={m.glass} position={[0.77, 1.7, 0]} scale={[0.04, 0.9, 2.2]} /><mesh geometry={box} material={m.glass} position={[-0.77, 1.7, 0]} scale={[0.04, 0.9, 2.2]} />
    {[-3.5, 3.5].map((x) => <mesh key={x} geometry={box} material={m.green} position={[x * 0.5, 0.08, 0]} scale={[0.05, 0.01, 70]} />)}
    <mesh geometry={box} material={m.roof} position={[0, 4.6, 0]} scale={[14, 0.4, 5.2]} castShadow />
    {[-1, 1].map((s) => <mesh key={'p' + s} geometry={box} material={m.concrete} position={[s * 1.4, 2.4, 2.2]} scale={[0.4, 4.4, 0.4]} castShadow />)}
    {[-1, 1].map((s) => <group key={'b' + s} position={[s * 3.5, 0.95, 0.3]}>
      <mesh geometry={box} material={m.red} scale={[0.12, 0.12, 2.4]} /><mesh geometry={box} material={m.white} position={[0, 0, 0.6]} scale={[0.13, 0.13, 0.6]} />
    </group>)}
    {[-5.5, 5.5].map((x) => <mesh key={'s' + x} geometry={box} material={m.steelD} position={[x, 3.2, -1.5]} scale={[0.25, 6.4, 0.25]} castShadow />)}
    <Sign m={m} p={[0, 5.9, -1.4]} w={9} h={1.7} text={text} bg="#1f7a4a" fg="#f4ead6" />
  </group>
);
