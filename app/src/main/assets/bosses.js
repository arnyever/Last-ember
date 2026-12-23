'use strict';
// Poses. Arms hang at 0; rS_x -1.57 = arm straight ahead, about -2.9 = overhead.
const P = {
  idle:   { torso_x: .08, torso_y: -.25, rS_x: -.35, rS_z: -.18, rE_x: -.7, lS_x: -.25, lS_z: .2, lE_x: -.9, rL_x: .18, lL_x: -.28, rK_x: .2, lK_x: .25, y: -.05 },
  up:     { torso_x: -.28, torso_y: -.3, rS_x: -2.9, rE_x: -.5, lS_x: -2.4, lS_z: -.3, lE_x: -.8, rL_x: .4, lL_x: -.45, lK_x: .4, rH_x: -.5 },
  down:   { torso_x: .75, torso_y: .1, rS_x: -1.0, rE_x: -.1, lS_x: -.9, lS_z: -.3, lE_x: -.3, rL_x: .55, lL_x: -.8, lK_x: .8, y: -.2, rH_x: .5 },
  right:  { torso_y: -1.15, torso_x: .1, rS_x: -1.4, rS_z: -.9, rE_x: -.3, lS_x: -.7, lE_x: -1.2, rL_x: .45, lL_x: -.4, lK_x: .35, y: -.08 },
  left:   { torso_y: 1.15, torso_x: .22, rS_x: -1.5, rS_z: .5, rE_x: -.2, lS_x: .4, lS_z: .5, lE_x: -.4, rL_x: -.45, lL_x: .4, rK_x: .4, y: -.1 },
  back:   { torso_y: -.9, torso_x: .1, rS_x: .7, rE_x: -1.7, lS_x: -1.4, lE_x: -.2, rL_x: .6, lL_x: -.6, lK_x: .6, y: -.14 },
  stab:   { torso_y: .55, torso_x: .4, rS_x: -1.6, rE_x: 0, lS_x: .6, lE_x: -.5, rL_x: .7, lL_x: -.95, lK_x: .8, y: -.2 },
  cross:  { torso_x: .2, rS_x: -1.5, rS_z: 1.0, rE_x: -.6, lS_x: -1.5, lS_z: -1.0, lE_x: -.6, rL_x: .3, lL_x: -.4, y: -.1 },
  open:   { torso_x: -.15, rS_x: -1.3, rS_z: -1.2, lS_x: -1.3, lS_z: 1.2, rL_x: -.3, lL_x: .35 },
  sky:    { torso_x: -.25, rS_x: -2.8, rS_z: -.35, lS_x: -2.8, lS_z: .35, rL_x: .15, lL_x: -.2, y: .12, head_x: -.3 },
  tuck:   { torso_x: 1.0, head_x: .6, rS_x: -1.3, rE_x: -1.3, lS_x: -1.3, lE_x: -1.5, rL_x: -1.7, lL_x: -1.6, rK_x: 2.0, lK_x: 2.0, y: -.42 },
  drink:  { torso_x: -.12, head_x: -.4, lS_x: -2.0, lS_z: -.3, lE_x: -1.6, rS_x: -.1, rE_x: -.4, rL_x: .1, lL_x: -.15 },
  hurt:   { torso_x: -.5, head_x: -.3, rS_x: .4, rS_z: -.6, lS_x: .3, lS_z: .7, rL_x: -.4, lL_x: .3, y: -.12 },
  kneel:  { torso_x: .65, head_x: .4, rS_x: -.5, rE_x: -.5, lS_x: -.3, lE_x: -.6, rL_x: .1, rK_x: 1.5, lL_x: -1.4, lK_x: 1.5, y: -.42 },
  dead:   { hips_x: 1.45, torso_x: .1, rS_x: -2.4, lS_x: -2.0, rL_x: .1, lL_x: -.05, y: -.78 },
};
const Q = { // four-legged
  idle:  { torso_x: .02, head_x: .12, jaw_x: .1, rL_x: .1, lL_x: -.1, rK_x: .1, lK_x: .15, rS_x: -.05, lS_x: .1 },
  rearR: { torso_x: -.35, torso_y: -.45, head_x: .2, rS_x: -2.0, rS_z: -.5, rE_x: -.5, lS_x: .2, jaw_x: .5, y: .05 },
  swipeR:{ torso_x: .15, torso_y: .6, head_x: .1, rS_x: -1.1, rS_z: .7, rE_x: -.1, lS_x: .3, jaw_x: .2, y: -.15 },
  rearL: { torso_x: -.35, torso_y: .45, head_x: .2, lS_x: -2.0, lS_z: .5, lE_x: -.5, rS_x: .2, jaw_x: .5, y: .05 },
  swipeL:{ torso_x: .15, torso_y: -.6, head_x: .1, lS_x: -1.1, lS_z: -.7, lE_x: -.1, rS_x: .3, jaw_x: .2, y: -.15 },
  crouch:{ torso_x: .3, head_x: .25, rS_x: -.6, lS_x: -.6, rE_x: .9, lE_x: .9, rL_x: -.5, lL_x: -.5, rK_x: .9, lK_x: .9, y: -.4 },
  leap:  { hips_x: -.4, rS_x: -1.5, lS_x: -1.5, rL_x: .9, lL_x: .9, head_x: .3, jaw_x: .6 },
  slam:  { torso_x: .35, head_x: .1, rS_x: -.8, lS_x: -.8, rE_x: .4, lE_x: .4, rL_x: -.3, lL_x: -.3, y: -.35, jaw_x: .3 },
  run:   { torso_x: .1, head_x: .55, rS_x: -.9, lS_x: -.5, rL_x: .8, lL_x: .5, y: -.1 },
  rear:  { hips_x: -.75, torso_x: -.2, head_x: -.3, rS_x: -1.2, lS_x: -1.4, rE_x: -.6, lE_x: -.6, rL_x: .7, lL_x: .7, jaw_x: .7, y: .25 },
  kneel: { torso_x: .35, head_x: .6, rS_x: -.9, lS_x: -.9, rE_x: 1.6, lE_x: 1.6, y: -.5 },
  dead:  { hips_z: 1.4, head_x: .5, rS_x: -.4, lS_x: -.8, rL_x: .4, lL_x: .1, y: -.8 },
};

/* A strike:  w wind-up, a active, r recovery (seconds); p [wind pose, hit pose];
   rng/half = reach and half-angle of the swing; go = lunge distance during the active part;
   blast = circle around the boss; ring = expanding shockwave (jump-free: roll through it);
   leap = jumps onto the player; bolts = n flames; blink = vanish and reappear behind. */
const BOSSES = [
  {
    name: 'Orm, Gate Warden', hp: 370, speed: 2.3, make: makeWarden, stagger: 12, rest: [.55, 1.15],
    sky: [0xd98a4e, 0x6b4a5e], ground: 0x8a7256, stone: 0xa08a6c, fog: 0xc58358, light: 0xffd9a0,
    moves: [
      { id: 'sweep', near: 0, far: 4.6, wt: 3, s: [
        { w: .75, a: .16, r: .75, p: ['right', 'left'], rng: 3.9, half: 1.5, dmg: 30, go: .9 }] },
      { id: 'double', near: 0, far: 4.6, wt: 3, s: [
        { w: .7, a: .16, r: .22, p: ['right', 'left'], rng: 3.9, half: 1.4, dmg: 28, go: .9 },
        { w: .5, a: .15, r: .95, p: ['up', 'down'], rng: 4.1, half: .6, dmg: 34, go: 1.1 }] },
      { id: 'delayed', near: 0, far: 5, wt: 2, s: [
        { w: 1.35, a: .15, r: 1.05, p: ['up', 'down'], rng: 4.3, half: .7, dmg: 38, go: 1.3, quake: 1 }] },
      { id: 'thrust', near: 3.4, far: 9, wt: 4, s: [
        { w: .8, a: .24, r: .9, p: ['back', 'stab'], rng: 3.5, half: .5, dmg: 30, go: 4.6 }] },
    ],
    phase2: [{ id: 'quake', near: 0, far: 8, wt: 3, s: [
        { w: 1.15, a: .14, r: 1.1, p: ['up', 'down'], rng: 3.6, half: .8, dmg: 32, ring: 1, quake: 1 }] }],
  },
  {
    name: 'Ysgrim, Drowned Stag', hp: 360, speed: 3.6, make: makeBeast, stagger: 13, rest: [.4, .95],
    sky: [0x8fb9b6, 0x31505e], ground: 0x4f6b66, stone: 0x6d8783, fog: 0x7aa4a3, light: 0xe4fff6,
    moves: [
      { id: 'claws', near: 0, far: 4.4, wt: 4, s: [
        { w: .58, a: .15, r: .16, p: ['rearR', 'swipeR'], rng: 3.6, half: 1.1, dmg: 22, go: 1.2 },
        { w: .54, a: .15, r: .85, p: ['rearL', 'swipeL'], rng: 3.6, half: 1.1, dmg: 24, go: 1.2 }] },
      { id: 'three', near: 0, far: 4.4, wt: 2, s: [
        { w: .55, a: .15, r: .12, p: ['rearR', 'swipeR'], rng: 3.6, half: 1.1, dmg: 20, go: 1.2 },
        { w: .56, a: .15, r: .2, p: ['rearL', 'swipeL'], rng: 3.6, half: 1.1, dmg: 20, go: 1.2 },
        { w: .85, a: .15, r: 1, p: ['rear', 'slam'], rng: 3.8, half: 1.2, dmg: 32, go: .8, quake: 1 }] },
      { id: 'charge', near: 5, far: 30, wt: 5, s: [
        { w: .85, a: .62, r: .85, p: ['crouch', 'run'], rng: 2.0, half: 1.2, dmg: 32, go: 10.5 }] },
      { id: 'pounce', near: 3.2, far: 11, wt: 4, s: [
        { w: 1.0, a: .14, r: .9, p: ['crouch', 'slam'], blast: 3.1, dmg: 32, leap: .5, quake: 1 }] },
    ],
    phase2: [{ id: 'stomp', near: 0, far: 9, wt: 4, s: [
        { w: .9, a: .12, r: .15, p: ['rear', 'slam'], rng: 3, half: 1, dmg: 26, ring: 1, quake: 1 },
        { w: .75, a: .12, r: 1, p: ['rear', 'slam'], rng: 3, half: 1, dmg: 26, ring: 1, quake: 1 }] }],
  },
  {
    name: 'Sevrin, Last Ember', hp: 420, speed: 3.4, make: makeSeer, stagger: 14, rest: [.3, .8],
    sky: [0xc2434a, 0x2c1230], ground: 0x5c3a42, stone: 0x7d5058, fog: 0x8f3a44, light: 0xffc9b0,
    moves: [
      { id: 'dance', near: 0, far: 4, wt: 4, s: [
        { w: .55, a: .14, r: .1, p: ['right', 'left'], rng: 3.1, half: 1.3, dmg: 18, go: 1.1 },
        { w: .58, a: .14, r: .12, p: ['open', 'cross'], rng: 3.1, half: 1.2, dmg: 18, go: 1.1 },
        { w: .7, a: .14, r: .85, p: ['up', 'down'], rng: 3.3, half: .7, dmg: 28, go: 1.6 }] },
      { id: 'cross', near: 0, far: 5.5, wt: 3, s: [
        { w: .66, a: .18, r: .85, p: ['open', 'cross'], rng: 3.0, half: 1.4, dmg: 25, go: 2.6 }] },
      { id: 'bolts', near: 4.2, far: 30, wt: 4, s: [
        { w: .7, a: .1, r: .28, p: ['back', 'stab'], bolts: 1, dmg: 20 },
        { w: .32, a: .1, r: .28, p: ['right', 'left'], bolts: 1, dmg: 20 },
        { w: .45, a: .1, r: .7, p: ['open', 'cross'], bolts: 3, dmg: 20 }] },
      { id: 'dart', near: 4, far: 12, wt: 4, s: [
        { w: .7, a: .26, r: .75, p: ['back', 'stab'], rng: 2.6, half: .6, dmg: 28, go: 6.5 }] },
    ],
    phase2: [
      { id: 'blink', near: 0, far: 30, wt: 4, s: [
        { w: .3, a: .02, r: .05, p: ['cross', 'open'], blink: 1 },
        { w: .62, a: .16, r: .16, p: ['open', 'cross'], rng: 3.2, half: 1.3, dmg: 26, go: 1.6 },
        { w: .56, a: .14, r: .95, p: ['up', 'down'], rng: 3.4, half: .7, dmg: 28, go: 1.6 }] },
      { id: 'nova', near: 0, far: 12, wt: 3, s: [
        { w: 1.2, a: .12, r: .1, p: ['sky', 'down'], blast: 3.0, dmg: 30, ring: 1, quake: 1 },
        { w: .7, a: .12, r: 1.1, p: ['sky', 'down'], blast: 3.0, dmg: 24, ring: 1, quake: 1 }] }],
  },
];
