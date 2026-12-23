# Last Ember

Twelve boss fights with a permanent lock-on, a timed roll and a jump. Arny, a very dumb knight, is looking for a party in a world that swore off feeling. Every push to `main` builds an APK and puts it under Releases.

- Tap **Roll** with the stick held: 13 invincible frames, then 8 vulnerable ones (at 30 fps). It fires when you let go.
- Hold **Roll**: sprint. Tap it with the stick centred: a hop back with no invincibility.
- **Jump** clears shockwaves, rays and low sweeps. Attack in the air to plunge.
- Stamina can go into debt. At zero you cannot roll, jump, attack or sprint until it recovers.

The game is in `app/src/main/assets`: `game.js` has the tuning numbers at the top, `bosses.js` has the bosses, `lore.js` has every line of dialogue and the voices, `rig.js` has the models. Open `index.html` in a desktop browser to try it (WASD, Space, J attack, K beer, L jump).

Uses three.js (MIT), Grenze Gotisch and Alegreya Sans (SIL OFL).
