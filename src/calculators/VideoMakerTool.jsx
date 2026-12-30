



import React, { useEffect, useState } from 'react';
import { TEMPLATES, CATEGORIES, MUSIC_PRESETS, FONTS } from '../data/templatesData';
import ToolShell from '../components/ToolShell';
import VideoCanvasEngine from './VideoCanvasEngine';
import '../styles/VideoMakerTool.css';

const DEFAULTS = {};
TEMPLATES.forEach((tpl) => tpl.fields.forEach((f) => { DEFAULTS[`${tpl.category}.${f.name}`] = f.defaultValue; }));

const NY_ICONS = { 'ny-royal-ruby': '🎆', 'ny-royal-blue': '🎇', 'ny-royal-green': '🎆', 'ny-royal-purple': '🎇', 'ny-royal-photo': '🎆', 'ny-lantern': '🏮', 'ny-clock': '🕛', 'ny-bauble': '🟡', 'ny-balloons': '🎈', 'ny-ribbon': '🎀', 'ny-hindi': '🪔' };

const ABOUT = [
  { title: 'What you can make', body: 'Video invitations for weddings, receptions and engagements, plus New Year and Holi greetings. Pick a design, add names, date, venue and message, and preview it straight away.' },
  { title: 'Photo, text and music', body: 'Add your own photo, change the font and text colour, and use a built-in tune or your own song. The video is created in your browser, so your photo and music stay on your device.' },
];

const FAQS = [
  { q: 'Is the invitation video maker free?', a: 'Yes. You can create and download videos for free, without a watermark.' },
  { q: 'Are my photos uploaded anywhere?', a: 'No. Your photo and song are processed in your browser and stay on your device.' },
  { q: 'Can I use my own song?', a: 'Yes. Upload an MP3, WAV or M4A file and choose the second it should start from.' },
  { q: 'Which video format will I get?', a: 'MP4 if your browser supports it, otherwise WebM.' },
  { q: 'Can I make a video without music?', a: 'Yes. Tick "Mute music" before you download.' },
  { q: 'Why is the download not working?', a: 'Your browser may not support video recording. Try the latest version of Chrome, Edge or Safari.' },
];

const shell = {
  full: true,
  badge: 'INVITATION & GREETING VIDEO MAKER',
  title: 'Invitation Video Maker',
  subtitle: 'Choose a design, add your details and download the video. No watermark, and your photos stay on your device.',
  aboutHeading: 'About Invitation Videos',
  about: ABOUT,
  faqs: FAQS,
};

export default function VideoMakerTool() {
  const [filter, setFilter] = useState('all');
  const [template, setTemplate] = useState(null);
  const [edits, setEdits] = useState(DEFAULTS);
  const [photoUrl, setPhotoUrl] = useState('');
  const [font, setFont] = useState('');
  const [color, setColor] = useState('');
  const [audio, setAudio] = useState({ preset: 'festive', file: null, start: 0, muted: false });
  const [busy, setBusy] = useState(false);

  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);

  const open = (tpl) => {
    setTemplate(tpl);
    setFont('');
    setColor('');
    setAudio((a) => ({ ...a, preset: tpl.defaultMusicPreset }));
    window.scrollTo({ top: 0 });
  };
  const changeAudio = (patch) => setAudio((a) => ({ ...a, ...patch }));

  if (!template) {
    const list = TEMPLATES.filter((t) => filter === 'all' || t.category === filter);
    return (
      <ToolShell {...shell}>
      <section className="vm-root">
        <div className="vm-pills">
          {[{ id: 'all', label: `All (${TEMPLATES.length})` }, ...CATEGORIES].map((c) => (
            <button key={c.id} type="button" className={`vm-pill ${filter === c.id ? 'vm-active' : ''}`} aria-pressed={filter === c.id} onClick={() => setFilter(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
        <div className="vm-grid">
          {list.map((t) => (
            <button key={t.id} type="button" className="vm-card" onClick={() => open(t)}>
              <span className={`vm-thumb vm-border-${t.borderStyle}`} style={{ background: `linear-gradient(165deg, ${t.bgGradient.join(', ')})`, color: t.textColor, borderColor: t.accentColor, fontFamily: t.fontFamily }}>
                <span className="vm-badge">{t.badge}</span>
                <span className="vm-thumb-heading" style={{ color: t.accentColor }}>{t.id === 'ny-hindi' ? t.title : CATEGORIES.find((c) => c.id === t.category).heading}</span>
              {NY_ICONS[t.id] && <span className="vm-thumb-icon">{NY_ICONS[t.id]}</span>}
              </span>
              <span className="vm-card-title">{t.title}</span>
              <span className="vm-card-meta">{t.duration} seconds, vertical</span>
            </button>
          ))}
        </div>
      </section>
      </ToolShell>
    );
  }

  const values = {};
  template.fields.forEach((f) => { values[f.name] = edits[`${template.category}.${f.name}`]; });

  return (
    <ToolShell {...shell}>
    <section className="vm-root">
      <button type="button" className="vm-back" disabled={busy} onClick={() => setTemplate(null)}>Back to Templates</button>
      <h2 className="vm-title">{template.title}</h2>
      <div className="vm-editor">
        <div className="vm-preview">
          <VideoCanvasEngine key={template.id} template={template} values={values} photoUrl={photoUrl} fontFamily={FONTS[font]} textColor={color} audio={audio} onBusyChange={setBusy} />
        </div>
        <fieldset className="vm-form" disabled={busy}>
          <div className="vm-panel">
            <h3>Your details</h3>
            {template.fields.map((f) => {
              const key = `${template.category}.${f.name}`;
              const props = { value: edits[key], onChange: (e) => setEdits({ ...edits, [key]: e.target.value }) };
              return (
                <label key={key} className="vm-field">
                  {f.label}
                  {f.type === 'textarea' ? <textarea rows={3} maxLength={140} {...props} /> : <input type={f.type} maxLength={70} {...props} />}
                </label>
              );
            })}
            <label className="vm-field">
              Photo (optional)
              <input type="file" accept="image/*" onChange={(e) => { const file = e.target.files[0]; if (file) setPhotoUrl(URL.createObjectURL(file)); e.target.value = ''; }} />
            </label>
            {photoUrl && <button type="button" className="vm-link" onClick={() => setPhotoUrl('')}>Remove photo</button>}
          </div>

          <div className="vm-panel">
            <h3>Text style</h3>
            <label className="vm-field">
              Font
              <select value={font} onChange={(e) => setFont(e.target.value)}>
                <option value="">Template default</option>
                <option value="serif">Classic serif</option>
                <option value="royal">Royal</option>
                <option value="script">Handwritten script</option>
                <option value="modern">Modern</option>
              </select>
            </label>
            <label className="vm-field">
              Text colour
              <input type="color" value={color || template.textColor} onChange={(e) => setColor(e.target.value)} />
            </label>
            {color && <button type="button" className="vm-link" onClick={() => setColor('')}>Use template colour</button>}
          </div>

          <div className="vm-panel">
            <h3>Music</h3>
            <label className="vm-field">
              Built-in tune
              <select value={audio.preset} disabled={Boolean(audio.file)} onChange={(e) => changeAudio({ preset: e.target.value })}>
                {MUSIC_PRESETS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
            </label>
            <label className="vm-field">
              Or upload your own song (MP3, WAV, M4A)
              <input type="file" accept=".mp3,.wav,.m4a,audio/*" onChange={(e) => { const file = e.target.files[0]; if (file) changeAudio({ file, start: 0 }); e.target.value = ''; }} />
            </label>
            {audio.file && (
              <>
                <p className="vm-file">{audio.file.name}</p>
                <label className="vm-field">
                  Start from (seconds)
                  <input type="number" min="0" step="1" value={audio.start} onChange={(e) => changeAudio({ start: Math.max(0, Number(e.target.value)) })} />
                </label>
                <button type="button" className="vm-link" onClick={() => changeAudio({ file: null, start: 0 })}>Remove song</button>
              </>
            )}
            <label className="vm-check">
              <input type="checkbox" checked={audio.muted} onChange={(e) => changeAudio({ muted: e.target.checked })} />
              Mute music
            </label>
          </div>
        </fieldset>
      </div>
    </section>
    </ToolShell>
  );
}
