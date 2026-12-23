'use strict';
// Low-poly jointed figures. A pose is a flat map of joint -> radians (or metres for y).
// Forward is +z, so positive x rotation leans a part forward / swings a hanging arm back.
const T = THREE;
const mats = {};
function mat(color, glow) {
  const k = color + '|' + (glow || 0);
  return mats[k] || (mats[k] = new T.MeshLambertMaterial({ color, emissive: glow || 0, flatShading: true }));
}
const BOX = new T.BoxGeometry(1, 1, 1);
const CONE = new T.ConeGeometry(0.5, 1, 6);
const ORB = new T.IcosahedronGeometry(0.5, 0);
function part(parent, geo, color, sx, sy, sz, x, y, z, glow) {
  const m = new T.Mesh(geo, mat(color, glow));
  m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  parent.add(m); return m;
}
function joint(parent, x, y, z) { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; }

const SHADOW_GEO = new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
const SHADOW_MAT = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.38, depthWrite: false });

class Rig {
  constructor(joints, root, body, height) {
    this.j = joints; this.root = root; this.body = body; this.height = height;
    this.cur = {}; this.target = {}; this.rate = 12;
    this.shadow = new T.Mesh(SHADOW_GEO, SHADOW_MAT); this.shadow.position.y = 0.02;
  }
  pose(p, rate) { this.target = p; this.rate = rate; }
  update(dt) {
    const k = 1 - Math.exp(-this.rate * dt), c = this.cur, t = this.target;
    for (const n in t) if (!(n in c)) c[n] = 0;
    for (const n in c) c[n] += ((t[n] || 0) - c[n]) * k;
    for (const n in c) {
      if (n === 'y') { this.body.position.y = this.height + c.y; continue; }
      const i = n.lastIndexOf('_'), g = this.j[n.slice(0, i)];
      if (g) g.rotation[n.slice(i + 1)] = c[n];
    }
  }
}

function humanoid(o) {
  const s = o.scale, root = new T.Group(), inner = joint(root, 0, 0, 0);
  inner.scale.setScalar(s);
  const spin = joint(inner, 0, 0.92, 0), j = { spin };
  const hips = joint(spin, 0, 0, 0); j.hips = hips;
  part(hips, BOX, o.cloth, 0.36, 0.22, 0.24, 0, 0, 0);
  part(hips, BOX, o.trim, 0.40, 0.06, 0.28, 0, 0.09, 0);
  part(hips, BOX, o.cloth, 0.24, 0.42, 0.05, 0, -0.26, 0.13);
  const torso = j.torso = joint(hips, 0, 0.1, 0);
  part(torso, BOX, o.armor, 0.44, 0.34, 0.28, 0, 0.36, 0);
  part(torso, BOX, o.cloth, 0.34, 0.24, 0.23, 0, 0.1, 0);
  const head = j.head = joint(torso, 0, 0.56, 0);
  part(head, BOX, o.skin, 0.21, 0.25, 0.23, 0, 0.14, 0.01);
  o.head(head);
  for (const [n, d] of [['r', -1], ['l', 1]]) {
    const a = j[n + 'S'] = joint(torso, d * 0.29, 0.46, 0);
    part(a, ORB, o.armor, 0.28, 0.24, 0.30, d * 0.02, 0.03, 0);
    part(a, BOX, o.cloth, 0.12, 0.30, 0.13, 0, -0.15, 0);
    const e = j[n + 'E'] = joint(a, 0, -0.30, 0);
    part(e, BOX, o.armor, 0.13, 0.27, 0.14, 0, -0.13, 0);
    j[n + 'H'] = joint(e, 0, -0.29, 0);
    const l = j[n + 'L'] = joint(hips, d * 0.11, -0.06, 0);
    part(l, BOX, o.cloth, 0.16, 0.40, 0.18, 0, -0.2, 0);
    const k = j[n + 'K'] = joint(l, 0, -0.41, 0);
    part(k, BOX, o.armor, 0.15, 0.36, 0.17, 0, -0.18, 0);
    part(k, BOX, o.armor, 0.15, 0.09, 0.28, 0, -0.38, 0.05);
  }
  if (o.cape) {
    const c = j.cape = joint(torso, 0, 0.5, -0.16);
    part(c, BOX, o.cape, 0.46, 0.55, 0.04, 0, -0.27, 0);
    const c2 = j.cape2 = joint(c, 0, -0.54, 0);
    part(c2, BOX, o.cape, 0.52, 0.45, 0.04, 0, -0.22, 0);
  }
  o.weapon(j);
  const r = new Rig(j, root, spin, 0.92);
  r.shadowSize = 0.42 * s; r.eye = 1.73 * s;
  return r;
}

function blade(hand, len, wide, steel, hilt, glow) {
  // The blade points out along the hand's +z.
  const w = joint(hand, 0, -0.02, 0);
  part(w, BOX, hilt, 0.05, 0.05, 0.24, 0, 0, -0.02);
  part(w, BOX, hilt, 0.30 * Math.max(1, wide * 7), 0.05, 0.05, 0, 0, 0.12);
  part(w, BOX, steel, wide, 0.03, len, 0, 0, 0.14 + len / 2, glow);
  part(w, CONE, steel, wide * 1.1, wide * 1.6, 0.03, 0, 0, 0.14 + len + wide * 0.75, glow).rotation.x = Math.PI / 2;
  const a = joint(w, 0, 0, 0.35), b = joint(w, 0, 0, len + 0.2);
  return { w, a, b };
}

// A cold aluminium can. Nobody in Veyrhal can account for it.
let canParts;
function makeCan() {
  if (!canParts) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#12c4e8'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#ff2f92'; x.beginPath(); x.moveTo(0, 96); x.lineTo(256, 58); x.lineTo(256, 92); x.lineTo(0, 128); x.fill();
    x.fillStyle = '#fff'; x.font = 'italic 900 40px sans-serif'; x.textAlign = 'center'; for (const at of [64, 192]) { x.fillText('TALL', at, 44); x.fillText('BOI', at, 80); }
    x.fillStyle = '#e4e9ec'; x.fillRect(0, 0, 256, 8); x.fillRect(0, 120, 256, 8);
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace;
    const tin = new T.MeshLambertMaterial({ color: 0xe4e9ec, emissive: 0x4a4e50 });
    canParts = [new T.CylinderGeometry(.075, .075, .25, 12), [new T.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .45 }), tin, tin], tin];
  }
  const g = new T.Group(); g.add(new T.Mesh(canParts[0], canParts[1]));
  const tab = new T.Mesh(BOX, canParts[2]); tab.scale.set(.035, .012, .06); tab.position.y = .132; g.add(tab); return g;
}

function makePlayer() {
  const r = humanoid({
    scale: 1, cloth: 0x3f4a5a, armor: 0xaeb4ba, trim: 0xc79a4b, skin: 0x2a2f38, cape: 0x9c2f2f,
    head(h) {
      part(h, BOX, 0xaeb4ba, 0.25, 0.20, 0.27, 0, 0.20, 0);
      part(h, CONE, 0xaeb4ba, 0.27, 0.16, 0.29, 0, 0.36, 0);
      part(h, BOX, 0x9c2f2f, 0.05, 0.22, 0.26, 0, 0.42, -0.08);
    },
    weapon(j) { j.sword = blade(j.rH, 0.95, 0.075, 0xe6ebef, 0xc79a4b); }
  });
  r.weapons = [r.j.sword];
  const mug = r.mug = joint(r.j.lH, 0, -0.03, 0.09); // shown only when Arny drinks or talks
  mug.add(makeCan()); mug.scale.setScalar(1.25);
  mug.rotation.x = 1.6; mug.visible = false;
  return r;
}

function makeWarden() {
  const r = humanoid({
    scale: 1.75, cloth: 0x4b3a2c, armor: 0x7d6a4f, trim: 0xd9a441, skin: 0x1c1611, cape: 0x5b3f63,
    head(h) {
      part(h, BOX, 0x7d6a4f, 0.27, 0.30, 0.28, 0, 0.18, 0);
      part(h, BOX, 0xffb347, 0.18, 0.03, 0.02, 0, 0.17, 0.145, 0xffa030);
      for (const d of [-1, 1]) {
        const c = part(h, CONE, 0xe6d6b4, 0.09, 0.36, 0.09, d * 0.2, 0.36, 0); c.rotation.z = -d * 0.7;
      }
    },
    weapon(j) { j.sword = blade(j.rH, 1.45, 0.17, 0xb9b2a3, 0xd9a441); }
  });
  part(r.j.rS, ORB, 0x7d6a4f, 0.42, 0.34, 0.42, -0.04, 0.06, 0);
  part(r.j.lS, ORB, 0x7d6a4f, 0.42, 0.34, 0.42, 0.04, 0.06, 0);
  r.weapons = [r.j.sword]; r.r = 0.75;
  return r;
}

function makeSeer() {
  const r = humanoid({
    scale: 1.42, cloth: 0x7a1f35, armor: 0xe8dccb, trim: 0xd8475a, skin: 0xe8dccb, cape: 0x4d1023,
    head(h) {
      part(h, BOX, 0x30101a, 0.05, 0.03, 0.02, -0.05, 0.15, 0.13);
      part(h, BOX, 0x30101a, 0.05, 0.03, 0.02, 0.05, 0.15, 0.13);
      part(h, BOX, 0xf3ede2, 0.25, 0.5, 0.08, 0, 0.02, -0.12);
      for (let i = -2; i <= 2; i++) {
        const c = part(h, CONE, 0xff6a4a, 0.05, 0.26 - Math.abs(i) * 0.04, 0.05, i * 0.06, 0.37 - Math.abs(i) * 0.02, 0, 0xd8351f);
        c.rotation.z = -i * 0.18;
      }
    },
    weapon(j) {
      j.sword = blade(j.rH, 1.1, 0.07, 0xffd9c4, 0x4d1023, 0x7a2412);
      j.sword2 = blade(j.lH, 1.1, 0.07, 0xffd9c4, 0x4d1023, 0x7a2412);
    }
  });
  r.weapons = [r.j.sword, r.j.sword2]; r.r = 0.55;
  return r;
}

function makeBeast() {
  const root = new T.Group(), spin = joint(root, 0, 1.35, 0), j = { spin };
  const F = 0x55707a, D = 0x32454e, B = 0xdce8e4, G = 0x8ff0e0;
  const hips = j.hips = joint(spin, 0, 0, 0);
  part(hips, BOX, F, 0.85, 0.8, 1.1, 0, 0, -0.55);
  const torso = j.torso = joint(hips, 0, 0.05, -0.1);
  part(torso, BOX, F, 1.1, 1.05, 1.15, 0, 0.08, 0.5);
  part(torso, BOX, D, 0.7, 0.35, 1.2, 0, 0.62, 0.4);
  for (let i = 0; i < 4; i++) part(torso, CONE, B, 0.16, 0.5 - i * 0.05, 0.16, 0, 0.88, 0.85 - i * 0.36).rotation.x = -0.5;
  const head = j.head = joint(torso, 0, 0.35, 1.1);
  part(head, BOX, F, 0.55, 0.5, 0.6, 0, 0.1, 0.2);
  part(head, BOX, B, 0.36, 0.26, 0.5, 0, 0.0, 0.62);
  for (const d of [-1, 1]) {
    part(head, BOX, G, 0.04, 0.08, 0.13, d * 0.28, 0.16, 0.34, 0x5fd8c4);
    const a = part(head, CONE, B, 0.13, 0.8, 0.13, d * 0.38, 0.62, 0.05); a.rotation.z = -d * 0.55;
    const b = part(head, CONE, B, 0.09, 0.5, 0.09, d * 0.62, 0.66, 0.18); b.rotation.set(0.7, 0, -d * 0.9);
  }
  const jaw = j.jaw = joint(head, 0, -0.12, 0.35);
  part(jaw, BOX, D, 0.3, 0.1, 0.46, 0, -0.05, 0.22);
  for (const [n, d] of [['r', -1], ['l', 1]]) {
    const a = j[n + 'S'] = joint(torso, d * 0.5, -0.2, 0.75);
    part(a, BOX, F, 0.36, 0.75, 0.42, 0, -0.25, 0);
    const e = j[n + 'E'] = joint(a, 0, -0.58, 0);
    part(e, BOX, D, 0.27, 0.55, 0.3, 0, -0.25, 0);
    part(e, BOX, B, 0.34, 0.14, 0.44, 0, -0.5, 0.08);
    j[n + 'C'] = { a: joint(e, d * -0.1, -0.4, 0.1), b: joint(e, d * 0.1, -0.95, 0.75) };
    const l = j[n + 'L'] = joint(hips, d * 0.38, -0.1, -0.85);
    part(l, BOX, F, 0.32, 0.7, 0.46, 0, -0.25, 0);
    const k = j[n + 'K'] = joint(l, 0, -0.6, 0);
    part(k, BOX, D, 0.24, 0.62, 0.28, 0, -0.3, 0);
  }
  const tail = j.cape = joint(hips, 0, 0.2, -1.1);
  part(tail, BOX, D, 0.2, 0.2, 0.9, 0, 0, -0.4);
  const r = new Rig(j, root, spin, 1.35);
  r.weapons = [j.rC, j.lC]; r.r = 1.0; r.eye = 1.9; r.shadowSize = 1.1; r.beast = true;
  return r;
}

/* ---------- More keepers ---------- */
const TUBE = (a, b, n = 8) => new T.CylinderGeometry(a, b, 1, n);
function tips(w, from, to) { return { w, a: joint(w, 0, 0, from), b: joint(w, 0, 0, to) }; }

function makeBell() {
  const r = humanoid({
    scale: 1.85, cloth: 0x2f3b52, armor: 0xb98a3a, trim: 0xe8c777, skin: 0x1a1c24,
    head(h) {
      part(h, TUBE(.22, .42), 0xc99a45, 1, 0.55, 1, 0, 0.28, 0); part(h, TUBE(.45, .45), 0xe8c777, 1, 0.07, 1, 0, 0.02, 0);
      part(h, ORB, 0xe8c777, 0.18, 0.18, 0.18, 0, 0.6, 0); part(h, BOX, 0x1a1c24, 0.05, 0.3, 0.05, 0, 0.26, 0.34);
    },
    weapon(j) {
      const w = joint(j.rH, 0, 0, 0); part(w, BOX, 0x4a3524, 0.06, 0.06, 1.5, 0, 0, 0.55);
      part(w, BOX, 0xb98a3a, 0.36, 0.62, 0.34, 0, 0, 1.3); part(w, BOX, 0xe8c777, 0.4, 0.1, 0.38, 0, 0, 1.3); j.sword = tips(w, 0.8, 1.5);
    }
  });
  r.weapons = [r.j.sword]; r.r = 0.85; return r;
}
function makeArcher() {
  const r = humanoid({
    scale: 1.25, cloth: 0x2f5a44, armor: 0x6f4b2f, trim: 0xd7c48a, skin: 0xcaa07a, cape: 0x1f4233,
    head(h) { part(h, CONE, 0x1f4233, 0.38, 0.46, 0.4, 0, 0.27, -0.04); for (const d of [-1, 1]) { part(h, BOX, 0x2a1a12, 0.045, 0.03, 0.02, d * 0.055, 0.15, 0.13); part(h, BOX, 0x9a3a1e, 0.07, 0.46, 0.08, d * 0.135, -0.05, -0.05); } part(h, BOX, 0x9a3a1e, 0.23, 0.06, 0.05, 0, 0.25, 0.115); },
    weapon(j) {
      const b = joint(j.lH, 0, 0, 0.05); // the bow
      for (const d of [-1, 1]) { const l = part(b, BOX, 0xd7c48a, 0.04, 0.05, 0.62, 0, -0.04, d * 0.3); l.rotation.x = d * 0.35; }
      part(b, BOX, 0xffffff, 0.01, 0.01, 1.16, 0, 0.09, 0); j.sword = tips(j.rH, 0, 0.3);
      part(joint(j.torso, 0.12, 0.35, -0.2), TUBE(.08, .07), 0x6f4b2f, 1, 0.5, 1, 0, 0, 0);
    }
  });
  r.weapons = [r.j.sword]; r.r = 0.5; return r;
}
function makeAun(ghost) {
  const G = ghost ? 0x8fb7ff : 0, c = (x) => ghost ? 0x5f86d8 : x;
  const r = humanoid({
    scale: 1.5, cloth: c(0x3b3560), armor: c(0xcfc6e6), trim: c(0xe5b85c), skin: c(0x211d38), cape: c(0x5a4f8f),
    head(h) { part(h, CONE, c(0xe5b85c), 0.34, 0.28, 0.34, 0, 0.36, 0).rotation.x = Math.PI; part(h, CONE, c(0xe5b85c), 0.34, 0.28, 0.34, 0, 0.1, 0); part(h, ORB, 0xffe9b0, 0.1, 0.1, 0.1, 0, 0.23, 0.03, 0xd9a441); },
    weapon(j) { const w = joint(j.rH, 0, 0, 0); part(w, BOX, c(0x3a2f22), 0.05, 0.05, 1.9, 0, 0, 0.35); part(w, BOX, c(0xe6ebef), 0.14, 0.03, 0.6, 0, 0, 1.5); part(w, CONE, c(0xe6ebef), 0.15, 0.3, 0.03, 0, 0, 1.94).rotation.x = Math.PI / 2; j.sword = tips(w, 1.0, 2.0); }
  });
  if (ghost) { bake(r); const seen = {}; r.root.traverse(o => { if (o.isMesh) { const k = o.material.uuid; o.material = seen[k] || (seen[k] = Object.assign(o.material.clone(), { transparent: true, opacity: .45, depthWrite: false })); o.material.emissive.setHex(0x223a77); } }); }
  r.weapons = [r.j.sword]; r.r = 0.6; return r;
}
function makeGolem() {
  const R = 0x7c8270, D = 0x5b6152, M = 0x6f9440;
  const r = humanoid({
    scale: 2.35, cloth: D, armor: R, trim: M, skin: R,
    head(h) { part(h, BOX, R, 0.34, 0.26, 0.32, 0, 0.08, 0.05); part(h, BOX, M, 0.36, 0.07, 0.34, 0, 0.23, 0.05); for (const d of [-1, 1]) part(h, BOX, 0xffe08a, 0.06, 0.04, 0.02, d * 0.08, 0.09, 0.22, 0xe0a030); part(h, CONE, M, 0.14, 0.42, 0.14, 0.05, 0.45, 0); },
    weapon(j) { for (const n of ['r', 'l']) { part(j[n + 'H'], ORB, R, 0.42, 0.42, 0.42, 0, -0.05, 0); part(j[n + 'S'], ORB, D, 0.46, 0.36, 0.44, 0, 0.06, 0); part(j[n + 'S'], BOX, M, 0.3, 0.07, 0.3, 0, 0.24, 0); j[n + 'F'] = tips(joint(j[n + 'H'], 0, -0.1, 0), -0.1, 0.25); } part(j.torso, ORB, R, 0.8, 0.7, 0.6, 0, 0.32, -0.03); }
  });
  r.weapons = [r.j.rF, r.j.lF]; r.r = 1.15; return r;
}
function makeMoth() {
  const r = humanoid({
    scale: 1.3, cloth: 0xd9c9b2, armor: 0x8c7596, trim: 0xf0e2c4, skin: 0xefe4d2,
    head(h) { for (const d of [-1, 1]) { part(h, BOX, 0x2a1838, 0.07, 0.09, 0.03, d * 0.06, 0.15, 0.12, 0x3a1450); part(h, CONE, 0xf0e2c4, 0.1, 0.4, 0.04, d * 0.13, 0.42, 0).rotation.z = -d * 0.5; } part(h, ORB, 0xf0e2c4, 0.42, 0.24, 0.4, 0, -0.05, -0.03); },
    weapon(j) {
      for (const [n, d] of [['w1', 1], ['w2', -1]]) {
        const w = j[n] = joint(j.torso, d * 0.08, 0.4, -0.16);
        part(w, ORB, 0xb48fb8, 1.15, 0.95, 0.04, d * 0.62, 0.28, 0); part(w, ORB, 0xf0e2c4, 0.36, 0.36, 0.05, d * 0.72, 0.32, 0); part(w, ORB, 0x2a1838, 0.16, 0.16, 0.06, d * 0.72, 0.32, 0);
        part(w, ORB, 0x8c7596, 0.75, 0.8, 0.04, d * 0.42, -0.38, 0);
      }
      j.sword = blade(j.rH, 0.4, 0.06, 0xf0e2c4, 0x8c7596); j.sword2 = blade(j.lH, 0.4, 0.06, 0xf0e2c4, 0x8c7596);
    }
  });
  r.weapons = [r.j.sword, r.j.sword2]; r.r = 0.55; return r;
}
function makeDuelist() {
  const r = humanoid({
    scale: 1.32, cloth: 0x1f2f52, armor: 0xe3e6ea, trim: 0xb23a48, skin: 0xd8b393, cape: 0xb23a48,
    head(h) { part(h, BOX, 0xdedede, 0.24, 0.1, 0.24, 0, 0.27, -0.01); part(h, BOX, 0x1f2f52, 0.52, 0.04, 0.5, 0, 0.32, 0); part(h, TUBE(.13, .15), 0x1f2f52, 1, 0.16, 1, 0, 0.4, 0); part(h, CONE, 0xb23a48, 0.1, 0.5, 0.08, 0.16, 0.46, -0.14).rotation.set(-0.9, 0, -0.4); part(h, BOX, 0x2a2a2a, 0.16, 0.03, 0.02, 0, 0.17, 0.13); part(h, BOX, 0xdedede, 0.14, 0.05, 0.03, 0, 0.07, 0.13); },
    weapon(j) { j.sword = blade(j.rH, 1.25, 0.035, 0xf4f7fa, 0xb23a48); }
  });
  r.weapons = [r.j.sword]; r.r = 0.5; return r;
}
function makeSpider() {
  const root = new T.Group(), spin = joint(root, 0, 1.3, 0), j = { spin }, F = 0x453a4d, D = 0x2a2231, B = 0xe2d6c6;
  const hips = j.hips = joint(spin, 0, 0, 0); part(hips, ORB, F, 1.9, 1.6, 2.1, 0, 0.35, -1.35); part(hips, ORB, B, 0.5, 0.3, 0.9, 0, 1.0, -1.35);
  const torso = j.torso = joint(hips, 0, 0, 0); part(torso, ORB, D, 1.1, 0.85, 1.2, 0, 0, 0);
  const head = j.head = joint(torso, 0, 0.15, 0.55); part(head, BOX, B, 0.42, 0.5, 0.2, 0, 0.12, 0.12); part(head, BOX, D, 0.5, 0.2, 0.3, 0, 0.42, 0);
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) part(head, BOX, 0xd8475a, 0.07, 0.06, 0.03, d * (0.07 + i * 0.05), 0.26 - i * 0.09, 0.23, 0xb01f35);
  j.jaw = joint(head, 0, -0.12, 0.2); for (const d of [-1, 1]) part(j.jaw, CONE, D, 0.1, 0.34, 0.1, d * 0.12, -0.1, 0).rotation.x = Math.PI;
  const leg = (par, d, z, out, name) => {
    const base = joint(par, d * 0.4, 0.05, z); base.rotation.y = out;
    const a = joint(base, 0, 0, 0), u = joint(a, 0, 0, 0); u.rotation.z = d * 1.95; part(u, BOX, F, 0.15, 1.15, 0.15, 0, -0.55, 0);
    const e = joint(u, 0, -1.1, 0), v = joint(e, 0, 0, 0); v.rotation.z = -d * 1.75; part(v, BOX, D, 0.11, 1.75, 0.11, 0, -0.85, 0); part(v, CONE, B, 0.14, 0.4, 0.14, 0, -1.65, 0).rotation.x = Math.PI;
    if (name) { j[name + 'S'] = a; j[name + 'E'] = e; j[name + 'C'] = { a: joint(v, 0, -0.9, 0), b: joint(v, 0, -1.8, 0) }; } return a;
  };
  leg(torso, -1, 0.35, 0.7, 'r'); leg(torso, 1, 0.35, -0.7, 'l');
  j.legs = []; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) j.legs.push(leg(hips, d, 0.1 - i * 0.3, d * (i * 0.45 - 0.1), ''));
  for (const n of ['rL', 'lL', 'rK', 'lK']) j[n] = joint(hips, 0, 0, 0);
  const r = new Rig(j, root, spin, 1.3); r.weapons = [j.rC, j.lC]; r.r = 1.0; r.eye = 1.7; r.shadowSize = 1.5; r.beast = true; return r;
}
function makeChained() {
  const r = humanoid({
    scale: 1.7, cloth: 0x3d3a38, armor: 0x5f6b6e, trim: 0x8d4f2c, skin: 0x8a8f86,
    head(h) { part(h, BOX, 0x5f6b6e, 0.34, 0.06, 0.34, 0, 0.36, 0); part(h, BOX, 0x5f6b6e, 0.34, 0.06, 0.34, 0, -0.02, 0); for (const x of [-0.14, -0.05, 0.05, 0.14]) part(h, BOX, 0x8d4f2c, 0.025, 0.36, 0.025, x, 0.17, 0.16); },
    weapon(j) {
      const w = joint(j.rH, 0, 0, 0); for (let i = 0; i < 6; i++) part(w, BOX, 0x8d4f2c, i % 2 ? 0.05 : 0.1, i % 2 ? 0.1 : 0.05, 0.16, 0, 0, 0.1 + i * 0.18);
      part(w, ORB, 0x4a5254, 0.5, 0.5, 0.5, 0, 0, 1.3); for (const a of [0, 1.57, 3.14, 4.71]) { const c = part(w, CONE, 0xb9c2c2, 0.12, 0.24, 0.12, Math.cos(a) * 0.28, Math.sin(a) * 0.28, 1.3); c.rotation.z = a - 1.57; } j.sword = tips(w, 0.9, 1.55);
      for (const d of [-1, 1]) { const c = part(j.torso, BOX, 0x8d4f2c, 0.07, 0.8, 0.05, 0, 0.3, 0.16); c.rotation.z = d * 0.75; } part(j.lE, BOX, 0x8d4f2c, 0.2, 0.1, 0.2, 0, -0.2, 0);
    }
  });
  part(r.j.rS, ORB, 0x5f6b6e, 0.4, 0.36, 0.4, -0.04, 0.05, 0); r.weapons = [r.j.sword]; r.r = 0.8; return r;
}
function makeKing() {
  const r = humanoid({
    scale: 1.65, cloth: 0x23202b, armor: 0x3a3644, trim: 0xd9b451, skin: 0x08070b, cape: 0x5a1f63,
    head(h) { part(h, TUBE(.2, .18, 6), 0xd9b451, 1, 0.1, 1, 0, 0.3, 0); for (let i = 0; i < 6; i++) part(h, CONE, 0xd9b451, 0.08, 0.26, 0.08, Math.sin(i * 1.047) * 0.18, 0.44, Math.cos(i * 1.047) * 0.18); part(h, BOX, 0x5a1f63, 0.34, 0.36, 0.08, 0, 0.1, -0.15); },
    weapon(j) { part(j.hips, TUBE(.24, .5), 0x23202b, 1, 0.8, 1, 0, -0.42, 0); part(j.torso, BOX, 0xd9b451, 0.5, 0.06, 0.32, 0, 0.5, 0); j.sword = blade(j.rH, 1.35, 0.11, 0x9a86c9, 0xd9b451, 0x2a1450); }
  });
  r.weapons = [r.j.sword]; r.r = 0.65; return r;
}

/* Merge all the blocks that hang on one joint into a single mesh with coloured corners.
   Same look, about a third of the draw calls, and cheaper shading. */
const BAKED = {};
function bake(rig) {
  const groups = []; rig.root.traverse(o => { if (!o.isMesh) groups.push(o); });
  for (const g of groups) {
    const sets = {};
    for (const m of g.children) if (m.isMesh && !Array.isArray(m.material) && m.material.isMeshLambertMaterial && !m.material.map && !m.children.length) (sets[m.material.emissive.getHex()] ||= []).push(m);
    for (const glow in sets) {
      const pos = [], nor = [], col = [];
      for (const m of sets[glow]) {
        const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); m.updateMatrix(); q.applyMatrix4(m.matrix); q.computeVertexNormals();
        pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); const c = m.material.color; for (let i = 0; i < q.attributes.position.count; i++) col.push(c.r, c.g, c.b);
        q.dispose(); g.remove(m);
      }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      const mesh = new T.Mesh(geo, BAKED[glow] ||= new T.MeshLambertMaterial({ vertexColors: true, emissive: +glow })); mesh.userData.baked = true; g.add(mesh);
    }
  }
  return rig;
}
function unbake(rig) { rig.root.traverse(o => { if (o.userData.baked) o.geometry.dispose(); }); }
