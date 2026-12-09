# Next session

## Where we stopped (2026-12-09, end of day)
- Live version: **v 2026-12-09o** (https://lev-31065.github.io/battle-of-the-golan/). Today's versions g → o are summed up at the top of STATE.md.
- Last two big things:
  - **Reading levels (12-09m):** 1 = find the same letter, 2 = letter name ("Hey") → letter, 3 = vowels (hear/see "shalom" → pick the Hebrew). Nouns is now level 4. Auto never starts in levels 1–3.
  - **Vehicle picker (12-09n/o):** a sideways strip in the race waiting room. Free: Sled, Snow tube, Horse. Bought: Bobsled 100, Tractor 150. Each has ⏩ start / ⚡ top speed / ❄️ deep snow. Late joiners ride the sled that race.
- Daniel liked the splat questions, the vowel filter for questions, and the fixed penguin.

## Next steps
1. Daniel tries on his phone: levels 1–3 (are the letters clear on the race signs? does the English voice read "shir", "katuv" OK?), the vehicle strip, and how different the vehicles feel. Adjust stats/prices in rules.js `MOUNTS` if needed.
2. Next to build: **companion animals** (only for show, bought with points). Maybe more vehicles to buy (a snowmobile?).
3. Later (Daniel asked): expand Auto with more levels, topics and vocabulary for intermediate learners. Tidy the waiting room. Maybe daily goals.
4. Older open items: easy-mode shortcuts for little kids, an app icon, the log-in card after every game or once per visit.

## Notes
- Mount powers are ON HOLD (the vehicle stats replaced that idea).
- Banana/anona code still exists but is never handed out.
- Headless screenshots don't show the flat 2D layer over the 3D race: check those drawings by pixel or on a plain canvas.

## Reminders for Claude
- End every reply with a short "Next steps". Upload every tested change without asking.
- Never upload the `supabase` folder (Daniel's local `usage.sql` has his email in it). Never write his email into a project file.
- Before copying, compare the project folder with the repo clone (`diff -rq --strip-trailing-cr -x .git -x supabase`). The folder isn't a git repo: clone Lev-31065/battle-of-the-golan into the scratchpad, copy files in by name, commit, push.
- Version bump: `GAME_VERSION` in rules.js + every `?v=` in index.html (26).
- No `node` and no `python` on this computer. Scripted edits: perl (use `s{…}{…}`, never `|` as delimiter with `||` in the pattern; braces in a replacement break `s{}{}`). Use the Edit tool for anything with Hebrew.
- Test rig (rebuild if the scratchpad is gone): `run.sh <src> <test.js>` copies the game, adds the test script, runs headless Edge through `edge.ps1` (PowerShell Start-Process) and prints `<pre id="out">`; `shot.sh` takes screenshots (SIZE=W,H, BUDGET ms). `t-common.js`: `startRace()`, `step(dt)`, `raceEasy = () => false`, `steerInput = () => window.STEER`. Number tests: `requestAnimationFrame = () => 0`. A race test must call `useDeck(...)` itself to pick the words.
- GitHub sometimes refuses the connection for a few minutes ("SSL/TLS connection failed"). Retry later.
- In PowerShell, don't name a helper `R` or `rd`. Popups over a screen need z-index 40.
