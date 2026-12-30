import React, { useCallback, useEffect, useRef, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RelatedTools from "../components/RelatedTools";
import { Download, Pause, Play, Trash2 } from "lucide-react";
import { categories, templates, tunes } from "../data/invitationData";
import { DURATION, drawFrame, startAudio, videoType } from "../utils/invitationRenderer";
// import "./InvitationVideoMaker.css";
import "../pages/InvitationVideoMaker.css";

const labels = { name: "Name(s)", title: "Event title", message: "Invitation message", date: "Event date", time: "Event time", venue: "Venue", extra: "Additional details" };
const samples = { name: "Aarav & Meera", date: "2027-02-14", venue: "Your venue" };

function Thumb({ tpl }) {
  const ref = useRef(null);
  useEffect(() => drawFrame(ref.current, 8, tpl, { ...samples, title: tpl.title, message: tpl.message }), [tpl]);
  return <canvas ref={ref} width="360" height="640" aria-label={`${tpl.name} preview`} />;
}

export default function InvitationVideoMaker() {
  const [filter, setFilter] = useState("All");
  const [tpl, setTpl] = useState(null);
  const [data, setData] = useState({});
  const [photo, setPhoto] = useState(null);
  const [ratio, setRatio] = useState("9:16");
  const [music, setMusic] = useState(tunes[0]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(""); // "", "preview", "export" or "listen"
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [autoPlay, setAutoPlay] = useState(false);
  const canvasRef = useRef(null);
  const editorRef = useRef(null);
  const session = useRef(null);

  const stop = useCallback(() => {
    const s = session.current;
    session.current = null;
    if (s) {
      s.cancelled = true;
      cancelAnimationFrame(s.frame);
      clearTimeout(s.timer);
      if (s.recorder && s.recorder.state !== "inactive") s.recorder.stop();
      s.stream?.getTracks().forEach((track) => track.stop());
      s.ac.close();
    }
    setBusy("");
    setProgress(0);
  }, []);

  useEffect(() => stop, [stop]);

  useEffect(() => {
    const onHide = () => {
      if (document.hidden && session.current) {
        const exporting = Boolean(session.current.recorder);
        stop();
        if (exporting) setError("Export stopped because the tab was hidden. Keep this page open and try again.");
      }
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [stop]);

  useEffect(() => {
    if (tpl && !busy) drawFrame(canvasRef.current, 8, tpl, data, photo);
  }, [tpl, data, photo, ratio, busy]);

  const choose = (next) => {
    stop();
    setTpl(next);
    setData((old) => ({ ...old, title: next.title, message: next.message }));
    setTimeout(() => editorRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const run = async (mode) => {
    stop();
    setError("");
    const type = videoType();
    if (mode === "export" && (!type || !canvasRef.current.captureStream)) {
      setError("This browser cannot record video. Please use an updated Chrome or Safari.");
      return;
    }
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const s = { ac };
      session.current = s;
      setBusy(mode);
      await ac.resume();
      if (s.cancelled) return;

      let dest;
      if (mode === "export") {
        dest = ac.createMediaStreamDestination();
        drawFrame(canvasRef.current, 0, tpl, data, photo);
        s.stream = canvasRef.current.captureStream(30);
        if (music) s.stream.addTrack(dest.stream.getAudioTracks()[0]);
        const chunks = [];
        s.recorder = new MediaRecorder(s.stream, { mimeType: type, videoBitsPerSecond: 6000000 });
        s.recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        s.recorder.onstop = () => {
          if (s.cancelled && !s.done) return;
          const url = URL.createObjectURL(new Blob(chunks, { type }));
          const link = document.createElement("a");
          link.href = url;
          link.download = `CalcHub-Invitation.${type.includes("mp4") ? "mp4" : "webm"}`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 60000);
        };
        s.recorder.start(1000);
      }
      if (music) startAudio(ac, music, dest);
      if (mode === "listen") {
        s.timer = setTimeout(stop, DURATION * 1000);
        return;
      }
      const started = performance.now();
      const tick = () => {
        const t = Math.max(0, (performance.now() - started) / 1000);
        drawFrame(canvasRef.current, Math.min(t, DURATION), tpl, data, photo);
        setProgress(Math.min(100, Math.round((t / DURATION) * 100)));
        if (t < DURATION) s.frame = requestAnimationFrame(tick);
        else {
          s.done = true;
          stop();
        }
      };
      s.frame = requestAnimationFrame(tick);
    } catch {
      stop();
      setError("The preview or export could not start. Please try again.");
    }
  };

  useEffect(() => {
    if (!autoPlay) return;
    setAutoPlay(false);
    run("preview");
  }, [autoPlay]);

  const uploadPhoto = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) return setError("Choose a photo smaller than 15 MB.");
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const small = document.createElement("canvas");
      small.width = img.width * k;
      small.height = img.height * k;
      small.getContext("2d").drawImage(img, 0, 0, small.width, small.height);
      small.preview = small.toDataURL("image/jpeg", 0.8);
      URL.revokeObjectURL(url);
      stop();
      setError("");
      setPhoto(small);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError("This photo could not be read. Try a JPG or PNG.");
    };
    img.src = url;
  };

  const uploadMusic = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) return setError("Choose an audio file smaller than 20 MB.");
    stop();
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    try {
      const buffer = await ac.decodeAudioData(await file.arrayBuffer());
      setMusic({ type: "file", name: file.name, category: "Your upload", buffer });
      setError("");
    } catch {
      setError("This audio file could not be read. Try MP3 or WAV.");
    } finally {
      ac.close();
    }
  };

  const shown = templates.filter((item) => filter === "All" || item.category === filter);
  const found = tunes.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(query.toLowerCase()));
  const locked = busy === "export";

  return (
    <>
      <Header />
      <main className="ivm">
        <div className="ivm-wrap">
          <section className="ivm-card">
            <h1>Invitation Video Maker</h1>
            <p className="ivm-muted">Pick a template, add your details and download a video. Free, with no watermark or login.</p>
            <div className="ivm-chips">
              {["All", ...categories].map((item) => (
                <button key={item} type="button" className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>
              ))}
            </div>
            <div className="ivm-gallery">
              {shown.map((item) => (
                <article key={item.id} className={tpl?.id === item.id ? "selected" : ""}>
                  <Thumb tpl={item} />
                  <h3>{item.name}</h3>
                  <p className="ivm-muted">{item.category}</p>
                  <div className="ivm-row">
                    <button type="button" className="ivm-btn light" disabled={locked} onClick={() => { choose(item); setAutoPlay(true); }}>Preview</button>
                    <button type="button" className="ivm-btn" disabled={locked} onClick={() => choose(item)}>Use template</button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {tpl && (
            <div className="ivm-editor" ref={editorRef}>
              <section className="ivm-card">
                <h2>Your details</h2>
                <fieldset disabled={Boolean(busy)}>
                  {tpl.fields.includes("photo") && (
                    <label>Photo
                      <input type="file" accept="image/*" onChange={uploadPhoto} />
                    </label>
                  )}
                  {photo && tpl.fields.includes("photo") && (
                    <div className="ivm-row">
                      <img src={photo.preview} alt="Your upload" />
                      <button type="button" className="ivm-btn light" onClick={() => setPhoto(null)}><Trash2 size={16} /> Remove photo</button>
                    </div>
                  )}
                  {tpl.fields.filter((key) => key !== "photo").map((key) => (
                    <label key={key}>{labels[key]}
                      <input type={key === "date" || key === "time" ? key : "text"} maxLength={90} value={data[key] || ""} onChange={(e) => setData({ ...data, [key]: e.target.value })} />
                    </label>
                  ))}
                </fieldset>

                <h2>Music</h2>
                <fieldset disabled={locked}>
                  <p className="ivm-note">{music ? `Selected: ${music.name} (${music.category})` : "No music selected"}</p>
                  <div className="ivm-row">
                    <button type="button" className="ivm-btn light" disabled={!music} onClick={() => (busy ? stop() : run("listen"))}>
                      {busy ? <><Pause size={16} /> Pause</> : <><Play size={16} /> Play</>}
                    </button>
                    <button type="button" className="ivm-btn light" onClick={() => { stop(); setMusic(null); }}><Trash2 size={16} /> Remove music</button>
                  </div>
                  <label>Search music
                    <input type="search" placeholder="Name or category, e.g. Wedding" value={query} onChange={(e) => setQuery(e.target.value)} />
                  </label>
                  <div className="ivm-chips">
                    {found.map((item) => (
                      <button key={item.name} type="button" className={music === item ? "active" : ""} onClick={() => { stop(); setMusic(item); }}>{item.name} ({item.category})</button>
                    ))}
                  </div>
                  <label>Or upload your own (MP3 or WAV)
                    <input type="file" accept="audio/*" onChange={uploadMusic} />
                  </label>
                </fieldset>
              </section>

              <section className="ivm-card ivm-preview">
                <h2>{tpl.name}</h2>
                <div className="ivm-chips">
                  {["9:16", "16:9"].map((item) => (
                    <button key={item} type="button" disabled={Boolean(busy)} className={ratio === item ? "active" : ""} onClick={() => setRatio(item)}>{item === "9:16" ? "Vertical 9:16" : "Horizontal 16:9"}</button>
                  ))}
                </div>
                <canvas ref={canvasRef} className={ratio === "9:16" ? "tall" : ""} width={ratio === "9:16" ? 720 : 1280} height={ratio === "9:16" ? 1280 : 720} />
                {busy && busy !== "listen" && <progress max="100" value={progress} />}
                {error && <p className="ivm-error" role="alert">{error}</p>}
                <div className="ivm-row">
                  <button type="button" className="ivm-btn light" onClick={() => (busy ? stop() : run("preview"))}>
                    {busy ? "Stop" : <><Play size={16} /> Play preview</>}
                  </button>
                  <button type="button" className="ivm-btn" disabled={Boolean(busy)} onClick={() => run("export")}>
                    <Download size={16} /> {locked ? `Creating ${progress}%` : "Download video"}
                  </button>
                </div>
                <p className="ivm-muted">A {DURATION}-second video. Keep this tab open while it is being created. Your files stay on your device.</p>
              </section>
            </div>
          )}
          <RelatedTools />
        </div>
      </main>
      <Footer />
    </>
  );
}




