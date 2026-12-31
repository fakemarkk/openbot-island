// Shrine islet: five-storey pagoda, sea torii, stone terrace, cliffs with a waterfall,
// tea house, arched bridge, trees, koi, boat and falling petals.
import * as THREE from 'three';
import { SHRINE } from './scenery.js?v=7';

const WATER = -1.3; // sea level in the islet's own coordinates

const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });

// Flat normals survive the static mesh merge in app.js (flatShading does not).
function flat(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  return g;
}

function add(parent, geo, mat, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

const box = (p, w, h, d, mat, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
const cyl = (p, rt, rb, h, n, mat, x, y, z) => add(p, flat(new THREE.CylinderGeometry(rt, rb, h, n)), mat, x, y, z);

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function trisMesh(parent, pos, mat) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return add(parent, geo, mat);
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// ---------- Curved tiled roof with lifted corners ----------
function roof(parent, M, { x = 0, y, z = 0, ex, ez, tx, tz, rise, lift = 0.34, tips = true }) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  const lerp = (a, b, v) => a + (b - a) * v;
  const height = (u, v) => rise * (0.4 * v + 0.6 * v * v) + lift * Math.pow(Math.abs(u), 3.4) * Math.pow(1 - v, 1.6);
  const NU = 14;
  const NV = 6;

  for (let side = 0; side < 4; side += 1) {
    const odd = side % 2 === 1;
    const along = [odd ? ez : ex, odd ? tz : tx];
    const out = [odd ? ex : ez, odd ? tx : tz];
    const point = (u, v, dy = 0) => [u * lerp(along[0], along[1], v), height(u, v) + dy, lerp(out[0], out[1], v)];
    const top = [];
    const under = [];
    const edge = [];
    const ribs = [];
    const quad = (list, a, b, c, d) => list.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let i = 0; i < NU; i += 1) {
      const u0 = -1 + (2 * i) / NU;
      const u1 = -1 + (2 * (i + 1)) / NU;
      for (let j = 0; j < NV; j += 1) {
        const v0 = j / NV;
        const v1 = (j + 1) / NV;
        quad(top, point(u0, v0), point(u1, v0), point(u1, v1), point(u0, v1));
        quad(under, point(u0, v1, -0.11), point(u1, v1, -0.11), point(u1, v0, -0.11), point(u0, v0, -0.11));
      }
      quad(edge, point(u0, 0), point(u0, 0, -0.11), point(u1, 0, -0.11), point(u1, 0));
    }
    // round tile rows running down the slope
    const count = Math.max(3, Math.round((along[0] * 2) / 0.27));
    for (let k = 1; k < count; k += 1) {
      const s = -along[0] + (2 * along[0] * k) / count;
      for (let j = 0; j < NV; j += 1) {
        const v0 = j / NV;
        const v1 = (j + 1) / NV;
        const h0 = lerp(along[0], along[1], v0);
        const h1 = lerp(along[0], along[1], v1);
        if (Math.abs(s) > h1 - 0.03) break;
        const a = point((s - 0.065) / h0, v0);
        const b = point(s / h0, v0, 0.075);
        const c = point((s + 0.065) / h0, v0);
        const d = point((s - 0.065) / h1, v1);
        const e = point(s / h1, v1, 0.075);
        const f = point((s + 0.065) / h1, v1);
        quad(ribs, a, b, e, d);
        quad(ribs, b, c, f, e);
        if (j === 0) ribs.push(...a, ...c, ...b);
      }
    }
    const holder = new THREE.Group();
    holder.rotation.y = (side * Math.PI) / 2;
    g.add(holder);
    trisMesh(holder, top, M.tile);
    trisMesh(holder, ribs, M.rib);
    trisMesh(holder, under, M.redDeep);
    trisMesh(holder, edge, M.cream);
  }

  // hip ridges, gold tips and wind bells at the four corners
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
    const pts = [];
    for (let i = 0; i <= 8; i += 1) {
      const v = i / 8;
      pts.push(new THREE.Vector3(sx * lerp(ex, tx, v), height(1, v) + 0.08, sz * lerp(ez, tz, v)));
    }
    add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.085, 6), M.ridge);
    if (!tips) return;
    add(g, new THREE.SphereGeometry(0.11, 8, 6), M.gold, sx * ex, height(1, 0) + 0.12, sz * ez);
    cyl(g, 0.012, 0.012, 0.26, 4, M.ridge, sx * ex * 0.97, lift - 0.24, sz * ez * 0.97);
    cyl(g, 0.05, 0.09, 0.15, 6, M.gold, sx * ex * 0.97, lift - 0.42, sz * ez * 0.97);
  }));
  return g;
}

// ---------- Stone masonry ----------
function masonry(parent, M, rnd, { x, z, hx, hz, y0, y1 }) {
  box(parent, hx * 2 - 0.2, y1 - y0, hz * 2 - 0.2, M.mortar, x, (y0 + y1) / 2, z);
  const rows = Math.max(2, Math.round((y1 - y0) / 0.42));
  const rh = (y1 - y0) / rows;
  for (let r = 0; r < rows; r += 1) {
    const batter = (rows - 1 - r) * 0.06; // wider at the foot
    const faces = [
      { len: hx + batter, at: (s, w) => [x + s, z + hz + batter - 0.12, w, 0.3] },
      { len: hx + batter, at: (s, w) => [x + s, z - hz - batter + 0.12, w, 0.3] },
      { len: hz + batter, at: (s, w) => [x + hx + batter - 0.12, z + s, 0.3, w] },
      { len: hz + batter, at: (s, w) => [x - hx - batter + 0.12, z + s, 0.3, w] }
    ];
    faces.forEach(face => {
      let s = -face.len;
      let first = r % 2 === 0;
      while (s < face.len - 0.05) {
        let w = first ? 0.35 + rnd() * 0.2 : 0.55 + rnd() * 0.45;
        first = false;
        if (face.len - (s + w) < 0.3) w = face.len - s;
        const [px, pz, bw, bd] = face.at(s + w / 2, w - 0.05);
        const jut = rnd() * 0.05;
        box(parent, bw + (bw < 0.31 ? jut : 0), rh - 0.05, bd + (bd < 0.31 ? jut : 0), M.blocks[Math.floor(rnd() * M.blocks.length)], px, y0 + rh * (r + 0.5), pz);
        s += w;
      }
    });
  }
  // paving on top
  const nx = Math.round((hx * 2) / 0.75);
  const nz = Math.round((hz * 2) / 0.75);
  for (let i = 0; i < nx; i += 1) {
    for (let j = 0; j < nz; j += 1) {
      box(parent, (hx * 2) / nx - 0.04, 0.12, (hz * 2) / nz - 0.04, M.paving[(i + j) % 2], x - hx + ((i + 0.5) * hx * 2) / nx, y1 + 0.02, z - hz + ((j + 0.5) * hz * 2) / nz);
    }
  }
}

function railing(parent, M, from, to, posts) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const len = a.distanceTo(b);
  for (let i = 0; i <= posts; i += 1) {
    const p = a.clone().lerp(b, i / posts);
    const end = i === 0 || i === posts;
    box(parent, 0.09, end ? 0.62 : 0.48, 0.09, M.red, p.x, p.y + (end ? 0.31 : 0.24), p.z);
    if (end) add(parent, new THREE.SphereGeometry(0.08, 8, 6), M.gold, p.x, p.y + 0.68, p.z);
  }
  [0.46, 0.25].forEach(h => {
    const rail = box(parent, 0.07, 0.07, len, M.red, (a.x + b.x) / 2, (a.y + b.y) / 2 + h, (a.z + b.z) / 2);
    rail.lookAt(rail.parent.localToWorld(new THREE.Vector3(b.x, b.y + h, b.z)));
  });
}

function latticeWindow(parent, M, x, y, z, w, h, angle) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = angle;
  parent.add(g);
  box(g, w + 0.1, h + 0.1, 0.05, M.red, 0, 0, -0.02);
  box(g, w, h, 0.05, M.glow, 0, 0, 0.005);
  for (let i = 1; i < 4; i += 1) box(g, 0.028, h, 0.03, M.wood, -w / 2 + (w * i) / 4, 0, 0.04);
  [-h / 6, h / 6].forEach(py => box(g, w, 0.028, 0.03, M.wood, 0, py, 0.04));
}

// ---------- Pagoda ----------
function pagoda(parent, M, x, baseY, z) {
  const g = new THREE.Group();
  g.position.set(x, baseY, z);
  parent.add(g);
  const tiers = [[3.0, 1.35], [2.6, 0.86], [2.3, 0.82], [2.0, 0.78], [1.7, 0.74]];
  box(g, 3.7, 0.22, 3.7, M.blocks[0], 0, 0.11, 0);
  box(g, 3.45, 0.14, 3.45, M.red, 0, 0.29, 0);
  let y = 0.36;
  tiers.forEach(([w, h], i) => {
    const half = w / 2;
    box(g, w, h, w, M.cream, 0, y + h / 2, 0);
    for (let side = 0; side < 4; side += 1) {
      const face = new THREE.Group();
      face.rotation.y = (side * Math.PI) / 2;
      g.add(face);
      [-1, -0.36, 0.36, 1].forEach(k => cyl(face, 0.075, 0.075, h, 8, M.red, k * (half - 0.02), y + h / 2, half));
      [y + 0.06, y + h - 0.1].forEach(py => box(face, w + 0.14, 0.11, 0.09, M.red, 0, py, half + 0.02));
      // bracket blocks carrying the eaves
      const n = Math.round(w / 0.34);
      for (let k = 0; k <= n; k += 1) {
        const bx = -half + (w * k) / n;
        box(face, 0.13, 0.11, 0.22, M.redDeep, bx, y + h - 0.02, half + 0.1);
        box(face, 0.09, 0.08, 0.36, M.red, bx, y + h + 0.07, half + 0.16);
      }
      if (i === 0 && side === 0) {
        [-0.24, 0.24].forEach(dx => {
          box(face, 0.45, h * 0.7, 0.07, M.red, dx, y + h * 0.4, half + 0.03);
          [0.2, 0.45, 0.6].forEach(f => [-0.1, 0.1].forEach(ox => add(face, new THREE.SphereGeometry(0.028, 6, 5), M.gold, dx + ox, y + h * f, half + 0.075)));
        });
        box(face, 1.15, 0.1, 0.12, M.gold, 0, y + h * 0.8, half + 0.05);
        [-0.95, 0.95].forEach(dx => latticeWindow(face, M, dx, y + h * 0.5, half + 0.04, 0.42, h * 0.42, 0));
      } else {
        latticeWindow(face, M, 0, y + h * 0.5, half + 0.04, w * 0.3, h * 0.46, 0);
        if (i < 2) [-0.68, 0.68].forEach(k => latticeWindow(face, M, k * half, y + h * 0.5, half + 0.04, w * 0.14, h * 0.4, 0));
      }
    }
    if (i > 0) {
      const b = half + 0.34;
      box(g, b * 2, 0.09, b * 2, M.redDeep, 0, y + 0.01, 0);
      for (let side = 0; side < 4; side += 1) {
        const face = new THREE.Group();
        face.rotation.y = (side * Math.PI) / 2;
        g.add(face);
        railing(face, M, [-b + 0.06, y + 0.04, b - 0.06], [b - 0.06, y + 0.04, b - 0.06], Math.round(w / 0.42));
      }
    }
    const last = i === tiers.length - 1;
    const next = last ? 0.16 : tiers[i + 1][0] / 2 + 0.12;
    const rise = last ? 0.95 : 0.46;
    roof(g, M, { y: y + h + 0.1, ex: half + 0.92, ez: half + 0.92, tx: next, tz: next, rise, lift: 0.36 });
    y += h + 0.1 + rise;
  });
  // golden finial with nine rings
  box(g, 0.5, 0.22, 0.5, M.gold, 0, y + 0.08, 0);
  add(g, new THREE.SphereGeometry(0.24, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.gold, 0, y + 0.19, 0);
  cyl(g, 0.045, 0.07, 2.3, 6, M.gold, 0, y + 1.45, 0);
  for (let i = 0; i < 9; i += 1) {
    add(g, new THREE.TorusGeometry(0.25 - i * 0.012, 0.038, 6, 14), M.gold, 0, y + 0.6 + i * 0.165, 0).rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < 4; i += 1) {
    const fin = box(g, 0.02, 0.36, 0.2, M.gold, 0, y + 2.25, 0);
    fin.rotation.y = (i * Math.PI) / 4;
  }
  add(g, new THREE.SphereGeometry(0.11, 10, 8), M.gold, 0, y + 2.56, 0);
  add(g, new THREE.ConeGeometry(0.07, 0.22, 8), M.gold, 0, y + 2.74, 0);
}

// ---------- Torii ----------
function bentBeam(parent, mat, { len, h, d, y, z, curve }) {
  const geo = new THREE.BoxGeometry(len, h, d, 24, 1, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i += 1) {
    const t = Math.abs(p.getX(i)) / (len / 2);
    p.setY(i, p.getY(i) + curve * Math.pow(t, 3.2));
  }
  return add(parent, flat(geo), mat, 0, y, z);
}

function rope(parent, M, z, y, span, sag) {
  const points = offset => {
    const pts = [];
    for (let i = 0; i <= 40; i += 1) {
      const t = i / 40;
      const fat = 0.06 + 0.06 * Math.sin(Math.PI * t);
      const a = t * Math.PI * 16 + offset;
      pts.push(new THREE.Vector3(-span + span * 2 * t, y - sag * Math.sin(Math.PI * t) + Math.sin(a) * fat, z + Math.cos(a) * fat));
    }
    return new THREE.CatmullRomCurve3(pts);
  };
  add(parent, new THREE.TubeGeometry(points(0), 90, 0.11, 6), M.straw);
  add(parent, new THREE.TubeGeometry(points(Math.PI), 90, 0.11, 6), M.strawDark);
  // zigzag paper streamers and straw tassels
  [-0.66, -0.22, 0.22, 0.66].forEach(k => {
    const t = (k + 1) / 2;
    const py = y - sag * Math.sin(Math.PI * t) - 0.18;
    [[0, 0], [0.11, -0.22], [0, -0.44]].forEach(([dx, dy]) => box(parent, 0.17, 0.24, 0.03, M.paper, k * span + dx, py + dy, z + 0.1));
  });
  [-0.44, 0, 0.44].forEach(k => {
    const t = (k + 1) / 2;
    add(parent, new THREE.ConeGeometry(0.13, 0.55, 8), M.straw, k * span, y - sag * Math.sin(Math.PI * t) - 0.38, z);
  });
}

function paperLantern(parent, M, x, y, z, s = 1) {
  cyl(parent, 0.012, 0.012, 0.5 * s, 4, M.wood, x, y + 0.5 * s, z);
  const body = add(parent, new THREE.SphereGeometry(0.22 * s, 10, 10), M.glow, x, y, z, false);
  body.scale.y = 1.25;
  [0.27, -0.27].forEach(dy => cyl(parent, 0.14 * s, 0.14 * s, 0.07 * s, 10, M.redDeep, x, y + dy * s, z));
}

function torii(parent, M, z, lamps) {
  const g = new THREE.Group();
  const s0 = 0.8;
  g.position.set(0, WATER * (1 - s0), z); // smaller gate, same waterline
  g.scale.setScalar(s0);
  parent.add(g);
  const sx = 2.85;
  [-1, 1].forEach(s => {
    const post = cyl(g, 0.29, 0.37, 7.8, 14, M.red, s * sx, 1.5, 0);
    post.rotation.z = s * 0.03;
    cyl(g, 0.47, 0.53, 1.0, 14, M.ridge, s * (sx + 0.1), WATER + 0.25, 0);
    cyl(g, 0.55, 0.62, 0.5, 9, M.blocks[1], s * (sx + 0.11), WATER - 0.2, 0);
    cyl(g, 0.34, 0.34, 0.16, 14, M.gold, s * (sx - 0.09), 5.02, 0);
    // slanted braces on both sides of each post
    [-1, 1].forEach(dz => {
      const brace = cyl(g, 0.14, 0.17, 3.0, 10, M.red, s * (sx + 0.06), 0.1, dz * 0.95);
      brace.rotation.x = -dz * 0.17;
      cyl(g, 0.22, 0.24, 0.7, 10, M.ridge, s * (sx + 0.06), WATER + 0.1, dz * 1.2);
      box(g, 0.2, 0.18, 1.25, M.redDeep, s * (sx + 0.03), 0.75, dz * 0.55);
    });
    box(g, 0.2, 0.34, 0.66, M.gold, s * (sx + 0.55), 3.9, 0);
  });
  box(g, 7.6, 0.4, 0.34, M.red, 0, 3.9, 0);
  bentBeam(g, M.red, { len: 8.3, h: 0.34, d: 0.6, y: 5.2, z: 0, curve: 0.42 });
  bentBeam(g, M.ridge, { len: 9.1, h: 0.32, d: 0.84, y: 5.52, z: 0, curve: 0.62 });
  bentBeam(g, M.tile, { len: 9.3, h: 0.1, d: 0.98, y: 5.72, z: 0, curve: 0.66 });
  [-4.55, 4.55].forEach(x => box(g, 0.1, 0.42, 0.9, M.gold, x, 6.14, 0));
  // name plaque
  const tex = canvasTexture(128, 160, c => {
    c.fillStyle = '#1d1822';
    c.fillRect(0, 0, 128, 160);
    c.strokeStyle = '#f2c14e';
    c.lineWidth = 9;
    c.strokeRect(9, 9, 110, 142);
    c.fillStyle = '#ffd772';
    c.font = 'bold 84px serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('絆', 64, 84);
  });
  const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
  box(g, 0.98, 1.2, 0.14, M.gold, 0, 4.56, 0);
  [-1, 1].forEach(dz => {
    const plate = add(g, new THREE.PlaneGeometry(0.88, 1.1), face, 0, 4.56, dz * 0.305, false);
    if (dz < 0) plate.rotation.y = Math.PI;
    box(g, 0.9, 1.12, 0.22, M.ridge, 0, 4.56, dz * 0.18);
  });
  rope(g, M, 0.42, 3.62, sx - 0.2, 0.55);
  [-2.0, 2.0].forEach(x => {
    paperLantern(g, M, x, 2.55, 0.05, 1.15);
    lamps.push([x * s0, g.position.y + 2.55 * s0, z + 0.05 * s0]);
  });
}

// ---------- Smaller pieces ----------
function stoneLantern(parent, M, x, y, z, s, lamps) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  parent.add(g);
  cyl(g, 0.36, 0.44, 0.18, 6, M.blocks[1], 0, 0.09, 0);
  cyl(g, 0.13, 0.19, 0.72, 6, M.blocks[0], 0, 0.54, 0);
  cyl(g, 0.34, 0.2, 0.18, 6, M.blocks[2], 0, 0.98, 0);
  box(g, 0.34, 0.34, 0.34, M.glow, 0, 1.24, 0);
  [-1, 1].forEach(a => [-1, 1].forEach(b => box(g, 0.08, 0.36, 0.08, M.blocks[0], a * 0.19, 1.24, b * 0.19)));
  roof(g, { ...M, tile: M.blocks[2], rib: M.blocks[0], redDeep: M.blocks[1], cream: M.blocks[1], ridge: M.blocks[1] },
    { y: 1.46, ex: 0.46, ez: 0.46, tx: 0.08, tz: 0.08, rise: 0.26, lift: 0.14, tips: false });
  add(g, new THREE.SphereGeometry(0.11, 8, 6), M.blocks[1], 0, 1.82, 0);
  lamps.push([x, y + 1.24 * s, z]);
}

function banner(parent, M, mat, x, y, z) {
  cyl(parent, 0.04, 0.05, 2.5, 6, M.wood, x, y + 1.25, z);
  box(parent, 0.56, 0.06, 0.06, M.wood, x + 0.25, y + 2.42, z);
  add(parent, new THREE.BoxGeometry(0.46, 1.65, 0.035), mat, x + 0.28, y + 1.55, z);
}

function teaHouse(parent, M, x, y, z, angle, lamps) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = angle;
  parent.add(g);
  [-1, 1].forEach(a => [-1, 1].forEach(b => cyl(g, 0.07, 0.07, 0.35, 6, M.wood, a * 1.05, 0.17, b * 0.8)));
  box(g, 2.5, 0.14, 2.0, M.deck, 0, 0.39, 0);
  box(g, 2.0, 1.05, 1.4, M.cream, 0, 0.98, -0.15);
  [-1, -0.33, 0.33, 1].forEach(k => box(g, 0.1, 1.12, 0.1, M.wood, k * 1.0, 0.99, 0.56));
  box(g, 2.12, 0.1, 0.12, M.wood, 0, 1.45, 0.56);
  latticeWindow(g, M, -0.66, 0.96, 0.57, 0.46, 0.56, 0);
  latticeWindow(g, M, 0.66, 0.96, 0.57, 0.46, 0.56, 0);
  latticeWindow(g, M, 1.01, 1.0, -0.15, 0.6, 0.5, Math.PI / 2);
  [-0.21, 0, 0.21].forEach(dx => box(g, 0.19, 0.46, 0.04, M.indigo, dx, 1.18, 0.66));
  roof(g, M, { y: 1.5, z: -0.1, ex: 1.62, ez: 1.3, tx: 0.82, tz: 0.04, rise: 0.66, lift: 0.26, tips: false });
  box(g, 1.8, 0.14, 0.16, M.ridge, 0, 2.2, -0.1);
  [-0.92, 0.92].forEach(dx => box(g, 0.12, 0.3, 0.2, M.gold, dx, 2.3, -0.1));
  railing(g, M, [-1.18, 0.44, 0.94], [-0.35, 0.44, 0.94], 3);
  railing(g, M, [0.35, 0.44, 0.94], [1.18, 0.44, 0.94], 3);
  [-1.32, 1.32].forEach(dx => paperLantern(g, M, dx, 1.1, 0.95, 0.75));
  g.updateMatrix();
  [-1.32, 1.32].forEach(dx => {
    const p = new THREE.Vector3(dx, 1.1, 0.95).applyMatrix4(g.matrix);
    lamps.push([p.x, p.y, p.z]);
  });
}

function bridge(parent, M, from, to, height) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const g = new THREE.Group();
  g.position.copy(a);
  g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
  parent.add(g);
  const len = Math.hypot(b.x - a.x, b.z - a.z);
  const at = t => [(t * len), (b.y - a.y) * t + height * Math.sin(Math.PI * t)];
  const n = 14;
  for (let i = 0; i < n; i += 1) {
    const [z0, y0] = at(i / n);
    const [z1, y1] = at((i + 1) / n);
    const slope = -Math.atan2(y1 - y0, z1 - z0);
    const span = Math.hypot(z1 - z0, y1 - y0);
    const plank = box(g, 1.25, 0.1, span * 0.94, M.deck, 0, (y0 + y1) / 2, (z0 + z1) / 2);
    plank.rotation.x = slope;
    [-0.62, 0.62].forEach(x => {
      const beam = box(g, 0.14, 0.24, span * 1.05, M.red, x, (y0 + y1) / 2 - 0.1, (z0 + z1) / 2);
      beam.rotation.x = slope;
      const rail = box(g, 0.08, 0.08, span * 1.05, M.red, x, (y0 + y1) / 2 + 0.55, (z0 + z1) / 2);
      rail.rotation.x = slope;
      if (i % 2 === 0) box(g, 0.09, 0.6, 0.09, M.red, x, y0 + 0.28, z0);
      if (i % 7 === 0) add(g, new THREE.SphereGeometry(0.1, 8, 6), M.gold, x, y0 + 0.66, z0);
    });
  }
  [0.28, 0.72].forEach(t => {
    const [z, y] = at(t);
    [-0.55, 0.55].forEach(x => cyl(g, 0.09, 0.11, y + a.y - WATER + 0.3, 8, M.redDeep, x, y - (y + a.y - WATER + 0.3) / 2, z));
  });
}

// ---------- Trees and rocks ----------
function tree(parent, M, rnd, x, y, z, s, leaves, lean = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  parent.add(g);
  const tube = (pts, r) => add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 12, r, 7), M.bark);
  tube([[0, 0, 0], [lean * 0.35, 0.7, 0.05], [lean * 0.2, 1.3, -0.05], [lean * 0.7, 1.9, 0]], 0.17);
  const heads = [[lean * 0.7, 2.25, 0, 0.85], [lean * 0.7 - 0.85, 1.75, 0.25, 0.6], [lean * 0.7 + 0.85, 1.9, -0.2, 0.62], [lean * 0.5, 1.65, 0.75, 0.5], [lean * 0.6, 2.75, -0.25, 0.55]];
  heads.slice(1, 4).forEach(([hx, hy, hz]) => tube([[lean * 0.25, 1.15, 0], [hx * 0.6, hy - 0.2, hz * 0.6], [hx, hy, hz]], 0.075));
  heads.forEach(([hx, hy, hz, r]) => {
    for (let i = 0; i < 20; i += 1) {
      const a = rnd() * Math.PI * 2;
      const b = Math.acos(rnd() * 2 - 1);
      const d = r * (0.45 + rnd() * 0.55);
      add(g, flat(new THREE.IcosahedronGeometry(0.19 + rnd() * 0.13, 0)), leaves[Math.floor(rnd() * leaves.length)],
        hx + Math.sin(b) * Math.cos(a) * d, hy + Math.cos(b) * d * 0.62, hz + Math.sin(b) * Math.sin(a) * d);
    }
  });
}

function pine(parent, M, rnd, x, y, z, s, lean) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  parent.add(g);
  const pts = [[0, 0, 0], [lean * 0.5, 0.8, 0], [lean * 0.15, 1.6, 0.1], [lean * 0.65, 2.4, 0]].map(p => new THREE.Vector3(...p));
  add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.16, 7), M.bark);
  [[lean * 0.65, 2.55, 0, 0.9], [lean * 0.5 - 0.8, 1.7, 0.2, 0.65], [lean * 0.15 + 0.85, 1.35, -0.15, 0.6]].forEach(([px, py, pz, r]) => {
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2;
      const d = i === 0 ? 0 : r * 0.62;
      const pad = add(g, flat(new THREE.IcosahedronGeometry(r * 0.52, 0)), M.needles[i % 2], px + Math.cos(a) * d, py + rnd() * 0.12 + (i === 0 ? 0.16 : 0), pz + Math.sin(a) * d);
      pad.scale.y = 0.42;
    }
  });
}

function column(parent, M, rnd, x, z, r, top, moss = true) {
  const h = top - (WATER - 0.6);
  const mat = M.rock[Math.floor(rnd() * M.rock.length)];
  const c = cyl(parent, r * (0.82 + rnd() * 0.12), r, h, 6, mat, x, top - h / 2, z);
  c.rotation.y = rnd() * Math.PI;
  if (moss && rnd() < 0.7) cyl(parent, r * 0.86, r * 0.92, 0.14, 6, M.moss[Math.floor(rnd() * 2)], x, top + 0.05, z).rotation.y = c.rotation.y;
}

// Irregular rock or sand shelf with a darker wet foot.
function shelf(parent, rnd, rTop, rBot, y0, y1, colors, seg = 36) {
  const wob = Array.from({ length: seg }, () => 0.9 + rnd() * 0.2);
  const ring = (r, y) => wob.map((k, i) => [Math.sin((i / seg) * Math.PI * 2) * r * k, y, Math.cos((i / seg) * Math.PI * 2) * r * k]);
  const low = ring(rBot, y0);
  const high = ring(rTop, y1);
  const pos = [];
  const col = [];
  const color = new THREE.Color();
  const tri = (a, b, c, hex) => {
    color.set(hex).multiplyScalar(0.93 + rnd() * 0.14);
    [a, b, c].forEach(p => {
      pos.push(...p);
      col.push(color.r, color.g, color.b);
    });
  };
  for (let i = 0; i < seg; i += 1) {
    const j = (i + 1) % seg;
    tri(low[i], low[j], high[j], colors[1]);
    tri(low[i], high[j], high[i], colors[1]);
    tri(high[i], high[j], [0, y1, 0], colors[0]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  add(parent, geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
}

// ---------- Moving things ----------
function waterfall(parent) {
  const pos = [];
  const uv = [];
  const idx = [];
  const n = 20;
  for (let i = 0; i <= n; i += 1) {
    const t = i / n; // 0 at the foot
    const y = WATER + 0.05 + t * 5.1;
    const z = 1.95 + Math.pow(1 - t, 2) * 0.85 - Math.pow(t, 6) * 0.45;
    const w = 0.78 - t * 0.26;
    pos.push(-5.55 - w, y, z, -5.55 + w, y, z);
    uv.push(0, t, 1, t);
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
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
        float s = sin(vUv.x * 23.0) * 0.6 + sin(vUv.x * 47.0 + 2.0) * 0.4;
        float flow = sin(vUv.y * 24.0 + uTime * 7.0 + s * 3.2);
        float white = smoothstep(0.2, 0.95, flow) + smoothstep(0.82, 1.0, vUv.y) + smoothstep(0.22, 0.0, vUv.y);
        vec3 col = mix(vec3(0.35, 0.76, 0.9), vec3(1.0), clamp(white, 0.0, 1.0));
        float edge = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x);
        gl_FragColor = vec4(col * uTint, edge * 0.93);
      }`
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  parent.add(mesh);

  const foamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  const foam = Array.from({ length: 14 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), foamMat);
    m.position.set(-5.55 + Math.sin(i * 2.4) * 0.85, WATER + 0.06, 2.85 + Math.cos(i * 1.7) * 0.32);
    parent.add(m);
    return m;
  });
  return (elapsed, day) => {
    mat.uniforms.uTime.value = elapsed;
    mat.uniforms.uTint.value.setRGB(0.42 + 0.58 * day, 0.5 + 0.5 * day, 0.68 + 0.32 * day);
    foamMat.color.copy(mat.uniforms.uTint.value);
    foam.forEach((m, i) => {
      const k = (elapsed * 1.3 + i * 0.29) % 1;
      m.scale.set(0.35 + k, (0.35 + k) * 0.5 * (1 - k), 0.35 + k);
    });
  };
}

function boat(parent, M, x, z, angle, lamps) {
  const g = new THREE.Group();
  g.position.set(x, WATER, z);
  g.rotation.y = angle;
  parent.add(g);
  const n = 16;
  const ribs = [];
  for (let i = 0; i <= n; i += 1) {
    const t = (i / n) * 2 - 1;
    const w = 0.72 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.4)), 0.6) + 0.04;
    const top = 0.46 + 0.42 * Math.pow(Math.abs(t), 3);
    const bottom = -0.05 + 0.34 * Math.pow(Math.abs(t), 3);
    ribs.push([[-w, top, t * 2.1], [-w * 0.55, bottom, t * 2.0], [w * 0.55, bottom, t * 2.0], [w, top, t * 2.1]]);
  }
  const hull = [];
  const inner = [];
  const quad = (list, a, b, c, d) => list.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < 3; k += 1) quad(hull, ribs[i][k], ribs[i][k + 1], ribs[i + 1][k + 1], ribs[i + 1][k]);
    const floor = r => [[r[0][0] * 0.8, 0.22, r[0][2]], [r[3][0] * 0.8, 0.22, r[3][2]]];
    const [a, b] = floor(ribs[i]);
    const [c, d] = floor(ribs[i + 1]);
    quad(inner, a, c, d, b);
    [0, 3].forEach(k => {
      const rail = [ribs[i][k], ribs[i + 1][k]].map(p => new THREE.Vector3(...p));
      const beam = box(g, 0.1, 0.09, rail[0].distanceTo(rail[1]) * 1.05, M.red, (rail[0].x + rail[1].x) / 2, (rail[0].y + rail[1].y) / 2, (rail[0].z + rail[1].z) / 2);
      beam.rotation.y = Math.atan2(rail[1].x - rail[0].x, rail[1].z - rail[0].z);
    });
  }
  trisMesh(g, hull, new THREE.MeshStandardMaterial({ color: 0x8a5232, roughness: 0.85, side: THREE.DoubleSide }));
  trisMesh(g, inner, M.deck);
  cyl(g, 0.05, 0.07, 3.0, 8, M.wood, 0, 1.7, 0.25);
  [3.05, 1.2].forEach(y => box(g, 1.6, 0.07, 0.07, M.wood, 0, y, 0.25));
  const sail = new THREE.PlaneGeometry(1.5, 1.8, 8, 6);
  const p = sail.attributes.position;
  for (let i = 0; i < p.count; i += 1) p.setZ(i, 0.28 * Math.cos((p.getX(i) / 1.5) * Math.PI) * Math.cos((p.getY(i) / 1.8) * Math.PI * 0.6));
  add(g, flat(sail), new THREE.MeshStandardMaterial({ color: 0xfff1d6, roughness: 0.9, side: THREE.DoubleSide }), 0, 2.12, 0.27);
  box(g, 0.75, 0.5, 0.8, M.cream, 0, 0.5, -0.9);
  box(g, 0.95, 0.12, 1.0, M.tile, 0, 0.82, -0.9);
  paperLantern(g, M, 0, 0.95, 1.65, 0.7);
  return (elapsed, lampOut) => {
    g.position.y = WATER + Math.sin(elapsed * 1.1) * 0.06;
    g.rotation.z = Math.sin(elapsed * 0.8) * 0.035;
    g.rotation.x = Math.sin(elapsed * 0.65 + 1) * 0.02;
    g.updateMatrix();
    lampOut.copy(new THREE.Vector3(0, 0.95, 1.65).applyMatrix4(g.matrix));
  };
}

function koi(parent) {
  const colors = [0xff7a3c, 0xfff4e8, 0xff4f3a, 0xffb03a];
  const mats = colors.map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.88 }));
  const body = new THREE.SphereGeometry(0.34, 10, 8);
  body.scale(1, 0.16, 0.34);
  const tail = new THREE.ConeGeometry(0.13, 0.24, 3);
  tail.rotateZ(-Math.PI / 2);
  tail.scale(1, 0.2, 1);
  tail.translate(-0.4, 0, 0);
  const schools = [[-5.2, 9.4], [3.4, 11.6], [-1.5, 13.0], [6.8, 8.2]];
  const fish = Array.from({ length: 18 }, (_, i) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(body, mats[i % mats.length]), new THREE.Mesh(tail, mats[(i + (i % 3 === 0 ? 1 : 0)) % mats.length]));
    g.scale.setScalar(0.8 + (i % 4) * 0.16);
    parent.add(g);
    const [cx, cz] = schools[i % schools.length];
    return { g, cx, cz, r: 0.6 + (i % 5) * 0.32, speed: (i % 4 === 0 ? -1 : 1) * (0.34 + (i % 3) * 0.09), phase: i * 1.7 };
  });
  return (elapsed, day) => {
    mats.forEach((m, i) => m.color.set(colors[i]).multiplyScalar(0.35 + 0.65 * day));
    fish.forEach(f => {
      const a = f.phase + elapsed * f.speed;
      f.g.position.set(f.cx + Math.cos(a) * f.r, WATER + 0.11, f.cz + Math.sin(a) * f.r);
      f.g.rotation.y = -a - (Math.sign(f.speed) * Math.PI) / 2 + Math.sin(elapsed * 6 + f.phase) * 0.18;
    });
  };
}

function petals(parent, sources) {
  const n = 90;
  const rnd = seeded(515);
  const data = Array.from({ length: n }, (_, i) => ({ s: sources[i % sources.length], dx: (rnd() - 0.5) * 3, dz: (rnd() - 0.5) * 3, k: rnd(), phase: rnd() * 6.28, speed: 0.06 + rnd() * 0.05 }));
  const pos = new Float32Array(n * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const map = canvasTexture(32, 32, c => {
    c.fillStyle = '#ffd1e3';
    c.beginPath();
    c.ellipse(16, 16, 14, 8, 0.6, 0, Math.PI * 2);
    c.fill();
  });
  const mat = new THREE.PointsMaterial({ map, size: 0.34, transparent: true, depthWrite: false });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  parent.add(points);
  return (elapsed, day) => {
    mat.color.setScalar(0.4 + 0.6 * day);
    data.forEach((p, i) => {
      const t = (p.k + elapsed * p.speed) % 1;
      pos[i * 3] = p.s[0] + p.dx + Math.sin(elapsed * 0.9 + p.phase) * 0.45 + t * 1.8;
      pos[i * 3 + 1] = p.s[1] + (WATER - p.s[1]) * t + Math.sin(elapsed * 2 + p.phase) * 0.08;
      pos[i * 3 + 2] = p.s[2] + p.dz + Math.cos(elapsed * 0.7 + p.phase) * 0.45 + t * 1.2;
    });
    geo.attributes.position.needsUpdate = true;
  };
}

export function buildShrine(scene, dynamic, { windowMats, glowTexture }) {
  const rnd = seeded(24601);
  const k = SHRINE.scale;
  const place = obj => {
    obj.position.set(SHRINE.x, 1.3 * (k - 1), SHRINE.z); // keeps the waterline at sea level
    obj.rotation.y = SHRINE.yaw;
    obj.scale.setScalar(k);
    return obj;
  };
  const g = place(new THREE.Group());
  const live = place(new THREE.Group());
  scene.add(g);
  dynamic.add(live);

  const M = {
    red: std(0xd8432c, { roughness: 0.55 }),
    redDeep: std(0x9d2f24),
    tile: std(0x4a5a78, { roughness: 0.6 }),
    rib: std(0x66789a, { roughness: 0.55 }),
    ridge: std(0x2b2835),
    cream: std(0xfff0d8),
    gold: std(0xf6c04a, { roughness: 0.35, metalness: 0.25 }),
    wood: std(0x5e3b28),
    deck: std(0xa9744a),
    bark: std(0x6f4633),
    indigo: std(0x39518f),
    straw: std(0xe8cd86),
    strawDark: std(0xc9a75e),
    paper: std(0xffffff),
    mortar: std(0x77726c),
    blocks: [std(0xd8d2c4), std(0xc3bcae), std(0xaea89d), std(0xcfc3ad)],
    paving: [std(0xe4dccb), std(0xd2c9b6)],
    rock: [std(0x8d8780), std(0x736d6a), std(0xa39a8d), std(0x857a70)],
    moss: [std(0x6fae46), std(0x8cc653)],
    needles: [std(0x2f7d46), std(0x3f9655)],
    glow: std(0xffdc9a, { emissive: 0xffa53d, emissiveIntensity: 0.2 })
  };
  windowMats.push(M.glow);
  const sakura = [std(0xffa9c9), std(0xff8db8), std(0xffc9dd), std(0xfbd9e8)];
  const maple = [std(0xe5452f), std(0xc92f2a), std(0xf06a35)];
  const lamps = [];

  // ground: sand shelf, rock court, lawn
  shelf(g, rnd, 7.4, 8.3, -2.6, -0.85, ['#f6dca4', '#b9996c']);
  shelf(g, rnd, 6.3, 6.7, -0.95, -0.35, ['#d9cfae', '#8f877a']);
  shelf(g, rnd, 5.4, 5.6, -0.45, -0.22, ['#8fca5a', '#77a84c'], 28);

  // stone terrace and staircase
  masonry(g, M, rnd, { x: 0, z: -1.9, hx: 3.0, hz: 2.6, y0: -0.3, y1: 1.9 });
  const front = 0.72;
  const steps = 10;
  for (let i = 0; i < steps; i += 1) {
    const top = 1.9 - (i + 1) * 0.21;
    const z = front + 0.16 + i * 0.34;
    box(g, 2.0, top + 0.35, 0.36, M.mortar, 0, (top - 0.35) / 2, z);
    box(g, 2.06, 0.09, 0.4, M.paving[i % 2], 0, top + 0.04, z);
  }
  const foot = front + steps * 0.34;
  [-1.14, 1.14].forEach(x => railing(g, M, [x, 1.84, front + 0.05], [x, -0.14, foot], 6));
  [-1, 1].forEach(s => {
    railing(g, M, [s * 1.14, 1.96, 0.55], [s * 2.82, 1.96, 0.55], 4);
    railing(g, M, [s * 2.82, 1.96, 0.55], [s * 2.82, 1.96, -4.35], 10);
  });
  railing(g, M, [-2.82, 1.96, -4.35], [2.82, 1.96, -4.35], 12);
  for (let i = 0; i < 8; i += 1) {
    const stepStone = cyl(g, 0.46, 0.5, 0.12, 7, M.paving[i % 2], (i % 2 ? 0.28 : -0.24), i < 4 ? -0.24 - i * 0.07 : -0.6 - (i - 4) * 0.1, foot + 0.55 + i * 0.52);
    stepStone.rotation.y = i;
  }

  pagoda(g, M, 0, 1.97, -2.15);
  torii(g, M, 10.4, lamps);

  [[-1.55, -0.3, foot + 0.3, 0.92], [1.55, -0.3, foot + 0.3, 0.92], [-2.4, 1.97, 0.1, 0.72], [2.4, 1.97, 0.1, 0.72], [-1.3, -0.85, 6.9, 0.8], [1.35, -0.85, 6.9, 0.8]]
    .forEach(([x, y, z, s]) => stoneLantern(g, M, x, y, z, s, lamps));

  // red offering banners beside the stairs
  const bannerTex = canvasTexture(64, 232, c => {
    c.fillStyle = '#d4362a';
    c.fillRect(0, 0, 64, 232);
    c.fillStyle = '#fff2dc';
    c.fillRect(0, 0, 64, 12);
    c.fillRect(0, 220, 64, 12);
    c.font = 'bold 44px serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    ['奉', '納', '灯', '火'].forEach((ch, i) => c.fillText(ch, 32, 42 + i * 50));
  });
  const bannerMat = new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.85 });
  [[-2.5, 1.5], [-2.5, 2.7], [-2.3, 3.9], [2.0, 1.5], [2.0, 2.7], [1.8, 3.9]].forEach(([x, z]) => banner(g, M, bannerMat, x, -0.25, z));

  // basalt cliffs: tall behind the waterfall, lower around the back
  [[-4.55, 1.35, 0.55, 3.2], [-4.35, 0.35, 0.6, 4.0], [-5.55, 1.2, 0.68, 3.75], [-6.55, 1.25, 0.55, 2.7], [-5.0, -0.2, 0.7, 4.7],
    [-6.1, 0.15, 0.66, 3.9], [-4.2, -1.0, 0.6, 3.1], [-5.7, -1.1, 0.72, 4.35], [-6.8, -0.7, 0.55, 2.4], [-4.8, -1.9, 0.62, 3.5],
    [-6.3, -1.9, 0.6, 2.9], [-5.2, -2.8, 0.7, 2.6], [-4.1, -3.5, 0.62, 2.1], [-6.0, -3.0, 0.5, 1.6], [-7.1, 0.5, 0.45, 1.1],
    [-4.3, 2.0, 0.42, 1.0], [-6.9, 2.0, 0.4, 0.5], [-3.3, -4.9, 0.6, 1.7], [-2.0, -5.6, 0.55, 2.4], [-0.6, -5.9, 0.6, 1.5],
    [0.8, -5.8, 0.55, 2.1], [3.6, -5.0, 0.62, 2.7], [4.5, -4.2, 0.55, 1.8], [2.8, -5.9, 0.48, 1.2], [5.3, -3.2, 0.5, 0.9]]
    .forEach(([x, z, r, top]) => column(g, M, rnd, x, z, r, top));
  box(g, 1.15, 0.14, 0.75, M.rock[1], -5.55, 3.72, 1.62);

  // shore boulders
  for (let i = 0; i < 46; i += 1) {
    const a = (i / 46) * Math.PI * 2 + rnd() * 0.1;
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.34) continue; // keep the landing open
    const d = 6.9 + rnd() * 0.9;
    const s = 0.22 + rnd() * 0.42;
    const rock = add(g, flat(new THREE.DodecahedronGeometry(s, 0)), M.rock[i % 4], Math.sin(a) * d, -1.0 + rnd() * 0.25, Math.cos(a) * d);
    rock.scale.y = 0.6 + rnd() * 0.4;
    rock.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
  }
  // sea stacks around the islet
  [[-9.6, -4.4, 0.8, 1.9], [-10.4, -3.5, 0.55, 1.0], [-8.9, -5.4, 0.5, 0.8], [9.4, -5.6, 0.75, 2.4], [10.2, -4.6, 0.55, 1.2]]
    .forEach(([x, z, r, top]) => column(g, M, rnd, x, z, r, top));

  // tea house, then a red bridge out to a small rock with its own lantern
  teaHouse(g, M, 4.55, -0.3, 0.55, -0.35, lamps);
  [[8.8, 5.5, 0.75, -0.4], [9.6, 5.1, 0.6, 0.35], [8.4, 6.3, 0.5, -0.75], [9.6, 6.2, 0.55, -0.45]]
    .forEach(([x, z, r, top]) => column(g, M, rnd, x, z, r, top, false));
  cyl(g, 1.25, 1.35, 0.2, 9, M.moss[0], 9.0, -0.4, 5.7);
  bridge(g, M, [5.3, -0.42, 3.0], [8.3, -0.3, 5.25], 0.95);
  stoneLantern(g, M, 9.55, -0.32, 6.0, 0.75, lamps);

  // trees
  tree(g, M, rnd, -3.55, -0.25, 3.0, 1.0, sakura, -0.5);
  tree(g, M, rnd, 4.0, -0.3, -2.2, 1.25, sakura, 0.4);
  tree(g, M, rnd, -2.7, -0.3, -5.0, 0.8, sakura, -0.3);
  tree(g, M, rnd, -5.3, 4.65, -0.5, 0.72, maple, -0.35);
  tree(g, M, rnd, 5.0, -0.3, -0.9, 0.8, maple, 0.3);
  tree(g, M, rnd, 9.0, -0.35, 5.45, 0.55, maple, 0.4);
  pine(g, M, rnd, -5.9, 4.0, -1.6, 0.9, -0.8);
  pine(g, M, rnd, 2.3, -0.3, -5.1, 0.9, 0.7);
  pine(g, M, rnd, 9.4, 2.4, -5.6, 0.62, 0.6);
  pine(g, M, rnd, -9.6, 1.9, -4.4, 0.55, -0.6);

  // shrubs and flowers on the lawn
  for (let i = 0; i < 70; i += 1) {
    const a = rnd() * Math.PI * 2;
    const d = 3.6 + rnd() * 1.6;
    const x = Math.sin(a) * d;
    const z = Math.cos(a) * d;
    if ((Math.abs(x) < 3.3 && z < 1.0 && z > -4.8) || (Math.abs(x) < 2.3 && z > 0)) continue;
    if (x > 3.0 && x < 6.2 && z > -0.8 && z < 2.2) continue;
    if (i % 3 === 0) add(g, new THREE.SphereGeometry(0.09, 6, 5), i % 2 ? sakura[0] : M.paper, x, -0.12, z, false);
    else {
      const bush = add(g, flat(new THREE.IcosahedronGeometry(0.2 + rnd() * 0.22, 0)), M.moss[i % 2], x, -0.12, z);
      bush.scale.y = 0.7;
    }
  }

  // moving parts
  const falls = waterfall(live);
  const boatLamp = new THREE.Vector3();
  const sail = boat(live, M, 5.9, 11.2, -0.95, lamps);
  const fish = koi(live);
  const drift = petals(live, [[-4.0, 2.3, 3.0], [4.6, 2.7, -2.2], [-2.9, 1.7, -5.0]]);

  const haloPos = new Float32Array((lamps.length + 1) * 3);
  lamps.forEach((p, i) => haloPos.set(p, i * 3));
  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute('position', new THREE.BufferAttribute(haloPos, 3));
  const haloMat = new THREE.PointsMaterial({ map: glowTexture, size: 3.4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const halo = new THREE.Points(haloGeo, haloMat);
  halo.frustumCulled = false;
  live.add(halo);

  // warm lamp light over the stairs and gate after dark
  const warm = [[0, 3.2, 3.6], [0, 2.6, 10.6]].map(([x, y, z]) => {
    const light = new THREE.PointLight(0xffa54a, 0, 17, 1.4);
    light.position.set(x, y, z);
    live.add(light);
    return light;
  });

  return {
    group: g,
    update(elapsed, night) {
      const day = 1 - Math.max(0, Math.min(1, night));
      falls(elapsed, day);
      fish(elapsed, day);
      drift(elapsed, day);
      sail(elapsed, boatLamp);
      warm.forEach(light => { light.intensity = Math.max(0, night - 0.35) * 30; });
      haloPos.set([boatLamp.x, boatLamp.y, boatLamp.z], lamps.length * 3);
      haloGeo.attributes.position.needsUpdate = true;
      haloMat.opacity = Math.max(0, night - 0.3) * 1.1;
      halo.visible = haloMat.opacity > 0.02;
    }
  };
}
