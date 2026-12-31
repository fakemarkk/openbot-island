import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {
  planPaths, buildLand, buildSea, buildHeadland, buildMountains, buildGroundCover, buildSeaLife,
  bridgeEnds, isInland, nearFeature, onPath, setSky, updateScenery, buildAnnexDecor, SHRINE } from './scenery.js?v=7';
import { initSeaside } from './seaside.js?v=3';
import { initFestive } from './festive.js?v=5';

// Fallback data if opened directly via file:// without local HTTP server
const FALLBACK_DATA = {
  villageName: 'OpenBot Island · หมู่บ้านทีมบอท 13 ตัว',
  updatedAt: '2026-12-24 20:00 (เวลาไทย)',
  diary: [
    { date: '2026-12-24', author: 'แนนนี่', mood: '✨', text: 'อัปเกรดเกาะเป็นสไตล์ Animal Crossing พาสเทลอบอุ่น ครบ 8 โซนกิจกรรมและบ้าน 12 หลังแล้วค่ะ!' }
  ],
  bots: [
    { id: 'nanny', name: 'แนนนี่', role: 'หัวหน้าทีม & จัดการระบบ', group: 'hq', focus: false, color: '#ff8fb8', roofColor: '#f06292', hairColor: '#5c3a21', skinColor: '#ffe3cf', accessory: 'crown', status: 'live', liveTask: 'ดูแลหมู่บ้าน 3D และทีมบอท', tasksDoneToday: 5, badges: ['หัวหน้าหมู่บ้าน'], handoffs: ['kaka', 'maomao', 'shopee', 'neon'], favoriteSpots: ['cafe', 'tavern', 'onsen'], nightOwl: false, chatLines: ['วันนี้ทุกคนลุยงานกันน่ารักมากค่ะ!'], quickPrompts: ['อัปเดตสถานะหมู่บ้าน 3D ให้หน่อย'] },
    { id: 'kaka', name: 'กาก้า', role: 'Adobe Stock · LINE Stickers', group: 'focus', focus: true, color: '#ffb36b', roofColor: '#ff8a3d', hairColor: '#6b4226', skinColor: '#ffe4d1', accessory: 'beret', status: 'live', liveTask: 'เตรียมไอเดียภาพและสติกเกอร์', tasksDoneToday: 3, badges: ['กลุ่มโฟกัส'], handoffs: ['nanny', 'lala'], favoriteSpots: ['cafe', 'tavern', 'fishing'], nightOwl: false, chatLines: ['แสงบนเกาะสวยมาก น่าเอาไปทำพรอมต์ภาพ!'], quickPrompts: ['วิจัยนิช Adobe Stock 10 ไอเดีย'] },
    { id: 'maomao', name: 'เม่าเม่า', role: 'โปรดิวเซอร์ เม่าอะคาเดมี่', group: 'focus', focus: true, color: '#74b9ff', roofColor: '#4895ef', hairColor: '#2c3e50', skinColor: '#ffe6d5', accessory: 'headphones', status: 'live', liveTask: 'วางโครงสร้างคลิปเม่าอะคาเดมี่', tasksDoneToday: 2, badges: ['กลุ่มโฟกัส'], handoffs: ['neon', 'nanny'], favoriteSpots: ['cinema', 'arcade', 'tavern'], nightOwl: false, chatLines: ['ไปซ้อมสตอรี่บอร์ดที่โรงหนังกลางแปลงกัน!'], quickPrompts: ['คิดหัวข้อคลิปเม่าอะคาเดมี่ 3 ไอเดีย'] },
    { id: 'shopee', name: 'ช้อปปี้', role: 'Shopee Affiliate End-to-End', group: 'focus', focus: true, color: '#ff7675', roofColor: '#eb4d4b', hairColor: '#6c5ce7', skinColor: '#ffe3cf', accessory: 'cap', status: 'live', liveTask: 'เตรียมเวิร์กโฟลว์รีวิวสินค้า', tasksDoneToday: 2, badges: ['กลุ่มโฟกัส'], handoffs: ['nanny', 'gamie'], favoriteSpots: ['arcade', 'cafe', 'tavern'], nightOwl: false, chatLines: ['ฮุก 3 วิแรกต้องปัง!'], quickPrompts: ['วางสคริปต์คลิปสั้นรีวิวสินค้า 10 วิ'] },
    { id: 'vivi', name: 'วีวี่', role: 'The Lamplighter Explains', group: 'video', focus: false, color: '#ffd97d', roofColor: '#f6b93b', hairColor: '#7f4f24', skinColor: '#ffe7d6', accessory: 'lantern', status: 'idle', liveTask: 'รอสั่งลุยตอนใหม่', tasksDoneToday: 1, badges: ['นักเล่าประวัติศาสตร์'], handoffs: ['neon', 'mimi'], favoriteSpots: ['cinema', 'cafe', 'fishing'], nightOwl: false, chatLines: ['โรงหนังกลางแปลงบรรยากาศดีจัง!'], quickPrompts: ['เช็กสถานะงาน EP03-EP05'] },
    { id: 'mimi', name: 'มีมี่', role: 'The Last Lamp Tales', group: 'video', focus: false, color: '#b388eb', roofColor: '#8e62d1', hairColor: '#2b2d42', skinColor: '#fae2d8', accessory: 'hood', status: 'idle', liveTask: 'พักรอคิวเรื่องเล่าสยอง', tasksDoneToday: 1, badges: ['สายนอนดึก'], handoffs: ['neon', 'vivi'], favoriteSpots: ['forest', 'lighthouse', 'cinema'], nightOwl: true, chatLines: ['ป่าหิ่งห้อยตอนกลางคืนได้ฟีลมาก...'], quickPrompts: ['เช็กสถานะงานค้าง The Last Lamp Tales'] },
    { id: 'neon', name: 'นีออน', role: 'ผู้ตรวจสคริปต์ & QC อิสระ', group: 'video', focus: false, color: '#55efc4', roofColor: '#00b894', hairColor: '#2d3436', skinColor: '#ffe6d5', accessory: 'glasses', status: 'idle', liveTask: 'พร้อมตรวจสคริปต์ & QC', tasksDoneToday: 2, badges: ['ตาเหยี่ยว QC'], handoffs: ['vivi', 'mimi', 'maomao'], favoriteSpots: ['cinema', 'tavern', 'cafe'], nightOwl: false, chatLines: ['พร้อมตรวจสคริปต์ทุกบรรทัดค่ะ!'], quickPrompts: ['ตรวจสคริปต์งานล่าสุดให้หน่อย'] },
    { id: 'kiki', name: 'กีกี้', role: 'พิธีการบิน & โค้ดเครื่องมือ', group: 'specialist', focus: false, color: '#63e6be', roofColor: '#20c997', hairColor: '#34495e', skinColor: '#ffe3cf', accessory: 'visor', status: 'idle', liveTask: 'สแตนด์บายงานเครื่องมือ', tasksDoneToday: 1, badges: ['สายเป๊ะ'], handoffs: ['nanny'], favoriteSpots: ['lighthouse', 'fishing', 'onsen'], nightOwl: false, chatLines: ['วิวจากประภาคารชัดแจ๋วเลยค่ะ!'], quickPrompts: ['สรุปสถานะเครื่องมือของกีกี้'] },
    { id: 'cookie', name: 'คุกกี้', role: 'เฝ้าตลาดและสรุปข่าวสาร', group: 'specialist', focus: false, color: '#f8a5c2', roofColor: '#e67e22', hairColor: '#6f4e37', skinColor: '#ffe4d1', accessory: 'scarf', status: 'idle', liveTask: 'สแตนด์บายติดตามข่าวสาร', tasksDoneToday: 1, badges: ['ใจเย็น'], handoffs: ['nanny'], favoriteSpots: ['fishing', 'cafe', 'lighthouse'], nightOwl: false, chatLines: ['ตกปลาต้องใจเย็นครับ'], quickPrompts: ['สรุปข่าวสารสำคัญวันนี้'] },
    { id: 'runny', name: 'รันนี่', role: 'โค้ชวิ่ง & ดูแลความฟิต', group: 'specialist', focus: false, color: '#7ed6df', roofColor: '#22a6b3', hairColor: '#4a3531', skinColor: '#ffdcc2', accessory: 'headband', status: 'idle', liveTask: 'พร้อมจัดตารางซ้อมวิ่ง', tasksDoneToday: 1, badges: ['สายฟิต'], handoffs: ['nanny'], favoriteSpots: ['forest', 'onsen', 'tavern'], nightOwl: false, chatLines: ['วิ่งรอบป่าครบ 5 รอบแล้วค่ะ!'], quickPrompts: ['จัดตารางวิ่งเบา ๆ สัปดาห์นี้'] },
    { id: 'lala', name: 'ลาล่า', role: 'ธุรกิจหนังสือ Amazon KDP', group: 'specialist', focus: false, color: '#fda7df', roofColor: '#f368e0', hairColor: '#795548', skinColor: '#ffe6d5', accessory: 'bow', status: 'idle', liveTask: 'สแตนด์บายงานหนังสือเด็ก', tasksDoneToday: 1, badges: ['สายละมุน'], handoffs: ['kaka', 'nanny'], favoriteSpots: ['cafe', 'onsen', 'forest'], nightOwl: false, chatLines: ['สเก็ตช์ปกหนังสือที่คาเฟ่เพลินมากค่ะ'], quickPrompts: ['เสนอไอเดียสมุดระบายสี KDP 3 ธีม'] },
    { id: 'gamie', name: 'เกมมี่', role: 'พัฒนาเกมทีละไมล์สโตน', group: 'specialist', focus: false, color: '#a29bfe', roofColor: '#6c5ce7', hairColor: '#2d3436', skinColor: '#ffe3cf', accessory: 'headphones', status: 'idle', liveTask: 'สแตนด์บายโปรเจกต์เกม', tasksDoneToday: 1, badges: ['สายนอนดึก'], handoffs: ['shopee', 'nanny'], favoriteSpots: ['arcade', 'tavern', 'lighthouse'], nightOwl: true, chatLines: ['ใครอยากดวลตู้เกมท้ามาได้เลย!'], quickPrompts: ['สรุปไมล์สโตนล่าสุดของเกม'] },
    { id: 'maewmong', name: 'แมวมอง', role: 'ส่องเทรนด์คลิป & สินค้า', group: 'specialist', focus: false, color: '#5c7cfa', roofColor: '#3b5bdb', hairColor: '#343a5e', skinColor: '#ffe3cf', accessory: 'catears', status: 'idle', liveTask: 'ส่องหาไอเดียที่คนสนใจ', tasksDoneToday: 1, badges: ['สายส่อง'], handoffs: ['vivi', 'nanny'], favoriteSpots: ['lighthouse', 'market', 'cafe'], nightOwl: false, chatLines: ['ส่องจากบนเกาะ เห็นเทรนด์ชัดเลยนะ'], quickPrompts: ['หาไอเดียคลิปที่คนสนใจ พร้อมหลักฐาน'] }
  ]
};

const HOUSE_COORDS = {
  nanny:  { x: 0,    z: -8,   rot: 0 },
  kaka:   { x: -16,  z: 24,   rot: 0.35 },
  maomao: { x: 0,    z: 26,   rot: 0 },
  shopee: { x: 16,   z: 24,   rot: -0.35 },
  vivi:   { x: 24,   z: 8,    rot: -0.8 },
  mimi:   { x: 28,   z: 28,   rot: -0.45 },
  neon:   { x: 34,   z: 0,    rot: -1.45 },
  kiki:   { x: -16,  z: -28,  rot: 0.4 },
  cookie: { x: -24,  z: 32,   rot: 0.5 },
  runny:  { x: -32,  z: 2,    rot: 1.35 },
  lala:   { x: 20,   z: -22,  rot: -0.45 },
  gamie:  { x: 18,   z: -32,  rot: -0.55 },
  maewmong: { x: 11, z: 39,   rot: -0.3 }
};

const BOT_LOOK = {
  nanny:  { model: 0, sx: 0.92, sy: 0.8,  head: 1.28, tint: 0.34, house: 0, houseScale: 2.45 },
  kaka:   { model: 1, sx: 0.86, sy: 0.7,  head: 1.22, tint: 0.46, house: 1, houseScale: 1.9 },
  maomao: { model: 2, sx: 0.9,  sy: 0.76, head: 1.16, tint: 0.32, house: 2, houseScale: 2.1 },
  shopee: { model: 3, sx: 0.98, sy: 0.7,  head: 1.14, tint: 0.4,  house: 3, houseScale: 1.75 },
  vivi:   { model: 0, sx: 0.84, sy: 0.74, head: 1.24, tint: 0.3,  house: 4, houseScale: 2.0 },
  mimi:   { model: 4, sx: 0.82, sy: 0.7,  head: 1.18, tint: 0.5,  house: 5, houseScale: 2.2 },
  neon:   { model: 1, sx: 0.86, sy: 0.74, head: 1.12, tint: 0.36, house: 0, houseScale: 1.65 },
  kiki:   { model: 2, sx: 0.88, sy: 0.8,  head: 1.1,  tint: 0.28, house: 1, houseScale: 1.85 },
  cookie: { model: 3, sx: 1.06, sy: 0.66, head: 1.3,  tint: 0.42, house: 2, houseScale: 2.15 },
  runny:  { model: 3, sx: 0.8,  sy: 0.9,  head: 1.08, tint: 0.26, house: 3, houseScale: 1.55 },
  lala:   { model: 1, sx: 0.84, sy: 0.7,  head: 1.26, tint: 0.48, house: 4, houseScale: 1.9 },
  gamie:  { model: 2, sx: 0.9,  sy: 0.74, head: 1.16, tint: 0.44, house: 5, houseScale: 2.05 },
  maewmong: { model: 1, sx: 0.86, sy: 0.72, head: 1.22, tint: 0.62, house: 1, houseScale: 1.9 }
};

const PUBLIC_ZONES = {
  tavern:     { id: 'tavern',     name: '🍺 โรงเตี๊ยมใหญ่',         desc: 'โรงเตี๊ยมไม้หลังใหญ่ จุดรวมตัวจิบเครื่องดื่มและเม้าท์เรื่องงานตอนเย็น', x: -22, z: -12, y: 0,    radius: 5.5, activityText: 'นั่งคุยในโรงเตี๊ยม' },
  cafe:       { id: 'cafe',       name: '☕ คาเฟ่ & เบเกอรี่',      desc: 'ร้านกาแฟกลางแจ้ง จุดรวมตัวตอนเช้าก่อนเริ่มงาน',                      x: 20,  z: -8,  y: 0,    radius: 3.6, activityText: 'จิบกาแฟที่คาเฟ่' },
  fishing:    { id: 'fishing',    name: '🎣 ท่าตกปลาริมน้ำ',       desc: 'สะพานไม้ยื่นลงทะเล นั่งหย่อนเบ็ดและรับลมทะเลชิล ๆ',                    x: 0,   z: 55.2, y: -0.18, radius: 3.2, activityText: 'กำลังนั่งตกปลา', labelLift: 4.2 },
  forest:     { id: 'forest',     name: '🌸 ป่าหิ่งห้อยใหญ่',      desc: 'ป่ากว้างให้เดินสำรวจ มีต้นไม้หนาและลานกองไฟ กลางคืนมีหิ่งห้อย',       x: -30, z: 10,  y: 0,    radius: 8.5, activityText: 'เดินสำรวจป่าหิ่งห้อย', labelLift: 6 },
  onsen:      { id: 'onsen',      name: '♨️ บ่อน้ำพุร้อนออนเซ็น',  desc: 'บ่อหินกลางแจ้งมีไอน้ำอุ่น ไว้พักผ่อนคลายเมื่อยหลังเลิกงาน',            x: -30, z: -24, y: 0,    radius: 3.4, activityText: 'แช่ออนเซ็นอุ่น ๆ' },
  cinema:     { id: 'cinema',     name: '🎬 โรงหนังกลางแปลง',      desc: 'จอผ้าใบกลางแจ้งที่ทีมวิดีโอชอบมาซ้อมคิวและดูคลิปตอนค่ำ',              x: 32,  z: 16,  y: 0,    radius: 4.0, activityText: 'ดูหนังกลางแปลง' },
  arcade:     { id: 'arcade',     name: '🕹️ ซุ้มตู้เกมอาร์เคด',     desc: 'ซุ้มตู้เกมไฟนีออนสีอุ่น จุดดวลเกมแก้เครียดช่วงพักเบรก',               x: 30,  z: -24, y: 0,    radius: 3.2, activityText: 'ดวลตู้เกมอาร์เคด' },
  lighthouse: { id: 'lighthouse', name: '🗼 ประภาคารสูง & เนินดูดาว', desc: 'ประภาคารสูงบนเนินเหนือเกาะ ไฟหมุนตอนกลางคืน',                     x: 0,   z: -36, y: 4.22, radius: 6.2, activityText: 'ชมวิวจากประภาคารสูง', labelLift: 16 },
  farm:       { id: 'farm',       name: '🥕 สวนผัก & สวนผลไม้',      desc: 'แปลงผักแครอท กะหล่ำปลี ฟักทอง และสวนผลไม้ ให้บอทมาช่วยปลูก รดน้ำ และเก็บเกี่ยว', x: -14, z: 10, y: 0, radius: 3.8, activityText: 'ปลูกและเก็บผักผลไม้', labelLift: 4.2 },
  market:     { id: 'market',     name: '🏪 ร้านขายของหมู่บ้าน',      desc: 'ร้านรับซื้อผัก ผลไม้ ปลาสด หินจากเหมือง และใยจากทุ่งมอนที่บอทหามาเอง', x: 12,  z: 10,  y: 0,    radius: 2.8, activityText: 'เอาของมาขายที่ร้าน', labelLift: 4.6 },
  mine:       { id: 'mine',       name: '⛏️ เหมืองหิน',            desc: 'ลานหินนอกหมู่บ้าน กองหินเต็มลาน บอทมาขุดหินน่ารักไปขายเป็นเหรียญ', x: 70, z: 18, y: 0, radius: 11, activityText: 'ขุดหินหาเหรียญ', labelLift: 6.4 },
  den:        { id: 'den',        name: '🎀 ทุ่งมอน',             desc: 'ทุ่งนุ่มนอกหมู่บ้าน แยกจากเหมืองและไม่ติดบ้าน มีมอน 5 ชนิดกับบอสใหญ่ บอทใช้สกิลตามอาชีพ ถ้าพลังเหลือน้อยจะถอยไปแช่ออนเซ็น', x: -66, z: 34, y: 0, radius: 11.5, activityText: 'ลุยทุ่งมอนกับปาร์ตี้', labelLift: 6.6 }
};

const MARKET_STATS = {
  coins: 120,
  veggies: 2,
  fruits: 1,
  fish: 1,
  recentSales: ['คุกกี้ ขาย 🐟 ปลาสด (+35 เหรียญ)', 'ลาล่า ขาย 🥕 แครอท & ฟักทอง (+25 เหรียญ)']
};

const PRODUCE_CATALOG = {
  fish:   { type: 'fish',   label: '🐟 ปลาสด',           color: 0xff922b, price: 35 },
  veggie: { type: 'veggie', label: '🥕 แครอท & ฟักทอง',   color: 0xff7b29, price: 25 },
  fruit:  { type: 'fruit',  label: '🍎 ผลไม้สดจากสวน',   color: 0xff595e, price: 30 },
  ore:    { type: 'ore',    label: '💠 หินน่ารัก',         color: 0x8ec8ff, price: 18 },
  gem:    { type: 'gem',    label: '🌟 แก้วบอสนุ่ม',       color: 0xffd166, price: 80 },
  fluff:  { type: 'fluff',  label: '🎀 ใยนุ่ม',           color: 0xffc1d4, price: 22 }
};

// Annex gates sit on the main shore. Bridges run from each gate to the pad center.
const MINE_GATE = { x: 39.2, z: 10.2 };
const DEN_GATE = { x: -35.6, z: 18.6 };
const MONSTER_KINDS = ['blob', 'shroom', 'chick', 'crab', 'cloud'];
// Each kind keeps its own patch on the den. Shared orbit made them walk in a line.
const MONSTER_PATCHES = {
  blob:   { x: -4.4, z: -2.6, roam: 1.15, pace: 0.55 },
  shroom: { x:  4.8, z: -3.1, roam: 0.9,  pace: 0.32 },
  chick:  { x: -3.2, z:  4.6, roam: 1.35, pace: 0.78 },
  crab:   { x:  5.1, z:  3.4, roam: 0.7,  pace: 0.26 },
  cloud:  { x:  0.4, z: -5.4, roam: 1.05, pace: 0.41 },
  boss:   { x:  0.2, z:  0.6, roam: 0.8,  pace: 0.16 }
};
const JOB_SKILLS = {
  nanny:  { name: 'คทาหัวหน้า', color: 0xffd166, shape: 'staff' },
  kaka:   { name: 'พู่กันสี', color: 0xff9f43, shape: 'brush' },
  maomao: { name: 'สเลตถ่ายคลิป', color: 0x74b9ff, shape: 'board' },
  shopee: { name: 'ป้ายราคา', color: 0xff7675, shape: 'tag' },
  vivi:   { name: 'แสงโคม', color: 0xffd97d, shape: 'lantern' },
  mimi:   { name: 'เงาหนังสือ', color: 0xb388eb, shape: 'wisp' },
  neon:   { name: 'แสงตรวจ', color: 0x55efc4, shape: 'scan' },
  kiki:   { name: 'ประแจเครื่องมือ', color: 0x63e6be, shape: 'wrench' },
  cookie: { name: 'ม้วนข่าว', color: 0xf8a5c2, shape: 'scroll' },
  runny:  { name: 'ถีบสายฟิต', color: 0x7ed6df, shape: 'kick' },
  lala:   { name: 'สมุดนิทาน', color: 0xfda7df, shape: 'book' },
  gamie:  { name: 'ปุ่มเกม', color: 0xa29bfe, shape: 'button' },
  maewmong: { name: 'กล้องส่องเทรนด์', color: 0x5c7cfa, shape: 'spyglass' }
};

// Terrain geometry constants for accurate walking height & stair climbing
const LIGHTHOUSE_CENTER = { x: 0, z: -36 };
const LIGHTHOUSE_TOP_Y = 4.22;
const LIGHTHOUSE_CLIFF_R = 9.25;
const STAIR_BOTTOM_Z = -18.5;
const STAIR_TOP_Z = -26.7;
const STAIR_HALF_W = 1.65;

const PIER_START_Z = 40.5;
const PIER_NECK_Z = 54.2;
const PIER_END_Z = 57.6;
const PIER_Y = -0.18;

const FISHING_SPOTS = [
  { x: -2.9, z: 56.6, rot: 0 },
  { x: -1.0, z: 56.6, rot: 0 },
  { x:  1.0, z: 56.6, rot: 0 },
  { x:  2.9, z: 56.6, rot: 0 },
  { x: -1.35, z: 49.5, rot: -Math.PI / 2 },
  { x:  1.35, z: 51.0, rot:  Math.PI / 2 }
];

// Tavern seats (world coordinates matched to deck chairs, plus local serving stand spot for the tavern owner)
const TAVERN_SCALE = 1.45;
const TAVERN_DECK_Y = 0.72;
const TAVERN_SEATS = [
  { x: -22 + (-1.32) * TAVERN_SCALE, z: -12 + (0.3) * TAVERN_SCALE,  rot: -Math.PI / 2, serveLocal: { x: -0.35, z: 0.3 } },
  { x: -22 + (1.32) * TAVERN_SCALE,  z: -12 + (0.3) * TAVERN_SCALE,  rot:  Math.PI / 2, serveLocal: { x:  0.35, z: 0.3 } },
  { x: -22 + (-1.18) * TAVERN_SCALE, z: -12 + (1.9) * TAVERN_SCALE,  rot:  Math.PI / 2, serveLocal: { x: -0.45, z: 0.9 } },
  { x: -22 + (1.18) * TAVERN_SCALE,  z: -12 + (1.9) * TAVERN_SCALE,  rot: -Math.PI / 2, serveLocal: { x:  1.25, z: 1.0 } },
  { x: -22 + (-2.5) * TAVERN_SCALE,  z: -12 + (1.48) * TAVERN_SCALE, rot:  Math.PI,     serveLocal: { x: -1.15, z: 1.35 } },
  { x: -22 + (2.5) * TAVERN_SCALE,   z: -12 + (1.48) * TAVERN_SCALE, rot:  Math.PI,     serveLocal: { x:  1.45, z: 1.55 } }
];

function isOnLighthouseCliff(x, z) {
  return Math.hypot(x - LIGHTHOUSE_CENTER.x, z - LIGHTHOUSE_CENTER.z) <= LIGHTHOUSE_CLIFF_R + 0.35;
}

function isOnFishingPier(x, z) {
  return z > PIER_START_Z + 0.6;
}

function getTerrainHeight(x, z) {
  const dLH = Math.hypot(x - LIGHTHOUSE_CENTER.x, z - LIGHTHOUSE_CENTER.z);
  if (dLH <= LIGHTHOUSE_CLIFF_R) return LIGHTHOUSE_TOP_Y;
  if (Math.abs(x) <= STAIR_HALF_W && z <= STAIR_BOTTOM_Z + 0.2 && z >= STAIR_TOP_Z - 0.8) {
    const t = THREE.MathUtils.clamp((STAIR_BOTTOM_Z - z) / (STAIR_BOTTOM_Z - STAIR_TOP_Z), 0, 1);
    return t * LIGHTHOUSE_TOP_Y;
  }
  if (z >= PIER_START_Z - 0.4 && z <= PIER_END_Z + 0.5) {
    if (z >= PIER_NECK_Z - 0.6 && Math.abs(x) <= 4.35) return PIER_Y;
    if (Math.abs(x) <= 2.0) return PIER_Y;
  }
  // Raised wooden floor of the Grand Tavern
  if (Math.abs(x + 22) <= 8.85 && Math.abs(z + 12) <= 6.25) return TAVERN_DECK_Y;
  return 0;
}

// State
let villageData = null;
let scene, camera, renderer, controls;
let sunLight, hemiLight, ambientLight, plazaWarmLight;
let lighthouseBeam, cinemaScreenMat, campfireLight, firefliesPoints, starsPoints;
const sceneryRoots = [];
let seaside = null;
const clouds = [];
const islandCritters = [];
const smokePuffs = [];
const steamPuffs = [];
const lanternLights = [];
const pathBulbs = [];
let pathNight = 0;
const mineMonsters = [];
const mineRocks = [];
let slimeSpawnIn = 5;
let bossSpawnIn = 75;
const windowMats = [];
const botEntities = [];
const npcEntities = [];
const zoneLabelEls = [];
const clickableMeshes = [];
const handoffLines = new THREE.Group();

let showLabels = true;
let perfMode = true;
let lastLightHour = -1;
let festive = null;
let weatherWet = 0;
let lastClockStr = '';
let handoffTimer = 0;
let shadowTimer = 0;
let demoMode = false;
const _projVec = new THREE.Vector3();
const _npcWorldPos = new THREE.Vector3();
let demoHour = 10.5;
// ?h=18.3 : ดูเกาะ ณ เวลาที่กำหนด (ใช้ตรวจภาพ)
const PREVIEW = new URLSearchParams(window.location.search);
const TIME_MODES = ['realtime', 'morning', 'afternoon', 'evening', 'night'];
const TIME_LABELS = {
  realtime: '🕒 ตามเวลาจริง',
  morning: '🌅 เช้า',
  afternoon: '☀️ บ่าย',
  evening: '🌇 เย็น',
  night: '🌙 กลางคืน'
};
// Default to bright cozy daytime look first or realtime (realtime works great, and evening/morning look warm too!)
let timeModeIdx = 0;

let selectedBot = null;
let cameraAnim = null;

// Real CC0 models (KayKit). Empty until loadVillageModels() finishes.
const ASSETS = { houses: [], bush: null, bench: null, characters: [], vrmById: {} };
let houseCursor = 0;
const panKeys = new Set();
const SIT_ZONES = new Set(['tavern', 'cafe', 'fishing', 'onsen', 'cinema']);
let clock = new THREE.Clock();
let simTickTimer = 0;

// DOM refs
const installHint = document.getElementById('install-hint');
if (installHint && (window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches)) {
  installHint.remove();
}

const container = document.getElementById('canvas-container');
const labelsLayer = document.getElementById('labels-layer');
const feedList = document.getElementById('feed-list');
const botDock = document.getElementById('bot-dock');
const inspector = document.getElementById('inspector');
const inspTitle = document.getElementById('insp-title');
const inspRole = document.getElementById('insp-role');
const inspBody = document.getElementById('insp-body');
const diaryModal = document.getElementById('diary-modal');
const diaryList = document.getElementById('diary-list');
const toastEl = document.getElementById('toast');

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  setTimeout(() => toastEl.classList.remove('show'), 2200);
}

function addFeedItem(text) {
  const li = document.createElement('li');
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  li.textContent = `[${hh}:${mm}] ${text}`;
  feedList.prepend(li);
  while (feedList.children.length > 8) feedList.removeChild(feedList.lastChild);
}

// =========================================================
// PROCEDURAL ANIMAL CROSSING TEXTURES
// =========================================================
const TEX_CACHE = {};

function makeACRoofTexture(hexColor) {
  const key = `roof_${hexColor}`;
  if (TEX_CACHE[key]) return TEX_CACHE[key];
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = hexColor;
  ctx.fillRect(0, 0, 128, 128);

  // Scalloped cute roof shingles
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 5; col++) {
      const cx = col * 32 + (row % 2 ? 16 : 0);
      const cy = row * 24;
      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  TEX_CACHE[key] = tex;
  return tex;
}

function makeWoodPlankTexture(base = '#a97449', grain = '#8c5a33', repeatX = 2, repeatY = 2) {
  const key = `wood_${base}_${grain}_${repeatX}_${repeatY}`;
  if (TEX_CACHE[key]) return TEX_CACHE[key];
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = grain;
  for (let y = 0; y < 128; y += 32) {
    ctx.fillRect(0, y, 128, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, y + 3, 128, 2);
    ctx.fillStyle = grain;
    ctx.fillRect((y * 2) % 128, y, 3, 32);
    ctx.fillRect(((y * 2) + 64) % 128, y, 2, 32);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  TEX_CACHE[key] = tex;
  return tex;
}

function makeStoneWallTexture(base = '#c9966b', dark = '#a6764f', repeatX = 6, repeatY = 2) {
  const key = `stone_${base}_${dark}_${repeatX}_${repeatY}`;
  if (TEX_CACHE[key]) return TEX_CACHE[key];
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  for (let row = 0; row < 4; row++) {
    const y = row * 32;
    const off = (row % 2) * 22;
    for (let col = -1; col < 4; col++) {
      const x = col * 42 + off;
      ctx.fillStyle = (row + col) % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.07)';
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, 38, 28, 6);
      ctx.fill();
      ctx.strokeStyle = dark;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  TEX_CACHE[key] = tex;
  return tex;
}

async function loadData() {
  try {
    const res = await fetch('village-data.json?t=' + Date.now());
    if (!res.ok) throw new Error('HTTP ' + res.status);
    villageData = await res.json();
  } catch (err) {
    console.warn('Using fallback village data:', err);
    villageData = structuredClone(FALLBACK_DATA);
  }
  document.getElementById('village-title').textContent = villageData.villageName || 'OpenBot Island';
  document.getElementById('diary-updated').textContent = `อัปเดตล่าสุด: ${villageData.updatedAt || '-'}`;
  renderDiary();
}

function addBoardCard(meta, text) {
  const div = document.createElement('div');
  div.className = 'diary-entry';
  const metaEl = document.createElement('div');
  metaEl.className = 'diary-meta';
  metaEl.textContent = meta;
  const textEl = document.createElement('div');
  textEl.textContent = text;
  div.append(metaEl, textEl);
  diaryList.appendChild(div);
}

function renderDiary() {
  diaryList.innerHTML = '';
  const routines = villageData.routines || [];
  routines.forEach(item => {
    addBoardCard(`${item.when} น. · ${item.repeat}`, `${item.who} · ${item.what}`);
  });
  if (!routines.length) {
    addBoardCard('ยังไม่มีรูทีน', 'ยังไม่มีรายการที่กำลังจะมา');
  }
  const diaryHead = document.createElement('div');
  diaryHead.className = 'diary-meta';
  diaryHead.style.marginTop = '14px';
  diaryHead.textContent = 'บันทึกบนเกาะ';
  diaryList.appendChild(diaryHead);
  (villageData.diary || []).forEach(entry => {
    addBoardCard(`${entry.mood || '📝'} ${entry.author} · ${entry.date}`, entry.text);
  });
}

// =========================================================
// THREE.JS SCENE SETUP (ANIMAL CROSSING PASTEL DIORAMA)
// =========================================================
function initScene() {
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x9be2f8, 0.0024);

  camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.5, 520);
  camera.position.copy(homeCameraPosition());

  renderer = new THREE.WebGLRenderer({ antialias: !perfMode, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(perfMode ? Math.min(window.devicePixelRatio, 1.0) : Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = perfMode ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  container.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.45;
  controls.minDistance = 8;
  controls.maxDistance = 190;
  controls.target.set(0, 0, 4);
  // ?view=sky : เปิดมาที่มุมต่ำ เห็นเส้นขอบฟ้า
  if (PREVIEW.get('view') === 'sky') camera.position.set(0, 17, 113);
  // ?view=shrine : เปิดมาที่ศาลเจ้าเลย
  if (PREVIEW.get('view') === 'shrine') {
    const view = shrineView();
    camera.position.copy(view.pos);
    controls.target.copy(view.target);
  }

  // Soft, warm Nintendo-like lighting
  ambientLight = new THREE.AmbientLight(0xfff6e9, 0.72);
  scene.add(ambientLight);

  hemiLight = new THREE.HemisphereLight(0xc2f0ff, 0x8ad67a, 0.72);
  scene.add(hemiLight);

  sunLight = new THREE.DirectionalLight(0xfff5df, 1.35);
  sunLight.position.set(30, 48, 28);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(perfMode ? 1024 : 2048, perfMode ? 1024 : 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 140;
  const d = 86; // wide enough to shade the shrine islet too
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.radius = perfMode ? 1.5 : 3;
  scene.add(sunLight);

  // Single warm evening point light covering the central plaza (replaces 23 heavy per-lantern lights!)
  plazaWarmLight = new THREE.PointLight(0xffd080, 0, 58, 1.3);
  plazaWarmLight.position.set(0, 12, 2);
  scene.add(plazaWarmLight);

  const fillLight = new THREE.DirectionalLight(0xfff1e4, 0.55);
  fillLight.position.set(-18, 22, 36);
  scene.add(fillLight);

  scene.add(handoffLines);

  buildStars();
  buildClouds();
  planPaths(HOUSE_COORDS, MINE_GATE, DEN_GATE);
  buildOcean();
  buildIslandTerrain();
  buildPublicZones();
  buildDiaryBoard();
  buildDecorations();
  buildPathLights();
  buildBotHousesAndCharacters();
  buildBotDock();
  optimizeEntireScene();
  applyQualityMode();
  // Added after static baking so decorations, pets and stars stay movable and tappable.
  festive = initFestive({
    scene, camera, controls, clickableMeshes, botEntities,
    getTerrainHeight, showBotSpeech, showToast, addFeedItem, setBotDestination, flyCameraTo
  });

  // Click raycaster
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };

  renderer.domElement.addEventListener('pointerdown', e => {
    downPos = { x: e.clientX, y: e.clientY };
    cameraAnim = null;
  });

  renderer.domElement.addEventListener('pointerup', e => {
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (dist > 6) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, true);
    if (hits.length > 0) {
      let obj = hits[0].object;
      while (obj && !obj.userData.clickType) obj = obj.parent;
      if (obj) handleSceneClick(obj.userData);
    }
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

function buildStars() {
  const starGeo = new THREE.BufferGeometry();
  const count = 420;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 300;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) + 12;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xfffbe6, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.0 });
  starsPoints = new THREE.Points(starGeo, starMat);
  scene.add(starsPoints);
}

function buildClouds() {
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: false });
  for (let i = 0; i < 11; i++) {
    const g = new THREE.Group();
    const puffs = [
      [0, 0, 0, 2.2], [-1.9, -0.3, 0.2, 1.5], [1.9, -0.25, -0.1, 1.65], [0.4, 0.65, -0.2, 1.5]
    ];
    puffs.forEach(([x, y, z, r]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
      m.position.set(x, y, z);
      g.add(m);
    });
    const angle = (i / 11) * Math.PI * 2;
    const dist = 66 + (i % 3) * 16;
    g.position.set(Math.cos(angle) * dist, 18 + (i % 4) * 3.5, Math.sin(angle) * dist);
    g.scale.setScalar(0.85 + (i % 3) * 0.25);
    scene.add(g);
    clouds.push({ group: g, angle, dist, speed: 0.015 + (i % 3) * 0.006, y: g.position.y });
  }
}

// Camera spot facing the shrine through its torii. Upright phones stand farther back.
function shrineView() {
  const far = window.innerWidth / window.innerHeight < 0.8 ? 1.7 : 1;
  const target = new THREE.Vector3(SHRINE.x + 2, 7, SHRINE.z + 3);
  const az = SHRINE.yaw + Number(PREVIEW.get('a') || 0.36);
  const dist = Number(PREVIEW.get('d') || 41);
  const offset = new THREE.Vector3(Math.sin(az) * dist, dist * 0.34, Math.cos(az) * dist);
  return { pos: target.clone().addScaledVector(offset, far), target };
}

// Tapping the shrine (or its label) flies the camera there.
function addShrineSpot(group) {
  group.userData = { clickType: 'shrine' };
  clickableMeshes.push(group);
  const el = document.createElement('div');
  el.className = 'zone-label';
  el.textContent = '⛩️ ศาลเจ้ากลางน้ำ';
  el.addEventListener('click', () => handleSceneClick({ clickType: 'shrine' }));
  labelsLayer.appendChild(el);
  zoneLabelEls.push({ zone: { x: SHRINE.x, y: 20.5, z: SHRINE.z }, el });
}

function buildOcean() {
  sceneryRoots.push(...buildSea(scene));
}

function buildIslandTerrain() {
  // Organic coastline, painted ground, rocky skirt and beaches (scenery.js)
  buildLand(scene);
  buildHeadland(scene, LIGHTHOUSE_TOP_Y);
  buildMountains(scene, makeACTree);
  buildAnnexDecor(scene, makeACTree);
  sceneryRoots.push(buildSeaLife(scene, makeACTree));
  seaside = initSeaside(scene, { windowMats });
  sceneryRoots.push(seaside.dynamic);
  addShrineSpot(seaside.shrine);

  // Protective wooden cliff-edge fence around lighthouse plateau (leaving opening at south stairs)
  const cliffFenceMat = new THREE.MeshStandardMaterial({ color: 0xfff3e0, roughness: 0.8 });
  const cliffPostMat = new THREE.MeshStandardMaterial({ color: 0x8d5a3c, roughness: 0.85 });
  const fenceR = 8.85;
  const fenceCount = 26;
  for (let i = 0; i < fenceCount; i++) {
    const a = (i / fenceCount) * Math.PI * 2;
    const fx = Math.sin(a) * fenceR;
    const fz = -36 + Math.cos(a) * fenceR;
    // Leave clean opening at the top of the stairs (south side: cos(a) > 0.85 and |fx| < 2.2)
    if (fz > -28.2 && Math.abs(fx) < 2.2) continue;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.95, 8), cliffPostMat);
    post.position.set(fx, LIGHTHOUSE_TOP_Y + 0.45, fz);
    post.castShadow = true;
    scene.add(post);

    const nextA = ((i + 1) / fenceCount) * Math.PI * 2;
    const nfx = Math.sin(nextA) * fenceR;
    const nfz = -36 + Math.cos(nextA) * fenceR;
    if (nfz > -28.2 && Math.abs(nfx) < 2.2) continue;
    const midX = (fx + nfx) / 2;
    const midZ = (fz + nfz) / 2;
    const segLen = Math.hypot(nfx - fx, nfz - fz);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, segLen), cliffFenceMat);
    rail.position.set(midX, LIGHTHOUSE_TOP_Y + 0.72, midZ);
    rail.rotation.y = Math.atan2(nfx - fx, nfz - fz);
    rail.castShadow = true;
    scene.add(rail);
  }

  // Full wooden staircase connecting ground (z=-18.5, y=0) cleanly up to cliff top (z=-26.7, y=4.22)
  const stairTex = makeWoodPlankTexture('#c48f5a', '#8c5a33', 2, 1);
  const stairMat = new THREE.MeshStandardMaterial({ map: stairTex, roughness: 0.82 });
  const stairSideMat = new THREE.MeshStandardMaterial({ color: 0x7c4f2b, roughness: 0.88 });
  const stairSteps = 14;
  const stairRun = STAIR_BOTTOM_Z - STAIR_TOP_Z; // 8.2
  const stepD = stairRun / stairSteps;
  const stepH = LIGHTHOUSE_TOP_Y / stairSteps;

  for (let s = 0; s < stairSteps; s++) {
    const topY = (s + 1) * stepH;
    const sz = STAIR_BOTTOM_Z - (s + 0.5) * stepD;
    // Solid step block down to ground so there are no floating gaps from side angles
    const riser = new THREE.Mesh(new THREE.BoxGeometry(2.85, topY, stepD + 0.04), stairSideMat);
    riser.position.set(0, topY / 2, sz);
    riser.castShadow = true;
    riser.receiveShadow = true;
    scene.add(riser);

    // Slightly overhanging wooden tread plank
    const tread = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.11, stepD + 0.1), stairMat);
    tread.position.set(0, topY - 0.03, sz + 0.03);
    tread.castShadow = true;
    tread.receiveShadow = true;
    scene.add(tread);
  }

  // Top landing bridge flush with cliff grass
  const landing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 1.35), stairMat);
  landing.position.set(0, LIGHTHOUSE_TOP_Y - 0.08, STAIR_TOP_Z - 0.45);
  landing.castShadow = true;
  landing.receiveShadow = true;
  scene.add(landing);

  // Stair handrails & posts on both sides
  const slopeLen = Math.hypot(stairRun, LIGHTHOUSE_TOP_Y);
  const slopeAngle = Math.atan2(LIGHTHOUSE_TOP_Y, stairRun);
  [-1.48, 1.48].forEach(rx => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, slopeLen + 0.4), stairSideMat);
    rail.position.set(rx, LIGHTHOUSE_TOP_Y / 2 + 0.92, (STAIR_BOTTOM_Z + STAIR_TOP_Z) / 2);
    rail.rotation.x = slopeAngle;
    rail.castShadow = true;
    scene.add(rail);

    const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, slopeLen + 0.2), stairMat);
    midRail.position.set(rx, LIGHTHOUSE_TOP_Y / 2 + 0.52, (STAIR_BOTTOM_Z + STAIR_TOP_Z) / 2);
    midRail.rotation.x = slopeAngle;
    scene.add(midRail);

    [0, 0.33, 0.66, 1].forEach(t => {
      const py = t * LIGHTHOUSE_TOP_Y;
      const pz = STAIR_BOTTOM_Z - t * stairRun;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.15, 8), stairSideMat);
      post.position.set(rx, py + 0.52, pz);
      post.castShadow = true;
      scene.add(post);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.4 }));
      knob.position.set(rx, py + 1.12, pz);
      scene.add(knob);
    });
  });

  makeLantern(-2.1, 0, STAIR_BOTTOM_Z + 0.4, 0xffd166);
  makeLantern(2.1, 0, STAIR_BOTTOM_Z + 0.4, 0xffd166);
  makeLantern(-2.1, LIGHTHOUSE_TOP_Y, STAIR_TOP_Z - 0.3, 0xffd166);
  makeLantern(2.1, LIGHTHOUSE_TOP_Y, STAIR_TOP_Z - 0.3, 0xffd166);

  // Cute tiered fountain at center
  const fBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.65, 0.42, 20),
    new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.75 })
  );
  fBase.position.set(0, 0.25, 1.5);
  fBase.castShadow = true;
  scene.add(fBase);

  const fWater = new THREE.Mesh(
    new THREE.CylinderGeometry(1.25, 1.25, 0.2, 20),
    new THREE.MeshStandardMaterial({ color: 0x74e5f5, roughness: 0.15 })
  );
  fWater.position.set(0, 0.42, 1.5);
  scene.add(fWater);

  const fPillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.4, 1.15, 12),
    new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.7 })
  );
  fPillar.position.set(0, 0.85, 1.5);
  fPillar.castShadow = true;
  scene.add(fPillar);

  const fBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.35, 0.28, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.7 })
  );
  fBowl.position.set(0, 1.42, 1.5);
  fBowl.castShadow = true;
  scene.add(fBowl);

  buildAnnexLand();
}

function buildAnnexLand() {
  const railMat = new THREE.MeshStandardMaterial({ color: 0x8d5a3c, roughness: 0.84 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xf3e6c8, roughness: 0.7 });
  // Local +z is the span. yaw = atan2(dx, dz) maps local +z to (sin yaw, 0, cos yaw) = (dx, dz) / length.
  // Side posts use local +x, which lands on (cos yaw, 0, -sin yaw), perpendicular to that span.
  const woodenBridge = (gate, zone) => {
    const { ax, az, bx, bz } = bridgeEnds(gate, zone, zone.id);
    const len = Math.hypot(bx - ax, bz - az);
    const yaw = Math.atan2(bx - ax, bz - az);
    const planks = makeWoodPlankTexture('#c48f5a', '#8c5a33', 1, Math.max(4, Math.round(len / 1.5)));
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.18, len),
      new THREE.MeshStandardMaterial({ map: planks, roughness: 0.78 })
    );
    deck.position.set((ax + bx) / 2, 0.1, (az + bz) / 2);
    deck.rotation.y = yaw;
    deck.castShadow = false;
    deck.receiveShadow = true;
    scene.add(deck);
    [-1.45, 1.45].forEach(side => {
      [0.42, 0.78].forEach(height => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, len), ropeMat);
        rail.position.set(
          (ax + bx) / 2 + Math.cos(yaw) * side,
          height,
          (az + bz) / 2 - Math.sin(yaw) * side
        );
        rail.rotation.y = yaw;
        rail.castShadow = false;
        scene.add(rail);
      });
    });
    const posts = Math.max(3, Math.round(len / 3.2));
    for (let i = 0; i <= posts; i += 1) {
      const t = i / posts;
      const px = ax + (bx - ax) * t;
      const pz = az + (bz - az) * t;
      [-1.45, 1.45].forEach(side => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.15, 6), railMat);
        post.position.set(px + Math.cos(yaw) * side, -0.22, pz - Math.sin(yaw) * side);
        post.castShadow = false;
        scene.add(post);
      });
    }
    return { x: bx, z: bz };
  };

  const dressIsland = (zone, padR, specs, avoid) => {
    const bushMat = new THREE.MeshStandardMaterial({ color: zone.id === 'mine' ? 0x2f9e44 : 0x37b24d, roughness: 0.76 });
    const tuftMat = new THREE.MeshStandardMaterial({ color: 0x8ce99a, roughness: 0.82 });
    const rockMat = new THREE.MeshStandardMaterial({ color: zone.id === 'mine' ? 0xb7a2d6 : 0xc5b59a, roughness: 0.9 });
    const pebbleMat = new THREE.MeshStandardMaterial({ color: 0xe7d7c3, roughness: 0.95 });
    const reedMat = new THREE.MeshStandardMaterial({ color: 0x69db7c, roughness: 0.8 });
    specs.forEach(spec => {
      if (Math.hypot(spec.x, spec.z) > padR - 0.8) return;
      const wx = zone.x + spec.x;
      const wz = zone.z + spec.z;
      if (avoid.some(p => Math.hypot(wx - p.x, wz - p.z) < p.r)) return;
      if (spec.tree) {
        const tree = makeACTree(spec.tree, spec.scale || 0.75);
        tree.position.set(wx, 0, wz);
        tree.rotation.y = spec.yaw || 0;
        tree.traverse(obj => { obj.castShadow = false; });
        scene.add(tree);
        return;
      }
      if (spec.flower) {
        makeFlowerPatch(wx, wz, spec.flower, spec.style || 0);
        return;
      }
      let mesh = null;
      if (spec.bush) {
        mesh = new THREE.Mesh(new THREE.SphereGeometry(spec.bush, 8, 6), bushMat);
        mesh.scale.y = 0.62;
        mesh.position.y = spec.bush * 0.45;
      } else if (spec.rock) {
        mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(spec.rock, 0), rockMat);
        mesh.position.y = spec.rock * 0.55;
        mesh.rotation.y = spec.x;
      } else if (spec.pebble) {
        mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(spec.pebble, 0), pebbleMat);
        mesh.position.y = spec.pebble * 0.4;
      } else if (spec.tuft) {
        mesh = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 5), tuftMat);
        mesh.position.y = 0.2;
      } else if (spec.reed) {
        mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.7, 5), reedMat);
        mesh.position.y = 0.34;
      }
      if (!mesh) return;
      mesh.position.x = wx;
      mesh.position.z = wz;
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      scene.add(mesh);
    });
  };

  const sign = (x, z, color) => {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 1.5, 6),
      new THREE.MeshStandardMaterial({ color: 0x8d5a3c, roughness: 0.85 })
    );
    post.position.set(x, 0.75, z);
    post.castShadow = false;
    scene.add(post);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.48, 0.08),
      new THREE.MeshStandardMaterial({ color, roughness: 0.6 })
    );
    board.position.set(x, 1.35, z);
    board.rotation.y = Math.atan2(-x, -z);
    board.castShadow = false;
    scene.add(board);
  };

  const mine = PUBLIC_ZONES.mine;
  const den = PUBLIC_ZONES.den;
  const mineLanding = woodenBridge(MINE_GATE, mine);
  const denLanding = woodenBridge(DEN_GATE, den);
  sign(MINE_GATE.x - 1.4, MINE_GATE.z - 1.6, 0xcbb7e4);
  sign(DEN_GATE.x + 1.6, DEN_GATE.z - 1.4, 0xffc1d4);

  const mineAvoid = [{ x: mineLanding.x, z: mineLanding.z, r: 2.4 }, { x: mine.x, z: mine.z - 7.2, r: 3.2 }];
  dressIsland(mine, 13, [
    { tree: 'pine', x: 8.2, z: 7.4, scale: 0.82, yaw: 0.4 },
    { tree: 'pine', x: 6.4, z: -8.6, scale: 0.74, yaw: 1.2 },
    { tree: 'palm', x: -1.5, z: 10.2, scale: 0.7, yaw: 0.2 },
    { rock: 0.72, x: 10.2, z: -1.4 },
    { rock: 0.48, x: 9.4, z: 3.2 },
    { rock: 0.55, x: -6.8, z: 8.8 },
    { rock: 0.36, x: 4.2, z: 9.6 },
    { bush: 0.55, x: -8.4, z: 5.2 },
    { bush: 0.4, x: 2.8, z: -10.0 },
    { tuft: 1, x: -8.2, z: -6.5 },
    { tuft: 1, x: 11.0, z: 1.6 },
    { tuft: 1, x: -4.2, z: 10.4 },
    { tuft: 1, x: 7.6, z: -6.4 },
    { pebble: 0.16, x: 9.8, z: -4.4 },
    { pebble: 0.12, x: -7.2, z: 6.6 },
    { pebble: 0.14, x: 3.4, z: 8.8 },
    { reed: 1, x: -11.2, z: -3.4 },
    { reed: 1, x: -10.4, z: 2.2 },
    { reed: 1, x: 11.4, z: -3.6 }
  ], mineAvoid);

  const denAvoid = [{ x: denLanding.x, z: denLanding.z, r: 2.4 }];
  Object.values(MONSTER_PATCHES).forEach(patch => {
    denAvoid.push({ x: den.x + patch.x, z: den.z + patch.z, r: patch === MONSTER_PATCHES.boss ? 2.4 : 1.8 });
  });
  dressIsland(den, 13.5, [
    { tree: 'sakura', x: -8.6, z: 6.2, scale: 0.78, yaw: 0.6 },
    { tree: 'round', x: 8.8, z: 5.4, scale: 0.72, yaw: 1.1 },
    { tree: 'fruit', x: 1.4, z: 10.0, scale: 0.7, yaw: 0.3 },
    { tree: 'willow', x: -7.8, z: -7.2, scale: 0.66, yaw: 2.0 },
    { tree: 'mushroom', x: 7.2, z: -6.8, scale: 0.62, yaw: 0.8 },
    { bush: 0.5, x: -10.2, z: -1.2 },
    { bush: 0.42, x: 8.4, z: -8.2 },
    { bush: 0.36, x: -2.4, z: -9.6 },
    { rock: 0.42, x: -9.4, z: 2.4 },
    { rock: 0.34, x: 4.6, z: 8.6 },
    { rock: 0.28, x: -5.5, z: -8.6 },
    { tuft: 1, x: -5.8, z: 8.4 },
    { tuft: 1, x: 6.2, z: -8.8 },
    { tuft: 1, x: -10.0, z: 4.6 },
    { tuft: 1, x: 2.6, z: -8.2 },
    { flower: 0xffc1d4, style: 0, x: -6.2, z: -5.2 },
    { flower: 0xffd166, style: 1, x: 6.8, z: 1.2 },
    { flower: 0xc0eb75, style: 2, x: -1.8, z: 7.2 },
    { pebble: 0.12, x: 8.2, z: -3.4 },
    { reed: 1, x: 11.6, z: -4.2 },
    { reed: 1, x: 10.2, z: -7.4 },
    { reed: 1, x: -11.8, z: 3.2 }
  ], denAvoid);
}

function cloneMaterials(root) {
  root.traverse(ch => {
    if (!ch.isMesh) return;
    ch.castShadow = true;
    ch.receiveShadow = true;
    ch.frustumCulled = false;
    if (Array.isArray(ch.material)) ch.material = ch.material.map(m => m.clone());
    else if (ch.material) ch.material = ch.material.clone();
  });
}

function tintMaterials(root, hex, amount) {
  const tint = new THREE.Color(hex);
  root.traverse(ch => {
    if (!ch.isMesh || !ch.material) return;
    const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
    mats.forEach(m => { if (m.color) m.color.lerp(tint, amount); });
  });
}

let cozyRamp = null;
function getCozyRamp() {
  if (cozyRamp) return cozyRamp;
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');
  ['#9aa3b5', '#d5d3cc', '#f7f3ea', '#ffffff'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(i, 0, 1, 1);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  cozyRamp = tex;
  return tex;
}

function applyCozyToon(root, hex, amount) {
  const ramp = getCozyRamp();
  const tint = hex ? new THREE.Color(hex) : null;
  root.traverse(ch => {
    if (!ch.isMesh || !ch.material) return;
    const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
    const next = mats.map(m => {
      const color = m.color ? m.color.clone() : new THREE.Color(0xffffff);
      if (tint && amount) color.lerp(tint, amount);
      const toon = new THREE.MeshToonMaterial({
        map: m.map || null,
        color,
        gradientMap: ramp,
        transparent: !!m.transparent,
        opacity: m.opacity == null ? 1 : m.opacity,
        side: m.side,
        alphaTest: m.alphaTest || 0
      });
      return toon;
    });
    ch.material = Array.isArray(ch.material) ? next : next[0];
    ch.castShadow = true;
    ch.receiveShadow = true;
  });
}

function puffHead(model) {
  model.traverse(o => {
    if (o.isBone && o.name === 'head') o.scale.setScalar(1.2);
  });
}

function hideGear(root) {
  const gear = /wand|staff|spellbook|sword|axe|shield|bow|crossbow|dagger|quiver|arrow|weapon|1H_|2H_/i;
  root.traverse(ch => {
    if (gear.test(ch.name || '')) ch.visible = false;
  });
}

function playClip(ent, name) {
  const ud = ent.mesh.userData;
  if (!ud.actions || ud.clip === name) return;
  const next = ud.actions[name];
  const prev = ud.actions[ud.clip];
  if (!next) return;
  if (prev) prev.fadeOut(0.18);
  next.reset().fadeIn(0.18).play();
  ud.clip = name;
}

function spawnCharacter(template, tintHex, look) {
  const model = SkeletonUtils.clone(template.scene);
  cloneMaterials(model);
  hideGear(model);
  applyCozyToon(model, tintHex, look.tint);
  puffHead(model);
  model.traverse(o => {
    if (o.isBone && o.name === 'head') o.scale.setScalar(look.head);
  });
  model.scale.set(look.sx, look.sy, look.sx);
  const mixer = new THREE.AnimationMixer(model);
  const clips = template.animations;
  const find = (n) => THREE.AnimationClip.findByName(clips, n) || clips[0];
  const make = (n) => {
    const action = mixer.clipAction(find(n));
    action.setLoop(THREE.LoopRepeat);
    return action;
  };
  const actions = {
    idle: make('Idle'),
    walk: make('Walking_A'),
    run: make('Running_A'),
    sit: make('Sit_Floor_Idle'),
    lie: make('Lie_Idle')
  };
  actions.idle.play();
  model.userData.mixer = mixer;
  model.userData.actions = actions;
  model.userData.clip = 'idle';
  return model;
}

async function loadVillageModels() {
  const loader = new GLTFLoader();
  const houseNames = ['building_A', 'building_B', 'building_C', 'building_D', 'building_E', 'building_F'];
  for (const name of houseNames) {
    try {
      const gltf = await loader.loadAsync(`models/city/${name}.gltf`);
      ASSETS.houses.push(gltf.scene);
    } catch (err) {
      console.warn(name, err);
    }
  }
  try {
    ASSETS.bush = (await loader.loadAsync('models/city/bush.gltf')).scene;
  } catch (err) {
    console.warn('bush', err);
  }
  try {
    ASSETS.bench = (await loader.loadAsync('models/city/bench.gltf')).scene;
  } catch (err) {
    console.warn('bench', err);
  }

  for (const name of ['Mage', 'Rogue', 'Knight', 'Barbarian', 'Rogue_Hooded']) {
    try {
      const gltf = await loader.loadAsync(`models/chars/${name}.glb`);
      hideGear(gltf.scene);
      ASSETS.characters.push({ scene: gltf.scene, animations: gltf.animations });
    } catch (err) {
      console.warn(name, err);
    }
  }

  await loadOptionalVrms();
}

async function loadOptionalVrms() {
  let ids = [];
  try {
    const listed = await fetch('models/vrm/index.json');
    if (listed.ok) ids = await listed.json();
  } catch {
    ids = [];
  }
  if (!Array.isArray(ids) || !ids.length) return;

  const loader = new GLTFLoader();
  let vrmMod = null;
  for (const id of ids) {
    const url = `models/vrm/${id}.vrm`;
    try {
      const head = await fetch(url, { method: 'HEAD' });
      if (!head.ok) continue;
      if (!vrmMod) {
        vrmMod = await import('https://cdn.jsdelivr.net/npm/@pixiv/three-vrm@2.1.3/lib/three-vrm.module.js');
        loader.register((parser) => new vrmMod.VRMLoaderPlugin(parser));
      }
      const gltf = await loader.loadAsync(url);
      const vrm = gltf.userData.vrm;
      if (!vrm) continue;
      if (vrmMod.VRMUtils?.rotateVRM0) vrmMod.VRMUtils.rotateVRM0(vrm);
      vrm.scene.traverse(o => { o.frustumCulled = false; });
      ASSETS.vrmById[id] = vrm;
    } catch (err) {
      console.warn('vrm', id, err);
    }
  }
}

function makeFireflySprite() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 1, 32, 32, 30);
  grd.addColorStop(0, 'rgba(255,255,210,1)');
  grd.addColorStop(0.28, 'rgba(214,255,90,0.85)');
  grd.addColorStop(1, 'rgba(180,255,60,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// =========================================================
// ANIMAL CROSSING DETAILED TREES, FLOWERS & FENCES
// =========================================================
function makeACTree(type = 'round', scale = 1) {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x855233, roughness: 0.92 });
  const darkTrunkMat = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.94 });
  const leaf = (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.74 });
  const addTrunk = (h, rTop, rBot, y) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 10), trunkMat);
    t.position.y = y;
    t.castShadow = true;
    t.receiveShadow = true;
    g.add(t);
    // Flared roots at base
    for (let r = 0; r < 3; r++) {
      const a = (r / 3) * Math.PI * 2 + 0.4;
      const root = new THREE.Mesh(new THREE.CylinderGeometry(rBot * 0.35, rBot * 0.55, 0.45, 6), darkTrunkMat);
      root.position.set(Math.cos(a) * rBot * 0.8, 0.14, Math.sin(a) * rBot * 0.8);
      root.rotation.z = -Math.cos(a) * 0.65;
      root.rotation.x = Math.sin(a) * 0.65;
      g.add(root);
    }
  };

  if (type === 'pine') {
    addTrunk(1.7, 0.16, 0.3, 0.85);
    const cols = [0x247a37, 0x2f9e44, 0x40c057, 0x69db7c];
    cols.forEach((col, i) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.3 - i * 0.25, 1.15 - i * 0.08, 10), leaf(col));
      cone.position.y = 1.45 + i * 0.66;
      cone.rotation.y = i * 0.4;
      cone.castShadow = true;
      g.add(cone);
    });
  } else if (type === 'palm') {
    // Segmented gently curved palm trunk
    for (let seg = 0; seg < 6; seg++) {
      const s = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19 - seg * 0.015, 0.22 - seg * 0.015, 0.52, 8),
        seg % 2 === 0 ? trunkMat : darkTrunkMat
      );
      s.position.set(seg * 0.07, 0.26 + seg * 0.46, 0);
      s.rotation.z = -0.09;
      s.castShadow = true;
      g.add(s);
    }
    const topX = 0.38;
    const topY = 2.95;
    const frondDark = leaf(0x2b8a3e);
    const frondLight = leaf(0x40c057);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.position.set(topX, topY, 0);
      pivot.rotation.y = a;
      const f1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.07, 0.36), i % 2 ? frondLight : frondDark);
      f1.position.set(0.55, 0.08, 0);
      f1.rotation.z = 0.22;
      f1.castShadow = true;
      pivot.add(f1);
      const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.95, 5), frondLight);
      f2.position.set(1.28, -0.18, 0);
      f2.rotation.z = -1.95;
      f2.castShadow = true;
      pivot.add(f2);
      g.add(pivot);
    }
    const nutMat = new THREE.MeshStandardMaterial({ color: 0x5c341d, roughness: 0.85 });
    [[0.16, -0.22, 0.12], [-0.14, -0.24, 0.14], [0.02, -0.26, -0.16]].forEach(([nx, ny, nz]) => {
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), nutMat);
      nut.position.set(topX + nx, topY + ny, nz);
      g.add(nut);
    });
  } else if (type === 'willow') {
    addTrunk(1.9, 0.16, 0.3, 0.95);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 10), leaf(0x51cf66));
    crown.scale.y = 0.72;
    crown.position.y = 2.25;
    crown.castShadow = true;
    g.add(crown);
    const hangA = leaf(0x8ce99a);
    const hangB = leaf(0x69db7c);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const rad = 0.65 + (i % 2) * 0.25;
      const drop = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 1.2 + (i % 3) * 0.25, 4, 6), i % 2 ? hangA : hangB);
      drop.position.set(Math.cos(a) * rad, 1.48 - (i % 2) * 0.15, Math.sin(a) * rad);
      drop.castShadow = true;
      g.add(drop);
    }
  } else if (type === 'mushroom') {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 1.05, 12), new THREE.MeshStandardMaterial({ color: 0xfff3e0, roughness: 0.85 }));
    stem.position.y = 0.52;
    stem.castShadow = true;
    g.add(stem);
    const gills = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.28, 0.12, 14), new THREE.MeshStandardMaterial({ color: 0xf4dec4, roughness: 0.9 }));
    gills.position.y = 0.96;
    g.add(gills);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), leaf(0xe03131));
    cap.position.y = 0.95;
    cap.castShadow = true;
    g.add(cap);
    const spotMat = new THREE.MeshStandardMaterial({ color: 0xfff8f0 });
    [[0.42, 1.48, 0.28, 0.16], [-0.45, 1.42, 0.22, 0.14], [0.08, 1.65, -0.35, 0.15], [-0.2, 1.78, 0.15, 0.12], [0.32, 1.35, -0.42, 0.13]].forEach(([x, y, z, r]) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), spotMat);
      s.scale.y = 0.6;
      s.position.set(x, y, z);
      g.add(s);
    });
    // Tiny baby mushroom at the base
    const bStem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.32, 8), new THREE.MeshStandardMaterial({ color: 0xfff3e0 }));
    bStem.position.set(0.55, 0.16, 0.32);
    g.add(bStem);
    const bCap = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), leaf(0xff6b6b));
    bCap.position.set(0.55, 0.3, 0.32);
    g.add(bCap);
  } else if (type === 'sakura') {
    addTrunk(1.35, 0.16, 0.3, 0.68);
    // Two visible branches
    [-0.38, 0.4].forEach((bx, idx) => {
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.8, 6), trunkMat);
      br.position.set(bx, 1.35, idx ? 0.1 : -0.1);
      br.rotation.z = idx ? -0.65 : 0.65;
      g.add(br);
    });
    const pinkCols = [0xffa8cc, 0xffc2dc, 0xffd6e8, 0xff9ec4];
    [[0, 1.95, 0, 1.15], [-0.82, 1.68, 0.25, 0.82], [0.85, 1.64, -0.18, 0.85], [0.1, 2.38, 0.15, 0.78], [-0.25, 1.72, -0.72, 0.72]].forEach(([x, y, z, r], i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), leaf(pinkCols[i % pinkCols.length]));
      s.scale.y = 0.75;
      s.position.set(x, y, z);
      s.castShadow = true;
      g.add(s);
    });
    // Fallen sakura petals on the ground
    const petalMat = new THREE.MeshBasicMaterial({ color: 0xffc2dc, side: THREE.DoubleSide });
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.CircleGeometry(0.11, 5), petalMat);
      pet.rotation.x = -Math.PI / 2;
      pet.position.set(Math.cos(a) * (0.7 + (p % 2) * 0.4), 0.03, Math.sin(a) * (0.7 + (p % 2) * 0.4));
      g.add(pet);
    }
  } else if (type === 'fruit') {
    addTrunk(1.35, 0.18, 0.32, 0.68);
    const cols = [0x37b24d, 0x51cf66, 0x69db7c];
    [[0, 2.05, 0, 1.12], [-0.68, 1.78, 0.22, 0.78], [0.7, 1.82, -0.15, 0.8], [0.05, 2.42, 0.05, 0.72]].forEach(([x, y, z, r], i) => {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), leaf(cols[i % cols.length]));
      ball.position.set(x, y, z);
      ball.castShadow = true;
      g.add(ball);
    });
    const fruitMat = new THREE.MeshStandardMaterial({ color: 0xff595e, roughness: 0.35 });
    const leafTip = new THREE.MeshStandardMaterial({ color: 0x2b8a3e });
    [[-0.55, 1.75, 0.92], [0.58, 1.92, 0.82], [0.12, 2.38, 0.78], [-0.25, 1.52, 0.95], [0.85, 1.72, 0.35]].forEach(([x, y, z]) => {
      const fr = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), fruitMat);
      fr.position.set(x, y, z);
      g.add(fr);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.06), leafTip);
      tip.position.set(x + 0.04, y + 0.16, z);
      tip.rotation.z = 0.4;
      g.add(tip);
    });
  } else {
    addTrunk(1.38, 0.18, 0.32, 0.69);
    const palette = type === 'mint' ? [0x38d9a9, 0x63e6be, 0x96f2d7] : [0x2f9e44, 0x40c057, 0x69db7c, 0x8ce99a];
    [[0, 2.1, 0, 1.1], [-0.76, 1.74, 0.28, 0.78], [0.78, 1.78, 0.12, 0.82], [0.06, 1.72, -0.74, 0.78], [0.08, 2.52, 0.08, 0.72]].forEach(([x, y, z, r], i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), leaf(palette[i % palette.length]));
      s.position.set(x, y, z);
      s.castShadow = true;
      g.add(s);
    });
  }

  g.scale.setScalar(scale);
  return g;
}

function makeFlowerPatch(x, z, petalColor, style = 0, targetGroup = scene) {
  const g = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x2f9e44, roughness: 0.85 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x40c057, roughness: 0.8 });
  const petalMat = new THREE.MeshStandardMaterial({ color: petalColor, roughness: 0.5 });
  const centerMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.45 });

  // Soft leafy base tuft
  for (let l = 0; l < 5; l++) {
    const a = (l / 5) * Math.PI * 2;
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 5), leafMat);
    lf.scale.set(1.5, 0.35, 0.7);
    lf.position.set(Math.cos(a) * 0.28, 0.08, Math.sin(a) * 0.28);
    lf.rotation.y = -a;
    g.add(lf);
  }

  for (let i = 0; i < 4; i++) {
    const ox = (i % 2) * 0.52 - 0.26;
    const oz = Math.floor(i / 2) * 0.48 - 0.24;
    const h = 0.46 + (i % 2) * 0.14;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, h, 5), stemMat);
    stem.position.set(ox, h / 2, oz);
    g.add(stem);

    if (style % 3 === 1) {
      // Tulip cup
      const cup = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6, 0, Math.PI * 2, 0.35, Math.PI * 0.7), petalMat);
      cup.scale.y = 1.3;
      cup.position.set(ox, h + 0.08, oz);
      g.add(cup);
    } else if (style % 3 === 2) {
      // Lavender / hyacinth spike
      for (let b = 0; b < 4; b++) {
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.085 - b * 0.012, 5, 5), petalMat);
        bud.position.set(ox, h - 0.04 + b * 0.09, oz);
        g.add(bud);
      }
    } else {
      // Classic daisy
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.105, 5, 4), petalMat);
        petal.scale.set(1.35, 0.42, 0.72);
        petal.position.set(ox + Math.cos(a) * 0.15, h + 0.03, oz + Math.sin(a) * 0.15);
        g.add(petal);
      }
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 5, 5), centerMat);
      dot.position.set(ox, h + 0.06, oz);
      g.add(dot);
    }
  }
  g.position.set(x, 0.02, z);
  targetGroup.add(g);
}

function makeWhiteFence(x, z, rotY = 0, count = 4, targetGroup = scene) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.8 });
  for (let i = 0; i < count; i++) {
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.08), mat);
    picket.position.set(i * 0.42, 0.36, 0);
    g.add(picket);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry((count - 1) * 0.42 + 0.2, 0.1, 0.07), mat);
  rail.position.set(((count - 1) * 0.42) / 2, 0.45, 0);
  g.add(rail);
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  targetGroup.add(g);
}

let _lanternPostGeo = null;
let _lanternCapGeo = null;
let _lanternBulbGeo = null;
let _lanternHaloGeo = null;
let _lanternPostMat = null;
let _lanternCapMat = null;

function makeLantern(x, y, z, color = 0xffc86b) {
  if (!_lanternPostGeo) {
    _lanternPostGeo = new THREE.CylinderGeometry(0.08, 0.12, 2.1, 7);
    _lanternCapGeo = new THREE.ConeGeometry(0.38, 0.25, 7);
    _lanternBulbGeo = new THREE.SphereGeometry(0.24, 8, 8);
    _lanternHaloGeo = new THREE.SphereGeometry(0.68, 8, 6);
    _lanternPostMat = new THREE.MeshLambertMaterial({ color: 0x5c4033 });
    _lanternCapMat = new THREE.MeshLambertMaterial({ color: 0x4a3228 });
  }
  const g = new THREE.Group();
  const post = new THREE.Mesh(_lanternPostGeo, _lanternPostMat);
  post.position.y = 1.05;
  g.add(post);

  const cap = new THREE.Mesh(_lanternCapGeo, _lanternCapMat);
  cap.position.y = 2.35;
  g.add(cap);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: color,
    emissive: color,
    emissiveIntensity: 0.4
  });
  const bulb = new THREE.Mesh(_lanternBulbGeo, bulbMat);
  bulb.position.y = 2.12;
  g.add(bulb);

  // Soft lightweight glowing halo instead of a heavy WebGL PointLight per lantern
  const haloMat = new THREE.MeshBasicMaterial({
    color: color,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const halo = new THREE.Mesh(_lanternHaloGeo, haloMat);
  halo.position.y = 2.12;
  g.add(halo);

  lanternLights.push({ mat: bulbMat, haloMat });
  g.position.set(x, y, z);
  scene.add(g);
  return g;
}

// Fast, rock-solid geometry mergers (never fail on attribute/group mismatches)
function fastMergeColoredGeos(items) {
  // items: [{ geo, r, g, b }]
  let totalVerts = 0;
  for (let i = 0; i < items.length; i++) {
    totalVerts += items[i].geo.attributes.position.count;
  }
  if (totalVerts === 0) return null;
  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const col = new Float32Array(totalVerts * 3);
  let offset = 0;
  for (let i = 0; i < items.length; i++) {
    const { geo, r, g, b } = items[i];
    const pArr = geo.attributes.position.array;
    const nArr = geo.attributes.normal.array;
    const count = geo.attributes.position.count;
    pos.set(pArr, offset * 3);
    norm.set(nArr, offset * 3);
    for (let v = 0; v < count; v++) {
      const idx = (offset + v) * 3;
      col[idx] = r;
      col[idx + 1] = g;
      col[idx + 2] = b;
    }
    offset += count;
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('color', new THREE.BufferAttribute(col, 3));
  merged.computeBoundingSphere();
  return merged;
}

function fastMergeTexturedGeos(geos) {
  let totalVerts = 0;
  for (let i = 0; i < geos.length; i++) {
    totalVerts += geos[i].attributes.position.count;
  }
  if (totalVerts === 0) return null;
  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);
  let offset = 0;
  for (let i = 0; i < geos.length; i++) {
    const geo = geos[i];
    const count = geo.attributes.position.count;
    pos.set(geo.attributes.position.array, offset * 3);
    norm.set(geo.attributes.normal.array, offset * 3);
    uv.set(geo.attributes.uv.array, offset * 2);
    offset += count;
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.computeBoundingSphere();
  return merged;
}

// Bake hundreds of static untextured meshes (trees, flowers, rocks, fences) into just 2 draw calls!
function bakeStaticGroup(rootGroup) {
  try {
    rootGroup.updateMatrixWorld(true);
    const shadowItems = [];
    const noShadowItems = [];

    rootGroup.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry || !obj.material) return;
      const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
      if (!mat || !mat.color) return;
      const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
      geo.applyMatrix4(obj.matrixWorld);
      if (!geo.attributes.normal) geo.computeVertexNormals();
      const item = { geo, r: mat.color.r, g: mat.color.g, b: mat.color.b };
      if (obj.castShadow) shadowItems.push(item);
      else noShadowItems.push(item);
    });

    const out = new THREE.Group();
    const sharedMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.0 });
    if (shadowItems.length) {
      const merged = fastMergeColoredGeos(shadowItems);
      if (merged) {
        const m = new THREE.Mesh(merged, sharedMat);
        m.castShadow = true;
        m.receiveShadow = true;
        out.add(m);
      }
      shadowItems.forEach(it => it.geo.dispose());
    }
    if (noShadowItems.length) {
      const merged = fastMergeColoredGeos(noShadowItems);
      if (merged) {
        const m = new THREE.Mesh(merged, sharedMat);
        m.castShadow = false;
        m.receiveShadow = true;
        out.add(m);
      }
      noShadowItems.forEach(it => it.geo.dispose());
    }
    scene.add(out);
    return out;
  } catch (err) {
    window.__bakeErrors = (window.__bakeErrors || []).concat(['staticGroup: ' + String(err)]);
    scene.add(rootGroup);
    return rootGroup;
  }
}

// Merge static untextured & same-texture meshes inside a container while preserving click targets & animated children
function bakeStaticInside(container, skipRoots, skipMats) {
  container.updateMatrixWorld(true);
  const invContainer = new THREE.Matrix4().copy(container.matrixWorld).invert();
  const relMatrix = new THREE.Matrix4();
  const shadowItems = [];
  const noShadowItems = [];
  const texturedBuckets = new Map(); // key -> { mat, geos: [], castShadow: bool }
  const toRemove = [];
  const tmpScale = new THREE.Vector3();

  const walk = (node) => {
    if (skipRoots.has(node)) return;
    if (node.isMesh) {
      if (node.isSkinnedMesh || node.isInstancedMesh || !node.geometry || !node.material) return;
      if (Array.isArray(node.material)) return;
      const mat = node.material;
      const isEmissive = mat.emissive && mat.emissive.getHex() !== 0 && mat.emissiveIntensity > 0.15;
      if (skipMats.has(mat) || mat.vertexColors || mat.transparent || isEmissive) return;
      if (node.geometry.morphAttributes && Object.keys(node.geometry.morphAttributes).length > 0) return;
      if (node.visible === false) return;

      if (!node.geometry.boundingSphere) node.geometry.computeBoundingSphere();
      const bs = node.geometry.boundingSphere;
      node.getWorldScale(tmpScale);
      const approxR = (bs ? bs.radius : 1) * Math.max(tmpScale.x, tmpScale.y, tmpScale.z);

      if (!mat.map && mat.color) {
        try {
          const geo = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry.clone();
          relMatrix.multiplyMatrices(invContainer, node.matrixWorld);
          geo.applyMatrix4(relMatrix);
          if (!geo.attributes.normal) geo.computeVertexNormals();
          const item = { geo, r: mat.color.r, g: mat.color.g, b: mat.color.b };
          if (node.castShadow && approxR >= 0.65) shadowItems.push(item);
          else noShadowItems.push(item);
          toRemove.push(node);
        } catch {}
      } else if (mat.map && node.geometry.attributes.uv) {
        try {
          const geo = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry.clone();
          relMatrix.multiplyMatrices(invContainer, node.matrixWorld);
          geo.applyMatrix4(relMatrix);
          if (!geo.attributes.normal) geo.computeVertexNormals();
          const colHex = mat.color ? mat.color.getHexString() : 'ffffff';
          const key = `${mat.map.uuid}_${colHex}_${mat.type}`;
          let bucket = texturedBuckets.get(key);
          if (!bucket) {
            bucket = { mat, geos: [], castShadow: false };
            texturedBuckets.set(key, bucket);
          }
          bucket.geos.push(geo);
          if (node.castShadow && approxR >= 0.8) bucket.castShadow = true;
          toRemove.push(node);
        } catch {}
      }
      return;
    }
    const children = node.children.slice();
    for (let i = 0; i < children.length; i++) walk(children[i]);
  };

  const rootChildren = container.children.slice();
  for (let i = 0; i < rootChildren.length; i++) walk(rootChildren[i]);

  if (toRemove.length < 3) {
    shadowItems.forEach(it => it.geo.dispose());
    noShadowItems.forEach(it => it.geo.dispose());
    texturedBuckets.forEach(b => b.geos.forEach(g => g.dispose()));
    return;
  }

  const sharedVertMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.0 });
  let added = 0;
  try {
    if (shadowItems.length) {
      const merged = fastMergeColoredGeos(shadowItems);
      if (merged) {
        const m = new THREE.Mesh(merged, sharedVertMat);
        m.castShadow = true;
        m.receiveShadow = true;
        container.add(m);
        added++;
      }
    }
    if (noShadowItems.length) {
      const merged = fastMergeColoredGeos(noShadowItems);
      if (merged) {
        const m = new THREE.Mesh(merged, sharedVertMat);
        m.castShadow = false;
        m.receiveShadow = true;
        container.add(m);
        added++;
      }
    }
    texturedBuckets.forEach(({ mat, geos, castShadow }) => {
      if (geos.length === 0) return;
      const merged = geos.length === 1 ? geos[0] : fastMergeTexturedGeos(geos);
      if (merged) {
        const m = new THREE.Mesh(merged, mat);
        m.castShadow = castShadow;
        m.receiveShadow = true;
        container.add(m);
        added++;
      }
    });
  } catch (err) {
    window.__bakeErrors = (window.__bakeErrors || []).concat(['inside: ' + String(err)]);
    return;
  }

  shadowItems.forEach(it => it.geo.dispose());
  noShadowItems.forEach(it => it.geo.dispose());
  texturedBuckets.forEach(b => { if (b.geos.length > 1) b.geos.forEach(g => g.dispose()); });

  if (added > 0) {
    toRemove.forEach(n => {
      if (n.parent) n.parent.remove(n);
      if (n.geometry) n.geometry.dispose();
    });
  }
}

function optimizeEntireScene() {
  const skipRoots = new Set();
  botEntities.forEach(e => { if (e.mesh) skipRoots.add(e.mesh); });
  npcEntities.forEach(n => { if (n.mesh) skipRoots.add(n.mesh); });
  islandCritters.forEach(c => { if (c.mesh) skipRoots.add(c.mesh); });
  mineMonsters.forEach(mon => { if (mon.mesh) skipRoots.add(mon.mesh); });
  mineRocks.forEach(rock => { if (rock.mesh) skipRoots.add(rock.mesh); });
  clouds.forEach(c => { if (c.group) skipRoots.add(c.group); });
  smokePuffs.forEach(p => { if (p.mesh) skipRoots.add(p.mesh); });
  steamPuffs.forEach(p => { if (p.mesh) skipRoots.add(p.mesh); });
  [...sceneryRoots, lighthouseBeam, firefliesPoints, starsPoints, handoffLines].forEach(o => { if (o) skipRoots.add(o); });

  const skipMats = new Set(windowMats);
  if (cinemaScreenMat) skipMats.add(cinemaScreenMat);
  lanternLights.forEach(l => {
    if (l.mat) skipMats.add(l.mat);
    if (l.haloMat) skipMats.add(l.haloMat);
  });

  // 1. Bake each clickable zone, diary board, and bot house internally (preserves click picking!)
  const groupTargets = new Set();
  clickableMeshes.forEach(obj => {
    if (!skipRoots.has(obj)) groupTargets.add(obj);
  });
  botEntities.forEach(e => {
    if (e.house && !skipRoots.has(e.house)) groupTargets.add(e.house);
  });
  groupTargets.forEach(grp => {
    bakeStaticInside(grp, skipRoots, skipMats);
    skipRoots.add(grp);
  });

  // 2. Bake remaining loose static meshes directly under scene (terrain props, stairs, lanterns posts, bushes)
  bakeStaticInside(scene, skipRoots, skipMats);

  // 3. Ensure only larger objects cast shadows across the whole scene
  scene.traverse(obj => {
    if (obj.isMesh && obj.castShadow && !obj.isSkinnedMesh) {
      if (!obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere();
      const bs = obj.geometry.boundingSphere;
      const ws = obj.getWorldScale(new THREE.Vector3());
      const r = (bs ? bs.radius : 1) * Math.max(ws.x, ws.y, ws.z);
      if (r < 0.5) obj.castShadow = false;
    }
  });
}

// =========================================================
// ANIMAL CROSSING GABLED COTTAGE BUILDER
// =========================================================
function buildACCottage({ w = 2.8, h = 2.0, d = 2.4, wallColor = 0xfff8eb, roofColor = '#ff8a3d', doorColor = 0xa96f44, focus = false, isHQ = false, houseIndex = null, houseScale = null }) {
  const g = new THREE.Group();

  if (ASSETS.houses.length) {
    const idx = houseIndex == null ? houseCursor : houseIndex;
    if (houseIndex == null) houseCursor += 1;
    const src = ASSETS.houses[idx % ASSETS.houses.length];
    const house = src.clone(true);
    cloneMaterials(house);
    applyCozyToon(house, roofColor, isHQ ? 0.22 : 0.38);
    house.scale.setScalar(houseScale || (isHQ ? 2.05 : 1.72));
    g.add(house);
    if (focus) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.15, 2.45, 28),
        new THREE.MeshBasicMaterial({ color: 0xffd166, side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.06;
      g.add(ring);
    }
    return g;
  }

  // Stone foundation trim
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.22, 0.28, d + 0.22),
    new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.9 })
  );
  base.position.y = 0.14;
  base.receiveShadow = true;
  g.add(base);

  // Cozy cream/pastel walls
  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 })
  );
  walls.position.y = h / 2 + 0.22;
  walls.castShadow = true;
  walls.receiveShadow = true;
  g.add(walls);

  // Gabled A-frame pitched roof using extruded triangle prism!
  const roofH = isHQ ? 1.55 : 1.25;
  const overhang = 0.34;
  const shape = new THREE.Shape();
  shape.moveTo(-(w / 2 + overhang), 0);
  shape.lineTo(0, roofH);
  shape.lineTo(w / 2 + overhang, 0);
  shape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(shape, {
    depth: d + overhang * 2,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2
  });
  roofGeo.translate(0, 0, -(d / 2 + overhang));

  const roofTex = makeACRoofTexture(roofColor);
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.72 });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = h + 0.18;
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);

  // Cute white roof trim along front gable
  const chim = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 1.15, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xd47a6a, roughness: 0.85 })
  );
  chim.position.set(w * 0.28, h + roofH * 0.68, -d * 0.18);
  chim.castShadow = true;
  g.add(chim);

  // Rounded arched wooden door
  const doorMat = new THREE.MeshStandardMaterial({ color: doorColor, roughness: 0.8 });
  const doorRect = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.88, 0.1), doorMat);
  doorRect.position.set(-w * 0.16, 0.68, d / 2 + 0.03);
  g.add(doorRect);

  const doorArch = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 12), doorMat);
  doorArch.rotation.x = Math.PI / 2;
  doorArch.position.set(-w * 0.16, 1.12, d / 2 + 0.03);
  g.add(doorArch);

  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.4, roughness: 0.3 })
  );
  knob.position.set(-w * 0.16 + 0.22, 0.86, d / 2 + 0.1);
  g.add(knob);

  // Framed window + pastel shutters + flowerbox
  const winMat = new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffb347, emissiveIntensity: 0.28 });
  windowMats.push(winMat);
  const wx = w * 0.25;
  const wy = h * 0.56 + 0.2;

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.72, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );
  frame.position.set(wx, wy, d / 2 + 0.03);
  g.add(frame);

  const pane = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.56, 0.1), winMat);
  pane.position.set(wx, wy, d / 2 + 0.04);
  g.add(pane);

  // Tiny flowerbox under window
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.18, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xa97142 })
  );
  box.position.set(wx, wy - 0.44, d / 2 + 0.12);
  g.add(box);
  [-0.22, 0, 0.22].forEach((fx, idx) => {
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 7, 7),
      new THREE.MeshStandardMaterial({ color: idx === 1 ? 0xffd166 : 0xff7eb6 })
    );
    fl.position.set(wx + fx, wy - 0.31, d / 2 + 0.14);
    g.add(fl);
  });

  // Cute Animal Crossing Mailbox right next to front yard!
  const mbPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 0.75, 6),
    new THREE.MeshStandardMaterial({ color: 0x8d6e63 })
  );
  mbPost.position.set(-w / 2 - 0.45, 0.38, d / 2 + 0.55);
  g.add(mbPost);

  const mbBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.26, 0.42),
    new THREE.MeshStandardMaterial({ color: roofColor })
  );
  mbBox.position.set(-w / 2 - 0.45, 0.82, d / 2 + 0.55);
  mbBox.castShadow = true;
  g.add(mbBox);

  // Golden focus halo for the 3 Focus Bots
  if (focus) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.15, 2.45, 28),
      new THREE.MeshBasicMaterial({ color: 0xffd166, side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    g.add(ring);
  }

  return g;
}

function registerZoneLabel(zone) {
  const el = document.createElement('div');
  el.className = 'zone-label';
  el.textContent = zone.name;
  el.addEventListener('click', () => handleSceneClick({ clickType: 'zone', id: zone.id }));
  labelsLayer.appendChild(el);
  zoneLabelEls.push({ zone, el });
}

function addMonEyes(group, y, z, spread, scale) {
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x3a2a32 });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-spread, spread].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055 * scale, 8, 8), eyeMat);
    eye.position.set(ex, y, z);
    eye.castShadow = false;
    group.add(eye);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.02 * scale, 6, 6), shineMat);
    shine.position.set(ex + 0.025 * scale, y + 0.03 * scale, z + 0.03);
    group.add(shine);
  });
}

function makeCuteMon(kind) {
  const zone = PUBLIC_ZONES.den;
  const isBoss = kind === 'boss';
  const group = new THREE.Group();
  const stats = {
    blob:   { hp: 26, dmg: 4, reach: 2.15, name: 'วุ้นกลม', color: 0x9ad7ff },
    shroom: { hp: 34, dmg: 5, reach: 2.25, name: 'เห็ดนิ่ม', color: 0xff8fab },
    chick:  { hp: 24, dmg: 3, reach: 2.1, name: 'เจ้านกกลม', color: 0xffe08a },
    crab:   { hp: 40, dmg: 6, reach: 2.35, name: 'ปูไหม', color: 0xffb3c7 },
    cloud:  { hp: 30, dmg: 4, reach: 2.45, name: 'เมฆปุย', color: 0xf7fbff },
    boss:   { hp: 220, dmg: 9, reach: 3.5, name: 'บอสพุดดิ้งมงกุฎ', color: 0xffc2e2 }
  }[kind] || { hp: 28, dmg: 4, reach: 2.2, name: 'มอน', color: 0xffffff };
  const bodyMat = new THREE.MeshStandardMaterial({
    color: stats.color,
    roughness: 0.45,
    emissive: 0xfff1f6,
    emissiveIntensity: 0
  });
  const plain = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
  const meshAt = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = false;
    group.add(m);
    return m;
  };

  if (kind === 'shroom') {
    meshAt(new THREE.CylinderGeometry(0.16, 0.22, 0.55, 8), plain(0xfff6e4), 0, 0.28, 0);
    const cap = meshAt(new THREE.SphereGeometry(0.46, 12, 10), bodyMat, 0, 0.62, 0);
    cap.scale.y = 0.48;
    meshAt(new THREE.SphereGeometry(0.08, 6, 6), plain(0xffffff), 0.16, 0.78, 0.18);
    meshAt(new THREE.SphereGeometry(0.06, 6, 6), plain(0xffffff), -0.14, 0.74, 0.12);
    addMonEyes(group, 0.48, 0.28, 0.12, 0.8);
  } else if (kind === 'chick') {
    meshAt(new THREE.SphereGeometry(0.38, 12, 10), bodyMat, 0, 0.38, 0);
    const beak = meshAt(new THREE.ConeGeometry(0.08, 0.22, 6), plain(0xff922b), 0, 0.36, 0.34);
    beak.rotation.x = -Math.PI / 2;
    meshAt(new THREE.SphereGeometry(0.12, 6, 6), plain(0xffd43b), -0.22, 0.42, 0);
    meshAt(new THREE.SphereGeometry(0.12, 6, 6), plain(0xffd43b), 0.22, 0.42, 0);
    meshAt(new THREE.SphereGeometry(0.1, 6, 6), plain(0xff8787), 0, 0.72, 0);
    addMonEyes(group, 0.5, 0.28, 0.12, 0.85);
  } else if (kind === 'crab') {
    const body = meshAt(new THREE.SphereGeometry(0.4, 12, 10), bodyMat, 0, 0.32, 0);
    body.scale.y = 0.55;
    [-0.42, 0.42].forEach(cx => {
      meshAt(new THREE.BoxGeometry(0.22, 0.12, 0.16), plain(0xff8fa3), cx, 0.28, 0.28);
    });
    [-0.16, 0.16].forEach(ex => {
      meshAt(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 5), plain(0xffe3ea), ex, 0.58, 0.12);
    });
    addMonEyes(group, 0.7, 0.16, 0.16, 0.7);
  } else if (kind === 'cloud') {
    meshAt(new THREE.SphereGeometry(0.36, 12, 10), bodyMat, 0, 0.48, 0);
    meshAt(new THREE.SphereGeometry(0.26, 10, 8), bodyMat, -0.28, 0.4, 0.02);
    meshAt(new THREE.SphereGeometry(0.24, 10, 8), bodyMat, 0.3, 0.42, -0.02);
    addMonEyes(group, 0.5, 0.28, 0.12, 0.8);
  } else if (isBoss) {
    meshAt(new THREE.SphereGeometry(1.25, 16, 12), bodyMat, 0, 1.35, 0).scale.y = 0.86;
    meshAt(new THREE.SphereGeometry(0.28, 8, 8), plain(0xfff0f6), -0.7, 2.15, 0);
    meshAt(new THREE.SphereGeometry(0.28, 8, 8), plain(0xfff0f6), 0.7, 2.15, 0);
    meshAt(new THREE.ConeGeometry(0.34, 0.42, 5), plain(0xffd166), 0, 2.55, 0);
    meshAt(new THREE.SphereGeometry(0.55, 10, 8), plain(0xfff6ea), 0, 1.15, 0.72);
    [-0.95, 0.95].forEach(ax => meshAt(new THREE.SphereGeometry(0.28, 8, 8), bodyMat, ax, 1.15, 0.1));
    addMonEyes(group, 1.7, 0.95, 0.38, 2.1);
  } else {
    const body = meshAt(new THREE.SphereGeometry(0.4, 14, 12), bodyMat, 0, 0.36, 0);
    body.scale.y = 0.78;
    addMonEyes(group, 0.46, 0.28, 0.13, 1);
    meshAt(new THREE.SphereGeometry(0.045, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff9aa8 }), 0.2, 0.36, 0.24);
  }

  const patch = MONSTER_PATCHES[kind] || MONSTER_PATCHES.blob;
  const ang = Math.random() * Math.PI * 2;
  group.position.set(zone.x + patch.x, 0, zone.z + patch.z);
  scene.add(group);
  const bar = document.createElement('div');
  bar.className = isBoss ? 'hp-bar boss float' : 'hp-bar float';
  const fill = document.createElement('i');
  bar.appendChild(fill);
  labelsLayer.appendChild(bar);
  return {
    mesh: group,
    bodyMat,
    hp: stats.hp,
    hpMax: stats.hp,
    boss: isBoss,
    kind,
    name: stats.name,
    dmg: stats.dmg,
    reach: stats.reach,
    hitCd: 0.6,
    bar,
    fill,
    wander: ang,
    homeX: zone.x + patch.x,
    homeZ: zone.z + patch.z,
    roam: patch.roam,
    pace: patch.pace
  };
}

function buildMineZone() {
  const z = PUBLIC_ZONES.mine;
  const g = new THREE.Group();
  g.position.set(z.x, z.y, z.z);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0xcbb7e4, roughness: 0.86 });
  const bigMat = new THREE.MeshStandardMaterial({ color: 0xb7a2d6, roughness: 0.9 });
  const oreMat = new THREE.MeshStandardMaterial({ color: 0x9ad7ff, emissive: 0x9ad7ff, emissiveIntensity: 0.22, roughness: 0.35 });
  const arch = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.7, 2.6), rockMat);
  arch.position.set(0, 1.25, -7.2);
  arch.castShadow = false;
  g.add(arch);
  const mouth = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.55, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x6d5a86, roughness: 0.9 })
  );
  mouth.position.set(0, 0.9, -6.0);
  mouth.castShadow = false;
  g.add(mouth);
  for (let i = 0; i < 46; i += 1) {
    const ang = i * 2.399;
    const dist = 1.5 + (i % 8) * 1.15;
    const s = 0.26 + (i % 5) * 0.13;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), i % 5 === 0 ? bigMat : rockMat);
    rock.position.set(Math.cos(ang) * dist, s * 0.6, Math.sin(ang) * dist);
    rock.rotation.set(0.2 * i, 0.4 * i, 0);
    rock.castShadow = false;
    g.add(rock);
    if (i % 3 === 0) {
      const chip = new THREE.Mesh(new THREE.OctahedronGeometry(0.09 + (i % 3) * 0.03), oreMat);
      chip.position.set(Math.cos(ang) * dist, s * 1.2, Math.sin(ang) * dist);
      chip.castShadow = false;
      g.add(chip);
    }
  }
  scene.add(g);
  clickableMeshes.push(g);
  registerZoneLabel(z);

  const nodes = [
    [-4.4, 1.4], [3.8, 2.6], [0.5, -4.8], [5.4, -1.2], [-2.4, -3.0],
    [1.6, 5.2], [-5.6, -1.5], [2.8, -3.6], [-1.3, 3.8], [4.6, 4.4],
    [-3.6, 5.0], [0.3, 1.5]
  ];
  nodes.forEach(([lx, lz], i) => {
    const node = new THREE.Group();
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.64, 0), rockMat);
    body.position.y = 0.44;
    body.castShadow = false;
    node.add(body);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18), oreMat);
    gem.position.y = 0.98;
    gem.name = 'spark';
    gem.castShadow = false;
    node.add(gem);
    node.position.set(z.x + lx, 0, z.z + lz);
    scene.add(node);
    mineRocks.push({ mesh: node, x: node.position.x, z: node.position.z, readyIn: 0, phase: i });
  });
}

function buildDenZone() {
  const z = PUBLIC_ZONES.den;
  const g = new THREE.Group();
  g.position.set(z.x, 0, z.z);
  const rug = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 24),
    new THREE.MeshStandardMaterial({ color: 0xfff0f6, roughness: 0.95 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.y = 0.04;
  rug.receiveShadow = true;
  g.add(rug);
  const petal = new THREE.MeshStandardMaterial({ color: 0xffc1d4, roughness: 0.7 });
  const leaf = new THREE.MeshStandardMaterial({ color: 0x8ce99a, roughness: 0.8 });
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const dist = 6.4 + (i % 2) * 1.5;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.46, 5), leaf);
    stem.position.set(Math.cos(ang) * dist, 0.22, Math.sin(ang) * dist);
    stem.castShadow = false;
    g.add(stem);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), petal);
    head.position.set(Math.cos(ang) * dist, 0.52, Math.sin(ang) * dist);
    head.castShadow = false;
    g.add(head);
  }
  scene.add(g);
  clickableMeshes.push(g);
  registerZoneLabel(z);
  MONSTER_KINDS.forEach(kind => mineMonsters.push(makeCuteMon(kind)));
  mineMonsters.push(makeCuteMon('boss'));
}

function buildPublicZones() {
  // 1. GRAND OPEN-AIR TAVERN
  {
    const z = PUBLIC_ZONES.tavern;
    const g = new THREE.Group();
    g.position.set(z.x, z.y, z.z);
    g.scale.setScalar(1.45);
    g.userData = { clickType: 'zone', id: z.id };
    const woodTex = makeWoodPlankTexture('#9e6840', '#704526', 4, 3);
    const wood = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.82 });
    const plaster = new THREE.MeshStandardMaterial({ color: 0xf7e6c4, roughness: 0.8 });
    const roofTex = makeACRoofTexture('#c44536');
    const roofM = new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.72 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x5c3a2e, roughness: 0.85 });
    const stone = new THREE.MeshStandardMaterial({ map: makeStoneWallTexture('#9aa5b1', '#717d8a', 3, 2), roughness: 0.9 });

    // Raised wooden deck floor with stone trim
    const stoneBase = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.32, 9.2), stone);
    stoneBase.position.y = 0.16;
    stoneBase.receiveShadow = true;
    g.add(stoneBase);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.2, 8.6), wood);
    deck.position.y = 0.4;
    deck.receiveShadow = true;
    g.add(deck);

    // Low open-air railings on left/right/back edges so interior stays fully visible
    [[-5.8, 0, 8.2, Math.PI / 2], [5.8, 0, 8.2, Math.PI / 2], [0, -4.05, 11.4, 0]].forEach(([rx, rz, len, rot]) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 0.12), dark);
      rail.position.set(rx, 1.15, rz);
      rail.rotation.y = rot;
      g.add(rail);
    });

    // Heavy timber posts with stone pedestals and diagonal braces
    [[-5.3, -3.5], [5.3, -3.5], [-5.3, 3.5], [5.3, 3.5], [0, -3.5]].forEach(([x, zz]) => {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.62), stone);
      ped.position.set(x, 0.65, zz);
      g.add(ped);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.38, 4.2, 0.38), wood);
      post.position.set(x, 2.55, zz);
      post.castShadow = true;
      g.add(post);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.3, 0.3), dark);
    beam.position.set(0, 4.55, -3.5);
    g.add(beam);
    const beam2 = beam.clone();
    beam2.position.z = 3.5;
    g.add(beam2);
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 7.4), dark);
    sideBeam.position.set(-5.3, 4.55, 0);
    g.add(sideBeam);
    const sideBeam2 = sideBeam.clone();
    sideBeam2.position.x = 5.3;
    g.add(sideBeam2);

    // Warm hanging lanterns under roof beams
    [[-3.2, 3.4], [0, 3.4], [3.2, 3.4], [-3.2, -3.4], [3.2, -3.4]].forEach(([lx, lz]) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 5), dark);
      cord.position.set(lx, 4.2, lz);
      g.add(cord);
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffb347, emissiveIntensity: 0.9 })
      );
      orb.position.set(lx, 3.85, lz);
      g.add(orb);
    });

    // Stone hearth fireplace on back-left
    const hearth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.6, 1.3), stone);
    hearth.position.set(-3.6, 1.7, -3.1);
    hearth.castShadow = true;
    g.add(hearth);
    const fireGlow = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 0.85, 8),
      new THREE.MeshStandardMaterial({ color: 0xff7b3a, emissive: 0xffaa33, emissiveIntensity: 1.4 })
    );
    fireGlow.position.set(-3.6, 1.05, -2.55);
    g.add(fireGlow);

    // Bar counter with drink bottles & beer keg
    const counter = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.05, 0.8), plaster);
    counter.position.set(1.2, 1.02, -2.5);
    counter.castShadow = true;
    g.add(counter);
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.14, 0.95), wood);
    counterTop.position.set(1.2, 1.58, -2.5);
    g.add(counterTop);
    const bottleCols = [0x51cf66, 0xff6b6b, 0xffd43b, 0x74c0fc, 0xb197fc, 0xff922b];
    bottleCols.forEach((col, i) => {
      const bt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 0.34, 8),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.2 })
      );
      bt.position.set(-0.6 + i * 0.36, 1.82, -2.65);
      g.add(bt);
    });
    const keg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.62, 10), dark);
    keg.rotation.z = Math.PI / 2;
    keg.position.set(2.8, 1.9, -2.5);
    g.add(keg);

    // Detailed chairs + tables with mugs, food plates & candles
    const addChair = (x, cz, faceX, faceZ) => {
      const chair = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.5), wood);
      seat.position.y = 0.52;
      seat.castShadow = true;
      chair.add(seat);
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.42), new THREE.MeshStandardMaterial({ color: 0xe05a47 }));
      cushion.position.y = 0.58;
      chair.add(cushion);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.58, 0.08), wood);
      back.position.set(0, 0.86, -0.21);
      back.castShadow = true;
      chair.add(back);
      [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.5, 0.07), dark);
        leg.position.set(lx, 0.25, lz);
        chair.add(leg);
      });
      chair.position.set(x, 0.45, cz);
      chair.rotation.y = Math.atan2(faceX - x, faceZ - cz);
      g.add(chair);
    };
    [[-2.5, 0.3], [2.5, 0.3], [0, 1.9], [-2.5, 2.3]].forEach(([tx, tz]) => {
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 14), wood);
      top.position.set(tx, 1.25, tz);
      top.castShadow = true;
      g.add(top);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.78, 8), dark);
      leg.position.set(tx, 0.85, tz);
      g.add(leg);
      // Tableware: mugs, plate & little warm candle
      const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.18, 6),
        new THREE.MeshStandardMaterial({ color: 0xfff3bf, emissive: 0xffb703, emissiveIntensity: 0.8 })
      );
      candle.position.set(tx, 1.4, tz);
      g.add(candle);
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.04, 10), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      plate.position.set(tx + 0.32, 1.33, tz + 0.2);
      g.add(plate);
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.16, 8), new THREE.MeshStandardMaterial({ color: 0xf4a261 }));
      mug.position.set(tx - 0.34, 1.39, tz - 0.18);
      g.add(mug);

      addChair(tx + 1.18, tz, tx, tz);
      addChair(tx - 1.18, tz, tx, tz);
      addChair(tx, tz + 1.18, tx, tz);
      addChair(tx, tz - 1.18, tx, tz);
    });

    // Animated Tavern Owner / Chef (articulated limbs, ladle, serving tray)
    const chef = new THREE.Group();
    const skin = new THREE.MeshStandardMaterial({ color: 0xffe0c2 });
    const cloth = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x3b3a4a });
    const scarf = new THREE.MeshStandardMaterial({ color: 0xe63946 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x4a2f1d });

    const cLeftLeg = new THREE.Group();
    cLeftLeg.position.set(-0.11, 0.45, 0);
    const cLLMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 5, 8), pantsMat);
    cLLMesh.position.y = -0.2;
    cLeftLeg.add(cLLMesh);
    const cLShoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.22), shoeMat);
    cLShoe.position.set(0, -0.39, 0.04);
    cLeftLeg.add(cLShoe);
    chef.add(cLeftLeg);

    const cRightLeg = new THREE.Group();
    cRightLeg.position.set(0.11, 0.45, 0);
    const cRLMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 5, 8), pantsMat);
    cRLMesh.position.y = -0.2;
    cRightLeg.add(cRLMesh);
    const cRShoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.22), shoeMat);
    cRShoe.position.set(0, -0.39, 0.04);
    cRightLeg.add(cRShoe);
    chef.add(cRightLeg);

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.48, 6, 10), cloth);
    body.position.y = 0.84;
    body.castShadow = true;
    chef.add(body);
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.14), new THREE.MeshStandardMaterial({ color: 0xf4a261 }));
    apron.position.set(0, 0.72, 0.21);
    chef.add(apron);
    const neck = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 6, 10), scarf);
    neck.rotation.x = Math.PI / 2;
    neck.position.y = 1.18;
    chef.add(neck);

    const cLeftArm = new THREE.Group();
    cLeftArm.position.set(-0.31, 1.06, 0);
    const cLAMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.3, 5, 8), cloth);
    cLAMesh.position.y = -0.18;
    cLeftArm.add(cLAMesh);
    const cLHand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), skin);
    cLHand.position.y = -0.36;
    cLeftArm.add(cLHand);
    chef.add(cLeftArm);

    const cRightArm = new THREE.Group();
    cRightArm.position.set(0.31, 1.06, 0);
    const cRAMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.3, 5, 8), cloth);
    cRAMesh.position.y = -0.18;
    cRightArm.add(cRAMesh);
    const cRHand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), skin);
    cRHand.position.y = -0.36;
    cRightArm.add(cRHand);
    const ladle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.52, 6), wood);
    ladle.position.set(0.04, -0.32, 0.18);
    ladle.rotation.x = 0.9;
    cRightArm.add(ladle);
    chef.add(cRightArm);

    // Serving tray with warm soup bowl & drink mug (shown when delivering food to bots!)
    const servingTray = new THREE.Group();
    const trayPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.04, 14), dark);
    servingTray.add(trayPlate);
    const soupBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.09, 10), new THREE.MeshStandardMaterial({ color: 0xfff8eb }));
    soupBowl.position.set(-0.08, 0.06, 0);
    servingTray.add(soupBowl);
    const soupTop = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 10), new THREE.MeshStandardMaterial({ color: 0xffa94d }));
    soupTop.position.set(-0.08, 0.1, 0);
    servingTray.add(soupTop);
    const serveMug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.14, 8), new THREE.MeshStandardMaterial({ color: 0xf4d35e }));
    serveMug.position.set(0.12, 0.08, 0.04);
    servingTray.add(serveMug);
    servingTray.position.set(0, 0.95, 0.44);
    servingTray.visible = false;
    chef.add(servingTray);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), skin);
    head.position.y = 1.44;
    chef.add(head);
    [-0.08, 0.08].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), new THREE.MeshBasicMaterial({ color: 0x1e222e }));
      eye.position.set(ex, 1.46, 0.21);
      chef.add(eye);
    });
    [-0.12, 0.12].forEach(cx => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff9aa2 }));
      cheek.position.set(cx, 1.4, 0.2);
      chef.add(cheek);
    });
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.048, 0.05), new THREE.MeshStandardMaterial({ color: 0x4a3228 }));
    stache.position.set(0, 1.38, 0.22);
    chef.add(stache);
    const toque = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.42, 12), cloth);
    toque.position.y = 1.76;
    chef.add(toque);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), cloth);
    puff.scale.y = 0.72;
    puff.position.y = 2.0;
    chef.add(puff);

    chef.position.set(1.2, 0.5, -3.2);
    chef.scale.setScalar(1.24);
    chef.userData = {
      clickType: 'npc',
      id: 'tavern_owner',
      limbs: { leftArm: cLeftArm, rightArm: cRightArm, leftLeg: cLeftLeg, rightLeg: cRightLeg },
      servingTray,
      ladle
    };
    g.add(chef);
    clickableMeshes.push(chef);
    registerNpc({
      id: 'tavern_owner',
      name: 'เชฟบารอน',
      badge: '👨‍🍳 เจ้าของโรงเตี๊ยม',
      role: 'เจ้าของโรงเตี๊ยมใหญ่ & เชฟประจำเกาะ',
      zoneId: 'tavern',
      parentGroup: g,
      mesh: chef,
      floorY: 0.5,
      homeLocal: new THREE.Vector3(1.2, 0.5, -3.2),
      speed: 2.35,
      idleLines: [
        'ซุปเห็ดหอม ๆ เพิ่งเดือดเลยครับ!',
        'เชิญแวะมานั่งพักที่โรงเตี๊ยมได้นะทุกคน!',
        'วันนี้มีน้ำผลไม้คั้นสดกับสตูว์สูตรพิเศษครับ 🍲',
        'ไฟเตาผิงกำลังอุ่นพอดีเลย~'
      ]
    });

    // Open-air slatted pergola roof with ridge beam
    for (let i = -5; i <= 5; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.14, 0.42), roofM);
      slat.position.set(0, 4.9, i * 0.78);
      slat.castShadow = true;
      g.add(slat);
    }

    const chim = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.0, 1.1), stone);
    chim.position.set(-3.6, 5.8, -3.1);
    chim.castShadow = true;
    g.add(chim);

    // Hanging tavern sign on timber post
    const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.8, 8), dark);
    signPost.position.set(5.2, 1.4, 5.1);
    g.add(signPost);
    const signArm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.12), dark);
    signArm.position.set(4.55, 2.65, 5.1);
    g.add(signArm);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.95, 0.12), new THREE.MeshStandardMaterial({ color: 0xf4d35e, roughness: 0.6 }));
    sign.position.set(4.4, 2.05, 5.1);
    g.add(sign);

    // Oak barrels with iron hoops outside
    [[-4.8, 4.6], [-3.8, 4.9], [3.8, 4.6]].forEach(([x, zz]) => {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.85, 12), wood);
      barrel.position.set(x, 0.44, zz);
      barrel.castShadow = true;
      g.add(barrel);
      [0.24, 0.64].forEach(hy => {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.03, 6, 14), new THREE.MeshStandardMaterial({ color: 0x3d405b }));
        hoop.rotation.x = Math.PI / 2;
        hoop.position.set(x, hy, zz);
        g.add(hoop);
      });
    });

    for (let i = 0; i < 5; i++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })
      );
      scene.add(puff);
      smokePuffs.push({ mesh: puff, baseX: z.x - 5.2, baseZ: z.z - 4.5, baseY: 10.6, phase: i * 1.2 });
    }

    makeLantern(z.x - 7.5, 0, z.z + 5.8, 0xffb347);
    makeLantern(z.x + 7.5, 0, z.z + 5.8, 0xffb347);
    scene.add(g);
    clickableMeshes.push(g);
    registerZoneLabel(z);
  }

  // 2. CAFE & BAKERY
  {
    const z = PUBLIC_ZONES.cafe;
    const g = buildACCottage({ w: 4.0, h: 2.3, d: 3.0, wallColor: 0xfff5ec, roofColor: '#ff8fab', doorColor: 0xd4a373 });
    g.position.set(z.x, z.y, z.z);
    g.userData = { clickType: 'zone', id: z.id };

    // Striped pastel awning
    for (let i = 0; i < 6; i++) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.1, 1.35),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xff758f : 0xffffff })
      );
      stripe.position.set(-1.7 + i * 0.68, 1.95, 2.0);
      stripe.rotation.x = 0.35;
      stripe.castShadow = true;
      g.add(stripe);
    }

    // Outdoor glass pastry display case
    const caseBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.72, 0.65), new THREE.MeshStandardMaterial({ color: 0xd4a373 }));
    caseBase.position.set(2.55, 0.36, 1.4);
    caseBase.castShadow = true;
    g.add(caseBase);
    const caseGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 0.52, 0.58),
      new THREE.MeshStandardMaterial({ color: 0xe3fafc, transparent: true, opacity: 0.45, roughness: 0.1 })
    );
    caseGlass.position.set(2.55, 0.96, 1.4);
    g.add(caseGlass);
    [0xffd166, 0xff8fab, 0x8d5a3c].forEach((c, i) => {
      const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.14, 10), new THREE.MeshStandardMaterial({ color: c }));
      cake.position.set(2.18 + i * 0.37, 0.8, 1.4);
      g.add(cake);
    });

    // Chalkboard menu A-frame
    const menu = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.95, 0.08), new THREE.MeshStandardMaterial({ color: 0x2b3a42 }));
    menu.position.set(-2.35, 0.5, 2.8);
    menu.rotation.y = 0.35;
    menu.rotation.x = -0.18;
    menu.castShadow = true;
    g.add(menu);

    // Patio umbrella + bistro table + chairs + coffee cups
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.25, 8), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    pole.position.set(-2.8, 1.12, 1.4);
    g.add(pole);
    const umb = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.58, 12), new THREE.MeshStandardMaterial({ color: 0x72efdd }));
    umb.position.set(-2.8, 2.3, 1.4);
    umb.castShadow = true;
    g.add(umb);
    const bTable = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.08, 12), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    bTable.position.set(-2.8, 0.78, 1.4);
    g.add(bTable);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.12, 8), new THREE.MeshStandardMaterial({ color: 0xffe066 }));
    cup.position.set(-2.65, 0.88, 1.5);
    g.add(cup);
    [-0.95, 0.95].forEach(ox => {
      const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.45, 10), new THREE.MeshStandardMaterial({ color: 0xffb3c6 }));
      ch.position.set(-2.8 + ox, 0.24, 1.4);
      g.add(ch);
    });

    makeLantern(z.x + 2.8, 0, z.z + 2.6, 0xffeaa7);
    scene.add(g);
    clickableMeshes.push(g);
    registerZoneLabel(z);
  }

  // 3. EXTENDED T-SHAPED FISHING PIER JUTTING OUT INTO THE SEA
  {
    const z = PUBLIC_ZONES.fishing;
    const g = new THREE.Group();
    g.position.set(0, 0, PIER_START_Z);
    g.userData = { clickType: 'zone', id: z.id };

    const plankTex = makeWoodPlankTexture('#c89866', '#8f6239', 2, 1);
    const plankMat = new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.86 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x734827, roughness: 0.9 });
    const beamMat = new THREE.MeshStandardMaterial({ color: 0x8d5b34, roughness: 0.88 });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xebd5b8, roughness: 0.95 });

    // Main walkway extending 14.5m out from shore into open sea (local z: 0 -> 14.2)
    for (let i = 0; i < 20; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 0.66), plankMat);
      plank.position.set(0, PIER_Y - 0.11, i * 0.72);
      plank.castShadow = true;
      plank.receiveShadow = true;
      g.add(plank);
    }

    // Longitudinal support stringers under the walkway
    [-1.35, 1.35].forEach(sx => {
      const str = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 14.6), beamMat);
      str.position.set(sx, PIER_Y - 0.34, 7.0);
      g.add(str);
    });

    // Wide T-head fishing deck at the sea end (local z: 13.7 -> 17.3, width 8.4m)
    for (let i = 0; i < 5; i++) {
      const tPlank = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.24, 0.68), plankMat);
      tPlank.position.set(0, PIER_Y - 0.11, 14.0 + i * 0.74);
      tPlank.castShadow = true;
      tPlank.receiveShadow = true;
      g.add(tPlank);
    }
    const tTrim = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.18, 0.22), beamMat);
    tTrim.position.set(0, PIER_Y - 0.04, 17.3);
    g.add(tTrim);

    // Deep wooden pilings going down into the sea bed
    [-1.65, 1.65].forEach(px => {
      [0.4, 3.8, 7.2, 10.6, 13.6].forEach(pz => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 2.75, 10), postMat);
        post.position.set(px, -0.78, pz);
        post.castShadow = true;
        g.add(post);
      });
      // Rope rail along both sides of the bridge
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 13.2, 6), ropeMat);
      rope.rotation.x = Math.PI / 2;
      rope.position.set(px, 0.35, 7.0);
      g.add(rope);
    });
    // T-head corner pilings
    [[-4.1, 13.9], [4.1, 13.9], [-4.1, 17.1], [4.1, 17.1]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 2.9, 10), postMat);
      post.position.set(px, -0.82, pz);
      post.castShadow = true;
      g.add(post);
    });

    // Cute wooden fishing stools along the T-deck edge
    [-2.9, -1.0, 1.0, 2.9].forEach(sx => {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.36, 10), beamMat);
      stool.position.set(sx, PIER_Y + 0.18, 16.05);
      stool.castShadow = true;
      g.add(stool);
    });

    // Fishing gear props: tackle box, fish bucket, spare leaning rod & life buoy
    const tackleBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.42), new THREE.MeshStandardMaterial({ color: 0xe63946 }));
    tackleBox.position.set(-3.4, PIER_Y + 0.18, 14.7);
    tackleBox.castShadow = true;
    g.add(tackleBox);
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.44, 10), new THREE.MeshStandardMaterial({ color: 0x4dabf7 }));
    bucket.position.set(3.45, PIER_Y + 0.22, 15.2);
    bucket.castShadow = true;
    g.add(bucket);
    const spareRod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 2.8, 6), new THREE.MeshStandardMaterial({ color: 0xd4a373 }));
    spareRod.position.set(3.75, PIER_Y + 0.95, 16.6);
    spareRod.rotation.x = 0.72;
    g.add(spareRod);
    const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.1, 8, 16), new THREE.MeshStandardMaterial({ color: 0xff595e }));
    buoy.position.set(1.75, 0.28, 10.6);
    buoy.rotation.y = Math.PI / 2;
    g.add(buoy);

    // Sculpted rowboat moored neatly beside the T-head deck in open water
    const boatGroup = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.65, 0.58, 12),
      new THREE.MeshStandardMaterial({ color: 0xff9f68, roughness: 0.68 })
    );
    hull.scale.set(0.95, 1, 1.9);
    boatGroup.add(hull);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.38), plankMat);
    seat.position.y = 0.18;
    boatGroup.add(seat);
    [-0.75, 0.75].forEach(ox => {
      const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6), plankMat);
      oar.position.set(ox, 0.26, 0.1);
      oar.rotation.z = ox > 0 ? -0.9 : 0.9;
      boatGroup.add(oar);
    });
    boatGroup.position.set(5.45, -1.04, 15.2);
    boatGroup.rotation.y = 0.22;
    g.add(boatGroup);

    // Warm pier lanterns at entrance and T-head corners
    makeLantern(1.75, PIER_Y, PIER_START_Z + 0.5, 0xffd166);
    makeLantern(-1.75, PIER_Y, PIER_START_Z + 0.5, 0xffd166);
    makeLantern(-3.95, PIER_Y, PIER_START_Z + 14.0, 0xffd166);
    makeLantern(3.95, PIER_Y, PIER_START_Z + 14.0, 0xffd166);

    scene.add(g);
    clickableMeshes.push(g);
    registerZoneLabel(z);
  }

  // 4. FIREFLY FOREST & CAMPFIRE
  {
    const z = PUBLIC_ZONES.forest;
    const g = new THREE.Group();
    g.position.set(z.x, z.y, z.z);
    g.userData = { clickType: 'zone', id: z.id };

    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const st = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.24 + (i % 2) * 0.06, 0),
        new THREE.MeshStandardMaterial({ color: i % 2 ? 0x9aa5b1 : 0xb2bec3, roughness: 0.92 })
      );
      st.scale.y = 0.65;
      st.position.set(Math.cos(a) * 1.0, 0.14, Math.sin(a) * 1.0);
      g.add(st);
    }

    // Crossed firewood logs + tripod + hanging soup pot
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.9 });
    [0, 1.05, 2.1].forEach(rot => {
      const fLog = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.4, 7), woodMat);
      fLog.rotation.z = Math.PI / 2;
      fLog.rotation.y = rot;
      fLog.position.y = 0.14;
      g.add(fLog);
    });
    for (let p = 0; p < 3; p++) {
      const a = (p / 3) * Math.PI * 2;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 2.3, 6), woodMat);
      pole.position.set(Math.cos(a) * 0.55, 1.02, Math.sin(a) * 0.55);
      pole.rotation.z = Math.cos(a) * 0.45;
      pole.rotation.x = -Math.sin(a) * 0.45;
      g.add(pole);
    }
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), new THREE.MeshStandardMaterial({ color: 0x343a40, roughness: 0.4, metalness: 0.5 }));
    pot.scale.y = 0.78;
    pot.position.y = 1.15;
    g.add(pot);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 0.95, 8),
      new THREE.MeshStandardMaterial({ color: 0xff7b3a, emissive: 0xffaa33, emissiveIntensity: 1.25 })
    );
    flame.position.y = 0.52;
    g.add(flame);

    campfireLight = new THREE.PointLight(0xff9f43, 1.8, 12, 1.6);
    campfireLight.position.set(0, 1.2, 0);
    g.add(campfireLight);

    [-2.2, 2.2].forEach(lx => {
      const log = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 1.95, 10),
        new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.88 })
      );
      log.rotation.x = Math.PI / 2;
      log.position.set(lx, 0.28, 0);
      log.castShadow = true;
      g.add(log);
    });

    const treeTypes = ['pine', 'sakura', 'fruit', 'round', 'palm', 'willow'];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const rad = 3.6 + (i % 3) * 2.1;
      const t = makeACTree(treeTypes[i % treeTypes.length], 0.95 + (i % 4) * 0.12);
      t.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad);
      g.add(t);
    }

    const ffGeo = new THREE.BufferGeometry();
    const ffCount = 80;
    const ffPos = new Float32Array(ffCount * 3);
    for (let i = 0; i < ffCount; i++) {
      ffPos[i * 3] = z.x + (Math.random() - 0.5) * 22;
      ffPos[i * 3 + 1] = 0.7 + Math.random() * 3.4;
      ffPos[i * 3 + 2] = z.z + (Math.random() - 0.5) * 22;
    }
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    const ffMat = new THREE.PointsMaterial({
      color: 0xe8ff8a,
      map: makeFireflySprite(),
      size: 0.62,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });
    firefliesPoints = new THREE.Points(ffGeo, ffMat);
    firefliesPoints.userData.base = ffPos.slice();
    firefliesPoints.visible = false;
    scene.add(firefliesPoints);

    scene.add(g);
    clickableMeshes.push(g);
    registerZoneLabel(z);
  }

  // 5. ONSEN / HOT SPRING
  {
    const z = PUBLIC_ZONES.onsen;
    const g = new THREE.Group();
    g.position.set(z.x, z.y, z.z);
    g.userData = { clickType: 'zone', id: z.id };

    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.6, 0.24, 24),
      new THREE.MeshStandardMaterial({ color: 0x72efdd, emissive: 0x48bfe3, emissiveIntensity: 0.24, roughness: 0.12 })
    );
    water.position.y = 0.14;
    g.add(water);

    // Layered natural hot-spring boulders
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.55 + (i % 3) * 0.12, 0),
        new THREE.MeshStandardMaterial({ color: i % 2 ? 0x8d99ae : 0xa5b1c2, roughness: 0.9 })
      );
      rock.scale.set(1.1, 0.65, 0.95);
      rock.position.set(Math.cos(a) * 2.7, 0.28, Math.sin(a) * 2.7);
      rock.castShadow = true;
      g.add(rock);
    }

    // Bamboo privacy fence + bamboo water spout (shishi-odoshi)
    const bamMat = new THREE.MeshStandardMaterial({ color: 0x8ac926, roughness: 0.72 });
    for (let i = -4; i <= 4; i++) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 2.2, 8), bamMat);
      b.position.set(i * 0.44, 1.1, -3.15);
      b.castShadow = true;
      g.add(b);
    }
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.4, 8), bamMat);
    spout.position.set(0, 1.05, -2.5);
    spout.rotation.x = 1.25;
    g.add(spout);
    const stream = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.08, 0.85, 8),
      new THREE.MeshStandardMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.75 })
    );
    stream.position.set(0, 0.52, -1.9);
    g.add(stream);

    // Wooden bath tub bucket + folded towel + cute rubber duck floating
    const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.24, 12), new THREE.MeshStandardMaterial({ color: 0xd4a373 }));
    tub.position.set(2.3, 0.56, 1.5);
    g.add(tub);
    const towel = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.09, 0.28), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    towel.position.set(-2.3, 0.52, 1.6);
    g.add(towel);
    const ducky = makeCritter('duck');
    ducky.scale.setScalar(0.95);
    ducky.position.set(0.6, 0.18, 0.5);
    g.add(ducky);

    // Japanese stone lantern (Toro)
    const toroMat = new THREE.MeshStandardMaterial({ color: 0xadb5bd, roughness: 0.9 });
    const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 0.9, 6), toroMat);
    tBase.position.set(-2.7, 0.45, -2.2);
    g.add(tBase);
    const tBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), new THREE.MeshStandardMaterial({ color: 0xfff3bf, emissive: 0xffb347, emissiveIntensity: 0.8 }));
    tBox.position.set(-2.7, 1.1, -2.2);
    g.add(tBox);
    const tCap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.32, 6), toroMat);
    tCap.position.set(-2.7, 1.48, -2.2);
    g.add(tCap);

    for (let i = 0; i < 5; i++) {
      const st = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })
      );
      st.position.set(z.x + (i - 2) * 0.6, 0.6 + i * 0.4, z.z);
      scene.add(st);
      steamPuffs.push({ mesh: st, baseX: z.x + (i - 2) * 0.65, baseZ: z.z + ((i % 2) - 0.5) * 0.8, phase: i * 1.1 });
    }

    makeLantern(z.x + 2.7, 0, z.z - 2.3, 0xff758f);
    scene.add(g);
    clickableMeshes.push(g);
    registerZoneLabel(z);
  }

  // 6. OUTDOOR CINEMA
  {
    const z = PUBLIC_ZONES.cinema;
    const g = new THREE.Group();
    g.position.set(z.x, z.y, z.z);
    g.rotation.y = -0.6;
    g.userData = { clickType: 'zone', id: z.id };

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.85 });
    [-2.4, 2.4].forEach(px => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 3.9, 8), frameMat);
      p.position.set(px, 1.95, -1.6);
      p.castShadow = true;
      g.add(p);
    });
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.25, 0.25), frameMat);
    topBar.position.set(0, 3.75, -1.6);
    g.add(topBar);

    // Red velvet side curtains
    const curtainMat = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.8 });
    [-2.05, 2.05].forEach(cx => {
      const cur = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.55, 0.24), curtainMat);
      cur.position.set(cx, 2.35, -1.55);
      g.add(cur);
    });

    cinemaScreenMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x8ecae6,
      emissiveIntensity: 0.45,
      roughness: 0.35
    });
    const screen = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.3, 0.16), cinemaScreenMat);
    screen.position.set(0, 2.35, -1.6);
    screen.castShadow = true;
    g.add(screen);

    // Vintage film projector on tripod + light cone
    const projStand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.18, 1.2, 6), new THREE.MeshStandardMaterial({ color: 0x343a40 }));
    projStand.position.set(0, 0.6, 3.2);
    g.add(projStand);
    const projBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.55), new THREE.MeshStandardMaterial({ color: 0x495057 }));
    projBox.position.set(0, 1.32, 3.2);
    g.add(projBox);
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(1.1, 4.4, 10, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfff3bf, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
    );
    beam.rotation.x = Math.PI / 2;
    beam.position.set(0, 1.8, 0.8);
    g.add(beam);

    // Popcorn cart on the side
    const cart = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.7), new THREE.MeshStandardMaterial({ color: 0xe63946 }));
    cart.position.set(-2.9, 0.55, 1.2);
    cart.castShadow = true;
    g.add(cart);
    const cartGlass = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.65, 0.6), new THREE.MeshStandardMaterial({ color: 0xfff9db, transparent: true, opacity: 0.55 }));
    cartGlass.position.set(-2.9, 1.25, 1.2);
    g.add(cartGlass);
    const cartRoof = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.35, 4), new THREE.MeshStandardMaterial({ color: 0xffd166 }));
    cartRoof.rotation.y = Math.PI / 4;
    cartRoof.position.set(-2.9, 1.75, 1.2);
    g.add(cartRoof);

    // Cozy pastel lounge seats with backrests
    const cushionCols = [0xff8fab, 0xffd166, 0x72efdd];
    [-1.5, 0, 1.5].forEach((sx, idx) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.32, 0.85), new THREE.MeshStandardMaterial({ color: cushionCols[idx], roughness: 0.8 }));
      seat.position.set(sx, 0.2, 1.3);
      seat.castShadow = true;
      g.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.58, 0.2), new THREE.MeshStandardMaterial({ color: cushionCols[idx], roughness: 0.8 }));
      back.position.set(sx, 0.52, 1.66);
      back.rotation.x = 0.2;
      g.add(back);
    });

    scene.add(g);
    clickableMeshes.push(g);
    registerZoneLabel(z);
  }

  // 7. ARCADE BOOTH
  {
    const z = PUBLIC_ZONES.arcade;
    const g = new THREE.Group();
    g.position.set(z.x, z.y, z.z);
    g.rotation.y = -0.5;
    g.userData = { clickType: 'zone', id: z.id };

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.24, 3.6),
      new THREE.MeshStandardMaterial({ color: 0xf4e3c1, roughness: 0.85 })
    );
    floor.position.y = 0.12;
    floor.receiveShadow = true;
    g.add(floor);

    [[-2.2, -1.5], [2.2, -1.5], [-2.2, 1.5], [2.2, 1.5]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.75, 8), new THREE.MeshStandardMaterial({ color: 0x3a3f58 }));
      post.position.set(px, 1.5, pz);
      g.add(post);
    });

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.36, 3.8),
      new THREE.MeshStandardMaterial({ color: 0x9b5de5, emissive: 0x5f27cd, emissiveIntensity: 0.28 })
    );
    roof.position.y = 2.95;
    roof.castShadow = true;
    g.add(roof);

    // Neon trim strip along roof front
    const neonTrim = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.12, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00f5d4, emissiveIntensity: 1.1 })
    );
    neonTrim.position.set(0, 2.95, 1.92);
    g.add(neonTrim);

    // Detailed arcade cabinets with angled screens, joysticks & stools
    const cabColors = [0xff758f, 0x00f5d4, 0xfee440];
    cabColors.forEach((col, i) => {
      const cx = -1.35 + i * 1.15;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.85, 0.85), new THREE.MeshStandardMaterial({ color: 0x2d324a }));
      cab.position.set(cx, 1.12, -0.55);
      cab.castShadow = true;
      g.add(cab);

      const marquee = new THREE.Mesh(
        new THREE.BoxGeometry(0.78, 0.24, 0.12),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9 })
      );
      marquee.position.set(cx, 1.9, -0.1);
      g.add(marquee);

      const scr = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.56, 0.08),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.85 })
      );
      scr.position.set(cx, 1.38, -0.11);
      scr.rotation.x = -0.18;
      g.add(scr);

      // Control deck + joystick
      const deck = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 0.35), new THREE.MeshStandardMaterial({ color: 0x4a4e69 }));
      deck.position.set(cx, 1.0, 0.02);
      g.add(deck);
      const stick = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), new THREE.MeshStandardMaterial({ color: 0xff595e }));
      stick.position.set(cx - 0.18, 1.12, 0.04);
      g.add(stick);

      // Arcade stool
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.52, 10), new THREE.MeshStandardMaterial({ color: col }));
      stool.position.set(cx, 0.45, 0.82);
      g.add(stool);
    });

    // Claw machine on right side
    const clawBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.85), new THREE.MeshStandardMaterial({ color: 0xff8fab }));
    clawBase.position.set(1.85, 0.62, -0.55);
    g.add(clawBase);
    const clawGlass = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, 0.8), new THREE.MeshStandardMaterial({ color: 0xe3fafc, transparent: true, opacity: 0.45 }));
    clawGlass.position.set(1.85, 1.54, -0.55);
    g.add(clawGlass);

    makeLantern(z.x - 2.6, 0, z.z + 1.8, 0x72efdd);
    scene.add(g);
    clickableMeshes.push(g);
    registerZoneLabel(z);
  }

  // 8. DETAILED LIGHTHOUSE & STARGAZING HILL
  {
    const z = PUBLIC_ZONES.lighthouse;
    const g = new THREE.Group();
    g.position.set(z.x, LIGHTHOUSE_TOP_Y, z.z);
    g.userData = { clickType: 'zone', id: z.id };

    // Octagonal stone plinth foundation
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.05, 2.35, 1.0, 8),
      new THREE.MeshStandardMaterial({ map: makeStoneWallTexture('#adb5bd', '#7f8c8d', 4, 1), roughness: 0.9 })
    );
    plinth.position.y = 0.5;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);

    // Arched lighthouse entrance door facing south (toward stairs)
    const lhDoor = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.25, 0.25), new THREE.MeshStandardMaterial({ color: 0x6b3e26 }));
    lhDoor.position.set(0, 1.1, 1.72);
    g.add(lhDoor);

    // Striped tower segments + round porthole windows
    const portholeMat = new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffb347, emissiveIntensity: 0.4 });
    windowMats.push(portholeMat);
    for (let i = 0; i < 8; i++) {
      const rTop = 1.48 - i * 0.068;
      const rBot = 1.62 - i * 0.068;
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(rTop, rBot, 1.5, 20),
        new THREE.MeshStandardMaterial({ color: i % 2 ? 0xe63946 : 0xfffaf0, roughness: 0.62 })
      );
      seg.position.y = 1.55 + i * 1.5;
      seg.castShadow = true;
      g.add(seg);

      if (i === 1 || i === 3 || i === 5) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 12), new THREE.MeshStandardMaterial({ color: 0x343a40 }));
        ring.position.set(0, 1.55 + i * 1.5, rBot - 0.02);
        g.add(ring);
        const glass = new THREE.Mesh(new THREE.CircleGeometry(0.2, 10), portholeMat);
        glass.position.set(0, 1.55 + i * 1.5, rBot);
        g.add(glass);
      }
    }

    // Observation balcony deck + iron railing at top of tower
    const deckY = 12.85;
    const balcony = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 1.45, 0.3, 20),
      new THREE.MeshStandardMaterial({ color: 0x343a40, roughness: 0.5 })
    );
    balcony.position.y = deckY;
    balcony.castShadow = true;
    g.add(balcony);

    const railRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.58, 0.045, 6, 24),
      new THREE.MeshStandardMaterial({ color: 0x212529 })
    );
    railRing.rotation.x = Math.PI / 2;
    railRing.position.y = deckY + 0.65;
    g.add(railRing);
    for (let r = 0; r < 12; r++) {
      const a = (r / 12) * Math.PI * 2;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 5), new THREE.MeshStandardMaterial({ color: 0x212529 }));
      bar.position.set(Math.cos(a) * 1.58, deckY + 0.34, Math.sin(a) * 1.58);
      g.add(bar);
    }

    // Glass lantern room with glowing golden lens core
    const lampGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 1.35, 16),
      new THREE.MeshStandardMaterial({ color: 0xe3fafc, transparent: true, opacity: 0.45, roughness: 0.1 })
    );
    lampGlass.position.y = deckY + 0.82;
    g.add(lampGlass);

    const lensCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff7d6, emissive: 0xffd166, emissiveIntensity: 1.4 })
    );
    lensCore.position.y = deckY + 0.85;
    g.add(lensCore);

    // Red dome roof + lightning spire
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(1.22, 1.15, 16),
      new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.55 })
    );
    cap.position.y = deckY + 2.05;
    g.add(cap);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.9, 6), new THREE.MeshStandardMaterial({ color: 0xffd166 }));
    spire.position.y = deckY + 2.95;
    g.add(spire);

    const beamGroup = new THREE.Group();
    beamGroup.position.y = deckY + 0.85;
    const beamCone = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 17, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
    );
    beamCone.rotation.z = Math.PI / 2;
    beamCone.position.x = 8.5;
    beamGroup.add(beamCone);
    g.add(beamGroup);
    lighthouseBeam = beamGroup;

    // Stargazing brass telescope on tripod
    const scopeGroup = new THREE.Group();
    for (let l = 0; l < 3; l++) {
      const a = (l / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.3, 6), new THREE.MeshStandardMaterial({ color: 0x6b3e26 }));
      leg.position.set(Math.cos(a) * 0.24, 0.58, Math.sin(a) * 0.24);
      leg.rotation.z = Math.cos(a) * 0.32;
      leg.rotation.x = -Math.sin(a) * 0.32;
      scopeGroup.add(leg);
    }
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 1.25, 10), new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.5, roughness: 0.3 }));
    tube.position.set(0, 1.35, 0);
    tube.rotation.x = -0.65;
    scopeGroup.add(tube);
    scopeGroup.position.set(-4.2, 0, 3.2);
    g.add(scopeGroup);

    // Park bench with backrest on stargazing hill
    const bMat = new THREE.MeshStandardMaterial({ color: 0xbc8a5f, roughness: 0.8 });
    const bench = new THREE.Group();
    const bSeat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.65), bMat);
    bSeat.position.y = 0.52;
    bSeat.castShadow = true;
    bench.add(bSeat);
    const bBack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.58, 0.12), bMat);
    bBack.position.set(0, 0.88, -0.26);
    bBack.rotation.x = -0.15;
    bBack.castShadow = true;
    bench.add(bBack);
    [-0.85, 0.85].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 0.58), new THREE.MeshStandardMaterial({ color: 0x495057 }));
      leg.position.set(lx, 0.26, 0);
      bench.add(leg);
    });
    bench.position.set(4.0, 0, 2.8);
    bench.rotation.y = -0.55;
    g.add(bench);

    scene.add(g);
    clickableMeshes.push(g);
    registerZoneLabel(z);
  }

  // 9. VEGETABLE GARDEN & FRUIT ORCHARD
  {
    const z = PUBLIC_ZONES.farm;
    const g = new THREE.Group();
    g.position.set(z.x, z.y, z.z);
    g.userData = { clickType: 'zone', id: z.id };

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.88 });
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.9 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x6f4518, roughness: 0.95 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x40c057, roughness: 0.78 });

    // Low rustic wooden fence enclosing the garden (open on front-right facing plaza)
    const addFenceSeg = (x1, z1, x2, z2) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const rail1 = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.07), woodMat);
      rail1.position.set((x1 + x2) / 2, 0.62, (z1 + z2) / 2);
      rail1.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
      g.add(rail1);
      const rail2 = rail1.clone();
      rail2.position.y = 0.34;
      g.add(rail2);
      [0, 0.5, 1].forEach(t => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.85, 6), darkWood);
        p.position.set(x1 + (x2 - x1) * t, 0.42, z1 + (z2 - z1) * t);
        p.castShadow = true;
        g.add(p);
      });
    };
    addFenceSeg(-4.3, -3.5, 4.3, -3.5);
    addFenceSeg(-4.3, -3.5, -4.3, 3.5);
    addFenceSeg(-4.3, 3.5, 1.5, 3.5);
    addFenceSeg(4.3, -3.5, 4.3, 1.0);

    // 3 Raised tilled garden beds
    const bedConfigs = [
      { bx: -2.2, bz: -1.6, crop: 'carrot' },
      { bx: -2.2, bz:  1.4, crop: 'cabbage' },
      { bx:  1.3, bz: -1.6, crop: 'pumpkin' }
    ];
    bedConfigs.forEach(({ bx, bz, crop }) => {
      const border = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.24, 2.2), woodMat);
      border.position.set(bx, 0.12, bz);
      border.receiveShadow = true;
      g.add(border);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.28, 1.95), soilMat);
      soil.position.set(bx, 0.15, bz);
      soil.receiveShadow = true;
      g.add(soil);

      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          const cx = bx - 0.95 + c * 0.64;
          const cz = bz - 0.45 + r * 0.9;
          if (crop === 'carrot') {
            const top = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), new THREE.MeshStandardMaterial({ color: 0xff7b29 }));
            top.rotation.x = Math.PI;
            top.position.set(cx, 0.31, cz);
            g.add(top);
            for (let f = 0; f < 3; f++) {
              const frond = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 5), leafMat);
              frond.position.set(cx + (f - 1) * 0.05, 0.52, cz);
              frond.rotation.z = (f - 1) * 0.35;
              g.add(frond);
            }
          } else if (crop === 'cabbage') {
            const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshStandardMaterial({ color: 0x8ce99a }));
            head.scale.y = 0.8;
            head.position.set(cx, 0.42, cz);
            head.castShadow = true;
            g.add(head);
            const outer = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 5, 8), leafMat);
            outer.rotation.x = Math.PI / 2;
            outer.position.set(cx, 0.36, cz);
            g.add(outer);
          } else {
            // Pumpkins & tomato stakes
            if (r === 0) {
              const pump = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf76707, roughness: 0.65 }));
              pump.scale.set(1.15, 0.82, 1.15);
              pump.position.set(cx, 0.46, cz);
              pump.castShadow = true;
              g.add(pump);
              const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.14, 5), darkWood);
              stem.position.set(cx, 0.68, cz);
              g.add(stem);
            } else {
              const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.85, 5), woodMat);
              stake.position.set(cx, 0.65, cz);
              g.add(stake);
              const bush = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 6), leafMat);
              bush.position.set(cx, 0.65, cz);
              g.add(bush);
              const tom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), new THREE.MeshStandardMaterial({ color: 0xe03131 }));
              tom.position.set(cx + 0.12, 0.62, cz + 0.1);
              g.add(tom);
            }
          }
        }
      }
    });

    // Mini fruit orchard trees (orange & apple trees) on the side of the farm
    [[-5.5, -1.8], [-5.5, 1.8], [3.4, -4.6]].forEach(([tx, tz], idx) => {
      const fTree = makeACTree('fruit', 0.86);
      if (idx === 1) {
        // Make middle orchard tree an orange tree
        fTree.traverse(ch => {
          if (ch.isMesh && ch.material && ch.material.color && ch.material.color.getHex() === 0xff595e) {
            ch.material = ch.material.clone();
            ch.material.color.setHex(0xff922b);
          }
        });
      }
      fTree.position.set(tx, 0, tz);
      g.add(fTree);
    });

    // Cute Scarecrow with straw hat watching over the crops
    const sc = new THREE.Group();
    const scPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.85, 6), darkWood);
    scPole.position.y = 0.92;
    sc.add(scPole);
    const scArm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.35, 6), darkWood);
    scArm.rotation.z = Math.PI / 2;
    scArm.position.y = 1.32;
    sc.add(scArm);
    const scShirt = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 8), new THREE.MeshStandardMaterial({ color: 0x4dabf7 }));
    scShirt.position.y = 1.15;
    sc.add(scShirt);
    const scHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf4d35e }));
    scHead.position.y = 1.68;
    sc.add(scHead);
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 12), new THREE.MeshStandardMaterial({ color: 0xe9c46a }));
    hatBrim.position.y = 1.86;
    sc.add(hatBrim);
    const hatTop = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 10), new THREE.MeshStandardMaterial({ color: 0xe9c46a }));
    hatTop.position.y = 2.04;
    sc.add(hatTop);
    sc.position.set(-0.4, 0, -0.1);
    g.add(sc);

    // Harvest wooden wheelbarrow + stacked veggie crate + watering can
    const wb = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.38, 0.62), woodMat);
    wb.position.set(2.3, 0.42, 1.45);
    wb.castShadow = true;
    g.add(wb);
    const wbWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 10), darkWood);
    wbWheel.rotation.x = Math.PI / 2;
    wbWheel.position.set(2.85, 0.22, 1.45);
    g.add(wbWheel);
    [0xff7b29, 0x8ce99a, 0xff595e].forEach((col, i) => {
      const veg = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), new THREE.MeshStandardMaterial({ color: col }));
      veg.position.set(2.05 + i * 0.24, 0.65, 1.45);
      g.add(veg);
    });

    makeLantern(z.x + 3.6, 0, z.z + 2.8, 0xffe066);
    scene.add(g);
    clickableMeshes.push(g);
    registerZoneLabel(z);
  }

  // 10. VILLAGE FARMERS MARKET & PRODUCE SHOP
  {
    const z = PUBLIC_ZONES.market;
    const g = new THREE.Group();
    g.position.set(z.x, z.y, z.z);
    g.rotation.y = -0.35;
    g.userData = { clickType: 'zone', id: z.id };

    const woodTex = makeWoodPlankTexture('#b6804f', '#82552e', 3, 2);
    const wood = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.84 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.88 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.82 });

    // Wooden shop platform
    const floor = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 4.4), wood);
    floor.position.y = 0.14;
    floor.receiveShadow = true;
    g.add(floor);

    // Timber stall posts
    [[-2.8, -1.8], [2.8, -1.8], [-2.8, 1.8], [2.8, 1.8]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.2, 0.24), dark);
      post.position.set(px, 1.72, pz);
      post.castShadow = true;
      g.add(post);
    });

    // Back wall with shelves of jars & produce baskets
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.75, 0.22), cream);
    backWall.position.set(0, 1.62, -1.8);
    backWall.castShadow = true;
    g.add(backWall);

    // Striped green-and-cream market awning roof
    for (let i = 0; i < 8; i++) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.82, 0.14, 4.9),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x2b9348 : 0xfff8eb, roughness: 0.72 })
      );
      stripe.position.set(-2.87 + i * 0.82, 3.4, 0.15);
      stripe.rotation.x = 0.16;
      stripe.castShadow = true;
      g.add(stripe);
    }

    // Wooden market sign board on roof front
    const sign = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 0.14), new THREE.MeshStandardMaterial({ color: 0xf4d35e, roughness: 0.6 }));
    sign.position.set(0, 3.85, 1.75);
    g.add(sign);

    // Main sales counter + brass scale + cash register
    const counter = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.0, 0.85), wood);
    counter.position.set(0, 0.78, 0.45);
    counter.castShadow = true;
    g.add(counter);
    const register = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.45), new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.4, roughness: 0.35 }));
    register.position.set(1.55, 1.48, 0.45);
    g.add(register);
    // Brass hanging scale
    const scalePost = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.55, 6), new THREE.MeshStandardMaterial({ color: 0xf4a261, metalness: 0.5 }));
    scalePost.position.set(-1.3, 1.54, 0.45);
    g.add(scalePost);
    const scaleBar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.04), new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.5 }));
    scaleBar.position.set(-1.3, 1.76, 0.45);
    g.add(scaleBar);

    // Animated Market Shopkeeper (articulated limbs, green apron, straw hat, produce basket)
    const keeper = new THREE.Group();
    const kSkin = new THREE.MeshStandardMaterial({ color: 0xffe0c2 });
    const kShirt = new THREE.MeshStandardMaterial({ color: 0xfff3d6 });
    const kApronMat = new THREE.MeshStandardMaterial({ color: 0x2b9348 });
    const kPants = new THREE.MeshStandardMaterial({ color: 0x6b4f3a });
    const kShoe = new THREE.MeshStandardMaterial({ color: 0x4a2f1d });

    const kLeftLeg = new THREE.Group();
    kLeftLeg.position.set(-0.1, 0.44, 0);
    const kLL = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.22, 5, 8), kPants);
    kLL.position.y = -0.19;
    kLeftLeg.add(kLL);
    const kLS = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.2), kShoe);
    kLS.position.set(0, -0.37, 0.04);
    kLeftLeg.add(kLS);
    keeper.add(kLeftLeg);

    const kRightLeg = new THREE.Group();
    kRightLeg.position.set(0.1, 0.44, 0);
    const kRL = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.22, 5, 8), kPants);
    kRL.position.y = -0.19;
    kRightLeg.add(kRL);
    const kRS = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.2), kShoe);
    kRS.position.set(0, -0.37, 0.04);
    kRightLeg.add(kRS);
    keeper.add(kRightLeg);

    const kBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.46, 6, 10), kShirt);
    kBody.position.y = 0.82;
    kBody.castShadow = true;
    keeper.add(kBody);
    const kApron = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.14), kApronMat);
    kApron.position.set(0, 0.72, 0.19);
    keeper.add(kApron);

    const kLeftArm = new THREE.Group();
    kLeftArm.position.set(-0.29, 1.03, 0);
    const kLA = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.28, 5, 8), kShirt);
    kLA.position.y = -0.17;
    kLeftArm.add(kLA);
    const kLH = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), kSkin);
    kLH.position.y = -0.34;
    kLeftArm.add(kLH);
    keeper.add(kLeftArm);

    const kRightArm = new THREE.Group();
    kRightArm.position.set(0.29, 1.03, 0);
    const kRA = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.28, 5, 8), kShirt);
    kRA.position.y = -0.17;
    kRightArm.add(kRA);
    const kRH = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), kSkin);
    kRH.position.y = -0.34;
    kRightArm.add(kRH);
    keeper.add(kRightArm);

    // Wicker produce basket shown when restocking front displays
    const produceBasket = new THREE.Group();
    const bBox = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.22, 10), new THREE.MeshStandardMaterial({ color: 0xc8965a }));
    produceBasket.add(bBox);
    [[-0.07, 0xff7b29], [0.07, 0x8ce99a], [0, 0xff595e]].forEach(([bx, col], idx) => {
      const veg = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), new THREE.MeshStandardMaterial({ color: col }));
      veg.position.set(bx, 0.13, idx === 2 ? 0.06 : -0.04);
      produceBasket.add(veg);
    });
    produceBasket.position.set(0, 0.88, 0.38);
    produceBasket.visible = false;
    keeper.add(produceBasket);

    const kHead = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), kSkin);
    kHead.position.y = 1.42;
    keeper.add(kHead);
    [-0.075, 0.075].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), new THREE.MeshBasicMaterial({ color: 0x1e222e }));
      eye.position.set(ex, 1.44, 0.2);
      keeper.add(eye);
    });
    [-0.11, 0.11].forEach(cx => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff9aa2 }));
      cheek.position.set(cx, 1.38, 0.19);
      keeper.add(cheek);
    });
    const kHatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 12), new THREE.MeshStandardMaterial({ color: 0xf4d35e }));
    kHatBrim.position.y = 1.62;
    keeper.add(kHatBrim);
    const kHatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.255, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0xe63946 }));
    kHatBand.position.y = 1.66;
    keeper.add(kHatBand);
    const kHatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.21, 12), new THREE.MeshStandardMaterial({ color: 0xe9c46a }));
    kHatTop.position.y = 1.76;
    keeper.add(kHatTop);

    keeper.position.set(0, 0.28, -0.55);
    keeper.scale.setScalar(1.22);
    keeper.userData = {
      clickType: 'npc',
      id: 'market_keeper',
      limbs: { leftArm: kLeftArm, rightArm: kRightArm, leftLeg: kLeftLeg, rightLeg: kRightLeg },
      produceBasket
    };
    g.add(keeper);
    clickableMeshes.push(keeper);
    registerNpc({
      id: 'market_keeper',
      name: 'ลุงตุ่น',
      badge: '🧑‍🌾 พ่อค้าขายผัก',
      role: 'พ่อค้าตลาด & รับซื้อผลผลิตประจำหมู่บ้าน',
      zoneId: 'market',
      parentGroup: g,
      mesh: keeper,
      floorY: 0.28,
      homeLocal: new THREE.Vector3(0, 0.28, -0.55),
      speed: 2.25,
      idleLines: [
        'ผักสด ผลไม้หวาน ปลาสด ๆ จ้า รับซื้อราคาดี!',
        'ใครตกปลาหรือเก็บผักมา แวะเอามาขายให้ลุงได้เลย!',
        'จัดแผงแครอทกับแอปเปิ้ลให้สวย ๆ หน่อย 🥕🍎',
        'วันนี้ตลาดคึกคัก เหรียญเข้าคลังหมู่บ้านเพียบ!'
      ]
    });

    // Front display crates bursting with veggies, fruits & fresh fish on ice!
    const displayCrates = [
      { cx: -2.0, col: 0xff7b29, label: 'carrots' },
      { cx: -0.7, col: 0x8ce99a, label: 'cabbages' },
      { cx:  0.7, col: 0xff595e, label: 'apples' },
      { cx:  2.0, col: 0x74c0fc, label: 'fish_ice' }
    ];
    displayCrates.forEach(({ cx, col, label }) => {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.55, 0.78), dark);
      crate.position.set(cx, 0.54, 1.65);
      crate.rotation.x = 0.2;
      crate.castShadow = true;
      g.add(crate);
      if (label === 'fish_ice') {
        const ice = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.65), new THREE.MeshStandardMaterial({ color: 0xd0ebff, roughness: 0.2 }));
        ice.position.set(cx, 0.82, 1.66);
        ice.rotation.x = 0.2;
        g.add(ice);
        [-0.22, 0.2].forEach(fx => {
          const f = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), new THREE.MeshStandardMaterial({ color: fx < 0 ? 0xff922b : 0x339af0 }));
          f.scale.set(0.6, 0.6, 1.7);
          f.position.set(cx + fx, 0.92, 1.68);
          g.add(f);
        });
      } else {
        for (let i = 0; i < 4; i++) {
          const item = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 6), new THREE.MeshStandardMaterial({ color: col }));
          item.position.set(cx + (i % 2 ? 0.2 : -0.2), 0.88, 1.52 + Math.floor(i / 2) * 0.26);
          g.add(item);
        }
      }
    });

    makeLantern(z.x - 3.3, 0, z.z + 2.4, 0xffd166);
    makeLantern(z.x + 3.3, 0, z.z + 2.4, 0xffd166);
    scene.add(g);
    clickableMeshes.push(g);
    registerZoneLabel(z);
  }

  buildMineZone();
  buildDenZone();
}

function buildPathLights() {
  const spots = [];
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    spots.push([
      -12 + t * 24,
      3.05 + Math.sin(t * Math.PI) * 0.42,
      15.2 + Math.sin(t * Math.PI) * 1.15
    ]);
  }
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x4a3428 });
  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  for (let i = 0; i < spots.length - 1; i += 1) {
    const a = spots[i];
    const b = spots[i + 1];
    dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const len = dir.length();
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, len, 4), wireMat);
    wire.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    wire.quaternion.setFromUnitVectors(up, dir.normalize());
    wire.castShadow = false;
    wire.receiveShadow = false;
    scene.add(wire);
  }
  const colors = [0xfff1c1, 0xffc1d4, 0xc8f7d4, 0xffe08a];
  spots.forEach((p, i) => {
    const mat = new THREE.MeshBasicMaterial({
      color: colors[i % colors.length],
      transparent: true,
      opacity: 0.2
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), mat);
    bulb.position.set(p[0], p[1] - 0.14, p[2]);
    bulb.castShadow = false;
    bulb.receiveShadow = false;
    scene.add(bulb);
    pathBulbs.push({ mat, phase: i * 0.65 });
  });
}

function buildDiaryBoard() {
  const g = new THREE.Group();
  g.position.set(-4.6, 0, 1.2);
  g.rotation.y = 0.45;
  g.userData = { clickType: 'diary' };

  [-0.85, 0.85].forEach(px => {
    const p = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.1, 2.15, 8),
      new THREE.MeshStandardMaterial({ color: 0x8d5b34 })
    );
    p.position.set(px, 1.07, 0);
    p.castShadow = true;
    g.add(p);
  });

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.3, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xe0b589 })
  );
  board.position.y = 1.65;
  board.castShadow = true;
  g.add(board);

  // Cute wooden roof over notice board (like Animal Crossing bulletin board!)
  const bRoof = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.14, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x9c6644 })
  );
  bRoof.position.set(0, 2.38, 0.05);
  bRoof.rotation.x = 0.22;
  bRoof.castShadow = true;
  g.add(bRoof);

  [0xfff3b0, 0xffccd5, 0xc7f9cc].forEach((col, i) => {
    const note = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.54, 0.04),
      new THREE.MeshStandardMaterial({ color: col })
    );
    note.position.set(-0.58 + i * 0.58, 1.65 + (i === 1 ? 0.08 : -0.05), 0.11);
    g.add(note);
  });

  scene.add(g);
  clickableMeshes.push(g);

  const el = document.createElement('div');
  el.className = 'zone-label';
  el.textContent = '📋 กระดานรูทีน';
  el.addEventListener('click', () => openDiary());
  labelsLayer.appendChild(el);
  zoneLabelEls.push({ zone: { x: -4.6, y: 2.5, z: 1.2 }, el });
}

function makeCritter(kind) {
  const g = new THREE.Group();
  const fur = (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.65 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1e222e });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const addEyes = (y, z, spread = 0.075, r = 0.03) => {
    [-spread, spread].forEach(ex => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(r, 6, 6), eyeMat);
      e.position.set(ex, y, z);
      g.add(e);
      const s = new THREE.Mesh(new THREE.SphereGeometry(r * 0.4, 5, 5), shineMat);
      s.position.set(ex + r * 0.3, y + r * 0.3, z + r * 0.75);
      g.add(s);
    });
  };

  if (kind === 'rabbit') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), fur(0xfff7f2));
    body.scale.set(1.0, 0.82, 1.38);
    body.position.y = 0.28;
    body.castShadow = true;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), fur(0xfff7f2));
    head.position.set(0, 0.44, 0.28);
    head.castShadow = true;
    g.add(head);
    addEyes(0.47, 0.43, 0.08, 0.028);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), fur(0xff8fab));
    nose.position.set(0, 0.43, 0.46);
    g.add(nose);
    [-0.065, 0.065].forEach(x => {
      const earOut = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 4, 6), fur(0xfff7f2));
      earOut.position.set(x, 0.71, 0.25);
      earOut.rotation.z = x > 0 ? -0.14 : 0.14;
      g.add(earOut);
      const earIn = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.18, 3, 5), fur(0xffb3c6));
      earIn.position.set(x, 0.71, 0.275);
      earIn.rotation.z = x > 0 ? -0.14 : 0.14;
      g.add(earIn);
    });
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), fur(0xffffff));
    tail.position.set(0, 0.3, -0.36);
    g.add(tail);
    [[-0.14, 0.08, 0.16], [0.14, 0.08, 0.16], [-0.15, 0.1, -0.16], [0.15, 0.1, -0.16]].forEach(([px, py, pz]) => {
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), fur(0xf5ebe0));
      paw.scale.set(1, 0.7, 1.35);
      paw.position.set(px, py, pz);
      g.add(paw);
    });
  } else if (kind === 'duck') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), fur(0xffd43b));
    body.scale.set(1.05, 0.78, 1.38);
    body.position.y = 0.26;
    body.castShadow = true;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), fur(0xffe066));
    head.position.set(0, 0.48, 0.22);
    head.castShadow = true;
    g.add(head);
    addEyes(0.51, 0.35, 0.075, 0.025);
    const beak = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.055, 0.16), fur(0xf76707));
    beak.position.set(0, 0.45, 0.4);
    g.add(beak);
    [-0.24, 0.24].forEach(wx => {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), fur(0xfab005));
      wing.scale.set(0.4, 0.75, 1.35);
      wing.position.set(wx, 0.28, -0.02);
      g.add(wing);
    });
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 6), fur(0xffd43b));
    tail.rotation.x = -0.9;
    tail.position.set(0, 0.36, -0.34);
    g.add(tail);
    [-0.1, 0.1].forEach(fx => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.15), fur(0xf76707));
      foot.position.set(fx, 0.03, 0.02);
      g.add(foot);
    });
  } else if (kind === 'cat') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), fur(0xffa94d));
    body.scale.set(0.95, 0.75, 1.5);
    body.position.y = 0.28;
    body.castShadow = true;
    g.add(body);
    // Cute tabby stripes
    [-0.1, 0.02, 0.14].forEach(sz => {
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.025, 5, 10, Math.PI), fur(0xd9480f));
      stripe.position.set(0, 0.3, sz);
      g.add(stripe);
    });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.175, 12, 10), fur(0xffa94d));
    head.position.set(0, 0.44, 0.28);
    head.castShadow = true;
    g.add(head);
    addEyes(0.47, 0.43, 0.075, 0.028);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), fur(0xff8fab));
    nose.position.set(0, 0.42, 0.45);
    g.add(nose);
    [-0.09, 0.09].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 4), fur(0xff922b));
      ear.position.set(ex, 0.61, 0.26);
      ear.rotation.z = ex > 0 ? -0.25 : 0.25;
      g.add(ear);
    });
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.34, 4, 6), fur(0xff922b));
    tail.position.set(0, 0.46, -0.35);
    tail.rotation.x = 0.75;
    tail.name = 'tail';
    g.add(tail);
    [[-0.12, 0.11, 0.16], [0.12, 0.11, 0.16], [-0.12, 0.11, -0.18], [0.12, 0.11, -0.18]].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.22, 6), fur(0xfff5e6));
      leg.position.set(lx, ly, lz);
      g.add(leg);
    });
  } else if (kind === 'bird') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), fur(0x4dabf7));
    body.scale.set(1, 0.85, 1.45);
    g.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), fur(0xe7f5ff));
    belly.position.set(0, -0.05, 0.02);
    g.add(belly);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), fur(0x339af0));
    head.position.set(0, 0.09, 0.16);
    g.add(head);
    addEyes(0.11, 0.25, 0.055, 0.02);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 5), fur(0xffd43b));
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.08, 0.29);
    g.add(beak);
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.16), fur(0x74c0fc));
    wingL.position.set(-0.2, 0.04, 0);
    wingL.name = 'wingL';
    g.add(wingL);
    const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.16), fur(0x74c0fc));
    wingR.position.set(0.2, 0.04, 0);
    wingR.name = 'wingR';
    g.add(wingR);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.18), fur(0x228be6));
    tail.position.set(0, 0.03, -0.24);
    g.add(tail);
  } else if (kind === 'butterfly') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.16, 4, 6), fur(0x3d3445));
    body.rotation.x = Math.PI / 2;
    g.add(body);
    const wingL = new THREE.Group();
    wingL.name = 'wingL';
    const wL1 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), fur(0xff8fab));
    wL1.scale.set(1.4, 0.15, 1.0);
    wL1.position.set(-0.14, 0, 0.05);
    wingL.add(wL1);
    const wL2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), fur(0xffd43b));
    wL2.scale.set(1.2, 0.15, 0.9);
    wL2.position.set(-0.11, 0, -0.07);
    wingL.add(wL2);
    g.add(wingL);

    const wingR = new THREE.Group();
    wingR.name = 'wingR';
    const wR1 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), fur(0xff8fab));
    wR1.scale.set(1.4, 0.15, 1.0);
    wR1.position.set(0.14, 0, 0.05);
    wingR.add(wR1);
    const wR2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), fur(0xffd43b));
    wR2.scale.set(1.2, 0.15, 0.9);
    wR2.position.set(0.11, 0, -0.07);
    wingR.add(wR2);
    g.add(wingR);
  } else if (kind === 'crab') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), fur(0xff595e));
    body.scale.set(1.25, 0.55, 0.95);
    body.position.y = 0.12;
    body.castShadow = true;
    g.add(body);
    // Eye stalks
    [-0.08, 0.08].forEach(ex => {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 5), fur(0xff595e));
      stalk.position.set(ex, 0.22, 0.1);
      g.add(stalk);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), eyeMat);
      eye.position.set(ex, 0.27, 0.11);
      g.add(eye);
    });
    // Claws + 6 legs
    [-0.22, 0.22].forEach(cx => {
      const claw = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), fur(0xff7b7b));
      claw.scale.set(1.2, 0.75, 1.35);
      claw.position.set(cx, 0.13, 0.18);
      g.add(claw);
      [-0.08, 0, 0.08].forEach(lz => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.18, 5), fur(0xe03131));
        leg.position.set(cx * 1.05, 0.07, lz);
        leg.rotation.z = cx > 0 ? -0.9 : 0.9;
        g.add(leg);
      });
    });
  } else if (kind === 'fish') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), fur(0xff922b));
    body.scale.set(0.55, 0.85, 1.55);
    g.add(body);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 4), fur(0xffa94d));
    tail.rotation.x = Math.PI / 2;
    tail.position.z = -0.3;
    g.add(tail);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.15, 4), fur(0xffd43b));
    fin.position.set(0, 0.16, 0);
    g.add(fin);
    addEyes(0.04, 0.2, 0.075, 0.025);
  }
  return g;
}

function buildWildlife() {
  const spots = [
    ['rabbit', -8, 6, 3.2, 0.35],
    ['rabbit', 8, -4, 2.4, 0.4],
    ['rabbit', 14, 18, 2.2, 0.3],
    ['cat', 4, 8, 1.6, 0.22],
    ['cat', -15, -6, 2.0, 0.2],
    ['duck', 6, 36, 2.8, 0.18],
    ['duck', -5, 37, 2.2, 0.2],
    ['duck', 10, 34, 1.8, 0.16],
    ['crab', 20.5, 40, 1.2, 0.25, -0.86],
    ['crab', -30, 44, 1.2, 0.22, -0.9],
    ['bird', -12, 0, 10, 0.55],
    ['bird', 16, -10, 12, 0.4],
    ['bird', 0, 18, 9, 0.5],
    ['butterfly', -4, 12, 1.2, 0.7],
    ['butterfly', 12, 4, 1.4, 0.8],
    ['butterfly', -18, -6, 1.1, 0.65],
    ['butterfly', 6, 20, 1.3, 0.75],
    ['fish', -5.8, 56.5, 2.4, 0.45],
    ['fish', 5.2, 59.5, 2.6, 0.38],
    ['fish', 0.0, 61.5, 3.2, 0.42],
    ['fish', -3.2, 60.2, 2.2, 0.5],
    ['fish', -4.2, 50.5, 2.0, 0.4]
  ];
  spots.forEach(([kind, x, z, rad, speed, baseY = 0], i) => {
    const mesh = makeCritter(kind);
    const sc = kind === 'butterfly' ? 1.8 : kind === 'bird' ? 2.1 : kind === 'fish' ? 1.7 : 2.2;
    mesh.scale.setScalar(sc);
    mesh.position.set(x, kind === 'bird' || kind === 'butterfly' ? 2.2 : kind === 'fish' ? -1.15 : baseY, z);
    scene.add(mesh);
    islandCritters.push({
      mesh,
      kind,
      cx: x,
      cz: z,
      rad,
      speed,
      baseY,
      t: i * 1.3,
      fly: kind === 'bird' || kind === 'butterfly'
    });
  });
}

function updateCritters(dt, elapsed) {
  islandCritters.forEach(c => {
    c.t += dt * c.speed;
    const x = c.cx + Math.cos(c.t) * c.rad;
    const z = c.cz + Math.sin(c.t * 1.3) * c.rad * 0.75;
    const vx = -Math.sin(c.t) * c.rad;
    const vz = Math.cos(c.t * 1.3) * 1.3 * c.rad * 0.75;
    const hop = c.kind === 'rabbit' ? Math.abs(Math.sin(c.t * 8)) * 0.22 : 0;
    const flyY = c.kind === 'bird'
      ? 6.8 + Math.sin(c.t * 2) * 1.2
      : c.kind === 'butterfly'
        ? 1.4 + Math.sin(elapsed * 6 + c.t) * 0.35
        : c.kind === 'fish'
          ? -1.12 + Math.sin(elapsed * 3.5 + c.t) * 0.08
          : c.baseY + hop;
    c.mesh.position.set(x, flyY, z);
    c.mesh.rotation.y = Math.atan2(vx, vz);
    const flap = Math.sin(elapsed * (c.kind === 'butterfly' ? 18 : 13) + c.t) * 0.65;
    const wingL = c.mesh.getObjectByName('wingL');
    const wingR = c.mesh.getObjectByName('wingR');
    if (wingL) wingL.rotation.z = flap;
    if (wingR) wingR.rotation.z = -flap;
    const tail = c.mesh.getObjectByName('tail');
    if (tail) tail.rotation.z = Math.sin(elapsed * 5 + c.t) * 0.35;
  });
}

function buildDecorations() {
  const types = ['round', 'sakura', 'fruit', 'pine', 'palm', 'willow', 'mushroom'];
  let seed = 20261224;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const blocked = (x, z) => {
    if (!isInland(x, z, 1.6) || nearFeature(x, z) || onPath(x, z, 0.7)) return true;
    if (Math.hypot(x, z - 1.5) < 8) return true;
    if (Math.hypot(x, z + 36) < 11.5) return true;
    if (Math.abs(x) < 3.4 && z <= -16 && z >= -28) return true; // Keep lighthouse staircase clear
    if (Math.hypot(x + 22, z + 12) < 9.5) return true;
    if (Math.hypot(x - 20, z + 8) < 5.5) return true;
    if (Math.hypot(x - 32, z - 16) < 5.5) return true;
    if (Math.hypot(x - 30, z + 24) < 5.0) return true;
    if (Math.hypot(x + 30, z + 24) < 5.5) return true;
    if (Math.hypot(x + 14, z - 10) < 6.8) return true; // Keep farm garden clear
    if (Math.hypot(x - 12, z - 10) < 5.8) return true; // Keep farmers market clear
    if (Math.hypot(x - 70, z - 18) < 16) return true;
    if (Math.hypot(x + 66, z - 34) < 16) return true;
    if (Math.hypot(x - MINE_GATE.x, z - MINE_GATE.z) < 4) return true;
    if (Math.hypot(x - DEN_GATE.x, z - DEN_GATE.z) < 4) return true;
    return Object.values(HOUSE_COORDS).some(h => Math.hypot(x - h.x, z - h.z) < 4.5);
  };

  const staticDecor = new THREE.Group();

  let placed = 0;
  let guard = 0;
  while (placed < 72 && guard < 2000) {
    guard += 1;
    const x = -44 + rnd() * 88;
    const z = -50 + rnd() * 94;
    if (blocked(x, z)) continue;
    const t = makeACTree(types[placed % types.length], 0.82 + rnd() * 0.5);
    t.position.set(x, 0, z);
    staticDecor.add(t);
    placed += 1;
  }

  for (let i = 0; i < 28; i++) {
    const x = -30 + (rnd() - 0.5) * 18;
    const z = 10 + (rnd() - 0.5) * 20;
    if (blocked(x, z)) continue;
    const t = makeACTree(types[i % types.length], 1.05 + rnd() * 0.45);
    t.position.set(x, 0, z);
    staticDecor.add(t);
  }

  // Park benches (using real KayKit bench model if loaded) & lush bushes around central plaza
  const benchSpots = [
    [-5.8, 5.2, 0.6], [5.8, 5.2, -0.6], [-6.2, -2.5, 2.3], [6.2, -2.5, -2.3], [0, 15.5, 0]
  ];
  benchSpots.forEach(([bx, bz, rot]) => {
    if (ASSETS.bench) {
      const b = ASSETS.bench.clone(true);
      cloneMaterials(b);
      applyCozyToon(b, '#d4a373', 0.25);
      b.scale.setScalar(1.35);
      b.position.set(bx, 0, bz);
      b.rotation.y = rot;
      scene.add(b);
    }
  });

  if (ASSETS.bush) {
    const bushSpots = [
      [-7.2, 3.8], [7.2, 3.8], [-7.5, -1.2], [7.5, -1.2],
      [-4.2, -17.5], [4.2, -17.5], [-10, 16], [10, 16],
      [-14, -4], [14, -14], [16, 12], [-18, 22]
    ];
    bushSpots.forEach(([bx, bz], i) => {
      const bush = ASSETS.bush.clone(true);
      cloneMaterials(bush);
      applyCozyToon(bush, i % 3 === 0 ? '#51cf66' : '#40c057', 0.35);
      bush.scale.setScalar(1.1 + (i % 3) * 0.2);
      bush.position.set(bx, 0, bz);
      scene.add(bush);
    });
  }

  // Wooden directional signpost near central plaza
  {
    const sp = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x8d5a3c, roughness: 0.85 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.5, 8), wood);
    post.position.y = 1.25;
    post.castShadow = true;
    sp.add(post);
    [[2.15, 0.3, 0xffd166], [1.75, -0.7, 0x72efdd], [1.38, 2.4, 0xff8fab]].forEach(([y, ry, col]) => {
      const arrow = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.28, 0.08), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }));
      arrow.position.set(0, y, 0);
      arrow.rotation.y = ry;
      arrow.castShadow = true;
      sp.add(arrow);
    });
    sp.position.set(4.8, 0, 5.2);
    staticDecor.add(sp);
  }

  // Decorative mossy boulders & beach seashells/starfish
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x9aa5b1, roughness: 0.92 });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x51cf66, roughness: 0.88 });
  for (let i = 0; i < 16; i++) {
    const ang = rnd() * Math.PI * 2;
    const rad = 14 + rnd() * 25;
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad;
    if (blocked(x, z)) continue;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 + rnd() * 0.45, 0), rockMat);
    rock.scale.set(1.2, 0.72, 1.0);
    rock.position.set(x, 0.24, z);
    rock.rotation.set(rnd(), rnd(), rnd());
    staticDecor.add(rock);
    if (i % 2 === 0) {
      const moss = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 5), mossMat);
      moss.scale.set(1.3, 0.35, 1.1);
      moss.position.set(x + 0.1, 0.56, z);
      staticDecor.add(moss);
    }
  }

  // Extra path lanterns for warm evening atmosphere
  [[-9, 10], [9, 10], [-11, -6], [11, -4], [0, 18], [-15, 22], [15, 22]].forEach(([lx, lz]) => {
    makeLantern(lx, 0, lz, 0xffd166);
  });

  makeWhiteFence(-6, 22, 0, 4, staticDecor);
  makeWhiteFence(5, 22, 0, 4, staticDecor);
  makeWhiteFence(6, -6, 0, 3, staticDecor);

  const flowerCols = [0xff7eb6, 0xffd166, 0x74b9ff, 0xffffff, 0xff9f43, 0xb388eb, 0x55efc4];
  for (let i = 0; i < 48; i++) {
    const ang = rnd() * Math.PI * 2;
    const rad = 6 + rnd() * 34;
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad;
    if (Math.hypot(x, z + 36) < 10.5) continue;
    if (Math.abs(x) < 2.8 && z <= -17 && z >= -28) continue;
    if (!isInland(x, z, 1.2) || nearFeature(x, z) || onPath(x, z, 0.5)) continue;
    makeFlowerPatch(x, z, flowerCols[i % flowerCols.length], i, staticDecor);
  }
  bakeStaticGroup(staticDecor);
  buildGroundCover(scene, blocked);
  buildWildlife();
}

// =========================================================
// BOT COTTAGES & ANIMAL CROSSING CHIBI VILLAGERS
// =========================================================
function addHouseYard(bot, g) {
  const wood = new THREE.MeshStandardMaterial({ color: 0x8d5a3c, roughness: 0.85 });
  const accent = new THREE.MeshStandardMaterial({ color: bot.color, roughness: 0.55 });
  const roofAccent = new THREE.MeshStandardMaterial({ color: bot.roofColor || bot.color, roughness: 0.65 });

  // Cute Animal Crossing Mailbox + Nameplate sign in front yard
  const mbPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.85, 6), wood);
  mbPost.position.set(-1.75, 0.42, 2.35);
  mbPost.castShadow = true;
  g.add(mbPost);
  const mbBox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.48), roofAccent);
  mbBox.position.set(-1.75, 0.9, 2.35);
  mbBox.castShadow = true;
  g.add(mbBox);
  const mbFlag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.08), new THREE.MeshStandardMaterial({ color: 0xff595e }));
  mbFlag.position.set(-1.55, 0.98, 2.42);
  g.add(mbFlag);

  // Two cute flowering bushes flanking the front yard
  [-2.05, 2.05].forEach((bx, idx) => {
    const bush = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 10, 8),
      new THREE.MeshStandardMaterial({ color: idx ? 0x40c057 : 0x51cf66, roughness: 0.82 })
    );
    bush.scale.set(1.1, 0.8, 1.0);
    bush.position.set(bx, 0.3, 1.65);
    bush.castShadow = true;
    g.add(bush);
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), accent);
    bloom.position.set(bx + 0.1, 0.55, 1.82);
    g.add(bloom);
  });

  if (bot.id === 'kaka') {
    // Art easel with colorful painting + palette
    const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.45, 5), wood);
    leg1.position.set(1.55, 0.7, 2.15);
    leg1.rotation.z = 0.14;
    g.add(leg1);
    const leg2 = leg1.clone();
    leg2.position.x = 1.9;
    leg2.rotation.z = -0.14;
    g.add(leg2);
    const canvas = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.08), new THREE.MeshStandardMaterial({ color: 0xfff8ee }));
    canvas.position.set(1.72, 1.15, 2.18);
    canvas.rotation.y = -0.35;
    canvas.castShadow = true;
    g.add(canvas);
    const artSky = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.45, 0.09), new THREE.MeshStandardMaterial({ color: 0x74c0fc }));
    artSky.position.set(1.72, 1.35, 2.19);
    artSky.rotation.y = -0.35;
    g.add(artSky);
    const artSun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffd43b }));
    artSun.position.set(1.82, 1.42, 2.25);
    g.add(artSun);
  } else if (bot.id === 'maomao') {
    // Stock chart blackboard on stand
    const stand = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.0, 0.1), wood);
    stand.position.set(1.72, 1.18, 2.2);
    g.add(stand);
    const boardFace = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.86, 0.12), new THREE.MeshStandardMaterial({ color: 0x1e2a3a }));
    boardFace.position.set(1.72, 1.18, 2.21);
    g.add(boardFace);
    // Green upward chart bars
    [0.2, 0.35, 0.28, 0.55].forEach((bh, i) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, bh, 0.14), new THREE.MeshStandardMaterial({ color: 0x20c997, emissive: 0x20c997, emissiveIntensity: 0.4 }));
      bar.position.set(1.32 + i * 0.26, 0.92 + bh / 2, 2.24);
      g.add(bar);
    });
  } else if (bot.id === 'shopee') {
    // Delivery parcels stacked by front stall
    [[1.65, 0.3, 2.15, 0.6], [1.65, 0.78, 2.15, 0.42], [2.25, 0.24, 2.05, 0.48]].forEach(([x, y, z, s], i) => {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshStandardMaterial({ color: i === 1 ? 0xffa94d : 0xd4a373 }));
      crate.position.set(x, y, z);
      crate.rotation.y = i * 0.3;
      crate.castShadow = true;
      g.add(crate);
    });
  } else if (bot.id === 'vivi') {
    // Classic brass street lamplight post
    const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.9, 8), new THREE.MeshStandardMaterial({ color: 0x343a40 }));
    lPost.position.set(1.65, 0.95, 2.1);
    g.add(lPost);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffb703, emissiveIntensity: 0.8 }));
    lamp.position.set(1.65, 1.98, 2.1);
    g.add(lamp);
  } else if (bot.id === 'mimi') {
    // Mystical purple spirit lantern on crooked post
    const mPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.0, 8), new THREE.MeshStandardMaterial({ color: 0x2b2d42 }));
    mPost.position.set(1.65, 1.0, 2.05);
    g.add(mPost);
    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.32), new THREE.MeshStandardMaterial({ color: 0x8e62d1, emissive: 0xb388eb, emissiveIntensity: 0.85 }));
    lantern.position.set(1.65, 1.9, 2.05);
    g.add(lantern);
  } else if (bot.id === 'neon') {
    // QC Review monitor stand
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0x495057 }));
    stand.position.set(1.65, 0.45, 2.15);
    g.add(stand);
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.08), new THREE.MeshStandardMaterial({ color: 0x1e272e }));
    mon.position.set(1.65, 1.15, 2.15);
    g.add(mon);
    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.52, 0.09), new THREE.MeshStandardMaterial({ color: 0x55efc4, emissive: 0x00b894, emissiveIntensity: 0.5 }));
    scr.position.set(1.65, 1.15, 2.16);
    g.add(scr);
  } else if (bot.id === 'kiki') {
    // Mini aviation windsock & radar mast
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.4, 8), new THREE.MeshStandardMaterial({ color: 0xdfe6e9 }));
    mast.position.set(1.75, 1.2, 2.0);
    g.add(mast);
    const sock = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 8), new THREE.MeshStandardMaterial({ color: 0xff6b35 }));
    sock.rotation.z = -Math.PI / 2;
    sock.position.set(2.15, 2.2, 2.0);
    g.add(sock);
  } else if (bot.id === 'cookie') {
    // Little wooden bakery stand with cookies
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.68, 0.65), wood);
    tbl.position.set(1.7, 0.34, 2.1);
    g.add(tbl);
    [-0.25, 0.25].forEach(ox => {
      const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 10), new THREE.MeshStandardMaterial({ color: 0xd9822b }));
      ck.position.set(1.7 + ox, 0.72, 2.1);
      g.add(ck);
    });
  } else if (bot.id === 'runny') {
    // Running lane & training cones
    const track = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 0.55), new THREE.MeshStandardMaterial({ color: 0xe67e22 }));
    track.position.set(0, 0.05, 2.5);
    g.add(track);
    [-1.2, 1.2].forEach(cx => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 8), new THREE.MeshStandardMaterial({ color: 0xff595e }));
      cone.position.set(cx, 0.24, 2.5);
      g.add(cone);
    });
  } else if (bot.id === 'lala') {
    // Colorful stack of children's books
    [[0.2, 0xff8fab], [0.36, 0xffd166], [0.52, 0x74c0fc], [0.68, 0xb197fc]].forEach(([y, col], i) => {
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.45), new THREE.MeshStandardMaterial({ color: col }));
      book.position.set(1.65, y, 2.15);
      book.rotation.y = i * 0.22;
      book.castShadow = true;
      g.add(book);
    });
  } else if (bot.id === 'gamie') {
    // Retro game controller statue & glowing pixel block
    const ctrl = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.18), new THREE.MeshStandardMaterial({ color: 0x3a3f58 }));
    ctrl.position.set(1.65, 0.85, 2.15);
    g.add(ctrl);
    const btnA = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), new THREE.MeshStandardMaterial({ color: 0xff6b81, emissive: 0xff6b81, emissiveIntensity: 0.7 }));
    btnA.position.set(1.88, 0.88, 2.26);
    g.add(btnA);
    const btnB = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00f5d4, emissiveIntensity: 0.7 }));
    btnB.position.set(1.72, 0.78, 2.26);
    g.add(btnB);
  } else if (bot.id === 'maewmong') {
    // Idea board with pinned notes under a big magnifying glass
    const stand = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.85, 0.1), wood);
    stand.position.set(1.72, 0.85, 2.15);
    g.add(stand);
    [[-0.34, 0.14, 0xffd166], [0.02, 0.18, 0xff8fab], [0.36, 0.1, 0x63e6be], [-0.18, -0.2, 0x74c0fc], [0.22, -0.18, 0xffffff]].forEach(([ox, oy, col]) => {
      const note = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.04), new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }));
      note.position.set(1.72 + ox, 0.85 + oy, 2.22);
      g.add(note);
    });
    const lens = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.05, 8, 18), new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.4, roughness: 0.35 }));
    lens.position.set(1.72, 1.66, 2.15);
    g.add(lens);
  } else if (bot.id === 'nanny') {
    // HQ Flagpole with golden finial
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.8, 8), new THREE.MeshStandardMaterial({ color: 0xfff3e0 }));
    pole.position.set(1.9, 1.4, 1.7);
    g.add(pole);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.48, 0.04), accent);
    flag.position.set(2.35, 2.45, 1.7);
    g.add(flag);
  }
}

function addHouseDetails(g, { doorZ = 1.25, doorX = 0, winPositions = [], roofColor = '#ff8a3d', porch = true }) {
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x8d5a3c, roughness: 0.78 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffb347, emissiveIntensity: 0.28 });
  windowMats.push(winMat);

  // Wooden arched front door + trim + golden knob + small awning
  const dFrame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.28, 0.09), frameMat);
  dFrame.position.set(doorX, 0.78, doorZ);
  g.add(dFrame);
  const dBody = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.15, 0.11), doorMat);
  dBody.position.set(doorX, 0.74, doorZ + 0.02);
  g.add(dBody);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.45, roughness: 0.3 }));
  knob.position.set(doorX + 0.22, 0.78, doorZ + 0.1);
  g.add(knob);
  const awning = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.55), new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.7 }));
  awning.position.set(doorX, 1.52, doorZ + 0.22);
  awning.rotation.x = 0.28;
  awning.castShadow = true;
  g.add(awning);

  if (porch) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.18, 0.58), new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.9 }));
    step.position.set(doorX, 0.09, doorZ + 0.32);
    step.receiveShadow = true;
    g.add(step);
  }

  // Framed windows with crossbars & flowerboxes
  winPositions.forEach(([wx, wy, wz, ry = 0]) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    wg.rotation.y = ry;
    const wf = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.68, 0.08), frameMat);
    wg.add(wf);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.52, 0.1), winMat);
    wg.add(pane);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.12), frameMat);
    wg.add(barH);
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.12), frameMat);
    wg.add(barV);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.22), new THREE.MeshStandardMaterial({ color: 0xa97142 }));
    box.position.set(0, -0.4, 0.1);
    wg.add(box);
    [-0.2, 0, 0.2].forEach((fx, i) => {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 6, 6), new THREE.MeshStandardMaterial({ color: i === 1 ? 0xffd166 : 0xff7eb6 }));
      fl.position.set(fx, -0.28, 0.12);
      wg.add(fl);
    });
    g.add(wg);
  });
}

function buildUniqueHouse(bot) {
  const g = new THREE.Group();
  const wall = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.84 });
  const roofTex = makeACRoofTexture(bot.roofColor || bot.color);
  const roof = new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.68 });
  const trim = new THREE.MeshStandardMaterial({ color: bot.color, roughness: 0.55 });
  const stoneBaseMat = new THREE.MeshStandardMaterial({ map: makeStoneWallTexture('#d9cbb8', '#b5a38d', 4, 1), roughness: 0.9 });
  const box = (w, h, d, x, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const id = bot.id;

  if (id === 'nanny') {
    // Round HQ Pavilion with scalloped pagoda roof, porch ring & windows
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.25, 0.3, 20), stoneBaseMat);
    base.position.y = 0.15;
    g.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.9, 2.25, 20), wall);
    body.position.y = 1.4;
    body.castShadow = true;
    g.add(body);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(2.45, 1.75, 20), roof);
    cap.position.y = 3.25;
    cap.castShadow = true;
    g.add(cap);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.4, roughness: 0.3 }));
    ball.position.y = 4.22;
    g.add(ball);
    addHouseDetails(g, {
      doorZ: 1.85,
      doorX: 0,
      roofColor: bot.roofColor,
      winPositions: [[-1.55, 1.45, 0.95, -0.95], [1.55, 1.45, 0.95, 0.95]]
    });
  } else if (id === 'kaka') {
    // Artist Atelier Studio with skylight glass roof & chimney
    box(3.8, 0.28, 3.0, 0, 0.14, 0, stoneBaseMat);
    box(3.5, 2.0, 2.7, 0, 1.25, 0, wall);
    const sky = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.18, 3.2), roof);
    sky.position.set(0.15, 2.55, 0);
    sky.rotation.z = -0.32;
    sky.castShadow = true;
    g.add(sky);
    const skylight = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 1.4), new THREE.MeshStandardMaterial({ color: 0xe3fafc, emissive: 0x74c0fc, emissiveIntensity: 0.25 }));
    skylight.position.set(-0.2, 2.72, 0);
    skylight.rotation.z = -0.32;
    g.add(skylight);
    addHouseDetails(g, {
      doorZ: 1.36,
      doorX: -0.75,
      roofColor: bot.roofColor,
      winPositions: [[0.75, 1.35, 1.36, 0], [-1.76, 1.35, 0, -Math.PI / 2], [1.76, 1.35, 0, Math.PI / 2]]
    });
  } else if (id === 'maomao') {
    // Academy Schoolhouse with pitched roof & golden bell tower
    box(3.5, 0.28, 2.8, -0.1, 0.14, 0, stoneBaseMat);
    box(3.0, 2.0, 2.4, -0.3, 1.25, 0, wall);
    const slabL = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.18, 2.9), roof);
    slabL.position.set(-0.8, 2.48, 0);
    slabL.rotation.z = 0.45;
    slabL.castShadow = true;
    g.add(slabL);
    const slabR = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.18, 2.9), roof);
    slabR.position.set(0.55, 2.48, 0);
    slabR.rotation.z = -0.45;
    slabR.castShadow = true;
    g.add(slabR);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 2.9, 10), trim);
    tower.position.set(1.55, 1.55, 0.65);
    tower.castShadow = true;
    g.add(tower);
    const bellCap = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.78, 10), roof);
    bellCap.position.set(1.55, 3.3, 0.65);
    g.add(bellCap);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.5 }));
    bell.position.set(1.55, 2.75, 0.65);
    g.add(bell);
    addHouseDetails(g, {
      doorZ: 1.22,
      doorX: -0.9,
      roofColor: bot.roofColor,
      winPositions: [[0.3, 1.35, 1.22, 0]]
    });
  } else if (id === 'shopee') {
    // Boutique Market Shop with striped awning & display counter
    box(3.6, 0.26, 2.8, 0, 0.13, 0, stoneBaseMat);
    box(3.2, 1.95, 2.3, 0, 1.2, -0.1, wall);
    for (let i = 0; i < 6; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 3.0), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xffffff : 0xff7675 }));
      stripe.position.set(-1.5 + i * 0.6, 2.32, 0.15);
      stripe.rotation.x = 0.18;
      stripe.castShadow = true;
      g.add(stripe);
    }
    addHouseDetails(g, {
      doorZ: 1.06,
      doorX: -0.75,
      roofColor: bot.roofColor,
      winPositions: [[0.65, 1.28, 1.06, 0]]
    });
  } else if (id === 'vivi') {
    // Historian's Dome Observatory Cottage
    box(3.1, 0.28, 2.7, 0, 0.14, 0, stoneBaseMat);
    box(2.8, 1.85, 2.4, 0, 1.18, 0, wall);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.68, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), roof);
    dome.position.y = 2.05;
    dome.castShadow = true;
    g.add(dome);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 8), new THREE.MeshStandardMaterial({ color: 0xffd166 }));
    finial.position.y = 3.9;
    g.add(finial);
    addHouseDetails(g, {
      doorZ: 1.22,
      doorX: -0.55,
      roofColor: bot.roofColor,
      winPositions: [[0.65, 1.25, 1.22, 0], [1.42, 1.25, 0, Math.PI / 2]]
    });
  } else if (id === 'mimi') {
    // Cozy Gothic Folklore Tower House
    box(2.5, 0.3, 2.5, 0, 0.15, 0, stoneBaseMat);
    box(2.2, 3.0, 2.2, 0, 1.75, 0, new THREE.MeshStandardMaterial({ color: 0x453257, roughness: 0.82 }));
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.0, 4), roof);
    cap.position.y = 4.22;
    cap.rotation.y = Math.PI / 4;
    cap.castShadow = true;
    g.add(cap);
    addHouseDetails(g, {
      doorZ: 1.12,
      doorX: 0,
      roofColor: bot.roofColor,
      winPositions: [[0, 2.35, 1.12, 0], [-1.12, 2.1, 0, -Math.PI / 2], [1.12, 2.1, 0, Math.PI / 2]]
    });
  } else if (id === 'neon') {
    // Sleek Modern QC Studio with mint glass facade
    box(3.2, 0.26, 2.7, 0, 0.13, 0, stoneBaseMat);
    box(2.9, 2.0, 2.4, 0, 1.25, 0, new THREE.MeshStandardMaterial({ color: 0xe8fff6, roughness: 0.45 }));
    box(3.25, 0.24, 2.75, 0, 2.32, 0, roof);
    addHouseDetails(g, {
      doorZ: 1.22,
      doorX: -0.68,
      roofColor: bot.roofColor,
      winPositions: [[0.58, 1.35, 1.22, 0], [1.46, 1.35, 0, Math.PI / 2]]
    });
  } else if (id === 'kiki') {
    // Aviation Control Tower with glass cab & rotating-look radar
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.4, 0.35, 12), stoneBaseMat);
    base.position.y = 0.18;
    g.add(base);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.15, 2.9, 12), wall);
    shaft.position.y = 1.75;
    shaft.castShadow = true;
    g.add(shaft);
    const glassCab = new THREE.Mesh(
      new THREE.CylinderGeometry(1.32, 1.12, 0.85, 12),
      new THREE.MeshStandardMaterial({ color: 0xa5f3fc, emissive: 0x38d9a9, emissiveIntensity: 0.3, roughness: 0.15 })
    );
    glassCab.position.y = 3.55;
    g.add(glassCab);
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.42, 0.22, 12), roof);
    deck.position.y = 4.05;
    g.add(deck);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 6), trim);
    mast.position.y = 4.65;
    g.add(mast);
    addHouseDetails(g, { doorZ: 1.12, doorX: 0, roofColor: bot.roofColor, winPositions: [] });
  } else if (id === 'cookie') {
    // Warm Brick Bakery Dome House with chimney
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.3, 16), stoneBaseMat);
    base.position.y = 0.15;
    g.add(base);
    const oven = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.65, 1.75, 16), wall);
    oven.position.y = 1.15;
    oven.castShadow = true;
    g.add(oven);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.62, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), roof);
    dome.position.y = 2.0;
    dome.castShadow = true;
    g.add(dome);
    box(0.45, 1.25, 0.45, 0.85, 2.85, -0.2, new THREE.MeshStandardMaterial({ color: 0xd35400 }));
    addHouseDetails(g, {
      doorZ: 1.6,
      doorX: 0,
      roofColor: bot.roofColor,
      winPositions: [[-1.32, 1.25, 0.85, -0.95], [1.32, 1.25, 0.85, 0.95]]
    });
  } else if (id === 'runny') {
    // Athletic Fitness Clubhouse with overhang roof
    box(4.5, 0.26, 2.2, 0, 0.13, 0, stoneBaseMat);
    box(4.2, 1.65, 1.9, 0, 1.08, 0, wall);
    box(4.7, 0.22, 2.4, 0, 2.0, 0, roof);
    addHouseDetails(g, {
      doorZ: 0.96,
      doorX: -1.1,
      roofColor: bot.roofColor,
      winPositions: [[0.2, 1.15, 0.96, 0], [1.35, 1.15, 0.96, 0]]
    });
  } else if (id === 'lala') {
    // Storybook A-Frame Cottage
    box(3.2, 0.26, 2.8, 0, 0.13, 0, stoneBaseMat);
    box(2.5, 1.65, 2.3, 0, 1.05, 0, wall);
    const left = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.18, 2.75), roof);
    left.position.set(-0.72, 1.85, 0);
    left.rotation.z = 0.82;
    left.castShadow = true;
    g.add(left);
    const right = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.18, 2.75), roof);
    right.position.set(0.72, 1.85, 0);
    right.rotation.z = -0.82;
    right.castShadow = true;
    g.add(right);
    addHouseDetails(g, {
      doorZ: 1.16,
      doorX: -0.45,
      roofColor: bot.roofColor,
      winPositions: [[0.55, 1.15, 1.16, 0]]
    });
  } else if (id === 'gamie') {
    // Pixel Game Dev Studio with glowing pixel blocks on roof
    box(3.1, 0.26, 2.7, 0, 0.13, 0, stoneBaseMat);
    box(2.8, 2.0, 2.4, 0, 1.25, 0, new THREE.MeshStandardMaterial({ color: 0x2d2a44, roughness: 0.72 }));
    box(3.1, 0.26, 2.7, 0, 2.35, 0, roof);
    [-0.75, 0, 0.75].forEach((x, i) => {
      const col = [0xff6b81, 0x54a0ff, 0xfeca57][i];
      const pix = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.4, 0.4),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.7 })
      );
      pix.position.set(x, 2.7, 0);
      g.add(pix);
    });
    addHouseDetails(g, {
      doorZ: 1.22,
      doorX: -0.62,
      roofColor: bot.roofColor,
      winPositions: [[0.58, 1.32, 1.22, 0]]
    });
  } else if (id === 'maewmong') {
    // Cat-eared lookout tower with a spyglass on the roof deck
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.75, 0.3, 18), stoneBaseMat);
    base.position.y = 0.15;
    g.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.45, 2.3, 18), wall);
    body.position.y = 1.45;
    body.castShadow = true;
    g.add(body);
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.65, 0.22, 18), trim);
    deck.position.y = 2.7;
    deck.castShadow = true;
    g.add(deck);
    const cabin = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.95, 14), wall);
    cabin.position.set(-0.2, 3.28, -0.1);
    g.add(cabin);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.95, 14), roof);
    cap.position.set(-0.2, 4.22, -0.1);
    cap.castShadow = true;
    g.add(cap);
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.72, 4), roof);
      ear.position.set(-0.2 + side * 0.7, 4.5, 0.05);
      ear.rotation.z = -side * 0.32;
      ear.castShadow = true;
      g.add(ear);
    });
    const brass = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.45, roughness: 0.35 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.62, 6), brass);
    stem.position.set(1.25, 3.1, 0.75);
    g.add(stem);
    // Long tube tilted across the front so it reads as a spyglass from the village.
    const scope = new THREE.Group();
    const dark = new THREE.MeshStandardMaterial({ color: 0x343a40, roughness: 0.5 });
    [[0.13, 0.13, 0.62, -0.28, brass], [0.18, 0.18, 0.62, 0.3, brass], [0.23, 0.23, 0.14, 0.66, dark], [0.08, 0.1, 0.14, -0.65, dark]].forEach(([top, bottom, len, y, mat]) => {
      const part = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, len, 12), mat);
      part.position.y = y;
      part.castShadow = true;
      scope.add(part);
    });
    scope.position.set(1.25, 3.52, 0.8);
    scope.rotation.z = -1.05;
    g.add(scope);
    addHouseDetails(g, {
      doorZ: 1.43,
      doorX: 0,
      roofColor: bot.roofColor,
      winPositions: [[-1.08, 1.45, 0.86, -0.9], [1.08, 1.45, 0.86, 0.9]]
    });
  }

  if (bot.focus) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.45, 2.78, 32),
      new THREE.MeshBasicMaterial({ color: 0xffd166, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    g.add(ring);
  }
  return g;
}

function buildHouse(bot, coord) {
  const g = buildUniqueHouse(bot);
  addHouseYard(bot, g);
  g.position.set(coord.x, 0, coord.z);
  g.rotation.y = coord.rot;
  g.userData = { clickType: 'bot', id: bot.id };

  scene.add(g);
  clickableMeshes.push(g);
  return g;
}

function addCharacterMark(model, bot) {
  const mark = new THREE.Group();
  mark.position.y = 1.62;
  const colorMat = new THREE.MeshToonMaterial({ color: bot.color, gradientMap: getCozyRamp() });
  if (bot.accessory === 'catears') {
    // The chibi head tops out near y 2.4, so these sit well above the other marks.
    const inner = new THREE.MeshToonMaterial({ color: 0xffb3c6, gradientMap: getCozyRamp() });
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 4), colorMat);
      ear.position.set(side * 0.38, 0.8, 0);
      ear.rotation.z = -side * 0.35;
      mark.add(ear);
      const pink = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 4), inner);
      pink.position.set(side * 0.38, 0.77, 0.14);
      pink.rotation.z = -side * 0.35;
      mark.add(pink);
    });
  } else if (bot.accessory === 'crown') {
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.22, 5), new THREE.MeshToonMaterial({ color: 0xffd166, gradientMap: getCozyRamp() }));
    crown.position.y = 0.22;
    mark.add(crown);
  } else if (bot.accessory === 'headphones') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 6, 12, Math.PI), colorMat);
    band.rotation.z = Math.PI;
    band.position.y = 0.08;
    mark.add(band);
  } else if (bot.accessory === 'beret' || bot.accessory === 'cap') {
    const hat = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), colorMat);
    hat.scale.set(1.2, 0.45, 1.2);
    hat.position.y = 0.16;
    mark.add(hat);
  } else if (bot.accessory === 'bow') {
    [-0.1, 0.1].forEach(x => {
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), colorMat);
      lobe.position.set(x, 0.2, 0);
      mark.add(lobe);
    });
  } else if (bot.accessory === 'glasses') {
    [-0.08, 0.08].forEach(x => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 10), new THREE.MeshBasicMaterial({ color: 0x00b894 }));
      ring.position.set(x, 0.02, 0.12);
      mark.add(ring);
    });
  } else if (bot.accessory === 'lantern') {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.12), new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.7 }));
    lamp.position.set(0.28, -0.35, 0.05);
    mark.add(lamp);
  } else if (bot.accessory === 'hood') {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), colorMat);
    hood.position.y = 0.08;
    mark.add(hood);
  } else if (bot.accessory === 'visor') {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.08), new THREE.MeshStandardMaterial({ color: 0xdfefff, transparent: true, opacity: 0.8 }));
    visor.position.set(0, 0.04, 0.12);
    mark.add(visor);
  } else if (bot.accessory === 'scarf') {
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 6, 12), colorMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = -0.42;
    mark.add(scarf);
  } else if (bot.accessory === 'headband') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 12), colorMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.08;
    mark.add(band);
  }
  model.add(mark);
}

function buildChibiMesh(bot) {
  const root = new THREE.Group();
  root.userData = { clickType: 'bot', id: bot.id };

  if (ASSETS.vrmById[bot.id]) {
    const vrm = ASSETS.vrmById[bot.id];
    root.add(vrm.scene);
    root.userData.vrm = vrm;
    scene.add(root);
    clickableMeshes.push(root);
    return root;
  }

  if (ASSETS.characters.length) {
    const look = BOT_LOOK[bot.id] || { model: 0, sx: 0.9, sy: 0.72, head: 1.2, tint: 0.3 };
    const model = spawnCharacter(ASSETS.characters[look.model % ASSETS.characters.length], bot.color, look);
    addCharacterMark(model, bot);
    root.add(model);
    root.userData.mixer = model.userData.mixer;
    root.userData.actions = model.userData.actions;
    root.userData.clip = 'idle';
    scene.add(root);
    clickableMeshes.push(root);
    return root;
  }

  // Rounded cozy pear-shaped AC body
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 14, 12),
    new THREE.MeshStandardMaterial({ color: bot.color, roughness: 0.65 })
  );
  body.scale.set(0.95, 1.08, 0.9);
  body.position.y = 0.68;
  body.castShadow = true;
  root.add(body);

  // Cute collar scarf/accent
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.075, 8, 14),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 })
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.04;
  root.add(collar);

  // Big expressive Animal Crossing round head
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.54, 18, 16),
    new THREE.MeshStandardMaterial({ color: bot.skinColor || '#ffe3cf', roughness: 0.58 })
  );
  head.position.y = 1.48;
  head.castShadow = true;
  root.add(head);

  // Sculpted hair cap + cute side puffs
  const hairMat = new THREE.MeshStandardMaterial({ color: bot.hairColor || '#5c3a21', roughness: 0.78 });
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.57, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hair.position.y = 1.52;
  hair.castShadow = true;
  root.add(hair);

  // Cute bangs tuft
  const bang = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), hairMat);
  bang.scale.set(1.5, 0.7, 0.8);
  bang.position.set(0, 1.78, 0.38);
  root.add(bang);

  // Shiny AC eyes with white sparkle catchlights
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x222638 });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-0.18, 0.18].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), eyeMat);
    eye.scale.y = 1.18;
    eye.position.set(ex, 1.45, 0.49);
    root.add(eye);

    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), shineMat);
    shine.position.set(ex + 0.025, 1.49, 0.55);
    root.add(shine);
  });

  // Soft rosy oval cheeks
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xff8fab, transparent: true, opacity: 0.65 });
  [-0.31, 0.31].forEach(cx => {
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), cheekMat);
    ch.scale.set(1.2, 0.7, 0.5);
    ch.position.set(cx, 1.35, 0.45);
    root.add(ch);
  });

  // Cute distinctive accessories
  if (bot.accessory === 'catears') {
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.34, 4), hairMat);
      ear.position.set(side * 0.32, 2.08, 0);
      ear.rotation.z = -side * 0.35;
      root.add(ear);
    });
  } else if (bot.accessory === 'crown') {
    const crown = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.28, 5),
      new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.4, roughness: 0.3 })
    );
    crown.position.y = 2.15;
    root.add(crown);
  } else if (bot.accessory === 'headphones') {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.57, 0.055, 8, 16, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x3d405b })
    );
    band.position.y = 1.5;
    root.add(band);
  } else if (bot.accessory === 'beret' || bot.accessory === 'cap') {
    const hat = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 12, 8),
      new THREE.MeshStandardMaterial({ color: bot.roofColor || bot.color })
    );
    hat.scale.set(1.05, 0.42, 1.05);
    hat.position.set(0.04, 2.0, 0.02);
    hat.rotation.z = -0.14;
    root.add(hat);
  } else if (bot.accessory === 'bow') {
    const bowMat = new THREE.MeshStandardMaterial({ color: 0xff758f });
    [-0.16, 0.16].forEach(bx => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), bowMat);
      b.scale.set(1.2, 0.8, 0.6);
      b.position.set(bx, 2.06, 0.05);
      root.add(b);
    });
  } else if (bot.accessory === 'glasses') {
    const gMat = new THREE.MeshBasicMaterial({ color: 0x00b894 });
    [-0.18, 0.18].forEach(gx => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 6, 12), gMat);
      ring.position.set(gx, 1.45, 0.54);
      root.add(ring);
    });
  }

  // Stubby cute arms & feet
  const armMat = new THREE.MeshStandardMaterial({ color: bot.color, roughness: 0.65 });
  const footMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.8 });

  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.24, 6, 8), armMat);
  leftArm.position.set(-0.46, 0.78, 0);
  root.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.24, 6, 8), armMat);
  rightArm.position.set(0.46, 0.78, 0);
  root.add(rightArm);

  const leftLeg = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), footMat);
  leftLeg.scale.set(1, 0.85, 1.3);
  leftLeg.position.set(-0.17, 0.15, 0.04);
  root.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), footMat);
  rightLeg.scale.set(1, 0.85, 1.3);
  rightLeg.position.set(0.17, 0.15, 0.04);
  root.add(rightLeg);

  root.userData.limbs = { leftArm, rightArm, leftLeg, rightLeg };
  scene.add(root);
  clickableMeshes.push(root);
  return root;
}

function buildDigRig() {
  const rig = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.045, 1.15, 6),
    new THREE.MeshStandardMaterial({ color: 0xc98a4b, roughness: 0.7 })
  );
  handle.position.set(0.42, 1.05, 0.48);
  handle.castShadow = false;
  rig.add(handle);
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.16, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xced4da, roughness: 0.35, metalness: 0.3 })
  );
  head.position.set(0.42, 1.6, 0.48);
  head.castShadow = false;
  rig.add(head);
  rig.visible = false;
  return rig;
}

function buildSkillRig(botId) {
  const spec = JOB_SKILLS[botId] || JOB_SKILLS.nanny;
  const rig = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: spec.color,
    roughness: 0.45,
    emissive: spec.color,
    emissiveIntensity: 0.12
  });
  const tool = new THREE.Group();
  tool.name = 'tool';
  const put = (geo, x, y, z, rx) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    if (rx) mesh.rotation.x = rx;
    mesh.castShadow = false;
    tool.add(mesh);
    return mesh;
  };
  if (spec.shape === 'staff') {
    put(new THREE.CylinderGeometry(0.035, 0.05, 1.35, 6), 0.42, 1.2, 0.5);
    put(new THREE.OctahedronGeometry(0.16), 0.42, 1.92, 0.5);
  } else if (spec.shape === 'brush') {
    put(new THREE.CylinderGeometry(0.03, 0.04, 0.9, 6), 0.4, 1.15, 0.5);
    put(new THREE.ConeGeometry(0.1, 0.28, 6), 0.4, 1.65, 0.5);
  } else if (spec.shape === 'board') {
    put(new THREE.BoxGeometry(0.46, 0.32, 0.06), 0.4, 1.25, 0.55);
    put(new THREE.BoxGeometry(0.46, 0.08, 0.08), 0.4, 1.46, 0.55);
  } else if (spec.shape === 'tag') {
    put(new THREE.BoxGeometry(0.36, 0.28, 0.05), 0.4, 1.2, 0.55);
    put(new THREE.TorusGeometry(0.06, 0.02, 6, 8), 0.4, 1.38, 0.6);
  } else if (spec.shape === 'lantern') {
    put(new THREE.CylinderGeometry(0.025, 0.025, 0.35, 5), 0.38, 1.45, 0.45);
    put(new THREE.SphereGeometry(0.16, 8, 8), 0.38, 1.15, 0.45);
  } else if (spec.shape === 'wisp') {
    put(new THREE.SphereGeometry(0.12, 8, 8), 0.28, 1.2, 0.6);
    put(new THREE.SphereGeometry(0.08, 6, 6), 0.48, 1.35, 0.7);
    put(new THREE.SphereGeometry(0.07, 6, 6), 0.18, 1.4, 0.55);
  } else if (spec.shape === 'scan') {
    put(new THREE.TorusGeometry(0.16, 0.03, 6, 12), 0.35, 1.25, 0.6);
    put(new THREE.BoxGeometry(0.06, 0.06, 0.55), 0.35, 1.25, 0.85);
  } else if (spec.shape === 'wrench') {
    put(new THREE.BoxGeometry(0.08, 0.7, 0.08), 0.4, 1.15, 0.5);
    put(new THREE.BoxGeometry(0.28, 0.1, 0.1), 0.4, 1.5, 0.5);
  } else if (spec.shape === 'scroll') {
    put(new THREE.CylinderGeometry(0.1, 0.1, 0.55, 8), 0.4, 1.2, 0.5, Math.PI / 2);
  } else if (spec.shape === 'kick') {
    put(new THREE.BoxGeometry(0.22, 0.14, 0.42), 0.16, 0.32, 0.5);
  } else if (spec.shape === 'spyglass') {
    put(new THREE.CylinderGeometry(0.1, 0.06, 0.55, 8), 0.4, 1.3, 0.62, Math.PI / 2);
    put(new THREE.TorusGeometry(0.1, 0.02, 6, 12), 0.4, 1.3, 0.9);
  } else if (spec.shape === 'book') {
    put(new THREE.BoxGeometry(0.34, 0.08, 0.42), 0.38, 1.15, 0.5);
    put(new THREE.BoxGeometry(0.3, 0.04, 0.36), 0.38, 1.22, 0.5);
  } else {
    put(new THREE.BoxGeometry(0.28, 0.18, 0.1), 0.4, 1.15, 0.55);
    put(new THREE.SphereGeometry(0.06, 6, 6), 0.4, 1.15, 0.64);
  }
  rig.add(tool);
  const burst = new THREE.Group();
  burst.name = 'burst';
  const burstMat = new THREE.MeshBasicMaterial({ color: spec.color });
  for (let i = 0; i < 3; i += 1) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), burstMat);
    puff.position.set(0.05 + i * 0.14, 1.05, 0.75);
    puff.castShadow = false;
    burst.add(puff);
  }
  rig.add(burst);
  rig.visible = false;
  rig.userData.skillName = spec.name;
  return rig;
}

function buildFishingRig() {
  const rig = new THREE.Group();
  // Wooden fishing rod angled forward over the water
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.042, 2.75, 6),
    new THREE.MeshStandardMaterial({ color: 0xc98a4b, roughness: 0.75 })
  );
  rod.position.set(0.32, 1.15, 1.25);
  rod.rotation.x = 1.05;
  rod.castShadow = true;
  rig.add(rod);

  // Thin white fishing line dropping from rod tip to water surface
  const line = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 2.95, 4),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 })
  );
  line.position.set(0.32, 0.36, 2.45);
  rig.add(line);

  // Red & white bobber floating in the sea
  const bobber = new THREE.Group();
  bobber.name = 'bobber';
  const topBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xff4d4f, roughness: 0.3 })
  );
  bobber.add(topBall);
  const botBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
  );
  bobber.add(botBall);
  bobber.position.set(0.32, -1.06, 2.45);
  rig.add(bobber);

  // Animated water ripple ring around bobber
  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(0.16, 0.24, 16),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.set(0.32, -1.05, 2.45);
  ripple.name = 'ripple';
  rig.add(ripple);

  rig.visible = false;
  return rig;
}

function buildGardenRig() {
  const rig = new THREE.Group();
  // Cute green watering can held in right hand + water droplets
  const canMat = new THREE.MeshStandardMaterial({ color: 0x38d9a9, roughness: 0.45 });
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 10), canMat);
  can.position.set(0.45, 0.85, 0.35);
  can.rotation.x = 0.42;
  rig.add(can);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.055, 0.36, 6), canMat);
  spout.position.set(0.45, 0.92, 0.62);
  spout.rotation.x = 1.15;
  rig.add(spout);
  const drops = new THREE.Group();
  drops.name = 'waterDrops';
  const dropMat = new THREE.MeshBasicMaterial({ color: 0x74c0fc, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 4; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 5), dropMat);
    d.position.set(0.45 + (i % 2 ? 0.07 : -0.07), 0.72 - i * 0.14, 0.82 + i * 0.04);
    drops.add(d);
  }
  rig.add(drops);
  rig.visible = false;
  return rig;
}

function buildCarryCrateRig() {
  const rig = new THREE.Group();
  const crate = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.3, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xb6804f, roughness: 0.85 })
  );
  crate.position.set(0, 0.95, 0.56);
  crate.castShadow = true;
  rig.add(crate);

  const itemsMat = new THREE.MeshStandardMaterial({ color: 0xff7b29, roughness: 0.55 });
  const goods = new THREE.Group();
  goods.name = 'crateGoods';
  [[-0.14, 1.14, 0.5], [0.14, 1.14, 0.5], [0, 1.16, 0.64]].forEach(([gx, gy, gz]) => {
    const item = new THREE.Mesh(new THREE.SphereGeometry(0.12, 7, 6), itemsMat);
    item.position.set(gx, gy, gz);
    goods.add(item);
  });
  rig.add(goods);
  rig.userData.itemsMat = itemsMat;
  rig.visible = false;
  return rig;
}

function pickAvailableFishingSpot(excludeEnt = null) {
  const used = new Set(
    botEntities
      .filter(e => e !== excludeEnt && e.currentZone === 'fishing' && e.fishingSpotIdx != null)
      .map(e => e.fishingSpotIdx)
  );
  const free = FISHING_SPOTS.map((_, idx) => idx).filter(i => !used.has(i));
  const pool = free.length ? free : FISHING_SPOTS.map((_, idx) => idx);
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildBotHousesAndCharacters() {
  villageData.bots.forEach(bot => {
    const coord = HOUSE_COORDS[bot.id] || { x: 0, z: 0, rot: 0 };
    const house = buildHouse(bot, coord);
    const mesh = buildChibiMesh(bot);
    const fishingRig = buildFishingRig();
    const gardenRig = buildGardenRig();
    const carryRig = buildCarryCrateRig();
    const digRig = buildDigRig();
    const skillRig = buildSkillRig(bot.id);
    mesh.add(fishingRig);
    mesh.add(gardenRig);
    mesh.add(carryRig);
    mesh.add(digRig);
    mesh.add(skillRig);

    const homePos = new THREE.Vector3(
      coord.x + Math.sin(coord.rot) * 2.6,
      0,
      coord.z + Math.cos(coord.rot) * 2.6
    );
    const bedPos = new THREE.Vector3(coord.x, 0, coord.z);
    mesh.position.copy(homePos);

    const labelEl = document.createElement('div');
    labelEl.className = 'floating-label';
    labelEl.innerHTML = `
      <div class="speech-bubble" style="display:none;"></div>
      <div class="name-pill ${bot.focus ? 'focus-bot' : ''}">
        <span class="status-dot ${bot.status}"></span>
        <span>${bot.name}</span>
        ${bot.status === 'live' ? '<span class="live-tag">LIVE</span>' : ''}
      </div>
      <div class="hp-bar"><i></i></div>
    `;
    labelEl.addEventListener('click', () => handleSceneClick({ clickType: 'bot', id: bot.id }));
    labelsLayer.appendChild(labelEl);

    const entity = {
      bot,
      house,
      mesh,
      fishingRig,
      gardenRig,
      carryRig,
      digRig,
      skillRig,
      carrying: null,
      homePos,
      bedPos,
      indoors: false,
      targetPos: homePos.clone(),
      waypoints: [],
      faceRot: null,
      fishingSpotIdx: null,
      currentZone: null,
      activityText: bot.status === 'live' ? bot.liveTask : 'เดินเล่นหน้าบ้าน',
      state: bot.status === 'live' ? 'working' : 'idle',
      nextDecisionAt: 2 + Math.random() * 6,
      speechTimer: 0,
      walkPhase: Math.random() * 10,
      hp: 100,
      hpMax: 100,
      healing: false,
      mineSwing: 0,
      skillT: 0,
      aimX: null,
      aimZ: null,
      digRock: null,
      labelEl,
      bubbleEl: labelEl.querySelector('.speech-bubble'),
      pillEl: labelEl.querySelector('.name-pill'),
      hpFill: labelEl.querySelector('.hp-bar i'),
      hpWrap: labelEl.querySelector('.hp-bar')
    };

    botEntities.push(entity);
  });

  // Start with Cookie already relaxing & fishing on the pier and Vivi walking out to join!
  const cookieEnt = botEntities.find(e => e.bot.id === 'cookie');
  if (cookieEnt) {
    const sp = FISHING_SPOTS[1];
    cookieEnt.mesh.position.set(sp.x, PIER_Y, sp.z);
    cookieEnt.targetPos.set(sp.x, PIER_Y, sp.z);
    cookieEnt.waypoints = [];
    cookieEnt.faceRot = sp.rot;
    cookieEnt.fishingSpotIdx = 1;
    cookieEnt.currentZone = 'fishing';
    cookieEnt.state = 'visiting';
    cookieEnt.activityText = PUBLIC_ZONES.fishing.activityText;
    cookieEnt.nextDecisionAt = 28;
  }
  const viviEnt = botEntities.find(e => e.bot.id === 'vivi');
  if (viviEnt) {
    const sp = FISHING_SPOTS[2];
    viviEnt.mesh.position.set(0, PIER_Y, PIER_START_Z + 4.0);
    viviEnt.faceRot = sp.rot;
    viviEnt.fishingSpotIdx = 2;
    viviEnt.currentZone = 'fishing';
    viviEnt.state = 'visiting';
    viviEnt.activityText = PUBLIC_ZONES.fishing.activityText;
    setBotDestination(viviEnt, new THREE.Vector3(sp.x, PIER_Y, sp.z));
    viviEnt.nextDecisionAt = 32;
  }

  // Start with Lala tending the vegetable garden & Runny carrying fresh harvest to sell at the market!
  const lalaEnt = botEntities.find(e => e.bot.id === 'lala');
  if (lalaEnt) {
    lalaEnt.mesh.position.set(-13.8, 0, 11.4);
    lalaEnt.targetPos.set(-13.8, 0, 11.4);
    lalaEnt.waypoints = [];
    lalaEnt.faceRot = Math.PI;
    lalaEnt.currentZone = 'farm';
    lalaEnt.state = 'visiting';
    lalaEnt.activityText = 'รดน้ำและเก็บผักในสวน 🥕';
    lalaEnt.nextDecisionAt = 16;
  }
  const runnyEnt = botEntities.find(e => e.bot.id === 'runny');
  if (runnyEnt) {
    runnyEnt.carrying = { ...PRODUCE_CATALOG.veggie };
    runnyEnt.mesh.position.set(-8.5, 0, 10.5);
    runnyEnt.currentZone = 'market';
    runnyEnt.state = 'visiting';
    runnyEnt.activityText = `เอา${runnyEnt.carrying.label}ไปขายที่ร้าน`;
    setBotDestination(runnyEnt, new THREE.Vector3(PUBLIC_ZONES.market.x - 0.5, 0, PUBLIC_ZONES.market.z + 2.8));
    runnyEnt.faceRot = Math.PI - 0.35;
    runnyEnt.nextDecisionAt = 24;
  }

  // Start with Neon sitting at a table in the Grand Tavern so the Tavern Owner immediately serves & chats!
  const neonEnt = botEntities.find(e => e.bot.id === 'neon');
  if (neonEnt) {
    const seat = TAVERN_SEATS[1];
    neonEnt.mesh.position.set(seat.x, TAVERN_DECK_Y, seat.z);
    neonEnt.targetPos.set(seat.x, TAVERN_DECK_Y, seat.z);
    neonEnt.waypoints = [];
    neonEnt.faceRot = seat.rot;
    neonEnt.tavernSeatIdx = 1;
    neonEnt.currentZone = 'tavern';
    neonEnt.state = 'visiting';
    neonEnt.activityText = 'นั่งรออาหารในโรงเตี๊ยม 🍲';
    neonEnt.nextDecisionAt = 28;
  }

  updateLiveCounter();
}

// =========================================================
// VILLAGE NPCs (TAVERN OWNER & MARKET SHOPKEEPER)
// =========================================================
function registerNpc(cfg) {
  const labelEl = document.createElement('div');
  labelEl.className = 'floating-label npc-label';
  labelEl.innerHTML = `
    <div class="speech-bubble npc-bubble" style="display:none;"></div>
    <div class="name-pill npc-pill">
      <span>${cfg.badge}</span>
    </div>
  `;
  labelEl.addEventListener('click', () => handleSceneClick({ clickType: 'npc', id: cfg.id }));
  labelsLayer.appendChild(labelEl);

  npcEntities.push({
    ...cfg,
    targetLocal: cfg.homeLocal.clone(),
    waypoints: [],
    faceRot: 0,
    mode: 'idle', // 'idle' | 'patrol' | 'serving' | 'greeting'
    activityText: cfg.id === 'tavern_owner' ? 'เตรียมซุปและเครื่องดื่มหลังบาร์' : 'จัดแผงผักผลไม้หน้าร้าน',
    nextDecisionAt: cfg.id === 'tavern_owner' ? 1.5 : 2.5,
    walkPhase: Math.random() * 10,
    speechTimer: 0,
    waveTimer: 0,
    interactingBot: null,
    servedBotIds: new Map(), // botId -> cooldown timestamp
    recentInteractions: [],
    labelEl,
    bubbleEl: labelEl.querySelector('.speech-bubble')
  });
}

function showNpcSpeech(npc, text, seconds = 5.2) {
  if (!npc || !npc.bubbleEl) return;
  npc.bubbleEl.textContent = text;
  npc.bubbleEl.style.display = 'block';
  npc.speechTimer = seconds;
}

function recordNpcInteraction(npc, text) {
  npc.recentInteractions.unshift(text);
  if (npc.recentInteractions.length > 8) npc.recentInteractions.pop();
}

function setNpcDestination(npc, destLocal, faceRot = null) {
  npc.targetLocal.copy(destLocal);
  npc.faceRot = faceRot;
  const pos = npc.mesh.position;
  const pts = [];

  if (npc.id === 'tavern_owner') {
    // Route around the bar counter (counter spans x: -1.1..3.5, z: -2.9..-2.1)
    const startBehindBar = pos.z < -2.6;
    const endBehindBar = destLocal.z < -2.6;
    if (startBehindBar !== endBehindBar) {
      const viaX = (pos.x + destLocal.x) < 1.2 ? -1.65 : 4.05;
      pts.push(new THREE.Vector3(viaX, npc.floorY, startBehindBar ? -3.15 : -1.75));
      pts.push(new THREE.Vector3(viaX, npc.floorY, endBehindBar ? -3.15 : -1.75));
    }
  } else if (npc.id === 'market_keeper') {
    // Route around the right side of the sales counter & display crates (z: 0.0..2.1)
    const startBehind = pos.z < 0.0;
    const endBehind = destLocal.z < 0.0;
    if (startBehind !== endBehind) {
      const sideX = 3.15;
      if (startBehind) {
        pts.push(new THREE.Vector3(2.35, npc.floorY, -0.55));
        pts.push(new THREE.Vector3(sideX, 0.05, -0.55));
        pts.push(new THREE.Vector3(sideX, 0.05, 2.55));
      } else {
        pts.push(new THREE.Vector3(sideX, 0.05, 2.55));
        pts.push(new THREE.Vector3(sideX, 0.05, -0.55));
        pts.push(new THREE.Vector3(2.35, npc.floorY, -0.55));
      }
    }
  }

  pts.push(destLocal.clone());
  npc.waypoints = pts;
}

function interactMarketSale(ent, sold) {
  const keeper = npcEntities.find(n => n.id === 'market_keeper');
  if (!keeper) return;

  keeper.interactingBot = ent;
  keeper.mode = 'greeting';
  keeper.waveTimer = 2.6;
  keeper.servedBotIds.set(ent.bot.id, clock.elapsedTime);

  // Move to the main counter facing the bot
  setNpcDestination(keeper, new THREE.Vector3(0.0, keeper.floorY, -0.55), 0);
  keeper.activityText = `รับซื้อ${sold.label}จาก ${ent.bot.name}`;
  keeper.nextDecisionAt = 6.5;

  let reply = `รับซื้อ${sold.label}จาก ${ent.bot.name} เรียบร้อย! +${sold.price} เหรียญจ้า!`;
  if (sold.type === 'fish') {
    reply = `ปลาสดตัวโตมาก ${ent.bot.name}! ลุงให้ +${sold.price} เหรียญเลย! 🐟`;
  } else if (sold.type === 'fruit') {
    reply = `ผลไม้หอมหวานจัง ${ent.bot.name}! นี่ +${sold.price} เหรียญจ้า! 🍎`;
  } else {
    reply = `ผักจากสวน ${ent.bot.name} กรอบสดมาก! รับไป +${sold.price} เหรียญ! 🥕`;
  }
  setTimeout(() => {
    showNpcSpeech(keeper, reply, 5.4);
  }, 900);
  recordNpcInteraction(keeper, `รับซื้อ ${sold.label} จาก ${ent.bot.name} (+${sold.price} 🪙)`);
}

function pickNextNpcRoutine(npc, elapsed) {
  if (npc.id === 'tavern_owner') {
    // 1. Check for any seated / visiting bot inside the tavern who hasn't been served recently
    const guests = botEntities.filter(e => {
      if (e.indoors || e.currentZone !== 'tavern') return false;
      const distToTarget = Math.hypot(e.targetPos.x - e.mesh.position.x, e.targetPos.z - e.mesh.position.z);
      if (distToTarget > 1.2) return false;
      const last = npc.servedBotIds.get(e.bot.id) || -999;
      return (elapsed - last) > 22;
    });

    if (guests.length > 0) {
      const guest = guests[Math.floor(Math.random() * guests.length)];
      const seat = guest.tavernSeatIdx != null ? TAVERN_SEATS[guest.tavernSeatIdx] : null;
      let servePt;
      if (seat) {
        servePt = new THREE.Vector3(seat.serveLocal.x, npc.floorY, seat.serveLocal.z);
      } else {
        const localGuest = npc.parentGroup.worldToLocal(guest.mesh.position.clone());
        servePt = new THREE.Vector3(
          THREE.MathUtils.clamp(localGuest.x * 0.72, -3.5, 3.5),
          npc.floorY,
          THREE.MathUtils.clamp(localGuest.z - 0.8, -1.5, 3.2)
        );
      }
      npc.mode = 'serving';
      npc.interactingBot = guest;
      npc.activityText = `กำลังถือถาดไปเสิร์ฟอาหารให้ ${guest.bot.name}`;
      setNpcDestination(npc, servePt, null);
      showNpcSpeech(npc, `รอแป๊บนะครับ ${guest.bot.name} กำลังยกอาหารไปเสิร์ฟ! 🍲`, 4.0);
      npc.nextDecisionAt = 16;
      return;
    }

    // 2. Otherwise patrol tavern tasks (bar, fireplace, dining floor, entrance greeting)
    npc.mode = 'patrol';
    npc.interactingBot = null;
    const spots = [
      { pos: new THREE.Vector3(1.2, npc.floorY, -3.2),  rot: 0,           text: 'ชงเครื่องดื่มและคนซุปหลังเคาน์เตอร์' },
      { pos: new THREE.Vector3(-0.3, npc.floorY, -3.2), rot: 0,           text: 'จัดขวดเครื่องดื่มหลังบาร์' },
      { pos: new THREE.Vector3(-1.9, npc.floorY, -2.5), rot: -Math.PI/2,  text: 'ตรวจไฟเตาผิงและเคี่ยวสตูว์' },
      { pos: new THREE.Vector3(0.0, npc.floorY, 0.2),   rot: 0,           text: 'เดินเช็กความเรียบร้อยรอบโต๊ะ' },
      { pos: new THREE.Vector3(0.4, npc.floorY, 3.35),  rot: 0,           text: 'ยืนต้อนรับลูกค้าหน้าโรงเตี๊ยม' }
    ];
    const sp = spots[Math.floor(Math.random() * spots.length)];
    npc.activityText = sp.text;
    setNpcDestination(npc, sp.pos, sp.rot);
    if (Math.random() < 0.45 && npc.speechTimer <= 0) {
      showNpcSpeech(npc, npc.idleLines[Math.floor(Math.random() * npc.idleLines.length)], 4.5);
    }
    npc.nextDecisionAt = 8 + Math.random() * 6;
    return;
  }

  if (npc.id === 'market_keeper') {
    // 1. If a bot is arriving at or browsing the market, greet them at the counter!
    const shoppers = botEntities.filter(e => {
      if (e.indoors || e.currentZone !== 'market') return false;
      const d = Math.hypot(e.mesh.position.x - PUBLIC_ZONES.market.x, e.mesh.position.z - PUBLIC_ZONES.market.z);
      return d < 5.5;
    });
    if (shoppers.length > 0) {
      const shopper = shoppers[0];
      const last = npc.servedBotIds.get(shopper.bot.id) || -999;
      npc.mode = 'greeting';
      npc.interactingBot = shopper;
      setNpcDestination(npc, new THREE.Vector3(0.0, npc.floorY, -0.55), 0);
      npc.activityText = `ต้อนรับ ${shopper.bot.name} ที่หน้าร้าน`;
      if (!shopper.carrying && (elapsed - last) > 18) {
        npc.servedBotIds.set(shopper.bot.id, elapsed);
        npc.waveTimer = 2.4;
        const greetings = [
          `แวะมาเลือกผักสด ๆ มั้ย ${shopper.bot.name}? วันนี้หวานกรอบมาก!`,
          `ยินดีต้อนรับจ้า ${shopper.bot.name}! มีแอปเปิ้ลกับปลาสดเพิ่งลงเลย!`,
          `อ้าว ${shopper.bot.name} แวะมาเดินตลาดเหรอ ลองชิมผลไม้สวนมั้ย?`
        ];
        const botReplies = [
          'น่ากินทุกอย่างเลยค่ะลุงตุ่น! 🥕🍎',
          'ผักสดจริง ๆ ด้วย เดี๋ยวแวะซื้อกลับไปทำอาหารนะ!',
          'เดี๋ยวรอบหน้าตกปลามาขายให้ลุงอีกแน่นอนค่ะ!'
        ];
        showNpcSpeech(npc, greetings[Math.floor(Math.random() * greetings.length)], 5.0);
        setTimeout(() => {
          if (shopper && !shopper.indoors) {
            showBotSpeech(shopper, botReplies[Math.floor(Math.random() * botReplies.length)], 4.8);
          }
        }, 1600);
        recordNpcInteraction(npc, `ชวน ${shopper.bot.name} คุยเรื่องผักผลไม้สด`);
        addFeedItem(`🧑‍🌾 ลุงตุ่นชวน ${shopper.bot.name} คุยที่ร้านขายของ`);
      }
      npc.nextDecisionAt = 7.5;
      return;
    }

    // 2. Otherwise walk between counter, scale, register, and front display crates!
    npc.mode = 'patrol';
    npc.interactingBot = null;
    const spots = [
      { pos: new THREE.Vector3(0.0, npc.floorY, -0.55),  rot: 0,       text: 'ประจำเคาน์เตอร์รอรับซื้อผลผลิต' },
      { pos: new THREE.Vector3(1.35, npc.floorY, -0.55), rot: 0,       text: 'ตรวจยอดเหรียญที่เครื่องคิดเงิน 🪙' },
      { pos: new THREE.Vector3(-1.25, npc.floorY, -0.55),rot: 0,       text: 'เช็กตาชั่งทองเหลืองเตรียมชั่งของ' },
      { pos: new THREE.Vector3(1.5, 0.05, 2.55),         rot: Math.PI, text: 'เดินออกมาจัดแผงแอปเปิ้ลและปลาสดหน้าร้าน' },
      { pos: new THREE.Vector3(-1.35, 0.05, 2.55),       rot: Math.PI, text: 'จัดเรียงลังแครอทและกะหล่ำปลีหน้าร้าน' },
      { pos: new THREE.Vector3(0.1, 0.05, 2.65),         rot: 0,       text: 'ยืนเรียกลูกค้าอยู่หน้าร้านขายของ' }
    ];
    const sp = spots[Math.floor(Math.random() * spots.length)];
    npc.activityText = sp.text;
    setNpcDestination(npc, sp.pos, sp.rot);
    if (Math.random() < 0.45 && npc.speechTimer <= 0) {
      showNpcSpeech(npc, npc.idleLines[Math.floor(Math.random() * npc.idleLines.length)], 4.5);
    }
    npc.nextDecisionAt = 8 + Math.random() * 6;
  }
}

function updateNpcs(dt, elapsed) {
  const projVec = new THREE.Vector3();
  const worldPos = new THREE.Vector3();

  npcEntities.forEach(npc => {
    npc.nextDecisionAt -= dt * (demoMode ? 2.2 : 1.0);

    // Interrupt patrol immediately if a bot with produce arrives near the market
    if (npc.id === 'market_keeper' && npc.mode === 'patrol') {
      const incoming = botEntities.find(e =>
        !e.indoors && e.currentZone === 'market' &&
        Math.hypot(e.mesh.position.x - PUBLIC_ZONES.market.x, e.mesh.position.z - PUBLIC_ZONES.market.z) < 6.0
      );
      if (incoming) npc.nextDecisionAt = 0;
    }

    // Interrupt patrol if a bot sits in the tavern and hasn't been served yet
    if (npc.id === 'tavern_owner' && npc.mode !== 'serving') {
      const unserved = botEntities.find(e => {
        if (e.indoors || e.currentZone !== 'tavern') return false;
        const d = Math.hypot(e.targetPos.x - e.mesh.position.x, e.targetPos.z - e.mesh.position.z);
        const last = npc.servedBotIds.get(e.bot.id) || -999;
        return d < 1.2 && (elapsed - last) > 22;
      });
      if (unserved && npc.nextDecisionAt > 1.2) npc.nextDecisionAt = 1.2;
    }

    if (npc.nextDecisionAt <= 0) pickNextNpcRoutine(npc, elapsed);

    if (npc.speechTimer > 0) {
      npc.speechTimer -= dt;
      if (npc.speechTimer <= 0) npc.bubbleEl.style.display = 'none';
    }
    if (npc.waveTimer > 0) npc.waveTimer -= dt;

    const pos = npc.mesh.position;
    let activeTarget = (npc.waypoints && npc.waypoints.length) ? npc.waypoints[0] : npc.targetLocal;
    let dx = activeTarget.x - pos.x;
    let dz = activeTarget.z - pos.z;
    let dist = Math.hypot(dx, dz);

    while (dist <= 0.16 && npc.waypoints && npc.waypoints.length > 1) {
      npc.waypoints.shift();
      activeTarget = npc.waypoints[0];
      dx = activeTarget.x - pos.x;
      dz = activeTarget.z - pos.z;
      dist = Math.hypot(dx, dz);
    }

    const moving = dist > 0.16;
    if (moving) {
      const step = Math.min(dist, npc.speed * (demoMode ? 1.5 : 1.0) * dt);
      pos.x += (dx / dist) * step;
      pos.z += (dz / dist) * step;
      pos.y = THREE.MathUtils.lerp(pos.y, activeTarget.y, Math.min(1, dt * 10));
      const targetAngle = Math.atan2(dx, dz);
      npc.mesh.rotation.y = targetAngle;
      npc.walkPhase += dt * 10.5;
    } else {
      pos.y = THREE.MathUtils.lerp(pos.y, activeTarget.y, Math.min(1, dt * 10));
      if (npc.interactingBot && !npc.interactingBot.indoors) {
        const guestLocal = npc.parentGroup.worldToLocal(npc.interactingBot.mesh.position.clone());
        npc.mesh.rotation.y = Math.atan2(guestLocal.x - pos.x, guestLocal.z - pos.z);
      } else if (npc.faceRot != null) {
        npc.mesh.rotation.y = npc.faceRot;
      }

      // Tavern Owner arrives at table to serve the bot!
      if (npc.id === 'tavern_owner' && npc.mode === 'serving' && npc.interactingBot) {
        const guest = npc.interactingBot;
        npc.mode = 'greeting';
        npc.waveTimer = 2.6;
        npc.servedBotIds.set(guest.bot.id, elapsed);
        npc.activityText = `เสิร์ฟอาหารและคุยกับ ${guest.bot.name}`;
        npc.nextDecisionAt = 7.5;

        const serveLines = [
          `ซุปเห็ดอุ่น ๆ กับน้ำผลไม้มาเสิร์ฟแล้วครับ ${guest.bot.name}! 🍲`,
          `เมนูพิเศษประจำโรงเตี๊ยมสำหรับ ${guest.bot.name} เลยครับ!`,
          `พักจิบเครื่องดื่มให้หายเหนื่อยก่อนนะ ${guest.bot.name}! 🍺`
        ];
        const guestReplies = [
          'ขอบคุณค่ะเชฟบารอน หอมน่ากินมากเลย! 😋',
          'ว้าว เมนูโปรดเลยค่ะ อร่อยสุด ๆ!',
          'เติมพลังเต็มร้อย เดี๋ยวกลับไปลุยงานต่อได้เลยค่ะ!'
        ];
        showNpcSpeech(npc, serveLines[Math.floor(Math.random() * serveLines.length)], 5.4);
        recordNpcInteraction(npc, `เสิร์ฟอาหารและทักทาย ${guest.bot.name}`);
        addFeedItem(`👨‍🍳 เชฟบารอนยกอาหารไปเสิร์ฟ ${guest.bot.name} ที่โรงเตี๊ยม`);
        setTimeout(() => {
          if (guest && !guest.indoors && guest.currentZone === 'tavern') {
            showBotSpeech(guest, guestReplies[Math.floor(Math.random() * guestReplies.length)], 5.0);
          }
        }, 1600);
      }
    }

    // Props visibility & limb animations
    const { limbs, servingTray, ladle, produceBasket } = npc.mesh.userData;
    if (servingTray) {
      const carryFood = npc.mode === 'serving' || (npc.mode === 'greeting' && npc.waveTimer > 0.6);
      servingTray.visible = carryFood;
      if (ladle) ladle.visible = !carryFood;
    }
    if (produceBasket) {
      produceBasket.visible = npc.id === 'market_keeper' && pos.z > 1.2;
    }

    if (limbs) {
      if (moving) {
        const swing = Math.sin(npc.walkPhase) * 0.65;
        limbs.leftLeg.rotation.x = swing;
        limbs.rightLeg.rotation.x = -swing;
        const holdingTray = (servingTray && servingTray.visible) || (produceBasket && produceBasket.visible);
        if (holdingTray) {
          limbs.leftArm.rotation.x = -0.95;
          limbs.rightArm.rotation.x = -0.95;
        } else {
          limbs.leftArm.rotation.x = -swing * 0.8;
          limbs.rightArm.rotation.x = swing * 0.8;
        }
        pos.y = activeTarget.y + Math.abs(Math.sin(npc.walkPhase)) * 0.055;
      } else {
        limbs.leftLeg.rotation.x = 0;
        limbs.rightLeg.rotation.x = 0;
        if (npc.waveTimer > 0) {
          limbs.rightArm.rotation.x = -2.1 + Math.sin(elapsed * 12) * 0.35;
          limbs.leftArm.rotation.x = -0.25;
        } else {
          const idleBob = Math.sin(elapsed * 3.0 + npc.walkPhase) * 0.14;
          limbs.leftArm.rotation.x = idleBob;
          limbs.rightArm.rotation.x = -idleBob - (npc.id === 'tavern_owner' && pos.z < -2.6 ? 0.45 : 0);
        }
      }
    }

    // Project floating name pill & speech bubble above NPC head (GPU translate3d, no reflow)
    npc.mesh.getWorldPosition(_npcWorldPos);
    const lift = npc.id === 'tavern_owner' ? 3.55 : 2.75;
    _projVec.set(_npcWorldPos.x, _npcWorldPos.y + lift, _npcWorldPos.z).project(camera);
    placeFloatingLabel(npc.labelEl, _projVec, '-100%', 'flex');
  });
}

function placeFloatingLabel(el, projVec, anchorY = '-100%', showDisplay = 'flex') {
  if (projVec.z < 1 && showLabels) {
    const sx = Math.round((projVec.x * 0.5 + 0.5) * window.innerWidth);
    const sy = Math.round((-projVec.y * 0.5 + 0.5) * window.innerHeight);
    if (el._disp !== showDisplay) {
      el.style.display = showDisplay;
      el._disp = showDisplay;
    }
    if (el._sx !== sx || el._sy !== sy) {
      el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, ${anchorY})`;
      el._sx = sx;
      el._sy = sy;
    }
  } else if (el._disp !== 'none') {
    el.style.display = 'none';
    el._disp = 'none';
  }
}

function selectNpc(npc, fly = false) {
  selectedBot = null;
  while (handoffLines.children.length) handoffLines.remove(handoffLines.children[0]);
  document.querySelectorAll('.dock-item').forEach(el => el.classList.remove('selected'));

  const wp = new THREE.Vector3();
  npc.mesh.getWorldPosition(wp);
  if (fly) {
    flyCameraTo(new THREE.Vector3(wp.x + 6.0, wp.y + 6.5, wp.z + 9.0), new THREE.Vector3(wp.x, wp.y + 1.2, wp.z));
  }

  inspTitle.textContent = `${npc.badge} (${npc.name})`;
  inspRole.textContent = npc.role;
  inspBody.innerHTML = `
    <div class="insp-card">
      <div class="insp-label">กำลังทำอะไรอยู่ตอนนี้</div>
      <div><b>📍 ${npc.activityText}</b></div>
      <div style="color:#8a6a52;margin-top:4px;">ประจำโซน: ${PUBLIC_ZONES[npc.zoneId].name}</div>
    </div>
    <div class="insp-card">
      <div class="insp-label">💬 ปฏิสัมพันธ์กับบอทล่าสุด</div>
      <div style="font-size:12px;color:#5c4636;line-height:1.6;">
        ${npc.recentInteractions.length
          ? npc.recentInteractions.slice(0, 6).map(line => `• ${line}`).join('<br/>')
          : '• กำลังรอต้อนรับบอทที่แวะเข้ามาในร้านค่ะ'}
      </div>
    </div>
    <div class="insp-card">
      <button class="primary-btn" id="btn-greet-npc">👋 ทักทาย ${npc.name}</button>
    </div>
  `;

  document.getElementById('btn-greet-npc').addEventListener('click', () => {
    npc.waveTimer = 2.4;
    const line = npc.idleLines[Math.floor(Math.random() * npc.idleLines.length)];
    showNpcSpeech(npc, line, 5.0);
    showToast(`${npc.name} โบกมือทักทายคุณค่ะ!`);
  });

  inspector.classList.remove('hidden');
}

function pickAvailableTavernSeat(ent) {
  const taken = new Set(botEntities.filter(e => e !== ent && e.currentZone === 'tavern' && e.tavernSeatIdx != null).map(e => e.tavernSeatIdx));
  for (let i = 0; i < TAVERN_SEATS.length; i++) {
    if (!taken.has(i)) return i;
  }
  return Math.floor(Math.random() * TAVERN_SEATS.length);
}

function updateLiveCounter() {
  const count = botEntities.filter(e => e.bot.status === 'live').length;
  document.getElementById('live-count').textContent = `LIVE ${count}`;
}

function buildBotDock() {
  botDock.innerHTML = '';
  botEntities.forEach(ent => {
    const btn = document.createElement('button');
    btn.className = 'dock-item';
    btn.dataset.botId = ent.bot.id;
    btn.innerHTML = `
      <span class="dock-dot" style="background:${ent.bot.color}"></span>
      <span>${ent.bot.name}</span>
      ${ent.bot.focus ? '<span style="color:#ffbe55;font-size:10px;">★</span>' : ''}
    `;
    btn.addEventListener('click', () => selectBot(ent, true));
    botDock.appendChild(btn);
  });
}

// =========================================================
// AUTONOMOUS STARDEW-STYLE ROUTINE ENGINE
// =========================================================
function getCurrentHour() {
  const mode = TIME_MODES[timeModeIdx];
  if (demoMode) return demoHour;
  if (mode === 'realtime' && PREVIEW.has('h')) return (Number(PREVIEW.get('h')) || 0) % 24;
  if (mode === 'morning') return 9.0;
  if (mode === 'afternoon') return 14.5;
  if (mode === 'evening') return 18.0;
  if (mode === 'night') return 22.5;
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const bkk = new Date(utcMs + 7 * 3600000);
  return bkk.getHours() + bkk.getMinutes() / 60;
}

function setBotDestination(ent, dest) {
  ent.targetPos.copy(dest);
  const pos = ent.mesh.position;
  const startOnCliff = isOnLighthouseCliff(pos.x, pos.z) || pos.y > 1.2;
  const endOnCliff = isOnLighthouseCliff(dest.x, dest.z);
  const startOnPier = isOnFishingPier(pos.x, pos.z);
  const endOnPier = isOnFishingPier(dest.x, dest.z);

  const stairBot = new THREE.Vector3(0, 0, STAIR_BOTTOM_Z + 0.9);
  const stairTop = new THREE.Vector3(0, LIGHTHOUSE_TOP_Y, STAIR_TOP_Z - 0.8);
  const pierEntry = new THREE.Vector3(0, 0, PIER_START_Z - 0.3);
  const pierNeck = new THREE.Vector3(0, PIER_Y, PIER_NECK_Z);

  const pts = [];
  if (startOnCliff && !endOnCliff) {
    pts.push(stairTop, stairBot);
  }
  if (startOnPier && !endOnPier) {
    if (pos.z > PIER_NECK_Z + 0.4) pts.push(pierNeck);
    pts.push(pierEntry);
  }

  if (endOnCliff && !startOnCliff) {
    pts.push(stairBot, stairTop);
  } else if (endOnPier && !startOnPier) {
    pts.push(pierEntry);
    if (dest.z > PIER_NECK_Z + 0.4) pts.push(pierNeck);
  } else if (startOnPier && endOnPier) {
    if ((pos.z > PIER_NECK_Z + 0.4) !== (dest.z > PIER_NECK_Z + 0.4)) pts.push(pierNeck);
  } else if (!startOnCliff && !endOnCliff && !startOnPier && !endOnPier) {
    const midX = (pos.x + dest.x) * 0.5;
    const midZ = (pos.z + dest.z) * 0.5;
    if (Math.hypot(midX - LIGHTHOUSE_CENTER.x, midZ - LIGHTHOUSE_CENTER.z) < 11.2) {
      const sideX = (pos.x + dest.x) >= 0 ? 11.8 : -11.8;
      pts.push(new THREE.Vector3(sideX, 0, -24));
    }
  }

  // Gate then pad center keeps the walk on the bridge. Same yaw is not involved here; these are world points.
  const annexes = [
    { zone: PUBLIC_ZONES.mine, gate: MINE_GATE, pad: 13 },
    { zone: PUBLIC_ZONES.den, gate: DEN_GATE, pad: 13.5 }
  ];
  annexes.forEach(leg => {
    const startOn = Math.hypot(pos.x - leg.zone.x, pos.z - leg.zone.z) < leg.pad;
    const endOn = Math.hypot(dest.x - leg.zone.x, dest.z - leg.zone.z) < leg.pad + 2;
    if (startOn === endOn) return;
    if (startOn) pts.push(new THREE.Vector3(leg.zone.x, 0, leg.zone.z));
    pts.push(new THREE.Vector3(leg.gate.x, 0, leg.gate.z));
    if (endOn) pts.push(new THREE.Vector3(leg.zone.x, 0, leg.zone.z));
  });

  pts.push(dest.clone());
  ent.waypoints = pts;
}

function giveMineDrop(mon) {
  const free = botEntities.find(e => e.currentZone === 'den' && !e.carrying && e.hp >= 28);
  if (!free) return;
  free.carrying = { ...PRODUCE_CATALOG[mon.boss ? 'gem' : 'fluff'] };
  free.nextDecisionAt = 0;
  free.activityText = `ถือ${free.carrying.label}ไปขายที่ร้าน`;
  showBotSpeech(free, mon.boss ? 'บอสพุดดิ้งแพ้แล้ว เอาแก้วไปขาย!' : `ได้${free.carrying.label}จาก${mon.name}`, 4);
  addFeedItem(`${free.bot.name} ได้${free.carrying.label}จากทุ่งมอน`);
}

function removeMineMon(mon) {
  mon.mesh.traverse(obj => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });
  scene.remove(mon.mesh);
  mon.bar.remove();
}

function updateMine(dt, elapsed) {
  mineRocks.forEach(rock => {
    if (rock.readyIn > 0) {
      rock.readyIn -= dt;
      rock.mesh.scale.setScalar(rock.readyIn <= 0 ? 1 : 0.28);
    }
    const spark = rock.mesh.getObjectByName('spark');
    if (spark && rock.readyIn <= 0) spark.rotation.y = elapsed * 1.5 + rock.phase;
  });

  slimeSpawnIn -= dt;
  if (slimeSpawnIn <= 0) {
    slimeSpawnIn = 8;
    const missing = MONSTER_KINDS.find(kind => !mineMonsters.some(mon => mon.kind === kind && mon.hp > 0));
    if (missing) mineMonsters.push(makeCuteMon(missing));
  }
  bossSpawnIn -= dt;
  const bossAlive = mineMonsters.some(mon => mon.boss && mon.hp > 0);
  if (!bossAlive && bossSpawnIn <= 0) {
    bossSpawnIn = 75;
    mineMonsters.push(makeCuteMon('boss'));
    addFeedItem('บอสพุดดิ้งมงกุฎโผล่ที่ทุ่งมอนแล้ว');
  }

  const fighters = botEntities.filter(ent => ent.currentZone === 'den' && !ent.healing && ent.hp >= 28);
  mineMonsters.forEach(mon => {
    if (mon.hp <= 0) return;
    mon.wander += dt * (mon.pace || 0.4);
    const home = PUBLIC_ZONES.den;
    let tx = mon.homeX + Math.cos(mon.wander) * mon.roam;
    let tz = mon.homeZ + Math.sin(mon.wander) * mon.roam;
    mineMonsters.forEach(other => {
      if (other === mon || other.hp <= 0) return;
      const dx = mon.mesh.position.x - other.mesh.position.x;
      const dz = mon.mesh.position.z - other.mesh.position.z;
      const gapDist = Math.hypot(dx, dz);
      const gap = (mon.boss || other.boss) ? 3.2 : 2.3;
      if (gapDist < gap && gapDist > 0.001) {
        tx += (dx / gapDist) * (gap - gapDist);
        tz += (dz / gapDist) * (gap - gapDist);
      }
    });
    const ox = tx - home.x;
    const oz = tz - home.z;
    const od = Math.hypot(ox, oz);
    if (od > 10.2) {
      tx = home.x + (ox / od) * 10.2;
      tz = home.z + (oz / od) * 10.2;
    }
    const px = mon.mesh.position.x;
    const pz = mon.mesh.position.z;
    mon.mesh.position.x += (tx - px) * Math.min(1, dt * 0.85);
    mon.mesh.position.z += (tz - pz) * Math.min(1, dt * 0.85);
    mon.mesh.position.y = Math.sin(elapsed * 3 + mon.wander) * 0.06;
    mon.stepX = mon.mesh.position.x - px;
    mon.stepZ = mon.mesh.position.z - pz;
    if (mon.bodyMat) mon.bodyMat.emissiveIntensity = Math.max(0, mon.bodyMat.emissiveIntensity - dt * 2.4);
    mon.hitCd -= dt;

    let nearest = null;
    let nearestDist = 99;
    fighters.forEach(ent => {
      const dist = Math.hypot(ent.mesh.position.x - mon.mesh.position.x, ent.mesh.position.z - mon.mesh.position.z);
      if (dist < nearestDist) {
        nearest = ent;
        nearestDist = dist;
      }
    });
    const inReach = nearest && nearestDist < (mon.reach || 2.2) + 0.8;
    if (inReach) {
      // Eyes sit on local +z, same yaw as the bots: atan2(dx, dz).
      mon.mesh.rotation.y = Math.atan2(
        nearest.mesh.position.x - mon.mesh.position.x,
        nearest.mesh.position.z - mon.mesh.position.z
      );
    } else if ((mon.stepX * mon.stepX) + (mon.stepZ * mon.stepZ) > 0.0004) {
      mon.mesh.rotation.y = Math.atan2(mon.stepX, mon.stepZ);
    }
    const reach = mon.reach || 2.2;
    if (nearest && nearestDist < reach && mon.hitCd <= 0) {
      mon.hitCd = mon.boss ? 1.7 : 1.35;
      nearest.hp = Math.max(0, nearest.hp - (mon.dmg || 4));
      if (nearest.hp < 28) {
        nearest.healing = true;
        nearest.nextDecisionAt = 0;
        showBotSpeech(nearest, 'เหลือน้อยแล้ว ไปแช่ออนเซ็นก่อน', 3.2);
      }
    }
  });

  fighters.forEach(ent => {
    let target = null;
    let targetDist = 99;
    mineMonsters.forEach(mon => {
      if (mon.hp <= 0) return;
      const dist = Math.hypot(ent.mesh.position.x - mon.mesh.position.x, ent.mesh.position.z - mon.mesh.position.z);
      const score = mon.boss ? dist - 1.1 : dist;
      if (score < targetDist) {
        target = mon;
        targetDist = dist;
      }
    });
    if (!target) return;
    const reach = target.boss ? 3.6 : 2.45;
    if (targetDist > reach) return;
    ent.mineSwing += dt;
    const skill = JOB_SKILLS[ent.bot.id] || JOB_SKILLS.nanny;
    ent.activityText = `ใช้${skill.name}ใส่${target.name}`;
    const gap = ent.bot.id === 'runny' ? 0.8 : 1.15;
    if (ent.mineSwing < gap) return;
    ent.mineSwing = 0;
    ent.skillT = 0.5;
    ent.aimX = target.mesh.position.x;
    ent.aimZ = target.mesh.position.z;
    target.hp = Math.max(0, target.hp - (target.boss ? 7 : 10));
    if (target.bodyMat) target.bodyMat.emissiveIntensity = 0.7;
  });

  for (let i = mineMonsters.length - 1; i >= 0; i -= 1) {
    const mon = mineMonsters[i];
    const ratio = mon.hp / mon.hpMax;
    mon.fill.style.width = `${Math.max(0, ratio) * 100}%`;
    mon.bar.classList.toggle('low', !mon.boss && ratio < 0.35);
    _projVec.set(mon.mesh.position.x, mon.mesh.position.y + (mon.boss ? 3.3 : 1.25), mon.mesh.position.z).project(camera);
    placeFloatingLabel(mon.bar, _projVec, '-100%', 'block');
    if (mon.hp > 0) continue;
    giveMineDrop(mon);
    if (mon.boss) {
      addFeedItem('บอสพุดดิ้งมงกุฎแพ้แล้ว พักก่อนเกิดใหม่');
      bossSpawnIn = 75;
    }
    removeMineMon(mon);
    mineMonsters.splice(i, 1);
  }
}

function sendBotToOnsen(ent) {
  const zone = PUBLIC_ZONES.onsen;
  ent.healing = true;
  ent.state = 'visiting';
  ent.currentZone = 'onsen';
  ent.faceRot = null;
  setBotDestination(ent, new THREE.Vector3(
    zone.x + (Math.random() - 0.5) * 1.3,
    0,
    zone.z + (Math.random() - 0.5) * 1.3
  ));
  ent.activityText = 'ถอยไปแช่ออนเซ็นเติมพลัง';
  ent.nextDecisionAt = 10;
  addFeedItem(`${ent.bot.name} ถอยไปแช่ออนเซ็นเติมพลัง`);
}

function startDig(ent) {
  const ready = mineRocks.filter(rock => rock.readyIn <= 0);
  const pool = ready.length ? ready : mineRocks;
  const rock = pool[Math.floor(Math.random() * pool.length)];
  if (!rock) return;
  ent.healing = false;
  ent.state = 'visiting';
  ent.currentZone = 'mine';
  ent.faceRot = null;
  ent.digRock = rock;
  ent.mineSwing = 0;
  const gx = MINE_GATE.x - rock.x;
  const gz = MINE_GATE.z - rock.z;
  const glen = Math.hypot(gx, gz) || 1;
  setBotDestination(ent, new THREE.Vector3(
    rock.x + (gx / glen) * 1.4,
    0,
    rock.z + (gz / glen) * 1.4
  ));
  ent.activityText = 'เดินไปขุดหิน';
  ent.nextDecisionAt = 48;
  showBotSpeech(ent, 'ไปขุดหินหาเหรียญนะ', 3.2);
  addFeedItem(`${ent.bot.name} ออกไปขุดหินที่เหมือง`);
}

function startDenParty(leader) {
  const zone = PUBLIC_ZONES.den;
  const mates = botEntities.filter(ent => (
    ent !== leader &&
    ent.state !== 'sleeping' &&
    ent.state !== 'working' &&
    ent.hp >= 45 &&
    !ent.carrying &&
    !ent.healing &&
    ent.currentZone == null
  ));
  mates.sort(() => Math.random() - 0.5);
  const party = [leader, ...mates.slice(0, Math.random() < 0.4 ? 1 : 0)];
  party.forEach((ent, index) => {
    const ang = (index / party.length) * Math.PI * 2;
    const skill = JOB_SKILLS[ent.bot.id] || JOB_SKILLS.nanny;
    ent.healing = false;
    ent.state = 'visiting';
    ent.currentZone = 'den';
    ent.faceRot = null;
    ent.mineSwing = 0;
    setBotDestination(ent, new THREE.Vector3(
      zone.x + Math.cos(ang) * 3.3,
      0,
      zone.z + Math.sin(ang) * 3.3
    ));
    ent.activityText = `ไปใช้${skill.name}ที่ทุ่งมอน`;
    ent.nextDecisionAt = 22;
  });
  showBotSpeech(leader, party.length > 1 ? 'จัดปาร์ตี้ไปทุ่งมอนกัน!' : 'ไปลุยทุ่งมอนคนเดียวนะ', 4);
  addFeedItem(`${leader.bot.name} ชวนปาร์ตี้ ${party.length} ตัวไปทุ่งมอน`);
}

function pickNextRoutine(ent, hour) {
  const bot = ent.bot;
  const prevZone = ent.currentZone;
  ent.faceRot = null;
  ent.fishingSpotIdx = null;
  ent.tavernSeatIdx = null;

  if ((ent.healing && ent.hp < ent.hpMax) || ent.hp < 28) {
    if (ent.currentZone === 'onsen' && ent.healing) {
      ent.nextDecisionAt = 6;
      return;
    }
    sendBotToOnsen(ent);
    return;
  }

  // Harvest loot from fishing or gardening -> take it to sell at the Village Market!
  if (!ent.carrying && prevZone === 'fishing' && Math.random() < 0.85) {
    ent.carrying = { ...PRODUCE_CATALOG.fish };
    showBotSpeech(ent, 'ตกปลาได้แล้ว! เอาไปขายที่ร้านดีกว่า 🐟', 4.5);
  } else if (!ent.carrying && prevZone === 'farm' && Math.random() < 0.85) {
    ent.carrying = Math.random() < 0.55 ? { ...PRODUCE_CATALOG.veggie } : { ...PRODUCE_CATALOG.fruit };
    showBotSpeech(ent, `เก็บ${ent.carrying.label}เต็มตะกร้าเลย เอาไปขายกัน!`, 4.5);
  }

  if (ent.carrying) {
    const m = PUBLIC_ZONES.market;
    ent.state = 'visiting';
    ent.currentZone = 'market';
    ent.faceRot = Math.PI - 0.35;
    setBotDestination(ent, new THREE.Vector3(m.x + (Math.random() - 0.5) * 2.2, 0, m.z + 2.75));
    ent.activityText = `ถือ${ent.carrying.label}ไปขายที่ร้าน`;
    ent.nextDecisionAt = 40;
    addFeedItem(`${bot.name} ถือ${ent.carrying.label}ไปขายที่ร้านขายของ`);
    return;
  }

  if (bot.status === 'live' && Math.random() < 0.65) {
    ent.state = 'working';
    ent.currentZone = null;
    setBotDestination(ent, ent.homePos);
    ent.activityText = bot.liveTask;
    ent.nextDecisionAt = 12 + Math.random() * 12;
    return;
  }

  if ((hour >= 23.5 || hour < 6.0) && !bot.nightOwl && bot.status !== 'live') {
    // Let Cookie occasionally stay up for peaceful midnight fishing so the pier stays alive
    const fishersNow = botEntities.filter(e => e !== ent && e.currentZone === 'fishing').length;
    if (!(bot.id === 'cookie' && fishersNow === 0 && Math.random() < 0.65)) {
      ent.state = 'sleeping';
      ent.currentZone = null;
      setBotDestination(ent, ent.bedPos);
      ent.activityText = 'นอนอยู่ในบ้าน 💤';
      ent.nextDecisionAt = 16 + Math.random() * 14;
      showBotSpeech(ent, 'Zzz... 💤', 5);
      return;
    }
  }

  const diggersNow = botEntities.filter(e => e.currentZone === 'mine').length;
  const fightersNow = botEntities.filter(e => e.currentZone === 'den').length;
  const nightQuiet = hour >= 23.5 || hour < 6;
  if (!nightQuiet && ent.hp >= 45) {
    const outing = Math.random();
    if (diggersNow < 2 && outing < 0.1) {
      startDig(ent);
      return;
    }
    if (fightersNow < 2 && outing >= 0.1 && outing < 0.18) {
      startDenParty(ent);
      return;
    }
  }

  let timePool = [];
  if (hour >= 6 && hour < 11.5) {
    timePool = ['farm', 'farm', 'cafe', 'fishing', 'fishing', 'market'];
  } else if (hour >= 11.5 && hour < 17) {
    timePool = ['fishing', 'fishing', 'farm', 'farm', 'market', 'arcade', 'cafe'];
  } else if (hour >= 17 && hour < 21.5) {
    timePool = ['tavern', 'tavern', 'market', 'fishing', 'onsen', 'cinema'];
  } else {
    timePool = ['lighthouse', 'fishing', 'forest', 'tavern', 'cinema'];
  }

  const gardeners = new Set(['lala', 'runny', 'kaka', 'nanny', 'cookie']);
  const fishersNow = botEntities.filter(e => e !== ent && e.currentZone === 'fishing').length;
  const farmersNow = botEntities.filter(e => e !== ent && e.currentZone === 'farm').length;
  let chosenId;
  if (fishersNow === 0 && bot.favoriteSpots.includes('fishing') && Math.random() < 0.7) {
    chosenId = 'fishing';
  } else if (farmersNow === 0 && gardeners.has(bot.id) && Math.random() < 0.75) {
    chosenId = 'farm';
  } else {
    const extraFarm = gardeners.has(bot.id) ? ['farm', 'farm'] : [];
    const combined = [...bot.favoriteSpots, ...bot.favoriteSpots, ...extraFarm, ...timePool];
    chosenId = combined[Math.floor(Math.random() * combined.length)];
  }
  const zone = PUBLIC_ZONES[chosenId];

  if (zone) {
    const dest = new THREE.Vector3();
    if (zone.id === 'lighthouse') {
      const angle = Math.random() * Math.PI * 2;
      const dist = 3.2 + Math.random() * 4.0;
      dest.set(zone.x + Math.cos(angle) * dist, LIGHTHOUSE_TOP_Y, zone.z + Math.sin(angle) * dist);
    } else if (zone.id === 'fishing') {
      const spotIdx = pickAvailableFishingSpot(ent);
      const sp = FISHING_SPOTS[spotIdx];
      ent.fishingSpotIdx = spotIdx;
      ent.faceRot = sp.rot;
      dest.set(sp.x, PIER_Y, sp.z);
    } else if (zone.id === 'farm') {
      const spots = [
        { x: -16.2, z: 10.0, rot: Math.PI },
        { x: -12.6, z: 10.0, rot: Math.PI },
        { x: -16.0, z: 12.8, rot: 0 },
        { x: -12.2, z: 11.4, rot: -Math.PI / 2 }
      ];
      const sp = spots[Math.floor(Math.random() * spots.length)];
      ent.faceRot = sp.rot;
      dest.set(sp.x, 0, sp.z);
    } else if (zone.id === 'market') {
      ent.faceRot = Math.PI - 0.35;
      dest.set(zone.x + (Math.random() - 0.5) * 2.4, 0, zone.z + 2.8);
    } else if (zone.id === 'tavern') {
      const seatIdx = pickAvailableTavernSeat(ent);
      const seat = TAVERN_SEATS[seatIdx];
      ent.tavernSeatIdx = seatIdx;
      ent.faceRot = seat.rot;
      dest.set(seat.x, TAVERN_DECK_Y, seat.z);
    } else {
      const angle = Math.random() * Math.PI * 2;
      const dist = 1.2 + Math.random() * (zone.radius - 0.6);
      dest.set(zone.x + Math.cos(angle) * dist, zone.y, zone.z + Math.sin(angle) * dist);
    }
    ent.state = 'visiting';
    ent.currentZone = zone.id;
    setBotDestination(ent, dest);
    ent.activityText = zone.activityText;
    ent.nextDecisionAt = (zone.id === 'fishing' || zone.id === 'farm') ? 18 + Math.random() * 12 : 14 + Math.random() * 14;

    if (Math.random() < 0.35) {
      addFeedItem(`${bot.name} แวะไป${zone.activityText}`);
    }
  }
}

function showBotSpeech(ent, text, seconds = 5.5) {
  ent.bubbleEl.textContent = text;
  ent.bubbleEl.style.display = 'block';
  ent.speechTimer = seconds;
}

function triggerSocialChat() {
  for (let i = 0; i < botEntities.length; i++) {
    const a = botEntities[i];
    if (a.state === 'sleeping' || a.speechTimer > 0) continue;
    for (let j = i + 1; j < botEntities.length; j++) {
      const b = botEntities[j];
      if (b.state === 'sleeping' || b.speechTimer > 0) continue;
      if (a.mesh.position.distanceTo(b.mesh.position) < 4.5 && Math.random() < 0.25) {
        const lineA = a.bot.chatLines[Math.floor(Math.random() * a.bot.chatLines.length)];
        const lineB = b.bot.chatLines[Math.floor(Math.random() * b.bot.chatLines.length)];
        showBotSpeech(a, lineA, 5.5);
        setTimeout(() => showBotSpeech(b, lineB, 5.0), 1600);
        const zoneName = a.currentZone ? PUBLIC_ZONES[a.currentZone].name : 'ในหมู่บ้าน';
        addFeedItem(`${a.bot.name} คุยกับ ${b.bot.name} ที่${zoneName}`);
        return;
      }
    }
  }
  const awake = botEntities.filter(e => e.state !== 'sleeping' && e.speechTimer <= 0);
  if (awake.length > 0) {
    const pick = awake[Math.floor(Math.random() * awake.length)];
    const line = pick.bot.chatLines[Math.floor(Math.random() * pick.bot.chatLines.length)];
    showBotSpeech(pick, line, 5.0);
  }
}

// =========================================================
// DREAMY PASTEL DAY / NIGHT LIGHTING CYCLE
// =========================================================
// Each look, and the Bangkok hours it is held or passed through; hours in between are blended.
const look = (sky, fog, sun, sunInt, ambInt, night, tint) => ({
  sky: new THREE.Color(sky), fog: new THREE.Color(fog), sun: new THREE.Color(sun), sunInt, ambInt, night,
  tint: new THREE.Color(...tint)
});
const SKY_PALETTE = {
  dawn:      look(0xf2bcc4, 0xfbd5c2, 0xffc48c, 1.1,  0.74, 0.25, [1.14, 0.9, 0.86]),
  morning:   look(0xb7ecff, 0xd4f4ff, 0xfff3d4, 1.2,  0.95, 0.0,  [1, 1, 1]),
  afternoon: look(0x8fd8ff, 0xc4ecff, 0xfffaf2, 1.28, 1.0,  0.0,  [1, 1, 1]),
  golden:    look(0xbcd3ee, 0xfbd9ae, 0xffd391, 1.3,  0.82, 0.12, [1.16, 0.95, 0.82]),
  evening:   look(0xf4a27e, 0xf6b596, 0xffb76b, 1.25, 0.62, 0.45, [1.3, 0.82, 0.66]),
  dusk:      look(0x6f5f98, 0xa9789a, 0xd39ac4, 0.85, 0.55, 0.75, [0.66, 0.52, 0.72]),
  night:     look(0x1b2848, 0x213259, 0x9ec5ff, 0.62, 0.52, 1.0,  [0.2, 0.3, 0.55])
};
const SKY_TIMELINE = [
  [0, 'night'], [5.0, 'night'], [6.2, 'dawn'], [7.5, 'morning'], [9.5, 'morning'], [11.5, 'afternoon'],
  [15.5, 'afternoon'], [17.0, 'golden'], [18.0, 'evening'], [18.8, 'dusk'], [19.8, 'night'], [24, 'night']
];
const skyNow = look(0, 0, 0, 0, 0, 0, [1, 1, 1]);

function skyAt(hour) {
  let i = 0;
  while (i < SKY_TIMELINE.length - 2 && hour >= SKY_TIMELINE[i + 1][0]) i += 1;
  const [h0, k0] = SKY_TIMELINE[i];
  const [h1, k1] = SKY_TIMELINE[i + 1];
  const t = Math.max(0, Math.min(1, (hour - h0) / (h1 - h0)));
  const a = SKY_PALETTE[k0];
  const b = SKY_PALETTE[k1];
  ['sky', 'fog', 'sun', 'tint'].forEach(k => skyNow[k].copy(a[k]).lerp(b[k], t));
  ['sunInt', 'ambInt', 'night'].forEach(k => { skyNow[k] = a[k] + (b[k] - a[k]) * t; });
  return skyNow;
}

function updateDayNightLighting(hour, force = false) {
  const hh = Math.floor(hour) % 24;
  const mm = Math.floor((hour - Math.floor(hour)) * 60);
  const period = hour >= 6 && hour < 12 ? 'เช้า' : hour < 17 ? 'บ่าย' : hour < 19.5 ? 'เย็น' : 'กลางคืน';
  const clockStr = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} น. · ${period} ${demoMode ? '(DEMO เร่งเวลา)' : ''}`;
  if (clockStr !== lastClockStr) {
    lastClockStr = clockStr;
    document.getElementById('village-clock').textContent = clockStr;
  }

  if (!force && Math.abs(hour - lastLightHour) < 0.015) return;
  lastLightHour = hour;

  const p = skyAt(hour);
  const nightFactor = p.night;
  pathNight = nightFactor;

  const overcast = new THREE.Color(0x8495aa).multiplyScalar(1 - 0.72 * Math.max(0, Math.min(1, (nightFactor - 0.45) / 0.55)));
  const sky = p.sky.clone().lerp(overcast, weatherWet * 0.75);
  const fog = p.fog.clone().lerp(overcast, weatherWet * 0.6);
  scene.background = sky;
  scene.fog.color.copy(fog);
  setSky(sky, fog, p.tint);
  sunLight.color.copy(p.sun);
  sunLight.intensity = p.sunInt * (1 - weatherWet * 0.55);
  ambientLight.intensity = p.ambInt * (1 - weatherWet * 0.2);
  hemiLight.intensity = 0.72 - nightFactor * 0.36;

  const sunAngle = ((hour - 6) / 12) * Math.PI;
  sunLight.position.set(Math.cos(sunAngle) * 44, Math.max(16, Math.sin(sunAngle) * 50), 24);

  if (plazaWarmLight) plazaWarmLight.intensity = nightFactor * 2.4;
  lanternLights.forEach(item => {
    if (item.light) item.light.intensity = nightFactor * 2.2;
    item.mat.emissiveIntensity = 0.3 + nightFactor * 1.45;
    if (item.haloMat) item.haloMat.opacity = nightFactor * 0.38;
  });
  windowMats.forEach(m => {
    m.emissiveIntensity = 0.18 + nightFactor * 1.15;
  });
  if (starsPoints) starsPoints.material.opacity = nightFactor * 0.92;
  // Full night only. Sunset (nightFactor 0.45) stays bright, so fireflies stay hidden.
  if (firefliesPoints) firefliesPoints.visible = nightFactor >= 0.9;
  if (lighthouseBeam) lighthouseBeam.visible = nightFactor > 0.3;
}

function applyQualityMode() {
  renderer.setPixelRatio(perfMode ? Math.min(window.devicePixelRatio, 1.0) : Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.type = perfMode ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = !perfMode;
  const sz = perfMode ? 1024 : 2048;
  if (sunLight && sunLight.shadow) {
    sunLight.shadow.mapSize.set(sz, sz);
    sunLight.shadow.radius = perfMode ? 1.5 : 3;
    if (sunLight.shadow.map) {
      sunLight.shadow.map.dispose();
      sunLight.shadow.map = null;
    }
  }
  renderer.shadowMap.needsUpdate = true;
}

// =========================================================
// INTERACTION, INSPECTOR & HANDOFF ARCS
// =========================================================
function panMap(dt) {
  let x = 0;
  let z = 0;
  if (panKeys.has('w') || panKeys.has('arrowup')) z -= 1;
  if (panKeys.has('s') || panKeys.has('arrowdown')) z += 1;
  if (panKeys.has('a') || panKeys.has('arrowleft')) x -= 1;
  if (panKeys.has('d') || panKeys.has('arrowright')) x += 1;
  if (!x && !z) return;
  cameraAnim = null;
  const speed = (panKeys.has('shift') ? 32 : 18) * dt;
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  forward.y = 0;
  if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
  forward.normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
  const move = new THREE.Vector3();
  move.addScaledVector(forward, -z * speed);
  move.addScaledVector(right, x * speed);
  const next = controls.target.clone().add(move);
  // Shore is about 46. The quarry sits near x=70 and the monster field near x=-66.
  next.x = THREE.MathUtils.clamp(next.x, -88, 90);
  next.z = THREE.MathUtils.clamp(next.z, -48, 68);
  next.y = controls.target.y;
  const applied = next.clone().sub(controls.target);
  controls.target.copy(next);
  camera.position.add(applied);
}

// Upright phones see a narrow slice, so the home view starts farther back there.
function homeCameraPosition() {
  const far = window.innerWidth / window.innerHeight < 0.8 ? 1.6 : 1;
  return new THREE.Vector3(0, 66 * far, 4 + 86 * far);
}

function flyCameraTo(pos, target) {
  cameraAnim = {
    startPos: camera.position.clone(),
    endPos: pos.clone(),
    startTarget: controls.target.clone(),
    endTarget: target.clone(),
    t: 0
  };
}

function clearHandoffArcs() {
  while (handoffLines.children.length) {
    const child = handoffLines.children[0];
    if (child.geometry) child.geometry.dispose();
    if (child.material) child.material.dispose();
    handoffLines.remove(child);
  }
}

function drawHandoffArcs(ent) {
  clearHandoffArcs();
  if (!ent || !ent.bot.handoffs) return;

  ent.bot.handoffs.forEach(targetId => {
    const other = botEntities.find(e => e.bot.id === targetId);
    if (!other) return;
    const p1 = ent.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0));
    const p2 = other.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0));
    const mid = p1.clone().lerp(p2, 0.5);
    mid.y += 4.5;
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const pts = curve.getPoints(20);
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: ent.bot.color, transparent: true, opacity: 0.8 });
    handoffLines.add(new THREE.Line(geo, mat));
  });
}

function handleSceneClick(data) {
  if (data.clickType === 'shrine') {
    const view = shrineView();
    flyCameraTo(view.pos, view.target);
  } else if (data.clickType === 'bot') {
    const ent = botEntities.find(e => e.bot.id === data.id);
    if (ent) selectBot(ent, true);
  } else if (data.clickType === 'npc') {
    const npc = npcEntities.find(n => n.id === data.id);
    if (npc) selectNpc(npc, true);
  } else if (data.clickType === 'zone') {
    const zone = PUBLIC_ZONES[data.id];
    if (zone) selectZone(zone);
  } else if (data.clickType === 'diary') {
    openDiary();
  } else if (festive) {
    festive.click(data);
  }
}

function selectBot(ent, fly = false) {
  selectedBot = ent;
  document.querySelectorAll('.dock-item').forEach(el => {
    el.classList.toggle('selected', el.dataset.botId === ent.bot.id);
  });

  if (fly) {
    const p = ent.mesh.position;
    flyCameraTo(new THREE.Vector3(p.x + 6.5, p.y + 7.5, p.z + 10), new THREE.Vector3(p.x, p.y + 1.1, p.z));
  }

  drawHandoffArcs(ent);

  const b = ent.bot;
  inspTitle.innerHTML = `<span class="dock-dot" style="background:${b.color};width:12px;height:12px;"></span> ${b.name} ${b.status === 'live' ? '<span class="live-tag">LIVE</span>' : ''}`;
  inspRole.textContent = b.role;

  const handoffNames = (b.handoffs || [])
    .map(id => botEntities.find(e => e.bot.id === id)?.bot.name)
    .filter(Boolean);

  const statusText = b.status === 'live' ? 'กำลังทำงาน (LIVE)' : ent.state === 'sleeping' ? 'นอนหลับพักผ่อน' : 'พักผ่อน / เดินเล่น';

  inspBody.innerHTML = `
    <div class="insp-card">
      <div class="insp-label">สถานะตอนนี้</div>
      <div><b>${statusText}</b></div>
      <div style="color:#ffd8a8;margin-top:4px;">📍 ${ent.activityText}</div>
      <div style="color:#a6b1cc;margin-top:4px;">พลัง: <b>${Math.ceil(ent.hp)}/${ent.hpMax}</b></div>
      <div style="color:#a6b1cc;margin-top:4px;">งานเสร็จวันนี้: <b>${b.tasksDoneToday || 0}</b> งาน</div>
    </div>

    <div class="insp-card">
      <div class="insp-label">เหรียญรางวัล & จุดเด่น</div>
      <div class="badge-row">
        ${(b.badges || []).map(bg => `<span class="badge">🏅 ${bg}</span>`).join('')}
      </div>
      ${handoffNames.length ? `<div style="margin-top:8px;color:#a6b1cc;">🤝 ทำงานร่วมกับ: <b style="color:#fff;">${handoffNames.join(', ')}</b></div>` : ''}
    </div>

    <div class="insp-card task-box">
      <div class="insp-label">✉️ ฝากงานให้ ${b.name} (คัดลอกไปวางใน OpenBot)</div>
      <div class="badge-row" style="margin-bottom:6px;">
        ${(b.quickPrompts || []).map(q => `<button class="chip-btn" data-prompt="${q.replace(/"/g, '&quot;')}">${q}</button>`).join('')}
      </div>
      <textarea id="task-input" placeholder="พิมพ์งานที่อยากฝาก ${b.name}..."></textarea>
      <button class="primary-btn" id="btn-copy-cmd">📋 คัดลอกคำสั่งส่งคุย</button>
    </div>
  `;

  inspBody.querySelectorAll('.chip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('task-input').value = btn.dataset.prompt;
    });
  });

  document.getElementById('btn-copy-cmd').addEventListener('click', async () => {
    const val = document.getElementById('task-input').value.trim();
    if (!val) {
      showToast('พิมพ์งานหรือกดเลือกคำสั่งด่วนก่อนนะคะ');
      return;
    }
    const textToCopy = `[ฝากงาน ${b.name}] ${val}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      showToast(`คัดลอกคำสั่งสำหรับ ${b.name} แล้ว! เอาไปวางในห้องแชท OpenBot ได้เลย`);
      showBotSpeech(ent, 'รับทราบค่ะ เดี๋ยวรอดูในห้องแชทนะ!', 4.5);
    } catch {
      showToast('คัดลอกไม่สำเร็จ ลองกด Ctrl+C จากกล่องข้อความนะคะ');
    }
  });

  inspector.classList.remove('hidden');
}

function selectZone(zone) {
  selectedBot = null;
  while (handoffLines.children.length) handoffLines.remove(handoffLines.children[0]);
  document.querySelectorAll('.dock-item').forEach(el => el.classList.remove('selected'));

  flyCameraTo(new THREE.Vector3(zone.x + 8.5, zone.y + 9.5, zone.z + 12.5), new THREE.Vector3(zone.x, zone.y + 1, zone.z));

  const visitors = botEntities.filter(e => e.currentZone === zone.id);
  inspTitle.textContent = zone.name;
  inspRole.textContent = 'สถานที่กิจกรรมบนเกาะ';
  const marketCard = zone.id === 'market' ? `
    <div class="insp-card">
      <div class="insp-label">🪙 ยอดขายผลผลิตของหมู่บ้าน</div>
      <div style="font-size:15px;font-weight:700;color:#ffe066;margin-bottom:6px;">คลังเหรียญหมู่บ้าน: ${MARKET_STATS.coins} เหรียญ</div>
      <div class="badge-row" style="margin-bottom:8px;">
        <span class="badge">🥕 ผัก: ${MARKET_STATS.veggies}</span>
        <span class="badge">🍎 ผลไม้: ${MARKET_STATS.fruits}</span>
        <span class="badge">🐟 ปลาสด: ${MARKET_STATS.fish}</span>
      </div>
      <div class="insp-label">รายการขายล่าสุด</div>
      <div style="font-size:12px;color:#d0d8ea;line-height:1.6;">
        ${MARKET_STATS.recentSales.slice(0, 5).map(s => `• ${s}`).join('<br/>')}
      </div>
    </div>
  ` : '';
  inspBody.innerHTML = `
    <div class="insp-card">
      <div class="insp-label">รายละเอียดโซน</div>
      <div>${zone.desc}</div>
    </div>
    ${marketCard}
    <div class="insp-card">
      <div class="insp-label">บอทที่อยู่ที่นี่ตอนนี้ (${visitors.length} ตัว)</div>
      <div class="badge-row">
        ${visitors.length
          ? visitors.map(v => `<button class="chip-btn" data-visit-bot="${v.bot.id}">${v.bot.name} (${v.activityText})</button>`).join('')
          : '<span style="color:#a6b1cc;">ยังไม่มีใครแวะมาตอนนี้ เดี๋ยวสักพักน้อง ๆ จะเดินมาค่ะ</span>'}
      </div>
    </div>
  `;

  inspBody.querySelectorAll('[data-visit-bot]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ent = botEntities.find(e => e.bot.id === btn.dataset.visitBot);
      if (ent) selectBot(ent, true);
    });
  });

  inspector.classList.remove('hidden');
}

function openDiary() {
  diaryModal.classList.remove('hidden');
}

// =========================================================
// MAIN ANIMATION LOOP
// =========================================================
function animate() {
  requestAnimationFrame(animate);
  try {
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  panMap(dt);
  if (demoMode) demoHour = (demoHour + dt * 0.55) % 24;
  const hour = getCurrentHour();
  updateDayNightLighting(hour);

  if (cameraAnim) {
    cameraAnim.t = Math.min(1, cameraAnim.t + dt * 1.8);
    const ease = 1 - Math.pow(1 - cameraAnim.t, 3);
    camera.position.lerpVectors(cameraAnim.startPos, cameraAnim.endPos, ease);
    controls.target.lerpVectors(cameraAnim.startTarget, cameraAnim.endTarget, ease);
    if (cameraAnim.t >= 1) cameraAnim = null;
  }

  updateCritters(dt, elapsed);
  updateNpcs(dt, elapsed);

  // Drifting fluffy clouds
  clouds.forEach(c => {
    c.angle += c.speed * dt;
    c.group.position.set(Math.cos(c.angle) * c.dist, c.y + Math.sin(elapsed * 0.5 + c.angle) * 0.4, Math.sin(c.angle) * c.dist);
  });

  // Sea, waterfall, boats and other scenery motion
  updateScenery(dt, elapsed, camera);

  if (pathBulbs.length) {
    const glow = 0.16 + pathNight * 0.78;
    pathBulbs.forEach((bulb) => {
      bulb.mat.opacity = glow * (0.62 + 0.38 * Math.sin(elapsed * 2.1 + bulb.phase));
    });
  }

  smokePuffs.forEach(p => {
    const cycle = (elapsed * 0.55 + p.phase) % 3.5;
    p.mesh.position.set(p.baseX + Math.sin(elapsed + p.phase) * 0.25, (p.baseY || 4.4) + cycle * 0.9, p.baseZ);
    p.mesh.scale.setScalar(0.6 + cycle * 0.3);
    p.mesh.material.opacity = Math.max(0, 0.52 - cycle * 0.15);
  });

  steamPuffs.forEach(p => {
    const cycle = (elapsed * 0.45 + p.phase) % 2.8;
    p.mesh.position.set(p.baseX + Math.cos(elapsed + p.phase) * 0.2, 0.45 + cycle * 0.7, p.baseZ);
    p.mesh.scale.setScalar(0.7 + cycle * 0.28);
    p.mesh.material.opacity = Math.max(0, 0.36 - cycle * 0.13);
  });

  if (firefliesPoints && firefliesPoints.visible) {
    const attr = firefliesPoints.geometry.attributes.position;
    const base = firefliesPoints.userData.base;
    for (let i = 0; i < attr.count; i++) {
      const t = elapsed * 0.85 + i * 1.35;
      attr.setXYZ(
        i,
        base[i * 3] + Math.sin(t) * 0.75,
        base[i * 3 + 1] + Math.sin(t * 1.35 + i) * 0.32,
        base[i * 3 + 2] + Math.cos(t * 0.92) * 0.75
      );
    }
    attr.needsUpdate = true;
    firefliesPoints.material.opacity = 0.2 + (Math.sin(elapsed * 7.2) * 0.5 + 0.5) * 0.8;
  }

  if (lighthouseBeam) lighthouseBeam.rotation.y = elapsed * 0.7;
  if (campfireLight) campfireLight.intensity = 1.6 + Math.sin(elapsed * 9.5) * 0.35;
  if (cinemaScreenMat) {
    const hue = (elapsed * 0.05) % 1;
    cinemaScreenMat.emissive.setHSL(hue, 0.62, 0.58);
  }

  updateMine(dt, elapsed);

  simTickTimer += dt;
  if (simTickTimer >= 4.5) {
    simTickTimer = 0;
    if (Math.random() < 0.65) triggerSocialChat();
  }

  const projVec = new THREE.Vector3();
  botEntities.forEach(ent => {
    ent.nextDecisionAt -= dt * (demoMode ? 2.5 : 1.0);
    if (ent.nextDecisionAt <= 0) pickNextRoutine(ent, hour);

    if (ent.speechTimer > 0) {
      ent.speechTimer -= dt;
      if (ent.speechTimer <= 0) ent.bubbleEl.style.display = 'none';
    }

    const pos = ent.mesh.position;
    let activeTarget = (ent.waypoints && ent.waypoints.length) ? ent.waypoints[0] : ent.targetPos;
    let dx = activeTarget.x - pos.x;
    let dz = activeTarget.z - pos.z;
    let dist = Math.hypot(dx, dz);
    while (dist <= 0.45 && ent.waypoints && ent.waypoints.length > 1) {
      ent.waypoints.shift();
      activeTarget = ent.waypoints[0];
      dx = activeTarget.x - pos.x;
      dz = activeTarget.z - pos.z;
      dist = Math.hypot(dx, dz);
    }

    const limbs = ent.mesh.userData.limbs;
    const mixer = ent.mesh.userData.mixer;
    const finalDist = Math.hypot(ent.targetPos.x - pos.x, ent.targetPos.z - pos.z);
    const tuckedIn = ent.state === 'sleeping' && finalDist <= 0.55;
    ent.indoors = tuckedIn;
    ent.mesh.visible = !tuckedIn;
    const moving = dist > 0.45;

    if (moving) {
      const speed = (ent.bot.id === 'runny' ? 4.2 : 2.85) * (demoMode ? 1.5 : 1.0);
      const step = Math.min(dist, speed * dt);
      pos.x += (dx / dist) * step;
      pos.z += (dz / dist) * step;
      ent.mesh.rotation.y = Math.atan2(dx, dz);
      ent.mesh.rotation.x = 0;
      ent.walkPhase += dt * (ent.bot.id === 'runny' ? 14 : 9.5);
    } else {
      ent.mesh.rotation.x = 0;
      if (ent.faceRot != null) {
        ent.mesh.rotation.y = ent.faceRot;
      }
    }
    const groundY = getTerrainHeight(pos.x, pos.z);
    pos.y = THREE.MathUtils.lerp(pos.y, groundY, Math.min(1, dt * 16));

    // Show & animate fishing rod + bobber when sitting on the pier
    const isFishingNow = !moving && !tuckedIn && ent.currentZone === 'fishing';
    if (ent.fishingRig) {
      ent.fishingRig.visible = isFishingNow;
      if (isFishingNow) {
        const bobber = ent.fishingRig.getObjectByName('bobber');
        const ripple = ent.fishingRig.getObjectByName('ripple');
        if (bobber) bobber.position.y = -1.06 + Math.sin(elapsed * 3.8 + ent.walkPhase) * 0.055;
        if (ripple) {
          const pulse = 1 + ((elapsed * 0.9 + ent.walkPhase) % 1) * 1.4;
          ripple.scale.setScalar(pulse);
          ripple.material.opacity = Math.max(0, 0.7 - ((elapsed * 0.9 + ent.walkPhase) % 1) * 0.7);
        }
      }
    }

    // Show watering can animation when tending the garden
    const isGardeningNow = !moving && !tuckedIn && ent.currentZone === 'farm' && !ent.carrying;
    if (ent.gardenRig) {
      ent.gardenRig.visible = isGardeningNow;
      if (isGardeningNow) {
        ent.gardenRig.rotation.x = Math.sin(elapsed * 4.2 + ent.walkPhase) * 0.14;
        const drops = ent.gardenRig.getObjectByName('waterDrops');
        if (drops) drops.position.y = -((elapsed * 1.8 + ent.walkPhase) % 0.45);
      }
    }

    const digging = !moving && !tuckedIn && ent.currentZone === 'mine' && !ent.carrying && !ent.healing;
    if (ent.digRig) {
      ent.digRig.visible = digging;
      if (digging) ent.digRig.rotation.x = Math.sin(elapsed * 8 + ent.walkPhase) * 0.9;
    }
    if (digging && ent.digRock) {
      ent.activityText = 'ขุดหินหาเหรียญ';
      ent.mesh.rotation.y = Math.atan2(ent.digRock.x - pos.x, ent.digRock.z - pos.z);
      ent.mineSwing += dt;
      if (ent.mineSwing >= 1.25) {
        ent.mineSwing = 0;
        ent.carrying = { ...PRODUCE_CATALOG.ore };
        ent.digRock.readyIn = 9;
        ent.activityText = `ถือ${ent.carrying.label}ไปขายที่ร้าน`;
        showBotSpeech(ent, 'ขุดได้หินน่ารัก เอาไปขาย!', 4);
        addFeedItem(`${ent.bot.name} ขุดได้หินน่ารักจากเหมือง`);
        ent.nextDecisionAt = 0;
      }
    }

    const showingSkill = !tuckedIn && ent.currentZone === 'den' && !ent.carrying && !ent.healing;
    if (ent.skillT > 0) ent.skillT = Math.max(0, ent.skillT - dt);
    if (ent.skillRig) {
      ent.skillRig.visible = showingSkill;
      if (showingSkill && ent.aimX != null && ent.skillT > 0) {
        ent.mesh.rotation.y = Math.atan2(ent.aimX - pos.x, ent.aimZ - pos.z);
      }
      if (showingSkill) {
        const tool = ent.skillRig.getObjectByName('tool');
        const burst = ent.skillRig.getObjectByName('burst');
        const t = ent.skillT > 0 ? 1 - ent.skillT / 0.5 : 0;
        if (tool) tool.rotation.x = Math.sin(t * Math.PI) * (ent.bot.id === 'runny' ? -1.35 : 1.15);
        if (burst) burst.scale.setScalar(ent.skillT > 0 ? 0.35 + t * 1.7 : 0.2);
      }
    }

    // Show produce crate when carrying harvest/fish to sell at the market
    if (ent.carryRig) {
      ent.carryRig.visible = !tuckedIn && !!ent.carrying;
      if (ent.carrying && ent.carryRig.userData.itemsMat) {
        ent.carryRig.userData.itemsMat.color.setHex(ent.carrying.color);
      }
    }

    // Complete sale automatically upon arriving at the Village Market counter!
    if (!moving && !tuckedIn && ent.currentZone === 'market' && ent.carrying) {
      const sold = ent.carrying;
      ent.carrying = null;
      MARKET_STATS.coins += sold.price;
      if (sold.type === 'fish') MARKET_STATS.fish += 1;
      else if (sold.type === 'fruit') MARKET_STATS.fruits += 1;
      else if (sold.type === 'ore') MARKET_STATS.ores = (MARKET_STATS.ores || 0) + 1;
      else if (sold.type === 'gem') MARKET_STATS.gems = (MARKET_STATS.gems || 0) + 1;
      else if (sold.type === 'fluff') MARKET_STATS.fluffs = (MARKET_STATS.fluffs || 0) + 1;
      else MARKET_STATS.veggies += 1;
      const saleLine = `${ent.bot.name} ขาย ${sold.label} (+${sold.price} เหรียญ)`;
      MARKET_STATS.recentSales.unshift(saleLine);
      if (MARKET_STATS.recentSales.length > 10) MARKET_STATS.recentSales.pop();
      ent.activityText = `เพิ่งขาย${sold.label} (+${sold.price} 🪙)`;
      showBotSpeech(ent, `ขาย${sold.label}ได้ +${sold.price} เหรียญ! 🪙`, 5.5);
      interactMarketSale(ent, sold);
      addFeedItem(`🪙 ${saleLine}`);
      ent.nextDecisionAt = 7 + Math.random() * 6;
    }

    if (mixer) {
      let clip = 'idle';
      if (tuckedIn) clip = 'idle';
      else if (moving) clip = (ent.bot.id === 'runny' || ent.currentZone === 'forest') ? 'run' : 'walk';
      else if (!moving && ent.state === 'visiting' && SIT_ZONES.has(ent.currentZone)) clip = 'sit';
      playClip(ent, clip);
      mixer.update(dt * (clip === 'run' ? 1.15 : 1));
    } else if (limbs) {
      if (moving) {
        const swing = Math.sin(ent.walkPhase) * 0.55;
        limbs.leftLeg.position.z = 0.04 + swing * 0.22;
        limbs.rightLeg.position.z = 0.04 - swing * 0.22;
        limbs.leftArm.rotation.x = -swing * 0.85;
        limbs.rightArm.rotation.x = swing * 0.85;
        pos.y = groundY + Math.abs(Math.sin(ent.walkPhase)) * 0.08;
      } else {
        limbs.leftLeg.position.z = 0.04;
        limbs.rightLeg.position.z = 0.04;
        const bob = Math.sin(elapsed * 3.2 + ent.walkPhase) * 0.08;
        limbs.leftArm.rotation.x = bob;
        limbs.rightArm.rotation.x = -bob;
      }
    }

    if (ent.mesh.userData.vrm) ent.mesh.userData.vrm.update(dt);

    if (ent.healing && !moving && ent.currentZone === 'onsen') {
      ent.hp = Math.min(ent.hpMax, ent.hp + dt * 22);
      ent.activityText = `แช่ออนเซ็นเติมพลัง ${Math.ceil(ent.hp)}/${ent.hpMax}`;
      if (ent.hp >= ent.hpMax) {
        ent.healing = false;
        ent.nextDecisionAt = 0;
        showBotSpeech(ent, 'พลังเต็มแล้ว ไปต่อได้', 3.5);
      }
    }
    if (ent.hpFill) {
      const ratio = ent.hp / ent.hpMax;
      ent.hpFill.style.width = `${Math.max(0, ratio) * 100}%`;
      ent.hpWrap.classList.toggle('low', ratio < 0.28);
    }

    const labelX = ent.indoors ? ent.bedPos.x : pos.x;
    const labelZ = ent.indoors ? ent.bedPos.z : pos.z;
    _projVec.set(labelX, ent.indoors ? 3.6 : pos.y + 2.55, labelZ).project(camera);
    placeFloatingLabel(ent.labelEl, _projVec, '-100%', 'flex');
  });

  if (festive) {
    const wet = festive.update(dt, elapsed, hour, pathNight);
    if (Math.abs(wet - weatherWet) > 0.03 || (wet !== weatherWet && (wet === 0 || wet === 1))) {
      weatherWet = wet;
      updateDayNightLighting(hour, true);
    }
  }

  zoneLabelEls.forEach(({ zone, el }) => {
    _projVec.set(zone.x, (zone.y || 0) + (zone.labelLift || 4.3), zone.z).project(camera);
    placeFloatingLabel(el, _projVec, '-50%', 'block');
  });

  if (selectedBot) {
    handoffTimer += dt;
    if (handoffTimer >= 0.15) {
      handoffTimer = 0;
      drawHandoffArcs(selectedBot);
    }
  }

  if (perfMode) {
    shadowTimer += dt;
    if (shadowTimer >= 0.08) {
      shadowTimer = 0;
      renderer.shadowMap.needsUpdate = true;
    }
  }

  controls.update();
  if (seaside) seaside.update(elapsed, camera, hour, pathNight, weatherWet);
  renderer.render(scene, camera);
  } catch (err) {
    window.__villageError = String(err && err.stack ? err.stack : err);
  }
}

// =========================================================
// HUD BUTTON EVENTS
// =========================================================
function bindUI() {
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'TEXTAREA' || tag === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'a' || k === 's' || k === 'd' || k === 'shift' || k.startsWith('arrow')) {
      panKeys.add(k);
      if (k !== 'shift') e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => panKeys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => panKeys.clear());

  document.getElementById('btn-reset-cam').addEventListener('click', () => {
    flyCameraTo(homeCameraPosition(), new THREE.Vector3(0, 0, 4));
  });

  document.getElementById('btn-focus-cam').addEventListener('click', () => {
    flyCameraTo(new THREE.Vector3(0, 22, 46), new THREE.Vector3(0, 1.2, 24));
  });

  const btnDemo = document.getElementById('btn-demo');
  btnDemo.addEventListener('click', () => {
    demoMode = !demoMode;
    btnDemo.classList.toggle('active', demoMode);
    showToast(demoMode ? 'เปิดโหมด DEMO เร่งเวลาดูกิจวัตรตลอดวัน!' : 'ปิดโหมด DEMO แล้ว');
  });

  const btnTime = document.getElementById('btn-time-mode');
  btnTime.addEventListener('click', () => {
    demoMode = false;
    btnDemo.classList.remove('active');
    timeModeIdx = (timeModeIdx + 1) % TIME_MODES.length;
    btnTime.textContent = TIME_LABELS[TIME_MODES[timeModeIdx]];
    updateDayNightLighting(getCurrentHour(), true);
    // Refresh waking bots quickly when switching time of day
    botEntities.forEach((ent, i) => {
      if (ent.currentZone !== 'fishing') ent.nextDecisionAt = Math.min(ent.nextDecisionAt, 0.5 + (i % 4) * 0.8);
    });
  });

  const btnLabels = document.getElementById('btn-labels');
  btnLabels.addEventListener('click', () => {
    showLabels = !showLabels;
    btnLabels.classList.toggle('active', showLabels);
  });

  const btnPerf = document.getElementById('btn-perf');
  if (btnPerf) {
    btnPerf.addEventListener('click', () => {
      perfMode = !perfMode;
      btnPerf.classList.toggle('active', perfMode);
      btnPerf.textContent = perfMode ? '⚡ โหมดลื่น' : '✨ โหมดละเอียด';
      applyQualityMode();
      showToast(perfMode ? 'เปิดโหมดภาพลื่นแล้วค่ะ!' : 'เปิดโหมดภาพละเอียด (เงาและคมชัดสูง) แล้วค่ะ');
    });
  }

  document.getElementById('btn-diary').addEventListener('click', openDiary);
  document.getElementById('btn-close-diary').addEventListener('click', () => diaryModal.classList.add('hidden'));
  diaryModal.addEventListener('click', e => {
    if (e.target === diaryModal) diaryModal.classList.add('hidden');
  });

  document.getElementById('btn-close-insp').addEventListener('click', () => {
    inspector.classList.add('hidden');
    selectedBot = null;
    while (handoffLines.children.length) handoffLines.remove(handoffLines.children[0]);
    document.querySelectorAll('.dock-item').forEach(el => el.classList.remove('selected'));
  });

  document.getElementById('btn-reload').addEventListener('click', async () => {
    await loadData();
    botEntities.forEach(ent => {
      const fresh = villageData.bots.find(b => b.id === ent.bot.id);
      if (fresh) {
        ent.bot = fresh;
        ent.pillEl.innerHTML = `
          <span class="status-dot ${fresh.status}"></span>
          <span>${fresh.name}</span>
          ${fresh.status === 'live' ? '<span class="live-tag">LIVE</span>' : ''}
        `;
      }
    });
    updateLiveCounter();
    showToast('รีเฟรชข้อมูลหมู่บ้านจาก village-data.json แล้วค่ะ!');
  });
}

// =========================================================
// BOOTSTRAP
// =========================================================
(async function start() {
  await loadData();
  const clockEl = document.getElementById('village-clock');
  if (clockEl) clockEl.textContent = 'กำลังโหลดโมเดล 3D...';
  await loadVillageModels();
  initScene();
  bindUI();
  const modelNote = ASSETS.characters.length
    ? `โหลดโมเดล 3D จริงแล้ว: บ้าน ${ASSETS.houses.length} แบบ, ตัวละคร ${ASSETS.characters.length} ชุด`
    : 'โหลดโมเดล 3D ไม่ครบ เกาะใช้ตัวปั้นสำรองไปก่อน';
  addFeedItem(modelNote);
  window.__villageReady = {
    houses: ASSETS.houses.length,
    characters: ASSETS.characters.length,
    bush: !!ASSETS.bush
  };
  window.__villageStats = () => {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    let lights = 0, meshes = 0, shadowCasters = 0;
    const byTop = {};
    scene.children.forEach((ch, idx) => {
      let c = 0;
      ch.traverse(o => { if (o.isMesh) c++; });
      if (c >= 15) {
        const key = `${ch.userData?.clickType || ch.type}_${ch.userData?.id || idx}`;
        byTop[key] = (byTop[key] || 0) + c;
      }
    });
    scene.traverse(o => {
      if (o.isLight) lights++;
      if (o.isMesh) { meshes++; if (o.castShadow) shadowCasters++; }
    });
    return {
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      lights, meshes, shadowCasters,
      bakeErrors: window.__bakeErrors || [],
      topGroups: byTop,
      glRenderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    };
  };
  animate();
})();
