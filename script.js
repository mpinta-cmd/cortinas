/* =====================================================================
   CONFIGURACIÓN: cambia aquí el nombre, el WhatsApp y los colores.
   Si editas este archivo o styles.css, sube su ?v= en index.html.
   El nombre y el teléfono también están en los datos para Google (index.html).
   ===================================================================== */
const NEGOCIO = { nombre: 'Cortinas a medida', whatsapp: '573168690409', telefono: '316 869 0409' };   // PENDIENTE: nombre definitivo

// c: color de la tela, f: color del fondo, t: letra clara u oscura sobre ese fondo
const COLORES = {
  esmeralda: { n: 'Esmeralda', c: '#239a7b', f: '#0e5645', t: 'clara' }, mostaza: { n: 'Mostaza', c: '#ffc24a', f: '#e2962a', t: 'oscura' },
  coral: { n: 'Coral', c: '#f77f5c', f: '#b9452b', t: 'clara' }, azul: { n: 'Azul', c: '#6a8fee', f: '#274a94', t: 'clara' },
  mora: { n: 'Mora', c: '#b9437b', f: '#5f1b3e', t: 'clara' }, arena: { n: 'Arena', c: '#f3e2c4', f: '#c49a6c', t: 'oscura' },
  grafito: { n: 'Grafito', c: '#83888f', f: '#353a41', t: 'clara' }, blanco: { n: 'Blanco', c: '#ffffff', f: '#86c1d4', t: 'oscura' },
  rosa: { n: 'Rosa', c: '#fbc4bb', f: '#e0988c', t: 'oscura' }, roble: { n: 'Roble', c: '#e0a067', f: '#74452a', t: 'clara' }, nogal: { n: 'Nogal', c: '#9a6440', f: '#43281a', t: 'clara' }
};
// Colores que se ofrecen en cada cortina (el primero es el que sale al abrir la página)
const TIPOS = {
  tela: { n: 'Cortina de tela', colores: ['esmeralda', 'mora', 'mostaza', 'coral', 'azul', 'arena', 'grafito'] },
  velo: { n: 'Velo', colores: ['blanco', 'arena', 'rosa'] },
  enrollable: { n: 'Enrollable', colores: ['mostaza', 'blanco', 'coral', 'esmeralda', 'azul', 'grafito'] },
  romana: { n: 'Romana', colores: ['coral', 'arena', 'azul', 'esmeralda', 'grafito'] },
  panel: { n: 'Panel japonés', colores: ['azul', 'coral', 'arena', 'mora', 'blanco'] },
  persiana: { n: 'Persiana', colores: ['roble', 'nogal', 'blanco', 'grafito'] }
};
const IDEAS = [
  { n: 'Sala con mucha luz', d: 'cortina de tela esmeralda y velo blanco', c: 'esmeralda' }, { n: 'Habitación para dormir bien', d: 'cortina de tela azul y velo blanco', c: 'azul' },
  { n: 'Estudio sin reflejos', d: 'persiana roble', c: 'roble' }, { n: 'Comedor con ventanal', d: 'panel japonés en varios colores', c: 'coral' }
];
/* ===================================================================== */
(() => {
  'use strict';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const doc = document.documentElement, lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const hay = !!(window.gsap && window.ScrollTrigger); if (!hay) doc.classList.remove('motion');
  const mov = doc.classList.contains('motion'); if (hay) gsap.registerPlugin(ScrollTrigger);
  const movil = () => innerWidth <= 860;
  const wa = t => `https://api.whatsapp.com/send?phone=${NEGOCIO.whatsapp}&text=${encodeURIComponent(t)}`;
  $$('[data-nombre]').forEach(e => e.textContent = NEGOCIO.nombre); $$('[data-tel]').forEach(e => e.textContent = NEGOCIO.telefono);
  $$('[data-wa]').forEach(e => e.href = wa('Hola, quiero información sobre cortinas.'));

  /* ---------- Ventanas: cada cortina son 17 imágenes, de cerrada a abierta, y el color se pinta encima ---------- */
  const N = 17, SEQ = {}, vivas = new Set();
  function cargar(t) {
    if (SEQ[t]) return; const l = SEQ[t] = Array.from({ length: N }, () => ({}));
    [8, 0, 16, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15].forEach(i => ['', '-m'].forEach(s => { const im = new Image(); im.decoding = 'async'; im.onload = () => { l[i][s || 'b'] = im; vivas.forEach(v => { if (v.tipo === t) v.pinta(true); }); }; im.src = `img/seq/${t}-${i}${s}.webp`; }));
  }
  const listo = f => f && f.b && f['-m'];
  class Ventana {
    constructor(cv, tipo, color) { this.cv = cv; this.x = cv.getContext('2d'); this.o = document.createElement('canvas'); this.m = document.createElement('canvas'); for (const k of [this.o, this.m]) { k.width = cv.width; k.height = cv.height; } this.tipo = tipo; this.color = color; this._p = .4; vivas.add(this); }
    get p() { return this._p; } set p(v) { v = lim(v); if (v === this._p) return; this._p = v; this.pinta(); clearTimeout(this.q); this.q = setTimeout(() => this.pinta(true), 110); }
    cerca(i) { const l = SEQ[this.tipo]; for (let d = 0; d < N; d++) { if (listo(l[i - d])) return i - d; if (listo(l[i + d])) return i + d; } return -1; }
    capa(i, a) {
      const f = SEQ[this.tipo][i], W = this.cv.width, H = this.cv.height, o = this.o.getContext('2d'), m = this.m.getContext('2d');
      m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, W, H); m.drawImage(f['-m'], 0, 0, W, H); m.globalCompositeOperation = 'source-in'; m.fillStyle = COLORES[this.color].c; m.fillRect(0, 0, W, H);
      o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, W, H); o.drawImage(f.b, 0, 0, W, H); o.globalCompositeOperation = 'multiply'; o.drawImage(this.m, 0, 0); o.globalCompositeOperation = 'destination-in'; o.drawImage(f.b, 0, 0, W, H);
      this.x.globalAlpha = a; this.x.drawImage(this.o, 0, 0);
    }
    pinta(firme) {                              // en movimiento mezcla dos imágenes; al parar deja una sola
      if (this.fuera) return; cargar(this.tipo); const v = firme ? Math.round(this._p * (N - 1)) : this._p * (N - 1), i = Math.floor(v), r = v - i, a = this.cerca(i), b = this.cerca(Math.min(N - 1, i + 1)); if (a < 0) return;
      const x = this.x; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, this.cv.width, this.cv.height);
      if (r < .03 || a === b) this.capa(a, 1); else if (r > .97) this.capa(b, 1); else { this.capa(a, 1 - r); x.globalCompositeOperation = 'lighter'; this.capa(b, r); }
      x.globalAlpha = 1;
    }
    ir(p, d = .9) { if (hay && mov) gsap.to(this, { p: Math.round(p * (N - 1)) / (N - 1), duration: d, ease: 'power2.inOut', overwrite: true }); else this.p = Math.round(p * (N - 1)) / (N - 1); }
  }
  const SUBE = { enrollable: 1, romana: 1, persiana: 1 };
  function arrastrar(zona, v, alUsar) {         // horizontal en todas; hacia arriba también en las que suben
    let s = null; zona.addEventListener('pointerdown', e => { if (e.button) return; s = { x: e.clientX, y: e.clientY, p: v.p }; if (hay) gsap.killTweensOf(v); });
    addEventListener('pointermove', e => { if (!s) return; const w = zona.clientWidth, dx = (e.clientX - s.x) / w, dy = SUBE[v.tipo] && e.pointerType === 'mouse' ? (s.y - e.clientY) / w : 0, d = Math.abs(dx) > Math.abs(dy) ? dx : dy; if (Math.abs(d) > .012) { v.usado = true; alUsar && alUsar(); v.p = s.p + d * 1.5; } });
    const fin = () => { if (s && v.usado) v.ir(v.p, .35); s = null; }; addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
  }
  function paleta(caja, v, alCambiar) {
    caja.innerHTML = TIPOS[v.tipo].colores.map(k => `<button type="button" class="color" data-c="${k}" style="--c:${COLORES[k].c}" aria-pressed="${k === v.color}" aria-label="${COLORES[k].n}"></button>`).join('');
    caja.onclick = e => { const b = e.target.closest('.color'); if (!b) return; v.color = b.dataset.c; $$('.color', caja).forEach(x => x.setAttribute('aria-pressed', x === b)); v.pinta(true); alCambiar(v.color); };
  }
  const fondo = (e, k) => { e.style.setProperty('--fondo', COLORES[k].f); e.dataset.tinta = COLORES[k].t; };

  /* ---------- Títulos que llenan el ancho ---------- */
  function ajustar() { $$('.ajusta').forEach(e => { const w = e.closest('h1,h2,h3').clientWidth, max = innerHeight * (e.dataset.max || (movil() ? .2 : .36)); e.style.fontSize = '100px'; const W = w * (movil() ? .92 : .93), T = max * 1.16; let s = 62, k; do { e.style.fontStretch = s + '%'; k = W / e.offsetWidth * 100; s += 8; } while (k > T && s <= 150); e.style.fontSize = Math.min(k, T) + 'px'; }); }

  /* ---------- Cinta métrica ---------- */
  function curva(P) { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < 40; k++) { const t = k / 40, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)).concat(i + t)); } }
    const s = [o[0].concat(0)]; let l = 0, acc = 0; for (let i = 1; i < o.length; i++) { const d = Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]); let f = 0; while (acc + d - f >= 7) { f += 7 - acc; acc = 0; l += 7; const q = f / d; s.push([mix(o[i - 1][0], o[i][0], q), mix(o[i - 1][1], o[i][1], q), mix(o[i - 1][2], o[i][2], q), l]); } acc += d - f; } return s; }
  class Cinta {
    constructor(cvs, puntos, ancho) { this.cvs = cvs; this.puntos = puntos; this.an = ancho; this.p = 0; this.medir(); }
    medir() { const r = this.cvs[0].e.parentElement; this.W = r.clientWidth; this.H = r.clientHeight; this.d = Math.min(devicePixelRatio || 1, 1.6); this.cvs.forEach(c => { c.e.width = this.W * this.d; c.e.height = this.H * this.d; }); this.s = curva(this.puntos(this.W, this.H)); this.w = this.an(this.W); this.pinta(); }
    pinta() { const fin = Math.floor(this.s.length * this.p); this.cvs.forEach(c => { const x = c.e.getContext('2d'); x.setTransform(this.d, 0, 0, this.d, 0, 0); x.clearRect(0, 0, this.W, this.H); let ini = -1; for (let i = 1; i <= fin; i++) { const en = i < fin && c.en(this.s[i][2]); if (en && ini < 0) ini = i; if (!en && ini >= 0) { this.tramo(x, ini, i, i === fin); ini = -1; } } }); }
    tramo(x, a, b, punta) {
      const S = this.s, w = this.w, B = []; b = Math.min(b, S.length - 1); if (b - a < 2) return;
      for (let i = a; i <= b; i++) { const p = S[Math.max(0, i - 2)], q = S[Math.min(S.length - 1, i + 2)], dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1, g = .62 + .38 * Math.cos(S[i][3] / 210), h = w * g / 2; B.push([S[i][0] - dy / m * h, S[i][1] + dx / m * h, S[i][0] + dy / m * h, S[i][1] - dx / m * h, g]); }
      const cont = () => { x.beginPath(); B.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); for (let i = B.length - 1; i >= 0; i--) x.lineTo(B[i][2], B[i][3]); x.closePath(); };
      x.save(); x.shadowColor = 'rgba(0,0,0,.38)'; x.shadowBlur = 16 * this.d; x.shadowOffsetY = 12 * this.d; x.fillStyle = '#ffc72e'; cont(); x.fill(); x.restore();
      for (let i = 0; i < B.length - 1; i++) { const q = B[i], r = B[i + 1], s = (q[4] - .24) / .76; x.fillStyle = s < .5 ? `rgba(120,70,0,${(.5 - s) * .75})` : `rgba(255,255,255,${(s - .5) * .34})`; x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(r[0], r[1]); x.lineTo(r[2], r[3]); x.lineTo(q[2], q[3]); x.fill(); }
      x.strokeStyle = '#1d1712'; x.lineWidth = 1.7; x.beginPath(); B.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); x.beginPath(); B.forEach((q, i) => i ? x.lineTo(q[2], q[3]) : x.moveTo(q[2], q[3])); x.stroke();
      x.fillStyle = '#1d1712'; for (let i = a; i <= b; i++) { const k = i, q = B[i - a], L = k % 10 === 0 ? .62 : k % 5 === 0 ? .42 : .24; if (k % 1) continue; x.lineWidth = k % 10 === 0 ? 2.4 : 1.3; x.beginPath(); x.moveTo(q[2], q[3]); x.lineTo(mix(q[2], q[0], L), mix(q[3], q[1], L)); x.stroke();
        if (k % 10 === 0 && k > a + 2 && k < b - 2 && q[4] > .5) { const r = B[i - a + 1]; x.save(); x.translate(mix(q[2], q[0], .70), mix(q[3], q[1], .70)); x.rotate(Math.atan2(r[1] - q[1], r[0] - q[0])); x.scale(1, q[4]); x.font = `800 ${w * .40}px Anybody,sans-serif`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(k, 5, 0); x.restore(); } }
      if (punta) { const q = B[B.length - 1], r = B[B.length - 3]; x.strokeStyle = '#d9dde2'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(q[0] + (q[0] - q[2]) * .12, q[1] + (q[1] - q[3]) * .12); x.lineTo(q[2] - (q[0] - q[2]) * .12, q[3] - (q[1] - q[3]) * .12); x.stroke(); x.lineCap = 'butt'; }
    }
  }

  /* ---------- Portada ---------- */
  const portada = $('.portada'), heroe = $('#heroe'), vH = new Ventana($('canvas', heroe), 'tela', 'esmeralda');
  { let u = null; try { u = localStorage.getItem('cortinas-portada'); const l = ['esmeralda', 'mora', 'azul', 'coral'], q = u && l.includes(u) ? l[(l.indexOf(u) + 1) % l.length] : 'esmeralda'; vH.color = q; localStorage.setItem('cortinas-portada', q); } catch (e) {} }
  fondo(portada, vH.color); paleta($('#paleta'), vH, k => fondo(portada, k)); arrastrar(heroe, vH);
  const rel = (W, H) => { const r = heroe.getBoundingClientRect(), o = portada.getBoundingClientRect(); return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: r.width, h: r.height }; };
  const cintaH = new Cinta([{ e: $('[data-cinta=atras]'), en: t => t < 4.45 || t > 8.1 }, { e: $('[data-cinta=frente]'), en: t => t >= 4.45 && t <= 8.1 }],
    (W, H) => { const q = rel(), m = movil(), X = a => q.x + a * q.w, Y = a => q.y + a * q.h; return m ? [[-40, Y(-.40)], [X(-.30), Y(-.30)], [X(0), Y(-.16)], [X(.36), Y(-.12)], [X(.46), Y(.16)], [X(.16), Y(.30)], [X(-.2), Y(.24)], [X(-.44), Y(.30)], [-90, Y(.40)]]
      : [...(W < 1200 ? [[X(-.4), Y(-.2)], [X(-.3), Y(-.12)]] : [[-60, H * .22], [X(-.62), Y(-.34)]]), [X(-.1), Y(-.06)], [X(.52), Y(-.10)], [X(.60), Y(.22)], [X(.22), Y(.36)], [X(-.22), Y(.27)], [X(-.55), Y(.33)], [X(-.64), Y(.56)], [X(-.1), Y(.64)], [X(.1), H + 120]]; }, W => movil() ? 32 : lim(W * .034, 38, 60));
  { const c = $('#cordon'), g = { y: 0 }; let s = null, mv = false; const pon = () => c.style.transform = `translateY(${g.y}px)`, suelta = () => { if (hay && mov) gsap.to(g, { y: 0, duration: .9, ease: 'elastic.out(1,.35)', onUpdate: pon }); else { g.y = 0; pon(); } };
    const jala = () => { vH.usado = true; vH.ir(vH.p > .5 ? 0 : 1, 1.3); };
    c.addEventListener('pointerdown', e => { s = e.clientY; mv = false; c.setPointerCapture(e.pointerId); if (hay) gsap.killTweensOf(g); });
    c.addEventListener('pointermove', e => { if (s === null) return; g.y = lim(e.clientY - s, 0, 130); mv = mv || g.y > 6; pon(); });
    const fin = () => { if (s === null) return; if (g.y > 34) jala(); s = null; suelta(); }; c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
    c.addEventListener('click', () => { if (mv) { mv = false; return; } if (hay && mov) gsap.to(g, { y: 46, duration: .18, yoyo: true, repeat: 1, onUpdate: pon }); jala(); }); }
  vH._p = 0; vH.pinta();

  /* ---------- Bandas ---------- */
  $('[data-tira="1"]').innerHTML = Array.from({ length: 60 }, (_, i) => `<b>${(i % 30) + 1}0</b>`).join('');
  $('[data-tira="-1"]').innerHTML = Array(4).fill('<span>Tela</span><span>Velo</span><span>Enrollable</span><span>Romana</span><span>Panel japonés</span><span>Persiana</span><span>Blackout</span><span>Motorizada</span>').join('');

  /* ---------- Vitrina ---------- */
  const slides = $$('.slide'), VV = slides.map(s => { const t = s.dataset.tipo, v = new Ventana($('canvas', s), t, TIPOS[t].colores[0]); v.fuera = true; v._p = 0; const pon = k => { fondo(s, k); $('.col output', s).textContent = COLORES[k].n; $('[data-ya]', s).href = wa(`Hola, me interesa: ${TIPOS[t].n}, color ${COLORES[k].n.toLowerCase()}.`); }; pon(v.color); paleta($('.colores', s), v, pon); arrastrar($('.producto', s), v, () => s.classList.add('usado')); return v; });
  const puntos = $$('#puntos button'), vit = $('#vitrina');
  const activar = i => { slides.forEach((s, k) => { s.inert = mov && k !== i; }); puntos.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); const c = $('#puntos'), b = puntos[i]; c.scrollTo({ left: b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2, behavior: mov ? 'smooth' : 'auto' }); };
  const irSlide = i => { const y = vit.getBoundingClientRect().top + scrollY + (vit.offsetHeight - innerHeight) * ((i + .42) / slides.length); lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: mov ? 'smooth' : 'auto' }); };
  puntos.forEach((b, i) => b.onclick = () => irSlide(i));
  const verlos = new IntersectionObserver(es => es.forEach(e => { const v = VV[slides.indexOf(e.target)]; if (e.isIntersecting && v.fuera) { v.fuera = false; v.pinta(); if (!mov) v.p = .5; } }), { rootMargin: '80% 0px' });
  if (!mov) slides.forEach(s => verlos.observe(s));

  /* ---------- Armador ---------- */
  const A = { t: 'tela', w: 180, h: 200, n: 1 }, armar = $('.muestra'), marco = $('#marco'), vA = new Ventana($('#v-armar'), 'tela', 'esmeralda'); vA.fuera = true; vA._p = .375;
  arrastrar(marco, vA);
  function medidas() {
    const bw = armar.clientWidth * (movil() ? .66 : .68), bh = armar.clientHeight * (movil() ? .66 : .64), e = Math.min(bw / Math.max(A.w, 210), bh / Math.max(A.h, 190)), w = A.w * e, h = A.h * e, cx = armar.clientWidth / 2 + (movil() ? 14 : 10), cy = armar.clientHeight * (movil() ? .57 : .55);
    marco.style.width = w / .83 + 'px'; marco.style.height = h / .80 + 'px'; marco.style.left = cx + 'px'; marco.style.top = cy + 'px';
    Object.assign($('.ancho-r').style, { width: w + 'px', left: cx - w / 2 + 'px', top: cy - h / 2 - 62 + 'px' }); Object.assign($('.alto-r').style, { height: h + 'px', top: cy - h / 2 + 'px', left: Math.max(6, cx - w / 2 - 66) + 'px' });
    $('#r-ancho').textContent = A.w + ' cm'; $('#r-alto').textContent = A.h + ' cm'; $('#ancho').value = A.w; $('#alto').value = A.h; if (document.activeElement !== $('#ancho-n')) $('#ancho-n').value = A.w; if (document.activeElement !== $('#alto-n')) $('#alto-n').value = A.h;
  }
  function elegir(t, c) { A.t = vA.tipo = t; vA.color = c && TIPOS[t].colores.includes(c) ? c : TIPOS[t].colores.includes(vA.color) ? vA.color : TIPOS[t].colores[0]; $$('#chips .chip').forEach(b => b.setAttribute('aria-checked', b.dataset.t === t)); const p = k => { fondo(armar, k); $('#o-color').textContent = COLORES[k].n; }; paleta($('#c-armar'), vA, p); p(vA.color); vA.pinta(); }
  $('#chips').onclick = e => { const b = e.target.closest('.chip'); if (b) { elegir(b.dataset.t); vA.p = 0; vA.ir(.375, .8); } };
  for (const [k, a, b, m] of [['w', '#ancho', '#ancho-n', 500], ['h', '#alto', '#alto-n', 320]]) { $(a).oninput = e => { A[k] = +e.target.value; medidas(); }; $(b).oninput = e => { const v = parseInt(e.target.value.replace(/\D/g, ''), 10); if (v >= 40 && v <= m) { A[k] = v; medidas(); } }; $(b).onblur = e => { const v = parseInt(e.target.value.replace(/\D/g, ''), 10); A[k] = lim(v || A[k], 40, m); e.target.value = A[k]; medidas(); }; }
  $$('[data-n]').forEach(b => b.onclick = () => { A.n = lim(A.n + +b.dataset.n, 1, 50); $('#cant').textContent = A.n; });
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { vA.fuera = false; vA.pinta(); o.disconnect(); } }, { rootMargin: '100% 0px' }).observe(armar);
  $$('[data-armar]').forEach(b => b.onclick = () => { elegir(b.dataset.armar, VV[slides.findIndex(s => s.dataset.tipo === b.dataset.armar)].color); irA('#armar'); });
  elegir('tela', 'esmeralda');

  /* ---------- Cotización ---------- */
  const CL = 'cortinas-cotizacion-v2'; let C = []; try { const g = JSON.parse(localStorage.getItem(CL)); if (Array.isArray(g)) C = g.filter(x => x && x.n > 0 && (x.k === 'v' ? TIPOS[x.t] && COLORES[x.c] : x.k === 'i' ? IDEAS[x.i] : typeof x.q === 'string')).slice(0, 60); } catch (e) {}
  const desc = x => x.k === 'v' ? [TIPOS[x.t].n, `${COLORES[x.c].n}, ${x.w} × ${x.h} cm`, x.e] : x.k === 'i' ? [IDEAS[x.i].n, IDEAS[x.i].d, 'medidas por confirmar'] : [x.q, 'Extra', ''];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function mensaje() { const l = ['Hola, quiero cotizar:', '']; C.forEach((x, i) => { const [a, b, c] = desc(x); l.push(x.k === 'x' ? `${i + 1}. ${a}` : `${i + 1}. ${a}: ${b.toLowerCase()}${c ? ` (${c.toLowerCase()})` : ''}${x.n > 1 ? ` × ${x.n}` : ''}`); }); l.push('', `Lugar: ${$('#ciudad').value}`); const n = $('#nota').value.trim(); if (n) l.push(`Nota: ${n}`); return l.join('\n'); }
  const enviar = $('#enviar'), actual = () => { enviar.href = wa(mensaje()); enviar.setAttribute('aria-disabled', !C.length); enviar.tabIndex = C.length ? 0 : -1; };
  function pintaC() {
    try { localStorage.setItem(CL, JSON.stringify(C)); } catch (e) {}
    const n = C.reduce((s, x) => s + x.n, 0); $$('[data-cuenta]').forEach(e => e.textContent = n);
    $('#items').innerHTML = C.map((x, i) => { const [a, b, c] = desc(x), col = x.k === 'v' ? COLORES[x.c].c : x.k === 'i' ? COLORES[IDEAS[x.i].c].c : '#ffc72e'; return `<li><span class="tela-m" style="--c:${col}"></span><div><b>${esc(a)}</b><small>${esc(b)}${c ? '<br>' + esc(c) : ''}</small></div><div class="cant"><button type="button" data-q="${i}" data-d="-1" aria-label="${x.n > 1 ? 'Una menos' : 'Quitar'}: ${esc(a)}">${x.n > 1 ? '−' : '×'}</button>${x.k === 'x' ? '' : `<output>${x.n}</output><button type="button" data-q="${i}" data-d="1" aria-label="Una más: ${esc(a)}">+</button>`}</div></li>`; }).join('');
    $('#vacio').hidden = !!C.length; $('#vaciar').hidden = !C.length; $$('.nota').forEach(e => e.hidden = !C.length); actual();
  }
  let tA; const avisar = t => { const a = $('#aviso'); a.textContent = t; a.classList.add('ve'); clearTimeout(tA); tA = setTimeout(() => a.classList.remove('ve'), 2600); };
  function agregar(x, desde, texto) {
    const j = JSON.stringify({ ...x, n: 0 }), y = C.find(q => JSON.stringify({ ...q, n: 0 }) === j); if (y) { if (x.k !== 'x') y.n += x.n; } else C.push(x); pintaC(); avisar(texto || 'Agregado a tu cotización');
    if (hay && mov && desde) { const r = desde.getBoundingClientRect(), d = [$('.nav-carro'), $('.flotante')].map(e => e.getBoundingClientRect()).find(q => q.top > 0 && q.bottom < innerHeight) || { left: innerWidth - 80, top: 20, width: 40, height: 40 }; let k; if (desde.tagName === 'CANVAS') { k = document.createElement('canvas'); k.width = 240; k.height = 228; k.getContext('2d').drawImage(desde, 0, 0, 240, 228); } else k = desde.cloneNode(); k.className = 'vuela'; const w = Math.min(r.width, 260), h = w * r.height / r.width; Object.assign(k.style, { left: r.left + r.width / 2 - w / 2 + 'px', top: r.top + r.height / 2 - h / 2 + 'px', width: w + 'px', height: h + 'px' }); document.body.append(k); gsap.to(k, { left: d.left + d.width / 2 - 15, top: d.top + d.height / 2 - 15, width: 30, height: 30, rotation: 200, duration: .85, ease: 'power2.in', onComplete: () => { k.remove(); gsap.fromTo('[data-cuenta]', { scale: 1.7 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.4)' }); } }); }
  }
  $('#f-armar').addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur && document.activeElement.blur(); agregar({ k: 'v', t: A.t, c: vA.color, w: A.w, h: A.h, e: $('#espacio').value, n: A.n }, $('#v-armar')); A.n = 1; $('#cant').textContent = 1; });
  $$('[data-idea]').forEach(b => b.onclick = () => agregar({ k: 'i', i: +b.dataset.idea, n: 1 }, $('img', b.closest('.idea'))));
  $$('[data-extra]').forEach(b => b.onclick = () => { agregar({ k: 'x', q: b.dataset.extra, n: 1 }, $('img', b.closest('.extra'))); b.textContent = 'Agregado'; b.classList.add('ok'); setTimeout(() => { b.textContent = 'Agregar'; b.classList.remove('ok'); }, 1800); });
  $('#items').onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; const i = +b.dataset.q; C[i].n += +b.dataset.d; if (C[i].n < 1) C.splice(i, 1); pintaC(); ($(`[data-q="${Math.min(i, C.length - 1)}"][data-d="${b.dataset.d}"]`) || $('#cerrar')).focus(); };
  $('#vaciar').onclick = () => { C = []; pintaC(); $('#cerrar').focus(); }; $('#nota').oninput = $('#ciudad').onchange = actual;
  const carro = $('#carro'), velo = $('#velo-c'); let vuelve = null;
  function abrirC(si, foco = true) { if (si) { vuelve = document.activeElement; carro.hidden = velo.hidden = false; document.body.classList.add('quieto'); lenis && lenis.stop(); if (hay && mov) { gsap.fromTo(carro, { xPercent: 100 }, { xPercent: 0, duration: .5, ease: 'power3.out' }); gsap.fromTo(velo, { opacity: 0 }, { opacity: 1, duration: .3 }); } $('#cerrar').focus(); } else { carro.hidden = velo.hidden = true; document.body.classList.remove('quieto'); lenis && lenis.start(); if (foco && vuelve) vuelve.focus({ preventScroll: true }); } }
  $$('[data-carro]').forEach(b => b.onclick = () => abrirC(true)); $('#cerrar').onclick = velo.onclick = () => abrirC(false); $$('[data-cierra]').forEach(a => a.addEventListener('click', () => abrirC(false, false)));
  addEventListener('keydown', e => { if (carro.hidden) return; if (e.key === 'Escape') abrirC(false); if (e.key === 'Tab') { const f = $$('a[href],button,select,textarea', carro).filter(x => x.offsetParent && x.tabIndex >= 0), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
  pintaC();
  new IntersectionObserver(es => $('.flotante').classList.toggle('no', es[0].isIntersecting), { rootMargin: '-35% 0px' }).observe($('.armar'));

  /* ---------- Movimiento ---------- */
  let lenis = null; const nav = $('#nav'), flot = $('.flotante'); let yA = 0;
  addEventListener('scroll', () => { const y = scrollY; nav.classList.toggle('fuera', y > yA && y > innerHeight * .8); flot.classList.toggle('ve', y > yA && y > innerHeight * .8); if (Math.abs(y - yA) > 6) yA = y; }, { passive: true });
  const irA = h => { const e = $(h); if (!e) return; const y = e.getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, { duration: 1.3 }) : scrollTo({ top: y, behavior: mov ? 'smooth' : 'auto' }); };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const h = a.getAttribute('href'), k = slides.findIndex(s => '#' + s.id === h); k >= 0 && mov ? irSlide(k) : irA(h); if (h === '#armar' && a.classList.contains('saltar')) $('#ancho-n').focus({ preventScroll: true }); });

  const cintaF = new Cinta([{ e: $('[data-cinta=final]'), en: () => true }], (W, H) => { const h = $('.final h2'), T = h.offsetTop, B = T + h.offsetHeight, m = movil(), a = m ? 26 : 48; return [[-60, T + 20], [W * .10, T - a * 1.3], [W * .5, T - a * 1.9], [W * .9, T - a * 1.1], [W * (m ? 1.0 : .985), T + (B - T) * .5], [W * .93, B + a * .9], [W * .6, B + a * 1.2], [W * .3, B + a * .8], [W * .04, B + a * 1.25], [-80, B + a * .6]]; }, W => movil() ? 30 : lim(W * .032, 38, 56));

  function arranque() {
    ajustar(); medidas(); cintaH.medir(); cintaF.medir();
    if (!mov) { cintaH.p = cintaF.p = 1; cintaH.pinta(); cintaF.pinta(); vH.p = .5; activar(0); slides.forEach(s => s.inert = false); return; }
    if (window.Lenis && matchMedia('(pointer:fine)').matches) { lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    // entrada
    const f = $$('.flota img'); gsap.timeline().from('.portada h1 .ajusta', { yPercent: 60, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out' }, 0).from(heroe, { y: 120, opacity: 0, duration: .9, ease: 'power3.out' }, .15).to(vH, { p: .5, duration: 1.7, ease: 'power2.inOut' }, .7).to(cintaH, { p: 1, duration: 2.1, ease: 'power2.inOut', onUpdate: () => cintaH.pinta() }, .5).from(f, { scale: 0, duration: .8, stagger: .08, ease: 'back.out(1.8)' }, .7).from('#cordon', { y: -320, duration: 1.1, ease: 'bounce.out' }, 1);
    f.forEach((e, i) => { gsap.to(e, { y: '+=18', rotation: i % 2 ? 7 : -7, duration: 2.6 + i * .4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.6 }); });
    if (matchMedia('(pointer:fine)').matches) portada.addEventListener('pointermove', e => { const a = e.clientX / innerWidth - .5, b = e.clientY / innerHeight - .5; f.forEach(i => gsap.to(i, { x: -a * 70 * i.dataset.d, marginTop: -b * 46 * i.dataset.d, duration: .9, overwrite: 'auto' })); gsap.to(heroe, { x: a * 16, duration: 1 }); });
    ScrollTrigger.create({ trigger: portada, start: 'top top', end: 'bottom top', onUpdate: s => { if (!vH.usado && s.progress > .02 && !gsap.isTweening(vH)) vH.p = mix(.5, 1, lim(s.progress * 1.8)); } });
    gsap.to('.portada h1', { yPercent: -26, ease: 'none', scrollTrigger: { trigger: portada, start: 'top top', end: 'bottom top', scrub: true } }); gsap.to(heroe, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: portada, start: 'top top', end: 'bottom top', scrub: true } });
    $$('.tira').forEach(t => { const d = +t.dataset.tira; gsap.fromTo(t, { x: d > 0 ? 0 : -900 }, { x: d > 0 ? -900 : 0, ease: 'none', scrollTrigger: { trigger: '.bandas', start: 'top bottom', end: 'bottom top', scrub: .4 } }); });
    // vitrina: cada cortina entra como se abre la anterior
    const E = ['', 'inset(0% 50% 0% 50%)', 'inset(0% 0% 100% 0%)', 'inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 100%)', 'inset(100% 0% 0% 0%)'], n = slides.length; let act = -1;
    slides.forEach((s, i) => { s.style.zIndex = i; if (i) gsap.set(s, { clipPath: E[i] }); });
    ScrollTrigger.create({ trigger: vit, start: 'top bottom', once: true, onEnter: () => { VV[0].fuera = false; VV[0].pinta(); cargar('velo'); } });
    ScrollTrigger.create({ trigger: vit, start: 'top top', end: 'bottom bottom', onUpdate: st => pasa(st.progress * n), onRefresh: st => pasa(st.progress * n) });
    function pasa(v) {
      const i = Math.min(n - 1, Math.floor(v)), r = v - i;
      slides.forEach((s, k) => { if (!k) return; const e = lim((v - k + .30) / .30), q = 1 - e; gsap.set(s, { clipPath: k === 1 ? `inset(0% ${50 * q}% 0% ${50 * q}%)` : k === 2 || k === 3 ? `inset(0% 0% ${100 * q}% 0%)` : k === 4 ? `inset(0% 0% 0% ${100 * q}%)` : `inset(${100 * q}% 0% 0% 0%)`, visibility: e > 0 ? 'visible' : 'hidden' }); });
      const a = Math.min(n - 1, Math.floor(v + .15)); if (a !== act) { act = a; activar(a); for (const k of [a - 1, a, a + 1]) if (VV[k]) { if (VV[k].fuera) { VV[k].fuera = false; VV[k].pinta(); } } cargar(slides[Math.min(n - 1, a + 1)].dataset.tipo); }
      [i, i + 1].forEach(k => { const q = VV[k]; if (q && !q.usado) q.p = lim((v - k + .02) / .62) * .75; });
    }
    $$('.palabra .ajusta').forEach((e, i) => gsap.fromTo(e, { xPercent: i % 2 ? 7 : -7 }, { xPercent: i % 2 ? -7 : 7, ease: 'none', scrollTrigger: { trigger: vit, start: () => `top+=${(vit.offsetHeight - innerHeight) * (i - .3) / n} top`, end: () => `top+=${(vit.offsetHeight - innerHeight) * (i + 1) / n} top`, scrub: true } }));
    // ideas
    $$('.idea').forEach((e, i, l) => { gsap.fromTo($('img', e), { scale: 1.22, yPercent: -5 }, { scale: 1.09, yPercent: 3, ease: 'none', scrollTrigger: { trigger: e, start: 'top bottom', end: 'top top', scrub: true } }); if (i < l.length - 1) gsap.to(e, { scale: .94, ease: 'none', transformOrigin: '50% 0', scrollTrigger: { trigger: l[i + 1], start: 'top 80%', end: 'top 15%', scrub: true } }); });
    // extras
    const car = $('#carril'); gsap.to(car, { x: () => -(car.scrollWidth - innerWidth), ease: 'none', scrollTrigger: { trigger: '.extras', start: 'top top', end: 'bottom bottom', scrub: .3, invalidateOnRefresh: true } }); gsap.fromTo('.fondo', { x: '20vw' }, { x: '-70vw', ease: 'none', scrollTrigger: { trigger: '.extras', start: 'top bottom', end: 'bottom top', scrub: true } });
    // armador y final
    gsap.from('.regla', { opacity: 0, scale: .2, duration: .7, stagger: .15, ease: 'back.out(1.6)', scrollTrigger: { trigger: armar, start: 'top 45%' } });
    ScrollTrigger.create({ trigger: '.final', start: 'top 85%', end: 'bottom bottom', scrub: true, onUpdate: s => { cintaF.p = s.progress; cintaF.pinta(); } });
    gsap.from('.final h2 .ajusta', { yPercent: 50, opacity: 0, stagger: .12, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.final', start: 'top 55%' } });
  }
  const fuentes = document.fonts ? Promise.race([Promise.all([document.fonts.load('830 62% 100px Anybody', 'A'), document.fonts.ready]), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
  fuentes.then(arranque, arranque);
  let an = innerWidth, tr; addEventListener('resize', () => { if (innerWidth === an && movil()) return; an = innerWidth; clearTimeout(tr); tr = setTimeout(() => { ajustar(); medidas(); cintaH.medir(); cintaF.medir(); hay && ScrollTrigger.refresh(); }, 160); });
})();
