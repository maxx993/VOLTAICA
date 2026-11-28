/* Voltaica Lab — utilidades comuns e navegação */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }
};

function fmt(n, d = 2) {
  if (n == null || !isFinite(n)) return '—';
  return Number(n).toLocaleString('pt-BR', { maximumFractionDigits: d });
}
/* notação de engenharia: 4700 -> 4,7 k */
function eng(v, unit = '', d = 3) {
  if (v == null || !isFinite(v)) return '—';
  if (v === 0) return '0 ' + unit;
  const P = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];
  const a = Math.abs(v);
  for (const [f, p] of P) if (a >= f * 0.9999) return Number((v / f).toPrecision(d)).toLocaleString('pt-BR') + ' ' + p + unit;
  return Number((v / 1e-12).toPrecision(d)).toLocaleString('pt-BR') + ' p' + unit;
}
/* aceita "4,7k", "10 µ", "2.2M" */
function parseNum(s) {
  if (typeof s === 'number') return s;
  s = String(s || '').trim().replace(',', '.').replace(/\s/g, '');
  if (!s) return NaN;
  const r = s.match(/^(\d+)([GMkKmuµnpR])(\d+)$/); // notação 4k7, 2R2
  if (r) s = r[1] + '.' + r[3] + (r[2] === 'R' ? '' : r[2]);
  const m = s.match(/^(-?[\d.]+)\s*([GMkKmuµnp]?)/);
  if (!m) return NaN;
  const mult = { G: 1e9, M: 1e6, k: 1e3, K: 1e3, m: 1e-3, u: 1e-6, 'µ': 1e-6, n: 1e-9, p: 1e-12, '': 1 }[m[2]];
  return parseFloat(m[1]) * mult;
}

let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}

async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text); if (btn) { const o = btn.textContent; btn.textContent = 'Copiado'; setTimeout(() => btn.textContent = o, 1400); } }
  catch (e) { toast('Não deu para copiar. Selecione o código e use Ctrl+C.'); }
}

/* ---------- Navegação por hash ---------- */
const VIEWS = ['inicio', 'planta', 'eletronica', 'bancada', 'calculadoras'];
function route() {
  let h = location.hash.replace('#', '') || 'inicio';
  if (!VIEWS.includes(h)) h = 'inicio';
  VIEWS.forEach(v => { const el = $('#v-' + v); if (el) el.hidden = v !== h; });
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === h));
  document.dispatchEvent(new CustomEvent('viewchange', { detail: h }));
  if (h !== 'planta') window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

/* ---------- Circuito do topo ---------- */
(function heroCircuit() {
  const svg = $('#heroCirc'), key = $('#heroKey');
  if (!svg) return;
  let on = false;
  const set = v => {
    on = v; svg.classList.toggle('hc-on', on);
    const i = (9 - 2) / 330 * 1000;
    $('#heroI').textContent = on ? 'I ≈ ' + fmt(i, 1) + ' mA' : 'I = 0 mA';
    $('#heroCalc').textContent = on ? '(9 − 2) V ÷ 330 Ω ≈ ' + fmt(i, 1) + ' mA' : '(9 − 2) V ÷ 330 Ω';
  };
  key.addEventListener('click', () => set(!on));
  key.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(!on); } });
  setTimeout(() => set(true), 700);
})();

document.addEventListener('DOMContentLoaded', route);
