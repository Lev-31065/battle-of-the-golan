# State

## Latest (2026-12-10h → 2026-12-13p, live v 2026-12-13p)
- **13p: rimon + hit questions.** A THROWN rimon flies straight over the map (`raceThrownRimon` in race-server.js: `wx`/`wz` + `fx`/`fz`, `worldToTrack` gives its y/x each tick; `speed` + new `vx` in the snapshot so phones move it between messages), the way the sled is really moving (the phone sends `heading` with "use": `moveHeading`, or `roamHeading` off the path; a bot: path heading + steer). `RACE.rimonSpeed` 5000 → 8000; it lands, waits `rimonFuse` (1 s), then explodes; a sled touching it while it is under `rimonTouchHigh` (350) sets it off at once. Corner buttons (`.mute-button`: sound, voice, leave, full screen) now z-index 25, above question popups (20). `RACE.splatSpeed` 0.6 → 0.35 (slower while a hit question is up).
- **13o: skis + flags.** Skis: each ski (with its boot) is its own piece round its binding (`buildOneSki`, `SKI_AT`, `u.skis`); the rider's body sits on `u.bodyPivot` (round its middle). poseSled: `u.twistNow` (smoothed carve, 0 in the air) turns the skis `SKI_TWIST.feet` (0.45) further into the bend and the body `SKI_TWIST.body` (0.25) back, so the body turns less than the feet. Flags: the look now ends in "@" + course (looks.js `myLook`; `findLook` drops it; race-server's late-joiner regex keeps it); `makeFlagPicture(course)` (Israel / Spain / Germany), one picture per course in `w3.flagPictures`; no tag (bots, parked vehicles) = my own course. The flat 2D drawing flies my own course's flag.
- **13n: easier start.** Spanish: 2 number levels first (`basics: true`: 0–20, 21–100, digit → word) and 7 word-only levels (animals, food, home/school, people/body, clothes/colors, action words, describing words; no B part) before ¡Hola!; Auto starts at the animals. Those words were taken out of the later levels (no repeats). `noB: true` (words.js) = a level with no B part and a plain number; esLevel sets it when a level has no b list. Hebrew: `level-numbers` (counting forms 0–20, tens, 100, 1,000; wrong answers 3 / 13 / 30) right after Nouns, noB. Spanish now 2,186 A + 410 B; Hebrew 584 A.
- **13m: the Spanish course (step 2 + full content).** `levels-es.js` (loads after levels-b.js, before words.js): 30 levels, 1,895 A + 410 B, written in a compact text format (`english = right | wrong | wrong # hint || feminine | wrong`, read by `esLines`; `esLevel({ id, english, spanish, words, b })` adds "level-" to the id). `CHECKPOINTS_ES` after levels 5, 10, 15, 20, 25, 30. words.js: `LEVELS_HE` = the Hebrew list; `SPANISH_LEVELS` picks `LEVELS_ES`, `LEVEL_B_ES` (via `COURSE_B`) and `CHECKPOINTS_ES`; B and checkpoint names in Spanish; `TOPIC_DECKS` emptied (no teacher decks in Spanish). progress.js: `AUTO_SLOT` ("auto" = Hebrew/German, "autoEs" = Spanish, merged like auto); `progressSummary` counts only this course's words. course.js: `ANSWER_LANG` / `ANSWER_RTL` (quiz buttons, word card, gate answers in race-draw.js + race-3d.js), `VOICE_CODES` (es-MX → es-US → es-419 → es; speech.js `pickVoice`, `speakText`, `hebrewLine`), Spanish bot names (race + CTF) and public animal names. `drawGateFeedback` now in the course's languages. Word keys stay `english|answer`, so Spanish and Hebrew progress never mix. The German course still plays the Hebrew levels (ANSWER_LANG "he").
- **13l:** no hayloft window (the ⭐ board is 12.4 × 5.2 in its place), bin 15.6 × 4.1 × 5.3 (board 13.6 × 3.6 at z -7.32; clearances: grass |x+6|>9.5 / |z+10|>4.4, animals 11 / 6), brighter paint (#ffd93d, #fffbea) and a slight glow (emissiveMap, 0.4).
- **13k:** private room screen (`#play`): `#private-title` (hidden for class games), join area first, then "or make a new room" and `#create-button` (white with a green border while Join shows; the big green button for class games).
- **13j:** the ⭐ points and 🌾 kg are painted on 3D wooden boards (canvas textures: `FARM_SIGNS`, `farmMakeSigns`, `farmPaintSign`, `farmSigns` copies the chips' text when it changes and hides the chips with `.placed`; without 3D the chips show at the top). Board over the barn door (between door and hayloft) and on the front of a bigger feed bin (13 × 3.4 × 4.4, grain heap, corner posts). Clearances for the bin: grass bits |x+6|>8, animals |x+6|>9.5 / |z+10|>5.
- **13i:** feed bin instead of the water trough. Shortcuts beside ☰: `#quick-course` 🌐, `#quick-private` 🔒, `#quick-decks` 🗂️ (shown by account.js when logged in, Hebrew course only); no words, the menu explains them.
- **13h:** `COURSES_OPEN = true` (Daniel: show it to everyone for now), picker + tile say "Pick language to learn", Spanish = 🇪🇸, Looks tile gone from the ☰ menu.
- **13g: language courses, step 1** (first testers only, with `?courses`). `course.js` + `ui-text.js`, loaded right after rules.js. Courses: he (Hebrew from English, as before), es (Latin American Spanish from English), de (German from Hebrew, no English). `COURSE` comes from localStorage `golan-course`; `COURSES_OPEN = false` hides it all from players. The code still writes every text as English + Hebrew: `uiPair(en, he)` gives [top, topLang, bottom, bottomLang]: es = Spanish over English, de = German over Hebrew without nikud. `UI_TEXT` = one line per text, `English | Spanish | German`, `{}` for changing parts, optional `en=`/`he=` for texts that name a language. Hooked: setBilingual (rules.js), static HTML (`translatePage`), race canvas (`drawBilingualText`, start hint box, banners via `uiDot`), CTF map labels (`mapWords` in ctf-draw.js), float texts, attack button, race results, account email line. Missing texts go to `UI_MISSING` (only the deck dashboard now, which is hidden in es/de; the gender picker is hidden in de). Picker: `#course-picker` (opens at once if nothing is picked), 🌐 Language tile in the ☰ menu. The choice is saved in `progress.course {id, at}` (mergeProgress keeps the newer); `courseCheck()` (from accountChecked) switches to the account's course. Levels, voices, bot names and gate signs are still the Hebrew course's: step 2.
- **13f: farm graphics** (`FARM_LOOK` in farm.js): painted grass picture (`farmGrassPicture`, repeats every 9 units) on a PlaneGeometry ground; tufts + flowers (`farmGrassBits`, kept off barn/vehicles/stones/trough); sky dome gradient (`farmSky`) + drifting clouds (`farmClouds`, moved in farmFrame); soft sun shadows (PCFSoft, 2048 map; animals/vehicles cast via traverse in farmFill); fuller trees, pines, bushes and a wood further back (`farmPlants`); barn with stone base, boards, windows, trim, cupola + weathervane, stepping stones to the door.
- **13e:** ground chunks: no cracks (landAt ignores path points past `LAND_FADE` [450, 580], so every chunk gets the same edge heights; measured gap 2.52 → 0) and no light seams (normals use the row just outside the chunk: `heightAt` in buildLandChunk). `LAND_REACH` 320 → 400, `roamFar` 370. Small rocks (on the path, beside it, out on the mountain) now ask a question like boulders (`hitBoulder(hit, small)`, `RACE.rockHopPath` 800 = hop on the path; `bouldersDone` keys by id or the rock itself; no corn). Farm: no fence, no dirt; animals wander `FARM.pen` (now x -46..15, z -17..22), skipping the trough. Not fixed: a faint shading band where the path's side strip meets the mountain (making them meet exactly risks the ground poking through the path on steep slopes).
- **13d:** after a penguin drag the "back to the path" button returns after `RACE.penguinButtonWait` (15 s; `penguinAt`, `penguinLocked()`). Auto-return distance `RACE.roamFar` 260 → 300 (must stay under `LAND_REACH` 320 in race-3d.js, or you can ride off the built ground).
- **13c:** far fewer trees, rocks and bushes along the path edges (`RACE.edgeTrees` 0.2, `edgeTreesWoods` 0.35; 1 = the old amount; count 2126 → 581). Corn = 200 g, toast only for the first stalk each race (`cornToastShown`), no corn for a boulder question (`boulderStop` check in `raceFirstTry`). Vehicles have `kg` + `weight` 1–5 (MOUNTS); `VEHICLE_EFFECT.fall` = gravity × (light floats longer: tube/skis 0.85, sled 1, heavy 1.15, tractor 1.25), used in `sledFlight` (s.fall or s.look) and roaming. Shop shows ⚖️ kg; Start icon = 3 fanned 🪶 (`statIcon`, `.feathers`). Animal bars say "1/h", "0.5 kg/h".
- **Points:** 1 mastery point per right answer (`pointsBy` in progress.js counts per phone; merging keeps the bigger count). Easy-mode penguin drags the sled back up the path.
- **Farm = home screen (`farm.js`):** 3D barn, pen, trees, mountains. Owned animals walk in the pen (everyone has the dog) and owned vehicles are parked. ☰ menu holds the old home screen. Log in / ✅ in the top-right corner, ⭐ points and 🌾 food at the top, and 🐾 Animals / ▶ Play (לְשַׂחֵק) / 🛷 Vehicles at the bottom. Guests have a farm; tapping Buy shows the log-in card.
- **Food and points:** `progress.farm` = { food kg, at, waiting, used }. Animals eat (PETS `eat`) and make ⭐ (`make`) only while fed. Tap an animal to collect. Vehicles don't eat. New farms start with 3 kg. The chips show ⏳ until the account has fully loaded (`account.loading`, `accountChecked` in account.js).
- **Corn:** a gate or popup question right on the first try → 🌽 9000 ahead on the path, worth 0.5 kg (`CORN` in race-game.js). No corn for a mango/rimon/pigeon question; an owed gate question during a splat still gives corn (`owedEntry`).
- **Shop:** 🐾/🛷 tabs, vehicle stats explained (🛞 = top speed), animal-only pictures with 2 bars (⭐/h and 🌾 kg/h). Up to 3 animals at once (`MAX_PETS`, look word `look+mount~a,b,c`). CTF pictures removed.
- **Other:** ✕ in the corner of every popup (`CORNER_X` in game.js). Gender buttons + 🔒 Private room on the pick-a-game screen. Gate boards keep their words once passed (no more "?" flash).
- Daniel's reactions: "Points per hour are good", "amazing" (corn change). He has seen the farm, shop and corn on his phone.

## Works now
- **Core game:** capture the flag (first to 3), rivers, bushes at 30%, rocks that ask a question, shop, speed box, minimap, sounds, room codes, invite links. Tested on real phones with 2+ players.
- **Capture-the-flag upgrades (2026-11-10), tested by Daniel ("everything is amazing"):**
  - **Joystick always visible:** rests faded in the bottom-left corner; jumps under your thumb on the left half; goes back on release.
  - **Solid players + bounce (`BUMP` in `rules.js`):** each phone pushes its OWN player out of others and adds a short bounce, with the soft `nudge` sound. Skipped while answering/shopping (so you can't be shoved off a flag).
  - **Map look (`draw.js`):** ground (grass tufts, flowers, dirt paths, rivers with reeds, base floors) painted ONCE onto a hidden canvas (`GROUND_RES` 1.5); rocks/bushes/logs/berries are reusable sprites. ~0.1 ms per frame headless. 3D look: rocks with sides, crate with top+front, dome bushes with shadows, raised bridge rails, shaded ball players with stepping feet.
  - **Map v2:** 2600×1500, mirrored halves (`mirrorLeftHalf()` in `map.js`), long middle, bridges far from the center. Trees became "leafy" bushes (all bushes slow you); several huge bushes.
  - **River:** 35% speed (was 40%) + current pushes you downstream (`MAP.riverFlow` 45).
  - **Hollow logs (`LOG` in `rules.js`, `checkLogs` in `game.js`):** solid from the sides; walk into an open end = hide (screen darkens, others don't draw you or show you on the minimap). Flag carriers can't hide. Step 6 protection: see "not yet tested" below.
  - **Speed box** respawns in 30 s (was 60).
- **"🔁 Verb roots: past & future" (11 `conj-*` decks, 2026-11-09):** tested by Daniel.
- **Scoring rule (`checkBase` in `server.js`):** both flags inside a team's circle = a point for that team, whether the flags are on the stand, on the ground, or carried by a teammate. A flag in an enemy's hands doesn't count. Your own flag dropped inside your base goes straight home. Tested on phones.
- **After a game:** the winner screen shows for `WINNER_SCREEN_TIME` (6 s), then everyone goes back to the teams screen automatically. Tested on phones.
- **Leaving:** 🚪 button in the game and 🏠 Home in the lobby, with an "Are you sure?" popup. Tested on phones. (The popups use z-index 40; the screens are 30.)
- **Rejoining:** joining mid-game works. The room code shows on the left edge during play. A joiner's last room code is pre-filled for 3 hours. The same nickname goes back on the same team (`server.pastTeams`). The 2026-11-08 rejoin fixes (timer reset on clock jumps, auto re-join, replacing a silent same-name player) were tested by Daniel; no problems reported.
- **Questions:** the popup closes instantly after a right answer. A flag-grab question closes by itself if the flag returns home or someone else grabs it.
- **Voice (`speech.js`) (silent on Daniel's Pixel right now, see Known problem):** reads the English when a question opens, the Hebrew after a wrong answer, and a recap after a right answer. 🗣️ turns it on/off.
- **Flashcards (`progress.js`):** spaced repetition. Settings in `REVIEW_STEPS` in `rules.js`.
- **Logins (`account.js` + Supabase):** email + password or a sign-in link, 13+ checkbox. Progress follows the account. Tested live.
- **Delete my account:** red link on the home screen. It calls the `delete_my_account()` function in Supabase, which is set up in `setup.sql`. The account's progress and decks go with it (cascade). Tested on phones.
- **Privacy page (`privacy.html`):** linked from the home screen and the sign-up form. Contact email: concoctors@gmail.com.
- **Levels:** 1A, 2A, 2B … 16A, 16B (Hebrew 3א/3ב). A = the level's words; B = review. A "Level 3B / Room KZTP" tag shows during play.
- **Object-pronoun level (11A, id `level-object-pronouns`, 2026-11-09):** אוֹתִי … אוֹתָן + present-tense sentences. Reviewed in 13A and 15A (not 16A, the hardest). Old 11–15 became 12–16. Tested by Daniel.
- **Auto-translate:** tested by Daniel. "Not amazing, but gets most simple words right." Nikud seemed right so far.
- **Lobby/editor tweaks (2026-11-09), tested:** "My decks" sits right under Auto in the class-game dropdown; the deck editor's "Add a word" button is on the right.
- **Premade decks replaced (2026-11-09):** 3 themes (school, restaurant, trip) + 8 root decks (infinitive, present, nouns from the root, which word comes after the verb, e.g. מְדַבֵּר עִם / עַל). Tested by Daniel.
- **Auto level:** per player. Daniel says it's "pretty great". Retuned on 2026-11-07.
- **Masculine/feminine choice (first screen):** "I" and "we" sentences use the player's choice. Tested on phones.
- **Hebrew first everywhere:** Hebrew on top and bigger, English underneath and smaller.
- **Restructure (2026-11-08), all tested by Daniel:**
  - **Game-mode screen:** "Create a room" → pick a game. Capture the Flag + 2 "🔒 Coming soon" buttons. `server.mode` = "ctf".
  - **Two kinds of rooms:** normal (from Play Game): each phone picks its own level from a list of Auto + levels only. Class game (from the deck dashboard): the teacher picks for everyone; students' picker is grayed out. Enforced by the referee (`server.classGame`).
  - **Deck dashboard** (was "Teacher dashboard"; replaces "My decks", logged-in only, free for now): wide computer layout, "🏫 Host a class game", and 3 columns to pick the class deck: My decks (✏️ edit), Premade decks (📋 copy & edit), Levels (incl. Auto).
  - **Premade decks** (`TOPIC_DECKS`): class games only. Contents replaced on 2026-11-09 (see above).
  - **Custom dropdown** in the lobby, right under the room code (phones' built-in lists covered the whole screen). Daniel loves it.
  - **Deck editor as a table:** Hebrew | English | wrong answers (➕ tags, up to 5) | 🗑. Enter moves like a spreadsheet. Pasting from Excel fills many rows (extra columns = wrong answers). Copying a premade deck keeps feminine versions (♀ tag).

- **Premade decks (2026-11-10), tested:** 🔁 לְלַמֵּד (teach) + 5 new roots (ק־ר־א, ש־א־ל, ש־מ־ע, ר־א־ה, נ־ת־ן), each a 🌱 root deck and a 🔁 conjugation deck. New 🔁 decks are built from 2-line tables by `conjWords()` in `words.js`.
- **Berries v2 (`BERRY` in `rules.js`, 2026-11-10), tested:** every berry has its own spot (`MAP.berries`, a spiral in each berry bush; 4 per bush, 12 in the two huge r170 bushes at the top of the middle). Touch a berry = eat it (referee decides: `serverEat`): boosts last 8 s each, up to 5 at once (`p.berryBoosts` = end times). Each berry regrows after 80 s, no countdown. Snapshot `berries` = true/false per berry.
- **Berry speed v3 (2026-11-11, v 11-11d; Daniel tested the rest of that version, berries not singled out):** each berry ADDS 0.1 of normal speed (`berryBonus` in `game.js`): speed = PLAYER_SPEED × (ground + berries), ground = 1 / river 0.35 / bush 0.3 / boots 1; then flag ×0.7, speed box ×1.5. So berries help in bushes (5 berries in a bush = 0.8). Visible: pink `#berry-chip` ("🍒 Berries: +30% speed, 6s", time = until the last one ends) + little red berries circling the player (`drawPlayer`). The "In a bush — slow!" chip stays (Daniel: fine).
- **Nikud:** Daniel says assume it's all good (2026-11-10). He'll flag anything he spots while testing.
- **Step 1 of the shop plan (2026-11-10), tested ("feels good"):** "🗂️ Deck dashboard / אֵזוֹר הַחֲפִיסוֹת" rename (code names `teacher-button`, `teacherPickId` unchanged); river 35% (`MAP.waterSlowdown`; Daniel set it to 20% and bushes to 40% on 2026-11-12); swervy 7-point paths (layout check passed).

- **Corner buttons (2026-11-10), tested:** sound, voice, leave, full screen = one row of small see-through buttons under the minimap (the toolbar covered them on sideways phones).
- **Sound effects (2026-11-10), tested:** unlock on finished taps (`pointerup`/`touchend`/`click`, every time) + `navigator.audioSession.type = "playback"` for iPhones.
- **Version tag (2026-11-10), tested:** `GAME_VERSION` in `rules.js` shown under Privacy on the home screen; `?v=` on every file in `index.html` so phones load new files. Now v 2026-11-11e.
- **Step 2: new shop + toolbar (2026-11-10), tested on Daniel's phone (headless too: buying, wrong answers, switching, damage, heal, KO):**
  - `ITEMS` in `rules.js` replaced `HAMMER`: stick (2 questions, 8 damage, 0.25 s cooldown, range 70, icon 🏑) and hammer (5, 34, 0.6 s, range 85). Shop and toolbar list them in `ITEMS` order.
  - Paying: each right answer pays 1 question (`shopPaid` in `game.js`, kept if you close the quiz; cleared on KO and at game start). Wrong answers don't count. The phone sends `buy` when paid off; the referee trusts it (near the shop, not owned yet).
  - Player fields: `p.items` (owned ids) + `p.held` (id or null) replaced `p.weapon`. Messages: `buy`, `hold`. KO = items gone.
  - Toolbar (`#toolbar`, above the action buttons): ✋ + owned items; tap or keys 1–9. The phone trusts its own tap for 1 s (`myHeld`/`HELD_TRUST_MS`) so a late snapshot can't flip it back. The Hit button shows the held weapon's icon.
  - `drawStick` in `draw.js`; a fast weapon's swing spin is shorter (min of `SWING_TIME` and 0.9 × cooldown).
  - Berries heal `BERRY.heal` (15) each.
  - Upright phones: messages moved up to `bottom: 176px` so they clear the toolbar.
- **Step 3: throwing, tested by Daniel ("looks great"):**
  - `kind: "throw"` items with `perBuy`, `speed`, `size`, `freezes`, `goesThrough`, `lands`. **Rock** (1 question, freezes, stops at first enemy, range 380, speed 380, 🪨) and **Ninja stars** (5, 4 per buy, 34 damage, through everyone + speed box, range 470, speed 470, ⭐). Ranges cut a little on 2026-11-11 (were 450/550).
  - Referee: `p.ammo`, `server.shots` moved by `serverMoveShots` (line-vs-circle check), `serverThrow`, `serverFreeze`. Messages `throw` (angle), `unfreeze` (freezeId). Last one used = gone from items, empty hands. KO = ammo gone, unfrozen.
  - Frozen: `p.frozen` + `p.freezeId` (`server.freezeCount`). `checkFrozen` opens a question with no ✕; a right answer sends `unfreeze` + remembers `answeredFreezeId`. `drawIce`.
  - Phone: `#throw-button` = joystick (`aim`, `AIM_DEADZONE` 15 px), dashed `drawAimLine`, Space throws, `drawShots` slides shots between snapshots, ammo badges.
  - Claude's choices, not objected to: no throwing while carrying a flag; rocks don't hurt the speed box; no ammo cap.
- **Step 4 (2026-11-11), tested by Daniel:**
  - **🥾 Forest boots** (`kind: "wear"`, 3 questions): full speed in bushes, brown feet, no toolbar button (`isHoldable()` in `rules.js`), bush chip hidden while worn. Daniel: overpowered, but OK since you lose them on KO; tune later.
  - **🔱 Spear** (`kind: "spear"`, 4, after the hammer in the shop): no button. `serverCheckSpears` (every frame) checks `spearTip()`: `length` 58 past the body, `side` 8 to the right, `tipReach` 8, `cooldown` 0.8 s. Tip on an enemy = KO; tip on the speed box = smashed + boost (Daniel asked, v 11-11c). Body/side of the spear = nothing. Not while frozen or carrying a flag (then it's put away). `drawSpear` + a short jab.
- **Step 5 (2026-11-11), tested by Daniel:**
  - **💣 Pomegranate grenade** (`grenade`, throw with `lands: true`, 4 questions, range 260): flies over everyone, lands → `addMine`. `server.mines`; `serverUpdateMines`: enemy within `trigger` 45 (+ body) OR 20 s up (`hideTime`) → `explodeMine`: every enemy within `blast` 130 loses half of FULL health (`damageShare` 0.5 → 50, so 2 blasts = KO). Own team sees it faint (`drawMine`, countdown ring), enemies see nothing. Aim line shows the blast circle. `boom` effect + sound.
  - **🌳 Pomegranate tree** (`kind: "plant"`, 8): Hit button becomes "🌳 Plant / לִשְׁתֹּל" (`holdingTree`), message `plant` → `serverPlant` (spot `plantAhead` 60 in front; `canPlantAt`: not river/base/near rock, log, tree, edge; else a toast). `serverUpdateTrees`: a hidden grenade every 30 s (4 total, 70–130 away), then `state: "log"` at 120 s. Phones add tree logs to the END of `MAP.logs` (`syncTreeLogs`, id order, `MAP_LOG_COUNT` = the map's own) so they're real hideable logs. New game clears them. All settings in `POMEGRANATE` (`rules.js`).
  - Claude's choices, not objected to: an untouched grenade explodes by itself at 20 s; tree grenades are hidden traps (not pick-up-able); 💣 icon (no pomegranate emoji).
- **Step 7: % mastery on deck dashboard rows (2026-11-11, v 11-11e), Daniel: "looks good" (2026-11-12):** `makeMastery(deck)` in `decks.js` = `deckProgress()` (progress.js): words at flashcard level 3+ ÷ deck words, for whoever is logged in on that computer. Bar + % under the word count (`.deck-row-right` stacks them), green at 100%. On every row except Auto. `.deck-columns` = `repeat(3, minmax(0, 1fr))` so the bars can't widen a column.

## Session 2026-12-10: v 12-10a → 12-10g, all uploaded and headless-tested (NOT yet tried by Daniel on a phone)
- **Vehicles (a, b):** Daniel set the stats/prices himself in rules.js `MOUNTS` (tube 10 = only the sled is free; guests ride only the sled). Horse bought again (300). New: Skis 120, Snowboard 150 (both `hit` 0.55/0.6 = slimmer for trees/rocks, off-road 1), Snowmobile 400 (4/4/3). Skier stands with poles; snowboarder stands sideways; both lean into turns (`RIDE_LEAN`, race-3d.js). Off-road stat also = pushing through trees/rocks (`VEHICLE_EFFECT.bump`, `keptSpeed`, `spinHitFor`).
- **Rock stop softened (d):** a weak vehicle (bump > 1) keeps `keep ÷ bump` (rock ≈ 9%, never a dead stop). Daniel: the full stop was too harsh.
- **Gates (a, b):** splatted in front of a gate = you ride through it, then answer its question too (`owedGates`, `askOwedGate`; the splat question avoids the gate's word). A wrong lane turns gray with "✗" but keeps its words. After a missed gate is finally right, the word card shows Hebrew/English (Hebrew, English, Hebrew). Longer gate answers get a taller bar. Player-tracking line removed.
- **Word card (d):** smaller and see-through (style.css `.word-card`).
- **Buttons (c):** steering arrows in the bottom corners, skid buttons just inside them (above them on an upright phone).
- **Pets (d):** `PETS` in rules.js: dog 30, fox 60, penguin 90, ibex 120, parrot 160, unicorn 300, dragon 450 (show only). Look word gets `~pet` (e.g. `wizard+horse~dragon`; `findLook` → `.pet`, `lookWithPet`). Shop tab 🐾 Pets; `progress.pet`. 3D: `makePet`/`animatePet` (race-3d.js; runners hop beside the sled, penguin slides, parrot/dragon fly by the head). CTF: emoji follows the player (`drawPet`, ctf-draw.js). ~1 bot in 3 brings a pet (`botPet`). Daniel: "Pets are good".
- **Vehicle stat symbols (e):** 🚀 start (green), ⚡ top speed (orange), 🌲 off-road (teal), colored bars, a labeled key above the strip (`VEHICLE_STAT_ROWS`, looks.js).
- **App icon (f):** icon-192.png, icon-512.png, apple-touch-icon.png (the game's 3D sled rider on a snowy Hermon with a red flag) + manifest.json (Android home screen opens full screen).
- **7 new intermediate levels (g):** 24 word pairs (`level-smichut`), 25 little words with endings (`level-prep-endings`), 26 commands (`level-commands`), 27 comparing (`level-comparing`), 28 hitpael (`level-hitpael`), 29 would/if (`level-would`), 30 real sentences: feelings and health (`level-real-health`); each with a B list in levels-b.js; checkpoint ✅6 after level 30. 30 levels now. Auto-checked (231 questions, 3 distinct wrong answers each). Written by Claude: a Hebrew teacher should check the nikud.
- **Tidier waiting room (g):** top row Home | room code | Share; players right under it (race: name tags); then level, vehicles; one row of small buttons (Looks/rides/pets + Easy mode or Switch team); Start; How to play.

## Session 2026-12-09 (later): v 12-09g → 12-09o, all uploaded and headless-tested
- **Shop (g):** looks.js. Looks and rides are SEPARATE, bought once with mastery points (wallet = earned − price of `progress.owned`, like `look:wizard`, `mount:tractor`). Looks: Ninja 15, Farmer 50, Wizard 125, Archer 200. Opens from home and the waiting room on the Rides tab. Big race picture + small CTF figure. A look is sent as one word like `wizard+horse` (rules.js `findLook`, `lookWithMount`); server message `look` (between games only).
- **Home screen (h):** ▶ Play (no words), אֲנִי רוֹצֶה / רוֹצָה, small tiles. Everything bilingual. The waiting room is not tidied yet.
- **Race (i, l):** no banana/anona (code still there, never handed out); orange 3 s. Mango/rimon/pigeon hit = SPLAT + a question you must answer (the sled follows the path by itself at 60%). Penguin: flies straight, carries the sled over bridge walls without bumps, drags a third as far, out and back UP the mountain, never onto another stretch of path (`raceDragWay`). Dropped rimon blows after 4 s.
- **CTF (j):** bots with a flag no longer loop in the river by the logs. Some CTF bots ride tractors/horses.
- **Questions (k):** never offers a masculine/feminine pair differing only by the last vowel (quiz.js `tooAlike`).
- **Reading levels (m):** 3 new levels before Nouns (`basics: true`): find the same letter; letter name → letter; vowels (sound → spelling). Levels 2–3 skip Chet, Chaf, Tzadi. Nouns = level 4 now (ids unchanged). Auto starts at Nouns; only someone failing Nouns twice goes to level 1.
- **Vehicles (n, o):** sideways strip in the race waiting room (looks.js `renderVehicleStrip`). MOUNTS = vehicles with `start` / `top` / `snow` 1–5 (`VEHICLE_EFFECT`, `rideEffects`). Sled 3/3/3, Snow tube 5/2/2, Horse 4/3/4 = FREE; Bobsled 100 = 2/5/2; Tractor 150 = 2/3/5. Same rules for bots. Joining after Start = plain sled that race (`p.lateLook`). Tube/bobsled are race-only (CTF: on foot). New 3D models `buildTube`, `buildBobsled`.
- **Not yet tried by Daniel:** the reading levels on a phone, the vehicle strip and how the stats feel.

## v 2026-12-09f (uploaded, headless-tested): horse gallop, tractor axles, bot rides, mango spin, rimon
- race-3d.js `animateSled(sled, time, speed, dt, air)`: horse `u.gait` advances 2π(0.4 + 2.3·speed)/s, `u.body` (main mesh) bobs + rocks, legs follow the bob; `u.jump` eases to 1 when air > 30 (front legs tuck 1.25, back legs -0.85). Gallop leg phases: hind 0/0.5, front π/π+0.5. Tractor rear wheels x ±37.5, front ±27, axle housing + beams.
- race-server.js `raceBotLook()`: 25% tembel, 25% bandit, 25% kippa, 25% none.
- Spin length per kind: `spinLength(kind)` (rules.js; mango = `RACE.mangoSpinTime` 2.2, else spinTime 1). Phone: `spinFor`, `seen.spinFor`, `spinAngle(since, length)`, `spinAccel(since, spinFor)`. Bots: `p.spinFrom`, `raceBotSpinFor`.
- `raceExplode` no longer skips sleds that are item-safe; only eagle (`eagleEnd`) / penguin (`dragEnd`) sleds and high fliers.

## v 2026-12-09e (uploaded, headless-tested): the normal player by gender
- `kippa` is a hidden look (`hidden: true`, cost 0, not in the picker or unlock toasts). looks.js: `myPickedLook()` = what I picked (or "none"); `myLook()` = that, but "none" becomes `normalLook()` = "kippa" if `myGender` is "m", "none" if "f". "Just me" card shows the gender's version. Ninja 25 (cheapest now).

## v 2026-12-09d (uploaded, headless-tested with screenshots, NOT yet tried by Daniel): looks
- `LOOKS` (rules.js): none 0, kippa 25, headband (Ninja) 50, tembel (Farmer, `ride: "tractor"`) 100, wizard 250, bandit (Archer, `ride: "horse"`, fullBody) 400. shades/cowboy/crown removed: `findLook` returns null, so server.js and `myLook` fall back to "none".
- Race (race-3d.js): `makeSled(color, look, scene)` builds the sled (`buildSledBody`), tractor (`buildTractor`) or horse (`buildHorse`, built 1.25x round the seat), then the rider in `RIDER_POSE[ride]` (lift, knees, hands). `animateSled` turns wheels (capped at 7 rad/s so they don't strobe), trots legs (`u.gait`), flies the wizard's 2 birds (`w3.wizardBirdShapes`, marked `userData.shared` so `disposeGroup` keeps them). Name label height = `userData.tall`. Default rider: wool hat + wool scarf; Kippah look: kippah + tallit scarf + tzitzit.
- Picker (looks.js `lookPicture`): `race3dLookPicture(id, RACE.colors[0], 96)` (own small WebGL renderer, `w3.lookPreview`); falls back to the CTF drawing, then the emoji.
- Capture the Flag (ctf-draw.js): `drawRide` (tractor/horse under the player, no feet; not for bots), `drawWizardBirds` (overEyes pass), kippah on the back of the head, farmer's straw hat + overall straps. Archer cloak and hood have round backs now.

## v 2026-12-09c (uploaded, headless-tested, NOT yet tried by Daniel): Mt Hermon Racing
- Daniel on 12-09b: "great, super fun"; spinning out is great; pigeons a little too common.
- **Penguin drag side** `raceDragSide(q)` (race-server.js): samples spots out to each side as far as the drag reaches (+4), counts spots near a stretch of path FURTHER DOWN (`worldToTrack`, > 20 segments ahead, within width + 2.5); fewer wins, tie = nearer edge. Phone keeps the drag across the path where it was caught (`dragHeading`), so it can't turn round when the nearest stretch changes. Test over the whole track: drags ending near a stretch further down 173 → 28 (of 1,444), leader drags 204 → 40.
- **Chasers claim sleds in launch order** (`raceAssignChasers`, every frame, replaces `raceChaseTarget`): a penguin skips sleds being dragged / carried / already chased by a penguin (a pigeon doesn't count); a pigeon also skips sleds an earlier pigeon chases. Fallback: the leader.
- **Gifts:** `giftsMiddle` pigeon 0.17, penguin 0.18, no eagles; `giftsBack` (the last `giftsBackPlaces` = 2 places: 6th + 7th of 7) eagle 0.4, pigeon 0.12, penguin 0.12. `giftsBackFrom` is gone.
- **Gates (race-track.js): 15** (was 14). Added: before the woods, between the hills (after the hill fork), out of the third loop. The final straight has ONE gate in the middle (same length, plain straights round it), so the end has 3 gates instead of 5. All bots still finish (520 s test).

## v 2026-12-09b (uploaded, headless-tested, NOT yet tried by Daniel): Mt Hermon Racing
- **Gifts by place** (`raceGiveGift`): first = `giftsInFront` (no chasers); share of the race ahead ≥ `giftsBackFrom` (0.6) = `giftsBack` (eagle 35%, pigeon+penguin 23%); else `giftsMiddle` (pigeon 25% + penguin 13% ≈ 38–39% attack first place, eagle 5%). Everyone gets some of everything else. `penguinChance` is gone.
- **Pigeon** 🕊️ יוֹנָה: thing `pigeon`, `racePigeon` (race-server.js): flies at target speed + `pigeonSpeed` (9000), `pigeonHome` 6, high (`pigeonHigh`) then dives; hit = `raceHit` (spin out), respects `safeUntil`. Target = `raceChaseTarget` (shared with the penguin: first place, skipping sleds being dragged or carried). Test: 75,000 behind → hit in 7 s.
- **Eagle** 🦅 נֶשֶׁר: using it = `p.eagleCount` +1, `p.eagleEnd`, safe meanwhile; a thing `eagle` (target = the carried sled, sent as `drag`). Phone: `eagleStart` / `eagleUpdate` (race-game.js; branch `eagleAt > -Infinity` runs first in raceUpdate): `eagleTime` 3 s arc up to `eagleHigh`, back over the middle of the path, put down `eagleGateGap` before the next gate at exactly the right speed (`eagleSpeedNow`), then top speed. The button refuses within `eagleGateGap + eagleShortest` of a gate (toast). Bots: `p.eagleOn`, `p.eagleStopY`, `p.eagleSpeed` in `raceMoveBot`; they use it when the gate is far. Drawn: `birdShapes` / `makeBird` in race-3d.js (group: body + 2 flapping wings), `RACE.eagleRide` above the sled.
- **Slipstream:** `slipstream(me, dt)` (phone) / `raceBotDraft` (bots): within `draftReach` behind and `draftSide` sideways for `draftAfter` s = top speed × `draftSpeed` (1.1); toast twice, faint speed lines.
- **Spin recovery:** `spinAccel(since)` (rules.js) = `spinRecoverAccel` 0.4 for `spinRecover` 2.5 s after a spin (phone: all 3 speed-ups; bots: `raceBotSinceSpin`). Test: back to 90% in 4.4 s (live 3.0).
- **Rimon:** `rimonBlast` 0.9 → 1.5, `rimonBlastLong` 1700 → 2600; the 3D burst scales with it.
- Full bot race: 16 pigeons, 12 eagles, 6 penguins, no errors. Screenshot scripts: `shot.sh` + `t-shotbird.js` (MODE eagle / eaglebot / pigeon).

## v 2026-12-09a (uploaded, headless-tested, NOT yet tried by Daniel): Mt Hermon Racing
- **Turning-past-the-limit shake fixed:** (1) `startRoaming` sets `mySteer` from `roamHeading` at once (it was drawn one frame the old way, then the new way). (2) Any switch between roaming and riding the path glides the drawn sled across in 0.35 s (`turnBlendRoam` / `turnBlendWas` in `raceRender`; jumps over 1.2 rad, like "back to the path", don't glide). (3) Rejoining the path keeps the sideways slide matching the way the sled was going (`mySlide = tan(rel) × speed / roadWidth`). Test (`t-shake2.js`): 0° jump at break-free and rejoin (was a 4° back-and-forth and a 13° jump).
- **"Back to the path" button only when REALLY off the path:** `offPathAt` (set in `roamUpdate`) + `reallyOffPath()` (off for 0.3 s). Turning further while still on the path = no button. R key follows the same rule.
- **Gate gifts replace what you hold** (`raceGiveGift`).
- **Penguins:** not in first place = `RACE.penguinChance` 0.4 for a penguin at each gate (`giftsBehind.penguin` is now 0). A sled being dragged (or in its safe time just after, `q.dragEnd`) is skipped: the next penguin goes for 2nd place (only that sled ahead = still that one). Full bot race: 19 penguins / 15 catches (live 12-08f: 5 / 1).
- **Riding past a gate far off the path:** more than `RACE.gateBypassFar` (2.5) road widths beyond its poles, measured on the map (`farFromGate`) = no bounce, no question, no gift (toast "Gate N skipped"). Closer = still bounced in front of the gate; the hop now glides you onto the path and starts from the gate (no sideways snap).

## v 2026-12-08f (uploaded, headless-tested, NOT yet tried by Daniel)
- **Penguin and obstacles (Daniel: "it runs into obstacles, or the sled runs into obstacles when it drags off path"):** (1) While a penguin drags me and for `RACE.penguinGhost` (0.8 s) after, `sledHits` lets my sled pass THROUGH trees, rocks and boulders and remembers each one (`hardHits` / `softHits`), so none of them can stop me for 3 s more; goats fly but don't slow me. `forgetOld(memory)` replaces the old "clear the list at 40" (a drag can touch many things). Bots: `q.freeUntil` = end of drag + 1.5 s. Test: 0 crashes or boulder stops in 7 drags (live version: crashes and near-stops). (2) The penguin weaves round trees and rocks on the path (`racePenguin`: looks `RACE.penguinLook` segments ahead, like the bots), going straight for its sled only in the last 0.7 sled lengths. Test: time spent inside a tree or rock halved; nearly all that is left is off the path, grabbing a sled that is already among trees.

## v 2026-12-08e (uploaded, headless-tested, NOT yet tried by Daniel)
- **The penguin goes for FIRST place** (Daniel): `racePenguin` re-picks `thing.target` every moment = the unfinished sled furthest down the path, never its owner, and only sleds level with or ahead of the penguin (nobody = it slides off for 3 s). So it always catches the leader of that moment, who gets the `penguinFirst…` drag. Tip text, help text (index.html) and comments updated. Test: 0 frames chasing anyone but the leader in 3 runs; every catch was on first place.

## v 2026-12-08d (uploaded, headless-tested, NOT yet tried by Daniel)
- **Turning further, no wait:** `RACE.turnPast` 0.15 → 0: the sled breaks free the moment it is turned all the way and you still hold the arrow. Fixed two glitches: (1) a sled turned all the way SLIDES at about 36° while its nose says 26°, so breaking free used to jerk it back about 18°; now `startRoaming(me, true)` carries on the way it was moving (when that is a real turn to the same side), and `turnBlendAt` / `turnBlendBy` fade out the small difference in how the sled is drawn (0.4 s). (2) With `turnPast` 0 the check `pushPast >= turnPast` was always true: it now also needs `pushPast > 0`.
- **Penguin vs the leader:** a sled in FIRST place when caught gets `penguinFirstDrag` 3.5 s, `penguinFirstPull` 3.2 (about 11 road widths), `penguinFirstKeep` 0.3. The referee sets `q.dragTime` / `dragPull` / `dragKeep` (players read them from the snapshot; bots use them in `raceMoveBot`).
- **Ride back yourself:** after a penguin drag, `penguinStranded` (race-game.js) hides `#return-button` and blocks R (a toast says to ride back). Cleared by `stopRoaming()` (riding back onto the path) or when the drag ends without leaving the path. Getting lost past `roamFar` still brings you back by itself. Boulders still stop you out there (answer the question).

## v 2026-12-08c (uploaded, headless-tested, NOT yet tried by Daniel)
- **CTF bots and flag runs (Daniel):** while ANYONE is carrying a flag (either flag), a bot only shops if it has no weapons at all (`flagRun` / `mayShop` in `ctfBotGoal`); its shopping list waits for later. A bot called away from the shop starts its answers again next time (`m.buyAt = 0`). Test: 0 frames of an armed bot shopping during a flag run in a 5-minute game.

## v 2026-12-08b (uploaded, headless-tested, NOT yet tried by Daniel)
- **Race, deep snow:** top speed off the path is `offTrackSpeed` (70%) for the first `offTrackSlowFor` (5) seconds, then rises over `offTrackRamp` (1.5 s) to `offTrackLater` (85%). race-game.js: `noteDeepSnow(off)` (flying over the snow counts as in it; back on a path or trail for over 1 s starts a new stretch), `deepSnowSpeed()`, `deepSnowFrom` / `deepSnowLast`. Bots unchanged (they hardly leave the path).
- **Capture the Flag bots:** `answerTime` [1.2, 2.5] → [1.9, 4.0] (1.6× on average: buying, grabbing, thawing). **Shopping at quiet moments** (ctf-bots.js): `ctfBotRestock(p, thief, nearestEnemy)` sends a bot with fewer than 2 weapons (`ctfBotWeapons`) to the shop when its shop is within `restockNear`, at most every `restockGap` s, and its flag came home in the last `flagBackTime` s (`ctfFlagBackAt`, watched in `ctfMoveBots`), or a teammate is already chasing the flag thief or fighting the enemy near it (`ctfBotHelped`, `helpNear`). `ctfBotPickList(p)` picks the list (skips things it has, except ammo). And: a thief near a bot that NO teammate is chasing now comes before the shop. Test (5-minute bot game): 16 quiet-moment shop trips (12 "teammate fighting", 3 "teammate chasing", 1 "flag back").

## v 2026-12-08a (uploaded, headless-tested, NOT yet tried by Daniel): Mt Hermon Racing
- **Turning past the limit (Daniel: "the view won't turn past about 30 degrees; people think they're stuck on the trail"):** on the path the sled only turns `maxTurn` (about 25°; 36° in a skid). Now, holding the arrow for `RACE.turnPast` (0.15 s) once it is turned all the way starts roaming ON the path (`startRoaming(me, true)` = carry on the way the nose points), so the sled and the camera turn as far as you like. It rides the path again when it points within `RACE.turnJoin` × `maxTurn` (about 20°) of the path (this REPLACES `RACE.roamJoin`, which is gone), or just before a snow ramp. race-game.js: `pushPast`. Test: holding right 2 s = sled 111°, camera 102° (live version: stuck at about 25°).
- **Rimon** thrown faster: `rimonSpeed` 2400 → 5000 (lands in 1.4 s, not 2). Also fixed the bots' guess of where a thrown rimon lands (it worked out the wrong part).
- **Mango:** `mangoRange` 18000 → 32000, `mangoHome` 1.6 → 0.9, so a sled steering hard moves sideways faster than the mango homes in: a quick turn dodges it, and it flies on (and can hit the next sled).
- **Penguin gift** 🐧 פִּינְגְּוִין (`giftsBehind` 0.2; never for first place). race-server.js: `raceUseItem` picks the nearest sled ahead (`thing.target`), `racePenguin(thing, dt)` slides it after that sled at its speed + `penguinSpeed`, steering `penguinHome`; when close (`penguinReach`) `raceDrag(q, thing)`: `q.dragCount` +1, `q.dragDir` (toward the nearer edge), the thing holds on (`thing.drag`, `thing.dir`) for `penguinDrag` s. Bots: `p.dragUntil` (pulled sideways, no steering). Phone: `myDragCount`, `dragAt`, `dragDir`, sound `squawk`; pulled `penguinPull` road widths/s sideways (on the path and while roaming, so it ends up in the deep snow) with speed capped at `penguinKeep`, no steering meanwhile. Snapshot things carry `drag` (the caught sled's id) and `dir`; the phone draws a dragging penguin beside that sled. 3D model `w3.penguinShape` (race-3d.js, belly-sliding, turned sideways while dragging); flat drawing 🐧. Bots throw it when anybody is ahead. Help text in index.html updated.
- Test scripts (2026-12-08 scratchpad): `run.sh <folder> <test.js>` (headless Edge via `edge.ps1`; Edge must be started through PowerShell's Start-Process, from Git Bash it prints nothing), `t-turn.js`, `t-gifts.js`, `t-full.js`, screenshots with `shot.ps1`.

## v 2026-11-18c (uploaded, headless-tested, NOT yet tried by Daniel)
- **Smaller shop** on phones held sideways (`max-height: 500px` in style.css): a 580px-wide panel with 4 small cards per row (picture, name, price) and no long descriptions. All 8 items fit with no scrolling. Tall screens still show the descriptions.

## v 2026-11-18b (uploaded, headless-tested, NOT yet tried by Daniel)
- **Outfits have a blue and a red version** (`team` in `LOOKS`, rules.js; `drawLook` in ctf-draw.js uses `look.team[p.team]`). Shirt/jacket/robe/suit/hat in team colors; the cowboy hat is slate-blue or red-brown with a team band; the ninja's band is light blue or light red; the King has a team-colored robe, a thin white fur collar and a gold crown. The race still uses the old `cloth`/`dark`.
- **Bandit → "Archer" 🏹 קַשָּׁת** (id still `bandit`, so saved picks keep it). `fullBody: true`: no round body or big eyes. `drawArcher` draws a cloak (tail sways while walking), a bow and a quiver on the back, a hood with its point behind, and a dark face opening with small eyes. Deep teal on blue, maroon on red. In `drawPlayer` the ball and eyes are skipped for it, but berries, ice, the name tag and the health bar still draw.
- **Test picture script:** `t-looks.js` (all looks × both teams, big + game size) and `t-zoom.js?ids=bandit` in the 2026-11-18 scratchpad.

## v 2026-11-18a (uploaded, headless-tested)
- **Shop tap fix:** the Shop button opens on finger-DOWN, and lifting the finger used to "click" the item under it (the tree). Now `shopTouched` (ctf-game.js) means the shop's items and ✕ only respond to a tap that STARTED inside the open shop.
- **New prices (Daniel):** rock 1, stick 2, boots 2, hammer 6, spear 3, grenade 2, stars 2, tree 4.
- **Several spears:** the spear has `perBuy: 1`, so its count lives in `p.ammo.spear` (toolbar badge). `breakSpear` uses one up, and the last one empties your hands. Anything with `perBuy` can be bought again (shop, server `buy`, bots).
- **Bots heal with berries:** they always ate berries they walked through (line ~413 of ctf-bots.js). Now a bot under `CTF_BOTS.hurtAt` (70%) health walks to a ripe berry within `berryAt` (400) (goal `why: "berry"`). 3 test games: 236 berries eaten, 3,299 health healed (was 61 and 272).
- **Auto level reset** (below) tested: level 6 → placing from 6; 3 right answers jump up, 2 wrong come halfway down; happens once; an old account copy gets reset after login too.
- **Race bots take secret ways** (below): uploaded. Daniel: "the bots are good for now".

## Session 2026-11-17 (evening): now uploaded in 18a
- **Daniel's feedback on 17a–17g:** the race had problems with bad data when several players played, but it's fine for 1 player: don't spend much time on it. Usage statistics are right. The outfits look weird, mostly in Capture the Flag (he hasn't said what's weird yet). He asked for hexagon bots in Capture the Flag, which 17g already has: his phone may still have the old version loaded.
- **Shop bug details (iPhone):** tapping only right answers closed the popup with no next question and no rock. One wrong answer fixed it for the rest of the game. Probably the same incident as before 17e (unclear). With 17e+ any error inside the popup shows "⚠️ Problem … @ part". Not reproduced.
- **Auto level reset (written, NOT tested):** `autoState()` in progress.js. Any saved Auto record without `fast: true` goes back to "finding your level" (`placing`), starting from the level the player is on now (levels below it count as passed), then gets `fast: true`. This happens once per phone/account. `updated` is left alone on purpose: bumping it could let an old guest copy beat the account copy when they're combined at login.
- **Race bots take secret ways (written, tested in 1 headless race):** coming up to each trail or zigzag gap, a bot decides once whether to take it: `RACE.botTrail` 0.75 for trails, `RACE.botGap` 0.3 for gaps (rules.js). If it takes one, it moves to that edge of the path and then rides the same line easy mode uses (`easyShortcutLine`, which now takes an optional `gateZ` for bots). Code is in race-server.js: `raceBotPlanShortcut`, `raceBotStartRide`, `raceBotRide`, plus `raceBotCatchUp` (moved out of `raceMoveBot`). It never goes past a gate it hasn't answered. The face shortcut works the same as before (`botShortcut`). There are no "secret" forks on the track now.
  - Test (1 easy-mode race, perfect run): 34 shortcuts taken, every planned one started, no errors, no sideways jumps. **Side effect:** bots are faster. Perfect easy-mode run = 4th (was 2nd); best bot 292 s, then 302 and 304 vs. 305 for the player. Might be too hard for kids. If so: lower `botTrail`/`botGap`, or let weaker bots take fewer.
  - Test script: `t-bots.js` + `run.sh` in the 2026-11-17 session scratchpad (`run.sh t-bots.js "" "" 844,390 120000`). `node` isn't installed: read the JSON by eye or with perl.

## v 2026-11-17g (headless-tested, NOT yet tried by Daniel)
- **Daniel on 17f:** "Amazing". Then 3 asks:
- **Bots and rivers:** a bot in a river (not on a bridge) wades straight ACROSS to the side its target is on (`flowHere` in `ctfMoveBot`), instead of wading along it (water speed is slower than the current). Test: 90% of times in the water now end within 0.7 s (was 3.7 s). Tried and dropped: walking along the bank when the target is on the same side (made some bots stick in the water for 20 s).
- **Bots are hexagons** in Capture the Flag (`drawPlayer` in ctf-draw.js, `p.bot`); people stay round.
- **Joining a game that's going on (both games, private and public rooms):** the phone goes on the referee's waiting list (`server.waiting`, server.js; snapshot `waiting`) and shows the lobby with "🎮 Join the game!" at the top (`#join-now-button`, `client.waiting`, `client.serverPhase` in game.js); tapping it sends `joinNow`. Anyone still waiting when a game ends joins the room by itself. Waiting players count toward a public room being full. (A phone that slept 8+ s and was removed now also comes back through the button.)
- **Race, joining late:** `raceNewPlayer` puts the sled beside the 4th sled still racing (or the last, with fewer), at its speed; the phone counts the gates behind it as done (`lastGateZ` in `raceOnPhase`).

## v 2026-11-17f (headless-tested, NOT yet tried by Daniel)
- **iPhone sideways, Safari's bars showing (Daniel, 2026-11-17):** a player only saw the top two answers and had to scroll. Now on screens under 500px tall (`@media (max-height: 500px)` in style.css) the question popup is wide and flat (title on one line, "How do you say this" hidden, smaller buttons) and the shop is 2 columns (`.shop-panel`). Under 340px even smaller. Screenshots at 740×300 and 667×340: all 4 answers and the whole shop fit, also with long sentences.
- **iPhone "full screen":** iPhones don't let web pages go full screen. A game saved to the home screen opens without Safari's bars (index.html already had `apple-mobile-web-app-capable`). The ⛶ button now shows on iPhones in Safari (`iphoneTip` in game.js) and opens `#home-tip` (Share → Add to Home Screen → open from the icon). The first game on an iPhone shows a one-time message pointing at ⛶ (`golan-home-tip` in localStorage). Gotcha: the home-screen game has its OWN saved data on an iPhone (guest progress doesn't carry over), so the tip says to log in there.

## v 2026-11-17e (headless-tested, NOT yet tried by Daniel)
- **iPhone shop problem (Daniel, 2026-11-17):** on one iPhone the question popup closed after an answer, with no next question and no item. Not reproduced (no iPhone here). Fixes for the likely causes: `choose()` in quiz.js keeps the reward (`onCorrect`) and runs it LAST but always; sound, voice, saving, messages and Auto level each run inside `quizSafely` (an error shows "⚠️ Problem: … @ voice" etc. and the game carries on). `startBuying` no longer stops silently if the phone briefly loses its own player. The referee accepts a buy up to 120 past the shop (was 40) and otherwise tells the player "Too far from the shop".
- **If it happens again:** ask Daniel what the ⚠️ Problem message said (it names the part that broke + the version).

## v 2026-11-17d (headless-tested, NOT yet tried by Daniel)
- **Auto level, finding a new player's level (Daniel: too easy, climbed too slowly).** Now like guessing a number: 3 more right than wrong at a level = passed → jump up 10 levels (`AUTO_LEVEL.bigJump`); 2 more wrong than right = too hard → halfway back between the highest level passed and the lowest failed; when those two are next to each other, the passed one is your level. Only A levels. Level 1 gets one second chance before it counts as too hard. Messages: "🔍 Finding your level: now trying level N", "✅ Found your level". Code: `noteAutoAnswer` in progress.js (`auto.lo`, `auto.hi`, `auto.retried`; returns "try" / "found"), messages in `autoLevelAnswer` (game.js).
- Test (pretend players of every level 1–20, 10% slips, 25% lucky guesses, 8 each): about 9 in 10 land exactly on their level, most others 1 off, in about 15–30 questions (a level-20 player: about 10).
- Not changed: players who already finished placing keep their level (the old slow climb after placing: 1 level per 5 good answers). Players halfway through the old placing carry on with the new one.

## v 2026-11-17c (headless-tested, NOT yet tried by Daniel)
- **Daniel on Capture the Flag bots (2026-11-17):** "very good", but make them a little better and able to use all the weapons.
- **Bots now buy and use everything:** stick, hammer, rock, ninja stars, spear (run at you tip first; it breaks after one stab, as for players), pomegranate grenades (thrown so they land where you are going; guards also leave up to 2 as traps in front of their base), the tree (guards plant it in front of the base), boots. They carry a few things and hold whatever suits the moment. Attackers with a hammer smash the speed box when they pass it.
- **A little better:** walk a bit faster (0.86–0.99 of a player), "answer" faster (1.2–2.5 s), aim throws ahead of a moving enemy, shop more often (65%).
- Test (6 games, the person standing still, so 2 bots against 3): every item bought and used, no errors. Bots knock each other out far more than before, so bot-only games last longer: 2 of 6 finished within 7 min (old bots: 3 of 4, in about 4–5.5 min).
- Tried and dropped: attackers turning aside to fight ANY close enemy (`CTF_BOTS.fight`): games became brawls, almost no flags got home.
- Things to watch: are games too long now? Knobs: `CTF_BOTS.swingWait`, `speed`, `shopping`, `trapEvery`, `spearAt`.

## v 2026-11-17b (headless-tested, NOT yet tried by Daniel)
- **Race buttons:** the sound / voice / leave / full-screen buttons sit at the very top in the race (Daniel: on a phone that wasn't full screen, the Drop button ended up under the skid button). The gift + Drop buttons moved up under them. `body[data-game]` (set in `updateHud`, game.js) + `body[data-game="race"]` rules in style.css. Capture the Flag unchanged. The question box may cover the round buttons before a gate (Daniel: fine).

## v 2026-11-17a (headless-tested, NOT yet tried by Daniel)
- **Daniel on 16a + 16b (2026-11-17):** "pretty good". Capture the Flag (bots, joystick) not tested yet. His mom (iPhone) could not see where she was going: the question box covered the path, and the Hebrew on the gates was too high to read while racing.
- **Race changes he asked for:**
  - **No bumps:** sleds overlap and cross through each other from any direction ("for now"; `RACE.sledBumps`).
  - **7 sleds** (one player gets 6 bots), 4 per start row.
  - **Bot levels spread out:** speeds 100% … 77%, right answers 92% … 42%, and each bot has its own allowed lead (`botLead`). Before, every bot faster than the player waited in a bunch just in front. Test races (easy mode): perfect run 302 s = 2nd, best bot 293 s, the rest 3 to 60 s behind; every first answer wrong (365–370 s) = 4th or 5th, bots finishing about 10 s apart.
  - **Lower gates, same width:** the Hebrew answers hang 8.5 above the snow (was 17), in the middle of the screen, and the sled rides under them.
  - **Question box at the top:** one thin row (about half as tall), more see-through; the "Correct!" box is smaller too.
- Claude's choices: the bot numbers; how low the gates are (`gateClear`); the one-row box instead of removing it.
- Things to watch: can Mom see the path now? Long English sentences (levels 18–20) get small in the thin box (`panelWide`). Is the best bot too strong for kids in easy mode (`botLead`, `botSkill`)?

## v 2026-11-16b (race parts tried by Daniel 2026-11-17: "pretty good"; Capture the Flag bots not yet)
- **Capture the Flag bots:** a game that starts with fewer than 4 people gets computer players, 3 against 3 (the second bot on each team guards the base, the rest attack). They walk round rocks, logs and bushes, cross by the bridges or wade, buy a stick, rock or hammer (waiting as long as the answers would take), grab and carry flags, chase flag thieves, and pick up their own dropped flag. Test games (the person standing still) ended 3 to something in about 3.5 to 6.5 minutes.
- **Joystick on the player:** a joystick started by dragging from your player now stays centered on the player, also near the map edge where the player moves across the screen.
- **Race, 10 sleds:** one player gets 9 bots. Start grid 5 per row.
- **Race, bumps:** sleds pass through each other side by side. Only running into the back of a sled, nearly in line, is a bump. No bump while boosting, or into a sled that is spinning out or nearly stopped.
- Claude's choices: 6 players (3 against 3), not 8; which bot guards; bots buy only stick / rock / hammer; how long a bot "answers" (1.5 to 3 s); the 9 race bots' speeds.
- Things to watch: are the Capture the Flag bots too strong or too weak (`CTF_BOTS`)? Is being frozen by a bot's rock annoying? With 9 race bots there are many more gifts flying at you: too much? (`RACE.bots`, `giftsInFront` / `giftsBehind`)

## v 2026-11-16a (headless-tested, NOT yet tried by Daniel)

- **Daniel on 15f + 15g (2026-11-16):** easy mode is "really good", the sledding game is "really good". No word yet on the regular-mode camera or the Capture the Flag taps.
- **Two games:** the race is listed first, Capture the Flag second, the "Coming soon" slot is gone.
- **Easy mode:**
  - Lanes go right across the path (3 on a normal stretch, more where it is wide), so there is room to pass. Near a gate: exactly 3 = the answers.
  - Both ways round every split can be taken (the lane picks the side), also the rocky shortcut down the mountain face (the sled weaves through it by itself).
  - Secret shortcuts (4 trails + the zigzag gaps): the arrow on that side glows gold for about 3 seconds before one; in the edge lane, one more tap of that arrow and the sled rides the shortcut by itself. Taking all of them saves about 20 s.
- **Orange gift** 🍊: double speed for 1.4 s, then the extra speed fades fast. About 1.5 s saved each.
- **Bots:** faster, 65–90% right at gates (was 60%), keep momentum, sometimes take the mountain-face shortcut, and ease off more when in front. Best bot about 270–275 s (it used to be 30–40 s behind a good player). In tests a clean easy-mode run finished 2nd or 3rd of 4; with every first answer wrong, last.
- **Looks are whole outfits:** kibbutznik 25, cool kid 60, cowboy 120, ninja 200, wizard 320, bandit 450 (new: hood, scarf, tunic), king 600. The picker shows a drawing of each. In Capture the Flag a rim of the team color stays; on the sled the belt keeps the sled's color.
- **README** rewritten for both games.
- Claude's choices: the outfits and their prices; the orange's numbers; the gold glow as the hint for a secret shortcut; bot numbers; a left or right lane before the mountain face takes that side (so a kid in the left lane gets the shortcut without asking).
- Things to watch: is the shortcut tap easy enough for a little kid? Are the bots too strong for kids in easy mode (`botSkill`, `botRight`, `botEase`)? Is the orange too strong (`orangeSpeed`, `orangeTime`)? A player who had the ninja look at 80 points needs 200 now.

## v 2026-11-15f + 15g (easy mode confirmed by Daniel 2026-11-16; the rest not yet)
- **Why:** a little boy thought skidding was the only way to turn (the skid buttons were the only visible buttons).
- **Race, both modes:** faded ◀ ▶ steering arrows always on screen next to the skid buttons (pictures only: the whole half of the screen steers). Skid buttons faded too. The start hint says the skid buttons are only for very sharp bends.
- **Race, easy mode:** on by itself for guests, off for logged-in players; "🐣 Easy mode" switch in the race lobby (remembered on the phone). The sled follows the path by itself; arrows change lanes (3 lanes; at a gate = the 3 answers); it goes round trees and islands by itself; no skid buttons, no leaving the path; gifts and boosts as usual. 92% top speed (`RACE.easySpeed`; Claude's choice, so easy mode is not the fastest way to win). It always takes the open way round the mountain-face island, never the rocky shortcut (Claude's choice).
  - Tested: whole races (about 5 min 10 s, 0 crashes, every gate answered; wrong-first and lane-wandering runs too).
- **Race, regular mode camera:** looks the way the sled is really moving (it used to look where the nose points, which is less than the real sideways movement). Turn off with `RACE.cameraMotion: false`. To watch: is the view too swingy when just changing lanes on a straight?
- **Capture the Flag taps (15g):** tap an enemy = hit (hand weapon) or throw at them; tap anywhere = throw that way (rock, stars, grenade); drag from your own player = joystick on the player. Tested with pretend fingers: hammer hit, no swing on empty ground, rock froze the enemy, drag walked, old joystick still works.
  - Limits: a grenade still flies its full distance in the tapped direction (it does not stop at the tapped spot). A tap must be quick (under 0.4 s) and not move.
- **Public Capture the Flag** starts 20 s after the first player (15e); Daniel: "Looks good".
- **Usage SQL worked:** Daniel sees 📊 Usage.

## Usage statistics (v 2026-11-15d)
- The game counts: times it is opened, games started and finished (which game, what kind of room, how many players), and how many different phones (a random number saved on each phone). No names. Details in AGENTS.md.
- **Daniel must run supabase/usage.sql once** in the Supabase SQL Editor (changing the email on the last line to his game login). Until then nothing is counted and there is no Usage button. Daniel ran it once on 2026-11-15 and it failed on the last line only, because the quote marks around his email were missing (error 42703, "column does not exist"). Everything above that line got past the database's checks. Claude told him to put the quotes back and run it again; it is NOT known yet whether the second run worked. (Claude cannot test the SQL: there is no database on this computer.)
- Only Daniel sees the numbers (he asked, 2026-11-15). To add another person: run the last three lines of usage.sql again with their game login email.
- After that: log in to the game → "📊 Usage" appears on the home screen (only for him) → totals for 24 hours / 7 days / 30 days and a day-by-day table.
- The privacy page has a new section about the counting ("No tracking" was reworded).
- Tested headless with a pretend database only (t-stats.js): rows sent, button hidden for guests and other logins, screen draws.

## Public games (v 2026-11-15c; Daniel tried one on 2026-11-15 and reported no problems, but gave no details)
- **Play Game** now means a public game: pick Capture the Flag or the race, and the phone lands in the open public room for that game (or opens one if nobody has). Under it: **🔒 Private room** = the old screen (nickname, Create a room, Join with a code). Invite links and class games are unchanged.
- **Daniel chose (2026-11-15):** pick a game then auto-join; the game starts by an automatic timer; made-up safe names in public games.
- Timer: 20 s after the first player is in the room, for both games (v 2026-11-15e: Daniel asked for Capture the Flag to start with just 1 player too; `PUBLIC.minPlayers`). Later players join the game in progress. Names look like "🦊 שׁוּעָל 27"; nobody types a name in a public game. Up to 8 players a room, 5 rooms a game.
- No database: fixed PeerJS room names (see AGENTS.md).
- Tested: referee logic headless; and two real headless browsers over the internet landed in one public Capture the Flag room, counted down and started (one earlier run lost the connection after joining: probably the hidden test browsers running slowly, but watch for it on phones).
- Known limits: the room lives on the phone of whoever opened it; if they leave, everyone else is dropped and searches again by themselves. Joining a public race in the middle starts you at the top while the others are far ahead. If everyone leaves a room that is mid-game, nothing is left to clean up (the room just disappears).
- The privacy page covers public games, made-up names, mastery points and the saved look (updated 2026-11-15). The README does not mention public games yet.

## Mastery points, looks, log-in card (v 2026-11-15b; headless-tested, NOT yet tried by Daniel)
- **Mastery points:** 1 point each time a word reaches a flashcard level it never reached before. They never go down. Shown on the home screen. Guests collect them on the phone and keep them when they log in.
- **Looks:** 🎭 "My look" on the home screen. Kova tembel 15, sunglasses 40, ninja headband 80, cowboy hat 150, wizard hat 250, crown 400 points (unlocked, not spent). Logged-in players only. Shown on the player in Capture the Flag and on the sled rider in 3D (not in the old flat race drawing).
- **After a game:** guests get a "Want to keep your progress?" card (Log in / Not now); logging in from it comes back to the room. Logged-in players get "+N mastery points" and a message when a new look opens.
- Claude's choices: how points are earned, the 6 looks and their prices, unlock instead of spend, the card after EVERY game for guests. A look picked after joining a room only shows from the next room.
- The privacy page mentions the saved look (2026-11-15).

## Mt Hermon Racing (game 2, built 2026-11-12, live v 2026-11-15a)
- **Daniel played v 14g (2026-11-15): "really fun … getting way better", then a fifth list. Built in v 15a (headless-tested: whole autopilot races, crash tests, off-road test, map check, screenshots). This is the current state; older notes below may differ:**
  - **Start:** one tap starts the race (the phone turned sideways mid-tap and swallowed it). Countdown from 10. The steering arrows stay 10 s after Go.
  - **Tight bends:** no more being sucked off the inside. The inside of a bend now pushes back, and a skid moves the sled sideways less.
  - **Skid:** 90% speed (was 72%), swings round less (1.4, was 1.9).
  - **Crashes:** slow = a small nudge; fast (75%+ of top speed) = spin out.
  - **Speed:** momentum (speed gained downhill fades slowly); the slope matters less (80%–115%, was 70%–130%).
  - **Boulders:** big pale rocks off the path (about 1 per 200×200 square of mountain). Hit one = a question; right answer = hop over it.
  - **Back to the path** (button, or strayed too far) = back to where you LEFT the path. Riding back on by yourself still works (zigzag gaps, trails).
  - **14 gates** (was 9): one more in the woods, one after the second loop, three in a row before the lake.
  - **Anona gift** 🍈: 145% speed for 3.5 s.
  - **Camera** follows the way the sled points (90% of the way, smoothly).
  - Autopilot: clean race about 4 min 50 s. Holding the skid button all the way round a hairpin: 0.8 s off the path (was about 3 s).
  - Claude's choices: 14 gates; "automatic returning" read as the game putting you back, not riding back yourself; boulders are sandy-colored; bots get the anona too.
  - **Things to watch:** is spinning out on every fast tree hit too much (`spinHitFrom`)? Does the camera turn too much now (`cameraTurn`, `cameraFollow`)? Do hairpins feel right (`skidSlide`, `skidTurn`)? Enough boulders (`boulders`)? Three gates in a row too many?
- **Daniel's verdict on v 14g (2026-11-15): "It's very good."** Still unknown: what he meant by "the next thing", and whether it has been tried on two phones.
- **Daniel played v 14e (2026-11-14): "It's great", then a fourth list. Built in v 14f + 14g (headless-tested: autopilot races incl. going off the path through gaps and along trails, map check, screenshots). This is the current state; older notes below may differ:**
  - **Speed:** slower again (`maxSpeed` 3700). It no longer speeds up by surprise: the boosts after a bend, after a jump and in tilted bends are gone. Speed follows the slope (steeper = faster). The gate boost stays but is smaller (125% for 2 s). Off the path is only 30% slower (was 70%).
  - **Skid bends** are simply very tight now (sharp 22–24); nothing extra throws you out.
  - **Off-roading:** you can leave the path anywhere and go any direction (3D only). A "Back to the path" button shows while you are off it (it hops you to the nearest stretch, or one further down if that is nearly as close; you restart from a standstill). Trees and rocks out there are solid. You can't skip a gate: pass one without answering and it bounces you back.
  - **Track:** 4 zigzags (Z-shaped switchbacks) down the mountain: 3 legs in the woods, 5 down the mountain face, 3 in the hills, 3 near the end. Rocks line the bank under each leg, with one gap to drop through to the next leg. 3 loops, 9 gates, more S-bends.
  - **Secret trails** (winding, faint, no poles): over the hills beside the path just after gate 1 (left side), across the inside of two woods hairpins between the giant trees, and across the inside of the sharp corner in the hills. The old hidden lanes behind a row of trees are gone (that was probably the "grass over the path" he saw).
  - **Glitch fixed:** the game only drew path that was AHEAD along the path, so a bridge overhead or the stretch you had just left after a hairpin was not drawn (bare ground showed). Now everything close to you is drawn. Close stretches of path share the ground between them instead of overlapping.
  - **Bridges:** you ride UNDER them in the open now (no tunnel), and they are lower so you see them.
  - **Gifts:** gas cloud (sleds up to 7000 behind can hardly see for 6 s; bots slow down in it). Mangoes steer themselves toward the sled ahead.
  - Autopilot numbers: clean race on the path about 4 min 33 s; one drop through a zigzag gap saved about 6 s; woods and corner trails save about 2 s each; the hill trail is about even with the path. Without skidding you go wide into the rocks at the hairpins.
  - Claude's choices: 9 gates; gaps are in the half of each leg nearer the hairpin; trails are unmarked; bots never leave the path.
  - **NOT done:** "you can add the next thing" (Claude read that as the podium / two-phone polish): not built yet.
  - **Things to watch when Daniel plays:** does roaming feel right (turning speed `roamTurn`, big jumps off banks)? Are gap drops too strong a shortcut? Can he find the trails? Race length? Any ground glitches left, especially between zigzag legs? Speed on phones (more is drawn now: `RACE.nearView`).
- **Daniel played v 14c (2026-11-14): bounce "great", woods length OK, Capture the Flag "good". He asked for a third list, all built (headless-tested: whole autopilot races, map check, screenshots; NOT yet tried by him). Where this differs from the older notes below, this is the current one:**
  - **v 14d:** skid = hold a button in a bottom corner (left button skids left, right skids right; no more hold-for-a-second). Sleds slower (`maxSpeed` 4200, was 5500). Rocks nearly stop you (keep 10%; trees still 30%). The "other players jumping" sound was really the carve boost after every bend (about 30 times a race): now a soft swish.
  - **v 14e, the track:** 10 gates (was 6). Woods = a path between GIANT trees (about 3 times as tall as before); the old trees are "baby" trees, only on the path. Sharp bends are sharper (14–17, was 10–12.5) and there are more: hairpins in the woods, 2 zigzag hairpins on the mountain face, 4 in the hills, 1 near the end. 3 loops, each with a bridge and a tunnel (the 2nd goes left and is tilted). 3 secret shortcuts (woods, hills, valley): hidden behind a row of trees on one edge, bushes you ride through at both ends, rocks inside to skid round, 50% faster; finding one shows "🤫 A secret shortcut!".
  - A sled can no longer get stuck bouncing between a rock and trees (a thing you just hit can't stop you again for 3 s).
  - Autopilot numbers: clean race about 4 min 30 s (was 3 min 20 s); a secret way saves about 1.5–2 s if you skid round every rock, and costs a lot if you hit them (without skidding the autopilot hit every rock). Without skidding at all: about 20 s off the path over a race. Best bot finishes 30–40 s behind a perfect run, and beat a no-skid run with 10 wrong answers.
  - Claude's choices: 10 gates; 3 loops; 3 secrets; bots never use the secret ways; messages sit between the skid buttons.
  - **Things to watch when Daniel plays:** is 4½ minutes too long (cut pieces in "THE RIDE", or raise `maxSpeed`)? Are the skid buttons the right size and place? Sharp bends hard enough now? Secret ways: findable, and is the rock spacing right (`secretRocks` 30; lower = harder)? Are the bots too slow now? Messages cover the place and speed numbers for a moment.
- **Daniel played v 14a (2026-11-14) and asked for a second list. All of it is built, in two uploads (headless-tested: whole races + screenshots; NOT yet tried by him):**
  - **v 2026-11-14b, the rules:**
    - All gates the same size; the 6 small island gates are gone (Daniel: too many gates and too little penalty made people stop caring about the questions). 6 gates now.
    - **Wrong answer = the gate bounces you back** `RACE.gateBounce` (9000) up the path, from a standstill, same question, until you get it right; the lane you tried gets a ✗. Going round the side of the gate bounces you too. Only the FIRST try counts for the word list / Auto level. Right = boost + gift, as before.
    - **Skid = hold a turn for more than `RACE.skidAfter` (1 s).** No more double-tap.
    - **Soft things** (bush, snowman: `soft: true` in `SPRITE_SIZES`): plough through, keep 55% speed, spray of snow. **Hard things** (tree, rock, cabin): loud `clack`, keep 30% speed, knocked round away from it (`hardHitTurn`). Nothing stops you dead any more.
    - Rimon explosions are only heard within `RACE.soundReach` (quieter with distance). (That was the "bots crashing" noise.)
  - **v 2026-11-14c, the new track** (hand-written piece by piece in race-track.js, section "THE RIDE"; about 3 min 20 s):
    1. snowfield on top, long fairly straight downhill (gate 1)
    2. a very sharp bend into deep woods (tall snowy pines, `pineSnow`): 8 skid bends, 4 splits, gate 2 in a clearing (about 50 s)
    3. over a stone BRIDGE, a 270° loop, and through the TUNNEL under that bridge
    4. the side of a steep mountain (wall right, drop left): gate 3, then the big wide curve OR the shortcut on its inside (narrow, rocks and trees to weave through, 20% faster), gate 4
    5. hills: the path weaves between them; 3 splits where one way rides up a long slope and jumps off; 2 tilted (banked) bends; gates 5 and 6
    6. the last stretch, beach, ramp into the Kinneret
    - **Very sharp bends need a skid** (`RACE.sharpFrom` / `sharpFull` / `sharpSteer`). **Tilted bends** hold the sled in and are 10% faster (`bankHelp`, `bankSpeed`, `bankTilt`).
    - **Mountain goats** (10 of them) wander across the path. Bump one: it is knocked flying and stays away 12 s; you keep 50% speed.
  - Claude's choices: 6 gates; the shortcut is the same length as the big curve (the path is one line with two lanes) but faster; bots skid (slow down) in the sharp bends and get bounced by gates like players.
  - **Things to watch when Daniel plays:** are the sharp bends too hard for kids (lower `sharpSteer`, or the `sharp` numbers in "THE RIDE")? Does holding a gentle bend for 1 s start skids he didn't want (raise `skidAfter`)? Is the bounce the right distance? Is the woods section long enough (he said "a minute")?
- **Daniel tried it on v 12p: "its great!"** Steps 1–4 of 6 done (1 road + driving, 2 answer gates, 3 bots, 4 gifts), plus real 3D. Still to do: 5 multiplayer polish, 6 polish (sounds, podium).
- **Daniel played v 13d (2026-11-14): "It's very good."** He asked for a list of changes, built in **v 2026-11-14a** (he played it and sent the second list above; some of 14a was changed again by it):
  - **Tilt steering removed** (hard to tilt and watch at once). Touch only.
  - **Skid:** double-tap a side and hold (Shift on a computer). The sled swings round almost twice as far and faster, top speed drops to 72%. All `skid…` settings in `RACE`.
  - **Start hint:** a dashed circle on each side + "hold to turn / double-tap and hold to skid", through the countdown and 5 s after Go.
  - **Camera:** higher and looking down more (`camHeight` 13, was 6.6; `camBack` 16; looks 26 ahead; lens 62°).
  - **Gift gates instead of gift boxes:** every right answer at a gate = boost + a gift. 6 new small gates, one on the no-jump way round each island (13 gates in all). Boxes are gone.
  - **Rimon:** big button throws it ahead (arc, explodes where it lands), small "Drop" button leaves it behind (explodes when a sled comes close, or after 25 s). Wide blast, spins out everyone in it.
  - **Sled + rider rounder:** built from smooth balls and pipes.
  - **Softer sounds:** crash, sleds bumping, and being hit are soft thuds/hisses now (no beeps).
  - Claude's choices (Daniel didn't pick): big gates give gifts too; hands full = keep the old gift; a thrown rimon can't hurt its thrower; 💣 icon.
- **v 2026-11-13d (Daniel asked: step 4, plus "realistic and fun, like a kart game", sled sitting on the landscape, plenty of jumps, alternate paths, a jump into the Kinneret). Headless-tested (whole races by an autopilot + screenshots), NOT yet tried by Daniel:**
  - **Gift boxes:** rows of 🎁 across the path (about every 240 segments, back 5 s after being taken). One gift at a time: 🍌 banana peel (dropped behind; whoever slides over it spins out) or 🥭 mango (flies ahead down the path, spins out the first sled it hits). In front you mostly get peels, further back mostly mangoes. Use it with the big round button on the right, or Space. A hit = spinning for 1 s at 35% speed, then safe for 2.5 s. Bots take and use them too.
  - **Steering:** in a bend the path turns away, so you steer round it (`curveSteer` 0.5); the sled slides a little before it grips (`grip` 5); `turnRate` 1.8 (was 1.5); only a little steering in the air. **Carve boost:** a whole bend on the path at speed → blue, then golden sparks → a boost when the bend ends.
  - **Sled sits on the landscape:** it tips to match the ground under it (and a ramp); it no longer leans over just because it is turning.
  - **Snow jumps:** about 20 ramps (blue/white bands, orange edge, marker posts): small ones on part of the path, some right across, 2–3 side by side on wide parts. About 1–1.8 s in the air. Fly over rocks and bushes. Land on the path = a short boost. The camera rises with the sled; its shadow stays on the ground.
  - **Alternate paths:** once in every stretch after the first gate (6 times) the path splits round an island of rocks and trees: one way has 2 jumps, the other has 2 rows of gift boxes. The island is slow, like off the path.
  - **The end:** the finish line is at the foot of a big wooden ramp; you fly off it into the Kinneret, splash, and float. Results show 4.5 s after the last player finishes.
  - Autopilot test: a decent player finishes in about 165–180 s; the best bot is 1–5 s behind.
  - Claude's choices (Daniel didn't pick): no question to get a gift; boxes can't be avoided on a normal path; trees no longer stand on the path in sharp bends.
- **Real 3D (2026-11-13, v 2026-11-13a), headless-tested, NOT yet tried on a phone:**
  - `race-3d.js` + three.js: a real 3D mountain. Valley walls rise in the path's dips, the ground falls away on hilltops (views of the valley and the Kinneret), low-poly trees/rocks/cabin/snowmen, 3D sled and rider, 3D gates, far mountains, sky, lake.
  - Falls back to the old flat drawing if a phone can't do 3D. About 160,000 triangles in view; quality drops by itself on slow phones.
  - **Crashes are solid now:** the sled's NOSE hits (`RACE.sledLength`), only a tree's trunk counts (`hit` in `SPRITE_SIZES`), the sled stops, bounces back (`crashBounce`) and is shoved sideways (`crashShove`, `crashShoveTime`); in 3D the tree rocks and snow/leaves burst off. New `crash` sound.
  - Multiplayer data is unchanged (still 10 tiny "where I am" messages a second), so 3D can't add network lag.
  - Known rough edges: a tree right beside the camera can fill a corner of the screen; other sleds' crashes show no tree shake.
- **Daniel raced the bots (v 13b): "Awesome, the racing was great."** He then asked for 5 things, all built 2026-11-13 (v 2026-11-13c), headless-tested, not yet tried by him:
  - **Steering keeps its direction:** steering TURNS the sled (`RACE.turnRate` 1.5) and it keeps gliding that way until you steer back (no swinging back to straight). `RACE.steerReturn` (0) above 0 makes it straighten slowly, if it's too slippery. Bots still use `turnSpeed`. A crash leaves the sled pointing away from what it hit.
  - **Sleds are solid:** `sledsTouch()` (race-track.js). Each phone pushes its OWN sled aside (`bumpShove`), the referee does it for bots. The sled behind is held to the front one's speed until it slides out; the front one gets `bumpBoost`. Phones see each other ~0.1 s late, so it's "a bit of bumping", not exact.
  - **Snowfields:** `RACE.fieldWidth` 4.2 (half-width). The start is one, plus about 1 piece in 5 (`wr > 0.82` in race-track.js, gentler bends there). Trees/rocks are scattered across them (`fieldTrees`). Widths narrow slowly (funnel). `maxSide` is 6 now. Start grid: 4 sleds per row.
  - **Screen stays on:** a wake lock while you're in a room (end of game.js). Not on very old phones.
  - **Snow look (race-3d.js):** the ground uses `groundPaint` (smooth shading + a repeating snow picture, `makeSnowPicture`); snowfields roll gently (`fieldRoll`); every sled leaves runner tracks (`sledTrail`); spray is real 3D puffs (`makeSpray` / `sledSpray`: powder behind, a sheet from the outside runner when turning, lots in deep snow; crash bursts use it too).
- **Bots = race step 3 (2026-11-13, v 2026-11-13b), headless-tested, not yet tried by Daniel:**
  - Computer sleds join when the host taps Start, until there are `RACE.bots` (4) sleds; they leave when everyone returns to the lobby. Names 🤖 גַּל / נֹעָה / טַל.
  - The referee drives them (`raceMoveBot` in race-server.js; players with `bot: true`, ids `robot1`…): lanes, dodging trees (better bots look further ahead), 60% right at gates (`botRight`), speeds from `botSkill`, and they ease off / push harder to stay near the best player (`botCatchUp`).
  - The race ends when every PLAYER has finished; the 25-second "hurry up" clock starts with the first player, never a bot.
  - Claude's choices (Daniel didn't pick): 4 sleds total, same bots at every level.
  - Also: tilt steering more sensitive (`tiltFull` 16, was 25; dead zone 2). After a crash you can always steer a bit (`slowSteer`), crashes beside the path push you back toward it, and trees beside the path stand further from its edge.
- For 1+ players, no teams (`teams: false`). The lobby shows one racer list and a "Start the race!" button (`startText`). Lobby parts marked `data-modes="ctf"` / `"race"` show only for that game.
- **The course:** one downhill ride from snowy Mt Hermon to the Kinneret, no laps, about 3 minutes.
  - Curvy, with hills and dips (`RACE.hills`).
  - Wide most of the way (`pathWidth`), very wide in places (`wideWidth`), now and then narrow (`narrowWidth`).
  - 7 gates, about 23 s apart (`gateCount`, `gateGap`), each on a straight, wide stretch.
  - Snow on the ground melts from 12% to 40% of the way down; the path stays snowy until the beach. The finish is on the beach.
  - Trees: oaks, bushes, basalt rocks, olives, almonds in blossom, palms (no pines). Trees and rocks also stand on the path (`treesOnPath`).
- **Answer gates:**
  - The English word is on the sign, with a Hebrew answer over each of the 3 lanes. The lane you pass through is your answer.
  - Right = boost, wrong = slowed, off the path = missed (not saved).
  - Answers are saved through `recordAnswer` and `autoLevelAnswer`. A compact panel at the top repeats the question.
- **Steering:**
  - Hold the left or right half of the screen, OR tilt the phone (👆/📱 button; the choice is saved).
  - Steering turns the sled (`turnRate`, `maxTurn`; it keeps its direction, see above), and the view turns part of the way with it (`cameraTurn` 0.35; Daniel: 0.6 was "a little too much").
  - Curves push you outward a little.
- **The sled:** rustic wood, tipped nose-down (`nose` in `drawSled`; Daniel asked for it). The rider has a knitted kippah, a tallit-striped scarf, tzitzit, and an Israeli flag.
- **Tilt steering: Daniel says great, better than tapping (2026-11-13).** Not tested yet: 3D on real phones (speed!), 2 phones racing each other, tilt on an iPhone.

## Tested by Daniel on 2026-11-12
- **Logs protect hiders + same log = see each other** (2 players): "really fun".
- **Mastery % on the dashboard:** "looks good".
- **Voice on the Pixel:** fixed by restarting the phone (not our code). The voice-problem message now suggests restarting.
- **Auto-sideways (Android) + messages + moved controls (v 12b):** "PERFECT".
- **Hand-written B levels (v 12d):** "great". Checkpoints are in; Daniel hasn't played one yet.

## Built + uploaded, not yet tested on phones
- **2026-11-12 step 1 (v 2026-11-12a):** spear breaks after one stab, an enemy OR the speed box (`breakSpear` in ctf-server.js, `oneUse`), and is longer (`length` 95, was 58); ninja stars 5 for 3 questions; grenades 2 for 3; own SVG pictures for stick + grenade (`ITEM_PICS` + `setItemIcon()` in rules.js, item field `pic`; the emoji is still used in text messages); voice-problem message says to restart the phone (that fixed Daniel's Pixel).
- **2026-11-12 messages + controls (v 2026-11-12b):** messages stack (up to 3, newest at the bottom), stay 6 s, bigger text (`MESSAGES` in rules.js; `showToast` in game.js builds one `.toast` per message in `#toast-area`; the same message again just restarts its clock). Android full screen: `lockSideways()` turns the game sideways at game start; `unlockSideways()` on the home/play screens (the lobby stays sideways). Upright phone in a game → big `#rotate-tip` card for 10 s (tap closes; turning the phone hides it). Joystick resting spot moved in (120px from left, 100px from bottom); action buttons + toolbar moved in (right 56px).
- **2026-11-12 step 2 (v 2026-11-12c):** level 17 `level-participles` ("Adjectives from verbs", פָּתוּחַ/סָגוּר/כָּתוּב… vs. action vs. passive; 8 short + 11 sentences). Root decks כ־ת־ב, ש־א־ל, ס־פ־ר got their describing words; new root decks `root-pth-sgr`, `root-shbr`, `root-lbsh-ahv`.
- **2026-11-12 learning update (v 2026-11-12d), Daniel's request "B = real hand-written lists":**
  - `levels-b.js` (new, loads before words.js): `LEVEL_B[level id]` = 13–14 hand-written items per level 2–20 combining that topic with earlier ones (~4–5 short + sentences). Playing B = that list + 5 random A words + 5 earlier words (`REVIEW_MIX`). B mastery = its own list. B names: "<topic> + earlier topics".
  - Review checkpoints ✅1–✅5 after 5B, 10B, 13B, 17B, 20B (`CHECKPOINTS` in words.js): 30 questions (`CHECKPOINT_QUESTIONS`), at least 1 from every earlier level, rest random. Mastery = every earlier A+B word (word records are shared, so they also count toward each level).
  - Levels 18–20 (`level-real-life`, `level-real-stories`, `level-real-plans`): "real sentences" combining everything.
  - Premade decks `tense-past` ⏪ + `tense-future` ⏩ (48 each, 19 verbs, `kind: "tense"`, own dashboard heading).
  - Content written by Claude helpers; all checked by script (no wrong = right, no same English with two Hebrew answers). A few too-correct wrong answers were replaced. Nikud not checked by a teacher. New (not taught before): לְ/אֶל + pronoun (מְחַכָּה לָנוּ, הִתְקַשְּׁרָה אֵלַי) in 18–20, used with אוֹתָנוּ/אוֹתִי as the trap.
  - Known older nikud question: words.js writes "הַחָתוּל" in some wrong answers; standard is "הֶחָתוּל".
- **2026-11-12 (v 2026-11-12e):** Daniel loves the auto-sideways + the B levels. Big tense decks moved right after the theme decks (dashboard order = TOPIC_DECKS order, a heading each time `kind` changes). Every root deck now has its describing words where the root has a common one (מְלֻמָּד, מְדֻבָּר, מְעֻבָּד, אָכִיל, שָׁתוּי, קָרִיא, נִשְׁמָע, נִרְאֶה/רָאוּי, נָתוּן/נְתוּנִים). ה־ל־ך + ב־ו־א and ח־כ־ה + ע־ז־ר have no common one, so none added.
- **2026-11-12 (v 2026-11-12f):** Daniel: root decks needed much more practice + context. Every root deck now 53–62 questions (all present forms, describing words m/f/plural, more nouns, ~60% everyday sentences, ~30% short). "Big decks" renamed **Key concepts** (`מֻשָּׂגֵי מַפְתֵּחַ`): past 105, future 103. Written by 7 Claude helpers, script-checked (no repeats, no wrong = right); nikud not teacher-checked. Grandma spelled סַבְתָּא everywhere.
- **2026-11-12 (v 2026-11-12g):** Daniel: root decks keep ONLY the main verb pattern (other patterns may get their own decks later). Removed 21: lend (הִפְעִיל), bring (הִפְעִיל), get dressed + see you/goodbye (הִתְפַּעֵל), it opened/closed/broke + is called (נִפְעַל), desert (מִדְבָּר). Kept the approved describing words (מְדֻבָּר, נִשְׁמָע, נִרְאֶה, מְאֹהָב…). Every root deck 51–62. Daniel changed map.js: `waterSlowdown` 0.2, `bushSlowdown` 0.4 (uploaded). Gotcha: VS Code saved an OLD open copy of words.js over the new one at 14:51; restored from the upload. Before editing, compare the project folder with the repo clone.
- **2026-11-12 (v 2026-11-12h): root decks grouped by verb pattern.** Every root/conj deck has `pattern` ("paal" / "piel"; list `VERB_PATTERNS` in words.js). Dashboard + lobby: Themes → Key concepts → בִּנְיַן פָּעַל → בִּנְיַן פִּעֵל (`premadeSections()`, `sortPremadeDecks()`; lobby = one dropdown group per section). The 3 mixed decks were split: `root-lmd` (learn, פָּעַל) + `root-lmd-teach` (teach, פִּעֵל); `root-spr` (tell, פִּעֵל) + `root-spr-count` (count, book, פָּעַל); `root-hkh-azr` → `root-hkh` (wait, פִּעֵל) + `root-azr` (help, פָּעַל). A saved class pick of the old `root-hkh-azr` falls back to Auto.
- **2026-11-12 (v 2026-11-12i):** the 6 split decks topped up to 50 questions each (130 new, by 3 Claude helpers; script-checked; Claude replaced 3 borderline לְ-instead-of-אֶת wrong answers and fixed סַבְתָּא). Not teacher-checked; helpers flagged עֲזַרְתֶּם, תַּעַזְרִי/יַעַזְרוּ, סְפֹר!/סִפְרִי!, בָּאֻלְפָּן, הַשָּׁנָה נִלְמַד (looks like נִפְעַל).
- **2026-11-12 (v 2026-11-12j): Capture the Flag split out so more games can plug in.** `server.js` + `game.js` = shared; `ctf-server.js` + `ctf-game.js` + `ctf-draw.js` (was draw.js) = Capture the Flag. Shared code asks `serverGame()` / `phoneGame()` (see AGENTS.md for the questions). Headless: a scripted game (join, buy, KO, freeze, 3 points, winner, lobby, leave, home) gave IDENTICAL results on the old and new code. Fixed on the way: the loop now starts on `DOMContentLoaded` (it ran one frame before ctf-game.js loaded). Not yet played on 2 real phones.
- Keep each level's mix of short and long questions (Daniel likes it).
- **Step 6: logs protect hiders (2026-11-11, v 11-11d), tested (see above).** Headless-tested (17 checks). In `ctf-server.js`: `logOf`, `safeInLog`, `outThroughEnd`, `logAllowsHit`. A hider is safe from stick, hammer, spear, rock, stars (shots fly over; `shot.ownerLog`). Pomegranates still hit hiders. From inside: melee only reaches enemies/box past an open end; spear only if the tip is past an end; throws only within `LOG.throwAngle` (20°, Daniel's pick) of the log's line (`throwFitsLog` in `rules.js`), else a toast + red aim line. Same log = can fight each other.
- **Same log = see each other:** `p.inLog` is a log number (1, 2, 3…; 0 = not hiding). `myLogNumber()` in `ctf-game.js`. Others in MY log are drawn faint and show on the minimap.
- **Older iPhones:** `inset: 0` replaced with top/right/bottom/left in `style.css` (a friend's iPhone showed a question with no answers). Quiz answers are built BEFORE the voice starts. Not confirmed yet.
- **`reportProblem()` (rules.js):** shows "⚠️ Problem: … (v …)" for unexpected errors (at most 3 different ones).
- **Sturdier voice (`speech.js`):** prefers on-phone voices, cancels only when really talking, 250 ms wait after a real stop, 3 tries per line (chosen voice → phone's voice → normal speed + Hebrew without nikud), and one "🗣️ English/Hebrew voice problem: …" message per language.

## Known problem
- None right now. (The Pixel voice problem was fixed by restarting the phone, 2026-11-12.)

## Older items still waiting for Daniel
- **Privacy page line about MyMemory:** Daniel should read it.
- **Not yet confirmed:** the iPhone 2× zoom fix, and full screen on Android.

## Key decisions
- **2 games for now** (Daniel, 2026-11-16: "2 games is plenty for now"; it was "exactly 3" on 2026-11-12): Mt Hermon Racing (`race`) first, Capture the Flag (`ctf`) second. Each plugs into the shared code through `SERVER_GAMES` / `PHONE_GAMES`; no general plugin system needed. The modes screen stays hand-written: turn a "Coming soon" button into the new game's button.
- **Root decks: one verb pattern per deck**, grouped by pattern. Other patterns (נִפְעַל, הִפְעִיל, הִתְפַּעֵל) get their own decks + a line in `VERB_PATTERNS`.
- **Claude uploads every tested change without asking** (Daniel: "always upload").
- **PeerJS with the host as referee.** Free, no game server. If the host leaves, the room closes.
- **GitHub Pages, uploaded by Claude with git (since 2026-11-10).** See Deploy in `AGENTS.md`.
- **Supabase for logins and data.** The URL and publishable key in `account.js` are public by design. Never add the secret/service_role key.
- **Teacher features will be paid later.** For now the dashboard is free for anyone logged in. Later, lock the dashboard door (and the `decks` table) behind a paid account; nothing else should need to change.
- **Payments plan (talked through 2026-11-17, nothing built; beta testing only for now):** Daniel leans toward a "merchant of record" (Lemon Squeezy or Paddle: they are the seller, so they handle VAT / sales tax everywhere; about 5% + 50¢ a sale, no setup fee; check current prices). Same website link. Flow: "Upgrade" on the dashboard → their checkout page → their webhook → a Supabase Edge Function marks the account paid → the dashboard and the `decks` table rules check that mark. First secret key: it lives in Supabase, never in the game files. Undecided: monthly / yearly / one-time, a manual "mark as paid" for schools that pay by invoice, terms + refund policy, a payments section on the privacy page. Daniel should ask an accountant about registering a business and income tax before launch.
- **Class game = room hosted from the dashboard.** That's how the game knows the host is a teacher.
- **Normal rooms show only Auto + levels.** Premade decks and own decks are teacher tools.
- **Teacher decks are private in Supabase**, so the host's phone sends the words to the other players. Joiners never read the database.
- **Hebrew first, to get players reading Hebrew.** The quiz still shows the English word, because its Hebrew is the answer.
- **Sign-in link instead of a typed code** (Supabase's email text can't be edited without custom SMTP). Later: Resend plus our own domain.
- **Auto is per player, not per room.** Saved choices: `golan-my-level` (my level in normal rooms), `golan-deck-v2` (the teacher's class-game pick).
- **MyMemory for auto-translate**, sending the Hebrew as typed (stripping nikud gave worse results: "שלחן" → "desktop"). Switch to Google Translate (needs billing + a server piece) if it isn't good enough.
- **"We" wrong answers never include the other gender. "I" wrong answers do.**
- **Interface Hebrew uses dictionary nikud spelling**, the same as `words.js`.

## Gotchas
- School Wi-Fi may block connections; mobile data is the fallback.
- The host's copy of the game decides the rules and words, and each phone needs the new files. Upload, then refresh every phone. (A phone with an old `words.js` drops a teacher's wrong answers.)
- Changing a sentence's English or Hebrew resets it in everyone's flashcard memory (the key is `english|hebrew`).
- Supabase's free email sender allows only a few emails per hour.
- MyMemory's free limit is about 5,000 letters a day per computer. Single words translate well; sentences are hit-and-miss. Single English words are lowercased (so "Jerusalem" would need fixing).
- Sign-in links open in the phone's default browser.
- Popups that can open over a screen need a z-index above 30.
- Phones only allow sound (Web Audio and speech) after a FINISHED tap (`pointerup`, `touchend`, `click`), not `pointerdown`. iPhones mute Web Audio with the silent switch unless `navigator.audioSession.type = "playback"` (sound.js).
- Older iPhones (before iOS 14.5) ignore `inset` in CSS: write `top: 0; right: 0; bottom: 0; left: 0;` instead. Avoid other new CSS/JS too (`??` is the newest thing the game uses, iOS 13.4).
- Phones keep old saved copies of files: bump `GAME_VERSION` + the `?v=` tags on every upload (see Deploy in AGENTS.md).
- iPhones ignore `hidden` on `<option>`/`<optgroup>`, so the deck list adds and removes whole groups instead.
- Headless Edge testing:
  - For a test page, copy `index.html` with a `<base href="file:///…/battle-of-the-golan/">` and an extra `<script>` at the end, run it with `--dump-dom`, and capture the output directly. `Start-Process` redirection came back empty.
  - Git Bash garbles Hebrew in command lines (curl showed "???"). Use PowerShell for anything with Hebrew text.
  - Use `--enable-logging=stderr` to see real errors.
  - Add `--user-data-dir=<scratchpad>\edgeprofile` and pipe to `Out-String`. Without its own profile, headless Edge hands off to the Edge that's already open and prints nothing.
  - Level ids ≠ level numbers from 11 on (`level-object-pronouns` = 11A, `level-11` = 12A …). Ids never change, so saved Auto levels stay put. Add new levels with a name-style id.
  - Use `-Infinity` (not 0) for "never happened" timestamps.
  - Gameplay tests: `serverReset` + `serverAddPlayer` + `serverStartGame`, then loop `update(dt)`, `serverUpdate(dt)`, `applySnapshot(serverSnapshot())`. Move messages are throttled to 50 ms of REAL time, so in a fast test loop the referee keeps an old position.
  - Screenshots: call `update()` + `render()` yourself in a `setInterval`, or you only see the first frame.
- After changing the map, re-run a layout check: nothing within (radius + 25) of a path, (radius + 60) of a river, or inside a base. Only edit the LEFT half in `map.js`; the right half is mirrored.
- Players inside a log: `myLog` (this phone) / `p.inLog` (from the referee). `resetTimers()` clears `myLog`.
- `MAP.logs` grows during a game (tree logs). The map's own logs are always the first `MAP_LOG_COUNT`; never sort or reorder `MAP.logs`, because log numbers (`inLog`) are positions in it.
- Headless tests that jump `server.time` forward must refresh every player's `lastSeen`, or the referee removes them as "silent" (this fooled a test on 2026-11-11). Team balancing can also put a 3rd test player on the wrong team: set `team` by hand.
- No Python and no Node on this computer. Use PowerShell or Edit for scripted changes.
- Race gotchas:
  - A gate needs `segments[gate.index].gate = gate`, or it isn't drawn (this happened once: "bring back the physical gates").
  - The camera must stay above the highest ground between it and the sled, or the screen goes white past a hilltop.
  - Steep, short hills bring that back too: keep hills long (90+ segments).
- Race test driver (rebuilt 2026-11-13, gone with the session): a copy of index.html with a `<base href>` + a test script that sets `client.myId`/`isHost`, calls `serverReset("me", "auto", { mode: "race" })`, `serverAddPlayer`, `serverStartGame`, replaces `steerInput` with an autopilot, and loops `gameTime += dt; serverUpdate(dt); applySnapshot(serverSnapshot()); update(dt)`. Whole race = about 11,000 steps, a few seconds. For numbers: stop the game's own loop (`requestAnimationFrame = () => 0` before it starts) and `--dump-dom`. For screenshots: let the game's loop run (the 2D canvas only shows then) and freeze the moment with `update = () => {}; serverUpdate = () => {}`. Headless Edge needs `--enable-unsafe-swiftshader` for 3D.
- 3D gotchas: the test result lists `spots` (peaks, dips, ridges, valleys by segment) for screenshots. `P3.z` must keep going down (heading stays under 90°, now max 65°): `landAt` relies on it. The mountain is sunk 2.5 under the path strip so they never flicker.
- Git Bash heredocs break on some quotes in JS ("unexpected EOF"). Write the code with the Write tool, then splice it in.
