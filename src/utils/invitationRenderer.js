export const DURATION = 12;

const rand = (i, s) => Math.abs(Math.sin(i * 91.7 + s * 47.3) * 43758.5) % 1;
const clamp = (v) => Math.max(0, Math.min(1, v));

function dot(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function effects(c, t, tpl, w, h, u) {
  const e = tpl.effect;
  c.save();
  c.fillStyle = c.strokeStyle = tpl.accent;
  c.lineWidth = 3 * u;
  if (e === "fireworks") {
    for (let b = 0; b < 5; b++) {
      const p = (t * 0.45 + b * 0.23) % 1;
      const x = w * (0.1 + 0.8 * rand(b, 1)), y = h * (0.08 + 0.4 * rand(b, 2));
      c.globalAlpha = 1 - p;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        dot(c, x + Math.cos(a) * p * 170 * u, y + Math.sin(a) * p * 170 * u + p * p * 60 * u, 4 * u);
      }
    }
  } else if (e === "rays") {
    c.translate(w / 2, h * 0.3);
    c.rotate(t * 0.08);
    c.globalAlpha = 0.09;
    for (let i = 0; i < 16; i++) {
      c.rotate(Math.PI / 8);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(w + h, -70 * u);
      c.lineTo(w + h, 70 * u);
      c.fill();
    }
  } else if (e === "waves") {
    c.globalAlpha = 0.14;
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, h * (0.83 + k * 0.05) + Math.sin(x / (90 * u) + t + k * 2) * 24 * u);
      c.lineTo(w, h);
      c.fill();
    }
  } else {
    for (let i = 0; i < 36; i++) {
      const speed = 0.04 + rand(i, 3) * 0.07;
      const up = e === "balloons" || e === "bubbles" || e === "hearts" || e === "lamps";
      let p = (rand(i, 4) + t * speed) % 1;
      if (up) p = 1 - p;
      const x = rand(i, 5) * w + Math.sin(t + i) * 18 * u;
      const y = e === "stars" || e === "sparkle" ? rand(i, 4) * h : p * (h + 80 * u) - 40 * u;
      const s = (7 + rand(i, 6) * 12) * u;
      c.globalAlpha = 0.55;
      if (e === "petals") {
        c.beginPath();
        c.ellipse(x, y, s, s / 2, t + i, 0, Math.PI * 2);
        c.fill();
      } else if (e === "confetti") {
        c.save();
        c.translate(x, y);
        c.rotate(t * 2 + i);
        c.fillStyle = ["#2563eb", "#10b981", tpl.accent][i % 3];
        c.fillRect(-s / 2, -s / 4, s, s / 2);
        c.restore();
      } else if (e === "balloons" && i < 14) {
        c.fillStyle = ["#2563eb", "#10b981", "#f59e0b"][i % 3];
        c.beginPath();
        c.ellipse(x, y, s * 1.5, s * 1.9, 0, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.moveTo(x, y + s * 1.9);
        c.lineTo(x + Math.sin(t * 2 + i) * 8 * u, y + s * 5);
        c.stroke();
      } else if (e === "bubbles") {
        c.beginPath();
        c.arc(x, y, s * 1.4, 0, Math.PI * 2);
        c.stroke();
      } else if (e === "hearts" || e === "lamps") {
        c.font = `${s * 2.4}px serif`;
        c.fillText(e === "hearts" ? "♥" : "🪔", x, y);
      } else if (e === "stars" || e === "sparkle") {
        c.globalAlpha = 0.2 + 0.7 * Math.abs(Math.sin(t * 2 + i));
        c.font = `${s * 2}px serif`;
        c.fillText(e === "stars" ? "★" : "✦", x, y);
      }
    }
  }
  c.restore();
}

function photoShape(c, tpl, photo, x, y, s, t) {
  const path = () => {
    c.beginPath();
    if (tpl.shape === "circle") c.arc(x, y, s / 2, 0, Math.PI * 2);
    else if (tpl.shape === "arch") {
      c.moveTo(x - s / 2, y + s / 2);
      c.lineTo(x - s / 2, y);
      c.arc(x, y, s / 2, Math.PI, 0);
      c.lineTo(x + s / 2, y + s / 2);
      c.closePath();
    } else c.rect(x - s / 2, y - s / 2, s, s);
  };
  const zoom = 1 + 0.08 * (t / DURATION);
  const k = Math.max(s / photo.width, s / photo.height) * zoom;
  c.save();
  path();
  c.clip();
  c.drawImage(photo, x - (photo.width * k) / 2, y - (photo.height * k) / 2, photo.width * k, photo.height * k);
  c.restore();
  path();
  c.strokeStyle = tpl.accent;
  c.lineWidth = s * 0.025;
  c.stroke();
}

function wrap(c, text, max) {
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && c.measureText(next).width > max) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return line ? [...lines, line] : lines;
}

const niceDate = (d) => d ? new Date(`${d}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "";
const niceTime = (v) => v ? new Date(`2000-01-01T${v}`).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : "";

export function drawFrame(canvas, t, tpl, data, photo) {
  const c = canvas.getContext("2d");
  const { width: w, height: h } = canvas;
  const u = Math.min(w, h) / 720;
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, tpl.bg[0]);
  g.addColorStop(1, tpl.bg[1]);
  c.globalAlpha = 1;
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  effects(c, t, tpl, w, h, u);

  c.strokeStyle = tpl.accent;
  c.lineWidth = 3 * u;
  if (tpl.border === "double") [24, 36].forEach((m) => c.strokeRect(m * u, m * u, w - 2 * m * u, h - 2 * m * u));
  if (tpl.border === "corners") {
    const m = 30 * u, l = 90 * u;
    [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].forEach(([x, y, a, b]) => {
      c.beginPath();
      c.moveTo(x + a * l, y);
      c.lineTo(x, y);
      c.lineTo(x, y + b * l);
      c.stroke();
    });
  }

  const wide = w > h;
  const has = photo && tpl.fields.includes("photo");
  if (has) {
    c.save();
    c.globalAlpha = clamp(t);
    photoShape(c, tpl, photo, wide ? w * 0.27 : w / 2, wide ? h / 2 : h * 0.25, wide ? h * 0.62 : w * 0.64, t);
    c.restore();
  }

  const cx = wide && has ? w * 0.72 : w / 2;
  const max = wide ? w * (has ? 0.44 : 0.75) : w * 0.82;
  const top = !wide && has ? h * 0.45 : h * 0.1;
  const room = h * 0.91 - top;
  const get = (k) => (tpl.fields.includes(k) ? (data[k] || "").trim() : "");
  const when = [niceDate(get("date")), niceTime(get("time"))].filter(Boolean).join(", ");
  const items = [
    [get("title"), 58, true, tpl.accent],
    [get("name"), 70, true, tpl.ink],
    [get("message"), 34, false, tpl.ink],
    [when, 36, true, tpl.accent],
    [get("venue"), 32, false, tpl.ink],
    [get("extra"), 28, false, tpl.ink],
  ].filter((i) => i[0]);

  // Shrink the type until every line fits in the space available.
  let scale = 1, blocks, total;
  do {
    blocks = items.map(([text, size, bold, color]) => {
      const px = size * u * scale;
      const font = `${bold ? "700" : "400"} ${px}px ${tpl.font}`;
      c.font = font;
      return { font, color, px, lines: wrap(c, text, max) };
    });
    total = blocks.reduce((n, b) => n + b.lines.length * b.px * 1.25 + 18 * u * scale, 0);
    scale -= 0.05;
  } while (total > room && scale > 0.4);

  let y = top + (room - total) / 2;
  c.textAlign = "center";
  c.textBaseline = "top";
  blocks.forEach((b, i) => {
    const a = clamp((t - 0.6 - i * 0.7) / 0.8);
    c.globalAlpha = a;
    c.font = b.font;
    c.fillStyle = b.color;
    b.lines.forEach((line) => {
      c.fillText(line, cx, y + (1 - a) * 30 * u, max);
      y += b.px * 1.25;
    });
    y += 18 * u * (scale + 0.05);
  });
  c.globalAlpha = 1;
  c.textAlign = "start";
  c.textBaseline = "alphabetic";
}

// Plays the music into the speakers and, when exporting, into the recorder too.
export function startAudio(ac, music, recordDest) {
  const out = ac.createGain();
  out.connect(ac.destination);
  if (recordDest) out.connect(recordDest);
  const now = ac.currentTime;
  if (music.type === "file") {
    const src = ac.createBufferSource();
    src.buffer = music.buffer;
    src.loop = true;
    src.connect(out);
    src.start();
  } else {
    const beat = 60 / music.bpm;
    for (let i = 0; i * beat < DURATION; i++) {
      const osc = ac.createOscillator(), env = ac.createGain();
      const at = now + i * beat;
      osc.type = music.wave;
      osc.frequency.value = 220 * 2 ** (music.notes[i % music.notes.length] / 12);
      env.gain.setValueAtTime(0.0001, at);
      env.gain.exponentialRampToValueAtTime(music.wave === "square" ? 0.08 : 0.25, at + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, at + beat * 1.6);
      osc.connect(env).connect(out);
      osc.start(at);
      osc.stop(at + beat * 1.7);
    }
  }
}

export const videoType = () =>
  ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm"].find((type) => window.MediaRecorder?.isTypeSupported(type));