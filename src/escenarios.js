// ---------- Escenarios: cada categoría es más pobre que la anterior ----------
// 0 Primera: césped cuidado, pared pintada · 1 La B: pintura descascarada y cemento · 2 La C: tierra, ladrillo y chapa · 3 La D: potrero, chapa oxidada · 4 Subsuelo: barro y ruina
const LOOKS = [
  { floor: ['#565b66', '#4b505b'], grass: ['#2f6a33', '#27592b'], dirt: '#6b5236', wall: '#8d95a3', band: '#8fd0ff', trapo: ['#8fd0ff', '#f6f6f6'], dark: 'rgba(7,6,14,.76)', glow: '#ffd9a0', chalk: .85 },
  { floor: ['#4c5552', '#444d4a'], grass: ['#47622f', '#3f572b'], dirt: '#67502f', wall: '#6f8f80', band: '#b9822f', trapo: ['#d1a13a', '#26323a'], dark: 'rgba(4,9,11,.82)', glow: '#ffbf63', chalk: .55 },
  { floor: ['#5b4636', '#523f31'], grass: ['#7a5a38', '#725334'], dirt: '#7a5a38', wall: '#a2573a', band: '#9fb39a', trapo: ['#c22b2b', '#f0d9b0'], dark: 'rgba(13,5,4,.84)', glow: '#ff7a2e', chalk: .42 },
  { floor: ['#4d372b', '#463126'], grass: ['#5f4330', '#583d2c'], dirt: '#5f4330', wall: '#77737a', band: '#8a4422', trapo: ['#8d7a4a', '#5a2f2a'], dark: 'rgba(12,3,6,.86)', glow: '#ff5a2a', chalk: .26 },
  { floor: ['#35241f', '#2f1f1b'], grass: ['#40291f', '#39241c'], dirt: '#40291f', wall: '#5b4f52', band: '#6e2f1c', trapo: ['#5f4a35', '#3a1a1a'], dark: 'rgba(10,1,5,.88)', glow: '#ff3a24', chalk: .18 }];
const SUB = ['El Baldío sin Nombre', 'La Canchita Inundada', 'El Desarmadero', 'El Último Potrero'];
const nameOf = f => f > 4 ? SUB[(f - 5) % 4] : zoneOf(f).name, hash = (x, y, k = 0) => { let n = (x * 374761393 + y * 668265263 + k * 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const blob = (g, x, y, r, sq = 1, n = 9) => { g.beginPath(); for (let i = 0; i < n; i++) { const a = i * TAU / n, q = r * rnd(.6, 1.15); g.lineTo(x + cos(a) * q, y + sin(a) * q * sq); } g.closePath(); g.fill(); };

// Textura de una cara de pared. La cara mide 32 de ancho por h de alto
function wallTex(g, lv, h, v) {
  const K = LOOKS[lv], R = (c, x, y, w, q) => { g.fillStyle = c; g.fillRect(x, y, w, q); };
  const bricks = (c, m) => { R(m, 0, 0, 32, h); for (let y = 0, r = 0; y < h; y += 7, r++) for (let x = r % 2 ? -6 : 0; x < 32; x += 12) R(shade(c, rnd(.78, 1.12)), x + .6, y + .6, 10.8, 5.8); };
  const sheet = (c, x0, x1) => { for (let x = x0; x < x1; x += 4) { R(shade(c, 1.18), x, 0, 1.6, h); R(c, x + 1.6, 0, 1.2, h); R(shade(c, .62), x + 2.8, 0, 1.2, h); } };
  const drip = (c, n, a) => { for (; n--;) { const x = rnd(1, 30), l = rnd(h * .25, h * .8), q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, c + a); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(x, 0, rnd(1, 3.4), l); } };
  if (lv === 0) { R(K.wall, 0, 0, 32, h); R(shade(K.wall, .62), 0, h - 9, 32, 9); if (h > 30) { R('#f4f6fa', 0, h * .40, 32, 13); R(K.band, 0, h * .40 + 2, 32, 9); } R('rgba(0,0,0,.16)', 0, 0, 1, h); R('rgba(255,255,255,.14)', 1, 0, 1, h); if (v === 3 && h > 30) { R('#1b2433', 7, 8, 18, 12); R('#bfe4ff', 9, 10, 14, 8); } }
  if (lv === 1) {   // pintura que se descascara y deja ver revoque y ladrillo
    R(K.wall, 0, 0, 32, h); if (h > 30) R(K.band, 0, h * .55, 32, h * .45); for (let k = h > 30 ? 2 + v : 1; k--;) { const x = rnd(0, 32), y = rnd(4, h), r = rnd(4, 10); g.fillStyle = shade(K.wall, 1.45); blob(g, x - .8, y - .9, r, 1.2); g.fillStyle = '#8b8880'; blob(g, x, y, r * .95, 1.2); if (random() < .5) { g.fillStyle = '#94553c'; blob(g, x + 1, y + 1, r * .5, 1); } }
    drip('#2c2a22', 3, 'aa'); drip('#8a4a1e', 2, 'bb'); R('rgba(20,24,18,.35)', 0, h - 6, 32, 6); }
  if (lv === 2) { bricks(K.wall, '#6d5a4c'); if (h > 30) for (let k = v === 1 ? 4 : 2; k--;) { g.fillStyle = k % 2 ? K.band : '#b9b2a4'; blob(g, rnd(0, 32), rnd(6, h - 4), rnd(4, 9), 1.1); } drip('#2a1a12', 3, '99'); R('rgba(30,18,10,.45)', 0, h - 7, 32, 7); }
  if (lv > 2) {   // chapas de distinto origen, óxido y tablas
    const C = ['#8b8790', '#7d4a2c', '#54706e', '#8a6a3a'], cut = ri(10, 22); if (v === 2) { R('#2a1a14', 0, 0, 32, h); for (let y = 1; y < h; y += 9) { R(shade('#7a5636', rnd(.7, 1.1)), 0, y, 32, 7.4); R('rgba(0,0,0,.3)', rnd(2, 28), y + 2, 1.4, 1.4); } R('#4a3220', 4, 0, 4, h); R('#4a3220', 24, 0, 4, h); }
    else { sheet(pickOf(C), 0, cut); sheet(pickOf(C), cut, 32); R('rgba(0,0,0,.5)', cut - .6, 0, 1.2, h); for (let k = lv === 4 ? 6 : 4; k--;) { g.fillStyle = pickOf(['#7a3a1ccc', '#5a2814bb', '#9a5226aa']); blob(g, rnd(0, 32), random() < .5 ? rnd(h * .7, h) : rnd(0, h), rnd(3, 9), 1.3); } if (h > 30) for (let x = 3; x < 32; x += 8) R('#1c1210', x, 5, 1.3, 1.3); }
    drip('#4a1e0e', 4, 'bb'); g.fillStyle = 'rgba(25,14,8,.7)'; blob(g, 8, h, 8, .5); blob(g, 24, h, 9, .5); }
}
function wallSprite(lv, h, v) {
  const K = LOOKS[lv]; return mk(66, 34 + h, g => {
    for (const s of [0, 1]) { g.save(); if (s) g.transform(1, -.5, 0, 1, 33, 33); else g.transform(1, .5, 0, 1, 1, 17); g.beginPath(); g.rect(0, 0, 32, h); g.clip(); wallTex(g, lv, h, v);
      if (v === 4 && h > 30) { const n = lv < 2 ? 4 : 3; for (let k = 0; k < n; k++) { g.fillStyle = K.trapo[k % 2]; const l = 24 + (lv > 1 ? rnd(-9, 5) : 2); g.beginPath(); g.moveTo(4 + k * 6, 11); g.lineTo(10 + k * 6, 11); g.lineTo(10 + k * 6, 11 + l); if (lv > 1) g.lineTo(7 + k * 6, 11 + l - 5); g.lineTo(4 + k * 6, 11 + l); g.fill(); } }
      g.fillStyle = s ? 'rgba(4,2,8,.46)' : 'rgba(4,2,8,.16)'; g.fillRect(0, 0, 32, h); const q = g.createLinearGradient(0, h - 16, 0, h); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = q; g.fillRect(0, h - 16, 32, 16); g.restore(); }
    dia(g, 33, 17); g.save(); g.clip(); const t = lv < 2 ? shade(K.wall, lv ? .9 : 1.1) : h < 30 ? shade(lv === 2 ? '#8a6a52' : K.dirt, .95) : '#77737a'; g.fillStyle = t; g.fillRect(0, 0, 66, 34);
    if (lv >= 2 && h > 30) { // arriba: techo de chapa acanalada con óxido y algo pesado para que no se vuele
      const c = pickOf(['#85818a', '#7d4a2c', '#6a7d7a']); for (let k = -20; k < 24; k++) { g.strokeStyle = k % 2 ? shade(c, 1.12) : shade(c, .66); g.lineWidth = 1.7; g.beginPath(); g.moveTo(33 + k * 3.2 - 16, 17 + k * 1.6 + 8); g.lineTo(33 + k * 3.2 + 16, 17 + k * 1.6 - 8); g.stroke(); } for (let k = 3; k--;) { g.fillStyle = '#6e3318b0'; blob(g, rnd(14, 52), rnd(8, 26), rnd(3, 8), .5); } if (v === 1) { g.fillStyle = '#a2573a'; g.fillRect(27, 11, 11, 6); g.fillStyle = '#6d3624'; g.fillRect(27, 16, 11, 3); } if (v === 3) { g.strokeStyle = '#17131a'; g.lineWidth = 4; g.beginPath(); g.ellipse(33, 15, 9, 4.5, 0, 0, TAU); g.stroke(); } }
    else for (let k = lv ? 5 : 0; k--;) { g.fillStyle = 'rgba(0,0,0,.2)'; blob(g, rnd(10, 56), rnd(6, 28), rnd(2, 6), .5); }
    g.restore(); if (lv < 2 || h < 30) { dia(g, 33, 17); g.strokeStyle = shade(t, 1.3); g.lineWidth = 1; g.stroke(); } });
}
// Alambrado de potrero: base baja, postes y tejido romboidal
const fenceSprite = (lv, sides) => mk(66, 98, g => { for (const s of sides) { g.save(); if (s) g.transform(1, -.5, 0, 1, 33, 33); else g.transform(1, .5, 0, 1, 1, 17); g.beginPath(); g.rect(-1, -4, 34, 72); g.clip(); g.strokeStyle = s ? '#8a848088' : '#b5aea8aa'; g.lineWidth = .8; for (let k = -70; k < 40; k += 6) { g.beginPath(); g.moveTo(k, 4); g.lineTo(k + 52, 56); g.moveTo(k + 52, 4); g.lineTo(k, 56); g.stroke(); } if (random() < .55) { g.globalCompositeOperation = 'destination-out'; blob(g, rnd(8, 24), rnd(20, 44), rnd(5, 9), 1.2); g.globalCompositeOperation = 'source-over'; } g.fillStyle = lv > 2 ? '#6a4a30' : '#8f8a86'; g.fillRect(-1, -2, 3.4, 58); g.fillRect(0, 3, 32, 1.6); g.strokeStyle = '#a39a94'; g.beginPath(); g.moveTo(0, -3); for (let x = 0; x < 33; x += 4) g.lineTo(x, -3 + (x % 8 ? 2 : -1)); g.stroke(); g.save(); g.translate(0, 52); g.beginPath(); g.rect(0, 0, 32, 12); g.clip(); wallTex(g, 2, 12, 0); g.fillStyle = s ? 'rgba(0,0,0,.45)' : 'rgba(0,0,0,.2)'; g.fillRect(0, 0, 32, 12); g.restore(); g.restore(); } });
// Alero de chapa que sale de la pared. s: 1 hacia la derecha, -1 hacia la izquierda. Origen del dibujo en (50, 72)
const awning = (lv, s) => mk(100, 76, g => { g.translate(50, 72); g.scale(s, 1); const c = pickOf(lv < 2 ? ['#8f9aa0', '#7f8d86'] : ['#85818a', '#8a5230', '#6c7f7c', '#8f6b3a']), P = (u, w) => [32 - 32 * u + 18 * w, -67 + 32 * u * .5 + w * 20 + (w ? 0 : 0)];
  g.beginPath(); g.moveTo(...P(0, 0)); g.lineTo(...P(1, 0)); g.lineTo(...P(1, 1)); g.lineTo(...P(0, 1)); g.closePath(); g.fillStyle = c; g.fill(); g.save(); g.clip(); for (let k = 0; k <= 14; k++) { const u = k / 14; g.strokeStyle = k % 2 ? shade(c, 1.28) : shade(c, .58); g.lineWidth = 1.5; g.beginPath(); g.moveTo(...P(u, 0)); g.lineTo(...P(u, 1)); g.stroke(); }
  for (let k = lv * 2; k--;) { const q = P(random(), random()); g.fillStyle = pickOf(['#7a3a1cc0', '#5a2814c0']); blob(g, q[0], q[1], rnd(3, 8), .7); } if (lv > 1 && random() < .6) { const q = P(rnd(.2, .8), rnd(.3, 1)); g.globalCompositeOperation = 'destination-out'; blob(g, q[0], q[1], rnd(3, 6), .7); } g.restore();
  g.strokeStyle = 'rgba(10,5,6,.75)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(...P(0, 1)); for (let k = 1; k <= 14; k++) { const q = P(k / 14, 1); g.lineTo(q[0], q[1] + (k % 2 ? 1.4 : 0)); } g.stroke(); });

function floorSprite(lv, v) {
  const K = LOOKS[lv]; return mk(66, 34, g => { const c = K.floor[v % 2]; dia(g, 33, 17); g.fillStyle = c; g.fill(); g.save(); g.clip();
    for (let k = 10; k--;) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.12)'; blob(g, rnd(4, 62), rnd(2, 32), rnd(2, 7), .5); }
    if (lv === 0) { g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 1; g.beginPath(); g.moveTo(17, 9); g.lineTo(49, 25); g.moveTo(49, 9); g.lineTo(17, 25); g.stroke(); g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(20, 17); g.lineTo(33, 10); g.lineTo(38, 12.5); g.lineTo(25, 19.5); g.fill(); }
    if (lv === 1) { if (v > 1) { g.fillStyle = 'rgba(14,20,16,.4)'; blob(g, rnd(20, 46), rnd(11, 23), rnd(6, 11), .5); } if (v > 2) { g.fillStyle = K.dirt; blob(g, 33, 17, 11, .5); } }
    if (lv === 2) { g.fillStyle = '#7d756c'; if (v > 1) for (let k = v - 1; k--;) blob(g, rnd(18, 48), rnd(10, 24), rnd(8, 14), .5); g.fillStyle = 'rgba(0,0,0,.28)'; for (let k = 5; k--;) g.fillRect(rnd(10, 54), rnd(7, 27), 2, 1.2); }
    if (lv > 2) for (let k = 7; k--;) { const x = rnd(10, 56), y = rnd(6, 28); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + 1, 2.6, 1.4); g.fillStyle = shade(K.dirt, 1.5); g.fillRect(x, y, 2.4, 1.5); }
    if ((lv === 1 && v % 2) || (lv === 2 && v === 3)) { g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.1; g.beginPath(); let x = rnd(8, 16), y = rnd(12, 20); g.moveTo(x, y); for (let k = 5; k--;) g.lineTo(x += rnd(5, 10), y += rnd(-4, 4)); g.stroke(); } g.restore();
    if (lv < 3) { dia(g, 33, 17); g.strokeStyle = `rgba(0,0,0,${[.35, .28, .06][lv]})`; g.lineWidth = 1; g.stroke(); } });
}
function pitchSprite(lv, v) {
  const K = LOOKS[lv]; return mk(66, 34, g => { const c = lv < 2 ? K.grass[v & 1] : shade(K.dirt, [1, .94, 1.05, .97][v]); dia(g, 33, 17); g.fillStyle = c; g.fill(); g.save(); g.clip(); for (let k = 8; k--;) { g.fillStyle = k % 2 ? 'rgba(255,240,210,.05)' : 'rgba(0,0,0,.10)'; blob(g, rnd(4, 62), rnd(2, 32), rnd(3, 9), .5); }
    const tuft = (n, col) => { g.strokeStyle = col; g.lineWidth = 1; for (; n--;) { const x = rnd(8, 58), y = rnd(7, 30); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-2, 2), y - rnd(2.5, 5)); g.stroke(); } };
    if (lv < 2) tuft(lv ? 9 : 16, shade(c, 1.35)); if (lv === 2 && v > 1) tuft(7, '#6f7a3a'); if (lv > 1) for (let k = 5; k--;) { g.fillStyle = shade(K.dirt, rnd(1.2, 1.5)); g.fillRect(rnd(8, 56), rnd(6, 28), rnd(1, 2.6), rnd(.8, 1.6)); } g.restore(); });
}
const soft = (c, a) => mk(128, 64, g => { for (let k = 26; k--;) { const r = rnd(8, 22), q = rnd(0, TAU), d = rnd(0, 1) ** .7 * 38, x = 64 + cos(q) * d, y = 32 + sin(q) * d * .45, z = g.createRadialGradient(x, y / .5, 1, x, y / .5, r); g.save(); g.scale(1, .5); z.addColorStop(0, c + a); z.addColorStop(1, c + '00'); g.fillStyle = z; g.beginPath(); g.arc(x, y / .5, r, 0, TAU); g.fill(); g.restore(); } });

function buildTiles() {
  const lv = G.lv = min(4, G.floor - 1), K = G.k = LOOKS[lv];
  T.floor = [0, 1, 2, 3].map(v => floorSprite(lv, v)); T.grass = [0, 1, 2, 3].map(v => pitchSprite(lv, v)); T.wall = [0, 1, 2, 3, 4].map(v => wallSprite(lv, 64, v)); T.low = [0, 1, 2].map(v => wallSprite(lv, 15, v));
  T.fence = lv > 1 ? [[1], [0], [0, 1]].map(q => [0, 1, 2].map(() => fenceSprite(lv, q))) : null; T.awR = [0, 1, 2].map(() => awning(lv, 1)); T.awL = [0, 1, 2].map(() => awning(lv, -1));
  T.lava = mk(66, 34, g => { dia(g, 33, 17); g.fillStyle = '#d8330f'; g.fill(); g.save(); g.clip(); for (let k = 0; k < 10; k++) { g.fillStyle = k % 3 ? '#ff8a1e' : '#6b120a'; g.beginPath(); g.ellipse(rnd(6, 60), rnd(4, 30), rnd(3, 9), rnd(1.5, 4), 0, 0, TAU); g.fill(); } g.restore(); });
  T.dirt = [0, 1].map(() => soft(shade(K.dirt, lv < 2 ? 1 : .72), '88')); T.weed = soft('#5d7030', '55');
  T.pud = mk(128, 64, g => { g.fillStyle = shade(K.dirt, .45); blob(g, 64, 32, 50, .5, 14); g.fillStyle = '#1a1a22'; blob(g, 64, 32, 43, .5, 14); g.fillStyle = 'rgba(160,190,220,.28)'; blob(g, 52, 26, 20, .25, 10); g.fillStyle = 'rgba(255,140,70,.22)'; blob(g, 78, 38, 14, .25, 10); });
  T.plate = [0, 1].map(() => { const a = awning(max(2, lv), 1); return a; });
  decorate();
}
// Manchas del piso y objetos contra las paredes. Solo decoran: no frenan a nadie
const PROPS = [['banco', 'cartel', 'cono', 'bidones'], ['bancoRoto', 'balde', 'silla', 'cartelRoto'], ['cubiertas', 'ladrillos', 'cajon', 'silla', 'yuyo'], ['cubiertas', 'tacho', 'pallet', 'yuyo', 'botellas'], ['cubiertas', 'tacho', 'pallet', 'yuyo', 'ladrillos']];
function decorate() {
  const lv = G.lv; G.decal = []; G.props = []; const put = (k, x, y, s, a = 1) => { const q = k === 'pud' ? s * 1.5 + .4 : .1; for (const [i, j] of [[0, 0], [q, 0], [-q, 0], [0, q], [0, -q], [q * .7, q * .7], [-q * .7, -q * .7]]) { const t = at(x + i, y + j); if (t === 3 || t === 9 || !t) return; } G.decal.push([k, x, y, s, a]); };
  for (const r of G.rooms) if (r.kind === 'cancha' || r.kind === 'boss') {
    const inn = m => [rnd(r.x + m, r.x + r.w - m), rnd(r.y + m, r.y + r.h - m)];
    if (lv === 1) { for (const X of [r.x + 1.7, r.x + r.w - 1.7]) for (let k = 3; k--;) put('dirt', X, r.cy + rnd(-1, 1), rnd(1, 1.5)); put('dirt', r.cx, r.cy, 1.6); for (let k = ri(4, 7); k--;) put('dirt', ...inn(1.6), rnd(.6, 1.3)); }
    if (lv === 2) { for (let k = ri(7, 11); k--;) put('weed', ...inn(1.4), rnd(.8, 1.5)); for (let k = 4; k--;) put('dirt', ...inn(1.6), rnd(.8, 1.5), .8); if (random() < .6) put('pud', ...inn(2.2), rnd(.5, .8)); }
    if (lv > 2) { for (let k = ri(6, 9); k--;) put('dirt', ...inn(1.6), rnd(.9, 1.7)); for (let k = ri(2, 4); k--;) put('weed', ...inn(1.3), rnd(.4, .8)); for (let k = ri(1, lv === 4 ? 4 : 2); k--;) put('pud', ...inn(2.2), rnd(.5, 1.05)); }
  } else if (lv) for (let k = ri(0, lv + 1); k--;) put(lv === 1 || random() < .5 ? 'pud' : 'dirt', rnd(r.x + 1.7, r.x + r.w - 1.7), rnd(r.y + 1.7, r.y + r.h - 1.7), rnd(.35, .7));
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { if (G.m[y * N + x] !== 9 || G.torch.some(t => abs(t.x - x - .5) < 1 && abs(t.y - y - .5) < 1)) continue; const R = !solid(x + 1, y) && solid(x - 1, y), L = !solid(x, y + 1) && solid(x, y - 1); if (R === L || hash(x, y, 5 + G.floor) > .11 + lv * .02) continue; const X = R ? x + 1.34 : x + .5, Y = R ? y + .5 : y + 1.34; if (at(X, Y) === 3 || G.rooms.some(r => (r.kind === 'cancha' || r.kind === 'boss') && abs(Y - r.cy) < 1.9 && (abs(X - r.x) < 1.5 || abs(X - r.x - r.w) < 1.5))) continue; G.props.push({ x: X, y: Y, k: PROPS[lv][floor(hash(x, y, 9) * PROPS[lv].length)], s: R ? 1 : -1, h: hash(x, y, 3) }); }
}
function drawDecals(inV) { for (const [k, x, y, s, a] of G.decal) { const X = px(x, y), Y = py(x, y); if (!inV(X, Y, 90)) continue; const q = k === 'dirt' ? T.dirt[x * 7 & 1] : T[k]; ctx.globalAlpha = a; ctx.drawImage(q, X - 64 * s, Y - 32 * s, 128 * s, 64 * s); } ctx.globalAlpha = 1; }
// Caja isométrica chica para armar objetos: centro (X,Y), largo a lo largo de la pared, ancho, alto y altura desde el piso
function bx(X, Y, s, l, w, h, z, c) { const a = [s * 16 * l, -8 * l], b = [s * 16 * w, 8 * w], P = (i, j, k) => [X + a[0] * i * -1 + b[0] * j, Y - a[1] * i * -1 * -1 + b[1] * j - z - k], F = (q, col) => { ctx.fillStyle = col; ctx.beginPath(); for (const v of q) ctx.lineTo(...v); ctx.fill(); }; F([P(-1, 1, 0), P(1, 1, 0), P(1, 1, h), P(-1, 1, h)], shade(c, .8)); const e = s * 1; F([P(1, -1, 0), P(1, 1, 0), P(1, 1, h), P(1, -1, h)], shade(c, .55)); F([P(-1, -1, 0), P(-1, 1, 0), P(-1, 1, h), P(-1, -1, h)], shade(c, .55)); F([P(-1, 1, 0), P(1, 1, 0), P(1, 1, h), P(-1, 1, h)], shade(c, .8)); F([P(-1, -1, h), P(1, -1, h), P(1, 1, h), P(-1, 1, h)], shade(c, 1.15)); }
const tyre = (X, Y, r = 11) => { ctx.fillStyle = '#131015'; ctx.beginPath(); ctx.ellipse(X, Y, r, r * .55, 0, 0, TAU); ctx.fill(); ctx.fillRect(X - r, Y - 6, r * 2, 6); ctx.fillStyle = '#2b262e'; ctx.beginPath(); ctx.ellipse(X, Y - 6, r, r * .55, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#0c090c'; ctx.beginPath(); ctx.ellipse(X, Y - 6, r * .52, r * .28, 0, 0, TAU); ctx.fill(); };
function drawProp(o, X, Y, now) {
  const s = o.s, C = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(X + x, Y + y, w, h); }; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(X, Y + 1, 19, 9, 0, 0, TAU); ctx.fill();
  switch (o.k) {
    case 'banco': case 'bancoRoto': { const r = o.k === 'bancoRoto'; bx(X, Y, s, .9, .12, 7, 0, '#3a3f48'); bx(X, Y, s, r ? .7 : .95, .3, 3, 7, r ? '#7a5636' : '#8fd0ff'); break; }
    case 'cartel': bx(X, Y, s, 1, .07, 17, 0, '#f2f4f8'); bx(X, Y, s, .9, .075, 6, 6, '#2c6fc2'); break;
    case 'cartelRoto': bx(X, Y, s, .8, .07, 14, 0, '#a89f86'); bx(X, Y, s, .4, .075, 5, 5, '#8a4422'); break;
    case 'cono': for (const k of [-9, 7]) { ctx.fillStyle = '#ff7a2e'; ctx.beginPath(); ctx.moveTo(X + k - 5, Y + 1); ctx.lineTo(X + k, Y - 14); ctx.lineTo(X + k + 5, Y + 1); ctx.fill(); C('#fff', k - 2.8, -7, 5.6, 2.6); } break;
    case 'bidones': for (const k of [-8, 0, 8]) { C('#dff2ff', k - 2.6, -10, 5.2, 11); C('#2c6fc2', k - 1.6, -13, 3.2, 3); } break;
    case 'balde': C('#b9822f', -6, -11, 12, 11); C('#5f4418', -6, -11, 3, 11); ctx.fillStyle = '#1d2a30'; ctx.beginPath(); ctx.ellipse(X, Y - 11, 6, 2.6, 0, 0, TAU); ctx.fill(); break;
    case 'silla': { const c = o.h < .5 ? '#e6e0d4' : '#a8392c'; C(shade(c, .6), -7, -9, 2, 9); C(shade(c, .6), 5, -9, 2, 9); C(c, -8, -12, 16, 4); C(shade(c, .85), -7, -25, 14, 12); C('rgba(0,0,0,.35)', -4, -22, 8, 2); C('rgba(0,0,0,.35)', -4, -18, 8, 2); break; }
    case 'ladrillos': for (let j = 0; j < 3; j++) bx(X, Y, s, .62 - j * .17, .34 - j * .06, 5, j * 5, j % 2 ? '#8f4a30' : '#a85a3c'); break;
    case 'cajon': bx(X, Y, s, .45, .4, 13, 0, '#8a6338'); C('rgba(0,0,0,.4)', -12, -5, 24, 1.2); break;
    case 'pallet': for (let j = 0; j < 3; j++) bx(X, Y, s, .8, .5, 2.4, j * 5, '#7a5636'); break;
    case 'cubiertas': tyre(X, Y); if (o.h > .3) tyre(X, Y - 7); if (o.h > .6) tyre(X + 1, Y - 14); if (o.h < .5) tyre(X + 15 * s, Y + 8, 9); break;
    case 'tacho': C('#6a3820', -8, -20, 16, 20); C('#3f2114', -8, -20, 4, 20); C('#8a5230', -8, -14, 16, 1.6); C('#8a5230', -8, -7, 16, 1.6); ctx.fillStyle = '#ff8a1e'; ctx.beginPath(); ctx.ellipse(X, Y - 20, 8, 3.4, 0, 0, TAU); ctx.fill(); flame(X - 2, Y - 19, 1, now + o.h * 9); flame(X + 3, Y - 18, .7, now + o.h * 5); break;
    case 'botellas': for (const [x, y, c] of [[-9, 0, '#3f6b3a'], [-2, 2, '#6b3a1e'], [6, -1, '#3f6b3a']]) { C(c, x - 2, y - 9, 4, 9); C(c, x - .9, y - 13, 1.8, 4); } break;
    case 'yuyo': ctx.lineWidth = 1.6; for (let k = 0; k < 11; k++) { const a = -PI / 2 + (k - 5) * .2, l = 10 + (k * 7 % 9); ctx.strokeStyle = k % 2 ? '#6f7a3a' : '#4c5a2a'; ctx.beginPath(); ctx.moveTo(X + (k - 5) * 1.6, Y); ctx.quadraticCurveTo(X + (k - 5) * 2, Y - l * .6, X + cos(a) * l, Y + sin(a) * l); ctx.stroke(); } break; }
}
// Pared de cada baldosa: alta, baja o alambrado, y si lleva alero de chapa
function wallAt(x, y) {
  const c = y * N + x; let w = G.wc[c]; if (w) return w; const lv = G.lv, oR = !solid(x + 1, y), oL = !solid(x, y + 1), back = oR || oL || !solid(x + 1, y + 1), fr = !solid(x - 1, y) || !solid(x, y - 1) || !solid(x - 1, y - 1), low = !back || fr, seg = hash(x >> 2, y >> 2, G.floor), grass = [[1, 0], [0, 1], [1, 1]].some(([i, j]) => at(x + i, y + j) === 2), v = floor(hash(x, y, 1) * 9);
  w = { s: low ? T.low[v % 3] : T.wall[v > 4 ? 0 : v], h: low ? 15 : 64, a: [] }; if (v > 4 && !low && lv) w.s = T.wall[v % 4];
  if (!low && grass && T.fence && !G.torch.some(t => abs(t.x - x - .5) < .7 && abs(t.y - y - .5) < .7) && seg < (lv === 2 ? .45 : .7)) { w.s = T.fence[oR && oL || !oR && !oL ? 2 : oR ? 0 : 1][v % 3]; }
  else if (!low && seg > (grass ? [2, .9, .72, .6, .55] : [2, .55, .3, .15, .15])[lv] && (lv < 3 || v)) { if (oR) w.a.push([T.awR[v % 3], 1]); if (oL) w.a.push([T.awL[v % 3], -1]); }
  return G.wc[c] = w;
}
// Farol según la categoría: aplique, tubo que titila, foco pelado o antorcha
function lamp(X, Y, now, k) { const lv = G.lv; if (lv === 0) { ctx.fillStyle = '#2b3040'; ctx.fillRect(X - 6, Y - 42, 12, 4); ctx.fillStyle = '#fff6e0'; ctx.fillRect(X - 5, Y - 38, 10, 4); } else if (lv === 1) { ctx.fillStyle = '#30362f'; ctx.fillRect(X - 9, Y - 42, 18, 3); ctx.fillStyle = flick(now, k) > .6 ? '#fff0c0' : '#8a7a50'; ctx.fillRect(X - 8, Y - 39, 16, 2.6); } else if (lv === 2) { ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X, Y - 60); ctx.lineTo(X, Y - 41); ctx.stroke(); ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(X, Y - 38, 3.6, 0, TAU); ctx.fill(); } else { ctx.fillStyle = '#2a1a14'; ctx.fillRect(X - 2, Y - 34, 4, 14); flame(X, Y - 33, 1, now + k.ph); } }
const flick = (now, k) => G.lv !== 1 || RM ? 1 : sin(now * 2.1 + k.ph * 3) > .86 ? (sin(now * 47 + k.ph) > 0 ? 1 : .35) : 1;

function chalk(r) {   // líneas de cal: se van borrando con cada descenso
  const lv = G.lv, L = (a, b, c, d) => { ctx.beginPath(); ctx.moveTo(px(a, b), py(a, b)); ctx.lineTo(px(c, d), py(c, d)); ctx.stroke(); }, i = .55, x = r.x + i, y = r.y + i, X = r.x + r.w - i, Y = r.y + r.h - i, b = r.kind === 'boss';
  ctx.strokeStyle = `rgba(${b ? '255,222,205' : '244,240,230'},${min(.9, G.k.chalk + (b ? .15 : 0))})`; ctx.lineWidth = [3.4, 3, 3, 2.6, 2.4][lv]; ctx.setLineDash([[], [46, 5, 20, 9], [22, 9, 9, 14], [13, 16, 6, 22], [9, 24, 5, 30]][lv]); ctx.lineDashOffset = r.x * 13; L(x, y, X, y); L(X, y, X, Y); L(X, Y, x, Y); L(x, Y, x, y); L(r.cx, y, r.cx, Y); ring(r.cx, r.cy, b ? 2.3 : 1.5); ctx.stroke(); const a = r.h * .24, k = b ? 2.6 : 1.7; for (const [e, s] of [[x, 1], [X, -1]]) { L(e, r.cy - a, e + s * k, r.cy - a); L(e + s * k, r.cy - a, e + s * k, r.cy + a); L(e + s * k, r.cy + a, e, r.cy + a); } ctx.setLineDash([]);
}
function goal(x, y, s, big) {   // arco blanco con red, red rota, caño oxidado o palos; en el fondo, dos montoncitos de ropa
  const lv = G.lv, H = 40, a = 1.35, sg = Math.sign(s), q0 = hash(floor(x * 3), floor(y * 3)); if (lv > 2 && !big && q0 < .45) { for (const k of [-1, 1]) { const X = px(x, y + k * a), Y = py(x, y + k * a); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(X, Y + 1, 13, 6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = k > 0 ? '#3f6ca0' : '#a03a34'; ctx.beginPath(); ctx.ellipse(X, Y - 3, 11, 6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = k > 0 ? '#8fb8de' : '#d9cfc0'; ctx.beginPath(); ctx.ellipse(X + 2, Y - 7, 7, 4, .3, 0, TAU); ctx.fill(); } return; }
  const bend = [0, 0, 5, 7, 9][lv], P = (X, Y, h) => [px(X, Y), py(X, Y) - h], q = [P(x, y - a, 0), P(x, y - a, H), P(x, y + a, H - bend), P(x, y + a, 0)], b = x + s * .9; if (lv === 2) q.splice(2, 0, P(x, y, H - 7)); if (lv > 2) { q[1][0] += 3; q[2][0] -= 4; }
  if (lv < 3) { ctx.strokeStyle = `rgba(235,230,225,${[.42, .3, .2][lv]})`; ctx.lineWidth = 1; const skip = i => lv && hash(i, floor(x), 7) < [0, .3, .62][lv]; for (let i = 0; i <= 12; i++) { if (skip(i)) continue; const Y = y - a + i * a / 6; ctx.beginPath(); ctx.moveTo(...P(x, Y, H - 2)); ctx.lineTo(...P(b, Y, 0)); ctx.stroke(); } for (let i = 1; i < 7; i++) { if (skip(i + 20)) continue; const u = i / 7; ctx.beginPath(); ctx.moveTo(...P(x + (b - x) * u, y - a, H * (1 - u))); ctx.lineTo(...P(x + (b - x) * u, y + (lv && i % 2 ? a * .2 : a), H * (1 - u))); ctx.stroke(); } }
  ctx.strokeStyle = ['#ffffff', '#ddd6cc', '#b07a58', '#a87c50', '#8a6444'][lv]; ctx.lineWidth = lv > 2 ? 4.6 : 4; ctx.lineJoin = 'round'; ctx.beginPath(); q.forEach(v => ctx.lineTo(...v)); ctx.stroke(); if (lv === 1 || lv === 2) { ctx.strokeStyle = '#7a3a1c'; ctx.setLineDash([5, 13, 3, 19]); ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]); } if (lv > 2) { ctx.strokeStyle = '#c9b48a'; ctx.lineWidth = 2; for (const v of [q[1], q[2]]) { ctx.beginPath(); ctx.moveTo(v[0] - 4, v[1] - 3); ctx.lineTo(v[0] + 4, v[1] + 4); ctx.moveTo(v[0] + 4, v[1] - 3); ctx.lineTo(v[0] - 4, v[1] + 4); ctx.stroke(); } }
}
