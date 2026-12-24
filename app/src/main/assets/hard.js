'use strict';
/* Hard mode. Arny is a bit smaller, and his stride, roll and sword reach with him, while every boss swing
   covers exactly the ground it always did, so each one is bigger next to him. Bosses never stagger, rest less, and know these extra attacks:
   `moves` from the start, `phase2` after half health. Strike fields are explained in bosses.js. */
const SIZES = {
  normal: { size: 1, run: 4.5, sprint: 6.7, roll: 3.9, hop: 2.1, reach: 1.75, stop: .95, body: .4, rest: 1, back: 4.9, up: 2.35, look: 1.25, shot: 1.05 },
  hard: { size: .8, run: 4.25, sprint: 6.6, roll: 3.55, hop: 1.9, reach: 1.6, stop: .8, body: .34, rest: .75, back: 4.45, up: 2.0, look: 1.3, shot: .95 },
};
const HARD = {
  orm: {
    moves: [
      { id: 'gatecrash', near: 3.6, far: 16, wt: 4, s: [{ w: .8, a: .6, r: .3, p: ['back', 'stab'], rng: 2.3, half: 1.2, dmg: 28, go: 9 }, { w: .7, a: .16, r: .95, p: ['right', 'left'], rng: 3.9, half: 1.5, dmg: 28, go: .9 }] },
      { id: 'reaper', near: 0, far: 5, wt: 4, s: [{ w: .75, a: .18, r: .25, p: ['lowR', 'lowL'], rng: 4.1, half: 1.7, dmg: 26, go: .8, low: 1 }, { w: .75, a: .15, r: 1, p: ['up', 'down'], rng: 4.2, half: .7, dmg: 34, go: 1.2, quake: 1 }] }],
    phase2: [{ id: 'siege', near: 0, far: 30, wt: 4, s: [{ w: 1.15, a: .14, r: .5, p: ['up', 'down'], rng: 3.6, half: .8, dmg: 30, quake: 1, marks: { how: 'star', arms: 5, n: 3, gap: .2, r: 1.35, wait: .6 } }, { w: .9, a: .14, r: 1.1, p: ['up', 'down'], rng: 3.6, half: .8, dmg: 30, ring: 1, quake: 1 }] }],
  },
  brannoch: {
    moves: [
      { id: 'steeple', near: 3, far: 14, wt: 4, s: [{ w: 1.15, a: .14, r: .3, p: ['fists', 'pound'], blast: 3.4, dmg: 30, leap: .6, high: 2.2, ring: 1, quake: 1 }, { w: .75, a: .18, r: .95, p: ['lowR', 'lowL'], rng: 4, half: 1.7, dmg: 26, go: .7, low: 1 }] },
      { id: 'ripple', near: 0, far: 30, wt: 3, s: [{ w: 1.0, a: 1.85, r: 1, p: ['up', 'down'], ring: 1, quake: 1, every: .9, dmg: 24 }] }],
    phase2: [{ id: 'dirge', near: 0, far: 30, wt: 4, s: [{ w: .9, a: .1, r: .9, p: ['command', 'down'], dmg: 22, marks: { how: 'spiral', n: 14, gap: .09, r: 1.3, wait: .9 } }, { w: .8, a: .8, r: 1.1, p: ['right', 'whirl'], rng: 3.2, half: 3.2, dmg: 28, go: 6, spin: 2, low: 1 }] }],
  },
  ysgrim: {
    moves: [
      { id: 'stampede', near: 4, far: 30, wt: 5, s: [{ w: .8, a: .58, r: .4, p: ['crouch', 'run'], rng: 2, half: 1.2, dmg: 28, go: 10 }, { w: .75, a: .58, r: .4, p: ['crouch', 'run'], rng: 2, half: 1.2, dmg: 28, go: 10 }, { w: .75, a: .58, r: 1, p: ['crouch', 'run'], rng: 2, half: 1.2, dmg: 28, go: 10 }] },
      { id: 'gore', near: 0, far: 4.6, wt: 4, s: [{ w: .6, a: .15, r: .25, p: ['crouch', 'rear'], rng: 3.6, half: .9, dmg: 26, go: 1.6 }, { w: .65, a: .3, r: .85, p: ['crouch', 'slam'], rng: 3.8, half: 3.2, dmg: 26, low: 1, spin: 1 }] }],
    phase2: [{ id: 'flood', near: 0, far: 30, wt: 4, s: [{ w: .9, a: .1, r: .3, p: ['rear', 'slam'], bolts: 8, gap: .785, v: 8, size: .75, dmg: 22, c: 0x9ff4ea }, { w: .7, a: .1, r: .2, p: ['rear', 'slam'], bolts: 8, gap: .785, turn: .39, v: 8, size: .75, dmg: 22, c: 0x9ff4ea }, { w: 1.1, a: .14, r: 1, p: ['crouch', 'slam'], blast: 3.2, dmg: 30, leap: .55, quake: 1, ring: 1 }] }],
  },
  vessa: {
    moves: [
      { id: 'hail', near: 3, far: 30, wt: 4, s: [{ w: .75, a: .1, r: .35, p: ['bow', 'loose'], bolts: 7, gap: .17, v: 13.6, dmg: 18, c: 0xeaffd0 }, { w: .65, a: .1, r: .6, p: ['bow', 'loose'], bolts: 1, v: 20, lead: 1, dmg: 22, c: 0xeaffd0 }] },
      { id: 'briarstep', near: 0, far: 4, wt: 5, s: [{ w: .55, a: .16, r: .1, p: ['lowR', 'lowL'], rng: 2.9, half: 1.7, dmg: 18, low: 1 }, { w: .3, a: .3, r: .05, p: ['crouched', 'leapUp'], go: -6 }, { w: .55, a: .1, r: .7, p: ['bow', 'loose'], bolts: 3, gap: .3, v: 15, dmg: 18, c: 0xeaffd0 }] }],
    phase2: [{ id: 'bramble', near: 0, far: 30, wt: 4, s: [{ w: .8, a: .1, r: .5, p: ['bowUp', 'command'], dmg: 20, marks: { how: 'star', arms: 6, n: 3, gap: .22, r: 1.25, wait: .7 } }, { w: .7, a: .1, r: 1, p: ['bow', 'loose'], bolts: 4, gap: .6, v: 6.5, home: 1.7, life: 3.6, dmg: 18, c: 0xff9ab0 }] }],
  },
  aun: {
    moves: [
      { id: 'pendulum', near: 0, far: 5, wt: 4, s: [{ w: .75, a: .18, r: 1.15, p: ['lowR', 'lowL'], rng: 4, half: 1.7, dmg: 24, go: .8, low: 1 }, { w: .75, a: .15, r: 1.15, p: ['up', 'down'], rng: 4.2, half: .7, dmg: 30, go: 1.2, quake: 1 }] },
      { id: 'skip', near: 3, far: 30, wt: 4, s: [{ w: .35, a: .02, r: .05, p: ['cross', 'open'], blink: 4.5 }, { w: .7, a: .24, r: 1.15, p: ['back', 'stab'], rng: 3.6, half: .5, dmg: 26, go: 4.5 }] }],
    phase2: [{ id: 'midnight', near: 0, far: 30, wt: 4, s: [{ w: 1, a: .1, r: .5, p: ['sky', 'open'], bolts: 10, gap: .628, v: 7.5, dmg: 20, c: 0xffe0a0 }, { w: .9, a: .14, r: 1.2, p: ['up', 'down'], rng: 4.2, half: .8, dmg: 30, go: 1, quake: 1, ring: 1 }] }],
  },
  gorrum: {
    moves: [
      { id: 'avalanche', near: 4, far: 30, wt: 4, s: [{ w: 1, a: .1, r: .35, p: ['fists', 'pound'], bolts: 1, v: 12, lead: .5, size: 1.5, dmg: 28, c: 0x8c8a6a }, { w: .6, a: .1, r: .35, p: ['fists', 'pound'], bolts: 1, v: 12, lead: .5, size: 1.5, dmg: 28, c: 0x8c8a6a }, { w: .6, a: .1, r: 1.1, p: ['fists', 'pound'], bolts: 3, gap: .4, v: 11, size: 1.4, dmg: 28, c: 0x8c8a6a }] },
      { id: 'quarry', near: 0, far: 6, wt: 4, s: [{ w: .95, a: .12, r: .3, p: ['stompA', 'pound'], blast: 3.4, dmg: 28, ring: 1, quake: 1 }, { w: .85, a: .2, r: 1, p: ['lowR', 'lowL'], rng: 4.5, half: 1.7, dmg: 30, go: .6, low: 1 }] }],
    phase2: [{ id: 'landslide', near: 0, far: 30, wt: 4, s: [{ w: 1.7, a: .15, r: .4, p: ['stompA', 'pound'], blast: 4, dmg: 36, leap: 1.2, high: 7, quake: 1, ring: 1 }, { w: .95, a: .12, r: 1.4, p: ['fists', 'pound'], quake: 1, dmg: 24, marks: { how: 'star', arms: 6, n: 3, gap: .2, r: 1.45, wait: .65 } }] }],
  },
  morwen: {
    moves: [
      { id: 'pinwheel', near: 0, far: 30, wt: 3, s: [{ w: .8, a: 1.6, r: .8, p: ['sky', 'open'], every: .2, bolts: 2, gap: 3.1416, twist: 1.5, v: 6, life: 3.2, dmg: 16, c: 0xf6d6ff }] },
      { id: 'swoop', near: 0, far: 30, wt: 5, s: [{ w: .8, a: .45, r: .35, p: ['sky', 'dive'], rng: 1.9, half: 1.4, dmg: 24, go: 8.5, ground: 1 }, { w: .75, a: .45, r: 1.5, p: ['sky', 'dive'], rng: 1.9, half: 1.4, dmg: 24, go: 8.5, ground: 1 }] }],
    phase2: [{ id: 'eclipse', near: 0, far: 30, wt: 4, s: [{ w: .9, a: .1, r: .4, p: ['sky', 'open'], dmg: 20, marks: { how: 'spiral', n: 14, gap: .1, r: 1.3, wait: .9 } }, { w: .8, a: .1, r: .5, p: ['open', 'cross'], bolts: 5, gap: .6, v: 5, home: 1.5, life: 3.6, dmg: 16, c: 0xf6d6ff }, { w: .8, a: .5, r: 1.6, p: ['sky', 'dive'], rng: 1.9, half: 1.4, dmg: 26, go: 9, ground: 1 }] }],
  },
  halvard: {
    moves: [
      { id: 'feint', near: 0, far: 9, wt: 4, s: [{ w: 1.15, a: .2, r: .25, p: ['back', 'stab'], rng: 3.2, half: .45, dmg: 28, go: 5.5 }, { w: .6, a: .16, r: .85, p: ['lowR', 'lowL'], rng: 3.4, half: 1.7, dmg: 24, go: .9, low: 1 }] },
      { id: 'flurry', near: 0, far: 5, wt: 3, s: [{ w: .55, a: .13, r: .15, p: ['back', 'stab'], rng: 3.1, half: .5, dmg: 16, go: 1.4 }, { w: .58, a: .13, r: .15, p: ['back', 'stab'], rng: 3.1, half: .5, dmg: 16, go: 1.4 }, { w: .58, a: .13, r: .15, p: ['back', 'stab'], rng: 3.1, half: .5, dmg: 16, go: 1.4 }, { w: .58, a: .13, r: .15, p: ['right', 'left'], rng: 3.3, half: 1.3, dmg: 18, go: 1 }, { w: .85, a: .15, r: 1, p: ['up', 'down'], rng: 3.5, half: .7, dmg: 28, go: 1.4 }] }],
    phase2: [{ id: 'arsenal', near: 0, far: 30, wt: 4, s: [{ w: .8, a: .1, r: .9, p: ['command', 'guard'], dmg: 22, marks: { how: 'rain', n: 10, gap: .11, r: 1.25, wait: .85 } }, { w: .4, a: .02, r: .05, p: ['cross', 'open'], blink: 4.5 }, { w: .65, a: .2, r: .95, p: ['back', 'stab'], rng: 3.1, half: .45, dmg: 28, go: 5 }] }],
  },
  ixil: {
    moves: [
      { id: 'spit', near: 3, far: 30, wt: 4, s: [{ w: .7, a: .1, r: .3, p: ['rear', 'slam'], zone: { n: 2, r: 1.9, life: 6, slow: .5 } }, { w: .6, a: .1, r: .7, p: ['rear', 'slam'], bolts: 5, gap: .28, v: 10, dmg: 18, c: 0xffc0cc }] },
      { id: 'skitter', near: 3, far: 16, wt: 4, s: [{ w: .75, a: .55, r: .3, p: ['crouch', 'run'], rng: 2.1, half: 1.3, dmg: 26, go: 9 }, { w: .7, a: .3, r: .9, p: ['crouch', 'slam'], rng: 4, half: 3.2, dmg: 26, low: 1, spin: 1 }] }],
    phase2: [{ id: 'nest', near: 0, far: 30, wt: 4, s: [{ w: .9, a: .1, r: .4, p: ['rear', 'slam'], dmg: 20, quake: 1, marks: { how: 'star', arms: 7, n: 3, gap: .2, r: 1.25, wait: .7 } }, { w: 1.6, a: .15, r: 1.2, p: ['crouch', 'slam'], blast: 3.2, dmg: 30, leap: 1.2, high: 9, quake: 1, ring: 1 }] }],
  },
  dreg: {
    moves: [
      { id: 'keelhaul', near: 4, far: 14, wt: 5, s: [{ w: .75, a: .5, r: .05, p: ['back', 'stab'], hook: 1, dmg: 10 }, { w: .65, a: .18, r: .3, p: ['lowR', 'lowL'], rng: 3.9, half: 1.7, dmg: 24, low: 1 }, { w: .7, a: .15, r: 1, p: ['up', 'down'], rng: 3.9, half: .8, dmg: 32, go: 1, quake: 1 }] },
      { id: 'ballast', near: 3, far: 14, wt: 4, s: [{ w: 1.35, a: .15, r: 1.1, p: ['fists', 'pound'], blast: 3.4, dmg: 32, leap: .9, high: 5, quake: 1, ring: 1 }] }],
    phase2: [{ id: 'gallows', near: 0, far: 30, wt: 4, s: [{ w: .9, a: .1, r: .9, p: ['command', 'down'], dmg: 22, marks: { how: 'spiral', n: 14, gap: .1, r: 1.35, wait: .85 } }, { w: .7, a: .5, r: .05, p: ['back', 'stab'], hook: 1, dmg: 10 }, { w: .65, a: .9, r: 1.1, p: ['right', 'whirl'], rng: 3, half: 3.2, dmg: 26, go: 5, spin: 3, low: 1 }] }],
  },
  king: {
    moves: [
      { id: 'guillotine', near: 0, far: 30, wt: 4, s: [{ w: .9, a: .1, r: .5, p: ['command', 'down'], dmg: 22, marks: { how: 'star', arms: 6, n: 3, gap: .2, r: 1.3, wait: .7 } }, { w: .8, a: .16, r: .9, p: ['right', 'left'], rng: 3.8, half: 1.4, dmg: 26, go: 2 }] },
      { id: 'audience', near: 2, far: 30, wt: 4, s: [{ w: .35, a: .02, r: .05, p: ['cross', 'open'], blink: 1 }, { w: .7, a: .16, r: .25, p: ['lowR', 'lowL'], rng: 3.8, half: 1.7, dmg: 24, go: 1, low: 1 }, { w: .7, a: .15, r: .95, p: ['up', 'down'], rng: 4, half: .7, dmg: 32, go: 1.4, quake: 1 }] }],
    phase2: [{ id: 'twinrays', near: 0, far: 30, wt: 5, s: [{ w: 1.15, a: 1.7, r: .4, p: ['right', 'left'], dmg: 24, beam: 1.3, arms: 2 }, { w: .9, a: .1, r: 1.1, p: ['command', 'down'], dmg: 22, marks: { how: 'cage', n: 8, r: 1.35, wait: .95 } }] }],
  },
  sevrin: {
    moves: [
      { id: 'wheel', near: 3, far: 30, wt: 3, s: [{ w: .85, a: 1.5, r: .7, p: ['sky', 'open'], every: .24, bolts: 3, gap: 2.0944, twist: 1.3, v: 7, life: 3, dmg: 18 }] },
      { id: 'comet', near: 3, far: 16, wt: 4, s: [{ w: 1.3, a: .14, r: .35, p: ['sky', 'down'], blast: 3.2, dmg: 28, leap: .85, high: 6, ring: 1, quake: 1 }, { w: .7, a: .26, r: .85, p: ['back', 'stab'], rng: 2.6, half: .6, dmg: 26, go: 6 }] }],
    phase2: [{ id: 'sunfall', near: 0, far: 30, wt: 4, s: [{ w: .95, a: .1, r: .5, p: ['sky', 'down'], dmg: 22, quake: 1, marks: { how: 'star', arms: 7, n: 3, gap: .2, r: 1.3, wait: .7 } }, { w: .4, a: .02, r: .05, p: ['cross', 'open'], blink: 1 }, { w: .65, a: .16, r: .2, p: ['open', 'cross'], rng: 3.2, half: 1.3, dmg: 24, go: 1.6 }, { w: .4, a: .02, r: .05, p: ['cross', 'open'], blink: 1 }, { w: .7, a: .14, r: 1, p: ['up', 'down'], rng: 3.4, half: .7, dmg: 28, go: 1.6 }] }],
  },
};
