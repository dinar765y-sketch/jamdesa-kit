// ENGINE kit "bakery" (video 3, sliced bread): a workbench with a loaf slicer (blade stroke), whole + sliced loaves,
// a growing pile of sliced loaves, fire, and sandwich boards with painted text (dates, headlines, CLOSED signs).
// Same style as the other kits: flat toon materials, dark ink outlines (automatic), canvas-painted text, all a pure function of the frame.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
export type V3 = [number, number, number];

const INK = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 20), cone = new THREE.ConeGeometry(1, 1, 12);
const cap = new THREE.CapsuleGeometry(0.1, 0.3, 4, 12), plane = new THREE.PlaneGeometry(1, 1), circ = new THREE.CircleGeometry(1, 24);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

const makeMats = () => {
  const t = (c: string, g = 0) => lookToon({color: c}, g);
  return {
    wood: t('#8a5a32'), woodD: t('#6b4226'), steel: t('#b8c0c8', 1), iron: t('#3a3a46'), brass: t('#d8a840', 1),
    crust: t('#d79a3c'), crumb: t('#f6e3b0'), char: t('#2a2024'), red: t('#c8432a'),
    flameO: new THREE.MeshBasicMaterial({color: '#ff8a1f', transparent: true, opacity: 0.95}),
    flameY: new THREE.MeshBasicMaterial({color: '#ffd84a', transparent: true, opacity: 0.95}),
    blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.22, depthWrite: false}),
  };
};
export type BakeryMats = ReturnType<typeof makeMats>;
export const useBakery = () => useMemo(makeMats, []);

/** text on a board: lines separated by '|' */
const boardTex = (text: string, bg: string, fg: string) => {
  const c = document.createElement('canvas'); c.width = 768; c.height = 512;
  const g = c.getContext('2d')!; g.fillStyle = bg; g.fillRect(0, 0, 768, 512);
  g.lineWidth = 18; g.strokeStyle = INK; g.strokeRect(9, 9, 750, 494);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = text.split('|'), fs = lines.length > 2 ? 84 : lines.length === 2 ? 104 : 128;
  g.font = `900 ${fs}px ${FONT}`;
  lines.forEach((l, i) => g.fillText(l, 384, 256 + (i - (lines.length - 1) / 2) * fs * 1.18, 700));
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
};

/** painted board. stand = sandwich board on legs (street); false = flat sign hung on a wall / door (p = centre, ry = yaw) */
export const Board: React.FC<{m: BakeryMats; p: V3; ry?: number; w?: number; h?: number; text: string; bg?: string; fg?: string; stand?: boolean; pop?: number}> =
({m, p, ry = 0, w = 1.3, h = 0.95, text, bg = '#f4ead6', fg = '#241726', stand = true, pop = 1}) => {
  const tex = useMemo(() => boardTex(text, bg, fg), [text, bg, fg]);
  const mat = useMemo(() => lookToon({map: tex}), [tex]);
  const s = cl(pop, 0.001, 1.2);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={[s, s, s]}>
      {stand ? <>
        <mesh geometry={box} material={m.woodD} position={[-w / 2 + 0.04, h / 2 + 0.05, -0.04]} rotation={[0.18, 0, 0]} scale={[0.06, h + 0.1, 0.05]} castShadow />
        <mesh geometry={box} material={m.woodD} position={[w / 2 - 0.04, h / 2 + 0.05, -0.04]} rotation={[0.18, 0, 0]} scale={[0.06, h + 0.1, 0.05]} castShadow />
        <mesh geometry={box} material={m.wood} position={[0, h / 2 + 0.28, 0.0]} scale={[w, h, 0.05]} castShadow />
        <mesh geometry={plane} material={mat} position={[0, h / 2 + 0.28, 0.027]} scale={[w - 0.08, h - 0.08, 1]} />
        <mesh geometry={circ} material={m.blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={[w * 0.5, 0.3, 1]} />
      </> : <>
        <mesh geometry={box} material={m.woodD} position={[0, 0, 0]} scale={[w + 0.06, h + 0.06, 0.04]} />
        <mesh geometry={plane} material={mat} position={[0, 0, 0.022]} scale={[w, h, 1]} />
      </>}
    </group>
  );
};

/** workbench, 1.8 x 0.9 x 0.8 m, centre p on the floor */
export const Bench: React.FC<{m: BakeryMats; p: V3}> = ({m, p}) => (
  <group position={p}>
    <mesh geometry={box} material={m.wood} position={[0, 0.9, 0]} scale={[1.8, 0.08, 0.8]} castShadow receiveShadow />
    {[[-0.82, -0.34], [0.82, -0.34], [-0.82, 0.34], [0.82, 0.34]].map(([x, z], i) =>
      <mesh key={i} geometry={box} material={m.woodD} position={[x, 0.43, z]} scale={[0.08, 0.86, 0.08]} castShadow />)}
    <mesh geometry={box} material={m.woodD} position={[0, 0.25, 0]} scale={[1.7, 0.05, 0.7]} />
    <mesh geometry={circ} material={m.blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} scale={[1.05, 0.55, 1]} />
  </group>
);

/** the bread slicer: base + frame + a rack of 8 blades that comes down (stroke 0..1) + a flywheel. centre p on the bench top. burn = charred */
export const Slicer: React.FC<{m: BakeryMats; p: V3; stroke?: number; burn?: boolean; spin?: number}> = ({m, p, stroke = 0, burn = false, spin = 0}) => {
  const frame = burn ? m.char : m.iron, blade = burn ? m.char : m.steel, top = 0.62 - 0.46 * cl(stroke);
  return (
    <group position={p}>
      <mesh geometry={box} material={frame} position={[0, 0.06, 0]} scale={[0.9, 0.12, 0.55]} castShadow />
      {[[-0.38, -0.2], [0.38, -0.2], [-0.38, 0.2], [0.38, 0.2]].map(([x, z], i) =>
        <mesh key={i} geometry={box} material={frame} position={[x, 0.4, z]} scale={[0.05, 0.56, 0.05]} castShadow />)}
      <mesh geometry={box} material={frame} position={[0, 0.7, -0.2]} scale={[0.86, 0.06, 0.05]} castShadow />
      <mesh geometry={box} material={frame} position={[0, 0.7, 0.2]} scale={[0.86, 0.06, 0.05]} castShadow />
      <group position={[0, top, 0]}>
        {Array.from({length: 8}, (_, i) => <mesh key={i} geometry={box} material={blade} position={[-0.3 + i * 0.0857, 0, 0]} scale={[0.012, 0.26, 0.38]} castShadow />)}
        <mesh geometry={box} material={frame} position={[0, 0.15, 0]} scale={[0.72, 0.04, 0.42]} />
      </group>
      <group position={[0.5, 0.42, 0]} rotation={[0, 0, spin]}>
        <mesh geometry={cyl} material={burn ? m.char : m.brass} rotation={[Math.PI / 2, 0, 0]} scale={[0.14, 0.04, 0.14]} castShadow />
        <mesh geometry={box} material={frame} position={[0.1, 0, 0.04]} scale={[0.2, 0.025, 0.025]} />
      </group>
    </group>
  );
};

/** a loaf; sliced 0..1 = slices fan apart along x (0 = whole loaf, 1 = fully spread) */
export const Loaf: React.FC<{m: BakeryMats; p: V3; ry?: number; sliced?: number; s?: number}> = ({m, p, ry = 0, sliced = 0, s = 1}) => {
  const k = cl(sliced);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={[s, s, s]}>
      {k < 0.01 ? <mesh geometry={cap} material={m.crust} rotation={[0, 0, Math.PI / 2]} position={[0, 0.1, 0]} scale={[1, 1, 1.15]} castShadow />
        : Array.from({length: 9}, (_, i) => <group key={i} position={[(i - 4) * (0.07 + 0.045 * k), 0.1, 0]} rotation={[0, 0, (i - 4) * 0.05 * k]}>
          <mesh geometry={box} material={m.crumb} scale={[0.05, 0.15, 0.22]} castShadow />
          <mesh geometry={box} material={m.crust} position={[0, 0.085, 0]} scale={[0.054, 0.035, 0.23]} />
        </group>)}
    </group>
  );
};

/** pile of sliced loaves, n = how many are visible (0..10): rows 4-3-2-1 */
export const Pile: React.FC<{m: BakeryMats; p: V3; n?: number}> = ({m, p, n = 10}) => {
  const spots: V3[] = [[-0.36, 0, 0], [-0.12, 0, 0], [0.12, 0, 0], [0.36, 0, 0], [-0.24, 0.16, 0], [0, 0.16, 0], [0.24, 0.16, 0], [-0.12, 0.32, 0], [0.12, 0.32, 0], [0, 0.48, 0]];
  return <group position={p}>{spots.slice(0, Math.max(0, Math.min(10, Math.floor(n)))).map((q, i) => <Loaf key={i} m={m} p={q} sliced={0.15} s={0.55} />)}</group>;
};

/** fire on top of something: f = frame (flicker), k = 0..1 size */
export const Flames: React.FC<{m: BakeryMats; p: V3; f: number; k?: number}> = ({m, p, f, k = 1}) => (
  <group position={p} scale={[k, k, k]}>
    {Array.from({length: 7}, (_, i) => {
      const w = 0.1 + 0.03 * Math.sin(f * 0.7 + i * 2.1), h = 0.4 + 0.22 * Math.sin(f * 0.55 + i * 1.7) + (i % 3) * 0.08;
      return <group key={i} position={[-0.36 + i * 0.12, h / 2, Math.sin(i * 3.1) * 0.14]}>
        <mesh geometry={cone} material={m.flameO} scale={[w, h, w]} />
        <mesh geometry={cone} material={m.flameY} position={[0, -h * 0.12, 0.01]} scale={[w * 0.55, h * 0.62, w * 0.55]} />
      </group>;
    })}
  </group>
);

/** smoke puffs rising from p (grey, grow and fade); f = frame, k = 0..1 amount */
export const Smoke: React.FC<{p: V3; f: number; k?: number}> = ({p, f, k = 1}) => {
  const mats = useMemo(() => Array.from({length: 6}, () => new THREE.MeshBasicMaterial({color: '#4a4650', transparent: true, opacity: 0.5, depthWrite: false})), []);
  return <group position={p}>{mats.map((mt, i) => {
    const t = (f * 0.018 + i / 6) % 1; mt.opacity = 0.55 * (1 - t) * k;
    return <mesh key={i} geometry={circ} material={mt} position={[Math.sin(i * 2.3 + t * 3) * 0.18, t * 1.5, Math.cos(i * 1.7) * 0.1]} scale={0.12 + t * 0.32} rotation={[0, 0.4, 0]} />;
  })}</group>;
};
