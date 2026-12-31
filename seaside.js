// Shrine islet, sun and moon, and floating water lanterns.
import * as THREE from 'three';
import { SHRINE, waterDistance, setSeaGlow } from './scenery.js?v=7';
import { buildShrine } from './shrine.js?v=1';

const smooth = (a, b, v) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ---------- Sun and moon ----------
function discTexture(stops, craters) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([at, col]) => grad.addColorStop(at, col));
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  if (craters) {
    g.fillStyle = 'rgba(150,170,205,0.45)';
    [[56, 56, 6], [72, 68, 4], [62, 76, 3]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); });
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeDisc(map, size) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  s.scale.set(size, size, 1);
  s.frustumCulled = false;
  return s;
}

// Where the sun or moon sits for a Bangkok hour: it rises on the right and sets on the left,
// kept low over the far sea so it can be seen when the camera is tilted down to the horizon.
function skyPosition(hour) {
  const isSun = hour >= 5.8 && hour < 19.2;
  const p = isSun ? (hour - 5.8) / 13.4 : ((hour - 19.2 + 24) % 24) / 10.6;
  const az = 0.62 - 1.24 * p;
  const el = THREE.MathUtils.degToRad(1.5 + 8.0 * Math.sin(Math.PI * p));
  const fade = smooth(0, 0.05, p) * (1 - smooth(0.95, 1, p));
  return { isSun, az, el, fade, high: Math.sin(Math.PI * p) };
}

// ---------- Floating lanterns ----------
function lanternSpots() {
  let seed = 31127;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const spots = [];
  const tryAdd = (x, z, min, max) => {
    const d = waterDistance(x, z);
    if (d < min || d > max) return;
    if (spots.some(s => Math.hypot(s.x - x, s.z - z) < 4)) return;
    spots.push({ x, z, phase: rnd() * Math.PI * 2, size: 0.85 + rnd() * 0.35 });
  };
  // a cluster drifting past the torii
  const tx = SHRINE.x + Math.sin(SHRINE.yaw) * (SHRINE.r + 7);
  const tz = SHRINE.z + Math.cos(SHRINE.yaw) * (SHRINE.r + 7);
  for (let i = 0; i < 200 && spots.length < 12; i += 1) tryAdd(tx + (rnd() - 0.5) * 26, tz + (rnd() - 0.5) * 22, 4.5, 30);
  for (let i = 0; i < 4000 && spots.length < 52; i += 1) tryAdd((rnd() - 0.5) * 130, -35 + rnd() * 110, 2.5, 11);
  return spots;
}

function buildLanterns(parent) {
  const spots = lanternSpots();
  const group = new THREE.Group();
  group.visible = false;
  parent.add(group);

  const bodyMat = new THREE.MeshBasicMaterial({ color: 0xffc070, toneMapped: false, transparent: true });
  const baseMat = new THREE.MeshBasicMaterial({ color: 0x5a3a2a, transparent: true });
  const body = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.68, 0.62), bodyMat, spots.length);
  const base = new THREE.InstancedMesh(new THREE.BoxGeometry(0.92, 0.14, 0.92), baseMat, spots.length);

  const haloGeo = new THREE.BufferGeometry();
  const haloPos = new Float32Array(spots.length * 3);
  haloGeo.setAttribute('position', new THREE.BufferAttribute(haloPos, 3));
  const haloMat = new THREE.PointsMaterial({
    map: discTexture([[0, 'rgba(255,214,150,0.95)'], [0.3, 'rgba(255,160,70,0.42)'], [1, 'rgba(255,140,50,0)']]),
    size: 3.6, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending
  });
  const halo = new THREE.Points(haloGeo, haloMat);

  // long soft reflection lying on the water, turned toward the camera
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 128;
  const cg = c.getContext('2d');
  for (let y = 0; y < 128; y += 1) {
    const fade = (1 - y / 128) * (0.55 + 0.45 * Math.abs(Math.sin(y * 0.33)));
    const grad = cg.createLinearGradient(0, 0, 32, 0);
    grad.addColorStop(0, 'rgba(255,160,60,0)');
    grad.addColorStop(0.5, `rgba(255,180,90,${fade.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(255,160,60,0)');
    cg.fillStyle = grad;
    cg.fillRect(0, y, 32, 1);
  }
  const streakTex = new THREE.CanvasTexture(c);
  streakTex.colorSpace = THREE.SRGBColorSpace;
  const streakGeo = new THREE.PlaneGeometry(1.1, 4.2);
  streakGeo.rotateX(-Math.PI / 2);
  streakGeo.translate(0, 0, 2.4);
  const streakMat = new THREE.MeshBasicMaterial({ map: streakTex, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  const streak = new THREE.InstancedMesh(streakGeo, streakMat, spots.length);

  [body, base, halo, streak].forEach(o => { o.frustumCulled = false; group.add(o); });
  streak.renderOrder = 1;
  halo.renderOrder = 2;

  const dummy = new THREE.Object3D();
  return (elapsed, camera, k) => {
    group.visible = k > 0.02;
    if (!group.visible) return;
    bodyMat.opacity = baseMat.opacity = Math.min(1, k * 1.4);
    haloMat.opacity = k * (0.9 + 0.1 * Math.sin(elapsed * 3.1));
    streakMat.opacity = k * 0.75;
    spots.forEach((s, i) => {
      const x = s.x + Math.sin(elapsed * 0.07 + s.phase) * 1.3;
      const z = s.z + Math.cos(elapsed * 0.05 + s.phase) * 1.3;
      // same swell as the sea shader
      const y = -1.3 + Math.sin(x * 0.16 + elapsed * 0.9) * 0.07 + Math.cos(z * 0.21 + elapsed * 1.15) * 0.06;
      dummy.scale.setScalar(s.size);
      dummy.rotation.set(0, s.phase + elapsed * 0.05, 0);
      dummy.position.set(x, y + 0.5 * s.size, z);
      dummy.updateMatrix();
      body.setMatrixAt(i, dummy.matrix);
      dummy.position.y = y + 0.12;
      dummy.updateMatrix();
      base.setMatrixAt(i, dummy.matrix);
      haloPos[i * 3] = x;
      haloPos[i * 3 + 1] = y + 0.6 * s.size;
      haloPos[i * 3 + 2] = z;
      dummy.rotation.set(0, Math.atan2(camera.position.x - x, camera.position.z - z), 0);
      dummy.position.y = y + 0.16;
      dummy.updateMatrix();
      streak.setMatrixAt(i, dummy.matrix);
    });
    body.instanceMatrix.needsUpdate = true;
    base.instanceMatrix.needsUpdate = true;
    streak.instanceMatrix.needsUpdate = true;
    haloGeo.attributes.position.needsUpdate = true;
  };
}

export function initSeaside(scene, { windowMats }) {
  const dynamic = new THREE.Group();
  scene.add(dynamic);
  const shrine = buildShrine(scene, dynamic, {
    windowMats,
    glowTexture: discTexture([[0, 'rgba(255,214,150,0.9)'], [0.3, 'rgba(255,160,70,0.34)'], [1, 'rgba(255,140,50,0)']])
  });
  const sun = makeDisc(discTexture([[0, '#fffdf2'], [0.2, '#fff0bd'], [0.24, 'rgba(255,214,130,0.55)'], [0.55, 'rgba(255,170,90,0.16)'], [1, 'rgba(255,160,80,0)']]), 70);
  const moon = makeDisc(discTexture([[0, '#ffffff'], [0.3, '#e6efff'], [0.34, 'rgba(170,200,255,0.35)'], [1, 'rgba(120,160,255,0)']], true), 52);
  dynamic.add(sun, moon);
  const updateLanterns = buildLanterns(dynamic);

  const lowSun = new THREE.Color(0xff9a4a);
  const highSun = new THREE.Color(0xfff0bf);
  const moonLight = new THREE.Color(0x9fc0ff);
  const glow = new THREE.Color();
  const dir = new THREE.Vector3();

  return {
    dynamic,
    shrine: shrine.group,
    update(elapsed, camera, hour, night, wet) {
      const sky = skyPosition(hour);
      const clear = 1 - Math.min(1, wet);
      const disc = sky.isSun ? sun : moon;
      sun.visible = sky.isSun;
      moon.visible = !sky.isSun;
      dir.set(Math.sin(sky.az) * Math.cos(sky.el), Math.sin(sky.el), -Math.cos(sky.az) * Math.cos(sky.el));
      disc.position.copy(camera.position).addScaledVector(dir, 400);
      disc.material.opacity = sky.fade * clear;
      let strength;
      if (sky.isSun) {
        const up = smooth(0.15, 0.75, sky.high);
        glow.copy(lowSun).lerp(highSun, up);
        disc.material.color.setRGB(1, 1, 1).lerp(lowSun, (1 - up) * 0.55);
        strength = 1.0 - up * 0.55;
      } else {
        glow.copy(moonLight);
        strength = 0.9;
      }
      setSeaGlow(Math.sin(sky.az), -Math.cos(sky.az), glow, strength * sky.fade * clear);
      shrine.update(elapsed, night);
      updateLanterns(elapsed, camera, smooth(0.35, 0.9, night) * (0.35 + 0.65 * clear));
    }
  };
}
