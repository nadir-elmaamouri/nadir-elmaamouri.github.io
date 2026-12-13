/* ===================== Navigation ===================== */
const nav = document.querySelector('.nav');
const burger = document.querySelector('.burger');
const links = document.querySelector('.links');
burger.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
});
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  links.classList.remove('open'); burger.classList.remove('open'); burger.setAttribute('aria-expanded', false);
}));
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 10), { passive: true });

// Sous-menus : ouverts au survol sur ordinateur, au clic sur écran tactile et dans le menu mobile
const dds = [...document.querySelectorAll('.dd')];
const closeDd = except => dds.forEach(d => { if (d !== except) { d.classList.remove('open'); d.querySelector('.dd-btn').setAttribute('aria-expanded', false); } });
dds.forEach(d => {
  const btn = d.querySelector('.dd-btn');
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const open = d.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    closeDd(d);
  });
  d.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeDd()));
});
document.addEventListener('click', e => { if (!e.target.closest('.dd')) closeDd(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeDd(); });

// Lien actif selon la section visible
const navMap = new Map([...links.querySelectorAll('a[href^="#"]')].map(a => [a.getAttribute('href').slice(1), a]));
const sectionObs = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  navMap.forEach(a => a.classList.remove('active'));
  links.querySelectorAll('.dd-btn').forEach(b => b.classList.remove('active'));
  const a = navMap.get(e.target.id);
  if (a) { a.classList.add('active'); a.closest('.dd')?.querySelector('.dd-btn').classList.add('active'); }
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('section[id]').forEach(s => sectionObs.observe(s));

/* ===================== Langue FR / EN ===================== */
// Ordre de priorité : ?lang=en dans l'adresse, puis le dernier choix du visiteur, puis la langue du navigateur.
const FR = {};
let currentLang = 'fr';
const numSuffix = el => (currentLang === 'en' && el.dataset.suffixEn !== undefined ? el.dataset.suffixEn : el.dataset.suffix) || '';
document.querySelectorAll('[data-i18n]').forEach(el => { FR[el.dataset.i18n] = el.innerHTML; });
document.querySelectorAll('[data-i18n-alt]').forEach(el => { FR['alt:' + el.dataset.i18nAlt] = el.alt; });
document.querySelectorAll('[data-i18n-aria]').forEach(el => { FR['aria:' + el.dataset.i18nAria] = el.getAttribute('aria-label'); });
FR['meta.title'] = document.title;
const metaDesc = document.querySelector('meta[name="description"]');
FR['meta.desc'] = metaDesc.content;

function setLang(lang, save) {
  currentLang = lang === 'en' ? 'en' : 'fr';
  const EN = window.I18N_EN, en = currentLang === 'en';
  const pick = (k, frVal) => (en && EN[k] !== undefined ? EN[k] : frVal);
  document.documentElement.lang = currentLang;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = pick(el.dataset.i18n, FR[el.dataset.i18n]); });
  document.querySelectorAll('[data-i18n-alt]').forEach(el => { el.alt = pick(el.dataset.i18nAlt, FR['alt:' + el.dataset.i18nAlt]); });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', pick(el.dataset.i18nAria, FR['aria:' + el.dataset.i18nAria])); });
  document.title = pick('meta.title', FR['meta.title']);
  metaDesc.content = pick('meta.desc', FR['meta.desc']);
  document.querySelectorAll('a[data-cv]').forEach(a => { a.href = window.CV_BY_LANG[currentLang]; });
  document.querySelectorAll('.num[data-done="1"]').forEach(el => { el.innerHTML = (el.dataset.prefix || '') + el.dataset.count + numSuffix(el); });
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === currentLang));
  if (window.drawCanvasLabels) window.drawCanvasLabels(en ? EN : window.I18N_FR_CANVAS);
  if (save) { try { localStorage.setItem('lang', currentLang); } catch (e) {} }
}
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang, true)));
(() => {
  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  const q = new URLSearchParams(location.search).get('lang');
  const guess = (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en';
  const start = q || saved || guess;
  if (start === 'en') setLang('en', false);
})();

/* ===================== Apparition + compteurs ===================== */
const reveal = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); reveal.unobserve(e.target);
}), { threshold: 0.12 });
document.querySelectorAll('.reveal, .skill').forEach(el => reveal.observe(el));

const counter = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, end = +el.dataset.count, pre = el.dataset.prefix || '';
  const t0 = performance.now(), dur = 1400;
  const step = t => {
    const p = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
    el.dataset.done = p >= 1 ? '1' : ''; el.innerHTML = pre + v + numSuffix(el);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step); counter.unobserve(el);
}), { threshold: 0.5 });
document.querySelectorAll('.num[data-count]').forEach(el => counter.observe(el));

/* ===================== Images des réalisations ===================== */
// Illustration affichée tant que la photo n'est pas déposée dans assets/realisations/
const PH = {
  talk:    '<rect x="70" y="40" width="180" height="100" rx="6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><path d="M90 120 C120 70 150 110 175 80 S220 60 230 70" stroke="#f2a04a" stroke-width="3" fill="none"/><rect x="140" y="150" width="40" height="30" rx="3" fill="#fff" fill-opacity=".8"/><path d="M160 140 v10" stroke="#fff" stroke-width="2"/>',
  event:   '<circle cx="110" cy="100" r="22" fill="#fff" fill-opacity=".8"/><circle cx="160" cy="88" r="26" fill="#fff" fill-opacity=".9"/><circle cx="210" cy="100" r="22" fill="#fff" fill-opacity=".8"/><path d="M70 170 q40 -50 80 0 M120 170 q40 -60 80 0 M170 170 q40 -50 80 0" fill="#fff" fill-opacity=".35"/>',
  battery: '<rect x="80" y="60" width="150" height="80" rx="10" fill="none" stroke="#fff" stroke-width="3"/><rect x="230" y="85" width="12" height="30" rx="3" fill="#fff"/><path d="M165 70 l-25 35 h22 l-10 30 30 -40 h-22z" fill="#fff"/>',
  curve:   '<path d="M60 160 H260 M60 160 V40" stroke="#fff" stroke-opacity=".6" stroke-width="2"/><path d="M70 140 C120 130 150 60 250 55" stroke="#fff" stroke-width="3" fill="none"/><g fill="#f2a04a"><circle cx="90" cy="134" r="4"/><circle cx="125" cy="118" r="4"/><circle cx="160" cy="80" r="4"/><circle cx="200" cy="64" r="4"/><circle cx="240" cy="58" r="4"/></g>',
  code:    '<rect x="70" y="45" width="180" height="110" rx="8" fill="#16191c" fill-opacity=".55" stroke="#fff" stroke-opacity=".6"/><g stroke-width="5" stroke-linecap="round"><path d="M90 75 h50" stroke="#f2a04a"/><path d="M105 95 h80" stroke="#8fb1d6"/><path d="M105 115 h55" stroke="#e8e0a8"/><path d="M90 135 h30" stroke="#5fb3c9"/></g>',
  chiller: '<rect x="90" y="50" width="140" height="100" rx="10" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3"/><g stroke="#fff" stroke-width="2" stroke-opacity=".55"><path d="M105 70 h110 M105 90 h110 M105 110 h110 M105 130 h110"/></g><g stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M160 64 v72 M129 82 l62 36 M129 118 l62 -36"/></g><path d="M60 80 h30 M230 120 h30" stroke="#f2a04a" stroke-width="4"/><path d="M60 120 h30 M230 80 h30" stroke="#8fb1d6" stroke-width="4"/>',
  mchp:    '<rect x="70" y="60" width="180" height="80" rx="10" fill="none" stroke="#fff" stroke-width="3"/><rect x="250" y="88" width="12" height="24" rx="3" fill="#fff"/><g stroke-width="5" stroke-linecap="round"><path d="M90 80 h140" stroke="#8fb1d6"/><path d="M90 100 h140" stroke="#5fb3c9"/><path d="M90 120 h140" stroke="#8fb1d6"/></g><path d="M60 160 C110 150 140 175 190 160 S250 150 270 158" stroke="#f2a04a" stroke-width="3" fill="none"/>',
  cfd:     '<g fill="none" stroke="#fff" stroke-width="2" stroke-opacity=".75"><path d="M40 70 C110 70 130 100 160 100 S220 70 280 70"/><path d="M40 100 C110 100 130 130 160 130 S220 100 280 100"/><path d="M40 130 C110 130 130 160 160 160 S220 130 280 130"/></g><ellipse cx="160" cy="80" rx="34" ry="14" fill="#16191c" fill-opacity=".6" stroke="#fff"/>'
};
const GR = {
  talk: ['#1d3b73', '#d9472b'], event: ['#2f6fb0', '#5fb3c9'], battery: ['#8c1d2a', '#f2a04a'],
  curve: ['#1d3b73', '#5fb3c9'], code: ['#2a2f35', '#e8e0a8'], cfd: ['#2f6fb0', '#e8e0a8'],
  chiller: ['#1d3b73', '#5fb3c9'], mchp: ['#8c1d2a', '#2f6fb0']
};
document.querySelectorAll('.media[data-ph]').forEach((m, i) => {
  const k = m.dataset.ph, [c1, c2] = GR[k] || GR.cfd;
  m.insertAdjacentHTML('afterbegin',
    `<svg class="ph" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="phg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
      <rect width="320" height="200" fill="url(#phg${i})"/>${PH[k] || ''}</svg>`);
  const img = m.querySelector('img');
  if (!img) return;
  const drop = () => img.remove();
  if (img.complete && img.naturalWidth === 0) drop(); else img.addEventListener('error', drop);
});

/* ===================== Carte thermique du héros ===================== */
(function thermal() {
  const base = document.getElementById('thermo'), over = document.getElementById('flow');
  if (!base) return;
  const k = Math.min(2, window.devicePixelRatio || 1);
  const W0 = 760, H0 = 330, W = Math.round(W0 * k), H = Math.round(H0 * k);
  base.width = over.width = W; base.height = over.height = H;
  const g = base.getContext('2d'), f = over.getContext('2d');
  const font = '"Segoe UI", Calibri, Carlito, Arial, sans-serif';

  const S = 1.08 * k, OX = 70 * k, OY = 40 * k;
  const P = (x, y) => [OX + x * S, OY + y * S];
  const car = new Path2D();
  (() => {
    const m = (x, y) => car.moveTo(...P(x, y)), l = (x, y) => car.lineTo(...P(x, y));
    const q = (cx, cy, x, y) => car.quadraticCurveTo(...P(cx, cy), ...P(x, y));
    m(8, 146); q(6, 122, 30, 114); l(118, 100); q(168, 60, 232, 47); l(362, 43); q(424, 46, 474, 90);
    l(540, 101); q(562, 106, 562, 130); l(562, 150); q(562, 160, 550, 160); l(500, 160);
    car.arc(...P(455, 160), 46 * S, 0, Math.PI, true); l(170, 160);
    car.arc(...P(125, 160), 46 * S, 0, Math.PI, true); l(20, 160); q(8, 160, 8, 146); car.closePath();
  })();
  const groundY = OY + 206 * S;

  // Champ de température : sources chaudes (batterie, moteur, onduleur) et puits froids (habitacle, radiateur)
  const src = [[285, 150, 120, 10, 22], [470, 135, 22, 18, 26], [500, 120, 16, 14, 14], [60, 128, 40, 22, 12], [300, 95, 110, 34, -12], [16, 128, 10, 30, -10]];
  const T = (lx, ly) => src.reduce((t, [x, y, sx, sy, a]) => t + a * Math.exp(-((lx - x) ** 2) / (2 * sx * sx) - ((ly - y) ** 2) / (2 * sy * sy)), 26);
  const stops = [[14, [29, 59, 115]], [20, [47, 111, 176]], [26, [95, 179, 201]], [32, [232, 224, 168]], [38, [242, 160, 74]], [44, [217, 71, 43]], [50, [140, 29, 42]]];
  const cmap = t => {
    if (t <= stops[0][0]) return stops[0][1];
    for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) {
      const [a, ca] = stops[i - 1], [b, cb] = stops[i], r = (t - a) / (b - a);
      return ca.map((v, j) => Math.round(v + (cb[j] - v) * r));
    }
    return stops[stops.length - 1][1];
  };

  const x0 = Math.floor(OX), x1 = Math.ceil(OX + 565 * S), y0 = Math.floor(OY + 40 * S), y1 = Math.ceil(OY + 210 * S);
  const w = x1 - x0, h = y1 - y0, img = g.createImageData(w, h), d = img.data;
  const field = new Float32Array(w * h), inside = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = x0 + i, Y = y0 + j, n = j * w + i;
    if (!g.isPointInPath(car, X, Y)) continue;
    inside[n] = 1; field[n] = T((X - OX) / S, (Y - OY) / S);
  }
  const band = v => Math.floor(v / 3);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const n = j * w + i; if (!inside[n]) continue;
    let [r, gg, b] = cmap(field[n]);
    const edge = (i + 1 < w && inside[n + 1] && band(field[n + 1]) !== band(field[n])) ||
                 (j + 1 < h && inside[n + w] && band(field[n + w]) !== band(field[n]));
    if (edge) { r = r * .45 + 140; gg = gg * .45 + 140; b = b * .45 + 140; }
    const p = n * 4; d[p] = r; d[p + 1] = gg; d[p + 2] = b; d[p + 3] = 255;
  }
  g.putImageData(img, x0, y0);

  // Vitrages, contour et roues
  g.save(); g.clip(car);
  const win = new Path2D();
  win.moveTo(...P(136, 100)); win.quadraticCurveTo(...P(178, 66), ...P(234, 57)); win.lineTo(...P(452, 57));
  win.quadraticCurveTo(...P(470, 80), ...P(452, 96)); win.lineTo(...P(136, 100)); win.closePath();
  g.fillStyle = 'rgba(14,17,20,0.55)'; g.fill(win);
  g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 1.2 * k; g.stroke(win);
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2 * k; g.stroke(car);
  for (const cx of [125, 455]) {
    const [x, y] = P(cx, 160);
    g.fillStyle = '#121518'; g.beginPath(); g.arc(x, y, 40 * S, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2 * k; g.stroke();
    g.strokeStyle = 'rgba(143,177,214,0.6)'; g.lineWidth = 1.2 * k;
    for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26 * S * Math.cos(a * Math.PI / 3), y + 26 * S * Math.sin(a * Math.PI / 3)); g.stroke(); }
    g.beginPath(); g.arc(x, y, 26 * S, 0, 7); g.stroke();
  }
  g.strokeStyle = 'rgba(95,179,201,0.18)'; g.lineWidth = 1 * k;
  g.beginPath(); g.moveTo(0, groundY + 2 * k); g.lineTo(W, groundY + 2 * k); g.stroke();

  // Lignes de courant au-dessus du véhicule
  const roof = new Float32Array(W).fill(groundY);
  const cxA = Math.floor(OX), cxB = Math.ceil(OX + 565 * S);
  for (let X = cxA; X < cxB; X++) for (let Y = y0; Y < groundY; Y++) if (g.isPointInPath(car, X, Y)) { roof[X] = Y; break; }
  const smooth = (arr, r) => {
    const out = new Float32Array(arr.length);
    for (let i = 0; i < arr.length; i++) { let s = 0, c = 0; for (let q = -r; q <= r; q += 2) { const j = i + q; if (j >= 0 && j < arr.length) { s += arr[j]; c++; } } out[i] = s / c; }
    return out;
  };
  const lines = [];
  for (let n = 0; n < 8; n++) {
    const off = (10 + n * 13) * k, env = smooth(roof, Math.round((24 + n * 9) * k)), pts = [];
    for (let X = 0; X < W; X += 3) pts.push([X, Math.min(env[X], groundY) - off - 4 * k]);
    lines.push(pts);
    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    const grad = g.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, 'rgba(95,179,201,0)'); grad.addColorStop(.12, `rgba(95,179,201,${.4 - n * .035})`);
    grad.addColorStop(1, `rgba(143,177,214,${.25 - n * .02})`);
    g.strokeStyle = grad; g.lineWidth = 1.1 * k; g.stroke();
  }

  // Sondes
  g.font = `${12.5 * k}px ${font}`; g.textBaseline = 'middle';
  const probe = (lx, ly, tx, ty, label, align) => {
    const [px, py] = P(lx, ly), dir = align === 'right' ? -1 : 1;
    tx *= k; ty *= k;
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1 * k;
    g.beginPath(); g.moveTo(px, py); g.lineTo(tx, ty); g.lineTo(tx + 10 * k * dir, ty); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, 3 * k, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(px, py, 6 * k, 0, 7); g.stroke();
    labelPos.push([label, tx + 14 * k * dir, ty, align === 'right' ? 'right' : 'left']);
    return [px, py];
  };
  const labelPos = [];
  const pts = [
    probe(285, 152, 330, 314, 'canvas.bat', 'right'),
    probe(470, 134, 610, 314, 'canvas.mot', 'left'),
    probe(300, 86, 300, 22, 'canvas.hab', 'right'),
    probe(20, 128, 40, 314, 'canvas.rad', 'left')
  ];

  // Barre de couleurs
  const bx = 570 * k, by = 18 * k, bw = 160 * k, bh = 7 * k;
  for (let i = 0; i < bw; i++) { const [r, gg, b] = cmap(14 + 36 * i / bw); g.fillStyle = `rgb(${r},${gg},${b})`; g.fillRect(bx + i, by, 1, bh); }
  g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 1; g.strokeRect(bx - .5, by - .5, bw + 1, bh + 1);

  // Textes dessinés à part pour pouvoir changer de langue sans tout recalculer
  const clean = g.getImageData(0, 0, W, H);
  window.drawCanvasLabels = L => {
    g.putImageData(clean, 0, 0);
    g.font = `${12.5 * k}px ${font}`; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,0.85)';
    labelPos.forEach(([key, x, y, al]) => { g.textAlign = al; g.fillText(L[key], x, y); });
    g.fillStyle = 'rgba(255,255,255,0.65)'; g.font = `${11 * k}px ${font}`; g.textBaseline = 'top';
    g.textAlign = 'left'; g.fillText(L['canvas.cold'], bx, by + 12 * k);
    g.textAlign = 'right'; g.fillText(L['canvas.hot'], bx + bw, by + 12 * k);
    g.textBaseline = 'middle'; g.fillText(L['canvas.temp'], bx - 8 * k, by + 4 * k);
  };
  window.drawCanvasLabels(currentLang === 'en' ? window.I18N_EN : window.I18N_FR_CANVAS);

  // Animation : particules d'air le long des lignes de courant + sondes pulsantes
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let t = 0, visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(frame); }).observe(over);
  function frame() {
    if (!visible) return;
    t += 1;
    f.clearRect(0, 0, W, H);
    lines.forEach((pts, n) => {
      f.beginPath(); pts.forEach(([x, y], i) => i ? f.lineTo(x, y) : f.moveTo(x, y));
      f.setLineDash([18 * k, 90 * k]); f.lineDashOffset = -(t * (2.2 - n * .12) * k) - n * 37 * k;
      f.strokeStyle = `rgba(200,230,245,${.55 - n * .05})`; f.lineWidth = 1.6 * k; f.stroke();
    });
    f.setLineDash([]);
    pts.forEach(([x, y], i) => {
      const p = ((t / 90) + i * .25) % 1;
      f.strokeStyle = `rgba(255,255,255,${.6 * (1 - p)})`; f.lineWidth = 1.2 * k;
      f.beginPath(); f.arc(x, y, (6 + p * 12) * k, 0, 7); f.stroke();
    });
    requestAnimationFrame(frame);
  }
})();

/* ===================== Agrandissement des photos ===================== */
const lb = document.querySelector('.lightbox');
if (lb) {
  const lbImg = lb.querySelector('img');
  document.querySelectorAll('img[data-zoom]').forEach(img => img.addEventListener('click', () => {
    lbImg.src = img.src; lbImg.alt = img.alt; lb.hidden = false;
  }));
  lb.addEventListener('click', () => { lb.hidden = true; });
  addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });
}

/* ===================== Refonte visuelle ===================== */
// Barre de progression de lecture + boutons flottants (après le héros)
(() => {
  const bar = document.querySelector('.progress span'), fab = document.querySelector('.fab'), hero = document.querySelector('.hero');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    if (fab && hero) fab.classList.toggle('show', scrollY > hero.offsetHeight * .7);
  };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
})();

// Schéma de la boucle thermique : apparition progressive
document.querySelectorAll('.tloop').forEach(el => reveal.observe(el));

// Cartes des réalisations : le texte s'ouvre au toucher (écrans tactiles)
document.querySelectorAll('.card').forEach(c => c.addEventListener('click', e => {
  if (e.target.closest('a')) return;
  const was = c.classList.contains('open');
  document.querySelectorAll('.card.open').forEach(o => o.classList.remove('open'));
  if (!was) c.classList.add('open');
}));

// Carrousels : flèches, points, glissement, défilement automatique (en pause au survol / si un détail est ouvert)
document.querySelectorAll('.slider').forEach(sl => {
  const track = sl.querySelector('.slides'), slides = [...track.children], dots = sl.querySelector('.sl-dots');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, timer = null, hover = false, visible = false;
  slides.forEach((_, k) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', String(k + 1));
    b.addEventListener('click', () => go(k, true)); dots.appendChild(b);
  });
  function go(k, user) {
    i = (k + slides.length) % slides.length;
    track.style.transform = `translateX(${-100 * i}%)`;
    [...dots.children].forEach((d, n) => d.setAttribute('aria-current', n === i));
    slides.forEach((s, n) => s.setAttribute('aria-hidden', n !== i));
    if (user) restart();
  }
  const paused = () => hover || !visible || document.hidden || sl.querySelector('details[open]');
  function restart() { clearInterval(timer); if (!reduce && sl.dataset.auto) timer = setInterval(() => { if (!paused()) go(i + 1); }, +sl.dataset.auto); }
  sl.querySelector('.sl-prev')?.addEventListener('click', () => go(i - 1, true));
  sl.querySelector('.sl-next')?.addEventListener('click', () => go(i + 1, true));
  sl.addEventListener('mouseenter', () => hover = true); sl.addEventListener('mouseleave', () => hover = false);
  sl.addEventListener('focusin', () => hover = true); sl.addEventListener('focusout', () => hover = false);
  sl.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(i - 1, true); if (e.key === 'ArrowRight') go(i + 1, true); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(sl);
  // Glissement au doigt ; un vrai glissement n'ouvre pas l'agrandissement de la photo
  let x0 = null, moved = false;
  track.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
  track.addEventListener('pointerup', e => {
    if (x0 === null) return; const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { moved = true; go(i + (dx < 0 ? 1 : -1), true); }
  });
  track.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  go(0); restart();
});

// Version téléphone : boutons « En savoir plus / Voir le détail / Lire la recommandation »
document.querySelectorAll('.mfold-btn').forEach(b => {
  const box = b.nextElementSibling;
  b.addEventListener('click', () => {
    const open = box.classList.toggle('open');
    b.setAttribute('aria-expanded', open);
  });
});
