import React from "react";

export const W = 794;
export const H = 1123;

/* ---------- ornament pieces (drawn at the top-left corner, then mirrored) ---------- */

const bez = (p0, p1, p2, p3, t) => {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
};
const tangent = (p0, p1, p2, p3, t) => {
  const a = bez(p0, p1, p2, p3, Math.max(t - 0.01, 0)), b = bez(p0, p1, p2, p3, Math.min(t + 0.01, 1));
  return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
};

function Leaf({ x, y, a, s = 1, c }) {
  return <path d="M0 0 C6 -9 18 -9 26 0 C18 9 6 9 0 0Z" transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} fill={c} />;
}

function Bloom({ x, y, r = 11, c, c2 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy={-r * 0.9} rx={r * 0.45} ry={r * 0.9} fill={c} transform={`rotate(${a})`} opacity="0.9" />)}
      <circle r={r * 0.34} fill={c2 || "#fff"} />
    </g>
  );
}

function FloralCorner({ c, c2, size = 1 }) {
  // two wavy vines hug the top and left edges, a third curls diagonally into the page
  const top = [[14, 14], [60, 2], [100, 30], [150, 12]];
  const side = [[14, 14], [2, 60], [30, 100], [12, 150]];
  const diag = [[24, 24], [60, 36], [80, 70], [112, 104]];
  const leaves = [];
  [0.2, 0.38, 0.56, 0.74, 0.92].forEach((t, i) => {
    const s = 1 - i * 0.1;
    const [x, y] = bez(...top, t), ang = tangent(...top, t);
    leaves.push(<Leaf key={`t${i}`} x={x} y={y} a={ang + (i % 2 ? 42 : -42)} s={s} c={c} />);
    const [x2, y2] = bez(...side, t), ang2 = tangent(...side, t);
    leaves.push(<Leaf key={`s${i}`} x={x2} y={y2} a={ang2 + (i % 2 ? -42 : 42)} s={s} c={c} />);
  });
  [0.3, 0.55, 0.8].forEach((t, i) => {
    const [x, y] = bez(...diag, t), ang = tangent(...diag, t);
    leaves.push(<Leaf key={`d${i}`} x={x} y={y} a={ang + (i % 2 ? 50 : -50)} s={0.85 - i * 0.1} c={c} />);
  });
  return (
    <g transform={`scale(${size})`}>
      <g fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round">
        <path d={`M${top[0]} C${top[1]} ${top[2]} ${top[3]}`} />
        <path d={`M${side[0]} C${side[1]} ${side[2]} ${side[3]}`} />
        <path d={`M${diag[0]} C${diag[1]} ${diag[2]} ${diag[3]}`} />
      </g>
      {leaves}
      <Bloom x={24} y={24} r={17} c={c} c2={c2} />
      <Bloom x={104} y={102} r={7} c={c} c2={c2} />
      <circle cx="150" cy="12" r="3.2" fill={c} />
      <circle cx="12" cy="150" r="3.2" fill={c} />
      <circle cx="118" cy="118" r="2.6" fill={c} />
    </g>
  );
}

function SwirlCorner({ c, size = 1 }) {
  return (
    <g transform={`scale(${size})`} fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round">
      <path d="M8 8 H120" />
      <path d="M8 8 V120" />
      <path d="M20 20 C20 64 44 88 88 88 C112 88 116 64 100 60 C88 57 82 72 94 76" />
      <path d="M20 20 C64 20 88 44 88 88" opacity="0.55" />
      <circle cx="120" cy="8" r="3.5" fill={c} stroke="none" />
      <circle cx="8" cy="120" r="3.5" fill={c} stroke="none" />
    </g>
  );
}

function SquareCorner({ c, size = 1 }) {
  return (
    <g transform={`scale(${size})`} fill="none" stroke={c} strokeWidth="3">
      <rect x="0" y="0" width="38" height="38" />
      <rect x="9" y="9" width="20" height="20" />
    </g>
  );
}

function FanCorner({ c, size = 1 }) {
  return (
    <g transform={`scale(${size})`} fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round">
      {[22, 38, 54].map((r) => <path key={r} d={`M${r} 0 A${r} ${r} 0 0 1 0 ${r}`} />)}
      <path d="M0 0 L40 40" />
      <path d="M0 14 C14 14 14 0 14 0" />
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={64 + i * 10} cy="4" r="1.8" fill={c} stroke="none" />)}
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx="4" cy={64 + i * 10} r="1.8" fill={c} stroke="none" />)}
    </g>
  );
}

function FleurCorner({ c, size = 1 }) {
  return (
    <g transform={`scale(${size})`} fill={c}>
      <path d="M2 2 C22 2 40 10 44 30 C34 20 20 18 10 22 C14 12 10 6 2 2Z" />
      <path d="M2 2 C2 22 10 40 30 44 C20 34 18 20 22 10 C12 14 6 10 2 2Z" opacity="0.85" />
      <circle cx="46" cy="46" r="3" />
    </g>
  );
}

// Islamic: interlaced eight-pointed star with geometric rules
function StarCorner({ c, size = 1 }) {
  return (
    <g transform={`scale(${size})`} fill="none" stroke={c} strokeWidth="1.8" strokeLinejoin="round">
      <g transform="translate(28 28)">
        <rect x="-18" y="-18" width="36" height="36" />
        <rect x="-18" y="-18" width="36" height="36" transform="rotate(45)" />
        <circle r="7" />
        <circle r="2.2" fill={c} stroke="none" />
      </g>
      <path d="M50 28 H138 M28 50 V138" />
      <path d="M50 36 H96 M36 50 V96" opacity="0.45" />
      {[78, 112, 138].map((p) => (
        <g key={p} fill={c} stroke="none">
          <path d={`M${p} 23 L${p + 5} 28 L${p} 33 L${p - 5} 28Z`} />
          <path d={`M23 ${p} L28 ${p + 5} L33 ${p} L28 ${p - 5}Z`} />
        </g>
      ))}
    </g>
  );
}

// Hindu: paisley (kalka) motif with a small vine
function PaisleyCorner({ c, c2, size = 1 }) {
  const drop = "M0 -34 C20 -26 28 0 12 22 C0 38 -24 30 -24 10 C-24 -6 -10 -10 -6 -20 C-4 -27 -2 -31 0 -34Z";
  return (
    <g transform={`scale(${size})`}>
      <g transform="translate(46 46) rotate(-135) scale(0.95)">
        <path d={drop} fill={c} />
        <path d={drop} fill="none" stroke={c2 || "#fff"} strokeWidth="1.6" transform="scale(0.68) translate(0 4)" />
        <circle cx="-2" cy="12" r="4" fill={c2 || "#fff"} />
      </g>
      <g fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round">
        <path d="M80 18 C106 6 132 26 160 14" />
        <path d="M18 80 C6 106 26 132 14 160" />
      </g>
      {[96, 122, 148].map((p, i) => (
        <g key={p}>
          <Leaf x={p} y={i % 2 ? 20 : 12} a={i % 2 ? 60 : -60} s={0.7} c={c} />
          <Leaf x={i % 2 ? 20 : 12} y={p} a={i % 2 ? 30 : 120} s={0.7} c={c} />
        </g>
      ))}
      <circle cx="170" cy="14" r="3" fill={c} />
      <circle cx="14" cy="170" r="3" fill={c} />
    </g>
  );
}

// Christian: clean olive branches along the top and left edges
function OliveCorner({ c, size = 1 }) {
  const top = [[16, 16], [60, 4], [104, 28], [152, 14]];
  const side = [[16, 16], [4, 60], [28, 104], [14, 152]];
  const leaves = [];
  [0.18, 0.34, 0.5, 0.66, 0.82, 0.96].forEach((t, i) => {
    const s = 1.05 - i * 0.1;
    const [x, y] = bez(...top, t), ang = tangent(...top, t);
    leaves.push(<Leaf key={`a${i}`} x={x} y={y} a={ang - 38} s={s} c={c} />, <Leaf key={`b${i}`} x={x} y={y} a={ang + 38} s={s} c={c} />);
    const [x2, y2] = bez(...side, t), ang2 = tangent(...side, t);
    leaves.push(<Leaf key={`c${i}`} x={x2} y={y2} a={ang2 - 38} s={s} c={c} />, <Leaf key={`d${i}`} x={x2} y={y2} a={ang2 + 38} s={s} c={c} />);
  });
  return (
    <g transform={`scale(${size})`}>
      <g fill="none" stroke={c} strokeWidth="2" strokeLinecap="round">
        <path d={`M${top[0]} C${top[1]} ${top[2]} ${top[3]}`} />
        <path d={`M${side[0]} C${side[1]} ${side[2]} ${side[3]}`} />
      </g>
      {leaves}
      <circle cx="16" cy="16" r="4.5" fill={c} />
    </g>
  );
}

// Buddhist: lotus petals opening from the corner
function LotusCorner({ c, size = 1 }) {
  return (
    <g transform={`scale(${size})`}>
      <g transform="translate(14 14)">
        {[[8, 0.35], [26, 0.6], [45, 0.95], [64, 0.6], [82, 0.35]].map(([a, o]) => (
          <g key={a} opacity={o}><Leaf x={0} y={0} a={a} s={2.3} c={c} /></g>
        ))}
        <circle r="5" fill={c} />
      </g>
      <g fill="none" stroke={c} strokeWidth="1.6" strokeLinecap="round">
        <path d="M84 14 H130" />
        <path d="M14 84 V130" />
      </g>
      <circle cx="140" cy="14" r="2.6" fill={c} />
      <circle cx="14" cy="140" r="2.6" fill={c} />
    </g>
  );
}

const CORNERS = { floral: FloralCorner, swirl: SwirlCorner, square: SquareCorner, fan: FanCorner, fleur: FleurCorner, star: StarCorner, paisley: PaisleyCorner, olive: OliveCorner, lotus: LotusCorner };

/* ---------- centre pieces ---------- */

function CrownTop({ c }) {
  const half = (
    <g fill="none" stroke={c} strokeWidth="2" strokeLinecap="round">
      <path d="M10 0 C30 -14 56 -14 74 -2 C88 8 104 8 112 -2" />
      <path d="M14 6 C34 -4 54 -2 66 8" opacity="0.7" />
      <circle cx="112" cy="-2" r="3" fill={c} stroke="none" />
    </g>
  );
  return (
    <g>
      <path d="M0 -30 C-12 -16 -12 -2 0 8 C12 -2 12 -16 0 -30Z" fill={c} />
      <path d="M-14 -22 C-28 -18 -30 -4 -16 4 C-18 -6 -14 -14 -14 -22Z M14 -22 C28 -18 30 -4 16 4 C18 -6 14 -14 14 -22Z" fill={c} opacity="0.85" />
      {half}
      <g transform="scale(-1 1)">{half}</g>
    </g>
  );
}

function SideBloom({ c, c2 }) {
  return (
    <g>
      <Bloom x={0} y={0} r={13} c={c} c2={c2} />
      <Leaf x={8} y={-4} a={-50} s={1.2} c={c} />
      <Leaf x={8} y={4} a={50} s={1.2} c={c} />
      <Leaf x={-8} y={-4} a={-130} s={1.2} c={c} />
      <Leaf x={-8} y={4} a={130} s={1.2} c={c} />
      <Leaf x={0} y={-12} a={-90} s={1.4} c={c} />
      <Leaf x={0} y={12} a={90} s={1.4} c={c} />
    </g>
  );
}

function DiamondMid({ c }) {
  return (
    <g fill={c}>
      <path d="M0 -9 L9 0 L0 9 L-9 0Z" />
      <path d="M-30 0 H-14 M14 0 H30" stroke={c} strokeWidth="2" />
      <circle cx="-38" r="3" />
      <circle cx="38" r="3" />
    </g>
  );
}

function StarMid({ c, bg }) {
  return (
    <g stroke={c} strokeWidth="2" fill="none" strokeLinejoin="round">
      <path d="M-70 0 H-24 M24 0 H70" />
      <g fill={bg}>
        <rect x="-13" y="-13" width="26" height="26" />
        <rect x="-13" y="-13" width="26" height="26" transform="rotate(45)" />
      </g>
      <circle r="3" fill={c} stroke="none" />
      <circle cx="-78" r="3" fill={c} stroke="none" />
      <circle cx="78" r="3" fill={c} stroke="none" />
    </g>
  );
}

function WheelMid({ c, bg }) {
  return (
    <g stroke={c} strokeWidth="2" fill="none">
      <path d="M-70 0 H-22 M22 0 H70" />
      <circle r="15" fill={bg} />
      <circle r="3.2" fill={c} stroke="none" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M0 -3.5 V-15" transform={`rotate(${a})`} strokeWidth="1.6" />)}
      <circle cx="-78" r="3" fill={c} stroke="none" />
      <circle cx="78" r="3" fill={c} stroke="none" />
    </g>
  );
}

/* ---------- the full-page frame ---------- */

export function Frame({ t, id = "t" }) {
  const f = t.frame;
  const c = f.color, c2 = f.color2 || f.color;
  const stroke = f.metal ? `url(#${id}-metal)` : c;
  const a = f.inset;
  const Corner = f.corner ? CORNERS[f.corner] : null;
  const cs = f.cornerSize || 1;
  const o = f.cornerOffset ?? a;
  const bg = t.page.bg.startsWith("#") ? t.page.bg : "#fff";
  const L = 28; // bevel cut
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9a6a12" />
          <stop offset="0.3" stopColor="#f6dd8a" />
          <stop offset="0.55" stopColor="#b8861b" />
          <stop offset="0.8" stopColor="#f2d472" />
          <stop offset="1" stopColor="#8d5f0f" />
        </linearGradient>
        <pattern id={`${id}-geo`} width="56" height="56" patternUnits="userSpaceOnUse">
          <g fill="none" stroke={c} strokeWidth="1" opacity={f.patternOpacity || 0.08} strokeLinejoin="round">
            <rect x="14" y="14" width="28" height="28" />
            <rect x="14" y="14" width="28" height="28" transform="rotate(45 28 28)" />
            <circle cx="28" cy="28" r="5" />
            <path d="M0 0 L8 8 M56 0 L48 8 M0 56 L8 48 M56 56 L48 48" />
          </g>
        </pattern>
        <pattern id={`${id}-paper`} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.5" fill="#000" opacity="0.05" />
          <circle cx="4" cy="4" r="0.4" fill="#000" opacity="0.04" />
        </pattern>
      </defs>
      {f.panel && <rect x={f.panel.inset} y={f.panel.inset} width={W - f.panel.inset * 2} height={H - f.panel.inset * 2} rx={f.panel.radius || 0} fill={f.panel.fill} />}
      {f.paper && <rect width={W} height={H} fill={`url(#${id}-paper)`} />}
      {f.pattern === "islamic" && <rect x={a} y={a} width={W - a * 2} height={H - a * 2} fill={`url(#${id}-geo)`} />}

      {/* border lines */}
      {f.line === "double" && (<>
        <rect x={a} y={a} width={W - a * 2} height={H - a * 2} fill="none" stroke={stroke} strokeWidth={f.w || 3} />
        <rect x={a + 9} y={a + 9} width={W - (a + 9) * 2} height={H - (a + 9) * 2} fill="none" stroke={stroke} strokeWidth="1.2" />
      </>)}
      {f.line === "single" && <rect x={a} y={a} width={W - a * 2} height={H - a * 2} fill="none" stroke={stroke} strokeWidth={f.w || 1.6} />}
      {f.line === "triple" && (<>
        <rect x={a} y={a} width={W - a * 2} height={H - a * 2} fill="none" stroke={stroke} strokeWidth={f.w || 4} />
        <rect x={a + 8} y={a + 8} width={W - (a + 8) * 2} height={H - (a + 8) * 2} fill="none" stroke={stroke} strokeWidth="1.2" />
        <rect x={a + 14} y={a + 14} width={W - (a + 14) * 2} height={H - (a + 14) * 2} fill="none" stroke={stroke} strokeWidth="0.8" />
      </>)}
      {f.line === "dotted" && (<>
        <rect x={a} y={a} width={W - a * 2} height={H - a * 2} fill="none" stroke={stroke} strokeWidth="1.4" />
        <rect x={a + 9} y={a + 9} width={W - (a + 9) * 2} height={H - (a + 9) * 2} fill="none" stroke={stroke} strokeWidth="3" strokeDasharray="0.1 7" strokeLinecap="round" />
      </>)}
      {f.line === "dashed" && <rect x={a} y={a} width={W - a * 2} height={H - a * 2} fill="none" stroke={stroke} strokeWidth="2" strokeDasharray="14 7" />}
      {f.line === "notch" && (<>
        <rect x={a} y={a} width={W - a * 2} height={H - a * 2} fill="none" stroke={stroke} strokeWidth="4" />
        <rect x={a + 8} y={a + 8} width={W - (a + 8) * 2} height={H - (a + 8) * 2} fill="none" stroke={stroke} strokeWidth="1.2" />
        {[[a, a], [W - a, a], [a, H - a], [W - a, H - a]].map(([x, y], i) => (
          <g key={i}><rect x={x - 11} y={y - 11} width="22" height="22" fill={t.page.bg.startsWith("#") ? t.page.bg : "#fff"} stroke={stroke} strokeWidth="3" /><rect x={x - 5} y={y - 5} width="10" height="10" fill="none" stroke={stroke} strokeWidth="2" /></g>
        ))}
      </>)}
      {f.line === "arch" && (<>
        <path d={`M${a + 30} ${a} H${W - a - 30} Q${W - a - 30} ${a + 30} ${W - a} ${a + 30} V${H - a - 30} Q${W - a - 30} ${H - a - 30} ${W - a - 30} ${H - a} H${a + 30} Q${a + 30} ${H - a - 30} ${a} ${H - a - 30} V${a + 30} Q${a + 30} ${a + 30} ${a + 30} ${a}Z`} fill="none" stroke={stroke} strokeWidth="2.4" />
        <rect x={a + 8} y={a + 8} width={W - (a + 8) * 2} height={H - (a + 8) * 2} rx="4" fill="none" stroke={stroke} strokeWidth="0.9" opacity="0.8" />
      </>)}
      {f.line === "bevel" && (<>
        <path d={`M${a + L} ${a} H${W - a - L} L${W - a} ${a + L} V${H - a - L} L${W - a - L} ${H - a} H${a + L} L${a} ${H - a - L} V${a + L}Z`} fill="none" stroke={stroke} strokeWidth={f.w || 3} strokeLinejoin="round" />
        <path d={`M${a + L + 8} ${a + 9} H${W - a - L - 8} L${W - a - 9} ${a + L + 8} V${H - a - L - 8} L${W - a - L - 8} ${H - a - 9} H${a + L + 8} L${a + 9} ${H - a - L - 8} V${a + L + 8}Z`} fill="none" stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
      </>)}
      {f.line === "round" && (<>
        <rect x={a} y={a} width={W - a * 2} height={H - a * 2} rx="22" fill="none" stroke={stroke} strokeWidth={f.w || 3} />
        <rect x={a + 9} y={a + 9} width={W - (a + 9) * 2} height={H - (a + 9) * 2} rx="15" fill="none" stroke={stroke} strokeWidth="1" />
      </>)}

      {/* corner ornaments */}
      {Corner && [[o, o, 1, 1], [W - o, o, -1, 1], [o, H - o, 1, -1], [W - o, H - o, -1, -1]].map(([x, y, sx, sy], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}><Corner c={f.metal ? `url(#${id}-metal)` : c} c2={c2} size={cs} /></g>
      ))}

      {/* centre ornaments */}
      {f.top === "crown" && <>
        <g transform={`translate(${W / 2} ${a + 20}) scale(1.35)`}><CrownTop c={c} /></g>
        <g transform={`translate(${W / 2} ${H - a - 20}) scale(1.35 -1.35)`}><CrownTop c={c} /></g>
      </>}
      {f.top === "diamond" && <>
        <g transform={`translate(${W / 2} ${a})`}><DiamondMid c={f.metal ? stroke : c} /></g>
        <g transform={`translate(${W / 2} ${H - a})`}><DiamondMid c={f.metal ? stroke : c} /></g>
      </>}
      {f.top === "star" && <>
        <g transform={`translate(${W / 2} ${a})`}><StarMid c={f.metal ? stroke : c} bg={bg} /></g>
        <g transform={`translate(${W / 2} ${H - a})`}><StarMid c={f.metal ? stroke : c} bg={bg} /></g>
      </>}
      {f.top === "wheel" && <>
        <g transform={`translate(${W / 2} ${a})`}><WheelMid c={c} bg={bg} /></g>
        <g transform={`translate(${W / 2} ${H - a})`}><WheelMid c={c} bg={bg} /></g>
      </>}
      {f.side === "bloom" && <>
        <g transform={`translate(${a} ${H / 2}) scale(1.35)`}><SideBloom c={c} c2={c2} /></g>
        <g transform={`translate(${W - a} ${H / 2}) scale(-1.35 1.35)`}><SideBloom c={c} c2={c2} /></g>
      </>}
    </svg>
  );
}

/* ---------- the templates ---------- */
// A template with a `religions` list is offered only to those religions; the rest are universal designs.

const gold = "#b8861b";
export const TEMPLATES = [
  { id: "golden-floral", name: "Golden Floral Border", layout: "classic", photo: "rect", page: { bg: "#ffffff", ink: "#3b2a12", head: "#8a5a0b", accent: "#b8861b", soft: "#fbf4e2", font: "'Cormorant Garamond', 'Noto Serif Devanagari', serif" }, frame: { color: gold, color2: "#f4d57a", metal: true, line: "double", inset: 40, corner: "floral", cornerSize: 1.45, side: "bloom", cornerOffset: 34 } },
  { id: "golden-corner", name: "Golden Corner Design", layout: "classic", photo: "rect", page: { bg: "#ffffff", ink: "#4a3a1a", head: "#b78a1d", accent: "#e0b44a", soft: "#fdf8ea", font: "'Lora', 'Noto Serif Devanagari', serif" }, frame: { color: "#e6b94d", line: "single", inset: 38, w: 1.6, corner: "fan", cornerSize: 1.5, cornerOffset: 38 } },
  { id: "royal-blue-crown", name: "Royal Blue Crown", layout: "centered", photo: "round", page: { bg: "linear-gradient(90deg,#c9c9c9,#e4e4e4 55%,#fbfbfb)", ink: "#12294d", head: "#0b4aa0", accent: "#0b4aa0", soft: "rgba(255,255,255,0.65)", font: "'Playfair Display', 'Noto Serif Devanagari', serif" }, frame: { color: "#0b4aa0", line: "single", inset: 40, w: 1.6, corner: "swirl", cornerSize: 1.2, top: "crown" } },
  { id: "classic-gold-frame", name: "Classic Gold Frame", layout: "classic", photo: "rect", page: { bg: "#ffffff", ink: "#3a2c14", head: "#8d6410", accent: "#a8780f", soft: "#faf3df", font: "'Playfair Display', 'Noto Serif Devanagari', serif" }, frame: { color: gold, metal: true, line: "notch", inset: 36 } },
  { id: "gradient-floral", name: "Gradient Floral", layout: "banner", photo: "round", page: { bg: "linear-gradient(90deg,#fff3b8 0%,#ffd5dc 50%,#f9b3f7 100%)", ink: "#4a2340", head: "#9b1e6f", accent: "#c0398e", soft: "rgba(255,255,255,0.55)", font: "'Poppins', 'Noto Sans Devanagari', sans-serif" }, frame: { color: "#b8861b", metal: true, line: "single", inset: 30, w: 1.6, corner: "floral", cornerSize: 1.2, cornerOffset: 30 } },
  { id: "dotted-gold", name: "Dotted Gold Lines", layout: "centered", photo: "oval", page: { bg: "#fffdf7", ink: "#46391f", head: "#a47a12", accent: "#c8a24a", soft: "#fbf5e4", font: "'Cormorant Garamond', 'Noto Serif Devanagari', serif" }, frame: { color: "#c8a24a", line: "dotted", inset: 34, corner: "fleur", cornerSize: 1.6, cornerOffset: 52 } },
  { id: "teal-gold", name: "Teal & Gold", layout: "banner", photo: "rect", page: { bg: "#1b7f9c", ink: "#f4f9fb", head: "#ffe08a", accent: "#ffd25c", onAccent: "#14495a", soft: "rgba(255,255,255,0.12)", font: "'Poppins', 'Noto Sans Devanagari', sans-serif" }, frame: { color: "#f0c24a", line: "single", inset: 26, w: 2, corner: "square", cornerSize: 1, cornerOffset: 26 } },
  { id: "silver-frame", name: "Silver Frame", layout: "sidebar", photo: "rect", page: { bg: "#ffffff", ink: "#2d3340", head: "#4b5563", accent: "#6b7280", soft: "#f3f4f6", font: "'Lora', 'Noto Serif Devanagari', serif" }, frame: { color: "#9aa0aa", line: "double", inset: 30, w: 3, paper: true } },
  { id: "cream-notch", name: "Cream Arch", layout: "classic", photo: "arch", page: { bg: "#fffdf8", ink: "#4a3c1c", head: "#8f6a0d", accent: "#a67c14", soft: "#f8f0da", font: "'Cormorant Garamond', 'Noto Serif Devanagari', serif" }, frame: { color: "#a67c14", line: "arch", inset: 34, corner: "fleur", cornerSize: 1.4, cornerOffset: 44 } },
  { id: "red-royal", name: "Red Royal", layout: "centered", photo: "arch", page: { bg: "#8f2a22", ink: "#4a2a12", head: "#8f2a22", accent: "#b8861b", soft: "#f7ecc8", font: "'Playfair Display', 'Noto Serif Devanagari', serif" }, frame: { color: "#c99a2e", color2: "#f6dd8a", line: "single", inset: 40, w: 2, panel: { inset: 22, fill: "#fbf3d5", radius: 6 }, corner: "floral", cornerSize: 1.1, cornerOffset: 38 } },
  // ---- ten more ----
  { id: "maroon-gold", name: "Maroon & Gold", layout: "banner", photo: "round", page: { bg: "#fffaf0", ink: "#3a1f1f", head: "#7a1f2b", accent: "#7a1f2b", soft: "#f8ecd8", font: "'Playfair Display', 'Noto Serif Devanagari', serif" }, frame: { color: "#7a1f2b", color2: "#c9a24a", line: "triple", inset: 32, w: 5, corner: "square", cornerSize: 0.8, cornerOffset: 32 } },
  { id: "emerald-leaf", name: "Emerald Leaf", layout: "sidebar", photo: "round", page: { bg: "#fbfffb", ink: "#17382a", head: "#0f6b4a", accent: "#0f8a5f", soft: "#e8f5ee", font: "'Lora', 'Noto Serif Devanagari', serif" }, frame: { color: "#0f8a5f", line: "single", inset: 34, w: 1.6, corner: "floral", cornerSize: 1.2, cornerOffset: 34 } },
  { id: "peach-blossom", name: "Peach Blossom", layout: "centered", photo: "oval", page: { bg: "linear-gradient(180deg,#fff1e8,#ffe0d2)", ink: "#5a2e22", head: "#c2552f", accent: "#d9734e", soft: "rgba(255,255,255,0.6)", font: "'Cormorant Garamond', 'Noto Serif Devanagari', serif" }, frame: { color: "#d9734e", line: "round", inset: 32, w: 2.4, corner: "floral", cornerSize: 1.1, cornerOffset: 30 } },
  { id: "navy-gold-bar", name: "Navy & Gold", layout: "banner", photo: "rect", page: { bg: "#ffffff", ink: "#16213e", head: "#16213e", accent: "#b8861b", soft: "#eef1f8", font: "'Poppins', 'Noto Sans Devanagari', sans-serif" }, frame: { color: "#16213e", color2: "#b8861b", line: "double", inset: 28, w: 4, corner: "square", cornerSize: 0.7, cornerOffset: 28 } },
  { id: "rose-gold", name: "Rose Gold", layout: "classic", photo: "round", page: { bg: "#fff8f6", ink: "#4d2c2c", head: "#b76e79", accent: "#b76e79", soft: "#fdeceb", font: "'Cormorant Garamond', 'Noto Serif Devanagari', serif" }, frame: { color: "#b76e79", color2: "#f0c4c0", line: "double", inset: 36, w: 2.4, corner: "swirl", cornerSize: 1.15, cornerOffset: 36 } },
  { id: "lavender-mist", name: "Lavender Mist", layout: "sidebar", photo: "oval", page: { bg: "linear-gradient(180deg,#f7f2ff,#ece3fb)", ink: "#2f2350", head: "#5b3fa6", accent: "#7a5bc7", soft: "rgba(255,255,255,0.65)", font: "'Poppins', 'Noto Sans Devanagari', sans-serif" }, frame: { color: "#7a5bc7", line: "round", inset: 30, w: 2, corner: "fan", cornerSize: 1.2, cornerOffset: 30 } },
  { id: "saffron-om", name: "Saffron Heritage", religions: ["hindu"], layout: "centered", photo: "arch", page: { bg: "#fffaf0", ink: "#4a2a0a", head: "#d2691e", accent: "#e8830f", soft: "#fff0d6", font: "'Playfair Display', 'Noto Serif Devanagari', serif" }, frame: { color: "#e8830f", color2: "#7a1f2b", line: "triple", inset: 34, w: 4, top: "diamond", corner: "fleur", cornerSize: 1.6, cornerOffset: 46 } },
  { id: "minimal-line", name: "Minimal Line", layout: "classic", photo: "rect", page: { bg: "#ffffff", ink: "#222222", head: "#111111", accent: "#555555", soft: "#f5f5f5", font: "'Poppins', 'Noto Sans Devanagari', sans-serif" }, frame: { color: "#222222", line: "single", inset: 34, w: 1.2 } },
  { id: "forest-dashed", name: "Forest Dashed", layout: "banner", photo: "round", page: { bg: "#f6faf4", ink: "#223322", head: "#2f5d34", accent: "#4a7c4f", soft: "#e4efe1", font: "'Lora', 'Noto Serif Devanagari', serif" }, frame: { color: "#4a7c4f", line: "dashed", inset: 30, corner: "fleur", cornerSize: 1.5, cornerOffset: 44 } },
  { id: "midnight-gold", name: "Midnight Gold", layout: "centered", photo: "round", page: { bg: "#10172a", ink: "#f2ead2", head: "#f0cf73", accent: "#e1b84a", soft: "rgba(255,255,255,0.07)", font: "'Playfair Display', 'Noto Serif Devanagari', serif" }, frame: { color: "#e1b84a", metal: true, line: "double", inset: 32, w: 3, top: "crown", corner: "swirl", cornerSize: 1.15, cornerOffset: 32 } },
  // ---- religion-specific designs ----
  { id: "hindu-paisley", name: "Paisley Gold", religions: ["hindu"], layout: "classic", photo: "arch", page: { bg: "#fffaf0", ink: "#4a2a0a", head: "#8f2a22", accent: "#b8861b", soft: "#fdf1d6", font: "'Cormorant Garamond', 'Noto Serif Devanagari', serif" }, frame: { color: gold, color2: "#f4d57a", metal: true, line: "double", inset: 34, w: 3, corner: "paisley", cornerSize: 1.05, cornerOffset: 36, top: "diamond" } },
  { id: "hindu-vivah", name: "Vivah Maroon", religions: ["hindu"], layout: "centered", photo: "oval", page: { bg: "#7a1f2b", ink: "#4a2a12", head: "#7a1f2b", accent: "#b8861b", soft: "#f7ecc8", font: "'Playfair Display', 'Noto Serif Devanagari', serif" }, frame: { color: "#d9b24a", color2: "#f6dd8a", line: "single", inset: 38, w: 2, panel: { inset: 22, fill: "#fff6dd", radius: 6 }, corner: "paisley", cornerSize: 1, cornerOffset: 36, top: "crown" } },
  { id: "islamic-emerald", name: "Emerald Geometry", religions: ["muslim"], layout: "classic", photo: "arch", page: { bg: "#f7fbf8", ink: "#123326", head: "#0f5c45", accent: "#0f7a5a", soft: "#e3f2ea", font: "'Lora', 'Noto Naskh Arabic', serif" }, frame: { color: "#0f7a5a", line: "bevel", inset: 32, w: 3, corner: "star", cornerSize: 1.05, cornerOffset: 38, pattern: "islamic", top: "star" } },
  { id: "islamic-midnight", name: "Midnight Arabesque", religions: ["muslim"], layout: "centered", photo: "arch", page: { bg: "#0c1b33", ink: "#eef3f8", head: "#e6c76a", accent: "#d4af37", soft: "rgba(255,255,255,0.07)", font: "'Playfair Display', 'Noto Naskh Arabic', serif" }, frame: { color: "#d4af37", metal: true, line: "bevel", inset: 32, w: 3, corner: "star", cornerSize: 1.05, cornerOffset: 38, pattern: "islamic", patternOpacity: 0.14, top: "star" } },
  { id: "islamic-ivory", name: "Ivory Star", religions: ["muslim"], layout: "banner", photo: "round", page: { bg: "#fffdf6", ink: "#23312f", head: "#1d4e5f", accent: "#1d6a7a", onAccent: "#ffffff", soft: "#e8f2f3", font: "'Poppins', 'Noto Naskh Arabic', sans-serif" }, frame: { color: "#1d6a7a", color2: "#c9a24a", line: "double", inset: 28, w: 3, corner: "star", cornerSize: 0.9, cornerOffset: 34, pattern: "islamic", patternOpacity: 0.08 } },
  { id: "christian-olive", name: "Olive Grace", religions: ["christian"], layout: "centered", photo: "oval", page: { bg: "#fcfdf9", ink: "#2f3a28", head: "#4d6b3c", accent: "#6b8f4f", soft: "#eef4e6", font: "'Cormorant Garamond', serif" }, frame: { color: "#6b8f4f", line: "single", inset: 32, w: 1.5, corner: "olive", cornerSize: 1.15, cornerOffset: 32 } },
  { id: "christian-ivory", name: "Ivory & Gold", religions: ["christian"], layout: "classic", photo: "rect", page: { bg: "#fffdf8", ink: "#3a3326", head: "#7d6218", accent: "#a98a2c", soft: "#f8f1dc", font: "'Playfair Display', serif" }, frame: { color: "#a98a2c", line: "double", inset: 34, w: 2, corner: "fleur", cornerSize: 1.15, cornerOffset: 34 } },
  { id: "christian-blue", name: "Serene Blue", religions: ["christian"], layout: "sidebar", photo: "round", page: { bg: "#f5f9ff", ink: "#1c2c4a", head: "#2c5aa0", accent: "#4a78c2", soft: "#e6eefb", font: "'Lora', serif" }, frame: { color: "#4a78c2", line: "round", inset: 30, w: 2, corner: "olive", cornerSize: 1, cornerOffset: 30 } },
  { id: "sikh-kesari", name: "Kesari & Navy", religions: ["sikh"], layout: "banner", photo: "round", page: { bg: "#fffaf0", ink: "#10224d", head: "#0b2a6b", accent: "#0b2a6b", onAccent: "#ffd166", soft: "#fff0d2", font: "'Poppins', 'Noto Sans Gurmukhi', sans-serif" }, frame: { color: "#e8830f", color2: "#0b2a6b", line: "triple", inset: 30, w: 4, corner: "square", cornerSize: 0.8, cornerOffset: 30 } },
  { id: "sikh-royal", name: "Royal Blue & Saffron", religions: ["sikh"], layout: "classic", photo: "rect", page: { bg: "#fffdf7", ink: "#14234a", head: "#0b2a6b", accent: "#e07b00", soft: "#fdf0d8", font: "'Lora', 'Noto Sans Gurmukhi', serif" }, frame: { color: "#0b2a6b", color2: "#e07b00", line: "double", inset: 34, w: 3, corner: "fan", cornerSize: 1, cornerOffset: 34 } },
  { id: "buddhist-lotus", name: "Lotus Saffron", religions: ["buddhist"], layout: "centered", photo: "round", page: { bg: "#fffaf0", ink: "#4a2a0a", head: "#a14a00", accent: "#d9822b", soft: "#fdeccd", font: "'Cormorant Garamond', 'Noto Serif Devanagari', serif" }, frame: { color: "#d9822b", line: "double", inset: 34, w: 2.4, corner: "lotus", cornerSize: 1, cornerOffset: 34, top: "wheel" } },
  { id: "buddhist-serene", name: "Serene Maroon", religions: ["buddhist"], layout: "classic", photo: "oval", page: { bg: "#fffdf8", ink: "#3a1f1f", head: "#7a2a22", accent: "#a5522b", soft: "#f7e9dc", font: "'Lora', 'Noto Serif Devanagari', serif" }, frame: { color: "#8a3b2b", line: "round", inset: 34, w: 2, corner: "lotus", cornerSize: 0.9, cornerOffset: 32, top: "wheel" } },
  { id: "jain-saffron", name: "Jain Saffron", religions: ["jain"], layout: "classic", photo: "rect", page: { bg: "#fffdf6", ink: "#3d2410", head: "#b45309", accent: "#e07b00", soft: "#fff0d6", font: "'Playfair Display', 'Noto Serif Devanagari', serif" }, frame: { color: "#e07b00", line: "double", inset: 34, w: 2.6, corner: "fan", cornerSize: 1, cornerOffset: 34 } },
  { id: "jain-pure", name: "Pure White & Gold", religions: ["jain"], layout: "sidebar", photo: "round", page: { bg: "#ffffff", ink: "#3a2f1a", head: "#8d6410", accent: "#c8a24a", soft: "#fbf5e4", font: "'Cormorant Garamond', 'Noto Serif Devanagari', serif" }, frame: { color: "#c8a24a", line: "round", inset: 32, w: 2, corner: "square", cornerSize: 0.9, cornerOffset: 32 } },
  { id: "other-elegant", name: "Universal Elegance", religions: ["other"], layout: "classic", photo: "rect", page: { bg: "#ffffff", ink: "#1f2937", head: "#1e3a5f", accent: "#3f6fa3", soft: "#eef3f9", font: "'Lora', serif" }, frame: { color: "#3f6fa3", line: "double", inset: 34, w: 2.4, corner: "square", cornerSize: 0.9, cornerOffset: 34 } },
];

// Templates for one religion: its own designs first, then the universal ones.
export function templatesForReligion(key) {
  const specific = TEMPLATES.filter((x) => x.religions?.includes(key));
  const universal = TEMPLATES.filter((x) => !x.religions);
  return { specific, universal, all: [...specific, ...universal] };
}

export function TemplateThumb({ t, active }) {
  return (
    <div className={`relative aspect-[794/1123] w-full overflow-hidden rounded-lg border-2 transition ${active ? "border-blue-600 shadow-lg ring-2 ring-blue-200" : "border-slate-200 hover:border-blue-300"}`} style={{ background: t.page.bg }}>
      <Frame t={t} id={`th-${t.id}`} />
    </div>
  );
}
