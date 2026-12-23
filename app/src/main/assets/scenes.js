'use strict';
/* Painted lore scenes. Every line: who says it, the words, and which painting is on screen.
   Paintings live in art/, narration and music in audio/. `move` is a slow drift: from and to, as [x%, y%, zoom]. */
const split = t => t.match(/[^.!?]+[.!?]+/g).map(s => s.trim());
const plan = (lines, arts) => lines.map((l, i) => ({ who: l[0], text: l[1], art: arts[i] }));
const TALE_ART = { orm: [0, 0, 0, 1], brannoch: [0, 0, 1], ysgrim: [0, 0, 0, 1], vessa: [0, 1, 1], aun: [0, 0, 1, 1], gorrum: [0, 1, 1, 1], morwen: [0, 0, 1, 1], halvard: [0, 0, 1, 1], ixil: [0, 0, 1, 1, 1], dreg: [0, 0, 1, 1, 1], king: [0, 0, 1, 1], sevrin: [0, 0, 0, 1] };
const SCENES = {
  prologue: plan(PROLOGUE, ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p7']),
  epilogue: plan(EPILOGUE, ['e1', 'e2', 'e3', 'e4', 'e4', 'e3', 'e5']),
  cans: split(CANS.replace(/, and then "what's it to you"/, '')).map(t => ({ who: 'n', text: t, art: 'cans' })),
};
for (const id in LORE) SCENES[id] = split(LORE[id].tale).map((t, i) => ({ who: 'n', text: t, art: id + TALE_ART[id][i] }));
