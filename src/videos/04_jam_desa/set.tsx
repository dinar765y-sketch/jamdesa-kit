// Set for "Jam Desa": desa sawah dibangun dari primitif + kit jalan (Sign/Tree/Crowd/Bulb) — tidak ada kit desa di engine.
// Balai desa toska + menara jam (jarum bergerak per shot), rumah Pak Lurah + jam teras, sawah berundak, kelapa, pagar bambu,
// kentongan, tangga menara, kursi plastik, kalender ILUSTRASI, bulan/lampu untuk malam. Semua murni fungsi frame.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {useJalan, Sign, Tree, Bulb, Crowd} from '../../engine/kits/jalan/jalan';
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => ({jalan: useJalan()});
type P = {d: ReturnType<typeof useSetData>; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
type V3 = [number, number, number];
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 20), sph = new THREE.SphereGeometry(1, 18, 14),
  cone = new THREE.ConeGeometry(1, 1, 4), circ = new THREE.CircleGeometry(1, 36), plane = new THREE.PlaneGeometry(1, 1),
  torus = new THREE.TorusGeometry(1, 0.045, 8, 40);
const M = () => { const t = (c: string, g = 0) => lookToon({color: c}, g); return {
  grass: t('#4e8a3e'), grassD: t('#478236'), padi: t('#8fc94e'), padiY: t('#d9c84a'), water: t('#9fd4e0', 1),
  dirt: t('#c8a06a'), dirtD: t('#a87f4e'), yard: t('#d9bd8a'), cream: t('#f4ead6'), toska: t('#0e7c86'), toskaL: t('#19b8c4'),
  roof: t('#b04a32'), roofD: t('#8f3a28'), wood: t('#8a5a32'), woodD: t('#6b4226'), bamboo: t('#d9b45a'),
  dark: t('#2a2630'), glass: t('#8fb4d0', 1), white: t('#fbf7ee'), red: t('#c8432a'), leaf: t('#3f8a46'), leafD: t('#2f7038'),
  trunk: t('#7a5a3a'), hill: t('#6aa856'), chairR: t('#d0432a'), chairB: t('#2f6f9a'), chairG: t('#3a9a5a'),
  moon: new THREE.MeshBasicMaterial({color: '#fff3c8'}), star: new THREE.MeshBasicMaterial({color: '#ffffff'}),
  dust: new THREE.MeshBasicMaterial({color: '#e8d8b0', transparent: true, opacity: 0.55, depthWrite: false}),
  ring: new THREE.MeshBasicMaterial({color: '#19b8c4', transparent: true, opacity: 0.45, depthWrite: false}),
}; };
type Mats = ReturnType<typeof M>;
const B: React.FC<{m: THREE.Material; p: V3; s: V3; r?: V3; g?: THREE.BufferGeometry}> = ({m, p, s, r = [0, 0, 0], g = box}) =>
  <mesh geometry={g} material={m} position={p} rotation={r} scale={s} castShadow receiveShadow />;

/** muka jam: rim toska, muka krem, 12 garis jam, jarum jam+menit bergerak (min = menit lewat pukul 8, boleh > 60 / berputar) */
const ClockFace: React.FC<{m: Mats; p: V3; r: number; min: number}> = ({m, p, r, min}) => {
  const minA = -min * 6 * Math.PI / 180, hrA = -(8 + min / 60) * 30 * Math.PI / 180;
  return <group position={p}>
    <mesh geometry={cyl} material={m.toska} rotation={[Math.PI / 2, 0, 0]} scale={[r, 0.14, r]} castShadow />
    <mesh geometry={circ} material={m.cream} position={[0, 0, 0.075]} scale={r * 0.88} />
    {Array.from({length: 12}, (_, i) => { const a = i * Math.PI / 6; return <B key={i} m={m.dark}
      p={[Math.sin(a) * r * 0.74, Math.cos(a) * r * 0.74, 0.09]} s={[r * (i % 3 ? 0.045 : 0.08), r * (i % 3 ? 0.12 : 0.2), 0.02]} r={[0, 0, -a]} />; })}
    <group position={[0, 0, 0.11]} rotation={[0, 0, hrA]}><B m={m.dark} p={[0, r * 0.3, 0]} s={[r * 0.11, r * 0.62, 0.03]} /></group>
    <group position={[0, 0, 0.13]} rotation={[0, 0, minA]}><B m={m.red} p={[0, r * 0.38, 0]} s={[r * 0.07, r * 0.82, 0.03]} /></group>
    <mesh geometry={sph} material={m.toska} position={[0, 0, 0.15]} scale={r * 0.1} />
  </group>;
};
/** garis kecepatan melengkung di sekeliling jam saat jarum diputar */
const SpeedLines: React.FC<{m: Mats; p: V3; r: number; f: number}> = ({m, p, r, f}) => (
  <group position={p}>{Array.from({length: 6}, (_, i) => { const a = f * 0.22 + i * Math.PI / 3;
    return <B key={i} m={m.toskaL} p={[Math.cos(a) * r * 1.22, Math.sin(a) * r * 1.22, 0.05]} s={[r * 0.34, r * 0.055, 0.02]} r={[0, 0, a + Math.PI / 2]} />; })}</group>);

const Roof: React.FC<{m: Mats; cx: number; w: number; y: number; z: number; d: number}> = ({m, cx, w, y, z, d}) => (<>
  <B m={m.roof} p={[cx, y + 0.55, z + d * 0.26]} s={[w + 0.7, 0.14, d * 0.62]} r={[0.62, 0, 0]} />
  <B m={m.roofD} p={[cx, y + 0.55, z - d * 0.26]} s={[w + 0.7, 0.14, d * 0.62]} r={[-0.62, 0, 0]} />
  <B m={m.roofD} p={[cx, y + 1.02, z]} s={[w + 0.7, 0.16, 0.3]} />
  {[-1, 1].map((s) => <B key={s} m={m.cream} p={[cx + s * w / 2, y + 0.42, z]} s={[0.12, 0.95, d * 0.8]} />)}
</>);
const Palm: React.FC<{m: Mats; p: V3; h?: number; lean?: number}> = ({m, p, h = 5.5, lean = 0.16}) => (
  <group position={p}>
    {Array.from({length: 5}, (_, i) => <B key={i} m={m.trunk} g={cyl} p={[lean * i * i * 0.16, h * (i + 0.5) / 5, 0]} s={[0.14 - i * 0.012, h / 5 + 0.06, 0.14 - i * 0.012]} r={[0, 0, -lean * i * 0.35]} />)}
    <group position={[lean * 2.6, h + 0.15, 0]}>
      {Array.from({length: 7}, (_, i) => { const a = i * Math.PI * 2 / 7; return <B key={i} m={i % 2 ? m.leaf : m.leafD}
        p={[Math.cos(a) * 0.95, 0.28 - Math.abs(Math.sin(a)) * 0.12, Math.sin(a) * 0.95]} s={[2.1, 0.07, 0.42]} r={[Math.sin(a) * 0.5, -a, -Math.cos(a) * 0.42]} />; })}
      <mesh geometry={sph} material={m.woodD} position={[0.18, -0.18, 0.1]} scale={0.17} castShadow />
      <mesh geometry={sph} material={m.woodD} position={[-0.15, -0.2, -0.12]} scale={0.15} castShadow />
    </group>
  </group>);
const Chair: React.FC<{m: Mats; p: V3; mat: THREE.Material}> = ({m, p, mat}) => (
  <group position={p}>
    <B m={mat} p={[0, 0.45, 0]} s={[0.46, 0.06, 0.44]} /><B m={mat} p={[0, 0.78, -0.21]} s={[0.46, 0.62, 0.06]} />
    {[-0.19, 0.19].map((x) => [-0.18, 0.18].map((z) => <B key={x + ',' + z} m={m.dark} p={[x, 0.22, z]} s={[0.05, 0.45, 0.05]} />))}
  </group>);

const COLS = ['#2f9a4a', '#e8742a', '#9a4a8a', '#f2c230', '#2f6f9a', '#c8432a', '#3a7a5a', '#d9b45a'];
type Item = {p: V3; col: string; ph?: number; s?: number};

export const SetBefore: React.FC<P> = ({d, f, st}) => {
  const m = useMemo(M, []), jm = d.jalan, s = shotAt(f), n = s.name, u = s.t;
  // ---- jarum jam per shot (menit lewat pukul 8) ----
  const towerMin = n === 'act' ? 50 + 10 * ease((u - 0.55) / 0.35)
    : n === 'turn' ? 70 - 10 * ease((u - 0.4) / 0.45)
    : n === 'end' ? (u < 0.48 ? 50 + 10 * ease((u - 0.3) / 0.16) : 60)
    : n === 'mech' || n === 'numbers' ? 60 + f * 1.6
    : n === 'relapse' ? 75 : 60;
  const wallMin = n === 'setup' ? 15 * u : n === 'relapse' ? 15 : n === 'turn' ? 0 : 0;
  const porchMin = n === 'end' ? 50 + 10 * ease((u - 0.55) / 0.3) : 50;
  const turning = (n === 'act' && u > 0.52 && u < 0.93) || (n === 'turn' && u > 0.38 && u < 0.88)
    || (n === 'end' && ((u > 0.28 && u < 0.48) || u > 0.53)) || n === 'mech' || n === 'numbers';
  const night = n === 'act' || n === 'end';
  // ---- kerumunan warga ----
  const crowd: Item[] = [];
  if (n === 'effect') for (let i = 0; i < 36; i++) {           // 36 kerumunan + 4 tokoh penuh = 40 warga
    const k = ease(u * 1.35 - i * 0.011), sx = -13 + (i % 12) * 2.3, sz = 7.7 + Math.floor(i / 12) * 0.75;
    const ex = 0.1 + (i % 6) * 0.58, ez = 4.45 + Math.floor(i / 6) * 0.42;
    crowd.push({p: [sx + (ex - sx) * k, 0, sz + (ez - sz) * k], col: COLS[i % 8], ph: i});
  }
  if (n === 'mech' || n === 'numbers') for (let i = 0; i < 14; i++)   // mahasiswa ILUSTRASI
    crowd.push({p: [-3.4 + (i % 7) * 1.45, 0, 7.1 + Math.floor(i / 7) * 0.85], col: COLS[(i * 3) % 8], ph: i});
  if (n === 'setup' || n === 'relapse') for (let i = 0; i < 8; i++) {
    const k = ease(u * 1.1 - i * 0.05), dir = i % 2 ? 1 : -1;
    crowd.push({p: [dir * (11 - 7.5 * k), 0, 7.3 + (i % 3) * 0.6], col: COLS[(i * 5) % 8], ph: i});
  }
  if (n === 'gag') for (let i = 0; i < 10; i++) crowd.push({p: [-0.6 + (i % 5) * 0.95, 0, 3.35 + Math.floor(i / 5) * 0.55], col: COLS[i % 8], ph: i});
  const flip = (f / 16) % 1, kentSwing = n === 'try' && u > 0.25 ? Math.sin(f * 0.55) * 0.2 : 0.03 * Math.sin(f * 0.05);
  return (<>
    {/* tanah: rumput, halaman balai, jalan tanah, sawah berundak + bukit */}
    <B m={m.grass} p={[0, -0.32, 2]} s={[90, 0.6, 46]} />
    <B m={m.yard} p={[-1, -0.03, 4.2]} s={[30, 0.08, 4.4]} />
    <B m={m.dirt} p={[0, -0.02, 11]} s={[90, 0.08, 10]} />
    {Array.from({length: 16}, (_, i) => <B key={i} m={i % 2 ? m.dirtD : m.yard} p={[-24 + i * 3.2, 0.015, 7.9 + (i % 3 - 1) * 0.9]} s={[1.7, 0.03, 0.55]} />)}
    {[0, 1, 2, 3].map((i) => <group key={i}>
      <B m={i % 2 ? m.padiY : m.padi} p={[0, 0.25 + i * 0.55, -5.6 - i * 2.6]} s={[70, 0.5 + i * 0.55, 2.7]} />
      <B m={m.water} p={[0, 0.53 + i * 0.55, -4.75 - i * 2.6]} s={[70, 0.06, 0.5]} />
    </group>)}
    <B m={m.hill} g={cone} p={[-19, 2.6, -17]} s={[15, 5.5, 8]} r={[0, 0.6, 0]} />
    <B m={m.grassD} g={cone} p={[17, 3.1, -18]} s={[17, 6.5, 9]} r={[0, 0.2, 0]} />
    <B m={m.padi} p={[14.5, 0.12, 4.5]} s={[11, 0.25, 9]} /><B m={m.padiY} p={[-19.5, 0.12, 4.5]} s={[9, 0.25, 9]} />
    {/* pagar bambu seberang jalan + semak bunga halaman */}
    {Array.from({length: 56}, (_, i) => <B key={i} m={m.bamboo} g={cyl} p={[-24 + i * 0.88, 0.45, 9.85]} s={[0.045, 0.9, 0.045]} />)}
    <B m={m.bamboo} p={[0, 0.72, 9.85]} s={[50, 0.06, 0.06]} />
    {[-6.4, -5.6, 6.3, 7.1].map((x, i) => <group key={x}>
      <mesh geometry={sph} material={m.leafD} position={[x, 0.42, 3.1]} scale={[0.55, 0.45, 0.5]} castShadow />
      {Array.from({length: 6}, (_, j) => <mesh key={j} geometry={sph} material={j % 2 ? m.red : m.padiY}
        position={[x + Math.sin(j * 2.4 + i) * 0.42, 0.62 + (j % 3) * 0.13, 3.1 + Math.cos(j * 2.4) * 0.36]} scale={0.09} />)}
    </group>)}

    {/* ===== BALAI DESA (toska + krem, atap genteng merah bata) ===== */}
    <B m={m.cream} p={[1.4, 1.7, -0.25]} s={[8, 3.4, 4.5]} />
    <B m={m.toska} p={[1.4, 0.55, 2.02]} s={[8.06, 1.1, 0.1]} />
    <B m={m.toska} p={[1.4, 3.28, 2.02]} s={[8.06, 0.28, 0.1]} />
    <Roof m={m} cx={1.4} w={8} y={3.4} z={-0.25} d={5.4} />
    <Sign m={jm} p={[1.4, 2.72, 2.12]} w={4.2} h={0.78} text="BALAI DESA" bg="#0e7c86" fg="#f7ead0" />
    <B m={m.dark} p={[1.4, 1.15, 2.03]} s={[1.5, 2.3, 0.12]} />
    <B m={m.wood} p={[0.72, 1.15, 2.1]} s={[0.14, 2.3, 0.1]} /><B m={m.wood} p={[2.08, 1.15, 2.1]} s={[0.14, 2.3, 0.1]} />
    {[-1.4, 4.35].map((x) => <group key={x}>
      <B m={m.glass} p={[x, 1.95, 2.04]} s={[1.5, 1.25, 0.1]} />
      <B m={m.woodD} p={[x, 1.95, 2.11]} s={[0.08, 1.25, 0.05]} /><B m={m.woodD} p={[x, 1.95, 2.11]} s={[1.5, 0.08, 0.05]} />
      <B m={m.roof} p={[x, 2.68, 2.25]} s={[1.8, 0.09, 0.55]} r={[0.35, 0, 0]} />
    </group>)}
    <ClockFace m={m} p={[3.6, 2.3, 2.12]} r={0.42} min={wallMin} />
    {/* teras balai: atap + tiang + undakan */}
    <B m={m.roofD} p={[1.4, 2.62, 2.75]} s={[6.4, 0.12, 1.9]} r={[0.18, 0, 0]} />
    {[-1.5, 1.4, 4.3].map((x) => <B key={x} m={m.woodD} g={cyl} p={[x, 1.28, 3.5]} s={[0.09, 2.56, 0.09]} />)}
    <B m={m.yard} p={[1.4, 0.09, 2.85]} s={[5.6, 0.18, 1.7]} /><B m={m.dirtD} p={[1.4, 0.04, 3.85]} s={[5.6, 0.09, 0.5]} />

    {/* ===== MENARA JAM toska + tangga ===== */}
    <B m={m.cream} p={[-3.8, 3.5, 2.6]} s={[1.8, 7.0, 1.8]} />
    {[1.1, 3.1, 5.0].map((y) => <B key={y} m={m.toska} p={[-3.8, y, 2.6]} s={[1.92, 0.34, 1.92]} />)}
    <B m={m.dark} p={[-3.8, 2.1, 3.52]} s={[0.62, 1.05, 0.1]} />
    <B m={m.glass} p={[-3.8, 4.15, 3.52]} s={[0.55, 0.8, 0.1]} />
    <B m={m.roof} g={cone} p={[-3.8, 7.75, 2.6]} s={[1.75, 1.6, 1.75]} r={[0, Math.PI / 4, 0]} />
    <B m={m.toskaL} g={sph} p={[-3.8, 8.68, 2.6]} s={[0.17, 0.17, 0.17]} />
    <ClockFace m={m} p={[-3.8, 5.9, 3.62]} r={1.05} min={towerMin} />
    {turning && <SpeedLines m={m} p={[-3.8, 5.9, 3.78]} r={1.05} f={f} />}
    {/* tangga bambu bersandar: rel + anak tangga */}
    {[-4.38, -3.22].map((x) => <B key={x} m={m.bamboo} g={cyl} p={[x, 2.5, 4.15]} s={[0.045, 5.35, 0.045]} r={[0.155, 0, 0]} />)}
    {Array.from({length: 11}, (_, i) => { const y = 0.45 + i * 0.45; return <B key={i} m={m.wood} g={cyl}
      p={[-3.8, y, 4.55 - y * 0.16]} s={[0.04, 1.2, 0.04]} r={[0, 0, Math.PI / 2]} />; })}

    {/* ===== RUMAH PAK LURAH + jam teras ===== */}
    <B m={m.cream} p={[-11.5, 1.6, -0.25]} s={[6, 3.2, 4.5]} />
    <B m={m.wood} p={[-11.5, 0.45, 2.02]} s={[6.06, 0.9, 0.1]} />
    <Roof m={m} cx={-11.5} w={6} y={3.2} z={-0.25} d={5.4} />
    <Sign m={jm} p={[-11.5, 2.62, 2.12]} w={3.4} h={0.62} text="RUMAH PAK LURAH" bg="#f4ead6" fg="#6b4226" />
    <B m={m.woodD} p={[-12.6, 1.1, 2.04]} s={[1.1, 2.2, 0.12]} />
    <B m={m.glass} p={[-10.1, 1.8, 2.04]} s={[1.3, 1.1, 0.1]} /><B m={m.woodD} p={[-10.1, 1.8, 2.11]} s={[0.08, 1.1, 0.05]} />
    <ClockFace m={m} p={[-9.6, 2.25, 2.14]} r={0.45} min={porchMin} />
    {n === 'end' && u > 0.53 && <SpeedLines m={m} p={[-9.6, 2.25, 2.3]} r={0.45} f={f} />}
    <B m={m.roofD} p={[-11.5, 2.5, 2.7]} s={[5.6, 0.12, 1.8]} r={[0.18, 0, 0]} />
    {[-14.1, -11.5, -8.9].map((x) => <B key={x} m={m.woodD} g={cyl} p={[x, 1.22, 3.42]} s={[0.09, 2.44, 0.09]} />)}
    <B m={m.yard} p={[-11.5, 0.22, 2.8]} s={[5.4, 0.45, 1.7]} /><B m={m.dirtD} p={[-11.5, 0.1, 3.85]} s={[5.4, 0.2, 0.5]} />
    <B m={m.wood} p={[-13.6, 0.62, 2.9]} s={[1.5, 0.1, 0.5]} />{/* bangku teras */}

    {/* kentongan + tiang bendera + papan pengumuman */}
    <group position={[5.9, 0, 4.4]}>
      {[-0.42, 0.42].map((x) => <B key={x} m={m.woodD} g={cyl} p={[x, 1.1, 0]} s={[0.07, 2.2, 0.07]} />)}
      <B m={m.woodD} p={[0, 2.22, 0]} s={[1.15, 0.1, 0.12]} /><B m={m.roof} p={[0, 2.42, 0]} s={[1.35, 0.09, 0.7]} r={[0.3, 0, 0]} />
      <group position={[0, 2.16, 0]} rotation={[0, 0, kentSwing]}>
        <B m={m.wood} g={cyl} p={[0, -0.68, 0]} s={[0.17, 1.15, 0.17]} />
        <B m={m.dark} g={cyl} p={[0, -0.68, 0.15]} s={[0.07, 0.8, 0.05]} />
        <B m={m.red} g={cyl} p={[0, -0.18, 0]} s={[0.185, 0.14, 0.185]} />
      </group>
      {n === 'try' && u > 0.25 && [0, 1].map((i) => { const k = ((f / 22) + i * 0.5) % 1; return <mesh key={i} geometry={torus} material={m.ring}
        position={[0, 1.48, 0.3]} scale={0.25 + k * 0.45} />; })}
    </group>
    <group position={[6.8, 0, 3.4]}>
      <B m={m.white} g={cyl} p={[0, 3.0, 0]} s={[0.05, 6.0, 0.05]} />
      <group position={[0.55, 5.55, 0]} rotation={[0, Math.sin(f * 0.09) * 0.22, Math.sin(f * 0.13) * 0.05]}>
        <B m={m.red} p={[0, 0.19, 0]} s={[1.1, 0.38, 0.03]} /><B m={m.white} p={[0, -0.19, 0]} s={[1.1, 0.38, 0.03]} />
      </group>
    </group>
    <B m={m.woodD} g={cyl} p={[7.0, 0.8, 4.9]} s={[0.06, 1.6, 0.06]} /><B m={m.woodD} g={cyl} p={[8.4, 0.8, 4.9]} s={[0.06, 1.6, 0.06]} />
    <Sign m={jm} p={[7.7, 1.72, 4.9]} w={2.2} h={0.95} text="RAPAT DESA|PUKUL 08.00" bg="#f4ead6" fg="#0e7c86" />

    {/* kelapa + pohon + pisang */}
    <Palm m={m} p={[-7.0, 0, 0.5]} /><Palm m={m} p={[7.8, 0, 1.0]} h={6.2} lean={-0.14} /><Palm m={m} p={[-16.2, 0, 3.2]} h={6.6} />
    <Tree m={jm} p={[10.5, 0, 2.2]} h={4.6} /><Tree m={jm} p={[-17.8, 0, 6.8]} h={5.2} />
    {[[8.9, 4.9], [-15.6, 5.4]].map(([x, z]) => <group key={x} position={[x, 0, z]}>
      {Array.from({length: 6}, (_, i) => { const a = i * 1.05; return <B key={i} m={i % 2 ? m.leaf : m.padi}
        p={[Math.cos(a) * 0.55, 1.15, Math.sin(a) * 0.55]} s={[1.5, 0.06, 0.4]} r={[Math.sin(a) * 0.65, -a, -Math.cos(a) * 0.65]} />; })}
    </group>)}

    {/* kursi plastik + tikar rapat (setup/relapse) */}
    {(n === 'setup' || n === 'relapse') && <>
      <B m={m.red} p={[1.4, 0.025, 5.05]} s={[5.4, 0.05, 1.7]} /><B m={m.padiY} p={[1.4, 0.04, 5.05]} s={[5.4, 0.03, 0.28]} />
      {[4.7, 5.42].map((z, r) => [-0.8, 0.12, 1.04, 1.96, 2.88, 3.8].map((x, i) =>
        <Chair key={z + ',' + x} m={m} p={[x, 0, z]} mat={[m.chairR, m.chairB, m.chairG][(i + r) % 3]} />))}
    </>}

    {/* kalender ILUSTRASI raksasa: halaman berputar + buku guru */}
    {(n === 'mech' || n === 'numbers') && <group position={[1.4, 0, 4.2]}>
      {[-1.25, 1.25].map((x) => <B key={x} m={m.woodD} g={cyl} p={[x, 1.5, -0.12]} s={[0.07, 3.0, 0.07]} />)}
      <B m={m.white} p={[0, 1.95, 0]} s={[2.7, 2.5, 0.1]} />
      <B m={m.red} p={[0, 3.02, 0.07]} s={[2.7, 0.42, 0.05]} />
      <Sign m={jm} p={[0, 3.02, 0.12]} w={2.5} h={0.4} text="KALENDER SKRIPSI" bg="#c8432a" fg="#fbf7ee" />
      {Array.from({length: 5}, (_, r) => Array.from({length: 7}, (_, c) =>
        <B key={r + ',' + c} m={(r * 7 + c) % 9 === 0 ? m.red : (r + c) % 2 ? m.toskaL : m.bamboo} p={[-1.05 + c * 0.35, 2.45 - r * 0.38, 0.07]} s={[0.29, 0.32, 0.03]} />))}
      <group position={[0, 3.2, 0.16]} rotation={[-flip * 2.4, 0, 0]}>
        <mesh geometry={plane} material={new THREE.MeshToonMaterial({color: '#fff6dd', side: THREE.DoubleSide, transparent: true, opacity: 0.5})} position={[0, -0.75, 0]} scale={[2.5, 1.5, 1]} />
      </group>
      <B m={m.toska} p={[-2.15, 1.02, 1.15]} s={[0.42, 0.09, 0.55]} r={[0.2, 0.4, 0.15]} />
    </group>}
    {n === 'turn' && <B m={m.toska} p={[-4.82, 0.78, 5.3]} s={[0.4, 0.09, 0.52]} r={[0.2, -0.4, 0.1]} />}

    {/* malam/senja: bulan, bintang, lampu menara + teras */}
    {night && <>
      <mesh geometry={sph} material={m.moon} position={[-10.5, 9.2, -8]} scale={0.95} />
      <mesh geometry={sph} material={m.moon} position={[-10.15, 9.45, -7.6]} scale={0.8} />
      {Array.from({length: 42}, (_, i) => <mesh key={i} geometry={sph} material={m.star}
        position={[-22 + (i * 37 % 44), 6.5 + (i * 13 % 7), -10 - (i % 4)]} scale={0.055 + (i % 3) * 0.02} />)}
      <Bulb m={jm} p={[-2.72, 4.55, 3.72]} /><Bulb m={jm} p={[-8.75, 2.35, 3.5]} />
    </>}
    {/* debu langkah berlari */}
    {(n === 'gag' || n === 'effect') && Array.from({length: 7}, (_, i) => {
      const k = ((f / 9) + i / 7) % 1, base = n === 'gag' ? st.people[0]?.p ?? [0, 0, 5] : [-2 + i * 1.1, 0, 6.1] as V3;
      return <mesh key={i} geometry={sph} material={m.dust} position={[base[0] - 0.35 - k * 0.8, 0.14 + k * 0.3, base[2] + Math.sin(i * 2.7) * 0.22]} scale={0.1 + k * 0.22} />;
    })}
    {crowd.length > 0 && <Crowd m={jm} items={crowd} f={f} />}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
