// ENGINE render/overlay: HD 2D graphics drawn as real DOM text + SVG ON TOP of the 3D canvas and AFTER all post-processing,
// so they are never touched by depth-of-field, bloom, grain or the whip blur, and are always as sharp as the output resolution.
// A video lists its graphics in videos/<id>/graphics.ts (GRAPHICS) and its caption keywords (HIGHLIGHT, shown yellow).
// Rules baked in: Archivo Black + black stroke, hard offset shadow, 6-10 frame pop-in, 6 frame fade-out, nothing inside the caption band (66-75 % of the height).
import React from 'react';

export type Base = {t: number; d: number; x?: number; y?: number; anim?: number};   // t = start (s, story time), d = duration (s), x/y = centre as a fraction of width/height
export type G = Base & (
  | {kind: 'tag'; text: string}                                                     // small beige tag, top-left: "ILUSTRASI"
  | {kind: 'fiksi'; text?: string}                                                  // small top-right stamp: "CERITA FIKTIF"
  | {kind: 'label'; text: string; bg?: string; fg?: string; size?: number}         // yellow call-out box
  | {kind: 'stamp'; text: string; color?: string; size?: number; rot?: number}     // big slam-in text: "2.000%", "GRATIS"
  | {kind: 'counter'; from: number; to: number; prefix?: string; suffix?: string; label?: string; color?: string; decimals?: number; size?: number}
  | {kind: 'bars'; title?: string; rows: {name: string; value: number; max?: number; color?: string}[]}
  | {kind: 'line'; title?: string; points: number[]; color?: string; xLabel?: string; yLabel?: string}
);

export type Skin = {ink: string; cream: string; yel: string; panel: string; font: string};
const DEFAULT_SKIN: Skin = {ink: '#241726', cream: '#f1e6c8', yel: '#ffd23a', panel: '#14202e', font: '"Archivo Black", Impact, sans-serif'};
/** the active skin (set by <Overlay skin=...> before the items render): each video can give its 2D graphics its own colours and font */
const S: Skin = {...DEFAULT_SKIN};
const CAPTION_BAND: [number, number] = [0.66, 0.75];
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOutBack = (x: number) => { const c1 = 1.70158, c3 = c1 + 1, t = cl(x) - 1; return 1 + c3 * t * t * t + c1 * t * t; };
const easeOutCubic = (x: number) => 1 - Math.pow(1 - cl(x), 3);
/** 1.234.567,8 (Indonesian) or 1,234,567.8 */
export const fmt = (n: number, decimals = 0, id = true) => {
  const s = Math.abs(n).toFixed(decimals), [i, d] = s.split('.'), ip = i.replace(/\B(?=(\d{3})+(?!\d))/g, id ? '.' : ',');
  return (n < 0 ? '-' : '') + ip + (d ? (id ? ',' : '.') + d : '');
};
/** vertical extent (fraction of height) a graphic occupies, used by the caption-band guard */
const extent = (g: G): [number, number] => {
  const y = g.y ?? DEF[g.kind].y, h = ({tag: 0.05, fiksi: 0.04, label: 0.1, stamp: 0.16, counter: 0.2, bars: 0.22, line: 0.26} as const)[g.kind];
  return [y - h / 2, y + h / 2];
};
const DEF: Record<G['kind'], {x: number; y: number}> = {tag: {x: 0.2, y: 0.075}, fiksi: {x: 0.82, y: 0.065}, label: {x: 0.5, y: 0.2}, stamp: {x: 0.5, y: 0.36}, counter: {x: 0.5, y: 0.3}, bars: {x: 0.5, y: 0.2}, line: {x: 0.5, y: 0.3}};
/** strings describing graphics that would sit on the caption band (empty = fine). Call from a check script or at build time. */
export const graphicsIssues = (items: G[]) => items.flatMap((g, i) => { const [a, b] = extent(g); return b > CAPTION_BAND[0] && a < CAPTION_BAND[1] ? [`graphic #${i} (${g.kind}) overlaps the caption band 66-75 %`] : []; });

const outline = (k: number, w = 9): React.CSSProperties => ({WebkitTextStroke: `${w * k}px ${S.ink}`, paintOrder: 'stroke fill', fontFamily: S.font});
const box = (k: number, bg: string, fg: string): React.CSSProperties => ({background: bg, color: fg, border: `${5 * k}px solid ${S.ink}`, borderRadius: 18 * k, boxShadow: `0 ${8 * k}px 0 rgba(0,0,0,.35)`, fontFamily: S.font});

const Item: React.FC<{g: G; u: number; rem: number; k: number; W: number; H: number}> = ({g, u, rem, k, W, H}) => {
  const d = DEF[g.kind], x = (g.x ?? d.x) * W, y = (g.y ?? d.y) * H;
  const popS = 0.3 + 0.7 * easeOutBack(u / 0.27), op = cl(u / 0.1) * cl(rem / 0.2);
  const wrap = (children: React.ReactNode, extra: React.CSSProperties = {}) => (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${popS})`, opacity: op, textAlign: 'center', whiteSpace: 'nowrap', ...extra}}>{children}</div>);
  switch (g.kind) {
    case 'tag': return wrap(<div style={{...box(k, S.cream, S.ink), fontSize: 34 * k, padding: `${8 * k}px ${22 * k}px`, letterSpacing: 1 * k}}>{g.text}</div>);
    case 'fiksi': return wrap(<div style={{...box(k, S.cream, S.ink), fontSize: 26 * k, padding: `${6 * k}px ${16 * k}px`}}>{g.text ?? 'CERITA FIKTIF'}</div>);
    case 'label': return wrap(<div style={{...box(k, g.bg ?? S.yel, g.fg ?? S.ink), fontSize: (g.size ?? 54) * k, padding: `${14 * k}px ${34 * k}px`}}>{g.text}</div>);
    case 'stamp': return wrap(<div style={{...outline(k, 12), fontSize: (g.size ?? 150) * k, color: g.color ?? '#fff', transform: `rotate(${g.rot ?? -4}deg)`, textShadow: `0 ${8 * k}px 0 rgba(0,0,0,.45)`, lineHeight: 1}}>{g.text}</div>);
    case 'counter': {
      const p = easeOutCubic(u / (g.anim ?? 1.4)), v = g.from + (g.to - g.from) * p;
      return wrap(<div>
        <div style={{...outline(k, 12), fontSize: (g.size ?? 170) * k, color: g.color ?? S.yel, lineHeight: 1, textShadow: `0 ${8 * k}px 0 rgba(0,0,0,.45)`}}>{g.prefix ?? ''}{fmt(v, g.decimals ?? 0)}{g.suffix ?? ''}</div>
        {g.label && <div style={{...box(k, S.cream, S.ink), display: 'inline-block', marginTop: 14 * k, fontSize: 40 * k, padding: `${6 * k}px ${22 * k}px`}}>{g.label}</div>}
      </div>);
    }
    case 'bars': {
      const p = easeOutCubic(u / (g.anim ?? 0.9)), wB = 0.8 * W;
      return wrap(<div style={{...box(k, S.panel, '#fff'), width: wB, padding: `${22 * k}px ${28 * k}px`, textAlign: 'left'}}>
        {g.title && <div style={{fontSize: 34 * k, marginBottom: 14 * k, color: S.cream}}>{g.title}</div>}
        {g.rows.map((r, i) => <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16 * k, marginTop: i ? 12 * k : 0}}>
          <div style={{fontSize: 30 * k, width: 190 * k}}>{r.name}</div>
          <div style={{flex: 1, height: 34 * k, background: 'rgba(255,255,255,.18)', borderRadius: 17 * k, overflow: 'hidden'}}>
            <div style={{width: `${cl(r.value / (r.max ?? 100)) * p * 100}%`, height: '100%', background: r.color ?? S.yel, borderRadius: 17 * k}} />
          </div>
          <div style={{fontSize: 30 * k, width: 110 * k, textAlign: 'right'}}>{fmt(r.value * p)}</div>
        </div>)}
      </div>, {width: wB});
    }
    case 'line': {
      const pts = g.points, mx = Math.max(...pts, 1), n = pts.length - 1, p = easeOutCubic(u / (g.anim ?? 1.6));
      const path = pts.map((v, i) => `${i ? 'L' : 'M'}${40 + (520 * i) / Math.max(n, 1)} ${250 - (200 * v) / mx}`).join(' ');
      const wB = 0.8 * W, last = pts[Math.min(n, Math.floor(p * n))];
      return wrap(<div style={{...box(k, S.panel, '#fff'), width: wB, padding: `${18 * k}px ${24 * k}px`, textAlign: 'left'}}>
        {g.title && <div style={{fontSize: 34 * k, color: S.cream, marginBottom: 6 * k}}>{g.title}</div>}
        <svg viewBox="0 0 600 290" width="100%" shapeRendering="geometricPrecision">
          <line x1="40" y1="250" x2="570" y2="250" stroke="#fff" strokeOpacity=".5" strokeWidth="4" /><line x1="40" y1="30" x2="40" y2="250" stroke="#fff" strokeOpacity=".5" strokeWidth="4" />
          <path d={path} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={g.color ?? S.yel} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          {p > 0.02 && <circle cx={40 + 520 * Math.min(1, p)} cy={250 - (200 * (last ?? 0)) / mx} r="14" fill="#fff" stroke={S.ink} strokeWidth="5" />}
          {g.xLabel && <text x="570" y="282" textAnchor="end" fill="#fff" fontSize="26" fontFamily={S.font}>{g.xLabel}</text>}
          {g.yLabel && <text x="50" y="26" fill="#fff" fontSize="26" fontFamily={S.font}>{g.yLabel}</text>}
        </svg>
      </div>, {width: wB});
    }
  }
};

export const Overlay: React.FC<{f: number; width: number; height: number; items: G[]; skin?: Partial<Skin>}> = ({f, width, height, items, skin}) => {
  Object.assign(S, DEFAULT_SKIN, skin ?? {});
  const t = f / 30, k = width / 1080;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {items.map((g, i) => (t >= g.t && t < g.t + g.d) ? <Item key={i} g={g} u={t - g.t} rem={g.t + g.d - t} k={k} W={width} H={height} /> : null)}
    </div>
  );
};
