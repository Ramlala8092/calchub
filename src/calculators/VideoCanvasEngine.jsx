

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CATEGORIES } from '../data/templatesData';

const W = 720;
const H = 1280;
const TAU = Math.PI * 2;
const rand = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const ease = (p) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
const COLORS = ['#ff006e', '#ffbe0b', '#3a86ff', '#06d6a0', '#8338ec', '#fb5607'];

/* ---------- Music: notes are MIDI numbers, 0 is a rest ---------- */
const PRESETS = {
  festive: { beat: 0.28, wave: 'triangle', melody: [72, 76, 79, 76, 81, 79, 76, 74, 72, 74, 76, 79, 76, 74, 72, 0], chords: [[48, 55], [53, 60], [55, 62], [48, 55]], drum: 2 },
  shehnai: { beat: 0.42, wave: 'sawtooth', melody: [67, 69, 71, 74, 73, 71, 69, 71, 67, 66, 67, 69, 71, 69, 67, 0], chords: [[43, 50]], drum: 4, vibrato: true },
  piano: { beat: 0.45, wave: 'sine', melody: [76, 79, 83, 79, 74, 79, 81, 0, 72, 76, 79, 76, 71, 74, 79, 0], chords: [[52, 59], [55, 62], [48, 55], [50, 57]] },
  party: { beat: 0.23, wave: 'square', melody: [69, 0, 72, 69, 76, 0, 74, 72, 69, 0, 72, 74, 76, 79, 76, 0], chords: [[45, 52], [41, 48], [48, 55], [43, 50]], drum: 2 },
  ambient: { beat: 0.6, wave: 'sine', melody: [62, 65, 69, 72, 69, 67, 65, 0], chords: [[50, 57, 65], [46, 53, 62]] },
};

function playAudio(ac, out, { preset, buffer, start, duration }) {
  const master = ac.createGain();
  const t0 = ac.currentTime + 0.05;
  const nodes = [];
  master.gain.setValueAtTime(0.8, t0);
  master.gain.setValueAtTime(0.8, t0 + duration - 1);
  master.gain.linearRampToValueAtTime(0, t0 + duration);
  master.connect(out);

  const tone = (midi, at, len, type, vol, vibrato) => {
    if (!midi || at >= duration) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const filter = ac.createBiquadFilter();
    osc.type = type;
    osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    filter.type = 'lowpass';
    filter.frequency.value = 2200;
    gain.gain.setValueAtTime(0, t0 + at);
    gain.gain.linearRampToValueAtTime(vol, t0 + at + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + at + len);
    osc.connect(filter).connect(gain).connect(master);
    if (vibrato) {
      const lfo = ac.createOscillator();
      const depth = ac.createGain();
      lfo.frequency.value = 5.5;
      depth.gain.value = 5;
      lfo.connect(depth).connect(osc.frequency);
      lfo.start(t0 + at);
      lfo.stop(t0 + at + len);
      nodes.push(lfo);
    }
    osc.start(t0 + at);
    osc.stop(t0 + at + len);
    nodes.push(osc);
  };

  if (buffer) {
    const src = ac.createBufferSource();
    const offset = Math.min(Math.max(0, start || 0), Math.max(0, buffer.duration - 0.1));
    src.buffer = buffer;
    src.loop = true;
    src.loopStart = offset;
    src.loopEnd = buffer.duration;
    src.connect(master);
    src.start(t0, offset);
    src.stop(t0 + duration);
    nodes.push(src);
  } else {
    const p = PRESETS[preset] || PRESETS.festive;
    const vol = p.wave === 'sine' ? 0.22 : p.wave === 'triangle' ? 0.18 : 0.08;
    for (let i = 0; i * p.beat < duration; i++) {
      const at = i * p.beat;
      tone(p.melody[i % p.melody.length], at, p.beat * 1.6, p.wave, vol, p.vibrato);
      if (i % 4 === 0) {
        p.chords[(i / 4) % p.chords.length].forEach((n) => tone(n, at, p.beat * 4, 'sine', 0.09));
      }
      if (p.drum && i % p.drum === 0) tone(36, at, 0.18, 'sine', 0.35);
    }
  }
  return () => {
    nodes.forEach((n) => { try { n.stop(); } catch (e) { /* already stopped */ } n.disconnect(); });
    master.disconnect();
  };
}

/* ---------- Drawing ---------- */
function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); } else ctx.stroke();
}

function drawBackground(ctx, tpl, t) {
  const g = ctx.createLinearGradient(W / 2 + Math.sin(t * 0.6) * 300, 0, W / 2 - Math.sin(t * 0.6) * 300, H);
  tpl.bgGradient.forEach((c, i) => g.addColorStop(i / (tpl.bgGradient.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawMandala(ctx, x, y, r, t, color, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 0.12);
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    ctx.rotate(TAU / 16);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.7, r * 0.11, r * 0.3, 0, 0, TAU);
    ctx.stroke();
    circle(ctx, 0, -r * 1.08, 4, color);
  }
  [0.4, 0.55, 1].forEach((k) => circle(ctx, 0, 0, r * k));
  ctx.restore();
}

function drawBorder(ctx, style, color, t) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  const corners = [[44, 44, 1, 1], [W - 44, 44, -1, 1], [44, H - 44, 1, -1], [W - 44, H - 44, -1, -1]];
  if (style === 'neon-glow') {
    ctx.shadowColor = color;
    ctx.shadowBlur = 20 + Math.sin(t * 4) * 10;
    ctx.lineWidth = 6;
    ctx.strokeRect(30, 30, W - 60, H - 60);
  } else if (style === 'minimal-double') {
    ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(44, 44, W - 88, H - 88);
  } else if (style === 'royal-arch') {
    [30, 46].forEach((m) => {
      ctx.beginPath();
      ctx.moveTo(m, H - m);
      ctx.lineTo(m, 250);
      ctx.quadraticCurveTo(m, 110, 200, 90);
      ctx.quadraticCurveTo(320, 75, W / 2, m);
      ctx.quadraticCurveTo(400, 75, W - 200, 90);
      ctx.quadraticCurveTo(W - m, 110, W - m, 250);
      ctx.lineTo(W - m, H - m);
      ctx.closePath();
      ctx.stroke();
    });
  } else if (style === 'floral-frame') {
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    corners.forEach(([x, y, dx, dy]) => {
      [[0, 0, 26], [70, 4, 15], [4, 70, 15], [125, 0, 9], [0, 125, 9]].forEach(([ox, oy, r]) => {
        const cx = x + ox * dx;
        const cy = y + oy * dy;
        for (let p = 0; p < 6; p++) {
          const a = (p * TAU) / 6 + t * 0.3;
          circle(ctx, cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7, r * 0.55, p % 2 ? '#f9a8c9' : '#f472a6');
        }
        circle(ctx, cx, cy, r * 0.4, '#fbbf24');
      });
    });
  } else {
    ctx.strokeRect(30, 30, W - 60, H - 60);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(44, 44, W - 88, H - 88);
    corners.forEach(([x, y, dx, dy]) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(dx, dy);
      ctx.lineWidth = 3;
      [40, 68, 96].forEach((r) => { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI / 2); ctx.stroke(); });
      circle(ctx, 24, 24, 8, color);
      ctx.restore();
    });
  }
  ctx.restore();
}

function drawParticles(ctx, type, accent, t) {
  ctx.save();
  if (type === 'fireworks') {
    for (let b = 0; b < 5; b++) {
      const age = (t + b * 0.47) % 2.2;
      const seed = b * 31 + Math.floor((t + b * 0.47) / 2.2) * 7;
      const x = 100 + rand(seed) * 520;
      const y = 120 + rand(seed + 1) * 500;
      const color = b % 2 ? accent : COLORS[seed % COLORS.length];
      ctx.globalAlpha = Math.max(0, 1 - age / 1.8);
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * TAU;
        const d = ease(age / 1.8) * (110 + rand(seed + i) * 70);
        circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d + age * age * 25, 3.5, color);
      }
    }
  } else if (type === 'gulal-splash') {
    for (let i = 0; i < 12; i++) {
      const age = (t * 0.45 + rand(i)) % 1;
      const x = i % 2 ? rand(i + 3) * 200 : W - rand(i + 3) * 200;
      const y = rand(i + 9) * H;
      const r = 30 + ease(age) * 150;
      const color = COLORS[i % COLORS.length];
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color + 'cc');
      g.addColorStop(1, color + '00');
      ctx.globalAlpha = 1 - age;
      circle(ctx, x, y, r, g);
      for (let d = 0; d < 14; d++) {
        const a = rand(i * 20 + d) * TAU;
        const dist = r * (0.5 + rand(d + i));
        circle(ctx, x + Math.cos(a) * dist, y + Math.sin(a) * dist, 2 + rand(d) * 6, color);
      }
    }
  } else {
    for (let i = 0; i < 45; i++) {
      const speed = 50 + rand(i + 1) * 90;
      const fall = (rand(i + 2) * H + t * speed) % H;
      const x = rand(i + 3) * W + Math.sin(t * 1.5 + i) * 30;
      const s = 6 + rand(i + 4) * 10;
      ctx.globalAlpha = 0.75;
      ctx.save();
      if (type === 'rose-petals') {
        ctx.translate(x, fall);
        ctx.rotate(t + i);
        ctx.fillStyle = i % 2 ? '#e11d48' : '#fb7185';
        ctx.beginPath();
        ctx.ellipse(0, 0, s, s * 0.55, 0, 0, TAU);
        ctx.fill();
      } else if (type === 'floating-hearts') {
        ctx.translate(x, H - fall);
        ctx.scale(s / 10, s / 10);
        ctx.fillStyle = i % 3 ? '#ff8fab' : accent;
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.bezierCurveTo(-16, -3, -7, -15, 0, -6);
        ctx.bezierCurveTo(7, -15, 16, -3, 0, 8);
        ctx.fill();
      } else {
        ctx.translate(x, rand(i + 2) * H);
        ctx.globalAlpha = Math.abs(Math.sin(t * 2 + i));
        ctx.fillStyle = accent;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const r = k % 2 ? s * 0.22 : s;
          ctx.lineTo(Math.cos((k * TAU) / 8) * r, Math.sin((k * TAU) / 8) * r);
        }
        ctx.fill();
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawPhoto(ctx, img, shape, accent, t) {
  const box = { circle: [180, 300, 360, 360], frame: [130, 300, 460, 360], arch: [170, 285, 380, 400], polaroid: [165, 300, 390, 350] }[shape];
  const [x, y, w, h] = box;
  const p = ease((t - 0.5) / 1);
  ctx.save();
  ctx.globalAlpha = p;
  ctx.translate(W / 2, y + h / 2);
  ctx.scale(0.85 + p * 0.15, 0.85 + p * 0.15);
  if (shape === 'polaroid') ctx.rotate(-0.04);
  ctx.translate(-W / 2, -(y + h / 2));
  const path = () => {
    ctx.beginPath();
    if (shape === 'circle') ctx.arc(x + w / 2, y + h / 2, w / 2, 0, TAU);
    else if (shape === 'arch') {
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, y + w / 2);
      ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, TAU);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
    } else ctx.rect(x, y, w, h);
  };
  if (shape === 'polaroid') {
    ctx.fillStyle = '#fff';
    ctx.fillRect(x - 18, y - 18, w + 36, h + 60);
  }
  ctx.save();
  path();
  ctx.clip();
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * (1 + t * 0.012);
  const iw = img.naturalWidth * scale;
  const ih = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  ctx.restore();
  if (shape !== 'polaroid') {
    path();
    ctx.strokeStyle = accent;
    ctx.lineWidth = shape === 'frame' ? 14 : 8;
    ctx.stroke();
  }
  ctx.restore();
}

/* Draws fading, sliding, wrapped text and returns the y position below it */
function text(ctx, str, y, { size, font, color, t, delay, weight = 400, maxLines = 2 }) {
  if (!str) return y;
  let lines;
  let px = size;
  do {
    ctx.font = `${weight} ${px}px ${font}`;
    lines = [''];
    String(str).trim().split(/\s+/).forEach((word) => {
      const next = `${lines[lines.length - 1]} ${word}`.trim();
      if (ctx.measureText(next).width > 560 && lines[lines.length - 1]) lines.push(word);
      else lines[lines.length - 1] = next;
    });
    px -= 2;
  } while (px > 16 && (lines.length > maxLines || lines.some((l) => ctx.measureText(l).width > 570)));
  const p = ease((t - delay) / 0.8);
  ctx.save();
  ctx.globalAlpha = p;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.25)';
  ctx.shadowBlur = 6;
  const lh = (px + 2) * 1.3;
  lines.forEach((line, i) => ctx.fillText(line, W / 2, y + i * lh + (1 - p) * 40, 580));
  ctx.restore();
  return y + lines.length * lh;
}

const niceDate = (v) => (v ? new Date(`${v}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '');
const niceTime = (v) => (v ? new Date(`2000-01-01T${v}`).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }) : '');

// Centre artwork for the newer New Year designs
const YEAR = '2027';

function bigYear(ctx, y, size, color) {
  ctx.font = `800 ${size}px Poppins, Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(YEAR, W / 2, y);
}

const DECOR = {
  'ny-lantern': (ctx, t, accent) => {
    [[110, 330], [610, 330], [180, 520], [540, 520]].forEach(([x, y], i) => {
      const dx = Math.sin(t * 2 + i) * 8;
      ctx.fillStyle = accent;
      ctx.fillRect(x + dx - 2, y - 120, 4, 70);
      ctx.fillRect(x + dx - 25, y - 56, 50, 12);
      ctx.fillRect(x + dx - 25, y + 44, 50, 12);
      ctx.beginPath();
      ctx.ellipse(x + dx, y, 45, 50, 0, 0, TAU);
      ctx.fillStyle = '#e5212e';
      ctx.fill();
    });
    bigYear(ctx, 450, 110, accent);
  },
  'ny-clock': (ctx, t, accent) => {
    bigYear(ctx, 470, 230, accent);
    circle(ctx, W / 2, 470, 140, '#fff8ee');
    ctx.strokeStyle = accent;
    ctx.lineWidth = 12;
    circle(ctx, W / 2, 470, 140);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      circle(ctx, W / 2 + Math.cos(a) * 115, 470 + Math.sin(a) * 115, 6, '#3b1d4a');
    }
    // hands reach 12 after five seconds
    const left = 1 - ease(t / 5);
    ctx.strokeStyle = '#3b1d4a';
    [[95, left * TAU], [65, left * TAU / 12]].forEach(([len, back]) => {
      const a = -Math.PI / 2 - back;
      ctx.beginPath();
      ctx.moveTo(W / 2, 470);
      ctx.lineTo(W / 2 + Math.cos(a) * len, 470 + Math.sin(a) * len);
      ctx.stroke();
    });
  },
  'ny-bauble': (ctx, t, accent) => {
    const x = W / 2 + Math.sin(t * 1.5) * 14;
    ctx.fillStyle = accent;
    ctx.fillRect(x - 3, 275, 6, 70);
    const g = ctx.createRadialGradient(x - 60, 420, 20, x, 480, 170);
    g.addColorStop(0, '#fff3b0');
    g.addColorStop(1, '#b8860b');
    circle(ctx, x, 500, 165, g);
    ctx.font = '800 86px Poppins, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(YEAR, x, 500);
  },
  'ny-balloons': (ctx, t, accent) => {
    ['#ff4d6d', '#2ec4b6', '#ffbe0b', '#ff7ac6', '#4cc9f0'].forEach((c, i) => {
      const x = 130 + i * 115;
      const y = 390 + (i % 2) * 70 + Math.sin(t * 2 + i) * 16;
      ctx.beginPath();
      ctx.moveTo(x, y + 65);
      ctx.lineTo(W / 2, 660);
      ctx.strokeStyle = 'rgba(255,255,255,.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x, y, 52, 66, 0, 0, TAU);
      ctx.fillStyle = c;
      ctx.fill();
      circle(ctx, x - 16, y - 24, 10, 'rgba(255,255,255,.55)');
    });
    bigYear(ctx, 670, 80, accent);
  },
  'ny-ribbon': (ctx, t, accent) => {
    bigYear(ctx, 470, 210, '#c99a2e');
    const w = 520 * ease(t / 1.5);
    ctx.fillStyle = accent;
    ctx.fillRect(W / 2 - w / 2, 590, w, 24);
    circle(ctx, W / 2 - 34, 602, 30, accent);
    circle(ctx, W / 2 + 34, 602, 30, accent);
    circle(ctx, W / 2, 602, 18, '#c99a2e');
  },
  'ny-hindi': (ctx, t, accent) => {
    bigYear(ctx, 420, 150, accent);
    [160, 360, 560].forEach((x, i) => {
      ctx.beginPath();
      ctx.ellipse(x, 590, 58, 38, 0, 0, Math.PI);
      ctx.fillStyle = '#8a3b12';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x, 558, 15, 30 + Math.sin(t * 9 + i) * 5, 0, 0, TAU);
      ctx.fillStyle = '#ffd23f';
      ctx.fill();
    });
  },
};

// Gold photo design with continuous crackers behind it
function drawCrackers(ctx, t) {
  const spots = [[120, 520], [610, 500], [160, 260], [580, 230], [90, 860], [630, 880]];
  spots.forEach(([x, y], i) => {
    const p = ((t + i * 0.37) % 1.6) / 1.6;
    ctx.save();
    ctx.globalAlpha = 1 - p;
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * TAU;
      const d = ease(p) * (k % 2 ? 150 : 105);
      circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d + p * p * 45, 4, COLORS[(i + Math.floor(t / 1.6)) % COLORS.length]);
    }
    ctx.restore();
  });
}

function drawRoyalPhoto(ctx, t, { values, image, font, color, accent }) {
  const cy = 650;
  const r = 215;
  drawCrackers(ctx, t);
  drawBorder(ctx, 'ornate-gold', accent, t);
  text(ctx, 'Happy', 125, { size: 82, font, color: accent, t, delay: 0.2 });
  text(ctx, 'New Year', 215, { size: 82, font, color: accent, t, delay: 0.4 });
  text(ctx, '2027', 340, { size: 170, font: 'Marcellus, Georgia, serif', color: accent, t, delay: 0.7, weight: 700, maxLines: 1 });

  ctx.save();
  circle(ctx, W / 2, cy, r, '#2a1a2e');
  ctx.beginPath();
  ctx.arc(W / 2, cy, r, 0, TAU);
  ctx.clip();
  if (image) {
    const s = Math.max((r * 2) / image.width, (r * 2) / image.height) * (1 + 0.05 * Math.sin(t / 3));
    ctx.drawImage(image, W / 2 - (image.width * s) / 2, cy - (image.height * s) / 2, image.width * s, image.height * s);
  } else {
    ctx.font = '600 34px Poppins, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.fillText('Add your photo', W / 2, cy);
  }
  ctx.restore();

  ctx.save();
  ctx.shadowColor = accent;
  ctx.shadowBlur = 25 + Math.sin(t * 4) * 12;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  circle(ctx, W / 2, cy, r + 6);
  ctx.lineWidth = 3;
  circle(ctx, W / 2, cy, r + 24);
  ctx.fillStyle = accent;
  ctx.font = '60px serif';
  ctx.textAlign = 'center';
  ['♫', '♪', '♬', '♪'].forEach((n, i) => {
    const x = [75, 140, 585, 650][i];
    ctx.fillText(n, x, 830 + Math.sin(t * 3 + i) * 22);
  });
  ctx.restore();

  const y = text(ctx, values.message, 940, { size: 46, font, color, t, delay: 1.3, maxLines: 3 });
  text(ctx, values.sender, Math.max(y + 70, 1130), { size: 62, font, color: accent, t, delay: 2.2, weight: 700, maxLines: 1 });
}

function drawFrame(ctx, t, { template: tpl, values, image, fontFamily, textColor }) {
  const font = fontFamily || tpl.fontFamily;
  const color = textColor || tpl.textColor;
  const accent = tpl.accentColor;
  const invite = !['newyear', 'holi'].includes(tpl.category);
  drawBackground(ctx, tpl, t);
  if (tpl.id.startsWith('ny-royal-')) {
    drawRoyalPhoto(ctx, t, { values, image, font, color, accent });
    return;
  }
  if (!DECOR[tpl.id]) drawMandala(ctx, W / 2, 480, 290, t, accent, 0.25);
  drawParticles(ctx, tpl.particleType, accent, t);
  drawBorder(ctx, tpl.borderStyle, accent, t);
  const heading = tpl.id === 'ny-hindi' ? tpl.title : CATEGORIES.find((c) => c.id === tpl.category).heading;
  text(ctx, heading, 160, { size: 62, font, color: accent, t, delay: 0.2, weight: 700 });
  text(ctx, tpl.title === 'Save The Date Floral' ? 'Save the date' : invite ? 'With the blessings of our families' : 'Warm wishes to you', 245, { size: 27, font, color, t, delay: 0.6 });

  if (image) drawPhoto(ctx, image, tpl.photoShape, accent, t);
  else if (DECOR[tpl.id]) {
    ctx.save();
    ctx.globalAlpha = ease((t - 0.3) / 1);
    DECOR[tpl.id](ctx, t, accent);
    ctx.restore();
  }
  else if (tpl.id === 'eng-rings' || invite) {
    ctx.save();
    ctx.globalAlpha = ease((t - 0.5) / 1);
    ctx.lineWidth = 16;
    ctx.strokeStyle = accent;
    const gap = 58 + (1 - ease(t / 2)) * 160;
    circle(ctx, W / 2 - gap, 480, 100);
    circle(ctx, W / 2 + gap, 480, 100);
    circle(ctx, W / 2 - gap, 368, 16, '#fff');
    ctx.restore();
  } else {
    drawMandala(ctx, W / 2, 480, 160, -t * 2, accent, ease(t / 1.5));
  }

  if (invite) {
    let y = text(ctx, values.groom, 755, { size: 76, font, color, t, delay: 1.2, weight: 700, maxLines: 1 });
    y = text(ctx, '&', y - 5, { size: 46, font, color: accent, t, delay: 1.5 });
    y = text(ctx, values.bride, y + 5, { size: 76, font, color, t, delay: 1.8, weight: 700, maxLines: 1 });
    y = text(ctx, niceDate(values.date), y + 35, { size: 32, font, color: accent, t, delay: 2.4, weight: 700 });
    y = text(ctx, niceTime(values.time), y + 5, { size: 30, font, color, t, delay: 2.7 });
    text(ctx, values.venue, y + 20, { size: 29, font, color, t, delay: 3.1 });
  } else {
    const y = text(ctx, values.message, 780, { size: 44, font, color, t, delay: 1.3, maxLines: 5 });
    text(ctx, 'From', Math.max(y + 50, 1070), { size: 26, font, color, t, delay: 2.4 });
    text(ctx, values.sender, Math.max(y + 110, 1130), { size: 48, font, color: accent, t, delay: 2.7, weight: 700 });
  }
}

/* ---------- Component ---------- */
const MIME_TYPES = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];

export default function VideoCanvasEngine({ template, values, photoUrl, fontFamily, textColor, audio, onBusyChange }) {
  const canvasRef = useRef(null);
  const scene = useRef({});
  const acRef = useRef(null);
  const job = useRef(null); // current preview or export: { startedAt, cancel }
  const [buffer, setBuffer] = useState(null);
  const [decoding, setDecoding] = useState(false);
  const [mode, setMode] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [notice, setNotice] = useState('');

  Object.assign(scene.current, { template, values, fontFamily, textColor });

  const getContext = () => {
    if (!acRef.current) acRef.current = new (window.AudioContext || window.webkitAudioContext)();
    return acRef.current;
  };

  const stop = useCallback(() => {
    if (job.current) job.current.cancel();
    job.current = null;
    setMode('idle');
    setProgress(0);
  }, []);

  useEffect(() => { onBusyChange?.(mode === 'export'); }, [mode, onBusyChange]);

  useEffect(() => {
    scene.current.image = null;
    if (!photoUrl) return undefined;
    const img = new Image();
    img.onload = () => { scene.current.image = img; };
    img.onerror = () => setNotice('That photo could not be opened. Try a JPG or PNG.');
    img.src = photoUrl;
    return () => { img.onload = null; img.onerror = null; };
  }, [photoUrl]);

  useEffect(() => {
    let alive = true;
    setBuffer(null);
    setDecoding(Boolean(audio.file));
    if (audio.file) {
      audio.file.arrayBuffer()
        .then((data) => getContext().decodeAudioData(data))
        .then((decoded) => { if (alive) { setBuffer(decoded); setNotice(''); } })
        .catch(() => { if (alive) setNotice('That song could not be read. Try an MP3 or WAV file.'); })
        .finally(() => { if (alive) setDecoding(false); });
    }
    return () => { alive = false; };
  }, [audio.file]);

  useEffect(() => { stop(); }, [audio.preset, audio.start, audio.muted, buffer, stop]);

  // Render loop (about 30 FPS) and full cleanup on unmount
  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d');
    let raf;
    let last = 0;
    const epoch = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 31) return;
      last = now;
      const { duration } = scene.current.template;
      const current = job.current;
      const t = current?.startedAt != null ? Math.max(0, (now - current.startedAt) / 1000) : ((now - epoch) / 1000) % duration;
      drawFrame(ctx, Math.min(t, duration), scene.current);
      current?.tick?.(t, duration);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      job.current?.cancel();
      job.current = null;
      acRef.current?.close();
      acRef.current = null;
    };
  }, []);

  const run = async (exporting) => {
    stop();
    setNotice('');
    if (exporting && (!window.MediaRecorder || !canvasRef.current.captureStream)) {
      setNotice('This browser cannot record video. Open this page in the latest Chrome, Edge or Safari.');
      return;
    }
    let stopAudio = null;
    let recorder = null;
    let stream = null;
    let cancelled = false;
    let onHide = null;
    const current = {
      startedAt: null,
      cancel: () => {
        cancelled = true;
        stopAudio?.();
        if (recorder && recorder.state !== 'inactive') recorder.stop();
        stream?.getTracks().forEach((track) => track.stop());
        if (onHide) document.removeEventListener('visibilitychange', onHide);
      },
    };
    job.current = current;
    setMode(exporting ? 'export' : 'preview');

    try {
      await document.fonts?.load(`700 40px ${fontFamily || template.fontFamily}`);
      const ac = getContext();
      if (!audio.muted) await ac.resume();
      if (cancelled) return;
      const { duration } = template;
      const options = { preset: audio.preset, buffer, start: audio.start, duration };

      if (!exporting) {
        if (!audio.muted) stopAudio = playAudio(ac, ac.destination, options);
        current.tick = (t) => { if (t >= duration) stop(); };
      } else {
        drawFrame(canvasRef.current.getContext('2d'), 0, scene.current);
        stream = canvasRef.current.captureStream(30);
        if (!audio.muted) {
          const dest = ac.createMediaStreamDestination();
          stream.addTrack(dest.stream.getAudioTracks()[0]);
          stopAudio = playAudio(ac, dest, options);
        }
        const supported = MIME_TYPES.find((m) => MediaRecorder.isTypeSupported(m));
        const mimeType = audio.muted ? supported?.replace(/,(opus|mp4a[\w.]*)$/, '') : supported;
        recorder = new MediaRecorder(stream, { ...(mimeType && { mimeType }), videoBitsPerSecond: 5000000 });
        const chunks = [];
        recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
        recorder.onstop = () => {
          if (cancelled) return;
          const type = recorder.mimeType || mimeType || 'video/webm';
          const url = URL.createObjectURL(new Blob(chunks, { type }));
          const link = document.createElement('a');
          link.href = url;
          link.download = `CalcHub-Video-Invite.${type.includes('mp4') ? 'mp4' : 'webm'}`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 30000);
          stop();
          setNotice('Video downloaded. Check your downloads folder.');
        };
        recorder.onerror = () => { stop(); setNotice('Recording failed. Please try again.'); };
        onHide = () => {
          if (document.hidden) { stop(); setNotice('Recording stopped because you left this tab. Keep it open and try again.'); }
        };
        document.addEventListener('visibilitychange', onHide);
        recorder.start(250);
        current.tick = (t) => {
          setProgress(Math.min(100, Math.round((t / duration) * 100)));
          if (t >= duration && recorder.state === 'recording') recorder.stop();
        };
      }
      current.startedAt = performance.now();
    } catch (err) {
      if (!cancelled) { stop(); setNotice(`Could not start: ${err.message}`); }
    }
  };

  return (
    <div className="vm-player">
      <canvas ref={canvasRef} width={W} height={H} className="vm-canvas" aria-label={`Preview of ${template.title}`} />
      {mode === 'export' && (
        <div className="vm-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="vm-progress-fill" style={{ width: `${progress}%` }} />
          <span>Rendering {progress}%</span>
        </div>
      )}
      <div className="vm-actions">
        <button type="button" className="vm-btn" disabled={decoding} onClick={() => (mode === 'idle' ? run(false) : stop())}>
          {mode === 'idle' ? 'Play with music' : mode === 'export' ? 'Cancel' : 'Stop'}
        </button>
        <button type="button" className="vm-btn vm-btn-primary" disabled={decoding || mode === 'export'} onClick={() => run(true)}>
          Download video
        </button>
      </div>
      <p className="vm-notice" role="status">{decoding ? 'Reading your song…' : notice}</p>
    </div>
  );
}
