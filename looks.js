// looks.js — mastery points, the SHOP (looks and mounts), and the "log in?" card after a game.
//
// MASTERY POINTS: 1 for every right answer (progress.js counts them: masteryPoints()).
// In the shop you SPEND them on LOOKS (whole outfits) and MOUNTS (a tractor, a horse). The lists,
// with prices, are LOOKS and MOUNTS in rules.js. Each thing is bought once and is yours for good.
// What you bought is saved with your progress (progress.owned: like "look:wizard", "mount:horse"),
// so it follows your account. Buying is only for logged-in players: a guest still collects
// points on this phone, and gets to keep them by logging in.
// The shop opens from the home screen and from the waiting room before a game.

const looksEl = document.getElementById("looks");
const looksGrid = document.getElementById("looks-grid");
const looksNote = document.getElementById("looks-note");
const looksPoints = document.getElementById("looks-points");
const shopPreview = document.getElementById("shop-preview");
const shopName = document.getElementById("shop-name");
const shopAction = document.getElementById("shop-action");
const masteryLine = document.getElementById("mastery-points");
const nudgeEl = document.getElementById("login-nudge");
const nudgeNote = document.getElementById("nudge-note");

function isLoggedIn() {
  return typeof account !== "undefined" && Boolean(account.user);
}

// ---------- Points and what I own ----------

function ownedList() {
  return Array.isArray(progress.owned) ? progress.owned : [];
}
// kind = "look" or "mount". Free things (cost 0) are everybody's.
function ownsIt(kind, item) {
  return Boolean(item) && (item.cost === 0 || ownedList().includes(kind + ":" + item.id));
}
// Points spent so far: the price of everything I bought.
function spentPoints() {
  let spent = 0;
  for (const key of ownedList()) {
    const [kind, id] = key.split(":");
    const item = shopFind(kind, id);
    if (item) spent += item.cost;
  }
  return spent;
}
// The points I can still spend.
function walletPoints() {
  return Math.max(0, masteryPoints() - spentPoints());
}

// ---------- What I wear ----------

// The look I picked in the shop, if I'm logged in and own it. Otherwise "none" (the normal player).
function myPickedLook() {
  const look = findLook(progress.look);
  return isLoggedIn() && look && !look.hidden && ownsIt("look", look) ? look.id : "none";
}
// The vehicle I picked, if I own it (the free ones are everybody's, logged in or not; a bought one
// needs me logged in). Otherwise "none" (a sled, or on foot).
function myMount() {
  const mount = findMount(progress.mount);
  return mount && canWear("mount", mount) ? mount.id : "none";
}
// The pet I picked, if I own it (and I'm logged in). Otherwise "none".
function myPet() {
  const pet = findPet(progress.pet);
  return pet && canWear("pet", pet) ? pet.id : "none";
}
// What I have on now, on one shop tab ("look", "mount" or "pet").
function myCurrent(kind) {
  return kind === "look" ? myPickedLook() : kind === "mount" ? myMount() : myPet();
}
// Can I put this on right now? (Bought things need me logged in; free things don't.)
function canWear(kind, item) {
  return ownsIt(kind, item) && (isLoggedIn() || item.cost === 0);
}

// What the others see: my look, my mount and my pet, as one word like "wizard+horse~dog" (rules.js: findLook).
// The NORMAL player wears a kippah if I picked masculine, and nothing special if I picked
// feminine (in the race: a wool hat) (Daniel 2026-12-09).
function myLook() {
  const picked = myPickedLook();
  return lookWithPet(lookWithMount(picked === "none" ? normalLook() : picked, myMount()), myPet());
}
function normalLook() {
  return typeof myGender !== "undefined" && myGender === "f" ? "none" : "kippa";
}

// Changed my look in the waiting room? Tell the room, so the others see it in the game.
function tellRoomMyLook() {
  if (typeof client === "undefined" || !client.myId || client.phase === "home") return;
  const msg = { type: "look", look: myLook() };
  if (client.isHost) serverHandle(client.myId, msg);
  else sendToHost(msg);
}

// The line on the home screen: "⭐ 37 mastery points".
function updateMasteryLine() {
  const points = masteryPoints();
  if (isLoggedIn()) {
    const wallet = walletPoints();
    setBilingual(masteryLine, `⭐ ${wallet} mastery points to spend`, `⭐ ${wallet} נְקֻדּוֹת שְׁלִיטָה לִקְנִיּוֹת`);
  } else if (points > 0) {
    setBilingual(masteryLine, `⭐ ${points} mastery points are waiting: log in to keep them`, `⭐ ${points} נְקֻדּוֹת שְׁלִיטָה מְחַכּוֹת לָכֶם: הִתְחַבְּרוּ כְּדֵי לִשְׁמֹר אוֹתָן`);
  } else {
    setBilingual(masteryLine, "⭐ Every right answer = 1 mastery point", "⭐ כָּל תְּשׁוּבָה נְכוֹנָה = נְקֻדַּת שְׁלִיטָה");
  }
  // The farm (home screen): just "⭐ 37", the points I can spend.
  const chip = document.getElementById("farm-points");
  if (chip) chip.textContent = `⭐ ${walletPoints()}`;
  if (typeof farmRefresh === "function") farmRefresh(); // (bought something, or logged in or out: the farm shows what I own now)
}

// ---------- The shop ----------

const shop = { tab: "mount", pick: null }; // which tab is open, and which thing is in the big picture

// The shop opens on the Vehicles tab (Daniel 2026-12-09), or on the tab I ask for: the farm has
// a door for animals and one for vehicles, and the menu one for looks (Daniel 2026-12-10).
function openLooks(tab) {
  shop.tab = typeof tab === "string" ? tab : "mount";
  shop.pick = myCurrent(shop.tab);
  drawLooks();
  looksEl.hidden = false;
}

// The things on one tab (the hidden kippah is not for sale: it is the normal masculine player).
function shopItems(kind) {
  return kind === "look" ? LOOKS.filter((look) => !look.hidden) : kind === "mount" ? MOUNTS : PETS;
}
function shopFind(kind, id) {
  return kind === "look" ? findLook(id) : kind === "mount" ? findMount(id) : findPet(id);
}
// How a thing looks on ME: a look on the mount I ride now, a mount with my look on it now,
// a pet next to me as I am now. ("Just me" = with a kippah or without, like in the game.)
// (The pet only shows on the Pets tab, so the other pictures stay big and clear.)
function shopDress(kind, item) {
  const look = myPickedLook() === "none" ? normalLook() : myPickedLook();
  if (kind === "look") return lookWithMount(item.id === "none" ? normalLook() : item.id, myMount());
  if (kind === "pet") return lookWithPet(lookWithMount(look, myMount()), item.id);
  return lookWithMount(look, item.id);
}
function wearing(kind, item) {
  return item.id === myCurrent(kind);
}

function drawLooks() {
  const loggedIn = isLoggedIn(), wallet = walletPoints(), kind = shop.tab;
  setBilingual(looksPoints, `⭐ ${wallet} points to spend`, `⭐ ${wallet} נְקֻדּוֹת לִקְנִיּוֹת`);
  if (loggedIn) {
    setBilingual(looksNote, "You get a point for every right answer. What you buy is yours for good.", "כָּל תְּשׁוּבָה נְכוֹנָה נוֹתֶנֶת נְקֻדָּה. מָה שֶׁקּוֹנִים נִשְׁאָר שֶׁלָּכֶם.");
  } else {
    setBilingual(looksNote, "🔑 Log in to buy looks and mounts. The points you earn on this phone come with you.", "🔑 הִתְחַבְּרוּ כְּדֵי לִקְנוֹת. הַנְּקֻדּוֹת מֵהַטֶּלֶפוֹן הַזֶּה בָּאוֹת אִתְּכֶם.");
  }
  for (const tab of document.querySelectorAll(".shop-tab")) tab.classList.toggle("chosen", tab.dataset.tab === kind);

  // The big picture at the top: how it looks in the race, with the Capture the Flag player in the corner.
  const pick = shopFind(kind, shop.pick) || shopItems(kind)[0];
  shopPreview.textContent = "";
  shopPreview.append(lookPicture(shopDress(kind, pick), 150, "shop-race"), ctfPicture(shopDress(kind, pick), 56, "shop-ctf"));
  setBilingual(shopName, `${pick.icon} ${pick.en}`, pick.he);
  shopInfo(kind, pick);
  shopAction.className = "big-button shop-action";
  shopAction.disabled = false;
  if (wearing(kind, pick)) {
    setBilingual(shopAction, "✓ Wearing it", "✓ עָלַי עַכְשָׁו");
    shopAction.classList.add("worn");
    shopAction.disabled = true;
  } else if (ownsIt(kind, pick)) {
    if (kind === "pet") setBilingual(shopAction, pick.id === "none" ? "🚫 Go without a pet" : "🐾 Take it along", pick.id === "none" ? "בְּלִי חַיָּה" : "לָקַחַת אִתִּי");
    else setBilingual(shopAction, kind === "look" ? "👕 Wear it" : "🏇 Ride it", kind === "look" ? "לִלְבֹּשׁ" : "לִרְכֹּב");
  } else if (wallet >= pick.cost) {
    setBilingual(shopAction, `🛍️ Buy · ⭐ ${pick.cost}`, `לִקְנוֹת · ⭐ ${pick.cost}`);
    shopAction.classList.add("buy");
  } else {
    setBilingual(shopAction, `🔒 ⭐ ${pick.cost} · ${pick.cost - wallet} more to go`, `🔒 ⭐ ${pick.cost} · חֲסֵרוֹת עוֹד ${pick.cost - wallet}`);
    shopAction.classList.add("locked");
    shopAction.disabled = true;
  }

  // The cards: everything on this tab.
  looksGrid.textContent = "";
  for (const item of shopItems(kind)) {
    const owned = ownsIt(kind, item);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "look-card" + (wearing(kind, item) ? " chosen" : "") + (item.id === pick.id ? " previewed" : "") + (owned || wallet >= item.cost ? "" : " locked");
    const name = document.createElement("span");
    name.className = "look-name";
    setBilingual(name, item.en, item.he);
    const status = document.createElement("span");
    status.className = "look-status";
    status.textContent = wearing(kind, item) ? "✓" : owned ? "" : (wallet >= item.cost ? "" : "🔒 ") + `⭐ ${item.cost}`;
    card.append(lookPicture(shopDress(kind, item), 72, "look-picture"), name);
    if (kind === "mount") card.appendChild(vehicleStats(item)); // (what it is good at)
    if (kind === "pet" && item.make) {
      // (On the farm: points an hour, and food an hour.)
      const farmLine = document.createElement("span");
      farmLine.className = "pet-card-line";
      farmLine.textContent = `⭐${item.make}/h · 🌾${item.eat}kg/h`;
      card.appendChild(farmLine);
    }
    card.appendChild(status);
    card.addEventListener("click", () => pickInShop(kind, item));
    looksGrid.appendChild(card);
  }
}

// Tap a card: it goes in the big picture. If it is already mine, I put it on right away.
function pickInShop(kind, item) {
  shop.pick = item.id;
  if (canWear(kind, item) && !wearing(kind, item)) wearIt(kind, item);
  drawLooks();
}

function wearIt(kind, item) {
  if (kind === "look") progress.look = item.id;
  else if (kind === "mount") progress.mount = item.id;
  else progress.pet = item.id;
  saveProgress(); // (saved with my progress, so it follows my account)
  tellRoomMyLook();
  updateMasteryLine();
  playSound("item");
}

// The big button: buy it (or put it on).
function shopActionTap() {
  const kind = shop.tab, item = shopFind(kind, shop.pick) || shopItems(kind)[0];
  if (!isLoggedIn() && item.cost > 0) {
    // A guest: the "log in?" card, over the shop (Daniel 2026-12-10).
    if (typeof supa === "undefined" || !supa) { showToast("🔑 Log in first to buy and wear things", "🔑 קֹדֶם מִתְחַבְּרִים"); return; }
    setBilingual(nudgeNote, `Log in to buy ${item.icon} ${item.en}. Your ${masteryPoints()} points and your farm come with you.`,
      `הִתְחַבְּרוּ כְּדֵי לִקְנוֹת: ${item.he}. הַ־${masteryPoints()} נְקֻדּוֹת וְהַחַוָּה שֶׁלָּכֶם בָּאוֹת אִתְּכֶם.`);
    nudgeEl.hidden = false;
    return;
  }
  if (!ownsIt(kind, item)) {
    if (walletPoints() < item.cost) return;
    progress.owned = [...ownedList(), kind + ":" + item.id];
    showToast(`🛍️ You bought: ${item.icon} ${item.en}`, `🛍️ קְנִיתֶם: ${item.he}`);
  }
  wearIt(kind, item);
  drawLooks();
}

// A picture of a rider in this look (like "wizard+horse"), as they look in Mt Hermon Racing (drawn by
// the race's own 3D code: race3dLookPicture in race-3d.js, so it is exactly what the others will
// see). If 3D drawing doesn't work on this phone: the Capture the Flag player instead.
// Each picture is drawn once and then copied (drawing in 3D takes a moment).
const pictureCache = new Map();
function lookPicture(dress, size, className) {
  const key = dress + "@" + size;
  let picture = pictureCache.get(key);
  if (!picture) {
    try { picture = race3dLookPicture(dress, RACE.colors[0], size); } catch (error) { picture = null; }
    if (!picture) return ctfPicture(dress, size, className);
    pictureCache.set(key, picture);
  }
  const copy = document.createElement("canvas");
  copy.width = picture.width;
  copy.height = picture.height;
  copy.getContext("2d").drawImage(picture, 0, 0);
  copy.className = className;
  return copy;
}

// The Capture the Flag player in this look, seen from above (blue team), facing down (on a mount: facing right).
function ctfPicture(dress, size, className) {
  const canvas = document.createElement("canvas"), scale = 2;
  canvas.className = className;
  canvas.width = size * scale;
  canvas.height = size * scale;
  try {
    const c = canvas.getContext("2d");
    const found = findLook(dress), ride = found && found.ride && (findMount(found.ride) || {}).ctf;
    const pet = Boolean(found && found.pet); // (a pet stands next to the player: show more, and move the player left)
    const zoom = size / ((ride ? 135 : 72) + (pet ? 40 : 0)); // (a mount is longer than a player: show more round it, and side-on)
    c.scale(scale * zoom, scale * zoom);
    const middle = size / zoom / 2;
    drawPlayer(c, {
      x: middle - (ride ? 14 : 0) - (pet ? 18 : 0), y: middle - 3, radius: PLAYER_RADIUS, facing: ride ? 0 : Math.PI / 2, team: "blue", look: dress, moving: false, inWater: false,
      items: [], held: null, lastSwing: -Infinity, boostUntil: -Infinity, berryBoosts: [], carrying: null, frozen: false,
    }, 0, false, true);
  } catch (error) { /* (nothing drawn) */ }
  return canvas;
}

document.getElementById("look-button").addEventListener("click", () => openLooks("look"));
document.getElementById("shop-animals").addEventListener("click", () => openLooks("pet"));
document.getElementById("shop-vehicles").addEventListener("click", () => openLooks("mount"));
document.getElementById("lobby-look-button").addEventListener("click", () => openLooks("mount"));
document.getElementById("looks-close").addEventListener("click", () => { looksEl.hidden = true; });
shopAction.addEventListener("click", shopActionTap);
for (const tab of document.querySelectorAll(".shop-tab")) {
  tab.addEventListener("click", () => {
    shop.tab = tab.dataset.tab;
    shop.pick = myCurrent(shop.tab);
    drawLooks();
  });
}

// ---------- What a vehicle is good at ----------
// Three little rows of 5 bars, each with its own symbol and color (MOUNTS in rules.js):
//   🚀 start (green), ⚡ top speed (orange), 🌲 off-road: deep snow, trees and rocks (teal).
const VEHICLE_STAT_ROWS = [
  { key: "start", icon: "🚀", en: "Start", he: "זִנּוּק",        tellEn: "how fast it gets going",              tellHe: "כַּמָּה מַהֵר הוּא מַתְחִיל לִנְסֹעַ" },
  { key: "top",   icon: "⚡", en: "Top speed", he: "מְהִירוּת",   tellEn: "how fast it can go",                  tellHe: "כַּמָּה מַהֵר הוּא יָכוֹל לִנְסֹעַ" },
  { key: "snow",  icon: "🌲", en: "Off-road", he: "שֶׁטַח",       tellEn: "deep snow, trees and rocks slow it less", tellHe: "שֶׁלֶג עָמֹק, עֵצִים וְסְלָעִים מְאַטִּים אוֹתוֹ פָּחוֹת" },
];

// The shop's big picture: what the thing I'm looking at does (Daniel 2026-12-10).
//   A vehicle: its 3 stats, each with its name and what it means.
//   An animal: how much food it eats and how many points it makes on the farm.
function shopInfo(kind, item) {
  const box = document.getElementById("shop-info");
  box.textContent = "";
  if (kind === "mount") {
    const stats = vehicleStats(item);
    stats.classList.add("big");
    VEHICLE_STAT_ROWS.forEach((stat, k) => {
      const words = document.createElement("span");
      words.className = "vehicle-stat-words";
      setBilingual(words, `${stat.en}: ${stat.tellEn}`, `${stat.he}: ${stat.tellHe}`);
      stats.children[k].appendChild(words);
    });
    box.appendChild(stats);
  } else if (kind === "pet" && item.make) {
    for (const [en, he] of [
      [`🌾 Eats ${item.eat} kg of food an hour`, `🌾 אוֹכֵל ${item.eat} ק״ג אֹכֶל בְּשָׁעָה`],
      [`⭐ Makes ${item.make} points an hour, while it has food`, `⭐ עוֹשֶׂה ${item.make} נְקֻדּוֹת בְּשָׁעָה, כְּשֶׁיֵּשׁ לוֹ אֹכֶל`],
    ]) {
      const line = document.createElement("p");
      line.className = "pet-line";
      setBilingual(line, en, he);
      box.appendChild(line);
    }
  }
}

function vehicleStats(mount) {
  const box = document.createElement("span");
  box.className = "vehicle-stats";
  for (const stat of VEHICLE_STAT_ROWS) {
    const value = mount[stat.key];
    const row = document.createElement("span");
    row.className = "vehicle-stat stat-" + stat.key;
    row.title = `${stat.en}: ${value}/5`;
    const icon = document.createElement("b");
    icon.className = "vehicle-stat-icon";
    icon.textContent = stat.icon;
    row.append(icon);
    const bars = document.createElement("span");
    bars.className = "vehicle-bars";
    for (let k = 1; k <= 5; k++) {
      const bar = document.createElement("i");
      if (k <= value) bar.className = "on";
      bars.appendChild(bar);
    }
    row.appendChild(bars);
    box.appendChild(row);
  }
  return box;
}

// ---------- The vehicle strip in the race's waiting room ----------
// Every vehicle in a row that scrolls sideways. Tap one you have: you ride it. Tap one you don't
// have yet: the shop opens on it. late = a race is going on and I'd join in the middle (then I
// ride a sled this race: race-server.js).
let vehicleStripKey = "";
function renderVehicleStrip(late) {
  const strip = document.getElementById("vehicle-strip");
  if (!strip) return;
  document.getElementById("vehicle-late").hidden = !late;
  const wallet = walletPoints(), now = myMount();
  const key = [now, wallet, isLoggedIn(), ownedList().join(","), myLook()].join("|");
  if (key === vehicleStripKey && strip.childElementCount) return; // (nothing changed: the lobby redraws often)
  vehicleStripKey = key;
  strip.textContent = "";
  for (const mount of MOUNTS) {
    const card = document.createElement("button");
    card.type = "button";
    const mine = canWear("mount", mount);
    card.className = "vehicle-card" + (mount.id === now ? " chosen" : "") + (mine ? "" : " locked");
    const name = document.createElement("span");
    name.className = "look-name";
    setBilingual(name, mount.en, mount.he);
    const status = document.createElement("span");
    status.className = "look-status";
    status.textContent = mount.id === now ? "✓" : mine ? "" : (wallet >= mount.cost && isLoggedIn() ? "🛍️ " : "🔒 ") + `⭐ ${mount.cost}`;
    card.append(lookPicture(shopDress("mount", mount), 64, "look-picture"), name, vehicleStats(mount), status);
    card.addEventListener("click", () => {
      if (mine) { if (mount.id !== now) wearIt("mount", mount); renderVehicleStrip(late); return; }
      shop.tab = "mount"; shop.pick = mount.id; // (not mine yet: open the shop on it)
      drawLooks();
      looksEl.hidden = false;
    });
    strip.appendChild(card);
    if (mount.id === now) requestAnimationFrame(() => { strip.scrollLeft = card.offsetLeft - (strip.clientWidth - card.offsetWidth) / 2; }); // (the one I ride in the middle)
  }
}

// ---------- After a game ----------
// Logged in: a message with the points this game earned (and anything I can now buy).
// Not logged in: a card asking to log in (it says what there is to keep).
// before = my mastery points when the game started.
function afterGame(before) {
  const points = masteryPoints(), gained = Math.max(0, points - before);
  if (!isLoggedIn()) {
    if (typeof supa === "undefined" || !supa) return; // (logging in isn't possible right now)
    if (gained > 0) {
      setBilingual(nudgeNote, `You earned ${gained} mastery points this game (${points} so far). Log in to keep them, save your words, and buy looks and mounts.`,
        `צְבַרְתֶּם ${gained} נְקֻדּוֹת שְׁלִיטָה בַּמִּשְׂחָק הַזֶּה (${points} עַד עַכְשָׁו). הִתְחַבְּרוּ כְּדֵי לִשְׁמֹר אוֹתָן.`);
    } else {
      setBilingual(nudgeNote, "Log in to save your words, earn mastery points, and buy looks and mounts.", "הִתְחַבְּרוּ כְּדֵי לִשְׁמֹר אֶת הַמִּלִּים וְלִצְבֹּר נְקֻדּוֹת שְׁלִיטָה.");
    }
    nudgeEl.hidden = false;
    return;
  }
  const wallet = walletPoints(), walletBefore = wallet - gained;
  if (gained > 0) showToast(`⭐ +${gained} mastery points! You have ${wallet} to spend`, `⭐ +${gained} נְקֻדּוֹת שְׁלִיטָה! יֵשׁ לָכֶם ${wallet}`);
  for (const [kind, list] of [["look", shopItems("look")], ["mount", MOUNTS], ["pet", PETS]]) {
    for (const item of list) {
      if (!ownsIt(kind, item) && item.cost > walletBefore && item.cost <= wallet) showToast(`🛍️ You can buy: ${item.icon} ${item.en}. Open the shop 🎭`, `🛍️ אֶפְשָׁר לִקְנוֹת: ${item.he}`);
    }
  }
}

document.getElementById("nudge-login").addEventListener("click", () => {
  nudgeEl.hidden = true;
  looksEl.hidden = true; // (it may have opened over the shop: close that too, or it would cover the log-in screen)
  openAccountScreen("login");
});
document.getElementById("nudge-later").addEventListener("click", () => { nudgeEl.hidden = true; });
