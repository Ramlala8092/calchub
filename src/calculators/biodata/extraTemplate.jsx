import React, { useEffect, useRef, useState } from "react";
import { W, H } from "./templates";

/*
  Extra templates (3D-style cards and flat 2D designs).
  They use the same shape as the templates in ./templates (id, name, layout, photo, frame, page)
  plus  extra: true  and  fr: "<frame key>"  so the page knows which frame to draw.
*/

const abs = { position: "absolute" };

const Card = ({ inset, bg, radius = 14, border, shadow, extra }) => (
  <div style={{ ...abs, left: inset, right: inset, top: inset, bottom: inset, background: bg, borderRadius: radius, border, boxShadow: shadow, ...extra }} />
);

const Corners = ({ c, m, s }) => (
  <svg width={W} height={H} style={abs}>
    <path d={`M${m} ${m}h${s}l${-s} ${s}z`} fill={c} />
    <path d={`M${W - m} ${m}h${-s}l${s} ${s}z`} fill={c} />
    <path d={`M${m} ${H - m}h${s}l${-s} ${-s}z`} fill={c} />
    <path d={`M${W - m} ${H - m}h${-s}l${s} ${-s}z`} fill={c} />
  </svg>
);

const Flower = ({ x, y, s = 1, c = "#f9a8c4", d = "#db2777" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <ellipse key={a} cx="0" cy="-24" rx="13" ry="26" fill={c} opacity="0.85" transform={`rotate(${a})`} />
    ))}
    <circle r="10" fill={d} />
  </g>
);

const wavePaths = (color) => (
  <>
    <path d={`M0 0H${W}V60C${W * 0.8} 110 ${W * 0.6} 20 ${W * 0.35} 60S${W * 0.1} 90 0 55Z`} fill={color} opacity="0.3" />
    <path d={`M0 0H${W}V36C${W * 0.75} 78 ${W * 0.5} 10 ${W * 0.25} 40S${W * 0.08} 60 0 34Z`} fill={color} />
  </>
);

const FRAMES = {
  // 3D: dark backdrop, a tilted sheet behind and a raised gold-edged card
  royal: () => (
    <>
      <div style={{ ...abs, left: 34, right: 34, top: 42, bottom: 30, background: "#e2d6bb", borderRadius: 14, transform: "rotate(-1.2deg)", boxShadow: "0 10px 25px rgba(0,0,0,.4)" }} />
      <Card inset={28} bg="linear-gradient(145deg,#fffdf7,#f4ead6)" border="2px solid #b8862b" shadow="0 22px 40px rgba(0,0,0,.5), inset 0 0 0 6px #fffaf0, inset 0 0 0 7.5px #b8862b" />
    </>
  ),
  // 3D: green backdrop, embossed cream card with gold corners
  emerald: () => (
    <>
      <Card inset={24} bg="#fbf8ef" radius={10} border="3px solid #c9a24b" shadow="0 18px 36px rgba(0,0,0,.5), inset 0 0 0 7px #fbf8ef, inset 0 0 0 8.5px #0f6b43" />
      <Corners c="#0f6b43" m={24} s={70} />
      <Corners c="#c9a24b" m={24} s={38} />
    </>
  ),
  // 3D: soft glass panel floating over colour blobs
  glass: () => (
    <>
      <div style={{ ...abs, width: 420, height: 420, borderRadius: "50%", left: -140, top: -120, background: "radial-gradient(circle,rgba(255,255,255,.85),rgba(255,255,255,0) 70%)" }} />
      <div style={{ ...abs, width: 380, height: 380, borderRadius: "50%", right: -120, top: 120, background: "radial-gradient(circle,rgba(255,120,170,.55),rgba(255,120,170,0) 70%)" }} />
      <div style={{ ...abs, width: 460, height: 460, borderRadius: "50%", right: -150, bottom: -150, background: "radial-gradient(circle,rgba(127,90,240,.6),rgba(127,90,240,0) 70%)" }} />
      <Card inset={30} bg="rgba(255,255,255,.8)" radius={22} border="1.5px solid rgba(255,255,255,.95)" shadow="0 16px 40px rgba(80,40,120,.28)" />
    </>
  ),
  // 2D: blue waves at top and bottom
  wave: () => (
    <svg width={W} height={H} style={abs}>
      {wavePaths("#1c7ed6")}
      <g transform={`rotate(180 ${W / 2} ${H / 2})`}>{wavePaths("#1c7ed6")}</g>
    </svg>
  ),
  // 2D: flat geometric corners
  sunset: () => (
    <>
      <div style={{ ...abs, left: 22, right: 22, top: 22, bottom: 22, border: "1.5px solid rgba(234,88,12,.5)" }} />
      <Corners c="#fdba74" m={0} s={135} />
      <Corners c="#ea580c" m={0} s={104} />
    </>
  ),
  // 2D: pink flowers in the corners
  blush: () => (
    <>
      <div style={{ ...abs, left: 18, right: 18, top: 18, bottom: 18, border: "1.5px solid #f4a6bf", borderRadius: 18 }} />
      <svg width={W} height={H} style={abs}>
        <Flower x={30} y={30} s={0.8} />
        <Flower x={W - 30} y={30} s={0.8} c="#fbc3d5" d="#be185d" />
        <Flower x={30} y={H - 30} s={0.8} c="#fbc3d5" d="#be185d" />
        <Flower x={W - 30} y={H - 30} s={0.8} />
      </svg>
    </>
  ),
  // 2D: black and gold double line
  blackgold: () => (
    <>
      <div style={{ ...abs, left: 22, right: 22, top: 22, bottom: 22, border: "2px solid #d4a63c" }} />
      <div style={{ ...abs, left: 30, right: 30, top: 30, bottom: 30, border: "1px solid #d4a63c" }} />
      {[{ left: 16, top: 16 }, { right: 16, top: 16 }, { left: 16, bottom: 16 }, { right: 16, bottom: 16 }].map((p, i) => (
        <div key={i} style={{ ...abs, ...p, width: 12, height: 12, background: "#d4a63c", transform: "rotate(45deg)" }} />
      ))}
    </>
  ),
  // 3D: stacked paper with a folded corner
  fold: () => (
    <>
      <div style={{ ...abs, left: 34, right: 26, top: 36, bottom: 34, background: "#f1f4f8", transform: "rotate(.8deg)", boxShadow: "0 8px 18px rgba(30,41,59,.25)" }} />
      <Card inset={30} bg="#ffffff" radius={4} shadow="0 20px 40px rgba(30,41,59,.35)" />
      <svg width={W} height={H} style={abs}>
        <defs>
          <linearGradient id="x-fold-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#b9c2d0" />
          </linearGradient>
        </defs>
        <path d={`M${W - 100} 30L${W - 30} 30L${W - 30} 100Z`} fill="#e3e7ed" />
        <path d={`M${W - 100} 30L${W - 100} 100L${W - 30} 100Z`} fill="url(#x-fold-g)" />
      </svg>
    </>
  ),
};

export function ExtraFrame({ t }) {
  const F = FRAMES[t.fr];
  return F ? <F /> : null;
}

const mk = (id, name, fr, layout, photo, inset, page) => ({ id, name, fr, layout, photo, extra: true, frame: { inset }, page });

export const EXTRA_TEMPLATES = [
  mk("x-royal3d", "Royal 3D Card", "royal", "classic", "rect", 28, { bg: "linear-gradient(160deg,#1c2541,#0b132b)", ink: "#2b2b2b", head: "#7a5a12", accent: "#b8862b", soft: "#f3e7c9", onAccent: "#fff", font: "'Lora', serif" }),
  mk("x-emerald3d", "Emerald Gold 3D", "emerald", "banner", "round", 26, { bg: "linear-gradient(160deg,#0f5132,#052e1b)", ink: "#1f2a24", head: "#0f5132", accent: "#0f6b43", soft: "#e3f1e8", onAccent: "#fff", font: "'Poppins', sans-serif" }),
  mk("x-glass3d", "Rose Glass 3D", "glass", "centered", "oval", 30, { bg: "linear-gradient(135deg,#a18cd1,#fbc2eb 55%,#fad0c4)", ink: "#3b2f4a", head: "#6b3fa0", accent: "#8e54c9", soft: "#efe3fb", onAccent: "#fff", font: "'Playfair Display', serif" }),
  mk("x-fold3d", "Paper Fold 3D", "fold", "classic", "rect", 30, { bg: "linear-gradient(180deg,#e9edf2,#cfd6df)", ink: "#1f2937", head: "#1e3a8a", accent: "#2f4fb4", soft: "#e7ecf8", onAccent: "#fff", font: "'Poppins', sans-serif" }),
  mk("x-wave2d", "Ocean Wave", "wave", "sidebar", "round", 46, { bg: "#f7fbff", ink: "#17324d", head: "#0b5394", accent: "#1c7ed6", soft: "#e3f0fc", onAccent: "#fff", font: "'Poppins', sans-serif" }),
  mk("x-sunset2d", "Sunset Corners", "sunset", "classic", "arch", 30, { bg: "#fff8f0", ink: "#3a2a22", head: "#c2410c", accent: "#ea580c", soft: "#ffedd5", onAccent: "#fff", font: "'Lora', serif" }),
  mk("x-blush2d", "Blush Flowers", "blush", "centered", "round", 32, { bg: "#fff1f4", ink: "#4a2c35", head: "#be185d", accent: "#db2777", soft: "#fde2ea", onAccent: "#fff", font: "'Lora', serif" }),
  mk("x-blackgold2d", "Black & Gold", "blackgold", "banner", "rect", 30, { bg: "#0e0e0e", ink: "#f1e6c4", head: "#e6c068", accent: "#d4a63c", soft: "#1d1a12", onAccent: "#111111", font: "'Playfair Display', serif" }),
];

export function ExtraThumb({ t, active }) {
  const ref = useRef(null);
  const [s, setS] = useState(0.2);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const u = () => setS(el.clientWidth / W);
    u();
    const ro = new ResizeObserver(u);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const bars = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <span ref={ref} className={`relative block w-full overflow-hidden rounded-lg border-2 ${active ? "border-blue-600" : "border-slate-200"}`} style={{ aspectRatio: `${W} / ${H}`, background: "#fff" }}>
      <span style={{ display: "block", position: "relative", width: W, height: H, transform: `scale(${s})`, transformOrigin: "top left", background: t.page.bg }}>
        <ExtraFrame t={t} />
        <span style={{ ...abs, display: "block", left: W * 0.3, right: W * 0.3, top: 120, height: 34, borderRadius: 8, background: t.page.head, opacity: 0.75 }} />
        {bars.map((i) => (
          <span key={i} style={{ ...abs, display: "block", left: 100, width: i % 2 ? 300 : 420, top: 230 + i * 80, height: 20, borderRadius: 6, background: t.page.ink, opacity: 0.22 }} />
        ))}
      </span>
    </span>
  );
}