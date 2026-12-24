/* =====================================================================
   CONFIGURACIÓN: cambia aquí el nombre, el WhatsApp y los colores.
   Si editas este archivo, escena.js o styles.css, sube su ?v= en index.html.
   El nombre y el teléfono también están en los datos para Google (index.html).
   ===================================================================== */
const NEGOCIO = { nombre: 'Cortinas a medida', whatsapp: '573168690409', telefono: '316 869 0409' };   // PENDIENTE: nombre definitivo

const COLORES = {
  lino: ['Lino', '#d8cbb3'], hueso: ['Hueso', '#efece4'], salvia: ['Salvia', '#9aa592'], petroleo: ['Petróleo', '#3a6a74'], ocre: ['Ocre', '#bd9350'], vino: ['Vino', '#7a4256'], grafito: ['Grafito', '#5b6467'], niebla: ['Niebla', '#cdd8d9'],
  roble: ['Roble', '#a57a50'], nogal: ['Nogal', '#6b452c'], marfil: ['Marfil', '#e4ded0'], pizarra: ['Pizarra', '#4a5254']
};
// Colores que se ofrecen en cada tipo (el primero es el que sale al bajar por la página)
const TIPOS = {
  tela: { n: 'Cortina de tela', b: 'Tela', c: ['lino', 'hueso', 'salvia', 'petroleo', 'ocre', 'vino', 'grafito'] },
  velo: { n: 'Velo', b: 'Velo', c: ['hueso', 'lino', 'niebla'] },
  enrollable: { n: 'Enrollable', b: 'Enrollable', c: ['salvia', 'hueso', 'lino', 'petroleo', 'grafito'] },
  romana: { n: 'Romana', b: 'Romana', c: ['lino', 'hueso', 'ocre', 'vino', 'petroleo'] },
  panel: { n: 'Panel japonés', b: 'Panel', c: ['ocre', 'lino', 'salvia', 'grafito'] },
  persiana: { n: 'Persiana', b: 'Persiana', c: ['roble', 'nogal', 'marfil', 'pizarra'] }
};
// Diseñador: modelos de ventana, marcos y paredes que se pueden escoger
const VENTANAS = { tres: ['Tres hojas', 'ventana de tres hojas'], dos: ['Dos hojas', 'ventana de dos hojas'], cuadricula: ['Cuadrícula', 'ventana en cuadrícula'], ventanal: ['Ventanal al piso', 'ventanal al piso'], arco: ['Con arco', 'ventana con arco'] };
const MARCOS = { blanco: ['Blanco', '#d9d6cc'], roble: ['Roble', '#a07a52', 1], nogal: ['Nogal', '#5b3d28', 1], negro: ['Negro', '#23282a'] };   // el 1 dibuja veta de madera
const PAREDES = { nieve: ['Nieve', '#e6e5e0'], hueso: ['Hueso', '#d9d2c3'], arena: ['Arena', '#cbb89a'], trigo: ['Trigo', '#c2a06a'], arcilla: ['Arcilla', '#b98f7e'], teja: ['Teja', '#a2604a'], ciruela: ['Ciruela', '#5d3f4c'], piedra: ['Piedra', '#a9a9a1'], humo: ['Azul humo', '#8799a3'], petroleo: ['Petróleo', '#48616a'], salvia: ['Salvia', '#93a08c'], bosque: ['Bosque', '#42584b'], grafito: ['Grafito', '#4a4f51'] };
// Segunda capa: con qué cortinas combina, qué tan abierta sale y si va delante
const CAPAS = {
  velo: { n: 'velo', b: 'Con velo', tipo: 'velo', p: 0, para: ['tela'], c: ['hueso', 'lino', 'niebla'] },
  enrollable: { n: 'enrollable', b: 'Con enrollable', tipo: 'enrollable', p: .5, para: ['tela'], c: ['hueso', 'lino', 'salvia', 'petroleo', 'grafito'] },
  caidas: { n: 'caídas de tela', b: 'Con caídas de tela', tipo: 'tela', p: 1, delante: true, para: ['velo', 'enrollable', 'romana', 'persiana'], c: ['lino', 'hueso', 'salvia', 'petroleo', 'ocre', 'vino', 'grafito'] }
};
// Combinaciones listas. La miniatura de cada una está en img/combos/
const COMBOS = [
  { id: 'sala', n: 'Sala luminosa', ventana: 'tres', marco: 'blanco', pared: 'hueso', tipo: 'tela', color: 'lino', p: .62, capa: 'velo', capaC: 'hueso', hora: .30 },
  { id: 'casona', n: 'Casona con arco', ventana: 'arco', marco: 'nogal', pared: 'arcilla', tipo: 'tela', color: 'hueso', p: .78, capa: null, capaC: 'hueso', hora: .34 },
  { id: 'campo', n: 'Casa de campo', ventana: 'cuadricula', marco: 'blanco', pared: 'salvia', tipo: 'romana', color: 'lino', p: .56, capa: null, capaC: 'lino', hora: .40 },
  { id: 'hotel', n: 'Suite de hotel', ventana: 'dos', marco: 'negro', pared: 'petroleo', tipo: 'tela', color: 'ocre', p: .60, capa: 'enrollable', capaC: 'hueso', hora: .60 },
  { id: 'nordica', n: 'Ventanal nórdico', ventana: 'ventanal', marco: 'roble', pared: 'nieve', tipo: 'velo', color: 'hueso', p: 0, capa: 'caidas', capaC: 'lino', hora: .45 },
  { id: 'estudio', n: 'Estudio moderno', ventana: 'dos', marco: 'negro', pared: 'piedra', tipo: 'persiana', color: 'nogal', p: .38, capa: null, capaC: 'grafito', hora: .70 }
];
const IDEAS = [{ n: 'Sala con mucha luz', d: 'cortina de tela y velo, con riel doble', c: 'petroleo' }, { n: 'Habitación para dormir bien', d: 'cortina de tela gruesa y velo', c: 'lino' }, { n: 'Estudio sin reflejos', d: 'persiana a la medida', c: 'nogal' }, { n: 'Comedor con ventanal', d: 'panel japonés, con riel de varias vías', c: 'salvia' }];

/* ------------------------------------------------------------------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mez = (a, b, t) => a + (b - a) * t, sua = t => { t = lim(t); return t * t * (3 - 2 * t); };
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, angosta = matchMedia('(max-width:700px),(max-aspect-ratio:9/10)');
const wa = t => `https://api.whatsapp.com/send?phone=${NEGOCIO.whatsapp}&text=${encodeURIComponent(t)}`, col = k => COLORES[k][1];
$$('[data-wa]').forEach(a => a.href = wa('Hola, quiero información sobre cortinas.')); $$('[data-tel]').forEach(a => a.textContent = NEGOCIO.telefono); $$('[data-nombre]').forEach(e => e.textContent = NEGOCIO.nombre);

// Flechas dentro de un grupo de opciones: enfoca y devuelve la siguiente
const flecha = (e, l) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return null; e.preventDefault(); const b = l[(l.indexOf(document.activeElement) + d + l.length) % l.length]; b.focus(); return b; };

/* ---------- Muestras de color ---------- */
function muestras(caja, lista, activo, alElegir, L = COLORES) {   // una sola parada con Tab; las flechas cambian el color
  caja.setAttribute('role', 'radiogroup'); caja.innerHTML = lista.map(k => `<button class="muestra${L === COLORES ? '' : ' lisa'}" type="button" role="radio" data-c="${k}" style="--c:${L[k][1]}" aria-checked="${k === activo}" tabindex="${k === activo || (!L[activo] && k === lista[0]) ? 0 : -1}" aria-label="${L[k][0]}"></button>`).join('');
  const marca = b => { $$('.muestra', caja).forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); alElegir(b.dataset.c); };
  caja.onclick = e => { const b = e.target.closest('.muestra'); if (b) marca(b); }; caja.onkeydown = e => { const b = flecha(e, $$('.muestra', caja)); if (b) marca(b); };
}

/* ---------- La película: qué se ve en cada punto de la página ---------- */
const PR = { ...COMBOS[0], w: 180, h: 200, n: 1, op: 1, exp: 1, capaV: COMBOS[0].capa, capaOp: 1 };           // lo que la persona elige en el diseñador
let telaHilo = 'lino';
const FR = { x: .1, y: 1.3, z: 7.4, gx: 0, gy: 0, fov: 29, sx: .26, sy: .10, oscuro: 0, viento: .5, som: 1, exp: 1 };   // cámara de frente
const FRV = { x: 0, y: 1.42, z: 7.1, gx: 0, gy: 0, fov: 53, sx: 0, sy: .27, oscuro: 0, viento: .5, som: 1, exp: 1 };  // cámara para pantallas verticales
const cam = (o, v) => { if (angosta.matches) return { ...FRV, ...v }; const c = { ...FR, ...o }; if (c.z > 5) c.z *= Math.max(1, 1.56 / (innerWidth / innerHeight)); return c; };   // en pantallas casi cuadradas la cámara se aleja
const tipoK = (t, c, h0, h1, p0, p1) => () => { const k = TIPOS[t].c[0]; return [[0, { ...cam({ z: 7.5 }), tipo: t, color: c || k, p: p0, hora: h0 }], [1, { ...cam({ z: 7.1, sx: .27, sy: .11 }), tipo: t, color: c || k, p: p1, hora: h1 }]]; };
const ACTOS = {
  inicio: () => [[0, { ...cam(), tipo: 'tela', color: 'lino', p: 0, hora: 0 }], [1, { ...cam({ z: 7.1 }), tipo: 'tela', color: 'lino', p: .10, hora: .13 }]],
  abrir: () => [[0, { ...cam({ z: 7 }), tipo: 'tela', color: 'lino', p: .30, hora: .20 }], [.5, { ...cam({ z: 6.6 }), tipo: 'tela', color: 'lino', p: .8, hora: .25 }], [1, { ...cam({ x: 0, z: 3.5, sx: .04, sy: .02, y: 1.42, som: 0 }, { z: 4.6, y: 1.45, sy: .08 }), tipo: 'tela', color: 'lino', p: 1, hora: .28 }]],
  hilo: () => [[0, { ...cam({ x: -1.0, y: 1.50, z: 1.62, fov: 30, sx: .50, sy: 0 }, { x: -.95, y: 1.60, z: 1.9, fov: 44, sx: 0, sy: 0 }), exp: .74, viento: 1, tipo: 'tela', color: telaHilo, p: .34, hora: .30 }], [1, { ...cam({ x: -1.15, y: 1.22, z: .88, fov: 30, sx: .66, sy: 0 }, { x: -.95, y: 1.38, z: 1.35, fov: 44, sx: 0, sy: 0 }), exp: .74, viento: 1, tipo: 'tela', color: telaHilo, p: .34, hora: .33 }]],
  tela: () => { const k = tipoK('tela', telaHilo, .34, .37, .55, .16)(); return k; },
  velo: tipoK('velo', '', .39, .42, .9, .05), enrollable: tipoK('enrollable', '', .45, .50, 1, .42), romana: tipoK('romana', '', .54, .59, 1, .36), panel: tipoK('panel', '', .62, .67, 1, .40), persiana: tipoK('persiana', '', .72, .76, .75, .36),
  probador: () => [[0, est()], [1, est()]],
  ideas: () => [[0, { ...est(), oscuro: 1 }], [1, { ...est(), oscuro: 1 }]], extras: () => [[0, { ...est(), oscuro: 1 }], [1, { ...cam({ z: 7 }), tipo: 'tela', color: 'lino', p: .8, hora: .90, oscuro: 1 }]],
  contacto: () => [[0, { ...cam({ z: 8.2, sx: .16, sy: .08 }, { x: .35, z: 7.4 }), tipo: 'tela', color: 'lino', p: .62, hora: .94 }], [1, { ...cam({ z: 7.9, sx: .16, sy: .08 }, { x: .35, z: 7.1 }), tipo: 'tela', color: 'lino', p: 0, hora: 1 }]]
};
const BASE = { ventana: 'tres', marco: 'blanco', pared: 'petroleo', capa: null, capaOp: 0, capaC: 'hueso' }, colP = k => PAREDES[k] ? PAREDES[k][1] : k, nomP = k => PAREDES[k] ? PAREDES[k][0].toLowerCase() : `color ${k}`;
// Diseñador: la ventana se acomoda en el espacio que deja libre el panel
let HU = { z: 7.7, sx: -.27 };
function medirHueco() {
  const w = innerWidth, a = w / innerHeight, f = $('#f-panel').getBoundingClientRect().left / w, m = innerHeight < 520 ? 0 : 135, z = Math.max(7.7, 11.9 / (a * (2 * f - (m + 28) * 2 / w)));
  HU = { z, sx: f - 1 + (-.64 / (z * a) + (m - 12) * 2 / w) / 2 };
}
const est = () => ({ ventana: PR.ventana, marco: PR.marco, pared: PR.pared, capa: PR.capaV, capaOp: PR.capaOp, capaC: PR.capaC, claro: .9, exp: PR.exp, ...cam({ x: 0, sy: .06, som: 0, exp: PR.exp }, { z: 11.2, fov: 50, sx: .15, sy: .58, som: 0, exp: PR.exp }), ...(angosta.matches ? {} : HU), tipo: PR.tipo, color: PR.color, p: PR.p, hora: PR.hora, op: PR.op });

let S = null, K = [], vh = innerHeight, vis = [];
function medirActos() { medirHueco();
  vh = $('.cuadro').offsetHeight || innerHeight; vis = Object.keys(ACTOS).map(id => { const e = document.getElementById(id), t = e.getBoundingClientRect().top + scrollY, h = e.offsetHeight; return { id, e, t, h, txt: $$('.txt,footer,.baja', e), acto: e.classList.contains('acto'), fin: +e.dataset.fin || 0 }; });
  if (vis.length) vis[0].primero = true;
}
const claves = () => vis.flatMap(v => ACTOS[v.id]().map(([a, s]) => ({ y: v.id === 'ideas' && a === 0 ? v.t - vh * .45 : v.id === 'probador' ? v.t + (a ? Math.max(0, v.h - vh) : 0) : v.t + a * Math.max(0, v.h - vh), s })));
const NUM = ['x', 'y', 'z', 'gx', 'gy', 'fov', 'sx', 'sy', 'hora', 'oscuro', 'viento', 'som', 'exp', 'claro'];
function estadoEn(y) {
  const C = claves(); let i = 0; while (i < C.length - 2 && y > C[i + 1].y) i++; const A = C[i], B = C[i + 1], k = lim((y - A.y) / Math.max(1, B.y - A.y)), e = sua(k), s = {};
  for (const n of NUM) s[n] = mez(A.s[n] ?? 0, B.s[n] ?? 0, n === 'hora' ? k : e); const oa = A.s.op ?? 1, ob = B.s.op ?? 1, a = { ...BASE, ...A.s }, b = { ...BASE, ...B.s }, m = k < .5 ? a : b;
  Object.assign(s, { ventana: m.ventana, marco: m.marco, pared: m.pared, capa: m.capa, capaC: m.capaC, capaOp: m.capaOp * (a.capa === b.capa && A.s.tipo === B.s.tipo ? 1 : k < .5 ? 1 - sua((k - .3) / .2) : sua((k - .5) / .2)) }); if (a.ventana !== b.ventana) s.exp *= 1 - .96 * (1 - sua(Math.abs(k - .5) / .2));
  if (A.s.tipo === B.s.tipo) { s.tipo = A.s.tipo; s.p = mez(A.s.p, B.s.p, e); s.op = mez(oa, ob, k); s.color = k < .5 ? A.s.color : B.s.color; }
  else if (k < .5) { s.tipo = A.s.tipo; s.color = A.s.color; s.p = mez(A.s.p, Math.max(A.s.p, .9), sua(k / .42)); s.op = oa * (1 - sua((k - .30) / .2)); }
  else { s.tipo = B.s.tipo; s.color = B.s.color; s.p = mez(Math.max(B.s.p, .9), B.s.p, sua((k - .58) / .42)); s.op = ob * sua((k - .5) / .2); }
  return s;
}
const RELOJ = [[0, 350], [.25, 480], [.5, 750], [.75, 1030], [.9, 1100], [1, 1200]], horaTxt = h => { let i = 0; while (i < RELOJ.length - 2 && h > RELOJ[i + 1][0]) i++; const [a, b] = RELOJ[i], [c, d] = RELOJ[i + 1], m = Math.round(mez(b, d, lim((h - a) / (c - a))) / 5) * 5, H = Math.floor(m / 60), x = H % 12 || 12; return `${x}:${String(m % 60).padStart(2, '0')} ${H < 12 ? 'a. m.' : 'p. m.'}`; };

function textos(y) {
  for (const v of vis) { if (!v.acto && v.id !== 'probador') continue; const a = (y - v.t) / vh, b = (y - (v.t + v.h - vh)) / vh; let o = v.primero ? 1 : sua((a + .42) / .36); if (v.fin) o *= 1 - sua(((y - v.t) / (v.h - vh) - v.fin) / .22); else if (v.id !== 'contacto') o *= 1 - sua((b - .04) / (v.acto ? .34 : .2)); if (v.o === o) continue; v.o = o; if (v.acto) { v.txt.forEach(t => { t.style.setProperty('--op', o.toFixed(3)); }); v.e.classList.toggle('oculto', o < .05); } else $$('.cota', v.e).forEach(c => c.style.setProperty('--op', o.toFixed(3))); }
}
function cotas() {
  const v = vis.find(q => q.id === 'probador'); if (!v || v.o < .02) return; const a = S.enPantalla(-1.42, 2.66, .15), b = S.enPantalla(1.42, 2.66, .15), c = S.enPantalla(-1.66, 2.46, .15), d = S.enPantalla(-1.66, .02, .15), dy = suave - v.t + (scrollY - suave);
  const A = $('#c-ancho'), H = $('#c-alto'); Object.assign(A.style, { left: a[0] + 'px', top: a[1] + dy - 6 + 'px', width: b[0] - a[0] + 'px' }); Object.assign(H.style, { left: Math.max(80, c[0]) + 'px', top: c[1] + dy + 'px', height: d[1] - c[1] + 'px' });
}
let suave = scrollY, ant = 0, colorA = '', capaCA = '', paredA = '', marcoA = '', forzar = false, yA = scrollY, ms = 16, cuadros = 0, q = 1, porMedir = false;
const escalas = () => Math.min(devicePixelRatio || 1, angosta.matches ? 1.6 : 1.5) * q;
function cuadro(t) {
  requestAnimationFrame(cuadro); if (document.hidden) return; const dt = Math.min(.05, (t - ant) / 1000 || .016); const real = t - ant; ant = t;
  const y = scrollY; suave = quieto ? y : suave + (y - suave) * (1 - Math.exp(-dt * 7.5)); if (Math.abs(y - suave) < .2 || Math.abs(y - suave) > vh * 4) suave = y;
  if (PR.anim) PR.anim(dt); if (PR.brillo) PR.brillo(dt); if (PR.capa !== PR.capaV) { PR.capaOp -= dt * 3; if (PR.capaOp <= 0 || quieto || !PR.capaV) { PR.capaOp = 0; PR.capaV = PR.capa; } } else if (PR.capaOp < 1) PR.capaOp = quieto ? 1 : Math.min(1, PR.capaOp + dt * 2); const s = estadoEn(suave); if (quieto) s.viento = 0;
  if (s.color !== colorA) { const ma = s.tipo === 'persiana', ya = forzar || s.op < .2; colorA = s.color; ma ? S.maderaA(col(s.color), ya) : S.telaA(col(s.color), ya); }
  if (s.pared !== paredA) { S.paredA(colP(paredA = s.pared), forzar); } if (s.marco !== marcoA) { marcoA = s.marco; S.marcoA(MARCOS[marcoA][1], MARCOS[marcoA][2], forzar); } if (s.capaC !== capaCA) { S.capaA(col(capaCA = s.capaC), forzar || s.capaOp < .1); }
  forzar = false; const q2 = CAPAS[s.capa]; s.capa = q2 ? { tipo: q2.tipo, p: q2.p, delante: q2.delante } : null;
  Object.assign(S.E, s); $('.sombra').style.setProperty('--som', (s.som * (1 - s.oscuro)).toFixed(3));
  if (porMedir) { porMedir = false; tam(); S.apagada = false; }                                   // cambia de tamaño y dibuja en el mismo cuadro, sin parpadeo
  if (!(s.oscuro > .995 && S.apagada)) S.dibujar(t / 1000, dt); S.apagada = s.oscuro > .995; cotas();
  const h = horaTxt(s.hora); if (h !== cuadro.h) $('#reloj').textContent = cuadro.h = h; $('#reloj').style.opacity = s.oscuro > .3 || (y => y > -.86 && y < 1)((suave - vis.find(v => v.id === 'probador').t) / vh) ? 0 : 1;
  // si el equipo va lento, baja un poco la nitidez para mantener la fluidez
  if (++cuadros > 60 && real < 200) { ms = ms * .94 + real * .06; if (cuadros > 120) { cuadros = 61; if (ms > 23 && q > .5) { q = Math.max(.5, q * .82); ms = 16; porMedir = true; } } }
}
function tam() { const c = $('#escena'); S.medir(c.clientWidth, c.clientHeight, escalas()); }

/* ---------- Barra y textos con el desplazamiento normal ---------- */
const nav = $('#nav');
function alBajar() { const y = scrollY; textos(y); nav.classList.toggle('fuera', y > yA && y > vh * .6); nav.classList.toggle('firme', y > vh * .6); if (Math.abs(y - yA) > 6) yA = y; }
addEventListener('scroll', alBajar, { passive: true });
const irA = (h, ya) => { const e = $(h); if (!e) return; const t = e.getBoundingClientRect().top + scrollY, ac = e.classList.contains('acto') && h !== '#inicio' ? Math.max(0, e.offsetHeight - vh) * (h === '#contacto' ? 1 : .6) : 0; scrollTo({ top: t + ac, behavior: ya || quieto || Math.abs(t - scrollY) > vh * 5 ? 'instant' : 'smooth' }); if (ya) textos(scrollY); };
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); irA(a.getAttribute('href')); if (a.classList.contains('saltar')) $('#pestanas [tabindex="0"]').focus({ preventScroll: true }); });

// Con el teclado se puede llegar a un botón de una sección que aún no se ve: se salta hasta ella, para que el foco nunca quede invisible
document.addEventListener('focusin', e => { const a = e.target.closest('.acto'), v = a && vis.find(q => q.e === a); if (v && v.o < .9) irA('#' + a.id, true); });

/* ---------- Tela de cerca ---------- */
const nomH = () => $('#o-hilo').textContent = COLORES[telaHilo][0]; muestras($('#m-hilo'), TIPOS.tela.c, telaHilo, k => { telaHilo = k; nomH(); }); nomH();

/* ---------- Diseñador ---------- */
const TABS = $$('#pestanas button'), verTab = b => { TABS.forEach(x => { const si = x === b; x.setAttribute('aria-selected', si); x.tabIndex = si ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !si; }); };
$('#pestanas').onclick = e => { const b = e.target.closest('button'); if (b) verTab(b); }; $('#pestanas').onkeydown = e => { const b = flecha(e, TABS); if (b) verTab(b); };
const radios = (caja, html, alElegir) => { caja.innerHTML = html; const marca = b => { $$('button', caja).forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); alElegir(b.dataset.k); }; caja.onclick = e => { const b = e.target.closest('button'); if (b) marca(b); }; caja.onkeydown = e => { const b = flecha(e, $$('button', caja)); if (b) marca(b); }; };
const op1 = (k, si, dentro, nombre) => `<button type="button" role="radio" data-k="${k}" aria-checked="${si}" tabindex="${si ? 0 : -1}"${nombre ? ` aria-label="${nombre}"` : ''}>${dentro}</button>`;
const ICONO = { tres: 'M14 6v36M26 6v36M4 16h32', dos: 'M20 6v36', cuadricula: 'M12 6v36M20 6v36M28 6v36M4 15h32M4 24h32M4 33h32', ventanal: 'M20 4v42', arco: 'M14 8v34M26 8v34M4 20h32' }, icono = k => `<svg viewBox="0 0 40 48" aria-hidden="true"><path d="${k === 'arco' ? 'M4 42V20a16 14 0 0 1 32 0v22z' : k === 'ventanal' ? 'M4 4h32v42H4z' : 'M4 6h32v36H4z'}${ICONO[k]}"/></svg>`;

const FOTO = { tela: 'sala', velo: 'nordica', romana: 'campo', persiana: 'estudio' }, sin3d = () => document.documentElement.classList.contains('sin3d');   // sin 3D se muestra una imagen parecida
const pon = () => { $('#o-color').textContent = COLORES[PR.color][0]; $('#o-hora').textContent = horaTxt(PR.hora); $('#o-ventana').textContent = VENTANAS[PR.ventana][0]; $('#o-marco').textContent = MARCOS[PR.marco][0]; $('#o-pared').textContent = PAREDES[PR.pared] ? PAREDES[PR.pared][0] : 'A tu gusto'; $('#o-capa').textContent = COLORES[PR.capaC][0]; $('#r-abrir').value = PR.p * 100; $('#r-hora').value = PR.hora * 100; $('#c-ancho output').textContent = PR.w + ' cm'; $('#c-alto output').textContent = PR.h + ' cm'; if (sin3d()) $('#probador').style.setProperty('--f', `url(img/fijas/idea-${PR.id || FOTO[PR.tipo] || PR.tipo}.webp)`); };
const suelta = () => { PR.id = null; $$('#combos button').forEach(b => { b.setAttribute('aria-checked', 'false'); }); };   // al cambiar algo ya no es la combinación original
function pintaPanel() {   // deja todos los controles como dice PR
  const l = TIPOS[PR.tipo].c; if (!l.includes(PR.color)) PR.color = l[0]; if (PR.capa && !CAPAS[PR.capa].para.includes(PR.tipo)) PR.capa = null;
  radios($('#modelos'), Object.keys(VENTANAS).map(k => op1(k, k === PR.ventana, icono(k), VENTANAS[k][0])).join(''), k => { suelta(); parpadea(() => PR.ventana = k); });
  muestras($('#m-marco'), Object.keys(MARCOS), PR.marco, k => { suelta(); PR.marco = k; pon(); }, MARCOS);
  muestras($('#m-pared'), Object.keys(PAREDES), PR.pared, k => { suelta(); PR.pared = k; $('#otro').classList.remove('si'); pon(); }, PAREDES); $('#m-pared').append($('#otro') || otro); $('#otro').classList.toggle('si', !PAREDES[PR.pared]);
  radios($('#tipos'), Object.entries(TIPOS).map(([k, t]) => op1(k, k === PR.tipo, t.b, t.n)).join(''), k => { suelta(); elegir(k); });
  muestras($('#m-panel'), l, PR.color, k => { suelta(); PR.color = k; pon(); }); pintaCapa(); pon();
}
function pintaCapa() {
  const v = Object.keys(CAPAS).filter(k => CAPAS[k].para.includes(PR.tipo)); $('#f-capa').hidden = !v.length;
  radios($('#capas'), op1('', !PR.capa, 'Sola') + v.map(k => op1(k, k === PR.capa, CAPAS[k].b)).join(''), k => { suelta(); PR.capa = k || null; if (k && !CAPAS[k].c.includes(PR.capaC)) PR.capaC = CAPAS[k].c[0]; colorCapa(); pon(); }); colorCapa();
}
function colorCapa() { const q = CAPAS[PR.capa]; $('#f-capac').hidden = !q; if (q) { $('#n-capa').textContent = { velo: 'Color del velo', enrollable: 'Color del enrollable' }[PR.capa] || 'Color de las caídas'; muestras($('#m-capa'), q.c, PR.capaC, k => { suelta(); PR.capaC = k; pon(); }); } }
// Cambia de ventana como un parpadeo: baja la luz, cambia y vuelve
function parpadea(cambio, p) {
  const hacer = () => { cambio(); forzar = true; pon(); }; if (quieto || !S) { hacer(); if (p != null) PR.p = p; return pon(); }
  let e = 0, f = 0; PR.brillo = dt => { e += dt; if (!f) { PR.exp = 1 - .97 * sua(e / .28); if (e >= .28) { f = 1; e = 0; hacer(); if (p != null) PR.p = .95; } } else { const k = lim(e / .7); PR.exp = .03 + .97 * sua(k); if (p != null) { PR.p = mez(.95, p, 1 - (1 - lim(e / 1.5)) ** 3); $('#r-abrir').value = PR.p * 100; } if (e >= (p != null ? 1.5 : .7)) { PR.exp = 1; PR.brillo = null; } } };
}
const META = { tela: .55, velo: .12, enrollable: .45, romana: .45, panel: .42, persiana: .36 };
function elegir(t, c) {
  if (t === PR.tipo) { if (c) PR.color = c; return pintaPanel(); }
  const listo = () => { PR.tipo = t; if (c) PR.color = c; if (PR.capa && !CAPAS[PR.capa].para.includes(t)) PR.capa = null; if (PR.capaV && !CAPAS[PR.capaV].para.includes(t)) { PR.capaV = PR.capa; PR.capaOp = 0; } const l = TIPOS[t].c; if (!l.includes(PR.color)) PR.color = l[0]; muestras($('#m-panel'), l, PR.color, k => { suelta(); PR.color = k; pon(); }); pintaCapa(); pon(); }; if (quieto || !S) { PR.p = META[t]; return listo(); }
  let f = 0, e = 0, p0 = PR.p; PR.anim = dt => { e += dt; if (!f) { const k = lim(e / .5); PR.p = mez(p0, Math.max(p0, .85), sua(k)); PR.op = 1 - sua((k - .35) / .65); if (k === 1) { f = 1; e = 0; PR.p = .92; listo(); } } else { const k = lim(e / 1.3); PR.op = sua(k / .4); PR.p = mez(.92, META[t], 1 - (1 - k) ** 3); $('#r-abrir').value = PR.p * 100; if (k === 1) { PR.anim = null; PR.op = 1; } } };
}
radios($('#combos'), COMBOS.map((c, i) => op1(i, !i, `<img src="img/combos/${c.id}.webp" width="320" height="224" alt="" loading="lazy"><span>${c.n}</span>`)).join(''), i => { const c = COMBOS[i]; PR.anim = null; PR.op = 1; parpadea(() => { const { n, p, ...d } = c; Object.assign(PR, d); PR.capaV = PR.capa; PR.capaOp = PR.capa ? 1 : 0; pintaPanel(); }, c.p); });
const otro = $('#otro'); $('input', otro).oninput = e => { suelta(); PR.pared = e.target.value; otro.classList.add('si'); $$('#m-pared [role=radio]').forEach((b, i) => { b.setAttribute('aria-checked', 'false'); b.tabIndex = i ? -1 : 0; }); pon(); };
$('#r-abrir').oninput = e => { PR.anim = null; PR.op = 1; PR.p = e.target.value / 100; }; $('#r-hora').oninput = e => { PR.hora = e.target.value / 100; $('#o-hora').textContent = horaTxt(PR.hora); };
for (const [id, k, m] of [['#ancho', 'w', 600], ['#alto', 'h', 350]]) { const v = e => parseInt(e.target.value.replace(/\D/g, ''), 10); $(id).oninput = e => { const x = v(e); if (x >= 40 && x <= m) { PR[k] = x; pon(); } }; $(id).onblur = e => { const x = v(e) || PR[k]; PR[k] = lim(x, 40, m); if (x !== PR[k]) avisar(`Lo ajustamos a ${PR[k]} cm, el ${x > m ? 'máximo' : 'mínimo'}`); e.target.value = PR[k]; pon(); }; }
$$('[data-n]').forEach(b => b.onclick = () => { PR.n = lim(PR.n + +b.dataset.n, 1, 50); $('#cant').textContent = PR.n; });
$$('[data-probar]').forEach(b => b.onclick = () => { const t = b.dataset.probar; verTab($('#t-cortina')); suelta(); elegir(t, t === 'tela' ? telaHilo : null); $$('#tipos button').forEach(x => { x.setAttribute('aria-checked', x.dataset.k === t); x.tabIndex = x.dataset.k === t ? 0 : -1; }); irA('#probador'); });
{ const z = $('#toca'); let a = null; z.addEventListener('pointerdown', e => { a = { x: e.clientX, y: e.clientY, p: PR.p }; PR.anim = null; PR.op = 1; z.setPointerCapture(e.pointerId); });
  z.addEventListener('pointermove', e => { if (!a) return; const vert = ['enrollable', 'romana', 'persiana'].includes(PR.tipo) && e.pointerType === 'mouse', d = vert ? (a.y - e.clientY) / (vh * .42) : (PR.tipo === 'panel' ? a.x - e.clientX : (a.x > z.clientWidth * (angosta.matches ? .5 : .33) ? e.clientX - a.x : a.x - e.clientX)) / Math.min(300, innerWidth * .36); PR.p = lim(a.p + d); $('#r-abrir').value = PR.p * 100; });
  const fin = () => a = null; z.addEventListener('pointerup', fin); z.addEventListener('pointercancel', fin); }
pintaPanel();

/* ---------- Cotización ---------- */
const CL = 'cortinas-cotizacion-v3'; let C = []; try { const g = JSON.parse(localStorage.getItem(CL)); if (Array.isArray(g)) C = g.filter(x => x && x.n > 0 && (x.k === 'v' ? TIPOS[x.t] && COLORES[x.c] : x.k === 'i' ? IDEAS[x.i] : typeof x.q === 'string')).slice(0, 60); } catch (e) {}
const CQ = x => CAPAS[x.q] && COLORES[x.qc] ? CAPAS[x.q] : null, ref = x => VENTANAS[x.v] && MARCOS[x.m] ? `${VENTANAS[x.v][1]}, marco ${MARCOS[x.m][0].toLowerCase()}, pared ${nomP(x.pa)}` : '';
const desc = x => x.k === 'v' ? [TIPOS[x.t].n + (CQ(x) ? ` con ${CQ(x).n}` : ''), `${COLORES[x.c][0]}${CQ(x) ? ` y ${CQ(x).n} ${COLORES[x.qc][0].toLowerCase()}` : ''}, ${x.w} × ${x.h} cm`, x.e, ref(x)] : x.k === 'i' ? [IDEAS[x.i].n, IDEAS[x.i].d, 'medidas por confirmar'] : [x.q, 'Extra', ''];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function mensaje() { const l = ['Hola, quiero cotizar:', '']; C.forEach((x, i) => { const [a, b, c, d] = desc(x); l.push(x.k === 'x' ? `${i + 1}. ${a}` : `${i + 1}. ${a}: ${b.toLowerCase()}${c ? ` (${c.toLowerCase()})` : ''}${x.n > 1 ? ` × ${x.n}` : ''}${d ? `\n   Mi espacio: ${d}` : ''}`); }); l.push('', `Lugar: ${$('#ciudad').value}`); const n = $('#nota').value.trim(); if (n) l.push(`Nota: ${n}`); return l.join('\n'); }
const enviar = $('#enviar'), actual = () => { enviar.href = wa(mensaje()); enviar.setAttribute('aria-disabled', !C.length); enviar.tabIndex = C.length ? 0 : -1; };
function pintaC() {
  try { localStorage.setItem(CL, JSON.stringify(C)); } catch (e) {} const n = C.reduce((s, x) => s + x.n, 0); $$('[data-cuenta]').forEach(e => e.textContent = n);
  $('#items').innerHTML = C.map((x, i) => { const [a, b, c, d] = desc(x), k = x.k === 'v' ? x.c : x.k === 'i' ? IDEAS[x.i].c : 'ocre'; return `<li><span class="muestra" style="--c:${col(k)}"></span><div><b>${esc(a)}</b><small>${esc(b)}</small>${c ? `<small>${esc(c)}</small>` : ''}${d ? `<small>${esc(d)}</small>` : ''}</div><div class="cant"><button type="button" data-q="${i}" data-d="-1" aria-label="${x.n > 1 ? 'Una menos' : 'Quitar'}: ${esc(a)}">${x.n > 1 ? '−' : '×'}</button>${x.k === 'x' ? '' : `<output>${x.n}</output><button type="button" data-q="${i}" data-d="1" aria-label="Una más: ${esc(a)}">+</button>`}</div></li>`; }).join('');
  $('#vacio').hidden = !!C.length; $('#vaciar').hidden = !C.length; $$('.nota').forEach(e => e.hidden = !C.length); actual();
}
let tA; const avisar = t => { const a = $('#aviso'); a.textContent = t; a.classList.add('ve'); clearTimeout(tA); tA = setTimeout(() => a.classList.remove('ve'), 2600); };
function agregar(x) { const j = JSON.stringify({ ...x, n: 0 }), y = C.find(v => JSON.stringify({ ...v, n: 0 }) === j); if (y) { if (x.k !== 'x') y.n += x.n; } else C.push(x); pintaC(); avisar('Agregado a tu cotización'); }
$('#f-panel').addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur && document.activeElement.blur(); agregar({ k: 'v', t: PR.tipo, c: PR.color, w: PR.w, h: PR.h, e: $('#espacio').value, v: PR.ventana, m: PR.marco, pa: PR.pared, q: PR.capa, qc: PR.capaC, n: PR.n }); PR.n = 1; $('#cant').textContent = 1; });
const hecho = b => { const t = b.textContent; b.textContent = 'Agregado'; b.classList.add('ok'); b.disabled = true; setTimeout(() => { b.textContent = t; b.classList.remove('ok'); b.disabled = false; }, 1600); };
$$('[data-idea]').forEach(b => b.onclick = () => { agregar({ k: 'i', i: +b.dataset.idea, n: 1 }); hecho(b); }); $$('[data-extra]').forEach(b => b.onclick = () => { agregar({ k: 'x', q: b.dataset.extra, n: 1 }); hecho(b); });
$('#items').onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; const i = +b.dataset.q; C[i].n += +b.dataset.d; if (C[i].n < 1) C.splice(i, 1); pintaC(); ($(`[data-q="${Math.min(i, C.length - 1)}"][data-d="${b.dataset.d}"]`) || $('#cerrar')).focus(); };
$('#vaciar').onclick = () => { C = []; pintaC(); $('#cerrar').focus(); }; $('#nota').oninput = $('#ciudad').onchange = actual;
const carro = $('#carro'), velo = $('#velo-c'); let vuelve = null;
function abrirC(si, foco = true) { if (si) { vuelve = document.activeElement; carro.hidden = velo.hidden = false; document.body.classList.add('quieto'); $('#cerrar').focus(); } else { carro.hidden = velo.hidden = true; document.body.classList.remove('quieto'); if (foco && vuelve) vuelve.focus({ preventScroll: true }); } }
$$('[data-carro]').forEach(b => b.onclick = () => abrirC(true)); $('#cerrar').onclick = velo.onclick = () => abrirC(false); $$('[data-cierra]').forEach(a => a.addEventListener('click', () => { abrirC(false, false); $('#pestanas [tabindex="0"]').focus({ preventScroll: true }); }));
addEventListener('keydown', e => { if (carro.hidden) return; if (e.key === 'Escape') abrirC(false); if (e.key === 'Tab') { const f = $$('a[href],button,select,textarea', carro).filter(x => x.offsetParent && x.tabIndex >= 0), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
pintaC();

/* ---------- Arranque ---------- */
medirActos(); textos(scrollY); alBajar();
let an = innerWidth, tr; addEventListener('resize', () => { if (innerWidth === an && angosta.matches) return; an = innerWidth; clearTimeout(tr); tr = setTimeout(() => { medirActos(); textos(scrollY); porMedir = true; }, 120); });
new ResizeObserver(() => { medirActos(); textos(scrollY); }).observe($('main'));
try {
  const { crearEscena } = await import('./escena.js?v=3');
  S = crearEscena($('#escena'), { lista: () => document.documentElement.classList.add('lista') }); S.telaA(col('lino'), true); tam(); S.preparar();
  $('#escena').addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); }); requestAnimationFrame(cuadro);
} catch (e) { console.warn('Sin 3D:', e); document.documentElement.classList.add('sin3d'); for (const v of vis) { const f = { abrir: 'tela', hilo: 'tela' }[v.id] || v.id; if (!['ideas', 'extras', 'probador'].includes(v.id)) v.e.style.setProperty('--f', `url(img/fijas/${f}.webp)`); } pon(); }
