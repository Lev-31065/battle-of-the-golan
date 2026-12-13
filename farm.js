// farm.js — THE FARM: the home screen (Daniel 2026-12-10).
//
// The whole home screen is my farm, drawn in 3D (with the race's own 3D code, race-3d.js):
//   • a red barn, hay bales, a feed bin (the 🌾 food shows on it, the ⭐ points on the barn), trees, and Mt Hermon far away behind;
//   • my ANIMALS (the pets I own) walk around freely on the grass. Everybody has the dog, guests too;
//   • every VEHICLE I own is parked in a row beside the pen (empty: nobody riding it).
// On top of it (index.html): ☰ (the menu with everything else), my points, "Log in" or ✅, and ▶.
// The animals eat 🌾 food from the barn and make ⭐ points while they have it: tap one to collect
// (see "Food and points" below).
//
// It only draws while the home screen shows (farmShow, called from showScreen in game.js),
// so it never slows down a game.

const FARM = {
  pen: { x0: -46, x1: 15, z0: -17, z1: 22 }, // where the animals wander (no fence: they are free, Daniel 2026-12-13; kept off the barn and the parked vehicles)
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
// The picture-only shortcuts beside ☰ (Daniel 2026-12-13): they do the same as the menu's tiles.
document.getElementById("quick-course").addEventListener("click", () => openCoursePicker(true));
document.getElementById("quick-private").addEventListener("click", () => document.getElementById("private-button").click());
document.getElementById("quick-decks").addEventListener("click", () => document.getElementById("teacher-button").click());

// My points and my food are PAINTED on the farm (Daniel 2026-12-13: "embedded, old style, like it is
// built in"): an old wooden sign over the barn door with ⭐ and the points, and the front board of the
// feed bin with the kg. looks.js and farmShowFood still write the numbers into the two chips
// (#farm-points, #farm-food); farmSigns copies them onto the boards when they change, and hides the
// chips. (If the 3D farm can't draw, the chips show at the top instead.)
const FARM_SIGNS = [
  { id: "farm-points", kind: "star", x: FARM.barn.x, y: 12.9, z: FARM.barn.z + 10.42, w: 12.4, h: 5.2 }, // (over the door, where the hayloft window was)
  { id: "farm-food", kind: "grain", x: -6, y: 2.3, z: -7.32, w: 13.6, h: 3.6 },                         // (the bin's front board)
];

function farmMakeSigns() {
  const group = new THREE.Group();
  for (const sign of FARM_SIGNS) {
    sign.canvas = document.createElement("canvas");
    sign.canvas.width = 1024;
    sign.canvas.height = Math.round(1024 * sign.h / sign.w);
    sign.texture = new THREE.CanvasTexture(sign.canvas);
    sign.texture.anisotropy = 4;
    // (A little glow of its own (emissive), so the paint stays bright even in the barn's shadow.)
    const paint = new THREE.MeshLambertMaterial({ map: sign.texture, emissive: 0xffffff, emissiveMap: sign.texture, emissiveIntensity: 0.4 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(sign.w, sign.h), paint);
    mesh.position.set(sign.x, sign.y, sign.z);
    mesh.receiveShadow = true;
    group.add(mesh);
    sign.text = null;
  }
  return group;
}

// Paint one board: old weathered planks, nails in the corners, and the words in cream paint.
function farmPaintSign(sign, words, empty) {
  const c = sign.canvas, g = c.getContext("2d"), W = c.width, H = c.height;
  const star = sign.kind === "star";
  g.fillStyle = star ? "#5a3a1e" : "#7a4e27";
  g.fillRect(0, 0, W, H);
  // (planks, with darker grain lines)
  const planks = star ? 2 : 3;
  for (let p = 0; p < planks; p++) {
    const y0 = p * H / planks;
    g.fillStyle = `rgba(0,0,0,${0.06 + (p % 2) * 0.08})`;
    g.fillRect(0, y0, W, H / planks);
    g.strokeStyle = "rgba(30,15,5,0.55)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, y0); g.lineTo(W, y0); g.stroke();
    g.strokeStyle = "rgba(30,15,5,0.18)"; g.lineWidth = 2;
    for (let k = 0; k < 4; k++) {
      const y = y0 + (k + 0.5) * H / planks / 4;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= W; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + k * 2 + p) * 3);
      g.stroke();
    }
  }
  g.strokeStyle = "rgba(20,10,0,0.7)"; g.lineWidth = 18; g.strokeRect(9, 9, W - 18, H - 18); // (a dark frame)
  g.fillStyle = "#2b2b2b";
  for (const [x, y] of [[32, 32], [W - 32, 32], [32, H - 32], [W - 32, H - 32]]) { g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill(); }
  // The picture: a painted gold star, or a sheaf of wheat.
  const cy = H / 2, size = H * 0.34, ix = W * 0.17;
  g.fillStyle = "#ffd93d"; g.strokeStyle = "#3a2410"; g.lineWidth = 8;
  if (star) {
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? size * 0.45 : size, a = -Math.PI / 2 + k * Math.PI / 5;
      g.lineTo(ix + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    g.closePath(); g.stroke(); g.fill();
  } else {
    g.strokeStyle = "#ffd93d"; g.lineWidth = 8;
    for (const lean of [-0.35, 0, 0.35]) {
      const tx = ix + lean * size * 1.2, ty = cy - size;
      g.beginPath(); g.moveTo(ix, cy + size); g.lineTo(tx, ty); g.stroke();
      for (let k = 0; k < 4; k++) { // (the grains: little ovals up the stalk)
        const t = 0.15 + k * 0.17, x = tx + (ix - tx) * t, y = ty + (cy + size - ty) * t;
        for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 12, y, 10, 18, s * 0.5, 0, Math.PI * 2); g.fillStyle = "#ffd93d"; g.fill(); }
      }
    }
  }
  // The words, in cream paint (a little worn), red when the bin is empty.
  g.font = `bold ${Math.round(H * 0.68)}px "Times New Roman", Times, serif`; // (not Georgia: its 0 looks like an o)
  g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = H * 0.06; g.strokeStyle = "rgba(25,12,0,0.85)"; g.lineJoin = "round";
  g.strokeText(words, W * 0.6, cy + H * 0.03);
  g.fillStyle = "rgba(0,0,0,0.45)";
  g.fillText(words, W * 0.6 + H * 0.02, cy + H * 0.05);
  g.fillStyle = empty ? "#ff8a8a" : "#fffbea"; // (bright: Daniel 2026-12-13 "so people still see them well")
  g.fillText(words, W * 0.6, cy + H * 0.03);
  sign.texture.needsUpdate = true;
}

// Copy the numbers from the chips onto the boards (only when they change).
function farmSigns() {
  for (const sign of FARM_SIGNS) {
    if (!sign.canvas) continue;
    const chip = document.getElementById(sign.id);
    const words = chip.textContent.replace(/^[^\d⏳]*/, "").trim(); // ("⭐ 12" → "12", "🌾 2.9 kg" → "2.9 kg")
    const empty = chip.classList.contains("empty");
    if (words === sign.text && empty === sign.empty) continue;
    sign.text = words; sign.empty = empty;
    farmPaintSign(sign, words, empty);
    chip.classList.add("placed"); // (painted on the farm now: the chip hides)
  }
}

// ---------- Building the farm ----------
// (Made much nicer on 2026-12-13, Daniel: "better grass, way better graphics, it should look nice":
// a painted grass picture, tufts and flowers, a sky that fades to pale at the horizon, drifting
// clouds, soft shadows from the sun, fuller trees and bushes, and a barn with more details.)
const FARM_LOOK = {
  skyTop: 0x3f8bd8, skyMid: 0x86c1ee, skyLow: 0xe4f2fb, // the sky: deep blue up high, pale near the ground
  sunColor: 0xfff0d2, sunPower: 0.85,                    // the sun (it casts the shadows)
  skyLight: 0.62,                                        // the soft light from the whole sky
  shadowSize: 2048,                                      // how sharp the shadows are (a picture this many pixels wide)
  grassRepeat: 9,                                        // the grass picture repeats every this many units
  tufts: 650, flowers: 220,                              // how many little grass tufts and flowers grow round the farm
};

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
  // Soft shadows under everything (only the farm has them: it is a small scene, so it stays quick).
  farm.renderer.shadowMap.enabled = true;
  farm.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  sledPaints(); // (the paints the vehicles and animals use: race-3d.js)
  const scene = new THREE.Scene();
  const low = new THREE.Color(FARM_LOOK.skyLow);
  scene.background = low;
  scene.fog = new THREE.Fog(low, 260, 1250);
  scene.add(new THREE.HemisphereLight(0xe6f3ff, 0x557a35, FARM_LOOK.skyLight));
  // The sun: high up, to the right and in front, so the shadows fall back and to the left.
  const sun = new THREE.DirectionalLight(FARM_LOOK.sunColor, FARM_LOOK.sunPower);
  sun.position.set(-4 + 70, 110, -4 + 60);
  sun.target.position.set(-4, 0, -4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(FARM_LOOK.shadowSize, FARM_LOOK.shadowSize);
  const S = sun.shadow.camera;
  S.left = -95; S.right = 95; S.top = 95; S.bottom = -95; S.near = 10; S.far = 320;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.4;
  scene.add(sun, sun.target);
  farm.scene = scene;
  farm.camera = new THREE.PerspectiveCamera(38, 1, 1, 2600);
  farm.paint = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });

  scene.add(farmSky());
  farm.clouds = farmClouds();
  scene.add(farm.clouds);
  const shady = (mesh, casts) => { mesh.receiveShadow = true; mesh.castShadow = Boolean(casts); return mesh; };
  scene.add(shady(farmGround()));
  scene.add(farmMountains());
  scene.add(shady(farmBuildings(), true));
  scene.add(farmMakeSigns()); // (the painted ⭐ and 🌾 boards)
  scene.add(shady(farmPlants(), true));
  scene.add(shady(farmGrassBits()));
  farm.ready = true;
  return true;
}

// The sky: a huge ball round everything, colored from deep blue at the top to pale at the horizon.
function farmSky() {
  const geo = new THREE.SphereGeometry(2200, 32, 16);
  const top = new THREE.Color(FARM_LOOK.skyTop), mid = new THREE.Color(FARM_LOOK.skyMid), low = new THREE.Color(FARM_LOOK.skyLow);
  const pos = geo.attributes.position, colors = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const up = pos.getY(i) / 2200; // -1 … 1
    if (up < 0.04) c.copy(low);
    else if (up < 0.3) c.copy(low).lerp(mid, (up - 0.04) / 0.26);
    else c.copy(mid).lerp(top, Math.min(1, (up - 0.3) / 0.5));
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  mesh.position.set(0, -60, -200);
  mesh.renderOrder = -1;
  return mesh;
}

// Puffy white clouds far away, drifting slowly sideways (farmFrame moves them).
function farmClouds() {
  const group = new THREE.Group();
  const paint = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false, emissive: 0x9aa8b8 });
  const white = rgb3("#ffffff"), under = rgb3("#dfe8f2");
  for (let k = 0; k < 9; k++) {
    const B = new MeshBuilder();
    const puffs = 4 + Math.floor(rand2(k, 2) * 4);
    for (let j = 0; j < puffs; j++) {
      const r = 14 + rand2(k, j) * 16;
      B.blob((j - puffs / 2) * 17 + rand2(j, k) * 8, rand2(k + j, 4) * 8, rand2(k, j + 9) * 14, r * 1.25, r * 0.7, r, white, k * 13 + j, 0.25, white);
    }
    B.box(0, -6, 7, puffs * 17, 1, 22, under); // (a flat, slightly gray bottom)
    const cloud = new THREE.Mesh(B.geometry(), paint);
    cloud.position.set(-900 + k * 230 + rand2(k, 5) * 120, 150 + rand2(k, 6) * 110, -620 - rand2(k, 7) * 320);
    cloud.userData.speed = 1.5 + rand2(k, 8) * 2.5;
    group.add(cloud);
  }
  return group;
}

// The grass picture: thousands of little blades in different greens, painted once and repeated
// all over the ground. (The ground's own colors, below, add big soft light and dark patches.)
function farmGrassPicture() {
  const size = 512, pic = document.createElement("canvas");
  pic.width = pic.height = size;
  const g = pic.getContext("2d");
  g.fillStyle = "#5f9a3b";
  g.fillRect(0, 0, size, size);
  // (Soft blotches first, so it is never one flat green. Drawn 9 times shifted, so the picture tiles with no seam.)
  const wrap = (draw) => { for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) { g.save(); g.translate(dx, dy); draw(); g.restore(); } };
  for (let k = 0; k < 120; k++) {
    const x = rand2(k, 1) * size, y = rand2(k, 2) * size, r = 20 + rand2(k, 3) * 60;
    const light = rand2(k, 4) > 0.5;
    wrap(() => {
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, light ? "rgba(170, 210, 90, 0.18)" : "rgba(40, 90, 30, 0.16)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    });
  }
  // The blades: short strokes leaning a little, dark ones first and light ones on top.
  const greens = ["#3a7026", "#457f2c", "#4f8c32", "#5b9939", "#68a640", "#76b149", "#86bc55", "#9cc965"];
  for (let pass = 0; pass < greens.length; pass++) {
    g.strokeStyle = greens[pass];
    g.lineWidth = pass < 3 ? 1.6 : 1.2;
    g.beginPath();
    for (let k = 0; k < 2200; k++) {
      const x = rand2(k + pass * 7919, 11) * size, y = rand2(k, pass * 31 + 12) * size;
      const len = 4 + rand2(k, pass + 50) * 7, lean = (rand2(k + 3, pass) - 0.5) * 5;
      for (const dx of x < 12 ? [0, size] : x > size - 12 ? [0, -size] : [0]) {
        for (const dy of y < 12 ? [0, size] : y > size - 12 ? [0, -size] : [0]) {
          g.moveTo(x + dx, y + dy);
          g.lineTo(x + dx + lean, y + dy - len);
        }
      }
    }
    g.stroke();
  }
  const texture = new THREE.CanvasTexture(pic);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = Math.min(8, farm.renderer.capabilities.getMaxAnisotropy());
  return texture;
}

// The ground: the grass picture all over, flat where the farm is and gently rolling further out.
function farmGround() {
  const size = 1400, cells = 120;
  const geo = new THREE.PlaneGeometry(size, size, cells, cells);
  geo.rotateX(-Math.PI / 2);
  const height = (x, z) => {
    const away = Math.max(0, Math.hypot(x / 90, z / 70) - 1);       // 0 on the farm, growing further out
    return rough2(x * 0.012, z * 0.012) * Math.min(1, away) * 14 + Math.min(1, away) * 2;
  };
  const pos = geo.attributes.position, uv = geo.attributes.uv, colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    pos.setY(i, height(x, z));
    uv.setXY(i, x / FARM_LOOK.grassRepeat, z / FARM_LOOK.grassRepeat);
    // Big soft patches of lighter and darker grass, and a little yellower far away (dry summer hills).
    const patch = rough2(x * 0.025 + 3, z * 0.025) * 0.16 + noise2(x * 0.08, z * 0.08) * 0.05;
    const far = Math.min(1, Math.hypot(x, z) / 600);
    colors[i * 3] = 0.94 + patch + far * 0.12;
    colors[i * 3 + 1] = 0.94 + patch + far * 0.04;
    colors[i * 3 + 2] = 0.94 + patch - far * 0.1;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: farmGrassPicture(), vertexColors: true }));
}

// Far away behind the farm: green hills, and Mt Hermon with snow on top.
function farmMountains() {
  const B = new MeshBuilder();
  const hill = rgb3("#5f8f4a"), hill2 = rgb3("#7a9c58"), rock = rgb3("#8a97ab"), snow = rgb3("#f8fafc");
  const peak = (x, z, r, h, col, top) => {
    const sides = 11;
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
  for (let k = 0; k < 9; k++) peak(-600 + k * 150 + rand2(k, 3) * 60, -470 - rand2(k, 4) * 60, 90 + rand2(k, 5) * 50, 40 + rand2(k, 6) * 35, k % 2 ? hill : hill2);
  return new THREE.Mesh(B.geometry(), farm.paint);
}

// The barn, hay bales, a water trough and stepping stones to the barn door.
function farmBuildings() {
  const B = new MeshBuilder();
  const red = rgb3("#b4302a"), redDark = rgb3("#8f2420"), white = rgb3("#f5f5f4"), roof = rgb3("#4b5563"), roofDark = rgb3("#3b4452");
  const woodDark = rgb3("#6b4423"), hay = rgb3("#e3b94f"), hayDark = rgb3("#c99a2e"), stone = rgb3("#9a9488"), glass = rgb3("#2c3e50");
  // The barn: red walls on a low stone base, a gray roof with two slopes, a big white-framed door facing me.
  const bx = FARM.barn.x, bz = FARM.barn.z, W = 26, D = 20, H = 12, top = 21;
  B.box(bx, 0.6, bz, W + 1.2, 1.2, D + 1.2, stone);           // the stone base
  B.box(bx, H / 2 + 0.6, bz, W, H - 1.2 + 0.01, D, red);
  // (Boards: thin darker lines up the walls.)
  const l = bx - W / 2, r = bx + W / 2, f = bz + D / 2, b = bz - D / 2;
  for (let k = 1; k < 13; k++) { const x = l + k * W / 13; if (Math.abs(x - bx) > 5.6) B.box(x, H / 2 + 0.6, f + 0.06, 0.18, H - 1.2, 0.1, redDark); }
  for (let k = 1; k < 10; k++) for (const s of [-1, 1]) B.box(bx + s * (W / 2 + 0.06), H / 2 + 0.6, b + k * D / 10, 0.1, H - 1.2, 0.18, redDark);
  B.tri([l, H, f], [r, H, f], [bx, top, f], red);             // the front gable
  B.tri([l, H, b], [r, H, b], [bx, top, b], redDark);         // the back gable
  // The roof (with a little overhang) and a white trim along its front edges.
  B.quad([l - 1.5, H - 1, f + 1.5], [bx, top + 0.6, f + 1.5], [bx, top + 0.6, b - 1.5], [l - 1.5, H - 1, b - 1.5], roof);
  B.quad([r + 1.5, H - 1, f + 1.5], [bx, top + 0.6, f + 1.5], [bx, top + 0.6, b - 1.5], [r + 1.5, H - 1, b - 1.5], roofDark);
  for (const s of [-1, 1]) B.tube([bx + s * (W / 2 + 1.5), H - 1.1, f + 1.6], 0.35, [bx, top + 0.5, f + 1.6], 0.35, 4, white);
  B.tube([bx, top + 0.75, f + 1.6], 0.3, [bx, top + 0.75, b - 1.6], 0.3, 4, roofDark); // the ridge
  // White corner posts.
  for (const [x, z] of [[l, f], [r, f], [l, b], [r, b]]) B.box(x, H / 2 + 0.6, z, 0.8, H - 1.2, 0.8, white);
  // The big door, its white frame and the white X.
  B.box(bx, 4.5 + 0.6, f + 0.15, 10, 9, 0.3, redDark);
  for (const s of [-1, 1]) B.box(bx + s * 5, 4.5 + 0.6, f + 0.3, 0.8, 9, 0.4, white);
  B.box(bx, 9.6, f + 0.3, 10.8, 0.8, 0.4, white);
  for (const s of [-1, 1]) B.tube([bx - 4.6 * s, 1.0, f + 0.45], 0.35, [bx + 4.6 * s, 9.2, f + 0.45], 0.35, 4, white);
  // A window on each side of the door. (The hayloft window above it made way for the ⭐ sign: Daniel 2026-12-13.)
  for (const s of [-1, 1]) {
    B.box(bx + s * 9, 7.5, f + 0.3, 3.4, 3.4, 0.3, white);
    B.box(bx + s * 9, 7.5, f + 0.45, 2.6, 2.6, 0.3, glass);
    B.box(bx + s * 9, 7.5, f + 0.62, 0.25, 2.6, 0.1, white);
    B.box(bx + s * 9, 7.5, f + 0.62, 2.6, 0.25, 0.1, white);
  }
  // A little cupola on the roof, with a weathervane (a rooster-ish arrow).
  B.box(bx, top + 2.2, bz, 3.2, 3.2, 3.2, white);
  B.quad([bx - 2.3, top + 3.7, bz + 2.3], [bx + 2.3, top + 3.7, bz + 2.3], [bx, top + 5.6, bz], [bx, top + 5.6, bz], roof);
  B.quad([bx + 2.3, top + 3.7, bz - 2.3], [bx - 2.3, top + 3.7, bz - 2.3], [bx, top + 5.6, bz], [bx, top + 5.6, bz], roofDark);
  B.tri([bx - 2.3, top + 3.7, bz - 2.3], [bx - 2.3, top + 3.7, bz + 2.3], [bx, top + 5.6, bz], roof);
  B.tri([bx + 2.3, top + 3.7, bz + 2.3], [bx + 2.3, top + 3.7, bz - 2.3], [bx, top + 5.6, bz], roofDark);
  const iron = rgb3("#2d2d2d");
  B.tube([bx, top + 5.6, bz], 0.12, [bx, top + 8.4, bz], 0.12, 4, iron);
  B.tube([bx - 1.6, top + 7.6, bz], 0.1, [bx + 1.6, top + 7.6, bz], 0.1, 4, iron);
  B.tri([bx + 1.6, top + 7.2, bz], [bx + 1.6, top + 8.0, bz], [bx + 2.4, top + 7.6, bz], iron);
  // Hay bales: round ones, rolled up, beside the barn.
  const bale = (x, z, y) => {
    B.tube([x - 2.2, (y || 0) + 2.4, z], 2.4, [x + 2.2, (y || 0) + 2.4, z], 2.4, 12, hay, true);
    B.tube([x - 2.25, (y || 0) + 2.4, z], 1.2, [x + 2.25, (y || 0) + 2.4, z], 1.2, 12, hayDark, true);
  };
  bale(bx + W / 2 + 5, bz + 4);
  bale(bx + W / 2 + 5, bz - 2);
  bale(bx + W / 2 + 5, bz + 1, 4.4);
  // A big wooden feed bin on corner posts, heaped with grain. Its front board has the 🌾 kg painted
  // on it (farmSigns). (It was a small water trough, Daniel 2026-12-13; made bigger the same day.)
  const plank = rgb3("#8a5a2e"), grain = rgb3("#e0b04a");
  B.box(-6, 2.25, -10, 15.6, 4.1, 5.3, woodDark);                                // the box
  for (const [x, z] of [[-13.9, -7.25], [1.9, -7.25], [-13.9, -12.75], [1.9, -12.75]]) B.box(x, 2.4, z, 0.9, 4.8, 0.9, plank); // corner posts
  for (const z of [-7.3, -12.7]) B.box(-6, 4.45, z, 16.1, 0.4, 0.5, plank);     // top rails, front and back
  for (const x of [-13.85, 1.85]) B.box(x, 4.45, -10, 0.5, 0.4, 5.8, plank);    // and the sides
  B.box(-6, 4.25, -10, 14.6, 0.3, 4.6, rgb3("#c8922f"));                         // the grain inside
  B.blob(-6, 4.6, -10, 6.7, 1.3, 1.9, grain, 7, 0.25, rgb3("#f0c862"));          // heaped up
  for (let k = 0; k < 9; k++) B.blob(-11.6 + k * 1.4, 4.7 + (k % 2) * 0.3, -10 + ((k * 37) % 5 - 2) * 0.42, 0.85, 0.55, 0.85, rgb3(k % 2 ? "#d39b38" : "#ecc15a"), 11 + k, 0.3);
  // (a little grain spilled on the grass in front)
  for (let k = 0; k < 6; k++) B.blob(-12.5 + k * 2.6, 0.08, -5.9 + (k % 2) * 0.6, 0.55, 0.1, 0.45, rgb3("#ddb04e"), 21 + k, 0.2);
  // Stepping stones from the front of the farm up to the barn door, winding a little.
  for (let k = 0; k < 9; k++) {
    const z = f + 3 + k * 3.6, x = bx + Math.sin(k * 0.7) * 2.2;
    B.blob(x, 0.02, z, 1.5 + rand2(k, 3) * 0.4, 0.18, 1.2 + rand2(k, 4) * 0.3, shade3(stone, 0.95 + rand2(k, 5) * 0.15), k + 40, 0.2);
  }
  return new THREE.Mesh(B.geometry(), farm.paint);
}

// Trees (round leafy ones and a few tall pines behind), and bushes. They cast soft shadows.
function farmPlants() {
  const B = new MeshBuilder();
  const bark = rgb3("#6b4423"), leaves = ["#3f7d2c", "#4a8f33", "#57a03a", "#356f26"];
  const leaf = (k) => rgb3(leaves[k % leaves.length]);
  // A round tree: a trunk that splits, and 4 or 5 lumps of leaves in different greens.
  const tree = (x, z, s, seed) => {
    B.tube([x, 0, z], 0.95 * s, [x, 6.5 * s, z], 0.6 * s, 7, bark);
    B.tube([x, 5.5 * s, z], 0.45 * s, [x - 2 * s, 8.5 * s, z + 0.6 * s], 0.25 * s, 5, bark);
    B.tube([x, 5.5 * s, z], 0.45 * s, [x + 2 * s, 8.8 * s, z - 0.4 * s], 0.25 * s, 5, bark);
    const lumps = 4 + Math.floor(rand2(seed, 1) * 2);
    for (let j = 0; j < lumps; j++) {
      const an = j / lumps * Math.PI * 2 + seed, out = j === 0 ? 0 : 2.6 * s;
      const r = (j === 0 ? 4.8 : 3.4 + rand2(seed, j) * 0.9) * s;
      B.blob(x + Math.cos(an) * out, (j === 0 ? 10.5 : 8.6 + rand2(j, seed) * 2) * s, z + Math.sin(an) * out, r, r * 0.85, r, leaf(seed + j), seed * 11 + j, 0.35);
    }
  };
  // A pine: a trunk and 4 cones getting smaller toward the top.
  const pine = (x, z, s, seed) => {
    B.tube([x, 0, z], 0.7 * s, [x, 4 * s, z], 0.5 * s, 6, bark);
    for (let j = 0; j < 4; j++) B.tube([x, (3 + j * 3.4) * s, z], (5.2 - j * 1.1) * s, [x, (8.5 + j * 3.4) * s, z], 0, 8, shade3(rgb3("#2f6b3a"), 0.9 + j * 0.06));
  };
  const bush = (x, z, s, seed) => {
    for (let j = 0; j < 3; j++) B.blob(x + (j - 1) * 2.2 * s, 1.6 * s + rand2(j, seed) * 0.6 * s, z + rand2(seed, j) * 1.5 * s, 2.4 * s, 2 * s, 2.2 * s, leaf(seed + j + 1), seed * 5 + j, 0.3);
  };
  let seed = 1;
  for (const [x, z, s] of [[-52, -40, 1.3], [-62, -12, 1.1], [-56, 22, 0.95], [8, -48, 1.2], [44, -40, 1.0], [64, -8, 1.3], [60, 28, 1.0], [-70, -60, 1.4], [30, -72, 1.5], [-20, -78, 1.2], [-88, 8, 1.2], [86, -30, 1.1]]) tree(x, z, s, seed++);
  for (const [x, z, s] of [[-40, -62, 1.2], [-30, -66, 1.0], [12, -68, 1.3], [48, -62, 1.1], [-80, -38, 1.2], [78, -54, 1.0], [-100, -70, 1.3], [96, -72, 1.2]]) pine(x, z, s, seed++);
  // A wood further back, between the farm and the hills (so a phone held upright isn't looking at empty grass).
  for (let k = 0; k < 60; k++) {
    const x = -340 + rand2(k, 61) * 680, z = -175 - rand2(k, 62) * 220, s = 1.3 + rand2(k, 63) * 1.0;
    if (Math.abs(x + 40) < 90 && rand2(k, 65) < 0.65) continue; // (thinner right behind the barn, so Mt Hermon shows)
    if (rand2(k, 64) < 0.45) pine(x, z, s, seed++); else tree(x, z, s, seed++);
  }
  for (const [x, z, s] of [[-36, -26, 0.9], [2, -24, 0.8], [-50, 4, 0.9], [36, 30, 1.0], [-30, 34, 0.8], [52, 6, 0.9], [-70, 36, 1.1], [74, 40, 1.0]]) bush(x, z, s, seed++);
  return new THREE.Mesh(B.geometry(), farm.paint);
}

// Little grass tufts and flowers all over the meadow (never on the barn, the path or the parked vehicles).
function farmGrassBits() {
  const B = new MeshBuilder();
  const blades = ["#5d9a38", "#6aa83f", "#7ab64a", "#8cc257"].map(rgb3);
  const petals = ["#ffffff", "#fde047", "#f9a8d4", "#c4b5fd", "#fb923c"].map(rgb3);
  const free = (x, z) => {
    if (x > FARM.barn.x - 18 && x < FARM.barn.x + 26 && z > FARM.barn.z - 14 && z < FARM.barn.z + 13) return false; // the barn and its bales
    if (x > FARM.park.x - 6 && x < FARM.park.x + 40 && z > FARM.park.z - 7 && z < FARM.park.z + 40) return false;   // the parked vehicles
    if (Math.abs(x - FARM.barn.x) < 4 && z > FARM.barn.z + 10 && z < FARM.barn.z + 45) return false;               // the stepping stones
    return Math.abs(x + 6) > 9.5 || Math.abs(z + 10) > 4.4;                                                       // the trough
  };
  let placed = 0;
  for (let k = 0; placed < FARM_LOOK.tufts && k < FARM_LOOK.tufts * 3; k++) {
    const x = -110 + rand2(k, 21) * 220, z = -90 + rand2(k, 22) * 150;
    if (!free(x, z)) continue;
    placed++;
    const s = 0.45 + rand2(k, 23) * 0.45;
    for (let j = 0; j < 4; j++) {
      const an = j * 1.6 + k, lean = 0.5 + rand2(j, k) * 0.6;
      const bx = x + Math.cos(an) * 0.25, bz = z + Math.sin(an) * 0.25;
      B.tri([bx - 0.14 * s, 0, bz], [bx + 0.14 * s, 0, bz], [bx + Math.cos(an) * lean * s, (1.3 + rand2(k, j + 4) * 0.8) * s, bz + Math.sin(an) * lean * s], blades[(k + j) % blades.length]);
    }
  }
  placed = 0;
  for (let k = 0; placed < FARM_LOOK.flowers && k < FARM_LOOK.flowers * 3; k++) {
    const x = -95 + rand2(k, 31) * 190, z = -60 + rand2(k, 32) * 110;
    if (!free(x, z)) continue;
    placed++;
    const h = 0.8 + rand2(k, 33) * 0.6, col = petals[Math.floor(rand2(k, 34) * petals.length)];
    B.tri([x - 0.06, 0, z], [x + 0.06, 0, z], [x, h, z], blades[0]);
    for (let j = 0; j < 5; j++) {
      const a0 = j / 5 * Math.PI * 2, a1 = a0 + 0.9;
      B.tri([x, h, z], [x + Math.cos(a0) * 0.45, h + 0.05, z + Math.sin(a0) * 0.45], [x + Math.cos(a1) * 0.45, h + 0.05, z + Math.sin(a1) * 0.45], col);
    }
    B.box(x, h + 0.08, z, 0.16, 0.08, 0.16, rgb3("#f59e0b"));
  }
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
  farm.stuff.traverse((o) => { if (o.isMesh) o.castShadow = true; }); // (my animals and vehicles cast soft shadows on the grass)
}

// A random spot where the animals wander (not in the water trough).
function farmPenSpot(seed) {
  const P = FARM.pen, edge = 4;
  for (let tries = 0; ; tries++) {
    const x = P.x0 + edge + Math.random() * (P.x1 - P.x0 - edge * 2);
    const z = P.z0 + edge + Math.random() * (P.z1 - P.z0 - edge * 2);
    if (Math.abs(x + 6) > 11 || Math.abs(z + 10) > 6 || tries > 10) return { x, z }; // (the feed bin stands at -6, -10)
  }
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
  if (farm.clouds) for (const cloud of farm.clouds.children) { // (the clouds drift slowly by)
    cloud.position.x += cloud.userData.speed * dt;
    if (cloud.position.x > 1100) cloud.position.x -= 2200;
  }
  farmCamera(time);
  farm.renderer.render(farm.scene, farm.camera);
  farmSigns();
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
