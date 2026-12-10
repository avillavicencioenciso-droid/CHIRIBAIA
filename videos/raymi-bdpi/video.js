// Video 3 · Raymi, el asistente virtual de la BDPI (próximamente) (16:9, línea gráfica del Ministerio de Cultura)
// Fuente: presentación 'Herramientas VMI · BDPI · Mapa Sonoro' (capturas de la nueva BDPI, Raymi, logos) + propuesta del asistente.
import * as L from './engine/lib.js';
import { DUR, WORDS, LOCAL } from './vo/timing.js';   // lo genera gen_vo.py (ElevenLabs): duración de cada escena y tiempo de cada palabra

const W = 1920, H = 1080;
const INK = '#1B2433', ACC = '#E30000', NAVY = '#233E7B', TEAL = '#00B983', DARK = '#2A2E33', GRAY = '#5A6275', MUTED = '#8D93A1', LINE = '#DDD8CE', CREAM = '#F2EFE9';
const GREEN = '#00A878', AMBER = '#F2A900', RED = '#E30000';
const IMG = { foot: 'assets/footer-mc.png', pattern: 'assets/pattern.png', home: 'assets/ref/bdpi-nueva-home.png', mapa: 'assets/ref/bdpi-nueva-mapa.png', raymi: 'assets/raymi.png', gracias: 'assets/gracias.png', bar: 'assets/searchbar.png', i19: 'assets/icon-19.png', i20: 'assets/icon-20.png', i21: 'assets/icon-21.png', i22: 'assets/icon-22.png', i29: 'assets/icon-29.png', i30: 'assets/icon-30.png', i31: 'assets/icon-31.png', i32: 'assets/icon-32.png', i33: 'assets/icon-33.png' };

// ---------- helpers ----------
const FONT = (K, w, sz) => w === 'b' ? K.S.type.semi(sz) : w === 'm' ? K.S.type.bodyEm(sz) : w === 'l' ? K.S.type.display(sz) : K.S.type.body(sz);
function tx(K, s, x, y, sz, o = {}) { L.text(K.ctx, s, x, y, { font: FONT(K, o.w || 'r', sz), color: o.c || INK, align: o.a || 'left', alpha: o.al ?? 1, ls: o.ls || 0 }); }
// título con *énfasis* y saltos de línea; devuelve el ancho máximo
function rich(K, str, x, y, sz, o = {}) {
  const c = K.ctx; c.save(); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.globalAlpha = o.al ?? 1; let wmax = 0;
  str.split('\n').forEach((ln, i) => {
    const parts = ln.split('*'); c.font = FONT(K, o.w || 'b', sz); if (o.ls) c.letterSpacing = o.ls + 'px';
    const ws = parts.map(p => c.measureText(p).width), tot = ws.reduce((a, b) => a + b, 0); wmax = Math.max(wmax, tot);
    let cx = o.a === 'center' ? x - tot / 2 : x;
    parts.forEach((p, j) => { c.fillStyle = j % 2 ? (o.em || ACC) : (o.c || INK); c.fillText(p, cx, y + i * sz * (o.lh || 1.06)); cx += ws[j]; });
  });
  c.restore(); return wmax;
}
// entrada: sube y aparece
function rise(K, p, fn, dy = 36) { if (p <= 0) return; const c = K.ctx, e = L.E.out(L.clamp(p)); c.save(); c.globalAlpha *= L.clamp(p * 1.5); c.translate(0, (1 - e) * dy); fn(); c.restore(); }
function card(K, x, y, w, h, o = {}) { const c = K.ctx; c.save(); c.shadowColor = 'rgba(20,20,20,.10)'; c.shadowBlur = o.sh ?? 44; c.shadowOffsetY = 16; L.rrect(c, x, y, w, h, o.r ?? 26); c.fillStyle = o.fill || '#FFFFFF'; c.fill(); c.shadowColor = 'transparent'; if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.lw || 2; c.stroke(); } c.restore(); }
function pill(K, str, x, y, sz, o = {}) { const c = K.ctx; c.font = FONT(K, o.w || 'm', sz); const w = c.measureText(str).width + sz * 1.3, h = sz * 1.9; L.rrect(c, x, y, w, h, h / 2); c.fillStyle = o.fill || ACC; c.fill(); if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = 2; c.stroke(); } L.text(c, str, x + w / 2, y + h * 0.66, { font: FONT(K, o.w || 'm', sz), color: o.c || '#fff', align: 'center' }); return w; }
function logo(K, x, y, h, p = 1) { const im = K.images[IMG.foot]; if (!im || p <= 0) return; const w = im.width * h / im.height; K.ctx.save(); K.ctx.globalAlpha = L.clamp(p); K.ctx.drawImage(im, 1840 - w, 30, w, h); K.ctx.restore(); return w; }
// fondo de la línea gráfica: trama de íconos al pie + franja turquesa
function deco(K) { const c = K.ctx, im = K.images[IMG.pattern]; if (im) { c.save(); c.globalAlpha = 0.55; c.drawImage(im, 0, H - 300, W, 300); c.restore(); } c.fillStyle = TEAL; c.fillRect(0, 0, 14, 120); }
function ttl(K, str, y, sz = 72, p = 1) { K.ctx.save(); K.ctx.globalAlpha = L.clamp(p); K.ctx.fillStyle = TEAL; K.ctx.fillRect(84, y - sz * 0.78, 12, sz * 0.98); K.ctx.restore(); return rich(K, str, 116, y, sz, { c: NAVY, em: ACC, al: L.clamp(p) }); }
function kicker(K, str, x, y, p = 1) { tx(K, str.toUpperCase(), x, y, 22, { w: 'm', c: TEAL, ls: 4, al: L.clamp(p * 1.5) }); }
// captura con esquinas redondeadas y sombra; devuelve escala
function shot(K, img, x, y, w, p, o = {}) {
  if (!img || p <= 0) return 0; const e = L.E.out(L.clamp(p)), s = w / img.width, h = img.height * s, c = K.ctx, X = x + (1 - e) * (o.from ?? 90);
  c.save(); c.globalAlpha = L.clamp(p * 1.4); c.shadowColor = 'rgba(20,20,20,.20)'; c.shadowBlur = 50; c.shadowOffsetY = 18; L.rrect(c, X, y, w, h, 16); c.fillStyle = '#fff'; c.fill(); c.shadowColor = 'transparent';
  L.rrect(c, X, y, w, h, 16); c.clip(); c.drawImage(img, X, y, w, h); c.restore(); return s;
}
const walk = t => ({ walk: t * 18, hop: Math.abs(Math.sin(t * 9)) * 14 });
const A = (s, a, d = 0.6, e) => Math.max(0, L.prog(s.t, a, d, e));
// T(escena, palabra): segundo (local a la escena) en que la voz dice esa palabra, menos `lead`; `fb` si no aparece. {n} = n-ésima aparición.
const norm = w => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const T = (i, k, fb = 0, o = {}) => { const m = LOCAL[i].filter(w => norm(w.w) === norm(k))[o.n || 0]; return m ? Math.max(0, m.s - (o.lead ?? 0.15)) : fb; };
const money = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');


// imagen recortada (cover, alineada arriba-izquierda) dentro de una tarjeta con sombra; devuelve la escala usada
function pic(K, img, x, y, w, h, p, o = {}) {
  if (!img || p <= 0) return 0; const e = L.E.out(L.clamp(p)), s = Math.max(w / img.width, h / img.height), c = K.ctx, Y = y + (1 - e) * (o.dy ?? 40);
  c.save(); c.globalAlpha = L.clamp(p * 1.4); c.shadowColor = 'rgba(20,20,20,.18)'; c.shadowBlur = 44; c.shadowOffsetY = 16; L.rrect(c, x, Y, w, h, 18); c.fillStyle = '#fff'; c.fill(); c.shadowColor = 'transparent';
  L.rrect(c, x, Y, w, h, 18); c.clip(); c.drawImage(img, x, Y, img.width * s, img.height * s); c.restore(); return s;
}
// iconos simples de trazo (kind: speaker | photo | play | note | text | bubble | pin | star | people | map)
function icon(K, kind, x, y, s, color = ACC, p = 1) {
  if (p <= 0) return; const c = K.ctx; c.save(); c.translate(x, y); c.scale(s * p, s * p); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round';
  if (kind === 'speaker') { c.beginPath(); c.moveTo(-34, -14); c.lineTo(-14, -14); c.lineTo(10, -34); c.lineTo(10, 34); c.lineTo(-14, 14); c.lineTo(-34, 14); c.closePath(); c.stroke(); [18, 32].forEach((r, i) => { c.beginPath(); c.arc(10, 0, r, -0.9, 0.9); c.stroke(); }); }
  if (kind === 'photo') { L.rrect(c, -40, -32, 80, 64, 10); c.stroke(); c.beginPath(); c.arc(-18, -12, 7, 0, 7); c.fill(); c.beginPath(); c.moveTo(-40, 24); c.lineTo(-14, 0); c.lineTo(6, 18); c.lineTo(20, 4); c.lineTo(40, 26); c.stroke(); }
  if (kind === 'play') { L.rrect(c, -42, -30, 84, 60, 14); c.stroke(); c.beginPath(); c.moveTo(-9, -15); c.lineTo(-9, 15); c.lineTo(17, 0); c.closePath(); c.fill(); }
  if (kind === 'note') { c.beginPath(); c.moveTo(10, -36); c.lineTo(10, 18); c.stroke(); c.beginPath(); c.arc(-4, 22, 14, 0, 7); c.fill(); c.beginPath(); c.moveTo(10, -36); c.quadraticCurveTo(14, -16, 32, -14); c.stroke(); }
  if (kind === 'text') { [-22, -4, 14].forEach((yy, i) => { c.beginPath(); c.moveTo(-34, yy); c.lineTo(i === 2 ? 8 : 34, yy); c.stroke(); }); }
  if (kind === 'bubble') { L.rrect(c, -36, -28, 72, 50, 14); c.stroke(); c.beginPath(); c.moveTo(-14, 22); c.lineTo(-22, 38); c.lineTo(2, 22); c.stroke(); }
  if (kind === 'pin') { c.beginPath(); c.arc(0, -10, 24, Math.PI * 0.85, Math.PI * 2.15); c.lineTo(0, 38); c.closePath(); c.stroke(); c.beginPath(); c.arc(0, -10, 7, 0, 7); c.fill(); }
  if (kind === 'star') { L.star(c, 0, 0, 36, 5, 0.45); c.stroke(); }
  if (kind === 'people') { [[-18, 0], [18, 0]].forEach(([dx]) => { c.beginPath(); c.arc(dx, -16, 11, 0, 7); c.stroke(); c.beginPath(); c.arc(dx, 24, 22, Math.PI, 0); c.stroke(); }); }
  if (kind === 'bars') { [[-24, 30], [-4, 52], [16, 74]].forEach(([dx, hh]) => c.fillRect(dx - 9, 36 - hh, 18, hh)); }
  if (kind === 'scale') { c.beginPath(); c.moveTo(0, -34); c.lineTo(0, 34); c.moveTo(-34, -18); c.lineTo(34, -18); c.moveTo(-34, -18); c.lineTo(-48, 10); c.lineTo(-20, 10); c.closePath(); c.moveTo(34, -18); c.lineTo(20, 10); c.lineTo(48, 10); c.closePath(); c.stroke(); }
  if (kind === 'map') { c.beginPath(); c.moveTo(-38, -26); c.lineTo(-13, -34); c.lineTo(13, -26); c.lineTo(38, -34); c.lineTo(38, 28); c.lineTo(13, 36); c.lineTo(-13, 28); c.lineTo(-38, 36); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(-13, -34); c.lineTo(-13, 28); c.moveTo(13, -26); c.lineTo(13, 36); c.stroke(); }
  c.restore();
}
const tickDot = (K, x, y, p) => { if (p <= 0) return; const c = K.ctx; c.save(); c.translate(x, y); c.scale(L.E.back(L.clamp(p)), L.E.back(L.clamp(p))); c.fillStyle = GREEN; c.beginPath(); c.arc(0, 0, 24, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-9, 1); c.lineTo(-2, 8); c.lineTo(10, -8); c.stroke(); c.restore(); };
const TAG = (K, str, x, y, a = 'left') => tx(K, str, x, y, 16, { w: 'm', c: MUTED, a, ls: 3 });


// ---------- escenas ----------
const rest = (t, base = 0) => 0.03 * Math.sin(t * 3 + base);
// avatar de Raymi: círculo rojo con la cabeza de la mascota
function avatar(K, x, y, r, p = 1) { const im = K.images[IMG.raymi]; if (p <= 0) return; const c = K.ctx; c.save(); c.translate(x, y); c.scale(p, p); c.fillStyle = ACC; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.clip(); if (im) { const w = r * 2.3, h = w * im.height / im.width; c.drawImage(im, -w / 2, -r * 0.95, w, h); } c.restore(); }
// globo de diálogo blanco con borde rojo (como en la presentación del Ministerio)
function bubbleBox(K, x, y, w, h, tailX, tailY, p) { if (p <= 0) return; const c = K.ctx; c.save(); c.translate(tailX, tailY); c.scale(p, p); c.translate(-tailX, -tailY); c.fillStyle = '#fff'; c.strokeStyle = ACC; c.lineWidth = 5; L.rrect(c, x, y, w, h, 34); c.fill(); c.stroke(); c.beginPath(); c.moveTo(tailX - 50, y + h - 2); c.lineTo(tailX, tailY); c.lineTo(tailX + 20, y + h - 2); c.fill(); c.beginPath(); c.moveTo(tailX - 50, y + h); c.lineTo(tailX, tailY); c.lineTo(tailX + 20, y + h); c.stroke(); c.fillStyle = '#fff'; c.fillRect(tailX - 46, y + h - 4, 62, 8); c.restore(); }
const SEM = [[GREEN, 'Verde', 'Consulta automática', ['Información oficial,', 'respuesta inmediata.']], [AMBER, 'Amarillo', 'Con advertencia', ['Responderé y avisaré cuando', 'haga falta interpretar.']], [RED, 'Rojo', 'Consulta especializada', ['La derivaré a un', 'profesional.']]];
const T4 = [T(3, 'verde', 3, { lead: 0.3 }), T(3, 'amarillo', 6.8, { lead: 0.3 }), T(3, 'rojo', 11.5, { lead: 0.3 })];

export default {
  style: 'minimal', format: '16:9', fps: 30, camera: false, chrome: false,
  person: false, mascot: { image: 'assets/raymi.png' }, actor: { x: 1540, y: 1090, h: 720 },
  palette: { accent: ACC, bg: CREAM }, captions: true, words: WORDS,
  scenes: [
    // 1 · HOOK — Raymi saluda; la barra de búsqueda de la nueva BDPI
    { type: 'story', dur: DUR[0], images: [IMG.foot, IMG.pattern, IMG.bar, IMG.raymi], say: '',
      render(K, s, h) {
        const c = K.ctx; deco(K); logo(K, 0, 0, 48, A(s, 0.1, 0.6)); kicker(K, 'Próximamente · Asistente virtual de la BDPI', 112, 270, A(s, 0.3));
        K.cue('title', 0.35); rise(K, A(s, 0.35, 0.8), () => rich(K, 'La BDPI\n*responderá.*', 110, 420, 140, { lh: 1.0, c: NAVY, em: ACC }), 44);
        const tq = T(0, 'preguntas', 5.8, { lead: 0.2 }), bar = K.images[IMG.bar], bw = 940, bh = bar ? bw * bar.height / bar.width : 0, bp = A(s, 1.2, 0.7);
        rise(K, bp, () => { if (bar) c.drawImage(bar, 90, 630, bw, bh); const q = 'Escribe tu pregunta aquí…', tp = L.clamp((s.t - 3.4) / 1.6); K.cue('type', 3.4, { dur: 1.6 }); tx(K, q.slice(0, Math.ceil(q.length * tp)) + ((K.frame >> 3) % 2 && tp < 1 ? '|' : ''), 190, 630 + bh * 0.58, 34, { c: GRAY }); });
        const tH = T(0, 'hola', 0.1, { lead: 0.25 }), gp = A(s, tH, 0.5, L.E.back);
        if (gp > 0) { bubbleBox(K, 1000, 90, 560, 250, 1500, 420, gp); c.save(); c.globalAlpha = L.clamp(gp * 1.4); tx(K, '¿Tienes alguna duda?', 1280, 170, 40, { w: 'b', c: ACC, a: 'center' }); ['Soy Raymi, escribe tu pregunta', 'aquí y te responderé.'].forEach((l, i) => tx(K, l, 1280, 225 + i * 42, 30, { w: 'm', c: NAVY, a: 'center' })); c.restore(); K.cue('pop', tH); }
      },
      actor(t) { const e = L.E.out(L.clamp(t / 0.9)); return { x: L.lerp(2200, 1590, e), y: 1090, h: 720, pose: { hop: t < 0.9 ? Math.sin(e * Math.PI) * 60 : 0, rot: t > 1.2 ? rest(t * 1.6) : 0 }, mood: 'happy' }; } },

    // 2 · LA NUEVA BDPI — captura real + Raymi en la esquina
    { type: 'story', dur: DUR[1], trans: { type: 'pan', dur: 0.8 }, images: [IMG.foot, IMG.pattern, IMG.home, IMG.i19, IMG.i20, IMG.i21, IMG.raymi], say: '',
      render(K, s, h) {
        const c = K.ctx; deco(K); logo(K, 0, 0, 48); kicker(K, 'Lo nuevo', 116, 170, A(s, 0.2)); rise(K, A(s, 0.3, 0.7), () => ttl(K, 'Una BDPI *renovada*', 255, 72));
        [[IMG.i19, 'Búsquedas más ágiles', 'e intuitivas', 'busquedas'], [IMG.i20, 'Navegación sencilla', 'por categorías', 'navegacion'], [IMG.i21, 'Mapas interactivos con', 'acceso visual al territorio', 'mapas']].forEach(([ic, a1, a2, kw], i) => { const tk = T(1, kw, 3.5 + i * 1.6, { lead: 0.3 }), p = A(s, tk, 0.6), y = 360 + i * 140;
          rise(K, p, () => { card(K, 84, y, 600, 112, { r: 22, sh: 24 }); const im = K.images[ic]; if (im) c.drawImage(im, 104, y + 16, 80, 80); tx(K, a1, 206, y + 52, 30, { w: 'b', c: NAVY }); tx(K, a2, 206, y + 88, 24, { c: GRAY }); }); if (p > 0.05) K.cue('pop', tk); });
        const tn = T(1, 'nueva', 0.9, { lead: 0.3 }), X = 800, Y = 270, WW = 1040, sc = pic(K, K.images[IMG.home], X, Y, WW, 600, A(s, tn, 0.9));
        const te = T(1, 'esquina', 10, { lead: 0.4 }); if (sc) { const cx = X + RAY[0] * sc, cy = Y + RAY[1] * sc; L.circleOn(c, cx, cy, 80 * sc * 1.6, 85 * sc * 1.6, L.clamp((s.t - te) / 0.9), ACC, { w: 6 }); const pp = A(s, te + 0.5, 0.5, L.E.back); if (pp > 0) { c.save(); c.translate(cx - 330, cy + 6); c.scale(pp, pp); pill(K, 'Raymi estará en cada página', -190, -30, 26, { fill: ACC }); c.restore(); K.cue('pop', te); } }
      },
      actor(t) { return { x: 420, y: 1090, h: 270, pose: { rot: rest(t) }, mood: 'happy' }; } },

    // 3 · CÓMO FUNCIONA — pregunta en lenguaje natural, respuesta con enlace, y el mapa que se abre
    { type: 'story', dur: DUR[2], trans: { type: 'pan', dur: 0.8 }, images: [IMG.foot, IMG.pattern, IMG.mapa, IMG.raymi], say: '',
      render(K, s, h) {
        const c = K.ctx; deco(K); logo(K, 0, 0, 48); kicker(K, 'Cómo funciona', 116, 170, A(s, 0.2)); rise(K, A(s, 0.3, 0.7), () => ttl(K, 'Preguntarás *como hablas*', 255, 72));
        const cx = 84, cy = 300, cw = 880, ch = 520; rise(K, A(s, 0.5, 0.8), () => { card(K, cx, cy, cw, ch, { r: 28, sh: 50 }); c.save(); L.rrect(c, cx, cy, cw, 90, 28); c.clip(); c.fillStyle = ACC; c.fillRect(cx, cy, cw, 90); c.restore(); avatar(K, cx + 56, cy + 46, 34); tx(K, 'Raymi · Asistente de la BDPI', cx + 108, cy + 56, 28, { w: 'm', c: '#fff' }); c.fillStyle = '#7DF0B8'; c.beginPath(); c.arc(cx + cw - 50, cy + 45, 9, 0, 7); c.fill(); TAG(K, 'EJEMPLO ILUSTRATIVO', cx + cw - 76, cy + 52, 'right'); });
        const q = '¿Dónde puedo consultar el mapa de pueblos indígenas?', tq = T(2, 'escribiras', 1, { lead: 0.2 }), qp = L.clamp((s.t - tq) / 2.4), tB = T(2, 'buscare', 5.4, { lead: 0.2 }), tA = T(2, 'respondere', 8.3, { lead: 0.2 });
        if (s.t > tq - 0.1) { K.cue('type', tq, { dur: 2.4 }); const bw = 640, bx = cx + cw - bw - 36, by = cy + 120; L.rrect(c, bx, by, bw, 110, 26); c.fillStyle = NAVY; c.fill(); c.save(); c.font = FONT(K, 'm', 28); let ln = '', lines = []; q.slice(0, Math.ceil(q.length * qp)).split(' ').forEach(w => { if (c.measureText(ln + w).width > bw - 56) { lines.push(ln); ln = ''; } ln += w + ' '; }); lines.push(ln); c.restore(); lines.slice(0, 2).forEach((l, i) => tx(K, l, bx + 28, by + 46 + i * 40, 28, { w: 'm', c: '#fff' })); }
        if (s.t > tB && s.t < tA) { const by = cy + 260; L.rrect(c, cx + 36, by, 150, 66, 33); c.fillStyle = '#EFEBE3'; c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = MUTED; c.globalAlpha = 0.4 + 0.6 * Math.max(0, Math.sin(s.t * 8 - i)); c.beginPath(); c.arc(cx + 76 + i * 32, by + 33, 8, 0, 7); c.fill(); c.globalAlpha = 1; } }
        rise(K, A(s, tA, 0.7), () => { const by = cy + 250; L.rrect(c, cx + 36, by, 700, 130, 26); c.fillStyle = '#EFEBE3'; c.fill(); tx(K, 'Puedes consultarlo en «Mapas interactivos»', cx + 64, by + 52, 27, { w: 'm' }); tx(K, 'de la BDPI. Aquí tienes el enlace.', cx + 64, by + 90, 27, { w: 'm' }); tx(K, 'Fuente: BDPI · información en actualización permanente', cx + 64, by + 118, 17, { c: MUTED }); K.cue('pop', tA); });
        const tm = T(2, 'mapa', 11.4, { lead: 0.5 });
        [['Ver fuente', T(2, 'fuente', 9.6, { lead: 0.3 })], ['Abrir ficha', T(2, 'ficha', 10.6, { lead: 0.3 })], ['Ver mapa', tm]].forEach(([b, tk], i) => { const p = A(s, tk, 0.5, L.E.back); if (p > 0) { const x0 = cx + 36 + i * 190, y0 = cy + 410, hot = i === 2 && s.t > tm + 0.3; c.save(); c.translate(x0 + 80, y0 + 30); c.scale(p, p); c.translate(-(x0 + 80), -(y0 + 30)); pill(K, b, x0, y0, 24, { fill: hot ? ACC : '#fff', c: hot ? '#fff' : ACC, stroke: ACC }); c.restore(); K.cue('pop', tk); } });
        const tn = T(2, 'enlace', 9.1, { lead: 0.2 }); pic(K, K.images[IMG.mapa], 1010, 320, 830, 520, A(s, tm - 0.4, 0.9), { dy: 0 });
      },
      actor(t) { return { x: 1760, y: 1090, h: 200, pose: { rot: rest(t) }, mood: 'happy' }; } },

    // 4 · SEMÁFORO
    { type: 'story', dur: DUR[3], trans: { type: 'drop', dur: 0.8 }, images: [IMG.foot, IMG.pattern, IMG.raymi], say: '',
      render(K, s, h) {
        const c = K.ctx; deco(K); logo(K, 0, 0, 48); rise(K, A(s, 0.2, 0.7), () => ttl(K, 'Cada consulta, *su camino*', 215, 74));
        SEM.forEach(([col, nm, ti, ds], i) => { const x = 130 + i * 570, y = 470, p = A(s, T4[i], 0.7);
          rise(K, p, () => { card(K, x, y, 520, 410, { r: 30 }); c.fillStyle = col; c.beginPath(); c.arc(x + 80, y + 90, 46, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x + 66, y + 76, 14, 0, 7); c.fill();
            tx(K, nm.toUpperCase(), x + 150, y + 78, 22, { w: 'm', c: col === AMBER ? '#B27A00' : col, ls: 4 }); tx(K, ti, x + 40, y + 190, 38, { w: 'b', c: NAVY }); ds.forEach((d, k) => tx(K, d, x + 40, y + 250 + k * 42, 28, { c: GRAY })); });
          if (p > 0.1) K.cue('pop', T4[i]); });
      },
      actor(t) { const stops = [[390, T4[0] + 0.1], [960, T4[1] + 0.1], [1530, T4[2] + 0.1]]; let x = 390, y = 470;
        for (let i = 1; i < 3; i++) if (t >= stops[i][1] - 0.5) { const q = L.clamp((t - stops[i][1] + 0.5) / 0.5); x = L.lerp(stops[i - 1][0], stops[i][0], L.E.inOut(q)); y = 470 - Math.sin(q * Math.PI) * 120 * (q < 1 && q > 0 ? 1 : 0); }
        return { x, y: y + 60, h: 250, pose: { hop: 0, rot: 0.03 * Math.sin(t * 4) }, mood: 'happy' }; } },

    // 5 · DERIVACIÓN — equipos + ticket
    { type: 'story', dur: DUR[4], trans: { type: 'pan', dur: 0.8 }, images: [IMG.foot, IMG.pattern, IMG.raymi], say: '',
      render(K, s, h) {
        const c = K.ctx; deco(K); logo(K, 0, 0, 48); rise(K, A(s, 0.2, 0.7), () => ttl(K, 'Al *especialista correcto*', 215, 74));
        const T5 = [T(4, 'geografico', 5.9, { lead: 0.3 }), T(4, 'cuantitativo', 6.8, { lead: 0.3 }), T(4, 'cualitativo', 7.9, { lead: 0.3 }), T(4, 'especializado', 9, { lead: 0.3, n: 0 })], tT = T(4, 'registrada', 11.2, { lead: 0.3 });
        const teams = [['Geográfico', 'Ubicación, localidades y mapas', 'pin'], ['Cuantitativo', 'Población, indicadores y cifras', 'bars'], ['Cualitativo', 'Historia, cultura y lengua', 'bubble'], ['Especializado', 'Casos particulares y normativos', 'scale']];
        teams.forEach(([t1, t2, ic], i) => { const x = 110 + (i % 2) * 410, y = 290 + Math.floor(i / 2) * 230, p = A(s, T5[i], 0.6);
          rise(K, p, () => { card(K, x, y, 390, 200, { r: 24, sh: 30 }); icon(K, ic, x + 64, y + 62, 0.9, ACC); tx(K, t1, x + 28, y + 128, 34, { w: 'b', c: NAVY }); tx(K, t2, x + 28, y + 170, 22, { c: GRAY }); }); if (p > 0.05) K.cue('pop', T5[i]); });
        const ap = A(s, tT - 0.5, 0.7); if (ap > 0) { c.save(); c.strokeStyle = ACC; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(930, 500); c.lineTo(930 + 70 * ap, 500); c.stroke(); if (ap > 0.9) { c.beginPath(); c.moveTo(992, 484); c.lineTo(1010, 500); c.lineTo(992, 516); c.stroke(); } c.restore(); }
        rise(K, A(s, tT, 0.8), () => { const x = 1030, y = 290, w = 790, hh = 560; card(K, x, y, w, hh, { r: 28, sh: 50 }); c.save(); L.rrect(c, x, y, w, 80, 28); c.clip(); c.fillStyle = NAVY; c.fillRect(x, y, w, 80); c.restore(); tx(K, 'TICKET DE ATENCIÓN ESPECIALIZADA', x + 36, y + 52, 26, { w: 'm', c: '#fff', ls: 2 });
          [['Pregunta', 'Texto original del ciudadano'], ['Clasificación', 'Geográfico · Cuantitativo · Cualitativo · Especializado'], ['Fuentes consultadas', 'Registros, fichas, mapas o documentos'], ['Responsable', 'Profesional o equipo asignado']].forEach(([a, b], i) => { const yy = y + 130 + i * 78, rp = A(s, tT + 0.4 + i * 0.35, 0.5); c.save(); c.globalAlpha = L.clamp(rp * 1.5); tx(K, a.toUpperCase(), x + 36, yy, 18, { w: 'm', c: ACC, ls: 2 }); tx(K, b, x + 36, yy + 34, 26, { c: INK }); c.fillStyle = LINE; c.fillRect(x + 36, yy + 52, w * 0.9 * rp, 1.5); c.restore(); });
          tx(K, 'ESTADO', x + 36, y + 470, 18, { w: 'm', c: ACC, ls: 2 }); const tS = tT + 1.9, cur = Math.min(3, Math.max(0, Math.floor((s.t - tS) / 0.5))); let sx = x + 36;
          ['Nuevo', 'En revisión', 'Respondido', 'Cerrado'].forEach((nm, i) => { const on = s.t > tS && i <= cur; c.font = FONT(K, 'm', 22); const wd = c.measureText(nm).width + 34; L.rrect(c, sx, y + 485, wd, 46, 23); c.fillStyle = on ? (i === 3 ? GREEN : ACC) : '#EFEBE3'; c.fill(); tx(K, nm, sx + wd / 2, y + 516, 22, { w: 'm', c: on ? '#fff' : MUTED, a: 'center' }); sx += wd + 12; }); });
      },
      actor(t) { return { x: 250, y: 1090, h: 230, pose: { rot: rest(t) }, mood: 'dot' }; } },

    // 6 · CONOCIMIENTO — biblioteca + panel de gestión
    { type: 'story', dur: DUR[5], trans: { type: 'pan', dur: 0.8 }, images: [IMG.foot, IMG.pattern, IMG.raymi], say: '',
      render(K, s, h) {
        const c = K.ctx; deco(K); logo(K, 0, 0, 48); rise(K, A(s, 0.2, 0.7), () => ttl(K, 'Cada respuesta validada\n*se guardará*', 200, 66));
        const tV = T(5, 'validen', 1.6, { lead: 0.4 }), tPn = T(5, 'panel', 5.2, { lead: 0.3 });
        rise(K, A(s, 0.8, 0.6), () => tx(K, 'BIBLIOTECA DE CONOCIMIENTO', 112, 390, 20, { w: 'm', c: ACC, ls: 3 }));
        ['Pregunta frecuente', 'Respuesta validada', 'Fuente institucional', 'Fecha de validación', 'Equipo responsable'].forEach((a, i) => { const p = A(s, tV + i * 0.3, 0.5); rise(K, p, () => { card(K, 110, 420 + i * 82, 700, 68, { r: 18, sh: 18 }); c.fillStyle = ACC; c.beginPath(); c.arc(150, 454 + i * 82, 10, 0, 7); c.fill(); tx(K, a, 182, 464 + i * 82, 28, { w: 'm', c: NAVY }); }, 20); });
        const ap = A(s, T(5, 'conocimiento', 3.7, { lead: 0.1 }), 0.6); if (ap > 0) { c.save(); c.strokeStyle = ACC; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(850, 640); c.lineTo(850 + 70 * ap, 640); c.stroke(); if (ap > 0.9) { c.beginPath(); c.moveTo(912, 624); c.lineTo(930, 640); c.lineTo(912, 656); c.stroke(); } c.restore(); }
        rise(K, A(s, tPn, 0.8), () => { const x = 960, y = 330, w = 860, hh = 520; card(K, x, y, w, hh, { r: 28, sh: 50 }); tx(K, 'PANEL DE GESTIÓN', x + 36, y + 56, 22, { w: 'm', c: ACC, ls: 3 }); TAG(K, 'ILUSTRATIVO', x + w - 36, y + 56, 'right');
          [['Demanda', 'line'], ['Automatización', 'donut'], ['Derivación', 'bars'], ['Calidad', 'dots']].forEach(([nm, kind], i) => { const bx = x + 36 + (i % 2) * 400, by = y + 90 + Math.floor(i / 2) * 210, p = A(s, tPn + 0.4 + i * 0.45, 0.6); c.save(); c.globalAlpha = L.clamp(p * 1.5); L.rrect(c, bx, by, 380, 190, 18); c.fillStyle = '#F6F4EF'; c.fill(); tx(K, nm, bx + 24, by + 40, 26, { w: 'm', c: NAVY });
            c.strokeStyle = ACC; c.fillStyle = ACC; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round';
            if (kind === 'line') { c.beginPath(); [[0, 0.7], [0.2, 0.55], [0.4, 0.62], [0.6, 0.35], [0.8, 0.42], [1, 0.15]].forEach(([u, v], k) => { const px = bx + 30 + u * 320 * p, py = by + 70 + v * 90; k ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke(); }
            if (kind === 'donut') { c.lineWidth = 16; c.strokeStyle = LINE; c.beginPath(); c.arc(bx + 190, by + 115, 40, 0, 7); c.stroke(); c.strokeStyle = ACC; c.beginPath(); c.arc(bx + 190, by + 115, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.3 * p); c.stroke(); }
            if (kind === 'bars') { [60, 90, 45, 75].forEach((v, k) => c.fillRect(bx + 50 + k * 74, by + 170 - v * p, 44, v * p)); }
            if (kind === 'dots') { for (let k = 0; k < 5; k++) { c.globalAlpha = L.clamp(p * 1.5) * (k < 4 ? 1 : 0.3); c.beginPath(); c.arc(bx + 60 + k * 64, by + 120, 20, 0, 7); c.fill(); } }
            c.restore(); }); });
      },
      actor(t) { return { x: 1700, y: 1090, h: 220, pose: { rot: rest(t) }, mood: 'happy' }; } },

    // 7 · PARA TODOS LOS PÚBLICOS
    { type: 'story', dur: DUR[6], trans: { type: 'pan', dur: 0.8 }, images: [IMG.foot, IMG.pattern, IMG.i29, IMG.i30, IMG.i31, IMG.i32, IMG.i33, IMG.raymi], say: '',
      render(K, s, h) {
        const c = K.ctx; deco(K); logo(K, 0, 0, 48); kicker(K, 'Una plataforma para todos', 116, 170, A(s, 0.2)); rise(K, A(s, 0.3, 0.7), () => ttl(K, 'Para *todos* los públicos', 255, 72));
        [[IMG.i29, 'Ciudadanía', 'en general', 'ciudadania'], [IMG.i30, 'Estudiantes e', 'investigadores', 'estudiantes'], [IMG.i31, 'Gobiernos', 'regionales y locales', 'gobiernos'], [IMG.i32, 'Entidades', 'públicas y privadas', 'entidades'], [IMG.i33, 'Organizaciones de', 'pueblos indígenas', 'organizaciones']].forEach(([ic, a1, a2, kw], i) => { const x = 87 + i * 354, tk = T(6, kw, 3 + i * 2, { lead: 0.3 }), p = A(s, tk, 0.6);
          rise(K, p, () => { card(K, x, 340, 330, 400, { r: 26 }); const im = K.images[ic]; if (im) c.drawImage(im, x + 85, 380, 160, 160); tx(K, a1, x + 165, 620, 28, { w: 'b', c: NAVY, a: 'center' }); tx(K, a2, x + 165, 660, 24, { c: GRAY, a: 'center' }); }); if (p > 0.05) K.cue('pop', tk); });
      },
      actor(t) { return { x: 1760, y: 1090, h: 300, pose: { rot: rest(t) }, mood: 'happy' }; } },

    // 8 · CIERRE
    { type: 'story', dur: DUR[7], trans: { type: 'iris', x: 0.8, y: 0.85, dur: 0.9 }, images: [IMG.foot, IMG.pattern, IMG.raymi], say: '',
      render(K, s, h) {
        const c = K.ctx; deco(K); logo(K, 0, 0, 48); kicker(K, 'Próximamente en la nueva BDPI', 116, 250, A(s, 0.3));
        rise(K, A(s, 0.4, 0.9), () => rich(K, 'Una BDPI más\n*cercana, accesible*\ne *inteligente*', 110, 380, 92, { lh: 1.04, c: NAVY, em: ACC }), 40);
        rise(K, A(s, T(7, 'asistente', 4.5, { lead: 0.2 }), 0.7), () => { tx(K, 'Democratizar el acceso a la información oficial', 114, 700, 30, { c: GRAY }); tx(K, 'de los pueblos indígenas u originarios.', 114, 742, 30, { c: GRAY }); });
        const tI = T(7, 'preguntame', 9.4, { lead: 0.2 }), bp = A(s, tI, 0.7, L.E.back); if (bp > 0) { K.cue('impact', tI); c.save(); c.translate(430, 835); c.scale(bp, bp); c.translate(-430, -835); L.rrect(c, 110, 785, 640, 100, 50); c.fillStyle = ACC; c.fill(); tx(K, 'Muy pronto: pregúntale a Raymi', 430, 850, 38, { w: 'b', c: '#fff', a: 'center' }); c.restore(); }
        const gp = A(s, tI, 0.5, L.E.back); if (gp > 0) { bubbleBox(K, 1000, 110, 560, 150, 1480, 420, gp); c.save(); c.globalAlpha = L.clamp(gp * 1.4); tx(K, '¡Pregúntame lo que quieras!', 1280, 205, 36, { w: 'b', c: ACC, a: 'center' }); c.restore(); }
      },
      actor(t) { return { x: 1540, y: 1090, h: 720, pose: { rot: t > 1 ? rest(t * 1.6) : 0 }, mood: 'happy' }; } },

    // 9 · DIAPOSITIVA FINAL de la presentación del Ministerio: logos y gracias en lenguas originarias (sin voz)
    { type: 'story', dur: 6.5, trans: { type: 'fade', dur: 1.0 }, images: [IMG.gracias], say: '',
      render(K, s, h) { const c = K.ctx, im = K.images[IMG.gracias]; c.fillStyle = '#F4F4F4'; c.fillRect(0, 0, W, H); if (!im) return; const z = 1 + 0.03 * L.clamp(s.t / 6.5); c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2); c.drawImage(im, 0, 0, W, H); c.restore(); },
      actor(t) { return { hide: t > 1.0, x: 1540, y: 1300, h: 720, mood: 'happy' }; } },
  ],
};
// posición del botón de Raymi en la captura de la nueva BDPI (px de la imagen 1920×1080)
var RAY = [1815, 985];
