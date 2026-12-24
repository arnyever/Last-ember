'use strict';
/* ---------- Tuning ----------
   Roll timing follows Elden Ring's light/medium roll, counted at 30 fps:
   13 invincible frames, then 8 recovery frames where you can be hit. */
const FR = 1 / 30;
const ROLL = { iframes: 13 * FR, recover: 8 * FR };
const STEP_BACK = { time: 0.45 };   // no direction held: a hop with no invincibility
const JUMP = { v: 6.7, g: 17 };                // clears shockwaves, rays and low sweeps
const PLUNGE = { dmg: 20 };                    // attack in the air
const HOLD_TO_SPRINT = 0.26;                             // the roll fires when the button is released before this
const BUFFER = 0.4;                                      // an early press is remembered this long
const ARENA = 16;                                       // speeds and reach are in hard.js, one set per difficulty
const SWINGS = [
  { w: .19, a: .1, r: .36, p: ['right', 'left'], dmg: 10 },
  { w: .17, a: .1, r: .36, p: ['left', 'right'], dmg: 10 },
  { w: .27, a: .11, r: .5, p: ['up', 'down'], dmg: 16 },
];
/* Attack during a roll and he comes out of the tumble already swinging. The blade winds up over the last
   quarter turn from `from` seconds in, the roll keeps carrying him, and its invincible frames still run their course. */
const ROLL_SWING = { from: .33, w: .14, a: .16, r: .34, p: ['lowR', 'left'], dmg: 12, rolling: true };
const JUMP_ONLY = 0x35dcff;                              // the colour of attacks that a roll cannot get through
const FLASKS = 5, HEAL = 48;
// Point blades along the swing instead of straight up.
for (const n of ['right', 'left', 'stab']) P[n].rH_x = 1.25;
P.cross.rH_x = P.cross.lH_x = P.open.rH_x = P.open.lH_x = 1.2;

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- Saved settings ---------- */
let save = { hard: false, beat: {}, beatHard: {}, seen: {}, fps: 60, sound: true, music: true, buzz: true };
try { Object.assign(save, JSON.parse(localStorage.getItem('last-ember') || '{}')); } catch (e) {}
if (save.won) { ['orm', 'ysgrim', 'sevrin'].slice(0, save.won).forEach(id => { save.beat[id] = 1; }); delete save.won; } // progress from version 1
let Z = SIZES.normal; // Arny's measurements for the current difficulty
const beaten = () => save.hard ? save.beatHard : save.beat, known = id => !!(save.beat[id] || save.beatHard[id]);
const open = i => i === 0 || known(BOSSES[i].id) || !!beaten()[BOSSES[i - 1].id]; // a boss beaten on either difficulty is open on both
const nextUp = () => { const i = BOSSES.findIndex(b => !beaten()[b.id]); return i < 0 ? BOSSES.length - 1 : i; };
function store() { try { localStorage.setItem('last-ember', JSON.stringify(save)); } catch (e) {} }

/* ---------- Sound: short synthesised noises, no files ---------- */
let ac, noise;
function wakeAudio() {
  if (!save.sound && !save.music) return;
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    noise = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume();
}
function hiss(from, to, dur, vol, q = 1) {
  if (!ac || !save.sound) return;
  const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + dur);
}
function tone(from, to, dur, vol, type = 'sine') {
  if (!ac || !save.sound) return;
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
const snd = {
  roll() { hiss(500, 160, .28, .5); }, swing() { hiss(900, 2600, .15, .35, 2); },
  foe() { hiss(300, 1200, .24, .7, 1.5); }, hit() { hiss(2200, 500, .12, .6); tone(170, 60, .14, .5); },
  hurt() { tone(120, 40, .3, .8); hiss(700, 100, .22, .7); }, quake() { tone(75, 28, .55, .9); hiss(200, 50, .4, .8); },
  crack() { hiss(3800, 3000, .035, .9, 2); tone(1300, 700, .04, .25, 'square'); setTimeout(() => hiss(5200, 7000, .38, .32), 45); }, // the tab, then the fizz
  drink() { for (let i = 0; i < 3; i++) setTimeout(() => tone(170 + i * 25, 330 + i * 25, .09, .5), i * 125); }, clink() { tone(2300, 1700, .09, .16, 'triangle'); hiss(4200, 2600, .05, .25, 3); }, bolt() { hiss(1500, 400, .25, .4); },
  stun() { tone(900, 300, .5, .25, 'triangle'); tone(150, 50, .5, .6); },
  end() { tone(98, 96, 2.2, .35, 'triangle'); tone(147, 145, 2.2, .2, 'triangle'); },
};
Object.assign(snd, {
  omen() { tone(520, 1040, .28, .22, 'triangle'); tone(780, 1560, .28, .12, 'triangle'); }, // jump this one
  rise() { tone(60, 420, .9, .3, 'sawtooth'); hiss(200, 3000, .9, .5); }, // a keeper changes
  jump() { hiss(400, 900, .16, .35); }, land() { hiss(260, 90, .14, .45); tone(90, 45, .1, .3); }, empty() { tone(110, 85, .13, .35, 'square'); },
  clang() { tone(1900, 1500, .4, .22, 'triangle'); tone(2850, 2500, .3, .14); hiss(4000, 2500, .08, .5); }, chain() { for (let i = 0; i < 4; i++) setTimeout(() => hiss(2600, 1800, .05, .4, 3), i * 60); },
  burp() { if (!ac || !save.sound) return; for (let i = 0; i < 9; i++) setTimeout(() => syllable({ f: 62 - i * 2, k: .7, d: .07, wob: .25, type: 'sawtooth', vol: .75 }, i < 5 ? 'u' : 'o', ''), i * 48); },
  snore() { hiss(180, 420, .5, .5, 3); setTimeout(() => hiss(520, 260, .5, .2, 2), 650); }, erupt() { hiss(240, 700, .2, .5); }, ray() { tone(300, 220, 1.1, .14, 'sawtooth'); },
});
/* Gibberish voices: a buzzing source through two mouth resonances, one vowel per syllable. */
const VOWEL = { a: [760, 1220], e: [510, 1840], i: [330, 2250], o: [500, 920], u: [350, 800], y: [330, 2100] };
let cave;
function syllable(v, ch, end) {
  if (!ac || !save.sound) return;
  const t = ac.currentTime + .005, o = ac.createOscillator(), out = ac.createGain(), [f1, f2] = VOWEL[ch] || VOWEL.a, f = v.f * (1 + (Math.random() - .5) * 2 * v.wob) * (end === '?' ? 1.2 : 1);
  o.type = v.type; o.frequency.setValueAtTime(f * 1.06, t); o.frequency.linearRampToValueAtTime(f * (end === '.' ? .84 : end === '?' ? 1.25 : .97), t + v.d);
  for (const [q, c, a] of [[5, f1 * v.k, 1.5], [7, f2 * v.k, .8]]) { const b = ac.createBiquadFilter(), m = ac.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.value = c; m.gain.value = a; o.connect(b).connect(m).connect(out); }
  const dry = ac.createGain(); dry.gain.value = .22; o.connect(dry).connect(out);
  out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(v.vol, t + .018); out.gain.setValueAtTime(v.vol, t + v.d * .55); out.gain.linearRampToValueAtTime(0, t + v.d);
  out.connect(ac.destination);
  if (v.cave) {
    if (!cave) { cave = ac.createGain(); const d = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter(); d.delayTime.value = .19; fb.gain.value = .42; lp.frequency.value = 1100; cave.connect(d); d.connect(lp).connect(fb).connect(d); lp.connect(ac.destination); }
    const s = ac.createGain(); s.gain.value = .22 * v.cave; out.connect(s).connect(cave);
  }
  o.start(t); o.stop(t + v.d + .02);
}
function buzz(ms) { if (save.buzz && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

/* ---------- Scene ---------- */
const renderer = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'low-power', stencil: false });
const scene = new T.Scene(), cam = new T.PerspectiveCamera(52, 2, 0.1, 160);
const hemi = new T.HemisphereLight(0xffffff, 0x443333, 1.5), sun = new T.DirectionalLight(0xffffff, 2.4);
sun.position.set(-6, 9, 4); scene.add(hemi, sun);
scene.fog = new T.Fog(0, 16, 75);
let ratio = Math.min(window.devicePixelRatio || 1, save.ratio || 1.2); stage.lite = ratio < 1;
function resize() {
  renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); restStick();
}

let arena, arenaFor;
function buildArena(def) {
  sun.color.set(def.light);
  if (arenaFor === def) return; // a retry reuses the scenery instead of building it again
  arenaFor = def;
  if (arena) { scene.remove(arena); arena.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !SHARED.has(o.geometry) && !o.isSprite) o.geometry.dispose(); }); }
  arena = new T.Group(); scene.add(arena);
  scene.fog.color.set(def.fog); sun.color.set(def.light); hemi.color.set(def.sky[0]).lerp(new T.Color(0xffffff), .5);
  let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const own = m => { m.userData.own = true; arena.add(m); m.matrixAutoUpdate = false; m.updateMatrix(); return m; };
  // Sky dome, coloured per vertex
  const sg = new T.SphereGeometry(130, 24, 12), sp = sg.attributes.position, sc = [];
  const lo = new T.Color(def.fog), mid = new T.Color(def.sky[0]), hi = new T.Color(def.sky[1]), c = new T.Color();
  for (let i = 0; i < sp.count; i++) {
    const h = clamp(sp.getY(i) / 95, 0, 1);
    h < .25 ? c.lerpColors(lo, mid, h * 4) : c.lerpColors(mid, hi, (h - .25) / .75); sc.push(c.r, c.g, c.b);
  }
  sg.setAttribute('color', new T.Float32BufferAttribute(sc, 3));
  own(new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }))).renderOrder = 3; // sky after everything solid: hidden pixels are never shaded
  const disc = new T.Mesh(new T.CircleGeometry(9, 28), new T.MeshBasicMaterial({ color: def.light, fog: false, transparent: true, opacity: .85, depthWrite: false }));
  disc.position.set(-55, 38, 95); disc.lookAt(0, 0, 0); disc.renderOrder = -1; own(disc);
  // Ground
  const gg = new T.PlaneGeometry(150, 150, 34, 34).rotateX(-Math.PI / 2).toNonIndexed(), gp = gg.attributes.position, gc = [];
  const base = new T.Color(def.ground);
  for (let i = 0; i < gp.count; i += 3) {
    const v = .86 + rand() * .22; for (let k = 0; k < 3; k++) gc.push(base.r * v, base.g * v, base.b * v);
  }
  gg.setAttribute('color', new T.Float32BufferAttribute(gc, 3));
  own(new T.Mesh(gg, new T.MeshLambertMaterial({ vertexColors: true }))).renderOrder = 2;
  // Stones, pillars and far towers: one draw call per shape
  const dummy = new T.Object3D(), stone = new T.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), sCol = new T.Color(def.stone);
  const many = (geo, n, place) => {
    const m = new T.InstancedMesh(geo, stone, n);
    for (let i = 0; i < n; i++) {
      dummy.rotation.set(0, 0, 0); place(dummy, i); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, c.copy(sCol).multiplyScalar(.75 + rand() * .45));
    }
    m.frustumCulled = false; arena.add(m);
  };
  many(BOX, 56, (d, i) => { // worn paving ring on the arena edge
    const a = i / 56 * Math.PI * 2; d.position.set(Math.sin(a) * 17.3, .04, Math.cos(a) * 17.3);
    d.rotation.y = a + rnd(-.1, .1); d.scale.set(1.7, .16 + rand() * .2, .9);
  });
  many(BOX, 40, d => { const a = rand() * 6.28, r = rand() * 14; d.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); d.rotation.y = rand() * 3; d.scale.set(.8 + rand(), .05, .8 + rand()); });
  const prop = def.props || 'pillar', shape = { pillar: () => new T.CylinderGeometry(.9, 1.1, 1, 8), slab: () => new T.BoxGeometry(2.6, 1, .9), rock: () => new T.IcosahedronGeometry(.6, 0), spike: () => new T.ConeGeometry(1.2, 1, 5), tree: () => new T.CylinderGeometry(.3, .6, 1, 6) }[prop]();
  many(shape, prop === 'rock' ? 22 : 16, (d, i) => {
    const a = i / (prop === 'rock' ? 22 : 16) * 6.28 + .2, h = i % 3 ? 7 + rand() * 6 : 2 + rand() * 2, R = 25 + rand() * 2;
    d.position.set(Math.sin(a) * R, prop === 'rock' ? h * .15 : h / 2, Math.cos(a) * R); d.scale.set(...(prop === 'rock' ? [h * .9, h * .8, h * .9] : [1, h, 1])); d.rotation.set(0, prop === 'slab' ? a : 0, (rand() - .5) * (prop === 'spike' ? .5 : .12));
  });
  if (prop === 'tree') for (const lift of [6, 9]) many(CONE, 16, (d, i) => { const a = i / 16 * 6.28 + .2, s = 7 - lift * .35 + rand() * 2; d.position.set(Math.sin(a) * 26, lift + 1, Math.cos(a) * 26); d.scale.set(s, 5, s); d.rotation.y = rand() * 3; });
  many(CONE, 26, (d, i) => { const a = i / 26 * 6.28, h = 14 + rand() * 26, r = 58 + rand() * 10; d.position.set(Math.sin(a) * r, h / 2 - 1, Math.cos(a) * r); d.scale.set(10 + rand() * 12, h, 10 + rand() * 12); d.rotation.y = rand() * 3; });
  dressArena(def, arena);
}

/* ---------- Effects ---------- */
const BITS = 48, bits = [], bitMesh = new T.InstancedMesh(new T.OctahedronGeometry(.07, 0), new T.MeshBasicMaterial(), BITS);
bitMesh.frustumCulled = false; scene.add(bitMesh);
for (let i = 0; i < BITS; i++) { bits.push({ t: 0, x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0 }); bitMesh.setColorAt(i, new T.Color(1, 1, 1)); }
let bitAt = 0; const tmpC = new T.Color(), tmpO = new T.Object3D();
function burst(x, y, z, n, color, pow) {
  tmpC.set(color);
  for (let i = 0; i < n; i++) {
    const b = bits[bitAt]; bitMesh.setColorAt(bitAt, tmpC); bitAt = (bitAt + 1) % BITS;
    b.t = rnd(.3, .6); b.x = x; b.y = y; b.z = z; b.vx = rnd(-1, 1) * pow; b.vy = rnd(.2, 1.2) * pow; b.vz = rnd(-1, 1) * pow;
  }
  bitMesh.instanceColor.needsUpdate = true;
}
class Trail { // ribbon behind a blade
  constructor(color) {
    this.n = 13; this.pos = new Float32Array(this.n * 6);
    const g = new T.BufferGeometry(), idx = [];
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3));
    for (let i = 0; i < this.n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(idx);
    this.m = new T.Mesh(g, new T.MeshBasicMaterial({ color, transparent: true, opacity: .42, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
    this.m.frustumCulled = false; this.m.visible = false; this.fresh = true;
  }
  update(w, on) {
    if (!on) { this.m.visible = false; this.fresh = true; return; }
    w.a.getWorldPosition(V1); w.b.getWorldPosition(V2);
    const p = this.pos;
    if (this.fresh) { for (let i = 0; i < this.n; i++) { V1.toArray(p, i * 6); V2.toArray(p, i * 6 + 3); } this.fresh = false; }
    p.copyWithin(6, 0, this.n * 6 - 6); V1.toArray(p, 0); V2.toArray(p, 3);
    this.m.geometry.attributes.position.needsUpdate = true; this.m.visible = true;
  }
}
const V1 = new T.Vector3(), V2 = new T.Vector3();
const ringGeo = new T.CylinderGeometry(1, 1.03, 1, 40, 1, true);
const rings = [0, 1, 2, 3].map(() => {
  const m = new T.Mesh(ringGeo, new T.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: .7, side: T.DoubleSide, depthWrite: false }));
  m.visible = false; scene.add(m); return { m, on: false, x: 0, z: 0, r: 0, dmg: 0, hit: false };
});
const bolts = Array.from({ length: 28 }, () => { const m = new T.Mesh(ORB, new T.MeshBasicMaterial({ color: 0xffc48a })); m.scale.setScalar(.6); m.visible = false; scene.add(m); return { m, on: false, x: 0, z: 0, vx: 0, vz: 0, t: 0, dmg: 0 }; });
const flat = (geo, color, opacity) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false })); m.visible = false; scene.add(m); return m; };
const discGeo = new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), hoopGeo = new T.RingGeometry(.92, 1, 28).rotateX(-Math.PI / 2);
const marks = Array.from({ length: 24 }, () => ({ fill: flat(discGeo, 0xff2a1a, .6), hoop: flat(hoopGeo, 0xffffff, .85), spike: flat(new T.ConeGeometry(1, 1, 7), 0xffe2c0, 1), on: false }));
const zones = Array.from({ length: 8 }, () => ({ m: flat(new T.RingGeometry(.05, 1, 9, 4).rotateX(-Math.PI / 2), 0xffffff, .5), on: false }));
zones.forEach(z => { z.m.material.wireframe = true; });
const ray = { m: flat(BOX, 0xe9d4ff, .85), on: false }, chain = { m: flat(BOX, 0xb98a5e, 1), on: false };
const orbs = Array.from({ length: 4 }, () => { const g = new T.Group(); part(g, BOX, 0xd9b451, .4, .06, .1, 0, 0, 0); part(g, BOX, 0x9a86c9, .1, 1.1, .03, 0, -.6, 0, 0x2a1450); g.visible = false; scene.add(g); return g; });
const omen = { fill: flat(discGeo, JUMP_ONLY, .4), hoop: flat(hoopGeo, JUMP_ONLY, .95) }; // gathers under a boss before a jump-only attack
const cans = Array.from({ length: FLASKS }, () => { const m = makeCan(); m.visible = false; scene.add(m); return { m, live: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, spin: 0 }; });
let pending = []; // things that happen a moment later, in game time
const later = (t, fn) => pending.push({ t, fn });
function clearHazards() {
  rings.concat(bolts, zones).forEach(o => { o.on = o.m.visible = false; }); marks.forEach(o => { o.on = o.fill.visible = o.hoop.visible = o.spike.visible = false; });
  omen.fill.visible = omen.hoop.visible = false; ray.on = ray.m.visible = chain.on = chain.m.visible = false; orbs.forEach(o => { o.visible = false; }); pending = [];
}
const lock = new T.Mesh(new T.CircleGeometry(.07, 12), new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true, fog: false }));
lock.renderOrder = 9; scene.add(lock);

/* ---------- Fighters ---------- */
const player = { rig: bake(makePlayer()), trail: [new Trail(0xffffff)] };
scene.add(player.rig.root, player.rig.shadow, player.trail[0].m);
player.rig.shadow.scale.setScalar(.45);
initShow(scene);
let boss = null, bossIndex = 0, mode = 'home', camYaw = 0, shake = 0, freeze = 0, clock = 0, endT = 0;
const stick = { id: null, x: 0, y: 0, cx: 0, cy: 0 }, rollBtn = { id: null, t: 0, down: false };

function startFight(i) {
  bossIndex = i; const def = BOSSES[i]; Z = SIZES[save.hard ? 'hard' : 'normal'];
  if (boss) { // free the old boss, or every retry leaves one behind in graphics memory
    scene.remove(boss.rig.root, boss.rig.shadow); unbake(boss.rig); if (boss.ghost) { scene.remove(boss.ghost.rig.root); unbake(boss.ghost.rig); }
    boss.trail.forEach(t => { scene.remove(t.m); t.m.geometry.dispose(); t.m.material.dispose(); });
  }
  buildArena(def);
  const rig = bake(def.make());
  boss = { def, rig, x: 0, z: 5, y: 0, yaw: Math.PI, hp: def.hp, lag: def.hp, st: 'rest', t: 1.5, poise: 0, two: false, last: '', walk: 0, amp: 0, side: 1, flash: 0,
    trail: rig.weapons.map(() => new Trail(SHOW[def.id].glow)), ghost: null, hist: [], orbit: 0 };
  if (def.echo) { boss.ghost = { rig: def.make(true), hit: null }; scene.add(boss.ghost.rig.root); boss.ghost.rig.root.visible = false; }
  scene.add(rig.root, rig.shadow); boss.trail.forEach(t => scene.add(t.m)); rig.shadow.scale.setScalar(rig.shadowSize);
  dressBoss(boss, scene); boss.storm = 5; const extra = save.hard ? HARD[def.id] : { moves: [], phase2: [] };
  boss.moves = def.moves.concat(extra.moves); boss.phase2 = extra.phase2.concat(def.phase2); player.rig.root.scale.setScalar(Z.size); player.rig.shadow.scale.setScalar(.45 * Z.size);
  Object.assign(player, { x: 0, z: -5, yaw: 0, hp: 100, lag: 100, st: 'move', t: 0, inv: 0, combo: 0, buf: null, next: null, rolled: false, bufT: 0, flasks: FLASKS, walk: 0, amp: 0, hit: false, dx: 0, dz: 0, y: 0, vy: 0, slow: 1 });
  player.rig.mug.visible = false; player.rig.root.visible = true;
  player.rig.cur = {}; for (const n in player.rig.j) if (player.rig.j[n].rotation) player.rig.j[n].rotation.set(0, 0, 0);
  $('msg').style.opacity = 0;
  bits.forEach(b => { b.t = 0; }); clearHazards(); cans.forEach(c => { c.live = c.m.visible = false; }); camYaw = 0; shake = freeze = 0; endT = 0; mode = 'fight';
  $('bn').textContent = def.name; $('fl').textContent = FLASKS; $('bHeal').classList.remove('out');
  for (const id of ['home', 'pz', 'end', 'talk', 'book', 'film']) $(id).hidden = true; $('hud').hidden = false; pickSpike(def);
  clearInput(); last = 0; wake();
}

const distTo = () => Math.hypot(player.x - boss.x, player.z - boss.z);
const toBoss = () => Math.atan2(boss.x - player.x, boss.z - player.z);

function queue(a) { // attack tapped right behind a roll that has not started yet: keep both
  const p = player; p.next = a === 'swing' && p.buf === 'roll' ? a : null; if (!p.next) p.buf = a; p.bufT = BUFFER;
}
const pick = l => l[Math.floor(Math.random() * l.length)];
function beginJump() {
  const p = player, m = Math.hypot(stick.x, stick.y), a = camYaw + Math.atan2(-stick.x, stick.y), v = m > .2 ? (sprinting() ? Z.sprint : Z.run * Math.min(1, m)) : 0;
  p.st = 'jump'; p.t = 0; p.combo = 0; p.vy = JUMP.v; p.dx = Math.sin(a) * v; p.dz = Math.cos(a) * v; snd.jump(); burst(p.x, .1, p.z, 3, boss.def.stone, 1.2);
}
const sprinting = () => rollBtn.down && rollBtn.t > HOLD_TO_SPRINT && Math.hypot(stick.x, stick.y) > .3;

function beginRoll() {
  const p = player, m = Math.hypot(stick.x, stick.y);
  p.t = 0; p.combo = 0; p.buf = p.next; p.next = null; p.bufT = BUFFER;
  if (m > .25) { // direction is read once, relative to the camera, and cannot change mid-roll
    const a = camYaw + Math.atan2(-stick.x, stick.y);
    p.st = 'roll'; p.dx = Math.sin(a); p.dz = Math.cos(a); p.yaw = a; p.inv = ROLL.iframes; p.rolled = true;
  } else {
    const a = toBoss(); p.st = 'hop'; p.dx = -Math.sin(a); p.dz = -Math.cos(a); p.yaw = a;
  }
  snd.roll(); burst(p.x, .1, p.z, 4, BOSSES[bossIndex].stone, 1.4);
}
function beginSwing() {
  const p = player; p.st = 'swing'; p.t = 0; p.hit = false; p.sw = SWINGS[p.combo % 3]; p.combo++; p.whoosh = false;
}
function beginRollSwing() { // the next tap carries on with the backhand
  const p = player; p.buf = null; p.st = 'swing'; p.rollT = p.t; p.t = 0; p.hit = false; p.sw = ROLL_SWING; p.combo = 1; p.whoosh = false;
}
const ROLL_TIME = ROLL.iframes + ROLL.recover;
const rollSpeed = t => Z.roll / ROLL_TIME * 2.1 * Math.pow(1 - Math.min(1, t / ROLL_TIME), 1.1);
function rollSpin(t) { const u = Math.min(1, t / (ROLL.iframes + .05)); return u * (2 - u) * .35 + u * .65; }
function beginDrink() { const p = player; if (!p.flasks) return; p.st = 'drink'; p.t = 0; p.drank = p.tossed = false; snd.crack();
  if (p.flasks === FLASKS && boss.st !== 'stun') later(.9, () => { if (player.st !== 'dead' && boss.st !== 'dead') bark('b', pick(CAN_REMARKS)); }); else if (Math.random() < .6) bark('a', pick(ARNY_DRINKS)); boss.greed = true; }
function act() { // start whatever is buffered
  const p = player; if (!p.buf) return false;
  const b = p.buf;
  p.buf = null;
  if (b === 'roll') beginRoll(); else if (b === 'swing') beginSwing(); else if (b === 'jump') beginJump(); else beginDrink();
  return true;
}

function hurtPlayer(dmg, fx, fz, must) { // `must`: only a jump avoids it, so a roll's invincibility does not count
  const p = player;
  if (p.inv > 0 && !(must && p.rolled) || p.st === 'dead') return false;
  p.rolled = false;
  p.hp -= dmg * (boss.def.power || 1); p.st = 'hurt'; p.t = 0; p.inv = .5; p.combo = 0; p.buf = p.next = null;
  const d = Math.hypot(p.x - fx, p.z - fz) || 1; p.dx = (p.x - fx) / d; p.dz = (p.z - fz) / d;
  shake = .35; freeze = .035; snd.hurt(); buzz(60); burst(p.x, 1.1, p.z, 9, 0xc2262e, 2.6);
  if (p.hp <= 0) { p.hp = 0; p.st = 'dead'; endT = 2.2; snd.end(); }
  return true;
}

function stepPlayer(dt) {
  const p = player, px = p.x, pz = p.z, r = p.rig, m = Math.min(1, Math.hypot(stick.x, stick.y));
  p.t += dt; p.inv = Math.max(0, p.inv - dt);
  if (p.buf && !(p.st === 'roll' && p.buf === 'swing') && (p.bufT -= dt) <= 0) p.buf = p.next = null; // an attack pressed anywhere in a roll is kept
  let speed = 0, spin = 0;
  if (rollBtn.down) rollBtn.t += dt;

  if (p.st === 'move') {
    if (!act()) {
      const run = sprinting();
      if (m > .12) {
        const a = camYaw + Math.atan2(-stick.x, stick.y); speed = (run ? Z.sprint : Z.run * m) * p.slow;
        p.x += Math.sin(a) * speed * dt; p.z += Math.cos(a) * speed * dt;
        // Running turns the body; jogging strafes while facing the boss
        const face = run ? a : toBoss() + wrap(a - toBoss()) * .35;
        p.yaw += wrap(face - p.yaw) * damp(14, dt);
      } else p.yaw += wrap(toBoss() - p.yaw) * damp(12, dt);
      if (p.t > .5) p.combo = 0;
      r.pose(P.idle, 12);
    }
  }
  if (p.st === 'roll') {
    const v = rollSpeed(p.t);
    p.x += p.dx * v * dt; p.z += p.dz * v * dt;
    spin = rollSpin(p.t);
    r.pose(p.t < ROLL.iframes - .06 ? P.tuck : P.idle, p.t < ROLL.iframes - .06 ? 26 : 11);
    if (p.buf === 'swing' && p.t >= ROLL_SWING.from) beginRollSwing();
    else if (p.t >= ROLL_TIME) { p.st = 'move'; p.t = 0; act(); }
  } else if (p.st === 'hop') {
    const u = p.t / STEP_BACK.time, v = Z.hop / STEP_BACK.time * 2 * Math.max(0, 1 - u);
    p.x += p.dx * v * dt; p.z += p.dz * v * dt; r.pose(P.crouched || (P.crouched = { torso_x: .45, rL_x: -.7, lL_x: .3, rK_x: .9, lK_x: .5, rS_x: .3, lS_x: -.5, y: -.12 }), 20);
    if (u >= 1) { p.st = 'move'; p.t = 0; act(); }
  } else if (p.st === 'swing') {
    const s = p.sw, d = distTo() - boss.rig.r;
    if (s.rolling) { const t = p.rollT + p.t; spin = rollSpin(t); if (p.t < s.w) { const v = rollSpeed(t); p.x += p.dx * v * dt; p.z += p.dz * v * dt; } }
    if (p.t < s.w) { p.yaw += wrap(toBoss() - p.yaw) * damp(16, dt); r.pose(P[s.p[0]], 20); }
    else {
      if (!p.whoosh) { p.whoosh = true; snd.swing(); }
      r.pose(P[s.p[1]], 32);
      if (p.t < s.w + s.a) {
        if (d > Z.stop) { const v = Math.min(s.rolling ? 21 : 9, (d - Z.stop + .05) / .1); p.x += Math.sin(p.yaw) * v * dt; p.z += Math.cos(p.yaw) * v * dt; }
        if (!p.hit && d < Z.reach && boss.st !== 'dead' && boss.y - p.y < 1.2 && Math.abs(wrap(toBoss() - p.yaw)) < 1.1) { p.hit = true; hitBoss(s.dmg); }
      } else if (p.t > s.w + s.a + s.r * .3 && p.buf && p.buf !== 'drink') { p.st = 'move'; if (!act()) p.st = 'swing'; }
    }
    if (p.st === 'swing' && p.t > s.w + s.a + s.r) { p.st = 'move'; p.t = 0; }
  } else if (p.st === 'drink') {
    r.pose(P.drink, 11);
    if (m > .12) { const a = camYaw + Math.atan2(-stick.x, stick.y); speed = 1.5; p.x += Math.sin(a) * speed * dt; p.z += Math.cos(a) * speed * dt; }
    p.yaw += wrap(toBoss() - p.yaw) * damp(8, dt);
    if (!p.drank && p.t > .62) { p.drank = true; p.flasks--; p.hp = Math.min(100, p.hp + HEAL); $('fl').textContent = p.flasks; $('bHeal').classList.toggle('out', !p.flasks); snd.drink(); burst(p.x, 1.2, p.z, 7, 0xffd37a, 1.4); }
    if (!p.tossed && p.t > .92) { p.tossed = true; toss(); }
    if (p.t > 1.05) { p.st = 'move'; p.t = 0; }
  } else if (p.st === 'jump' || p.st === 'plunge') {
    const was = p.y; p.vy -= JUMP.g * dt; p.y = Math.max(0, p.y + p.vy * dt); p.x += p.dx * dt; p.z += p.dz * dt;
    if (m > .2 && p.st === 'jump') { const a = camYaw + Math.atan2(-stick.x, stick.y); p.dx += (Math.sin(a) * Z.run - p.dx) * dt * 1.5; p.dz += (Math.cos(a) * Z.run - p.dz) * dt * 1.5; }
    p.yaw += wrap(toBoss() - p.yaw) * damp(10, dt);
    if (p.st === 'jump') {
      r.pose(P.leapUp, 14);
      if (p.buf === 'swing' && p.y > .25) { p.buf = null; p.st = 'plunge'; p.air = 0; p.hit = false; snd.swing(); const d = distTo() - boss.rig.r; if (d < 4) { const v = clamp((d - .8) / .4, 0, 7), a = toBoss(); p.dx = Math.sin(a) * v; p.dz = Math.cos(a) * v; } }
    } else {
      p.air += dt; r.pose(p.air < .1 ? P.up : P.down, 30);
      if (!p.hit && p.air > .08 && distTo() - boss.rig.r < Z.reach + .15 && boss.y - p.y < 1.45 && boss.st !== 'dead') { p.hit = true; hitBoss(PLUNGE.dmg, 2); }
    }
    if (p.y <= 0 && was > 0) { snd.land(); burst(p.x, .1, p.z, 4, boss.def.stone, 1.3); const heavy = p.st === 'plunge'; p.st = heavy ? 'land' : 'move'; p.t = 0; if (!heavy) act(); }
  } else if (p.st === 'land') { r.pose(P.down, 20); if (p.t > .34) { p.st = 'move'; p.t = 0; act(); }
  } else if (p.st === 'pulled') {
    const a = toBoss(), d = distTo(), v = 20; p.yaw = a; r.pose(P.hurt, 20);
    if (d > boss.rig.r + 1.2 && p.t < .6) { p.x += Math.sin(a) * v * dt; p.z += Math.cos(a) * v * dt; } else { p.st = 'move'; p.t = 0; act(); }
  } else if (p.st === 'hurt') {
    const v = 7 * Math.max(0, 1 - p.t / .3); p.x += p.dx * v * dt; p.z += p.dz * v * dt; r.pose(P.hurt, 24);
    if (p.t > .48) { p.st = 'move'; p.t = 0; act(); }
  } else if (p.st === 'dead') r.pose(P.dead, 6);

  if (p.st !== 'jump' && p.st !== 'plunge' && p.y > 0) p.y = Math.max(0, p.y - 9 * dt); // knocked out of the air
  r.mug.visible = p.st === 'drink' && !p.tossed; if (r.mug.visible) { r.mug.rotation.x = 1.6; r.mug.position.y = -.03; }
  // Keep bodies apart and inside the ring
  const d = distTo(), min = boss.rig.r + Z.body;
  if (d < min && boss.y < .8 && boss.st !== 'dead') { const k = (min - d) / (d || 1); p.x += (p.x - boss.x) * k; p.z += (p.z - boss.z) * k; }
  confine(p, ARENA);
  p.vx = (p.x - px) / dt; p.vz = (p.z - pz) / dt; { const v = Math.hypot(p.vx, p.vz); if (v > Z.run) { p.vx *= Z.run / v; p.vz *= Z.run / v; } }
  r.root.position.set(p.x, p.y, p.z); r.root.rotation.y = p.yaw; r.shadow.position.set(p.x, .1, p.z);
  r.update(dt); r.j.spin.rotation.x = spin * Math.PI * 2;
  stride(p, r, speed, 2.5, dt); sway(r, speed, dt);
  p.lag += (p.hp - p.lag) * damp(p.st === 'hurt' ? 0 : 3, dt);
}
function confine(o, max) { const d = Math.hypot(o.x, o.z); if (d > max) { o.x *= max / d; o.z *= max / d; } }
function stride(o, r, speed, len, dt) {
  o.amp += ((speed ? Math.min(.85, .3 + speed * .09) : 0) - o.amp) * damp(12, dt); o.walk += speed * dt * len; r.phase = o.walk;
  const s = Math.sin(o.walk) * o.amp, c = Math.cos(o.walk) * o.amp, j = r.j;
  j.rL.rotation.x += s; j.lL.rotation.x -= s; j.rK.rotation.x += Math.max(0, c) * 1.1; j.lK.rotation.x += Math.max(0, -c) * 1.1;
  if (r.beast) { j.rS.rotation.x -= s; j.lS.rotation.x += s; }
  r.body.position.y += Math.abs(c) * .06;
}
function sway(r, speed, dt) {
  const j = r.j;
  if (j.w1) { const f = Math.sin(clock * 11) * .45; j.w1.rotation.y = .35 + f; j.w2.rotation.y = -.35 - f; }
  if (j.legs) j.legs.forEach((l, i) => { l.rotation.x = Math.sin(r.phase * 1.4 + i * 2.1) * Math.min(.45, speed * .1); });
  const c = j.cape; if (!c) return;
  c.rotation.x = .12 + Math.min(.9, speed * .11) + Math.sin(clock * 2.3) * .05; if (r.j.cape2) r.j.cape2.rotation.x = c.rotation.x * .4;
  if (r.beast) c.rotation.set(-.3 + Math.sin(clock * 1.7) * .1, Math.sin(clock * 2.1) * .3, 0);
}

/* ---------- Boss ---------- */
function hitBoss(dmg, weight = 1) {
  const b = boss, down = b.st === 'stun';
  if (b.st === 'atk' && b.s.guard && b.t > b.s.w * .6) { // struck a raised guard: he answers
    snd.clang(); buzz(40); freeze = .05; shake = .2; const a = toBoss(); burst(b.x - Math.sin(a) * .7, 1.4, b.z - Math.cos(a) * .7, 12, 0xffffff, 3.4);
    b.mv = b.def.counter; beginStrike(0); return;
  }
  b.hp -= down ? dmg * 1.5 : dmg; b.lagWait = .6; freeze = .02; shake = Math.max(shake, .1); snd.hit(); buzz(18);
  const a = toBoss(); sparkAt(b.x - Math.sin(a) * b.rig.r * .8, 1.3 + b.y * .8, b.z - Math.cos(a) * b.rig.r * .8, dmg > 12 ? 3.4 : 2.2, SHOW[b.def.id].glow); burst(b.x - Math.sin(a) * b.rig.r * .7, 1.25, b.z - Math.cos(a) * b.rig.r * .7, 7, 0xffe0a8, 2.6);
  if (b.hp <= 0) {
    b.hp = 0; b.st = 'dead'; b.t = 0; endT = 1.9; freeze = .22; music.stop(1.4); flash(.8); snd.quake(); snd.end(); buzz(120);
    burst(b.x, 1.6, b.z, 24, 0xffb066, 4); clearHazards(); sparkAt(b.x, 1.6, b.z, 9, SHOW[b.def.id].glow); stage.seal = 1;
    return;
  }
  b.poise += down ? 0 : weight;
  if (!save.hard && !down && b.poise >= b.def.stagger && !b.jump) { b.poise = 0; b.st = 'stun'; b.t = 0; snd.stun(); say('Staggered'); }
  if (!b.two && b.hp < b.def.hp * .55) { b.two = true; b.first2 = true; bark('b', LORE[b.def.id].two); if (b.def.orbit) b.orbit = b.def.orbit; burst(b.x, 1.8, b.z, 20, b.def.light, 4); shake = .5; snd.quake(); snd.rise(); music.rise(); flash(.65); stage.seal = 1; b.storm = 7; }
}
function pickMove() {
  const b = boss, d = distTo(), pool = b.two ? b.moves.concat(b.phase2) : b.moves;
  if (b.first2) { b.first2 = false; return b.phase2[0]; }
  const ok = pool.filter(m => d >= m.near && d <= m.far), list = ok.length > 1 ? ok.filter(m => m.id !== b.last) : ok;
  if (!list.length) return null;
  let n = Math.random() * list.reduce((s, m) => s + m.wt, 0);
  for (const m of list) if ((n -= m.wt) <= 0) return m;
  return list[0];
}
function beginStrike(i) { const b = boss; b.st = 'atk'; b.i = i; b.t = 0; b.s = b.mv.s[i]; b.hit = b.fired = false; b.jump = null; b.tick = 0; }
function lands(s, from = boss) { // is the player inside this strike right now?
  if ((s.low || s.floor) && player.y > .4) return false;
  if (s.floor) return true;
  if (from.y - player.y > 1.6) return false;
  const d = Math.hypot(player.x - from.x, player.z - from.z), a = Math.abs(wrap(Math.atan2(player.x - from.x, player.z - from.z) - from.yaw));
  if (s.blast) return d < s.blast;
  return s.rng && ((d < s.rng && a < s.half) || d < boss.rig.r + .5 && a < 1.7);
}
function stepBoss(dt) {
  const b = boss, D = b.def, r = b.rig, S = r.beast ? Q : P, idle = S[D.idle || 'idle'], face = Math.atan2(player.x - b.x, player.z - b.z), d = distTo();
  let speed = 0, trail = false, spin = 0, height = D.hover ? D.hover + Math.sin(clock * 2.2) * .12 : 0, fall = 5; b.t += b.st === 'rest' ? -dt : dt;
  if (b.st === 'rest') {
    b.yaw += clamp(wrap(face - b.yaw), -4 * dt, 4 * dt); r.pose(idle, 7);
    const want = D.keep || r.r + 2.1, f = Math.sin(b.yaw), c = Math.cos(b.yaw), edge = Math.hypot(b.x, b.z) > ARENA - 1.5;
    if (d > want + .3) { speed = D.speed * (d > 8 ? 1.4 : 1); b.x += f * speed * dt; b.z += c * speed * dt; }
    else if (D.keep && d < want - 1.2 && !edge) { speed = D.speed; b.x -= f * speed * dt; b.z -= c * speed * dt; }
    else { speed = D.speed * (D.keep ? .8 : .4); b.x += c * b.side * speed * dt; b.z -= f * b.side * speed * dt; }
    if (b.two && player.st !== 'dead' && (b.storm -= dt) <= 0) { // changed keepers turn the arena itself against you now and then
      b.storm = rnd(7, 10); stage.seal = .8; snd.erupt(); for (let i = 0; i < 4; i++) later(i * .16, () => { const q = Math.random() * 6.28, R = i ? rnd(2, 6) : 0; if (boss === b && b.st !== 'dead') putMark(player.x + Math.sin(q) * R, player.z + Math.cos(q) * R, { r: 1.15 }, 14, 1.15); });
    }
    if (b.greed) { b.greed = false; if (Math.random() < .45) b.t = Math.min(b.t, .1); }
    if (b.t <= 0 && player.st !== 'dead' && Math.abs(wrap(face - b.yaw)) < .7) {
      b.mv = pickMove(); if (b.mv) { b.last = b.mv.id; beginStrike(0); } else b.t = .25;
    }
  } else if (b.st === 'atk') {
    const s = b.s, t = b.t; b.greed = false;
    if (t < s.w) {
      const left = s.w - t; r.pose(S[s.p[0]], 4.5 / Math.min(s.w, .8) + 3);
      if (left > .16) b.yaw += clamp(wrap(face - b.yaw), -3.6 * dt, 3.6 * dt);   // aim is fixed just before the hit
      if (s.beam && left < .5) aimRay(s, 0, .25);
      if (s.leap && left < s.leap) {
        if (!b.jump) b.jump = { x: b.x, z: b.z };
        const u = 1 - left / s.leap, j = b.jump, high = s.high || 1.5;
        if (left > .32 || !s.high && u < .1 || j.tx === undefined) { j.tx = player.x - Math.sin(face) * (s.high ? 0 : 1.1); j.tz = player.z - Math.cos(face) * (s.high ? 0 : 1.1); if (!s.high) j.set = true; }
        if (s.high) { const k = Math.min(1, u * 1.6); b.x += (j.x + (j.tx - j.x) * k - b.x) * damp(12, dt); b.z += (j.z + (j.tz - j.z) * k - b.z) * damp(12, dt); }
        else { b.x = j.x + (j.tx - j.x) * u; b.z = j.z + (j.tz - j.z) * u; }
        b.y = s.high ? high * Math.min(1, u * 4) * Math.min(1, (1 - u) * 4.5) : 4 * high * u * (1 - u); fall = 0; r.pose(S.leap || P.leapUp, 16);
      }
    } else if (t < s.w + s.a) {
      trail = !!s.rng; if (b.jump) { b.y = 0; fall = 0; }
      const u = (t - s.w) / s.a;
      if (!b.fired) { b.fired = true; launch(s); b.tick = s.every || 0; }
      else if (s.every && (b.tick -= dt) <= 0) { b.tick = s.every; launch(s); }
      if (s.aim) b.yaw += clamp(wrap(face - b.yaw), -3 * dt, 3 * dt);
      r.pose(S[s.p[1]], s.a > .4 ? 14 : 34); if (s.spin) spin = u * s.spin;
      if (s.ground) { height = 0; fall = 14; }
      if (s.beam) aimRay(s, u, 1);
      if (s.guard) { b.yaw += clamp(wrap(face - b.yaw), -5 * dt, 5 * dt); if (Math.random() < dt * 9) burst(b.x + Math.sin(b.yaw) * .6, 1.7, b.z + Math.cos(b.yaw) * .6, 1, 0xffffff, .7); }
      if (s.go) {
        const v = s.go / s.a; if (s.go < 0 || s.a > .4 || d > r.r + .95) { b.x += Math.sin(b.yaw) * v * dt; b.z += Math.cos(b.yaw) * v * dt; }
        if (s.a > .4) speed = v * .5;
      }
      if (!b.hit && (s.rng || s.blast || s.floor) && lands(s)) b.hit = hurtPlayer(s.dmg, b.x, b.z, s.must);
    } else {
      if (s.ground) { height = 0; fall = 14; }
      r.pose(S[s.p[1]], 12); if (t > s.w + s.a + s.r * .55) r.pose(idle, 6);
      if (t > s.w + s.a + s.r) {
        if (b.i + 1 < b.mv.s.length) beginStrike(b.i + 1);
        else { b.st = 'rest'; b.t = rnd(...D.rest) * (b.two ? .75 : 1) * Z.rest; b.side = Math.random() < .5 ? -1 : 1; }
      }
    }
    if (!s.beam || b.s !== s) ray.on = ray.m.visible = false;
  } else if (b.st === 'stun') {
    height = 0; fall = 12; ray.on = ray.m.visible = false; r.pose(S.kneel, 10); if (b.t > 2.6) { b.st = 'rest'; b.t = .4; }
  } else if (b.st === 'dead') { height = 0; fall = 8; r.pose(b.gone ? S.dead : S.kneel, 4); }
  if (fall) b.y += (height - b.y) * damp(fall, dt);
  confine(b, ARENA); warnJump(b);
  r.root.position.set(b.x, b.y, b.z); r.root.rotation.y = b.yaw + spin * Math.PI * 2; r.shadow.position.set(b.x, .09, b.z);
  r.update(dt); stride(b, r, speed, 1.5, dt); sway(r, speed, dt); b.trailOn = trail;
  if (b.lagWait > 0) b.lagWait -= dt; else b.lag += (b.hp - b.lag) * damp(4, dt);
  if (b.ghost) stepGhost(dt, trail);
}
let jumpLit = false;
function jumpDue(b, s) { // seconds until a jump-only attack reaches Arny
  const gap = r => (distTo() - r) / 13; let t = 9;
  for (const o of rings) if (o.on && o.must && !o.hit) { const g = (Math.hypot(player.x - o.x, player.z - o.z) - o.r) / 13; if (g > -.03) t = Math.min(t, g); }
  if (s) { const left = s.w - b.t + (s.beam ? s.a / 2 : s.ring ? gap(b.rig.r) : 0); if (left > 0 && !(s.ring && b.fired)) t = Math.min(t, left); }
  return t;
}
function warnJump(b) { // blue light gathers under the boss; the Jump button lights up when it is time to press it
  const s = b.st === 'atk' && b.s.must ? b.s : null, on = !!s && b.t < s.w + s.a, u = on ? Math.min(1, b.t / s.w) : 0;
  omen.fill.visible = omen.hoop.visible = on;
  const lit = b.st !== 'dead' && jumpDue(b, s) < .5; if (lit !== jumpLit) { jumpLit = lit; $('bJump').classList.toggle('now', lit); }
  if (s && b.warned !== s) { snd.omen(); if (!b.told) { b.told = true; say('Jump it. A roll will not save you.', 2000); } } b.warned = s;
  if (!on) return;
  const R = s.floor ? ARENA + 1 : b.rig.r + 2, x = s.floor ? 0 : b.x, z = s.floor ? 0 : b.z;
  omen.hoop.position.set(x, .13, z); omen.hoop.scale.setScalar(R); omen.fill.position.set(x, .12, z); omen.fill.scale.setScalar(Math.max(.01, R * u));
  omen.fill.material.opacity = b.t < s.w ? .15 + .3 * u : .85;
}
function stepGhost(dt, live) { // his past self repeats everything, one breath later
  const b = boss, g = b.ghost, now = (b.age = (b.age || 0) + dt);
  b.hist.push({ at: now, x: b.x, y: b.y, z: b.z, yaw: b.yaw, cur: Object.assign({}, b.rig.cur), s: live ? b.s : null, hot: b.st === 'atk' });
  if (b.hist[0].at > now - b.def.echo) return;
  let h; while (b.hist.length && b.hist[0].at <= now - b.def.echo) h = b.hist.shift();
  const r = g.rig; r.root.visible = b.st !== 'dead' && (h.hot || Math.hypot(h.x - b.x, h.z - b.z) > .5);
  r.root.position.set(h.x, h.y, h.z); r.root.rotation.y = h.yaw; r.cur = h.cur; r.target = h.cur; r.update(dt);
  if (!h.s) g.hit = null; else if (b.st !== 'dead' && g.hit !== h.s) { if (g.was !== h.s) { snd.foe(); } if (lands(h.s, h) && hurtPlayer(h.s.dmg * .7, h.x, h.z)) g.hit = h.s; }
  g.was = h.s;
}
function aimRay(s, u, power) {
  const b = boss, a = (s.must ? Math.atan2(player.x - b.x, player.z - b.z) : b.yaw) + (u - .5) * 2.5 * s.beam, len = 22; ray.turn = ray.on ? Math.abs((u - ray.u) * 2.5 * s.beam) : 0; ray.u = u; ray.on = power === 1; ray.yaw = a; ray.m.material.color.set(s.must ? JUMP_ONLY : 0xe9d4ff);
  ray.m.visible = true; ray.m.material.opacity = power * .85; ray.m.scale.set(power === 1 ? .28 : .07, power === 1 ? .28 : .05, len);
  ray.both = s.arms === 2; const mid = ray.both ? 0 : len / 2; if (ray.both) ray.m.scale.z = len * 2;
  ray.m.position.set(b.x + Math.sin(a) * mid, .42, b.z + Math.cos(a) * mid); ray.m.rotation.y = a;
}
const SPIKES = { cone: new T.ConeGeometry(1, 1, 7), blade: fuse([[CONE, 0xffffff, [.7, .5, .25], [0, .25, 0]], [BOX, 0xe0e0f0, [.5, .6, .16], [0, -.2, 0]]]), bell: G.bell(), flame: fuse([[CONE, 0xffffff, [1.5, 1, 1.5]], [CONE, 0xffd0a0, [.8, .7, .8], [.5, -.12, .2]], [CONE, 0xffd0a0, [.8, .8, .8], [-.45, -.1, -.3]]]), rock: fuse([[ORB, 0xffffff, [1.7, 1, 1.5]], [CONE, 0xe8e8d8, [.9, 1, .9], [.4, 0, .2], [0, 0, -.2]]]) };
function pickSpike(def) { const g = SPIKES[{ orm: 'rock', brannoch: 'bell', gorrum: 'rock', halvard: 'blade', king: 'blade', aun: 'blade', sevrin: 'flame' }[def.id] || 'cone']; marks.forEach(m => { m.spike.geometry = g; }); }
let flashEl; function flash(a) { flashEl = flashEl || $('flash'); flashEl.animate([{ opacity: a }, { opacity: 0 }], { duration: 650, easing: 'ease-out' }); }
function putMark(x, z, m, dmg, wait) {
  const o = marks.find(q => !q.on); if (!o) return; const k = Math.min(1, ARENA / (Math.hypot(x, z) || 1));
  Object.assign(o, { on: true, x: x * k, z: z * k, r: m.r, t: 0, wait, dmg, hit: false });
  o.fill.material.color.set(0xff2a1a); // danger is always red, whatever the arena looks like
  o.spike.material.color.set(boss.def.trail || 0xffffff);
}
function launch(s) {
  const b = boss; let a = b.yaw;
  if (s.lead) { const t = distTo() / s.v * s.lead; a = Math.atan2(player.x + (player.vx || 0) * t - b.x, player.z + (player.vz || 0) * t - b.z); } // shoots where you are heading
  if (s.blink) {
    burst(b.x, 1.4, b.z, 14, b.def.trail || 0xffffff, 3); const k = Math.atan2(b.x - player.x, b.z - player.z) + (Math.random() < .5 ? 1.9 : -1.9), R = s.blink > 1 ? s.blink : 3.4;
    b.x = player.x + Math.sin(k) * R; b.z = player.z + Math.cos(k) * R; confine(b, ARENA);
    b.yaw = Math.atan2(player.x - b.x, player.z - b.z); burst(b.x, 1.4, b.z, 14, b.def.trail || 0xffffff, 3); snd.bolt(); return;
  }
  if (s.hook) { Object.assign(chain, { on: true, t: 0, yaw: a, hit: false, x: b.x, z: b.z, dmg: s.dmg }); chain.m.visible = true; snd.chain(); return; }
  if (s.beam) { snd.ray(); return; }
  if (s.bolts) {
    snd.bolt(); sparkAt(b.x + Math.sin(a) * .8, 1.6 + b.y, b.z + Math.cos(a) * .8, 2.6, s.c || 0xffffff);
    for (let i = 0; i < s.bolts; i++) {
      const o = bolts.find(q => !q.on); if (!o) break; const k = a + (s.turn || 0) + (s.twist || 0) * (b.t - s.w) + (i - (s.bolts - 1) / 2) * (s.gap || .3), v = s.v || 11.5, z = (s.size || .6);
      Object.assign(o, { on: true, x: b.x + Math.sin(a) * .9, z: b.z + Math.cos(a) * .9, vx: Math.sin(k) * v, vz: Math.cos(k) * v, t: s.life || 26 / v, dmg: s.dmg, home: s.home || 0, size: z });
      o.m.visible = true; o.m.material.color.set(s.c || 0xffc48a); o.m.scale.set(v > 13.5 ? .14 : z, v > 13.5 ? .14 : z, v > 13.5 ? 1.5 : z); o.m.rotation.set(0, k, 0);
    }
    return;
  }
  if (s.marks) {
    stage.seal = .6;
    const m = s.marks, n = m.n, x0 = player.x, z0 = player.z, turn = Math.random() * 6; snd.erupt();
    for (let i = 0; i < n; i++) {
      if (m.how === 'chase') later(i * m.gap, () => putMark(player.x, player.z, m, s.dmg, m.wait));
      else if (m.how === 'line') { const bx = b.x, bz = b.z; later(i * m.gap, () => putMark(bx + Math.sin(a) * (4.6 + i * 2.2), bz + Math.cos(a) * (4.6 + i * 2.2), m, 24, m.wait)); }
      else if (m.how === 'star') { const bx = b.x, bz = b.z; later(i * m.gap, () => { for (let q = 0; q < m.arms; q++) { const t = a + (q + (i % 2) * .5) / m.arms * 6.2832, R = 2.6 + i * 2.7; putMark(bx + Math.sin(t) * R, bz + Math.cos(t) * R, m, s.dmg, m.wait); } }); } // spokes out from the boss
      else if (m.how === 'spiral') later(i * m.gap, () => { const t = turn + i * 1.05, R = i * .42; putMark(x0 + Math.sin(t) * R, z0 + Math.cos(t) * R, m, s.dmg, m.wait); }); // unwinds from where you stood
      else if (m.how === 'rain') later(i * m.gap, () => { const q = Math.random() * 6.28, R = i % 3 ? rnd(1.8, 5) : 0; putMark(player.x + Math.sin(q) * R, player.z + Math.cos(q) * R, m, s.dmg, m.wait); });
      else { const q = turn + i / n * 6.28; putMark(x0 + Math.sin(q) * 3, z0 + Math.cos(q) * 3, m, s.dmg, m.wait); if (!i) putMark(x0, z0, m, s.dmg, m.wait + .75); } // a ring of spikes, then the middle
    }
  }
  if (s.zone) {
    const m = s.zone; hiss(1800, 600, .3, .4);
    for (let i = 0; i < m.n; i++) { const o = zones.find(q => !q.on) || zones[i], q = Math.random() * 6.28, R = i ? rnd(2.5, 5) : 0; Object.assign(o, { on: true, x: player.x + Math.sin(q) * R, z: player.z + Math.cos(q) * R, r: m.r, t: 0, life: m.life, slow: m.slow }); o.m.rotation.y = q; }
    return;
  }
  if (s.rng || s.blast) { snd.foe(); if (s.a < .45) slash(b, s, SHOW[b.def.id].glow); }
  if (s.quake || s.ring) { stage.seal = .7; sparkAt(b.x + Math.sin(a) * 2, .5, b.z + Math.cos(a) * 2, 4.5, SHOW[b.def.id].glow); }
  if (s.quake) { snd.quake(); shake = Math.max(shake, .22); burst(b.x + Math.sin(a) * 2, .2, b.z + Math.cos(a) * 2, 12, b.def.stone, 2.8); }
  if (s.ring) { const o = rings.find(q => !q.on) || rings[0]; Object.assign(o, { on: true, x: b.x, z: b.z, r: s.must ? b.rig.r : s.blast || s.rng || 3, dmg: s.dmg * .8, hit: false, must: s.must }); o.m.visible = true; o.m.material.color.set(s.must ? JUMP_ONLY : 0xffe2b0); }
}
function toss() { // empties stay on the battlefield
  const p = player, o = cans.find(c => !c.live) || cans[0], a = p.yaw + 1.9;
  Object.assign(o, { live: true, x: p.x + Math.sin(a) * .4, y: 1.6 * Z.size, z: p.z + Math.cos(a) * .4, vx: Math.sin(a) * 2.6, vy: 2.6, vz: Math.cos(a) * 2.6, spin: 13 }); o.m.visible = true; o.m.scale.setScalar(Z.size); o.m.rotation.set(0, a, 0);
}
function stepHazards(dt) {
  for (const o of cans) if (o.live && o.spin) {
    o.vy -= 14 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.m.rotation.z += o.spin * dt;
    if (o.y < .09) { o.y = .09; snd.clink(); if (Math.abs(o.vy) < 1.6) { o.spin = 0; o.m.rotation.z = Math.PI / 2; } else { o.vy *= -.42; o.vx *= .55; o.vz *= .55; o.spin *= .6; } }
    o.m.position.set(o.x, o.y, o.z);
  }
  const p = player; let slow = 1;
  if (pending.length) { const go = []; pending = pending.filter(q => (q.t -= dt) > 0 || (go.push(q), false)); go.forEach(q => q.fn()); }
  for (const o of rings) if (o.on) {
    o.r += 13 * dt; o.m.position.set(o.x, .22, o.z); o.m.scale.set(o.r, o.must ? .6 : .45, o.r); o.m.material.opacity = Math.max(0, .8 * (1 - o.r / 26));
    if (!o.hit && p.y < .4 && Math.abs(Math.hypot(p.x - o.x, p.z - o.z) - o.r) < .38) o.hit = hurtPlayer(o.dmg, o.x, o.z, o.must);
    if (o.r > 25) o.on = o.m.visible = false;
  }
  for (const o of bolts) if (o.on) {
    if (o.home && o.t > 1) { const v = Math.hypot(o.vx, o.vz), w = Math.atan2(o.vx, o.vz), k = w + clamp(wrap(Math.atan2(p.x - o.x, p.z - o.z) - w), -o.home * dt, o.home * dt); o.vx = Math.sin(k) * v; o.vz = Math.cos(k) * v; }
    o.x += o.vx * dt; o.z += o.vz * dt; o.t -= dt; o.m.position.set(o.x, Math.max(Z.shot, o.size * .5), o.z); o.m.rotation.z += 9 * dt;
    if (p.y < 1.1 && Math.hypot(p.x - o.x, p.z - o.z) < .3 + o.size * .5 && hurtPlayer(o.dmg, o.x, o.z)) o.t = 0;
    if (o.t <= 0) o.on = o.m.visible = false;
  }
  for (const o of marks) if (o.on) {
    o.t += dt; const u = o.t / o.wait, up = o.t - o.wait; o.fill.visible = o.hoop.visible = u < 1; o.spike.visible = up >= 0;
    o.hoop.position.set(o.x, .11, o.z); o.hoop.scale.setScalar(o.r); o.fill.position.set(o.x, .1, o.z); o.fill.scale.setScalar(Math.max(.01, o.r * u));
    if (up >= 0) {
      if (up - dt < 0) { snd.erupt(); burst(o.x, .3, o.z, 4, boss.def.stone, 2.4); }
      const h = 2.8 * Math.sin(Math.min(1, up / .34) * Math.PI); o.spike.position.set(o.x, h / 2, o.z); o.spike.scale.set(o.r * .75, Math.max(.01, h), o.r * .75);
      if (!o.hit && up < .13 && Math.hypot(p.x - o.x, p.z - o.z) < o.r + .15) o.hit = hurtPlayer(o.dmg, o.x, o.z);
      if (up > .34) o.on = o.spike.visible = false;
    }
  }
  for (const o of zones) if (o.on) {
    o.t += dt; const k = Math.min(1, o.t * 4, (o.life - o.t) * 2); o.m.visible = k > 0; o.m.position.set(o.x, .12, o.z); o.m.scale.setScalar(Math.max(.01, o.r * k));
    if (p.y < .2 && Math.hypot(p.x - o.x, p.z - o.z) < o.r * k) slow = o.slow; if (o.t > o.life) o.on = o.m.visible = false;
  }
  p.slow = slow;
  if (ray.on) { // shin-high: jump it, or roll into it
    const dx = p.x - boss.x, dz = p.z - boss.z, along = dx * Math.sin(ray.yaw) + dz * Math.cos(ray.yaw), off = Math.abs(dx * Math.cos(ray.yaw) - dz * Math.sin(ray.yaw));
    const wide = Math.max(.38, Math.abs(ray.turn * along) * .55); // far out, a fast ray covers more than its width in one step
    if ((along > 0 || ray.both) && off < wide && p.y < .45 && !boss.hit) boss.hit = hurtPlayer(boss.s.dmg, boss.x, boss.z, boss.s.must);
  }
  if (chain.on) {
    chain.t += dt; const c = chain, L = c.t < .42 ? Math.min(12, c.t * 30) : 12 * (1 - (c.t - .42) / .25), s = Math.sin(c.yaw), k = Math.cos(c.yaw), l = Math.max(.1, L);
    c.m.position.set(c.x + s * l / 2, 1.1, c.z + k * l / 2); c.m.rotation.y = c.yaw; c.m.scale.set(.1, .1, l);
    const dx = p.x - c.x, dz = p.z - c.z, along = dx * s + dz * k, off = Math.abs(dx * k - dz * s);
    if (!c.hit && c.t < .42 && along > 0 && along < L + .3 && along > L - 1.6 && off < .5 && p.y < .9 && hurtPlayer(c.dmg, c.x, c.z)) { c.hit = true; if (p.st !== 'dead') { p.st = 'pulled'; p.t = 0; p.inv = .3; snd.chain(); } }
    if (c.t > .67) c.on = c.m.visible = false;
  }
  for (let i = 0; i < orbs.length; i++) { // the king's blades circle him: roll or jump across
    const o = orbs[i]; o.visible = i < boss.orbit && boss.st !== 'dead'; if (!o.visible) continue;
    const a = clock * 1.5 + i * 6.283 / boss.orbit, x = boss.x + Math.sin(a) * 3.6, z = boss.z + Math.cos(a) * 3.6; o.position.set(x, 1.35, z); o.rotation.y = a;
    if (p.y < .7 && Math.hypot(p.x - x, p.z - z) < .5) hurtPlayer(12, x, z);
  }
}

/* ---------- Loop ---------- */
function step(dt) {
  clock += dt;
  if (freeze > 0) { freeze -= dt; return; }
  stepPlayer(dt); stepBoss(dt); stepHazards(dt);
  if (endT > 0 && (endT -= dt) <= 0) finish();
}
function follow(dt) { // the camera never leaves the boss
  camYaw += wrap(toBoss() - camYaw) * damp(9, dt);
  const s = Math.sin(camYaw), c = Math.cos(camYaw), d = distTo(), back = Z.back, up = Z.up;
  shake = Math.max(0, shake - dt); const q = shake * .35;
  // a little over the right shoulder, so the player does not cover the boss
  cam.position.set(player.x - s * back - c * .95 + rnd(-q, q), up + rnd(-q, q), player.z - c * back + s * .95 + rnd(-q, q));
  sun.position.set(-s * 5 + c * 5, 8, -c * 5 - s * 5); // light from over the shoulder, so tells stay readable
  const m = Math.min(d, 9) * .5; cam.lookAt(player.x + s * m - c * .3, Z.look + Math.min(1.1, boss.y * .22) + player.y * .25, player.z + c * m + s * .3);
  boss.rig.j.torso.getWorldPosition(V1); lock.position.copy(V1); lock.position.y += .3; lock.quaternion.copy(cam.quaternion);
  lock.scale.setScalar(.5 + d * .1); lock.visible = boss.st !== 'dead' && mode === 'fight';
}
const drawn = {};
function bar(id, v) { const n = Math.round(clamp(v, 0, 1) * 400) / 400; if (drawn[id] !== n) { drawn[id] = n; $(id).style.transform = `scaleX(${n})`; } }
function draw(dt) {
  if (mode === 'talk') talkCam(dt); else follow(dt);
  player.trail[0].update(player.rig.weapons[0], player.st === 'plunge' || player.st === 'swing' && player.t > player.sw.w && player.t < player.sw.w + player.sw.a + .08);
  boss.trail.forEach((t, i) => t.update(boss.rig.weapons[i], boss.trailOn));
  for (let i = 0; i < BITS; i++) {
    const b = bits[i]; if (b.t > 0) { b.t -= dt; b.vy -= 7 * dt; b.x += b.vx * dt; b.y = Math.max(.05, b.y + b.vy * dt); b.z += b.vz * dt; }
    tmpO.position.set(b.x, b.y, b.z); tmpO.scale.setScalar(Math.max(0, b.t * 2)); tmpO.updateMatrix(); bitMesh.setMatrixAt(i, tmpO.matrix);
  }
  bitMesh.instanceMatrix.needsUpdate = true;
  stepShow(dt, boss, arena, innerHeight * ratio);
  renderer.render(scene, cam);
  bar('hp', player.hp / 100); bar('hpl', player.lag / 100); bar('bhp', boss.hp / boss.def.hp); bar('bhl', boss.lag / boss.def.hp);
}
/* Frame pacing. The game advances by exactly the time each picture stays on screen, one step per picture.
   (A fixed 60-per-second step drifts against the screen and shows as stutter.) `vsync` is the measured
   screen interval; we draw on every nth refresh so the rhythm is even on 60, 90, 120 and 144 Hz. */
let last = 0, raf = 0, slow = 0, tick = 0, prevTick = 0, vsync = 1 / 60;
function wake() { if (!raf) { last = 0; tick = 0; prevTick = 0; slow = 0; raf = requestAnimationFrame(frame); } }
const every = fps => Math.max(1, Math.round(1 / (fps * vsync) - .2));
function pace(now) { // returns the time step to play, or 0 to skip this refresh
  const gap = (now - prevTick) / 1000; if (prevTick && gap > .004 && gap < .021) vsync += (gap - vsync) * .06; prevTick = now;
  const n = every(mode === 'talk' ? 30 : save.fps); if (++tick < n) return 0; tick = 0;
  const raw = last ? (now - last) / 1000 : n * vsync, ideal = n * vsync; last = now;
  const late = Math.max(1, Math.round(raw / vsync)); // a missed refresh is made up in whole refreshes
  slow = Math.max(0, slow + (raw > ideal * 1.4 ? 1 : -.12)); return Math.min(.07, late * vsync);
}
function frame(now) {
  raf = 0;
  if (mode !== 'fight' && mode !== 'talk') return; // menus and pause draw nothing at all
  raf = requestAnimationFrame(frame);
  const dt = pace(now); if (!dt) return;
  if (mode === 'talk') { talkStep(dt); if (mode === 'talk') draw(dt); return; }
  const n = Math.ceil(dt / .0185); for (let i = 0; i < n && mode === 'fight'; i++) step(dt / n);
  draw(dt);
  if (slow > 24 && ratio > .7) { ratio = Math.max(.7, ratio - .15); slow = 0; save.ratio = ratio; stage.lite = ratio < 1; store(); resize(); } // struggling phone: drop resolution and remember it
}
/* Draw every effect once behind the menu, so nothing has to be compiled mid-fight. */
let warm = false;
function warmUp() {
  if (warm) return; warm = true; const hidden = [], bound = [];
  scene.traverse(o => { if (!o.visible) { hidden.push(o); o.visible = true; } if (o.isMesh && o.frustumCulled) { bound.push(o); o.frustumCulled = false; } });
  renderer.render(scene, cam); hidden.forEach(o => { o.visible = false; }); bound.forEach(o => { o.frustumCulled = true; });
}

/* ---------- Menus ---------- */
let msgT; function say(t, ms = 1300) { $('msg').textContent = t; $('msg').style.opacity = 1; clearTimeout(msgT); msgT = setTimeout(() => { $('msg').style.opacity = 0; }, ms); }
const voiceOf = who => VOICES[who === 'b' ? boss.def.id : who];
function bark(who, text) { // a line spoken mid-fight, without stopping it
  say((who === 'a' ? 'Arny: ' : '') + text, 2400); if (!ac) return;
  const v = voiceOf(who); if (/burps/.test(text)) snd.burp(); [...text.replace(/\*.*?\*/g, '').toLowerCase()].filter(c => VOWEL[c]).slice(0, 7).forEach((c, i) => setTimeout(() => { if (mode === 'fight') syllable(v, c, ''); }, i * v.gap * 1000));
}
/* Conversations: text types out while the speaker mumbles. A tap finishes the line, the next tap moves on. */
let chat = null;
function talk(lines, done) {
  chat = { lines, i: -1, n: 0, wait: 0, done }; mode = 'talk'; $('hud').hidden = $('home').hidden = true; $('talk').hidden = false; clearInput(); lock.visible = false;
  boss.trailOn = false; nextLine(); wake();
}
function nextLine() {
  const c = chat; if (++c.i >= c.lines.length) return endTalk();
  const [who, text] = c.lines[c.i]; c.n = 0; c.wait = .12; c.hush = 0; c.text = text; c.who = who; c.cut = true;
  c.open = false; c.act = 0; c.end = text.endsWith('?') ? '?' : text.endsWith('.') ? '.' : '!';
  $('tN').textContent = who === 'a' ? 'Arny' : who === 'b' ? boss.def.name : ''; $('talk').className = who; $('tT').textContent = ''; $('tG').innerHTML = inked(text, false); $('tM').style.opacity = 0;
}
function endTalk() { const f = chat.done; chat = null; $('talk').hidden = true; player.rig.mug.visible = false; f(); }
function tapTalk() { if (!chat) return; if (chat.n < chat.text.length) { chat.n = chat.text.length; showLine(); } else nextLine(); }
const inked = (t, on) => t.split('*').map((s, i) => (i % 2 === (on ? 0 : 1)) ? `<em>${s}</em>` : s).join(''); // the text is all ours, from lore.js
function showLine() {
  const c = chat, done = c.text.slice(0, c.n), inside = done.split('*').length % 2 === 0;
  $('tT').innerHTML = inked(done, false); $('tG').innerHTML = inked(c.text.slice(c.n), inside); if (c.n >= c.text.length) $('tM').style.opacity = 1;
}
function perform(c) { // do what the asterisks say
  const what = c.text.slice(c.n, c.text.indexOf('*', c.n));
  if (/drinks|pours|hands/.test(what)) { snd.crack(); setTimeout(() => { if (chat === c || film && film.c === c) snd.drink(); }, 260); c.act = /drinks/.test(what) ? 1.15 : 0; if (c.act) c.wait += .25; }
  else if (/burps/.test(what)) snd.burp(); else if (/snores/.test(what)) snd.snore(); else if (/kicks|pillar|falls|pushes|cracks/.test(what)) snd.land();
}
function mumble(c, v, dt) { // type the next letters and voice them; true when the text moved
  let moved = false; c.hush -= dt; c.wait -= dt;
  while (c.wait <= 0 && c.n < c.text.length) {
    const ch = c.text[c.n++]; moved = true; if (ch === '*') { c.open = !c.open; if (c.open) perform(c); else c.wait += .25; } c.wait += (/[.,!?]/.test(ch) && c.text[c.n] === ' ' ? 7 : 1) / v.cps;
    if (!c.open && VOWEL[ch.toLowerCase()] && c.hush <= 0) { c.hush = v.gap; syllable(v, ch.toLowerCase(), c.n > c.text.length - 6 ? c.end : ''); }
  }
  return moved;
}
function talkStep(dt) {
  const c = chat, v = voiceOf(c.who), A = player.rig, B = boss.rig, S = B.beast ? Q : P, busy = c.n < c.text.length; clock += dt;
  if (busy && mumble(c, v, dt)) showLine();
  const mine = c.who === 'a', nod = busy ? Math.sin(clock * (mine ? 7 : 5)) * (mine ? .045 : .035) : 0;
  if (c.act > 0) c.act -= dt; const sip = mine && c.act > 0;
  A.pose(sip ? P.sip : mine ? P.bro : P.idle, sip ? 11 : 7); B.pose(boss.st === 'dead' ? S.kneel : S[boss.def.idle || 'idle'], 6); A.mug.visible = mine; A.mug.rotation.x = 1.95; A.mug.position.y = -.06;
  A.update(dt); B.update(dt); sway(A, 0, dt); sway(B, 0, dt); (mine ? A : B).j.head.rotation.x += c.who === 'n' ? 0 : nod;
  if (boss.def.hover && boss.st !== 'dead') { boss.y = .5 + Math.sin(clock * 2) * .1; B.root.position.y = boss.y; }
}
function talkCam(dt) { // plain cuts between speakers, with a slow push in
  const c = chat, mine = c.who === 'a', o = mine ? player : boss; if (c.cut) { c.cut = false; c.push = 0; } c.push = Math.min(1, c.push + dt * .12);
  const s = Math.sin(o.yaw), k = Math.cos(o.yaw), side = mine ? .85 : .75;
  sun.position.set(s * 6 + k * 4, 7, k * 6 - s * 4);
  if (c.who === 'n') { const mx = (player.x + boss.x) / 2, mz = (player.z + boss.z) / 2; cam.position.set(mx + 9 - c.push, 3.2, mz - 6); cam.lookAt(mx, 1.6, mz); return; }
  const low = !mine && boss.st === 'dead', e = (mine ? 1.73 * Z.size : boss.rig.eye) * (low ? .7 : 1) + (mine ? 0 : boss.y), far = (mine ? 2.3 * Z.size : 1.2 + boss.rig.eye * 1.05 + (boss.rig.beast ? 2.4 : 0)) * (1 - c.push * .12);
  cam.position.set(o.x + s * far + k * side * far * .45, e * .98 + .1, o.z + k * far - s * side * far * .45); cam.lookAt(o.x, e * .84, o.z);
}
function enter(i) { startFight(i); layStage(); music.play('m_' + BOSSES[i].id, { hush: true, level: .5 }); talk(LORE[BOSSES[i].id].intro, () => { mode = 'fight'; music.hush(false); music.volume(.8); $('hud').hidden = false; camYaw = toBoss(); wake(); }); }
function refight(i) { startFight(i); music.stop(.2); music.play('m_' + BOSSES[i].id, { level: .8 }); } // retries go straight back in, music from the top
function layStage() { // stand both of them still, facing each other
  player.z = -3.2; boss.z = 3.4; boss.y = 0;
  for (const [o, p] of [[player, P.idle], [boss, (boss.rig.beast ? Q : P)[boss.def.idle || 'idle']]]) { o.rig.pose(p, 99); for (let k = 0; k < 4; k++) o.rig.update(.1); o.rig.root.position.set(o.x, 0, o.z); o.rig.root.rotation.y = o.yaw; o.rig.shadow.position.set(o.x, .1, o.z); }
}
function home() {
  music.stop(.6); mode = 'home'; for (const id of ['hud', 'pz', 'end', 'talk', 'book', 'film']) $(id).hidden = true; $('home').hidden = false; const at = nextUp();
  $('dN').classList.toggle('on', !save.hard); $('dH').classList.toggle('on', save.hard);
  $('tip').textContent = save.hard ? 'Arny is smaller, bosses never stagger, and they all know more attacks. Blue still means jump.' : 'Roll through swings. Attack mid-roll to come up swinging. When it glows blue, only a jump will save you.';
  $('list').innerHTML = BOSSES.map((b, i) => `<button class="row" data-i="${i}" ${open(i) ? '' : 'disabled'}><span>${open(i) ? b.name : 'A keeper further on'}</span><small>${beaten()[b.id] ? 'Defeated' : open(i) ? 'Fight' : 'Locked'}</small></button>`).join('');
  const el = $('list').children[at]; $('list').scrollTop = Math.max(0, el.offsetTop - $('list').offsetTop - 56);
  $('oF').textContent = save.fps === 60 ? '60 fps' : '30 fps, cooler'; $('oM').textContent = 'Music ' + (save.music ? 'on' : 'off'); $('oS').textContent = 'Sound ' + (save.sound ? 'on' : 'off'); $('oV').textContent = 'Vibration ' + (save.buzz ? 'on' : 'off');
  poster();
}
let bookAt = 0;
function book() {
  $('home').hidden = true; $('book').hidden = false; mode = 'book';
  music.stop(.6); $('film').hidden = true; const all = BOSSES.every(b => known(b.id)), para = l => l.filter(x => x[0] === 'n').map(x => `<p>${x[1]}</p>`).join('');
  const page = (id, title, gave, text) => `<article><button class="plate" data-f="${id}" aria-label="Watch ${title}"><img loading="lazy" src="art/${SCENES[id][0].art}.webp" alt=""><img loading="lazy" src="art/${SCENES[id][0].art}f.webp" alt=""><span>Watch</span></button><div><h2>${title}</h2>${gave ? `<p class="gave">Gave the fire ${gave}</p>` : ''}${text}</div></article>`;
  $('pages').innerHTML = page('prologue', 'The Stillness', '', para(PROLOGUE)) + page('cans', 'The cans', '', `<p>${CANS}</p>`) + BOSSES.map((b, i) => known(b.id) ? page(b.id, b.name, LORE[b.id].gave, `<p>${LORE[b.id].tale}</p>`) : open(i) ? `<article><div><h2>${b.name}</h2><p class="gave">Defeat this keeper to see the page.</p></div></article>` : '').join('') + (all ? page('epilogue', 'Morning', '', para(EPILOGUE)) : '');
  $('pages').scrollTop = bookAt;
}
function poster() { // one still picture behind the menu
  const i = nextUp(); startFight(i); mode = 'home'; $('hud').hidden = true; $('home').hidden = false;
  player.x = -.9; player.z = -2.6; boss.x = 1.3; boss.z = 2.6; boss.yaw = -2.5; player.yaw = .5;
  for (const [o, p] of [[boss, boss.rig.beast ? Q.rear : P.right], [player, P.idle]]) {
    o.rig.pose(p, 99); for (let k = 0; k < 5; k++) o.rig.update(.1); o.rig.root.position.set(o.x, 0, o.z); o.rig.root.rotation.y = o.yaw; o.rig.shadow.position.set(o.x, .1, o.z); sway(o.rig, 3, 0);
  }
  warmUp(); for (let k = 0; k < 2; k++) stepShow(.4, boss, arena, innerHeight * ratio); lock.visible = false; sun.position.set(4, 7, -6); { const k = Math.max(0, boss.rig.eye - 3); cam.position.set(2.2, 1.5 + k * .3, -7.2 - k * 1.4); cam.lookAt(-1.5, 1.7 + k * .3, 2); } bitMesh.visible = false; renderer.render(scene, cam); bitMesh.visible = true;
}
function finish() {
  const won = boss.st === 'dead' && player.st !== 'dead', L = LORE[boss.def.id];
  if (won && !boss.gone) { // last words first, then the body falls
    beaten()[boss.def.id] = 1; store(); player.yaw = toBoss(); player.rig.root.rotation.y = player.yaw; player.y = 0; player.rig.root.position.y = 0; boss.yaw = Math.atan2(player.x - boss.x, player.z - boss.z); boss.rig.root.rotation.y = boss.yaw; boss.y = 0; boss.rig.root.position.y = 0; player.rig.j.spin.rotation.x = 0;
    music.play(`m_${boss.def.id}L`, { level: .45 });
    talk(L.outro, () => { boss.gone = true; player.st = 'move'; player.hp = Math.max(1, player.hp); mode = 'fight'; $('hud').hidden = false; endT = 1.3; burst(boss.x, 1.4, boss.z, 24, boss.def.trail || 0xffb066, 4); snd.quake(); wake(); });
    return;
  }
  if (won && !boss.told) { // the keeper's own story, painted; then, after the last one, morning
    boss.told = true; const id = boss.def.id, rest = () => finish(), after = id === 'sevrin' ? () => playFilm('epilogue', rest) : rest;
    if (!seen(id)) { playFilm(id, after); return; } if (id === 'sevrin') { after(); return; }
  }
  if (!won) music.stop(1.2);
  mode = 'end'; const more = won && bossIndex + 1 < BOSSES.length;
  $('hud').hidden = true; $('end').hidden = false; $('eT').textContent = won ? (more ? 'Keeper felled' : 'Morning') : 'You died'; $('eT').style.color = won ? '#f2cf87' : '#e0525a';
  $('eP').textContent = won ? (more ? `The fire takes back ${L.gave}. New page in the Chronicle.` : 'The sun is up. Nobody has asked him to leave.') : `${boss.def.name}: "${L.kill}"`; $('eR').textContent = won ? '' : `Arny: "${pick(ARNY_DEATHS)}"`;
  $('eA').textContent = more ? 'Next keeper' : 'Fight again';
  $('eA').onclick = () => { if (more) enter(bossIndex + 1); else refight(bossIndex); };
}
function pauseGame() { if (mode === 'fight') { mode = 'pause'; music.volume(.25); $('pz').hidden = false; clearInput(); return true; } return false; }
function resume() { mode = 'fight'; music.volume(.8); $('pz').hidden = true; wake(); }
window.onBack = () => { // Android back button; returns false when the app should close
  if (pauseGame()) return true; if (mode === 'pause') { resume(); return true; } if (mode === 'talk') { skipTalk(); return true; } if (mode === 'film') { endFilm(); return true; } if (mode === 'end' || mode === 'book') { home(); return true; } return false;
};
$('list').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { const i = +b.dataset.i; if (!seen('prologue')) playFilm('prologue', () => enter(i)); else enter(i); } };
function skipTalk() { if (chat) endTalk(); }
$('tS').onclick = skipTalk; $('talk').addEventListener('click', e => { if (e.target.id !== 'tS') tapTalk(); });
$('fS').onclick = endFilm; $('film').addEventListener('click', e => { if (e.target.id !== 'fS') tapFilm(); });
$('pages').onclick = e => { const b = e.target.closest('.plate'); if (b) { bookAt = $('pages').scrollTop; playFilm(b.dataset.f, book); } };
$('oM').onclick = () => { save.music = !save.music; store(); wakeAudio(); home(); };
for (const [id, v] of [['dN', false], ['dH', true]]) $(id).onclick = () => { if (save.hard !== v) { save.hard = v; store(); home(); } };
$('oB').onclick = () => { bookAt = 0; book(); }; $('bX').onclick = home;
$('oF').onclick = () => { save.fps = save.fps === 60 ? 30 : 60; store(); home(); };
$('oS').onclick = () => { save.sound = !save.sound; store(); wakeAudio(); home(); };
$('oV').onclick = () => { save.buzz = !save.buzz; store(); buzz(30); home(); };
$('pause').onclick = pauseGame; $('pGo').onclick = resume; $('pRe').onclick = () => refight(bossIndex); $('pQ').onclick = $('eQ').onclick = home;
document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseGame(); if (ac) ac.suspend(); } else if (ac && (mode === 'film' || mode === 'talk')) ac.resume(); });

/* ---------- Touch and keyboard ---------- */
const btns = [['bAtk', 'swing'], ['bRoll', 'roll'], ['bHeal', 'drink'], ['bJump', 'jump']], held = {};
function restStick() { place($('base'), 118, innerHeight - 112); place($('knob'), 118, innerHeight - 112); }
function place(el, x, y) { el.style.transform = `translate(${x}px,${y}px)`; }
function clearInput() { stick.id = null; stick.x = stick.y = 0; rollBtn.down = false; rollBtn.id = null; for (const k in held) delete held[k]; btns.forEach(b => $(b[0]).classList.remove('on')); restStick(); }
function press(a) { if (a === 'roll') { rollBtn.down = true; rollBtn.t = 0; } else queue(a); }
function release(a) { if (a === 'roll' && rollBtn.down) { rollBtn.down = false; if (rollBtn.t <= HOLD_TO_SPRINT) queue('roll'); } }
addEventListener('pointerdown', e => {
  wakeAudio(); if (mode !== 'fight' || e.target.id === 'pause') return;
  if (e.clientX < innerWidth * .45) {
    if (stick.id !== null) return;
    stick.id = e.pointerId; stick.cx = e.clientX; stick.cy = e.clientY; stick.x = stick.y = 0; place($('base'), e.clientX, e.clientY); place($('knob'), e.clientX, e.clientY); return;
  }
  let best = null, bd = 1.3;
  for (const b of btns) { const q = $(b[0]).getBoundingClientRect(), k = Math.hypot(e.clientX - q.x - q.width / 2, e.clientY - q.y - q.height / 2) / (q.width / 2); if (k < bd) { bd = k; best = b; } }
  if (best) { held[e.pointerId] = best; $(best[0]).classList.add('on'); press(best[1]); }
});
addEventListener('pointermove', e => {
  if (e.pointerId !== stick.id) return;
  let x = e.clientX - stick.cx, y = e.clientY - stick.cy; const d = Math.hypot(x, y), R = 52;
  if (d > R) { x *= R / d; y *= R / d; }
  stick.x = x / R; stick.y = -y / R; place($('knob'), stick.cx + x, stick.cy + y);
});
function up(e) {
  if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; restStick(); }
  const b = held[e.pointerId]; if (b) { delete held[e.pointerId]; $(b[0]).classList.remove('on'); release(b[1]); }
}
addEventListener('pointerup', up); addEventListener('pointercancel', up);
addEventListener('contextmenu', e => e.preventDefault());
const keys = {}, KEY = { Space: 'roll', KeyJ: 'swing', KeyK: 'drink', KeyL: 'jump' };
function onKey(e, d) {
  if (e.repeat || mode !== 'fight') return; keys[e.code] = d; if (KEY[e.code]) (d ? press : release)(KEY[e.code]);
  if (d && e.code === 'Escape') pauseGame();
  stick.x = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0); stick.y = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
}
addEventListener('keydown', e => onKey(e, true)); addEventListener('keyup', e => onKey(e, false));

addEventListener('resize', () => { resize(); if (mode === 'home') poster(); });
resize(); home();
