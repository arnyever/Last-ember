'use strict';
/* ---------- Tuning ----------
   Roll timing follows Elden Ring's light/medium roll, counted at 30 fps:
   13 invincible frames, then 8 recovery frames where you can be hit. */
const FR = 1 / 30;
const ROLL = { iframes: 13 * FR, recover: 8 * FR, dist: 4.4, cost: 15 };
const STEP_BACK = { time: 0.45, dist: 2.1, cost: 10 };   // no direction held: a hop with no invincibility
const HOLD_TO_SPRINT = 0.26;                             // the roll fires when the button is released before this
const BUFFER = 0.4;                                      // an early press is remembered this long
const RUN = 4.5, SPRINT = 6.7, ARENA = 16;
const SWINGS = [
  { w: .19, a: .1, r: .36, p: ['right', 'left'], dmg: 9, cost: 13 },
  { w: .17, a: .1, r: .36, p: ['left', 'right'], dmg: 9, cost: 13 },
  { w: .27, a: .11, r: .5, p: ['up', 'down'], dmg: 14, cost: 16 },
];
const FLASKS = 4, HEAL = 48;
// Point blades along the swing instead of straight up.
for (const n of ['right', 'left', 'stab']) P[n].rH_x = 1.25;
P.cross.rH_x = P.cross.lH_x = P.open.rH_x = P.open.lH_x = 1.2;

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- Saved settings ---------- */
let save = { won: 0, fps: 60, sound: true, buzz: true };
try { Object.assign(save, JSON.parse(localStorage.getItem('last-ember') || '{}')); } catch (e) {}
function store() { try { localStorage.setItem('last-ember', JSON.stringify(save)); } catch (e) {} }

/* ---------- Sound: short synthesised noises, no files ---------- */
let ac, noise;
function wakeAudio() {
  if (!save.sound) return;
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
  drink() { tone(420, 760, .3, .18); tone(630, 1100, .45, .12); }, bolt() { hiss(1500, 400, .25, .4); },
  stun() { tone(900, 300, .5, .25, 'triangle'); tone(150, 50, .5, .6); },
  end() { tone(98, 96, 2.2, .35, 'triangle'); tone(147, 145, 2.2, .2, 'triangle'); },
};
function buzz(ms) { if (save.buzz && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

/* ---------- Scene ---------- */
const renderer = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'low-power', stencil: false });
const scene = new T.Scene(), cam = new T.PerspectiveCamera(52, 2, 0.1, 160);
const hemi = new T.HemisphereLight(0xffffff, 0x443333, 1.5), sun = new T.DirectionalLight(0xffffff, 2.4);
sun.position.set(-6, 9, 4); scene.add(hemi, sun);
scene.fog = new T.Fog(0, 16, 75);
let ratio = Math.min(window.devicePixelRatio || 1, 1.25);
function resize() {
  renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); restStick();
}

let arena;
function buildArena(def) {
  if (arena) { scene.remove(arena); arena.traverse(o => { if (o.geometry && o.userData.own) o.geometry.dispose(); }); }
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
  own(new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }))).renderOrder = -2;
  const disc = new T.Mesh(new T.CircleGeometry(9, 28), new T.MeshBasicMaterial({ color: def.light, fog: false, transparent: true, opacity: .85, depthWrite: false }));
  disc.position.set(-55, 38, 95); disc.lookAt(0, 0, 0); disc.renderOrder = -1; own(disc);
  // Ground
  const gg = new T.PlaneGeometry(150, 150, 34, 34).rotateX(-Math.PI / 2).toNonIndexed(), gp = gg.attributes.position, gc = [];
  const base = new T.Color(def.ground);
  for (let i = 0; i < gp.count; i += 3) {
    const v = .86 + rand() * .22; for (let k = 0; k < 3; k++) gc.push(base.r * v, base.g * v, base.b * v);
  }
  gg.setAttribute('color', new T.Float32BufferAttribute(gc, 3));
  own(new T.Mesh(gg, new T.MeshLambertMaterial({ vertexColors: true })));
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
  many(new T.CylinderGeometry(.9, 1.1, 1, 8), 16, (d, i) => {
    const a = i / 16 * 6.28 + .2, h = i % 3 ? 7 + rand() * 6 : 2 + rand() * 2;
    d.position.set(Math.sin(a) * 25, h / 2, Math.cos(a) * 25); d.scale.set(1, h, 1); d.rotation.z = (rand() - .5) * .12;
  });
  many(CONE, 26, (d, i) => { const a = i / 26 * 6.28, h = 14 + rand() * 26, r = 58 + rand() * 10; d.position.set(Math.sin(a) * r, h / 2 - 1, Math.cos(a) * r); d.scale.set(10 + rand() * 12, h, 10 + rand() * 12); d.rotation.y = rand() * 3; });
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
    this.n = 9; this.pos = new Float32Array(this.n * 6);
    const g = new T.BufferGeometry(), idx = [];
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3));
    for (let i = 0; i < this.n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(idx);
    this.m = new T.Mesh(g, new T.MeshBasicMaterial({ color, transparent: true, opacity: .45, side: T.DoubleSide, depthWrite: false }));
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
const rings = [0, 1].map(() => {
  const m = new T.Mesh(ringGeo, new T.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: .7, side: T.DoubleSide, depthWrite: false }));
  m.visible = false; scene.add(m); return { m, on: false, x: 0, z: 0, r: 0, dmg: 0, hit: false };
});
const bolts = Array.from({ length: 8 }, () => { const m = new T.Mesh(ORB, new T.MeshBasicMaterial({ color: 0xffc48a })); m.scale.setScalar(.6); m.visible = false; scene.add(m); return { m, on: false, x: 0, z: 0, vx: 0, vz: 0, t: 0, dmg: 0 }; });
const lock = new T.Mesh(new T.CircleGeometry(.07, 12), new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true, fog: false }));
lock.renderOrder = 9; scene.add(lock);

/* ---------- Fighters ---------- */
const player = { rig: makePlayer(), trail: [new Trail(0xffffff)] };
scene.add(player.rig.root, player.rig.shadow, player.trail[0].m);
player.rig.shadow.scale.setScalar(.45);
let boss = null, bossIndex = 0, mode = 'home', camYaw = 0, shake = 0, freeze = 0, clock = 0, endT = 0;
const stick = { id: null, x: 0, y: 0, cx: 0, cy: 0 }, rollBtn = { id: null, t: 0, down: false };

function startFight(i) {
  bossIndex = i; const def = BOSSES[i];
  if (boss) { scene.remove(boss.rig.root, boss.rig.shadow); boss.trail.forEach(t => scene.remove(t.m)); }
  buildArena(def);
  const rig = def.make();
  boss = { def, rig, x: 0, z: 5, y: 0, yaw: Math.PI, hp: def.hp, lag: def.hp, st: 'rest', t: 1.5, poise: 0, two: false, last: '', walk: 0, amp: 0, side: 1, flash: 0,
    trail: rig.weapons.map(() => new Trail(i === 2 ? 0xff9a6a : 0xffffff)) };
  scene.add(rig.root, rig.shadow); boss.trail.forEach(t => scene.add(t.m)); rig.shadow.scale.setScalar(rig.shadowSize);
  Object.assign(player, { x: 0, z: -5, yaw: 0, hp: 100, lag: 100, sta: 100, staWait: 0, st: 'move', t: 0, inv: 0, combo: 0, buf: null, bufT: 0, flasks: FLASKS, walk: 0, amp: 0, hit: false, dx: 0, dz: 0 });
  player.rig.cur = {}; for (const n in player.rig.j) if (player.rig.j[n].rotation) player.rig.j[n].rotation.set(0, 0, 0);
  $('msg').style.opacity = 0;
  rings.forEach(r => { r.on = r.m.visible = false; }); bolts.forEach(b => { b.on = b.m.visible = false; });
  camYaw = 0; shake = freeze = 0; endT = 0; mode = 'fight';
  $('bn').textContent = def.name; $('fl').textContent = FLASKS;
  for (const id of ['home', 'pz', 'end']) $(id).hidden = true; $('hud').hidden = false;
  clearInput(); last = 0; wake();
}

const distTo = () => Math.hypot(player.x - boss.x, player.z - boss.z);
const toBoss = () => Math.atan2(boss.x - player.x, boss.z - player.z);

function queue(a) { player.buf = a; player.bufT = BUFFER; }
function spend(n) { player.sta -= n; player.staWait = .55; }

function beginRoll() {
  const p = player, m = Math.hypot(stick.x, stick.y);
  p.t = 0; p.combo = 0;
  if (m > .25) { // direction is read once, relative to the camera, and cannot change mid-roll
    const a = camYaw + Math.atan2(-stick.x, stick.y);
    p.st = 'roll'; p.dx = Math.sin(a); p.dz = Math.cos(a); p.yaw = a; p.inv = ROLL.iframes; spend(ROLL.cost);
  } else {
    const a = toBoss(); p.st = 'hop'; p.dx = -Math.sin(a); p.dz = -Math.cos(a); p.yaw = a; spend(STEP_BACK.cost);
  }
  snd.roll(); burst(p.x, .1, p.z, 4, BOSSES[bossIndex].stone, 1.4);
}
function beginSwing() {
  const p = player; p.st = 'swing'; p.t = 0; p.hit = false; p.sw = SWINGS[p.combo % 3]; p.combo++; spend(p.sw.cost); p.whoosh = false;
}
function beginDrink() { const p = player; if (!p.flasks) return; p.st = 'drink'; p.t = 0; p.drank = false; boss.greed = true; }
function act() { // start whatever is buffered, if stamina is above zero
  const p = player; if (!p.buf) return false;
  const b = p.buf;
  if (b !== 'drink' && p.sta <= 0) return false;
  p.buf = null;
  if (b === 'roll') beginRoll(); else if (b === 'swing') beginSwing(); else beginDrink();
  return true;
}

function hurtPlayer(dmg, fx, fz) {
  const p = player;
  if (p.inv > 0 || p.st === 'dead') return false;
  p.hp -= dmg; p.st = 'hurt'; p.t = 0; p.inv = .5; p.combo = 0; p.buf = null;
  const d = Math.hypot(p.x - fx, p.z - fz) || 1; p.dx = (p.x - fx) / d; p.dz = (p.z - fz) / d;
  shake = .35; freeze = .06; snd.hurt(); buzz(60); burst(p.x, 1.1, p.z, 9, 0xc2262e, 2.6);
  if (p.hp <= 0) { p.hp = 0; p.st = 'dead'; endT = 2.2; snd.end(); }
  return true;
}

function stepPlayer(dt) {
  const p = player, r = p.rig, m = Math.min(1, Math.hypot(stick.x, stick.y));
  p.t += dt; p.inv = Math.max(0, p.inv - dt);
  if (p.buf && (p.bufT -= dt) <= 0) p.buf = null;
  if (p.staWait > 0) p.staWait -= dt; else if (p.st !== 'swing') p.sta = Math.min(100, p.sta + 48 * dt * (p.st === 'drink' ? .5 : 1));
  let speed = 0, spin = 0;
  if (rollBtn.down) rollBtn.t += dt;

  if (p.st === 'move') {
    if (!act()) {
      const run = rollBtn.down && rollBtn.t > HOLD_TO_SPRINT && m > .3 && p.sta > 0;
      if (m > .12) {
        const a = camYaw + Math.atan2(-stick.x, stick.y); speed = (run ? SPRINT : RUN * m);
        p.x += Math.sin(a) * speed * dt; p.z += Math.cos(a) * speed * dt;
        // Running turns the body; jogging strafes while facing the boss
        const face = run ? a : toBoss() + wrap(a - toBoss()) * .35;
        p.yaw += wrap(face - p.yaw) * damp(14, dt);
        if (run) { p.sta -= 14 * dt; p.staWait = .3; }
      } else p.yaw += wrap(toBoss() - p.yaw) * damp(12, dt);
      if (p.t > .5) p.combo = 0;
      r.pose(P.idle, 12);
    }
  }
  if (p.st === 'roll') {
    const full = ROLL.iframes + ROLL.recover, u = Math.min(1, p.t / full), v = ROLL.dist / full * 2.1 * Math.pow(1 - u, 1.1);
    p.x += p.dx * v * dt; p.z += p.dz * v * dt;
    spin = Math.min(1, p.t / (ROLL.iframes + .05)); spin = spin * (2 - spin) * .35 + spin * .65;
    r.pose(p.t < ROLL.iframes - .06 ? P.tuck : P.idle, p.t < ROLL.iframes - .06 ? 26 : 11);
    if (u >= 1) { p.st = 'move'; p.t = 0; act(); }
  } else if (p.st === 'hop') {
    const u = p.t / STEP_BACK.time, v = STEP_BACK.dist / STEP_BACK.time * 2 * Math.max(0, 1 - u);
    p.x += p.dx * v * dt; p.z += p.dz * v * dt; r.pose(P.crouched || (P.crouched = { torso_x: .45, rL_x: -.7, lL_x: .3, rK_x: .9, lK_x: .5, rS_x: .3, lS_x: -.5, y: -.12 }), 20);
    if (u >= 1) { p.st = 'move'; p.t = 0; act(); }
  } else if (p.st === 'swing') {
    const s = p.sw, d = distTo() - boss.rig.r;
    if (p.t < s.w) { p.yaw += wrap(toBoss() - p.yaw) * damp(16, dt); r.pose(P[s.p[0]], 20); }
    else {
      if (!p.whoosh) { p.whoosh = true; snd.swing(); }
      r.pose(P[s.p[1]], 32);
      if (p.t < s.w + s.a) {
        if (d > .95) { const v = Math.min(9, (d - .9) / .1); p.x += Math.sin(p.yaw) * v * dt; p.z += Math.cos(p.yaw) * v * dt; }
        if (!p.hit && d < 1.75 && boss.st !== 'dead' && boss.y < 1.2 && Math.abs(wrap(toBoss() - p.yaw)) < 1.1) { p.hit = true; hitBoss(s.dmg); }
      } else if (p.t > s.w + s.a + s.r * .3 && p.buf && p.buf !== 'drink') { p.st = 'move'; if (!act()) p.st = 'swing'; }
    }
    if (p.st === 'swing' && p.t > s.w + s.a + s.r) { p.st = 'move'; p.t = 0; }
  } else if (p.st === 'drink') {
    r.pose(P.drink, 11);
    if (m > .12) { const a = camYaw + Math.atan2(-stick.x, stick.y); speed = 1.5; p.x += Math.sin(a) * speed * dt; p.z += Math.cos(a) * speed * dt; }
    p.yaw += wrap(toBoss() - p.yaw) * damp(8, dt);
    if (!p.drank && p.t > .62) { p.drank = true; p.flasks--; p.hp = Math.min(100, p.hp + HEAL); $('fl').textContent = p.flasks; snd.drink(); burst(p.x, 1.2, p.z, 7, 0xffd37a, 1.4); }
    if (p.t > 1.05) { p.st = 'move'; p.t = 0; }
  } else if (p.st === 'hurt') {
    const v = 7 * Math.max(0, 1 - p.t / .3); p.x += p.dx * v * dt; p.z += p.dz * v * dt; r.pose(P.hurt, 24);
    if (p.t > .48) { p.st = 'move'; p.t = 0; act(); }
  } else if (p.st === 'dead') r.pose(P.dead, 6);

  // Keep bodies apart and inside the ring
  const d = distTo(), min = boss.rig.r + .4;
  if (d < min && boss.y < .8 && boss.st !== 'dead') { const k = (min - d) / (d || 1); p.x += (p.x - boss.x) * k; p.z += (p.z - boss.z) * k; }
  confine(p, ARENA);
  r.root.position.set(p.x, 0, p.z); r.root.rotation.y = p.yaw; r.shadow.position.set(p.x, .1, p.z);
  r.update(dt); r.j.spin.rotation.x = spin * Math.PI * 2;
  stride(p, r, speed, 2.5, dt); sway(r, speed, dt);
  p.lag += (p.hp - p.lag) * damp(p.st === 'hurt' ? 0 : 3, dt);
}
function confine(o, max) { const d = Math.hypot(o.x, o.z); if (d > max) { o.x *= max / d; o.z *= max / d; } }
function stride(o, r, speed, len, dt) {
  o.amp += ((speed ? Math.min(.85, .3 + speed * .09) : 0) - o.amp) * damp(12, dt); o.walk += speed * dt * len;
  const s = Math.sin(o.walk) * o.amp, c = Math.cos(o.walk) * o.amp, j = r.j;
  j.rL.rotation.x += s; j.lL.rotation.x -= s; j.rK.rotation.x += Math.max(0, c) * 1.1; j.lK.rotation.x += Math.max(0, -c) * 1.1;
  if (r.beast) { j.rS.rotation.x -= s; j.lS.rotation.x += s; }
  r.body.position.y += Math.abs(c) * .06;
}
function sway(r, speed, dt) {
  const c = r.j.cape; if (!c) return;
  c.rotation.x = .12 + Math.min(.9, speed * .11) + Math.sin(clock * 2.3) * .05; if (r.j.cape2) r.j.cape2.rotation.x = c.rotation.x * .4;
  if (r.beast) c.rotation.set(-.3 + Math.sin(clock * 1.7) * .1, Math.sin(clock * 2.1) * .3, 0);
}

/* ---------- Boss ---------- */
function hitBoss(dmg) {
  const b = boss, down = b.st === 'stun';
  b.hp -= down ? dmg * 1.5 : dmg; b.lagWait = .6; freeze = .045; shake = Math.max(shake, .1); snd.hit(); buzz(18);
  const a = toBoss(); burst(b.x - Math.sin(a) * b.rig.r * .7, 1.25, b.z - Math.cos(a) * b.rig.r * .7, 7, 0xffe0a8, 2.6);
  if (b.hp <= 0) {
    b.hp = 0; b.st = 'dead'; b.t = 0; b.y = 0; endT = 2.6; freeze = .22; snd.quake(); snd.end(); buzz(120);
    burst(b.x, 1.6, b.z, 24, 0xffb066, 4); rings.forEach(r => { r.on = r.m.visible = false; }); bolts.forEach(o => { o.on = o.m.visible = false; });
    return;
  }
  if (!down && ++b.poise >= b.def.stagger && !b.y) { b.poise = 0; b.st = 'stun'; b.t = 0; snd.stun(); say('Staggered'); }
  if (!b.two && b.hp < b.def.hp * .55) { b.two = true; b.first2 = true; say('Something stirs'); burst(b.x, 1.8, b.z, 20, b.def.light, 4); shake = .3; snd.quake(); }
}
function pickMove() {
  const b = boss, d = distTo(), pool = b.two ? b.def.moves.concat(b.def.phase2) : b.def.moves;
  if (b.first2) { b.first2 = false; return b.def.phase2[0]; }
  const ok = pool.filter(m => d >= m.near && d <= m.far), list = ok.length > 1 ? ok.filter(m => m.id !== b.last) : ok;
  if (!list.length) return null;
  let n = Math.random() * list.reduce((s, m) => s + m.wt, 0);
  for (const m of list) if ((n -= m.wt) <= 0) return m;
  return list[0];
}
function beginStrike(i) { const b = boss; b.st = 'atk'; b.i = i; b.t = 0; b.s = b.mv.s[i]; b.hit = b.fired = false; b.jump = null; }
function lands(s) { // is the player inside this strike right now?
  const d = distTo(), a = Math.abs(wrap(Math.atan2(player.x - boss.x, player.z - boss.z) - boss.yaw));
  if (s.blast) return d < s.blast;
  return s.rng && ((d < s.rng && a < s.half) || d < boss.rig.r + .5 && a < 1.7);
}
function stepBoss(dt) {
  const b = boss, r = b.rig, S = r.beast ? Q : P, face = Math.atan2(player.x - b.x, player.z - b.z), d = distTo();
  let speed = 0, trail = false; b.t += b.st === 'rest' ? -dt : dt;
  if (b.st === 'rest') {
    b.yaw += clamp(wrap(face - b.yaw), -4 * dt, 4 * dt); r.pose(S.idle, 7);
    const want = r.r + 2.1;
    if (d > want + .3) { speed = b.def.speed * (d > 8 ? 1.4 : 1); b.x += Math.sin(b.yaw) * speed * dt; b.z += Math.cos(b.yaw) * speed * dt; }
    else { speed = b.def.speed * .4; b.x += Math.cos(b.yaw) * b.side * speed * dt; b.z -= Math.sin(b.yaw) * b.side * speed * dt; }
    if (b.greed) { b.greed = false; if (Math.random() < .45) b.t = Math.min(b.t, .1); }
    if (b.t <= 0 && player.st !== 'dead' && Math.abs(wrap(face - b.yaw)) < .7) {
      b.mv = pickMove(); if (b.mv) { b.last = b.mv.id; beginStrike(0); } else b.t = .25;
    }
  } else if (b.st === 'atk') {
    const s = b.s, t = b.t; b.greed = false;
    if (t < s.w) {
      const left = s.w - t; r.pose(S[s.p[0]], 4.5 / Math.min(s.w, .8) + 3);
      if (left > .16) b.yaw += clamp(wrap(face - b.yaw), -3.6 * dt, 3.6 * dt);   // aim is fixed just before the hit
      if (s.leap && left < s.leap) {
        if (!b.jump) b.jump = { x: b.x, z: b.z, tx: player.x - Math.sin(face) * 1.1, tz: player.z - Math.cos(face) * 1.1 };
        const u = 1 - left / s.leap, j = b.jump; b.x = j.x + (j.tx - j.x) * u; b.z = j.z + (j.tz - j.z) * u; b.y = 6 * u * (1 - u); r.pose(S.leap, 16);
      }
    } else if (t < s.w + s.a) {
      trail = !!s.rng; b.y = 0;
      if (!b.fired) { b.fired = true; launch(s); }
      r.pose(S[s.p[1]], s.a > .4 ? 14 : 34);
      if (s.go) {
        const v = s.go / s.a; if (s.a > .4 || d > r.r + .95) { b.x += Math.sin(b.yaw) * v * dt; b.z += Math.cos(b.yaw) * v * dt; }
        if (s.a > .4) speed = v * .5;
      }
      if (!b.hit && (s.rng || s.blast) && lands(s)) b.hit = hurtPlayer(s.dmg, b.x, b.z);
    } else {
      r.pose(S[s.p[1]], 12); if (t > s.w + s.a + s.r * .55) r.pose(S.idle, 6);
      if (t > s.w + s.a + s.r) {
        if (b.i + 1 < b.mv.s.length) beginStrike(b.i + 1);
        else { b.st = 'rest'; b.t = rnd(...b.def.rest) * (b.two ? .75 : 1); b.side = Math.random() < .5 ? -1 : 1; }
      }
    }
  } else if (b.st === 'stun') {
    r.pose(S.kneel, 10); if (b.t > 2.6) { b.st = 'rest'; b.t = .4; }
  } else if (b.st === 'dead') r.pose(S.dead, 3.5);
  confine(b, ARENA);
  r.root.position.set(b.x, b.y, b.z); r.root.rotation.y = b.yaw; r.shadow.position.set(b.x, .09, b.z);
  r.update(dt); stride(b, r, speed, 1.5, dt); sway(r, speed, dt); b.trailOn = trail;
  if (b.lagWait > 0) b.lagWait -= dt; else b.lag += (b.hp - b.lag) * damp(4, dt);
}
function launch(s) {
  const b = boss, a = b.yaw;
  if (s.blink) {
    burst(b.x, 1.4, b.z, 14, 0xff8a5a, 3); const k = Math.atan2(b.x - player.x, b.z - player.z) + (Math.random() < .5 ? 1.9 : -1.9);
    b.x = player.x + Math.sin(k) * 3.4; b.z = player.z + Math.cos(k) * 3.4; confine(b, ARENA);
    b.yaw = Math.atan2(player.x - b.x, player.z - b.z); burst(b.x, 1.4, b.z, 14, 0xff8a5a, 3); snd.bolt(); return;
  }
  if (s.bolts) {
    snd.bolt();
    for (let i = 0; i < s.bolts; i++) {
      const o = bolts.find(q => !q.on); if (!o) break; const k = a + (i - (s.bolts - 1) / 2) * .3;
      Object.assign(o, { on: true, x: b.x + Math.sin(a) * .9, z: b.z + Math.cos(a) * .9, vx: Math.sin(k) * 11.5, vz: Math.cos(k) * 11.5, t: 2.4, dmg: s.dmg }); o.m.visible = true;
    }
    return;
  }
  snd.foe();
  if (s.quake) { snd.quake(); shake = Math.max(shake, .22); burst(b.x + Math.sin(a) * 2, .2, b.z + Math.cos(a) * 2, 12, b.def.stone, 2.8); }
  if (s.ring) { const o = rings.find(q => !q.on) || rings[0]; Object.assign(o, { on: true, x: b.x, z: b.z, r: s.blast || s.rng, dmg: s.dmg * .8, hit: false }); o.m.visible = true; }
}
function stepHazards(dt) {
  for (const o of rings) if (o.on) {
    o.r += 13 * dt; o.m.position.set(o.x, .22, o.z); o.m.scale.set(o.r, .45, o.r); o.m.material.opacity = .75 * (1 - o.r / 17);
    if (!o.hit && Math.abs(Math.hypot(player.x - o.x, player.z - o.z) - o.r) < .38) o.hit = hurtPlayer(o.dmg, o.x, o.z);
    if (o.r > 16) o.on = o.m.visible = false;
  }
  for (const o of bolts) if (o.on) {
    o.x += o.vx * dt; o.z += o.vz * dt; o.t -= dt; o.m.position.set(o.x, 1.05, o.z); o.m.rotation.x += 9 * dt;
    if (Math.hypot(player.x - o.x, player.z - o.z) < .6 && hurtPlayer(o.dmg, o.x, o.z)) o.t = 0;
    if (o.t <= 0) o.on = o.m.visible = false;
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
  const s = Math.sin(camYaw), c = Math.cos(camYaw), d = distTo(), back = 4.9, up = 2.35;
  shake = Math.max(0, shake - dt); const q = shake * .35;
  // a little over the right shoulder, so the player does not cover the boss
  cam.position.set(player.x - s * back - c * .95 + rnd(-q, q), up + rnd(-q, q), player.z - c * back + s * .95 + rnd(-q, q));
  sun.position.set(-s * 5 + c * 5, 8, -c * 5 - s * 5); // light from over the shoulder, so tells stay readable
  const m = Math.min(d, 9) * .5; cam.lookAt(player.x + s * m - c * .3, 1.25, player.z + c * m + s * .3);
  boss.rig.j.torso.getWorldPosition(V1); lock.position.copy(V1); lock.position.y += .3; lock.quaternion.copy(cam.quaternion);
  lock.scale.setScalar(.5 + d * .1); lock.visible = boss.st !== 'dead' && mode === 'fight';
}
const drawn = {};
function bar(id, v) { const n = Math.round(clamp(v, 0, 1) * 400) / 400; if (drawn[id] !== n) { drawn[id] = n; $(id).style.transform = `scaleX(${n})`; } }
function draw(dt) {
  follow(dt);
  player.trail[0].update(player.rig.weapons[0], player.st === 'swing' && player.t > player.sw.w && player.t < player.sw.w + player.sw.a + .08);
  boss.trail.forEach((t, i) => t.update(boss.rig.weapons[i], boss.trailOn));
  for (let i = 0; i < BITS; i++) {
    const b = bits[i]; if (b.t > 0) { b.t -= dt; b.vy -= 7 * dt; b.x += b.vx * dt; b.y = Math.max(.05, b.y + b.vy * dt); b.z += b.vz * dt; }
    tmpO.position.set(b.x, b.y, b.z); tmpO.scale.setScalar(Math.max(0, b.t * 2)); tmpO.updateMatrix(); bitMesh.setMatrixAt(i, tmpO.matrix);
  }
  bitMesh.instanceMatrix.needsUpdate = true;
  renderer.render(scene, cam);
  bar('hp', player.hp / 100); bar('hpl', player.lag / 100); bar('st', player.sta / 100); bar('bhp', boss.hp / boss.def.hp); bar('bhl', boss.lag / boss.def.hp);
}
let last = 0, due = 0, acc = 0, raf = 0, slow = 0;
function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
function frame(now) {
  raf = 0;
  if (mode !== 'fight') return;             // menus and pause draw nothing at all
  raf = requestAnimationFrame(frame);
  const gap = 1000 / save.fps;              // also caps 90/120 Hz screens
  if (now < due - 3) return;
  due = Math.max(now - gap, due) + gap;
  const dt = last ? Math.min(.1, (now - last) / 1000) : 1 / 60; last = now; acc += dt;
  while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; if (mode !== 'fight') break; }
  draw(dt);
  slow += dt > 1.45 / save.fps ? 1 : -.25; slow = Math.max(0, slow);
  if (slow > 70 && ratio > .8) { ratio = Math.max(.8, ratio - .2); slow = 0; resize(); } // struggling phone: drop resolution
}

/* ---------- Menus ---------- */
let msgT; function say(t) { $('msg').textContent = t; $('msg').style.opacity = 1; clearTimeout(msgT); msgT = setTimeout(() => { $('msg').style.opacity = 0; }, 1300); }
function home() {
  mode = 'home'; $('hud').hidden = $('pz').hidden = $('end').hidden = true; $('home').hidden = false;
  $('list').innerHTML = BOSSES.map((b, i) => `<button class="row" data-i="${i}" ${i > save.won ? 'disabled' : ''}><span>${b.name}</span><small>${i < save.won ? 'Defeated' : i > save.won ? 'Locked' : 'Fight'}</small></button>`).join('');
  $('oF').textContent = save.fps === 60 ? 'Smooth, 60 fps' : 'Coolest, 30 fps'; $('oS').textContent = 'Sound ' + (save.sound ? 'on' : 'off'); $('oV').textContent = 'Vibration ' + (save.buzz ? 'on' : 'off');
  poster();
}
function poster() { // one still picture behind the menu
  const i = Math.min(save.won, 2); startFight(i); mode = 'home'; $('hud').hidden = true; $('home').hidden = false;
  player.x = -.9; player.z = -2.6; boss.x = 1.3; boss.z = 2.6; boss.yaw = -2.5; player.yaw = .5;
  for (const [o, p] of [[boss, boss.rig.beast ? Q.rear : P.right], [player, P.idle]]) {
    o.rig.pose(p, 99); for (let k = 0; k < 5; k++) o.rig.update(.1); o.rig.root.position.set(o.x, 0, o.z); o.rig.root.rotation.y = o.yaw; o.rig.shadow.position.set(o.x, .1, o.z); sway(o.rig, 3, 0);
  }
  lock.visible = false; sun.position.set(4, 7, -6); cam.position.set(2.2, 1.5, -7.2); cam.lookAt(-1.5, 1.7, 2); bitMesh.visible = false; renderer.render(scene, cam); bitMesh.visible = true;
}
function finish() {
  const won = boss.st === 'dead' && player.st !== 'dead'; mode = 'end';
  if (won) { save.won = Math.max(save.won, bossIndex + 1); store(); }
  $('hud').hidden = true; $('end').hidden = false; $('eT').textContent = won ? 'Foe felled' : 'You died'; $('eT').style.color = won ? '#f2cf87' : '#d8434a';
  $('eP').textContent = won ? (bossIndex === 2 ? 'That was the last one. The ember is yours.' : BOSSES[bossIndex + 1].name + ' is waiting.') : `${boss.def.name} had ${Math.ceil(boss.hp / boss.def.hp * 100)}% health left.`;
  $('eA').textContent = won && bossIndex < 2 ? 'Next boss' : 'Fight again';
  $('eA').onclick = () => startFight(won && bossIndex < 2 ? bossIndex + 1 : bossIndex);
}
function pauseGame() { if (mode === 'fight') { mode = 'pause'; $('pz').hidden = false; clearInput(); return true; } return false; }
function resume() { mode = 'fight'; $('pz').hidden = true; wake(); }
window.onBack = () => { // Android back button; returns false when the app should close
  if (pauseGame()) return true; if (mode === 'pause') { resume(); return true; } if (mode === 'end') { home(); return true; } return false;
};
$('list').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) startFight(+b.dataset.i); };
$('oF').onclick = () => { save.fps = save.fps === 60 ? 30 : 60; store(); home(); };
$('oS').onclick = () => { save.sound = !save.sound; store(); wakeAudio(); home(); };
$('oV').onclick = () => { save.buzz = !save.buzz; store(); buzz(30); home(); };
$('pause').onclick = pauseGame; $('pGo').onclick = resume; $('pRe').onclick = () => startFight(bossIndex); $('pQ').onclick = $('eQ').onclick = home;
document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseGame(); if (ac) ac.suspend(); } });

/* ---------- Touch and keyboard ---------- */
const btns = [['bAtk', 'swing'], ['bRoll', 'roll'], ['bHeal', 'drink']], held = {};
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
  let best = null, bd = 1.35;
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
const keys = {}, KEY = { Space: 'roll', KeyJ: 'swing', KeyK: 'drink' };
function onKey(e, d) {
  if (e.repeat || mode !== 'fight') return; keys[e.code] = d; if (KEY[e.code]) (d ? press : release)(KEY[e.code]);
  if (d && e.code === 'Escape') pauseGame();
  stick.x = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0); stick.y = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
}
addEventListener('keydown', e => onKey(e, true)); addEventListener('keyup', e => onKey(e, false));

addEventListener('resize', () => { resize(); if (mode === 'home') poster(); });
resize(); home();
