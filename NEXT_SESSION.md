# Next session

## Where we stopped (2026-12-10, end of day)
- Live version: **v 2026-12-10g** (https://lev-31065.github.io/battle-of-the-golan/). Today's versions a → g are summed up at the top of STATE.md.
- Built today: skis, snowboard, snowmobile; softer rock stop; gate fixes (splat at a gate, gray wrong lanes, word card recap); arrows/skid buttons swapped; pets (Daniel: "Pets are good"); vehicle stat symbols; app icon; 7 new intermediate levels (24–30, 30 levels now) + checkpoint ✅6; tidier waiting room.
- Nothing from today has been tried on a phone by Daniel yet, except that he approved the pets idea.

## Later the same evening (v 2026-12-10h, i)
- h: easy-mode penguin drags the sled BACK up the path; 1 mastery point per right answer (`pointsBy` counts per phone in progress.js; old points kept as "old").
- i: **the farm is the home screen** (`farm.js`): 3D barn, pen, owned pets walking (everyone has the dog), owned vehicles parked empty (`makeSled(..., {empty:true})`). ☰ menu holds the old home screen. Log in / ✅ chip top right, ⭐ points top middle. Guests tapping Buy get the log-in card.
- Daniel decided: keep the log-in card after every game. Game will mostly be Mt Hermon Racing; CTF just needs to keep working.
- j: shop doors on the farm (🐾 Animals / 🛷 Vehicles), stats spelled out, animal `eat`/`make` in PETS (Daniel: rates are good), dog free; gender + 🔒 Private room on the pick-a-game screen.
- k: farm step 2 DONE: `progress.farm` = { food kg, at, waiting, used }; farmTick works out eating/points since `at`; ⭐ bubbles, tap to collect; new farms start with 3 kg (`FARM.startFood`). `farmAddFood(kg)` is ready for step 3.
- ⚠️ Daniel edits rules.js in VS Code: an editor save once put GAME_VERSION back to an old value. Check it before each upload.
- 2026-12-12a: corn stalks (step 3 DONE: right first try → 🌽 ahead, 0.5 kg; `CORN` in race-game.js); ⏳ on the farm chips until `account.checked`; up to 3 animals (`progress.pets`, look word `~dog,fox,parrot`, `MAX_PETS`, `PET_SLOTS` in race-3d.js); animal-only shop pictures (`race3dPetPicture`); 2 bars per animal (`petStats`); no CTF picture in the shop; ✕ on every popup (`CORNER_X` in game.js); 🛞 = top speed; gate boards keep their words once passed (the "?" bug).
- Gotcha: a 3D thing whose rotation gets NaN silently disappears (the corn's id was a string). Headless screenshots of the race show an old frame: copy the game3d canvas into a 2D canvas right after `render()`.
- **Farm plan, remaining:** (2, 3 done) 🌾 food store in kg; animals eat it and make ⭐ points only while fed; tap an animal to collect its points. Vehicles don't eat. (3) Food comes from answering questions: a right answer on the FIRST try makes a grass/corn stalk appear just ahead in the race; drive over it to collect food. (4) Log-in nudges for guests on the farm.

## Next steps (from the morning)
1. Daniel tries on his phone: the new vehicles (leaning, rock hits), gray gate answers + word card, the new button spots, the waiting room layout, the app icon (delete the old home-screen shortcut and add it again), and a level from 24–30.
2. A Hebrew teacher should check levels 24–30 (end of words.js and levels-b.js): nikud and the tricky wrong answers.
3. Still on the list: **daily goals** (e.g. "learn 10 words today" for bonus points), and the log-in card once per visit instead of after every game.
4. Older open items: easy-mode shortcuts for little kids. Maybe more Auto content later (more topics/vocabulary).

## Notes
- Mount powers are ON HOLD (the vehicle stats replaced that idea).
- Banana/anona code still exists but is never handed out.
- Headless screenshots don't show the flat 2D layer over the 3D race: check those drawings by pixel or on a plain canvas.
- Headless Edge at a small window (e.g. 400 wide) cuts the right edge of panels in screenshots; that's the test window, not the game.
- Headless Edge can't make windows under ~500 px: to make small images, screenshot at 512 and shrink with PowerShell System.Drawing.

## Reminders for Claude
- End every reply with a short "Next steps". Upload every tested change without asking.
- Never upload the `supabase` folder (Daniel's local `usage.sql` has his email in it). Never write his email into a project file.
- Before copying, compare the project folder with the repo clone (`diff -rq --strip-trailing-cr -x .git -x supabase`); also check "Only in ." for NEW files (copy and `git add` them by name). The folder isn't a git repo: clone Lev-31065/battle-of-the-golan into the scratchpad, copy files in by name, commit, push.
- Version bump: `GAME_VERSION` in rules.js + every `?v=` in index.html (26).
- No `node` and no `python` on this computer. Scripted edits: perl (use `s{…}{…}`, never `|` as delimiter with `||` in the pattern; braces in a replacement break `s{}{}`). Use the Edit tool for anything with Hebrew, and for anything with `{` `}` in the replacement. After a big Hebrew edit, grep for the replacement character (U+FFFD) to catch typos.
- Test rig (rebuild if the scratchpad is gone): `run.sh <src> <test.js>` copies the game, adds the test script, runs headless Edge through `edge.ps1` (PowerShell Start-Process) and prints `<pre id="out">`; `shot.sh` takes screenshots (SIZE=W,H, BUDGET ms). `t-common.js`: `startRace()`, `step(dt)`, `raceEasy = () => false`, `steerInput = () => window.STEER`. Number tests: `requestAnimationFrame = () => 0`. A race test must call `useDeck(...)` itself to pick the words.
- GitHub sometimes refuses the connection for a few minutes ("SSL/TLS connection failed"). Retry later.
- In PowerShell, don't name a helper `R` or `rd`. Popups over a screen need z-index 40.
