# Next session

## In progress (2026-12-09, later): the shop plan (Daniel's design)
- **Step 1 done, v 2026-12-09g:** shop "Looks & mounts" (looks.js). Looks and mounts are SEPARATE, bought once with mastery points (wallet = earned − price of `progress.owned`, like `look:wizard`, `mount:horse`). Fresh start: nobody owns anything. Prices: Ninja 15, Farmer 50, Wizard 125, Archer 200, tractor 150, horse 300. A player's look is sent as one word like `wizard+horse` (rules.js `findLook`, `lookWithMount`). The shop opens from home and the waiting room (server message `look`, between games only). Big race picture + small CTF figure in the corner.
- **Step 2 done, v 2026-12-09h:** home screen = ▶ Play (no words) + masculine/feminine (אֲנִי רוֹצֶה / רוֹצָה) + small square tiles (Private room, Looks & mounts, Log in / Decks, Usage). Sideways: Play left, tiles right. Account links small at the bottom (`account-links`). The shop opens on the Mounts tab. Usage screen and the room-code box now have Hebrew too. Not yet tidied: the waiting room.
- **ON HOLD (Daniel): mount powers.** New idea instead (not started): in the race's waiting phase, a scroll bar of VEHICLES to pick from, some free and some bought ahead with points; a late joiner gets the default sled. Each vehicle differs in 2–3 measurable stats (acceleration, top speed, off-road). Also: buy ANIMAL companions (only for show). Maybe daily goals for retention. Old power notes, if ever needed: horse = off-road barely slows, lower top speed; tractor = barely bumped, slower downhill, faster uphill; CTF horse = bushes slow less, berries help less; CTF tractor = pushing, faster in the open, slower in bushes/rivers.
- **v 2026-12-09i (race):** penguin drag carries the sled over bridge walls, glides along the ground (no jumps, no bumps, no sled bumping), the penguin flies straight (no weaving round trees: it jittered on other screens). No banana, no anona; orange lasts 3 s (`orangeTime`). Mango/rimon/pigeon hit = SPLAT: juice/seeds/feathers on screen + a question (closable: false); meanwhile the sled follows the path by itself at 60% (`splatSpeed`). Code: race-game.js `startSplat`, `drawSplat`, `splatted`. (Banana/anona code is still there but never handed out.)
- **v 2026-12-09j (CTF):** bots carrying a flag looped in the river beside the logs next to it (x≈1990 and ≈610, above the bottom bridges): a log's 3 circles reached into the water. Now a log counts as one thing (`group`), the bot never picks a wet way round, it drops its bridge route once it is in the water, and keeps its wading side. Stalls in a 5-game test 25 → ~1. ~1/4 of CTF bots ride a tractor, ~1/4 a horse (`ctfBotLook`).
- **v 2026-12-09k (questions):** a masculine/feminine pair that only differs in the vowel before a last ה (רוֹצֶה/רוֹצָה, שׁוֹתֶה/שׁוֹתָה, יָפֶה/יָפָה) is never offered together (quiz.js `tooAlike`; 20 words had one). Other look-alikes (בַּבַּיִת/בְּבַיִת) stay.
- **v 2026-12-09l (race):** penguin drag a third as far (`penguinDrag`/`penguinPull`), out and back UP the mountain, never onto another stretch of path (race-server.js `raceDragWay` tries several angles); the dragged sled roams free (no snap back to the path). Splat while off the path hops you onto it. A dropped rimon blows up after 4 s (`rimonLife`).
- **v 2026-12-09m (levels):** three reading levels BEFORE Nouns (`basics: true` in words.js): 1 = see a letter, find the same one (all 22 + 5 finals); 2 = letter name in English ("Hey") → the letter; 3 = vowels: a short word's sound ("shalom") → the Hebrew spelled that way (wrong answers = same letters, other vowels). Levels 2–3 have no Chet, Chaf or Tzadi. Nouns is now level 4, everything shifted by 3 (ids unchanged, so saved levels are fine). No B part for basics or Nouns; checkpoints say "levels 4–N". Auto starts everyone at Nouns and never places into the basics, EXCEPT someone who still fails Nouns after the retry → level 1 (letters); from there it climbs normally. Each basic level has its own question line (`ask`). A letter question is read in the Hebrew voice (`promptHe`).
- **v 2026-12-09n (vehicles):** the race waiting room has a sideways strip of vehicles (looks.js `renderVehicleStrip`, index.html `.vehicle-picker`). MOUNTS in rules.js are now the vehicles, each with `start` / `top` / `snow` 1–5 (`VEHICLE_EFFECT` turns them into ×speed-up, ×top speed, ×deep-snow slowdown; `rideEffects(look)`): Sled 3/3/3, Snow tube 5/2/2 and Bobsled 2/5/2 are FREE (guests too); Tractor 150 = 2/3/5, Horse 300 = 4/3/4. Applied on the phone (race-game.js: path, roaming, shortcut rides, `deepSnowSpeed`) and for bots (race-server.js; bots ride all five). Someone who joins after Start rides the plain sled that race (`p.lateLook` brings their pick back next race). Tube and bobsled are race-only (in CTF: on foot; `ctf: true` on tractor/horse). New 3D models: race-3d.js `buildTube`, `buildBobsled`. Shop tab renamed "Rides", cards show the stat bars. Bot test: no vehicle wins every time (finish gaps of a few seconds out of ~6 min).
- **Next:** companion animals (Daniel's idea). Maybe more vehicles to buy (a snowmobile?).
- **Later (Daniel asked):** expand the Auto levels: more levels, topics and vocabulary for intermediate learners.
- Headless screenshots don't show the flat 2D layer over the 3D race (a test-tool quirk): check drawings by pixel or on a plain canvas.

## Where we stopped (2026-12-09)
- Live version: **v 2026-12-09f** (https://lev-31065.github.io/battle-of-the-golan/). All of today's versions are headless-tested; details of each are at the top of STATE.md.
- Today, Mt Hermon Racing:
  - **12-09a:** smooth turning past the limit; the back-to-path button shows only when really off the path; a gate gift replaces what you hold; skipping a gate is allowed when far off the path (close = bounced in front of it).
  - **12-09b:** new **pigeon** (flies to 1st place, spin-out) and **eagle** (carries you ahead) gifts; gifts by place; **slipstream**; slower spin recovery; bigger rimon blast.
  - **12-09c:** the penguin drags away from paths further down; penguins/pigeons claim sleds in launch order (1st already claimed by a penguin or being dragged → next one goes for 2nd, etc.); eagles only for 6th/7th; fewer pigeons; 15 gates (3 at the end instead of 5).
  - **12-09f:** a mango spins you 2.2 s (`mangoSpinTime`); a rimon spins EVERY sled in the blast.
- Today, looks (both games):
  - **12-09d:** looks are Just me, Ninja 25, Farmer 100 (rides a tractor), Wizard 250 (two birds circle him), Archer 400 (rides a horse; the cloak's back is round, no fishy point). Cool kid, Cowboy, King removed. The picker shows the 3D race look.
  - **12-09e:** the normal player follows the masculine/feminine choice: masculine = kippah (race: + tallit scarf + tzitzit), feminine = wool hat in the race, nothing in CTF. No Kippah card.
  - **12-09f:** tractor wheels on axles; the horse gallops (leg speed follows speed, rider bounces) and tucks its legs in jumps; ~1/4 of race bots ride a tractor, ~1/4 a horse.
- Daniel tried the tractor and the horse (12-09e) and loved them and "all of the animals".
- Test rig: `.../claude/s/853560325200/scratchpad/rig` (may be gone after a reboot). `t-common.js` must override `raceEasy = () => false` and `steerInput`; `shot.sh` takes screenshots; `t-big.js` / `t-big2.js` draw the look pictures large.

## Next steps
1. Daniel tests 12-09f: the horse at different speeds and over a ramp, the tractor axles, the mango spin length (2.2 s: too long/short?), rimons hitting everyone nearby.
2. Ask Daniel: should Capture the Flag bots ride tractors and horses too? (They are hexagons, so it would be a hexagon on a tractor/horse.)
3. Still untested by Daniel from 12-09c: penguin drag direction near zigzags/hairpins, two penguins in a row going for 1st then 2nd, the new gate spacing.
4. Older open items: easy-mode shortcuts for little kids, the orange gift, an app icon, the log-in card after every game or once per visit.

## Where we stopped (2026-12-08)
- Live version then: v 2026-12-08f.
- **12-08f:** a sled being dragged by a penguin (and 0.8 s after) goes through trees, rocks and boulders; the penguin weaves round trees and rocks.
- **12-08e:** the penguin always goes for whoever is in first place right now.
- **12-08d:** turning further has no wait and no jerk; a penguin drags the LEADER much further (3.5 s); after a penguin drag there is no "back to the path" button: ride back yourself.
- **12-08c:** while anyone carries a flag, CTF bots only shop if they have no weapons.
- **12-08b:** deep snow off the path: 70% for 5 s, then 85%. Capture the Flag bots answer 1.6× slower and shop at quiet moments (flag just home, a teammate already chasing or fighting).
- **12-08a (Mt Hermon Racing, details at the top of STATE.md):** the sled and view can now turn past about 25 degrees (hold the arrow); the rimon flies faster; the mango flies further and a quick turn dodges it; new **penguin** gift slides after the sled in front and drags it off the path.

## Before that (2026-11-18)
- This session (details at the top of STATE.md):
  - **18a:** the shop no longer buys the item under the finger that opened it; new prices; you can buy several spears; hurt bots go eat berries; the Auto level reset; race bots take shortcuts.
  - **18b:** every outfit has a blue and a red version. The Bandit is now a hooded **Archer** (cloak, hood, bow, quiver; no round body).
  - **18c:** the shop is smaller on phones held sideways (4 small cards per row, no long descriptions).
- Daniel said the race bots are good for now.

## Next steps
0. Daniel tests 12-08d: does turning past the limit feel smooth now? Is the penguin on the leader too harsh (`penguinFirst…`)? Is riding back after a penguin OK, or do players get lost?
0. Daniel tests 12-08b: deep snow (5 s slow, then faster), CTF bots slower to answer, and their shopping (do they now shop at sensible times, or too often?).
0. Daniel tests 12-08a in the race: turning past the old limit (does it feel free now, or too loose?), the rimon speed, dodging a mango, and the penguin (how often it comes: `giftsBehind.penguin` 0.2; how far it drags: `penguinPull`, `penguinDrag`).
1. Daniel tests 18c on his phone (check the version under Privacy): the shop tap, prices, buying 2 spears, the smaller shop, bots healing, and the new outfits in Capture the Flag.
2. Ask Daniel:
   - Do the team outfits and the Archer look right? Should other outfits become whole figures like the Archer?
   - Should the race outfits change too? (The race has no teams; the Archer still looks like the old bandit on the sled.)
   - The "My look" picker shows the blue version only. Is that OK?
   - The old shop bug (right answer closes the popup, no item): has it happened again?
3. Still open from before: easy-mode shortcuts for little kids, the orange gift, outfit prices, an app icon, the log-in card after every game or once per visit.

## Reminders for Claude
- End every reply with a short "Next steps". Upload every tested change without asking.
- Never upload the `supabase` folder (Daniel's local `usage.sql` has his email in it). Never write his email into a project file.
- Before editing, compare the project folder with the repo clone (`diff -rq --strip-trailing-cr -x .git -x supabase`): VS Code once saved an old open copy over a new file. The folder path has spaces: copy files by name, not through `xargs`.
- GitHub sometimes refuses the connection for a few minutes ("SSL/TLS connection failed"). Carry on and retry later.
- Test rig: `run.sh` + `edge.ps1` in the 2026-12-08 scratchpad (`.../claude/s/575382331589/scratchpad`; old scratchpads get cleared, so copy them out if they are gone: rebuild from STATE.md notes). Start Edge through PowerShell Start-Process: from Git Bash it prints nothing. It now reads multi-line results (`perl -0777`). `run-repo.sh` runs the same test on the repo clone (the live version), for before/after comparisons. Test scripts: `t-ctfbots.js` (bot games + berry counts), `t-shop2.js` (shop tap, spears, prices), `t-reset.js` (Auto reset), `t-looks.js` / `t-zoom.js` (outfit pictures), older: `t-bots.js` (race).
  - Number tests: `requestAnimationFrame = () => 0`. Screenshots: freeze with `update = () => {}; serverUpdate = () => {}` and `setInterval(render, 50)`; call `showScreen(null)`.
  - Setting MY player's spot: set both `server.players.me` and `myPlayer()`.
  - `node` isn't installed: no node one-liners for reading results.
- Scripted edits with perl: NEVER use `|` as the `s|…|…|` delimiter when the pattern has `||` in it. Use `s{…}{…}` or the Edit tool. Read/write with `:raw`; files use plain LF. Use the Edit tool for anything with Hebrew.
- In PowerShell, don't name a helper `R` or `rd`. Scripts need `-ExecutionPolicy Bypass`.
- Popups that open over a screen need z-index 40 (add their id to the rule in style.css).
