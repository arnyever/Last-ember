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
  r.shadowSize = 0.42 * s;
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
  r.weapons = [r.j.sword]; r.r = 0.75; r.eye = 2.1;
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
  r.weapons = [r.j.sword, r.j.sword2]; r.r = 0.55; r.eye = 1.8;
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
  r.weapons = [j.rC, j.lC]; r.r = 1.0; r.eye = 1.6; r.shadowSize = 1.1; r.beast = true;
  return r;
}
