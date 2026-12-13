// race-game.js — Mt Hermon Racing on the phone: steering my sled, speeding up and
// slowing down, crashing into trees, the countdown, and the winner screen.
//
// The sled goes forward by itself. Hold the left half of the screen to steer left,
// the right half to steer right (or use the arrow keys / A and D on a computer).
// Hold a SKID button (just inside the steering arrows) = a skid to that side (sharper turns, but slower).
// Also here: bumping into mountain goats, flying off the snow ramps, gifts from the gates (banana peel / mango / rimon), spinning out,
// and the splash into the Kinneret at the end.
// The drawing is in race-draw.js and the track in race-track.js.
// The referee's side is race-server.js. (The questions game.js asks are at the bottom: PHONE_GAMES.race.)

let raceInfo = { startAt: Infinity, finishers: [] }; // from the referee
let mySpeed = 0;          // how fast my sled is going (track units per second)
let mySteer = 0;          // which way my sled points: -1 = turned fully left, 0 = straight down the path, 1 = fully right
let myCarve = 0;          // how hard I am steering right now (-1 … 1): for the snow spray
let bumpAt = -Infinity;   // when I last bumped into another sled
let bumpDir = 1;          // which way that bump pushed me
let raceTurn = 0;         // goes up and down as the track turns (slides the mountains)
let crashAt = -Infinity;  // when I last hit something HARD: a tree or a rock (for the screen shake)
let crashDir = 1;         // which way that crash shoved me: -1 = left, 1 = right
let lastRaceSend = -Infinity; // when I last told the referee where I am (game clock)
let lastCountdown = null; // the last countdown number I beeped for
let myFinishedPlace = 0;  // my place once I've crossed the finish line (0 = still racing)
let inDeepSnow = false;
const snowPuffs = [];     // snow spraying up behind my sled (on the screen only)
let mySledSize = 100;     // how wide my sled is on the screen, in pixels (set while drawing)
let gateQuestion = null;  // the question on the next gate: { z, gate, entry, choices, shownAt, lane, settledAt, tries (how many times I got it wrong), wrong (the lanes I already tried: [true, false, false]) }
let gateFeedback = null;  // after a gate: { kind: "right" / "wrong" / "missed", entry, until }
let lastGateZ = -Infinity; // the last gate I went through (its distance along the race)
let boostUntil = -Infinity; // right answer: faster until this time
let bounceAt = -Infinity;   // wrong answer: when the gate bounced me back up the path…
let bounceFrom = 0;         // …from here…
let bounceTo = 0;           // …to here (distances along the race)
const softHits = new Map(); // the bushes and snowmen I ploughed through lately, and when (so each one only slows me once)
let softAt = -Infinity;     // …and when
let mySlide = 0;          // how fast my sled is sliding sideways right now (road widths per second)
let myAir = 0;            // how high my sled is above the ground (0 = on the ground)
let myVy = 0;             // how fast it is going up (minus = coming down)
let carveTime = 0;        // how long I have been carving round this bend (for the carve boost)
let spinAt = -Infinity;   // when a banana peel or a mango last hit me
let spinFor = RACE.spinTime; // …and how long that spin lasts (a mango: longer. spinLength in rules.js)
let mySpinCount = 0;      // how many hits the referee has counted for me (when it goes up, I spin)
let inWater = false;      // my sled has landed in the Kinneret
let itemUsedAt = -Infinity; // when I last used a gift (so the button hides straight away)
let itemTips = 0;         // how many times the "tap to use it" tip was shown
let lastItem = null;      // the gift I was holding a moment ago
let lastSecret = null;    // the last secret shortcut I found (so its message shows only once)
let roaming = false;      // am I OFF the path, free to go any way I like? (Then the numbers below say where I am on the map.)
let roamX = 0, roamZ = 0; // my spot on the map (map units: a sled is 6 wide)
let roamHeading = 0;      // which way my sled points on the map (radians)
let roamAlt = 0;          // how high my sled is (map units)…
let roamVy = 0;           // …and how fast it is going up (minus = down)
let camExtra = 0, camLast = null, lastRenderAt = 0; // (these keep the camera from jumping when I leave the path or come back to it)
const ROAM = {}, HERE = {}; // (spare spots for trackToWorld and worldToTrack to fill in)
const returnButton = document.getElementById("return-button"); // "back to the path" (only while I am off it)
let leaveY = 0, leaveX = 0; // where I left the path (the "back to the path" button takes me back there)
let camTurn = null;       // which way the camera looks right now (it swings round behind the sled smoothly)
let moveHeading = 0, moveAt = -Infinity; // which way my sled is really moving over the map (radians), and when we last worked it out
let lastMapX = null, lastMapZ = 0;       // where my sled was on the map a moment ago
let anonaUntil = -Infinity; // I ate an anona (a speed boost): faster until this time
let orangeUntil = -Infinity; // I ate an orange (a very fast, very short burst): until this time
let crashPower = 1;       // how hard my last crash was: 0 (crawling) … 1 (fast)
let mySpins = 0;          // spin-outs I started myself (hitting a tree fast) that the referee has not counted yet
let boulderStop = null;   // the boulder I ran into: I am stuck there until I answer its question
// SPLAT (Daniel 2026-12-09): hit by a mango, a rimon or a pigeon, the mess covers my screen (mango
// juice, rimon seeds, feathers) until I answer a question. Meanwhile the sled slows down and
// follows the path by itself (I can't steer while the question is up, so it mustn't crash).
// { kind, blobs (where each splash is drawn) } or null.
let splat = null;
let owedEntry = null; // the word of the owed gate question now up (askOwedGate)
// Gates I rode through while a splat question was up (no bounce: Daniel 2026-12-10). Their questions
// come right after the splat one, with the mess still on the screen; a right answer = that gate's boost and gift.
const owedGates = [];
const SPLAT_KINDS = new Set(["mango", "rimon", "pigeon"]);
const bouldersDone = new Set(); // the boulders I already answered (their ids): they can not stop me again this race
const hardHits = new Map(); // the trees and rocks I hit lately, and when (for a moment they can not stop me again)
let mySkid = false;       // am I skidding right now? (holding a skid button)
let steerLimit = 1;       // how far my sled may swing round right now (1 normally, more in a skid)
let pushPast = 0;        // how long I have held the arrow with my sled turned as far as the path allows (then it turns further: RACE.turnPast)
let turnBlendAt = -Infinity, turnBlendBy = 0; // (just broke free to turn further, or came back onto the path: how the drawing of the sled is eased across, see raceRender)
let turnBlendRoam = false, turnBlendWas = null; // (…roaming or not, and which way the sled was drawn, in the last frame drawn)
let eagleAt = -Infinity, eagleFromX = 0, eagleStopY = 0, eagleSpeedNow = 0, myEagleCount = 0; // an EAGLE is carrying me: since when, from where sideways, where it puts me down, how fast (eagleStart)
let draftFor = 0, drafting = false, draftTips = 0; // SLIPSTREAM: how long I have been right behind a sled, am I getting its speed now, how often the tip showed
let dragHeading = 0; const DRAG_HERE = { x: 0, z: 0, heading: 0 }; // (which way the path ran where a penguin caught me: it drags me across that)
let dragAt = -Infinity, dragDir = 0, myDragCount = 0; // a PENGUIN caught me: when, which way it drags me (-1 left, 1 right), and how many times it has happened (the referee counts)
let dragTime = 0, dragPull = 0, dragKeep = 1, dragTurn = Math.PI / 2; // (how long, how fast, how slowed, and which way round from straight ahead this drag is)
let dragFull = 0, dragMore = false, dragAway = false, dragGapBest = -Infinity, dragGapAt = 0; // (the drag time the referee gave, and: is it still checking it got me far enough from every path?)
let penguinStranded = false; // a penguin dragged me off the path: no "back to the path" button until I ride back onto it myself, or RACE.penguinButtonWait seconds go by
let penguinAt = -Infinity;   // when that penguin caught me
function penguinLocked() { return penguinStranded && gameTime - penguinAt < RACE.penguinButtonWait; } // (the button is still hidden)
let offPathAt = null;      // roaming: since when I have been off the path (null = on it: just turned further than it allows)
const seenBooms = new Set(); // the rimon explosions this phone has already shown (their ids)
const goatHits = new Map();  // the goats that were bumped lately: goat id → { at (when), dir (which way it flew: -1 left, 1 right) }
const GOAT = { x: 0, z: 0, facing: 1 }; // (a spare spot for goatSpot to fill in)
const otherSleds = new Map(); // what this phone remembers about the other sleds: id → { air, spinCount, spinAt }
const flight = { y: 0, x: 0, speed: 0, air: 0, vy: 0 }; // (my sled, the way sledFlight in race-track.js wants it)
const itemButton = document.getElementById("item-button");
const itemIcon = document.getElementById("item-icon");
const itemLabel = document.getElementById("item-label");
const dropButton = document.getElementById("drop-button"); // (a rimon only: drop it behind me instead of throwing it)
const ITEM_NAMES = {
  banana: { icon: "🍌", en: "Banana peel", he: "קְלִפַּת בָּנָנָה", tipEn: "🍌 A banana peel! Tap the button to drop it behind you", tipHe: "🍌 קְלִפַּת בָּנָנָה!" },
  mango: { icon: "🥭", en: "Mango", he: "מַנְגּוֹ", tipEn: "🥭 A mango! Tap the button to throw it ahead", tipHe: "🥭 מַנְגּוֹ!" },
  gas: { icon: "☁️", en: "Gas cloud", he: "עֲנַן גַּז", tipEn: "☁️ Gas! Tap the button: the sleds close behind you will hardly see a thing", tipHe: "☁️ עֲנַן גַּז!" },
  anona: { icon: "🍈", en: "Anona: speed boost", he: "אֲנוֹנָה", tipEn: "🍈 An anona! Tap the button for a burst of speed", tipHe: "🍈 אֲנוֹנָה! מְהִירוּת!" },
  orange: { icon: "🍊", en: "Orange: super burst", he: "תַּפּוּז", tipEn: "🍊 An orange! Tap the button for a very fast, very short burst", tipHe: "🍊 תַּפּוּז! מְהִירוּת עֲנָקִית!" },
  pigeon: { icon: "🕊️", en: "Pigeon", he: "יוֹנָה", tipEn: "🕊️ A pigeon! Tap the button: it flies fast to the sled in FIRST place and makes it spin out", tipHe: "🕊️ יוֹנָה!" },
  eagle: { icon: "🦅", en: "Eagle: fly!", he: "נֶשֶׁר", tipEn: "🦅 An eagle! Tap the button: it picks up your sled and carries it far down the path", tipHe: "🦅 נֶשֶׁר!" },
  penguin: { icon: "🐧", en: "Penguin", he: "פִּינְגְּוִין", tipEn: "🐧 A penguin! Tap the button: it slides all the way to the sled in FIRST place and drags it off the path", tipHe: "🐧 פִּינְגְּוִין!" },
  rimon: { icon: "💣", en: "Throw rimon", he: "לִזְרֹק רִמּוֹן", tipEn: "💣 A rimon! Big button = throw it ahead. Small button = drop it behind you", tipHe: "💣 רִמּוֹן!" },
};
const raceWinnerEl = document.getElementById("winner");

// ---------- Steering ----------
// Every finger on the screen counts: left half = -1 (left), right half = 1 (right).
// A finger can slide across the middle to switch sides.
// SKID: hold one of the two skid buttons in the bottom corners (left button = skid left,
// right button = skid right). The sled swings round much further (sharp bends!), but it
// loses speed. Let go to stop skidding. (On a computer: hold Shift with an arrow key.)
const steerFingers = new Map(); // finger (pointer id) → -1 or 1
const skidFingers = new Map();  // a finger on a skid button → -1 (the left button) or 1 (the right one)
const skidButtons = { "-1": document.getElementById("skid-left"), "1": document.getElementById("skid-right") };
for (const side of [-1, 1]) {
  skidButtons[side].addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (client.mode === "race" && client.phase === "playing") skidFingers.set(event.pointerId, side);
  });
}

// Which way I am asking to skid: -1 = left, 1 = right, 0 = not skidding.
function skidInput() {
  let side = 0;
  for (const s of skidFingers.values()) side += s;
  if (keysDown.has("shift")) side += keyboardDirection().x;
  return Math.sign(side);
}

// ---------- Easy mode ----------
// For little kids: the sled follows the path by itself, and the two arrows only CHANGE LANES.
// The lanes go right across the path, however wide it is (RACE.easyLane apart): 3 on a normal
// stretch, more on a wide one, so there is always room to get round another sled.
// Close to a gate there are exactly 3 lanes: the three answers.
// Where the path splits round an island, the lane you are in picks the way round (so you can
// take either way, also the rocky shortcut down the mountain face).
// SECRET SHORTCUTS (the trails, and the gaps in the rocks on a zigzag): when one is coming up,
// the arrow on its side glows gold. Be in the lane at that edge and press that arrow once
// more, and the sled takes the shortcut by itself.
// No skidding and no steering off the path. Gifts, boosts and everything else work the same.
// It is ON by itself for players who are not logged in, and OFF for players who are. The
// "Easy mode" button in the race lobby switches it, and the phone remembers that choice.
const EASY_KEY = "golan-race-easy";
const easyButton = document.getElementById("easy-button");
const steerPads = { "-1": document.getElementById("steer-left"), "1": document.getElementById("steer-right") };
let easyMode = false;     // is THIS race in easy mode? (decided when the race starts)
let easyLane = 0;         // the lane I picked: 0 = the middle of the path, -1 = one lane to the left, 2 = two lanes to the right…
let easyAtGate = false;   // close to a gate? Then there are only 3 lanes (-2, 0, 2: its three answers)
let easyPlan = null;      // a secret shortcut I asked for (one of easyShortcuts()): the sled takes it when it gets there
let easyRide = null;      // the secret shortcut my sled is riding right now: { line (points on the map), at (how far along each point is), s (how far I am), … }
let easyCuts = null;      // (the list of secret shortcuts, worked out once)
let easySide = 0;        // which way round an island I am going (-1 left, 1 right, 0 = no island near)
let easyPressed = 0;      // the arrow that is held right now (so one press = one lane)
let easyRepeatAt = 0;     // …and when holding it changes lane again
let easyShown = null;     // (what the lobby button says right now, so we only rewrite it when it changes)

// Does this player want easy mode? (Their saved choice, or: yes for guests, no for logged-in players.)
function raceEasy() {
  let saved = null;
  try { saved = localStorage.getItem(EASY_KEY); } catch (error) { /* (private browsing: no saved choice) */ }
  if (saved === "1" || saved === "0") return saved === "1";
  return !(typeof account !== "undefined" && account.user);
}
easyButton.addEventListener("click", () => {
  const now = !raceEasy();
  try { localStorage.setItem(EASY_KEY, now ? "1" : "0"); } catch (error) { /* (it just won't be remembered) */ }
  showEasyButton();
});
function showEasyButton() {
  const on = raceEasy();
  if (easyShown === on) return;
  easyShown = on;
  easyButton.classList.toggle("on", on);
  easyButton.setAttribute("aria-checked", on ? "true" : "false");
  // (A switch, Daniel 2026-12-13: green and slid right = on. Short: it shares a row with the shop button.)
  setBilingual(document.getElementById("easy-label"), "🐣 Easy mode", "מַצָּב קַל");
}

// How many lanes there are on each side of the middle lane here (1 on a normal stretch = 3 lanes in all).
function easyLanes(segment) {
  return Math.max(0, Math.floor((segment.width - 0.3) / RACE.easyLane + 0.001));
}

// One press of an arrow: over to the next lane on that side.
function easyNudge(side) {
  const me = myPlayer();
  if (!me || easyRide) return;
  if (easyPlan) {
    // (On the way to a secret shortcut: the other arrow calls it off.)
    if (side !== easyPlan.side) easyPlan = null;
    return;
  }
  const most = easyLanes(findSegment(me.y)), before = easyLane;
  if (easyAtGate) easyLane = Math.max(-2, Math.min(2, easyLane + side * 2)); // (at a gate: straight to the next answer)
  else if (easyLane * side >= most) {
    // Already in the lane at this edge of the path. Is there a secret shortcut on this side,
    // just ahead? Then this press takes it.
    const cut = gameTime >= raceInfo.startAt ? easyShortcutNear(me, side) : null;
    if (cut) {
      easyPlan = cut;
      showToast("🤫 A secret shortcut!", "🤫 קִצּוּר דֶּרֶךְ סוֹדִי!");
      playSound("item");
    }
  } else easyLane = Math.max(-most, Math.min(most, easyLane + side));
  if (easyLane !== before) playSound("swish", 0.5);
}

// Where my sled wants to be, sideways, in easy mode (in road widths from the middle of the path).
function easyTarget(me, segment) {
  const room = Math.max(0.1, segment.width - 0.3); // (stay on the path)
  const step = RACE.easyLane, most = easyLanes(segment);
  // On the way to a secret shortcut: right along that edge of the path, until it starts.
  if (easyPlan) return easyPlan.side * Math.max(0.1, segment.width - 0.12);
  // Close to a gate there are exactly three lanes: its three answers. (Until I am through the
  // gate, the lane I picked is my answer, and nothing else may move me out of it.)
  const gateSoon = gateQuestion && me.y < gateQuestion.z + 600 && gateQuestion.z - me.y < RACE.easyGateAt * RACE.segmentLength ? gateQuestion : null;
  if (gateSoon && !easyAtGate) {
    // (Coming up to it: the answer nearest to the side of the path I was on.)
    easyAtGate = true;
    easyLane = 2 * Math.sign(easyLane) * Math.floor(Math.abs(easyLane) / Math.max(1, most) + 0.5);
  } else if (!gateSoon && easyAtGate) {
    // (Through it: back to the ordinary lanes, in the one I am in.)
    easyAtGate = false;
    easyLane = Math.round(me.x / step);
  }
  if (!easyAtGate) easyLane = Math.max(-most, Math.min(most, easyLane)); // (the path got narrower: the outside lanes are gone)
  let target = Math.max(-room, Math.min(room, easyLane * step));
  if (gateSoon) target = Math.max(-room, Math.min(room, gateSoon.gate.center + easyLane / 2 * gateSoon.gate.half * 2 / 3));
  // Is there a place ahead where the path splits round an island? (We only look on THIS side of the gate.)
  const before = gateSoon ? gateSoon.z : Infinity;
  const spots = [0, 12, 25, 55].map((n) => (me.y + n * RACE.segmentLength < before || n === 0 ? findSegment(me.y + n * RACE.segmentLength) : null));
  const islandOf = (seg) => (seg ? seg.island : 0);
  const islandSoon = Math.max(islandOf(spots[0]), islandOf(spots[1]), islandOf(spots[2]));
  const islandAhead = Math.max(islandSoon, islandOf(spots[3]));
  if (islandAhead === 0) easySide = 0;
  else {
    // Which way round? The side my lane is on. (In a middle lane, right in front of the island:
    // the side I am on already. Down the mountain face one way is the fast, rocky shortcut:
    // a lane on the shortcut's side of the path takes it, the middle lane takes the open way.)
    // I can change my mind until the island's tip is right in front of me; then I stay on the side I picked.
    const first = spots.find((seg) => islandOf(seg) > 0);
    const islandAt = first.islandAt, fork = first.fork;
    const lean = fork && fork.fastSide ? target : target - islandAt;
    const pick = Math.abs(lean) > 0.3 ? Math.sign(lean) : fork && fork.fastSide ? -fork.fastSide : Math.abs(me.x - islandAt) > 0.3 ? Math.sign(me.x - islandAt) : 1;
    if (!easySide || (islandOf(spots[0]) < 0.1 && islandOf(spots[1]) < 0.35)) easySide = pick;
    // The lanes that would run over the island are closed: the nearest open lane on my side.
    const edge = islandSoon + 0.5;
    if ((target - islandAt) * easySide < edge) {
      target = Math.max(-room, Math.min(room, islandAt + easySide * edge));
      if (islandSoon > 0 && !easyAtGate) easyLane = easySide > 0 ? Math.ceil((islandAt + edge) / step - 0.3) : Math.floor((islandAt - edge) / step + 0.3);
    }
  }
  // In the shortcut down the mountain face (a narrow way that winds, with rocks and trees to
  // weave between): the sled weaves through by itself (race-track.js: shortcutLine).
  if (easySide && segment.fork && easySide === segment.fork.fastSide && (me.x - segment.islandAt) * easySide > segment.island) {
    const line = shortcutLine(segment);
    if (line !== null) return line;
  }
  // Trees and rocks standing on the path: the sled goes round them by itself.
  const onIsland = Math.abs(me.x - segment.islandAt) < segment.island;
  const last = Math.min(TRACK.segments.length - 1, segment.index + RACE.easyLook);
  // (From the segment my sled is on: a sled is long, so a tree there is still alongside it.)
  for (let i = segment.index; i <= last; i++) {
    for (const sprite of TRACK.segments[i].sprites) {
      const size = SPRITE_SIZES[sprite.type];
      if (!size.solid) continue;
      const reach = (SLED_WIDTH / 2 + size.hit / 2) / RACE.roadWidth + 0.24; // (a little extra room: the nose swings out while the sled changes lanes)
      const mySide = me.x >= sprite.offset ? 1 : -1; // which side of it I am on now
      const across = !onIsland && (target - sprite.offset) * mySide < 0 && i - segment.index < 25 && Math.abs(me.x - sprite.offset) < 2;
      if (Math.abs(target - sprite.offset) >= reach && !across) continue;
      // Past it on the side I am on already (only if there is really no room there: the other side).
      let spot = sprite.offset + mySide * reach;
      if (Math.abs(spot) > room) spot = sprite.offset + mySide * (reach - 0.12);
      if (Math.abs(spot) > segment.width - 0.08 || Math.abs(spot - segment.islandAt) < segment.island + 0.3) spot = sprite.offset - mySide * reach;
      target = spot;
    }
  }
  return target;
}

// ---------- Easy mode: secret shortcuts ----------
// A regular player finds these by steering off the path. In easy mode the sled can't leave the
// path by itself, so the game does the driving: ask for a shortcut (see easyNudge) and the sled
// rides along a line drawn on the map, from the edge of the path, along the shortcut, and back
// onto the path further down.

// Every secret shortcut: { kind ("trail" or "gap"), side (-1 left / 1 right), at (the segment where it leaves the path), speed, … }.
function easyShortcuts() {
  if (easyCuts) return easyCuts;
  easyCuts = [];
  for (const trail of TRACK.trails) easyCuts.push({ kind: "trail", side: trail.side, at: trail.from, trail, speed: trail.speed });
  for (const zig of TRACK.zigzags) {
    zig.legs.forEach((leg, k) => {
      if (k < zig.legs.length - 1 && leg.gap) easyCuts.push({ kind: "gap", side: leg.side, at: leg.gap, leg, next: zig.legs[k + 1], speed: 1 });
    });
  }
  return easyCuts;
}

// The secret shortcut I could take right now on this side (it starts a little way ahead), or null.
// (Only in real 3D, like going off the path. Not close to a gate: there the arrows pick answers.)
function easyShortcutNear(me, side) {
  if (!race3dAvailable() || easyAtGate) return null;
  const at = me.y / RACE.segmentLength;
  for (const cut of easyShortcuts()) {
    if (cut.side === side && at > cut.at - RACE.easySecretAt && at < cut.at - 3) return cut;
  }
  return null;
}

// The line on the map my sled will ride for this shortcut, starting where it is now.
// Returns { line: [[x, z], …], endY, endX (where it is back on the path) }, or null if it can't be done.
// (The referee uses it for bots too: then gateZ = where that bot's next gate is.)
function easyShortcutLine(me, cut, gateZ) {
  const L = RACE.segmentLength, spot = {}, line = [];
  trackToWorld(me.y, me.x, spot);
  const fx = Math.sin(spot.heading), fz = -Math.cos(spot.heading); // (the way the path points here)
  line.push([spot.x, spot.z]);
  let endSeg, endX;
  if (cut.kind === "trail") {
    // Along the trail (from the first of its points that is ahead of me), then onto the path where it comes back.
    const trail = cut.trail;
    for (let i = 0; i < trail.count; i++) {
      if (line.length === 1 && (trail.x[i] - spot.x) * fx + (trail.z[i] - spot.z) * fz < 2) continue;
      line.push([trail.x[i], trail.z[i]]);
    }
    endSeg = trail.to + 14;
    endX = cut.side * Math.max(0, findSegment(endSeg * L).width - 0.6);
    trackToWorld((trail.to + 6) * L, cut.side * Math.max(0, findSegment((trail.to + 6) * L).width - 0.3), spot);
    line.push([spot.x, spot.z]);
  } else {
    // Through the gap in the rocks and straight down the bank, until we are over the next leg
    // of the zigzag; then round onto it, the way it goes.
    const edge = trackToWorld(cut.leg.gap * L, cut.side * findSegment(cut.leg.gap * L).width, {});
    const ox = Math.cos(edge.heading) * cut.side, oz = Math.sin(edge.heading) * cut.side; // "out" from the path, down the bank
    let land = null;
    for (let d = 4; d <= 150 && !land; d += 2) {
      worldToTrack(edge.x + ox * d, edge.z + oz * d, spot);
      if (spot.index >= cut.next.from && spot.index < cut.next.to - 14 && Math.abs(spot.x) < findSegment(spot.y).width - 0.25) land = { d, index: spot.index };
    }
    if (!land) return null;
    endSeg = land.index + 12;
    endX = 0;
    const corner = [[edge.x + ox * 5, edge.z + oz * 5], [edge.x + ox * (land.d + 1), edge.z + oz * (land.d + 1)]];
    trackToWorld((land.index + 7) * L, 0, spot);
    corner.push([spot.x, spot.z]);
    // (Round off the corners, so the sled swoops round instead of turning on the spot.)
    let smooth = [line[0], ...corner];
    for (let pass = 0; pass < 3; pass++) {
      const next = [smooth[0]];
      for (let i = 0; i < smooth.length - 1; i++) {
        const a = smooth[i], b = smooth[i + 1];
        next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      next.push(smooth[smooth.length - 1]);
      smooth = next;
    }
    line.length = 0;
    line.push(...smooth);
  }
  trackToWorld(endSeg * L, endX, spot);
  line.push([spot.x, spot.z]);
  // (Never past a gate I have not answered: it would only bounce me back.)
  if (gateZ === undefined) { const gate = nextGate(); gateZ = gate ? gate.z : Infinity; }
  if (gateZ <= (endSeg + 2) * L) return null;
  return { line, endY: endSeg * L, endX };
}

// The shortcut I asked for starts here: off we go.
function easyStartRide(me) {
  const cut = easyPlan;
  easyPlan = null;
  const way = easyShortcutLine(me, cut);
  if (!way) return;
  const at = [0];
  for (let i = 1; i < way.line.length; i++) at.push(at[i - 1] + Math.hypot(way.line[i][0] - way.line[i - 1][0], way.line[i][1] - way.line[i - 1][1]));
  easyRide = { line: way.line, at, s: 0, i: 0, length: at[at.length - 1], endY: way.endY, endX: way.endX, speed: cut.speed, kind: cut.kind };
  startRoaming(me); // (from now on my sled has a spot on the map, like a sled that steered off the path)
  playSound(cut.kind === "gap" ? "jump" : "swish");
}

// Riding a secret shortcut: the sled follows the line by itself.
function easyRideUpdate(me, dt, spinning) {
  const ride = easyRide, U = 0.01, around = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const orange = gameTime < orangeUntil, fading = gameTime - orangeUntil >= 0 && gameTime - orangeUntil < 2;
  const vehicle = rideEffects(me.look); // (what I ride: rules.js MOUNTS)
  const top = RACE.maxSpeed * vehicle.top * RACE.easySpeed * ride.speed * (gameTime < boostUntil ? RACE.boostSpeed : 1) * (gameTime < anonaUntil ? RACE.anonaSpeed : 1)
    * (orange ? RACE.orangeSpeed : 1) * (spinning ? RACE.spinSpeed : 1);
  if (mySpeed > top) mySpeed = Math.max(top, mySpeed - (spinning ? RACE.offTrackSlowdown : fading ? RACE.orangeFade : RACE.coast) * dt);
  else mySpeed = Math.min(top, mySpeed + RACE.accel * vehicle.start * (orange ? RACE.orangeKick : 1) * spinAccel(gameTime - spinAt, spinFor) * dt);
  ride.s += Math.max(0, mySpeed) * U * dt;
  if (ride.s >= ride.length) {
    // Back on the path.
    stopRoaming();
    easyRide = null;
    me.y = ride.endY;
    me.x = ride.endX;
    easyLane = Math.round(me.x / RACE.easyLane);
    easySide = 0;
    mySteer = 0;
    mySlide = 0;
    checkGates(me);
    return;
  }
  // Where on the line I am, and which way it goes a little further on (the sled's nose points there).
  const spotAt = (s, out) => {
    let i = ride.i;
    while (i < ride.at.length - 2 && ride.at[i + 1] < s) i++;
    const f = Math.max(0, Math.min(1, (s - ride.at[i]) / Math.max(0.001, ride.at[i + 1] - ride.at[i])));
    out.x = ride.line[i][0] + (ride.line[i + 1][0] - ride.line[i][0]) * f;
    out.z = ride.line[i][1] + (ride.line[i + 1][1] - ride.line[i][1]) * f;
    return i;
  };
  ride.i = spotAt(ride.s, HERE);
  spotAt(Math.min(ride.length, ride.s + 7), ROAM);
  roamX = HERE.x;
  roamZ = HERE.z;
  if (Math.hypot(ROAM.x - HERE.x, ROAM.z - HERE.z) > 0.5) roamHeading += around(Math.atan2(ROAM.x - HERE.x, -(ROAM.z - HERE.z)) - roamHeading) * Math.min(1, 9 * dt);
  const hint = findSegment(me.y).index;
  roamAlt = worldHeight(roamX, roamZ, hint);
  roamVy = 0;
  myAir = 0;
  inDeepSnow = false;
  // Which stretch of path is nearest (the gates, the race order and the other phones use these numbers).
  worldToTrack(roamX, roamZ, ROAM, hint);
  me.y = ROAM.y;
  me.x = ROAM.x;
  const rel = around(roamHeading - ROAM.heading);
  mySteer = rel / RACE.maxTurn;
  steerLimit = 1;
  myCarve = Math.max(-1, Math.min(1, rel));
  checkGates(me);
}

function sideOfScreen(event) {
  return event.clientX < window.innerWidth / 2 ? -1 : 1;
}
// Only touches on the game itself steer, not on buttons or popups.
function isOnTheTrack(target) {
  return !target.closest("button, .overlay, .screen, a, input, select");
}
window.addEventListener("pointerdown", (event) => {
  if (client.mode !== "race" || client.phase !== "playing" || !isOnTheTrack(event.target)) return;
  steerFingers.set(event.pointerId, sideOfScreen(event));
});
window.addEventListener("pointermove", (event) => {
  if (steerFingers.has(event.pointerId)) steerFingers.set(event.pointerId, sideOfScreen(event));
});
for (const type of ["pointerup", "pointercancel"]) {
  window.addEventListener(type, (event) => { steerFingers.delete(event.pointerId); skidFingers.delete(event.pointerId); });
}

// ---------- Using a gift (the banana peel, mango or rimon from a gate) ----------
// Tap the big round button (or press Space). The referee decides what happens next.
// A rimon can go two ways: the big button THROWS it ahead; the small button under it
// (or the B key) DROPS it behind me. how = "drop" for that.
function useMyItem(how) {
  const me = myPlayer();
  if (!me || !me.item || client.mode !== "race" || client.phase !== "playing" || gameTime - itemUsedAt < 0.5) return;
  if (how === "drop" && me.item !== "rimon") return;
  if (me.item === "eagle") {
    // (An eagle always puts me down before the next gate. Right in front of one, it could hardly
    // carry me at all: keep it for after the gate.)
    const next = nextGate();
    if (next && next.z - me.y < RACE.eagleGateGap + RACE.eagleShortest) {
      showToast("🦅 Too close to a gate! Use the eagle after it", "🦅 קָרוֹב מִדַּי לַשַּׁעַר! הַשְׁתַּמְּשׁוּ בַּנֶּשֶׁר אַחֲרָיו");
      return;
    }
  }
  itemUsedAt = gameTime;
  // (heading = which way my sled is really going on the map: a thrown rimon flies straight that way. race-server.js)
  const heading = roaming ? roamHeading : gameTime - moveAt < 0.3 ? moveHeading : undefined;
  sendToServer({ type: "use", how: how || "", heading });
  if (me.item === "anona") {
    // An anona is eaten, not thrown: a burst of speed, starting now.
    anonaUntil = gameTime + RACE.anonaTime;
    playSound("boost");
    return;
  }
  if (me.item === "orange") {
    // An orange: a much bigger burst, but it is over in a moment.
    orangeUntil = gameTime + RACE.orangeTime;
    playSound("boost");
    playSound("swish");
    return;
  }
  playSound("throw");
}
itemButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  useMyItem();
});
dropButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  useMyItem("drop");
});
returnButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  const me = myPlayer();
  if (me && client.mode === "race" && client.phase === "playing") returnToPath(me);
});

// How far round a sled has spun, this long after being hit (two full turns, slowing down).
// (A longer spin, from a mango, goes round more times.)
function spinAngle(since, length) {
  const long = length || RACE.spinTime;
  if (since < 0 || since >= long) return 0;
  const t = since / long;
  return (1 - (1 - t) * (1 - t)) * Math.PI * 4 * long / RACE.spinTime;
}

// Which side of the screen (or which arrow key) is held: -1 = left, 0 = none, 1 = right.
function sideInput() {
  let steer = keyboardDirection().x;
  for (const side of steerFingers.values()) steer += side;
  return Math.max(-1, Math.min(1, steer));
}

// -1 = full left, 0 = straight, 1 = full right.
function steerInput() {
  const skid = skidInput(); // (a skid button also steers, that way)
  if (skid) return skid;
  return sideInput();
}

// ---------- Moving my sled every frame ----------

function raceUpdate(dt) {
  // Snow puffs drift and fade.
  for (let i = snowPuffs.length - 1; i >= 0; i--) {
    const puff = snowPuffs[i];
    puff.age += dt;
    puff.x += puff.vx * dt;
    puff.y += puff.vy * dt;
    puff.vy += 300 * dt; // falling back down
    if (puff.age > puff.life) snowPuffs.splice(i, 1);
  }

  const me = myPlayer();
  if (!me || client.phase !== "playing") return;

  const started = gameTime >= raceInfo.startAt;

  // The other sleds: glide their height (jumps look smooth), and notice when one gets hit.
  for (const other of Object.values(players)) {
    if (other.id === client.myId) continue;
    let seen = otherSleds.get(other.id);
    if (!seen) { seen = { air: 0, spinCount: other.spinCount || 0, spinAt: -Infinity }; otherSleds.set(other.id, seen); }
    seen.air += ((other.air || 0) - seen.air) * Math.min(1, dt * 12);
    // (A sled that drops from one stretch of path to another: show it there at once, do not glide it all the way round.)
    if (other.targetY !== undefined && Math.abs(other.targetY - other.y) > 4000) { other.y = other.targetY; other.x = other.targetX; }
    if ((other.spinCount || 0) > seen.spinCount) { seen.spinAt = gameTime; seen.spinFor = spinLength(other.spinKind); }
    seen.spinCount = other.spinCount || 0;
  }

  // Was I hit by a banana peel or a mango? (The referee counts the hits; when the count goes up, I spin out.)
  if ((me.spinCount || 0) !== mySpinCount) {
    if ((me.spinCount || 0) > mySpinCount && mySpins > 0) mySpins -= 1; // (my own crash: I am spinning already)
    else if ((me.spinCount || 0) > mySpinCount && started) {
      spinAt = gameTime;
      spinFor = spinLength(me.spinKind);
      mySpeed *= RACE.spinSpeed;
      carveTime = 0;
      playSound("spin");
      if (SPLAT_KINDS.has(me.spinKind)) startSplat(me.spinKind);
    }
    mySpinCount = me.spinCount || 0;
  }
  const spinning = gameTime - spinAt < spinFor;
  if (splat && !quiz.open) {
    if (owedGates.length) askOwedGate(); // (answered right, but I still owe a gate's question: that one now)
    else splat = null; // (answered right: the mess is gone)
  }
  const splatted = Boolean(splat);

  // Did a PENGUIN catch me? (The referee counts the catches, like the hits above, and says which
  // way it drags me.) For a moment it drags me sideways, off the path, and slows me down.
  if ((me.dragCount || 0) !== myDragCount) {
    if ((me.dragCount || 0) > myDragCount && started) {
      dragAt = gameTime;
      dragDir = me.dragDir < 0 ? -1 : 1;
      // (Which way "sideways" is on the map, fixed for the whole drag: across the path where it caught me.
      // Otherwise, out in the snow, the nearest stretch of path can change to another one, and the drag would turn round.)
      dragHeading = trackToWorld(me.y, 0, DRAG_HERE).heading;
      dragTime = me.dragTime || RACE.penguinDrag; // (the leader gets dragged longer, faster and further: the referee says how much)
      dragFull = dragTime;
      dragAway = false;
      dragGapBest = -Infinity;
      dragMore = !easyMode; // (easy mode: it only drags me to the edge of the path, on purpose)
      dragPull = me.dragPull || RACE.penguinPull;
      dragKeep = me.dragKeep || RACE.penguinKeep;
      dragTurn = me.dragTurn || Math.PI / 2; // (out to the side, and maybe back up the mountain too: the referee picked a way clear of other paths)
      penguinStranded = true; // (and the "back to the path" button is gone for RACE.penguinButtonWait seconds: ride back myself, or wait)
      penguinAt = gameTime;
      playSound("squawk");
      // (Off the path at once, so it can drag me that way across the snow. Not in easy mode: there it only drags me to the edge.)
      const here = findSegment(me.y);
      if (!roaming && !easyMode && race3dAvailable() && !inWater && here.sand < 0.3 && me.y > TRACK.startZ && me.y < TRACK.finishZ) startRoaming(me);
    }
    myDragCount = me.dragCount || 0;
  }
  // The drag time is up, but am I still close to a path (this one, or another stretch of it)? Then the
  // penguin keeps pulling until I am at least RACE.penguinAway road widths past the edge of every path
  // (at most RACE.penguinMoreTime seconds more), so every catch really puts me out in the snow (Daniel 2026-12-13).
  if (dragMore && gameTime - dragAt >= dragTime - 0.05) {
    const gap = penguinGap(me);
    // (Pulling on would only bring me closer to a path again, like inside a loop of it? Then this is as far as it gets.)
    // (Or it stopped getting me any further for a second, like between two stretches of path close together.)
    if (gap > dragGapBest + 0.05) dragGapAt = gameTime;
    const worse = (dragAway || !roaming) && dragGapBest > -Infinity && (gap < dragGapBest - 0.05 || gameTime - dragGapAt > 1);
    dragGapBest = Math.max(dragGapBest, gap);
    if (dragTime < dragFull + RACE.penguinMoreTime && gap < RACE.penguinAway && !worse) {
      dragTime = gameTime - dragAt + 0.1;
      // (Out in the snow: the way that gets me clear of every path soonest, picked once. On the path: away from its middle.)
      if (roaming && !dragAway) {
        dragAway = true;
        const way = penguinWayOut();
        if (way === null) { dragTime = gameTime - dragAt; dragMore = false; } // (no better spot near: the drag ends here)
        else { dragHeading = way; dragTurn = 0; dragDir = 1; }
      } else if (!roaming) dragDir = me.x < 0 ? -1 : 1;
    }
    else dragMore = false;
  }
  const dragged = gameTime - dragAt < dragTime;
  // Did an EAGLE pick me up? (I used an eagle gift; the referee counts it, like the penguin above.)
  if ((me.eagleCount || 0) !== myEagleCount) {
    if ((me.eagleCount || 0) > myEagleCount && started) eagleStart(me);
    myEagleCount = me.eagleCount || 0;
  }
  // (Dragged by a penguin but never left the path, like in easy mode: nothing to ride back from.)
  if (penguinStranded && !dragged && !roaming) penguinStranded = false;

  // A new gift in my hands? Say what it is (the first few times, also how to use it).
  if (me.item !== lastItem) {
    lastItem = me.item;
    const names = ITEM_NAMES[me.item];
    if (names && itemTips < 4) { itemTips += 1; showToast(names.tipEn, names.tipHe); }
  }

  // Rimonim that just blew up: a bang and a burst of red, once each.
  for (const boom of raceInfo.booms || []) {
    if (seenBooms.has(boom.id)) continue;
    seenBooms.add(boom.id);
    // (Only the ones near me make a noise: quieter the further away, silent past RACE.soundReach.)
    playSound("boom", 1 - Math.abs(boom.y - me.y) / RACE.soundReach);
    if (race3dAvailable()) race3dBoom(boom.y, boom.x);
    if (Math.abs(boom.y - me.y) < 3500) crashAt = Math.max(crashAt, gameTime - 0.12); // (close by: the screen shakes a little)
  }

  const flying = myAir > 0;
  // EASY MODE: the arrows don't steer, they change lanes. One press = one lane; holding an
  // arrow changes lane again after a moment. (Also during the countdown, to line up.)
  if (easyMode) {
    const pressed = inWater ? 0 : sideInput();
    if (pressed !== easyPressed) {
      easyPressed = pressed;
      if (pressed) { easyNudge(pressed); easyRepeatAt = gameTime + RACE.easyRepeat; }
    } else if (pressed && gameTime >= easyRepeatAt) {
      easyNudge(pressed);
      easyRepeatAt = gameTime + RACE.easyRepeat;
    }
  }
  const steer = started && !spinning && !dragged && !inWater && !easyMode ? steerInput() : 0;
  // Skidding: while I hold a skid button, the sled skids to that side. It swings round faster
  // and much further, so it can take a sharp bend, but it loses speed. Only on the ground.
  const bouncing = gameTime - bounceAt < RACE.gateBounceTime; // (a gate is bouncing me back)
  const skidding = started && !easyMode && !spinning && !inWater && !flying && !bouncing && skidInput() !== 0;
  if (skidding && !mySkid) playSound("skid");
  mySkid = skidding;
  // (After a skid the sled straightens back to a normal turn quickly, not in one jerk.)
  steerLimit = skidding ? RACE.skidTurn : Math.max(1, steerLimit - RACE.skidRecover * dt);
  // Steering TURNS the sled, like a real one. When you stop steering it does NOT swing back
  // to straight: it keeps gliding the way it points until you steer the other way.
  // (RACE.steerReturn above 0 would make it straighten out by itself, slowly.)
  // In the air there is nothing to push against, so it only turns a little.
  mySteer += steer * RACE.turnRate * (flying ? RACE.airSteer : skidding ? RACE.skidTurnRate : 1) * dt;
  mySteer -= mySteer * Math.min(1, RACE.steerReturn * dt);
  mySteer = Math.max(-steerLimit, Math.min(steerLimit, mySteer));

  // EASY MODE, a secret shortcut: I asked for one (easyPlan), and here is where it leaves the path.
  if (easyRide && !roaming) easyRide = null; // (something else put me back on the path, like a gate)
  if (started && easyPlan && !roaming && !bouncing && !boulderStop) {
    const at = me.y / RACE.segmentLength;
    if (at > easyPlan.at + 3) easyPlan = null; // (missed it)
    else if (at >= easyPlan.at - 1 && !flying && !spinning) easyStartRide(me);
  }

  if (started && eagleAt > -Infinity) {
    eagleUpdate(me, dt); // (an eagle is carrying me: nothing else moves me, and nothing can stop me)
    me.air = myAir;
  } else if (started && boulderStop) {
    // I ran into a boulder: I sit here until I answer its question (the quiz popup is open).
    mySpeed = 0;
    mySlide = 0;
  } else if (started && bouncing) {
    // A wrong answer: the gate bounces me back up the path (fast at first, then slowing down),
    // and I start again from a standstill. I can already steer toward another lane on the way.
    const t = Math.max(0, Math.min(1, (gameTime - bounceAt) / RACE.gateBounceTime));
    me.y = bounceFrom + (bounceTo - bounceFrom) * (1 - (1 - t) * (1 - t));
    mySpeed = 0;
    mySlide = 0;
    carveTime = 0;
    const room = findSegment(me.y).width - 0.2;
    if (easyMode) {
      // (Easy mode: slide over to the lane I picked while the gate throws me back.)
      const gap = easyTarget(me, findSegment(me.y)) - me.x;
      me.x += Math.max(-1, Math.min(1, gap * 4)) * RACE.easyLaneSpeed * dt;
      mySteer = 0;
    } else {
      // (Bounced from out on the mountain, beside the gate: glide back onto the path during the hop, don't jump there.)
      const x = me.x + mySteer * RACE.steerSpeed * 0.6 * dt, inside = Math.max(-room, Math.min(room, x));
      me.x = t >= 1 ? inside : x + (inside - x) * Math.min(1, 8 * dt);
    }
    if (t >= 1) mySteer = 0;
    checkGates(me); // (so the lane I'm in stays up to date)
  } else if (started && easyRide) {
    easyRideUpdate(me, dt, spinning); // (easy mode: the sled is riding a secret shortcut by itself)
  } else if (started && roaming) {
    roamUpdate(me, dt, steer, skidding, spinning);
  } else if (started) {
    const segment = findSegment(me.y);
    const fraction = Math.max(0, mySpeed) / RACE.maxSpeed; // 0 = stopped, 1 = top speed
    const oldY = me.y, oldX = me.x;
    const boosting = gameTime < boostUntil, anonaNow = gameTime < anonaUntil, orangeNow = gameTime < orangeUntil; // (speed boosts that are working right now)

    // A sled keeps going STRAIGHT, so in a bend the path turns away under it and you have
    // to steer round, like in a kart. (RACE.curveSteer = how much of that is real.)
    // (Much less while flying, so a jump in a bend still lands on the path.)
    // (A really tight bend turns away faster than a sled can steer: only a skid gets round it.)
    // A TILTED bend holds the sled in like a bowl, so it hardly needs steering (RACE.bankHelp).
    const pull = RACE.curveSteer * (1 - RACE.bankHelp * Math.abs(segment.bank));
    // The INSIDE of a bend is a shorter, tighter way round than the outside. So on the inside
    // the sled gets round the bend sooner (`lane` above 1), but the bend also turns away under
    // it harder; on the outside it is the other way round. (This is what keeps a sled that
    // holds a skid through a hairpin ON the path: the further in it cuts, the harder the bend
    // pushes back. Before, it was sucked off the inside.)
    const lane = Math.max(0.6, Math.min(2, 1 / (1 - me.x * segment.curve * RACE.bend3d * RACE.roadWidth / (RACE.segmentLength * RACE.segmentLength))));
    const autoSteer = easyMode || splatted; // (the sled follows the path by itself)
    if (!autoSteer) mySteer -= segment.curve * RACE.bend3d / (RACE.segmentLength * RACE.segmentLength) * Math.max(0, mySpeed) * lane * dt / RACE.maxTurn * pull * (flying ? 0.3 : 1);
    mySteer = Math.max(-steerLimit, Math.min(steerLimit, mySteer));

    // The way the sled points moves you sideways (faster when you're going fast)…
    // (Even when you're crawling you can still steer a bit: RACE.slowSteer. Otherwise you'd be stuck after a crash.)
    // …but not at once: snow is slippery, so the sled slides for a moment before it goes
    // where it points (RACE.grip). In the air it just keeps going the way it was going.
    const wanted = mySteer * RACE.steerSpeed * Math.max(fraction, RACE.slowSteer) * (skidding ? RACE.skidSlide : 1);
    if (inWater) mySlide = 0;
    else if (splatted && !easyMode) {
      // SPLAT: the question is up, so the sled keeps itself on the path (it stays where it is
      // across the path, but never runs off the edge), and its nose straightens out.
      const room = Math.max(0.1, segment.width - 0.3);
      const gap = Math.max(-room, Math.min(room, me.x)) - me.x;
      mySlide = Math.max(-1, Math.min(1, gap * 4)) * RACE.easyLaneSpeed;
      mySteer += (0 - mySteer) * Math.min(1, 8 * dt);
    } else if (easyMode) {
      // EASY MODE: the sled follows the path by itself (bends don't pull it off), and slides
      // over to the lane I picked. Its nose turns a little toward where it is going.
      const gap = easyTarget(me, segment) - me.x;
      const want = flying || spinning ? 0 : Math.max(-1, Math.min(1, gap * 4));
      mySlide = want * RACE.easyLaneSpeed;
      mySteer += (want * 0.7 - mySteer) * Math.min(1, 8 * dt);
    } else if (!flying) mySlide += (wanted - mySlide) * Math.min(1, (skidding ? RACE.skidGrip : RACE.grip) * dt);
    me.x += mySlide * dt;
    me.x -= segment.curve * RACE.curvePush * fraction * fraction * dt;
    if (dragged && !flying) {
      // A penguin has me: it drags me sideways (off the path, into the deep snow) and slows me down.
      // (Easy mode: it drags me BACK up the path instead (see below), so I stay on it: Daniel 2026-12-10.)
      if (!easyMode) me.x += dragDir * dragPull * dt;
      mySlide = 0;
      mySpeed = Math.min(mySpeed, RACE.maxSpeed * dragKeep);
    }
    // (For the snow spray: steering, sliding or going round a bend all throw snow out sideways.)
    myCarve = flying ? 0 : skidding ? steer : Math.max(-1, Math.min(1, steer * 0.7 + (wanted - mySlide) * 0.6 + Math.sign(segment.curve) * Math.min(1, Math.abs(segment.curve) / 6) * fraction * 0.6));

    // Other sleds. Side by side, sleds pass through each other. Only running into the BACK of
    // one, nearly straight from behind, is a bump: my sled is held to its speed and slides out
    // to the side, and the sled in front gets a little push.
    // No bump at all while I am boosting (a gate boost, an anona, an orange: I go straight
    // through), while I am spinning out, or when the other sled is spinning out or has just hit
    // something (it is nearly standing still).
    me.air = myAir; // (a sled that is flying goes right over the others)
    // (RACE.sledBumps false = no bumps at all: sleds overlap and cross from any direction.)
    const through = !RACE.sledBumps || boosting || anonaNow || orangeNow || spinning || dragged;
    for (const other of Object.values(players)) {
      if (other.id === client.myId || through) continue;
      const seen = otherSleds.get(other.id);
      if ((seen && gameTime - seen.spinAt < (seen.spinFor || RACE.spinTime) + 0.5) || (other.speed || 0) < RACE.maxSpeed * RACE.bumpSlow) continue;
      const touch = sledsTouch(me, other);
      if (!touch) continue;
      if (touch.behind) {
        me.x += touch.side * RACE.bumpShove * dt;
        mySpeed = Math.min(mySpeed, Math.max(0, other.speed || 0) * 0.92);
      }
      if (gameTime - bumpAt > 0.5) {
        // The first touch: a thump. The sled in front gets a push; the one behind is knocked a little off course.
        bumpAt = gameTime;
        bumpDir = touch.side;
        if (touch.behind) mySteer = Math.max(-steerLimit, Math.min(steerLimit, mySteer + touch.side * 0.15));
        else mySpeed += RACE.bumpBoost;
        playSound("thump");
      }
    }
    // You can go OFF the path, anywhere you like: past the strip of ground beside it, the sled
    // is "roaming" on the mountain itself (see roamUpdate). Not from a bridge (it has walls),
    // not on the beach, and not on a phone that draws the old flat picture (there it stops at the edge).
    const room = me.x > 0 ? segment.roomR : segment.roomL;
    const walls = segment.walled && !dragged; // (a penguin carries the sled right over a bridge's wall: Daniel 2026-12-09)
    const canRoam = !easyMode && race3dAvailable() && !walls && segment.sand < 0.3 && !inWater && me.y > TRACK.startZ && me.y < TRACK.finishZ;
    const farthest = walls ? segment.width - 0.17 : easyMode ? Math.max(0.1, segment.width - 0.1) : canRoam ? Infinity : segment.width + Math.min(room, RACE.shoulder * 0.8);
    me.x = Math.max(-farthest, Math.min(farthest, me.x));
    if (canRoam && !flying && Math.abs(me.x) > segment.width + room + 0.03) startRoaming(me);
    // Turned all the way and STILL holding the arrow that way? Then the sled breaks free and
    // keeps turning, as far round as you like, and the view turns with it (it is "roaming",
    // like off the path, but on the path: the speed stays the same). Before, the sled and the
    // view stopped at about 25 degrees, and players thought they were stuck on the path.
    // (Not on a ramp: there it has to ride the ramp.)
    const atLimit = steer !== 0 && Math.sign(steer) === Math.sign(mySteer) && Math.abs(mySteer) >= steerLimit - 0.02;
    pushPast = atLimit && !flying && !spinning ? pushPast + dt : 0;
    if (canRoam && !roaming && pushPast > 0 && pushPast >= RACE.turnPast && rampHeightAt(me.y, me.x) === 0) startRoaming(me, true);

    // Off the path = much slower (deep snow up high, rough ground lower down). The island
    // in the middle of a split counts as off the path too.
    // A right answer at a gate = a boost (faster for a moment).
    inDeepSnow = !flying && !inWater && offThePath(segment, me.x);
    noteDeepSnow(!inWater && offThePath(segment, me.x)); // (flying over the deep snow still counts as being in it)
    // The shortcut down the mountain face is steeper, so it is faster; so is a tilted bend.
    const onShortcut = !inDeepSnow && segment.fork && segment.fork.fastSide && segment.island > 0.3 && (me.x - segment.islandAt) * segment.fork.fastSide > segment.island;
    // (Found a SECRET shortcut? Say so, once for each one.)
    if (onShortcut && segment.fork.secretSide && lastSecret !== segment.fork) {
      lastSecret = segment.fork;
      showToast("🤫 A secret shortcut!", "🤫 קִצּוּר דֶּרֶךְ סוֹדִי!");
      playSound("item");
    }
    const anona = gameTime < anonaUntil; // (I ate an anona: a burst of speed)
    const orange = gameTime < orangeUntil; // (I ate an orange: a huge burst, for a moment)
    const drafting = !inDeepSnow && !flying && slipstream(me, dt); // (right behind another sled: faster)
    const vehicle = rideEffects(me.look); // (what I ride: its top speed, how fast it speeds up, how it does in deep snow)
    const top = RACE.maxSpeed * vehicle.top * (inDeepSnow ? deepSnowSpeed() : 1) * (drafting ? RACE.draftSpeed : 1)
      * (boosting ? RACE.boostSpeed : 1) * (anona ? RACE.anonaSpeed : 1) * (orange ? RACE.orangeSpeed : 1) * (spinning ? RACE.spinSpeed : 1)
      * (skidding ? RACE.skidSpeed : 1) * (onShortcut ? segment.fork.fastSpeed : 1) * (easyMode ? RACE.easySpeed : 1) * (splatted ? RACE.splatSpeed : 1)
      * slopeSpeed((segment.p2.world.y - segment.p1.world.y) / RACE.segmentLength); // (faster where the path is steep, slower where it is flat or uphill)
    // MOMENTUM: a sled that is going faster than this stretch allows (it just came off a steep
    // bit, or a boost ran out) keeps its speed for a while: it only slows down gently (RACE.coast).
    // (A skid scrubs the speed off a bit faster; deep snow or spinning out brakes hard.)
    // (An orange's extra speed goes quickly when it runs out: for the next 2 seconds, RACE.orangeFade.)
    const fading = gameTime - orangeUntil >= 0 && gameTime - orangeUntil < 2;
    const braking = inDeepSnow || spinning ? RACE.offTrackSlowdown : fading ? RACE.orangeFade : skidding ? RACE.skidBrake : RACE.coast;
    if (inWater) mySpeed = Math.max(0, mySpeed - RACE.waterDrag * dt); // the lake stops the sled
    else if (flying) { /* in the air it just keeps its speed */ }
    else if (mySpeed > top) mySpeed = Math.max(top, mySpeed - braking * dt);
    else mySpeed = Math.min(top, mySpeed + RACE.accel * vehicle.start * (orange ? RACE.orangeKick : boosting || anona ? 3 : drafting ? 1.5 : 1) * spinAccel(gameTime - spinAt, spinFor) * dt);

    // Running into things. (Trees and rocks stand beside the path, and a few right on it, so watch out!)
    //   SOFT things (a bush, a snowman): the sled ploughs right through in a big spray of
    //     snow. It is not stopped, only slowed down.
    //   HARD things (a tree, a rock, a cabin): CLACK! The sled keeps only a little of its
    //     speed, and it is knocked round to point away from the thing, so it slides off past it.
    // The sled is long: we look at everything from its back to its NOSE, so it hits the
    // moment the nose touches (not after it's already halfway through).
    // (Only the solid middle counts, like a tree's trunk: `hit` in SPRITE_SIZES. You can slip under the leaves.)
    // (A sled that is flying high enough goes right over it.)
    if (mySpeed > 0) {
      trackToWorld(me.y, me.x, HERE);
      const hit = sledHits(HERE.x, HERE.z, HERE.heading + mySteer * RACE.maxTurn);
      if (hit && hit.soft) softBump(hit, me);
      else if (hit && hit.rock) {
        // A rock: it stops me, and I answer a question to hop over it (Daniel 2026-12-13).
        me.y -= 120; // (the nose stops AT the rock, not inside it)
        hitBoulder(hit, !hit.boulder);
      } else if (hit) {
        // Which way I get pushed: away from it. (If it stands beside this stretch of path, always back TOWARD the path.)
        const mine = hit.seg >= 0 && Math.abs(hit.seg - segment.index) < 15;
        crashDir = mine && Math.abs(hit.offset) > segment.width ? -Math.sign(hit.offset) : hit.onRight ? -1 : 1;
        crashAt = gameTime;
        hardCrash(hit); // (slow = a little knock; fast = I spin out)
        me.y -= 120; // (the nose stops AT the tree, not inside it)
        // Knocked round, away from it: the slower I was going, the less.
        const knock = Math.max(0.25, RACE.hardHitTurn * crashPower);
        steerLimit = Math.max(steerLimit, knock);
        mySteer = crashDir * knock;
        mySlide = crashDir * RACE.crashShove * Math.max(0.25, crashPower);
        if (race3dAvailable() && hit.seg >= 0) race3dCrash(hit.seg, hit.offset, crashDir, gameTime); // the tree shakes, snow bursts off it
      }
    }
    if (gameTime - crashAt < RACE.crashShoveTime) me.x += crashDir * RACE.crashShove * Math.max(0.25, crashPower) * dt;

    // Mountain goats wander about on the path. Bump into one and it is knocked flying (it
    // comes back later), and I am slowed down. (The referee tells the other phones.)
    me.air = myAir;
    for (const goat of TRACK.goats) {
      if (Math.abs(goat.z - me.y) > 3000) continue;
      const hit = goatHits.get(goat.id);
      if (hit && gameTime - hit.at < RACE.goatAway) continue; // (it is not there right now)
      if (!sledHitsGoat(me, goat, gameTime)) continue;
      goatSpot(goat, gameTime, GOAT);
      const dir = me.x >= GOAT.x ? -1 : 1; // it flies off to the side away from me
      goatHits.set(goat.id, { at: gameTime, dir, mine: true });
      if (gameTime - dragAt >= dragTime + RACE.penguinGhost) mySpeed *= RACE.goatHitSpeed; // (dragged by a penguin: the goat flies, but I don't slow down)
      carveTime = 0;
      softAt = gameTime;
      playSound("thump");
      playSound("bleat");
      sendToServer({ type: "goat", id: goat.id, dir });
    }

    // The mountains slide as the track turns.
    raceTurn += segment.curve * (mySpeed * dt / RACE.segmentLength) * 0.003;
    // (Easy mode, while a penguin drags me: it pulls me BACK up the path, about as far as a
    // wrong answer at a gate, instead of off to the side. Gates I already went through stay done.)
    if (easyMode && dragged && !flying) me.y = Math.max(TRACK.startZ, me.y - dragPull * RACE.roadWidth * dt);
    else me.y += mySpeed * lane * dt;

    // Jumps: riding off the top of a ramp throws the sled into the air, and gravity brings
    // it back down (sledFlight in race-track.js). Landing on the path = a little boost.
    // The last ramp throws it into the Kinneret: splash!
    flight.y = me.y; flight.x = me.x; flight.speed = mySpeed; flight.air = myAir; flight.vy = myVy; flight.fall = vehicle.fall;
    // (Being dragged by a penguin: no jumps. It carries the sled smoothly over everything.)
    const flew = dragged && myAir === 0 ? null : sledFlight(flight, oldY, oldX, dt);
    myAir = flight.air; myVy = flight.vy;
    if (flew === "launched") playSound("jump");
    if (me.y >= TRACK.waterZ && myAir === 0 && !inWater) {
      inWater = true;
      playSound("splash");
      if (race3dAvailable()) race3dSplash(me.y, me.x, true);
    } else if (flew === "landed") {
      playSound("land");
      if (race3dAvailable()) race3dSplash(me.y, me.x, false); // (a puff of snow)
    }

    // Snow spraying up from the runners when turning or in deep snow.
    // (This is the flat drawing's spray. In 3D the spray is real 3D snow: see race-3d.js.)
    if (!race3dAvailable() && !flying && !inWater && mySpeed > 1500 && (Math.abs(steer) > 0 || inDeepSnow) && snowPuffs.length < 60) {
      for (const side of [-1, 1]) {
        if (!inDeepSnow && side === Math.sign(steer)) continue; // turning: spray from the outside runner
        snowPuffs.push({
          x: side * mySledSize * (0.32 + Math.random() * 0.12), y: 0, // (in pixels from the middle of my sled)
          vx: side * (40 + Math.random() * 80) - steer * 60, vy: -(120 + Math.random() * 160),
          age: 0, life: 0.35 + Math.random() * 0.3, size: 3 + Math.random() * 5,
        });
      }
    }

    checkGates(me);
  }
  // Which way is my sled really MOVING over the map? (For the camera: it looks that way. A sled
  // that is steering hard slides sideways faster than its nose shows, so the nose is not enough.)
  // Worked out from where the sled was a moment ago and where it is now.
  if (roaming) { HERE.x = roamX; HERE.z = roamZ; } else trackToWorld(me.y, me.x, HERE);
  if (lastMapX !== null) {
    const dx = HERE.x - lastMapX, dz = HERE.z - lastMapZ, far = Math.hypot(dx, dz);
    // (Not while a gate throws me back, not when I'm nearly stopped, and not when the sled was just put somewhere else.)
    if (started && !bouncing && mySpeed > 500 && far > 0.02 && far < 8) {
      moveHeading = Math.atan2(dx, -dz);
      moveAt = gameTime;
    }
  }
  lastMapX = HERE.x;
  lastMapZ = HERE.z;

  // Tell the referee where I am, 10 times a second.
  if (started && gameTime - lastRaceSend > RACE.sendEvery / 1000) {
    lastRaceSend = gameTime;
    sendToServer({ type: "move", x: me.x, y: me.y, speed: mySpeed, steer: mySteer, air: Math.round(myAir) });
  }

  // Countdown beeps: 3… 2… 1… Go!
  if (!started) {
    const left = Math.ceil(raceInfo.startAt - gameTime);
    if (left >= 1 && left <= 3 && left !== lastCountdown) { // (only 3… 2… 1…: ten beeps would be a lot)
      lastCountdown = left;
      playSound("tick");
    }
  } else if (lastCountdown !== 0 && gameTime - raceInfo.startAt < 1) {
    lastCountdown = 0;
    playSound("go");
  }

  // Just crossed the finish line? (The referee decides, and tells us my place.)
  if (me.finished && !myFinishedPlace) {
    myFinishedPlace = me.place;
    dropHitQuestion(); // (finished while a hit question was up: it is over, never brought back next race; Daniel 2026-12-13)
    playSound(me.place === 1 ? "win" : "score");
  }
}

// ---------- Deep snow ----------
// Off the path the snow is deep: for the first RACE.offTrackSlowFor seconds the sled is slow
// (RACE.offTrackSpeed). After that it has found its feet and goes faster (RACE.offTrackLater),
// but never as fast as on the path. deepSnowFrom = when this stretch in the deep snow began.
let deepSnowFrom = -Infinity, deepSnowLast = -Infinity;
// off = am I off the path (and off any secret trail) right now, on the ground or flying over it?
function noteDeepSnow(off) {
  if (!off) return;
  if (gameTime - deepSnowLast > 1) deepSnowFrom = gameTime; // (back on a path or trail for more than a second: a new stretch)
  deepSnowLast = gameTime;
}
function deepSnowSpeed() {
  const later = Math.max(0, Math.min(1, (gameTime - deepSnowFrom - RACE.offTrackSlowFor) / RACE.offTrackRamp));
  const plain = RACE.offTrackSpeed + (RACE.offTrackLater - RACE.offTrackSpeed) * later;
  // (What I ride changes how much the deep snow slows me down: the tractor hardly notices it.)
  const me = myPlayer(), snow = me ? rideEffects(me.look).snow : 1;
  return Math.max(0.3, Math.min(1, 1 - (1 - plain) * snow));
}

// ---------- Running into things ----------
// Every solid thing is a spot on the map with a size (TRACK.solids in race-track.js, plus the
// scenery trees of the mountain around me). Is my sled touching one? wx, wz = where my sled
// is on the map; heading = which way it points. Returns the thing, or null.
// (The sled is long: we look from its back to its NOSE. A sled flying high enough goes over it.
// A bush slows me only once; a tree or a rock I hit a moment ago can not stop me again, so a
// sled can never get stuck bouncing between two things.)
// A penguin is dragging me (and for a moment after): I go straight THROUGH everything, and
// everything I touch meanwhile can't stop me for 3 seconds after I leave it either, so the
// drag never ends with my sled stuck in a tree. (Daniel 2026-12-08)
function sledHits(wx, wz, heading) {
  const fx = Math.sin(heading), fz = -Math.cos(heading);
  const ghost = gameTime - dragAt < dragTime + RACE.penguinGhost;
  let found = null;
  const me = myPlayer(), half = 2.7 * (me ? rideEffects(me.look).hit : 1); // (half my width: skis and a snowboard are slimmer than a sled, rules.js MOUNTS hit)
  const look = (thing) => {
    if (found || myAir > thing.tall * 0.5 || (thing.rock && bouldersDone.has(thing.id ?? thing))) return;
    for (const along of [1.5, 5, 8.5]) {
      const dx = thing.x - wx - fx * along, dz = thing.z - wz - fz * along, reach = thing.r + half;
      if (dx * dx + dz * dz > reach * reach) continue;
      if (ghost) { forgetOld(thing.soft ? softHits : hardHits).set(thing, gameTime); return; } // (passing through it)
      if (thing.soft ? gameTime - softAt < 0.35 || gameTime - (softHits.get(thing) || -Infinity) < 3
        : gameTime - crashAt <= (roaming ? 1.4 : 0.8) || gameTime - (hardHits.get(thing) || -Infinity) < 3) return;
      found = thing;
      return;
    }
  };
  solidsNear(wx + fx * 5, wz + fz * 5, look);
  if (roaming && race3dAvailable()) landTreesNear(wx + fx * 5, wz + fz * 5, look);
  if (!found) return null;
  forgetOld(found.soft ? softHits : hardHits).set(found, gameTime);
  found.onRight = (found.x - wx) * Math.cos(heading) + (found.z - wz) * Math.sin(heading) > 0; // is it to the right of my sled?
  return found;
}

// (The lists of things I hit lately: when one gets long, forget the ones from more than 3 seconds ago.)
function forgetOld(memory) {
  if (memory.size > 60) for (const [thing, at] of memory) if (gameTime - at >= 3) memory.delete(thing);
  return memory;
}

// A tree or a rock: CLACK. How hard depends on how fast I was going (crashPower: 0 … 1).
// Crawling into it only nudges me. Going FAST (over RACE.spinHitFrom of top speed) I spin out,
// like being hit by a banana peel. (The referee is told, so the other phones see me spin.)
function hardCrash(hit) {
  crashPower = Math.max(0, Math.min(1, mySpeed / RACE.maxSpeed));
  const me = myPlayer(), bump = me ? rideEffects(me.look).bump : 1; // (a vehicle with more off-road power pushes through: rules.js VEHICLE_EFFECT)
  mySpeed *= keptSpeed(hit.rock ? RACE.rockHitSpeed : RACE.hardHitSpeed, bump); // (a rock nearly stops me)
  playSound("clack", 0.35 + 0.65 * crashPower);
  if (crashPower >= spinHitFor(bump) && gameTime - spinAt > spinFor + 1) {
    spinAt = gameTime;
    spinFor = RACE.spinTime;
    mySpins += 1;
    playSound("spin");
    sendToServer({ type: "spun" });
  }
}

// SLIPSTREAM: right behind another sled (close behind it, and nearly in line with it) for
// RACE.draftAfter seconds, I go faster (RACE.draftSpeed), like in a real race. (Bots: raceBotDraft.)
// Answers true while I am in a slipstream.
function slipstream(me, dt) {
  let behind = false;
  for (const other of Object.values(players)) {
    if (other.id === client.myId || other.finished) continue;
    const seen = otherSleds.get(other.id);
    if ((seen && seen.air > 150) || other.y < me.y + RACE.sledLength * 0.5 || other.y - me.y > RACE.draftReach) continue;
    if (Math.abs(other.x - me.x) < RACE.draftSide) { behind = true; break; }
  }
  draftFor = behind ? draftFor + dt : 0;
  const on = draftFor >= RACE.draftAfter;
  if (on && !drafting) {
    playSound("swish");
    if (draftTips < 2) { draftTips += 1; showToast("💨 Slipstream! Stay right behind a sled to go faster", "💨 זֶרֶם אֲוִיר! הִשָּׁאֲרוּ מֵאֲחוֹרֵי מִזְחֶלֶת"); }
  }
  drafting = on;
  return on;
}

// An EAGLE picked up my sled (I used an eagle gift: the referee counts it, eagleCount). It carries
// me straight down the path, high up and fast, back over the middle of the path, and puts me down
// before the next gate (I still answer every gate). Off the path, it brings me back to it, too.
function eagleStart(me) {
  if (roaming) stopRoaming();
  easyRide = null;
  boulderStop = null;
  eagleAt = gameTime;
  eagleFromX = me.x;
  const next = nextGate();
  eagleStopY = Math.min(next ? next.z - RACE.eagleGateGap : TRACK.finishZ - 3000, me.y + RACE.maxSpeed * RACE.eagleSpeed * RACE.eagleTime);
  eagleStopY = Math.max(me.y, eagleStopY);
  eagleSpeedNow = (eagleStopY - me.y) / RACE.eagleTime; // (just fast enough to get there as the eagle lets go)
  playSound("boost");
  playSound("jump");
}
function eagleCarrying() {
  return gameTime - eagleAt < RACE.eagleTime;
}
function eagleUpdate(me, dt) {
  const t = (gameTime - eagleAt) / RACE.eagleTime; // 0 → 1
  mySpeed = Math.max(RACE.maxSpeed, eagleSpeedNow);
  me.y = Math.min(eagleStopY, me.y + eagleSpeedNow * dt);
  me.x = eagleFromX * (1 - Math.min(1, t * 1.6)); // (gliding back over the middle of the path)
  mySteer = 0;
  mySlide = 0;
  myCarve = 0;
  myAir = RACE.eagleHigh * Math.sin(Math.min(1, t) * Math.PI);
  if (gameTime - eagleAt >= RACE.eagleTime) {
    // Down again, on the path, at top speed.
    eagleAt = -Infinity;
    myAir = 0;
    myVy = 0;
    mySpeed = RACE.maxSpeed;
    playSound("land");
    if (race3dAvailable()) race3dSplash(me.y, me.x, false);
  }
}

// A bush or a snowman: I plough right through it in a spray of snow, only slower.
function softBump(thing, me) {
  softAt = gameTime;
  mySpeed *= keptSpeed(RACE.softHitSpeed, rideEffects(me.look).bump);
  playSound("poof");
  if (!race3dAvailable()) return;
  if (thing.seg >= 0) race3dCrash(thing.seg, thing.offset, 1, gameTime, true);
  race3dSplash(me.y, me.x, false);
}

// ---------- Roaming: off the path, anywhere on the mountain ----------
// On the path a sled is at (y along the path, x to the side). Once it leaves the strip of
// ground beside the path it is "roaming": now it has a spot on the MAP (roamX, roamZ) and
// points any way it likes (roamHeading). Steering turns it; it goes where it points; the
// slope under it makes it faster (downhill) or slower (uphill); and where the ground drops
// away it flies. The snow off the path is deeper, so it is a bit slower there (RACE.offTrackSpeed),
// except on a secret trail. Every frame we also work out which stretch of path is nearest
// (me.y, me.x), because the gates, the race order and the other phones all use those numbers.
// It is riding the path again when it is back on it AND pointing more or less along it. (So
// you can cross a stretch of path and carry on down the mountain.)

// nose = true: the sled is still on the path and only turning further than the path allows
// (see "Turned all the way" in raceUpdate). Then it carries on the way its nose points.
function startRoaming(me, nose) {
  trackToWorld(me.y, me.x, HERE);
  roaming = true;
  offPathAt = null;
  pushPast = 0;
  leaveY = me.y; // (remember where I left the path: "back to the path" brings me back here)
  leaveX = me.x;
  roamX = HERE.x;
  roamZ = HERE.z;
  // (It carries on the way it was really moving, so nothing jumps as it leaves the path.)
  // (Turning further on the path: a sled turned all the way SLIDES at a steeper angle than its
  // nose points, so it carries on the way it slides too, as long as that is a real turn and
  // to the same side; otherwise the way its nose points.)
  const nosed = HERE.heading + Math.max(-1.3, Math.min(1.3, mySteer * RACE.maxTurn));
  const movedRel = Math.atan2(Math.sin(moveHeading - HERE.heading), Math.cos(moveHeading - HERE.heading));
  const recent = RACE.cameraMotion && gameTime - moveAt < 0.2;
  const slideOk = recent && Math.sign(movedRel) === Math.sign(mySteer) && Math.abs(movedRel) > RACE.turnJoin * RACE.maxTurn + 0.08 && Math.abs(movedRel) < 1.3;
  roamHeading = nose ? (slideOk ? moveHeading : nosed) : recent ? moveHeading : nosed;
  // (mySteer says which way I point compared with the path: from now on that is roamHeading.
  // Set it at once, or the sled is drawn one frame the old way and then the new way: a shake.)
  mySteer = Math.atan2(Math.sin(roamHeading - HERE.heading), Math.cos(roamHeading - HERE.heading)) / RACE.maxTurn;
  roamAlt = worldHeight(roamX, roamZ, findSegment(me.y).index);
  roamVy = 0;
  mySlide = 0;
}

// Am I really OFF the path (for a moment now, so the button doesn't flash on and off at the edge)?
// Turning further than the path allows, while still on it, doesn't count.
function reallyOffPath() {
  return roaming && offPathAt !== null && gameTime - offPathAt > 0.3;
}

// How far I am past the edge of the NEAREST path, of all its stretches (road widths; minus = on it).
const GAP_SPOT = {};
function penguinGap(me) {
  if (!roaming) return Math.abs(me.x) - findSegment(me.y).width;
  worldToTrack(roamX, roamZ, GAP_SPOT); // (no hint: really the nearest stretch, wherever it is)
  return GAP_SPOT.far / (RACE.roadWidth * 0.01) - findSegment(GAP_SPOT.y).width;
}

// The way out for the penguin's extra pull: of 16 directions on the map, the one that gets me
// RACE.penguinAway past every path soonest, without crossing a path on the way (that could be a
// shortcut). None does? The one that gets me furthest. (A drag heading: forward is (sin h, -cos h).)
function penguinWayOut() {
  const unit = RACE.roadWidth * 0.01, x0 = roamX, z0 = roamZ, spot = {};
  worldToTrack(x0, z0, spot);
  const now = spot.far / unit - findSegment(spot.y).width;
  let best = 0, bestScore = -Infinity;
  for (let k = 0; k < 16; k++) {
    const h = k * Math.PI / 8;
    let score = -Infinity;
    for (let d = 0.5; d <= 6; d += 0.5) {
      worldToTrack(x0 + Math.sin(h) * d * unit, z0 - Math.cos(h) * d * unit, spot);
      const gap = spot.far / unit - findSegment(spot.y).width;
      if (gap < 0) break; // (a path in the way)
      if (gap >= RACE.penguinAway) { score = 100 - d; break; }
      score = Math.max(score, gap - now); // (how much further from every path it gets me)
    }
    if (score > bestScore) { bestScore = score; best = h; }
  }
  return bestScore > 0.05 ? best : null; // (null: every way only brings me closer to a path, like inside a loop of it: stay here)
}

function stopRoaming() {
  roaming = false;
  offPathAt = null;
  penguinStranded = false; // (back on the path, however: the button works again next time)
  myAir = 0;
  myVy = 0;
}

function roamUpdate(me, dt, steer, skidding, spinning) {
  const U = 0.01, hint = findSegment(me.y).index; // (U: one track unit is this many map units)
  roamHeading += steer * (skidding ? RACE.roamSkidTurn : RACE.roamTurn) * (myAir > 0 ? RACE.airSteer : 1) * dt;
  const fx = Math.sin(roamHeading), fz = -Math.cos(roamHeading);
  const ground = worldHeight(roamX, roamZ, hint);
  const inAir = roamAlt > ground + 0.001;

  // Speed: the slope straight ahead, the deep snow, and the usual things (a boost, a skid, spinning out).
  const slope = (worldHeight(roamX + fx * 5, roamZ + fz * 5, hint) - ground) / 5; // (minus = downhill)
  const here = findSegment(me.y);
  const onPath = !offThePath(here, me.x);
  if (onPath) offPathAt = null; else if (offPathAt === null) offPathAt = gameTime; // (for the "back to the path" button)
  const trail = onPath ? null : trailAt(roamX, roamZ);
  inDeepSnow = !inAir && !onPath && !trail;
  noteDeepSnow(!onPath && !trail);
  const boosting = gameTime < boostUntil;
  const steep = 1 - (slope + RACE.slopeNormal) * RACE.slopeSpeed;
  const anona = gameTime < anonaUntil;
  const orange = gameTime < orangeUntil, fading = gameTime - orangeUntil >= 0 && gameTime - orangeUntil < 2;
  const vehicle = rideEffects(me.look);
  const top = RACE.maxSpeed * vehicle.top * (onPath ? 1 : trail ? trail.trail.speed : deepSnowSpeed())
    * (boosting ? RACE.boostSpeed : 1) * (anona ? RACE.anonaSpeed : 1) * (orange ? RACE.orangeSpeed : 1) * (spinning ? RACE.spinSpeed : 1) * (skidding ? RACE.skidSpeed : 1) * (splat ? RACE.splatSpeed : 1)
    * Math.max(RACE.roamSlope[0], Math.min(RACE.roamSlope[1], steep));
  if (!inAir) {
    // (Momentum: speed I carried in is lost gently, not all at once. Spinning out still brakes hard.)
    if (mySpeed > top) mySpeed = Math.max(top, mySpeed - (spinning ? RACE.offTrackSlowdown : fading ? RACE.orangeFade : onPath || trail ? RACE.coast : RACE.roamCoast) * dt);
    else mySpeed = Math.min(top, mySpeed + RACE.accel * vehicle.start * (orange ? RACE.orangeKick : 1) * spinAccel(gameTime - spinAt, spinFor) * dt);
  }
  myCarve = inAir ? 0 : steer;
  if (trail && lastSecret !== trail.trail) {
    // (Found a secret trail? Say so, once for each one.)
    lastSecret = trail.trail;
    showToast("🤫 A secret trail!", "🤫 שְׁבִיל סוֹדִי!");
    playSound("item");
  }

  // Move, and then: am I on the ground, or in the air?
  const dragging = gameTime - dragAt < dragTime;
  // (While a penguin drags me, its pull is all that moves me: I don't slide on down the mountain as well.)
  const step = dragging ? 0 : Math.max(0, mySpeed) * U * dt;
  roamX += fx * step;
  roamZ += fz * step;
  if (dragging) {
    // A penguin has me (see raceUpdate): it drags me away from the path, and slows me down.
    // Which way: dragTurn round from the way the path ran where it caught me (dragHeading) toward
    // side dragDir. (Forward is (sin, -cos) of the heading on the map; its right-hand side is (cos, sin).)
    const pull = dragPull * RACE.roadWidth * U * dt, h = dragHeading;
    roamX += (Math.sin(h) * Math.cos(dragTurn) + Math.cos(h) * dragDir * Math.sin(dragTurn)) * pull;
    roamZ += (-Math.cos(h) * Math.cos(dragTurn) + Math.sin(h) * dragDir * Math.sin(dragTurn)) * pull;
    mySpeed = Math.min(mySpeed, RACE.maxSpeed * dragKeep);
  }
  const under = worldHeight(roamX, roamZ, hint), gravity = RACE.gravity * U * vehicle.fall; // (light vehicles fall slower: rules.js VEHICLE_EFFECT.fall)
  let landed = false;
  if (gameTime - dragAt < dragTime + RACE.penguinGhost) {
    // Carried by a penguin (and a moment after): it glides smoothly along the ground, never flying
    // or bumping, even off a bridge (it eases down to the ground instead of dropping).
    roamAlt += (under - roamAlt) * Math.min(1, 10 * dt);
    roamVy = 0;
  } else if (inAir) {
    roamVy -= gravity * dt;
    roamAlt += roamVy * dt;
    if (roamAlt <= under) { landed = roamVy < -6; roamAlt = under; roamVy = 0; }
  } else {
    // (If the ground drops away faster than a sled can fall, the sled leaves the ground.)
    const follow = (under - roamAlt) / dt, fall = roamVy - gravity * dt;
    if (follow < fall - 2) { roamVy = fall; roamAlt += fall * dt; }
    else { roamVy = Math.min(follow, 12); roamAlt = under; }
  }
  const high = roamAlt - under;
  const carried = gameTime - dragAt < dragTime + RACE.penguinGhost; // (carried by a penguin: gliding, not jumping)
  if (high > 1.2 && myAir === 0 && !carried) playSound("jump");
  myAir = high > 0.25 ? high / U : 0;

  // Which stretch of path is nearest, and where I am on it.
  worldToTrack(roamX, roamZ, ROAM, hint);
  me.y = ROAM.y;
  me.x = ROAM.x;
  const off = roamHeading - ROAM.heading, rel = Math.atan2(Math.sin(off), Math.cos(off)); // which way I point, compared with the path
  mySteer = rel / RACE.maxTurn;
  steerLimit = 1;
  if (landed) { playSound("land"); if (race3dAvailable()) race3dSplash(me.y, me.x, false); }

  // Running into things: the rocks along a zigzag, trees, bushes…
  const hit = mySpeed > 0 ? sledHits(roamX, roamZ, roamHeading) : null;
  if (hit && hit.soft) softBump(hit, me);
  else if (hit && hit.rock) {
    hitBoulder(hit, !hit.boulder); // (a boulder, or since 2026-12-13 any small rock too: a question)
  } else if (hit) {
    crashDir = hit.onRight ? -1 : 1;
    crashAt = gameTime;
    hardCrash(hit); // (slow = a little knock; fast = I spin out)
    const knock = Math.max(0.2, crashPower);
    roamX += Math.cos(roamHeading) * crashDir * 1.5 * knock; // shoved aside, and knocked round, away from it (less when I was slow)
    roamZ += Math.sin(roamHeading) * crashDir * 1.5 * knock;
    roamHeading += crashDir * 0.6 * knock;
    if (race3dAvailable() && hit.seg >= 0) race3dCrash(hit.seg, hit.offset, crashDir, gameTime);
  }

  const now = findSegment(me.y);
  // Much too far from any path, or down on the beach: straight back to the path.
  if (ROAM.far > RACE.roamFar || now.sand > 0.3 || me.y >= TRACK.finishZ || me.y < TRACK.startZ) { returnToPath(me, true); return; }
  // Back on the path and pointing nearly along it (within RACE.turnJoin of a normal full turn):
  // I am riding the path again. (Pointing more across it, I just carry on: across the path, or
  // down it at an angle. So the sled never snaps back to a smaller turn.)
  // (Coming up to a snow ramp on the path, I ride the path again anyway, so I go up the ramp.)
  const onRamp = rampHeightAt(me.y, me.x) > 0 || rampHeightAt(me.y + RACE.sledLength * 2, me.x) > 0;
  if (myAir === 0 && !now.bridge && Math.abs(me.x) < now.width - 0.08 && !offThePath(now, me.x) && (Math.abs(rel) < RACE.turnJoin * RACE.maxTurn || (onRamp && Math.abs(rel) < 1.3))) {
    stopRoaming();
    mySteer = Math.max(-RACE.skidTurn, Math.min(RACE.skidTurn, rel / RACE.maxTurn));
    steerLimit = Math.max(1, Math.abs(mySteer));
    // (Keep sliding across the path exactly the way I was going, so the sled and the view don't
    // jump: sideways speed = forward speed × tan(angle), in road widths. Grip then eases it.)
    mySlide = Math.tan(Math.max(-1.2, Math.min(1.2, rel))) * Math.max(0, mySpeed) / RACE.roadWidth;
  }
  checkGates(me);
}

// A BOULDER: one of the huge pale rocks out on the mountainside. It stops me dead, and a
// question pops up (like the rocks in Capture the Flag). A right answer and my sled hops
// right over it; after that it can not stop me again this race.
// A small ROCK (beside the path, on it, or out on the mountain) does the same since 2026-12-13
// (Daniel: "make the small rocks give a question"): small = true changes only the words.
// (Rocks on the path have no id: the rock itself is remembered instead.)
function hitBoulder(boulder, small) {
  crashAt = gameTime;
  crashPower = 0.4;
  mySpeed = 0;
  boulderStop = boulder;
  steerFingers.clear();
  skidFingers.clear();
  playSound("clack");
  openQuiz({
    title: small ? "🪨 A rock! Answer to hop over it" : "🪨 A boulder! Answer to hop over it",
    titleHe: small ? "🪨 סֶלַע! עֲנוּ כְּדֵי לְדַלֵּג מֵעָלָיו" : "🪨 סֶלַע עֲנָק! עֲנוּ כְּדֵי לְדַלֵּג מֵעָלָיו",
    closable: false,
    onCorrect: () => {
      if (boulderStop !== boulder) return;
      boulderStop = null;
      bouldersDone.add(boulder.id ?? boulder);
      if (!roaming) {
        // On the path: a little hop, and on over it.
        myAir = 1;
        myVy = RACE.rockHopPath;
        mySpeed = Math.max(mySpeed, 1900);
        playSound("boing");
        return;
      }
      // Up and over!
      roamAlt += 0.5;
      roamVy = RACE.boulderHop;
      mySpeed = Math.max(mySpeed, 1900);
      playSound("boing");
    },
  });
}

// SPLAT: a mango, a rimon or a pigeon hit me. Its mess covers the screen, and a question pops up;
// a right answer wipes it off (the drawing stops as soon as the question closes: raceUpdate).
function startSplat(kind) {
  const blobs = [];
  for (let i = 0; i < 9; i++) {
    // (Spread round the screen, more at the edges, so the question in the middle can still be read.)
    const angle = Math.random() * Math.PI * 2, out = 0.25 + Math.random() * 0.3;
    blobs.push({ x: 0.5 + Math.cos(angle) * out, y: 0.5 + Math.sin(angle) * out * 0.9, size: 0.09 + Math.random() * 0.09, turn: Math.random() * Math.PI * 2 });
  }
  const hadOne = Boolean(splat);
  splat = { kind, blobs };
  // Off the path? A little hop onto the nearest stretch of it (never past a gate I haven't answered),
  // so the sled can steer itself along the path while I answer (Daniel 2026-12-09).
  const me = myPlayer();
  if (roaming && me && !easyRide) {
    worldToTrack(roamX, roamZ, ROAM, findSegment(me.y).index);
    const next = nextGate(), last = Math.floor(((next ? next.z : TRACK.finishZ) - 600) / RACE.segmentLength);
    const y = Math.max(TRACK.startZ, Math.min(last * RACE.segmentLength, ROAM.y));
    const seg = findSegment(y), room = Math.max(0.1, seg.width - 0.3);
    stopRoaming();
    me.y = y;
    me.x = Math.max(-room, Math.min(room, ROAM.x));
    if (offThePath(seg, me.x)) me.x = seg.islandAt + (me.x >= seg.islandAt ? 1 : -1) * (seg.island + 0.35); // (not onto the island where the path splits)
    mySteer = 0;
    mySlide = 0;
    bounceAt = gameTime; // (the same little hop as a gate's, on the spot)
    bounceFrom = y;
    bounceTo = y;
  }
  steerFingers.clear();
  skidFingers.clear();
  if (hadOne || quiz.open) return; // (a question is up already, like a boulder's: answering that one wipes this off too)
  const titles = {
    mango:  ["🥭 Mango juice all over! Answer to wipe it off", "🥭 מִיץ מַנְגּוֹ בְּכָל מָקוֹם! עֲנוּ כְּדֵי לְנַגֵּב"],
    rimon:  ["💥 Rimon seeds everywhere! Answer to wipe them off", "💥 גַּרְעִינֵי רִמּוֹן בְּכָל מָקוֹם! עֲנוּ כְּדֵי לְנַגֵּב"],
    pigeon: ["🕊️ Feathers in your face! Answer to shake them off", "🕊️ נוֹצוֹת בַּפָּנִים! עֲנוּ כְּדֵי לְנַעֵר אוֹתָן"],
  }[kind];
  // (Never the same word as the gate just ahead: that one is asked at the gate.)
  openQuiz({ title: titles[0], titleHe: titles[1], closable: false, avoid: gateQuestion ? gateQuestion.entry : null, onCorrect: () => {} });
}

// The mess on the screen: big splashes (mango: orange juice; rimon: red juice with seeds;
// pigeon: grey-white feathers), with drips running down.
function drawSplat(ctx, w, h) {
  const colors = { mango: ["#f59e0b", "#fbbf24"], rimon: ["#b91c1c", "#ef4444"], pigeon: ["#94a3b8", "#475569"] }[splat.kind];
  ctx.save();
  ctx.globalAlpha = 0.88;
  for (const b of splat.blobs) {
    const x = b.x * w, y = b.y * h, r = b.size * Math.min(w, h) * 1.6;
    ctx.fillStyle = colors[0];
    if (splat.kind === "pigeon") {
      // A feather: a long leaf shape with a line down the middle.
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(b.turn);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.9, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = colors[1];
      ctx.lineWidth = Math.max(2, r * 0.05);
      ctx.beginPath();
      ctx.moveTo(-r * 1.1, 0);
      ctx.lineTo(r * 0.85, 0);
      ctx.stroke();
      ctx.restore();
      continue;
    }
    // A splash: a round blob with smaller drops round it, and a drip running down.
    ctx.beginPath();
    ctx.arc(x, y, r * 0.6, 0, Math.PI * 2);
    for (let k = 0; k < 7; k++) {
      const a = b.turn + k * 0.9, d = r * (0.7 + (k % 3) * 0.15);
      ctx.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.1 + (k % 2) * 0.08), 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.fillRect(x - r * 0.08, y, r * 0.16, r * (0.9 + (b.turn % 1)));
    ctx.fillStyle = colors[1];
    ctx.beginPath();
    ctx.arc(x - r * 0.18, y - r * 0.18, r * 0.22, 0, Math.PI * 2); // (a shiny spot)
    ctx.fill();
    if (splat.kind === "rimon") {
      // Rimon seeds: little dark-red drops scattered on the juice.
      ctx.fillStyle = "#7f1d1d";
      for (let k = 0; k < 6; k++) {
        const a = b.turn * 3 + k * 1.1, d = r * 0.35 * ((k % 3) + 1) / 3;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.07, r * 0.1, a, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

// The "back to the path" button (or the R key): a hop back to the spot where I left the path.
// It costs a moment: you start again from a standstill. (auto = the game did it, not me.)
function returnToPath(me, auto) {
  if (!roaming) return;
  // A penguin dragged me off: no button, I have to find my own way back. (Lost far away, the game
  // still brings me back by itself: auto.)
  if (!auto && !reallyOffPath()) return; // (still on the path: nothing to go back to)
  if (penguinLocked() && !auto) { showToast("🐧 No way back for you: ride back to the path yourself!", "🐧 תַּחְזְרוּ לַשְּׁבִיל לְבַד!"); return; }
  worldToTrack(roamX, roamZ, ROAM, findSegment(me.y).index);
  // The nearest stretch of path. But if another stretch is nearly as close and further down
  // the race, that one: the button never sends you back up the mountain if it can help it.
  // (And never past a gate I have not answered yet.)
  const next = nextGate(), last = Math.floor(((next ? next.z : TRACK.finishZ) - 600) / RACE.segmentLength);
  // Back to where I LEFT the path. (So the button, or straying too far, never works as a
  // shortcut: to skip a piece of the path you have to find your own way back onto it.)
  const y = Math.max(TRACK.startZ, Math.min(last * RACE.segmentLength, leaveY)), x = leaveX;
  const seg = findSegment(y), room = Math.max(0.1, seg.width - 0.3);
  stopRoaming();
  me.y = y;
  me.x = Math.max(-room, Math.min(room, x));
  if (offThePath(seg, me.x)) me.x = seg.islandAt + (me.x >= seg.islandAt ? 1 : -1) * (seg.island + 0.35); // (not onto the island where the path splits)
  mySteer = 0;
  mySlide = 0;
  mySpeed = 0;
  bounceAt = gameTime; // (the same little hop as when a gate bounces me, but on the spot)
  bounceFrom = y;
  bounceTo = y;
  playSound("boing");
  if (auto) showToast("↩ Back on the path", "↩ חֲזָרָה לַשְּׁבִיל");
}

// ---------- Answer gates ----------
// When a gate comes into view, this phone picks a word from MY level (each phone asks its
// own questions, like the quiz popup): the English goes on the sign, and the right Hebrew
// plus 2 wrong ones go over the 3 lanes, in random order. Whichever lane I'm in when I
// pass under the gate is my answer. Right = a boost and a gift. Wrong = the gate bounces
// me back up the path to try again (the same question), until I get it right.

// The next gate I have not answered yet: { z (its distance along the race), gate }, or null.
// (Wherever I am: you can not get out of answering a gate by going round it off the path.
// Pass it without answering, by any way at all, and it bounces you back.)
function nextGate() {
  for (const gate of TRACK.gates) {
    if (gate.z > lastGateZ) return { z: gate.z, gate };
  }
  return null;
}

// The question on a gate's sign. The German course needs its hints there too (like "Sie" or "Präteritum":
// without them, a Hebrew question can have two right German answers).
function gatePrompt(entry) {
  return COURSE.id === "de" && entry.hint ? `${entry.english} (${entry.hint})` : entry.english;
}

// Which lane a sideways spot is in at a gate: 0 = left, 1 = middle, 2 = right, -1 = not under the gate (off the path).
function laneAt(x, gate) {
  const across = (x - gate.center) / gate.half; // -1 = the gate's left pole, 1 = its right pole
  if (Math.abs(across) > 1) return -1;
  return Math.max(0, Math.min(2, Math.floor((across + 1) / 2 * 3)));
}

// Three answers: the right one and 2 wrong ones (the quiz's tricky wrong answers first).
function gateChoices(entry) {
  let others = [];
  try {
    others = buildChoices(entry).filter((hebrew) => hebrew !== entry.hebrew);
  } catch (error) {
    reportProblem(error);
  }
  if (others.length < 2) {
    const spare = shuffle(WORDS.map((w) => w.hebrew).filter((hebrew) => !tooAlike(hebrew, entry.hebrew) && !others.some((o) => tooAlike(o, hebrew))));
    others = [...others, ...spare].slice(0, 2);
  }
  return shuffle([entry.hebrew, others[0], others[1]].filter(Boolean));
}

// Am I far away from this gate, out on the mountain (more than RACE.gateBypassFar road widths
// beyond its poles)? Then I may ride right past it: see checkGates. (Measured on the map, not
// along the path: off the path, the "nearest stretch of path" can be a different stretch.)
function farFromGate(me, gate) {
  if (!roaming) return false;
  trackToWorld(gate.z, gate.center, GATE_SPOT);
  const across = Math.hypot(roamX - GATE_SPOT.x, roamZ - GATE_SPOT.z) / (RACE.roadWidth * 0.01); // (in road widths)
  return across > gate.half + RACE.gateBypassFar;
}
const GATE_SPOT = { x: 0, z: 0, heading: 0 };

// Riding past a gate far out on the mountain: no question, no boost and no gift, but no bounce
// either. (Daniel 2026-12-09: being sent back to the path out there was glitchy and confusing,
// and riding off the path is slow enough already.)
// A gate I rode through during a splat: its question, now, in the popup (the same word as on the gate).
function askOwedGate() {
  const owed = owedGates.shift();
  owedEntry = owed.entry; // (a gate question, though the splat is still up: right first time still gives corn)
  openQuiz({
    title: `🚩 Gate ${owed.gate.number + 1}: you rode through it. Now its question!`,
    titleHe: `🚩 שַׁעַר ${owed.gate.number + 1}: עַכְשָׁו הַשְּׁאֵלָה שֶׁלּוֹ!`,
    entry: owed.entry, closable: false,
    onCorrect: () => {
      boostUntil = gameTime + RACE.boostTime;
      sendToServer({ type: "gift", gate: owed.gate.number });
      playSound("boost");
      playSound("item");
    },
  });
}

function bypassGate(gate) {
  lastGateZ = gate.z;
  if (gateQuestion && gateQuestion.gate === gate) gateQuestion = null;
  gateFeedback = null;
}

// ---------- Corn: food for my farm (Daniel 2026-12-12) ----------
// Get a question right the FIRST time (a gate, or a popup question) and a corn stalk pops up just
// ahead of my sled, on the path. Drive over it: CORN.food kg of food goes into my farm's barn
// (farm.js: farmAddFood). Only on my phone: the others don't see my corn.
const CORN = {
  ahead: 9000,  // it pops up this far ahead of me (track units: about two seconds at full speed; Daniel 2026-12-13: further)
  reach: 0.45,  // I collect it when my sled is this close sideways (road widths)…
  near: 350,    // …and this close along the path
  food: 0.2,    // kg of food in one stalk (200 g; Daniel 2026-12-13)
};
const cornStalks = []; // { id, y, x }: the stalks waiting on the path ahead of me
let cornCount = 0;
let cornToastShown = false; // the "+200 g" message shows only for the FIRST stalk of each race (Daniel 2026-12-13)
function cornAhead() {
  const me = myPlayer();
  if (!me || gameTime < raceInfo.startAt || myFinishedPlace) return;
  const y = me.y + CORN.ahead;
  if (y > TRACK.finishZ - 1500) return; // (not out on the beach)
  const room = Math.max(0.2, findSegment(y).width - 0.4);
  const x = Math.max(-room, Math.min(room, me.x + (Math.random() - 0.5) * 0.6)); // (about where I am now, on the path)
  cornStalks.push({ id: ++cornCount, y, x });
}
// A popup question (quiz.js) got right the first time: corn, if I'm in a race.
function raceFirstTry() {
  if (splat && quiz.entry !== owedEntry) return; // (a mango, rimon or pigeon hit me: no corn for that question; Daniel 2026-12-13)
  if (boulderStop) return; // (a boulder question gives no corn either; Daniel 2026-12-13)
  if (client.mode === "race" && client.phase === "playing") cornAhead();
}
function cornCheck(me) {
  for (let k = cornStalks.length - 1; k >= 0; k--) {
    const s = cornStalks[k];
    if (Math.abs(me.y - s.y) < CORN.near && Math.abs(me.x - s.x) < CORN.reach) {
      cornStalks.splice(k, 1);
      if (typeof farmAddFood === "function") farmAddFood(CORN.food);
      playSound("munch");
      if (!cornToastShown) showToast("🌽 +200 g of food for your farm", "🌽 +200 גְּרָם אֹכֶל לַחַוָּה");
      cornToastShown = true;
    } else if (me.y > s.y + 2500) cornStalks.splice(k, 1); // (missed it: gone)
  }
}

function checkGates(me) {
  cornCheck(me);
  // A gate is coming: put a question on it.
  if (!gateQuestion) {
    let next = nextGate();
    // (Already past it, far out on the mountain? Skip it quietly, and any others like it.)
    while (next && me.y >= next.z && farFromGate(me, next.gate)) { bypassGate(next.gate); next = nextGate(); }
    if (next && next.z - me.y <= RACE.gateShowAt * RACE.segmentLength) {
      const entry = pickNextWord();
      gateQuestion = { z: next.z, gate: next.gate, entry, choices: gateChoices(entry), shownAt: gameTime, lane: laneAt(me.x, next.gate), settledAt: gameTime, tries: 0, wrong: [false, false, false] };
      gateFeedback = null; // (the new question replaces the last "Correct!")
      try { speakSteps([{ card: null, lines: [englishLine(entry)] }]); } catch (error) { reportProblem(error); }
    }
    return;
  }
  // Remember when I last changed lanes: that's how long I took to "answer" (for Auto levels).
  // (Only a sled that is really AT the gate is in one of its lanes: one that got past it some other way is not.)
  const lane = me.y < gateQuestion.z + 1500 ? laneAt(me.x, gateQuestion.gate) : -1;
  if (lane !== gateQuestion.lane) {
    gateQuestion.lane = lane;
    gateQuestion.settledAt = gameTime;
  }
  if (me.y < gateQuestion.z || gameTime - bounceAt < RACE.gateBounceTime) return;

  // A splat question is up (a mango, rimon or pigeon hit me): no bounce. I ride on through the
  // gate, and its question comes after the splat one (askOwedGate).
  if (splat) {
    owedGates.push({ entry: gateQuestion.entry, gate: gateQuestion.gate });
    lastGateZ = gateQuestion.z;
    gateQuestion = null;
    gateFeedback = null;
    return;
  }

  // Past the gate, but far away from it, out on the mountain: I just ride on (no gift).
  // (Close beside it = going round it: that still bounces me back, below.)
  if (lane === -1 && farFromGate(me, gateQuestion.gate)) {
    showToast(`Gate ${gateQuestion.gate.number + 1} skipped: no gift`, `דִּלַּגְתֶּם עַל שַׁעַר ${gateQuestion.gate.number + 1}: אֵין מַתָּנָה`);
    bypassGate(gateQuestion.gate);
    return;
  }

  // Passing under the gate: the lane I'm in is my answer.
  const { entry, choices, shownAt, settledAt, gate } = gateQuestion;
  const right = lane !== -1 && choices[lane] === entry.hebrew;
  // Only my FIRST try counts for my level and my word list (after that I already know one wrong answer).
  if (gateQuestion.tries === 0 && lane !== -1) {
    autoLevelAnswer(right, Math.max(0, settledAt - shownAt));
    recordAnswer(entry, right);
  }
  if (right) {
    // Through! A boost, and a gift (the referee picks which one; if my hands are full I keep what I have).
    lastGateZ = gateQuestion.z;
    const missedIt = gateQuestion.tries > 0;
    if (!missedIt) cornAhead(); // (right the first time: a corn stalk just ahead)
    gateQuestion = null;
    gateFeedback = { kind: "right", entry, until: gameTime + RACE.feedbackTime };
    boostUntil = gameTime + RACE.boostTime;
    sendToServer({ type: "gift", gate: gate.number });
    playSound("correct");
    playSound("boost");
    playSound("item");
    // Read the right Hebrew answer out loud. (Got it wrong first? The word card at the top shows it
    // while it is read again, Hebrew, English, Hebrew, like after a miss in Capture the Flag: Daniel 2026-12-10.)
    try { speakSteps([missedIt ? { card: entry, lines: [hebrewLine(entry), englishLine(entry), hebrewLine(entry)] } : { card: null, lines: [hebrewLine(entry)] }]); } catch (error) { reportProblem(error); }
    return;
  }
  // A wrong answer (or I went round the side of the gate): the gate BOUNCES me back up the
  // path, and I come down again for another try, with the same question, until I get it right.
  // (The answer I tried gets a ✗, so I don't pick it again.)
  gateQuestion.tries += 1;
  if (lane !== -1) gateQuestion.wrong[lane] = true;
  gateQuestion.settledAt = gameTime;
  gateFeedback = { kind: lane === -1 ? "missed" : "wrong", entry, until: gameTime + 1.6 };
  if (roaming) { stopRoaming(); mySteer = Math.max(-1, Math.min(1, mySteer)); } // (wherever I was: back onto the path, in front of the gate)
  bounceAt = gameTime;
  bounceFrom = Math.min(me.y, gate.z + 1500); // (off the path the nearest stretch can be further down: start the hop from the gate)
  bounceTo = Math.max(TRACK.startZ, gate.z - RACE.gateBounce);
  mySpeed = 0;
  boostUntil = -Infinity;
  playSound("wrong");
  playSound("boing");
  // Say the English word again.
  try { speakSteps([{ card: null, lines: [englishLine(entry)] }]); } catch (error) { reportProblem(error); }
}

// Everyone in order: finished sleds by their place, then the rest by how far they've gone.
function raceOrder() {
  return Object.values(players).sort((a, b) => {
    if (a.finished || b.finished) return (a.finished ? a.place : Infinity) - (b.finished ? b.place : Infinity);
    return b.y - a.y;
  });
}

// ---------- Drawing ----------

function raceRender() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

  const me = myPlayer();
  const racing = me && client.phase !== "lobby";
  // In the lobby (behind the room code), the camera just glides along the track.
  const myY = racing ? me.y : TRACK.startZ + (gameTime * 1500) % (TRACK.finishZ - TRACK.startZ);
  const myX = racing ? me.x : 0;

  // A little shake right after a crash.
  const sinceCrash = Math.max(0, Math.min(gameTime - crashAt, (gameTime - softAt) * 2 + 0.15)); // (a bush shakes the screen too, but less)
  const sinceBump = Math.max(0, gameTime - bumpAt);
  const shake = sinceCrash < 0.3 ? (1 - sinceCrash / 0.3) * 8 : 0;
  if (shake) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

  const sleds = !racing ? [] : Object.values(players)
    .filter((p) => p.id !== client.myId)
    .map((p) => {
      const seen = otherSleds.get(p.id) || { air: 0, spinAt: -Infinity };
      return {
        id: p.id, y: p.y, x: p.x, color: p.color, name: p.name, look: p.look, turn: (p.steer || 0) * RACE.maxTurn, speed: Math.max(0, p.speed || 0) / RACE.maxSpeed,
        air: seen.air, spin: spinAngle(gameTime - seen.spinAt, seen.spinFor), float: p.y >= TRACK.waterZ && seen.air < 20,
        gas: (p.gasUntil || -Infinity) > gameTime,
      };
    });
  // The banana peels, mangoes and rimonim on the path.
  // (A mango or a thrown rimon flies fast, so between the referee's messages we move it along ourselves.)
  const things = (raceInfo.things || []).map((thing) => {
    // (A penguin that is dragging a sled is drawn holding on to that sled's side, wherever this phone shows the sled.)
    const victim = thing.drag ? (thing.drag === client.myId ? { y: myY, x: myX } : players[thing.drag]) : null;
    if (victim && thing.kind === "eagle") {
      // (An eagle is drawn holding on to the sled it carries, high above the rider, wherever this phone shows that sled.)
      const up = thing.drag === client.myId ? myAir : (otherSleds.get(thing.drag) || { air: victim.air || 0 }).air;
      return { id: thing.id, kind: "eagle", x: victim.x, y: victim.y + RACE.sledLength * 0.55, air: up + RACE.eagleRide, carrying: true }; // (a little ahead of the rider, as if it pulls the sled along)
    }
    if (victim) return { id: thing.id, kind: thing.kind, dir: thing.dir, dragging: true, air: 0, x: victim.x + thing.dir * 0.32, y: victim.y + RACE.sledLength * 0.45 };
    return {
      id: thing.id, kind: thing.kind, air: thing.air || 0,
      x: thing.x + (thing.vx || 0) * Math.max(0, Math.min(0.2, gameTime - raceInfo.thingsAt)), // (a thrown rimon also moves sideways: it flies straight, not along the path)
      y: thing.y + (thing.speed || 0) * Math.max(0, Math.min(0.2, gameTime - raceInfo.thingsAt)),
    };
  });
  // My corn stalks on the path ahead (only I see them).
  for (const s of cornStalks) things.push({ id: "corn" + s.id, kind: "corn", x: s.x, y: s.y, air: 0, phase: s.id * 1.7 });
  // The mountain goats near me: walking about, or (just bumped) flying off through the air.
  for (const goat of racing ? TRACK.goats : []) {
    if (Math.abs(goat.z - myY) > 30000) continue;
    const hit = goatHits.get(goat.id);
    const since = hit ? gameTime - hit.at : Infinity;
    if (since >= 1.6 && since < RACE.goatAway) continue; // knocked away: it will wander back later
    if (since < 1.6) {
      goatSpot(goat, hit.at, GOAT);
      things.push({ id: "goat" + goat.id, kind: "goat", x: GOAT.x + hit.dir * since * 1.5, y: GOAT.z + since * 4500, air: Math.max(0, 2400 * since - 1500 * since * since), facing: hit.dir, tumble: since + 0.01, phase: goat.phase });
    } else {
      goatSpot(goat, gameTime, GOAT);
      things.push({ id: "goat" + goat.id, kind: "goat", x: GOAT.x, y: GOAT.z, air: 0, facing: GOAT.facing, tumble: 0, phase: goat.phase });
    }
  }
  const gate = racing && gateQuestion ? { number: gateQuestion.gate.number, english: gatePrompt(gateQuestion.entry), choices: gateQuestion.choices, wrong: gateQuestion.wrong } : null;
  // (Bounced back by a gate: the sled hops through the air on the way.)
  const sinceBounce = gameTime - bounceAt;
  const hop = racing && sinceBounce >= 0 && sinceBounce < RACE.gateBounceTime ? Math.sin(sinceBounce / RACE.gateBounceTime * Math.PI) * 380 : 0;
  // The view turns (part of the way) with my sled, so the world swings round when I steer.
  // (In a skid the sled swings round a lot further than the view does.)
  // (Roaming off the path: the view simply looks the way the sled points.)
  let viewTurn = 0;
  let sledTurn = mySteer * RACE.maxTurn; // which way my sled is drawn pointing, compared with the path
  if (racing) {
    const around = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    trackToWorld(myY, 0, HERE);
    // The camera sits BEHIND the sled and follows the way it points (RACE.cameraTurn = how much
    // of the way), swinging round smoothly (RACE.cameraFollow), never in a jump.
    // RACE.cameraMotion: on the path too, the camera looks the way the sled is really MOVING
    // (the same as off the path), so a sled cutting across a bend stays in front of the camera.
    // (Standing still, or thrown back by a gate: the old way, along the path and the sled's nose.)
    // (Not in easy mode: there a lane change is quick and sideways, and the view should stay calm.)
    const moving = RACE.cameraMotion && !easyMode && !roaming && gameTime - moveAt < 0.2 && gameTime - spinAt > spinFor;
    // (The sled is then drawn pointing the way it moves, with its nose a little further into the turn.)
    if (moving) sledTurn = around(moveHeading - HERE.heading) + mySteer * RACE.maxTurn * 0.3;
    // (Just broke free to turn further, or just came back onto the path: the sled is worked out a
    // different way now, so it would jump a little. Instead it glides across in 0.35 s.)
    if (roaming !== turnBlendRoam) {
      if (turnBlendWas !== null) {
        turnBlendBy = around(turnBlendWas - (HERE.heading + sledTurn));
        if (Math.abs(turnBlendBy) > 1.2) turnBlendBy = 0; // (a real jump, like "back to the path": no gliding)
        turnBlendAt = gameTime;
      }
      turnBlendRoam = roaming;
    }
    const blendT = (gameTime - turnBlendAt) / 0.35;
    if (blendT < 1) sledTurn += turnBlendBy * (1 - blendT) * (1 - blendT);
    turnBlendWas = HERE.heading + sledTurn;
    const wanted = roaming ? roamHeading : moving ? moveHeading : HERE.heading + Math.max(-1.6, Math.min(1.6, mySteer)) * RACE.maxTurn * RACE.cameraTurn;
    const since = Math.max(0, Math.min(0.05, gameTime - lastRenderAt));
    lastRenderAt = gameTime;
    if (camTurn === null) camTurn = wanted;
    else camTurn += around(wanted - camTurn) * (1 - Math.exp(-RACE.cameraFollow * since));
    camLast = camTurn;
    viewTurn = around(camTurn - HERE.heading);
  } else {
    camLast = null;
    camTurn = null;
    turnBlendWas = null;
  }

  // Real 3D (race-3d.js) if this phone can do it: the world is drawn on the 3D canvas
  // behind this one, and this canvas only adds the snowflakes and the race info on top.
  const fraction = Math.max(0, mySpeed) / RACE.maxSpeed;
  let sledOnScreen = null;
  if (race3dAvailable()) {
    sledOnScreen = drawRace3d({
      along: myY, side: myX, turn: sledTurn, viewTurn, racing, time: gameTime, gate, free: roaming,
      color: (me && me.color) || RACE.colors[0], look: me && me.look,
      sleds, things,
      air: racing ? myAir + hop : 0, spin: spinAngle(gameTime - spinAt, spinFor), float: racing && inWater, // flying, spinning out, floating in the lake
      charge: 0,
      gas: racing && (me.gasUntil || -Infinity) > gameTime, // (gas is pouring out behind my sled)
      bounce: myAir > 0 || inWater ? 0 : inDeepSnow ? Math.sin(gameTime * 30) * 0.12 : Math.sin(gameTime * 18) * 0.03 * fraction,
      wobble: (sinceCrash < 0.7 ? Math.exp(-5 * sinceCrash) * Math.sin(sinceCrash * 24) * 0.3 * crashDir : 0) // rocking after a crash…
        + (sinceBump < 0.5 ? Math.exp(-7 * sinceBump) * Math.sin(sinceBump * 26) * 0.14 * bumpDir : 0),      // …and a little after bumping a sled
      speed: fraction, carve: myCarve, deep: inDeepSnow || mySkid, // (for the snow spray: a skid throws up lots of it)
      shake: shake / 8,
    }, w, h);
  }
  if (sledOnScreen) ctx.clearRect(-10, -10, w + 20, h + 20); // (see-through, so the 3D world shows)
  else {
    hideRace3d();
    drawRaceScene(ctx, w, h, { cameraZ: myY - raceCamera.playerZ, cameraX: myX, turn: raceTurn, viewTurn, time: gameTime, sleds, gate, things });
  }
  // Snow falling up high (it stops lower down, where the snow has melted).
  drawSnowfall(ctx, w, h, gameTime, findSegment(myY).snow, racing ? mySpeed / RACE.maxSpeed : 0.5, -viewTurn * w);
  if (!racing) return;
  // Gas from a sled just ahead of me: a thick cloud over everything (but not over the race info).
  const gas = gasAround(me);
  if (gas > 0) drawGas(ctx, w, h, gas);
  if (splat) drawSplat(ctx, w, h); // (a mango, rimon or pigeon hit me: its mess, until I answer)
  const boosting = gameTime < boostUntil || gameTime < anonaUntil || gameTime < orangeUntil;
  if (boosting) drawBoostLines(ctx, w, h, gameTime);
  else if (drafting || eagleCarrying()) { ctx.globalAlpha = 0.45; drawBoostLines(ctx, w, h, gameTime); ctx.globalAlpha = 1; } // (slipstream, or flying with an eagle: fainter speed lines)

  // My sled, in the middle, where the track is under the camera. It bumps along in deep snow.
  // (On a sideways phone the screen is wide but short, so the sled is kept from getting too big.)
  // (In 3D the sled is part of the 3D world; here we only need to know where it is, for the snow spray.)
  const size = sledOnScreen ? sledOnScreen.size : Math.min(SLED_WIDTH * (raceCamera.depth / raceCamera.playerZ) * w / 2, h * 0.3);
  const bounce = inDeepSnow ? Math.sin(gameTime * 30) * size * 0.025 : Math.sin(gameTime * 18) * size * 0.006 * fraction;
  const bottom = sledOnScreen ? sledOnScreen.y : h * (RACE.horizon + 0.5) + bounce - (myAir + hop) * size / SLED_WIDTH; // (higher up the screen while flying)
  const middle = sledOnScreen ? sledOnScreen.x : w / 2;
  mySledSize = size;
  ctx.fillStyle = "#ffffff";
  for (const puff of snowPuffs) {
    ctx.globalAlpha = 1 - puff.age / puff.life;
    ctx.beginPath();
    ctx.arc(middle + puff.x, bottom - size * 0.05 + puff.y, puff.size * (1 + puff.age * 2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // (The sled points a bit further round than the view, so you can see it turning.)
  if (!sledOnScreen) drawSled(ctx, w / 2, bottom, size, me.color || RACE.colors[0], mySteer * RACE.maxTurn - viewTurn * 0.5 + spinAngle(gameTime - spinAt, spinFor), gameTime, null);

  // The race info on top.
  const order = raceOrder();
  const started = gameTime >= raceInfo.startAt;
  const sinceStart = gameTime - raceInfo.startAt;
  drawRaceHud(ctx, w, h, {
    place: order.indexOf(me) + 1,
    racers: order.length,
    kmh: Math.round(fraction * 90),
    countdown: !started ? Math.max(1, Math.ceil(raceInfo.startAt - gameTime)) : sinceStart < 0.8 ? "go" : null,
    finishedPlace: myFinishedPlace,
    deepSnow: inDeepSnow,
    showHint: !started || sinceStart < RACE.hintTime, // the "hold to turn / corner buttons to skid" circles
    skidding: mySkid,
    easy: easyMode,
    gate: gateQuestion ? {
      english: gatePrompt(gateQuestion.entry), choices: gateQuestion.choices, myLane: laneAt(me.x, gateQuestion.gate),
      wrong: gateQuestion.wrong, // (the answers I already tried: they get a ✗)
      // Fully shown until the gate is 40 segments away, then fading to almost nothing at 12.
      fade: Math.max(0.12, Math.min(1, ((gateQuestion.z - me.y) / RACE.segmentLength - 12) / 28)),
    } : null,
    feedback: gateFeedback && gameTime < gateFeedback.until ? gateFeedback : null,
    boosting,
    flying: myAir > 120,
    spinning: gameTime - spinAt < spinFor,
    inWater,
  });
}

// ---------- Gas ----------
// A sled that uses the gas gift pours out a thick cloud for RACE.gasTime seconds. Everyone
// up to RACE.gasReach behind it is inside the cloud: the closer, the thicker.
// How thick the gas is around me right now: 0 = none … 1 = the thickest.
function gasAround(me) {
  let thick = 0;
  for (const other of Object.values(players)) {
    if (other.id === client.myId) continue;
    const left = (other.gasUntil || -Infinity) - gameTime; // how many more seconds it pours out
    const gap = other.y - me.y;                            // how far ahead of me that sled is
    if (left <= 0 || gap < -400 || gap > RACE.gasReach) continue;
    const near = Math.pow(1 - Math.max(0, gap) / RACE.gasReach, 0.6);
    thick = Math.max(thick, near * Math.min(1, left / 0.7, (RACE.gasTime - left) / 0.4)); // (it thickens and clears quickly, not in one jump)
  }
  return thick;
}

// The cloud itself: a murky green-grey over the whole view, with darker puffs drifting through it.
function drawGas(ctx, w, h, thick) {
  ctx.fillStyle = `rgba(150, 165, 118, ${RACE.gasThick * thick})`;
  ctx.fillRect(-10, -10, w + 20, h + 20);
  const size = Math.max(w, h) * 0.32;
  for (let k = 0; k < 8; k++) {
    const x = w * (0.5 + 0.55 * Math.sin(gameTime * 0.6 + k * 2.1)), y = h * (0.5 + 0.5 * Math.sin(gameTime * 0.8 + k * 1.3));
    const puff = ctx.createRadialGradient(x, y, 0, x, y, size);
    puff.addColorStop(0, `rgba(104, 122, 80, ${0.55 * thick})`);
    puff.addColorStop(1, "rgba(104, 122, 80, 0)");
    ctx.fillStyle = puff;
    ctx.fillRect(x - size, y - size, size * 2, size * 2);
  }
}

// ---------- The winner screen ----------

function formatRaceTime(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function showRaceWinner() {
  const order = raceOrder();
  const winner = players[client.winner];
  if (winner) {
    setBilingual(document.getElementById("winner-title"), `🏆 1st place: ${winner.name}`, `🏆 מָקוֹם רִאשׁוֹן: ${winner.name}`);
  } else {
    setBilingual(document.getElementById("winner-title"), "⏱️ The race is over", "⏱️ הַמֵּרוֹץ נִגְמַר");
  }
  const medals = ["🥇", "🥈", "🥉"];
  const results = order.slice(0, 6).map((p, i) =>
    p.finished ? `${medals[i] || ordinal(i + 1)} ${p.name} ${formatRaceTime(p.finishTime)}`
      : `${p.name}: ${COURSE.id === "he" ? "didn't finish" : uiNative("didn't finish", "לֹא סִיֵּם")}`);
  const scoreEl = document.getElementById("winner-score");
  if (COURSE.id === "he") setBilingual(scoreEl, results.join(" · "), "הַתּוֹצָאוֹת");
  // (Other courses, course.js: "Results" in the language you learn, and the list under it.)
  else setTwoLines(scoreEl, uiLearn("Results"), COURSE.learn, COURSE.native === "en" ? results.join(" · ") : uiOrdinals(results.join(" · ")), COURSE.native);
  raceWinnerEl.hidden = false;
  // Confetti in snowy colors.
  const layer = document.getElementById("confetti");
  layer.innerHTML = "";
  const colors = ["#ffffff", "#bae6fd", "#60a5fa", "#facc15"];
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "%";
    piece.style.background = colors[i % colors.length];
    piece.style.animationDuration = 2 + Math.random() * 2.5 + "s";
    piece.style.animationDelay = Math.random() * 1.2 + "s";
    layer.appendChild(piece);
  }
}

// ---------- Answering game.js's questions ----------

function raceResetTimers() {
  crashAt = -Infinity;
  softAt = -Infinity;
  lastRaceSend = -Infinity;
  spinAt = -Infinity;
  itemUsedAt = -Infinity;
  for (const seen of otherSleds.values()) seen.spinAt = -Infinity;
  forgetGates();
}

// Forget the gate question, "Correct!" and any boost or bounce (a new race, or the clock jumped).
function forgetGates() {
  gateQuestion = null;
  cornStalks.length = 0;
  cornToastShown = false;
  gateFeedback = null;
  lastGateZ = -Infinity;
  boostUntil = -Infinity;
  bounceAt = -Infinity;
}

// A hit question (mango, rimon, pigeon) and the gate questions owed while it was up: all gone.
function dropHitQuestion() {
  if (splat || owedGates.length) closeQuiz();
  splat = null;
  owedGates.length = 0;
  owedEntry = null;
}

function raceClear() {
  hideRace3d(); // (the 3D canvas is only for the race)
  raceInfo = { startAt: Infinity, finishers: [] };
  mySpeed = 0;
  myFinishedPlace = 0;
  steerFingers.clear();
  skidFingers.clear();
  forgetGates();
  snowPuffs.length = 0;
  otherSleds.clear();
  myAir = 0;
  roaming = false;
  boulderStop = null;
  owedGates.length = 0;
  splat = null;
  inWater = false;
  raceWinnerEl.hidden = true;
}

function raceApplySnapshot(snap) {
  if (!snap.race) return;
  raceInfo = snap.race;
  raceInfo.thingsAt = gameTime; // (when we heard where the mangoes are)
  // Goats that somebody else bumped: they fly off on this phone too (with a bleat, if it was near me).
  const me = myPlayer();
  for (const hit of raceInfo.goats || []) {
    const known = goatHits.get(hit.id);
    if (known && Math.abs(known.at - hit.at) < 3) continue;
    goatHits.set(hit.id, { at: hit.at, dir: hit.dir });
    const goat = TRACK.goats[hit.id];
    if (me && goat && gameTime - hit.at < 1) playSound("bleat", 0.7 * (1 - Math.abs(goat.z - me.y) / RACE.soundReach));
  }
}

function raceOnPhase(phase) {
  raceWinnerEl.hidden = true;
  dropHitQuestion(); // (a new race, or the end of one: no mess or owed question from before)
  if (phase === "playing") {
    mySpeed = 0;
    mySteer = 0;
    myCarve = 0;
    mySlide = 0;
    myAir = 0;
    myVy = 0;
    carveTime = 0;
    inWater = false;
    spinAt = -Infinity;
    itemUsedAt = -Infinity;
    lastItem = null;
    mySkid = false;
    roaming = false;
    easyMode = raceEasy(); // (easy mode or not: decided now, for the whole race)
    easyLane = 0;
    easySide = 0;
    easyPressed = 0;
    moveAt = -Infinity;
    turnBlendWas = null;
    turnBlendAt = -Infinity;
    lastMapX = null;
    camLast = null;
    camTurn = null;
    anonaUntil = -Infinity;
    orangeUntil = -Infinity;
    easyAtGate = false;
    easyRide = null;
    easyPlan = null;
    mySpins = 0;
    crashPower = 1;
    boulderStop = null;
    bouldersDone.clear();
    lastSecret = null;
    hardHits.clear();
    steerLimit = 1;
    skidFingers.clear();
    softHits.clear();
    softAt = -Infinity;
    seenBooms.clear();
    goatHits.clear();
    for (const boom of raceInfo.booms || []) seenBooms.add(boom.id); // (not the bangs left over from the last race)
    otherSleds.clear();
    const me = myPlayer();
    mySpinCount = me ? me.spinCount || 0 : 0;
    myDragCount = me ? me.dragCount || 0 : 0;
    myEagleCount = me ? me.eagleCount || 0 : 0;
    eagleAt = -Infinity;
    draftFor = 0;
    drafting = false;
    dragAt = -Infinity;
    dragMore = false;
    penguinStranded = false;
    pushPast = 0;
    deepSnowFrom = -Infinity;
    deepSnowLast = -Infinity;
    bumpAt = -Infinity;
    crashAt = -Infinity;
    myFinishedPlace = 0;
    lastCountdown = null;
    inDeepSnow = false;
    forgetGates();
    steerFingers.clear();
    snowPuffs.length = 0;
    // Joined a race that was already going? The referee put me next to the sled in 4th place
    // (raceNewPlayer). The gates behind me count as done, and I keep that sled's speed.
    if (me && me.y > TRACK.startZ) {
      for (const gate of TRACK.gates) if (gate.z <= me.y) lastGateZ = gate.z;
      mySpeed = Math.min(RACE.maxSpeed, me.speed || 0);
    }
  } else if (phase === "over") {
    steerFingers.clear();
    showRaceWinner();
  }
}

function raceUpdateHud(p, playing) {
  // The race draws its own info on the canvas, and steers without the joystick.
  hudEl.hidden = true;
  joystickBase.hidden = true;
  // The gift button: only while I'm holding a gift. (A rimon also gets the small "drop it" button.)
  const names = playing && p.item && gameTime - itemUsedAt > 0.5 ? ITEM_NAMES[p.item] : null;
  itemButton.hidden = !names;
  dropButton.hidden = !names || p.item !== "rimon";
  returnButton.hidden = !(playing && reallyOffPath() && !easyRide && !penguinLocked()); // "back to the path": only while I am really OFF it (not just turned further than the path allows, while still on it), and not on an easy-mode shortcut (that comes back by itself)
  // The two skid buttons, in the bottom corners. (The one being held lights up.)
  // (Easy mode has no skidding, so no skid buttons.)
  const skid = playing && !easyMode ? skidInput() : 0;
  // The two steering arrows: faded, next to the skid buttons (in easy mode: in the corners).
  // The arrow being pressed lights up.
  const held = playing ? sideInput() : 0;
  for (const side of [-1, 1]) {
    skidButtons[side].hidden = !playing || easyMode;
    skidButtons[side].classList.toggle("held", skid === side);
    steerPads[side].hidden = !playing;
    steerPads[side].classList.toggle("easy", easyMode);
    steerPads[side].classList.toggle("held", held === side && !skid);
    // (Easy mode: the arrow glows gold while there is a secret shortcut to take on its side.)
    steerPads[side].classList.toggle("secret", Boolean(playing && easyMode && !easyRide && gameTime >= raceInfo.startAt
      && (easyPlan ? easyPlan.side === side : easyShortcutNear(p, side))));
  }
  if (!playing) showEasyButton(); // (in the lobby: the easy-mode switch says what it is set to)
  if (names) {
    itemIcon.textContent = names.icon;
    setBilingual(itemLabel, names.en, names.he);
  }
}

PHONE_GAMES.race = {
  teams: false, // the lobby shows one list of racers, not blue and red teams
  startText: { en: "Start the race!", he: "מַתְחִילִים אֶת הַמֵּרוֹץ!" },
  resetTimers: raceResetTimers,
  clear: raceClear,
  onKey: (key) => { if (key === " ") useMyItem(); else if (key === "b") useMyItem("drop"); else if (key === "r" && myPlayer()) returnToPath(myPlayer()); }, // Space = use my gift (throw a rimon); B = drop a rimon behind me
  applySnapshot: raceApplySnapshot,
  onEvent: () => {},
  onPhase: raceOnPhase,
  update: raceUpdate,
  render: raceRender,
  updateHud: raceUpdateHud,
};
