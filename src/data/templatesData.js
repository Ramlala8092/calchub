


export const CATEGORIES = [
  { id: 'newyear', label: 'Happy New Year', heading: 'Happy New Year' },
  { id: 'holi', label: 'Happy Holi', heading: 'Happy Holi' },
  { id: 'wedding', label: 'Wedding', heading: 'Wedding Invitation' },
  { id: 'reception', label: 'Reception', heading: 'Reception Invite' },
  { id: 'engagement', label: 'Engagement', heading: 'Engagement Ceremony' },
];

export const MUSIC_PRESETS = [
  { id: 'festive', label: 'Festive Celebration' },
  { id: 'shehnai', label: 'Wedding Shehnai Synth' },
  { id: 'piano', label: 'Romantic Piano Chimes' },
  { id: 'party', label: 'Upbeat Party Beat' },
  { id: 'ambient', label: 'Soft Classical Ambient' },
];

export const FONTS = {
  serif: '"Playfair Display", Georgia, serif',
  royal: 'Marcellus, "Times New Roman", serif',
  script: '"Great Vibes", cursive',
  modern: 'Poppins, Arial, sans-serif',
};

const greetingFields = (message) => [
  { name: 'sender', label: 'Sender name', type: 'text', defaultValue: 'The Sharma Family' },
  { name: 'message', label: 'Greeting message', type: 'textarea', defaultValue: message },
];

const inviteFields = [
  { name: 'groom', label: 'Groom name', type: 'text', defaultValue: 'Aarav' },
  { name: 'bride', label: 'Bride name', type: 'text', defaultValue: 'Priya' },
  { name: 'date', label: 'Event date', type: 'date', defaultValue: '2027-02-14' },
  { name: 'time', label: 'Event time', type: 'time', defaultValue: '19:00' },
  { name: 'venue', label: 'Venue', type: 'text', defaultValue: 'Hotel Maurya, Gandhi Maidan, Patna' },
];

const FIELDS = {
  newyear: greetingFields('May the new year bring you joy, good health and success!'),
  holi: greetingFields('May your life be filled with the colours of love and happiness!'),
  wedding: inviteFields,
  reception: inviteFields,
  engagement: inviteFields,
};

// [id, category, title, badge, gradient, accent, text, font, border, particles, music, photoShape, duration]
const ROWS = [
  ['ny-royal-photo', 'newyear', 'Royal Photo Fireworks 2027', 'New', ['#05030f', '#14081f', '#08040c'], '#ffc94a', '#fff6dc', 'script', 'ornate-gold', 'fireworks', 'festive', 'circle', 30],
  ['ny-royal-ruby', 'newyear', 'Ruby Red Fireworks 2027', 'New', ['#2a0006', '#7d0a1c', '#33000a'], '#ffd56a', '#ffffff', 'script', 'ornate-gold', 'fireworks', 'festive', 'circle', 30],
  ['ny-royal-blue', 'newyear', 'Royal Blue Fireworks 2027', 'New', ['#020a2e', '#0b2f8a', '#041046'], '#7fe3ff', '#ffffff', 'script', 'ornate-gold', 'fireworks', 'festive', 'circle', 30],
  ['ny-royal-green', 'newyear', 'Emerald Fireworks 2027', 'New', ['#00190f', '#05603f', '#012a1b'], '#f6e27a', '#ffffff', 'script', 'ornate-gold', 'fireworks', 'festive', 'circle', 30],
  ['ny-royal-purple', 'newyear', 'Purple Pink Fireworks 2027', 'New', ['#1c0033', '#6a0f7a', '#3d0030'], '#ff9ed8', '#ffffff', 'script', 'ornate-gold', 'fireworks', 'festive', 'circle', 30],
  ['ny-fireworks', 'newyear', 'Golden Fireworks Night', 'Popular', ['#050a24', '#1b1452', '#3a1c4a'], '#ffd166', '#ffffff', 'serif', 'ornate-gold', 'fireworks', 'festive', 'circle', 11],
  ['ny-neon', 'newyear', 'Neon Party Countdown', 'Party', ['#10002b', '#3c096c', '#03045e'], '#00f5d4', '#ffffff', 'modern', 'neon-glow', 'fireworks', 'party', 'circle', 10],
  ['ny-luxury', 'newyear', 'Minimal Luxury Black & Gold', 'Premium', ['#000000', '#17130a', '#2b2110'], '#d4af37', '#f8f1dc', 'royal', 'minimal-double', 'golden-sparkles', 'ambient', 'circle', 12],
  ['ny-family', 'newyear', '3D Sparkle Family Greeting', 'Family', ['#0b3d91', '#5b2a86', '#c2185b'], '#ffe066', '#ffffff', 'modern', 'ornate-gold', 'golden-sparkles', 'festive', 'frame', 11],
  ['ny-photo', 'newyear', 'Photo Frame New Year Wish', 'Photo', ['#012a36', '#05505c', '#0b7a75'], '#ffc857', '#ffffff', 'script', 'royal-arch', 'fireworks', 'piano', 'arch', 12],
  ['ny-lantern', 'newyear', 'Red Lantern Celebration', 'New', ['#3d0008', '#9b0d18', '#4a0410'], '#ffd23f', '#fff6e0', 'modern', 'ornate-gold', 'golden-sparkles', 'festive', 'circle', 11],
  ['ny-clock', 'newyear', 'Midnight Clock 2027', 'New', ['#16003a', '#5a189a', '#240046'], '#ffcf8b', '#ffffff', 'serif', 'minimal-double', 'fireworks', 'party', 'circle', 11],
  ['ny-bauble', 'newyear', 'Golden Bauble Teal', 'New', ['#001f24', '#006d6f', '#00343a'], '#f2c14e', '#ffffff', 'modern', 'minimal-double', 'golden-sparkles', 'ambient', 'circle', 10],
  ['ny-balloons', 'newyear', 'Balloon Party Wish', 'New', ['#0a1f5c', '#3453c4', '#7b2cbf'], '#ffe066', '#ffffff', 'script', 'neon-glow', 'fireworks', 'party', 'circle', 10],
  ['ny-ribbon', 'newyear', 'Royal Blush 2027', 'New', ['#fff0f5', '#ffd6e5', '#f8c8dc'], '#8a1c4a', '#4a1630', 'serif', 'floral-frame', 'rose-petals', 'piano', 'circle', 11],
  ['ny-hindi', 'newyear', 'नव वर्ष की शुभकामनाएं', 'Hindi', ['#7a1f00', '#d9580d', '#7b1230'], '#ffe29a', '#fffaf0', 'modern', 'royal-arch', 'rose-petals', 'shehnai', 'circle', 12],
  ['holi-gulal', 'holi', 'Vibrant Gulal Color Splash', 'Popular', ['#ff006e', '#8338ec', '#3a86ff'], '#ffee32', '#ffffff', 'modern', 'neon-glow', 'gulal-splash', 'party', 'circle', 11],
  ['holi-dhol', 'holi', 'Traditional Dhol & Pichkari', 'Desi', ['#7b2d00', '#c2410c', '#be185d'], '#ffe08a', '#ffffff', 'royal', 'ornate-gold', 'gulal-splash', 'festive', 'circle', 10],
  ['holi-floral', 'holi', 'Soft Floral Holi', 'Elegant', ['#fff1f2', '#fde2ff', '#e0f2fe'], '#be185d', '#3b1d4a', 'serif', 'floral-frame', 'rose-petals', 'ambient', 'arch', 12],
  ['holi-photo', 'holi', 'Photo Frame Holi Greeting', 'Photo', ['#065f46', '#0e7490', '#6d28d9'], '#fde047', '#ffffff', 'modern', 'minimal-double', 'gulal-splash', 'festive', 'frame', 11],
  ['holi-type', 'holi', 'Modern Festive Typography', 'New', ['#fffbeb', '#fef3c7', '#ffe4e6'], '#d9006c', '#221a4a', 'modern', 'minimal-double', 'gulal-splash', 'party', 'circle', 10],
  ['wed-mandap', 'wedding', 'Royal Red & Gold Mandap', 'Popular', ['#4a0000', '#8b0000', '#5c0a14'], '#f4c95d', '#fff6e0', 'royal', 'royal-arch', 'rose-petals', 'shehnai', 'arch', 12],
  ['wed-palace', 'wedding', 'Rajasthani Heritage Palace', 'Heritage', ['#7c2d12', '#9d174d', '#581c4f'], '#fcd34d', '#fff7ed', 'royal', 'ornate-gold', 'golden-sparkles', 'shehnai', 'arch', 12],
  ['wed-pastel', 'wedding', 'Pastel Floral Dream', 'Elegant', ['#fdf2f8', '#f3e8ff', '#ecfdf5'], '#9d4d73', '#43304a', 'script', 'floral-frame', 'rose-petals', 'piano', 'circle', 12],
  ['wed-temple', 'wedding', 'Traditional Temple Gold', 'Classic', ['#3d2200', '#7a4a00', '#4a2500'], '#ffd700', '#fff8dc', 'royal', 'ornate-gold', 'golden-sparkles', 'shehnai', 'circle', 11],
  ['wed-photo', 'wedding', 'Couple Photo Royal Invite', 'Photo', ['#14213d', '#1f2a5c', '#4a1942'], '#e9c46a', '#ffffff', 'serif', 'royal-arch', 'floating-hearts', 'piano', 'arch', 12],
  ['rec-starry', 'reception', 'Starry Night Gala', 'Popular', ['#020617', '#0f1b4c', '#1e1b4b'], '#c7d2fe', '#ffffff', 'serif', 'minimal-double', 'golden-sparkles', 'piano', 'circle', 11],
  ['rec-velvet', 'reception', 'Royal Velvet Maroon & Gold', 'Royal', ['#2d0410', '#6b0f2b', '#3b0718'], '#e6b85c', '#fdf0d5', 'royal', 'ornate-gold', 'rose-petals', 'shehnai', 'arch', 12],
  ['rec-emerald', 'reception', 'Modern Emerald & Gold', 'Premium', ['#022c22', '#065f46', '#043927'], '#e8c468', '#f7fee7', 'modern', 'minimal-double', 'golden-sparkles', 'ambient', 'frame', 10],
  ['rec-spotlight', 'reception', 'Romantic Couple Spotlight', 'Photo', ['#12001f', '#4a0d4f', '#1a0526'], '#ff8fab', '#ffffff', 'script', 'neon-glow', 'floating-hearts', 'piano', 'circle', 12],
  ['rec-ivory', 'reception', 'Minimalist Ivory & Rose Gold', 'Minimal', ['#fffdf7', '#f9efe6', '#f4e1da'], '#a85d5d', '#3d2b2b', 'serif', 'minimal-double', 'floating-hearts', 'ambient', 'circle', 11],
  ['eng-rings', 'engagement', 'Two Rings Ceremony', 'Popular', ['#1a1040', '#3b1f6e', '#6d2a6a'], '#ffd6a5', '#ffffff', 'serif', 'ornate-gold', 'golden-sparkles', 'piano', 'circle', 11],
  ['eng-save', 'engagement', 'Save The Date Floral', 'Floral', ['#f0fdf4', '#fef9ee', '#ffe4e6'], '#3f7d5a', '#2f3b32', 'script', 'floral-frame', 'rose-petals', 'ambient', 'arch', 12],
  ['eng-bokeh', 'engagement', 'Romantic Bokeh Lights', 'Romantic', ['#1f0a24', '#5e1b4b', '#8a3b2f'], '#ffc6a8', '#fff7f3', 'script', 'minimal-double', 'floating-hearts', 'piano', 'circle', 12],
  ['eng-tilak', 'engagement', 'Traditional Tilak & Sagai', 'Desi', ['#7f1d1d', '#b45309', '#831843'], '#fde68a', '#fffbeb', 'royal', 'royal-arch', 'rose-petals', 'shehnai', 'circle', 11],
  ['eng-polaroid', 'engagement', 'Modern Polaroid Couple', 'Photo', ['#0f3d4c', '#2a6f78', '#bf6b5a'], '#ffe5d9', '#ffffff', 'modern', 'minimal-double', 'floating-hearts', 'party', 'polaroid', 10],
];

export const TEMPLATES = ROWS.map(
  ([id, category, title, badge, bgGradient, accentColor, textColor, font, borderStyle, particleType, defaultMusicPreset, photoShape, duration]) => ({
    id, category, title, badge, duration, bgGradient, accentColor, textColor, borderStyle, particleType,
    defaultMusicPreset, photoShape, fontFamily: FONTS[font], aspectRatio: '9:16', width: 720, height: 1280,
    fields: FIELDS[category],
  })
);