'use strict';
/* ---------- Recorded audio: music and narration ---------- */
const BANK = {}, asked = {};
function AUDIO(name, parts) { BANK[name] = parts; }
function fetchAudio(name) { // audio files are little scripts, see README
  return asked[name] || (asked[name] = new Promise(done => {
    const s = document.createElement('script'); s.src = `audio/${name}.js`; s.onload = () => { s.remove(); done(BANK[name] || null); }; s.onerror = () => { s.remove(); delete asked[name]; done(null); }; document.head.append(s);
  }));
}
const decoded = new Map();
async function loadAudio(name) { // -> { part: AudioBuffer }, keeping only the last few in memory
  if (!ac) return null; if (decoded.has(name)) { const v = decoded.get(name); decoded.delete(name); decoded.set(name, v); return v; }
  const job = (async () => {
    const raw = await fetchAudio(name); if (!raw) return null; const out = { dur: raw.dur };
    for (const k in raw) if (typeof raw[k] === 'string') { const b = atob(raw[k]), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); try { out[k] = await ac.decodeAudioData(u.buffer); } catch (e) { out[k] = null; } }
    delete BANK[name]; delete asked[name]; return out;
  })();
  decoded.set(name, job); while (decoded.size > 4) decoded.delete(decoded.keys().next().value); return job;
}
/* Music: two layers per fight that start together. The second is silent until the keeper changes. */
const music = {
  now: null, want: '', level: .8,
  async play(name, { hush = false, level = .8 } = {}) {
    if (this.want === name && this.now) { this.hush(hush); this.volume(level); return; }
    this.want = name; this.pending = { hush, level, two: false }; this.stop(.9, true); if (!save.music || !ac) return;
    const d = await loadAudio(name); if (this.want !== name || !d || !d.a || !save.music) return; const p = this.pending;
    const t = ac.currentTime + .06, out = ac.createGain(), low = ac.createBiquadFilter(), n = { out, low, name, src: [] };
    low.type = 'lowpass'; low.Q.value = .4; low.frequency.value = p.hush ? 620 : 19000; out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(p.level, t + (p.hush ? 1.6 : .25)); low.connect(out).connect(ac.destination);
    for (const k of ['a', 'b']) if (d[k]) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = d[k]; s.loop = true; s.loopStart = 0; s.loopEnd = Math.min(d.dur, d[k].duration); g.gain.value = k === 'a' || p.two ? 1 : 0; s.connect(g).connect(low); s.start(t); n.src.push(s); if (k === 'b') n.two = g; }
    this.now = n;
  },
  slide(param, to, time) { const t = ac.currentTime; param.cancelScheduledValues(t); param.setValueAtTime(Math.max(param.value, 1e-4), t); param.linearRampToValueAtTime(to, t + time); },
  hush(on) { if (this.pending) this.pending.hush = on; if (this.now) { const f = this.now.low.frequency, t = ac.currentTime; f.cancelScheduledValues(t); f.setValueAtTime(f.value, t); f.exponentialRampToValueAtTime(on ? 620 : 19000, t + (on ? .5 : .7)); } }, // heard through a wall, then the door opens
  volume(v, time = .6) { if (this.pending) this.pending.level = v; if (this.now) this.slide(this.now.out.gain, v, time); },
  rise() { if (this.pending) this.pending.two = true; if (this.now && this.now.two) this.slide(this.now.two.gain, 1, .8); },
  stop(time = 1, keep) { if (!keep) this.want = ''; const n = this.now; this.now = null; if (n) { this.slide(n.out.gain, 0, time); n.src.forEach(s => s.stop(ac.currentTime + time + .05)); } },
};

/* ---------- Painted scenes ---------- */
let film = null;
const seen = id => (save.seen || (save.seen = {}))[id];
function playFilm(id, done) {
  save.seen = save.seen || {}; save.seen[id] = 1; store();
  mode = 'film'; for (const e of ['hud', 'home', 'pz', 'end', 'talk', 'book']) $(e).hidden = true; $('film').hidden = false; $('shots').innerHTML = ''; $('fT').innerHTML = ''; $('fN').textContent = '';
  const lines = SCENES[id], f = film = { id, lines, i: -1, done, t: 0, end: Infinity, art: '', shot: 0, id0: Math.random() };
  music.play(id === 'prologue' || id === 'epilogue' || id === 'cans' ? 'm_' + id : `m_${id}L`, { level: .62 });
  const arts = [...new Set(lines.map(l => l.art))], pics = arts.flatMap(a => ['', 'f'].map(k => { const m = new Image(); m.src = `art/${a}${k}.webp`; return m.decode().catch(() => 0); }));
  Promise.all([loadAudio('v_' + id), Promise.all(pics)]).then(([v]) => { if (film !== f) return; f.voice = v || {}; f.ready = true; nextShot(); });
  filmLast = 0; requestAnimationFrame(filmFrame);
}
const lineTime = (f, l, i) => { const b = save.sound && f.voice[i]; return b ? b.duration + .15 : l.who === 'a' ? l.text.length / 24 + 1.6 : l.text.length / 15 + 1.4; };
function nextShot() {
  const f = film; if (!f) return; hushVoice(); if (++f.i >= f.lines.length) return endFilm();
  const l = f.lines[f.i], T0 = lineTime(f, l, f.i); f.t = 0; f.end = T0; f.c = null;
  if (l.art !== f.art) { // a new painting: work out how long it will stay, and drift across it for that long
    f.art = l.art; let stay = 0; for (let k = f.i; k < f.lines.length && f.lines[k].art === l.art; k++) stay += lineTime(f, f.lines[k], k); paintShot(l.art, stay + 2.5, f.shot++);
  }
  const mine = l.who === 'a'; $('film').classList.toggle('arny', mine); $('fN').textContent = mine ? 'Arny' : '';
  if (mine) { f.c = { text: l.text, who: 'a', n: 0, wait: .3, hush: 0, open: false, act: 0, end: '!' }; $('fT').innerHTML = ''; return; }
  const words = l.text.split(' '), total = l.text.length, talkFor = T0 - 1.5; let at = 0; $('fT').innerHTML = words.map(w => { const d = .1 + at / total * talkFor; at += w.length + 1; return `<span style="animation-delay:${d.toFixed(2)}s">${w}</span>`; }).join(' ');
  const b = save.sound && ac && f.voice[f.i]; if (b) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = 1.25; s.connect(g).connect(ac.destination); s.start(); f.src = s; f.gain = g; music.volume(.4, .4); }
}
function hushVoice() { const f = film; if (f && f.src) { const s = f.src; f.gain.gain.setTargetAtTime(0, ac.currentTime, .04); s.stop(ac.currentTime + .2); f.src = null; } }
function paintShot(art, stay, n) {
  const box = document.createElement('div'); box.className = 'shot'; const img = k => { const m = new Image(); m.src = `art/${art}${k}.webp`; m.alt = ''; m.draggable = false; box.append(m); return m; }, back = img(''), front = img('f');
  // back and front travel at different speeds, which gives the flat painting depth
  const d = n % 2 ? -1 : 1, up = [-.6, .7, 0][n % 3], close = n % 4 !== 2, o = { duration: stay * 1000, easing: 'cubic-bezier(.3,.1,.7,.9)', fill: 'both' };
  const at = (x, y, z) => ({ transform: `translate3d(${x}%,${y}%,0) scale(${z})` });
  back.animate([at(2.2 * d, up, close ? 1.09 : 1.17), at(-2.2 * d, -up, close ? 1.15 : 1.09)], o); front.animate([at(3 * d, up * .6, close ? 1.08 : 1.24), at(-3.4 * d, -up * .6 + 1, close ? 1.22 : 1.09)], o);
  $('shots').append(box); box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: n ? 1400 : 1000, fill: 'both' }).onfinish = () => { while (box.previousSibling) box.previousSibling.remove(); };
}
function endFilm() { const f = film; if (!f) return; hushVoice(); film = null; $('film').hidden = true; $('shots').innerHTML = ''; f.done(); }
function tapFilm() { const f = film; if (!f || !f.ready) return; if (f.c && f.c.n < f.c.text.length) { f.c.n = f.c.text.length; $('fT').innerHTML = inked(f.c.text, false); f.end = f.t + 2.5; } else nextShot(); }
let filmLast = 0;
function filmFrame(now) { // only keeps time; the paintings move by themselves
  if (!film) return; requestAnimationFrame(filmFrame); const dt = filmLast ? Math.min(.1, (now - filmLast) / 1000) : 0; filmLast = now; const f = film; if (!f.ready) return; f.t += dt;
  if (f.c && f.c.n < f.c.text.length) { if (mumble(f.c, VOICES.a, dt)) $('fT').innerHTML = inked(f.c.text.slice(0, f.c.n), false); if (f.c.n >= f.c.text.length) f.end = f.t + 2; else f.end = Infinity; }
  if (f.t >= f.end) nextShot();
}
