// farm.js — THE FARM: the home screen (Daniel 2026-12-10).
//
// The whole home screen is my farm, drawn in 3D (with the race's own 3D code, race-3d.js):
//   • a red barn, a fenced pen, hay bales, trees, and Mt Hermon far away behind;
//   • my ANIMALS (the pets I own) walk around in the pen. Everybody has the dog, guests too;
//   • every VEHICLE I own is parked in a row beside the pen (empty: nobody riding it).
// On top of it (index.html): ☰ (the menu with everything else), my points, "Log in" or ✅, and ▶.
// The animals eat 🌾 food from the barn and make ⭐ points while they have it: tap one to collect
// (see "Food and points" below).
//
// It only draws while the home screen shows (farmShow, called from showScreen in game.js),
// so it never slows down a game.

const FARM = {
  pen: { x0: -34, x1: 10, z0: -16, z1: 12 }, // the fenced pen (the animals stay inside it)
  barn: { x: -18, z: -30 },                   // where the barn stands (its door faces me)
  park: { x: 21, z: -14, gap: 10, perRow: 4 }, // where the vehicles are parked: rows going toward me
  animalSize: 2.2,                            // the animals, bigger than in the race (they are the stars here)
  vehicleColor: "#2563eb",
  look: { x: -4, y: 2, z: -4 },               // the camera looks at this spot…
  width: 100,                                 // …and shows about this much of the farm from side to side
  widthUpright: 84,                           // (a phone held upright: less, so it isn't all tiny)
  startFood: 3,                               // a new farm starts with this much food (kg), so the animals can get going
};

const farm = {
  ready: false,    // the 3D world is built
  failed: false,   // 3D doesn't work on this phone: the plain sky-and-grass background stays
  running: false,  // drawing right now
  shown: "",       // what is on the farm right now (so it is only rebuilt when that changes)
  stuff: null,     // the group with my animals and vehicles
  animals: [],
  last: 0,
};
const farmCanvas = document.getElementById("farm3d");
const farmMenu = document.getElementById("farm-menu");

// ---------- The menu (☰) ----------
function openFarmMenu() { farmMenu.hidden = false; }
function closeFarmMenu() { farmMenu.hidden = true; }
document.getElementById("menu-button").addEventListener("click", openFarmMenu);
document.getElementById("account-chip").addEventListener("click", openFarmMenu); // (✅ = my account: Log out is in the menu)
document.getElementById("menu-close").addEventListener("click", closeFarmMenu);
farmMenu.addEventListener("click", (event) => { if (event.target === farmMenu) closeFarmMenu(); }); // (tap the dark part = close)

// ---------- Building the farm ----------
function farmInit() {
  if (farm.ready || farm.failed) return farm.ready;
  if (typeof THREE === "undefined") { farm.failed = true; return false; }
  try {
    farm.renderer = new THREE.WebGLRenderer({ canvas: farmCanvas, antialias: true });
  } catch (error) {
    farm.failed = true;
    farmCanvas.hidden = true;
    return false;
  }
  farmCanvas.addEventListener("webglcontextlost", () => { farm.failed = true; farm.running = false; farmCanvas.hidden = true; });
  sledPaints(); // (the paints the vehicles and animals use: race-3d.js)
  const scene = new THREE.Scene();
  const sky = new THREE.Color(0xa8d8f2);
  scene.background = sky;
  scene.fog = new THREE.Fog(sky, 300, 1300);
  scene.add(new THREE.HemisphereLight(0xeaf6ff, 0x6b7f4a, 0.8));
  const sun = new THREE.DirectionalLight(0xfff1d6, 0.65);
  sun.position.set(0.6, 0.9, 0.5);
  scene.add(sun);
  farm.scene = scene;
  farm.camera = new THREE.PerspectiveCamera(38, 1, 1, 2000);
  farm.paint = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });

  scene.add(farmGround());
  scene.add(farmMountains());
  scene.add(farmBuildings());
  farm.ready = true;
  return true;
}

// The ground: grass, flat where the farm is and gently rolling further out, with a dirt yard
// in front of the barn and a dirt track from there toward me.
function farmGround() {
  const size = 1400, cells = 100, step = size / cells;
  const B = new MeshBuilder();
  const grass = rgb3("#74b348"), grassDark = rgb3("#5a9636"), dirt = rgb3("#b99566");
  const height = (x, z) => {
    const away = Math.max(0, Math.hypot(x / 90, z / 70) - 1);       // 0 on the farm, growing further out
    return rough2(x * 0.012, z * 0.012) * Math.min(1, away) * 14 + Math.min(1, away) * 2;
  };
  // (Each corner gets its own shade of green, so the grass changes softly instead of in squares.)
  const corner = (x, z) => B.vert(x, height(x, z), z, mix3(grass, grassDark, 0.5 + rough2(x * 0.03 + 3, z * 0.03) * 0.6));
  for (let i = 0; i < cells; i++) {
    for (let j = 0; j < cells; j++) {
      const x0 = -size / 2 + i * step, z0 = -size / 2 + j * step, x1 = x0 + step, z1 = z0 + step;
      corner(x0, z0); corner(x0, z1); corner(x1, z1);
      corner(x0, z0); corner(x1, z1); corner(x1, z0);
    }
  }
  // The pen's floor and the yard in front of the barn: trodden dirt.
  const P = FARM.pen;
  B.quad([P.x0 - 2, 0.08, FARM.barn.z + 9], [P.x0 - 2, 0.08, P.z1 + 2], [P.x1 + 2, 0.08, P.z1 + 2], [P.x1 + 2, 0.08, FARM.barn.z + 9], dirt);
  const g = B.geometry();
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
}

// Far away behind the farm: green hills, and Mt Hermon with snow on top.
function farmMountains() {
  const B = new MeshBuilder();
  const hill = rgb3("#5d8a4a"), rock = rgb3("#7f8fa6"), snow = rgb3("#f8fafc");
  const peak = (x, z, r, h, col, top) => {
    const sides = 9;
    for (let k = 0; k < sides; k++) {
      const a0 = k / sides * Math.PI * 2, a1 = (k + 1) / sides * Math.PI * 2;
      const wob0 = 1 + rand2(k, x) * 0.25, wob1 = 1 + rand2((k + 1) % sides, x) * 0.25;
      const p0 = [x + Math.cos(a0) * r * wob0, -5, z + Math.sin(a0) * r * wob0];
      const p1 = [x + Math.cos(a1) * r * wob1, -5, z + Math.sin(a1) * r * wob1];
      const m0 = [x + Math.cos(a0) * r * wob0 * 0.45, h * 0.55, z + Math.sin(a0) * r * wob0 * 0.45];
      const m1 = [x + Math.cos(a1) * r * wob1 * 0.45, h * 0.55, z + Math.sin(a1) * r * wob1 * 0.45];
      B.quad(p0, p1, m1, m0, shade3(col, 0.9 + rand2(k, 7) * 0.2));
      B.tri(m0, m1, [x, h, z], shade3(top || col, 0.92 + rand2(k, 9) * 0.16));
    }
  };
  peak(-60, -760, 330, 170, rock, snow);     // Mt Hermon
  peak(-420, -700, 200, 105, rock, snow);
  peak(300, -720, 220, 115, rock, snow);
  for (let k = 0; k < 9; k++) peak(-600 + k * 150 + rand2(k, 3) * 60, -470 - rand2(k, 4) * 60, 90 + rand2(k, 5) * 50, 40 + rand2(k, 6) * 35, hill);
  return new THREE.Mesh(B.geometry(), farm.paint);
}

// The barn, the pen's fence, hay bales, a water trough and some trees.
function farmBuildings() {
  const B = new MeshBuilder();
  const red = rgb3("#b4302a"), redDark = rgb3("#8f2420"), white = rgb3("#f5f5f4"), roof = rgb3("#4b5563");
  const wood = rgb3("#8b5a2b"), woodDark = rgb3("#6b4423"), hay = rgb3("#e3b94f"), hayDark = rgb3("#c99a2e");
  // The barn: red walls, a gray roof with two slopes, a big white-framed door facing me.
  const bx = FARM.barn.x, bz = FARM.barn.z, W = 26, D = 20, H = 12, top = 21;
  B.box(bx, H / 2, bz, W, H, D, red);
  const l = bx - W / 2, r = bx + W / 2, f = bz + D / 2, b = bz - D / 2;
  B.tri([l, H, f], [r, H, f], [bx, top, f], red);           // the front gable
  B.tri([l, H, b], [r, H, b], [bx, top, b], redDark);       // the back gable
  B.quad([l - 1.5, H - 1, f + 1.5], [bx, top + 0.6, f + 1.5], [bx, top + 0.6, b - 1.5], [l - 1.5, H - 1, b - 1.5], roof);
  B.quad([r + 1.5, H - 1, f + 1.5], [bx, top + 0.6, f + 1.5], [bx, top + 0.6, b - 1.5], [r + 1.5, H - 1, b - 1.5], shade3(roof, 0.85));
  B.box(bx, 4.5, f + 0.15, 10, 9, 0.3, redDark);            // the door
  for (const s of [-1, 1]) B.box(bx + s * 5, 4.5, f + 0.3, 0.8, 9, 0.4, white); // its white frame
  B.box(bx, 9, f + 0.3, 10.8, 0.8, 0.4, white);
  for (const s of [-1, 1]) B.tube([bx - 4.6 * s, 0.4, f + 0.45], 0.35, [bx + 4.6 * s, 8.6, f + 0.45], 0.35, 4, white); // the white X
  B.box(bx, 15.5, f + 0.3, 4, 3, 0.4, white);              // the hayloft window
  B.box(bx, 15.5, f + 0.45, 3, 2.2, 0.3, rgb3("#3f2a14"));
  // The fence round the pen: posts, and two rails (a gap in the front, by the gate).
  const P = FARM.pen;
  const fence = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 5));
    for (let k = 0; k <= n; k++) {
      const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n;
      B.box(x, 1.8, z, 0.7, 3.6, 0.7, woodDark);
    }
    for (const y of [1.4, 2.9]) B.tube([x0, y, z0], 0.25, [x1, y, z1], 0.25, 4, wood);
  };
  fence(P.x0, P.z0, P.x1, P.z0);
  fence(P.x0, P.z0, P.x0, P.z1);
  fence(P.x1, P.z0, P.x1, P.z1);
  fence(P.x0, P.z1, -16, P.z1);
  fence(-8, P.z1, P.x1, P.z1);
  // Hay bales: round ones, rolled up, beside the barn.
  const bale = (x, z, y) => {
    B.tube([x - 2.2, (y || 0) + 2.4, z], 2.4, [x + 2.2, (y || 0) + 2.4, z], 2.4, 10, hay, true);
    B.tube([x - 2.25, (y || 0) + 2.4, z], 1.2, [x + 2.25, (y || 0) + 2.4, z], 1.2, 10, hayDark, true);
  };
  bale(bx + W / 2 + 5, bz + 4);
  bale(bx + W / 2 + 5, bz - 2);
  bale(bx + W / 2 + 5, bz + 1, 4.4);
  // A wooden water trough in the pen.
  B.box(-6, 1.1, -10, 8, 2.2, 2.6, woodDark);
  B.box(-6, 2.0, -10, 7, 0.4, 1.8, rgb3("#60a5fa"));
  // Trees: a trunk, and a lumpy round top of leaves.
  const tree = (x, z, s) => {
    B.tube([x, 0, z], 0.9 * s, [x, 7 * s, z], 0.6 * s, 6, rgb3("#6b4423"));
    B.blob(x, 9 * s, z, 5 * s, 4.5 * s, 5 * s, rgb3(rand2(x, z) > 0.5 ? "#3f7d2c" : "#4a8f33"), Math.round(x * 7 + z), 0.35);
  };
  for (const [x, z, s] of [[-52, -40, 1.3], [-60, -10, 1.1], [-48, 20, 0.9], [8, -46, 1.2], [44, -40, 1.0], [62, -8, 1.3], [58, 26, 1.0], [-70, -60, 1.4], [30, -70, 1.5], [-20, -75, 1.2]]) tree(x, z, s);
  return new THREE.Mesh(B.geometry(), farm.paint);
}

// ---------- What is on MY farm: my animals and my vehicles ----------
function farmAnimalIds() {
  const ids = PETS.filter((pet) => pet.id !== "none" && ownsIt("pet", pet)).map((pet) => pet.id);
  if (!ids.includes("dog")) ids.unshift("dog"); // (everybody has the dog: guests too, Daniel 2026-12-10)
  return ids;
}
function farmVehicleIds() {
  return MOUNTS.filter((mount) => ownsIt("mount", mount)).map((mount) => mount.id); // (the free sled is everybody's)
}

function farmFill() {
  const animals = farmAnimalIds(), vehicles = farmVehicleIds();
  const key = animals.join(",") + "|" + vehicles.join(",");
  if (key === farm.shown) return;
  farm.shown = key;
  if (farm.stuff) {
    farm.scene.remove(farm.stuff);
    farm.stuff.traverse((o) => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); });
  }
  farm.stuff = new THREE.Group();
  farm.scene.add(farm.stuff);
  // The vehicles: parked in rows beside the pen, turned a little toward me.
  const K = FARM.park;
  vehicles.forEach((id, k) => {
    const model = makeSled(FARM.vehicleColor, lookWithMount("none", id), farm.stuff, { empty: true });
    model.position.set(K.x + Math.floor(k / K.perRow) * 13, 0, K.z + (k % K.perRow) * K.gap);
    model.rotation.y = Math.PI * 0.62; // (nose toward me and a bit to the left)
  });
  // The animals: each starts somewhere in the pen.
  farm.animals = animals.map((id, k) => {
    const holder = new THREE.Group();
    const pet = makePet(id, holder);
    if (!pet) return null;
    pet.x = 0; pet.z = 0; pet.y = pet.fly ? 7 : 0; // (makePet put it beside a sled: here it stands on its own)
    pet.mesh.position.set(pet.x, pet.y, pet.z);
    holder.scale.setScalar(FARM.animalSize);
    farm.stuff.add(holder);
    const spot = farmPenSpot(k * 7 + 1);
    holder.position.set(spot.x, 0, spot.z);
    return { id, pet, holder, x: spot.x, z: spot.z, to: farmPenSpot(k * 7 + 2), wait: rand2(k, 11) * 2, speed: 0, seed: k * 7 + 3 };
  }).filter(Boolean);
}

// A random spot in the pen (not too close to the fence).
function farmPenSpot(seed) {
  const P = FARM.pen, edge = 4;
  return {
    x: P.x0 + edge + Math.random() * (P.x1 - P.x0 - edge * 2),
    z: P.z0 + edge + Math.random() * (P.z1 - P.z0 - edge * 2),
  };
}

// ---------- Food and points (Daniel 2026-12-10) ----------
// The barn holds 🌾 FOOD, counted in kg. Every animal eats some of it all the time (PETS: eat, kg
// an hour) and, ONLY while there is food, makes ⭐ points (PETS: make, points an hour). The points
// pile up on the animal (a ⭐ bubble over its head); tap the animal to collect them. Vehicles don't eat.
// It goes on while the game is closed too: when the farm opens, it works out what happened since.
// Saved with my progress (progress.farm), so it follows my account:
//   { food: kg, at: when it was last worked out, waiting: { dog: 2.4, … }, used: when food was
//     last added or points collected (progress.js: pickFarm) }
// Food comes from right answers in the race (coming next); a new farm starts with FARM.startFood.
function farmState() {
  if (!progress.farm || typeof progress.farm.food !== "number") {
    progress.farm = { food: FARM.startFood, at: Date.now(), waiting: {}, used: 0 };
  }
  if (!progress.farm.waiting) progress.farm.waiting = {};
  return progress.farm;
}

// Work out what happened on the farm from its last time (f.at) until now: the animals eat (all
// together) until the food runs out, and make points for as long as there was food.
function farmTick(now) {
  const f = farmState();
  const hours = (now - (f.at || now)) / 3600000;
  f.at = now;
  if (!(hours > 0)) return;
  const animals = farmAnimalIds().map(findPet).filter((pet) => pet && pet.make);
  const eating = animals.reduce((sum, pet) => sum + pet.eat, 0); // (kg an hour, all of them together)
  if (eating <= 0 || f.food <= 0) return;
  const fed = Math.min(hours, f.food / eating); // (how many of those hours they had food)
  f.food = Math.max(0, f.food - eating * fed);
  if (f.food < 1e-6) f.food = 0;
  for (const pet of animals) f.waiting[pet.id] = (f.waiting[pet.id] || 0) + pet.make * fed;
}

// Add food to the barn (kg). (The race calls this: coming next.)
function farmAddFood(kg) {
  const f = farmState();
  farmTick(Date.now());
  f.food += kg;
  f.used = Date.now();
  saveProgress();
  farmShowFood();
}

// The food chip at the top: "🌾 2.5 kg" (red when it's empty).
function farmShowFood() {
  const chip = document.getElementById("farm-food");
  if (!account.checked) { chip.textContent = "🌾 ⏳"; chip.classList.remove("empty"); return; } // (still loading: account.js)
  const food = farmState().food;
  chip.textContent = `🌾 ${food >= 10 ? Math.round(food) : (Math.floor(food * 10) / 10).toFixed(1)} kg`;
  chip.classList.toggle("empty", food <= 0);
}

// Tap an animal: collect its points (the whole ones; the bit of a point it is halfway through stays).
function farmCollect(a) {
  const f = farmState();
  farmTick(Date.now());
  const ready = Math.floor((f.waiting[a.id] || 0) + 1e-9);
  const pet = findPet(a.id);
  if (ready >= 1) {
    f.waiting[a.id] -= ready;
    const tag = myPointsTag(); // (progress.js: the same counter as right answers)
    withPoints(progress).pointsBy[tag] = (progress.pointsBy[tag] || 0) + ready;
    f.used = Date.now();
    saveProgress();
    updateMasteryLine();
    playSound("item");
    a.pop = 0.35;
    showToast(`⭐ +${ready} from your ${pet.en.toLowerCase()}!`, `⭐ +${ready} מֵה${pet.he}!`);
  } else if (f.food <= 0) {
    playSound("nudge");
    showToast(`🌾 Your ${pet.en.toLowerCase()} is hungry: no food in the barn`, `🌾 אֵין אֹכֶל בָּאַסָּם`);
  } else {
    playSound("nudge");
    showToast(`⏳ Your ${pet.en.toLowerCase()} makes ${pet.make} points an hour. Come back soon!`, `⏳ עוֹד מְעַט יִהְיוּ נְקֻדּוֹת`);
  }
  farmBubbles(true);
}

// The bubble over each animal's head: "⭐ 3" when it has points to collect, "🌾❗" when it's
// hungry, nothing otherwise. (A little picture, drawn only when what it says changes.)
function farmBubbleTexture(text) {
  const c = document.createElement("canvas");
  c.width = 160; c.height = 80;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(255,255,255,0.95)";
  g.beginPath();
  g.moveTo(20, 6); g.lineTo(140, 6); g.quadraticCurveTo(154, 6, 154, 20); g.lineTo(154, 52); g.quadraticCurveTo(154, 66, 140, 66);
  g.lineTo(90, 66); g.lineTo(80, 78); g.lineTo(70, 66); g.lineTo(20, 66); g.quadraticCurveTo(6, 66, 6, 52); g.lineTo(6, 20); g.quadraticCurveTo(6, 6, 20, 6);
  g.fill();
  g.fillStyle = "#92400e";
  g.font = "bold 40px Rubik, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 80, 38);
  const t = new THREE.CanvasTexture(c);
  return t;
}
function farmBubbles(now) {
  const f = farmState();
  for (const a of farm.animals) {
    const ready = Math.floor((f.waiting[a.id] || 0) + 1e-9);
    const text = !account.checked ? "" : ready >= 1 ? `⭐ ${ready}` : f.food <= 0 ? "🌾❗" : "";
    if (text === a.bubbleText && !now) continue;
    a.bubbleText = text;
    if (!a.bubble) {
      a.bubble = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false }));
      a.bubble.renderOrder = 5;
      a.bubble.scale.set(3, 1.5, 1);
      a.bubble.position.set(0, a.pet.fly ? 10 : 4.2, 0);
      a.holder.add(a.bubble);
    }
    if (a.bubble.material.map) a.bubble.material.map.dispose();
    a.bubble.material.map = text ? farmBubbleTexture(text) : null;
    a.bubble.material.needsUpdate = true;
    a.bubble.visible = Boolean(text);
  }
}

// Tapping the farm: the animal nearest to the tap (on the screen) gets collected, if it's close enough.
const FARM_SPOT = { x: 0, y: 0, z: 0 };
farmCanvas.addEventListener("pointerdown", (event) => {
  if (!farm.ready || !farm.animals.length || !account.checked) return;
  const box = farmCanvas.getBoundingClientRect();
  let best = null, bestFar = 60; // (pixels: a tap this close to an animal or its bubble counts)
  const v = new THREE.Vector3();
  for (const a of farm.animals) {
    for (const up of [a.pet.fly ? 7 : 1.5, a.pet.fly ? 10 : 4.2]) { // (the animal itself, and its bubble)
      v.set(0, up, 0);
      a.holder.localToWorld(v);
      v.project(farm.camera);
      const sx = (v.x + 1) / 2 * box.width, sy = (1 - v.y) / 2 * box.height;
      const far = Math.hypot(sx - (event.clientX - box.left), sy - (event.clientY - box.top));
      if (far < bestFar) { bestFar = far; best = a; }
    }
  }
  if (best) farmCollect(best);
});

// ---------- Moving and drawing ----------
// Each animal walks to a spot in the pen, stands there a moment, then picks another spot.
// (The penguin waddles slowly; the parrot and the dragon fly round over the pen.)
function farmMoveAnimals(time, dt) {
  const hungry = farmState().food <= 0; // (no food: the animals stand still and wait)
  for (const a of farm.animals) {
    const slow = a.pet.slide ? 0.45 : a.pet.fly ? 1.4 : 1;
    if (hungry) a.wait = Math.max(a.wait, 0.5);
    if (a.wait > 0) {
      a.wait -= dt;
      a.speed = 0;
    } else {
      const dx = a.to.x - a.x, dz = a.to.z - a.z, far = Math.hypot(dx, dz);
      if (far < 0.8) {
        a.wait = a.pet.fly ? 0.3 : 1 + Math.random() * 3;
        a.to = farmPenSpot(a.seed++);
      } else {
        const v = 7 * slow, go = Math.min(far, v * dt);
        a.x += dx / far * go;
        a.z += dz / far * go;
        a.speed = 0.35 * slow;
        // Turn toward where it is going (smoothly). Forward is -z: a turn of θ points it at (-sin θ, -cos θ).
        const want = Math.atan2(-dx, -dz);
        const turn = Math.atan2(Math.sin(want - a.holder.rotation.y), Math.cos(want - a.holder.rotation.y));
        a.holder.rotation.y += turn * Math.min(1, dt * 6);
      }
    }
    a.holder.position.set(a.x, 0, a.z);
    animatePet(a.pet, time, a.speed, dt, 0);
    if (a.bubble) {
      // (Just collected: the bubble jumps up big for a moment.)
      const pop = a.pop > 0 ? (a.pop -= dt, 1 + Math.sin(Math.max(0, a.pop) / 0.35 * Math.PI) * 0.6) : 1;
      a.bubble.scale.set(3 * pop, 1.5 * pop, 1);
    }
  }
}

// Where the camera stands: in front of the farm and up high, far enough back to show FARM.width
// from side to side (a phone held upright shows less of the sides, so it stands further back).
function farmCamera(time) {
  const w = farmCanvas.clientWidth || window.innerWidth, h = farmCanvas.clientHeight || window.innerHeight;
  const cam = farm.camera;
  cam.aspect = w / h;
  const wide = Math.max(0.55, cam.aspect);
  const half = Math.tan(cam.fov * Math.PI / 360) * wide;          // (how wide the view is, per unit of distance)
  const far = Math.min(260, ((cam.aspect < 1 ? FARM.widthUpright : FARM.width) / 2) / half);
  const sway = Math.sin(time * 0.07) * 0.08;                     // (it drifts slowly from side to side)
  // (Upright, it looks at a spot further back: that brings the farm down the screen, where there is room.)
  const L = cam.aspect < 1 ? { x: FARM.look.x - 2, y: FARM.look.y, z: FARM.look.z - 34 } : FARM.look;
  const up = 0.36; // (how steeply it looks down: low enough to see the sky and Mt Hermon)
  cam.position.set(L.x + Math.sin(sway) * far * Math.cos(up), L.y + far * Math.sin(up), L.z + Math.cos(sway) * far * Math.cos(up));
  cam.lookAt(L.x, L.y, L.z);
  cam.updateProjectionMatrix();
  // (The drawing's size in pixels: the screen's, times how sharp the phone's screen is, at most 2.)
  const size = w + "x" + h;
  if (farm.size !== size) {
    farm.size = size;
    farm.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    farm.renderer.setSize(w, h, false);
  }
}

function farmFrame(now) {
  if (!farm.running) return;
  if (farm.failed || homeEl.hidden) { farm.running = false; return; }
  const time = now / 1000, dt = Math.min(0.1, Math.max(0, time - (farm.last || time)));
  farm.last = time;
  if (time - (farm.tickAt || 0) > 1) {
    // (Once a second: the animals eat and make points, and the bubbles and the food chip catch up.)
    farm.tickAt = time;
    farmTick(Date.now());
    farmBubbles();
    farmShowFood();
  }
  farmMoveAnimals(time, dt);
  farmCamera(time);
  farm.renderer.render(farm.scene, farm.camera);
  requestAnimationFrame(farmFrame);
}

// The home screen opened (on = true) or closed. game.js: showScreen.
function farmShow(on) {
  if (!on) { closeFarmMenu(); return; }
  farmTick(Date.now()); // (what happened on the farm while I was away)
  farmShowFood();
  if (!farmInit()) return;
  try {
    farmFill();
    farmBubbles(true);
  } catch (error) {
    console.warn("The farm couldn't put everything out:", error);
  }
  if (!farm.running) {
    farm.running = true;
    farm.last = 0;
    requestAnimationFrame(farmFrame);
  }
}
// Bought or put on something (looks.js), or logged in or out: the farm shows what I own now.
function farmRefresh() {
  if (farm.ready && !homeEl.hidden) farmShow(true);
}

farmShow(!homeEl.hidden); // (the game opens on the home screen)
