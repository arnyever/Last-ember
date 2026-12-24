'use strict';
/* The spectacle: what surrounds each boss and fills the arena. Everything here is only for looks.
   Shapes that repeat are drawn in one call each, and all materials are shared, to keep phones cool. */
const GLOW = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide });
const HAZE = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .3, depthWrite: false, side: T.DoubleSide });
const SOLID = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
const SHARED = new Set([BOX, CONE, ORB]);
function fuse(list) { // [shape, colour, scale, position, rotation] ... -> one coloured shape
  const pos = [], nor = [], col = [], o = new T.Object3D(), c = new T.Color();
  for (const [g, k, s = [1, 1, 1], p = [0, 0, 0], r = [0, 0, 0]] of list) {
    const q = g.index ? g.toNonIndexed() : g.clone(); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.updateMatrix(); q.applyMatrix4(o.matrix); q.computeVertexNormals(); c.set(k);
    for (const v of q.attributes.position.array) pos.push(v); for (const v of q.attributes.normal.array) nor.push(v);
    for (let i = 0; i < q.attributes.position.count; i++) col.push(c.r, c.g, c.b); q.dispose(); if (!SHARED.has(g)) g.dispose();
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
}
const cyl = (a, b, n = 8, open = false) => new T.CylinderGeometry(a, b, 1, n, 1, open), hoop = (R, r, a = 6, b = 24, arc = 6.2832) => new T.TorusGeometry(R, r, a, b, arc);
const outline = pts => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new T.ShapeGeometry(s); };
const prnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const SO = new T.Object3D();
class Many { // n copies, each placed every frame by fn(object, index, time, fury 0..1)
  constructor(parent, geo, mat, n, fn, still) { this.m = new T.InstancedMesh(geo, mat, n); this.m.frustumCulled = false; this.n = n; this.fn = fn; this.still = still; this.set = false; parent.add(this.m); }
  update(t, k) {
    if (this.still && this.set) return; this.set = true;
    for (let i = 0; i < this.n; i++) { SO.position.set(0, 0, 0); SO.rotation.set(0, 0, 0); SO.scale.set(1, 1, 1); this.fn(SO, i, t, k); SO.updateMatrix(); this.m.setMatrixAt(i, SO.matrix); }
    this.m.instanceMatrix.needsUpdate = true;
  }
}
const around = (o, a, r, y) => { o.position.set(Math.sin(a) * r, y, Math.cos(a) * r); o.rotation.y = a; };

/* Drifting specks, moved entirely by the graphics chip. */
const MOTES = 170, moteMat = new T.ShaderMaterial({
  transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  uniforms: { t: { value: 0 }, c1: { value: new T.Color() }, c2: { value: new T.Color() }, v: { value: new T.Vector3() }, sway: { value: 1 }, swirl: { value: 0 }, size: { value: 1 }, px: { value: 400 }, streak: { value: 0 } },
  vertexShader: `attribute vec4 s; uniform float t,sway,swirl,size,px; uniform vec3 v,c1,c2; varying vec3 c; varying float a;
    void main(){ vec3 p=s.xyz*vec3(40.,11.,40.)+v*t*(.6+.8*s.w); p.xz+=sway*vec2(sin(t*.9+s.w*40.),cos(t*.7+s.x*40.)); p=mod(p,vec3(40.,11.,40.)); float y=p.y; p.xz-=20.; float q=swirl*t*(.5+s.w)+0.; p.xz=mat2(cos(q),-sin(q),sin(q),cos(q))*p.xz;
    vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(20.,size*(.5+s.w)*px/-m.z); c=mix(c1,c2,s.w); a=smoothstep(0.,1.2,y)*smoothstep(11.,8.5,y)*(.55+.45*sin(t*3.+s.x*60.))*smoothstep(1.2,3.,-m.z); }`,
  fragmentShader: `varying vec3 c; varying float a; uniform float streak; void main(){ vec2 q=gl_PointCoord-.5; q.x*=1.+streak*7.; float d=1.-smoothstep(.12,.5,length(q)); gl_FragColor=vec4(c,a*d); }`,
});
const motes = (() => { const g = new T.BufferGeometry(), s = new Float32Array(MOTES * 4); for (let i = 0; i < s.length; i++) s[i] = prnd(i + 1); g.setAttribute('s', new T.BufferAttribute(s, 4)); g.setAttribute('position', new T.BufferAttribute(new Float32Array(MOTES * 3), 3)); const p = new T.Points(g, moteMat); p.frustumCulled = false; return p; })();

/* The seal under the arena, drawn once per boss. */
const sealCan = document.createElement('canvas'); sealCan.width = sealCan.height = 512;
const sealTex = new T.CanvasTexture(sealCan), seal = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: sealTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .3, fog: false }));
seal.position.y = .075; seal.renderOrder = 1;
const softTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
const starTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.translate(32, 32); x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 4); const L = i % 2 ? 31 : 18; x.beginPath(); x.moveTo(-L, 0); x.lineTo(0, 2.6); x.lineTo(L, 0); x.lineTo(0, -2.6); x.fill(); } x.beginPath(); x.arc(0, 0, 6, 0, 7); x.fill(); return new T.CanvasTexture(c); })();
const lightOf = (tex, o) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: o, fog: false })); return s; };
function drawSeal(id) {
  const x = sealCan.getContext('2d'), C = (r, w = 3) => { x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }, L = (...p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
  const spin = (n, f) => { for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * Math.PI * 2); f(i); x.restore(); } };
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 512, 512); x.translate(256, 256); x.strokeStyle = x.fillStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; C(248, 4); C(216, 2);
  spin(28, i => { x.lineWidth = 3; const a = (k) => prnd(i * 9 + k) * 14 - 7; L([a(1), -240], [a(2), -224]); L([a(3), -238], [a(4), -230], [a(5), -224]); }); // a ring of runes
  ({
    orm() { C(150); spin(4, () => { x.strokeRect(-34, -205, 68, 60); L([0, -205], [0, -145]); }); spin(2, () => L([-60, 90], [-60, -30], [-40, -75], [0, -92])); L([0, 92], [0, -92]); },
    brannoch() { for (const r of [40, 72, 108, 148, 190]) C(r, 2 + r / 50); spin(8, () => { x.beginPath(); x.moveTo(-13, -160); x.quadraticCurveTo(-9, -190, 0, -194); x.quadraticCurveTo(9, -190, 13, -160); x.closePath(); x.fill(); }); },
    ysgrim() { spin(6, () => { x.lineWidth = 3; x.beginPath(); for (let k = 0; k <= 30; k++) x.lineTo((k - 15) * 7, -120 + Math.sin(k * .8) * 11); x.stroke(); }); for (const d of [-1, 1]) { x.lineWidth = 6; L([d * 8, 60], [d * 16, 0], [d * 60, -50], [d * 52, -96]); L([d * 32, -20], [d * 74, -20]); L([d * 48, -38], [d * 90, -62]); } },
    vessa() { spin(9, () => { x.lineWidth = 3; x.beginPath(); x.moveTo(0, -36); x.quadraticCurveTo(50, -110, 0, -205); x.quadraticCurveTo(-50, -110, 0, -36); x.stroke(); L([22, -120], [36, -126]); L([-22, -140], [-36, -146]); }); C(34, 5); },
    aun() { spin(12, i => { x.lineWidth = i % 3 ? 4 : 10; L([0, -206], [0, i % 3 ? -184 : -168]); }); spin(60, () => { x.lineWidth = 2; L([0, -208], [0, -200]); }); C(150, 2); C(14, 6); },
    gorrum() { spin(3, () => { x.lineWidth = 5; L([-150, 100], [-60, -40], [-20, 10], [40, -90], [150, 100]); }); C(60, 4); spin(12, () => { x.beginPath(); x.ellipse(0, -186, 7, 17, .5, 0, 7); x.fill(); }); },
    morwen() { spin(8, () => { x.beginPath(); x.ellipse(0, -150, 30, 46, 0, 0, 7); x.lineWidth = 3; x.stroke(); x.beginPath(); x.arc(0, -160, 13, 0, 7); x.fill(); }); x.beginPath(); x.arc(0, 0, 78, .6, 5.7); x.arc(34, 0, 62, 5.3, 1, true); x.fill(); },
    halvard() { spin(8, i => { x.lineWidth = 5; L([0, -200], [0, -40]); L([-16, -70], [16, -70]); }); C(110, 2); spin(8, () => { x.beginPath(); x.arc(0, -110, 9, 0, 7); x.fill(); }); },
    ixil() { spin(12, () => { x.lineWidth = 2; L([0, 0], [0, -214]); }); for (let r = 30; r < 212; r += 30) { x.lineWidth = 2.5; x.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, b = (i + 1) / 12 * 6.2832, m = (a + b) / 2; x.moveTo(Math.sin(a) * r, Math.cos(a) * r); x.quadraticCurveTo(Math.sin(m) * r * .84, Math.cos(m) * r * .84, Math.sin(b) * r, Math.cos(b) * r); } x.stroke(); } },
    dreg() { spin(22, i => { x.lineWidth = 6; x.beginPath(); x.ellipse(0, -182, i % 2 ? 24 : 24, i % 2 ? 13 : 5, 0, 0, 7); x.stroke(); }); spin(4, () => { x.lineWidth = 6; for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(0, -40 - k * 34, k % 2 ? 4 : 10, 19, 0, 0, 7); x.stroke(); } }); },
    king() { C(190); C(120); spin(12, () => { x.lineWidth = 4; L([-26, -120], [0, -190], [26, -120]); }); x.lineWidth = 7; L([-60, 46], [-74, -44], [-32, -4], [0, -72], [32, -4], [74, -44], [60, 46], [-60, 46]); },
    sevrin() { spin(24, i => { x.beginPath(); x.moveTo(-9, -90); x.quadraticCurveTo(i % 2 ? 14 : -14, -140, 0, i % 2 ? -206 : -168); x.quadraticCurveTo(i % 2 ? -2 : 6, -130, 9, -90); x.fill(); }); C(82, 6); spin(11, () => { x.beginPath(); x.arc(0, -52, 7, 0, 7); x.fill(); }); C(20, 9); },
  })[id](); sealTex.needsUpdate = true;
}

/* Shapes */
const G = {
  bell: k => fuse([[cyl(.22, .42, 10), 0xb98a3a, [1, .7, 1], [0, .35, 0]], [cyl(.46, .46, 10), 0xe8c777, [1, .08, 1], [0, 0, 0]], [ORB, 0xe8c777, [.2, .2, .2], [0, .74, 0]], [ORB, 0x3a2a14, [.2, .2, .2], [0, -.08, 0]]]),
  sword: (len, steel = 0xdfe6ee, hilt = 0xb23a48) => fuse([[BOX, steel, [.09, len, .025], [0, -len / 2, 0]], [CONE, steel, [.1, .16, .03], [0, -len - .08, 0], [Math.PI, 0, 0]], [BOX, hilt, [.36, .05, .06], [0, 0, 0]], [BOX, 0x2a1d18, [.05, .24, .05], [0, .13, 0]], [ORB, hilt, [.09, .09, .09], [0, .28, 0]]]),
  flameLight: (a = 0xff6a20, b = 0xffd070) => fuse([[CONE, a, [.5, 1, .5], [0, .5, 0]], [CONE, b, [.26, .62, .26], [0, .32, 0]]]),
  beam: k => fuse([[cyl(.5, .5, 8, true), k]]),
  link: k => fuse([[hoop(.3, .075, 4, 8), k, [.72, 1, 1]]]),
  stag: k => fuse([[outline([[-.9, .95], [-.95, 1.25], [-.4, 1.35], [.35, 1.35], [.6, 1.85], [.55, 2.4], [.35, 2.75], [.7, 2.45], [.72, 1.95], [.8, 2.4], [1.1, 2.7], [.88, 2.3], [.85, 1.95], [1.2, 1.75], [1.15, 1.62], [.85, 1.62], [.62, 1.05], [.95, .55], [1.15, .1], [1.0, .1], [.72, .55], [.35, .88], [-.35, .88], [-.75, .5], [-1.15, .15], [-1.25, .25], [-1, .65]]), k]]),
  leaf: k => fuse([[outline([[0, -.5], [.22, 0], [0, .5], [-.22, 0]]), k]]),
  moth: k => fuse([[outline([[0, 0], [.5, .42], [.62, .12], [.3, -.05], [.42, -.36], [.12, -.3], [0, -.1]]), k, [1, 1, 1]], [outline([[0, 0], [-.5, .42], [-.62, .12], [-.3, -.05], [-.42, -.36], [-.12, -.3], [0, -.1]]), k]]),
  gear: k => fuse([[hoop(1, .1, 4, 24), k], ...Array.from({ length: 12 }, (_, i) => [BOX, k, [.2, .3, .16], [Math.sin(i * .5236) * 1.16, Math.cos(i * .5236) * 1.16, 0], [0, 0, -i * .5236]]), ...[0, 1, 2].map(i => [BOX, k, [.1, 2, .08], [0, 0, 0], [0, 0, i * 1.0472]])]),
  rock: k => fuse([[ORB, k, [1, .8, 1.1]], [ORB, 0x6f9440, [.8, .3, .9], [0, .34, 0]]]),
  arrow: k => fuse([[BOX, 0x7a5a36, [.035, 1.3, .035]], [CONE, k, [.12, .24, .12], [0, .75, 0]], [BOX, 0xeaffd0, [.14, .24, .01], [0, -.55, 0]], [BOX, 0xeaffd0, [.01, .24, .14], [0, -.55, 0]]]),
  spiderling: () => fuse([[ORB, 0x2a2231, [.5, .4, .6]], [ORB, 0xd8475a, [.12, .1, .12], [0, .1, .28]], ...[-1, 1].flatMap(d => [0, 1, 2].map(i => [BOX, 0x453a4d, [.6, .04, .04], [d * .4, .1, (i - 1) * .22], [0, d * (i - 1) * .4, -d * .45]]))]),
};
/* For each boss: motes [colour, colour, velocity, sway, swirl, size, streak], and what stands in the arena / follows the boss. */
const SHOW = {
  orm: { glow: 0xffa040, motes: [0xff7a20, 0xffd890, [0, 1.1, 0], .8, .02, .11, 0],
    arena(g, add) {
      const gate = fuse([[BOX, 0x6e5a44, [3, 17, 3], [-7.6, 8.5, 0]], [BOX, 0x6e5a44, [3, 17, 3], [7.6, 8.5, 0]], [BOX, 0x7d6a4f, [20, 3, 3.6], [0, 18, 0]], [BOX, 0x4a3524, [6, 15.6, .8], [-3.05, 7.8, 0]], [BOX, 0x553d2a, [6, 15.6, .8], [3.05, 7.8, 0]], ...[3, 7.5, 12].map(y => [BOX, 0xd9a441, [12.4, .5, 1], [0, y, 0]]), [hoop(1.2, .16), 0xd9a441, [1, 1, 1], [-1.6, 7.6, -.7]], [hoop(1.2, .16), 0xd9a441, [1, 1, 1], [1.6, 7.6, -.7]], ...[-1, 1].map(d => [CONE, 0xe6d6b4, [1.6, 6, 1.6], [d * 9.6, 21, 0], [0, 0, -d * .6]])]);
      add(gate, SOLID, 2, (o, i) => { around(o, i * Math.PI, 27, 0); }, true);
      const bowl = fuse([[cyl(.12, .2, 6), 0x3a2d22, [1, 2.6, 1], [0, 1.3, 0]], [cyl(.75, .35, 8), 0xd9a441, [1, .5, 1], [0, 2.7, 0]]]); add(bowl, SOLID, 8, (o, i) => around(o, i * .785 + .39, 18.6, 0), true);
      add(G.flameLight(), GLOW, 8, (o, i, t, k) => { around(o, i * .785 + .39, 18.6, 2.85); const f = 1 + .2 * Math.sin(t * 11 + i * 2) + .1 * Math.sin(t * 23 + i); o.scale.set(1.5 + k, (1.9 + 3.4 * k) * f, 1.5 + k); }); },
    ride(add) { const s = fuse([[cyl(.42, .42, 6), 0x9a8462, [1, .09, 1], [0, 0, 0], [Math.PI / 2, 0, 0]], [cyl(.16, .16, 6), 0xffc060, [1, .14, 1], [0, 0, 0], [Math.PI / 2, 0, 0]]]); add(s, SOLID, 6, (o, i, t, k) => { around(o, t * (.6 + k) + i * 1.047, 2.1 + .3 * k, 3.35 + .15 * Math.sin(t * 1.6 + i)); o.scale.setScalar(1.1 + .35 * k); }); } },
  brannoch: { glow: 0xffe2a0, motes: [0xffffff, 0xbfd8ff, [.4, -.9, .2], 1.2, 0, .1, 0],
    arena(g, add) {
      const frame = fuse([[BOX, 0x55607c, [.8, 9.6, .8], [-2.6, 4.8, 0]], [BOX, 0x55607c, [.8, 9.6, .8], [2.6, 4.8, 0]], [BOX, 0x6b7796, [6.4, .9, 1.1], [0, 9.6, 0]]]); add(frame, SOLID, 8, (o, i) => around(o, i * .785, 22, 0), true);
      const b = G.bell(); add(b, SOLID, 8, (o, i, t, k) => { around(o, i * .785, 22, 9.1); o.rotation.z = Math.sin(t * 2.1 + i * .9) * (.12 + .5 * k); const s = 4.6; o.position.y -= Math.cos(o.rotation.z) * s * .78; o.position.x += Math.cos(o.rotation.y) * Math.sin(o.rotation.z) * s * .78; o.position.z -= Math.sin(o.rotation.y) * Math.sin(o.rotation.z) * s * .78; o.scale.setScalar(s); }); },
    ride(add) { add(G.bell(), SOLID, 7, (o, i, t, k) => { around(o, -t * .8 + i * .898, 1.9, 3.1 + .25 * Math.sin(t * 2 + i * 1.7)); o.rotation.z = Math.sin(t * 5 + i) * .5; o.scale.setScalar(.7 + .3 * k); }); add(fuse([[hoop(1, .02, 4, 36), 0xffe2a0]]), GLOW, 3, (o, i, t, k) => { const u = (t * .5 + i / 3) % 1; o.position.y = 3.2; o.rotation.x = Math.PI / 2; o.scale.setScalar(.6 + u * (2.4 + 1.6 * k)); o.scale.z = (1 - u) * 3; }); } },
  ysgrim: { glow: 0x7fffe8, motes: [0x9fe8ff, 0xffffff, [.6, -11, 0], .1, 0, .13, 1],
    arena(g, add) {
      add(G.stag(0x7fe8dc), GLOW, 13, (o, i, t, k) => { const a = -t * (.16 + .2 * k) + i * .4833; around(o, a, 20.5 + (i % 3) * 1.4, Math.abs(Math.sin(t * 4 + i * 1.9)) * .7); o.rotation.y = a + Math.PI; o.rotation.z = Math.sin(t * 4 + i * 1.9) * .12; o.scale.setScalar(1.25 + (i % 4) * .16); });
      const sea = new T.Mesh(new T.CircleGeometry(60, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x3f98a4, transparent: true, opacity: .22, depthWrite: false })); g.add(sea); g.userData.tick = (t, k) => { sea.position.y = .06 + .22 * k + .03 * Math.sin(t * 1.4) * k; sea.material.opacity = .2 + .2 * k; };
      add(fuse([[BOX, 0x54463a, [1.4, .5, 5]], [BOX, 0x54463a, [.2, 4.5, .2], [0, 2.4, 0]], [BOX, 0x8a9a96, [.06, 2.4, 1.8], [0, 3, .9], [0, .3, 0]]]), SOLID, 5, (o, i, t, k) => { around(o, i * 1.2566 + .5, 29, .1 + k * (.5 + .2 * Math.sin(t + i))); o.rotation.z = .3 - .2 * k; o.rotation.y += i; }); },
    ride(add) { add(fuse([[ORB, 0x9ff4ea]]), GLOW, 10, (o, i, t, k) => { around(o, t * 1.1 + i * .628, 2.5 + .3 * Math.sin(t * 2 + i * 2), 1.7 + Math.sin(t * 1.7 + i * 1.3) * .8); o.scale.set(.2 + .16 * k, .3 + .3 * k, .2 + .16 * k); }); add(G.stag(0x7fe8dc), GLOW, 2, (o, i, t, k) => { o.position.set(i ? 2.6 : -2.6, 0, -1.4); o.rotation.y = -Math.PI / 2; o.scale.setScalar(k * 1.2 + .001); }, false, true); } },
  vessa: { glow: 0xa8ff8a, motes: [0xc8ff9a, 0xffa0b0, [1.3, -.7, .5], 1.6, .05, .14, 0],
    arena(g, add) {
      const vine = [[hoop(5, .34, 5, 18, Math.PI), 0x3b4a26]]; for (let i = 1; i < 12; i++) { const a = i * .2618; vine.push([CONE, 0x8fae52, [.4, 1.3, .4], [Math.cos(a) * 5.4, Math.sin(a) * 5.4, 0], [0, 0, a - 1.57 + (i % 2 ? .5 : -.5)]]); } add(fuse(vine), SOLID, 9, (o, i, t, k) => { around(o, i * .698, 21, -.4 + 1.6 * k); o.scale.set(1, .8 + .5 * k + .02 * Math.sin(t + i), 1); });
      const rose = fuse([[ORB, 0xd8304a, [1, .7, 1]], ...[0, 1, 2, 3, 4].map(i => [ORB, 0xf0647a, [.7, .4, .7], [Math.sin(i * 1.257) * .5, -.06, Math.cos(i * 1.257) * .5]])]); add(rose, SOLID, 27, (o, i, t, k) => { const j = i % 3, a = Math.floor(i / 3) * .698; around(o, a, 20.8, 0); const q = .7 + j * .87, s = Math.min(1, Math.max(.35, k * 1.6 - j * .2)); o.position.x += Math.cos(a) * Math.cos(q) * 5; o.position.z -= Math.sin(a) * Math.cos(q) * 5; o.position.y = Math.sin(q) * 5 * (.8 + .5 * k) + 1.4 * k; o.scale.setScalar(s * 1.2); }); },
    ride(add) { add(G.arrow(0xd8ffb0), SOLID, 9, (o, i, t, k) => { const a = (i - 4) * .3; o.position.set(Math.sin(a) * 1.5, 1.9 + Math.cos(a) * 1.2 + .05 * Math.sin(t * 3 + i), -.75); o.rotation.z = -a; o.scale.setScalar(.8 + .4 * k); }, false, true); add(G.leaf(0xff8aa0), GLOW, 14, (o, i, t, k) => { around(o, t * (1.4 + k) + i * .449, 1.5 + (i % 3) * .5, .4 + ((t * .5 + i * .37) % 1) * 2.8); o.rotation.set(t * 2 + i, t + i, i); o.scale.setScalar(.3 + .12 * k); }); } },
  aun: { glow: 0xb8a8ff, motes: [0xd8ccff, 0xffe0a0, [0, .35, 0], .3, -.02, .1, 0], sealSpin: -.05,
    arena(g, add) {
      add(G.gear(0xb89a5c), SOLID, 9, (o, i, t, k) => { around(o, i * .698, 27 + (i % 2) * 5, 7 + (i % 3) * 4.5); o.rotation.z = t * (i % 2 ? .4 : -.3) * (1 - 3.4 * k); o.scale.setScalar(2.6 + (i % 3) * 1.3); });
      const hand = [[BOX, 0xd8c8ff, [.34, .04, 11], [0, 0, 5.5]], [CONE, 0xd8c8ff, [1.1, 1.8, .05], [0, 0, 11.6], [Math.PI / 2, 0, 0]]]; add(fuse(hand), HAZE, 2, (o, i, t, k) => { o.position.y = .1; o.rotation.y = -(i ? t * .9 : t * .09) * (k > .5 ? -2.2 : 1); o.scale.set(i ? 1 : 1.7, 1, i ? 1.08 : .68); });
      add(fuse([[CONE, 0xe5b85c, [2, 2, 2], [0, 1, 0], [Math.PI, 0, 0]], [CONE, 0xe5b85c, [2, 2, 2], [0, -1, 0]], [BOX, 0x6b5a3a, [2.4, .2, 2.4], [0, 2, 0]], [BOX, 0x6b5a3a, [2.4, .2, 2.4], [0, -2, 0]]]), SOLID, 6, (o, i, t) => { around(o, i * 1.047 + .3, 19.4, 3.4 + .4 * Math.sin(t + i)); o.rotation.z = Math.floor(t * .25 + i * .3) * Math.PI + Math.PI * Math.pow(Math.min(1, ((t * .25 + i * .3) % 1) * 5), 2); }); },
    ride(add) { add(fuse([[BOX, 0xffe0a0, [.07, .34, .07]]]), GLOW, 12, (o, i, t, k) => { const a = i * .5236 - Math.floor(t * 2) * .5236 * (k > .5 ? -1 : 1); o.position.set(Math.sin(a) * 1.5, 2.1 + Math.cos(a) * 1.5, -.7); o.rotation.z = -a; o.scale.setScalar(i % 3 ? .9 : 1.6); }, false, true); add(fuse([[hoop(1.72, .025, 4, 40), 0xc8b8ff]]), GLOW, 2, (o, i, t) => { o.position.set(0, 2.1, -.7); o.scale.setScalar(i ? .72 : 1); }, false, true); } },
  gorrum: { glow: 0xffe08a, motes: [0xfff0a0, 0xb8e870, [.5, .3, .2], 1.4, .01, .12, 0],
    arena(g, add) {
      add(G.rock(0x8b8a6c), SOLID, 16, (o, i, t, k) => { around(o, i * .3927 + t * .03 * k, 21 + (i % 3) * 2.5, .5 + (1.2 + (i % 4) * 1.7 + .5 * Math.sin(t * .9 + i)) * (.25 + 1.2 * k)); o.rotation.set(t * .1 * k + i, i * 2, t * .13 * k); o.scale.setScalar(1.6 + prnd(i) * 1.9); });
      add(fuse([[outline([[0, 0], [.9, .34], [1.6, .1], [.8, .14], [0, -.16]]), 0x3a4038], [outline([[0, 0], [-.9, .34], [-1.6, .1], [-.8, .14], [0, -.16]]), 0x3a4038]]), SOLID, 12, (o, i, t, k) => { around(o, -t * .3 + i * .5236, 13 + (i % 4) * 3, 9.5 + (i % 3) * 1.4 + Math.sin(t + i)); o.rotation.x = -1.2; o.scale.set(.6, .6 * Math.sin(t * 9 + i * 2), .6); });
      const spire = fuse([[CONE, 0x5a5a40, [3, 9, 3], [0, 4, 0], [0, 0, .14]], [CONE, 0x6f9440, [2, 5, 2], [1.3, 2, .4], [0, 0, -.3]]]); add(spire, SOLID, 11, (o, i, t, k) => { around(o, i * .571 + .2, 19.6, -9 + 9 * Math.min(1, k * 1.3)); o.rotation.x = .2; }); },
    ride(add) { add(G.rock(0x9c9a78), SOLID, 8, (o, i, t, k) => { around(o, t * (.4 + .7 * k) + i * .785, 2.9 + .3 * (i % 2), 2.2 + (i % 3) * .8 + .2 * Math.sin(t * 2 + i)); o.rotation.set(t + i, t * .7, i); o.scale.setScalar(.3 + .16 * (i % 3) + .2 * k); }); } },
  morwen: { glow: 0xffb8f0, motes: [0xffc8ff, 0xc8b8ff, [0, .5, 0], 1.8, .06, .15, 0],
    arena(g, add) {
      const m = lightOf(softTex, .8); m.material.color.set(0xffe8f4); m.scale.setScalar(74); m.position.set(30, 32, -90); g.add(m); add(fuse([[new T.IcosahedronGeometry(9.5, 2), 0xfff0e4]]), GLOW, 1, (o, i, t, k) => { o.position.set(30, 32, -90); o.scale.setScalar(1 + .3 * k); });
      const lantern = fuse([[BOX, 0xffc878, [.6, .9, .6]], [BOX, 0xffe8b0, [.3, .5, .7]]]); add(lantern, GLOW, 18, (o, i, t, k) => { around(o, i * .349 + t * .015, 18.5 + (i % 3) * 3, 3 + (i % 4) * 1.6 + .5 * Math.sin(t * .8 + i * 1.7) + 3 * k); o.scale.setScalar(.9 + .3 * Math.sin(t * 3 + i * 2) * k); }); },
    ride(add) { add(G.moth(0xe8b8f4), GLOW, 26, (o, i, t, k) => { const r = 1.6 + prnd(i) * 1.7 + .6 * k; around(o, t * (.9 + prnd(i + 40) * .9) * (i % 2 ? 1 : -1) + i, r, 1 + prnd(i + 9) * 2.2 + .35 * Math.sin(t * 2.2 + i * 3)); o.rotation.y += Math.PI / 2; o.rotation.x = -.7; const s = .32 + .2 * prnd(i + 5) + .1 * k; o.scale.set(s * (.35 + .65 * Math.abs(Math.sin(t * 13 + i))), s, s); }); } },
  halvard: { glow: 0xff9a8a, motes: [0xff5a6e, 0xffb0b8, [.9, -.9, .3], 1.7, .03, .15, 0],
    arena(g, add) {
      add(G.sword(3.6), SOLID, 18, (o, i) => { around(o, i * .349 + .1, 18.4 + (i % 2) * .8, 3); o.rotation.set((prnd(i) - .5) * .4, i, (prnd(i + 8) - .5) * .5); o.scale.set(1.8, 1, 1.8); }, true);
      add(fuse([[BOX, 0x2a2a3a, [.16, 10, .16], [0, 5, 0]], [BOX, 0xd9b451, [2.6, .14, .14], [0, 9.6, 0]]]), SOLID, 10, (o, i) => around(o, i * .628, 22.5, 0), true); add(fuse([[outline([[-1.1, 0], [1.1, 0], [1.1, -5], [0, -6.2], [-1.1, -5]]), 0xb23a48], [outline([[-.16, -1], [.16, -1], [.1, -4], [0, -4.4], [-.1, -4]]), 0xf0e0d0, [1, 1, 1], [0, 0, -.03]]]), SOLID, 10, (o, i, t, k) => { around(o, i * .628, 22.4, 9.5); o.rotation.x = Math.sin(t * 1.6 + i) * (.07 + .16 * k); }); },
    ride(add) { add(G.sword(1.15, 0xf4f7fa), SOLID, 8, (o, i, t, k) => { const a = (i - 3.5) * (.3 + .1 * k); o.position.set(Math.sin(a) * 1.25, 2 + Math.cos(a) * .85 + .05 * Math.sin(t * 2.4 + i), -.7); o.rotation.z = Math.PI - a; o.scale.setScalar(.75 + .35 * k); }, false, true); } },
  ixil: { glow: 0xff5a78, motes: [0xe8d8f0, 0xff90a0, [.1, -.25, 0], .7, 0, .09, 0],
    arena(g, add) {
      const p = [], n = 18, V = (a, r) => p.push(Math.sin(a) * r, 15 - r * r * .018, Math.cos(a) * r); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; for (let r = 0; r < 27; r += 9) { V(a, r); V(a, r + 9); } for (let r = 4; r < 28; r += 4) { V(a, r); V(b, r); } }
      const web = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)), new T.LineBasicMaterial({ color: 0xf0e4f4, transparent: true, opacity: .5, fog: false })); g.add(web); g.userData.tick = (t, k) => { web.position.y = Math.sin(t * .8) * .15 - 3.5 * k; web.material.opacity = .4 + .4 * k; };
      add(fuse([[BOX, 0xf0e4f4, [.03, 9, .03], [0, 5, 0]], [BOX, 0x5a4238, [.7, .12, .7], [0, .5, 0]], [BOX, 0x5a4238, [.7, .12, .7], [0, -.5, 0]]]), SOLID, 14, (o, i, t) => { around(o, i * .4488, 17.6 + (i % 2) * 3, 3.4 + (i % 3)); o.rotation.z = Math.sin(t * 1.2 + i) * .06; }); add(fuse([[BOX, 0xffb050, [.52, .86, .52]]]), GLOW, 14, (o, i, t, k) => { around(o, i * .4488, 17.6 + (i % 2) * 3, 3.4 + (i % 3)); o.rotation.z = Math.sin(t * 1.2 + i) * .06; o.scale.setScalar(.85 + .2 * Math.sin(t * 7 + i * 3) + .4 * k); });
      add(G.spiderling(), SOLID, 16, (o, i, t, k) => { const a = i * .3927 + Math.sin(t * .5 + i) * .4 + t * .05 * (i % 2 ? 1 : -1) * (1 + 3 * k); around(o, a, 17.4 + (i % 3) * .9, .35 + .05 * Math.sin(t * 14 + i)); o.rotation.y = a + (i % 2 ? 1.57 : -1.57); o.scale.setScalar(.9 + prnd(i) * .6); }); },
    ride(add) { add(fuse([[BOX, 0xffd8e4, [.025, 1, .025], [0, .5, 0]]]), GLOW, 12, (o, i, t, k) => { const a = i * .5236 + .1 * Math.sin(t + i); o.position.set(0, 1.5, 0); o.rotation.order = 'YXZ'; o.rotation.set(.75 + .25 * Math.sin(i * 4), a, 0); o.scale.set(1 + 2 * k, 17, 1 + 2 * k); }); add(fuse([[ORB, 0xf4ecf0, [.4, .9, .4]]]), SOLID, 6, (o, i, t, k) => { around(o, -t * .5 + i * 1.047, 2.7, 2.7 + .3 * Math.sin(t * 1.5 + i)); o.scale.setScalar(.8 + .3 * k); }); } },
  dreg: { glow: 0xff9a5a, motes: [0xff9040, 0x9fd8cc, [.2, .8, .1], .9, 0, .1, 0],
    arena(g, add) {
      const L = 13; add(G.link(0x8d5a38), SOLID, L * 9, (o, i, t, k) => { const c = i % 9, j = Math.floor(i / 9), a = c * .698 + .2, u = j / L, w = Math.sin(t * (.7 + .8 * k) + c * 1.4) * (.7 + 1.5 * k) * Math.sin(u * Math.PI); around(o, a, 18.5 + u * 9, u * 17); o.position.x += Math.cos(a) * w; o.position.z -= Math.sin(a) * w; o.rotation.set(.45, a + (j % 2 ? 1.57 : 0), 0); o.scale.setScalar(2.4); });
      add(fuse([[ORB, 0x4a5254, [2.6, 2.6, 2.6]], ...[0, 1, 2, 3, 4, 5].map(i => [CONE, 0xb9c2c2, [.5, 1.1, .5], [Math.sin(i * 1.047) * 1.6, Math.cos(i * 1.047) * 1.6, 0], [0, 0, -i * 1.047]])]), SOLID, 9, (o, i, t, k) => { around(o, i * .698 + .2, 18.5, .9 + k * (1.5 + Math.sin(t * 1.4 + i))); o.rotation.x = t * .3 * k; }); },
    ride(add) { add(G.link(0xc07a48), SOLID, 20, (o, i, t, k) => { around(o, t * (1 + 1.6 * k) + i * .31416, 1.75 + .5 * k, 1.9 + .35 * Math.sin(i * .6283 + t * 1.5)); o.rotation.set(i % 2 ? 1.57 : 0, o.rotation.y, 1.57); o.scale.setScalar(.95); }); } },
  king: { glow: 0xb08aff, motes: [0xb890ff, 0xffd880, [0, .7, 0], .9, .05, .12, 0],
    arena(g, add) {
      const crown = [[hoop(5, .5, 4, 24), 0xd9b451, [1, 1, 2.4], [0, 0, 0], [Math.PI / 2, 0, 0]]]; for (let i = 0; i < 8; i++) crown.push([CONE, 0xd9b451, [1.6, i % 2 ? 3 : 4.6, .8], [Math.sin(i * .785) * 5, 2, Math.cos(i * .785) * 5], [0, i * .785, 0]], [ORB, 0x9a5aff, [.8, .8, .8], [Math.sin(i * .785) * 5.4, .1, Math.cos(i * .785) * 5.4]]); add(fuse(crown), SOLID, 1, (o, i, t, k) => { o.position.y = 9.4 - .8 * k + .4 * Math.sin(t * .7); o.rotation.y = t * (.12 + .3 * k); o.scale.setScalar(1 + .25 * k); });
      add(G.sword(5, 0x9a86c9, 0xd9b451), SOLID, 24, (o, i, t, k) => { around(o, i * .2618 - t * (.05 + .12 * k), 19 + (i % 2) * 2.4, 8.2 + (i % 2) * 2 + .5 * Math.sin(t * 1.1 + i)); o.scale.set(3, 1, 3); });
      add(fuse([[BOX, 0x2a2436, [6, 3, 4], [0, 1.5, 0]], [BOX, 0x3a3250, [5, 13, 1], [0, 6.5, 1.8]], ...[-1, 1].map(d => [BOX, 0x3a3250, [.9, 5, 3.6], [d * 2.5, 2.5, 0]]), ...[-2, -1, 0, 1, 2].map(i => [CONE, 0xd9b451, [1, 4 - Math.abs(i), 1], [i, 14, 1.8]])]), SOLID, 1, o => around(o, 0, 23, 0), true); },
    ride(add) { add(G.sword(1.5, 0xb8a0ec, 0xd9b451), GLOW, 9, (o, i, t, k) => { const a = (i - 4) * .34; o.position.set(Math.sin(a) * 1.7, 2.4 + Math.cos(a) * 1.3 + .06 * Math.sin(t * 2 + i), -.9); o.rotation.z = Math.PI - a; o.scale.setScalar(.9 + .3 * k); }, false, true); } },
  sevrin: { glow: 0xff7a40, motes: [0xff5a20, 0xffd070, [.2, 1.7, 0], 1.1, .06, .14, 0],
    arena(g, add) {
      const rays = [[new T.CircleGeometry(9, 32), 0xffd8a0]]; for (let i = 0; i < 18; i++) rays.push([outline([[-1.6, 10], [0, i % 2 ? 30 : 21], [1.6, 10]]), 0xd84a20, [1, 1, 1], [0, 0, 0], [0, 0, i * .349]]); add(fuse(rays), GLOW, 1, (o, i, t, k) => { o.position.set(0, 30, 95); o.rotation.z = t * .05; o.scale.setScalar(.55 + .9 * k + .03 * Math.sin(t * 3)); });
      add(fuse([[ORB, 0xffb050, [.9, .9, .9]], [ORB, 0xfff0c0, [.5, .5, .5]]]), GLOW, 11, (o, i, t, k) => { around(o, i * .5712 + t * .05, 17.6, 2 + .5 * Math.sin(t * 1.3 + i * 1.9) + 2 * k); o.scale.setScalar(1 + .25 * Math.sin(t * 5 + i * 2) + .5 * k); }); // the eleven other embers
      add(G.flameLight(0xd83a18, 0xffa040), GLOW, 30, (o, i, t, k) => { around(o, i * .20944, 19.8 + (i % 2), -.2); const f = .8 + .35 * Math.sin(t * 7 + i * 2.3); o.scale.set(3, (1 + 6.5 * k) * f, 3); }); },
    ride(add) { add(G.flameLight(0xff4a18, 0xffc860), GLOW, 14, (o, i, t, k) => { const d = i % 2 ? 1 : -1, j = Math.floor(i / 2), a = .45 + j * .23; o.position.set(d * .3, 1.95 - j * .1, -.45); o.rotation.set(-.25, 0, -d * (a + .08 * Math.sin(t * 2.2 + j * .4))); const L = (1.3 + (6 - j) * .2) * (.8 + .7 * k) * (1 + .07 * Math.sin(t * 9 + i)); o.scale.set(.55, L, .55); }, false, true); } },
};

/* Living parts shared by all fights */
const stage = { live: [], ride: null, rides: [], k: 0, seal: 0, light: 0, lite: false };
const halo = lightOf(softTex, .5), floorGlow = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .5 }));
const star = lightOf(starTex, 1); star.visible = false; const spark = lightOf(starTex, 1); spark.visible = false;
const beams = new Many(new T.Group(), G.beam(0xffffff), new T.MeshBasicMaterial({ transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide }), 14, (o, i, t, k) => { around(o, i * .4488 + t * .06, 17.4, 0); const h = 30 * k; o.position.y = h / 2; o.scale.set(.5 + .25 * Math.sin(t * 3 + i * 2), Math.max(.001, h), .5); });
const slashes = [0, 1, 2].map(() => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, vertexColors: true, fog: false })); m.visible = false; return { m, t: 1 }; });
const slashGeos = {};
function slashGeo(half) { // a crescent, bright at the outer edge
  const key = half.toFixed(1); if (slashGeos[key]) return slashGeos[key]; const n = 22, p = [], c = [], idx = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = (u - .5) * 2 * Math.min(half, 3.1), w = Math.sin(u * Math.PI); p.push(Math.sin(a), 0, Math.cos(a), Math.sin(a) * (1 - .42 * w), 0, Math.cos(a) * (1 - .42 * w)); c.push(w, w, w, 0, 0, 0); if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(idx); return slashGeos[key] = g;
}
function initShow(scene) { scene.add(motes, seal, halo, floorGlow, star, spark, beams.m); slashes.forEach(s => scene.add(s.m)); }
function dressArena(def, group) {
  stage.live = []; group.userData.tick = null; const S = SHOW[def.id]; S.arena(group, (geo, mat, n, fn, still) => stage.live.push(new Many(group, geo, mat, n, fn, still)));
  drawSeal(def.id); seal.material.color.set(S.glow); seal.scale.setScalar(33);
  const m = S.motes, u = moteMat.uniforms; u.c1.value.set(m[0]); u.c2.value.set(m[1]); u.v.value.set(...m[2]); u.sway.value = m[3]; u.swirl.value = m[4]; u.size.value = m[5]; u.streak.value = m[6];
  moteMat.blending = T.AdditiveBlending;
}
function dressBoss(boss, scene) { // what follows the boss around; `turned` parts stay behind the back
  if (stage.ride) { scene.remove(stage.ride); stage.rides.forEach(r => { r.m.geometry.dispose(); r.m.dispose(); }); }
  stage.ride = new T.Group(); stage.back = new T.Group(); stage.ride.add(stage.back); scene.add(stage.ride); stage.rides = []; stage.k = 0; stage.seal = 0; stage.light = 0;
  const S = SHOW[boss.def.id], big = boss.rig.eye / 2.6; stage.big = Math.max(.75, big);
  S.ride((geo, mat, n, fn, still, turned) => stage.rides.push(new Many(turned ? stage.back : stage.ride, geo, mat, n, fn, still)));
  halo.material.color.set(S.glow); floorGlow.material.color.set(S.glow); star.material.color.set(0xffffff); beams.m.material.color.set(S.glow); star.visible = spark.visible = false; slashes.forEach(s => { s.t = 1; s.m.visible = false; });
}
function slash(b, s, color) { // the swing's reach, drawn in light
  const o = slashes.find(q => q.t >= 1) || slashes[0]; o.t = 0; o.m.geometry = slashGeo(s.half || 3.1); o.m.material.color.set(color); o.m.position.set(b.x, s.low ? .4 : 1.1 + Math.random() * .4, b.z); o.m.rotation.set(0, b.yaw, 0); o.R = (s.rng || s.blast) * 1.02; o.m.visible = true;
}
function sparkAt(x, y, z, size, color) { spark.position.set(x, y, z); spark.material.color.set(color); spark.userData.t = 0; spark.userData.s = size; spark.material.rotation = Math.random() * 6; spark.visible = true; }
let showT = 0;
function stepShow(dt, boss, group, px) {
  showT += dt; const t = showT, alive = boss.st !== 'dead', want = boss.two && alive ? 1 : 0, s = stage; s.k += (want - s.k) * (1 - Math.exp(-dt * 1.7)); if (s.k < .002) s.k = 0;
  const wind = boss.st === 'atk' && boss.t < boss.s.w ? boss.t / boss.s.w : 0; s.light += ((boss.st === 'atk' ? .35 + wind : 0) - s.light) * (1 - Math.exp(-dt * 9)); s.seal *= Math.exp(-dt * 2.6);
  s.flip = !s.flip; s.live.forEach((m, i) => { if (!m.set || (i % 2 === 0) === s.flip || !s.lite) m.update(t, s.k); }); if (group.userData.tick) group.userData.tick(t, s.k);
  s.ride.visible = alive || !boss.gone; s.ride.position.set(boss.x, boss.y, boss.z); const g = s.big * (alive ? 1 : .8); s.ride.scale.setScalar(g); s.back.rotation.y = boss.yaw; s.rides.forEach(m => m.update(t, s.k));
  const S = SHOW[boss.def.id]; seal.rotation.y = t * (S.sealSpin || .04) * (1 + 3 * s.k); seal.material.opacity = Math.min(.62, .15 + .15 * s.k + .08 * s.light + .4 * s.seal + .04 * Math.sin(t * 2)) * (alive ? 1 : .4);
  halo.position.set(boss.x, boss.y + boss.rig.eye * .62, boss.z); halo.scale.setScalar((boss.rig.eye * 1.6 + .3 * Math.sin(t * 3)) * (1 + .3 * s.light + .35 * s.k)); halo.material.opacity = alive ? .24 + .12 * s.k + .14 * s.light : .15;
  floorGlow.position.set(boss.x, .085, boss.z); floorGlow.scale.setScalar(boss.rig.r * 6 + 2 * s.light + 2 * s.k); floorGlow.material.opacity = .3 + .3 * s.light + .2 * s.k;
  halo.visible = !s.lite; beams.m.visible = s.k > .01 && !s.lite; if (beams.m.visible) { beams.m.material.opacity = .1 + .08 * Math.sin(t * 2); beams.update(t, s.k); }
  const near = boss.st === 'atk' && boss.s.w - boss.t < .3 && boss.t < boss.s.w; star.visible = near; if (near) { const u = 1 - (boss.s.w - boss.t) / .3; boss.rig.weapons[0].b.getWorldPosition(star.position); star.scale.setScalar(.4 + 2 * Math.sin(u * Math.PI)); star.material.rotation = t * 3; } // a glint just before each blow
  if (spark.visible) { const u = (spark.userData.t += dt) / .16; spark.visible = u < 1; spark.scale.setScalar(spark.userData.s * (.5 + u)); spark.material.opacity = 1 - u; }
  for (const o of slashes) if (o.t < 1) { o.t += dt / .3; o.m.visible = o.t < 1; o.m.scale.setScalar(o.R * (.8 + .2 * Math.min(1, o.t * 3))); o.m.material.opacity = Math.max(0, .75 * (1 - o.t)); }
  moteMat.uniforms.t.value += dt * (1 + 1.4 * s.k); moteMat.uniforms.px.value = px; motes.geometry.setDrawRange(0, s.lite ? 50 : 100 + Math.round(50 * s.k));
}
