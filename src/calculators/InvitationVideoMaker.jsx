// // import React, { useCallback, useEffect, useRef, useState } from "react";
// // import Header from "../components/Header";
// // import Footer from "../components/Footer";
// // import RelatedTools from "../components/RelatedTools";
// // import { Download, Pause, Play, Trash2 } from "lucide-react";
// // import { categories, templates, tunes } from "../data/invitationData";
// // import { DURATION, drawFrame, startAudio, videoType } from "../utils/invitationRenderer";
// // // import "./InvitationVideoMaker.css";
// // import "../pages/InvitationVideoMaker.css";

// // const labels = { name: "Name(s)", title: "Event title", message: "Invitation message", date: "Event date", time: "Event time", venue: "Venue", extra: "Additional details" };
// // const samples = { name: "Aarav & Meera", date: "2027-02-14", venue: "Your venue" };

// // function Thumb({ tpl }) {
// //   const ref = useRef(null);
// //   useEffect(() => drawFrame(ref.current, 8, tpl, { ...samples, title: tpl.title, message: tpl.message }), [tpl]);
// //   return <canvas ref={ref} width="360" height="640" aria-label={`${tpl.name} preview`} />;
// // }

// // export default function InvitationVideoMaker() {
// //   const [filter, setFilter] = useState("All");
// //   const [tpl, setTpl] = useState(null);
// //   const [data, setData] = useState({});
// //   const [photo, setPhoto] = useState(null);
// //   const [ratio, setRatio] = useState("9:16");
// //   const [music, setMusic] = useState(tunes[0]);
// //   const [query, setQuery] = useState("");
// //   const [busy, setBusy] = useState(""); // "", "preview", "export" or "listen"
// //   const [progress, setProgress] = useState(0);
// //   const [error, setError] = useState("");
// //   const [autoPlay, setAutoPlay] = useState(false);
// //   const canvasRef = useRef(null);
// //   const editorRef = useRef(null);
// //   const session = useRef(null);

// //   const stop = useCallback(() => {
// //     const s = session.current;
// //     session.current = null;
// //     if (s) {
// //       s.cancelled = true;
// //       cancelAnimationFrame(s.frame);
// //       clearTimeout(s.timer);
// //       if (s.recorder && s.recorder.state !== "inactive") s.recorder.stop();
// //       s.stream?.getTracks().forEach((track) => track.stop());
// //       s.ac.close();
// //     }
// //     setBusy("");
// //     setProgress(0);
// //   }, []);

// //   useEffect(() => stop, [stop]);

// //   useEffect(() => {
// //     const onHide = () => {
// //       if (document.hidden && session.current) {
// //         const exporting = Boolean(session.current.recorder);
// //         stop();
// //         if (exporting) setError("Export stopped because the tab was hidden. Keep this page open and try again.");
// //       }
// //     };
// //     document.addEventListener("visibilitychange", onHide);
// //     return () => document.removeEventListener("visibilitychange", onHide);
// //   }, [stop]);

// //   useEffect(() => {
// //     if (tpl && !busy) drawFrame(canvasRef.current, 8, tpl, data, photo);
// //   }, [tpl, data, photo, ratio, busy]);

// //   const choose = (next) => {
// //     stop();
// //     setTpl(next);
// //     setData((old) => ({ ...old, title: next.title, message: next.message }));
// //     setTimeout(() => editorRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
// //   };

// //   const run = async (mode) => {
// //     stop();
// //     setError("");
// //     const type = videoType();
// //     if (mode === "export" && (!type || !canvasRef.current.captureStream)) {
// //       setError("This browser cannot record video. Please use an updated Chrome or Safari.");
// //       return;
// //     }
// //     try {
// //       const ac = new (window.AudioContext || window.webkitAudioContext)();
// //       const s = { ac };
// //       session.current = s;
// //       setBusy(mode);
// //       await ac.resume();
// //       if (s.cancelled) return;

// //       let dest;
// //       if (mode === "export") {
// //         dest = ac.createMediaStreamDestination();
// //         drawFrame(canvasRef.current, 0, tpl, data, photo);
// //         s.stream = canvasRef.current.captureStream(30);
// //         if (music) s.stream.addTrack(dest.stream.getAudioTracks()[0]);
// //         const chunks = [];
// //         s.recorder = new MediaRecorder(s.stream, { mimeType: type, videoBitsPerSecond: 6000000 });
// //         s.recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
// //         s.recorder.onstop = () => {
// //           if (s.cancelled && !s.done) return;
// //           const url = URL.createObjectURL(new Blob(chunks, { type }));
// //           const link = document.createElement("a");
// //           link.href = url;
// //           link.download = `CalcHub-Invitation.${type.includes("mp4") ? "mp4" : "webm"}`;
// //           document.body.appendChild(link);
// //           link.click();
// //           link.remove();
// //           setTimeout(() => URL.revokeObjectURL(url), 60000);
// //         };
// //         s.recorder.start(1000);
// //       }
// //       if (music) startAudio(ac, music, dest);
// //       if (mode === "listen") {
// //         s.timer = setTimeout(stop, DURATION * 1000);
// //         return;
// //       }
// //       const started = performance.now();
// //       const tick = () => {
// //         const t = Math.max(0, (performance.now() - started) / 1000);
// //         drawFrame(canvasRef.current, Math.min(t, DURATION), tpl, data, photo);
// //         setProgress(Math.min(100, Math.round((t / DURATION) * 100)));
// //         if (t < DURATION) s.frame = requestAnimationFrame(tick);
// //         else {
// //           s.done = true;
// //           stop();
// //         }
// //       };
// //       s.frame = requestAnimationFrame(tick);
// //     } catch {
// //       stop();
// //       setError("The preview or export could not start. Please try again.");
// //     }
// //   };

// //   useEffect(() => {
// //     if (!autoPlay) return;
// //     setAutoPlay(false);
// //     run("preview");
// //   }, [autoPlay]);

// //   const uploadPhoto = (e) => {
// //     const file = e.target.files[0];
// //     e.target.value = "";
// //     if (!file) return;
// //     if (file.size > 15 * 1024 * 1024) return setError("Choose a photo smaller than 15 MB.");
// //     const url = URL.createObjectURL(file);
// //     const img = new Image();
// //     img.onload = () => {
// //       const k = Math.min(1, 1600 / Math.max(img.width, img.height));
// //       const small = document.createElement("canvas");
// //       small.width = img.width * k;
// //       small.height = img.height * k;
// //       small.getContext("2d").drawImage(img, 0, 0, small.width, small.height);
// //       small.preview = small.toDataURL("image/jpeg", 0.8);
// //       URL.revokeObjectURL(url);
// //       stop();
// //       setError("");
// //       setPhoto(small);
// //     };
// //     img.onerror = () => {
// //       URL.revokeObjectURL(url);
// //       setError("This photo could not be read. Try a JPG or PNG.");
// //     };
// //     img.src = url;
// //   };

// //   const uploadMusic = async (e) => {
// //     const file = e.target.files[0];
// //     e.target.value = "";
// //     if (!file) return;
// //     if (file.size > 20 * 1024 * 1024) return setError("Choose an audio file smaller than 20 MB.");
// //     stop();
// //     const ac = new (window.AudioContext || window.webkitAudioContext)();
// //     try {
// //       const buffer = await ac.decodeAudioData(await file.arrayBuffer());
// //       setMusic({ type: "file", name: file.name, category: "Your upload", buffer });
// //       setError("");
// //     } catch {
// //       setError("This audio file could not be read. Try MP3 or WAV.");
// //     } finally {
// //       ac.close();
// //     }
// //   };

// //   const shown = templates.filter((item) => filter === "All" || item.category === filter);
// //   const found = tunes.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(query.toLowerCase()));
// //   const locked = busy === "export";

// //   return (
// //     <>
// //       <Header />
// //       <main className="ivm">
// //         <div className="ivm-wrap">
// //           <section className="ivm-card">
// //             <h1>Invitation Video Maker</h1>
// //             <p className="ivm-muted">Pick a template, add your details and download a video. Free, with no watermark or login.</p>
// //             <div className="ivm-chips">
// //               {["All", ...categories].map((item) => (
// //                 <button key={item} type="button" className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>
// //               ))}
// //             </div>
// //             <div className="ivm-gallery">
// //               {shown.map((item) => (
// //                 <article key={item.id} className={tpl?.id === item.id ? "selected" : ""}>
// //                   <Thumb tpl={item} />
// //                   <h3>{item.name}</h3>
// //                   <p className="ivm-muted">{item.category}</p>
// //                   <div className="ivm-row">
// //                     <button type="button" className="ivm-btn light" disabled={locked} onClick={() => { choose(item); setAutoPlay(true); }}>Preview</button>
// //                     <button type="button" className="ivm-btn" disabled={locked} onClick={() => choose(item)}>Use template</button>
// //                   </div>
// //                 </article>
// //               ))}
// //             </div>
// //           </section>

// //           {tpl && (
// //             <div className="ivm-editor" ref={editorRef}>
// //               <section className="ivm-card">
// //                 <h2>Your details</h2>
// //                 <fieldset disabled={Boolean(busy)}>
// //                   {tpl.fields.includes("photo") && (
// //                     <label>Photo
// //                       <input type="file" accept="image/*" onChange={uploadPhoto} />
// //                     </label>
// //                   )}
// //                   {photo && tpl.fields.includes("photo") && (
// //                     <div className="ivm-row">
// //                       <img src={photo.preview} alt="Your upload" />
// //                       <button type="button" className="ivm-btn light" onClick={() => setPhoto(null)}><Trash2 size={16} /> Remove photo</button>
// //                     </div>
// //                   )}
// //                   {tpl.fields.filter((key) => key !== "photo").map((key) => (
// //                     <label key={key}>{labels[key]}
// //                       <input type={key === "date" || key === "time" ? key : "text"} maxLength={90} value={data[key] || ""} onChange={(e) => setData({ ...data, [key]: e.target.value })} />
// //                     </label>
// //                   ))}
// //                 </fieldset>

// //                 <h2>Music</h2>
// //                 <fieldset disabled={locked}>
// //                   <p className="ivm-note">{music ? `Selected: ${music.name} (${music.category})` : "No music selected"}</p>
// //                   <div className="ivm-row">
// //                     <button type="button" className="ivm-btn light" disabled={!music} onClick={() => (busy ? stop() : run("listen"))}>
// //                       {busy ? <><Pause size={16} /> Pause</> : <><Play size={16} /> Play</>}
// //                     </button>
// //                     <button type="button" className="ivm-btn light" onClick={() => { stop(); setMusic(null); }}><Trash2 size={16} /> Remove music</button>
// //                   </div>
// //                   <label>Search music
// //                     <input type="search" placeholder="Name or category, e.g. Wedding" value={query} onChange={(e) => setQuery(e.target.value)} />
// //                   </label>
// //                   <div className="ivm-chips">
// //                     {found.map((item) => (
// //                       <button key={item.name} type="button" className={music === item ? "active" : ""} onClick={() => { stop(); setMusic(item); }}>{item.name} ({item.category})</button>
// //                     ))}
// //                   </div>
// //                   <label>Or upload your own (MP3 or WAV)
// //                     <input type="file" accept="audio/*" onChange={uploadMusic} />
// //                   </label>
// //                 </fieldset>
// //               </section>

// //               <section className="ivm-card ivm-preview">
// //                 <h2>{tpl.name}</h2>
// //                 <div className="ivm-chips">
// //                   {["9:16", "16:9"].map((item) => (
// //                     <button key={item} type="button" disabled={Boolean(busy)} className={ratio === item ? "active" : ""} onClick={() => setRatio(item)}>{item === "9:16" ? "Vertical 9:16" : "Horizontal 16:9"}</button>
// //                   ))}
// //                 </div>
// //                 <canvas ref={canvasRef} className={ratio === "9:16" ? "tall" : ""} width={ratio === "9:16" ? 720 : 1280} height={ratio === "9:16" ? 1280 : 720} />
// //                 {busy && busy !== "listen" && <progress max="100" value={progress} />}
// //                 {error && <p className="ivm-error" role="alert">{error}</p>}
// //                 <div className="ivm-row">
// //                   <button type="button" className="ivm-btn light" onClick={() => (busy ? stop() : run("preview"))}>
// //                     {busy ? "Stop" : <><Play size={16} /> Play preview</>}
// //                   </button>
// //                   <button type="button" className="ivm-btn" disabled={Boolean(busy)} onClick={() => run("export")}>
// //                     <Download size={16} /> {locked ? `Creating ${progress}%` : "Download video"}
// //                   </button>
// //                 </div>
// //                 <p className="ivm-muted">A {DURATION}-second video. Keep this tab open while it is being created. Your files stay on your device.</p>
// //               </section>
// //             </div>
// //           )}
// //           <RelatedTools />
// //         </div>
// //       </main>
// //       <Footer />
// //     </>
// //   );
// // }




// import React, { useEffect, useRef, useState } from "react";
// import {
//   ArrowLeft, ArrowRight, Upload, Music, Play, Pause,
//   Download, ImagePlus, Heart, Calendar, MapPin, Clock,
//   Sparkles, Video, Check, X, Volume2, LoaderCircle
// } from "lucide-react";
// import { FFmpeg } from "@ffmpeg/ffmpeg";
// import { fetchFile, toBlobURL } from "@ffmpeg/util";

// const templates = [
//   { id: 1, name: "Royal Wedding", category: "Wedding", emoji: "💍", bg: ["#2b1025", "#8d3456"], accent: "#f4d28b", style: "royal" },
//   { id: 2, name: "Floral Wedding", category: "Wedding", emoji: "🌸", bg: ["#401b31", "#b86b83"], accent: "#ffe1d7", style: "floral" },
//   { id: 3, name: "Golden Birthday", category: "Birthday", emoji: "🎂", bg: ["#17132d", "#704a23"], accent: "#ffd76a", style: "gold" },
//   { id: 4, name: "Birthday Party", category: "Birthday", emoji: "🎉", bg: ["#162d4d", "#85416f"], accent: "#ffcbdf", style: "party" },
//   { id: 5, name: "New Year Celebration", category: "New Year", emoji: "🎆", bg: ["#071b39", "#34215f"], accent: "#ffe38b", style: "fireworks" },
//   { id: 6, name: "Elegant Anniversary", category: "Anniversary", emoji: "❤️", bg: ["#321323", "#804052"], accent: "#f8d6a0", style: "love" },
//   { id: 7, name: "Engagement Special", category: "Engagement", emoji: "💖", bg: ["#271b42", "#925071"], accent: "#fbd3e7", style: "love" },
//   { id: 8, name: "Modern Celebration", category: "Other", emoji: "✨", bg: ["#092c36", "#176d70"], accent: "#b8ffdd", style: "modern" },
// ];

// const categories = ["All", "Wedding", "Birthday", "New Year", "Anniversary", "Engagement", "Other"];

// export default function Invitation() {
//   const [category, setCategory] = useState("All");
//   const [selected, setSelected] = useState(null);
//   const [step, setStep] = useState(1);
//   const [name, setName] = useState("");
//   const [title, setTitle] = useState("You Are Invited!");
//   const [message, setMessage] = useState("Join us for a beautiful celebration");
//   const [date, setDate] = useState("");
//   const [time, setTime] = useState("");
//   const [venue, setVenue] = useState("");
//   const [photo, setPhoto] = useState(null);
//   const [photoURL, setPhotoURL] = useState("");
//   const [audio, setAudio] = useState(null);
//   const [audioURL, setAudioURL] = useState("");
//   const [playing, setPlaying] = useState(false);
//   const [ratio, setRatio] = useState("9:16");
//   const [exporting, setExporting] = useState(false);
//   const [progress, setProgress] = useState(0);
//   const [status, setStatus] = useState("");
//   const [error, setError] = useState("");
//   const canvasRef = useRef(null);
//   const audioRef = useRef(null);
//   const animationRef = useRef(null);
//   const ffmpegRef = useRef(null);

//   const filtered = templates.filter(t => category === "All" || t.category === category);

//   useEffect(() => {
//     return () => {
//       if (photoURL) URL.revokeObjectURL(photoURL);
//       if (audioURL) URL.revokeObjectURL(audioURL);
//       cancelAnimationFrame(animationRef.current);
//     };
//   }, [photoURL, audioURL]);

//   const handlePhoto = e => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//     if (!file.type.startsWith("image/")) return setError("Please select an image file.");
//     if (file.size > 15 * 1024 * 1024) return setError("Photo must be smaller than 15 MB.");
//     setError("");
//     setPhoto(file);
//     setPhotoURL(URL.createObjectURL(file));
//   };

//   const handleAudio = e => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//     if (!file.type.startsWith("audio/")) return setError("Please select an audio file.");
//     setError("");
//     setAudio(file);
//     setAudioURL(URL.createObjectURL(file));
//   };

//   const drawFrame = (ctx, width, height, timeValue = 0) => {
//     if (!selected) return;
//     const gradient = ctx.createLinearGradient(0, 0, width, height);
//     gradient.addColorStop(0, selected.bg[0]);
//     gradient.addColorStop(1, selected.bg[1]);
//     ctx.fillStyle = gradient;
//     ctx.fillRect(0, 0, width, height);

//     const accent = selected.accent;
//     const centerX = width / 2;
//     const scale = Math.min(width, height) / 400;

//     // Decorative animated circles
//     for (let i = 0; i < 24; i++) {
//       const x = (Math.sin(i * 12.5 + timeValue * 0.0005) * 0.42 + 0.5) * width;
//       const y = ((i * 97 + timeValue * 0.025) % height);
//       ctx.globalAlpha = 0.15 + (Math.sin(timeValue / 500 + i) + 1) * 0.12;
//       ctx.fillStyle = accent;
//       ctx.beginPath();
//       ctx.arc(x, y, (2 + (i % 4)) * scale, 0, Math.PI * 2);
//       ctx.fill();
//     }
//     ctx.globalAlpha = 1;

//     // Decorative border
//     ctx.strokeStyle = accent;
//     ctx.lineWidth = 2 * scale;
//     ctx.globalAlpha = 0.75;
//     ctx.strokeRect(width * 0.07, height * 0.055, width * 0.86, height * 0.89);
//     ctx.globalAlpha = 1;

//     // Decorative top ornament
//     ctx.textAlign = "center";
//     ctx.fillStyle = accent;
//     ctx.font = `${30 * scale}px serif`;
//     ctx.fillText(selected.emoji, centerX, height * 0.17);

//     // Uploaded image
//     if (photoURL) {
//       const img = new Image();
//       // The image is cached after its first load.
//       if (drawFrame.imageURL !== photoURL) {
//         drawFrame.imageURL = photoURL;
//         drawFrame.image = img;
//         img.src = photoURL;
//       }
//       const image = drawFrame.image;
//       if (image?.complete && image.naturalWidth) {
//         const size = width * 0.31;
//         const x = centerX - size / 2;
//         const y = height * 0.22;
//         ctx.save();
//         ctx.beginPath();
//         ctx.arc(centerX, y + size / 2, size / 2, 0, Math.PI * 2);
//         ctx.clip();
//         const ratioImg = Math.max(size / image.width, size / image.height);
//         const iw = image.width * ratioImg;
//         const ih = image.height * ratioImg;
//         ctx.drawImage(image, centerX - iw / 2, y + size / 2 - ih / 2, iw, ih);
//         ctx.restore();
//         ctx.strokeStyle = accent;
//         ctx.lineWidth = 4 * scale;
//         ctx.beginPath();
//         ctx.arc(centerX, y + size / 2, size / 2 + 4 * scale, 0, Math.PI * 2);
//         ctx.stroke();
//       }
//     }

//     const textTop = photoURL ? height * 0.63 : height * 0.37;
//     const maxTextWidth = width * 0.75;

//     ctx.fillStyle = accent;
//     ctx.font = `bold ${Math.max(18, width * 0.055)}px Georgia`;
//     ctx.fillText(title || "You Are Invited!", centerX, textTop);

//     ctx.fillStyle = "#ffffff";
//     ctx.font = `${Math.max(14, width * 0.045)}px Georgia`;
//     ctx.fillText(name || "Your Name Here", centerX, textTop + height * 0.075);

//     ctx.font = `${Math.max(10, width * 0.026)}px Arial`;
//     const words = (message || "").split(" ");
//     let line = "";
//     let y = textTop + height * 0.13;
//     words.forEach(word => {
//       const test = line + word + " ";
//       if (ctx.measureText(test).width > maxTextWidth && line) {
//         ctx.fillText(line, centerX, y);
//         line = word + " ";
//         y += height * 0.035;
//       } else line = test;
//     });
//     if (line) ctx.fillText(line, centerX, y);

//     const details = [date, time, venue].filter(Boolean);
//     ctx.font = `${Math.max(10, width * 0.028)}px Arial`;
//     ctx.fillStyle = accent;
//     details.forEach((detail, index) => {
//       ctx.fillText(detail, centerX, height * 0.79 + index * height * 0.035);
//     });

//     ctx.font = `${Math.max(12, width * 0.03)}px Georgia`;
//     ctx.fillText("We look forward to seeing you!", centerX, height * 0.9);
//   };

//   useEffect(() => {
//     if (step !== 3 || !selected || !canvasRef.current) return;
//     const canvas = canvasRef.current;
//     const ctx = canvas.getContext("2d");
//     let running = true;
//     const width = ratio === "9:16" ? 360 : 640;
//     const height = ratio === "9:16" ? 640 : 360;
//     canvas.width = width;
//     canvas.height = height;

//     const render = timestamp => {
//       if (!running) return;
//       drawFrame(ctx, width, height, timestamp);
//       animationRef.current = requestAnimationFrame(render);
//     };
//     animationRef.current = requestAnimationFrame(render);
//     return () => {
//       running = false;
//       cancelAnimationFrame(animationRef.current);
//     };
//   }, [step, selected, name, title, message, date, time, venue, photoURL, ratio]);

//   const toggleMusic = () => {
//     if (!audioRef.current || !audioURL) return;
//     if (playing) {
//       audioRef.current.pause();
//       setPlaying(false);
//     } else {
//       audioRef.current.play().then(() => setPlaying(true)).catch(() => setError("Could not play this audio file."));
//     }
//   };

//   const exportVideo = async () => {
//     if (!canvasRef.current) return;
//     setError("");
//     setExporting(true);
//     setProgress(0);
//     setStatus("Preparing video...");
//     try {
//       const canvas = canvasRef.current;
//       const stream = canvas.captureStream(30);
//       let mixedStream = stream;

//       if (audioURL && audioRef.current) {
//         const audio = audioRef.current;
//         audio.currentTime = 0;
//         const audioStream = audio.captureStream ? audio.captureStream() : audio.mozCaptureStream?.();
//         if (audioStream) {
//           mixedStream = new MediaStream([
//             ...stream.getVideoTracks(),
//             ...audioStream.getAudioTracks()
//           ]);
//         }
//       }

//       const mimeTypes = [
//         "video/webm;codecs=vp9,opus",
//         "video/webm;codecs=vp8,opus",
//         "video/webm"
//       ];
//       const mimeType = mimeTypes.find(type => MediaRecorder.isTypeSupported(type));
//       if (!mimeType) throw new Error("Your browser does not support video recording.");

//       const recorder = new MediaRecorder(mixedStream, { mimeType, videoBitsPerSecond: 5000000 });
//       const chunks = [];

//       const recording = new Promise((resolve, reject) => {
//         recorder.ondataavailable = e => {
//           if (e.data.size) chunks.push(e.data);
//         };
//         recorder.onerror = () => reject(new Error("Video recording failed."));
//         recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
//       });

//       if (audioURL && audioRef.current) {
//         audioRef.current.loop = true;
//         await audioRef.current.play().catch(() => {});
//       }

//       recorder.start(250);
//       setStatus("Recording your invitation...");
//       let seconds = 0;
//       const duration = 12;
//       const interval = setInterval(() => {
//         seconds++;
//         setProgress(Math.min(80, Math.round(seconds / duration * 80)));
//         if (seconds >= duration) {
//           clearInterval(interval);
//           recorder.stop();
//         }
//       }, 1000);

//       const webmBlob = await recording;
//       if (audioRef.current) audioRef.current.pause();
//       mixedStream.getTracks().forEach(track => track.stop());

//       setStatus("Converting to MP4...");
//       const ffmpeg = new FFmpeg();
//       ffmpegRef.current = ffmpeg;

//       ffmpeg.on("progress", ({ progress: p }) => {
//         setProgress(80 + Math.round(p * 19));
//       });

//       const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd";
//       await ffmpeg.load({
//         coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
//         wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm")
//       });

//       await ffmpeg.writeFile("input.webm", await fetchFile(webmBlob));
//       await ffmpeg.exec([
//         "-i", "input.webm",
//         "-c:v", "libx264",
//         "-preset", "ultrafast",
//         "-pix_fmt", "yuv420p",
//         "-movflags", "+faststart",
//         "-c:a", "aac",
//         "-b:a", "128k",
//         "invitation.mp4"
//       ]);

//       const data = await ffmpeg.readFile("invitation.mp4");
//       const mp4Blob = new Blob([data], { type: "video/mp4" });
//       const url = URL.createObjectURL(mp4Blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = "CalcHub-Invitation.mp4";
//       link.click();
//       URL.revokeObjectURL(url);
//       await ffmpeg.terminate();
//       setProgress(100);
//       setStatus("Your MP4 video is ready!");
//     } catch (err) {
//       console.error(err);
//       setError(err.message || "Video export failed. Please try again.");
//       setStatus("");
//     } finally {
//       setExporting(false);
//       setPlaying(false);
//     }
//   };

//   const reset = () => {
//     setSelected(null);
//     setStep(1);
//     setName("");
//     setTitle("You Are Invited!");
//     setMessage("Join us for a beautiful celebration");
//     setDate("");
//     setTime("");
//     setVenue("");
//     setPhoto(null);
//     setPhotoURL("");
//     setAudio(null);
//     setAudioURL("");
//     setStatus("");
//     setError("");
//   };

//   const inputStyle = {
//     width: "100%", padding: "12px 14px", border: "1px solid #dce3ed",
//     borderRadius: 10, fontSize: 14, outline: "none", background: "#fff",
//     color: "#172033", boxSizing: "border-box"
//   };

//   return (
//     <div className="ci-page">
//       <style>{`
//         .ci-page{min-height:100vh;background:#f7f9fc;color:#172033;font-family:inherit;padding:28px 18px 60px}
//         .ci-wrap{max-width:1150px;margin:auto}
//         .ci-heading{text-align:center;margin:8px 0 28px}
//         .ci-heading h1{font-size:clamp(26px,4vw,38px);font-weight:800;margin:0 0 10px;color:#101827}
//         .ci-heading h1 span{color:#2563eb}
//         .ci-heading p{color:#68758a;margin:0;font-size:15px}
//         .ci-steps{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin:24px 0 32px}
//         .ci-step{display:flex;align-items:center;gap:8px;padding:9px 15px;border-radius:30px;background:#fff;color:#778196;border:1px solid #e3e8ef;font-size:13px;font-weight:600}
//         .ci-step.active{background:#eaf1ff;color:#2563eb;border-color:#b9ceff}
//         .ci-step.done{color:#059669;background:#eafaf3;border-color:#b8ebd2}
//         .ci-panel{background:#fff;border:1px solid #e8edf4;border-radius:18px;padding:24px;box-shadow:0 5px 24px rgba(20,38,70,.045)}
//         .ci-panel h2{font-size:21px;margin:0 0 6px;font-weight:750}
//         .ci-sub{color:#7b8799;font-size:14px;margin:0 0 20px}
//         .ci-categories{display:flex;gap:8px;overflow-x:auto;padding:3px 0 14px;scrollbar-width:thin}
//         .ci-chip{white-space:nowrap;border:1px solid #e0e6ef;background:#fff;color:#566176;padding:9px 15px;border-radius:25px;cursor:pointer;font-size:13px;font-weight:600}
//         .ci-chip.active{background:#2563eb;border-color:#2563eb;color:#fff}
//         .ci-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:17px}
//         .ci-template{border:1px solid #e7ebf2;border-radius:14px;overflow:hidden;background:#fff;transition:.2s;cursor:pointer}
//         .ci-template:hover{transform:translateY(-3px);box-shadow:0 8px 24px #17203315;border-color:#a8c2ff}
//         .ci-thumb{height:220px;display:flex;align-items:center;justify-content:center;position:relative;text-align:center;padding:14px;overflow:hidden}
//         .ci-thumb-inner{border:1px solid #ffffff90;width:85%;height:90%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;padding:10px;box-sizing:border-box}
//         .ci-thumb-emoji{font-size:30px;margin-bottom:13px}
//         .ci-thumb-title{font-family:Georgia,serif;font-size:19px;font-weight:bold}
//         .ci-thumb-name{font-size:12px;margin-top:9px;opacity:.9}
//         .ci-template-info{padding:12px 13px}
//         .ci-template-info strong{display:block;font-size:14px}
//         .ci-template-info small{display:block;color:#8993a3;margin-top:4px}
//         .ci-primary{border:0;background:#2563eb;color:#fff;border-radius:10px;padding:12px 19px;font-size:14px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px}
//         .ci-primary:hover{background:#1d4ed8}
//         .ci-secondary{border:1px solid #dce3ed;background:#fff;color:#344054;border-radius:10px;padding:11px 16px;font-size:14px;font-weight:650;cursor:pointer;display:inline-flex;align-items:center;gap:7px}
//         .ci-editor{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,.8fr);gap:25px;align-items:start}
//         .ci-preview{background:#101827;border-radius:16px;padding:20px;display:flex;justify-content:center;align-items:center;min-height:430px}
//         .ci-canvas{max-width:100%;max-height:560px;border-radius:8px;object-fit:contain;box-shadow:0 8px 30px #0005}
//         .ci-field{margin:0 0 15px}
//         .ci-field label{display:block;font-size:13px;font-weight:700;color:#364152;margin-bottom:7px}
//         .ci-upload{border:1px dashed #aabbd3;border-radius:12px;padding:17px;text-align:center;background:#f8faff;cursor:pointer;color:#53647a;font-size:13px}
//         .ci-upload:hover{border-color:#2563eb;background:#f1f6ff}
//         .ci-actions{display:flex;justify-content:space-between;gap:10px;margin-top:22px;flex-wrap:wrap}
//         .ci-error{background:#fff1f2;color:#be123c;padding:12px 14px;border-radius:9px;margin:14px 0;font-size:13px}
//         .ci-success{background:#ecfdf5;color:#047857;padding:12px 14px;border-radius:9px;margin:14px 0;font-size:13px}
//         .ci-progress{height:8px;background:#e6eaf0;border-radius:10px;overflow:hidden;margin-top:10px}
//         .ci-progress div{height:100%;background:#2563eb;transition:width .3s}
//         .ci-ratios{display:flex;gap:9px}
//         .ci-ratio{flex:1;border:1px solid #dce3ed;background:#fff;border-radius:10px;padding:12px;cursor:pointer;font-weight:650;color:#475467}
//         .ci-ratio.active{border-color:#2563eb;background:#eff5ff;color:#2563eb}
//         @media(max-width:850px){.ci-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.ci-editor{grid-template-columns:1fr}.ci-preview{min-height:300px}}
//         @media(max-width:600px){.ci-page{padding:20px 12px 40px}.ci-panel{padding:16px}.ci-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}.ci-thumb{height:190px}.ci-thumb-title{font-size:16px}.ci-steps{gap:6px}.ci-step{padding:8px 10px;font-size:11px}.ci-preview{min-height:260px;padding:12px}.ci-actions>*{flex:1;justify-content:center}}
//       `}</style>

//       <div className="ci-wrap">
//         <div className="ci-heading">
//           <h1><Sparkles size={25} color="#2563eb" style={{ verticalAlign: "middle" }} /> Invitation <span>Video Maker</span></h1>
//           <p>Create beautiful invitation videos in minutes. No login, no watermark.</p>
//         </div>

//         <div className="ci-steps">
//           {["Choose Template", "Customize", "Preview & Download"].map((s, i) => (
//             <div key={s} className={`ci-step ${step === i + 1 ? "active" : step > i + 1 ? "done" : ""}`}>
//               {step > i + 1 ? <Check size={15} /> : <span>{i + 1}</span>} {s}
//             </div>
//           ))}
//         </div>

//         {step === 1 && (
//           <div className="ci-panel">
//             <h2>Choose Your Invitation Template</h2>
//             <p className="ci-sub">Select an occasion and choose a design you love.</p>
//             <div className="ci-categories">
//               {categories.map(c => <button key={c} onClick={() => setCategory(c)} className={`ci-chip ${category === c ? "active" : ""}`}>{c}</button>)}
//             </div>
//             <div className="ci-grid">
//               {filtered.map(t => (
//                 <div className="ci-template" key={t.id} onClick={() => { setSelected(t); setStep(2); setError(""); }}>
//                   <div className="ci-thumb" style={{ background: `linear-gradient(145deg,${t.bg[0]},${t.bg[1]})` }}>
//                     <div className="ci-thumb-inner" style={{ borderColor: t.accent }}>
//                       <div className="ci-thumb-emoji">{t.emoji}</div>
//                       <div className="ci-thumb-title" style={{ color: t.accent }}>{t.name}</div>
//                       <div className="ci-thumb-name">You're Invited</div>
//                       <div style={{ fontSize: 10, marginTop: 14, color: "#fff" }}>✦ A Special Celebration ✦</div>
//                     </div>
//                   </div>
//                   <div className="ci-template-info">
//                     <strong>{t.name}</strong>
//                     <small>{t.category}</small>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}

//         {step === 2 && selected && (
//           <div className="ci-panel">
//             <h2>Customize Your Invitation</h2>
//             <p className="ci-sub">Add your details and make this invitation yours.</p>
//             <div className="ci-editor">
//               <div>
//                 <div className="ci-field">
//                   <label>Upload Your Photo (Optional)</label>
//                   <label className="ci-upload">
//                     <ImagePlus size={25} style={{ display: "block", margin: "0 auto 7px" }} />
//                     {photo ? photo.name : "Choose a photo from your device"}
//                     <input type="file" accept="image/*" hidden onChange={handlePhoto} />
//                   </label>
//                   {photoURL && <button className="ci-secondary" style={{ marginTop: 8 }} onClick={() => { setPhoto(null); setPhotoURL(""); }}> <X size={14} /> Remove Photo</button>}
//                 </div>
//                 <div className="ci-field"><label>Invitation Heading</label><input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} maxLength={70} /></div>
//                 <div className="ci-field"><label>Name</label><input style={inputStyle} placeholder="Enter name" value={name} onChange={e => setName(e.target.value)} maxLength={45} /></div>
//                 <div className="ci-field"><label>Invitation Message</label><textarea style={{ ...inputStyle, minHeight: 75, resize: "vertical" }} value={message} onChange={e => setMessage(e.target.value)} maxLength={180} /></div>
//                 <div className="ci-field"><label><Calendar size={14} style={{ verticalAlign: "middle" }} /> Event Date</label><input style={inputStyle} type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
//                 <div className="ci-field"><label><Clock size={14} style={{ verticalAlign: "middle" }} /> Event Time</label><input style={inputStyle} type="time" value={time} onChange={e => setTime(e.target.value)} /></div>
//                 <div className="ci-field"><label><MapPin size={14} style={{ verticalAlign: "middle" }} /> Venue</label><input style={inputStyle} placeholder="Enter event location" value={venue} onChange={e => setVenue(e.target.value)} maxLength={70} /></div>
//               </div>
//               <div>
//                 <div className="ci-field">
//                   <label><Music size={15} style={{ verticalAlign: "middle" }} /> Background Music</label>
//                   <label className="ci-upload">
//                     <Music size={23} style={{ display: "block", margin: "0 auto 7px" }} />
//                     {audio ? audio.name : "Upload your own MP3 or audio"}
//                     <input type="file" accept="audio/*" hidden onChange={handleAudio} />
//                   </label>
//                   {audioURL && (
//                     <div style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 10 }}>
//                       <button className="ci-secondary" onClick={toggleMusic}>{playing ? <Pause size={16} /> : <Play size={16} />}{playing ? "Pause" : "Play"}</button>
//                       <button className="ci-secondary" onClick={() => { setAudio(null); setAudioURL(""); setPlaying(false); }}>Remove</button>
//                     </div>
//                   )}
//                   <audio ref={audioRef} src={audioURL || undefined} onEnded={() => setPlaying(false)} />
//                 </div>
//                 <div className="ci-field">
//                   <label>Video Format</label>
//                   <div className="ci-ratios">
//                     <button className={`ci-ratio ${ratio === "9:16" ? "active" : ""}`} onClick={() => setRatio("9:16")}>9:16 Vertical</button>
//                     <button className={`ci-ratio ${ratio === "16:9" ? "active" : ""}`} onClick={() => setRatio("16:9")}>16:9 Horizontal</button>
//                   </div>
//                 </div>
//                 <div style={{ marginTop: 25, padding: 15, borderRadius: 12, background: "#f5f8ff" }}>
//                   <strong style={{ fontSize: 14 }}>Selected Template</strong>
//                   <p style={{ margin: "6px 0 0", color: "#64748b", fontSize: 13 }}>{selected.emoji} {selected.name}</p>
//                 </div>
//                 <div style={{ marginTop: 14, fontSize: 12, color: "#7b8799" }}>
//                   <Volume2 size={15} style={{ verticalAlign: "middle" }} /> Upload your own audio to include music in your video.
//                 </div>
//               </div>
//             </div>
//             <div className="ci-actions">
//               <button className="ci-secondary" onClick={() => setStep(1)}><ArrowLeft size={16} /> Templates</button>
//               <button className="ci-primary" onClick={() => { setError(""); setStep(3); }}>Preview Video <ArrowRight size={16} /></button>
//             </div>
//           </div>
//         )}

//         {step === 3 && selected && (
//           <div className="ci-panel">
//             <h2>Preview Your Invitation</h2>
//             <p className="ci-sub">Check your design before exporting your video.</p>
//             <div className="ci-preview">
//               <canvas ref={canvasRef} className="ci-canvas" style={{ aspectRatio: ratio === "9:16" ? "9/16" : "16/9", width: ratio === "9:16" ? "auto" : "100%", height: ratio === "9:16" ? "min(65vh,560px)" : "auto" }} />
//             </div>
//             <div className="ci-actions">
//               <button className="ci-secondary" onClick={() => setStep(2)}><ArrowLeft size={16} /> Edit Details</button>
//               <button className="ci-primary" disabled={exporting} onClick={exportVideo}>
//                 {exporting ? <LoaderCircle size={16} /> : <Download size={16} />}
//                 {exporting ? "Creating Video..." : "Download MP4"}
//               </button>
//             </div>
//             {exporting && <div style={{ marginTop: 18 }}>
//               <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}><span>{status}</span><strong>{progress}%</strong></div>
//               <div className="ci-progress"><div style={{ width: `${progress}%` }} /></div>
//             </div>}
//             {status && !exporting && <div className="ci-success">{status}</div>}
//             {error && <div className="ci-error">{error}</div>}
//           </div>
//         )}
//         {error && step !== 3 && <div className="ci-error">{error}</div>}
//         <div style={{ textAlign: "center", marginTop: 24 }}>
//           <button className="ci-secondary" onClick={reset}>Start New Invitation</button>
//         </div>
//       </div>
//     </div>
//   );
// }
