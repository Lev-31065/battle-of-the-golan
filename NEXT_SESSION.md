# Next session

## Where we stopped (2026-12-13)
- Live version: **v 2026-12-13s** (13s: compact shop, Start → Acceleration; 13r: only a first try counts, stricter Auto placement + Spanish placement restarts once, Easy mode switch; 13q: hit question no longer comes back next race, "known well" needs a score of 4, slower Auto once placed, 8 more Spanish word levels, first-race self-steering question, penguin drags you clear of every path, 20% speed while hit; 13p: thrown rimon flies straight, faster, 1 s fuse; corner buttons work during questions; slower while hit; 13o: skis turn more than the rider, each sled flies the flag of its player's course; 13n: Spanish number + word-only levels first, Hebrew numbers level; 13m: the Spanish course: 30 levels, 1,895 A + 410 B, its own Auto level, Spanish voice; 13l: hayloft window removed, bigger and brighter ⭐ sign, bigger feed bin and board; 13k: private room screen has a "🔒 Private room" title, Join a friend's room first, a quieter Create a room under it; 13j: ⭐ points and 🌾 kg PAINTED on old wooden boards: over the barn door and on a bigger feed bin (`FARM_SIGNS`, `farmSigns`); 13i: picture shortcuts, picture-only shortcuts 🌐 🔒 🗂️ beside ☰ (🗂️ = logged in + Hebrew course); 13h: language picker open to everyone (`COURSES_OPEN = true`), "Pick language to learn", 🇪🇸 flag, Looks tile removed from the ☰ menu (Looks are in the shop); 13g: language courses step 1, testers only with `?courses`; 13f: nicer farm graphics; 13e: no cracks between ground chunks, mountain built further out, small rocks ask a question, farm animals free; 13d: penguin button back after 15 s, auto-return at 300; 13c: fewer edge trees, corn 200 g + one toast, no boulder corn, vehicle weight + jumps, feather icon, /h labels) (https://lev-31065.github.io/battle-of-the-golan/). Everything built since 2026-12-10h is summed up at the top of STATE.md ("Latest").
- Daniel on 13c/d: "it's better for now" (fewer trees, boundaries). Corn: "great". Boulders: no corn (done).
- The game will mostly be Mt Hermon Racing. CTF just has to keep working.

. Daniel tests 13q: a Spanish game on Auto (does it start easy, does it move back down?), the self-steering question (clear the site data or use a new guest to see it), penguin catches near zigzags.
1. Daniel tests 13e on his phone: cracks/seams, the wider mountain, rock questions, the free farm animals. If a crack is still there, ask for a screenshot of where.
2. **NEW BIG PROJECT: two more courses** (Daniel 2026-12-13; he has testers for both; "we have time"):
   - **Spanish, learned from English** and **German, learned from Hebrew**. Claude writes ALL the levels (Daniel knows neither language).
   - Each needs the full range before testers see it: very easy → advanced, about like the Hebrew course (30 levels: ~2,100 A entries + ~330 hand-written B lines, B reviews, checkpoints, Auto).
   - Own curriculum per language (not a copy of the Hebrew order). Spanish: articles + gender, ser/estar, present, gustar, preterite vs imperfect, future, reflexives, commands, subjunctive… German: articles + cases, word order (verb second, verb at the end), separable verbs, Perfekt, modal verbs, dative/accusative prepositions, adjective endings, Präteritum, Konjunktiv II…
   - Daniel's answers (2026-12-13): **Latin American** Spanish. Guests and new log-ins pick the language on the farm; later the ☰ menu changes it. German course = German + Hebrew only (no English): Hebrew replaces the English line, German replaces the Hebrew line. Spanish course: Spanish replaces the Hebrew line. Not word-for-word translations.
   - ✅ **Step 1 done (13g):** course setting, picker, the whole interface in Spanish and German (course.js, ui-text.js; see STATE.md). Test link: https://lev-31065.github.io/battle-of-the-golan/?courses
   - ✅ **Step 2 + Spanish content done (13m):** levels-es.js (5 writers, then checked: 0 format problems, repeats removed). See STATE.md "Latest".
   - **Next:** Daniel + Spanish testers try it (☰ → 🌐 → Español). A Spanish teacher should skim it, especially the lines the writers flagged: level 7 ser/estar edge cases (está aburrida, ¿Dónde es el baño?), "Estamos esperando por el autobús" as wrong, le/la as wrong objects (accepted in Spain), level 26 "I had to study (and I did)", made-up wrong forms (hacido, venirán), accent-only pairs (tú/tu, sé/se, hable/hablé, llegue/llegué).
   - **Then German** (from Hebrew): same way (a `levels-de.js` like levels-es.js, `ANSWER_LANG` "de", an `autoDe` slot, the quiz prompt is Hebrew for a German learner, RTL prompt / LTR answers).
3. **Farm step 4:** log-in nudges for guests on the farm.
4. **Daily goals** (e.g. "learn 10 words today" for bonus points or food).
5. A Hebrew teacher should check levels 24–30 (end of words.js and levels-b.js): nikud and the tricky wrong answers.
6. Older open items: easy-mode shortcuts for little kids. Maybe more Auto content later.

## Notes
- Mount powers are ON HOLD (the vehicle stats replaced that idea).
- Banana/anona code still exists but is never handed out.
- Daniel set the MOUNTS prices himself (skis 100, snowboard 40, tractor 100, bobsled 150): keep them.
- A 3D thing whose rotation becomes NaN silently disappears (the corn's id was a string: use a number `phase`).
- Headless screenshots of the race show an old frame: copy the game3d canvas into a 2D canvas right after `render()`. Headless screenshots don't show the flat 2D layer over the 3D race.
- Supabase doesn't load in headless Edge (`supa` is null): tests must make a fake `supa`.
- The penguin test (t-ep1.js) is flaky: random, also fails on the live code.
- Corn tests: the test's own steering can miss a far stalk on a bend. Set `s.x = me.x` to check collecting.
- Headless Edge at a small window cuts panel edges, and can't make windows under ~500 px (screenshot at 512 and shrink).

## Reminders for Claude
- Spanish content: edit the parts in the scratchpad (es/part1..5.js + header.js, then es/build.sh) only if they still exist; otherwise edit levels-es.js directly. Test rig: rig/run.sh <he|es|de|none> <test.js> [budget] (strips the internet scripts; uses swiftshader; t-es.js checks every Spanish line), rig/shot.sh = screenshot.
- End every reply with a short "Next steps". Upload every tested change without asking.
- Never upload the `supabase` folder (Daniel's local `usage.sql` has his email in it). Never write his email into a project file.
- ⚠️ Daniel edits rules.js in VS Code: an editor save once put GAME_VERSION back to an old value. Check it before each upload.
- Before copying, compare the project folder with the repo clone (`diff -rq --strip-trailing-cr -x .git -x supabase`); also check "Only in ." for NEW files (copy and `git add` them by name). The folder isn't a git repo: clone Lev-31065/battle-of-the-golan into the scratchpad, copy files in by name, commit, push.
- Version bump: `GAME_VERSION` in rules.js + every `?v=` in index.html (30 since 13m).
- New interface text? Add a line for it to `UI_TEXT` in ui-text.js (English | Spanish | German), or it shows only the native line in the other courses. Never declare a global that another file already has (course.js's `HEBREW_LETTERS` once broke all of decks.js: now `UI_HEBREW_LETTERS`).
- Course tests: `run-c.sh <src> <test.js> <course|none|pick> [png]` sets the course before the page loads (t-course.js, t-course2.js, t-ctf-es.js).
- No `node` and no `python` on this computer. Scripted edits: perl (use `s{…}{…}`, never `|` as delimiter with `||` in the pattern; braces in a replacement break `s{}{}`). Perl patterns with Hebrew fail silently: use the Edit tool for anything with Hebrew, and for anything with `{` `}` in the replacement. After a big Hebrew edit, grep for the replacement character (U+FFFD).
- Test rig (rebuild if the scratchpad is gone): `run.sh <src> <test.js>` copies the game, adds the test script, runs headless Edge through `edge.ps1` and prints `<pre id="out">`; `shot.sh <name> [test.js]` takes screenshots (SIZE=W,H, BUDGET ms; `shot.ps1` uses `--enable-unsafe-swiftshader`). Test helpers: `startRace()`, `step(dt)`, `steerInput = () => window.STEER`, `requestAnimationFrame = () => 0`. A race test must call `useDeck(...)` itself to pick the words.
- GitHub sometimes refuses the connection for a few minutes ("SSL/TLS connection failed"). Retry later.
- In PowerShell, don't name a helper `R` or `rd`. Popups over a screen need z-index 40.
