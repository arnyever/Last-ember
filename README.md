# Last Ember

Twelve boss fights with a permanent lock-on, a timed roll and a jump. Arny, a drunk and very dumb knight, is looking for a party in a world that swore off feeling. Every push to `main` builds an APK and puts it under Releases.

- Tap **Roll** with the stick held: 13 invincible frames, then 8 vulnerable ones (at 30 fps). It fires the moment you press.
- **Attack** any time in a roll: he comes out of the tumble already swinging (`ROLL_SWING` in `game.js`).
- Keep holding **Roll**: he comes out of the roll sprinting. Tap it with the stick centred: a hop back with no invincibility.
- **Jump** clears shockwaves, rays and low sweeps. Attack in the air to plunge.
- **Blue** attacks can only be jumped; rolling through them does not work. Seven bosses have them (`JUMPS` in `bosses.js`).

The game is in `app/src/main/assets`: `game.js` has the tuning numbers at the top, `bosses.js` has the bosses, `lore.js` has every line of dialogue and the voices, `rig.js` has the models. Open `index.html` in a desktop browser to try it (WASD, Space, J attack, K beer, L jump).

- `hard.js`: Hard mode. Arny's size and speeds per difficulty, and three extra attacks per boss. Bosses never stagger there.
- `show.js`: each keeper's arena effects. `film.js`: music and painted scenes. `scenes.js`: which painting goes with which line.
- `audio/` holds music (`m_`) and narration (`v_`) as Opus inside small scripts, because a WebView can load its own scripts but not fetch its own files. `art/` holds the paintings, back and front layers.
- `tools/` has the programs that made them: `songs.py` (all music, written as notes), `pics*.py` and `paint.c` (paintings), `voice.py` (narrator), `pack.py`. Paths in them are from the machine they ran on.

Narrator voice: Kokoro-82M (Apache 2.0). Uses three.js (MIT), Grenze Gotisch and Alegreya Sans (SIL OFL).
