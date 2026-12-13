// race-3d.js — draws Mt Hermon Racing in REAL 3D.
//
// race-draw.js fakes 3D with flat pictures. This file builds an actual little world out of
// triangles (a "mesh") and lets the phone's graphics chip draw it, using the three.js
// library (three.min.js, in this folder). The graphics chip is very good at this, so it is
// usually FASTER than the old flat drawing, and it has nothing to do with the internet:
// each phone draws its own picture, and still only sends "here's where my sled is".
//
// What gets built:
//   - the path, as a real line through the world (the same bends, hills and widths as race-track.js)
//   - the mountain around it: sometimes walls rise on both sides (a valley), sometimes the
//     ground falls away (a ridge with a view), all worked out from the path
//   - trees, bushes, rocks, the gates, the sleds: small 3D models made of simple shapes
//   - snow: soft shading and a fine snow picture on the ground, tracks behind every sled,
//     and spray flying up from the runners (lots of little puffs)
//   - far away: the valley floor, the Kinneret, hazy mountains and the sky
//
// The world is built in square pieces ("chunks") just ahead of you and thrown away behind
// you, so the phone never holds the whole mountain at once.
//
// If a phone can't do 3D (very old, or 3D switched off), race-game.js uses race-draw.js instead.
// Settings: RACE.threeD, RACE.viewDistance, RACE.sharpness, RACE.bend3d (rules.js).

const U3 = 0.01;                                  // one track unit = 0.01 units in the 3D world
const SEG3 = RACE.segmentLength * U3;             // how long one piece of path is, in 3D units
const RW3 = RACE.roadWidth * U3;                  // one "road width" in 3D units
const SHOULDER3 = 26;                             // flat-ish ground beside the path (where the trees stand)
const LAND_REACH = 400;                           // how far from the path the mountain is built (was 320; Daniel 2026-12-13: a little further). Keep RACE.roamFar under this
const LAND_FADE = [450, 580];                    // path points this far away fade out of the ground's height (must stay under 2 × NEAR_CELL = 600: see landAt)

// ---------- Little helpers ----------

function rgb3(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
function mix3(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
function shade3(a, k) {
  return [Math.min(1, a[0] * k), Math.min(1, a[1] * k), Math.min(1, a[2] * k)];
}
function smooth3(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
// "Random" numbers that are always the same for the same inputs.
function rand2(ix, iz) {
  let h = Math.imul(ix | 0, 374761393) + Math.imul(iz | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
// Smooth bumpy noise (for rough ground): -1 … 1.
function noise2(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = rand2(ix, iz), b = rand2(ix + 1, iz), c = rand2(ix, iz + 1), d = rand2(ix + 1, iz + 1);
  return (a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz) * 2 - 1;
}
function rough2(x, z) {
  return noise2(x, z) * 0.6 + noise2(x * 2.3 + 40, z * 2.3 + 17) * 0.28 + noise2(x * 5.1 + 7, z * 5.1 + 90) * 0.12;
}

// ---------- The path as a real line through the world ----------
// race-track.js worked out the map (TRACK.layout): where every point of the path is, seen
// from above, and which way it heads. Here each point also gets its height, its width, how
// much the path is tilted there, and whether walls rise or the ground falls away beside it.
// x = sideways, y = height, z = forward is toward MINUS z.

const P3 = (function buildPath3d() {
  const segs = TRACK.segments, map = TRACK.layout;
  const N = segs.length;
  const make = () => new Float32Array(N + 1);
  const p = {
    N, x: make(), y: make(), z: make(), heading: make(), cos: make(), sin: make(),
    half: make(), island: make(), islandAt: make(), tilt: make(), snow: make(), sand: make(), yLand: make(), wallL: make(), wallR: make(),
    bridge: new Uint8Array(N + 1), tunnel: new Uint8Array(N + 1), woods: new Uint8Array(N + 1),
    edgeL: make().fill(NaN), edgeR: make().fill(NaN),
    shL: make(), shR: make(), // how wide the strip of ground beside the path is, on the left and on the right (narrower where another stretch of path is close)
    waterIndex: N, finishIndex: Math.floor(TRACK.finishZ / RACE.segmentLength),
  };
  for (let n = 0; n <= N; n++) {
    const seg = segs[Math.min(n, N - 1)];
    p.x[n] = map.x[n];
    p.z[n] = map.z[n];
    p.heading[n] = map.heading[n];
    p.cos[n] = Math.cos(map.heading[n]);
    p.sin[n] = Math.sin(map.heading[n]);
    p.y[n] = (n < N ? seg.p1.world.y : seg.p2.world.y) * U3;
    p.half[n] = seg.width * RW3;
    p.island[n] = seg.island * RW3;     // (where the path splits: half the width of the island…
    p.islandAt[n] = seg.islandAt * RW3; //  …and where its middle is)
    p.tilt[n] = -seg.bank * RACE.bankTilt; // a tilted bend: how much higher the path gets for every unit to the right
    p.snow[n] = seg.snow;
    p.sand[n] = seg.sand;
    p.bridge[n] = seg.bridge ? 1 : 0;
    p.tunnel[n] = seg.tunnel ? 1 : 0;
    p.woods[n] = seg.zone === "woods" ? 1 : 0;
    p.shL[n] = seg.roomL * RW3;
    p.shR[n] = seg.roomR * RW3;
    if (seg.water && n < p.waterIndex) p.waterIndex = n;
  }
  // Valleys and ridges. In a dip of the path the sides rise up (you're in a valley); on a
  // hilltop they fall away (you're on a peak with a view). On top of that each side slowly
  // changes by itself, so sometimes there's a wall on one side and a drop on the other.
  // (Some parts of the ride say what they want: the mountain face has a wall on one side and
  // a long drop on the other, and in the hills a hill stands inside every bend. See race-track.js.)
  const sum = new Float64Array(N + 2);
  for (let n = 0; n <= N; n++) sum[n + 1] = sum[n] + p.y[n];
  const wave = (t) => noise2(t, 3.3) * 0.7 + noise2(t * 2.7 + 9, 8.1) * 0.3;
  const rawL = make(), rawR = make();
  for (let n = 0; n <= N; n++) {
    const seg = segs[Math.min(n, N - 1)];
    const a = Math.max(0, n - 110), b = Math.min(N, n + 110);
    const relief = p.y[n] - (sum[b + 1] - sum[a]) / (b - a + 1); // above (+) or below (-) the ground around it
    const dip = Math.max(-1, Math.min(1, -relief / 9));
    let left = Math.max(-1, Math.min(1, dip * 0.8 + wave(n / 150) * 0.95 + 0.05));
    let right = Math.max(-1, Math.min(1, dip * 0.8 + wave(n / 150 + 400) * 0.95 + 0.05));
    if (seg.wallL !== undefined) left = seg.wallL;
    if (seg.wallR !== undefined) right = seg.wallR;
    // The start is the very top of the mountain: the ground falls away on both sides.
    const top = 1 - smooth3(60, 200, n);
    rawL[n] = left + (-0.75 - left) * top;
    rawR[n] = right + (-0.75 - right) * top;
    p.yLand[n] = p.y[n] - (n >= p.waterIndex ? 4 : 0); // the lake bed dips under the water
  }
  // (Smoothed along the path, so a wall never starts or stops suddenly.)
  for (let n = 0; n <= N; n++) {
    let l = 0, r = 0, count = 0;
    for (let k = Math.max(0, n - 24); k <= Math.min(N, n + 24); k += 4) { l += rawL[k]; r += rawR[k]; count++; }
    p.wallL[n] = l / count;
    p.wallR[n] = r / count;
  }
  p.lakeY = p.y[Math.min(N, p.finishIndex)];
  return p;
})();

// ---------- Finding the path near a spot ----------
// The path wanders all over the mountain (it even crosses over itself), so to shape the
// ground at a spot we need "which points of the path are anywhere near here?", quickly.
// The map is cut into big squares, and each square remembers the path points inside it.
// (Points on the BRIDGE are left out: the ground under a bridge is shaped by the path below it.)
const NEAR_CELL = 300;
const NEAR = { cells: new Map(), lists: new Map() };
(function sortPathIntoSquares() {
  for (let i = 0; i <= P3.N; i += 4) {
    if (P3.bridge[i]) continue;
    const key = Math.floor(P3.x[i] / NEAR_CELL) + "," + Math.floor(P3.z[i] / NEAR_CELL);
    if (!NEAR.cells.has(key)) NEAR.cells.set(key, []);
    NEAR.cells.get(key).push(i);
  }
})();
// Every path point in the squares from (cx0, cz0) to (cx1, cz1), and in the 2 squares beyond them all round.
function pathPointsIn(cx0, cz0, cx1, cz1) {
  const list = [];
  for (let cx = cx0 - 2; cx <= cx1 + 2; cx++) for (let cz = cz0 - 2; cz <= cz1 + 2; cz++) {
    const cell = NEAR.cells.get(cx + "," + cz);
    if (cell) for (const i of cell) list.push(i);
  }
  return list;
}
// The path points near one spot (worked out once for each square, then remembered).
function pathPointsNear(px, pz) {
  const cx = Math.floor(px / NEAR_CELL), cz = Math.floor(pz / NEAR_CELL), key = cx + "," + cz;
  let list = NEAR.lists.get(key);
  if (!list) { list = pathPointsIn(cx, cz, cx, cz); NEAR.lists.set(key, list); }
  return list;
}

// The ground at a spot (px, pz): its height, how far it is from the path, how snowy…
// It looks at the path points nearby (`list`, or the ones near this spot) and blends them,
// the closest counting most, so the ground is smooth everywhere, even inside a bend.
const LAND = { h: 0, base: 0, d: 0, t: 0, half: 0, snow: 0, sand: 0, wall: 0, n: 0 };
function landAt(px, pz, list) {
  if (!list) list = pathPointsNear(px, pz);
  const L = LAND;
  let sw = 0, sy = 0, sh = 0, ss = 0, sa = 0, sv = 0, best = Infinity, bi = -1;
  for (let k = 0; k < list.length; k++) {
    const i = list[k];
    const dx = px - P3.x[i], dz = pz - P3.z[i];
    const d2 = dx * dx + dz * dz;
    if (d2 < best) { best = d2; bi = i; }
    // (Path points further than LAND_FADE[1] away don't count at all, and they fade out from
    // LAND_FADE[0]. Every list of "points nearby" holds ALL the points that close, so two chunks
    // side by side now give exactly the same height on the edge they share: no cracks between
    // them. Before, far points counted a tiny bit, and the lists differ far away: up to 2.5 apart.)
    if (d2 >= LAND_FADE[1] * LAND_FADE[1]) continue;
    let w = 1 / ((d2 + 30) * (d2 + 30));
    if (d2 > LAND_FADE[0] * LAND_FADE[0]) w *= 1 - smooth3(LAND_FADE[0], LAND_FADE[1], Math.sqrt(d2));
    const side = dx * P3.cos[i] + dz * P3.sin[i];
    sw += w; sy += w * P3.yLand[i]; sh += w * P3.half[i]; ss += w * P3.snow[i]; sa += w * P3.sand[i];
    sv += w * (side >= 0 ? P3.wallR[i] : P3.wallL[i]);
  }
  if (bi >= 0 && sw === 0) { // (every point is too far to count: just use the nearest one)
    sw = 1; sy = P3.yLand[bi]; sh = P3.half[bi]; ss = P3.snow[bi]; sa = P3.sand[bi]; sv = 0;
  }
  if (bi < 0) { // (nowhere near the path at all)
    L.n = 0; L.base = L.h = P3.lakeY; L.half = 20; L.snow = 0; L.sand = 0; L.wall = 0; L.d = L.t = 1e6;
    return L;
  }
  // The exact distance to the path (checking the little pieces around the closest point).
  let d2min = best;
  for (let j = Math.max(0, bi - 4); j < Math.min(P3.N, bi + 4); j++) {
    if (P3.bridge[j] && P3.bridge[j + 1]) continue;
    const ax = P3.x[j], az = P3.z[j], bx = P3.x[j + 1] - ax, bz = P3.z[j + 1] - az;
    const t = Math.max(0, Math.min(1, ((px - ax) * bx + (pz - az) * bz) / (bx * bx + bz * bz)));
    const dx = px - ax - bx * t, dz = pz - az - bz * t;
    d2min = Math.min(d2min, dx * dx + dz * dz);
  }
  L.n = bi;
  L.base = sy / sw; L.half = sh / sw; L.snow = ss / sw; L.sand = sa / sw; L.wall = sv / sw;
  L.d = Math.sqrt(d2min);
  L.t = Math.max(0, L.d - (L.half + 16)); // how far past the flat ground beside the path
  const lift = L.wall > 0
    ? L.wall * 115 * (1 - Math.exp(-L.t / 70))    // a valley wall rising
    : L.wall * 175 * (1 - Math.exp(-L.t / 100));  // the mountainside falling away
  const bumpy = rough2(px * 0.011, pz * 0.011) * (0.3 + Math.min(L.t, 220) * 0.14)
    + noise2(px * 0.09, pz * 0.09) * Math.min(1.2, L.t * 0.05);
  L.h = L.base + (lift + bumpy) * (1 - L.sand * 0.92);
  if (TRACK.trails.length) L.h += trailHills(px, pz) * smooth3(0, 30, L.t); // (not on the path itself)
  return L;
}

// The height of the ground at the outer edge of the flat strip beside the path (worked out once, then remembered).
function edgeHeight(n, side) {
  const store = side > 0 ? P3.edgeR : P3.edgeL;
  if (isNaN(store[n])) {
    const lat = side * (P3.half[n] + (side > 0 ? P3.shR[n] : P3.shL[n]));
    store[n] = landAt(P3.x[n] + P3.cos[n] * lat, P3.z[n] + P3.sin[n] * lat).h;
  }
  return store[n];
}

// A big open snowfield isn't flat like a path: the snow rolls gently up and down.
// (Only where the path is very wide, and fading out toward its edges. It's just for looks.)
function fieldRoll(n, lat, half) {
  const wide = smooth3(2.2 * RW3, 3.2 * RW3, half);
  if (wide === 0) return 0;
  const x = P3.x[n] + P3.cos[n] * lat, z = P3.z[n] + P3.sin[n] * lat;
  return wide * smooth3(0, 16, half - Math.abs(lat)) * (rough2(x * 0.022, z * 0.022) * 1.3 + 0.3);
}

// Where the path splits in two, the island in the middle is a low bank of rocky ground.
function islandMound(n, lat) {
  const island = P3.island[n], a = Math.abs(lat - P3.islandAt[n]);
  if (island <= 0 || a >= island) return 0;
  return 2.4 * smooth3(0, 5, island - a) * Math.min(1, island / 8);
}

// The height of the path strip at point n, `lat` units sideways from the middle.
// (A tilted bend leans like a bowl: its outside edge is higher than its inside edge.)
function stripHeight(n, lat) {
  const a = Math.abs(lat), half = P3.half[n];
  if (a <= half) return P3.y[n] + P3.tilt[n] * lat + fieldRoll(n, lat, half) + islandMound(n, lat);
  const y = P3.y[n] + P3.tilt[n] * (lat > 0 ? half : -half); // the height of the path's edge on this side
  if (P3.bridge[n]) return y;                                 // (a bridge has no ground beside it)
  const wide = lat > 0 ? P3.shR[n] : P3.shL[n], bank = Math.min(3, wide * 0.5), up = 0.45 * bank / 3;
  if (a <= half + bank) return y + up * (a - half) / bank;   // the little bank of snow along the edge
  const edge = edgeHeight(n, lat > 0 ? 1 : -1);
  if (a >= half + wide) return edge;
  return y + up + (edge - y - up) * (a - half - bank) / (wide - bank);
}

// Where a spot on the path is in the world. along = distance along the path (track units),
// side = how far left/right (in road widths, like a sled's x). Fills in `out`.
// A snow ramp there lifts it (that is where a sled really is); `plain` = true leaves ramps out
// (the camera uses that, so it glides past a ramp instead of nodding at it).
function pathSpot(along, side, out, plain) {
  const f0 = Math.max(0, Math.min(P3.N - 0.001, along / RACE.segmentLength));
  const i = Math.floor(f0), f = f0 - i, lat = side * RW3;
  const heading = P3.heading[i] + (P3.heading[i + 1] - P3.heading[i]) * f;
  const c = Math.cos(heading), s = Math.sin(heading);
  out.x = P3.x[i] + (P3.x[i + 1] - P3.x[i]) * f + c * lat;
  out.z = P3.z[i] + (P3.z[i + 1] - P3.z[i]) * f + s * lat;
  const y0 = stripHeight(i, lat), y1 = stripHeight(i + 1, lat);
  out.y = y0 + (y1 - y0) * f + (plain ? 0 : rampHeightAt(along, side) * U3);
  // Far off the path (past the strip of ground that belongs to it): the mountain itself.
  const past = Math.abs(lat) - P3.half[i] - (lat > 0 ? P3.shR[i] : P3.shL[i]);
  if (past > 2.5) { const t = smooth3(2.5, 7, past); out.y = out.y * (1 - t) + landGround(out.x, out.z) * t; }
  out.heading = heading;
  const a = Math.max(0, i - 1), b = Math.min(P3.N, i + 3);
  out.slope = (P3.y[b] - P3.y[a]) / ((b - a) * SEG3); // minus = downhill
  out.index = i;
  return out;
}

// ---------- The ground anywhere on the mountain ----------
// The mountain is drawn as a net of triangles, with a corner every CELL units (see buildLandChunk).
// A sled that is off the path rides on exactly that net, so it never sinks into it or floats over it.

// Right under the path (and the strip of ground that belongs to it) the mountain is pushed
// down a little, so it never pokes up through the path.
function sinkUnderPath(L) {
  return 2.5 * (1 - smooth3(L.half + SHOULDER3 + 9, L.half + SHOULDER3 + 24, L.d));
}
// The height of the net at one of its corners (worked out once, then remembered).
const NET = new Map();
function netHeight(ix, iz) {
  const key = (ix + 40000) * 100000 + (iz + 40000);
  let h = NET.get(key);
  if (h === undefined) {
    if (NET.size > 60000) NET.clear();
    const L = landAt(ix * 5, iz * 5);
    h = L.h - sinkUnderPath(L);
    NET.set(key, h);
  }
  return h;
}
// The height of the mountain at any spot on the map (on the triangle of the net that spot is in).
function landGround(x, z) {
  const gx = x / 5, gz = z / 5, ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz;
  const a = netHeight(ix, iz), b = netHeight(ix + 1, iz), c = netHeight(ix, iz + 1), d = netHeight(ix + 1, iz + 1);
  return fx + fz <= 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
}
// The height of the ground at any spot on the map: the path where there is path, the mountain elsewhere.
const WT = {}, WS = {};
function worldHeight(x, z, hint) {
  worldToTrack(x, z, WT, hint);
  return pathSpot(WT.y, WT.x, WS, true).y;
}

// Little hills along a secret trail (the trail over the hills near the start): the ground
// rises and falls along it, and fades back to normal a little way to each side.
function trailHills(px, pz) {
  let rise = 0;
  for (const t of TRACK.trails) {
    if (!t.hills || px < t.minX - 90 || px > t.maxX + 90 || pz < t.minZ - 90 || pz > t.maxZ + 90) continue;
    let best = Infinity, at = 0;
    for (let i = 0; i < t.count; i += 3) {
      const d = (t.x[i] - px) * (t.x[i] - px) + (t.z[i] - pz) * (t.z[i] - pz);
      if (d < best) { best = d; at = i; }
    }
    const s = at * t.step, ends = smooth3(0, 45, Math.min(s, t.length - s));
    rise += t.hills * (0.5 - 0.5 * Math.cos(s / t.hillEvery * Math.PI * 2)) * ends * Math.exp(-best / (38 * 38));
  }
  return rise;
}

// ---------- Building shapes out of triangles ----------
// A MeshBuilder collects triangles (each corner has a spot and a color). `place` says where
// the next shapes go (and which way they face, and how big), so a tree can be described
// once, around (0, 0, 0), and then planted anywhere.

function MeshBuilder() {
  this.p = [];
  this.c = [];
  this.place(0, 0, 0, 0, 1);
  this.flip = false;
}
MeshBuilder.prototype.place = function (x, y, z, turn, size) {
  this.ox = x; this.oy = y; this.oz = z;
  this.cs = Math.cos(turn || 0); this.sn = Math.sin(turn || 0);
  this.k = size || 1;
};
// (nx, ny, nz = which way the surface faces at this corner. Only ROUND shapes give it, and only
// a builder with `smooth = true` keeps it: see `ball`, `pipe` and `smoothGeometry` below.)
MeshBuilder.prototype.vert = function (x, y, z, col, nx, ny, nz) {
  const X = x * this.k, Y = y * this.k, Z = z * this.k * (this.flip ? -1 : 1);
  this.p.push(this.ox + X * this.cs + Z * this.sn, this.oy + Y, this.oz - X * this.sn + Z * this.cs);
  this.c.push(col[0], col[1], col[2]);
  if (!this.smooth) return;
  if (!this.n) this.n = [];
  if (nx === undefined) { this.n.push(0, 0, 0); return; } // (a flat face: worked out later)
  const NZ = nz * (this.flip ? -1 : 1);
  this.n.push(nx * this.cs + NZ * this.sn, ny, -nx * this.sn + NZ * this.cs);
};
MeshBuilder.prototype.tri = function (a, b, c, col) {
  this.vert(a[0], a[1], a[2], col); this.vert(b[0], b[1], b[2], col); this.vert(c[0], c[1], c[2], col);
};
MeshBuilder.prototype.quad = function (a, b, c, d, col) {
  this.tri(a, b, c, col); this.tri(a, c, d, col);
};
// A box from its middle and its size.
MeshBuilder.prototype.box = function (cx, cy, cz, sx, sy, sz, col) {
  const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
  const v = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  for (const f of [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]]) this.quad(v[f[0]], v[f[1]], v[f[2]], v[f[3]], col);
};
// A tube (or a cone, if one end's radius is 0) from one point to another.
MeshBuilder.prototype.tube = function (a, ra, b, rb, sides, col, capped) {
  const ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2];
  const len = Math.hypot(ax, ay, az) || 1;
  const dx = ax / len, dy = ay / len, dz = az / len;
  // Two directions at right angles to the tube.
  let ux = dy, uy = -dx, uz = 0;
  if (Math.abs(dx) + Math.abs(dy) < 0.001) { ux = 1; uy = 0; uz = 0; }
  const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
  const vx = dy * uz - dz * uy, vy = dz * ux - dx * uz, vz = dx * uy - dy * ux;
  const ring = (p, r, k) => {
    const an = k / sides * Math.PI * 2, c = Math.cos(an) * r, s = Math.sin(an) * r;
    return [p[0] + ux * c + vx * s, p[1] + uy * c + vy * s, p[2] + uz * c + vz * s];
  };
  for (let k = 0; k < sides; k++) {
    const a0 = ring(a, ra, k), a1 = ring(a, ra, k + 1), b0 = ring(b, rb, k), b1 = ring(b, rb, k + 1);
    const tone = shade3(col, 0.9 + 0.2 * (k / sides));
    if (rb > 0) this.quad(a0, a1, b1, b0, tone); else this.tri(a0, a1, b, tone);
    if (capped && rb > 0) this.tri(b0, b1, b, tone);
  }
};
// A lumpy ball (a 20-sided shape with its corners pushed in and out a bit). Triangles that
// face up can have their own color: that's how snow sits on top of the trees.
const ICO_T = (1 + Math.sqrt(5)) / 2;
const ICO_V = [[-1, ICO_T, 0], [1, ICO_T, 0], [-1, -ICO_T, 0], [1, -ICO_T, 0], [0, -1, ICO_T], [0, 1, ICO_T], [0, -1, -ICO_T], [0, 1, -ICO_T], [ICO_T, 0, -1], [ICO_T, 0, 1], [-ICO_T, 0, -1], [-ICO_T, 0, 1]]
  .map((v) => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; });
const ICO_F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
MeshBuilder.prototype.blob = function (cx, cy, cz, rx, ry, rz, col, seed, lumpy, topCol) {
  const v = ICO_V.map((p, i) => {
    const k = 1 + (rand2(seed * 31 + i, seed) - 0.5) * (lumpy === undefined ? 0.3 : lumpy);
    return [cx + p[0] * rx * k, cy + p[1] * ry * k, cz + p[2] * rz * k];
  });
  ICO_F.forEach((f, i) => {
    const up = (ICO_V[f[0]][1] + ICO_V[f[1]][1] + ICO_V[f[2]][1]) / 3;
    const base = topCol && up > 0.25 ? topCol : col;
    this.tri(v[f[0]], v[f[1]], v[f[2]], shade3(base, 0.93 + rand2(i, seed + 5) * 0.14));
  });
};
// ----- Round shapes (for a builder with `smooth = true`) -----
// The shapes above look carved: every triangle is flat. These two also tell each corner
// which way the surface faces there, so the light changes smoothly across them and they
// look properly round (painted with `smoothPaint`).

// A smooth ball (or an egg: rx, ry, rz = its size sideways, up and forward).
MeshBuilder.prototype.ball = function (cx, cy, cz, rx, ry, rz, col, rings, around) {
  rings = rings || 7; around = around || 12;
  const at = (i, j) => {
    const v = i / rings * Math.PI, u = j / around * Math.PI * 2;
    const x = Math.sin(v) * Math.cos(u), y = Math.cos(v), z = Math.sin(v) * Math.sin(u);
    return [cx + x * rx, cy + y * ry, cz + z * rz, x / rx, y / ry, z / rz];
  };
  const corner = (q) => this.vert(q[0], q[1], q[2], col, q[3], q[4], q[5]);
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < around; j++) {
      const a = at(i, j), b = at(i, j + 1), c = at(i + 1, j + 1), d = at(i + 1, j);
      if (i > 0) { corner(a); corner(b); corner(c); }
      if (i < rings - 1) { corner(a); corner(c); corner(d); }
    }
  }
};
// A smooth round pipe from one point to another (the ends can be different sizes; 0 = a point).
// capped = true closes both ends with a flat lid.
MeshBuilder.prototype.pipe = function (a, ra, b, rb, col, capped, sides) {
  sides = sides || 12;
  const ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2];
  const len = Math.hypot(ax, ay, az) || 1;
  const dx = ax / len, dy = ay / len, dz = az / len;
  // Two directions at right angles to the pipe.
  let ux = dy, uy = -dx, uz = 0;
  if (Math.abs(dx) + Math.abs(dy) < 0.001) { ux = 1; uy = 0; uz = 0; }
  const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
  const vx = dy * uz - dz * uy, vy = dz * ux - dx * uz, vz = dx * uy - dy * ux;
  const ring = (p, r, k) => {
    const an = k / sides * Math.PI * 2, c = Math.cos(an), s = Math.sin(an);
    const ox = ux * c + vx * s, oy = uy * c + vy * s, oz = uz * c + vz * s; // straight out from the middle of the pipe
    return [p[0] + ox * r, p[1] + oy * r, p[2] + oz * r, ox, oy, oz];
  };
  const corner = (q) => this.vert(q[0], q[1], q[2], col, q[3], q[4], q[5]);
  const lid = (q, way) => this.vert(q[0], q[1], q[2], col, dx * way, dy * way, dz * way);
  for (let k = 0; k < sides; k++) {
    const a0 = ring(a, ra, k), a1 = ring(a, ra, k + 1), b0 = ring(b, rb, k), b1 = ring(b, rb, k + 1);
    if (rb > 0) { corner(a0); corner(a1); corner(b1); corner(a0); corner(b1); corner(b0); }
    else { corner(a0); corner(a1); corner(b0); } // (a point at the far end)
    if (capped && ra > 0) { lid(a0, -1); lid(a1, -1); lid([a[0], a[1], a[2]], -1); }
    if (capped && rb > 0) { lid(b0, 1); lid(b1, 1); lid([b[0], b[1], b[2]], 1); }
  }
};
// The finished shape, with smooth light. Flat faces (boxes, quads) get their own flat light,
// and every triangle is turned to face OUT, the same way its corners say the surface faces.
MeshBuilder.prototype.smoothGeometry = function () {
  const p = this.p, c = this.c, n = this.n || [];
  const swap = (arr, i, j) => { for (let k = 0; k < 3; k++) { const t = arr[i + k]; arr[i + k] = arr[j + k]; arr[j + k] = t; } };
  for (let i = 0; i < p.length; i += 9) {
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2];
    const vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
    let fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx; // which way the triangle itself faces
    const sx = n[i] + n[i + 3] + n[i + 6], sy = n[i + 1] + n[i + 4] + n[i + 7], sz = n[i + 2] + n[i + 5] + n[i + 8];
    if (sx === 0 && sy === 0 && sz === 0) {
      const l = Math.hypot(fx, fy, fz) || 1;
      for (let k = 0; k < 9; k += 3) { n[i + k] = fx / l; n[i + k + 1] = fy / l; n[i + k + 2] = fz / l; }
      continue;
    }
    if (fx * sx + fy * sy + fz * sz < 0) { swap(p, i + 3, i + 6); swap(c, i + 3, i + 6); swap(n, i + 3, i + 6); }
    for (let k = 0; k < 9; k += 3) {
      const l = Math.hypot(n[i + k], n[i + k + 1], n[i + k + 2]) || 1;
      n[i + k] /= l; n[i + k + 1] /= l; n[i + k + 2] /= l;
    }
  }
  const g = this.geometry();
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n), 3));
  return g;
};

MeshBuilder.prototype.geometry = function () {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.p), 3));
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(this.c), 3));
  return g;
};

// The same, for the GROUND (the path and the snow beside it). Trees and rocks look good
// "carved" (every triangle its own shade), but snow should look soft. So here neighbouring
// triangles share their light at each corner (a "smooth normal"), and every corner knows
// where it is on the snow picture (see makeSnowPicture). ox, oz = where the piece is in the world.
MeshBuilder.prototype.groundGeometry = function (ox, oz) {
  const p = this.p, c = this.c, count = p.length / 3;
  const normal = new Float32Array(p.length), uv = new Float32Array(count * 2);
  const sums = new Map(), keys = new Array(count);
  const swap = (arr, i, j) => { for (let k = 0; k < 3; k++) { const t = arr[i + k]; arr[i + k] = arr[j + k]; arr[j + k] = t; } };
  for (let i = 0; i < count; i += 3) {
    const a = i * 3, b = a + 3, d = a + 6;
    // Which way this triangle faces (always made to face UP, so the light falls on its top).
    let nx = (p[b + 1] - p[a + 1]) * (p[d + 2] - p[a + 2]) - (p[b + 2] - p[a + 2]) * (p[d + 1] - p[a + 1]);
    let ny = (p[b + 2] - p[a + 2]) * (p[d] - p[a]) - (p[b] - p[a]) * (p[d + 2] - p[a + 2]);
    let nz = (p[b] - p[a]) * (p[d + 1] - p[a + 1]) - (p[b + 1] - p[a + 1]) * (p[d] - p[a]);
    if (ny < 0) { swap(p, b, d); swap(c, b, d); nx = -nx; ny = -ny; nz = -nz; }
    for (let v = i; v < i + 3; v++) {
      const key = Math.round(p[v * 3] * 16) + "_" + Math.round(p[v * 3 + 1] * 16) + "_" + Math.round(p[v * 3 + 2] * 16);
      keys[v] = key;
      let sum = sums.get(key);
      if (!sum) { sum = [0, 0, 0]; sums.set(key, sum); }
      sum[0] += nx; sum[1] += ny; sum[2] += nz;
    }
  }
  const su = ((ox % SNOW_TILE) + SNOW_TILE) % SNOW_TILE, sv = ((oz % SNOW_TILE) + SNOW_TILE) % SNOW_TILE;
  for (let v = 0; v < count; v++) {
    const sum = sums.get(keys[v]), len = Math.hypot(sum[0], sum[1], sum[2]) || 1;
    normal[v * 3] = sum[0] / len; normal[v * 3 + 1] = sum[1] / len; normal[v * 3 + 2] = sum[2] / len;
    uv[v * 2] = (p[v * 3] + su) / SNOW_TILE; uv[v * 2 + 1] = (p[v * 3 + 2] + sv) / SNOW_TILE;
  }
  const g = this.geometry();
  g.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
};

// ---------- Trees, bushes, rocks… as little 3D models ----------
// Each one is built around (0, 0, 0), standing on the ground. Sizes are in 3D units
// (a sled is 6 wide). `seed` makes every tree a little different.

const COL = {
  bark: rgb3("#5b3f26"), barkOlive: rgb3("#6b5a45"), barkPalm: rgb3("#8b6a42"),
  pine: rgb3("#2c5a3a"), leafDark: rgb3("#345026"), leaf: rgb3("#47692f"), leafLight: rgb3("#64883d"),
  olive: rgb3("#75865a"), oliveLight: rgb3("#98a97c"),
  blossom: rgb3("#f6d6df"), blossomDeep: rgb3("#e9a9bf"), palm: rgb3("#3f7a3a"),
  rock: rgb3("#4a4744"), rockLight: rgb3("#6a6660"), snow: rgb3("#f7fafd"),
  boulder: rgb3("#a08d6c"), boulderLight: rgb3("#cdbb96"),
  wood: rgb3("#8b5a2b"), woodDark: rgb3("#5e3b1c"), orange: rgb3("#f97316"), dark: rgb3("#1f2937"),
  reed: rgb3("#7c8b3e"), reedTip: rgb3("#7a5230"),
};

const MODELS = {
  bush(B, seed, snowy) {
    const top = snowy ? COL.snow : null;
    B.blob(-2.1, 1.5, 0.2, 2.5, 2.0, 2.4, COL.leafDark, seed, 0.3, top);
    B.blob(0.2, 2.1, -0.2, 3.0, 2.6, 2.9, COL.leaf, seed + 1, 0.3, top);
    B.blob(2.2, 1.5, 0.3, 2.4, 1.9, 2.3, COL.leafLight, seed + 2, 0.3, top);
  },
  bushSnow(B, seed) { MODELS.bush(B, seed, true); },
  oak(B, seed, snowy) {
    const top = snowy ? COL.snow : null;
    B.tube([0, 0, 0], 1.0, [0.2, 6.5, 0], 0.6, 6, COL.bark);
    B.tube([0.1, 4.5, 0], 0.45, [-2.6, 7.5, 0.6], 0.25, 4, COL.bark);
    B.tube([0.1, 4.8, 0], 0.45, [2.6, 7.8, -0.5], 0.25, 4, COL.bark);
    B.blob(0, 10.6, 0, 5.2, 4.3, 5.2, COL.leaf, seed, 0.32, top);
    B.blob(-3.6, 8.4, 1.0, 3.9, 3.1, 3.9, COL.leafDark, seed + 1, 0.32, top);
    B.blob(3.6, 8.8, -0.8, 3.9, 3.2, 3.9, COL.leafLight, seed + 2, 0.32, top);
    B.blob(0.4, 8.6, 3.0, 3.4, 2.8, 3.2, COL.leaf, seed + 3, 0.32, top);
  },
  oakSnow(B, seed) { MODELS.oak(B, seed, true); },
  // A tall tree of the deep woods: a straight trunk and four layers of dark branches, each with snow lying on it.
  pineSnow(B, seed) {
    const green = shade3(COL.pine, 0.85 + rand2(seed, 3) * 0.3);
    B.tube([0, 0, 0], 0.75, [0, 6, 0], 0.5, 5, COL.bark);
    for (const [y0, y1, r] of [[3.6, 10.5, 4.7], [7.6, 14.5, 3.9], [11.8, 18.6, 3.0], [16, 22, 2.1]]) {
      B.tube([0, y0, 0], r, [0, y1, 0], 0, 6, green);
      B.tube([0, y0 + (y1 - y0) * 0.3, 0], r * 0.74, [0, y1 + 0.25, 0], 0, 6, COL.snow);
    }
  },
  // A GIANT tree of the deep woods: a trunk like a tower, and far above the path, layer upon
  // layer of dark branches with snow lying on them. (Its lowest branches are well above a sled and the camera.)
  giantPine(B, seed) {
    const green = shade3(COL.pine, 0.72 + rand2(seed, 3) * 0.3);
    const h = 60 + rand2(seed, 7) * 22; // how tall it is (a sled is 6 wide)
    B.tube([0, 0, 0], 2.7, [0, h * 0.45, 0], 1.8, 7, COL.bark);
    B.tube([0, h * 0.45, 0], 1.8, [0, h * 0.85, 0], 0.7, 6, shade3(COL.bark, 0.85));
    for (let k = 0; k < 6; k++) {
      const t = k / 5, y0 = h * (0.3 + 0.52 * t), y1 = y0 + h * 0.2, r = 13.5 - 9 * t;
      B.tube([0, y0, 0], r, [0, y1, 0], 0, 7, shade3(green, 1 - 0.06 * (k % 2)));
      B.tube([0, y0 + (y1 - y0) * 0.3, 0], r * 0.74, [0, y1 + 0.3, 0], 0, 7, COL.snow);
    }
  },
  // The big bushes that hide the ends of a secret shortcut.
  thicket(B, seed, snowy) {
    const top = snowy ? COL.snow : null;
    B.blob(-3.4, 2.6, 0.3, 4.0, 3.4, 3.6, COL.leafDark, seed, 0.3, top);
    B.blob(0.4, 3.6, -0.3, 4.8, 4.6, 4.2, COL.leaf, seed + 1, 0.3, top);
    B.blob(3.6, 2.6, 0.4, 3.8, 3.2, 3.5, COL.leafLight, seed + 2, 0.3, top);
  },
  thicketSnow(B, seed) { MODELS.thicket(B, seed, true); },
  olive(B, seed) {
    B.tube([0, 0, 0], 1.2, [-0.9, 2.8, 0.3], 0.9, 6, COL.barkOlive);
    B.tube([-0.9, 2.8, 0.3], 0.9, [0.5, 5.6, -0.2], 0.6, 6, COL.barkOlive);
    B.tube([0, 4.2, 0], 0.4, [-3, 6.4, 0.5], 0.25, 4, COL.barkOlive);
    B.blob(0.3, 7.6, 0, 4.8, 2.9, 4.6, COL.olive, seed, 0.35);
    B.blob(-3.4, 6.8, 0.8, 3.3, 2.2, 3.2, COL.oliveLight, seed + 1, 0.35);
    B.blob(3.5, 7.0, -0.6, 3.4, 2.3, 3.3, COL.olive, seed + 2, 0.35);
  },
  almond(B, seed) {
    B.tube([0, 0, 0], 0.7, [0, 5.5, 0], 0.45, 5, COL.woodDark);
    for (const [x, z] of [[-3, 0.5], [3, -0.5], [0.3, 2.8], [-0.3, -2.6]]) B.tube([0, 5, 0], 0.3, [x, 8.5, z], 0.15, 4, COL.woodDark);
    B.blob(0, 9.6, 0, 4.2, 3.1, 4.2, COL.blossom, seed, 0.4, COL.snow);
    B.blob(-3.2, 8.2, 0.6, 3.0, 2.3, 3.0, COL.blossomDeep, seed + 1, 0.4, COL.blossom);
    B.blob(3.2, 8.4, -0.6, 3.1, 2.4, 3.1, COL.blossom, seed + 2, 0.4, COL.snow);
    B.blob(0.3, 8.0, 2.8, 2.6, 2.0, 2.6, COL.blossomDeep, seed + 3, 0.4, COL.blossom);
  },
  palm(B, seed) {
    B.tube([0, 0, 0], 0.75, [-0.6, 7, 0], 0.6, 6, COL.barkPalm);
    B.tube([-0.6, 7, 0], 0.6, [-0.2, 14, 0.2], 0.52, 6, shade3(COL.barkPalm, 0.9));
    B.tube([-0.2, 14, 0.2], 0.52, [0.6, 20, 0], 0.45, 6, COL.barkPalm);
    for (let k = 0; k < 8; k++) {
      const an = k / 8 * Math.PI * 2 + seed, c = Math.cos(an), s = Math.sin(an);
      const top = [0.6, 20.3, 0], mid = [0.6 + c * 3.2, 21.6, s * 3.2], tip = [0.6 + c * 6.4, 18.2, s * 6.4];
      const wide = [-s * 0.9, 0, c * 0.9];
      const leaf = shade3(COL.palm, 0.85 + (k % 3) * 0.12);
      B.tri(top, [mid[0] + wide[0], mid[1], mid[2] + wide[2]], [mid[0] - wide[0], mid[1], mid[2] - wide[2]], leaf);
      B.tri([mid[0] + wide[0], mid[1], mid[2] + wide[2]], tip, [mid[0] - wide[0], mid[1], mid[2] - wide[2]], shade3(leaf, 0.9));
    }
  },
  rock(B, seed, snowy) {
    B.blob(0, 1.3, 0, 3.6, 2.6, 3.0, COL.rock, seed, 0.5, snowy ? COL.snow : COL.rockLight);
    B.blob(2.0, 0.7, 0.8, 1.7, 1.3, 1.6, shade3(COL.rock, 0.9), seed + 4, 0.5, snowy ? COL.snow : null);
  },
  rockSnow(B, seed) { MODELS.rock(B, seed, true); },
  // A BOULDER: a huge pale rock out on the mountainside (it is placed several times bigger than
  // a normal rock). Run into one and you must answer a question (race-game.js: hitBoulder).
  // Its sandy color is how you tell it from an ordinary rock.
  boulder(B, seed, snowy) {
    B.blob(0, 1.2, 0, 3.4, 2.9, 3.1, COL.boulder, seed, 0.55, snowy ? COL.snow : COL.boulderLight);
    B.blob(1.9, 0.6, 1.0, 1.9, 1.5, 1.7, shade3(COL.boulder, 0.88), seed + 4, 0.5, snowy ? COL.snow : null);
    B.blob(-1.8, 0.5, -0.9, 1.5, 1.2, 1.4, shade3(COL.boulder, 0.8), seed + 9, 0.5, null);
  },
  snowman(B, seed) {
    B.blob(0, 1.9, 0, 2.1, 2.0, 2.1, COL.snow, seed, 0.08);
    B.blob(0, 4.5, 0, 1.55, 1.5, 1.55, COL.snow, seed + 1, 0.08);
    B.blob(0, 6.3, 0, 1.1, 1.1, 1.1, COL.snow, seed + 2, 0.08);
    B.box(0, 7.25, 0, 2.0, 0.2, 2.0, COL.dark);
    B.box(0, 7.9, 0, 1.3, 1.2, 1.3, COL.dark);
    B.tube([0, 6.3, 1.0], 0.22, [0, 6.2, 2.0], 0, 5, COL.orange);
    B.box(0, 5.5, 0, 2.5, 0.45, 2.5, rgb3("#2563eb"));
    B.tube([-1.3, 4.8, 0], 0.12, [-3.2, 6.2, 0.3], 0.08, 4, COL.woodDark);
    B.tube([1.3, 4.8, 0], 0.12, [3.2, 5.6, 0.3], 0.08, 4, COL.woodDark);
  },
  cabin(B) {
    const wall = COL.wood, roof = rgb3("#3f2a17");
    B.box(0, 3.4, 0, 15, 6.8, 10, wall);
    for (let y = 1; y < 6.8; y += 1.1) B.box(0, y, 0, 15.15, 0.14, 10.15, COL.woodDark); // the gaps between the logs
    // The roof, with thick snow on it.
    for (const [lift, over, col] of [[0, 0, roof], [0.5, 0.25, COL.snow]]) {
      const y0 = 6.6 + lift, y1 = 11.2 + lift, hx = 8.4 - over, hz = 5.8;
      B.quad([-hx, y0, hz], [0, y1, hz], [0, y1, -hz], [-hx, y0, -hz], col);
      B.quad([hx, y0, hz], [0, y1, hz], [0, y1, -hz], [hx, y0, -hz], col);
    }
    B.tri([-7.5, 6.8, 5.02], [7.5, 6.8, 5.02], [0, 11.2, 5.02], wall);
    B.tri([-7.5, 6.8, -5.02], [7.5, 6.8, -5.02], [0, 11.2, -5.02], wall);
    B.box(3.2, 10.6, -1.5, 1.3, 3.4, 1.3, rgb3("#4b2e14"));           // chimney
    B.box(2.6, 2.2, 5.1, 2.4, 4.4, 0.2, COL.woodDark);               // the door
    B.box(-3.2, 3.8, 5.1, 2.6, 2.0, 0.2, rgb3("#fde68a"));           // a warm window
    B.box(7.55, 3.8, 0, 0.2, 2.0, 2.8, rgb3("#fde68a"));
  },
  pole(B) {
    B.box(0, 2.6, 0, 0.32, 5.2, 0.32, COL.dark);
    B.box(0, 5.85, 0, 0.44, 1.3, 0.44, COL.orange);
  },
  reeds(B, seed) {
    for (let k = 0; k < 8; k++) {
      const x = (rand2(k, seed) - 0.5) * 5.5, z = (rand2(seed, k) - 0.5) * 2.5;
      const lean = (rand2(k + 9, seed) - 0.5) * 1.6, tall = 3.4 + rand2(k, seed + 3) * 1.8;
      B.tube([x, 0, z], 0.12, [x + lean, tall, z], 0.08, 3, COL.reed);
      if (k % 2 === 0) B.tube([x + lean, tall, z], 0.2, [x + lean * 1.15, tall + 0.9, z], 0.16, 4, COL.reedTip, true);
    }
  },
  sign() {}, // (the Kinneret sign has writing on it, so it's made separately: see makeSigns)
};

// ---------- The 3D scene ----------

const world3d = {
  failed: false, ready: false, quality: 1, slowFrames: 0, lastFrameAt: 0,
  landChunks: new Map(), pathChunks: new Map(), sleds: new Map(), labels: new Map(),
  shaking: null, spray: [], trails: new Map(), things: new Map(),
};

function race3dAvailable() {
  return RACE.threeD && typeof THREE !== "undefined" && !world3d.failed;
}

function hideRace3d() {
  const el = document.getElementById("game3d");
  if (el && !el.hidden) el.hidden = true;
}

function initRace3d() {
  const w3 = world3d;
  const canvas3d = document.getElementById("game3d");
  const ratio = Math.min(window.devicePixelRatio || 1, RACE.sharpness);
  w3.renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: ratio < 2, powerPreference: "high-performance" });
  // If the graphics chip gives up (it happens on some phones), go back to the flat drawing.
  canvas3d.addEventListener("webglcontextlost", () => { w3.failed = true; hideRace3d(); });
  w3.scene = new THREE.Scene();
  w3.haze = new THREE.Color(0xdce7ee);
  w3.scene.fog = new THREE.Fog(w3.haze, 200, 900);
  w3.camera = new THREE.PerspectiveCamera(58, 2, 1, 60000);

  // Light: a soft glow from the whole sky (so shadows are blue, not black), plus the sun.
  w3.scene.add(new THREE.HemisphereLight(0xe9f2ff, 0xa9b4cc, 0.74));
  const sun = new THREE.DirectionalLight(0xfff1d6, 0.5);
  sun.position.set(0.75, 0.7, 0.35);
  w3.scene.add(sun);

  // One paint for everything made of colored triangles. "flatShading" gives each triangle
  // its own light or dark, which is what makes it look like carved, low-poly 3D.
  w3.paint = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  // A soft paint for round things (the sleds, their riders, the rimon): the light changes
  // smoothly across them, so they look rounded instead of carved.
  w3.smoothPaint = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  // The ground's paint: soft (not carved), with a fine snow picture over it (grain, soft hollows, sparkles).
  w3.groundPaint = new THREE.MeshLambertMaterial({ vertexColors: true, map: makeSnowPicture(), side: THREE.DoubleSide });
  // Runner tracks in the snow behind each sled (see-through blue-gray, fading out).
  w3.trailPaint = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  w3.shadowPaint = new THREE.MeshBasicMaterial({ color: 0x20324f, transparent: true, opacity: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

  makeBackdrop();
  makeGates();
  makeSigns();
  makeSpray();
  makeItems();
  makeTrails();
  w3.ready = true;
}

// The snow picture: one small square that repeats all over the ground (every SNOW_TILE units).
// Mostly white, with soft blue-gray hollows, fine grain and tiny bright sparkles, so the
// snow looks like snow instead of flat white paint. (It wraps round, so the repeats join up.)
const SNOW_TILE = 25;
function makeSnowPicture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, size, size);
  // Soft hollows (and wind ripples: long, thin ones).
  for (let k = 0; k < 70; k++) {
    const x = rand2(k, 11) * size, y = rand2(k, 23) * size, r = 10 + rand2(k, 37) * 34, long = k % 3 === 0 ? 3 : 1;
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) {
      g.save();
      g.translate(x + dx, y + dy);
      g.scale(long, 1);
      const soft = g.createRadialGradient(0, 0, 0, 0, 0, r);
      soft.addColorStop(0, "rgba(150, 180, 220, 0.13)");
      soft.addColorStop(1, "rgba(150, 180, 220, 0)");
      g.fillStyle = soft;
      g.fillRect(-r, -r, r * 2, r * 2);
      g.restore();
    }
  }
  // Grain: lots of tiny blue-gray specks, and fewer pure white ones (the sparkles).
  for (let k = 0; k < 5200; k++) {
    g.fillStyle = k % 4 === 0 ? "rgba(255, 255, 255, 0.95)" : "rgba(130, 165, 210, 0.16)";
    const s = k % 4 === 0 ? 1.2 : 1.6;
    g.fillRect(rand2(k, 51) * size, rand2(k, 67) * size, s, s);
  }
  const picture = new THREE.CanvasTexture(c);
  picture.wrapS = picture.wrapT = THREE.RepeatWrapping;
  picture.anisotropy = Math.min(4, world3d.renderer.capabilities.getMaxAnisotropy());
  return picture;
}

// Paint for far-away things: instead of disappearing into the mist like the mountain
// around you, they only turn a little hazy, however far they are.
function farPaint(options) {
  const m = new THREE.MeshBasicMaterial(options);
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <fog_fragment>",
      "#ifdef USE_FOG\n float hazy = smoothstep(1500.0, 22000.0, vFogDepth) * 0.5 + 0.06;\n gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, hazy);\n#endif");
  };
  return m;
}

// The sky, the sun, clouds, the valley floor far below, the Kinneret, and hazy mountains all around.
function makeBackdrop() {
  const w3 = world3d;
  // The sky: a giant ball around the camera, darker blue at the top.
  const skyGeo = new THREE.SphereGeometry(40000, 24, 12);
  const colors = [];
  const top = rgb3("#3f8fd8"), low = rgb3("#d6e8f5");
  const pos = skyGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = Math.max(0, Math.min(1, pos.getY(i) / 40000 * 2.2));
    const c = mix3(low, top, Math.pow(t, 0.7));
    colors.push(c[0], c[1], c[2]);
  }
  skyGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  w3.sky = new THREE.Group();
  w3.sky.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
  // Clouds, and the sun.
  const B = new MeshBuilder();
  for (let k = 0; k < 9; k++) {
    const an = k / 9 * Math.PI * 2 + rand2(k, 2) * 0.5, up = 0.1 + rand2(k, 4) * 0.2, far = 30000;
    B.place(Math.sin(an) * far, up * far, -Math.cos(an) * far, -an, 900 + rand2(k, 6) * 700);
    const white = [1, 1, 1], gray = [0.86, 0.9, 0.95];
    B.blob(0, 0, 0, 2.6, 0.8, 1, gray, k, 0.3, white);
    B.blob(1.6, 0.5, 0, 1.6, 0.9, 1, gray, k + 20, 0.3, white);
    B.blob(-1.5, 0.4, 0, 1.4, 0.8, 1, gray, k + 40, 0.3, white);
  }
  w3.sky.add(new THREE.Mesh(B.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })));
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(1500, 24), new THREE.MeshBasicMaterial({ color: 0xfffbe3, fog: false }));
  sunDisc.position.set(0.55 * 36000, 0.42 * 36000, -0.72 * 36000);
  sunDisc.lookAt(0, 0, 0);
  w3.sky.add(sunDisc);
  w3.scene.add(w3.sky);

  // The valley floor at the level of the lake: a patchwork of fields (one small picture, repeated).
  const patch = document.createElement("canvas");
  patch.width = patch.height = 256;
  const g = patch.getContext("2d");
  const fields = ["#8aa65a", "#97b063", "#a9ad68", "#7f9b50", "#b5a873", "#8fa85c", "#a3b56c", "#9c9a62"];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    g.fillStyle = fields[Math.floor(rand2(i * 7 + 1, j * 13 + 2) * fields.length)];
    g.fillRect(i * 32, j * 32, 32, 32);
    g.fillStyle = "rgba(60, 80, 40, 0.25)";
    g.fillRect(i * 32, j * 32, 32, 1); g.fillRect(i * 32, j * 32, 1, 32);
  }
  const fieldPicture = new THREE.CanvasTexture(patch);
  fieldPicture.wrapS = fieldPicture.wrapT = THREE.RepeatWrapping;
  fieldPicture.repeat.set(70, 70);
  const midZ = P3.z[P3.N] / 2;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90000, 90000), farPaint({ map: fieldPicture }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, P3.lakeY - 1.2, midZ);
  w3.scene.add(floor);

  // The Kinneret, starting exactly at the end of the beach.
  const wi = P3.waterIndex;
  const lake = new THREE.Mesh(new THREE.CircleGeometry(1, 64), farPaint({ color: 0x3f8fcf }));
  lake.rotation.x = -Math.PI / 2;
  lake.rotation.z = -P3.heading[wi]; // (turned to face the end of the path)
  lake.scale.set(5200, 2100, 1);
  const fx = Math.sin(P3.heading[wi]), fz = -Math.cos(P3.heading[wi]);
  lake.position.set(P3.x[wi] + fx * 2094, P3.lakeY - 0.5, P3.z[wi] + fz * 2094);
  w3.scene.add(lake);
  w3.lake = lake;

  // Hazy mountains all around, far away. Behind the start (north) they're higher and snowy: the Hermon range.
  const M = new MeshBuilder();
  const ringAt = (k, count, radius) => {
    const an = k / count * Math.PI * 2;
    return [Math.sin(an) * radius, -Math.cos(an) * radius + midZ, an];
  };
  for (const [radius, tall, tint] of [[26000, 1, rgb3("#8fa7bd")], [17000, 0.55, rgb3("#7f9a8f")]]) {
    const count = 90;
    const height = (k) => {
      const [, , an] = ringAt(k, count, radius);
      const north = Math.max(0, -Math.cos(an + Math.PI)); // 1 = straight behind the start
      return (500 + (noise2(k * 0.35, radius) + 1) * 800 + north * 2600) * tall;
    };
    for (let k = 0; k < count; k++) {
      const a = ringAt(k, count, radius), b = ringAt(k + 1, count, radius);
      const ha = height(k), hb = height((k + 1) % count), y0 = P3.lakeY - 30;
      const peak = (h) => (h > 2300 * tall ? mix3(tint, COL.snow, 0.8) : shade3(tint, 1.06));
      M.vert(a[0], y0, a[1], tint); M.vert(b[0], y0, b[1], tint); M.vert(b[0], y0 + hb, b[1], peak(hb));
      M.vert(a[0], y0, a[1], tint); M.vert(b[0], y0 + hb, b[1], peak(hb)); M.vert(a[0], y0 + ha, a[1], peak(ha));
    }
  }
  w3.scene.add(new THREE.Mesh(M.geometry(), farPaint({ vertexColors: true, side: THREE.DoubleSide })));
}

// ---------- The mountain around the path, in square chunks ----------

const CHUNK = 200, CELL = 5, GRID = CHUNK / CELL + 1;
const LANDC = {
  grass: rgb3("#93a85c"), grass2: rgb3("#7f9a4c"), dry: rgb3("#a9a765"),
  rock: rgb3("#857a68"), rock2: rgb3("#5a554f"), snow: rgb3("#fbfcfe"), snow2: rgb3("#dbe6f3"), sand: rgb3("#eadaa8"),
};
// The color of the ground: snow up high, grass lower down, bare rock where it's steep, sand at the beach.
function landColor(px, pz, snow, sand, steep, lift) {
  const n = noise2(px * 0.03, pz * 0.03);
  let c = mix3(LANDC.grass, n > 0 ? LANDC.grass2 : LANDC.dry, Math.abs(n) * 0.9);
  const rocky = smooth3(0.55, 1.05, steep);
  c = mix3(c, mix3(LANDC.rock, LANDC.rock2, (n + 1) / 2), rocky);
  // Snow: all over at the top of the mountain, and lower down it hangs on up on the walls.
  const snowy = smooth3(0.35, 0.65, snow * 1.25 + lift / 300 + n * 0.12 - rocky * 0.45);
  c = mix3(c, mix3(LANDC.snow, LANDC.snow2, (n + 1) / 2), snowy);
  return mix3(c, LANDC.sand, sand);
}

const LAND_TREES = ["oak", "bush", "rock", "oak", "olive", "almond", "bush", "rock"];

function buildLandChunk(cx, cz) {
  const x0 = cx * CHUNK, z0 = cz * CHUNK;
  // Which points of the path are anywhere near this chunk?
  const list = pathPointsIn(Math.floor(x0 / NEAR_CELL), Math.floor(z0 / NEAR_CELL), Math.floor((x0 + CHUNK) / NEAR_CELL), Math.floor((z0 + CHUNK) / NEAR_CELL));
  let near = Infinity;
  for (const i of list) near = Math.min(near, Math.hypot(P3.x[i] - x0 - CHUNK / 2, P3.z[i] - z0 - CHUNK / 2));
  if (near > LAND_REACH + CHUNK * 0.75) return null; // too far from the path: nothing to build

  const count = GRID * GRID;
  const height = new Float32Array(count), sunk = new Float32Array(count), away = new Float32Array(count);
  const snow = new Float32Array(count), sand = new Float32Array(count), lift = new Float32Array(count);
  const nearest = new Int32Array(count); // (the path point closest to each spot: that tells us if it is in the woods)
  for (let gz = 0; gz < GRID; gz++) for (let gx = 0; gx < GRID; gx++) {
    const k = gz * GRID + gx;
    const L = landAt(x0 + gx * CELL, z0 + gz * CELL, list);
    nearest[k] = L.n;
    height[k] = L.h; away[k] = L.t; snow[k] = L.snow; sand[k] = L.sand; lift[k] = L.h - L.base;
    // Right under the path the ground is pushed down a little, so the path strip sits on top of it.
    sunk[k] = L.h - sinkUnderPath(L);
  }
  const positions = new Float32Array(count * 3), colors = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3), uvs = new Float32Array(count * 2); // (soft light + the snow picture)
  const steepness = new Float32Array(count);
  // The height at a corner of the net, even one just OUTSIDE this chunk (its neighbor's first row).
  // (The slope at the chunk's edge must be worked out exactly as the next chunk works it out, or
  // the light jumps there and a straight "seam" shows on the mountain: Daniel 2026-12-13.)
  const outside = new Map();
  const heightAt = (gx, gz) => {
    if (gx >= 0 && gx < GRID && gz >= 0 && gz < GRID) return height[gz * GRID + gx];
    const key = gx * 1000 + gz;
    if (!outside.has(key)) outside.set(key, landAt(x0 + gx * CELL, z0 + gz * CELL, list).h);
    return outside.get(key);
  };
  for (let gz = 0; gz < GRID; gz++) for (let gx = 0; gx < GRID; gx++) {
    const k = gz * GRID + gx;
    const hx = heightAt(gx + 1, gz) - heightAt(gx - 1, gz);
    const hz = heightAt(gx, gz + 1) - heightAt(gx, gz - 1);
    const steep = Math.hypot(hx, hz) / (CELL * 2);
    steepness[k] = steep;
    // Which way the ground faces here (for the light), from the slope.
    const sx = hx / (CELL * 2), sz = hz / (CELL * 2);
    const nl = Math.hypot(sx, 1, sz);
    normals[k * 3] = -sx / nl; normals[k * 3 + 1] = 1 / nl; normals[k * 3 + 2] = -sz / nl;
    uvs[k * 2] = gx * CELL / SNOW_TILE; uvs[k * 2 + 1] = gz * CELL / SNOW_TILE;
    const c = landColor(x0 + gx * CELL, z0 + gz * CELL, snow[k], sand[k], steep, lift[k]);
    positions[k * 3] = gx * CELL; positions[k * 3 + 1] = sunk[k]; positions[k * 3 + 2] = gz * CELL;
    colors[k * 3] = c[0]; colors[k * 3 + 1] = c[1]; colors[k * 3 + 2] = c[2];
  }
  const index = [];
  for (let gz = 0; gz < GRID - 1; gz++) for (let gx = 0; gx < GRID - 1; gx++) {
    const a = gz * GRID + gx, b = a + 1, c = a + GRID, d = c + 1;
    if (Math.min(away[a], away[b], away[c], away[d]) > LAND_REACH) continue; // past the edge of the mountain
    index.push(a, c, b, b, c, d);
  }
  if (index.length === 0) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(index);
  const group = new THREE.Group();
  group.position.set(x0, 0, z0);
  group.add(new THREE.Mesh(geo, world3d.groundPaint));

  // Trees, bushes and rocks scattered over the mountainside (just to look at: you can't reach them).
  // (In the deep woods: many more of them, nearly all GIANT trees.)
  const B = new MeshBuilder();
  const deepWoods = P3.woods[nearest[Math.floor(GRID / 2) * GRID + Math.floor(GRID / 2)]] === 1;
  const trees = []; // where each one stands on the map (a sled that is off the path can run into them)
  for (let k = 0; k < (deepWoods ? 70 : 44); k++) {
    const gx = 1 + rand2(cx * 131 + k, cz * 71) * (GRID - 3), gz = 1 + rand2(cx * 17, cz * 191 + k) * (GRID - 3);
    const cell = Math.floor(gz) * GRID + Math.floor(gx);
    const t = away[cell];
    if (t < 16 || t > LAND_REACH - 15 || steepness[cell] > 0.8 || sand[cell] > 0.3) continue;
    const woods = P3.woods[nearest[cell]] === 1;
    if (t > 110 && !woods && rand2(k, cx + cz * 7) < 0.45) continue; // thinner far from the path
    const fx = gx - Math.floor(gx), fz = gz - Math.floor(gz);
    const y = (height[cell] * (1 - fx) + height[cell + 1] * fx) * (1 - fz) + (height[cell + GRID] * (1 - fx) + height[cell + GRID + 1] * fx) * fz;
    const pick = Math.floor(rand2(k * 3, cx * 5 + cz) * LAND_TREES.length);
    let type = LAND_TREES[pick];
    const snowy = snow[cell] * 1.25 + lift[cell] / 300 > 0.5;
    if (woods) type = pick === 7 ? "rockSnow" : pick === 6 ? "bushSnow" : "giantPine";
    else if (snowy) type = type === "oak" || type === "olive" || type === "almond" ? "oakSnow" : type + "Snow";
    else if (snow[cell] > 0.1 && (type === "olive" || type === "almond")) type = "oak"; // (olives and almonds grow lower down)
    if (trailAt(x0 + gx * CELL, z0 + gz * CELL, 5)) continue; // (nothing grows on a secret trail)
    const big = type === "giantPine" ? 0.75 + rand2(cz + k, cx) * 0.4 : 0.8 + rand2(cz + k, cx) * 0.7;
    const size = SPRITE_SIZES[type];
    trees.push({ x: x0 + gx * CELL, z: z0 + gz * CELL, r: size.hit / 2 * U3 * big, tall: size.h * big, soft: Boolean(size.soft), rock: Boolean(size.rock), seg: -1, offset: 0 });
    B.place(gx * CELL, y - 0.3, gz * CELL, rand2(k, cx * 3 + cz * 11) * 6.3, big);
    MODELS[type](B, k + cx * 7 + cz * 13);
  }
  // BOULDERS: a few huge pale rocks, well away from the path (and never on a secret trail).
  // A sled that runs into one has to answer a question to get going again (race-game.js).
  for (let k = 0; k < RACE.boulders * 3; k++) {
    if (rand2(cx * 53 + k, cz * 29 - k) > 0.34) continue; // (about RACE.boulders of them in each square)
    const gx = 2 + rand2(cx * 97 + k, cz * 37) * (GRID - 5), gz = 2 + rand2(cx * 23, cz * 151 + k) * (GRID - 5);
    const cell = Math.floor(gz) * GRID + Math.floor(gx);
    const t = away[cell];
    if (t < 26 || t > 150 || steepness[cell] > 0.7 || sand[cell] > 0.1) continue;
    const bx = x0 + gx * CELL, bz = z0 + gz * CELL;
    if (trailAt(bx, bz, 16)) continue;
    const fx = gx - Math.floor(gx), fz = gz - Math.floor(gz);
    const y = (height[cell] * (1 - fx) + height[cell + 1] * fx) * (1 - fz) + (height[cell + GRID] * (1 - fx) + height[cell + GRID + 1] * fx) * fz;
    const big = RACE.boulderSize[0] + rand2(cz * 3 + k, cx * 7) * (RACE.boulderSize[1] - RACE.boulderSize[0]);
    const size = SPRITE_SIZES.rock;
    trees.push({ x: bx, z: bz, r: size.hit / 2 * U3 * big, tall: size.h * big * 1.3, soft: false, rock: true, boulder: true, id: cx + "," + cz + "," + k, seg: -1, offset: 0 });
    B.place(gx * CELL, y - 0.4, gz * CELL, rand2(k, cx * 5 + cz * 3) * 6.3, big);
    MODELS.boulder(B, k + cx * 11 + cz * 17, snow[cell] * 1.25 + lift[cell] / 300 > 0.5);
  }
  if (B.p.length) group.add(new THREE.Mesh(B.geometry(), world3d.paint));
  group.userData.trees = trees;
  return group;
}

// The scenery trees and rocks near a spot on the map: calls visit(thing) for each one
// (the same kind of thing as solidsNear in race-track.js gives). Only the parts of the
// mountain that are built right now have any.
function landTreesNear(x, z, visit) {
  for (let cx = Math.floor((x - 30) / CHUNK); cx <= Math.floor((x + 30) / CHUNK); cx++) {
    for (let cz = Math.floor((z - 30) / CHUNK); cz <= Math.floor((z + 30) / CHUNK); cz++) {
      const group = world3d.landChunks && world3d.landChunks.get(cx + "," + cz);
      if (!group) continue;
      for (const tree of group.userData.trees || []) if (Math.abs(tree.x - x) < 30 && Math.abs(tree.z - z) < 30) visit(tree);
    }
  }
}

// ---------- The secret trails: a faint track across the mountainside ----------
// Each trail (TRACK.trails, race-track.js) is drawn as a narrow ribbon lying on the ground:
// packed snow (or bare earth lower down) in the middle, fading into the ground at its edges.
function makeTrails() {
  const T = {};
  for (const t of TRACK.trails) {
    const B = new MeshBuilder();
    const across = [-1, -0.45, 0.45, 1];
    const row = (i) => {
      const a = Math.max(0, i - 1), b = Math.min(t.count - 1, i + 1), d = Math.hypot(t.x[b] - t.x[a], t.z[b] - t.z[a]) || 1;
      const nx = -(t.z[b] - t.z[a]) / d, nz = (t.x[b] - t.x[a]) / d;
      const narrow = smooth3(0, 10, Math.min(i, t.count - 1 - i) * t.step) * 0.6 + 0.4; // (it starts and ends in a point)
      return across.map((k) => { const x = t.x[i] + nx * k * t.half * narrow, z = t.z[i] + nz * k * t.half * narrow; return [x, worldHeight(x, z) + 0.32, z]; });
    };
    let last = row(0);
    for (let i = 1; i < t.count; i++) {
      const next = row(i);
      worldToTrack(t.x[i], t.z[i], T);
      const snow = P3.snow[T.index], land = landColor(t.x[i], t.z[i], snow, 0, 0, 0);
      const packed = snow > 0.3 ? rgb3(i % 4 < 2 ? "#d3e0ef" : "#c9d8ea") : rgb3(i % 4 < 2 ? "#b7a37a" : "#ad9a72");
      for (let k = 0; k < 3; k++) B.quad(last[k], last[k + 1], next[k + 1], next[k], mix3(land, packed, k === 1 ? 0.8 : 0.3));
      last = next;
    }
    const mesh = new THREE.Mesh(B.groundGeometry(0, 0), world3d.groundPaint);
    world3d.scene.add(mesh);
  }
}

// Build the chunks near the camera (a few per frame, nearest first), and throw away the far ones.
function updateLand(camX, camZ, reach, hurry) {
  const w3 = world3d;
  const cx0 = Math.floor(camX / CHUNK), cz0 = Math.floor(camZ / CHUNK), span = Math.ceil(reach / CHUNK);
  const wanted = [];
  for (let dz = -span; dz <= span; dz++) for (let dx = -span; dx <= span; dx++) {
    const far = Math.hypot(dx, dz) * CHUNK;
    if (far > reach + CHUNK) continue;
    const key = (cx0 + dx) + "," + (cz0 + dz);
    if (!w3.landChunks.has(key)) wanted.push([far, cx0 + dx, cz0 + dz, key]);
  }
  wanted.sort((a, b) => a[0] - b[0]);
  let built = 0;
  for (const [far, cx, cz, key] of wanted) {
    if (built >= (hurry ? 400 : 2) && far > 250) break;
    const group = buildLandChunk(cx, cz);
    w3.landChunks.set(key, group);
    if (group) { w3.scene.add(group); built++; }
  }
  for (const [key, group] of w3.landChunks) {
    const [cx, cz] = key.split(",").map(Number);
    if (Math.hypot((cx + 0.5) * CHUNK - camX, (cz + 0.5) * CHUNK - camZ) > reach + CHUNK * 3) {
      if (group) disposeGroup(group);
      w3.landChunks.delete(key);
    }
  }
}

function disposeGroup(group) {
  world3d.scene.remove(group);
  group.traverse((o) => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); }); // (shared shapes stay: the wizard's birds)
}

// ---------- The path itself (with the things standing on it), in pieces of 40 segments ----------

const PATH_PIECE = 40;
const PATHC = {
  path: rgb3("#eaf1f9"), pathDark: rgb3("#dce7f3"), groove: rgb3("#b3c6dc"), bank: rgb3("#ffffff"),
  sandPath: rgb3("#d9c48b"), sandPathDark: rgb3("#d1bb80"), lane: rgb3("#9fb6d0"),
};

function buildPathPiece(piece) {
  const first = piece * PATH_PIECE, last = Math.min(first + PATH_PIECE, P3.waterIndex + 2, P3.N);
  if (first >= last) return null;
  const ox = P3.x[first], oz = P3.z[first];
  const group = new THREE.Group();
  group.position.set(ox, 0, oz);
  const B = new MeshBuilder();
  // A spot on the strip: point n of the path, `lat` units sideways.
  const at = (n, lat, lift) => [P3.x[n] - ox + P3.cos[n] * lat, stripHeight(n, lat) + (lift || 0), P3.z[n] - oz + P3.sin[n] * lat];
  // A band of ground from point n to n + 1. Wide bands are cut into columns, so they can
  // follow the rolling snow. `snowfield` (0 … 1) blends the color into natural, patchy snow.
  const strip = (n, a0, a1, b0, b1, col, snowfield, fine) => {
    const cols = Math.max(1, Math.ceil(Math.max(Math.abs(a1 - a0), Math.abs(b1 - b0)) / (fine ? 3 : 9)));
    for (let k = 0; k < cols; k++) {
      const t0 = k / cols, t1 = (k + 1) / cols;
      const A0 = at(n, a0 + (a1 - a0) * t0), A1 = at(n, a0 + (a1 - a0) * t1), B1 = at(n + 1, b0 + (b1 - b0) * t1), B0 = at(n + 1, b0 + (b1 - b0) * t0);
      let color = col;
      if (snowfield) color = mix3(col, mix3(LANDC.snow, LANDC.snow2, 0.5 + 0.5 * noise2((A0[0] + ox) * 0.05, (A0[2] + oz) * 0.05)), snowfield);
      B.quad(A0, A1, B1, B0, color);
    }
  };

  for (let n = first; n < last; n++) {
    const seg = TRACK.segments[n];
    const ha = P3.half[n], hb = P3.half[n + 1];
    const mid = P3.x[n], midZ = P3.z[n];
    // The ground beside the path, and a skirt going down into the mountain so there's never a gap.
    // (Not on the bridge: there is only air beside it.)
    for (const s of seg.bridge ? [] : [-1, 1]) {
      const ground = landColor(mid + P3.cos[n] * s * (ha + 14), midZ + P3.sin[n] * s * (ha + 14), P3.snow[n], P3.sand[n], 0, 0);
      // (How wide the strip is here, and the little bank along the edge: less where another stretch of path is close.)
      const sa = s > 0 ? P3.shR[n] : P3.shL[n], sb = s > 0 ? P3.shR[n + 1] : P3.shL[n + 1];
      const ba = Math.min(3, sa * 0.5), bb = Math.min(3, sb * 0.5);
      strip(n, s * (ha + ba), s * (ha + sa), s * (hb + bb), s * (hb + sb), ground);
      if (sa > SHOULDER3 - 1 && sb > SHOULDER3 - 1) {
        // (The skirt. Not where two stretches of path share the ground between them: there the two strips meet.)
        const a = at(n, s * (ha + sa)), b = at(n + 1, s * (hb + sb));
        const a2 = at(n, s * (ha + sa + 8)), b2 = at(n + 1, s * (hb + sb + 8));
        a2[1] -= 4.5; b2[1] -= 4.5;
        B.quad(a, a2, b2, b, ground);
      }
      // The little bank along the path's edge.
      const bank = mix3(mix3(shade3(ground, 0.9), PATHC.bank, P3.snow[n] * 0.9 + 0.1), LANDC.sand, P3.sand[n]);
      strip(n, s * ha, s * (ha + ba), s * hb, s * (hb + bb), bank);
    }
    // The path: light and dark stripes (so you feel the speed), with thin lines on it.
    const base = mix3(seg.dark ? PATHC.pathDark : PATHC.path, seg.dark ? PATHC.sandPathDark : PATHC.sandPath, P3.sand[n]);
    const lines = []; // [where at the near end, where at the far end, half its width, color], in road widths
    if (seg.line) {
      // The start and finish lines: black and white squares.
      const squares = Math.max(14, Math.round(14 * ha / (1.2 * RW3) / 2) * 2); // (more squares where the path is wide)
      for (let row = 0; row < 2; row++) for (let c = 0; c < squares; c++) {
        const l = c / squares * 2 - 1, r = (c + 1) / squares * 2 - 1;
        const p = (lat, f) => { const A = at(n, lat * ha), Bp = at(n + 1, lat * hb); return [A[0] + (Bp[0] - A[0]) * f, A[1] + (Bp[1] - A[1]) * f, A[2] + (Bp[2] - A[2]) * f]; };
        B.quad(p(l, row / 2), p(r, row / 2), p(r, (row + 1) / 2), p(l, (row + 1) / 2), (c + row) % 2 === 0 ? [0.07, 0.09, 0.15] : [1, 1, 1]);
      }
      continue;
    }
    // (A big snowfield has no stripes or lines: it's just open snow.)
    const snowfield = smooth3(2.2, 3.2, seg.width) * (1 - P3.sand[n]);
    if (seg.island > 0.02 || seg.island2 > 0.02) {
      // Where the path splits: the island in the middle (rocky ground, cut finely so it can be a rounded bank).
      lines.push([seg.islandAt, seg.islandAt2, seg.island, landColor(mid, midZ, P3.snow[n], 0, 0.8, 0), seg.island2, true]);
    } else if (seg.width > 2.4) {
      // nothing drawn on it
    } else if (seg.width > RACE.gateWidth * 0.8) {
      if (!seg.dark) for (let lane = 1; lane < RACE.lanes; lane++) { const t = lane / RACE.lanes * 2 - 1; lines.push([t * seg.width, t * seg.width2, 0.035, PATHC.lane]); }
    } else if (seg.sand < 0.5) {
      // Grooves from sleds that went down before you.
      for (const k of [-0.5, -0.36, 0.3, 0.44]) {
        lines.push([k * Math.min(seg.width, 1.2) + 0.1 * Math.sin(n * 0.045 + k * 4), k * Math.min(seg.width2, 1.2) + 0.1 * Math.sin((n + 1) * 0.045 + k * 4), 0.016, mix3(base, PATHC.groove, 0.8)]);
      }
    }
    lines.sort((a, b) => a[0] - b[0]);
    let fromA = -ha, fromB = -hb;
    for (const [la, lb, wide, col, wideFar, fine] of lines) {
      const wideB = wideFar === undefined ? wide : wideFar; // (the island gets wider and narrower along the way)
      const a0 = (la - wide) * RW3, a1 = (la + wide) * RW3, b0 = (lb - wideB) * RW3, b1 = (lb + wideB) * RW3;
      strip(n, fromA, a0, fromB, b0, base, snowfield);
      strip(n, a0, a1, b0, b1, col, 0, fine);
      fromA = a1; fromB = b1;
    }
    strip(n, fromA, ha, fromB, hb, base, snowfield);
  }
  group.add(new THREE.Mesh(B.groundGeometry(ox, oz), world3d.groundPaint));

  // The snow ramps that start on this piece (and the wooden one into the lake).
  const R = new MeshBuilder();
  for (const ramp of TRACK.ramps) {
    if (Math.floor(ramp.index / PATH_PIECE) === piece) buildRamp(R, ramp, ox, oz);
  }
  if (R.p.length) group.add(new THREE.Mesh(R.geometry(), world3d.paint));

  // The bridge and the tunnel (where the path crosses over itself).
  const W = new MeshBuilder();
  for (let n = first; n < Math.min(last, P3.N); n++) {
    if (TRACK.segments[n].bridge) buildBridgePiece(W, n, ox, oz);
  }
  if (W.p.length) group.add(new THREE.Mesh(W.geometry(), world3d.paint));

  // The trees, bushes, rocks, poles… standing on this piece, and a soft shadow under each.

  const T = new MeshBuilder(), S = new MeshBuilder();
  const things = [];
  for (let n = first; n < Math.min(last, P3.N); n++) {
    const slope = (P3.y[Math.min(P3.N, n + 1)] - P3.y[n]) / SEG3;
    TRACK.segments[n].sprites.forEach((sprite, k) => {
      if (!MODELS[sprite.type] || sprite.type === "sign") return;
      const lat = sprite.offset * RW3;
      const x = P3.x[n] - ox + P3.cos[n] * lat, z = P3.z[n] - oz + P3.sin[n] * lat, y = stripHeight(n, lat);
      const solid = SPRITE_SIZES[sprite.type].solid;
      const seed = n * 7 + k * 13;
      const start = T.p.length / 3;
      // (Cabins and snowmen face the path; trees are turned any which way.)
      const turn = sprite.type === "cabin" || sprite.type === "snowman" || sprite.type === "pole" ? -P3.heading[n] : rand2(seed, 5) * 6.3;
      T.place(x, y - 0.15, z, turn, solid && sprite.type !== "cabin" ? 0.92 + rand2(seed, 9) * 0.2 : 1);
      MODELS[sprite.type](T, seed);
      if (solid) {
        things.push({ seg: n, offset: sprite.offset, start, count: T.p.length / 3 - start, y });
        // The shadow: a flat disc on the ground, a bit to the left (the sun is on the right).
        const r = SPRITE_SIZES[sprite.type].w * U3 * 0.5;
        const c = P3.cos[n], s = P3.sin[n];
        const ring = (j) => {
          const an = j / 10 * Math.PI * 2, sx = Math.cos(an) * r - r * 0.25, sz = Math.sin(an) * r * 0.8;
          return [x + c * sx + s * sz, stripHeight(n, lat + sx) + 0.12 + sz * slope, z + s * sx - c * sz];
        };
        for (let j = 0; j < 10; j++) S.tri([x - c * r * 0.25, y + 0.12, z - s * r * 0.25], ring(j), ring(j + 1), [0, 0, 0]);
      }
    });
  }
  let treeMesh = null;
  if (T.p.length) {
    treeMesh = new THREE.Mesh(T.geometry(), world3d.paint);
    group.add(treeMesh);
    group.add(new THREE.Mesh(S.geometry(), world3d.shadowPaint));
  }
  group.userData = { things, treeMesh, still: treeMesh ? treeMesh.geometry.attributes.position.array.slice() : null };
  return group;
}

// ----- The bridge and the tunnel -----
const STONE = rgb3("#8d8478"), STONE_DARK = rgb3("#6b645b"), STONE_LIGHT = rgb3("#b9b1a4");

// One segment of the BRIDGE: a low stone wall along each side (with snow on top), the
// underside of the deck, and here and there a tall stone leg standing on the ground below.
function buildBridgePiece(B, n, ox, oz) {
  const c = TRACK.segments[n].crossing; // (which bridge this is: there is one for every loop)
  const spot = (i, lat, dy) => [P3.x[i] - ox + P3.cos[i] * lat, P3.y[i] + dy, P3.z[i] - oz + P3.sin[i] * lat];
  const ha = P3.half[n], hb = P3.half[n + 1], thick = 1.4, rail = 3.4, deep = 3;
  const stone = n % 2 ? STONE : STONE_LIGHT;
  for (const s of [-1, 1]) {
    B.quad(spot(n, s * ha, 0), spot(n + 1, s * hb, 0), spot(n + 1, s * hb, rail), spot(n, s * ha, rail), stone);                                 // the wall's inside
    B.quad(spot(n, s * ha, rail), spot(n + 1, s * hb, rail), spot(n + 1, s * (hb + thick), rail), spot(n, s * (ha + thick), rail), COL.snow);  // snow on top of it
    B.quad(spot(n, s * (ha + thick), rail), spot(n + 1, s * (hb + thick), rail), spot(n + 1, s * (hb + thick), -deep), spot(n, s * (ha + thick), -deep), STONE_DARK); // its outside, down past the deck
  }
  B.quad(spot(n, -ha - thick, -deep), spot(n + 1, -hb - thick, -deep), spot(n + 1, hb + thick, -deep), spot(n, ha + thick, -deep), STONE_DARK);  // the underside
  // The legs: one on each side of the path below, and one at each end of the bridge.
  if (Math.abs(n - c.upper) === 19 || n === c.bridge[0] || n === c.bridge[1]) {
    const ground = landAt(P3.x[n], P3.z[n]).h - 3, top = P3.y[n] - deep;
    if (top > ground) {
      B.place(P3.x[n] - ox, 0, P3.z[n] - oz, -P3.heading[n], 1);
      B.box(0, (ground + top) / 2, 0, (ha + thick) * 2, top - ground, 6, STONE);
      B.place(0, 0, 0, 0, 1);
    }
  }
}

// A spot on the path strip BETWEEN the path's points (f = 12.5 is halfway from point 12 to 13),
// `lat` units sideways, lifted by `lift`. ox, oz = where the piece being built is in the world.
function stripSpot(f, lat, ox, oz, lift) {
  const n = Math.max(0, Math.min(P3.N - 1, Math.floor(f))), t = f - n;
  const c = P3.cos[n] + (P3.cos[n + 1] - P3.cos[n]) * t, s = P3.sin[n] + (P3.sin[n + 1] - P3.sin[n]) * t;
  return [
    P3.x[n] + (P3.x[n + 1] - P3.x[n]) * t - ox + c * lat,
    stripHeight(n, lat) * (1 - t) + stripHeight(n + 1, lat) * t + lift,
    P3.z[n] + (P3.z[n + 1] - P3.z[n]) * t - oz + s * lat,
  ];
}

// A jump: a wedge standing on the path. It starts flat, gets steeper, and ends in a drop
// (the same shape as rampHeightAt in race-track.js, which is what the sleds really ride on).
// Snow ramps have blue and white bands and an orange edge with two marker posts, so you can
// see them coming. The one at the lake is a wooden pier.
function buildRamp(B, ramp, ox, oz) {
  const pier = ramp.kind === "pier";
  const steps = ramp.length * 2, cols = Math.max(2, Math.ceil(ramp.half * 2 * RW3 / 6));
  const lat0 = (ramp.offset - ramp.half) * RW3, lat1 = (ramp.offset + ramp.half) * RW3;
  const high = (i) => ramp.height * U3 * Math.pow(i / steps, 1.6);
  const spot = (i, k, top) => stripSpot(ramp.index + i / 2, lat0 + (lat1 - lat0) * k / cols, ox, oz, top ? high(i) + 0.08 : -0.4);
  const white = rgb3("#ffffff"), blue = rgb3("#a9d2f3"), orange = rgb3("#f97316"), side = rgb3("#c9dcef");
  const plankA = rgb3("#b98a55"), plankB = rgb3("#9f6f42"), woodSide = rgb3("#6b4423");
  for (let i = 0; i < steps; i++) {
    for (let k = 0; k < cols; k++) {
      let col;
      if (pier) col = i % 2 ? plankA : plankB;
      else if (i >= steps - 3) col = (i + k) % 2 ? orange : white; // the edge you fly off: orange and white squares
      else col = i % 4 < 2 ? white : blue;
      B.quad(spot(i, k, true), spot(i, k + 1, true), spot(i + 1, k + 1, true), spot(i + 1, k, true), col);
    }
    for (const k of [0, cols]) B.quad(spot(i, k, false), spot(i + 1, k, false), spot(i + 1, k, true), spot(i, k, true), pier ? woodSide : side);
  }
  for (let k = 0; k < cols; k++) B.quad(spot(steps, k, false), spot(steps, k + 1, false), spot(steps, k + 1, true), spot(steps, k, true), pier ? woodSide : shade3(side, 0.9));
  // Marker posts at the two corners of the top edge.
  const n = Math.min(P3.N, ramp.index + ramp.length);
  for (const k of [0, cols]) {
    const p = spot(steps, k, true);
    B.place(p[0], p[1], p[2], -P3.heading[n], 1);
    B.box(0, 2.0, 0, 0.4, 4.0, 0.4, pier ? woodSide : COL.dark);
    B.box(0, 4.6, 0, 0.7, 1.2, 0.7, pier ? rgb3("#0e7490") : COL.orange);
  }
  B.place(0, 0, 0, 0, 1);
}

function updatePath(index, ahead, x, z) {
  const w3 = world3d;
  // The pieces of path to draw: the one I am on and everything ahead of it as far as I can see…
  const from = Math.floor(Math.max(0, index - 50) / PATH_PIECE), to = Math.floor(Math.min(P3.N - 1, index + ahead) / PATH_PIECE);
  const wanted = new Set();
  for (let piece = from; piece <= to; piece++) wanted.add(piece);
  // …AND every other piece that passes close by, however far along the path it is: the
  // stretch above or below me on a zigzag, the one I just left behind a hairpin, a bridge overhead.
  const close = RACE.nearView * RACE.nearView;
  for (const i of pathPointsNear(x, z)) {
    const dx = P3.x[i] - x, dz = P3.z[i] - z;
    if (dx * dx + dz * dz < close) wanted.add(Math.floor(i / PATH_PIECE));
  }
  for (const c of TRACK.crossings) {
    const dx = P3.x[c.upper] - x, dz = P3.z[c.upper] - z;
    if (dx * dx + dz * dz < close * 2.2) for (let n = c.bridge[0] - 30; n <= c.bridge[1] + 30; n += 10) wanted.add(Math.floor(n / PATH_PIECE));
  }
  for (const piece of wanted) {
    if (w3.pathChunks.has(piece)) continue;
    const group = buildPathPiece(piece);
    w3.pathChunks.set(piece, group);
    if (group) w3.scene.add(group);
  }
  for (const [piece, group] of w3.pathChunks) {
    if (wanted.has(piece) || (piece >= from - 1 && piece <= to + 2)) continue;
    if (group) disposeGroup(group);
    w3.pathChunks.delete(piece);
  }
}

// ---------- Gates, banners and the Kinneret sign (things with writing on them) ----------

// A flat board showing a picture we paint ourselves (see-through where nothing is painted).
function pictureBoard(width, height, pxWide, pxTall, paint) {
  const c = document.createElement("canvas");
  c.width = pxWide; c.height = pxTall;
  const g = c.getContext("2d");
  paint(g, pxWide, pxTall);
  const picture = new THREE.CanvasTexture(c);
  picture.generateMipmaps = false;
  picture.minFilter = THREE.LinearFilter;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: picture, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }));
  board.userData = { g, picture, pxWide, pxTall };
  return board;
}

// Stand something across the path at point n, facing the sleds coming down.
function standAcross(group, n) {
  group.position.set(P3.x[n], P3.y[n], P3.z[n]);
  group.rotation.y = -P3.heading[n];
  world3d.scene.add(group);
}

// How tall a gate is: the Hebrew answers hang RACE.gateClear above the snow, the beam runs along
// their top edge, and the English sign stands on the beam. (Settings in rules.js.)
const GATE_TALL = RACE.gateClear + RACE.gateAnswerTall + 1.6; // the top of the beam

// The picture on a gate: the English word on a white sign on top, a Hebrew answer over each lane.
// (A gate nobody has a question on yet shows "🎁 ?": a right answer gives a gift.
// An answer I already tried and got wrong is grayed out, with a ✗, but its words stay so I can see why.)
function paintGate(g, W, H, info) {
  g.clearRect(0, 0, W, H);
  // (The picture is split like the real board: the sign on top, the answers underneath.)
  const split = H * RACE.gateSignTall / (RACE.gateSignTall + RACE.gateAnswerTall);
  const signH = split - 6, signW = W * 0.44;
  roundedBox(g, (W - signW) / 2, 4, signW, signH - 8, signH * 0.2, "#ffffff", "#1e3a8a", 8);
  drawTextInBox(g, info ? info.english : "🎁 ?", W / 2, signH / 2, signW, signH - 8, 200, "#1e3a8a", PROMPT_RTL);
  const top = split, panelH = H - split - 4, laneW = W / 3;
  for (let lane = 0; lane < 3; lane++) {
    const tried = info && info.wrong && info.wrong[lane];
    roundedBox(g, lane * laneW + 16, top, laneW - 32, panelH, panelH * 0.12, tried ? "#64748b" : LANE_COLORS[lane], "#ffffff", 6);
    drawTextInBox(g, tried ? "✗ " + info.choices[lane] : info ? info.choices[lane] : "?", lane * laneW + laneW / 2, top + panelH / 2, laneW - 40, panelH, 200, tried ? "#cbd5e1" : "#ffffff", ANSWER_RTL); // (a wrong one keeps its words, grayed out: Daniel 2026-12-10)
  }
}

function makeGates() {
  const w3 = world3d;
  w3.gates = [];
  const steel = rgb3("#334155");
  for (const gate of TRACK.gates) {
    // (Every gate spans the whole path.)
    const half = gate.half * RW3, mid = gate.center * RW3;
    const group = new THREE.Group();
    const B = new MeshBuilder();
    for (const t of [-1, -1 / 3, 1 / 3, 1]) B.box(mid + t * half, GATE_TALL / 2, 0, 0.9, GATE_TALL, 0.9, steel);
    B.box(mid, GATE_TALL - 0.8, 0, half * 2 + 0.9, 1.6, 1.1, steel);
    group.add(new THREE.Mesh(B.geometry(), w3.paint));
    // The board: the lane answers hang under the beam, the English sign stands on top of it.
    const boardTall = RACE.gateAnswerTall + RACE.gateSignTall;
    const board = pictureBoard(half * 2, boardTall, 1400, Math.round(296 * boardTall / 14.4), (g, W, H) => paintGate(g, W, H, null));
    board.position.set(mid, RACE.gateClear + boardTall / 2, 0.7);
    group.add(board);
    standAcross(group, gate.index);
    w3.gates.push({ number: gate.number, index: gate.index, group, board, shown: "" });
  }
}

function makeSigns() {
  const w3 = world3d;
  w3.signs = [];
  // The banners over the start and the finish.
  TRACK.segments.forEach((seg, n) => {
    if (!seg.line) return;
    const half = Math.min(seg.width, 1.3) * RW3 * 1.1, tall = 20; // (on the big snowfield the banner stands in the middle)
    const group = new THREE.Group();
    const B = new MeshBuilder();
    B.box(-half, tall / 2, 0, 0.8, tall, 0.8, rgb3("#475569"));
    B.box(half, tall / 2, 0, 0.8, tall, 0.8, rgb3("#475569"));
    group.add(new THREE.Mesh(B.geometry(), w3.paint));
    const text = seg.line === "start" ? uiDot("MT HERMON RACING", "מֵרוֹץ הַחֶרְמוֹן") : "🏁 " + uiDot("KINNERET", "כִּנֶּרֶת") + " 🏁"; // (uiDot: course.js)
    const board = pictureBoard(half * 2, 4.4, 1200, 100, (g, W, H) => {
      g.fillStyle = seg.line === "start" ? "#1d4ed8" : "#0e7490"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#ffffff"; g.fillRect(0, 6, W, 6); g.fillRect(0, H - 12, W, 6);
      drawTextInBox(g, text, W / 2, H / 2, W, H * 0.8, 400, "#ffffff", COURSE.id === "he");
    });
    board.position.set(0, tall - 2.2, 0);
    group.add(board);
    standAcross(group, n);
    w3.signs.push({ index: n, group });
  });
  TRACK.segments.forEach((seg, n) => {
    for (const sprite of seg.sprites) {
      if (sprite.type !== "sign") continue;
      const group = new THREE.Group();
      const board = pictureBoard(13, 10, 390, 300, (g, W, H) => paintSign(g, W, H));
      board.position.set(sprite.offset * RW3, 5, 0);
      group.add(board);
      standAcross(group, n);
      group.position.y = stripHeight(n, sprite.offset * RW3);
      w3.signs.push({ index: n, group });
    }
  });
}

// ---------- The sled, as a 3D model ----------
// The same sled as before: wooden runners with iron strips, a deck of slats, and a rider in
// a wool coat with a knitted kippah, a tallit-striped scarf, tzitzit, and a little Israeli flag.
// (Built in the old drawing's sizes, where the sled is 100 wide, then shrunk to 6 wide.)

// The flag of the language the player learns (Daniel 2026-12-13): he = Israel, es = Spain (like the
// 🇪🇸 in the course picker), de = Germany.
function makeFlagPicture(course) {
  const c = document.createElement("canvas");
  c.width = 96; c.height = 64;
  const g = c.getContext("2d");
  if (course === "es") {
    g.fillStyle = "#c60b1e"; g.fillRect(0, 0, 96, 64);
    g.fillStyle = "#ffc400"; g.fillRect(0, 16, 96, 32);
    return new THREE.CanvasTexture(c);
  }
  if (course === "de") {
    ["#000000", "#dd0000", "#ffce00"].forEach((color, i) => { g.fillStyle = color; g.fillRect(0, i * 22 - 1, 96, 23); });
    return new THREE.CanvasTexture(c);
  }
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 96, 64);
  g.fillStyle = "#1d4ed8"; g.fillRect(0, 7, 96, 9); g.fillRect(0, 48, 96, 9);
  g.strokeStyle = "#1d4ed8"; g.lineWidth = 3;
  for (const flip of [1, -1]) {
    g.beginPath();
    for (let k = 0; k < 3; k++) {
      const an = -Math.PI / 2 * flip + k * Math.PI * 2 / 3;
      const x = 48 + Math.cos(an) * 12, y = 32 + Math.sin(an) * 12;
      if (k === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath(); g.stroke();
  }
  return new THREE.CanvasTexture(c);
}

// The rider's CLOTHES. look = one of LOOKS in rules.js. "none" = the usual wool coat in the
// sled's color, with a wool scarf. The kippah look adds the tallit-striped scarf and tzitzit.
// Any other look is a whole outfit: its two cloth colors come from LOOKS (cloth, dark), and the
// belt keeps the sled's color, so you can still tell the sleds apart. Returns the colors for
// each part of the rider, and whether the scarf ("wool" or "tallit") and the tzitzit are worn.
function riderOutfit(look, main) {
  const outfit = {
    coat: mix3(main, rgb3("#5b4636"), 0.3), sleeve: mix3(main, rgb3("#2b2118"), 0.5), belt: mix3(main, rgb3("#2b2118"), 0.5),
    hem: mix3(main, rgb3("#2b2118"), 0.5), trousers: rgb3("#374151"), boot: rgb3("#3b2a1c"), mitten: rgb3("#6b4a2e"),
    skin: rgb3("#e8b48f"), hair: rgb3("#3b2414"), scarf: "wool", tzitzit: false,
  };
  const picked = findLook(look);
  if (look === "kippa") return Object.assign(outfit, { scarf: "tallit", tzitzit: true });
  if (!picked || !picked.cloth) return outfit;
  const cloth = rgb3(picked.cloth), dark = rgb3(picked.dark);
  Object.assign(outfit, { coat: cloth, sleeve: dark, hem: dark, belt: main, scarf: false });
  if (look === "tembel") Object.assign(outfit, { coat: dark, sleeve: cloth, hem: dark, trousers: dark, boot: rgb3("#5e3b1c"), mitten: outfit.skin }); // a farmer: denim overalls over a red shirt
  else if (look === "headband") Object.assign(outfit, { trousers: dark, boot: dark, mitten: dark, hair: dark });                   // black from head to toe
  else if (look === "wizard") Object.assign(outfit, { trousers: cloth, boot: rgb3("#3b2a1c"), mitten: outfit.skin });              // a long robe
  else if (look === "bandit") Object.assign(outfit, { trousers: rgb3("#2e2a22"), boot: rgb3("#4a3626"), mitten: dark });           // a rough tunic, wrapped hands
  return outfit;
}

// What goes on the rider's head and shoulders. look = one of LOOKS in rules.js ("none" = a
// knitted wool hat with a pom-pom, in the sled's color). The head is a ball about 12 across at
// (0, 69.5, 46); the face looks toward plus z; the top of the hair is at about y = 84; the
// shoulders are at about y = 52.
function riderLook(B, look, main, white) {
  const gold = rgb3("#f5c518");
  const picked = findLook(look), cloth = picked && picked.cloth ? rgb3(picked.cloth) : main, dark = picked && picked.dark ? rgb3(picked.dark) : main;
  if (look === "kippa") {
    // A knitted kippah: white, with a band in the sled's color round its edge and a pattern of little dots.
    B.ball(0, 82.6, 41, 10, 3.9, 10, white, 6, 14);
    B.pipe([0, 80.8, 41], 10.5, [0, 82.4, 41], 10.1, main, false, 14);
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2;
      B.ball(Math.sin(a) * 6.4, 84.6, 41 + Math.cos(a) * 6.4, 1.2, 0.8, 1.2, main, 4, 6);
    }
  } else if (look === "tembel") {
    // A farmer. A wide straw hat with a red band, a shirt collar, and the buttons of the overalls.
    const straw = rgb3("#e9c46a"), strawDark = rgb3("#c9a24a");
    B.ball(0, 80.2, 43, 21, 1.6, 20, straw, 5, 16);
    B.pipe([0, 80.5, 43], 11.6, [0, 89.5, 42.5], 10.2, straw, false, 14);
    B.ball(0, 89.5, 42.5, 10.2, 2.4, 10.2, strawDark, 5, 14);
    B.pipe([0, 81.2, 43], 11.9, [0, 83.8, 43], 11.5, cloth, false, 14);
    B.pipe([0, 53, 43], 14.6, [0, 57.5, 43.3], 12.6, cloth, false, 14);
    for (const s of [-1, 1]) {
      B.pipe([s * 9, 51, 54], 2.2, [s * 9, 37, 62], 2.2, dark, false, 6); // a strap of the overalls
      B.ball(s * 9, 45.5, 58.6, 1.9, 1.9, 1.2, gold, 5, 8);               // …and its button
    }
  } else if (look === "headband") {
    // A ninja. A black hood over the whole head and a mask over the nose and mouth: only a
    // strip round the eyes shows. A white band round the forehead, with two tails flying behind.
    B.ball(0, 74.6, 43.4, 13.2, 10.2, 13.4, dark, 8, 14);
    B.ball(0, 62.6, 46.6, 12.5, 6.6, 13.7, dark, 6, 14);
    B.pipe([0, 52.5, 43], 14.5, [0, 60, 43.5], 12.8, dark, false, 14);
    B.pipe([0, 74.6, 44.4], 13.9, [0, 77.8, 44], 13.7, white, false, 14);
    B.ball(0, 76, 30.3, 2.4, 2.4, 2.4, white, 5, 8);
    B.quad([-1.5, 77, 30], [1.5, 77, 30], [-3, 71, 14], [-7, 72, 15], white);
    B.quad([-1.5, 75, 30], [1.5, 75, 30], [8, 66, 17], [4, 65, 18], rgb3("#cbd5e1"));
  } else if (look === "wizard") {
    // A wizard. The hat: a round brim and a tall point that leans back, with a gold band and
    // a star. A long white beard, and a wide collar on the robe. (His birds: makeSled.)
    B.ball(0, 80.2, 43, 19, 1.7, 19, dark, 5, 16);
    B.pipe([0, 80.5, 43], 11.2, [0, 98, 39], 5.4, cloth, false, 14);
    B.pipe([0, 98, 39], 5.4, [0, 114, 33], 0.5, cloth, true, 12);
    B.pipe([0, 81, 43], 11.5, [0, 83.4, 42.6], 10.9, gold, false, 14);
    B.ball(0, 91, 49.4, 2.4, 2.4, 1.2, gold, 5, 8);
    B.ball(0, 62.5, 54.5, 8.6, 6, 5, white, 6, 10);
    B.pipe([0, 60, 56.5], 6.4, [0, 44, 59], 0.6, white, true, 8);
    B.pipe([0, 51.5, 42.5], 19, [0, 57, 43], 13.4, dark, false, 14);
  } else if (look === "bandit") {
    // The archer. A cloth hood over the head (its point hangs down behind), the face deep
    // inside it, a scarf pulled up over the nose, and the cape of the hood over the shoulders.
    const scarf = rgb3("#8f3b1e");
    B.ball(0, 72.4, 40.2, 14.6, 14.4, 14, dark, 8, 14);
    B.pipe([0, 80, 49], 13.2, [0, 78.5, 53.5], 11.6, dark, false, 14);   // the rim of the hood, jutting out over the forehead
    B.pipe([0, 83.5, 33], 6.4, [0, 76, 21], 0.6, dark, true, 8);         // its point, hanging down behind
    B.ball(0, 63.4, 47, 12.4, 6.4, 13.6, scarf, 6, 14);
    B.pipe([0, 50, 42.5], 20.5, [0, 57, 43], 15.4, dark, false, 14);     // the cape over the shoulders
    B.pipe([0, 57, 43], 15.4, [0, 61.5, 43.4], 13.2, dark, false, 14);
    B.quad([-12, 55, 30], [12, 55, 30], [9, 40, 22], [-9, 40, 22], dark); // …and down the back
  } else {
    // A knitted wool hat in the sled's color: a folded-up rim and a white pom-pom on top.
    B.ball(0, 76.5, 42.5, 13.5, 11, 13.3, main, 7, 14);
    B.pipe([0, 71.5, 43.2], 13.9, [0, 76, 43], 13.7, mix3(main, white, 0.25), false, 14);
    B.ball(0, 88.5, 41.5, 4.2, 4.2, 4.2, white, 6, 10);
  }
}

// How the rider sits on each ride (in the old drawing's sizes): `lift` = how much higher than
// on a sled, and where the knees, the ankles, the boots, the elbows and the hands go (for the
// right side; the left side is the same, mirrored).
const RIDER_POSE = {
  sled:    { lift: 0,  knee: [14, 34, 78], ankle: [16, 26, 102], boot: [16, 25, 108], elbow: [30, 42, 53], hand: [23, 33.5, 64] },
  tractor: { lift: 16, knee: [17, 31, 70], ankle: [18, 12, 76],  boot: [18, 9, 81],   elbow: [25, 38, 56], hand: [9.5, 36, 69] },
  horse:   { lift: 52, knee: [24, 12, 58], ankle: [25, -10, 55], boot: [25, -12, 59], elbow: [20, 38, 58], hand: [8, 31, 72] },
  tube:    { lift: 0,  knee: [15, 40, 80], ankle: [17, 31, 101], boot: [17, 29, 107], elbow: [33, 38, 40], hand: [37, 28, 50] },
  bobsled: { lift: 0,  knee: [14, 25, 76], ankle: [15, 15, 98], boot: [15, 13, 104], elbow: [29, 42, 52], hand: [24, 38, 63] },
  snowmobile: { lift: 12, knee: [17, 30, 70], ankle: [20, 10, 74], boot: [20, 8, 80], elbow: [27, 40, 62], hand: [21, 40, 79] },
  // STANDING up (Daniel 2026-12-10): knees bent, feet on the skis, a ski pole in each hand.
  skis:    { lift: 20, knee: [11, 12, 58], ankle: [11, -6, 50], boot: [11, -9, 55], elbow: [27, 38, 58], hand: [26, 31, 70] },
  // On a snowboard the rider stands SIDEWAYS (turn), feet apart along the board, arms out for balance.
  // (x, z = where the rider stands, so the turned rider is still in the middle of the board.)
  snowboard: { lift: 20, knee: [16, 12, 52], ankle: [18, -6, 46], boot: [18, -9, 47], elbow: [34, 46, 46], hand: [46, 42, 50], turn: Math.PI / 2, x: 46 * 0.06, z: -60 * 0.06 },
};
// Skis and a snowboard lean over INTO a turn, much more than a sled tips (poseSled). How far: (radians at full steer)
const RIDE_LEAN = { skis: 0.42, snowboard: 0.38 };

// A sled, or (with the tractor mount) a little TRACTOR, or (with the horse mount) a little HORSE.
// Each one comes with its rider in the clothes of their look. look = like "wizard" or "wizard+horse"
// (rules.js: findLook). scene = where to put it (the race's world, or a picture in the shop).
// opts.empty = no rider on it (a vehicle parked on the farm: farm.js).
function makeSled(color, look, scene, opts) {
  const empty = Boolean(opts && opts.empty);
  const w3 = world3d;
  sledPaints();
  const B = new MeshBuilder();
  B.smooth = true;         // round shapes with smooth light (balls and pipes), not carved blocks
  B.flip = true;           // (the old sizes count "forward" as plus; in the 3D world forward is minus z)
  B.place(0, 0, 0, 0, 0.06);
  const main = rgb3(color);
  const dress = look; // (the whole thing, like "wizard+horse": the sled remembers it, to see when it changes)
  const picked = findLook(dress), ride = (picked && picked.ride) || "sled";
  look = picked ? picked.id : "none"; // (just the outfit, like "wizard")
  const pose = RIDER_POSE[ride];
  const wear = riderOutfit(look, main); // (the colors of the clothes: the usual coat, or the outfit this player picked)
  const white = rgb3("#f8fafc"), blue = rgb3("#1d4ed8"), skin = wear.skin, hair = wear.hair;
  const coat = wear.coat, coatDark = wear.sleeve, trousers = wear.trousers, boot = wear.boot, mitten = wear.mitten;
  const sled = new THREE.Group();
  sled.rotation.order = "YXZ";
  const u = { color, look: dress, ride, wheels: [], legs: [], birds: [], travel: 0, tall: 7.4 + pose.lift * 0.06 };
  // A part that moves on its own (a wheel, a leg): built round (0, 0, 0), then put at `at`.
  // (size, back: for the horse, which is built bigger: see buildHorse.)
  const part = (at, build, size, back) => {
    const k = 0.06 * (size || 1);
    const P = new MeshBuilder();
    P.smooth = true; P.flip = true;
    P.place(0, 0, 0, 0, k);
    build(P);
    const mesh = new THREE.Mesh(P.smoothGeometry(), w3.smoothPaint);
    mesh.position.set(at[0] * k, at[1] * k, -at[2] * k + (back || 0));
    sled.add(mesh);
    return mesh;
  };
  let flagAt = null, hands = null;
  if (ride === "tractor") flagAt = buildTractor(B, main, part, u);
  else if (ride === "horse") hands = buildHorse(B, main, part, u);
  else if (ride === "tube") flagAt = buildTube(B, main);
  else if (ride === "bobsled") flagAt = buildBobsled(B, main);
  else if (ride === "skis") {
    // (Two separate skis, each with its boot, so they can turn under the rider: buildOneSki.)
    u.skis = [-1, 1].map((s) => part([s * 11, 0, SKI_AT], (P) => buildOneSki(P, main,
      empty ? null : { y: pose.boot[1] + pose.lift, z: pose.boot[2], color: wear.boot })));
  }
  else if (ride === "snowboard") buildSnowboard(B, main);
  else if (ride === "snowmobile") flagAt = buildSnowmobile(B, main);
  else flagAt = buildSledBody(B, main);
  u.lean = RIDE_LEAN[ride] || 0;
  if (!empty) { // (the rider: not on an empty, parked vehicle)
  // The rider, sitting `lift` higher than on a sled (or standing, turned sideways on a snowboard).
  B.place(pose.x || 0, pose.lift * 0.06, pose.z || 0, pose.turn || 0, 0.06);
  for (const s of [-1, 1]) {
    // Legs: thigh, a round knee, shin, a rounded boot.
    const hip = [s * 10, 27, 46], knee = [s * pose.knee[0], pose.knee[1], pose.knee[2]], ankle = [s * pose.ankle[0], pose.ankle[1], pose.ankle[2]];
    B.pipe(hip, 7.2, knee, 6.2, trousers);
    B.ball(knee[0], knee[1], knee[2], 6.3, 6.3, 6.3, trousers, 6, 12);
    B.pipe(knee, 6.2, ankle, 5.2, trousers);
    if (ride !== "skis") B.ball(s * pose.boot[0], pose.boot[1], pose.boot[2], 6, 6, 9.5, boot, 6, 12); // (on skis the boot is part of the ski)
    // Arms out to the rope (or the steering wheel, or the reins): a round shoulder, upper arm, elbow, forearm, a mitten.
    const shoulder = [s * 19, 51, 43], elbow = [s * pose.elbow[0], pose.elbow[1], pose.elbow[2]], hand = [s * pose.hand[0], pose.hand[1], pose.hand[2]];
    B.ball(shoulder[0], shoulder[1], shoulder[2], 6.6, 6.6, 6.6, coat, 6, 12);
    B.pipe(shoulder, 5.6, elbow, 5, coatDark);
    B.ball(elbow[0], elbow[1], elbow[2], 5.1, 5.1, 5.1, coatDark, 6, 12);
    B.pipe(elbow, 5, hand, 4.4, coatDark);
    B.ball(hand[0], hand[1] - 0.5, hand[2] + 1.5, 5.4, 5, 5.6, mitten, 6, 12);
    // Tzitzit: white strings hanging at both sides. (With the kippah look.)
    for (let k = 0; k < (wear.tzitzit ? 3 : 0); k++) B.pipe([s * (21 + k * 2), 27, 36 - k * 3], 0.8, [s * (26 + k * 2.5), 9, 30 - k * 4], 0.6, white, false, 5);
  }
  // The body: a soft wool coat, rounded at the bottom and at the shoulders, with a belt.
  B.ball(0, 23, 40, 21.5, 7, 19, wear.hem, 6, 14);
  B.pipe([0, 21, 40], 21.5, [0, 34, 41], 22.5, coat, false, 14);
  B.pipe([0, 34, 41], 22.5, [0, 50, 42.5], 17, coat, false, 14);
  B.ball(0, 49.5, 42.5, 17.2, 8.5, 15, coat, 6, 14);
  B.pipe([0, 29.8, 40.7], 23.2, [0, 33.6, 41], 23.2, wear.belt, false, 14);
  // (A long robe or tunic also covers the lap.)
  if (look === "wizard" || look === "bandit") B.ball(0, 27, 52, 21, 8.5, 22, coat, 6, 14);
  // The scarf: wool in the sled's color, or white with blue stripes like a tallit. (An outfit has its own collar instead.)
  if (wear.scarf) {
    const cloth = wear.scarf === "tallit" ? white : mix3(main, white, 0.25), stripe = wear.scarf === "tallit" ? blue : mix3(main, rgb3("#2b2118"), 0.35);
    B.pipe([0, 53.5, 43], 13.6, [0, 60, 43.5], 12.4, cloth, false, 14);
    B.ball(0, 60, 43.5, 12.4, 2.4, 12.4, cloth, 5, 14);
    B.pipe([0, 55.2, 43], 13.8, [0, 56.5, 43], 13.6, stripe, false, 14);
    B.pipe([0, 57.9, 43.3], 13.3, [0, 59.1, 43.4], 13.1, stripe, false, 14);
    B.quad([4, 58, 31], [13, 58, 31], [20, 50, 10], [11, 49, 12], cloth);  // its end, flying out behind
    B.quad([10.2, 50.6, 14], [19.2, 51.4, 12.4], [18.4, 52.6, 15], [9.6, 51.6, 16.6], stripe);
  }
  // Head: a round face, dark hair over the top and the back, ears, a little nose.
  B.ball(0, 69.5, 46, 11.6, 12.2, 11.6, skin, 8, 14);
  B.ball(0, 71.5, 41.5, 12.8, 12.6, 12.4, hair, 8, 14);
  for (const s of [-1, 1]) B.ball(s * 12.2, 68.5, 45, 2.4, 3.8, 2.8, skin, 5, 8);
  B.ball(0, 67.5, 57.5, 2.2, 2.4, 2.4, skin, 5, 8);
  // On the head and shoulders: a wool hat, or what goes with the outfit this player picked (a kippah, a hood, a hat, a beard…).
  riderLook(B, look, main, white);
  } // (end of the rider)
  // The horse's reins, from the rider's hands to its mouth.
  B.place(0, 0, 0, 0, 0.06);
  if (hands && !empty) for (const s of [-1, 1]) B.pipe([s * pose.hand[0], pose.hand[1] + pose.lift, pose.hand[2] + 2], 0.9, [s * 7, hands[1], hands[2]], 0.9, rgb3("#3b2414"), false, 5);
  // The skier's two poles, from the mittens down to the snow behind, with a little ring near the tip.
  if (ride === "skis" && !empty) {
    for (const s of [-1, 1]) {
      const top = [s * pose.hand[0], pose.hand[1] + pose.lift + 6, pose.hand[2] + 1], tip = [s * 31, 1, 22];
      B.pipe(top, 1, tip, 0.7, rgb3("#94a3b8"), true, 6);
      B.ball(s * 30.6, 6, 26, 3.4, 0.8, 3.4, rgb3("#1f2328"), 4, 10);
    }
  }
  if (flagAt) B.pipe([flagAt[0], flagAt[1], flagAt[2]], 1.2, [flagAt[0], flagAt[1] + 49, flagAt[2]], 1.2, rgb3("#6b4423"), true, 6); // the flag's stick
  u.body = new THREE.Mesh(B.smoothGeometry(), w3.smoothPaint); // (the horse's body bobs up and down as it gallops: animateSled)
  if (ride === "skis") {
    // (On skis the rider turns round their own middle, a little less than the skis: SKI_TWIST, poseSled.)
    const middle = 46 * 0.06;
    u.bodyPivot = new THREE.Group();
    u.bodyPivot.position.set(0, 0, -middle);
    u.body.position.set(0, 0, middle);
    u.bodyPivot.add(u.body);
    sled.add(u.bodyPivot);
  } else sled.add(u.body);
  // The flag itself: a little picture that waves. (The horse has none.)
  // (Whose language: the "@es" at the end of the look (looks.js myLook). None, like a bot or a parked one: my own course.)
  const flagCourse = (/@([a-z]{2})$/.exec(dress || "") || [])[1] || COURSE.id;
  if (!w3.flagPictures) w3.flagPictures = {};
  if (!w3.flagPictures[flagCourse]) w3.flagPictures[flagCourse] = makeFlagPicture(flagCourse);
  const flagHolder = new THREE.Group();
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshBasicMaterial({ map: w3.flagPictures[flagCourse], side: THREE.DoubleSide }));
  flag.position.set(-0.75, 0, 0);
  flagHolder.add(flag);
  if (flagAt) flagHolder.position.set(flagAt[0] * 0.06, (flagAt[1] + 43) * 0.06, -flagAt[2] * 0.06);
  flagHolder.visible = Boolean(flagAt);
  sled.add(flagHolder);
  // The wizard's two little birds, flying round his head (animateSled moves them).
  if (look === "wizard") {
    if (!w3.wizardBirdShapes) {
      w3.wizardBirdShapes = [
        birdShapes({ size: 0.3, body: "#60a5fa", belly: "#dbeafe", head: "#2563eb", beak: "#f59e0b", wing: "#3b82f6", tip: "#1e3a8a", eye: "#111827", feet: "#f59e0b" }),
        birdShapes({ size: 0.3, body: "#fde68a", belly: "#fef9c3", head: "#f59e0b", beak: "#ea580c", wing: "#facc15", tip: "#a16207", eye: "#111827", feet: "#ea580c" }),
      ];
    }
    for (const shapes of w3.wizardBirdShapes) {
      const bird = makeBird(shapes);
      bird.traverse((o) => { o.userData.shared = true; }); // (its shapes are shared: never thrown away with the sled)
      sled.add(bird);
      u.birds.push(bird);
    }
  }
  // My pet (rules.js PETS), running, sliding or flying along beside me (animateSled moves it).
  u.pets = picked && picked.pets ? picked.pets.map((id, slot) => makePet(id, sled, slot)).filter(Boolean) : [];
  // A soft shadow under it.
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(ride === "horse" ? 4.6 : ride === "skis" || ride === "snowboard" ? 3.6 : 6.6, 10), w3.shadowPaint);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, 0.1, -4.4);
  sled.add(shadow);
  u.flagHolder = flagHolder; u.shadow = shadow;
  sled.userData = u;
  animateSled(sled, 0, 0, 0, 0);
  (scene || w3.scene).add(sled);
  return sled;
}

// The paints a sled needs (made here too, so the "My look" picker can draw one before any race).
function sledPaints() {
  const w3 = world3d;
  if (!w3.smoothPaint) w3.smoothPaint = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  if (!w3.shadowPaint) w3.shadowPaint = new THREE.MeshBasicMaterial({ color: 0x20324f, transparent: true, opacity: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}

// The sled itself: wooden runners with iron strips, a deck of slats, the steering rope.
// Returns where the flag's stick stands.
function buildSledBody(B, main) {
  const iron = rgb3("#3a3f44"), wood = rgb3("#8a5a2b"), woodDark = rgb3("#6b4423"), rope = rgb3("#d6c08a");
  // Runners: round wooden rails with an iron strip underneath, curling up and back at the front.
  for (const s of [-1, 1]) {
    const x = s * 40;
    B.pipe([x, 2.4, -4], 2.3, [x, 2.4, 122], 2.3, iron, true, 8);
    B.pipe([x, 5.6, -4], 3.3, [x, 5.6, 122], 3.3, wood, false, 10);
    B.ball(x, 5.6, -4, 3.3, 3.3, 3.3, wood, 5, 10);
    // The curl: a row of short pipes round part of a circle, getting thinner toward the tip.
    let last = [x, 5.6, 122], lastR = 3.3;
    for (let k = 1; k <= 7; k++) {
      const an = k / 7 * 3.5, r = 3.3 - k * 0.16;
      const next = [x, 17.6 - 12 * Math.cos(an), 122 + 12 * Math.sin(an)];
      B.pipe(last, lastR, next, r, wood, false, 10);
      B.ball(next[0], next[1], next[2], r, r, r, wood, 5, 10);
      last = next; lastR = r;
    }
    // Posts holding the deck up, and a round rail along each side of the deck.
    for (const z of [8, 60, 112]) B.pipe([x, 6, z], 2.4, [x, 17.5, z], 2.4, woodDark, false, 8);
    B.pipe([s * 45, 18.6, 2], 2.6, [s * 45, 18.6, 124], 2.6, wood, false, 10);
    B.ball(s * 45, 18.6, 2, 2.6, 2.6, 2.6, wood, 5, 10);
    B.ball(s * 45, 18.6, 124, 2.6, 2.6, 2.6, wood, 5, 10);
    // The steering rope, from the front curl back to the rider's hands.
    B.pipe(last, 1, [s * 30, 25, 92], 1, rope, false, 6);
    B.pipe([s * 30, 25, 92], 1, [s * 23, 33, 64], 1, rope, false, 6);
  }
  // The deck: wooden slats, with a round bar across the front and the back.
  ["#b98a55", "#a8784a", "#c29462", "#9f6f42", "#b3834f", "#a77649"].forEach((c, i) => B.box(0, 18.3, 12.5 + i * 21, 88, 2.6, 18, rgb3(c)));
  B.pipe([-45, 18.6, 124], 2.4, [45, 18.6, 124], 2.4, wood, false, 10);
  B.pipe([-45, 18.6, 2], 2.4, [45, 18.6, 2], 2.4, wood, false, 10);
  return [-38, 19, 2];
}

// The SNOW TUBE: a big blown-up ring in the sled's color, with a shiny stripe and two handles.
// The rider sits down in the hole, legs over the front. Returns where the flag's stick stands.
function buildTube(B, main) {
  const light = mix3(main, rgb3("#ffffff"), 0.45), handle = rgb3("#1f2328");
  const cx = 0, cy = 13, cz = 48, R = 40, r = 13, n = 22;
  const at = (k, rr, dy) => { const a = k / n * Math.PI * 2; return [cx + Math.cos(a) * rr, cy + (dy || 0), cz + Math.sin(a) * rr]; };
  for (let k = 0; k < n; k++) {
    B.pipe(at(k, R), r, at(k + 1, R), r, main, false, 12);
    B.ball(...at(k, R), r, r, r, main, 6, 12); // (round joins, so the ring looks smooth)
    B.pipe(at(k, R, r * 0.82), 2.2, at(k + 1, R, r * 0.82), 2.2, light, false, 6); // the shiny stripe on top
  }
  // The handles: a loop of strap on each side.
  for (const s of [-1, 1]) {
    B.pipe([s * 36, 27, 44], 1.4, [s * 40, 31, 50], 1.4, handle, false, 6);
    B.pipe([s * 40, 31, 50], 1.4, [s * 36, 27, 56], 1.4, handle, false, 6);
  }
  return [-30, 24, 16];
}

// The BOBSLED: a long, smooth racing shell in the sled's color, with a white number disc on each
// side, a pointed nose and iron runners. The rider sits low inside it. Returns where the flag's stick stands.
function buildBobsled(B, main) {
  const white = rgb3("#f8fafc"), iron = rgb3("#3a3f44"), dark = mix3(main, rgb3("#111827"), 0.45);
  // Runners and the struts holding the shell up.
  for (const s of [-1, 1]) {
    B.pipe([s * 22, 2.4, -6], 2.2, [s * 22, 2.4, 128], 2.2, iron, true, 8);
    for (const z of [10, 110]) B.pipe([s * 22, 3, z], 2, [s * 21, 11, z], 2, iron, false, 6);
  }
  // The shell: a long round body, with the nose pointing forward and a dark rim round the seat.
  B.ball(0, 22, 62, 35, 18, 76, main, 10, 18);
  B.ball(0, 19, 126, 20, 12, 22, main, 8, 14);
  B.pipe([0, 20, 140], 8, [0, 17, 150], 2, dark, true, 10);
  B.pipe([-24, 37, 30], 2.4, [24, 37, 30], 2.4, dark, false, 8);
  // The number discs, and a stripe down the middle of the nose.
  for (const s of [-1, 1]) B.ball(s * 33.5, 23, 76, 2, 9, 9, white, 5, 12);
  B.pipe([0, 39.5, 70], 2.2, [0, 31, 130], 1.6, white, true, 6);
  return [-20, 26, 4];
}

// SKIS: two long thin skis in the sled's color, their tips curling up in front, a binding under each boot.
// (The rider stands on them: RIDER_POSE.skis. No flag.)
// Each ski is its own piece, built round its binding (SKI_AT), so it can turn under the boot:
// the skis turn into a bend MORE than the rider does (SKI_TWIST, poseSled). Daniel 2026-12-13.
// boot = the boot's colors and place (null on an empty, parked pair of skis).
const SKI_AT = 54; // (where the binding is, from the back: the skis turn round this spot)
function buildOneSki(B, main, boot) {
  const dark = mix3(main, rgb3("#111827"), 0.45), white = rgb3("#f8fafc"), iron = rgb3("#3a3f44");
  const z = (n) => n - SKI_AT;
  B.box(0, 2.6, z(52), 8, 2.2, 136, main);                // the ski
  B.box(0, 3.9, z(52), 2, 0.6, 120, white);               // a white stripe down it
  B.box(0, 1.3, z(52), 8.4, 0.6, 136, dark);              // its dark edge underneath
  // The tip curling up in front, and the tail turned up a little at the back.
  B.quad([-4, 3.7, z(120)], [4, 3.7, z(120)], [4, 10, z(134)], [-4, 10, z(134)], main);
  B.quad([-4, 1.5, z(120)], [-4, 9, z(135)], [4, 9, z(135)], [4, 1.5, z(120)], dark);
  B.quad([-4, 3.7, z(-16)], [-4, 6, z(-22)], [4, 6, z(-22)], [4, 3.7, z(-16)], main);
  B.box(0, 5.5, 0, 9, 3.5, 18, iron);                     // the binding
  if (boot) B.ball(0, boot.y, z(boot.z), 6, 6, 9.5, boot.color, 6, 12); // the boot on it (it turns with the ski)
}
// How far the skis turn MORE than the rider at full steer, and how far the rider's body turns
// back the other way (so the body turns less than the skis). Radians.
const SKI_TWIST = { feet: 0.45, body: 0.25 };

// A SNOWBOARD: one wide board in the sled's color, rounded at both ends, with two bindings.
// (The rider stands on it SIDEWAYS: RIDER_POSE.snowboard. No flag.)
function buildSnowboard(B, main) {
  const dark = mix3(main, rgb3("#111827"), 0.45), white = rgb3("#f8fafc"), iron = rgb3("#3a3f44");
  B.box(0, 2.8, 60, 26, 2.6, 70, main);
  B.box(0, 1.4, 60, 26.6, 0.8, 70, dark);
  for (const end of [-1, 1]) {
    // The rounded nose and tail, turned up a little.
    B.ball(0, 3.6, 60 + end * 35, 13, 2.2, 10, main, 4, 14);
    B.box(0, 4.3, 60 + end * 22, 26.2, 0.5, 3, white); // a stripe across near each end
    B.box(0, 5.5, 60 + end * 18, 16, 3.5, 11, iron);    // a binding under each boot
  }
}

// A SNOWMOBILE in the sled's color: two skis in front, a rubber track underneath at the back,
// a rounded hood with a windshield and a headlight, a long seat and handlebars.
// Returns where the flag's stick stands.
function buildSnowmobile(B, main) {
  const dark = mix3(main, rgb3("#111827"), 0.45), black = rgb3("#1f2328"), iron = rgb3("#3a3f44"), glass = rgb3("#a5d8f3");
  // The front skis on their struts.
  for (const s of [-1, 1]) {
    const x = s * 26;
    B.box(x, 2.4, 112, 7, 2, 66, iron);
    B.quad([x - 3.5, 3.4, 145], [x + 3.5, 3.4, 145], [x + 3.5, 10, 154], [x - 3.5, 10, 154], iron);
    B.pipe([x, 3, 112], 2.2, [s * 16, 20, 104], 2.2, black, false, 6);
  }
  // The track: a dark rubber belt round some wheels.
  B.box(0, 12, 38, 30, 20, 76, black);
  for (const z of [6, 30, 54]) for (const s of [-1, 1]) B.ball(s * 15.5, 10, z, 1.5, 7, 7, iron, 5, 10);
  // The body: a long low frame, the side panels, the rounded hood, footboards.
  B.box(0, 25, 62, 38, 10, 110, dark);
  B.ball(0, 30, 112, 25, 15, 40, main, 8, 16);
  B.box(0, 30, 72, 34, 12, 40, main);
  for (const s of [-1, 1]) B.box(s * 25, 19, 66, 14, 3, 46, iron);
  B.ball(0, 32, 150, 6, 4.5, 3, rgb3("#fef9c3"), 5, 10); // the headlight
  // The windshield: a tinted sheet, tipped back.
  B.quad([-17, 42, 98], [17, 42, 98], [14, 60, 88], [-14, 60, 88], glass);
  B.quad([-17, 42, 98], [-14, 60, 88], [14, 60, 88], [17, 42, 98], glass);
  // The seat, and the handlebars on their post.
  B.box(0, 36, 36, 26, 8, 60, black);
  B.pipe([0, 38, 86], 2, [0, 52, 82], 2, iron, false, 6);
  B.pipe([-24, 52, 80], 1.8, [24, 52, 80], 1.8, iron, true, 6);
  for (const s of [-1, 1]) B.pipe([s * 18, 52, 80], 2.4, [s * 25, 52, 80], 2.4, black, true, 6);
  return [-14, 40, 4];
}

// The farmer's little TRACTOR, painted in the sled's color: two big back wheels and two small
// front ones (they turn as it goes: animateSled), a long hood with a grille, lights and a
// chimney, a seat, a footplate and a steering wheel. Returns where the flag's stick stands.
function buildTractor(B, main, part, u) {
  const paint = main, paintDark = mix3(main, rgb3("#111827"), 0.4), metal = rgb3("#4b5563"), black = rgb3("#1f2328");
  const tire = rgb3("#262a30"), hub = rgb3("#facc15"), hubDark = rgb3("#b45309");
  // The body: a frame along the middle, the hood in front, the grille, two headlights, a chimney.
  B.box(0, 27, 66, 28, 14, 96, paintDark);
  B.box(0, 41, 100, 30, 24, 52, paint);
  B.pipe([0, 53, 74], 15, [0, 53, 126], 15, paint, true, 14);           // (the hood's round top)
  B.box(0, 40, 126.5, 26, 22, 2, metal);
  for (let k = -2; k <= 2; k++) B.box(k * 4.6, 40, 127.8, 1.6, 18, 1.2, black); // the grille's bars
  for (const s of [-1, 1]) B.ball(s * 10, 54, 125, 3.6, 3.6, 2.4, rgb3("#fef9c3"), 5, 10);
  B.pipe([9, 62, 110], 2.4, [9, 84, 110], 2.4, black, true, 8);
  B.pipe([9, 84, 110], 2.4, [9, 86, 110], 3.2, black, true, 8);
  // The footplate, the seat and its back, and the steering wheel on its column.
  B.box(0, 20, 72, 60, 3, 30, metal);
  B.box(0, 37, 38, 32, 5, 24, black);
  B.box(0, 51, 25, 30, 24, 4, black);
  B.pipe([0, 30, 34], 3, [0, 35, 34], 3, metal, false, 8);
  B.pipe([0, 56, 82], 1.6, [0, 50, 71], 1.6, metal, false, 6);
  const ring = (a) => [Math.cos(a) * 10, 50 + Math.sin(a) * 10 * 0.55, 70 - Math.sin(a) * 10 * 0.84];
  for (let k = 0; k < 16; k++) B.pipe(ring(k / 16 * Math.PI * 2), 1.3, ring((k + 1) / 16 * Math.PI * 2), 1.3, black, false, 6);
  // Mudguards over the back wheels.
  for (const s of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const a0 = 0.15 + k / 6 * (Math.PI - 0.3), a1 = 0.15 + (k + 1) / 6 * (Math.PI - 0.3);
      B.quad([s * 29, 26 + Math.sin(a0) * 31, 22 + Math.cos(a0) * 31], [s * 46, 26 + Math.sin(a0) * 31, 22 + Math.cos(a0) * 31],
        [s * 46, 26 + Math.sin(a1) * 31, 22 + Math.cos(a1) * 31], [s * 29, 26 + Math.sin(a1) * 31, 22 + Math.cos(a1) * 31], paint);
    }
  }
  // The wheels: a fat tire with ridges across it (so you can see it turn), and a yellow hub with bolts.
  const wheel = (r, w) => (P) => {
    P.pipe([-w / 2, 0, 0], r, [w / 2, 0, 0], r, tire, true, 16);
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2, y = Math.cos(a) * (r + 0.4), z = Math.sin(a) * (r + 0.4);
      P.pipe([-w / 2 + 1, y, z], r * 0.09, [w / 2 - 1, y, z], r * 0.09, black, true, 6);
    }
    for (const s of [-1, 1]) {
      P.ball(s * w / 2, 0, 0, 1.2, r * 0.55, r * 0.55, hub, 6, 12);
      for (let k = 0; k < 4; k++) {
        const a = k / 4 * Math.PI * 2;
        P.ball(s * (w / 2 + 0.8), Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32, 1, r * 0.09, r * 0.09, hubDark, 4, 6);
      }
    }
  };
  for (const s of [-1, 1]) {
    u.wheels.push({ mesh: part([s * 37.5, 26, 22], wheel(26, 15)), r: 26 });
    u.wheels.push({ mesh: part([s * 27, 14, 112], wheel(14, 9)), r: 14 });
  }
  // The axles, joining the wheels to the body: a thick housing at the back, a beam at the front.
  B.box(0, 26, 22, 36, 13, 16, paintDark);
  B.pipe([-31, 26, 22], 4.5, [31, 26, 22], 4.5, metal, true, 10);
  B.pipe([-23, 14, 112], 3, [23, 14, 112], 3, metal, true, 8);
  B.box(0, 19, 112, 12, 12, 10, paintDark);
  return [-41, 56, 6];
}

// The archer's little HORSE: brown, with a dark mane and tail, a saddle on a blanket in the
// sled's color, and four legs that trot (animateSled). Returns where the reins meet its mouth.
// (It is built in the same sizes as the sled, then made H times bigger round the rider's seat.)
function buildHorse(B, main, part, u) {
  const H = 1.25, seat = 46, back = seat * (H - 1) * 0.06;
  B.place(0, 0, back, 0, 0.06 * H);
  const coat = rgb3("#8b5a2b"), coatLight = rgb3("#a36b37"), mane = rgb3("#2b1a0e"), hoof = rgb3("#1f2328");
  const leather = rgb3("#5b3417"), black = rgb3("#0b0b0b"), white = rgb3("#f8fafc");
  // The body: a long round barrel, with the chest in front and the rump behind.
  B.ball(0, 45, 54, 16, 15, 36, coat, 8, 16);
  B.ball(0, 47, 84, 15, 15.5, 15, coat, 7, 14);
  B.ball(0, 47, 24, 16.5, 15.5, 17, coat, 7, 14);
  // The neck and the head, held up, with ears, eyes and a pale nose. A mane down the neck.
  B.pipe([0, 52, 86], 11.5, [0, 80, 104], 7.5, coat, false, 14);
  B.ball(0, 84, 110, 7.4, 8, 10.5, coat, 7, 12);
  B.ball(0, 78.5, 121, 5.6, 6, 7.5, coatLight, 6, 12);
  for (const s of [-1, 1]) {
    B.pipe([s * 4, 90, 106], 2.2, [s * 5, 98, 104], 0.3, coat, false, 6);
    B.ball(s * 6.4, 86.5, 113, 1.5, 1.7, 1.5, black, 5, 8);
    B.ball(s * 2.6, 77, 127.5, 1, 1, 0.6, black, 4, 6);
  }
  B.ball(0, 90.5, 109, 1.8, 1.4, 4, white, 5, 8); // a white blaze on its forehead
  for (let k = 0; k <= 6; k++) {
    const t = k / 6;
    B.ball(0, 60 + t * 30, 85 + t * 17, 3.2, 4.4 - t, 5, mane, 5, 8);
  }
  // The tail, swishing down behind.
  B.pipe([0, 56, 10], 3.6, [0, 44, 0], 4.2, mane, false, 8);
  B.pipe([0, 44, 0], 4.2, [0, 22, -4], 1.2, mane, true, 8);
  // The saddle, on a blanket in the sled's color, with stirrups.
  B.ball(0, 59, 48, 18.5, 3.2, 21, main, 6, 14);
  B.ball(0, 61, 46, 15, 3.4, 15, leather, 6, 14);
  B.pipe([0, 62, 60], 4, [0, 67, 62], 2.5, leather, true, 8);
  for (const s of [-1, 1]) B.pipe([s * 17, 58, 50], 0.8, [s * 20, 34, 56], 0.8, leather, false, 5);
  // The legs: each one turns at the top (animateSled swings them back and forth).
  const leg = (P) => {
    P.pipe([0, 0, 0], 5.6, [0, -19, 0.5], 3.6, coat, false, 10);
    P.ball(0, -19, 0.5, 3.7, 3.7, 3.7, coat, 5, 10);
    P.pipe([0, -19, 0.5], 3.3, [0, -34, 0], 2.9, coat, false, 10);
    P.ball(0, -37, 0.8, 3.6, 3, 4.6, hoof, 5, 10);
  };
  for (const [s, z, phase, front] of [[1, 82, Math.PI, true], [-1, 82, Math.PI + 0.5, true], [1, 26, 0, false], [-1, 26, 0.5, false]]) {
    const mesh = part([s * 9, 40, z], leg, H, back);
    u.legs.push({ mesh, phase, front, y: mesh.position.y });
  }
  B.place(0, 0, 0, 0, 0.06);
  return [0, 78 * H, 124 * H - seat * (H - 1)];
}

// The moving parts: the tractor's wheels turn, the horse's legs trot, the wizard's birds fly
// round his head. speed = 0 … 1, dt = the time since the last frame, air = how high it is flying.
// (The wheels turn more slowly than they really would: at full speed, real ones turn so fast
// that on a screen they seem to stand still or go backwards.)
// The HORSE gallops: the faster it goes, the faster its legs move (slow = a gentle trot), and
// with every stride its body and its rider bounce up and rock a little. In a JUMP it tucks its
// front legs up under its chest and stretches its back legs out behind (Daniel 2026-12-09).
function animateSled(sled, time, speed, dt, air) {
  const u = sled.userData;
  u.wheelTurn = (u.wheelTurn || 0) + dt * Math.min(7, speed * RACE.maxSpeed * U3 / 1.56);
  for (const w of u.wheels) w.mesh.rotation.x = -u.wheelTurn * 26 / w.r;
  if (u.legs.length) {
    const pace = Math.min(1.3, speed);
    u.gait = (u.gait || 0) + dt * (pace > 0.02 ? Math.PI * 2 * (0.4 + 2.3 * pace) : 0); // (strides per second: 0.4 + 2.3 × speed)
    const stride = Math.min(1, pace * 2.5);
    const flying = (air || 0) > 30 ? 1 : 0;
    u.jump = (u.jump || 0) + (flying - (u.jump || 0)) * Math.min(1, dt * 10);
    const bob = (1 - Math.cos(u.gait)) * 0.5 * 0.45 * stride * (1 - u.jump);
    u.body.position.y = bob;
    u.body.rotation.x = Math.sin(u.gait) * 0.045 * stride * (1 - u.jump);
    for (const leg of u.legs) {
      const run = Math.sin(u.gait + leg.phase) * 0.65 * stride, tuck = leg.front ? 1.25 : -0.85;
      leg.mesh.rotation.x = run * (1 - u.jump) + tuck * u.jump;
      leg.mesh.position.y = leg.y + bob;
    }
  }
  for (const pet of u.pets) animatePet(pet, time, speed, dt, air);
  u.birds.forEach((bird, k) => {
    const a = time * 1.7 + k * Math.PI, R = 2.5, flap = Math.sin(time * 16 + k * 2);
    bird.position.set(Math.cos(a) * R, 6.8 + Math.sin(time * 2.3 + k) * 0.35 + flap * 0.06, -2.6 + Math.sin(a) * R);
    bird.rotation.set(0, Math.PI - a, 0.35);
    bird.children[1].rotation.z = -flap * 0.7;
    bird.children[2].rotation.z = flap * 0.7;
  });
}

// ---------- Pets (rules.js PETS) ----------
// A pet comes along on the right of its sled: a dog, a fox, an ibex or a unicorn runs (it
// bounds along, faster when the sled is fast), the penguin slides on its belly, wobbling, and
// the parrot and the dragon fly beside the rider's head, flapping. Only for show.
// Each pet's shape is made once and shared by every sled that has one.
const PET_LOOK = {
  // Four-legged runners (quadShape): colors, ears ("flop" or "point"), tail, size.
  dog:     { quad: true, scale: 0.36, body: "#a16207", belly: "#fde68a", snout: "#fde68a", ear: "#713f12", leg: "#a16207", ears: "flop", tail: "wag" },
  fox:     { quad: true, scale: 0.34, body: "#ea580c", belly: "#fff7ed", snout: "#fff7ed", ear: "#7c2d12", leg: "#431407", ears: "point", tail: "bushy" },
  unicorn: { quad: true, scale: 0.4, tall: 2.6, body: "#f8fafc", belly: "#f1f5f9", snout: "#fbcfe8", ear: "#f8fafc", leg: "#f8fafc", ears: "point", tail: "mane", horn: true },
  ibex:    { goat: true, scale: 0.34 },
  penguin: { penguin: true, scale: 0.55 },
  parrot:  { bird: { size: 0.42, body: "#22c55e", belly: "#facc15", head: "#ef4444", beak: "#1f2937", wing: "#3b82f6", tip: "#1e3a8a", eye: "#111827", feet: "#64748b" } },
  dragon:  { dragon: true },
};
// slot = which of my animals this is (0, 1, 2): the first runs on the right of the sled, the
// second on the left, the third behind it (a flying one: over it). (Daniel 2026-12-12: up to 3.)
const PET_SLOTS = [
  { run: [5.0, -4.6], fly: [4.4, 5.6, -3.2] },
  { run: [-5.0, -4.6], fly: [-4.4, 5.6, -3.2] },
  { run: [1.6, 6.2], fly: [0, 7.4, 2.4] },
];
function makePet(id, sled, slot) {
  const w3 = world3d, P = PET_LOOK[id];
  if (!P) return null;
  if (!w3.petShapes) w3.petShapes = {};
  let mesh;
  if (P.bird || P.dragon) {
    if (!w3.petShapes[id]) w3.petShapes[id] = P.dragon ? dragonShapes() : birdShapes(P.bird);
    mesh = makeBird(w3.petShapes[id]);
  } else {
    if (P.goat || P.penguin) { if (!w3.goatShape) makeItems(); } // (the ibex and the penguin are the race's own goat and penguin, small)
    else if (!w3.petShapes[id]) w3.petShapes[id] = quadShape(P);
    const shape = P.goat ? w3.goatShape : P.penguin ? w3.penguinShape : w3.petShapes[id];
    const inner = new THREE.Mesh(shape, w3.smoothPaint);
    inner.scale.setScalar(P.scale);
    if (!P.penguin) inner.rotation.y = Math.PI / 2; // (the runners are made facing +x: turn them to face forward, -z)
    mesh = new THREE.Group();
    mesh.add(inner);
  }
  mesh.traverse((o) => { o.userData.shared = true; }); // (its shapes are shared: never thrown away with the sled)
  const fly = Boolean(P.bird || P.dragon);
  const S = PET_SLOTS[slot || 0] || PET_SLOTS[0];
  const pet = { id, mesh, fly, slide: Boolean(P.penguin), x: fly ? S.fly[0] : S.run[0], y: fly ? S.fly[1] : 0, z: fly ? S.fly[2] : S.run[1], hop: (slot || 0) * 1.3 };
  mesh.position.set(pet.x, pet.y, pet.z);
  sled.add(mesh);
  return pet;
}
function animatePet(pet, time, speed, dt, air) {
  const m = pet.mesh;
  if (pet.fly) {
    // Flying beside the rider's head: bobbing up and down, wings flapping (the dragon slowly and strongly).
    const dragon = pet.id === "dragon", flap = Math.sin(time * (dragon ? 6 : 13));
    m.position.set(pet.x + Math.sin(time * 0.9) * 0.4, pet.y + Math.sin(time * 2.1) * 0.45, pet.z + Math.cos(time * 0.7) * 0.6);
    m.rotation.set(0, 0, Math.sin(time * 1.3) * 0.15);
    m.children[1].rotation.z = -flap * (dragon ? 0.6 : 0.75);
    m.children[2].rotation.z = flap * (dragon ? 0.6 : 0.75);
  } else if (pet.slide) {
    m.rotation.z = Math.sin(time * 9) * 0.18; // (the penguin wobbles from side to side)
  } else {
    // Bounding along: a hop with every stride, quicker the faster the sled goes. In a jump it jumps too.
    const pace = Math.min(1, speed * 1.5);
    pet.hop += dt * (pace > 0.02 ? 4 + 9 * pace : 0);
    const up = Math.abs(Math.sin(pet.hop)) * 0.7 * Math.min(1, pace * 3);
    m.position.y = up;
    m.rotation.x = Math.cos(pet.hop) * 0.12 * Math.min(1, pace * 3); // (rocking nose up, nose down)
  }
}

// A four-legged animal, nose toward +x (like the race's goat): a dog, a fox or a unicorn.
// c = its colors (PET_LOOK); c.tall = longer legs (the unicorn).
function quadShape(c) {
  const G = new MeshBuilder();
  G.smooth = true;
  const t = c.tall || 0, body = rgb3(c.body), belly = rgb3(c.belly), leg = rgb3(c.leg), ear = rgb3(c.ear), dark = [0.05, 0.05, 0.05];
  G.ball(0, 4.2 + t, 0, 3.3, 1.9, 1.7, body);                  // its body
  G.ball(0.2, 3.6 + t, 0, 2.7, 1.2, 1.3, belly);               // a pale belly
  G.pipe([2.3, 4.8 + t, 0], 1.2, [3.6, 6.6 + t, 0], 0.95, body); // its neck
  G.ball(4.2, 7.1 + t, 0, 1.45, 1.3, 1.25, body);              // its head
  G.ball(5.5, 6.7 + t, 0, 1.0, 0.7, 0.75, rgb3(c.snout));      // its snout
  G.ball(6.45, 6.85 + t, 0, 0.3, 0.26, 0.3, dark);             // its nose
  for (const z of [-1, 1]) {
    G.ball(5.0, 7.6 + t, z * 0.75, 0.2, 0.22, 0.14, dark);     // an eye
    if (c.ears === "flop") G.ball(3.8, 7.2 + t, z * 1.25, 0.55, 1.15, 0.3, ear); // a floppy ear
    else G.pipe([3.9, 8.0 + t, z * 0.7], 0.55, [3.7, 9.7 + t, z * 0.85], 0.06, ear); // a pointed ear
    // Legs and paws (or hooves).
    for (const x of [2.1, -2.2]) {
      G.pipe([x, 3.5 + t, z * 0.9], 0.6, [x + 0.15, 0.5, z * 0.95], 0.42, leg);
      G.ball(x + 0.3, 0.35, z * 0.95, 0.55, 0.35, 0.45, c.horn ? rgb3("#e9d5ff") : leg);
    }
  }
  if (c.tail === "wag") G.pipe([-3.1, 4.8 + t, 0], 0.45, [-4.6, 6.6 + t, 0], 0.22, body);
  if (c.tail === "bushy") {
    G.ball(-4.3, 4.4 + t, 0, 2.0, 0.95, 0.95, body);           // a big bushy tail…
    G.ball(-6.0, 4.3 + t, 0, 0.8, 0.7, 0.7, belly);             // …with a white tip
  }
  if (c.tail === "mane") {
    // A rainbow mane down its neck, and a rainbow tail.
    const rainbow = ["#f472b6", "#fb923c", "#facc15", "#4ade80", "#60a5fa", "#a78bfa"].map(rgb3);
    rainbow.forEach((color, k) => {
      G.ball(3.9 - k * 0.45, 8.3 + t - k * 0.55, 0, 0.55, 0.5, 0.5, color);
      G.ball(-3.4 - k * 0.3, 4.6 + t - k * 0.6, 0, 0.6, 0.55, 0.55, color);
    });
  }
  if (c.horn) G.pipe([4.6, 8.3 + t, 0], 0.38, [5.7, 11 + t, 0], 0.03, rgb3("#facc15")); // the golden horn
  return G.smoothGeometry();
}

// A little green DRAGON, flying head first (toward -z) like the race's birds: a body, and two
// wings that flap (separate shapes: makeBird). Horns, a row of spikes, and a long tail.
function dragonShapes() {
  const k = 0.55;
  const B = new MeshBuilder();
  B.smooth = true;
  const green = rgb3("#16a34a"), belly = rgb3("#fde68a"), spike = rgb3("#facc15"), dark = rgb3("#14532d");
  B.ball(0, 0, 0, 1.3 * k, 1.1 * k, 2.2 * k, green);                          // its body
  B.ball(0, -0.45 * k, -0.1 * k, 1.0 * k, 0.7 * k, 1.9 * k, belly);           // its belly
  B.pipe([0, 0.4 * k, -1.7 * k], 0.7 * k, [0, 1.4 * k, -3.0 * k], 0.5 * k, green); // its neck
  B.ball(0, 1.6 * k, -3.5 * k, 0.8 * k, 0.7 * k, 0.95 * k, green);           // its head
  B.ball(0, 1.35 * k, -4.35 * k, 0.55 * k, 0.42 * k, 0.65 * k, green);       // its snout
  for (const s of [-1, 1]) {
    B.ball(s * 0.45 * k, 1.95 * k, -3.8 * k, 0.17 * k, 0.17 * k, 0.12 * k, rgb3("#facc15")); // an eye
    B.ball(s * 0.18 * k, 1.5 * k, -4.95 * k, 0.08 * k, 0.08 * k, 0.06 * k, dark);            // a nostril
    B.pipe([s * 0.35 * k, 2.1 * k, -3.2 * k], 0.18 * k, [s * 0.55 * k, 2.9 * k, -2.5 * k], 0.03 * k, belly); // a horn
    B.pipe([s * 0.7 * k, -0.6 * k, -1.0 * k], 0.3 * k, [s * 0.8 * k, -1.3 * k, -1.4 * k], 0.15 * k, green); // front legs, tucked
    B.pipe([s * 0.8 * k, -0.6 * k, 1.1 * k], 0.35 * k, [s * 0.9 * k, -1.2 * k, 1.8 * k], 0.15 * k, green);  // back legs
  }
  for (let n = 0; n < 4; n++) B.pipe([0, 1.0 * k, (-1.2 + n * 0.8) * k], 0.22 * k, [0, 1.55 * k, (-1.0 + n * 0.8) * k], 0.02 * k, spike); // spikes along its back
  B.pipe([0, 0, 2.0 * k], 0.7 * k, [0, -0.2 * k, 4.0 * k], 0.35 * k, green); // its tail…
  B.pipe([0, -0.2 * k, 4.0 * k], 0.35 * k, [0, 0.3 * k, 5.6 * k], 0.1 * k, green);
  B.ball(0, 0.35 * k, 5.8 * k, 0.45 * k, 0.12 * k, 0.5 * k, spike);         // …with a pointed tip
  const body = B.smoothGeometry();
  const wing = (side) => {
    const W = new MeshBuilder();
    W.smooth = true;
    W.ball(side * 2.0 * k, 0.2 * k, 0.4 * k, 2.1 * k, 0.12 * k, 1.4 * k, rgb3("#22c55e"));
    W.ball(side * 3.9 * k, 0.3 * k, 0.9 * k, 1.1 * k, 0.1 * k, 1.0 * k, dark);
    return W.smoothGeometry();
  };
  return { body, left: wing(-1), right: wing(1), size: k };
}

// A picture of a rider in this look, as it looks in the race (for the "My look" picker).
// Returns a canvas, or null if 3D drawing doesn't work on this phone.
function race3dLookPicture(look, color, size) {
  if (typeof THREE === "undefined") return null;
  const w3 = world3d;
  if (!w3.lookPreview) {
    const canvas = document.createElement("canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xe9f2ff, 0xa9b4cc, 0.85));
    const sun = new THREE.DirectionalLight(0xfff1d6, 0.6);
    sun.position.set(0.75, 0.9, -0.35);
    scene.add(sun);
    w3.lookPreview = { canvas, renderer, scene, camera: new THREE.PerspectiveCamera(30, 1, 0.5, 200) };
  }
  const P = w3.lookPreview, px = size * 2;
  P.renderer.setSize(px, px, false);
  const model = makeSled(color, look, P.scene);
  model.userData.shadow.visible = false;
  model.userData.gait = 1.4;
  animateSled(model, 0.6, 0.5, 0, 0); // (the horse in mid-stride, the birds round the wizard's head)
  // Seen from the front, a little to one side and from above, so you see the rider's face.
  const box = new THREE.Box3().setFromObject(model), mid = new THREE.Vector3(), dims = new THREE.Vector3();
  box.getCenter(mid); box.getSize(dims);
  const far = Math.max(dims.x, dims.y, dims.z) * (model.userData.pets.length ? 2.05 : 1.75); // (a pet makes it wider: stand back a bit more)
  P.camera.position.set(mid.x + far * 0.55, mid.y + far * 0.42, mid.z - far * 0.72);
  P.camera.lookAt(mid);
  P.renderer.render(P.scene, P.camera);
  const out = document.createElement("canvas");
  out.width = out.height = px;
  out.getContext("2d").drawImage(P.canvas, 0, 0);
  P.scene.remove(model);
  model.traverse((o) => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); });
  return out;
}

// A picture of just one ANIMAL (rules.js PETS), for the shop's Animals tab: no rider, no sled
// (Daniel 2026-12-12). Drawn like race3dLookPicture, seen a little from the front and the side.
function race3dPetPicture(id, size) {
  if (typeof THREE === "undefined") return null;
  race3dLookPicture("none", "#2563eb", 8); // (sets up the little picture-drawing stage, the first time)
  const P = world3d.lookPreview, px = size * 2;
  P.renderer.setSize(px, px, false);
  const holder = new THREE.Group();
  const pet = makePet(id, holder);
  if (!pet) return null;
  pet.x = 0; pet.z = 0; pet.y = 0;
  pet.mesh.position.set(0, 0, 0);
  animatePet(pet, 0.6, 0.4, 0.05, 0); // (mid-stride, or wings half open)
  P.scene.add(holder);
  const box = new THREE.Box3().setFromObject(holder), mid = new THREE.Vector3(), dims = new THREE.Vector3();
  box.getCenter(mid); box.getSize(dims);
  const far = Math.max(dims.x, dims.y, dims.z) * 2.2;
  P.camera.position.set(mid.x + far * 0.62, mid.y + far * 0.32, mid.z - far * 0.72);
  P.camera.lookAt(mid);
  P.renderer.render(P.scene, P.camera);
  const out = document.createElement("canvas");
  out.width = out.height = px;
  out.getContext("2d").drawImage(P.canvas, 0, 0);
  P.scene.remove(holder);
  return out;
}

// Put a sled model where its sled is. o = {
//   along, side:  where it is (like a sled's y and x)
//   turn:         which way it points compared to the path (radians, plus = right)
//   air:          how high it is flying (track units; 0 = on the ground)
//   spin:         how far round it has spun after being hit (radians)
//   float:        true = it is floating in the Kinneret
//   speed:        0 … 1;  wobble: rocking after a crash
// }
// The sled SITS on the ground under it: we look how high the ground is under its nose, its
// tail and its two runners, and tip the sled to match (nose down on a slope, leaning where
// the ground leans, nose up on a ramp). It does not lean over just because it is turning.
// In the air its nose follows its flight: up on the way up, down on the way down.
const SPOT = {}, NOSE = {}, LEFT = {}, RIGHT = {};
function poseSled(sled, o, time, dt) {
  const u = sled.userData;
  const c = Math.cos(o.turn), s = Math.sin(o.turn);
  const len = RACE.sledLength, wide = 300; // (track units: nose to tail, and from the middle to a runner)
  pathSpot(o.along + c * len, o.side + s * len / RACE.roadWidth, NOSE);
  pathSpot(o.along + c * len / 2 + s * wide, o.side + (s * len / 2 - c * wide) / RACE.roadWidth, LEFT);
  pathSpot(o.along + c * len / 2 - s * wide, o.side + (s * len / 2 + c * wide) / RACE.roadWidth, RIGHT);
  pathSpot(o.along, o.side, SPOT); // (last, so SPOT is left holding the sled's own spot)
  // Off the path (or pointing right across it): look at the ground on the MAP instead, straight
  // ahead of the sled and to its two sides, whichever way it points.
  const here = TRACK.segments[Math.min(TRACK.segments.length - 1, SPOT.index)];
  if (Math.abs(o.side) > here.width + (o.side > 0 ? here.roomR : here.roomL) || Math.abs(o.turn) > 1.2) {
    const H = SPOT.heading + o.turn, fx = Math.sin(H), fz = -Math.cos(H), rx = Math.cos(H), rz = Math.sin(H), l3 = len * U3;
    NOSE.y = worldHeight(SPOT.x + fx * l3, SPOT.z + fz * l3, SPOT.index);
    LEFT.y = worldHeight(SPOT.x + fx * l3 / 2 - rx * 3, SPOT.z + fz * l3 / 2 - rz * 3, SPOT.index);
    RIGHT.y = worldHeight(SPOT.x + fx * l3 / 2 + rx * 3, SPOT.z + fz * l3 / 2 + rz * 3, SPOT.index);
  }
  const air = (o.air || 0) * U3;
  let y = SPOT.y + air, pitch, roll;
  if (o.float) {
    // Bobbing in the lake, half under the water.
    y = P3.lakeY - 1.1 + Math.sin(time * 2.4) * 0.18;
    pitch = Math.sin(time * 1.7) * 0.05;
    roll = Math.sin(time * 2.1 + 1) * 0.07;
  } else if (air > 0.3) {
    const rising = dt > 0 && u.lastY !== undefined ? (y - u.lastY) / dt : 0;
    pitch = Math.max(-0.55, Math.min(0.55, Math.atan2(rising, Math.max(8, (o.speed || 0) * RACE.maxSpeed * U3))));
    roll = 0;
  } else {
    pitch = Math.atan2(NOSE.y - SPOT.y, len * U3);
    roll = Math.atan2(RIGHT.y - LEFT.y, wide * 2 * U3);
  }
  // (Tipping smoothly, not in jerks.)
  const ease = u.pitch === undefined || dt <= 0 ? 1 : Math.min(1, dt * 12);
  u.pitch = (u.pitch || 0) + (pitch - (u.pitch || 0)) * ease;
  u.roll = (u.roll || 0) + (roll - (u.roll || 0)) * ease;
  u.lastY = y;
  const wobble = o.wobble || 0;
  sled.position.set(SPOT.x, y + 0.05, SPOT.z);
  sled.rotation.y = -(SPOT.heading + o.turn) + wobble - (o.spin || 0);
  sled.rotation.x = u.pitch + Math.abs(wobble) * 0.5; // (kicked up by a crash)
  // (Skis and a snowboard lean over into a turn: RIDE_LEAN. Plus = steering right = the right side dips.)
  u.leanNow = (u.leanNow || 0) + ((o.air > 30 ? 0 : -(o.carve || 0) * (u.lean || 0)) - (u.leanNow || 0)) * (dt > 0 ? Math.min(1, dt * 8) : 1);
  sled.rotation.z = u.roll + wobble * 0.6 + u.leanNow;
  // Skis: the skis (and boots) turn further into the bend than the sled goes, and the rider's body
  // turns back a little, so the body turns less than the feet (Daniel 2026-12-13). Plus = steering right.
  if (u.skis) {
    u.twistNow = (u.twistNow || 0) + ((o.air > 30 ? 0 : (o.carve || 0)) - (u.twistNow || 0)) * (dt > 0 ? Math.min(1, dt * 8) : 1);
    for (const ski of u.skis) ski.rotation.y = -u.twistNow * SKI_TWIST.feet;
    u.bodyPivot.rotation.y = u.twistNow * SKI_TWIST.body;
  }
  u.flagHolder.rotation.y = 0.7 + Math.sin(time * 9) * 0.25;
  animateSled(sled, time, o.speed || 0, dt, o.air || 0); // (wheels, legs, birds)
  // Its shadow stays on the ground while it flies (and gets smaller the higher it is).
  u.shadow.visible = !o.float;
  u.shadow.position.y = 0.1 - air;
  u.shadow.scale.setScalar(Math.max(0.45, 1 - air / 22));
  sled.visible = true;
}

// A name floating over another player's sled.
function nameLabel(name) {
  const w3 = world3d;
  if (w3.labels.has(name)) return w3.labels.get(name);
  const c = document.createElement("canvas");
  c.width = 256; c.height = 64;
  const g = c.getContext("2d");
  g.font = "800 40px Rubik, Arial, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 7; g.strokeStyle = "rgba(15, 23, 42, 0.85)"; g.lineJoin = "round";
  g.strokeText(name, 128, 34, 240);
  g.fillStyle = "#ffffff";
  g.fillText(name, 128, 34, 240);
  const picture = new THREE.CanvasTexture(c);
  picture.generateMipmaps = false; picture.minFilter = THREE.LinearFilter;
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: picture, depthWrite: false }));
  label.scale.set(8, 2, 1);
  w3.scene.add(label);
  w3.labels.set(name, label);
  return label;
}

// ---------- Banana peels, mangoes, rimonim… and mountain goats ----------
// A mountain goat wanders about on the path (race-game.js says where: it is one of the "things").
// A banana peel lies on the snow. A mango tumbles through the air, down the path. A rimon
// (a pomegranate grenade) flies in an arc when thrown, or lies waiting when dropped.
// (Where they are comes from the referee.)

function makeItems() {
  const w3 = world3d;
  // A rimon: a round red pomegranate with its little crown on top.
  const R = new MeshBuilder();
  R.smooth = true;
  R.ball(0, 0, 0, 1.7, 1.6, 1.7, rgb3("#be123c"));
  R.ball(0.5, 0.5, 0.9, 0.7, 0.6, 0.5, rgb3("#e11d48"));
  R.pipe([0, 1.45, 0], 0.42, [0, 2.0, 0], 0.62, rgb3("#9f1239"));
  for (let k = 0; k < 5; k++) {
    const an = k / 5 * Math.PI * 2;
    R.pipe([Math.cos(an) * 0.55, 1.95, Math.sin(an) * 0.55], 0.2, [Math.cos(an) * 0.85, 2.5, Math.sin(an) * 0.85], 0.03, rgb3("#881337"));
  }
  w3.rimonShape = R.smoothGeometry();
  // A mountain goat (an ibex), nose toward +x: a sturdy tan body, a pale belly, dark legs,
  // a little beard and two big horns curving back.
  const G = new MeshBuilder();
  G.smooth = true;
  const tan = rgb3("#b08a5a"), cream = rgb3("#e9dcc0"), brown = rgb3("#5b4636"), horn = rgb3("#4a443e");
  G.ball(0, 4.7, 0, 3.7, 2.2, 1.9, tan);
  G.ball(0.2, 3.7, 0, 3.0, 1.3, 1.5, cream);
  G.pipe([2.3, 5.2, 0], 1.35, [4.1, 7.7, 0], 0.95, tan);
  G.ball(4.7, 8.2, 0, 1.5, 1.05, 0.95, tan);
  G.ball(5.9, 7.7, 0, 0.85, 0.62, 0.62, cream);
  G.ball(6.55, 7.75, 0, 0.22, 0.2, 0.3, brown);                 // its nose
  G.pipe([5.5, 7.1, 0], 0.32, [5.2, 5.9, 0], 0.04, brown);       // its beard
  G.ball(-3.75, 5.7, 0, 0.55, 0.5, 0.42, cream);                // its little tail
  for (const z of [-1, 1]) {
    G.ball(5.3, 8.55, z * 0.72, 0.16, 0.16, 0.12, [0.05, 0.05, 0.05]); // an eye
    G.ball(4.1, 8.7, z * 1.05, 0.55, 0.26, 0.3, tan);                  // an ear
    // A horn: up, back and down again, getting thinner.
    G.pipe([4.5, 9.0, z * 0.5], 0.36, [3.6, 10.8, z * 0.8], 0.3, horn);
    G.pipe([3.6, 10.8, z * 0.8], 0.3, [2.3, 11.4, z * 1.0], 0.2, horn);
    G.pipe([2.3, 11.4, z * 1.0], 0.2, [1.3, 10.6, z * 1.15], 0.03, horn);
    // Legs and hooves.
    for (const x of [2.3, -2.5]) {
      G.pipe([x, 3.6, z * 1.0], 0.55, [x + 0.15, 0.5, z * 1.05], 0.33, brown);
      G.ball(x + 0.2, 0.3, z * 1.05, 0.45, 0.32, 0.4, [0.12, 0.1, 0.09]);
    }
  }
  w3.goatShape = G.smoothGeometry();
  // A banana peel: four flaps lying open on the snow, and the stalk standing up.
  const P = new MeshBuilder(), yellow = rgb3("#facc15"), pale = rgb3("#fef3c7");
  for (let k = 0; k < 4; k++) {
    const an = k / 4 * Math.PI * 2 + 0.4, c = Math.cos(an), s = Math.sin(an);
    P.tube([c * 0.3, 1.2, s * 0.3], 0.5, [c * 1.6, 0.8, s * 1.6], 0.45, 5, yellow);
    P.tube([c * 1.6, 0.8, s * 1.6], 0.45, [c * 2.6, 0.15, s * 2.6], 0.14, 5, k % 2 ? yellow : pale, true);
  }
  P.tube([0, 1.0, 0], 0.55, [0, 2.0, 0], 0.32, 5, yellow);
  P.tube([0, 2.0, 0], 0.32, [0.15, 2.6, 0], 0.24, 5, rgb3("#713f12"), true);
  w3.bananaShape = P.geometry();
  // A mango: orange with a red cheek, a short stalk and a green leaf.
  const M = new MeshBuilder();
  M.blob(0, 0, 0, 1.5, 1.9, 1.4, rgb3("#fb923c"), 3, 0.12, rgb3("#ef4444"));
  M.blob(0.5, -0.8, 0.3, 0.9, 0.9, 0.9, rgb3("#fbbf24"), 5, 0.1);
  M.tube([0, 1.8, 0], 0.16, [0.1, 2.5, 0], 0.12, 4, rgb3("#713f12"), true);
  M.tri([0.1, 2.4, 0], [1.3, 2.9, 0.3], [0.9, 2.2, -0.3], rgb3("#16a34a"));
  w3.mangoShape = M.geometry();
  // A penguin lying on its belly, sliding head first (its beak points toward -z, the way it goes):
  // a black back, a white front, an orange beak and feet, and its flippers held out like wings.
  const N = new MeshBuilder();
  N.smooth = true;
  const black = rgb3("#1f2937"), white = rgb3("#f8fafc"), beak = rgb3("#f59e0b");
  N.ball(0, 1.15, 0, 1.45, 1.05, 2.6, black);                 // its body, long and low
  N.ball(0, 0.75, -0.2, 1.2, 0.7, 2.3, white);                // its white belly underneath
  N.ball(0, 1.45, -2.65, 1.05, 0.95, 1.0, black);             // its head, lifted to look ahead
  N.ball(0, 1.3, -3.05, 0.8, 0.62, 0.6, white);               // its white face
  N.pipe([0, 1.3, -3.4], 0.32, [0, 1.15, -4.25], 0.04, beak); // its beak
  for (const s of [-1, 1]) {
    N.ball(s * 0.45, 1.75, -3.25, 0.17, 0.17, 0.12, [0.03, 0.03, 0.03]); // an eye
    N.pipe([s * 1.2, 1.2, -0.8], 0.42, [s * 2.7, 0.75, 0.3], 0.14, black);  // a flipper, held out
    N.pipe([s * 0.5, 0.9, 2.3], 0.3, [s * 0.75, 0.75, 3.2], 0.16, beak);    // a foot, trailing behind
  }
  w3.penguinShape = N.smoothGeometry();
  // Two BIRDS, flying head first (beak toward -z): a body, and two wings that flap (separate
  // shapes, so they can move: makeBird). A grey city PIGEON with a shiny green-and-purple neck,
  // and a big brown EAGLE with a white head, a yellow beak and yellow feet held out to grab a sled.
  w3.pigeonShapes = birdShapes({ size: 0.9, body: "#94a3b8", belly: "#cbd5e1", head: "#64748b", neck: "#4d7c6f", neck2: "#7c5a8a", beak: "#475569", wing: "#a3b1c2", tip: "#334155", eye: "#f97316", feet: "#e11d48" });
  w3.eagleShapes = birdShapes({ size: 1.05, body: "#5b3a1e", belly: "#6f4826", head: "#f8fafc", beak: "#f59e0b", wing: "#4a2f17", tip: "#2a1a0c", eye: "#facc15", feet: "#f59e0b", talons: true });
}

// The shapes of one bird (see makeItems). c = its colors and size.
function birdShapes(c) {
  const k = c.size;
  const B = new MeshBuilder();
  B.smooth = true;
  B.ball(0, 0, 0, 0.95 * k, 0.85 * k, 2.1 * k, rgb3(c.body));               // its body
  B.ball(0, -0.35 * k, -0.2 * k, 0.8 * k, 0.55 * k, 1.7 * k, rgb3(c.belly)); // its belly
  if (c.neck) {
    B.ball(0, 0.35 * k, -1.55 * k, 0.75 * k, 0.7 * k, 0.6 * k, rgb3(c.neck));  // a shiny neck…
    B.ball(0, 0.2 * k, -1.35 * k, 0.7 * k, 0.6 * k, 0.45 * k, rgb3(c.neck2)); // …green and purple
  }
  B.ball(0, 0.55 * k, -2.05 * k, 0.72 * k, 0.68 * k, 0.75 * k, rgb3(c.head)); // its head
  B.pipe([0, 0.45 * k, -2.65 * k], 0.24 * k, [0, 0.2 * k, -3.35 * k], 0.04 * k, rgb3(c.beak)); // its beak
  for (const s of [-1, 1]) {
    B.ball(s * 0.42 * k, 0.75 * k, -2.35 * k, 0.15 * k, 0.15 * k, 0.12 * k, rgb3(c.eye));
    B.ball(s * 0.47 * k, 0.77 * k, -2.4 * k, 0.07 * k, 0.07 * k, 0.06 * k, [0.03, 0.03, 0.03]);
    if (c.talons) B.pipe([s * 0.45 * k, -0.5 * k, 0.2 * k], 0.22 * k, [s * 0.55 * k, -1.7 * k, 0.35 * k], 0.14 * k, rgb3(c.feet)); // legs held down, to grab a sled
    else B.pipe([s * 0.3 * k, -0.6 * k, 0.9 * k], 0.12 * k, [s * 0.32 * k, -0.7 * k, 1.6 * k], 0.06 * k, rgb3(c.feet)); // little feet tucked back
  }
  B.ball(0, 0.05 * k, 2.35 * k, 0.85 * k, 0.16 * k, 1.05 * k, rgb3(c.tip)); // its tail fan
  const body = B.smoothGeometry();
  // A wing, from the shoulder (at 0, 0, 0) out to one side (side = 1: +x), with a darker tip.
  const wing = (side) => {
    const W = new MeshBuilder();
    W.smooth = true;
    W.ball(side * 1.9 * k, 0, 0.1 * k, 1.9 * k, 0.13 * k, 1.05 * k, rgb3(c.wing));
    W.ball(side * 3.7 * k, 0, 0.35 * k, 1.0 * k, 0.1 * k, 0.75 * k, rgb3(c.tip));
    return W.smoothGeometry();
  };
  return { body, left: wing(-1), right: wing(1), size: k };
}

// A bird to put in the world: a group of its body and two wings (they flap: updateItems).
function makeBird(shapes) {
  const w3 = world3d;
  const group = new THREE.Group();
  group.add(new THREE.Mesh(shapes.body, w3.smoothPaint));
  for (const key of ["left", "right"]) {
    const wing = new THREE.Mesh(shapes[key], w3.smoothPaint);
    wing.position.set((key === "left" ? -0.55 : 0.55) * shapes.size, 0.35 * shapes.size, -0.3 * shapes.size);
    group.add(wing);
  }
  return group;
}

// Every frame: put each peel, mango and rimon where it is.
function updateItems(view) {
  const w3 = world3d;
  const live = new Set();
  for (const thing of view.things || []) {
    let mesh = w3.things.get(thing.id);
    if (!mesh) {
      mesh = thing.kind === "pigeon" ? makeBird(w3.pigeonShapes)
        : thing.kind === "eagle" ? makeBird(w3.eagleShapes)
        : thing.kind === "goat" ? new THREE.Mesh(w3.goatShape, w3.smoothPaint)
        : thing.kind === "rimon" ? new THREE.Mesh(w3.rimonShape, w3.smoothPaint)
        : thing.kind === "penguin" ? new THREE.Mesh(w3.penguinShape, w3.smoothPaint)
        : thing.kind === "corn" ? new THREE.Mesh(cornShape(), w3.smoothPaint)
        : new THREE.Mesh(thing.kind === "banana" ? w3.bananaShape : w3.mangoShape, w3.paint);
      mesh.scale.setScalar(thing.kind === "goat" ? 1.15 : thing.kind === "corn" ? 1.9 : 1.4); // (a bit bigger than life, so you can see it coming)
      w3.scene.add(mesh);
      w3.things.set(thing.id, mesh);
    }
    pathSpot(thing.y, thing.x, SPOT);
    if (thing.kind === "goat") {
      // Walking: it faces the way it is going, and bobs a little with every step.
      // Bumped by a sled: it flies through the air, tumbling over and over.
      const step = view.time * 7 + thing.phase;
      mesh.position.set(SPOT.x, SPOT.y + (thing.air || 0) * U3 + (thing.tumble ? 0 : Math.abs(Math.sin(step)) * 0.3), SPOT.z);
      if (thing.tumble) mesh.rotation.set(thing.tumble * 6, -SPOT.heading, thing.tumble * 8);
      else mesh.rotation.set(0, -SPOT.heading + (thing.facing > 0 ? 0 : Math.PI), Math.sin(step) * 0.05);
    } else if (thing.kind === "banana") {

      mesh.position.set(SPOT.x, SPOT.y + 0.05, SPOT.z);
      mesh.rotation.y = thing.id * 1.7;
    } else if (thing.kind === "pigeon" || thing.kind === "eagle") {
      // Flying head first down the path, flapping. (An eagle holding a sled flaps slowly and hard;
      // a pigeon flaps fast, and tips its head down as it dives onto its sled.)
      const eagle = thing.kind === "eagle";
      const flap = Math.sin(view.time * (eagle ? 7 : 19) + thing.id);
      const up = (thing.air || 0) * U3;
      mesh.position.set(SPOT.x, SPOT.y + 2.5 + up + flap * 0.25, SPOT.z);
      mesh.rotation.set(eagle ? 0.1 : Math.min(0.5, Math.max(0, 1.2 - up * 0.12)) * -0.6, -SPOT.heading, 0);
      mesh.children[1].rotation.z = -flap * (eagle ? 0.55 : 0.75); // (the left wing…
      mesh.children[2].rotation.z = flap * (eagle ? 0.55 : 0.75);  // …and the right one, mirrored)
    } else if (thing.kind === "penguin") {
      // Sliding on its belly down the path, wobbling from side to side. Once it has caught a
      // sled it holds on beside it, turned sideways, pulling it off the path (flippers flapping).
      const wobble = Math.sin(view.time * (thing.dragging ? 22 : 9) + thing.id);
      mesh.position.set(SPOT.x, SPOT.y + 0.05, SPOT.z);
      mesh.rotation.set(0, -SPOT.heading - (thing.dragging ? thing.dir * Math.PI / 2 : 0), wobble * (thing.dragging ? 0.12 : 0.2));
    } else if (thing.kind === "corn") {
      // A corn stalk standing in the snow, swaying a little. Drive over it: food for my farm (race-game.js).
      mesh.position.set(SPOT.x, SPOT.y, SPOT.z);
      mesh.rotation.set(Math.sin(view.time * 2.2 + (thing.phase || 0)) * 0.06, -SPOT.heading, Math.sin(view.time * 1.7 + (thing.phase || 0)) * 0.08); // (phase: a number, so stalks sway out of step. The id is a word like "corn3")
    } else if (thing.kind === "rimon") {
      // Flying: up in its arc, tumbling. Lying in wait: on the snow, rocking a little.
      const up = (thing.air || 0) * U3;
      mesh.position.set(SPOT.x, SPOT.y + 2.2 + up, SPOT.z);
      if (up > 0.2) mesh.rotation.set(-view.time * 11, -SPOT.heading, 0);
      else mesh.rotation.set(0, thing.id * 1.3, Math.sin(view.time * 5 + thing.id) * 0.18);
    } else {
      mesh.position.set(SPOT.x, SPOT.y + 2.6 + Math.sin(view.time * 9 + thing.id) * 0.5, SPOT.z);
      mesh.rotation.set(-view.time * 13, -SPOT.heading, 0);
    }
    live.add(thing.id);
  }
  for (const [id, mesh] of w3.things) {
    if (live.has(id)) continue;
    w3.scene.remove(mesh); // (its shape is shared with the others, so that stays)
    w3.things.delete(id);
  }
}

// A CORN STALK (Daniel 2026-12-12): food for my farm. It pops up just ahead of my sled when I
// get a question right the first time; I drive over it to collect it (race-game.js: corn).
// A tall green stalk with long leaves, a big yellow cob in its green husk, and a tassel on top.
function cornShape() {
  const w3 = world3d;
  if (w3.cornShape) return w3.cornShape;
  const B = new MeshBuilder();
  B.smooth = true;
  const stalk = rgb3("#4d9a2f"), leaf = rgb3("#63b33d"), cob = rgb3("#facc15"), husk = rgb3("#86c35a"), tassel = rgb3("#d6a84a");
  B.pipe([0, 0, 0], 0.22, [0, 4.6, 0], 0.1, stalk, true, 8);
  for (const [y, a, len] of [[1.0, 0.4, 1.9], [1.7, 2.6, 2.1], [2.6, 4.4, 1.7], [3.4, 1.4, 1.4]]) {
    const dx = Math.cos(a), dz = Math.sin(a);
    B.pipe([0, y, 0], 0.16, [dx * len * 0.6, y + 0.7, dz * len * 0.6], 0.12, leaf, false, 6);
    B.pipe([dx * len * 0.6, y + 0.7, dz * len * 0.6], 0.12, [dx * len, y + 0.2, dz * len], 0.02, leaf, false, 6);
  }
  B.ball(0.42, 2.5, 0, 0.42, 0.95, 0.42, cob, 8, 12);
  B.pipe([0.1, 1.5, 0], 0.3, [0.5, 2.3, 0.12], 0.36, husk, false, 8);
  B.pipe([0.1, 1.5, 0], 0.3, [0.38, 2.4, -0.2], 0.3, husk, false, 8);
  for (let k = 0; k < 5; k++) B.pipe([0, 4.5, 0], 0.05, [Math.cos(k * 1.3) * 0.6, 5.3, Math.sin(k * 1.3) * 0.6], 0.02, tassel, false, 4);
  w3.cornShape = B.smoothGeometry();
  return w3.cornShape;
}

// A sled just came down: a puff of snow where it landed, or (water = true) a big splash in the lake.
// Called by race-game.js. along, side = where (like a sled's y and x).
function race3dSplash(along, side, water) {
  if (!world3d.ready) return;
  pathSpot(along, side, SPOT);
  const fx = Math.sin(SPOT.heading), fz = -Math.cos(SPOT.heading);
  const x = SPOT.x + fx * 4.5, z = SPOT.z + fz * 4.5, y = water ? P3.lakeY - 0.4 : SPOT.y + 0.3;
  const color = water ? SPRAY_WATER : P3.sand[SPOT.index] > 0.5 ? SPRAY_SAND : P3.snow[SPOT.index] > 0.3 ? SPRAY_SNOW : SPRAY_DUST;
  for (let k = water ? 190 : 45; k > 0; k--) {
    const an = Math.random() * Math.PI * 2, out = water ? 3 + Math.random() * 15 : 3 + Math.random() * 8, from = Math.random() * 3.5;
    addSpray(x + Math.cos(an) * from, y, z + Math.sin(an) * from,
      Math.cos(an) * out + fx * 6, water ? 7 + Math.random() * 24 : 1.5 + Math.random() * 6, Math.sin(an) * out + fz * 6,
      water ? 0.9 + Math.random() * 0.9 : 0.45 + Math.random() * 0.4, water ? 1.8 + Math.random() * 2.6 : 1.4 + Math.random() * 1.4, 3, 0.95, color);
  }
}

// A rimon just blew up there: a ball of red and orange (pomegranate seeds!) with snow thrown up around it.
// Called by race-game.js. along, side = where (like a sled's y and x).
function race3dBoom(along, side) {
  if (!world3d.ready) return;
  pathSpot(along, side, SPOT);
  const x = SPOT.x, y = SPOT.y + 1, z = SPOT.z;
  const ground = P3.sand[SPOT.index] > 0.5 ? SPRAY_SAND : P3.snow[SPOT.index] > 0.3 ? SPRAY_SNOW : SPRAY_DUST;
  const big = RACE.rimonBlast / 0.9; // (the blast reaches further than it used to: so does the burst)
  for (let k = 0; k < 220; k++) {
    const an = Math.random() * Math.PI * 2, out = (4 + Math.random() * 22) * big, r = Math.random();
    addSpray(x + Math.cos(an) * Math.random() * 2, y + Math.random() * 2, z + Math.sin(an) * Math.random() * 2,
      Math.cos(an) * out, 4 + Math.random() * 20, Math.sin(an) * out,
      0.5 + Math.random() * 0.7, 1.6 + Math.random() * 2.2, 3, 0.95, r < 0.4 ? SPRAY_RED : r < 0.65 ? SPRAY_FIRE : ground);
  }
}

// ---------- Snow spray ----------
// Real snow flies up when a sled cuts through it. Here that's hundreds of soft little puffs:
// each one is thrown up and out from a runner, keeps some of the sled's speed, slows down in
// the air, falls, grows and fades away. Powder trails behind every moving sled; turning
// throws a big sheet of snow out from the outside runner; deep snow flies up all around.
// (Crashing into a tree uses the same puffs: snow up high, leaves and dust lower down.)

const SPRAY_MAX = 450; // the most puffs in the air at once
const SPRAY_SNOW = [1, 1, 1], SPRAY_DUST = rgb3("#cdbf9a"), SPRAY_SAND = rgb3("#e6d6a4"), SPRAY_LEAF = rgb3("#b9c79a");
const SPRAY_RED = rgb3("#e11d48"), SPRAY_FIRE = rgb3("#fb923c"); // a rimon blowing up
const SPRAY_WATER = rgb3("#cfe8ff"), SPRAY_BLUE = rgb3("#38bdf8"), SPRAY_GOLD = rgb3("#fbbf24"); // the splash in the lake; the carve boost getting ready

function makeSpray() {
  const w3 = world3d;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SPRAY_MAX * 3), 3));
  geo.setAttribute("tint", new THREE.BufferAttribute(new Float32Array(SPRAY_MAX * 3), 3)); // each puff's color
  geo.setAttribute("look", new THREE.BufferAttribute(new Float32Array(SPRAY_MAX * 2), 2)); // each puff's size, and how see-through it is
  // A tiny program for the graphics chip: draw each puff as a soft round dot, smaller when
  // it's further away, white on top and a little blue underneath (so it shows up against white snow).
  w3.sprayPaint = new THREE.ShaderMaterial({
    uniforms: { scale: { value: 500 } },
    vertexShader: [
      "attribute vec3 tint; attribute vec2 look; uniform float scale;",
      "varying vec3 vTint; varying float vAlpha;",
      "void main() {",
      "  vTint = tint; vAlpha = look.y;",
      "  vec4 mv = modelViewMatrix * vec4(position, 1.0);",
      "  gl_PointSize = min(look.x * scale / max(1.0, -mv.z), scale * 0.3);",
      "  gl_Position = projectionMatrix * mv;",
      "}"].join("\n"),
    fragmentShader: [
      "varying vec3 vTint; varying float vAlpha;",
      "void main() {",
      "  vec2 q = gl_PointCoord - 0.5;",
      "  float a = (1.0 - smoothstep(0.3, 1.0, length(q) * 2.0)) * vAlpha;",
      "  if (a < 0.02) discard;",
      "  float top = 1.0 - smoothstep(-0.25, 0.4, q.y);",
      "  gl_FragColor = vec4(mix(vTint * vec3(0.64, 0.75, 0.93), vTint, top), a);",
      "}"].join("\n"),
    transparent: true, depthWrite: false,
  });
  w3.sprayPoints = new THREE.Points(geo, w3.sprayPaint);
  w3.sprayPoints.frustumCulled = false;
  w3.sprayPoints.renderOrder = 5; // (drawn after the ground and the tracks)
  w3.scene.add(w3.sprayPoints);
}

// One new puff: where it starts, how fast it flies (3D units per second), how long it lives
// (seconds), how big it is and how fast it grows, how solid it looks (0 … 1) and its color.
function addSpray(x, y, z, vx, vy, vz, life, size, grow, alpha, color) {
  const list = world3d.spray;
  if (list.length < SPRAY_MAX) list.push({ x, y, z, vx, vy, vz, age: 0, life, size, grow, alpha, color });
}

// Every frame: the puffs fly, slow down, fall, grow and fade. Then they're handed to the graphics chip.
function updateSpray(dt) {
  const w3 = world3d, list = w3.spray, geo = w3.sprayPoints.geometry;
  const pos = geo.attributes.position.array, tint = geo.attributes.tint.array, look = geo.attributes.look.array;
  const drag = Math.max(0, 1 - 1.3 * dt);
  let n = 0;
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    p.age += dt;
    if (p.age >= p.life) continue; // (melted away)
    p.vx *= drag; p.vz *= drag; p.vy = p.vy * drag - 18 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    p.size += p.grow * dt;
    pos[n * 3] = p.x; pos[n * 3 + 1] = p.y; pos[n * 3 + 2] = p.z;
    tint[n * 3] = p.color[0]; tint[n * 3 + 1] = p.color[1]; tint[n * 3 + 2] = p.color[2];
    look[n * 2] = p.size; look[n * 2 + 1] = p.alpha * (1 - p.age / p.life);
    list[n++] = p;
  }
  list.length = n;
  geo.setDrawRange(0, n);
  geo.attributes.position.needsUpdate = geo.attributes.tint.needsUpdate = geo.attributes.look.needsUpdate = true;
  w3.sprayPoints.visible = n > 0;
}

// Snow flying up from one sled. pointing = which way the sled points (radians); speed = 0 … 1;
// carve = how hard it is being steered right now (-1 … 1); deep = off the path, in deep snow;
// index = which piece of path it's on; amount = 1 for my sled, less for the others;
// charge = the carve boost building up (0 = no, 1 = ready: blue snow, 2 = even better: golden snow).
function sledSpray(sled, pointing, speed, carve, deep, index, dt, amount, charge) {
  if (speed < 0.08 || dt <= 0) return;
  const fx = Math.sin(pointing), fz = -Math.cos(pointing); // forward
  const rx = Math.cos(pointing), rz = Math.sin(pointing);  // to the sled's right
  const px = sled.position.x, py = sled.position.y + 0.3, pz = sled.position.z;
  const v = speed * RACE.maxSpeed * U3; // the sled's speed in 3D units per second
  const color = P3.sand[index] > 0.5 ? SPRAY_SAND : deep && P3.snow[index] < 0.3 ? SPRAY_DUST : SPRAY_SNOW;
  const many = (perSecond) => Math.floor(perSecond * amount * dt + Math.random());
  // 0. The carve boost is ready: bright sparks from the back of both runners.
  if (charge) {
    const glow = charge > 1 ? SPRAY_GOLD : SPRAY_BLUE;
    for (let k = many(90); k > 0; k--) {
      const s = Math.random() < 0.5 ? -1 : 1;
      addSpray(px + rx * s * 2.4, py, pz + rz * s * 2.4, fx * v * 0.7 + rx * s * Math.random() * 5, 2 + Math.random() * 6, fz * v * 0.7 + rz * s * Math.random() * 5,
        0.3 + Math.random() * 0.3, 0.9 + Math.random() * 0.8, 1.2, 1, glow);
    }
  }
  // 1. Powder trailing from the back of both runners, whenever the sled is moving.
  for (let k = many(80 * speed); k > 0; k--) {
    const s = Math.random() < 0.5 ? -1 : 1, keep = 0.55 + Math.random() * 0.25, out = s * Math.random() * 2;
    addSpray(px + rx * s * 2.4, py, pz + rz * s * 2.4, fx * v * keep + rx * out, 1.5 + Math.random() * 3.5, fz * v * keep + rz * out,
      0.45 + Math.random() * 0.45, 1.3 + Math.random() * 1.0, 2.6, 0.75, color);
  }
  // 2. Turning: a sheet of snow thrown out from the OUTSIDE runner (turn right = snow flies left).
  const hard = Math.abs(carve);
  if (hard > 0.08) {
    const side = -Math.sign(carve);
    for (let k = many(270 * hard * (0.3 + speed)); k > 0; k--) {
      const along = Math.random() * 6.5, keep = 0.6 + Math.random() * 0.25, fling = side * (5 + Math.random() * 11) * (0.5 + speed * 0.6);
      addSpray(px + rx * side * 2.6 + fx * along, py, pz + rz * side * 2.6 + fz * along, fx * v * keep + rx * fling, 3 + Math.random() * 8, fz * v * keep + rz * fling,
        0.55 + Math.random() * 0.5, 1.5 + Math.random() * 1.5, 3.4, 0.95, color);
    }
  }
  // 3. Deep snow (off the path): it flies up on both sides, all along the sled.
  if (deep) {
    for (let k = many(200 * (0.3 + speed)); k > 0; k--) {
      const s = Math.random() < 0.5 ? -1 : 1, along = Math.random() * 7.5, keep = 0.55 + Math.random() * 0.3, fling = s * (2 + Math.random() * 7);
      addSpray(px + rx * s * 2.6 + fx * along, py, pz + rz * s * 2.6 + fz * along, fx * v * keep + rx * fling, 4 + Math.random() * 7, fz * v * keep + rz * fling,
        0.5 + Math.random() * 0.5, 1.4 + Math.random() * 1.4, 3, 0.8, color);
    }
  }
}

// The gas gift: big, slow, murky green puffs pour out of the back of the sled and hang in the air.
const SPRAY_GAS = rgb3("#8fa56a"), SPRAY_GAS_DARK = rgb3("#6f8650");
function gasPuffs(sled, pointing, dt) {
  if (dt <= 0) return;
  const fx = Math.sin(pointing), fz = -Math.cos(pointing);
  const px = sled.position.x - fx * 4, py = sled.position.y + 2, pz = sled.position.z - fz * 4;
  for (let k = Math.floor(70 * dt + Math.random()); k > 0; k--) {
    addSpray(px + (Math.random() - 0.5) * 6, py + Math.random() * 3, pz + (Math.random() - 0.5) * 6,
      (Math.random() - 0.5) * 7, 1 + Math.random() * 3.5, (Math.random() - 0.5) * 7,
      1.6 + Math.random() * 1.4, 4 + Math.random() * 4, 5, 0.85, Math.random() < 0.5 ? SPRAY_GAS : SPRAY_GAS_DARK);
  }
}

// ---------- Runner tracks ----------
// Every sled leaves two thin tracks in the snow behind it, which slowly fade away. A track
// is a ribbon through the last few spots the sled was at (a new spot every TRAIL_STEP units).

const TRAIL_POINTS = 44, TRAIL_STEP = 1.8;

function sledTrail(id, sled, groundY, pointing, index, off) {
  const w3 = world3d;
  let trail = w3.trails.get(id);
  if (!trail) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((TRAIL_POINTS - 1) * 12 * 3), 3));
    geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array((TRAIL_POINTS - 1) * 12 * 4), 4)); // (red, green, blue + how solid)
    const mesh = new THREE.Mesh(geo, w3.trailPaint);
    mesh.frustumCulled = false;
    w3.scene.add(mesh);
    trail = { mesh, points: [] };
    w3.trails.set(id, trail);
  }
  const pts = trail.points;
  // (No tracks on the sand of the beach.)
  const here = { x: sled.position.x, y: groundY + 0.08, z: sled.position.z, rx: Math.cos(pointing), rz: Math.sin(pointing), solid: off ? 0 : 1 - P3.sand[index] }; // (off = flying or floating: no tracks)
  // The sled jumped somewhere else (a new race)? Start a new track.
  if (pts.length && Math.hypot(here.x - pts[0].x, here.z - pts[0].z) > 40) pts.length = 0;
  if (pts.length === 0) pts.push(here, Object.assign({}, here));
  // pts[0] is always where the sled is NOW; once it's a step away from the last fixed spot, that becomes a fixed spot too.
  pts[0] = here;
  if (Math.hypot(here.x - pts[1].x, here.z - pts[1].z) > TRAIL_STEP) {
    pts.unshift(Object.assign({}, here));
    if (pts.length > TRAIL_POINTS) pts.pop();
  }
  const pos = trail.mesh.geometry.attributes.position.array, col = trail.mesh.geometry.attributes.color.array;
  let v = 0;
  const corner = (p, runner, edge, fade) => {
    const lat = runner * 2.4 + edge * 0.17;
    pos[v * 3] = p.x + p.rx * lat; pos[v * 3 + 1] = p.y; pos[v * 3 + 2] = p.z + p.rz * lat;
    col[v * 4] = 0.56; col[v * 4 + 1] = 0.67; col[v * 4 + 2] = 0.84; col[v * 4 + 3] = fade * p.solid * 0.55;
    v++;
  };
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const fa = Math.pow(1 - i / (TRAIL_POINTS - 1), 1.6), fb = Math.pow(1 - (i + 1) / (TRAIL_POINTS - 1), 1.6); // fading toward the far end
    for (const runner of [-1, 1]) {
      corner(a, runner, -1, fa); corner(a, runner, 1, fa); corner(b, runner, 1, fb);
      corner(a, runner, -1, fa); corner(b, runner, 1, fb); corner(b, runner, -1, fb);
    }
  }
  trail.mesh.geometry.setDrawRange(0, v);
  trail.mesh.geometry.attributes.position.needsUpdate = trail.mesh.geometry.attributes.color.needsUpdate = true;
  trail.mesh.visible = true;
}

// ---------- Crashing: the tree shakes, and snow (or leaves) bursts off it ----------

// Called by race-game.js when my sled hits something. segIndex + offset say which thing;
// dir = which way my sled was pushed (-1 left, 1 right); time = the game clock;
// soft = true for a bush or a snowman (I ploughed right through it: a much bigger cloud of snow).
function race3dCrash(segIndex, offset, dir, time, soft) {
  const w3 = world3d;
  if (!w3.ready) return;
  const group = w3.pathChunks.get(Math.floor(segIndex / PATH_PIECE));
  const lat = offset * RW3;
  const x = P3.x[segIndex] + P3.cos[segIndex] * lat, z = P3.z[segIndex] + P3.sin[segIndex] * lat, y = stripHeight(segIndex, lat);
  if (group && group.userData.treeMesh) {
    const thing = group.userData.things.find((t) => t.seg === segIndex && t.offset === offset);
    if (thing) w3.shaking = { group, thing, startedAt: time, dx: -dir * P3.cos[segIndex] - P3.sin[segIndex] * 0.6, dz: -dir * P3.sin[segIndex] + P3.cos[segIndex] * 0.6 };
  }
  // A burst of snow up high, of leaves and dust lower down.
  const color = TRACK.segments[segIndex].snow > 0.3 ? SPRAY_SNOW : SPRAY_LEAF;
  const fx = Math.sin(P3.heading[segIndex]), fz = -Math.cos(P3.heading[segIndex]); // (a soft thing's snow flies on down the path, with the sled)
  for (let k = 0; k < (soft ? 150 : 80); k++) {
    addSpray(x + (Math.random() - 0.5) * 4, y + 1 + Math.random() * (soft ? 4 : 9), z + (Math.random() - 0.5) * 4,
      (Math.random() - 0.5) * 18 + (soft ? fx * 22 : 0), 2 + Math.random() * 10, (Math.random() - 0.5) * 18 + (soft ? fz * 22 : 0),
      0.8 + Math.random() * 0.6, 1 + Math.random() * 1.4, 1.6, 0.95, color);
  }
}

function updateCrashEffects(time) {
  const w3 = world3d;
  // The tree rocks back and forth, less and less.
  if (w3.shaking) {
    const { group, thing, startedAt, dx, dz } = w3.shaking;
    const t = time - startedAt;
    const alive = t >= 0 && t < 1.2 && w3.pathChunks.get(Math.floor(thing.seg / PATH_PIECE)) === group;
    const lean = alive ? 0.2 * Math.exp(-4 * t) * Math.cos(t * 20) : 0;
    const still = group.userData.still, attr = group.userData.treeMesh.geometry.attributes.position;
    for (let i = thing.start; i < thing.start + thing.count; i++) {
      const up = Math.max(0, still[i * 3 + 1] - thing.y);
      attr.array[i * 3] = still[i * 3] + dx * lean * up;
      attr.array[i * 3 + 2] = still[i * 3 + 2] + dz * lean * up;
    }
    attr.needsUpdate = true;
    if (!alive) w3.shaking = null;
  }
}

// ---------- Drawing one frame ----------
// view = {
//   along, side:  where my sled is (distance along the path in track units; sideways in road widths)
//   turn:         which way my sled points (radians, plus = right);  viewTurn: how far the camera swings with it
//   racing:       false = no sleds (the lobby: the camera just glides down the path)
//   color:        my sled's color;  bounce: my sled bumping up and down (3D units)
//   wobble:       my sled rocking after a crash;  shake: the camera shaking after a crash (0 … 1)
//   speed, carve, deep:  for the snow spray: how fast I'm going (0 … 1), how hard I'm steering (-1 … 1), am I off the path
//   air, spin, float:    my sled flying (how high), spinning out (how far round), floating in the lake
//   charge:       the carve boost building up (0, 1 or 2)
//   sleds:        the other sleds: [{ id, y, x, turn, color, name, speed, air, spin, float }]
//   things:       banana peels, mangoes, rimonim and goats: [{ id, kind, x, y, air }] (a goat also has facing, tumble, phase)
//   gate:         the question on the next gate ({ number, english, choices, wrong: the lanes I already tried }) or null
//   time:         the game clock
// }
// Returns where my sled is on the screen: { x, y, size } in screen pixels (for the snow spray).
const CAM = {}, LOOK = new (typeof THREE !== "undefined" ? THREE.Vector3 : Object)();
const onScreen = { x: 0, y: 0, size: 100 };

function drawRace3d(view, w, h) {
  const w3 = world3d;
  try {
    if (!w3.ready) initRace3d();
  } catch (error) {
    w3.failed = true;
    hideRace3d();
    reportProblem(error, "3D");
    return null;
  }
  const canvas3d = w3.renderer.domElement;
  if (canvas3d.hidden) canvas3d.hidden = false;

  // Too slow on this phone? Draw fewer dots, then a shorter distance, until it's smooth.
  const now = performance.now(), took = now - w3.lastFrameAt;
  w3.lastFrameAt = now;
  if (took > 36 && took < 250) w3.slowFrames += 1; else w3.slowFrames = Math.max(0, w3.slowFrames - 0.5);
  if (w3.slowFrames > 70 && w3.quality > 0.45) { w3.quality *= 0.8; w3.slowFrames = 0; }
  // How much game time went by since the last picture (for the snow spray).
  const dt = Math.min(0.05, Math.max(0, view.time - (w3.lastTime === undefined ? view.time : w3.lastTime)));
  w3.lastTime = view.time;

  const ratio = Math.max(0.75, Math.min(window.devicePixelRatio || 1, RACE.sharpness) * Math.min(1, w3.quality * 1.25));
  if (w3.w !== w || w3.h !== h || w3.ratio !== ratio) {
    w3.w = w; w3.h = h; w3.ratio = ratio;
    w3.renderer.setPixelRatio(ratio);
    w3.renderer.setSize(w, h, false);
    w3.camera.aspect = w / h;
    w3.camera.fov = w >= h ? RACE.camFov : 80; // (an upright phone sees less to the sides, so it gets a wider lens)
    w3.camera.updateProjectionMatrix();
    // (So a puff of snow is the right size on this screen.)
    w3.sprayPaint.uniforms.scale.value = h * ratio / (2 * Math.tan(w3.camera.fov * Math.PI / 360));
  }
  const reach = RACE.viewDistance * Math.max(0.55, w3.quality); // how far we can see, in 3D units
  w3.scene.fog.near = reach * 0.25;
  w3.scene.fog.far = reach;

  // The camera: behind and well above my sled, looking DOWN at the path ahead, so you can
  // see what is coming (RACE.camBack, camHeight, camAhead). (When the sled points right, the
  // camera swings round behind it, so the world turns around me.)
  pathSpot(view.along, view.side, SPOT);
  const sledX = SPOT.x, sledY = SPOT.y, sledZ = SPOT.z, index = SPOT.index;
  const camHeading = SPOT.heading + (view.viewTurn || 0);
  const fx = Math.sin(camHeading), fz = -Math.cos(camHeading);
  const back = w >= h ? 1 : 1.5; // (an upright phone is narrow, so the camera sits further back)
  const air = (view.air || 0) * U3; // (when my sled flies, the camera rises part of the way with it)
  let camX = sledX - fx * RACE.camBack * back, camZ = sledZ - fz * RACE.camBack * back, camY = sledY + RACE.camHeight * back + air * 0.85;
  // Never inside the mountain (a wall beside a bend, or a hilltop just behind me).
  camY = Math.max(camY, landAt(camX, camZ).h + 2.6);
  if (view.free) {
    // Off the path: the camera looks at the ground ahead of the sled, whichever way it is heading.
    camY = Math.max(camY, worldHeight(camX, camZ, index) + 3.2);
    CAM.y = Math.max(sledY - 12, Math.min(sledY + 4, worldHeight(sledX + fx * RACE.camAhead * U3, sledZ + fz * RACE.camAhead * U3, index))); // (never tipped so far up or down that my sled leaves the picture)
  } else {
    pathSpot(view.along - 1500, view.side, CAM, true);
    camY = Math.max(camY, CAM.y + 3.2);
    pathSpot(view.along + RACE.camAhead, view.side * 0.6, CAM, true);
  }
  const shake = (view.shake || 0) * 0.5;
  w3.camera.position.set(camX + (Math.random() - 0.5) * shake, camY + (Math.random() - 0.5) * shake, camZ);
  LOOK.set(sledX + fx * RACE.camAhead * U3, CAM.y + 1 + air * 0.6, sledZ + fz * RACE.camAhead * U3);
  w3.camera.lookAt(LOOK);
  w3.sky.position.copy(w3.camera.position);

  // Build the world around here (the first time, all of it at once).
  updatePath(index, Math.ceil(reach / SEG3), sledX, sledZ);
  updateLand(camX + fx * reach * 0.35, camZ + fz * reach * 0.35, reach * 0.8, !w3.builtOnce);
  w3.builtOnce = true;

  // Gates: the one my question is on shows the word and the 3 answers; the others show "?".
  for (const gate of w3.gates) {
    gate.group.visible = gate.index > index - 30 && gate.index < index + reach / SEG3 + 20;
    const mine = view.gate && view.gate.number === gate.number ? view.gate : null;
    const shown = mine ? mine.english + "|" + mine.choices.join("|") + "|" + (mine.wrong || []).join("") : "";
    // (A gate my sled has just gone through keeps its words: the camera is behind the sled, so it
    // still sees that gate for a moment. Before, it turned to "?" right in front of me. Bug report 2026-12-12.)
    const passed = !mine && gate.shown && gate.index <= index + 1;
    if (shown !== gate.shown && !passed) {
      gate.shown = shown;
      const u = gate.board.userData;
      paintGate(u.g, u.pxWide, u.pxTall, mine);
      u.picture.needsUpdate = true;
    }
  }
  for (const sign of w3.signs) sign.group.visible = sign.index > index - 30 && sign.index < index + reach / SEG3 + 20;
  updateItems(view);

  // The sleds.
  const seen = new Set();
  const place = (id, color, o, name, carve, deep, amount, charge) => {
    let sled = w3.sleds.get(id);
    const look = o.look || "none";
    if (sled && (sled.userData.color !== color || sled.userData.look !== look)) { disposeGroup(sled); sled = null; }
    if (!sled) { sled = makeSled(color, look); w3.sleds.set(id, sled); }
    o.carve = carve;
    poseSled(sled, o, view.time, dt);
    // Its tracks in the snow, and the snow it sprays up (not while it is flying, or floating in the lake).
    const off = o.air > 30 || Boolean(o.float);
    sledTrail(id, sled, SPOT.y, SPOT.heading + o.turn, SPOT.index, off);
    if (!off) sledSpray(sled, SPOT.heading + o.turn, o.speed, carve, deep, SPOT.index, dt, amount * Math.max(0.5, w3.quality), charge);
    if (o.gas) gasPuffs(sled, SPOT.heading + o.turn, dt); // (the gas gift: a thick cloud pours out behind it)
    sled.position.y += o.bounce || 0;
    seen.add(id);
    if (name) {
      const label = nameLabel(name);
      label.position.set(sled.position.x, sled.position.y + sled.userData.tall, sled.position.z);
      label.visible = true;
      seen.add("label:" + name);
    }
  };
  if (view.racing) {
    place("me", view.color, {
      along: view.along, side: view.side, turn: view.turn, wobble: view.wobble, bounce: view.bounce,
      air: view.air || 0, spin: view.spin || 0, float: view.float, speed: view.speed || 0, gas: view.gas, look: view.look,
    }, null, view.carve || 0, view.deep, 1, view.charge || 0);
    for (const other of view.sleds) {
      // (Nobody tells us how hard another sled is steering, so we work it out from how fast it's turning.)
      const sled = w3.sleds.get(other.id), before = sled ? sled.userData : null;
      const turning = before && before.lastTurn !== undefined && dt > 0 ? (other.turn - before.lastTurn) / dt / (RACE.turnRate * RACE.maxTurn) : 0;
      const carve = ((before && before.carve) || 0) * 0.85 + Math.max(-1, Math.min(1, turning)) * 0.15;
      const deep = offThePath(findSegment(other.y), other.x);
      place(other.id, other.color, {
        along: other.y, side: other.x, turn: other.turn, wobble: 0, bounce: 0,
        air: other.air || 0, spin: other.spin || 0, float: other.float, speed: other.speed || 0, gas: other.gas, look: other.look,
      }, other.name, carve, deep, 0.6, 0);
      const now = w3.sleds.get(other.id).userData;
      now.lastTurn = other.turn; now.carve = carve;
    }
  }
  for (const [id, sled] of w3.sleds) if (!seen.has(id)) sled.visible = false;
  for (const [id, trail] of w3.trails) if (!seen.has(id)) { trail.mesh.visible = false; trail.points.length = 0; }
  for (const [name, label] of w3.labels) if (!seen.has("label:" + name)) label.visible = false;

  updateCrashEffects(view.time);
  updateSpray(dt);
  w3.renderer.render(w3.scene, w3.camera);

  // Where my sled ended up on the screen.
  LOOK.set(sledX, sledY, sledZ).project(w3.camera);
  onScreen.x = (LOOK.x + 1) / 2 * w;
  onScreen.y = (1 - LOOK.y) / 2 * h;
  LOOK.set(sledX + P3.cos[index] * 6, sledY, sledZ + P3.sin[index] * 6).project(w3.camera);
  onScreen.size = Math.abs((LOOK.x + 1) / 2 * w - onScreen.x);
  return onScreen;
}
