// Island scenery: organic coastline, painted ground, shader ocean, mountains and sea life.
import * as THREE from 'three';

// ---------- Coastline ----------
const MAIN_CTRL = [
  [0, -52], [9, -47], [14, -41], [22, -43], [31, -46], [39, -39], [41, -27], [38, -15],
  [44, -5], [45, 6], [42, 14], [46, 23], [40, 33], [29, 38], [19, 37], [12, 45], [3, 42.4],
  [-6, 41.8], [-12, 37], [-20, 41], [-30, 42], [-38, 34], [-36, 23], [-43, 17], [-46, 6],
  [-42, -4], [-39, -13], [-43, -23], [-43, -35], [-38, -46], [-29, -51], [-19, -48],
  [-13, -43], [-8, -48]
];

const ANNEX = {
  mine: { x: 70, z: 18, pad: 13, a: 0.7, b: 2.1 },
  den: { x: -66, z: 34, pad: 13.5, a: 2.6, b: 0.4 }
};

const ISLETS = [
  { x: 60, z: -30, r: 5.2 }, { x: -62, z: -20, r: 4.4 }, { x: 40, z: 60, r: 3.6 }, { x: -36, z: 64, r: 4.6 }
];

export const MOUNTAIN = { x: -28, z: -41, r: 8.5 };
export const HILL = { x: 31, z: -37, r: 6.4 };
export const POND = { x: -22.4, z: -33.2, r: 2.7 };
// Shrine islet in the open sea beyond the meadow island (built in seaside.js)
export const SHRINE = { x: -69, z: -2, r: 11.6, yaw: 0.6, scale: 1.45 };

function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function inPoly(poly, x, z) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if ((a.z > z) !== (b.z > z) && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) inside = !inside;
  }
  return inside;
}

function segDist(x, z, a, b) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const l2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2));
  return Math.hypot(x - a.x - dx * t, z - a.z - dz * t);
}

function edgeDist(poly, x, z) {
  let best = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const d = segDist(x, z, poly[j], poly[i]);
    if (d < best) best = d;
  }
  return best;
}

function outwardNormals(poly) {
  const n = poly.length;
  const normals = poly.map((p, i) => {
    const a = poly[(i + n - 1) % n];
    const b = poly[(i + 1) % n];
    const tx = b.x - a.x;
    const tz = b.z - a.z;
    const l = Math.hypot(tx, tz) || 1;
    return { x: tz / l, z: -tx / l };
  });
  if (inPoly(poly, poly[0].x + normals[0].x * 0.4, poly[0].z + normals[0].z * 0.4)) {
    normals.forEach(v => { v.x = -v.x; v.z = -v.z; });
  }
  return normals;
}

function makeMainCoast() {
  const curve = new THREE.CatmullRomCurve3(MAIN_CTRL.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
  const pts = curve.getSpacedPoints(360).slice(0, -1).map(p => ({ x: p.x, z: p.z }));
  const nm = outwardNormals(pts);
  return pts.map((p, i) => {
    const calm = Math.abs(p.x) < 6 && p.z > 36 ? 0 : 1;
    const w = (Math.sin(i * 0.31) * 0.5 + Math.sin(i * 0.77 + 2) * 0.28) * calm;
    return { x: p.x + nm[i].x * w, z: p.z + nm[i].z * w };
  });
}

function makeAnnexCoast({ x, z, pad, a, b }) {
  const pts = [];
  for (let i = 0; i < 120; i += 1) {
    const th = (i / 120) * Math.PI * 2;
    const r = pad + 0.7 + 2.3 * (0.5 + 0.5 * Math.sin(3 * th + a)) + 1.3 * (0.5 + 0.5 * Math.sin(5 * th + b));
    pts.push({ x: x + Math.cos(th) * r, z: z + Math.sin(th) * r });
  }
  return pts;
}

export const COAST = { main: makeMainCoast(), mine: makeAnnexCoast(ANNEX.mine), den: makeAnnexCoast(ANNEX.den) };

export function isInland(x, z, margin = 0) {
  return inPoly(COAST.main, x, z) && edgeDist(COAST.main, x, z) > margin;
}

export function nearFeature(x, z) {
  return Math.hypot(x - MOUNTAIN.x, z - MOUNTAIN.z) < MOUNTAIN.r + 1.2
    || Math.hypot(x - HILL.x, z - HILL.z) < HILL.r + 1
    || Math.hypot(x - POND.x, z - POND.z) < POND.r + 1.4;
}

// Where the straight walk from a gate to an annex leaves the main shore and reaches the annex.
export function bridgeEnds(gate, zone, id) {
  const dx = zone.x - gate.x;
  const dz = zone.z - gate.z;
  const len = Math.hypot(dx, dz) || 1;
  const ux = dx / len;
  const uz = dz / len;
  let start = { x: gate.x, z: gate.z };
  let end = { x: zone.x, z: zone.z };
  for (let t = 0; t <= len; t += 0.15) {
    const p = { x: gate.x + ux * t, z: gate.z + uz * t };
    if (inPoly(COAST.main, p.x, p.z)) start = p;
    else break;
  }
  for (let t = len; t >= 0; t -= 0.15) {
    const p = { x: gate.x + ux * t, z: gate.z + uz * t };
    if (inPoly(COAST[id], p.x, p.z)) end = p;
    else break;
  }
  return { ax: start.x - ux * 0.8, az: start.z - uz * 0.8, bx: end.x + ux * 0.9, bz: end.z + uz * 0.9 };
}

// ---------- Paths ----------
let pathLines = [];

function curvePoints(a, b, bend) {
  const mx = (a[0] + b[0]) / 2;
  const mz = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const l = Math.hypot(dx, dz) || 1;
  const cx = mx - (dz / l) * bend;
  const cz = mz + (dx / l) * bend;
  const out = [];
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const u = 1 - t;
    out.push({ x: u * u * a[0] + 2 * u * t * cx + t * t * b[0], z: u * u * a[1] + 2 * u * t * cz + t * t * b[1] });
  }
  return out;
}

export function planPaths(houses, mineGate, denGate) {
  const front = id => {
    const h = houses[id];
    return [h.x + Math.sin(h.rot) * 2.4, h.z + Math.cos(h.rot) * 2.4];
  };
  const plaza = [0, 1.5];
  const south = [0, 16];
  const P = (a, b, bend = 0, width = 1.7) => ({ pts: curvePoints(a, b, bend), width });
  pathLines = [
    P(plaza, [0, -18.4], 2.2, 2.4), P(plaza, south, -1.6, 2.6), P(south, [0, 42], 2.8, 2.2),
    P(plaza, [-19, -4.5], -3, 2.4), P(plaza, [18, -5], 3, 2.4),
    P(plaza, [11, 9], -1.5, 2.2), P([11, 9], [30, 15], 3, 2), P([30, 15], [mineGate.x + 4, mineGate.z], 2, 2),
    P(plaza, [-12, 9.5], 1.5, 2.2), P([-12, 9.5], [-28, 10], -3, 2), P([-28, 10], [denGate.x - 4, denGate.z + 0.5], 2, 2),
    P(south, front('kaka'), 2.5), P(south, front('maomao'), -0.8), P(south, front('shopee'), -2.5),
    P([-12, 9.5], front('cookie'), 3.5), P([-28, 10], front('runny'), 1.6),
    P([-22, -4.5], [-29, -21], 3.2), P([-22, -4.5], front('kiki'), -4.5),
    P([18, -5], [29, -21], 2.5), P([29, -21], front('lala'), -1.5), P(front('lala'), front('gamie'), 1.6),
    P([18, -5], front('neon'), -2), P([30, 15], front('mimi'), 2), P([30, 15], front('vivi'), 1),
    P([0, -18.4], front('nanny'), 0.6), P([0, 42], front('maewmong'), -1.4)
  ];
}

export function onPath(x, z, pad = 0.8) {
  return pathLines.some(line => {
    for (let i = 1; i < line.pts.length; i += 1) {
      if (segDist(x, z, line.pts[i - 1], line.pts[i]) < line.width / 2 + pad) return true;
    }
    return false;
  });
}

// ---------- Painted ground ----------
const textures = {};

function boundsOf(poly) {
  const xs = poly.map(p => p.x);
  const zs = poly.map(p => p.z);
  const minX = Math.min(...xs) - 1;
  const minZ = Math.min(...zs) - 1;
  return { minX, minZ, w: Math.max(...xs) + 1 - minX, d: Math.max(...zs) + 1 - minZ };
}

function paintGround(id, poly, size, style) {
  const b = boundsOf(poly);
  const ppu = size / Math.max(b.w, b.d);
  const cv = document.createElement('canvas');
  cv.width = Math.round(b.w * ppu);
  cv.height = Math.round(b.d * ppu);
  const g = cv.getContext('2d');
  const rnd = rng(id.length * 9173 + 41);
  const X = x => (x - b.minX) * ppu;
  const Z = z => (z - b.minZ) * ppu;
  const randomPoint = () => [b.minX + rnd() * b.w, b.minZ + rnd() * b.d];
  const soft = (x, z, r, color, alpha) => {
    const grad = g.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), r * ppu);
    const c = new THREE.Color(color).getStyle().replace('rgb(', '').replace(')', '');
    grad.addColorStop(0, `rgba(${c},${alpha})`);
    grad.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(X(x), Z(z), r * ppu, 0, Math.PI * 2);
    g.fill();
  };
  const dot = (x, z, r, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(X(x), Z(z), r * ppu, 0, Math.PI * 2);
    g.fill();
  };

  g.fillStyle = style.base;
  g.fillRect(0, 0, cv.width, cv.height);
  const area = (b.w * b.d) / 10000;
  for (let i = 0; i < 420 * area; i += 1) {
    const [x, z] = randomPoint();
    soft(x, z, 2 + rnd() * 6, style.blobs[i % style.blobs.length], 0.28 + rnd() * 0.3);
  }
  g.lineCap = 'round';
  for (let i = 0; i < 9000 * area; i += 1) {
    const [x, z] = randomPoint();
    g.strokeStyle = i % 2 ? style.bladeDark : style.bladeLight;
    g.lineWidth = 0.07 * ppu;
    g.beginPath();
    g.moveTo(X(x) - 0.14 * ppu, Z(z) - 0.2 * ppu);
    g.lineTo(X(x), Z(z));
    g.lineTo(X(x) + 0.14 * ppu, Z(z) - 0.22 * ppu);
    g.stroke();
  }
  for (let i = 0; i < 130 * area; i += 1) {
    const [x, z] = randomPoint();
    const color = style.flowers[i % style.flowers.length];
    for (let k = 0; k < 6; k += 1) dot(x + (rnd() - 0.5) * 1.8, z + (rnd() - 0.5) * 1.8, 0.09, color);
  }

  const trace = () => {
    g.beginPath();
    poly.forEach((p, i) => (i ? g.lineTo(X(p.x), Z(p.z)) : g.moveTo(X(p.x), Z(p.z))));
    g.closePath();
  };
  trace();
  g.strokeStyle = style.rim;
  g.globalAlpha = 0.85;
  g.lineWidth = 2.4 * ppu;
  g.stroke();
  g.globalAlpha = 1;

  if (id === 'main') paintVillage(g, { X, Z, ppu, soft, dot, rnd });

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textures[id] = { tex, b };
  return textures[id];
}

function paintVillage(g, { X, Z, ppu, soft, dot, rnd }) {
  // Forest floor, onsen stones, farm soil, cinema lawn
  for (let i = 0; i < 46; i += 1) soft(-30 + (rnd() - 0.5) * 17, 10 + (rnd() - 0.5) * 17, 2.5 + rnd() * 2.5, '#2f8a4a', 0.34);
  soft(-30, -24, 6.5, '#cfc6b8', 0.95);
  soft(-14, 10, 6.2, '#b98552', 0.85);
  soft(32, 16, 6, '#5fb267', 0.75);
  soft(12, 10, 5.5, '#e7cf9c', 0.9);
  soft(20, -8, 5.6, '#e9d3a6', 0.9);
  soft(30, -24, 5, '#cdb4e8', 0.65);
  soft(0, -19, 4.6, '#d9b77e', 0.85);
  soft(POND.x, POND.z, 5, '#b9ad9a', 0.85);

  const stroke = (line, width, color) => {
    g.strokeStyle = color;
    g.lineWidth = width * ppu;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    line.pts.forEach((p, i) => (i ? g.lineTo(X(p.x), Z(p.z)) : g.moveTo(X(p.x), Z(p.z))));
    g.stroke();
  };
  pathLines.forEach(l => stroke(l, l.width + 0.75, 'rgba(96,150,60,0.55)'));
  pathLines.forEach(l => stroke(l, l.width + 0.32, '#c99f64'));
  pathLines.forEach(l => stroke(l, l.width, '#ebcf98'));
  pathLines.forEach(l => stroke(l, l.width * 0.45, 'rgba(255,240,200,0.55)'));
  pathLines.forEach(l => {
    l.pts.forEach(p => {
      for (let k = 0; k < 4; k += 1) {
        dot(p.x + (rnd() - 0.5) * l.width, p.z + (rnd() - 0.5) * l.width, 0.07 + rnd() * 0.11,
          k % 2 ? 'rgba(255,248,225,0.85)' : 'rgba(176,135,82,0.55)');
      }
    });
  });

  // Ring-brick plaza
  dot(0, 1.5, 7.3, '#8fbf5c');
  dot(0, 1.5, 6.9, '#b9875a');
  const tones = ['#f6e2bd', '#efd0a6', '#f9ead0', '#e9c39a', '#f3d8c0'];
  for (let ring = 7; ring >= 1; ring -= 1) {
    const r1 = ring * 0.93;
    const r0 = r1 - 0.86;
    const n = Math.max(6, Math.round(r1 * 5.2));
    for (let i = 0; i < n; i += 1) {
      const a0 = (i / n) * Math.PI * 2 + ring * 0.21;
      const a1 = a0 + (Math.PI * 2) / n - 0.07 / Math.max(1, r1 * 0.5);
      g.fillStyle = tones[(i + ring * 2) % tones.length];
      g.beginPath();
      g.arc(X(0), Z(1.5), r1 * ppu, a0, a1);
      g.arc(X(0), Z(1.5), Math.max(0, r0) * ppu, a1, a0, true);
      g.closePath();
      g.fill();
    }
  }
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    dot(Math.cos(a) * 6.4, 1.5 + Math.sin(a) * 6.4, 0.2, i % 2 ? '#ff9fbc' : '#ffd166');
  }
}

const GRASS = {
  base: '#7cc552',
  blobs: ['#97d85f', '#67b348', '#aede6c', '#58a84a', '#8bd06a'],
  bladeDark: 'rgba(60,128,46,0.42)',
  bladeLight: 'rgba(196,238,124,0.55)',
  flowers: ['#fff7d6', '#ffd4e4', '#ffe36e', '#d8ecff'],
  rim: '#b6e470'
};
const STYLES = {
  main: GRASS,
  mine: {
    base: '#cbb48f',
    blobs: ['#b9a07c', '#dcc7a2', '#a9957f', '#c3a6c9'],
    bladeDark: 'rgba(110,90,70,0.35)',
    bladeLight: 'rgba(240,224,190,0.5)',
    flowers: ['#e4d4ff', '#bfe8ff'],
    rim: '#9fc56b'
  },
  den: {
    base: '#93cf74',
    blobs: ['#ffc9dc', '#b4e383', '#74bb62', '#ffe0ea', '#a3d977'],
    bladeDark: 'rgba(70,135,70,0.4)',
    bladeLight: 'rgba(220,245,160,0.55)',
    flowers: ['#ff9fc0', '#fff1a8', '#d5b8ff'],
    rim: '#d2ee8e'
  }
};

function worldUV(geo, b) {
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i += 1) {
    uv[i * 2] = (pos.getX(i) - b.minX) / b.w;
    uv[i * 2 + 1] = 1 - (pos.getZ(i) - b.minZ) / b.d;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

// ---------- Land meshes ----------
function bandMesh(poly, rings, seed, flat = true) {
  const nm = outwardNormals(poly);
  const rnd = rng(seed);
  const pos = [];
  const col = [];
  const n = poly.length;
  const point = (j, i) => {
    const r = rings[j];
    const off = typeof r.off === 'function' ? r.off(i) : r.off;
    return [poly[i].x + nm[i].x * off, r.y, poly[i].z + nm[i].z * off];
  };
  const color = new THREE.Color();
  for (let j = 0; j < rings.length - 1; j += 1) {
    for (let i = 0; i < n; i += 1) {
      const k = (i + 1) % n;
      const quad = [point(j, i), point(j + 1, i), point(j, k), point(j, k), point(j + 1, i), point(j + 1, k)];
      color.set(rings[j].color).multiplyScalar(flat ? 0.93 + rnd() * 0.14 : 1);
      quad.forEach(p => {
        pos.push(...p);
        col.push(color.r, color.g, color.b);
      });
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, flatShading: flat
  }));
  mesh.receiveShadow = true;
  return mesh;
}

function beachWidth(poly, i) {
  const p = poly[i];
  const wave = 3.1 + Math.sin(i * 0.11) * 1.3 + Math.sin(i * 0.047 + 1.7) * 1.1;
  const wide = (p.z > 24 && p.x > 18) || (p.z > 24 && p.x < -14) ? 2.2 : 0;
  return Math.max(1.5, wave + wide);
}

export function buildLand(scene) {
  Object.entries(COAST).forEach(([id, poly], index) => {
    const painted = paintGround(id, poly, id === 'main' ? 2048 : 768, STYLES[id]);
    const shape = new THREE.Shape(poly.map(p => new THREE.Vector2(p.x, -p.z)));
    const topGeo = new THREE.ShapeGeometry(shape);
    topGeo.rotateX(-Math.PI / 2);
    worldUV(topGeo, painted.b);
    const top = new THREE.Mesh(topGeo, new THREE.MeshStandardMaterial({ map: painted.tex, roughness: 0.93 }));
    top.position.y = 0.012;
    top.receiveShadow = true;
    scene.add(top);

    const rock = id === 'mine' ? ['#a58fc0', '#8d79a8'] : ['#c98f62', '#a8714d'];
    scene.add(bandMesh(poly, [
      { off: 0, y: 0.012, color: id === 'mine' ? '#9fc56b' : '#8fd05a' },
      { off: 0.32, y: -0.2, color: '#72b547' },
      { off: 0.12, y: -0.36, color: rock[0] },
      { off: 0.62, y: -0.82, color: rock[1] },
      { off: 0.3, y: -1.55, color: rock[1] }
    ], 100 + index));

    scene.add(bandMesh(poly, [
      { off: 0, y: -0.68, color: '#ffe6ad' },
      { off: i => beachWidth(poly, i) * 0.55, y: -0.98, color: '#fbe0a6' },
      { off: i => beachWidth(poly, i) * 0.85, y: -1.3, color: '#dcbc82' },
      { off: i => beachWidth(poly, i) * 1.35, y: -2.0, color: '#b99c6c' }
    ], 200 + index, false));
  });
}

// ---------- Sky and sea ----------
let skyMesh;
let seaMat;
let fallsMat;

let distData;

// Distance from (x, z) to the nearest shore, 0 on land, capped at 30.
export function waterDistance(x, z) {
  if (!distData) return 0;
  const { data, size, span, reach } = distData;
  const i = Math.max(0, Math.min(size - 1, Math.floor(((x + span / 2) / span) * size)));
  const j = Math.max(0, Math.min(size - 1, Math.floor(((z + span / 2) / span) * size)));
  return (data[j * size + i] / 255) * reach;
}

export function setSeaGlow(dx, dz, color, strength) {
  if (!seaMat) return;
  seaMat.uniforms.uLightDir.value.set(dx, dz);
  seaMat.uniforms.uGlow.value.copy(color);
  seaMat.uniforms.uGlowK.value = strength;
}

function distanceTexture() {
  const size = 256;
  const span = 300;
  const shores = Object.values(COAST).map(poly => {
    const nm = outwardNormals(poly);
    const line = poly.map((p, i) => ({ x: p.x + nm[i].x * beachWidth(poly, i) * 0.85, z: p.z + nm[i].z * beachWidth(poly, i) * 0.85 }))
      .filter((_, i) => i % 2 === 0);
    return { line, b: boundsOf(line) };
  });
  const data = new Uint8Array(size * size);
  const reach = 30;
  for (let j = 0; j < size; j += 1) {
    const z = -span / 2 + ((j + 0.5) / size) * span;
    for (let i = 0; i < size; i += 1) {
      const x = -span / 2 + ((i + 0.5) / size) * span;
      let d = reach;
      shores.forEach(({ line, b }) => {
        if (x < b.minX - reach || x > b.minX + b.w + reach || z < b.minZ - reach || z > b.minZ + b.d + reach) return;
        d = inPoly(line, x, z) ? 0 : Math.min(d, edgeDist(line, x, z));
      });
      [...ISLETS, SHRINE].forEach(s => { d = Math.min(d, Math.max(0, Math.hypot(x - s.x, z - s.z) - s.r - 0.6)); });
      data[j * size + i] = Math.round((d / reach) * 255);
    }
  }
  distData = { data, size, span, reach };
  const tex = new THREE.DataTexture(data, size, size, THREE.RedFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function buildSea(scene) {
  seaMat = new THREE.ShaderMaterial({
    transparent: true,
    fog: true,
    toneMapped: false,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      uTime: { value: 0 },
      uDist: { value: null },
      uShallow: { value: new THREE.Color('#8df3df') },
      uMid: { value: new THREE.Color('#2cc4d4') },
      uDeep: { value: new THREE.Color('#1672ad') },
      uTint: { value: new THREE.Color(1, 1, 1) },
      uLightDir: { value: new THREE.Vector2(0, -1) },
      uGlow: { value: new THREE.Color(1, 1, 1) },
      uGlowK: { value: 0 },
      uSkyTone: { value: new THREE.Color('#d4f4ff') }
    }]),
    vertexShader: `
      uniform float uTime;
      varying vec2 vXZ;
      #include <fog_pars_vertex>
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vXZ = wp.xz;
        wp.y += sin(wp.x * 0.16 + uTime * 0.9) * 0.07 + cos(wp.z * 0.21 + uTime * 1.15) * 0.06;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform float uTime;
      uniform sampler2D uDist;
      uniform vec3 uShallow, uMid, uDeep, uTint, uGlow, uSkyTone;
      uniform vec2 uLightDir;
      uniform float uGlowK;
      varying vec2 vXZ;
      #include <fog_pars_fragment>
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      void main() {
        vec2 uv = vXZ / 300.0 + 0.5;
        float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
        float d = mix(30.0, texture2D(uDist, uv).r * 30.0, inside);
        float n = noise(vXZ * 0.55 + vec2(uTime * 0.25, -uTime * 0.18));
        float big = noise(vXZ * 0.07 + uTime * 0.03);
        vec3 col = mix(uShallow, uMid, smoothstep(0.3, 7.0, d + big * 2.5));
        col = mix(col, uDeep, smoothstep(7.0, 27.0, d + big * 7.0));
        float c1 = noise(vXZ * 0.85 + uTime * 0.32);
        float c2 = noise(vXZ * 0.85 - uTime * 0.27 + 7.3);
        float caustic = smoothstep(0.09, 0.0, abs(c1 - c2)) * (1.0 - smoothstep(1.0, 9.0, d));
        col += caustic * 0.16;
        float swell = noise(vec2(vXZ.x * 0.12, vXZ.y * 0.5) + vec2(uTime * 0.35, uTime * 0.12));
        col += smoothstep(0.68, 0.95, swell) * 0.03;
        float edge = 1.0 - smoothstep(0.35, 0.95, d + (n - 0.5) * 0.9);
        float wave = smoothstep(0.82, 1.0, sin(d * 2.1 + uTime * 1.7 + big * 5.0)) * (1.0 - smoothstep(1.0, 5.8, d));
        float foam = clamp(edge + wave * smoothstep(0.3, 0.62, n), 0.0, 1.0);
        col = mix(col, vec3(1.0), foam * 0.92);
        float spark = smoothstep(0.86, 0.95, noise(vXZ * 1.7 + uTime * 0.7)) * smoothstep(0.5, 0.8, noise(vXZ * 0.9 - uTime * 0.4));
        col += spark * 0.5 * (1.0 - smoothstep(9.0, 24.0, d));
        float alpha = mix(0.62, 0.97, smoothstep(0.0, 5.0, d));
        // sky colour mirrored on the far water
        vec3 toEye = normalize(cameraPosition - vec3(vXZ.x, -1.3, vXZ.y));
        float fres = pow(1.0 - clamp(toEye.y, 0.0, 1.0), 4.0);
        vec3 lit = mix(col * uTint, uSkyTone, fres * 0.42 * (1.0 - foam));
        // glittering lane of sun or moon light
        vec2 rel = vXZ - cameraPosition.xz;
        float along = dot(rel, uLightDir);
        float side = dot(rel, vec2(-uLightDir.y, uLightDir.x));
        float width = 3.0 + max(along, 0.0) * 0.1;
        float lane = exp(-side * side / (width * width)) * smoothstep(20.0, 80.0, along);
        float glint = smoothstep(0.52, 0.86, noise(vec2(side * 0.5, along * 1.3) + vec2(uTime * 0.35, -uTime * 1.1)));
        lit += uGlow * lane * (0.12 + glint * 0.8) * uGlowK * (1.0 - foam * 0.6);
        gl_FragColor = vec4(lit, max(alpha, foam));
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  seaMat.uniforms.uDist.value = distanceTexture();
  const geo = new THREE.PlaneGeometry(760, 760, 150, 150);
  geo.rotateX(-Math.PI / 2);
  const sea = new THREE.Mesh(geo, seaMat);
  sea.position.y = -1.3;
  scene.add(sea);

  skyMesh = new THREE.Mesh(
    new THREE.SphereGeometry(430, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      toneMapped: false,
      uniforms: { uTop: { value: new THREE.Color('#4aa8ee') }, uHorizon: { value: new THREE.Color('#d4f4ff') } },
      vertexShader: 'varying float vH; void main() { vH = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform vec3 uTop, uHorizon;
        varying float vH;
        void main() {
          gl_FragColor = vec4(mix(uHorizon, uTop, smoothstep(0.0, 0.45, vH)), 1.0);
          #include <colorspace_fragment>
        }`
    })
  );
  skyMesh.renderOrder = -1;
  skyMesh.frustumCulled = false;
  scene.add(skyMesh);
  return [sea, skyMesh];
}

export function setSky(sky, fog, tint) {
  if (!skyMesh) return;
  const top = sky.clone().multiply(new THREE.Color(0.62, 0.8, 1.0));
  skyMesh.material.uniforms.uTop.value.copy(top);
  skyMesh.material.uniforms.uHorizon.value.copy(fog);
  seaMat.uniforms.uTint.value.copy(tint);
  seaMat.uniforms.uSkyTone.value.copy(fog);
  if (fallsMat) fallsMat.uniforms.uTint.value.copy(tint).lerp(new THREE.Color(1, 1, 1), 0.35);
}

// ---------- Mountains, pond and waterfall ----------
function mound(scene, { x, z, rBase, rTop, h, seed, noise = 0.16, calm = null, colors, capColor, capY, flatTop = false }) {
  const seg = 34;
  const rows = 8;
  const rnd = rng(seed);
  const jitter = [];
  for (let j = 0; j <= rows; j += 1) jitter.push(Array.from({ length: seg }, () => (rnd() - 0.5) * 2));
  const radiusAt = (t, a, j, i) => {
    let k = flatTop && j === rows ? 0 : noise * jitter[j][i];
    if (calm) {
      const diff = Math.abs(Math.atan2(Math.sin(a - calm.angle), Math.cos(a - calm.angle)));
      if (diff < calm.width) k *= (diff / calm.width) ** 2;
    }
    return (rBase + (rTop - rBase) * Math.pow(t, 0.75)) * (1 + k);
  };
  const vert = (j, i) => {
    const a = (i / seg) * Math.PI * 2;
    const r = radiusAt(j / rows, a, j, i % seg);
    return [x + Math.sin(a) * r, (j / rows) * h - (j === 0 ? 0.3 : 0), z + Math.cos(a) * r];
  };
  const pos = [];
  const col = [];
  const color = new THREE.Color();
  const push = (tri, hex) => {
    color.set(hex).multiplyScalar(0.92 + rnd() * 0.16);
    tri.forEach(p => {
      pos.push(...p);
      col.push(color.r, color.g, color.b);
    });
  };
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < seg; i += 1) {
      const hex = colors[Math.min(colors.length - 1, Math.floor((j / rows) * colors.length))];
      const a = vert(j, i);
      const b = vert(j, (i + 1) % seg);
      const c = vert(j + 1, i);
      const d = vert(j + 1, (i + 1) % seg);
      push([a, b, c], hex);
      push([b, d, c], hex);
    }
  }
  if (capColor) {
    const centre = [x, capY ?? h, z];
    for (let i = 0; i < seg; i += 1) push([vert(rows, i), vert(rows, (i + 1) % seg), centre], capColor);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.93, side: THREE.DoubleSide }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

export function buildHeadland(scene, topY) {
  mound(scene, {
    x: 0, z: -36, rBase: 11.1, rTop: 9.4, h: topY - 0.02, seed: 7, noise: 0.11,
    calm: { angle: 0, width: 0.85 }, flatTop: true,
    colors: ['#a8735a', '#c38d66', '#d6a577', '#b98563', '#8fcf5e']
  });
  const painted = textures.main;
  const geo = new THREE.CircleGeometry(9.5, 34);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, -36);
  worldUV(geo, painted.b);
  const cap = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: painted.tex, roughness: 0.93 }));
  cap.position.y = topY;
  cap.receiveShadow = true;
  scene.add(cap);
}

const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });

function addMesh(parent, geo, mat, x, y, z, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function buildMountains(scene, makeTree) {
  const green = ['#6faa4e', '#8b8f86', '#9aa0a6', '#8f8a93', '#aeb4bd'];
  const calm = { angle: Math.atan2(POND.x - MOUNTAIN.x, POND.z - MOUNTAIN.z), width: 0.75 };
  mound(scene, { x: MOUNTAIN.x, z: MOUNTAIN.z, rBase: MOUNTAIN.r, rTop: 2.6, h: 11, seed: 21, noise: 0.17, calm, colors: green, capColor: '#f4f8ff', capY: 12.6 });
  mound(scene, { x: MOUNTAIN.x - 6, z: MOUNTAIN.z - 2, rBase: 5, rTop: 0.5, h: 8.2, seed: 33, noise: 0.2, colors: green, capColor: '#f4f8ff' });
  mound(scene, { x: MOUNTAIN.x + 6.2, z: MOUNTAIN.z - 4.4, rBase: 3.8, rTop: 0.4, h: 6, seed: 35, noise: 0.2, colors: green, capColor: '#dfe6ee' });
  mound(scene, { x: HILL.x, z: HILL.z, rBase: HILL.r, rTop: 3, h: 3.6, seed: 47, noise: 0.12, colors: ['#c99a6c', '#d8ab7a', '#7fc255'], capColor: '#8fd05a' });
  mound(scene, { x: HILL.x + 1, z: HILL.z - 1, rBase: 3, rTop: 1.4, h: 6, seed: 49, noise: 0.14, colors: ['#8fd05a', '#d8ab7a', '#7fc255'], capColor: '#8fd05a' });
  [[HILL.x + 1, 6, HILL.z - 1, 'sakura', 0.8], [HILL.x - 3.6, 3.6, HILL.z + 0.5, 'pine', 0.75],
    [HILL.x + 0.5, 3.6, HILL.z + 2.8, 'round', 0.65], [HILL.x + 4, 3.6, HILL.z - 0.5, 'pine', 0.6]]
    .forEach(([x, y, z, type, s]) => {
      const t = makeTree(type, s);
      t.position.set(x, y - 0.1, z);
      scene.add(t);
    });
  [[-36, -33], [-34.5, -36], [-19, -44], [-17.4, -42], [-37, -38]].forEach(([x, z], i) => {
    const t = makeTree('pine', 0.95 + (i % 3) * 0.2);
    t.position.set(x, 0, z);
    scene.add(t);
  });

  // Pond with a stone rim and lily pads
  addMesh(scene, new THREE.CircleGeometry(POND.r, 32).rotateX(-Math.PI / 2), std(0x55d6e0, { roughness: 0.12, metalness: 0.1 }), POND.x, 0.07, POND.z, false);
  const rnd = rng(77);
  for (let i = 0; i < 26; i += 1) {
    const a = (i / 26) * Math.PI * 2;
    const s = 0.28 + rnd() * 0.26;
    const stone = addMesh(scene, new THREE.DodecahedronGeometry(s, 0), std(i % 3 ? 0xb9c0c8 : 0x9ea4ad),
      POND.x + Math.sin(a) * (POND.r + 0.1), 0.12, POND.z + Math.cos(a) * (POND.r + 0.1));
    stone.scale.y = 0.65;
  }
  [[0.9, 0.5], [-1.1, 0.2], [0.1, 1.4], [-0.4, -1.2]].forEach(([dx, dz], i) => {
    addMesh(scene, new THREE.CircleGeometry(0.36, 12, 0.5, 5.6).rotateX(-Math.PI / 2), std(0x3fae5a), POND.x + dx, 0.1, POND.z + dz, false);
    if (i % 2 === 0) addMesh(scene, new THREE.SphereGeometry(0.11, 8, 6), std(0xff9fc0), POND.x + dx, 0.17, POND.z + dz, false);
  });

  // Waterfall ribbon hugging the calm face of the mountain
  const steps = 18;
  const dir = { x: Math.sin(calm.angle), z: Math.cos(calm.angle) };
  const side = { x: Math.cos(calm.angle), z: -Math.sin(calm.angle) };
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = 0.82 * (1 - i / steps);
    const r = (MOUNTAIN.r + (2.6 - MOUNTAIN.r) * Math.pow(t, 0.75)) + 0.3 + (i === steps ? 0.5 : 0);
    const y = t * 11 + 0.1;
    const w = 0.55 + (i / steps) * 0.75;
    [-1, 1].forEach((s, k) => {
      pos.push(MOUNTAIN.x + dir.x * r + side.x * w * s, y, MOUNTAIN.z + dir.z * r + side.z * w * s);
      uv.push(k, i / steps);
    });
    if (i < steps) {
      const b = i * 2;
      idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  fallsMat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: { uTime: { value: 0 }, uTint: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uTint;
      varying vec2 vUv;
      void main() {
        float s = sin(vUv.x * 19.0) * 0.5 + sin(vUv.x * 41.0 + 2.0) * 0.5;
        float flow = sin((vUv.y * 17.0 - uTime * 6.0) + s * 3.0);
        float white = smoothstep(0.35, 0.95, flow) + smoothstep(0.85, 1.0, vUv.y);
        vec3 col = mix(vec3(0.36, 0.78, 0.93), vec3(1.0), clamp(white, 0.0, 1.0));
        float edge = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
        gl_FragColor = vec4(col * uTint, edge * 0.94);
      }`
  });
  const falls = new THREE.Mesh(geo, fallsMat);
  falls.frustumCulled = false;
  scene.add(falls);
}

// ---------- Outer islands ----------
export function buildAnnexDecor(scene, makeTree) {
  const rnd = rng(3131);
  const at = (zone, angle, dist) => [zone.x + Math.cos(angle) * dist, zone.z + Math.sin(angle) * dist];
  const { mine, den } = ANNEX;

  // Purple crags and glowing crystals on the far side of the quarry
  const stone = ['#8f7aa8', '#9d8bb5', '#b3a3c8', '#cbbfdc'];
  [[-0.95, 13.4, 3.4, 6.2], [-0.45, 14, 2.6, 4.2], [0.25, 13.8, 3.2, 7.4], [0.75, 14.2, 2.2, 3.4], [1.45, 13.6, 2.6, 4.6]]
    .forEach(([a, d, r, h], i) => {
      const [x, z] = at(mine, a, d);
      mound(scene, { x, z, rBase: r, rTop: 0.45, h, seed: 61 + i, noise: 0.22, colors: stone, capColor: '#efe6ff' });
    });
  const crystalCols = [0x8be9ff, 0xd5a6ff, 0xff9fd0];
  [-1.25, -0.7, -0.1, 0.5, 1.1, 1.8, 2.3].forEach((a, i) => {
    const [x, z] = at(mine, a, 12.4 + rnd() * 1.2);
    const color = crystalCols[i % crystalCols.length];
    const mat = std(color, { emissive: color, emissiveIntensity: 0.45, roughness: 0.25, flatShading: true });
    for (let k = 0; k < 3; k += 1) {
      const s = k === 0 ? 0.55 : 0.33;
      const c = addMesh(scene, new THREE.OctahedronGeometry(s, 0), mat, x + (k - 1) * 0.5, s * 1.2, z + (k % 2) * 0.4, false);
      c.scale.y = 2.1;
      c.rotation.z = (k - 1) * 0.35;
    }
  });

  // Blossom grove around the monster field
  const trees = ['sakura', 'round', 'sakura', 'fruit', 'sakura', 'willow', 'pine', 'sakura'];
  [0.35, 0.95, 1.55, 2.15, 2.75, 3.35, 3.95, 4.75].forEach((a, i) => {
    const [x, z] = at(den, a, 13.9);
    const t = makeTree(trees[i], 0.72 + rnd() * 0.3);
    t.position.set(x, 0, z);
    scene.add(t);
  });
  const petals = [];
  const petalCols = ['#ff7eb6', '#ffd166', '#ffffff', '#b388eb', '#ff9fbc'];
  for (let cluster = 0; cluster < 26; cluster += 1) {
    const [x, z] = at(den, rnd() * Math.PI * 2, 8.5 + rnd() * 5);
    for (let k = 0; k < 7; k += 1) {
      petals.push({ x: x + (rnd() - 0.5) * 2, y: 0.2, z: z + (rnd() - 0.5) * 2, s: 0.7 + rnd() * 0.5, sy: 0.6, color: petalCols[cluster % petalCols.length] });
    }
  }
  instanced(scene, new THREE.IcosahedronGeometry(0.15, 0), std(0xffffff, { roughness: 0.6 }), petals);
}

// ---------- Ground cover ----------
function instanced(scene, geo, mat, list) {
  const mesh = new THREE.InstancedMesh(geo, mat, list.length);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  list.forEach((it, i) => {
    dummy.position.set(it.x, it.y, it.z);
    dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
    dummy.scale.set(it.s * (it.sx || 1), it.s * (it.sy || 1), it.s);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, color.set(it.color));
  });
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

export function buildGroundCover(scene, blocked) {
  const rnd = rng(4242);
  const open = (x, z) => isInland(x, z, 1.1) && !nearFeature(x, z) && !onPath(x, z, 0.4) && !blocked(x, z);
  const tufts = [];
  const flowers = [];
  const tuftCols = ['#4fa83f', '#6cc04a', '#86d152', '#3f9a47'];
  const petalCols = ['#ff7eb6', '#ffd166', '#ffffff', '#b388eb', '#ff9f43', '#7ec8ff'];
  for (let tries = 0; tries < 2600 && tufts.length < 900; tries += 1) {
    const x = -48 + rnd() * 96;
    const z = -52 + rnd() * 96;
    if (!open(x, z)) continue;
    for (let k = 0; k < 3; k += 1) {
      tufts.push({ x: x + (rnd() - 0.5) * 0.7, y: 0.14, z: z + (rnd() - 0.5) * 0.7, s: 0.6 + rnd() * 0.7, rz: (rnd() - 0.5) * 0.5, ry: rnd() * 3, color: tuftCols[(tries + k) % tuftCols.length] });
    }
  }
  for (let cluster = 0, tries = 0; tries < 900 && cluster < 95; tries += 1) {
    const x = -46 + rnd() * 92;
    const z = -50 + rnd() * 92;
    if (!open(x, z)) continue;
    cluster += 1;
    const color = petalCols[cluster % petalCols.length];
    for (let k = 0; k < 7; k += 1) {
      flowers.push({ x: x + (rnd() - 0.5) * 2.1, y: 0.2, z: z + (rnd() - 0.5) * 2.1, s: 0.75 + rnd() * 0.5, sy: 0.6, color });
    }
  }
  instanced(scene, new THREE.ConeGeometry(0.11, 0.38, 4), std(0xffffff), tufts);
  instanced(scene, new THREE.IcosahedronGeometry(0.15, 0), std(0xffffff, { roughness: 0.6 }), flowers);
}

// ---------- Shore, sea life and sky life ----------
const movers = [];

export function buildSeaLife(scene, makeTree) {
  const rnd = rng(9090);
  const poly = COAST.main;
  const nm = outwardNormals(poly);
  const dynamic = new THREE.Group();
  scene.add(dynamic);

  const rocks = [];
  const shells = [];
  poly.forEach((p, i) => {
    const w = beachWidth(poly, i);
    const nearPier = Math.abs(p.x) < 7 && p.z > 34;
    const nearGate = Math.hypot(p.x - 44, p.z - 12) < 7 || Math.hypot(p.x + 41, p.z - 20) < 7;
    if (nearPier || nearGate) return;
    if (w < 2.7 && i % 3 === 0) {
      const off = w * (0.6 + rnd() * 0.5);
      rocks.push({ x: p.x + nm[i].x * off, y: -1.05, z: p.z + nm[i].z * off, s: 0.45 + rnd() * 0.85, sy: 0.8, rx: rnd() * 3, ry: rnd() * 3, color: rnd() > 0.5 ? '#a7adb8' : '#8e8a94' });
    } else if (w > 3.6 && i % 5 === 0) {
      const off = w * 0.38;
      shells.push({ x: p.x + nm[i].x * off, y: -0.84, z: p.z + nm[i].z * off, s: 0.7 + rnd() * 0.6, sy: 0.45, ry: rnd() * 6, color: ['#ff8fab', '#ffd166', '#fff0f6', '#ff7b54'][shells.length % 4] });
    }
    if (w > 3.4 && i % 17 === 4) {
      const palm = makeTree('palm', 0.85 + rnd() * 0.3);
      palm.position.set(p.x + nm[i].x * 0.9, -0.75, p.z + nm[i].z * 0.9);
      palm.rotation.y = Math.atan2(-nm[i].z, nm[i].x) + (rnd() - 0.5) * 0.7;
      scene.add(palm);
    }
  });
  [[1.5, -55], [-4, -55.5], [6, -53], [47, -30], [-49, -8], [24, 48]].forEach(([x, z]) => {
    for (let k = 0; k < 3; k += 1) {
      rocks.push({ x: x + (rnd() - 0.5) * 3, y: -1.1, z: z + (rnd() - 0.5) * 3, s: 0.9 + rnd() * 1.1, sy: 1.1 + rnd(), rx: rnd(), ry: rnd() * 3, color: '#9c93a0' });
    }
  });
  instanced(scene, new THREE.DodecahedronGeometry(0.8, 0), std(0xffffff, { flatShading: true }), rocks);
  instanced(scene, new THREE.CylinderGeometry(0.16, 0.26, 0.14, 5), std(0xffffff), shells);

  // Beach parasols with towels
  [[31, 40.6, 0xff6b81], [24.5, 40.2, 0x4dabf7], [-23.5, 43.8, 0xffc857]].forEach(([x, z, col], i) => {
    addMesh(scene, new THREE.CylinderGeometry(0.07, 0.07, 2.2, 6), std(0xf1ead8), x, 0.1, z);
    for (let k = 0; k < 8; k += 1) {
      addMesh(scene, new THREE.ConeGeometry(1.45, 0.7, 3, 1, true, (k / 8) * Math.PI * 2, Math.PI / 4),
        std(k % 2 ? 0xffffff : col, { side: THREE.DoubleSide }), x, 1.35, z);
    }
    const towel = addMesh(scene, new THREE.BoxGeometry(0.9, 0.06, 1.8), std(i % 2 ? 0x63e6be : 0xff9ec7), x + 1.5, -0.91, z + 0.3, false);
    towel.rotation.y = 0.3;
    addMesh(scene, new THREE.SphereGeometry(0.36, 12, 10), std(col), x - 1.4, -0.55, z + 0.6);
  });

  // Offshore islets
  ISLETS.forEach((s, i) => {
    addMesh(scene, new THREE.CylinderGeometry(s.r, s.r + 1.4, 1.2, 11), std(0xf9dfa4, { flatShading: true }), s.x, -1.35, s.z, false);
    addMesh(scene, new THREE.CylinderGeometry(s.r * 0.55, s.r * 0.72, 0.7, 9), std(0x86cc55, { flatShading: true }), s.x, -0.55, s.z);
    const palm = makeTree('palm', 1 + (i % 2) * 0.25);
    palm.position.set(s.x, -0.3, s.z);
    palm.rotation.y = i * 1.7;
    scene.add(palm);
    addMesh(scene, new THREE.DodecahedronGeometry(s.r * 0.22, 0), std(0x9aa1ab, { flatShading: true }), s.x + s.r * 0.5, -0.6, s.z + s.r * 0.3);
  });

  const boat = (hullColor, sail) => {
    const g = new THREE.Group();
    const hull = addMesh(g, new THREE.CylinderGeometry(0.95, 0.55, 0.75, 10), std(hullColor), 0, 0.15, 0);
    hull.scale.set(0.85, 1, 2.1);
    const deck = addMesh(g, new THREE.CylinderGeometry(0.85, 0.85, 0.1, 10), std(0xf3d9a8), 0, 0.55, 0);
    deck.scale.set(0.85, 1, 2.1);
    if (sail) {
      addMesh(g, new THREE.CylinderGeometry(0.07, 0.08, 4.2, 6), std(0x8d5a3c), 0, 2.5, 0);
      const tri = (pts, color) => {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
        geo.computeVertexNormals();
        addMesh(g, geo, std(color, { side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.12 }), 0, 0, 0);
      };
      tri([[0, 4.5, 0.05], [0, 1.0, 0.05], [0, 1.0, 1.9]], 0xfff8ee);
      tri([[0, 3.9, -0.1], [0, 1.0, -0.1], [0, 1.0, -1.6]], sail);
    }
    dynamic.add(g);
    return g;
  };

  [{ r: 100, a: 0.9, s: 0.018, hull: 0xe8505b, sail: 0xff8fab }, { r: 118, a: 3.9, s: -0.012, hull: 0x3a86c8, sail: 0xffd166 }].forEach(cfg => {
    const g = boat(cfg.hull, cfg.sail);
    g.scale.setScalar(1.35);
    movers.push((dt, t) => {
      cfg.a += cfg.s * dt;
      g.position.set(Math.cos(cfg.a) * cfg.r, -1.15 + Math.sin(t * 1.4 + cfg.r) * 0.09, Math.sin(cfg.a) * cfg.r * 0.82 + 6);
      g.rotation.y = Math.atan2(-Math.sin(cfg.a) * cfg.s, Math.cos(cfg.a) * cfg.s * 0.82);
      g.rotation.z = Math.sin(t * 1.1 + cfg.r) * 0.05;
    });
  });
  [[7.5, 51, 0.5, 0xffa94d], [-9, 47, -0.8, 0x63e6be]].forEach(([x, z, ry, col], i) => {
    const g = boat(col, null);
    g.scale.setScalar(0.82);
    g.position.set(x, -1.15, z);
    g.rotation.y = ry;
    movers.push((dt, t) => {
      g.position.y = -1.18 + Math.sin(t * 1.7 + i * 2) * 0.07;
      g.rotation.z = Math.sin(t * 1.3 + i) * 0.06;
    });
  });

  // A friendly whale that surfaces and spouts now and then
  const whale = new THREE.Group();
  const skin = std(0x4f86c6, { roughness: 0.5 });
  addMesh(whale, new THREE.SphereGeometry(2.2, 20, 14), skin, 0, 0, 0).scale.set(1, 0.72, 1.75);
  addMesh(whale, new THREE.SphereGeometry(1.9, 16, 12), std(0xd9ecff), 0, -0.55, 0.5).scale.set(0.95, 0.55, 1.6);
  addMesh(whale, new THREE.ConeGeometry(0.75, 2.4, 8), skin, 0, 0.3, -4.3).rotation.x = -Math.PI / 2.25;
  [-1, 1].forEach(s => {
    const fluke = addMesh(whale, new THREE.SphereGeometry(0.85, 10, 8), skin, s * 0.8, 0.85, -5.2);
    fluke.scale.set(1.15, 0.2, 0.6);
    fluke.rotation.y = s * 0.5;
    addMesh(whale, new THREE.SphereGeometry(0.17, 8, 8), std(0x12203a), s * 1.62, 0.35, 2.55, false);
    addMesh(whale, new THREE.SphereGeometry(0.06, 6, 6), std(0xffffff), s * 1.72, 0.42, 2.66, false);
  });
  const drops = Array.from({ length: 16 }, () => addMesh(whale, new THREE.SphereGeometry(0.16, 6, 6), std(0xe9fbff, { emissive: 0x7fd8ff, emissiveIntensity: 0.3 }), 0, 1.6, 1.6, false));
  whale.position.set(-24, -3, 70);
  whale.rotation.y = 1.1;
  dynamic.add(whale);
  movers.push((dt, t) => {
    const up = Math.max(0, Math.min(1, Math.sin(t * 0.28 + 1.2) * 2.2 + 0.6));
    whale.position.y = -4.2 + up * 3.5 + Math.sin(t * 1.2) * 0.08;
    drops.forEach((d, i) => {
      const k = (t * 0.9 + i / drops.length) % 1;
      const a = i * 2.4;
      d.visible = up > 0.95;
      d.position.set(Math.cos(a) * k * 0.9, 1.5 + k * 3.6 - k * k * 2.2, 1.6 + Math.sin(a) * k * 0.9);
      d.scale.setScalar(1.2 - k * 0.8);
    });
  });

  // Hot air balloon
  const balloon = new THREE.Group();
  const stripes = [0xff6b81, 0xfff3d6, 0xffc857, 0xfff3d6, 0x6fd3c4, 0xfff3d6];
  for (let k = 0; k < 12; k += 1) {
    addMesh(balloon, new THREE.SphereGeometry(2.6, 6, 16, (k / 12) * Math.PI * 2, Math.PI / 6), std(stripes[k % stripes.length]), 0, 4.2, 0, false).scale.y = 1.15;
  }
  addMesh(balloon, new THREE.BoxGeometry(1.1, 0.85, 1.1), std(0xa9713f), 0, 0, 0, false);
  [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([x, z]) => {
    addMesh(balloon, new THREE.CylinderGeometry(0.03, 0.03, 1.8, 4), std(0x6b4a30), x * 0.9, 1.1, z * 0.9, false);
  });
  dynamic.add(balloon);
  movers.push((dt, t) => {
    const a = t * 0.02 + 5.6;
    balloon.position.set(Math.cos(a) * 62, 10 + Math.sin(t * 0.4) * 1.2, Math.sin(a) * 44 - 6);
    balloon.rotation.y = t * 0.05;
  });

  // Seagulls
  const white = std(0xffffff, { side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.18 });
  for (let i = 0; i < 7; i += 1) {
    const g = new THREE.Group();
    addMesh(g, new THREE.SphereGeometry(0.22, 8, 6), white, 0, 0, 0, false).scale.set(0.8, 0.7, 1.9);
    const wings = [-1, 1].map(s => {
      const pivot = new THREE.Group();
      addMesh(pivot, new THREE.BoxGeometry(0.85, 0.04, 0.3), white, s * 0.45, 0, 0, false);
      g.add(pivot);
      return pivot;
    });
    dynamic.add(g);
    const r = 30 + i * 6;
    const speed = 0.09 + (i % 3) * 0.025;
    movers.push((dt, t) => {
      const a = t * speed + i * 1.9;
      g.position.set(Math.cos(a) * r, 11 + (i % 4) * 2 + Math.sin(t + i) * 0.7, Math.sin(a) * r * 0.75);
      g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a) * 0.75);
      const flap = Math.sin(t * 6 + i) * 0.45;
      wings[0].rotation.z = -flap;
      wings[1].rotation.z = flap;
    });
  }
  return dynamic;
}

export function updateScenery(dt, elapsed, camera) {
  if (seaMat) seaMat.uniforms.uTime.value = elapsed;
  if (fallsMat) fallsMat.uniforms.uTime.value = elapsed;
  if (skyMesh) skyMesh.position.copy(camera.position);
  movers.forEach(move => move(dt, elapsed));
}
