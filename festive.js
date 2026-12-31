// New Year decorations, weather, hidden stars, pets and evening get-togethers.
import * as THREE from 'three';
import { COAST } from './scenery.js?v=7';

const TREE = { x: 0, z: 3, r: 2.9, scale: 1.45 };
const STAR_KEY = 'island-stars-v1';
const STAR_SPOTS = [
  [-8, 34], [9, 35], [38, -10], [41, 13], [-39, -1], [-34, -15],
  [13, -29], [-10, -24], [-33, 29], [33, 33], [73, 27], [-72, 27]
];
const GATHER_LINES = [
  'ใกล้ปีใหม่แล้ว!', 'ต้นไม้ปีนี้สวยจัง', 'คืนนี้รอดูพลุด้วยกันนะ', 'ปีหน้าขอให้งานปังทุกคน',
  'ใครมีของขวัญให้บ้าง~', 'เคาท์ดาวน์ด้วยกันนะ', 'ปีนี้เหนื่อยแต่สนุกมาก', 'ขอโกโก้อุ่น ๆ สักแก้ว'
];
const PARTY_COLORS = [0xff5d73, 0xffd166, 0x06d6a0, 0x4cc9f0, 0xc77dff, 0xff9f43, 0xffffff];

const pick = list => list[Math.floor(Math.random() * list.length)];
const between = (a, b) => a + Math.random() * (b - a);

function part(parent, geo, mat, x, y, z, shadow = false) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  parent.add(m);
  return m;
}

function hitSphere(parent, radius, y = 0) {
  part(parent, new THREE.SphereGeometry(radius, 8, 6), new THREE.MeshBasicMaterial({ visible: false }), 0, y, 0);
}

// ---------- Christmas tree ----------
function buildTree(scene) {
  const g = new THREE.Group();
  g.position.set(TREE.x, 0, TREE.z);
  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true, ...extra });
  part(g, new THREE.CylinderGeometry(0.32, 0.42, 0.9, 8), std(0x8a5a36), 0, 0.45, 0, true);
  const tiers = [[1.9, 2.0, 1.75], [1.5, 1.8, 2.85], [1.05, 1.6, 3.9]];
  tiers.forEach(([r, h, y], i) => part(g, new THREE.ConeGeometry(r, h, 11), std(i % 2 ? 0x2f9e63 : 0x27895a), 0, y, 0, true));
  const star = makeStarMesh(0.55, 0xffd43b);
  star.position.set(0, 5.05, 0);
  g.add(star);

  const bulbs = [];
  tiers.forEach(([r, h, y], tier) => {
    const n = 16 - tier * 3;
    for (let i = 0; i < n; i += 1) {
      const t = 0.12 + ((i * 7) % n) / n * 0.55;
      const a = (i / n) * Math.PI * 2 + tier;
      const rr = r * (1 - t) + 0.07;
      bulbs.push([Math.cos(a) * rr, y - h / 2 + h * t, Math.sin(a) * rr]);
    }
  });
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), bulbs.length);
  const dummy = new THREE.Object3D();
  bulbs.forEach((p, i) => {
    dummy.position.set(...p);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
    inst.setColorAt(i, new THREE.Color(PARTY_COLORS[i % PARTY_COLORS.length]));
  });
  g.add(inst);

  // Presents under the tree
  [[1.7, 0.5, 0xff5d73], [-1.6, 0.9, 0x4cc9f0], [0.4, 1.95, 0xffd166], [-0.9, -1.6, 0xc77dff], [1.3, -1.3, 0x06d6a0]].forEach(([x, z, color], i) => {
    const s = 0.55 + (i % 3) * 0.12;
    const box = new THREE.Group();
    box.position.set(x, 0, z);
    box.rotation.y = i * 0.7;
    part(box, new THREE.BoxGeometry(s, s, s), std(color), 0, s / 2, 0, true);
    part(box, new THREE.BoxGeometry(s * 1.04, s * 1.04, s * 0.18), std(0xfff8e7), 0, s / 2, 0);
    part(box, new THREE.BoxGeometry(s * 0.18, s * 1.04, s * 1.04), std(0xfff8e7), 0, s / 2, 0);
    g.add(box);
  });

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const c = canvas.getContext('2d');
  c.fillStyle = 'rgba(196, 48, 66, 0.94)';
  c.beginPath();
  c.roundRect ? c.roundRect(8, 16, 496, 96, 40) : c.rect(8, 16, 496, 96);
  c.fill();
  c.lineWidth = 7;
  c.strokeStyle = '#ffe08a';
  c.stroke();
  c.fillStyle = '#fff8e7';
  c.font = '700 46px "Leelawadee UI", "Thonburi", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('สวัสดีปีใหม่ 2027', 256, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, toneMapped: false, depthWrite: false }));
  sign.position.set(0, 6.7, 0);
  sign.scale.set(6, 1.5, 1);
  g.add(sign);

  g.scale.setScalar(TREE.scale);
  scene.add(g);
  return { star, inst };
}

function makeStarMesh(r, color) {
  const shape = new THREE.Shape();
  for (let i = 0; i <= 10; i += 1) {
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
    const rr = i % 2 ? r * 0.46 : r;
    if (i === 0) shape.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else shape.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: r * 0.28, bevelEnabled: false });
  geo.translate(0, 0, -r * 0.14);
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.75, roughness: 0.35 }));
}

// ---------- Fireworks ----------
function buildFireworks(scene) {
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const d = dot.getContext('2d');
  const glow = d.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, 'rgba(255,255,255,1)');
  glow.addColorStop(0.55, 'rgba(255,255,255,0.95)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  d.fillStyle = glow;
  d.fillRect(0, 0, 32, 32);
  const dotTex = new THREE.CanvasTexture(dot);
  const bursts = [];
  const queue = [];
  const launch = (night) => {
    const count = 150;
    const origin = new THREE.Vector3(between(-28, 28), between(14, 24), between(-38, 2));
    const pos = new Float32Array(count * 3);
    const vel = [];
    const speed = between(10, 14);
    for (let i = 0; i < count; i += 1) {
      const u = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const v = speed * between(0.82, 1.05);
      vel.push(new THREE.Vector3(Math.cos(a) * s * v, u * v, Math.sin(a) * s * v));
      pos.set([origin.x, origin.y, origin.z], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: pick(PARTY_COLORS.slice(0, 6)), map: dotTex, size: 7, sizeAttenuation: false, transparent: true, fog: false,
      depthWrite: false, toneMapped: false, blending: night > 0.6 ? THREE.AdditiveBlending : THREE.NormalBlending
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.renderOrder = 10;
    scene.add(points);
    bursts.push({ points, vel, age: 0, life: between(2.2, 2.8) });
  };
  return {
    show(count) {
      for (let i = 0; i < count; i += 1) queue.push(i * 0.42 + Math.random() * 0.2);
    },
    update(dt, night) {
      for (let i = queue.length - 1; i >= 0; i -= 1) {
        queue[i] -= dt;
        if (queue[i] <= 0) {
          queue.splice(i, 1);
          launch(night);
        }
      }
      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const b = bursts[i];
        b.age += dt;
        const attr = b.points.geometry.attributes.position;
        const drag = Math.pow(0.22, dt);
        b.vel.forEach((v, j) => {
          v.multiplyScalar(drag);
          v.y -= 3.2 * dt;
          attr.setXYZ(j, attr.getX(j) + v.x * dt, attr.getY(j) + v.y * dt, attr.getZ(j) + v.z * dt);
        });
        attr.needsUpdate = true;
        b.points.material.opacity = Math.max(0, 1 - Math.pow(b.age / b.life, 2));
        if (b.age >= b.life) {
          scene.remove(b.points);
          b.points.geometry.dispose();
          b.points.material.dispose();
          bursts.splice(i, 1);
        }
      }
    }
  };
}

// ---------- Sky lanterns ----------
function buildSkyLanterns(scene) {
  const count = 26;
  const inst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.42, 0.3, 0.8, 8, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffa94d, side: THREE.DoubleSide, toneMapped: false, transparent: true, opacity: 0.95 }),
    count
  );
  inst.frustumCulled = false;
  const beach = COAST.main;
  const spawn = (l, y) => {
    const p = pick(beach);
    l.x = p.x * 0.94;
    l.z = p.z * 0.94;
    l.y = y;
    l.speed = between(0.7, 1.4);
    l.phase = Math.random() * 10;
  };
  const list = Array.from({ length: count }, () => {
    const l = {};
    spawn(l, between(1, 24));
    return l;
  });
  const dummy = new THREE.Object3D();
  // a lantern drifting right past the lens reads as a big orange block, so shrink the near ones
  let eye = null;
  inst.onBeforeRender = (renderer, world, camera) => { eye = camera.position; };
  scene.add(inst);
  return (dt, elapsed, night) => {
    inst.visible = night > 0.2;
    if (!inst.visible) return;
    list.forEach((l, i) => {
      l.y += l.speed * dt;
      if (l.y > 28) spawn(l, 0.8);
      dummy.position.set(l.x + Math.sin(elapsed * 0.4 + l.phase) * 1.2, l.y, l.z + Math.cos(elapsed * 0.3 + l.phase) * 0.8);
      dummy.scale.setScalar(eye ? THREE.MathUtils.smoothstep(dummy.position.distanceTo(eye), 18, 34) : 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
  };
}

// ---------- Rain and rainbow ----------
function buildWeather(scene) {
  const drops = 1100;
  const pos = new Float32Array(drops * 6);
  const seeds = Array.from({ length: drops }, () => [between(-50, 50), between(0, 40), between(-50, 50)]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0, depthWrite: false });
  const rain = new THREE.LineSegments(geo, rainMat);
  rain.frustumCulled = false;
  // Drawn after the see-through sea, which would otherwise paint over them.
  rain.renderOrder = 10;
  rain.visible = false;
  scene.add(rain);

  const bowMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uAlpha: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uAlpha;
      varying vec2 vP;
      void main() {
        float t = clamp((length(vP) - 19.0) / 5.5, 0.0, 1.0);
        vec3 c = clamp(abs(mod((1.0 - t) * 0.8 * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
        float edge = smoothstep(0.0, 0.18, t) * smoothstep(1.0, 0.82, t);
        gl_FragColor = vec4(mix(c, vec3(1.0), 0.15), edge * uAlpha * smoothstep(0.0, 8.0, vP.y));
      }`
  });
  const bow = new THREE.Mesh(new THREE.RingGeometry(19, 24.5, 96, 6, 0, Math.PI), bowMat);
  bow.position.set(0, -1, -30);
  bow.renderOrder = 10;
  bow.visible = false;
  scene.add(bow);

  return (dt, centre, wet, bowAlpha) => {
    rain.visible = wet > 0.02;
    rainMat.opacity = wet * 0.6;
    if (rain.visible) {
      seeds.forEach((s, i) => {
        s[1] -= 34 * dt;
        if (s[1] < 0) s[1] += 40;
        const x = centre.x + s[0];
        const z = centre.z + s[2];
        pos.set([x, s[1], z, x + 0.12, s[1] + 1.15, z], i * 6);
      });
      geo.attributes.position.needsUpdate = true;
    }
    bowMat.uniforms.uAlpha.value = bowAlpha * 0.62;
    bow.visible = bowAlpha > 0.01;
  };
}

// ---------- Pets ----------
function makePet(kind, coat, accent) {
  const g = new THREE.Group();
  const std = color => new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true });
  const fur = std(coat);
  const alt = std(accent);
  const dark = std(0x2b2320);
  const body = part(g, new THREE.SphereGeometry(0.34, 10, 8), fur, 0, 0.4, -0.05, true);
  body.scale.set(1, 0.92, 1.35);
  part(g, new THREE.SphereGeometry(0.3, 10, 8), fur, 0, 0.74, 0.36, true);
  part(g, new THREE.SphereGeometry(0.13, 8, 6), alt, 0, 0.67, 0.6);
  part(g, new THREE.SphereGeometry(0.04, 6, 5), dark, 0, 0.71, 0.72);
  [-1, 1].forEach(s => {
    part(g, new THREE.SphereGeometry(0.045, 6, 5), dark, s * 0.11, 0.81, 0.61);
    if (kind === 'cat') {
      part(g, new THREE.ConeGeometry(0.11, 0.24, 4), fur, s * 0.17, 1.05, 0.33);
    } else {
      const ear = part(g, new THREE.SphereGeometry(0.13, 8, 6), alt, s * 0.27, 0.8, 0.32);
      ear.scale.set(0.55, 1.35, 0.85);
    }
    part(g, new THREE.CylinderGeometry(0.075, 0.075, 0.24, 6), alt, s * 0.17, 0.12, 0.22);
    part(g, new THREE.CylinderGeometry(0.075, 0.075, 0.24, 6), alt, s * 0.17, 0.12, -0.32);
  });
  const tail = new THREE.Group();
  tail.position.set(0, 0.52, -0.45);
  const len = kind === 'cat' ? 0.6 : 0.36;
  const t = part(tail, new THREE.CylinderGeometry(0.045, 0.07, len, 6), fur, 0, len * 0.38, -len * 0.2);
  t.rotation.x = -0.5;
  g.add(tail);
  hitSphere(g, 0.85, 0.55);
  g.scale.setScalar(1.05);
  return { group: g, tail };
}

export function initFestive(ctx) {
  const { scene, camera, controls, clickableMeshes, botEntities, showBotSpeech, showToast, addFeedItem } = ctx;
  const tree = buildTree(scene);
  const fireworks = buildFireworks(scene);
  const updateLanterns = buildSkyLanterns(scene);
  const updateWeather = buildWeather(scene);

  // ----- Hidden stars -----
  let found = new Set();
  try {
    found = new Set(JSON.parse(localStorage.getItem(STAR_KEY) || '[]'));
  } catch {
    found = new Set();
  }
  const save = () => {
    try {
      localStorage.setItem(STAR_KEY, JSON.stringify([...found]));
    } catch {
      // Private browsing: the count just lasts for this visit.
    }
  };
  const starBtn = document.getElementById('btn-stars');
  const paintStarBtn = () => {
    starBtn.textContent = found.size >= STAR_SPOTS.length ? '🎉 ครบ 12' : `⭐ ${found.size}/${STAR_SPOTS.length}`;
  };
  const stars = STAR_SPOTS.map(([x, z], id) => {
    const g = new THREE.Group();
    const y = ctx.getTerrainHeight(x, z);
    g.position.set(x, y, z);
    g.userData = { clickType: 'star', id };
    const mesh = makeStarMesh(0.85, 0xffd43b);
    mesh.position.y = 1.5;
    g.add(mesh);
    const ring = part(g, new THREE.RingGeometry(0.55, 0.9, 20), new THREE.MeshBasicMaterial({ color: 0xffe58a, transparent: true, opacity: 0.6, depthWrite: false }), 0, 0.16, 0);
    ring.rotation.x = -Math.PI / 2;
    hitSphere(g, 1.4, 1.2);
    g.visible = !found.has(id);
    scene.add(g);
    if (g.visible) clickableMeshes.push(g);
    return { id, group: g, mesh, ring };
  });
  paintStarBtn();

  const collect = id => {
    if (found.has(id)) return;
    found.add(id);
    save();
    const star = stars[id];
    star.group.visible = false;
    const i = clickableMeshes.indexOf(star.group);
    if (i >= 0) clickableMeshes.splice(i, 1);
    paintStarBtn();
    if (found.size >= STAR_SPOTS.length) {
      showToast('เก่งมาก! เก็บดาวครบ 12 ดวงแล้ว 🎉');
      addFeedItem('⭐ เก็บดาวบนเกาะครบทุกดวงแล้ว ฉลองด้วยพลุ!');
      fireworks.show(14);
    } else {
      showToast(`เจอดาวแล้ว! ${found.size}/${STAR_SPOTS.length} ⭐`);
    }
  };

  starBtn.addEventListener('click', () => {
    if (found.size >= STAR_SPOTS.length) {
      found.clear();
      save();
      stars.forEach(s => {
        s.group.visible = true;
        clickableMeshes.push(s.group);
      });
      paintStarBtn();
      showToast('ซ่อนดาวใหม่แล้ว ไปตามหากันอีกรอบ!');
      return;
    }
    const target = pick(stars.filter(s => !found.has(s.id))).group.position;
    ctx.flyCameraTo(new THREE.Vector3(target.x, target.y + 16, target.z + 20), new THREE.Vector3(target.x, target.y + 1, target.z));
    showToast('มีดาวซ่อนอยู่แถวนี้ แตะที่ดาวเพื่อเก็บ ⭐');
  });

  // ----- Pets -----
  const pets = [
    { name: 'โกโก้', sound: 'โฮ่ง โฮ่ง!', owner: 'nanny', ...makePet('dog', 0xc98a52, 0x8a5a36) },
    { name: 'ถุงทอง', sound: 'เมี้ยว~', owner: 'lala', ...makePet('cat', 0xf2a65a, 0xfff3e0) },
    { name: 'โมจิ', sound: 'เมี้ยว!', owner: 'mimi', ...makePet('cat', 0xf4f1ea, 0xbdb5aa) },
    { name: 'ข้าวปั้น', sound: 'บ๊อก!', owner: 'runny', ...makePet('dog', 0xfff0d5, 0xd9a066) }
  ];
  pets.forEach((pet, id) => {
    const ent = botEntities.find(e => e.bot.id === pet.owner) || botEntities[id % botEntities.length];
    pet.ent = ent;
    pet.group.userData = { clickType: 'pet', id };
    pet.group.position.copy(ent.mesh.position).x += 1.1;
    pet.trail = [];
    pet.switchIn = between(30, 70);
    pet.phase = Math.random() * 10;
    scene.add(pet.group);
    clickableMeshes.push(pet.group);
  });

  const updatePets = (dt, elapsed) => {
    pets.forEach(pet => {
      const p = pet.group.position;
      const owner = pet.ent.mesh.position;
      // Walk in the owner's footsteps, so pets stay on the same bridges, stairs and pier.
      const last = pet.trail[pet.trail.length - 1] || p;
      if (!pet.ent.indoors && Math.hypot(owner.x - last.x, owner.z - last.z) > 0.6) pet.trail.push(owner.clone());
      if (pet.trail.length > 300) pet.trail.shift();
      let moving = false;
      const gap = Math.hypot(owner.x - p.x, owner.z - p.z);
      if (pet.trail.length && (gap > 1.7 || pet.ent.indoors)) {
        const next = pet.trail[0];
        const dx = next.x - p.x;
        const dz = next.z - p.z;
        const d = Math.hypot(dx, dz);
        const step = Math.min(d, (gap > 6 ? 5 : 3) * dt);
        if (d > 0.01) {
          p.x += (dx / d) * step;
          p.z += (dz / d) * step;
          p.y += (next.y - p.y) * Math.min(1, dt * 6);
          pet.group.rotation.y = Math.atan2(dx, dz);
          moving = true;
        }
        if (d - step < 0.12) pet.trail.shift();
      } else if (!pet.ent.indoors) {
        pet.trail.length = 0;
        pet.group.rotation.y = Math.atan2(owner.x - p.x, owner.z - p.z);
      }
      pet.group.children[0].position.y = 0.4 + (moving ? Math.abs(Math.sin(elapsed * 11 + pet.phase)) * 0.07 : 0);
      pet.tail.rotation.z = Math.sin(elapsed * (moving ? 6 : 3.2) + pet.phase) * 0.5;
      pet.switchIn -= dt;
      if (pet.switchIn <= 0 || pet.ent.indoors) {
        const near = botEntities.filter(e => !e.indoors && e !== pet.ent && Math.hypot(e.mesh.position.x - p.x, e.mesh.position.z - p.z) < 5);
        if (near.length) {
          pet.ent = pick(near);
          pet.trail.length = 0;
          pet.switchIn = between(30, 70);
        }
      }
    });
  };

  // ----- Umbrellas -----
  const umbrellas = botEntities.map(ent => {
    const g = new THREE.Group();
    const canopy = new THREE.MeshStandardMaterial({ color: ent.bot.color, roughness: 0.6, flatShading: true, side: THREE.DoubleSide });
    part(g, new THREE.ConeGeometry(0.95, 0.42, 8, 1, true), canopy, 0, 0.55, 0, true);
    part(g, new THREE.CylinderGeometry(0.03, 0.03, 1.0, 5), new THREE.MeshStandardMaterial({ color: 0x6b4a32 }), 0.22, 0.08, 0);
    g.visible = false;
    scene.add(g);
    return g;
  });

  // ----- Weather cycle -----
  const rainBtn = document.getElementById('btn-rain');
  let rainLeft = 0;
  let bowLeft = 0;
  let nextRain = between(80, 140);
  let wet = 0;
  let bow = 0;

  const free = e => !e.indoors && !e.carrying && !e.healing && e.state !== 'sleeping' && !['mine', 'den', 'onsen'].includes(e.currentZone);

  const startRain = () => {
    rainLeft = 30;
    bowLeft = 0;
    rainBtn.classList.add('active');
    addFeedItem('☔ ฝนตกแล้ว บอทบางตัววิ่งกลับบ้าน บางตัวกางร่ม');
    botEntities.filter(e => free(e) && e.bot.status !== 'live').forEach((ent, i) => {
      if (i % 2) return;
      ent.state = 'idle';
      ent.currentZone = null;
      ent.faceRot = null;
      ctx.setBotDestination(ent, ent.homePos);
      ent.activityText = 'วิ่งหลบฝนกลับบ้าน ☔';
      ent.nextDecisionAt = 26;
      showBotSpeech(ent, 'ฝนมาแล้ว รีบกลับบ้าน!', 3.5);
    });
  };
  const stopRain = () => {
    rainLeft = 0;
    bowLeft = 28;
    nextRain = between(160, 260);
    rainBtn.classList.remove('active');
    addFeedItem('🌈 ฝนหยุดแล้ว มีรุ้งขึ้นเหนือเกาะ');
  };
  rainBtn.addEventListener('click', () => (rainLeft > 0 ? stopRain() : startRain()));

  // ----- Fireworks button -----
  document.getElementById('btn-fireworks').addEventListener('click', () => {
    fireworks.show(8);
    showToast('จุดพลุฉลองปีใหม่ 🎆 (กลางคืนสวยสุด)');
  });
  let nextFirework = 3;

  // ----- Evening get-together around the tree -----
  let gather = null;
  let nextGather = 6;
  const updateGather = (dt, hour) => {
    if (gather) {
      gather.time -= dt;
      gather.talkIn -= dt;
      if (gather.talkIn <= 0) {
        const there = gather.members.filter(m => m.ent.targetPos.distanceTo(m.spot) < 0.1
          && Math.hypot(m.ent.mesh.position.x - m.spot.x, m.ent.mesh.position.z - m.spot.z) < 0.7);
        if (there.length >= 2) {
          showBotSpeech(there[gather.turn % there.length].ent, GATHER_LINES[(gather.turn + gather.offset) % GATHER_LINES.length], 3.6);
          gather.turn += 1;
          gather.talkIn = 3.2;
        } else {
          gather.talkIn = 1;
        }
      }
      if (gather.time <= 0) gather = null;
      return;
    }
    if (hour < 16.5 || hour >= 23 || rainLeft > 0) return;
    nextGather -= dt;
    if (nextGather > 0) return;
    nextGather = between(45, 75);
    const available = botEntities.filter(free).sort(() => Math.random() - 0.5).slice(0, 5);
    if (available.length < 2) return;
    const members = available.map((ent, i) => {
      const a = Math.PI * 0.12 + (i / available.length) * Math.PI * 2;
      const spot = new THREE.Vector3(TREE.x + Math.cos(a) * 4.3, 0, TREE.z + Math.sin(a) * 4.3);
      ent.state = 'visiting';
      ent.currentZone = null;
      ctx.setBotDestination(ent, spot);
      ent.faceRot = Math.atan2(TREE.x - spot.x, TREE.z - spot.z);
      ent.activityText = 'ล้อมวงคุยรอบต้นคริสต์มาส 🎄';
      ent.nextDecisionAt = 34;
      return { ent, spot };
    });
    gather = { members, time: 34, talkIn: 6, turn: 0, offset: Math.floor(Math.random() * GATHER_LINES.length) };
    addFeedItem(`🎄 ${members.map(m => m.ent.bot.name).slice(0, 3).join(', ')} นัดล้อมวงรอบต้นคริสต์มาส`);
  };

  let twinkle = 0;
  let twinkleStep = 0;

  return {
    click(data) {
      if (data.clickType === 'star') collect(data.id);
      if (data.clickType === 'pet') {
        const pet = pets[data.id];
        showToast(`${pet.name}: ${pet.sound} 🐾 (เดินตาม ${pet.ent.bot.name} อยู่)`);
      }
    },
    update(dt, elapsed, hour, night) {
      tree.star.rotation.y = elapsed * 0.9;
      twinkle += dt;
      if (twinkle > 0.45) {
        twinkle = 0;
        twinkleStep += 1;
        const color = new THREE.Color();
        for (let i = 0; i < tree.inst.count; i += 1) tree.inst.setColorAt(i, color.set(PARTY_COLORS[(i + twinkleStep) % PARTY_COLORS.length]));
        tree.inst.instanceColor.needsUpdate = true;
      }

      stars.forEach(s => {
        if (!s.group.visible) return;
        s.mesh.rotation.y = elapsed * 1.6 + s.id;
        s.mesh.position.y = 1.5 + Math.sin(elapsed * 2 + s.id) * 0.2;
        s.ring.material.opacity = 0.35 + Math.sin(elapsed * 3 + s.id) * 0.25;
      });

      if (night >= 0.9 && rainLeft <= 0) {
        nextFirework -= dt;
        if (nextFirework <= 0) {
          nextFirework = between(3.5, 8);
          fireworks.show(Math.random() < 0.25 ? 3 : 1);
        }
      }
      fireworks.update(dt, night);
      updateLanterns(dt, elapsed, rainLeft > 0 ? 0 : night);

      if (rainLeft > 0) {
        rainLeft -= dt;
        if (rainLeft <= 0) stopRain();
      } else {
        nextRain -= dt;
        if (nextRain <= 0) startRain();
      }
      if (bowLeft > 0) bowLeft -= dt;
      const wetTarget = rainLeft > 0 ? 1 : 0;
      wet += Math.sign(wetTarget - wet) * Math.min(Math.abs(wetTarget - wet), dt * 0.45);
      const bowTarget = bowLeft > 0 && night < 0.9 ? 1 : 0;
      bow += Math.sign(bowTarget - bow) * Math.min(Math.abs(bowTarget - bow), dt * 0.35);
      updateWeather(dt, controls.target, wet, bow);

      botEntities.forEach((ent, i) => {
        const pos = ent.mesh.position;
        // Slide around the tree instead of walking through it.
        const rx = pos.x - TREE.x;
        const rz = pos.z - TREE.z;
        if (Math.hypot(rx, rz) < TREE.r && pos.y < 1) {
          const turn = Math.sign(rx * (ent.targetPos.z - pos.z) - rz * (ent.targetPos.x - pos.x)) || 1;
          const a = Math.atan2(rz, rx) + turn * dt * 1.3;
          pos.x = TREE.x + Math.cos(a) * TREE.r;
          pos.z = TREE.z + Math.sin(a) * TREE.r;
        }
        const u = umbrellas[i];
        u.visible = wet > 0.3 && !ent.indoors && ent.currentZone !== 'onsen';
        if (u.visible) u.position.set(pos.x, pos.y + 1.95, pos.z);
      });

      updatePets(dt, elapsed);
      updateGather(dt, hour);
      return wet;
    }
  };
}
