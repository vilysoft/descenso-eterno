(() => {
'use strict';
const $ = id => document.getElementById(id), cv = $('cv'), mainCtx = cv.getContext('2d'); let ctx = mainCtx;   // ctx se cambia un momento para dibujar la vista previa del equipo
const TOUCH = matchMedia('(hover: none) and (pointer: coarse)').matches, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const {PI, sin, cos, atan2, hypot, min, max, floor, random, abs} = Math, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + random() * (b - a), ri = (a, b) => floor(rnd(a, b + 1)), pickOf = a => a[floor(random() * a.length)];
if (TOUCH) document.body.classList.add('touch');

// ---------- Pantalla y proyección isométrica (el mundo se mide en baldosas) ----------
let VW, VH, DPR, Z, vw, vh, camX = 0, camY = 0, shake = 0;
const lc = document.createElement('canvas'), lx = lc.getContext('2d');
function resize() {
  DPR = min(devicePixelRatio || 1, 2); VW = innerWidth; VH = innerHeight;
  cv.width = VW * DPR; cv.height = VH * DPR; Z = clamp(min(VW, VH) / 560, .82, 1.7); vw = VW / Z; vh = VH / Z;
  lc.width = Math.ceil(vw / 4); lc.height = Math.ceil(vh / 4);
}
addEventListener('resize', resize); resize();
const px = (x, y) => (x - y) * 32, py = (x, y) => (x + y) * 16;
const toWorld = (sx, sy) => { const a = sx / 32, b = sy / 16; return [(a + b) / 2, (b - a) / 2]; };
const scrAng = (dx, dy) => atan2((dx + dy) * 16, (dx - dy) * 32);

// ---------- Sonido (heredado de Picado Eterno) ----------
let AC = null, muted = false; const lastS = {};
function tone(f1, f2, dur, type, vol, delay = 0) {
  const t0 = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(max(1, f2), t0 + dur);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + dur + .02);
}
const SFX = {
  kick: () => tone(180, 60, .09, 'sine', .22), hit: () => tone(420, 200, .05, 'square', .022), crit: () => { tone(620, 180, .09, 'square', .04); tone(120, 50, .12, 'sine', .2); },
  gold: () => tone(900, 1300, .05, 'triangle', .035), hurt: () => tone(220, 80, .18, 'sawtooth', .07), sweep: () => tone(320, 90, .2, 'triangle', .12), fire: () => { tone(240, 50, .25, 'sawtooth', .06); tone(150, 45, .2, 'sine', .2); },
  boom: () => { tone(90, 30, .4, 'sine', .3); tone(200, 40, .25, 'sawtooth', .05); }, card: () => tone(340, 190, .08, 'triangle', .035), boss: () => { tone(110, 55, 1, 'sawtooth', .09); tone(73, 40, 1.3, 'sine', .2); },
  drink: () => [300, 380, 460].forEach((f, i) => tone(f, f * 1.2, .08, 'sine', .1, i * .08)), level: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .14, 'triangle', .08, i * .07)),
  item: () => tone(500, 740, .1, 'triangle', .06), rare: () => [660, 880].forEach((f, i) => tone(f, f, .16, 'triangle', .07, i * .09)), leg: () => [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, f, .3, 'triangle', .08, i * .09)),
  whistle: () => { tone(2100, 2300, .22, 'sine', .05); tone(2100, 2350, .4, 'sine', .05, .28); }, no: () => tone(140, 110, .1, 'square', .03) };
function sfx(n) { if (muted || !AC) return; const t = AC.currentTime; if (lastS[n] && t - lastS[n] < .05) return; lastS[n] = t; SFX[n](); }
function unlock() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }
let beat = 0; const PAT = [1, 0, 0, .5, 0, 0, 1, 0, .6, 0, 0, .5, 0, .4, .4, 0];   // bombo lejano de la hinchada condenada
setInterval(() => { if (state !== 'play' || panel || muted || !AC) return; const v = PAT[beat++ % 16]; if (v) tone(78, 38, .22, 'sine', v * (G.boss ? .16 : .06)); }, 170);

// ---------- Datos ----------
const ZONES = [
  { cat: 'Primera División', name: 'El Estadio que se Hunde', floor: '#3a3638', alt: '#322e31', grass: ['#2d4a2c', '#274226'], wall: '#5a4a4c', trapo: ['#8fd0ff', '#f6f6f6'], glow: '#ff7a2e', dark: 'rgba(8,4,12,.86)', foes: ['def', 'def', 'ext', 'barra'], boss: 'capitan' },
  { cat: 'La B', name: 'Los Vestuarios Oxidados', floor: '#2f4242', alt: '#293a3b', grass: ['#3c4a28', '#354223'], wall: '#4c5a55', trapo: ['#d1a13a', '#26323a'], glow: '#ffab3d', dark: 'rgba(3,9,12,.87)', foes: ['def', 'ext', 'arq', 'barra', 'cen'], boss: 'arbitro' },
  { cat: 'La C', name: 'El Potrero de Ceniza', floor: '#4a2f2a', alt: '#412823', grass: ['#5a3a2a', '#503224'], wall: '#6b3b30', trapo: ['#c22b2b', '#f0d9b0'], glow: '#ff4a1e', dark: 'rgba(14,3,4,.85)', foes: ['def', 'ext', 'arq', 'ref', 'cen', 'barra'], boss: 'tecnico' },
  { cat: 'La D', name: 'El Noveno Círculo Central', floor: '#33192c', alt: '#2b1425', grass: ['#4a1526', '#401020'], wall: '#5b2546', trapo: ['#e0b23c', '#5a0f1c'], glow: '#ff2e4e', dark: 'rgba(10,1,12,.86)', foes: ['ext', 'arq', 'ref', 'cen', 'cen', 'barra'], boss: 'presi' }];
const zoneOf = f => ZONES[(f - 1) % 4], catOf = f => f <= 4 ? zoneOf(f).cat : 'Subsuelo ' + (f - 4);
const FOES = {
  def: { n: 'Defensor condenado', hp: 26, dmg: 9, sp: 2.3, xp: 6, s: 1, shirt: '#a3262a', shorts: '#e6d9cf' },
  ext: { n: 'Extremo desalmado', hp: 17, dmg: 7, sp: 3.7, xp: 6, s: .9, shirt: '#e0682c', shorts: '#2a1a1a' },
  cen: { n: 'Central de piedra', hp: 85, dmg: 19, sp: 1.6, xp: 16, s: 1.4, shirt: '#5e1a20', shorts: '#201418' },
  arq: { n: 'Arquero en llamas', hp: 24, dmg: 9, sp: 1.9, xp: 9, s: 1.02, shirt: '#b7d93a', shorts: '#1d1f1c', range: 7 },
  ref: { n: 'Juez de línea infernal', hp: 34, dmg: 8, sp: 2.1, xp: 11, s: 1, shirt: '#1c1a1e', shorts: '#1c1a1e', range: 6 },
  barra: { n: 'Barra sin alma', hp: 11, dmg: 5, sp: 3, xp: 3, s: .86, shirt: '#4a4450', shorts: '#30415e' },
  capitan: { n: 'El Capitán Condenado', hp: 620, dmg: 20, sp: 2.5, xp: 110, s: 1.9, shirt: '#6a1f8c', shorts: '#1a1018', boss: ['charge', 'stomp', 'charge'] },
  arbitro: { n: 'El Árbitro Vendido', hp: 700, dmg: 17, sp: 2.4, xp: 150, s: 1.75, shirt: '#17161a', shorts: '#17161a', boss: ['fan', 'ring', 'fan', 'stomp'] },
  tecnico: { n: 'El Técnico Eterno', hp: 780, dmg: 18, sp: 2.1, xp: 200, s: 1.8, shirt: '#2b303c', shorts: '#2b303c', boss: ['summon', 'rain', 'fan', 'rain'] },
  presi: { n: 'El Presidente', hp: 1000, dmg: 21, sp: 2.3, xp: 300, s: 2.1, shirt: '#e8dcc0', shorts: '#201820', boss: ['rain', 'charge', 'ring', 'summon', 'fan'] } };
// Botín según lo difícil que es el rival: chance de dejar algo, calidad (sube la rareza) y niveles extra del objeto
const LOOT = { barra: [.04, .7, 0], ext: [.09, 1, 0], def: [.1, 1, 0], arq: [.13, 1.4, 0], ref: [.17, 1.8, 0], cen: [.28, 2.3, 1] };
const MODS = { veloz: 'Veloz', bomba: 'Explosivo', duro: 'Blindado', vamp: 'Vampiro' };
// rel: en celular se apunta arrastrando y sale al soltar
const SKILLS = {
  pase: { n: 'Pase', cost: 0, cd: 0, ic: '<circle cx="12" cy="12" r="7"/><path d="M12 8l4 3-1.5 4.5h-5L8 11z"/>' },
  barrida: { n: 'Barrida', cost: 0, cd: 2.8, ic: '<path d="M3 18h18M4 14l7-1 9 3M8 9l3 4"/><circle cx="6" cy="7" r="2.4"/>' },
  bidon: { n: 'Bidón', cost: 0, cd: 1, ic: '<path d="M9 3h6v3l2 3v12H7V9l2-3zM7 13h10"/>' },
  tiro: { n: 'Tiro libre', cost: 18, cd: .45, rel: 1, d: 'Un remate en llamas que atraviesa a todos los que encuentra en línea recta.', ic: '<circle cx="17" cy="7" r="4"/><path d="M13 11L3 21M10 8L3 14M16 14l-6 7"/>' },
  rondo: { n: 'Rondo', cost: 30, cd: 9, d: 'Cuatro pelotas giran a tu alrededor 7 segundos y golpean a quien se acerque.', ic: '<circle cx="12" cy="12" r="8" stroke-dasharray="6 4"/><circle cx="12" cy="4" r="2.4"/><circle cx="5" cy="16" r="2.4"/><circle cx="19" cy="16" r="2.4"/>' },
  tres: { n: 'Tres dedos', cost: 22, cd: 1.1, rel: 1, d: 'Dos pelotas con comba salen abiertas, atraviesan a todos y se cruzan justo donde apuntás.', ic: '<path d="M12 22C2 16 3 8 11 4M12 22C22 16 21 8 13 4"/><circle cx="12" cy="4" r="2.4"/>' },
  codazo: { n: 'Codazo', cost: 12, cd: 1.8, d: 'Golpe corto y muy fuerte a los que tenés adelante: los empuja y los marea. A los jefes no los marea.', ic: '<path d="M4 19l7-3 3-7M14 9l-6-3M17 5l3-2M18 10h3M16 14l3 3"/>' },
  spray: { n: 'Spray', cost: 25, cd: 7, rel: 1, d: 'Marcás una línea en el piso durante 5 segundos: quema y frena a los que la pisan.', ic: '<path d="M8 9h7v12H8zM10 9V5h4M17 4l3-1M17 6h4M17 8l3 1M3 13h2"/>' },
  chilena: { n: 'Chilena', cost: 40, cd: 7, rel: 1, d: 'Cae una pelota del cielo, explota en área y deja el piso prendido fuego.', ic: '<path d="M12 3v9M8 9l4 4 4-4M4 20c4-4 12-4 16 0M7 16l-3-3M17 16l3-3"/>' } };
// En estos niveles elegís una técnica. La primera es siempre Tiro libre o Rondo; después, tres al azar entre las que faltan
const PICKS = [3, 5, 8, 11, 14, 17], TEC = ['tiro', 'rondo', 'tres', 'codazo', 'spray', 'chilena'], FIX = ['pase', 'barrida', 'bidon'], BTN = { pase: 'Clic', s0: 'Clic der.', barrida: 'Espacio', s1: 'Q', s2: 'E', bidon: 'F' };
const skOf = k => k[0] === 's' && k.length === 2 ? H.bar[k[1]] : k, owes = () => PICKS.filter(l => l <= H.lv).length > H.sk.length;
function offer() { if (!owes()) return null; if (!H.off || H.off.some(k => H.sk.includes(k))) { const p = TEC.filter(k => !H.sk.includes(k)); if (!H.sk.length) H.off = ['tiro', 'rondo']; else { H.off = []; while (p.length && H.off.length < 3) H.off.push(p.splice(floor(random() * p.length), 1)[0]); } save(); } return H.off; }
function choose(k) { H.sk.push(k); H.off = null; const i = H.bar.indexOf(null); if (i >= 0) H.bar[i] = k; else slotSel = 0; drawBar(); save(); }
const SLOTS = {
  pelota: { n: 'Pelota', ic: SKILLS.pase.ic, b: [], imp: 'dmg' },
  camiseta: { n: 'Camiseta', ic: '<path d="M8 4L3 7l2 5 2-1v9h10v-9l2 1 2-5-5-3c-1 3-7 3-8 0z"/>', b: ['Camiseta gastada', 'Camiseta suplente', 'Camiseta de ceniza', 'Camiseta maldita'], imp: 'life' },
  botines: { n: 'Botines', ic: '<path d="M4 6v9h15c2 0 2-3 0-4l-7-3-2-3zM6 15v4M11 15v4M16 15v4"/>', b: ['Botines rotos', 'Botines de tapones', 'Botines de brasa', 'Botines de hueso'], imp: 'ms' },
  canilleras: { n: 'Canilleras', ic: '<path d="M7 3c3 2 7 2 10 0 1 7 0 13-3 18h-4C7 16 6 10 7 3zM9 9h6M10 14h4"/>', b: ['Canilleras de cartón', 'Canilleras de lata', 'Canilleras de hierro', 'Canilleras de obsidiana'], imp: 'arm' },
  cinta: { n: 'Cinta', ic: '<path d="M4 8c5-3 11-3 16 0v8c-5 3-11 3-16 0zM14 10c-4-2-4 6 0 4"/>', b: ['Cinta deshilachada', 'Cinta de capitán', 'Cinta de luto', 'Cinta del condenado'], imp: 'mana' },
  cabala: { n: 'Cábala', ic: '<path d="M5 3l7 9 7-9M12 12a4 4 0 100 9 4 4 0 000-9z"/>', b: ['Estampita húmeda', 'Medallita del club', 'Herradura negra', 'Diente del Diablo'], imp: 'crit' } };
// clave: [texto, mínimo, máximo, crece con el nivel del objeto, ranuras (vacío = todas)]
const AFF = {
  dmg: ['de daño', 1, 3, 1, ['pelota', 'cinta', 'cabala']], dmgP: ['% de daño', 6, 14, .25, ['pelota', 'cinta', 'cabala']], crit: ['% de crítico', 2, 5, .1, ['pelota', 'cabala', 'botines']], critD: ['% de daño crítico', 10, 24, .3, ['pelota', 'cabala']],
  as: ['% de ritmo de pase', 5, 11, .15, ['pelota', 'cinta', 'botines']], life: ['de vida', 8, 18, 1, ['camiseta', 'canilleras', 'cinta', 'botines']], lifeP: ['% de vida', 4, 9, .15, ['camiseta', 'canilleras']], arm: ['% menos daño recibido', 2, 5, .08, ['camiseta', 'canilleras']],
  reg: ['de vida por segundo', 1, 2, .2, ['camiseta', 'canilleras', 'cabala']], lok: ['de vida por rival', 1, 3, .25, ['pelota', 'cinta', 'cabala']], ms: ['% de velocidad', 4, 9, .1, ['botines']], mana: ['de aliento', 6, 14, .5, ['camiseta', 'cinta', 'cabala']],
  manaR: ['% de recarga de aliento', 8, 18, .3, ['cinta', 'camiseta', 'cabala']], area: ['% de área', 5, 12, .2, ['canilleras', 'pelota']], cdr: ['% menos de espera', 4, 8, .1, ['botines', 'cinta']], tiroP: ['% de daño de Tiro libre y Tres dedos', 12, 26, .6, ['pelota', 'botines']],
  rondoP: ['% de daño de Rondo', 12, 26, .6, ['canilleras', 'cinta']], burn: ['% de prender fuego', 5, 11, .2, ['pelota', 'botines']], mf: ['% de hallazgo', 8, 18, .3, ['cabala', 'camiseta']] };
// Tipos de pelota (el arma): cambian cómo pega el Pase
const BALLS = {
  trapo: { n: 'Pelota de trapo', d: 'Pareja: sale rápido y pega normal.', m: 1, rate: 1, c: '#f6f1e6' },
  pulpo: { n: 'Pelota Pulpo', d: 'De goma: rebota en 2 rivales más, pega 25% menos.', m: .75, rate: 1, bounce: 2, c: '#e0452f' },
  tiento: { n: 'Pelota de tiento', d: 'De cuero duro: atraviesa a todos, sale 20% más lento.', m: 1, rate: .8, pierce: 1, c: '#a5672f' },
  medicinal: { n: 'Pelota medicinal', d: 'Pesadísima: pega el doble y sacude alrededor, sale 45% más lento.', m: 2, rate: .55, blast: 1, c: '#5d4038' } };
const UNIQ = {
  manchada: ['pelota', 'La Pelota Manchada', 'El Pase rebota en 2 rivales más.'], oro: ['pelota', 'El Gol de Oro', 'Tus críticos explotan y dañan alrededor.'], potrero: ['botines', 'Botines del Potrero', 'La Barrida deja un camino de fuego.'],
  sponsor: ['camiseta', 'Camiseta sin Sponsor', 'Con menos de media vida pegás 45% más.'], hueso: ['canilleras', 'Canilleras de Hueso Ajeno', 'Cuando te pegan, estallás y dañás alrededor.'], ultimo: ['cinta', 'Cinta del Último Capitán', 'Dos pelotas de Rondo te acompañan siempre.'],
  abuela: ['cabala', 'La Cábala de la Abuela', 'Una vez por minuto, un golpe mortal te deja con 30% de vida.'], doble: ['cinta', 'Doble Cinco', 'El Tiro libre sale con 2 pelotas más.'] };
const RN = ['Común', 'Mágica', 'Rara', 'Legendaria'], RC = ['var(--r0)', 'var(--r1)', 'var(--r2)', 'var(--r3)'], RH = ['#d9d2cc', '#7db4ff', '#ffdf5e', '#ff8a2e'];
const SUF = ['del Ascenso Negado', 'del Penal Errado', 'de la Última Fecha', 'del Gol en Contra', 'de la Tribuna Vacía', 'del Alargue Eterno', 'del Hincha Muerto', 'de la Mano Negra'], MSUF = ['del Suplente', 'del Utilero', 'de la Reserva', 'del Alcanzapelotas', 'del Potrero'];
// Pizarra: posición en la cancha, efecto y conexiones
const TREE = {
  arq: [50, 128, 'Arranque', {}, []],
  cen1: [34, 112, 'Dos líneas de cuatro', { life: 20 }, ['arq']], cen2: [66, 112, 'Buen pie', { dmgP: 8 }, ['arq']], vol: [50, 106, 'Pulmón', { mana: 15, manaR: 10 }, ['arq']],
  lat1: [16, 104, 'Marca personal', { arm: 5 }, ['cen1']], lat1b: [14, 86, 'Tercer tiempo', { reg: 2, life: 15 }, ['lat1']], cat: [16, 66, 'Catenaccio', { arm: 25, dmgP: -15 }, ['lat1b'], 1, '25% menos de daño recibido, pero 15% menos de daño.'],
  gar: [32, 92, 'Garra', { lifeP: 10 }, ['cen1']], san: [34, 74, 'Sangre caliente', { lok: 3 }, ['gar']], con: [32, 52, 'Contragolpe', {}, ['san'], 1, 'Después de una Barrida pegás 60% más durante 3 s.'],
  enl: [50, 88, 'Enganche', { cdr: 8 }, ['vol']], ron: [50, 64, 'Toco y me voy', { rondoP: 30, area: 8 }, ['enl']], tik: [50, 40, 'Tiki-taka', {}, ['ron'], 1, 'El Pase rebota una vez más y cada golpe te da 3 más de aliento.'],
  lat2: [84, 104, 'Proyección', { ms: 6 }, ['cen2']], lat2b: [86, 86, 'Desborde', { as: 12 }, ['lat2']], fal: [84, 66, 'Falso 9', {}, ['lat2b'], 1, 'El Pase sale con 3 pelotas en abanico, con 40% menos de daño cada una.'],
  pun: [68, 92, 'Puntería', { crit: 6 }, ['cen2']], com: [66, 74, 'Pegada', { tiroP: 25, burn: 10 }, ['pun']], tod: [68, 52, 'Todos al ataque', { dmgP: 40, lifeP: -25 }, ['com'], 1, '40% más de daño, pero 25% menos de vida.'],
  d1: [32, 30, 'Zurdazo', { dmgP: 15 }, ['con', 'tik']], d2: [68, 30, 'Definición', { critD: 40 }, ['tod', 'tik']], nue: [50, 14, 'El Diez', { dmgP: 20, lifeP: 10, manaR: 25 }, ['d1', 'd2']] };

// Pizarra de técnicas: un nodo chico y dos grandes por técnica. Piden tener la técnica desbloqueada
const TT = {
  tiro1: ['tiro', 'Remate seco', '+25% de daño de Tiro libre.'], tiro2: ['tiro', 'Palo y adentro', 'Al terminar o tocar la pared, la pelota vuelve atravesando a todos otra vez, con 70% del daño.'], tiro3: ['tiro', 'Doblete', 'Al ratito sale un segundo remate con la mitad del daño.'],
  rondo1: ['rondo', 'Posesión', 'El Rondo dura 2 s más y pega 25% más.'], rondo2: ['rondo', 'Rondo de seis', 'Giran 2 pelotas más y pegan más seguido.'], rondo3: ['rondo', 'Despeje', 'Cuando termina, todas las pelotas salen disparadas hacia afuera.'],
  tres1: ['tres', 'Empeine', '+25% de daño de Tres dedos.'], tres2: ['tres', 'Ida y vuelta', 'Las pelotas dan dos vueltas completas y pueden volver a pegarle al mismo rival.'], tres3: ['tres', 'Gol olímpico', 'Donde se cruzan las dos pelotas hay una explosión.'],
  codazo1: ['codazo', 'Codo duro', '+25% de daño de Codazo.'], codazo2: ['codazo', 'Planchazo', 'Pega todo alrededor tuyo y llega 30% más lejos.'], codazo3: ['codazo', 'Roja directa', 'Elimina al instante a los que quedan con menos de 25% de vida. No sirve con jefes.'],
  spray1: ['spray', 'Tubo lleno', 'La línea dura 2,5 s más y quema 25% más.'], spray2: ['spray', 'Doble línea', 'Marcás dos líneas cruzadas en X.'], spray3: ['spray', 'Barrera', 'Las tarjetas y pelotazos rivales se borran al tocar la línea.'],
  chilena1: ['chilena', 'Salto alto', '+25% de daño de Chilena.'], chilena2: ['chilena', 'Repique', 'La pelota pica y explota otra vez con 60% del daño.'], chilena3: ['chilena', 'Tiembla todo', 'La explosión marea 1,5 s a los rivales. A los jefes no.'] };
TEC.forEach((k, i) => { const x = i % 2 ? 75 : 25, y = floor(i / 2) * 49 + 43; TT[k + '1'].push(x, y - 15); TT[k + '2'].push(x - 12, y - 32); TT[k + '3'].push(x + 12, y - 32); });

// ---------- Personaje, objetos y guardado ----------
const KEY = 'descenso-eterno-1'; let H = null, S = null;
const newHero = () => ({ lv: 1, xp: 0, gold: 0, floor: 1, best: 1, pts: 0, tree: { arq: 1 }, eq: {}, inv: [], kills: 0, sk: [], bar: [null, null, null], off: null });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(H)); } catch (e) {} };
function load() { try { const h = JSON.parse(localStorage.getItem(KEY)); if (h && h.lv) { if (!h.sk) { h.sk = h.lv < 3 ? [] : h.lv < 5 ? ['tiro', 'rondo'] : ['tiro', 'rondo', 'chilena']; h.bar = [0, 1, 2].map(i => h.sk[i] || null); } return Object.assign(newHero(), h); } } catch (e) {} return null; }
const xpNeed = l => Math.round(52 * l ** 1.5);
function rollVal(k, il) { const a = AFF[k]; return Math.round(rnd(a[1], a[2]) + a[3] * (il - 1) * rnd(.7, 1)); }
function makeItem(il, boost = 1, minR = 0, slot) {
  const mf = boost * (1 + (S ? S.mf : 0) / 100), r = random() * 100;
  let rar = max(minR, r < 1.6 * mf ? 3 : r < 12 * mf ? 2 : r < 48 * mf ? 1 : 0), u = null;
  if (rar === 3) { u = pickOf(Object.keys(UNIQ).filter(k => !slot || UNIQ[k][0] === slot)); if (u) slot = UNIQ[u][0]; else rar = 2; }
  slot = slot || pickOf(Object.keys(SLOTS)); const D = SLOTS[slot], st = {}; st[D.imp] = rollVal(D.imp, il) + (D.imp === 'dmg' ? 1 : 0);
  const pool = Object.keys(AFF).filter(k => AFF[k][4].includes(slot) && k !== D.imp);
  for (let i = [0, ri(1, 2), ri(3, 4), 4][rar]; i-- && pool.length;) { const k = pool.splice(floor(random() * pool.length), 1)[0]; st[k] = Math.round(rollVal(k, il) * (rar === 3 ? 1.2 : 1)); }
  const w = slot === 'pelota' ? pickOf(Object.keys(BALLS)) : null, base = w ? BALLS[w].n : D.b[min(3, floor((il - 1) / 2))];
  return { w, slot, rar, il, st, u, name: u ? UNIQ[u][1] : rar === 2 ? base + ' ' + pickOf(SUF) : rar === 1 ? base + ' ' + pickOf(MSUF) : base };
}
const price = it => Math.round((5 + it.il * 4) * [1, 2.2, 5, 12][it.rar]);
function calc(h = H) {
  const s = { dmg: 0, dmgP: 0, crit: 5, critD: 60, as: 0, life: 0, lifeP: 0, arm: 0, reg: .6, lok: 0, ms: 0, mana: 0, manaR: 0, area: 0, cdr: 0, tiroP: 0, rondoP: 0, burn: 0, mf: 0, u: {}, k: h.tree };
  const add = o => { for (const k in o) s[k] += o[k]; };
  for (const k in h.tree) if (TREE[k]) add(TREE[k][3]);
  for (const k in h.eq) if (h.eq[k]) { add(h.eq[k].st); if (h.eq[k].u) s.u[h.eq[k].u] = 1; }
  s.arm = min(70, s.arm); s.crit = min(75, s.crit); s.cdr = min(50, s.cdr);
  s.D = (7 + 2 * h.lv + s.dmg) * (1 + s.dmgP / 100); s.L = Math.round((84 + 12 * h.lv + s.life) * (1 + s.lifeP / 100)); s.M = 60 + 3 * h.lv + s.mana; s.MR = 6 * (1 + s.manaR / 100); s.sp = 4.5 * (1 + s.ms / 100); s.ar = 1 + s.area / 100;
  s.w = BALLS[h.eq.pelota && h.eq.pelota.w] || BALLS.trapo;
  s.dps = s.D * 2.6 * s.w.m * s.w.rate * (1 + s.as / 100) * (1 + s.crit / 100 * s.critD / 100); s.ehp = s.L / (1 - s.arm / 100); return s;
}
function refresh() { const o = S; S = calc(); if (G && G.p) { G.p.hp = o ? clamp(G.p.hp / o.L, .01, 1) * S.L : S.L; G.p.mp = min(G.p.mp, S.M); } }

// ---------- Aspecto del 10 según lo que lleva puesto ----------
// Camisetas por calidad de la base: [color, detalle, dibujo, pantalón]. Dibujos: v bastones, h franjas, s banda cruzada, m mitades
const SHIRTS = [
  [['#9fbccb', '#e6e0d0', 'v', '#2a2d33'], ['#a9b98c', '#f0ead6', 'h', '#e6e0d0'], ['#e9e4d6', '#6aa7d8', 's', '#3a4658']],
  [['#2450a8', '#8fd0ff', 'v', '#f4f4f0'], ['#f4f4f0', '#2c6fc2', 's', '#2c6fc2'], ['#1c8a78', '#f0ead6', 'm', '#14302c']],
  [['#6b6673', '#ffd65a', 'h', '#2a272e'], ['#46546b', '#d5deec', 'v', '#d5deec'], ['#7d4aa0', '#e8d6ff', 's', '#2c1a3a']],
  [['#1d1a24', '#8fd0ff', 'v', '#1d1a24'], ['#122028', '#39e0b0', 's', '#39e0b0'], ['#3a1658', '#ffdf5e', 'm', '#17101f']]];
const BOOTS = ['#6b4a32', '#f1f1ea', '#ff9a2e', '#e8dcc0'], GUARDS = ['#c39a62', '#b9c2cb', '#7f8c9c', '#5a3f7a'], BANDS = ['#c8b98a', '#ffdf5e', '#2b2b30', '#c03a8a'], CHARMS = ['#d8d0b8', '#ffd65a', '#8d97a5', '#f6efe0'];
const tierOf = it => min(3, floor((it.il - 1) / 2)), seedOf = it => [...it.name].reduce((n, q) => n + q.charCodeAt(0), it.il);
function look(eq) {
  const o = { shirt: '#8fd0ff', stripe: '#fbfbff', pat: 'v', shorts: '#14181f', skin: '#d9a47c', hair: '#1b1410', sock: '#fbfbff', num: 10, boot: '#141014', ball: '#f6f1e6' }, trim = it => it.rar > 1 ? RH[it.rar] : null;
  if (eq.camiseta) { const it = eq.camiseta, s = SHIRTS[tierOf(it)][seedOf(it) % 3]; [o.shirt, o.stripe, o.pat, o.shorts] = it.u ? ['#fffdf2', null, '', '#fffdf2'] : s; o.sock = it.u ? '#fffdf2' : s[1]; o.trim = trim(it); }
  if (eq.botines) { const it = eq.botines; o.boot = it.u ? '#ff4a1e' : BOOTS[tierOf(it)]; o.sole = it.rar ? RH[it.rar] : null; }
  if (eq.canilleras) { const it = eq.canilleras; o.guard = it.u ? '#f6efe0' : GUARDS[tierOf(it)]; o.gtrim = trim(it); }
  if (eq.cinta) { const it = eq.cinta; o.band = it.rar === 3 ? RH[3] : BANDS[tierOf(it)]; }
  if (eq.cabala) o.charm = eq.cabala.rar > 1 ? RH[eq.cabala.rar] : CHARMS[tierOf(eq.cabala)];
  if (eq.pelota) { o.ball = BALLS[eq.pelota.w] ? BALLS[eq.pelota.w].c : o.ball; o.bglow = trim(eq.pelota); }
  const n = parseInt(o.shirt.slice(1), 16); o.numc = (n >> 16) + (n >> 8 & 255) + (n & 255) > 420 ? '#14181f' : '#ffffff'; return o;
}

// ---------- Generación de la categoría ----------
const N = 82; let G = null, state = 'menu', panel = null;
const at = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? 0 : G.m[floor(y) * N + floor(x)];   // 0 vacío, 1 piso, 2 pasto, 3 lava, 9 pared
const solid = (x, y) => { const t = at(x, y); return t === 0 || t === 9; };
function genMap() {
  const m = G.m = new Uint8Array(N * N), rooms = [], far = (a, b) => hypot(a.cx - b.cx, a.cy - b.cy);
  const put = (w, h, tries, kind) => { for (; tries--;) { const r = { x: ri(2, N - w - 3), y: ri(2, N - h - 3), w, h, kind }; r.cx = r.x + w / 2; r.cy = r.y + h / 2;
    if (rooms.some(o => r.x < o.x + o.w + 3 && o.x < r.x + w + 3 && r.y < o.y + o.h + 3 && o.y < r.y + h + 3)) continue; rooms.push(r); return r; } };
  const B = put(17, 13, 50, 'boss');
  for (let i = 0; i < 18; i++) put(ri(7, 12), ri(7, 11), 80, random() < .45 ? 'cancha' : 'sala');
  const others = rooms.filter(r => r !== B).sort((a, b) => far(b, B) - far(a, B)), st = others[0]; st.kind = 'inicio';
  for (const r of rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) m[y * N + x] = r.kind === 'cancha' || r.kind === 'boss' ? 2 : 1;
  const dig = (a, b) => { let x = floor(a.cx), y = floor(a.cy); const X = floor(b.cx), Y = floor(b.cy), hz = random() < .5;
    const c = () => { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = (y + j) * N + x + i; if (!m[k]) m[k] = 1; } };
    const gx = () => { while (x !== X) { x += Math.sign(X - x); c(); } }, gy = () => { while (y !== Y) { y += Math.sign(Y - y); c(); } }; hz ? (gx(), gy()) : (gy(), gx()); };
  const inn = [st], out = others.slice(1);
  while (out.length) { let bd = 1e9, A, O; for (const a of inn) for (const o of out) if (far(a, o) < bd) { bd = far(a, o); A = a; O = o; } dig(A, O); inn.push(O); out.splice(out.indexOf(O), 1); }
  dig(others.slice(1).sort((a, b) => far(a, B) - far(b, B))[0] || st, B);
  for (const [i, j] of [[1, others.length - 1], [2, floor(others.length / 2)]]) if (others[i] && others[j] && i < j) dig(others[i], others[j]);   // atajos para no volver siempre por el mismo túnel
  for (const r of others) if (G.floor > 1 && r !== st && random() < .55) { let x = ri(r.x + 2, r.x + r.w - 3), y = ri(r.y + 2, r.y + r.h - 3); for (let i = 0; i < 7; i++) { if (x > r.x && y > r.y && x < r.x + r.w - 1 && y < r.y + r.h - 1) m[y * N + x] = 3; random() < .5 ? x += ri(-1, 1) : y += ri(-1, 1); } }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!m[y * N + x]) { let f = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const t = at(x + i, y + j); if (t && t < 9) f = 1; } if (f) m[y * N + x] = 9; }
  G.torch = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (m[y * N + x] === 9) { const R = !solid(x + 1, y) && solid(x - 1, y) , L = !solid(x, y + 1) && solid(x, y - 1); if ((R || L) && (x * 7 + y * 13) % 6 === 0) G.torch.push({ x: x + (R ? 1.06 : .5), y: y + (R ? .5 : 1.06), ph: random() * 9 }); }
  G.rooms = rooms; G.B = B; G.st = st;
}
const hpM = f => 1.2 * 1.45 ** (f - 1), dmM = f => 1.4 * 1.33 ** (f - 1);
function spawn(type, x, y, o = {}) {
  const F = FOES[type], el = o.elite, e = { type, F, x, y, r: .3 * F.s, hp: 0, dmg: F.dmg * dmM(G.floor) * (el ? 1.35 : 1), sp: F.sp * rnd(1.05, 1.3) * (el === 'veloz' ? 1.45 : 1), s: F.s * (el ? 1.25 : 1), xp: F.xp * 1.3 ** (G.floor - 1) * (el ? 4 : 1), elite: el, cd: rnd(.3, 1.5), wind: 0, st: 0, burn: 0, fl: 0, fx: 1, fy: 0, ph: random() * 9, awake: !!o.awake, skin: pickOf(['#9c8f86', '#7f8a7c', '#8d6f68', '#a59a8c']), pat: 0, act: null, kx: 0, ky: 0, minion: o.minion };
  e.hp = e.mhp = F.hp * hpM(G.floor) * (el ? 4.5 : 1); if (F.boss) e.hp = e.mhp = F.hp * 1.35 * 1.55 ** (G.floor - 1); G.foes.push(e); return e;
}
function byPath(s) { const D = new Int16Array(N * N).fill(-1), c = r => floor(r.cy) * N + floor(r.cx), q = [c(s)]; D[q[0]] = 0; for (let i = 0; i < q.length; i++) for (const d of [1, -1, N, -N]) { const n = q[i] + d; if (D[n] < 0 && G.m[n] && G.m[n] < 9) { D[n] = D[q[i]] + 1; q.push(n); } } return [...G.rooms].sort((a, b) => D[c(a)] - D[c(b)]); }
function startFloor(f) {
  H.floor = f; H.best = max(H.best, f); G = { floor: f, z: zoneOf(f), t: 0, foes: [], shots: [], bad: [], drops: [], fx: [], txt: [], haz: [], fires: [], later: [], chests: [], seen: new Uint8Array(N * N), flow: new Int16Array(N * N), ft: 0, boss: null, exit: null, orb: 0, orbA: 0, kills: 0, sum: 0 };
  genMap(); S = calc(); const s = G.st;
  G.p = { x: s.cx, y: s.cy, r: .3, hp: S.L, mp: S.M, fx: .7, fy: .7, ph: 0, cd: {}, atk: 0, inv: 0, dash: 0, dx: 0, dy: 0, buff: 0, bid: 3, bk: 0, hurt: 0, kick: 0, abu: 0 };
  // Primer nivel: los grupos más cercanos al inicio (por camino, no en línea recta) son más chicos y los dos primeros no traen élites
  const EASY = [.35, .5, .65, .8], near = f === 1 ? byPath(s).filter(r => r !== s && r !== G.B) : [];
  for (const r of G.rooms) { if (r === s || r === G.B) continue; const rk = near.indexOf(r), ez = rk >= 0 && rk < 4 ? EASY[rk] : 1;
    const a = r.w * r.h, n = max(3, Math.round((floor(a / 13) + ri(0, 2) + min(3, floor(f / 2))) * ez)); let el = ez > .5 && random() < .38 ? pickOf(Object.keys(MODS)) : null;
    for (let i = 0; i < n; i++) { const t = pickOf(G.z.foes), x = rnd(r.x + 1, r.x + r.w - 1), y = rnd(r.y + 1, r.y + r.h - 1); if (t === 'barra') { if (ez < 1) i += 2; for (let j = 0; j < 3; j++) spawn(t, clamp(x + rnd(-1, 1), r.x + 1, r.x + r.w - 1), clamp(y + rnd(-1, 1), r.y + 1, r.y + r.h - 1)); } else { spawn(t, x, y, { elite: el }); el = null; } }
    if (random() < .5) G.chests.push({ x: r.x + 1.5, y: r.y + 1.5 }); }
  G.boss = null; spawn(G.z.boss, G.B.cx, G.B.cy); G.total = G.foes.length; G.down = 0; G.near = near;
  drawBar(); if (owes()) G.pickIn = 1.2; camX = px(s.cx, s.cy); camY = py(s.cx, s.cy); buildTiles(); state = 'play'; $('menu').hidden = true; $('hud').hidden = false; setPanel(null); banner(catOf(f), G.z.name); sfx('whistle'); save();
}

// ---------- Entrada ----------
const keys = {}, mouse = { x: 0, y: 0, l: 0, r: 0 }; let joy = null; const held = {};   // held: botones táctiles apretados
const KS = { Space: 'barrida', KeyQ: 's1', KeyE: 's2', KeyF: 'bidon', Digit1: 'bidon' };
addEventListener('keydown', e => { if (e.target.tagName === 'BUTTON' && (e.code === 'Space' || e.code === 'Enter') && state !== 'play') return; if (/^Arrow|Space/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (panel === 'tec' && owes() && /^Digit[123]$/.test(e.code)) { const x = document.querySelectorAll('[data-pick]')[e.code[5] - 1]; if (x) x.click(); return; } keys[e.code] = 1; unlock();
  if (state !== 'play') return;
  if (e.code === 'Escape') setPanel(panel ? null : 'pausa'); else if (e.code === 'KeyI') setPanel(panel === 'inv' ? null : 'inv'); else if (e.code === 'KeyR') setPanel(panel === 'tec' ? null : 'tec'); else if (e.code === 'KeyT') setPanel(panel === 'tree' ? null : 'tree'); });
addEventListener('keyup', e => { keys[e.code] = 0; });
addEventListener('blur', () => { for (const k in keys) keys[k] = 0; for (const k in held) delete held[k]; mouse.l = mouse.r = 0; joy = null; });
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play' && !panel) setPanel('pausa'); });
cv.addEventListener('pointerdown', e => { unlock(); if (document.activeElement) document.activeElement.blur(); if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; if (e.button === 2) mouse.r = 1; else mouse.l = 1; } else { joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} } });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; } else if (joy && joy.id === e.pointerId) { joy.x = e.clientX; joy.y = e.clientY; } });
const upP = e => { if (e.pointerType === 'mouse') { if (e.button === 2) mouse.r = 0; else mouse.l = 0; } else if (joy && joy.id === e.pointerId) joy = null; };
addEventListener('pointerup', upP); addEventListener('pointercancel', upP); addEventListener('contextmenu', e => e.preventDefault());
$('sk').innerHTML = Object.keys(BTN).map(k => `<button class="sk" data-k="${k}"><svg viewBox="0 0 24 24"></svg><span class="cd"></span><small></small></button>`).join('');
let slotSel = 0; function drawBar() { for (const k in SB) { const s = SKILLS[skOf(k)]; SB[k].b.querySelector('svg').innerHTML = s ? s.ic : ''; SB[k].b.setAttribute('aria-label', s ? s.n : 'Lugar libre'); SB[k].b.title = s ? s.n : ''; } }
const SB = {}; document.querySelectorAll('.sk').forEach(b => { const k = b.dataset.k; SB[k] = { b, cd: b.querySelector('.cd'), t: b.querySelector('small') };
  b.addEventListener('pointerdown', e => { e.preventDefault(); unlock(); held[k] = { ox: e.clientX, oy: e.clientY, x: 0, y: 0, once: 1 }; try { b.setPointerCapture(e.pointerId); } catch (x) {} });
  b.addEventListener('pointermove', e => { const h = held[k]; if (h) { h.x = e.clientX - h.ox; h.y = e.clientY - h.oy; } });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { if (held[k]) held[k].end = 1; }); });
const los = (x, y, X, Y) => { const n = Math.ceil(hypot(X - x, Y - y) * 3); for (let i = 1; i < n; i++) if (solid(x + (X - x) * i / n, y + (Y - y) * i / n)) return false; return true; };
function nearest(x, y, d, skip) { let b = null; for (const e of G.foes) { if (skip && skip.includes(e)) continue; const q = hypot(e.x - x, e.y - y); if (q < d && los(x, y, e.x, e.y)) { d = q; b = e; } } return b; }
function aim(h) {   // dirección y distancia en el mundo
  const p = G.p; if (h) { if (hypot(h.x, h.y) > 14) { const w = toWorld(h.x, h.y), l = hypot(...w); return [w[0] / l, w[1] / l, clamp(hypot(h.x, h.y) / 14, 1.5, 6)]; } const e = nearest(p.x, p.y, 9); if (e) { const d = hypot(e.x - p.x, e.y - p.y) || 1; return [(e.x - p.x) / d, (e.y - p.y) / d, d]; } return [p.fx, p.fy, 3]; }
  const w = toWorld((mouse.x - VW / 2) / Z + camX, (mouse.y - VH / 2) / Z + camY + 14), dx = w[0] - p.x, dy = w[1] - p.y, d = hypot(dx, dy) || 1; return [dx / d, dy / d, d];
}

// ---------- Combate ----------
const text = (x, y, s, c, big) => { if (G.txt.length < 70) G.txt.push({ x, y, s, c, big, t: 0, ox: rnd(-10, 10) }); };
function burst(x, y, c, n, sp = 3, h = 16) { if (G.fx.length > 320) return; for (; n--;) { const a = rnd(0, TAU), v = rnd(.3, 1) * sp; G.fx.push({ x, y, h, vx: cos(a) * v, vy: sin(a) * v, vh: rnd(20, 110), t: rnd(.3, .7), c, s: rnd(1.5, 3.8) }); } }
function boom(x, y, r, mult, c = '#ff7a2e') { G.haz.push({ x, y, r, t: .3, d: .3, fx: c }); burst(x, y, c, 16, r * 3); shake = max(shake, 6); sfx('boom'); if (mult) for (const e of [...G.foes]) if (hypot(e.x - x, e.y - y) < r + e.r) hitE(e, mult, { x, y, push: 3, nob: 1 }); }
function hitE(e, mult, o = {}) {
  if (e.dead) return; const p = G.p; let d = S.D * mult * rnd(.9, 1.1); const cr = random() * 100 < S.crit && !o.dot;
  if (cr) d *= 1 + S.critD / 100; if (p.buff > 0) d *= 1.6; if (S.u.sponsor && p.hp < S.L / 2) d *= 1.45; if (e.elite === 'duro') d *= .6;
  e.hp -= d; e.awake = true; e.fl = .1; text(e.x, e.y, Math.round(d), o.dot ? '#ff9a4a' : cr ? '#ffdf5e' : '#fff', cr);
  if (!o.dot) { sfx(cr ? 'crit' : 'hit'); burst(e.x, e.y, '#c8342e', cr ? 7 : 3, 2.4, 22); if (o.x != null && !e.F.boss) { const a = atan2(e.y - o.y, e.x - o.x), k = (o.push || 1.2) / e.s; e.kx += cos(a) * k * 2.4; e.ky += sin(a) * k * 2.4; }
    if (random() * 100 < S.burn + (o.fire || 0)) e.burn = 3; if (cr && S.u.oro && !o.nob) boom(e.x, e.y, 1.5 * S.ar, .5, '#ffdf5e'); }
  if (e.hp <= 0) die(e);
}
function die(e) {
  e.dead = 1; const i = G.foes.indexOf(e); if (i >= 0) G.foes.splice(i, 1); const p = G.p; H.kills++; G.kills++; burst(e.x, e.y, e.F.shirt, 10, 3.2); burst(e.x, e.y, '#ff7a2e', 6, 2); const xp = e.xp * (e.minion ? .3 : 1); text(e.x, e.y - .3, '+' + Math.max(1, Math.round(xp)) + ' exp', '#a9dcff'); gainXp(xp);
  p.hp = min(S.L, p.hp + S.lok); if (++p.bk >= 12 && p.bid < 3) { p.bid++; p.bk = 0; }
  if (e.elite === 'bomba') G.haz.push({ x: e.x, y: e.y, r: 1.8, t: .8, d: .8, dmg: e.dmg * 1.3 });
  const gold = e.F.boss ? 60 + 25 * G.floor : e.elite ? 14 + 5 * G.floor : random() < .3 ? ri(2, 5) + G.floor : 0; if (gold) drop(e.x, e.y, { gold });
  if (e.minion) return;
  if (++G.down === G.total) { H.gold += 40 + 20 * G.floor; drop(e.x, e.y, { it: makeItem(G.floor + 1, 3, 2) }); G.clean = 1; if (!e.F.boss) banner('¡No quedó ninguno!', 'Premio por nivel limpio: un objeto raro y ' + (40 + 20 * G.floor) + ' fichas'); }
  if (e.F.boss) { drop(e.x, e.y, { it: makeItem(G.floor + 2, 6 + G.floor, 2) }); for (let k = 0; k < 4; k++) drop(e.x, e.y, { it: makeItem(G.floor + 1, 4 + G.floor * .5, 1) }); G.boss = null; G.exit = { x: G.B.cx, y: G.B.cy, t: 0 }; G.foes.filter(o => o.minion).forEach(o => { o.hp = 0; die(o); }); G.bad.length = 0; G.haz.length = 0; shake = 14; sfx('leg'); banner('¡Le ganaste a ' + e.F.n + '!', 'Se abrió el círculo central: bajá cuando quieras'); }
  else { const [ch, q, up] = LOOT[e.type], Q = q * (1 + .08 * (G.floor - 1)); if (e.elite) { drop(e.x, e.y, { it: makeItem(G.floor + 1 + up, Q * 3, 1) }); if (random() < .4) drop(e.x, e.y, { it: makeItem(G.floor + 1, Q * 2) }); } else if (random() < ch * .75) drop(e.x, e.y, { it: makeItem(G.floor + up, Q) }); }
}
function drop(x, y, o) { let X = x, Y = y; for (let i = 0; i < 12; i++) { const a = rnd(0, TAU), r = rnd(.4, 1.7), q = x + cos(a) * r, w = y + sin(a) * r; if (!solid(q, w) && los(x, y, q, w)) { X = q; Y = w; break; } } G.drops.push({ x: X, y: Y, t: 0, ...o }); if (o.it) sfx(o.it.rar === 3 ? 'leg' : o.it.rar === 2 ? 'rare' : 'item'); }
function gainXp(v) { H.xp += v; while (H.xp >= xpNeed(H.lv)) { H.xp -= xpNeed(H.lv); H.lv++; H.pts++; refresh(); G.p.hp = S.L; G.p.mp = S.M; sfx('level'); banner('Nivel ' + H.lv, 'Tenés un punto para la Pizarra'); if (PICKS.includes(H.lv)) G.pickIn = .7; burst(G.p.x, G.p.y, '#8fd0ff', 30, 4); save(); } }
function hurt(d, x, y) {
  const p = G.p; if (p.inv > 0 || state !== 'play') return; d *= 1 - S.arm / 100; p.hp -= d; p.hurt = .25; shake = max(shake, 4); sfx('hurt'); text(p.x, p.y, '-' + Math.round(d), '#ff6a5a'); burst(p.x, p.y, '#d3202c', 5);
  if (S.u.hueso && (p.hu || 0) <= 0) { p.hu = 1; boom(p.x, p.y, 1.8 * S.ar, .9, '#f0e2c8'); }
  if (p.hp <= 0) { if (S.u.abuela && p.abu <= 0) { p.abu = 60; p.hp = S.L * .3; p.inv = 1.5; banner('¡La abuela te salvó!', ''); return; } p.hp = 0; state = 'dead'; H.lost = floor(H.gold * .2); H.gold -= H.lost; save(); sfx('boss'); setTimeout(() => setPanel('muerte'), 900); }
}
function shot(x, y, dx, dy, o) { G.shots.push({ x, y, dx, dy, sp: 12, r: .22, life: .9, m: 1, hit: [], ...o }); }
function useSkill(k, h) {
  const p = G.p, K = SKILLS[k]; if (!K || !FIX.includes(k) && !H.sk.includes(k) || (p.cd[k] || 0) > 0 || p.dash > 0) return false;
  if (k === 'bidon') { if (!p.bid || p.hp >= S.L) return false; p.bid--; p.hp = min(S.L, p.hp + S.L * .5); p.mp = min(S.M, p.mp + S.M * .3); p.cd.bidon = 1; sfx('drink'); burst(p.x, p.y, '#8fd0ff', 14); return true; }
  if (p.mp < K.cost) { if (h && h.once) { sfx('no'); text(p.x, p.y, 'Sin aliento', '#8fd0ff'); } return false; }
  const up = (n, m = 1.25) => S.k[k + n] ? m : 1; let [dx, dy, dist] = aim(h); p.mp -= K.cost; if (K.cd) p.cd[k] = K.cd * (1 - S.cdr / 100);
  if (k === 'barrida') { let mv = moveDir(); if (mv) [dx, dy] = mv; p.dash = .24; p.dx = dx; p.dy = dy; p.inv = .32; p.dh = []; if (S.k.con) p.buff = 3; sfx('sweep'); }
  p.fx = dx; p.fy = dy; const a = atan2(dy, dx);
  if (k === 'pase') { p.atk = .385 / (1 + S.as / 100) / S.w.rate; p.kick = .16; const W = S.w, b = (W.bounce || 0) + (S.u.manchada ? 2 : 0) + (S.k.tik ? 1 : 0), n = S.k.fal ? 3 : 1; for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2) * .22; shot(p.x, p.y, cos(q), sin(q), { m: (n > 1 ? .6 : 1) * W.m, b, pase: 1, thru: W.pierce, blast: W.blast, c: W.c, r: W.blast ? .3 : .22, sp: W.blast ? 10 : 12 }); } sfx('kick'); }
  if (k === 'tiro') { p.kick = .2; const n = S.u.doble ? 3 : 1; for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2) * .26, go1 = m => shot(p.x, p.y, cos(q), sin(q), { m: 2.3 * m * up(1) * (1 + S.tiroP / 100), pierce: 1, sp: 15, r: .34 * S.ar, life: .75, fire: 25, back: S.k.tiro2 }); go1(1); if (S.k.tiro3) G.later.push({ t: .2, f: () => { go1(.5); p.kick = .15; sfx('fire'); } }); } shake = max(shake, 3); sfx('fire'); }
  if (k === 'tres') { p.kick = .2; const D = clamp(dist, 2.5, 7), th = .75, sp = 11, T = D * th / sin(th) / sp; for (const s of [-1, 1]) shot(p.x, p.y, cos(a + th * s), sin(a + th * s), { m: 1.55 * up(1) * (1 + S.tiroP / 100), thru: 1, sp, turn: -2 * th * s / T, life: S.k.tres2 ? T * TAU / th : T * 1.7, again: S.k.tres2 ? T * 1.7 : 0, per: T * 1.7, gol: S.k.tres3 && s > 0 ? T : 0, r: .3 * S.ar, c: '#8fd0ff', comba: 1 }); sfx('kick'); sfx('sweep'); }
  if (k === 'codazo') { p.kick = .22; const all = S.k.codazo2, R = 1.9 * S.ar * up(2, 1.3); G.haz.push({ x: p.x + (all ? 0 : dx), y: p.y + (all ? 0 : dy), r: R * (all ? 1 : .62), t: .2, d: .2, fx: '#fff2d8' }); shake = max(shake, 5); sfx('boom'); for (const e of [...G.foes]) { const q = hypot(e.x - p.x, e.y - p.y); if (q < R + e.r && (all || (e.x - p.x) * dx + (e.y - p.y) * dy > q * .3 || q < .7)) { if (!e.F.boss) { e.stun = 1.3; e.wind = 0; } hitE(e, 3.1 * up(1), { x: p.x, y: p.y, push: 5 }); if (S.k.codazo3 && !e.dead && !e.F.boss && e.hp < e.mhp * .25) { text(e.x, e.y - .4, '¡Roja!', '#ff4a3a', 1); sfx('whistle'); e.hp = 0; die(e); } } } }
  if (k === 'spray') { p.kick = .2; const D = clamp(dist, 1.2, 4.5), n = Math.round(5 * S.ar), X = p.x + dx * D, Y = p.y + dy * D; for (const w of S.k.spray2 ? [.785, -.785] : [0]) for (let i = -n; i <= n; i++) { const vx = -dy * cos(w) - dx * sin(w), vy = dx * cos(w) - dy * sin(w), x = X + vx * i * .5, y = Y + vy * i * .5; if (w < 0 && !i) continue; if (!solid(x, y) && los(p.x, p.y, x, y)) G.fires.push({ x, y, t: 5 * up(1, 1.5) + rnd(0, .3), k: rnd(0, .3), sp: 1, m: up(1) }); } sfx('sweep'); }
  if (k === 'rondo') { G.orb = S.k.rondo1 ? 9 : 7; sfx('level'); }
  if (k === 'chilena') { dist = min(dist, 6); let X = p.x, Y = p.y; for (let i = .25; i <= dist && !solid(p.x + dx * i, p.y + dy * i); i += .25) { X = p.x + dx * i; Y = p.y + dy * i; } p.kick = .4; G.haz.push({ x: X, y: Y, r: 2.2 * S.ar, t: .55, d: .55, mine: 5 * up(1), rep: S.k.chilena2 }); sfx('sweep'); }
  return true;
}
function moveDir() { let x = 0, y = 0; if (joy) { x = joy.x - joy.ox; y = joy.y - joy.oy; if (hypot(x, y) < 9) x = y = 0; } else { x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0); y = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0); } if (!x && !y) return null; const w = toWorld(x, y), l = hypot(...w); return [w[0] / l, w[1] / l]; }
function go(o, dx, dy) { const r = o.r * .8, sx = Math.sign(dx) * r, sy = Math.sign(dy) * r; let ok = 1; if (dx && !solid(o.x + dx + sx, o.y - r) && !solid(o.x + dx + sx, o.y + r)) o.x += dx; else if (dx) ok = 0; if (dy && !solid(o.x - r, o.y + dy + sy) && !solid(o.x + r, o.y + dy + sy)) o.y += dy; else if (dy) ok = 0; return ok; }
function flow() { const F = G.flow; F.fill(-1); const p = G.p, q = [floor(p.y) * N + floor(p.x)]; F[q[0]] = 0; for (let i = 0; i < q.length; i++) { const c = q[i]; if (F[c] > 17) break; for (const d of [1, -1, N, -N]) { const n = c + d; if (F[n] < 0 && G.m[n] && G.m[n] < 9) { F[n] = F[c] + 1; q.push(n); } } } }
const badShot = (e, a, sp, o) => G.bad.push({ x: e.x, y: e.y, dx: cos(a), dy: sin(a), sp, r: .2, life: 2.6, dmg: e.dmg, ...o });

function foeAI(e, dt) {
  const p = G.p, F = e.F; let dx = p.x - e.x, dy = p.y - e.y; const d = hypot(dx, dy) || 1; dx /= d; dy /= d; e.fl -= dt; e.cd -= dt;
  if (e.burn > 0) { e.burn -= dt; e.bt = (e.bt || 0) - dt; if (e.bt <= 0) { e.bt = .5; hitE(e, .16, { dot: 1 }); if (e.dead) return; } }
  if (abs(e.kx) + abs(e.ky) > .1) { go(e, e.kx * dt, e.ky * dt); e.kx *= 1 - 7 * dt; e.ky *= 1 - 7 * dt; }
  if (e.slow > 0) e.slow -= dt; if (e.stun > 0) { e.stun -= dt; e.awake = true; return; }
  const cell = G.flow[floor(e.y) * N + floor(e.x)];
  if (!e.awake) { const R = G.B; if (F.boss ? p.x > R.x + 1 && p.x < R.x + R.w - 1 && p.y > R.y + 1 && p.y < R.y + R.h - 1 : d < 8.5 && cell >= 0 && cell < 13 && los(e.x, e.y, p.x, p.y)) { e.awake = true; for (const o of G.foes) if (!o.F.boss && hypot(o.x - e.x, o.y - e.y) < 5) o.awake = true; } else return; }
  if (F.boss && G.boss !== e) { G.boss = e; sfx('boss'); banner(F.n, G.z.cat + ' · partido por el descenso'); e.cd = 1.4; }
  if (e.wind > 0) { e.wind -= dt; if (e.wind <= 0) { e.st = .16; if (e.type === 'arq') { badShot(e, atan2(dy, dx), 6.5, { fire: 1 }); sfx('kick'); } else if (e.type === 'ref') { for (let i = -1; i < 2; i++) badShot(e, atan2(dy, dx) + i * .3, 5.2, { card: 1 }); sfx('card'); } else if (d < 1.05 + e.r + .15) { hurt(e.dmg, e.x, e.y); if (e.elite === 'vamp') e.hp = min(e.mhp, e.hp + e.mhp * .1); } } return; }
  if (e.act) { const A = e.act; A.t -= dt; if (A.k === 'aim') { if (A.t <= 0) { e.act = { k: 'run', t: .62, dx: A.dx, dy: A.dy, h: 0 }; sfx('sweep'); } } else { const ok = go(e, A.dx * 11.5 * dt, A.dy * 11.5 * dt); if (d < e.r + .55 && !A.h) { A.h = 1; hurt(e.dmg * 1.3); } if (A.t <= 0 || !ok) { if (!ok) { shake = 9; sfx('boom'); e.st = .7; } e.act = null; } } return; }
  if (e.st > 0) { e.st -= dt; return; }
  e.fx = dx; e.fy = dy; const see = los(e.x, e.y, p.x, p.y);
  if (F.boss && e.cd <= 0) { const rage = e.hp < e.mhp * .45, k = F.boss[e.pat++ % F.boss.length], a = atan2(dy, dx); e.cd = rage ? 1.7 : 2.5;
    if (k === 'charge') e.act = { k: 'aim', t: .6, dx, dy };
    if (k === 'stomp') { G.haz.push({ x: e.x, y: e.y, r: 2.9, t: .85, d: .85, dmg: e.dmg * 1.4 }); e.st = .9; if (rage) for (let i = 0; i < 6; i++) G.haz.push({ x: e.x + cos(i * TAU / 6) * 4.2, y: e.y + sin(i * TAU / 6) * 4.2, r: 1.2, t: 1.2, d: 1.2, dmg: e.dmg }); }
    if (k === 'fan') { const n = rage ? 9 : 6; for (let i = 0; i < n; i++) badShot(e, a + (i - (n - 1) / 2) * .2, 6, { card: 1, dmg: e.dmg * .8 }); e.st = .4; sfx('card'); }
    if (k === 'ring') { const n = rage ? 20 : 14; for (let i = 0; i < n; i++) badShot(e, i * TAU / n + e.pat, 4.2, { card: 1, dmg: e.dmg * .8 }); e.st = .6; sfx('whistle'); }
    if (k === 'summon') { for (let i = 0; i < (rage ? 5 : 3); i++) { const q = i * TAU / 5 + 1, x = e.x + cos(q) * 2, y = e.y + sin(q) * 2; if (!solid(x, y) && G.sum < 12) { G.sum++; spawn(pickOf(['def', 'ext', 'barra']), x, y, { awake: 1, minion: 1 }); burst(x, y, '#ff4a1e', 8); } } e.st = .5; sfx('whistle'); }
    if (k === 'rain') { for (let i = 0; i < (rage ? 9 : 6); i++) G.haz.push({ x: p.x + (i ? rnd(-3.6, 3.6) : 0), y: p.y + (i ? rnd(-3.6, 3.6) : 0), r: 1.25, t: .9 + i * .13, d: .9 + i * .13, dmg: e.dmg }); e.st = .4; }
    return; }
  if (F.range && see && d < F.range && e.cd <= 0) { e.wind = .5; e.cd = rnd(2, 2.8); return; }
  if (e.type === 'cen' && see && d < 2.1 && e.cd <= 0) { G.haz.push({ x: e.x + dx * .7, y: e.y + dy * .7, r: 1.7, t: .75, d: .75, dmg: e.dmg }); e.st = 1; e.cd = 2.6; return; }
  if (!F.range && d < .72 + e.r && e.cd <= 0) { e.wind = .28; e.cd = F.boss ? e.cd : 1.1; return; }
  let mx = dx, my = dy; if (!see) { if (cell < 0) return; let b = cell, X = e.x, Y = e.y; const fx = floor(e.x), fy = floor(e.y); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = G.flow[(fy + j) * N + fx + i]; if (v >= 0 && v < b) { b = v; X = fx + i + .5; Y = fy + j + .5; } } mx = X - e.x; my = Y - e.y; const l = hypot(mx, my) || 1; mx /= l; my /= l; }
  if (F.range && see && d < F.range * .5) { mx = -dx; my = -dy; } else if (F.range && see && d < F.range * .8) { mx = -dy * .6; my = dx * .6; } else if (d < .55 + e.r) return;
  for (const o of G.foes) if (o !== e) { const ax = e.x - o.x, ay = e.y - o.y, q = ax * ax + ay * ay, R = e.r + o.r + .12; if (q < R * R && q > 1e-4) { const l = Math.sqrt(q); mx += ax / l * .8; my += ay / l * .8; } }
  const v = e.sp * (e.slow > 0 ? F.boss ? .8 : .55 : 1); go(e, mx * v * dt, my * v * dt); e.ph += dt * v * 3.6;
}
function update(dt) {
  const p = G.p; G.t += dt; if (G.pickIn > 0 && (G.pickIn -= dt) <= 0 && owes()) { setPanel('tec'); return; } for (const k in p.cd) p.cd[k] -= dt; for (const k of ['atk', 'inv', 'buff', 'hurt', 'kick', 'abu', 'hu']) if (p[k] > 0) p[k] -= dt;
  p.hp = min(S.L, p.hp + S.reg * dt); p.mp = min(S.M, p.mp + S.MR * dt); if ((G.ft -= dt) <= 0) { G.ft = .25; flow(); }
  for (const l of [...G.later]) if ((l.t -= dt) <= 0) { G.later.splice(G.later.indexOf(l), 1); l.f(); }
  const mv = moveDir();
  if (p.dash > 0) { p.dash -= dt; go(p, p.dx * 15 * dt, p.dy * 15 * dt); burst(p.x, p.y, '#cdb79a', 1, 1, 4); for (const e of [...G.foes]) if (!p.dh.includes(e) && hypot(e.x - p.x, e.y - p.y) < e.r + .85 * S.ar) { p.dh.push(e); hitE(e, 1.5, { x: p.x, y: p.y, push: 4 }); } if (S.u.potrero && (p.tr = (p.tr || 0) - dt) <= 0) { p.tr = .04; G.fires.push({ x: p.x, y: p.y, t: 3, k: 0 }); } }
  else if (mv) { const s = S.sp * (p.kick > 0 ? .6 : 1) * dt; go(p, mv[0] * s, mv[1] * s); p.ph += dt * S.sp * 3; if (p.kick <= 0) { p.fx = mv[0]; p.fy = mv[1]; } }
  if (!joy && !TOUCH && (mouse.l || mouse.r)) { const a = aim(); p.fx = a[0]; p.fy = a[1]; }
  for (const k in KS) if (keys[k]) useSkill(skOf(KS[k])); if (mouse.r) useSkill(skOf('s0')); if ((mouse.l || keys.KeyJ) && p.atk <= 0) useSkill('pase');
  for (const b in held) { const h = held[b], k = skOf(b); if (k === 'pase') { if (p.atk <= 0) useSkill(k, h); if (h.end) delete held[b]; h.once = 0; } else if (k && SKILLS[k].rel) { if (h.end) { useSkill(k, h); delete held[b]; } } else { useSkill(k, h); delete held[b]; } }
  // Rondo
  const big = G.orb > 0, nb = big ? S.k.rondo2 ? 6 : 4 : S.u.ultimo ? 2 : 0; G.orb -= dt; G.orbA += dt * 4.6; G.orbs = []; for (let i = 0; i < nb; i++) { const a = G.orbA + i * TAU / nb, x = p.x + cos(a) * 1.55 * S.ar, y = p.y + sin(a) * 1.55 * S.ar; G.orbs.push([x, y]); for (const e of [...G.foes]) if ((e.oc || 0) < G.t && hypot(e.x - x, e.y - y) < e.r + .3) { e.oc = G.t + (big && S.k.rondo2 ? .23 : .32); hitE(e, .75 * (S.k.rondo1 ? 1.25 : 1) * (1 + S.rondoP / 100), { x: p.x, y: p.y, push: .8 }); } }
  if (big && G.orb <= 0 && S.k.rondo3) { for (const [x, y] of G.orbs) { const d = hypot(x - p.x, y - p.y) || 1; if (!solid(x, y)) shot(x, y, (x - p.x) / d, (y - p.y) / d, { m: 1.4 * (1 + S.rondoP / 100), thru: 1, life: .6, sp: 14, r: .3 }); } sfx('fire'); }
  for (const s of [...G.shots]) { s.life -= dt; if (s.turn) { const q = atan2(s.dy, s.dx) + s.turn * dt; s.dx = cos(q); s.dy = sin(q); G.fx.push({ x: s.x, y: s.y, h: 15, vx: 0, vy: 0, vh: 60, t: .3, c: '#8fd0ff', s: 3 }); } s.x += s.dx * s.sp * dt; s.y += s.dy * s.sp * dt; if (s.pierce) G.fx.push({ x: s.x, y: s.y, h: 16, vx: rnd(-1, 1), vy: rnd(-1, 1), vh: 20, t: .35, c: pickOf(['#ff7a2e', '#ffdf5e']), s: 4 });
    if (s.gol && (s.gol -= dt) <= 0) { s.gol = 0; boom(s.x, s.y, 1.9 * S.ar, 1.4, '#8fd0ff'); } if (s.again && (s.again -= dt) <= 0) { s.again = s.per; s.hit = []; }
    let dead = s.life <= 0, wall = solid(s.x, s.y); if (s.back && (dead || wall)) { s.back = 0; if (wall) { s.x -= s.dx * .5; s.y -= s.dy * .5; } s.dx *= -1; s.dy *= -1; s.life = .8; s.m *= .7; s.hit = []; dead = false; wall = solid(s.x, s.y); burst(s.x, s.y, '#ffdf5e', 8); sfx('kick'); } if (wall) { dead = true; burst(s.x - s.dx * .2, s.y - s.dy * .2, '#e8d8c8', 4, 2); }
    if (!dead) { for (const c of [...G.chests]) if (hypot(c.x - s.x, c.y - s.y) < .6) { openChest(c); dead = !s.pierce; }
      for (const e of [...G.foes]) if (!s.hit.includes(e) && hypot(e.x - s.x, e.y - s.y) < e.r + s.r + .1) { s.hit.push(e); hitE(e, s.m, { x: s.x - s.dx, y: s.y - s.dy, fire: s.fire }); if (s.pase) p.mp = min(S.M, p.mp + (S.k.tik ? 6 : 3)); if (s.blast) { G.haz.push({ x: s.x, y: s.y, r: 1.3 * S.ar, t: .22, d: .22, fx: '#e8c8a0' }); for (const o of [...G.foes]) if (!s.hit.includes(o) && hypot(o.x - s.x, o.y - s.y) < 1.3 * S.ar + o.r) hitE(o, s.m * .45, { x: s.x, y: s.y }); } if (s.pierce || s.thru) continue; const n = s.b > 0 && nearest(s.x, s.y, 5, s.hit); if (n) { s.b--; s.life = .7; const l = hypot(n.x - s.x, n.y - s.y) || 1; s.dx = (n.x - s.x) / l; s.dy = (n.y - s.y) / l; } else dead = true; break; } }
    if (dead) G.shots.splice(G.shots.indexOf(s), 1); }
  for (const s of [...G.bad]) { s.life -= dt; s.x += s.dx * s.sp * dt; s.y += s.dy * s.sp * dt; let dead = s.life <= 0 || solid(s.x, s.y); if (!dead && S.k.spray3 && G.fires.some(f => f.sp && hypot(f.x - s.x, f.y - s.y) < .45)) { dead = true; burst(s.x, s.y, '#fbf6ee', 5); } if (!dead && hypot(s.x - p.x, s.y - p.y) < p.r + s.r) { if (p.inv <= 0) { hurt(s.dmg); dead = true; } } if (dead) { const i = G.bad.indexOf(s); if (i >= 0) G.bad.splice(i, 1); } }
  for (const h of [...G.haz]) { h.t -= dt; if (h.t <= 0) { const i = G.haz.indexOf(h); if (i >= 0) G.haz.splice(i, 1); if (h.mine) { boom(h.x, h.y, h.r, h.mine, '#8fd0ff'); if (S.k.chilena3) for (const e of G.foes) if (!e.F.boss && hypot(e.x - h.x, e.y - h.y) < h.r + e.r) { e.stun = 1.5; e.wind = 0; } if (h.rep) G.haz.push({ x: h.x, y: h.y, r: h.r, t: .5, d: .5, mine: h.mine * .6 }); for (let i = 0; i < 3; i++) G.fires.push({ x: h.x + rnd(-1, 1), y: h.y + rnd(-1, 1), t: 2, k: 0 }); } else if (h.dmg) { burst(h.x, h.y, '#ff5a2a', 12, h.r * 3); sfx('boom'); shake = max(shake, 4); if (hypot(p.x - h.x, p.y - h.y) < h.r + .1) hurt(h.dmg); } } }
  for (const f of G.fires) { f.t -= dt; if ((f.k -= dt) <= 0) { f.k = .4; for (const e of [...G.foes]) if (hypot(e.x - f.x, e.y - f.y) < .75) { if (f.sp) { e.slow = .5; if (e.spt > G.t) continue; e.spt = G.t + .38; } hitE(e, f.sp ? .4 * f.m : .22, { dot: 1 }); } } } G.fires = G.fires.filter(f => f.t > 0);
  if (at(p.x, p.y) === 3 && p.dash <= 0) { p.lv = (p.lv || 0) - dt; if (p.lv <= 0) { p.lv = .5; hurt(6 * dmM(G.floor)); } }
  for (const e of [...G.foes]) if (!e.dead) foeAI(e, dt);
  for (const c of [...G.chests]) if (hypot(c.x - p.x, c.y - p.y) < .9) openChest(c);
  for (const d of [...G.drops]) { d.t += dt; if (d.t < .45) continue; const q = hypot(d.x - p.x, d.y - p.y); if (d.gold && q < 2.4) { d.x += (p.x - d.x) * 9 * dt; d.y += (p.y - d.y) * 9 * dt; } if (q < .75) { if (d.gold) { H.gold += d.gold; text(p.x, p.y, '+' + d.gold, '#ffdf5e'); sfx('gold'); } else { if (H.inv.length >= 30) { if (!d.w) { d.w = 1; text(p.x, p.y, 'Bolso lleno', '#ff8d80', 1); } continue; } H.inv.push(d.it); d.it.nw = 1; sfx('item'); save(); } G.drops.splice(G.drops.indexOf(d), 1); } else if (q > 2) d.w = 0; }
  if (G.exit) { G.exit.t += dt; const q = hypot(G.exit.x - p.x, G.exit.y - p.y); if (q > 2 || G.exit.t > 3) G.exit.arm = 1; if (q < .9 && G.exit.arm) { state = 'tabla'; H.shop = Array.from({ length: 4 }, (_, i) => makeItem(G.floor + 1, 2.5, i ? 1 : 2)); H.floor = G.floor + 1; H.best = max(H.best, H.floor); save(); sfx('whistle'); setPanel('tabla'); } }
  const X = floor(p.x), Y = floor(p.y); for (let j = -7; j < 8; j++) for (let i = -7; i < 8; i++) if (i * i + j * j < 50 && X + i >= 0 && Y + j >= 0 && X + i < N && Y + j < N) G.seen[(Y + j) * N + X + i] = 1;
  const tx = px(p.x, p.y), ty = py(p.x, p.y); camX += (tx - camX) * min(1, dt * 8); camY += (ty - camY) * min(1, dt * 8);
}
function openChest(c) { G.chests.splice(G.chests.indexOf(c), 1); burst(c.x, c.y, '#c98a4a', 14); drop(c.x, c.y, { it: makeItem(G.floor, 1.8, 1) }); drop(c.x, c.y, { gold: 8 + 4 * G.floor }); }
function fxTick(dt) { shake = max(0, shake - dt * 30); for (const f of G.fx) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.h = max(0, f.h + f.vh * dt); f.vh -= 260 * dt; } G.fx = G.fx.filter(f => f.t > 0); for (const t of G.txt) t.t += dt; G.txt = G.txt.filter(t => t.t < .8); }
