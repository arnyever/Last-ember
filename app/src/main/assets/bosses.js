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
  bow:    { torso_y: -1.1, lS_x: -1.55, lS_z: .9, lE_x: 0, lH_x: 1.55, rS_x: -1.5, rS_z: -.5, rE_x: -2.0, rL_x: .3, lL_x: -.35, head_y: 1.0 },
  loose:  { torso_y: -1.1, lS_x: -1.55, lS_z: .9, lE_x: 0, lH_x: 1.55, rS_x: -1.0, rS_z: -1.0, rE_x: -.6, rL_x: .3, lL_x: -.35, head_y: 1.0 },
  bowUp:  { torso_x: -.4, torso_y: -.6, lS_x: -2.4, lE_x: 0, lH_x: 1.5, rS_x: -2.2, rE_x: -1.8, rL_x: .3, lL_x: -.35 },
  lowR:   { torso_x: .75, torso_y: -1.2, rS_x: -.9, rS_z: -.7, rE_x: -.1, rH_x: .9, lS_x: -.4, lE_x: -.8, rL_x: .5, lL_x: -1.0, rK_x: .5, lK_x: 1.1, y: -.32 },
  lowL:   { torso_x: .75, torso_y: 1.2, rS_x: -.9, rS_z: .6, rE_x: 0, rH_x: .9, lS_x: .5, lE_x: -.4, rL_x: .5, lL_x: -1.0, rK_x: .5, lK_x: 1.1, y: -.32 },
  guard:  { torso_y: -.5, torso_x: -.05, rS_x: -1.25, rS_z: .5, rE_x: -.9, rH_z: 1.2, lS_x: .5, lS_z: .5, lE_x: -1.3, rL_x: -.35, lL_x: .3, y: -.06 },
  whirl:  { torso_x: .3, rS_x: -1.5, rS_z: -1.1, rE_x: 0, rH_x: 1.5, lS_x: -1.2, lS_z: 1.1, rL_x: .2, lL_x: -.3, y: -.12 },
  float:  { torso_x: .15, rS_x: -.5, rS_z: -.5, rE_x: -.6, lS_x: -.5, lS_z: .5, lE_x: -.6, rL_x: .35, lL_x: .2, rK_x: .7, lK_x: .9 },
  dive:   { hips_x: .9, torso_x: .2, head_x: -.6, rS_x: -2.4, lS_x: -2.4, rL_x: .5, lL_x: .3, rK_x: .3, lK_x: .3, rH_x: .8, lH_x: .8 },
  fists:  { torso_x: -.35, rS_x: -2.9, lS_x: -2.9, rE_x: -.3, lE_x: -.3, rL_x: .3, lL_x: -.3 },
  pound:  { torso_x: .95, rS_x: -1.3, lS_x: -1.3, rE_x: 0, lE_x: 0, rL_x: .5, lL_x: -.8, lK_x: .8, y: -.22 },
  stompA: { torso_x: -.15, lL_x: -1.4, lK_x: 1.1, rS_x: -.6, lS_x: -.6, rS_z: -.6, lS_z: .6 },
  command:{ torso_x: -.1, lS_x: -2.7, lS_z: .3, lE_x: -.2, rS_x: -.4, rS_z: -.4, rE_x: -.4, rL_x: .1, lL_x: -.15 },
  sip:    { torso_x: -.18, head_x: -.45, lS_x: -1.75, lS_z: -.45, lE_x: -1.75, rS_x: -.1, rS_z: -.25, rE_x: -.25, rL_x: .1, lL_x: -.12 },
  bro:    { torso_x: .2, torso_y: .12, head_x: .12, head_y: -.1, lS_x: -.75, lS_z: .12, lE_x: -1.4, rS_x: -.1, rS_z: -.2, rE_x: -.25, rL_x: .05, lL_x: -.12, y: -.04 },
  leapUp: { torso_x: .2, rS_x: -.9, rE_x: -.9, lS_x: -.8, lS_z: .5, lE_x: -.9, rL_x: -1.0, rK_x: 1.4, lL_x: -.4, lK_x: 1.2 },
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
    id: 'orm', name: 'Orm, Gate Warden', hp: 460, speed: 2.3, make: makeWarden, stagger: 12, rest: [.55, 1.15],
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
    id: 'ysgrim', name: 'Ysgrim, Drowned Stag', hp: 410, power: 0.72, speed: 3.6, make: makeBeast, stagger: 13, rest: [.4, .95],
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
    id: 'sevrin', name: 'Sevrin, Last Ember', trail: 0xff9a6a, hp: 610, power: 0.68, speed: 3.4, make: makeSeer, stagger: 14, rest: [.3, .8],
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

/* More strike fields:
   low    the swing passes under a jump        spin   turns the body while active
   every  relaunch bolts/marks while active    beam   a sweeping ray at shin height, jump it
   marks  ground circles that erupt            zone   a lingering patch   hook  a chain that drags you in
   guard  hitting him now triggers `counter`   ground a flying boss lands for this strike
   bolts can carry v (speed), gap, home, y, c (colour), aim */
BOSSES.push(
  {
    id: 'brannoch', name: 'Brannoch, Tongueless Bell', hp: 500, power: 0.9, speed: 2.0, make: makeBell, stagger: 11, rest: [.6, 1.1], trail: 0xffe2a0,
    sky: [0x7fa3c9, 0x34406b], ground: 0x7b8296, stone: 0xa7adbd, fog: 0x8ba6c4, light: 0xfff0cc, props: 'slab',
    moves: [
      { id: 'toll', near: 0, far: 30, wt: 4, s: [
        { w: .95, a: .12, r: .18, p: ['up', 'down'], rng: 3.2, half: .7, dmg: 26, ring: 1, quake: 1 },
        { w: .75, a: .12, r: .9, p: ['up', 'down'], rng: 3.2, half: .7, dmg: 26, ring: 1, quake: 1 }] },
      { id: 'shin', near: 0, far: 5, wt: 3, s: [{ w: .8, a: .18, r: .85, p: ['lowR', 'lowL'], rng: 4, half: 1.7, dmg: 28, go: .8, low: 1 }] },
      { id: 'swing', near: 0, far: 5, wt: 3, s: [
        { w: .75, a: .16, r: .25, p: ['right', 'left'], rng: 3.8, half: 1.4, dmg: 26, go: .9 },
        { w: .7, a: .16, r: .9, p: ['lowR', 'lowL'], rng: 4, half: 1.7, dmg: 28, go: .7, low: 1 }] }],
    phase2: [{ id: 'peal', near: 0, far: 30, wt: 4, s: [
        { w: .9, a: .1, r: .2, p: ['up', 'down'], rng: 3, half: .7, dmg: 24, ring: 1, quake: 1 },
        { w: .62, a: .1, r: .1, p: ['up', 'down'], rng: 3, half: .7, dmg: 24, ring: 1, quake: 1 },
        { w: 1.15, a: .1, r: 1.1, p: ['up', 'down'], rng: 3, half: .7, dmg: 24, ring: 1, quake: 1 }] }],
  },
  {
    id: 'vessa', name: 'Vessa, Hand of Thorns', hp: 360, power: 0.9, speed: 2.6, make: makeArcher, stagger: 8, rest: [.6, 1.1], keep: 8, trail: 0xc8ffd0,
    sky: [0x9cc48a, 0x2f5648], ground: 0x55693f, stone: 0x6f7f57, fog: 0x86ad7d, light: 0xfaffd8, props: 'tree',
    moves: [
      { id: 'shot', near: 2.5, far: 30, wt: 3, s: [{ w: .75, a: .1, r: .45, p: ['bow', 'loose'], bolts: 1, v: 19, lead: 1, dmg: 22, c: 0xeaffd0 }] },
      { id: 'triple', near: 3, far: 30, wt: 3, s: [
        { w: .7, a: .1, r: .3, p: ['bow', 'loose'], bolts: 1, v: 17, lead: .8, dmg: 18, c: 0xeaffd0 }, { w: .5, a: .1, r: .3, p: ['bow', 'loose'], bolts: 1, v: 17, lead: .8, dmg: 18, c: 0xeaffd0 }, { w: .55, a: .1, r: .6, p: ['bow', 'loose'], bolts: 5, gap: .22, v: 14, dmg: 18, c: 0xeaffd0 }] },
      { id: 'rain', near: 4, far: 30, wt: 2, s: [{ w: .8, a: .1, r: .8, p: ['bowUp', 'command'], marks: { how: 'chase', n: 5, gap: .3, r: 1.3, wait: .75 }, dmg: 22 }] },
      { id: 'kick', near: 0, far: 3, wt: 6, s: [
        { w: .5, a: .14, r: .1, p: ['back', 'stab'], rng: 2.4, half: .8, dmg: 16, go: .6 }, { w: .4, a: .3, r: .3, p: ['crouched', 'leapUp'], go: -6 }] }],
    phase2: [{ id: 'thicket', near: 0, far: 30, wt: 4, s: [
        { w: .5, a: .3, r: .1, p: ['crouched', 'leapUp'], go: -6 }, { w: .7, a: .1, r: .25, p: ['bow', 'loose'], bolts: 5, gap: .2, v: 14, dmg: 18, c: 0xeaffd0 },
        { w: .6, a: .1, r: .9, p: ['bowUp', 'command'], marks: { how: 'rain', n: 9, gap: .1, r: 1.3, wait: .85 }, dmg: 22 }] }],
  },
  {
    id: 'aun', name: 'Aun, Who Is Late', hp: 440, power: 0.72, speed: 2.9, make: makeAun, stagger: 12, rest: [.7, 1.2], echo: .85, trail: 0xcfd8ff,
    sky: [0xa694d6, 0x2b2558], ground: 0x6a6390, stone: 0x9188b8, fog: 0x8f82c0, light: 0xf3e9ff, props: 'slab',
    moves: [
      { id: 'pass', near: 0, far: 5, wt: 3, s: [{ w: .7, a: .15, r: 1.1, p: ['right', 'left'], rng: 3.9, half: 1.3, dmg: 24, go: 1 }] },
      { id: 'lance', near: 3, far: 10, wt: 4, s: [{ w: .75, a: .24, r: 1.1, p: ['back', 'stab'], rng: 3.6, half: .5, dmg: 26, go: 5 }] },
      { id: 'fall', near: 0, far: 5, wt: 2, s: [{ w: 1.05, a: .14, r: 1.2, p: ['up', 'down'], rng: 4.2, half: .7, dmg: 32, go: 1.2, quake: 1 }] }],
    phase2: [{ id: 'hours', near: 0, far: 30, wt: 4, s: [
        { w: .4, a: .02, r: .05, p: ['cross', 'open'], blink: 1 }, { w: .7, a: .15, r: 1.15, p: ['right', 'left'], rng: 3.9, half: 1.3, dmg: 24, go: 1 }, { w: .65, a: .22, r: 1.2, p: ['back', 'stab'], rng: 3.6, half: .5, dmg: 26, go: 4 }] }],
  },
  {
    id: 'gorrum', name: 'Gorrum, Kneeling Hill', hp: 650, power: 0.88, speed: 1.7, make: makeGolem, stagger: 13, rest: [.7, 1.3], trail: 0xe8e2c0,
    sky: [0xe0c98a, 0x7a7a5c], ground: 0x8c8a5a, stone: 0x9c9a78, fog: 0xc9bb86, light: 0xfff3c8, props: 'rock',
    moves: [
      { id: 'pound', near: 0, far: 6, wt: 3, s: [{ w: 1.15, a: .15, r: 1.2, p: ['fists', 'pound'], rng: 4.6, half: .8, dmg: 38, go: .6, quake: 1, marks: { how: 'line', n: 5, gap: .12, r: 1.4, wait: .45 } }] },
      { id: 'shove', near: 0, far: 5, wt: 3, s: [{ w: .9, a: .18, r: .95, p: ['right', 'left'], rng: 4.2, half: 1.5, dmg: 30, go: .8 }] },
      { id: 'roots', near: 3, far: 30, wt: 4, s: [{ w: .9, a: .12, r: 1.3, p: ['stompA', 'pound'], quake: 1, dmg: 24, marks: { how: 'chase', n: 5, gap: .38, r: 1.5, wait: .7 } }] },
      { id: 'boulder', near: 5, far: 30, wt: 3, s: [{ w: 1.0, a: .1, r: .9, p: ['fists', 'pound'], bolts: 1, v: 13, lead: .7, size: 1.5, dmg: 34, c: 0x8c8a6a }] }],
    phase2: [{ id: 'wakes', near: 0, far: 30, wt: 4, s: [
        { w: 1.1, a: .14, r: .5, p: ['fists', 'pound'], rng: 4.4, half: .9, dmg: 30, ring: 1, quake: 1 }, { w: .8, a: .12, r: 1.4, p: ['stompA', 'pound'], quake: 1, dmg: 24, marks: { how: 'cage', n: 8, r: 1.4, wait: 1.0 } }] }],
  },
  {
    id: 'morwen', name: 'Morwen, Sleepless Moth', hp: 480, speed: 3.0, make: makeMoth, stagger: 9, rest: [.6, 1.1], hover: 1.75, keep: 4.5, idle: 'float', trail: 0xffe6ff,
    sky: [0xd79ab8, 0x4a2f63], ground: 0x7a5f7c, stone: 0xa58aa6, fog: 0xc08cb0, light: 0xffeaf4, props: 'spike',
    moves: [
      { id: 'dive', near: 0, far: 30, wt: 6, s: [{ w: .85, a: .5, r: 1.5, p: ['sky', 'dive'], rng: 1.9, half: 1.4, dmg: 28, go: 9, ground: 1 }] },
      { id: 'dust', near: 0, far: 30, wt: 3, s: [{ w: .8, a: .1, r: .8, p: ['open', 'cross'], bolts: 3, gap: .7, v: 5.2, home: 1.5, life: 4, dmg: 18, c: 0xf6d6ff }] },
      { id: 'rake', near: 0, far: 5, wt: 3, s: [
        { w: .65, a: .16, r: .2, p: ['open', 'cross'], rng: 3, half: 1.3, dmg: 20, go: 2.4, ground: 1 }, { w: .6, a: .16, r: 1.3, p: ['cross', 'open'], rng: 3, half: 1.3, dmg: 22, go: 1.6, ground: 1 }] }],
    phase2: [{ id: 'lull', near: 0, far: 30, wt: 4, s: [
        { w: .8, a: .1, r: .3, p: ['sky', 'cross'], bolts: 8, gap: .785, v: 5, dmg: 18, c: 0xf6d6ff }, { w: .7, a: .1, r: .2, p: ['sky', 'open'], bolts: 8, gap: .785, turn: .39, v: 5, dmg: 18, c: 0xf6d6ff }, { w: .8, a: .5, r: 1.7, p: ['sky', 'dive'], rng: 1.9, half: 1.4, dmg: 28, go: 9, ground: 1 }] }],
  },
  {
    id: 'halvard', name: 'Halvard, Unfinished Duel', hp: 480, power: 0.85, speed: 3.3, make: makeDuelist, stagger: 12, rest: [.35, .85], trail: 0xffffff,
    sky: [0xf0b7a0, 0x5a6c9a], ground: 0xa99a8c, stone: 0xd2c5b6, fog: 0xe0b4a4, light: 0xfff2e0,
    counter: { id: 'riposte', s: [{ w: .46, a: .16, r: .7, p: ['back', 'stab'], rng: 3.4, half: .6, dmg: 34, go: 2.4 }] },
    moves: [
      { id: 'guard', near: 0, far: 4.5, wt: 5, s: [{ w: .3, a: 1.5, r: .35, p: ['guard', 'guard'], guard: 1 }] },
      { id: 'lunge', near: 2.5, far: 9, wt: 4, s: [{ w: .55, a: .2, r: .8, p: ['back', 'stab'], rng: 3.2, half: .45, dmg: 26, go: 5 }] },
      { id: 'phrase', near: 0, far: 4, wt: 3, s: [
        { w: .5, a: .13, r: .15, p: ['back', 'stab'], rng: 3.1, half: .5, dmg: 18, go: 1.2 }, { w: .56, a: .13, r: .15, p: ['back', 'stab'], rng: 3.1, half: .5, dmg: 18, go: 1.2 }, { w: .85, a: .15, r: .9, p: ['right', 'left'], rng: 3.3, half: 1.3, dmg: 26, go: 1 }] }],
    phase2: [{ id: 'finale', near: 0, far: 12, wt: 4, s: [
        { w: .5, a: .2, r: .25, p: ['back', 'stab'], rng: 3.1, half: .45, dmg: 22, go: 5 }, { w: .55, a: .2, r: .25, p: ['back', 'stab'], rng: 3.1, half: .45, dmg: 22, go: 5 }, { w: .9, a: .2, r: 1.1, p: ['back', 'stab'], rng: 3.1, half: .45, dmg: 30, go: 5 }] }],
  },
  {
    id: 'ixil', name: 'Ixil, Mother of Threads', hp: 600, speed: 3.4, make: makeSpider, stagger: 13, rest: [.4, .9], trail: 0xffffff,
    sky: [0x8d7f8f, 0x2a2233], ground: 0x574d5a, stone: 0x857a86, fog: 0x7d7080, light: 0xf2e4ff, props: 'spike',
    moves: [
      { id: 'pierce', near: 0, far: 4.6, wt: 4, s: [
        { w: .6, a: .15, r: .15, p: ['rearR', 'swipeR'], rng: 3.7, half: 1, dmg: 22, go: 1 }, { w: .56, a: .15, r: .7, p: ['rearL', 'swipeL'], rng: 3.7, half: 1, dmg: 22, go: 1 }] },
      { id: 'web', near: 3, far: 30, wt: 3, s: [{ w: .7, a: .1, r: .5, p: ['rear', 'slam'], zone: { n: 3, r: 2.0, life: 7, slow: .45 }, c: 0xffffff }] },
      { id: 'drop', near: 0, far: 30, wt: 4, s: [{ w: 1.9, a: .15, r: 1.1, p: ['crouch', 'slam'], blast: 3.2, dmg: 34, leap: 1.4, high: 9, quake: 1 }] },
      { id: 'scythe', near: 0, far: 5, wt: 3, s: [{ w: .8, a: .3, r: .8, p: ['crouch', 'slam'], rng: 4.0, half: 3.2, dmg: 26, low: 1, spin: 1 }] }],
    phase2: [{ id: 'brood', near: 0, far: 30, wt: 4, s: [
        { w: .8, a: .1, r: .3, p: ['rear', 'slam'], zone: { n: 4, r: 1.9, life: 7, slow: .45 } }, { w: 1.7, a: .15, r: .15, p: ['crouch', 'slam'], blast: 3.2, dmg: 30, leap: 1.3, high: 9, quake: 1, ring: 1 }, { w: 1.6, a: .15, r: 1.3, p: ['crouch', 'slam'], blast: 3.2, dmg: 30, leap: 1.2, high: 9, quake: 1 }] }],
  },
  {
    id: 'dreg', name: 'Dreg, Willing Prisoner', hp: 540, power: 0.68, speed: 2.4, make: makeChained, stagger: 13, rest: [.5, 1], trail: 0xd8e4e4,
    sky: [0x6f9a94, 0x1f3238], ground: 0x4c5f5e, stone: 0x6f8482, fog: 0x64908b, light: 0xe0fff6, props: 'slab',
    moves: [
      { id: 'reel', near: 4, far: 14, wt: 6, s: [
        { w: .75, a: .5, r: .05, p: ['back', 'stab'], hook: 1, dmg: 12 }, { w: .6, a: .15, r: 1, p: ['up', 'down'], rng: 3.8, half: .8, dmg: 32, go: .8, quake: 1 }] },
      { id: 'whirl', near: 0, far: 7, wt: 4, s: [{ w: .85, a: .9, r: 1.1, p: ['right', 'whirl'], rng: 3.0, half: 3.2, dmg: 28, go: 6.5, spin: 3, low: 1 }] },
      { id: 'flail', near: 0, far: 5, wt: 4, s: [
        { w: .75, a: .16, r: .2, p: ['right', 'left'], rng: 3.9, half: 1.4, dmg: 24, go: .8 }, { w: .6, a: .16, r: .2, p: ['left', 'right'], rng: 3.9, half: 1.4, dmg: 24, go: .8 }, { w: .95, a: .15, r: 1, p: ['up', 'down'], rng: 4, half: .7, dmg: 34, go: 1, quake: 1 }] }],
    phase2: [{ id: 'anchor', near: 0, far: 14, wt: 4, s: [
        { w: .7, a: .5, r: .05, p: ['back', 'stab'], hook: 1, dmg: 12 }, { w: .65, a: .9, r: .2, p: ['right', 'whirl'], rng: 3.0, half: 3.2, dmg: 26, go: 5, spin: 3, low: 1 }, { w: .9, a: .15, r: 1.2, p: ['up', 'down'], rng: 3.8, half: .8, dmg: 32, ring: 1, quake: 1 }] }],
  },
  {
    id: 'king', name: 'The King Unnamed', hp: 580, power: 0.66, speed: 2.5, make: makeKing, stagger: 14, rest: [.4, .9], keep: 5, trail: 0xc9a8ff, orbit: 4,
    sky: [0x8a63b8, 0x140d24], ground: 0x3f3752, stone: 0x6b5f86, fog: 0x6d4f94, light: 0xf0dcff, props: 'slab',
    moves: [
      { id: 'decree', near: 3, far: 30, wt: 4, s: [{ w: .8, a: .1, r: 1.3, p: ['command', 'down'], dmg: 24, marks: { how: 'cage', n: 8, r: 1.35, wait: .95 } }] },
      { id: 'ray', near: 0, far: 30, wt: 3, s: [{ w: 1.0, a: 1.3, r: .8, p: ['right', 'left'], dmg: 26, beam: 1 }] },
      { id: 'blades', near: 4, far: 30, wt: 3, s: [{ w: .8, a: .9, r: .6, p: ['command', 'command'], every: .36, bolts: 1, v: 15, lead: .2, dmg: 16, c: 0xd2b4ff, aim: 1 }] },
      { id: 'verdict', near: 0, far: 6, wt: 4, s: [
        { w: .7, a: .15, r: .2, p: ['right', 'left'], rng: 3.7, half: 1.4, dmg: 24, go: 1.4 }, { w: 1.1, a: .15, r: .9, p: ['up', 'down'], rng: 4, half: .7, dmg: 36, go: 1.4, quake: 1 }] }],
    phase2: [{ id: 'court', near: 0, far: 30, wt: 5, s: [
        { w: .35, a: .02, r: .05, p: ['cross', 'open'], blink: 7 }, { w: .8, a: .1, r: .3, p: ['command', 'down'], dmg: 24, marks: { how: 'chase', n: 6, gap: .32, r: 1.35, wait: .7 } }, { w: 1.6, a: 1.2, r: .3, p: ['right', 'left'], dmg: 26, beam: 1 }, { w: .7, a: 1.2, r: 1.1, p: ['left', 'right'], dmg: 26, beam: -1 }] }],
  });

/* Attacks that only a jump avoids: `must` ignores a roll's invincibility and paints the attack blue.
   They cover the whole arena, so there is no walking out of them either. `floor` strikes everyone standing on the ground.
   With `arms: 2` and `beam: 3.4` a ray comes round three times. `every` with `ring` sends one wave after another.
   Leave at least .9 s between two of them: a jump lasts .79 s. A wave takes time to cross the arena, so put a `floor` before it, not after. */
const JUMPS = {
  orm: {
    moves: [{ id: 'faultline', near: 0, far: 30, wt: 3, s: [{ w: 1.2, a: .14, r: 1.1, p: ['up', 'down'], dmg: 32, ring: 1, quake: 1, must: 1 }] }],
    phase2: [{ id: 'twofaults', near: 0, far: 30, wt: 3, s: [ // the second one is held back
      { w: 1.05, a: .14, r: .2, p: ['up', 'down'], dmg: 30, ring: 1, quake: 1, must: 1 }, { w: 1.5, a: .14, r: 1.1, p: ['up', 'down'], dmg: 32, ring: 1, quake: 1, must: 1 }] }] },
  ysgrim: { moves: [{ id: 'puddles', near: 0, far: 30, wt: 3, s: [ // three bounds, a wave from each landing
    { w: 1.1, a: .14, r: .15, p: ['crouch', 'slam'], dmg: 28, leap: .55, ring: 1, quake: 1, must: 1 }, { w: .95, a: .14, r: .15, p: ['crouch', 'slam'], dmg: 28, leap: .5, ring: 1, quake: 1, must: 1 }, { w: .95, a: .14, r: 1.1, p: ['crouch', 'slam'], dmg: 30, leap: .5, ring: 1, quake: 1, must: 1 }] }] },
  vessa: { moves: [{ id: 'tripvine', near: 0, far: 30, wt: 3, s: [ // a vine whipped low, there and back
    { w: 1, a: .8, r: .1, p: ['lowR', 'lowL'], dmg: 22, beam: 1.3, must: 1 }, { w: .55, a: .8, r: .9, p: ['lowL', 'lowR'], dmg: 22, beam: -1.3, must: 1 }] }] },
  aun: { moves: [{ id: 'clockhands', near: 0, far: 30, wt: 3, s: [{ w: 1.1, a: 2.9, r: 1.2, p: ['sky', 'open'], dmg: 28, beam: 3.4, arms: 2, must: 1 }] }] },
  morwen: { moves: [{ id: 'wingbeats', near: 0, far: 30, wt: 3, s: [{ w: 1.15, a: 2.05, r: 1.4, p: ['sky', 'cross'], dmg: 26, ring: 1, every: .98, ground: 1, must: 1 }] }] },
  ixil: { moves: [{ id: 'plucked', near: 0, far: 30, wt: 3, s: [ // down from the ceiling, then the whole web hums
    { w: 1.9, a: .15, r: .2, p: ['crouch', 'slam'], dmg: 28, leap: 1.4, high: 9, ring: 1, quake: 1, must: 1 }, { w: 1, a: .1, r: 1.1, p: ['rear', 'slam'], dmg: 26, floor: 1, quake: 1, must: 1 }] }] },
  brannoch: { moves: [{ id: 'knell', near: 0, far: 30, wt: 3, s: [
    { w: 1.15, a: .12, r: .3, p: ['up', 'down'], dmg: 30, ring: 1, quake: 1, must: 1 }, { w: .85, a: .12, r: 1, p: ['up', 'down'], dmg: 30, ring: 1, quake: 1, must: 1 }] }],
    phase2: [{ id: 'belfry', near: 0, far: 30, wt: 3, s: [
      { w: 1.5, a: .14, r: .2, p: ['fists', 'pound'], dmg: 30, leap: .9, high: 5, ring: 1, quake: 1, must: 1 }, { w: .9, a: .12, r: 1.1, p: ['up', 'down'], dmg: 28, ring: 1, quake: 1, must: 1 }] }] },
  gorrum: {
    moves: [{ id: 'tremor', near: 0, far: 30, wt: 3, s: [{ w: 1.35, a: .1, r: 1.2, p: ['fists', 'pound'], dmg: 28, floor: 1, quake: 1, must: 1 }] }],
    phase2: [{ id: 'aftershock', near: 0, far: 30, wt: 3, s: [
      { w: 1.3, a: .1, r: .15, p: ['stompA', 'pound'], dmg: 24, floor: 1, quake: 1, must: 1 }, { w: .95, a: .1, r: .15, p: ['stompA', 'pound'], dmg: 24, floor: 1, quake: 1, must: 1 }, { w: 1.2, a: .1, r: 1.3, p: ['fists', 'pound'], dmg: 28, floor: 1, quake: 1, must: 1 }] }] },
  halvard: { moves: [{ id: 'hemline', near: 0, far: 30, wt: 3, s: [{ w: 1, a: .3, r: .95, p: ['lowR', 'lowL'], dmg: 30, ring: 1, spin: 1, must: 1 }] }],
    phase2: [{ id: 'coda', near: 0, far: 30, wt: 3, s: [ // roll, jump, roll
      { w: .6, a: .2, r: .25, p: ['back', 'stab'], rng: 3.1, half: .45, dmg: 22, go: 5 }, { w: .95, a: .3, r: .2, p: ['lowR', 'lowL'], dmg: 28, ring: 1, spin: 1, must: 1 }, { w: .8, a: .2, r: 1, p: ['back', 'stab'], rng: 3.1, half: .45, dmg: 28, go: 5 }] }] },
  dreg: { moves: [{ id: 'skippingrope', near: 0, far: 30, wt: 4, s: [ // his chain goes right round, three times
    { w: 1, a: 1.15, r: .05, p: ['lowR', 'whirl'], dmg: 24, beam: 2.513, spin: 1, must: 1 }, { w: .3, a: 1.05, r: .05, p: ['whirl', 'whirl'], dmg: 24, beam: 2.513, spin: 1, must: 1 }, { w: .3, a: 1.05, r: 1.2, p: ['whirl', 'whirl'], dmg: 24, beam: 2.513, spin: 1, must: 1 }] }],
    phase2: [{ id: 'plumbline', near: 0, far: 14, wt: 4, s: [ // hauled in, then the ground goes
      { w: .75, a: .5, r: .05, p: ['back', 'stab'], hook: 1, dmg: 12 }, { w: 1, a: .1, r: .2, p: ['fists', 'pound'], dmg: 28, floor: 1, quake: 1, must: 1 }, { w: 1, a: .14, r: 1.2, p: ['up', 'down'], dmg: 28, ring: 1, quake: 1, must: 1 }] }] },
  king: { moves: [{ id: 'edict', near: 0, far: 30, wt: 3, s: [
    { w: 1.1, a: 1.1, r: .2, p: ['right', 'left'], dmg: 28, beam: 1.3, must: 1 }, { w: .6, a: 1, r: .9, p: ['left', 'right'], dmg: 28, beam: -1.3, must: 1 }] }],
    phase2: [{ id: 'kneel', near: 0, far: 30, wt: 4, s: [
      { w: .35, a: .02, r: .05, p: ['cross', 'open'], blink: 7 }, { w: 1.1, a: .1, r: .2, p: ['command', 'down'], dmg: 28, floor: 1, quake: 1, must: 1 }, { w: 1, a: 2.9, r: 1, p: ['right', 'left'], dmg: 26, beam: 3.4, arms: 2, must: 1 }] }] },
  sevrin: { moves: [{ id: 'lasttide', near: 0, far: 30, wt: 3, s: [
    { w: 1.1, a: .12, r: .15, p: ['sky', 'down'], dmg: 30, ring: 1, quake: 1, must: 1 }, { w: .8, a: .12, r: .15, p: ['sky', 'down'], dmg: 30, ring: 1, quake: 1, must: 1 }, { w: 1.25, a: .12, r: 1.1, p: ['sky', 'down'], dmg: 30, ring: 1, quake: 1, must: 1 }] }],
    phase2: [{ id: 'firewalk', near: 0, far: 30, wt: 4, s: [
      { w: .35, a: .02, r: .05, p: ['cross', 'open'], blink: 1 }, { w: .95, a: .12, r: .1, p: ['sky', 'down'], dmg: 28, ring: 1, quake: 1, must: 1 }, { w: .35, a: .02, r: .05, p: ['cross', 'open'], blink: 1 }, { w: .95, a: .12, r: .1, p: ['sky', 'down'], dmg: 28, ring: 1, quake: 1, must: 1 }, { w: 1.2, a: .1, r: 1.1, p: ['sky', 'down'], dmg: 30, floor: 1, quake: 1, must: 1 }] }] },
};
for (const b of BOSSES) { const j = JUMPS[b.id]; if (j) { b.moves.push(...j.moves); b.phase2.push(...(j.phase2 || [])); } }
P.crouched = { torso_x: .45, rL_x: -.7, lL_x: .3, rK_x: .9, lK_x: .5, rS_x: .3, lS_x: -.5, y: -.12 };
const ORDER = ['orm', 'brannoch', 'ysgrim', 'vessa', 'aun', 'gorrum', 'morwen', 'halvard', 'ixil', 'dreg', 'king', 'sevrin'];
BOSSES.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
