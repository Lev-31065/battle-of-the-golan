# Next session

## 2026-12-09
- Live version: **v 2026-12-09b**: pigeon + eagle gifts, gifts by place (middle = ~40% pigeons/penguins, back = ~35% eagles), slipstream, slower spin recovery, bigger rimon blast. Before that, **12-09a**: smooth turning past the limit, back-to-path button only when really off the path, gate gifts replace what you hold, 40% penguins when not first, a 2nd penguin goes for 2nd place while the leader is dragged, skip a gate if far off the path (close = bounced).
- **12-09c** live: penguin drags away from paths further down, penguins/pigeons claim sleds in order, eagles only 6th/7th, fewer pigeons, 15 gates (3 at the end instead of 5).
- **Looks answers (Daniel 2026-12-09):** kippa look, cost 25 (cheapest); Ninja second cheapest, a normal round character just dressed differently; tractor/horse = looks only, same speed; make legs/wheels look like they move; remove Cool kid, Cowboy, King (pickers go back to "Just me").
- **12-09d** live (the looks step, headless-tested + screenshots, NOT yet tried by Daniel): looks are now Just me 0, Kippah 25, Ninja 50, Farmer 100 (rides a tractor, wheels turn), Wizard 250 (two birds fly round him), Archer 400 (rides a horse, legs trot; cloak back is round now, no fishy point). Cool kid, Cowboy, King removed (wearers fall back to Just me). The picker shows the 3D race look (`race3dLookPicture`). Claude's choice: the race's default rider now wears a wool hat with a pom-pom (so "Kippah" is something you unlock); tallit scarf + tzitzit come with the Kippah look.
- **12-09e** live (Daniel's answer): no Kippah card any more. The NORMAL player depends on the masculine/feminine choice (`myGender`): masculine = kippah (race: kippah + tallit scarf + tzitzit; CTF: kippah on the head), feminine = race wool hat, CTF nothing. `myLook()` sends hidden look "kippa" for masculine; `myPickedLook()` is what the picker marks. Ninja is now the cheapest look (25).
- **12-09f** live (Daniel tried the tractor + horse, loved them): tractor wheels sit closer in on visible axles (3D + CTF); the horse gallops (leg speed follows sled speed, body + rider bounce each stride) and tucks its legs in a jump; ~1/4 of race bots ride a tractor, ~1/4 a horse (CTF bots not yet: ask Daniel); a mango spins you 2.2 s (was 1 s, `mangoSpinTime`); a rimon now spins EVERY sled in the blast, even one hit a moment ago (not eagle-carried / penguin-dragged ones).
- Test rig now lives in the 2026-12-09 scratchpad (`.../claude/s/853560325200/scratchpad/rig`). `t-common.js` must override `raceEasy = () => false` and `steerInput` (headless localStorage fails = easy mode on).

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
