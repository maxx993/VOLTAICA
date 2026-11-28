/* Voltaica Lab — biblioteca de componentes, modal e demonstrações */
(function () {
'use strict';
const CMAP = {}; COMPS.forEach(c => { CMAP[c.id] = c; });
const CC = {}; CCATS.forEach(c => { CC[c.id] = c; });

/* ---------- utilidades de demo ---------- */
let UID = 0, timers = [], rafs = [], audio = null;
function every(ms, fn) { const t = setInterval(fn, ms); timers.push(t); return t; }
function later(ms, fn) { const t = setTimeout(fn, ms); timers.push(t); return t; }
function loop(fn) { let last = performance.now(); const id = { v: 0 }; const step = now => { fn((now - last) / 1000); last = now; id.v = requestAnimationFrame(step); }; id.v = requestAnimationFrame(step); rafs.push(id); return id; }
function stopAll() { timers.forEach(t => { clearInterval(t); clearTimeout(t); }); rafs.forEach(r => cancelAnimationFrame(r.v)); timers = []; rafs = []; }
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function dv(box, html) { const d = el('div', 'dv', html || ''); box.appendChild(d); return d; }
function ro(box, items) { const w = el('div', 'ro'); const m = {}; items.forEach(([k, l]) => { const d = el('div', '', `<small>${l}</small><b>—</b>`); m[k] = d.querySelector('b'); w.appendChild(d); }); box.appendChild(w); return m; }
function rng(box, label, min, max, step, val, f, on) {
  const id = 'dr' + (++UID);
  const w = el('label', 'ctl', `<span>${label}<b></b></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">`);
  const b = w.querySelector('b'), i = w.querySelector('input');
  const up = () => { const v = +i.value; b.textContent = f ? f(v) : v; on(v); };
  i.addEventListener('input', up); box.appendChild(w); up(); return i;
}
function selectCtl(box, label, opts, val, on) {
  const id = 'ds' + (++UID);
  const w = el('label', 'fld', `${label}<select id="${id}">${opts.map(o => `<option value="${o[0]}"${String(o[0]) === String(val) ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>`);
  const s = w.querySelector('select'); s.addEventListener('change', () => on(s.value)); box.appendChild(w); on(s.value); return s;
}
function button(box, label, on, cls = 'btn') { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', on); box.appendChild(b); return b; }
function hold(box, label, down, up) {
  const b = el('button', 'pushbtn', label); b.type = 'button';
  const d = e => { e.preventDefault(); b.classList.add('down'); down(); }, u = () => { if (b.classList.contains('down')) { b.classList.remove('down'); up(); } };
  b.addEventListener('pointerdown', d); b.addEventListener('pointerup', u); b.addEventListener('pointerleave', u); b.addEventListener('pointercancel', u);
  b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) d(e); }); b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') u(); });
  box.appendChild(b); return b;
}
function row(box) { const r = el('div', 'actions'); box.appendChild(r); return r; }
function ac() { try { if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); return audio; } catch (e) { return null; } }
function tone(freq, ms, type = 'square', vol = 0.06) { const a = ac(); if (!a) return null; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = freq; g.gain.value = vol; o.connect(g); g.connect(a.destination); o.start(); if (ms) { g.gain.setTargetAtTime(0, a.currentTime + ms / 1000, 0.01); o.stop(a.currentTime + ms / 1000 + 0.06); } return { o, g, stop() { try { g.gain.setTargetAtTime(0, a.currentTime, 0.01); o.stop(a.currentTime + 0.05); } catch (e) {} } }; }
const pct = v => Math.round(v) + '%';
const lamp = (on, x = 100, y = 70, col = '#FFC83A') => `<circle cx="${x}" cy="${y}" r="38" fill="${col}" opacity="${on * 0.35}"/><circle cx="${x}" cy="${y}" r="18" fill="${on > 0.05 ? col : 'var(--surface-2)'}" opacity="${0.35 + on * 0.65}" stroke="var(--fg)" stroke-width="2.5"/><path d="M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16" stroke="var(--fg)" stroke-width="2"/>`;
const ledDot = (on, col = '#FF3B30', r = 9) => `<span style="display:inline-block;width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:${on ? col : 'var(--surface-2)'};box-shadow:${on ? '0 0 12px ' + col : 'none'};border:2px solid var(--line)"></span>`;
const hex2 = (n, d = 2) => '0x' + n.toString(16).toUpperCase().padStart(d, '0');

/* fan/rotor genérico */
function rotor(box, color = 'var(--accent)') {
  const d = dv(box, `<svg viewBox="0 0 200 140"><circle cx="100" cy="70" r="52" fill="var(--surface)" stroke="var(--line)" stroke-width="3"/><g class="rt"><path d="M100 70L100 22A10 10 0 0 1 112 30Z" fill="${color}"/><path d="M100 70L141.6 94A10 10 0 0 1 128 99Z" fill="${color}" opacity=".8"/><path d="M100 70L58.4 94A10 10 0 0 1 60 80Z" fill="${color}" opacity=".6"/></g><circle cx="100" cy="70" r="8" fill="var(--fg)"/></svg>`);
  const g = d.querySelector('.rt'); let ang = 0, speed = 0;
  loop(dt => { ang = (ang + speed * dt) % 360; g.setAttribute('transform', `rotate(${ang} 100 70)`); });
  return v => { speed = v; };
}

/* ---------- demonstrações ---------- */
const NAMES = ['Preto', 'Marrom', 'Vermelho', 'Laranja', 'Amarelo', 'Verde', 'Azul', 'Violeta', 'Cinza', 'Branco'];
const DEMOS = {
  resistor: { t: 'Monte o código de cores', f(box) {
    const st = [3, 3, 1, 10]; const v = dv(box); const r = ro(box, [['val', 'Resistência'], ['tol', 'Tolerância'], ['faixa', 'Pode medir entre']]);
    const g = el('div', 'row2'); box.appendChild(g);
    const up = () => { v.innerHTML = artSVG(CMAP.resistor, { bands: st }); const mult = st[2] === 10 ? 0.1 : st[2] === 11 ? 0.01 : Math.pow(10, st[2]); const R = (st[0] * 10 + st[1]) * mult; const tol = { 1: 1, 2: 2, 10: 5, 11: 10 }[st[3]]; r.val.textContent = eng(R, 'Ω'); r.tol.textContent = '±' + tol + '%'; r.faixa.textContent = eng(R * (1 - tol / 100), 'Ω') + ' a ' + eng(R * (1 + tol / 100), 'Ω'); };
    const mk = (i, l, opts) => { const w = el('label', 'fld', `${l}<select>${opts.map(o => `<option value="${o[0]}"${o[0] === st[i] ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>`); w.querySelector('select').addEventListener('change', e => { st[i] = +e.target.value; up(); }); g.appendChild(w); };
    const dig = NAMES.map((n, i) => [i, `${n} (${i})`]);
    mk(0, '1ª faixa', dig.slice(1)); mk(1, '2ª faixa', dig); mk(2, 'Multiplicador', [...NAMES.map((n, i) => [i, `${n} (×${eng(Math.pow(10, i), '')})`]), [10, 'Dourado (×0,1)'], [11, 'Prata (×0,01)']]); mk(3, 'Tolerância', [[1, 'Marrom ±1%'], [2, 'Vermelho ±2%'], [10, 'Dourado ±5%'], [11, 'Prata ±10%']]);
    up(); } },
  pot: { t: 'Gire o eixo', f(box) {
    const v = dv(box); const r = ro(box, [['r1', 'Entre 1 e W'], ['r2', 'Entre W e 3'], ['v', 'Tensão no cursor'], ['adc', 'analogRead()']]);
    rng(box, 'Posição do eixo', 0, 270, 1, 135, x => x + '°', a => { const p = a / 270; v.innerHTML = artSVG(CMAP.pot, { angle: a - 135 }); r.r1.textContent = eng(p * 10000, 'Ω'); r.r2.textContent = eng((1 - p) * 10000, 'Ω'); r.v.textContent = fmt(5 * p, 2) + ' V'; r.adc.textContent = Math.round(p * 1023); }); } },
  rc: { t: 'Carga do capacitor (circuito RC)', f(box) {
    const v = dv(box); const r = ro(box, [['tau', 'τ = R × C'], ['full', 'Carga quase total (5τ)'], ['vt', 'Tensão agora']]);
    let R = 10000, C = 100e-6, t = 0, run = false;
    const draw = () => { const tau = R * C, T = 5 * tau; let p = ''; for (let i = 0; i <= 60; i++) { const tt = T * i / 60; p += (i ? 'L' : 'M') + (20 + i / 60 * 170).toFixed(1) + ' ' + (120 - (1 - Math.exp(-tt / tau)) * 100).toFixed(1); }
      const tc = Math.min(t, T), vx = 20 + tc / T * 170, vy = 120 - (1 - Math.exp(-tc / tau)) * 100;
      v.innerHTML = `<svg viewBox="0 0 200 140"><path d="M20 20V120H190" stroke="var(--muted)" fill="none"/><path d="M20 20H190" stroke="var(--line)" stroke-dasharray="3 3"/><text x="22" y="16" class="ak" font-size="8">5 V</text>${[1, 2, 3, 4, 5].map(k => `<line x1="${20 + k * 34}" y1="118" x2="${20 + k * 34}" y2="123" stroke="var(--muted)"/><text x="${20 + k * 34}" y="134" class="ak" font-size="7.5" text-anchor="middle">${k}τ</text>`).join('')}<path d="M54 120V${120 - 63.2}H20" stroke="var(--accent)" stroke-dasharray="2 3" fill="none"/><text x="58" y="${120 - 66}" class="ak" font-size="7.5">63%</text><path d="${p}" stroke="var(--blue)" stroke-width="2.5" fill="none"/>${run || t ? `<circle cx="${vx}" cy="${vy}" r="5" fill="var(--accent)"/>` : ''}</svg>`;
      r.tau.textContent = eng(tau, 's'); r.full.textContent = eng(T, 's'); r.vt.textContent = fmt(5 * (1 - Math.exp(-tc / tau)), 2) + ' V'; };
    rng(box, 'Resistor R', 0, 4, 0.01, 2, x => eng(Math.round(Math.pow(10, x + 2)), 'Ω'), x => { R = Math.round(Math.pow(10, x + 2)); t = 0; draw(); });
    selectCtl(box, 'Capacitor C', [['10e-6', '10 µF'], ['47e-6', '47 µF'], ['100e-6', '100 µF'], ['470e-6', '470 µF'], ['1000e-6', '1000 µF']], '100e-6', x => { C = +x; t = 0; draw(); });
    const b = row(box); button(b, 'Carregar agora', () => { t = 0; run = true; });
    loop(dt => { if (!run) return; t += dt; if (t >= 5 * R * C) { t = 5 * R * C; run = false; } draw(); }); } },
  led: { t: 'Acenda o LED', f(box) {
    const v = dv(box); const r = ro(box, [['i', 'Corrente'], ['p', 'Potência no resistor'], ['ideal', 'Resistor para 20 mA'], ['st', 'Estado']]);
    const COL = { vermelho: ['#FF3B30', 2.0], verde: ['#34C759', 2.1], amarelo: ['#FFCC00', 2.1], azul: ['#2F80FF', 3.2], branco: ['#F2F7FF', 3.2] };
    let col = 'vermelho', vs = 5, R = 220;
    const up = () => { const [hex, vf] = COL[col]; const I = Math.max(0, (vs - vf) / R); const g = clamp(I / 0.02, 0, 1.2);
      v.innerHTML = artSVG(CMAP.led, { color: hex, glow: Math.min(1, g) }); r.i.textContent = fmt(I * 1000, 1) + ' mA'; r.p.textContent = fmt(I * I * R * 1000, 0) + ' mW'; r.ideal.textContent = vs > vf ? eng((vs - vf) / 0.02, 'Ω') : 'fonte baixa';
      r.st.innerHTML = vs <= vf ? '<span class="chip warn">não acende</span>' : I > 0.03 ? '<span class="chip bad">vai queimar</span>' : I < 0.002 ? '<span class="chip warn">fraco</span>' : '<span class="chip ok">ok</span>'; };
    selectCtl(box, 'Cor do LED', Object.keys(COL).map(k => [k, `${k[0].toUpperCase() + k.slice(1)} (${fmt(COL[k][1], 1)} V)`]), col, x => { col = x; up(); });
    selectCtl(box, 'Fonte', [[3.3, '3,3 V'], [5, '5 V (Arduino)'], [9, '9 V'], [12, '12 V']], 5, x => { vs = +x; up(); });
    rng(box, 'Resistor', 0, 1, 0.001, 0.52, x => eng(Math.round(Math.pow(10, 1 + x * 3) / 1) , 'Ω'), x => { R = Math.round(Math.pow(10, 1 + x * 3)); up(); }); } },
  rgb: { t: 'Misture as cores', f(box) {
    const v = dv(box); const r = ro(box, [['hex', 'Cor'], ['code', 'Código']]); const c = [255, 0, 140];
    const up = () => { const hx = '#' + c.map(x => x.toString(16).padStart(2, '0')).join(''); v.innerHTML = artSVG(CMAP.rgb, { color: hx }); r.hex.textContent = hx.toUpperCase(); r.code.textContent = `cor(${c.join(', ')})`; };
    ['Vermelho (R)', 'Verde (G)', 'Azul (B)'].forEach((l, i) => rng(box, l, 0, 255, 1, c[i], x => x, x => { c[i] = x; up(); })); } },
  diodo: { t: 'Inverta o diodo', f(box) {
    const v = dv(box); const r = ro(box, [['st', 'Diodo'], ['i', 'Corrente']]); let dir = true;
    const up = () => { v.innerHTML = `<svg viewBox="0 0 200 140"><path d="M30 40H90M110 40H170V70M170 110V120H30V40" stroke="var(--wall)" stroke-width="3" fill="none"/><path d="M30 40H90M110 40H170V120H30Z" stroke="var(--accent)" stroke-width="3" fill="none" stroke-dasharray="6 12" opacity="${dir ? 1 : 0}"><animate attributeName="stroke-dashoffset" from="0" to="-18" dur=".6s" repeatCount="indefinite"/></path><g transform="translate(100 40) ${dir ? '' : 'rotate(180)'}"><path d="M-10 -12L10 0L-10 12Z" fill="var(--fg)"/><path d="M11 -12V12" stroke="var(--fg)" stroke-width="3"/></g>${lamp(dir ? 1 : 0, 170, 90)}<path d="M18 70H42M24 78H36" stroke="var(--fg)" stroke-width="3"/><text x="8" y="66" class="ak" font-size="9">+</text></svg>`; r.st.innerHTML = dir ? '<span class="chip ok">polarizado direto</span>' : '<span class="chip bad">polarizado reverso</span>'; r.i.textContent = dir ? '≈ 50 mA' : '0 mA'; };
    button(row(box), 'Inverter diodo', () => { dir = !dir; up(); }); up(); } },
  zener: { t: 'Zener de 5,1 V com resistor de 220 Ω', f(box) {
    const r = ro(box, [['vo', 'Saída'], ['iz', 'Corrente no Zener'], ['pz', 'Potência no Zener']]); const v = dv(box);
    rng(box, 'Tensão de entrada', 0, 15, 0.1, 9, x => fmt(x, 1) + ' V', x => { const vo = Math.min(x, 5.1), iz = Math.max(0, (x - 5.1) / 220); r.vo.textContent = fmt(vo, 2) + ' V'; r.iz.textContent = fmt(iz * 1000, 1) + ' mA'; r.pz.textContent = fmt(iz * 5.1 * 1000, 0) + ' mW';
      v.innerHTML = `<svg viewBox="0 0 200 140"><rect x="30" y="${120 - x / 15 * 100}" width="50" height="${x / 15 * 100}" fill="var(--blue)" opacity=".7"/><rect x="120" y="${120 - vo / 15 * 100}" width="50" height="${vo / 15 * 100}" fill="var(--ok)" opacity=".8"/><line x1="20" y1="${120 - 5.1 / 15 * 100}" x2="180" y2="${120 - 5.1 / 15 * 100}" stroke="var(--accent)" stroke-dasharray="4 3"/><text x="55" y="134" class="ak" text-anchor="middle">entrada</text><text x="145" y="134" class="ak" text-anchor="middle">saída</text><text x="182" y="${116 - 5.1 / 15 * 100}" class="ak" text-anchor="end">5,1 V</text></svg>`; }); } },
  npn: { t: 'Controle a lâmpada pela base', f(box) {
    const v = dv(box); const r = ro(box, [['ib', 'Corrente na base'], ['ic', 'Corrente no coletor'], ['st', 'Região']]);
    rng(box, 'Corrente de base (Ib)', 0, 1, 0.01, 0.2, x => fmt(x, 2) + ' mA', x => { const beta = 200, icmax = 88; const ic = Math.min(beta * x, icmax); const on = ic / icmax; v.innerHTML = `<svg viewBox="0 0 200 140">${lamp(on, 140, 36)}<path d="M140 54V70M140 110V128M60 90H112" stroke="var(--wall)" stroke-width="3"/><circle cx="130" cy="90" r="22" fill="none" stroke="var(--fg)" stroke-width="2.5"/><path d="M118 76V104M118 84L140 70M118 96L140 110" stroke="var(--fg)" stroke-width="3"/><path d="M134 104l6 6-8 1z" fill="var(--fg)"/><text x="40" y="94" class="ak">B</text><text x="150" y="66" class="ak">C</text><text x="150" y="118" class="ak">E</text><text x="150" y="12" class="ak">9 V</text></svg>`;
      r.ib.textContent = fmt(x, 2) + ' mA'; r.ic.textContent = fmt(ic, 1) + ' mA'; r.st.innerHTML = x === 0 ? '<span class="chip">corte</span>' : ic >= icmax ? '<span class="chip ok">saturação (chave)</span>' : '<span class="chip blue">ativa (amplifica)</span>'; }); } },
  mosfet: { t: 'Tensão no gate liga o motor', f(box) {
    const set = rotor(box); const r = ro(box, [['vgs', 'Vgs'], ['i', 'Corrente no motor'], ['st', 'Estado']]);
    rng(box, 'Tensão no gate', 0, 10, 0.1, 5, x => fmt(x, 1) + ' V', x => { const k = clamp((x - 3) / 4, 0, 1); set(k * 900); r.vgs.textContent = fmt(x, 1) + ' V'; r.i.textContent = fmt(k * 2, 2) + ' A'; r.st.innerHTML = k === 0 ? '<span class="chip">desligado</span>' : k < 1 ? '<span class="chip warn">parcial: esquenta</span>' : '<span class="chip ok">totalmente ligado</span>'; }); } },
  reg: { t: 'Regulador 7805', f(box) {
    const r = ro(box, [['vo', 'Saída'], ['pd', 'Calor gerado'], ['st', 'Situação']]); let vi = 12, io = 0.5;
    const up = () => { const vo = vi >= 7 ? 5 : Math.max(0, vi - 2); const pd = Math.max(0, (vi - vo) * io); r.vo.textContent = fmt(vo, 2) + ' V'; r.pd.textContent = fmt(pd, 2) + ' W'; r.st.innerHTML = vi < 7 ? '<span class="chip warn">entrada baixa: saída cai</span>' : pd > 1.5 ? '<span class="chip bad">precisa de dissipador</span>' : '<span class="chip ok">ok</span>'; };
    rng(box, 'Tensão de entrada', 0, 25, 0.5, vi, x => fmt(x, 1) + ' V', x => { vi = x; up(); });
    rng(box, 'Corrente da carga', 0, 1.5, 0.05, io, x => fmt(x, 2) + ' A', x => { io = x; up(); }); } },
  t555: { t: '555 em modo astável', f(box) {
    const d = dv(box, `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px"><span id="l555">${ledDot(false, '#FF3B30', 22)}</span><span class="note" id="n555"></span></div>`);
    const r = ro(box, [['f', 'Frequência'], ['duty', 'Ciclo ativo'], ['th', 'Tempo aceso'], ['tl', 'Tempo apagado']]);
    let R1 = 10, R2 = 47, C = 10, tid = null, on = false;
    const up = () => { const c = C * 1e-6, r1 = R1 * 1e3, r2 = R2 * 1e3; const th = 0.693 * (r1 + r2) * c, tl = 0.693 * r2 * c, f = 1 / (th + tl);
      r.f.textContent = eng(f, 'Hz'); r.duty.textContent = fmt(th / (th + tl) * 100, 1) + '%'; r.th.textContent = eng(th, 's'); r.tl.textContent = eng(tl, 's');
      d.querySelector('#n555').textContent = f > 25 ? 'Rápido demais para o olho: parece aceso direto.' : 'LED ligado na saída (pino 3).';
      clearTimeout(tid); const tick = () => { on = !on; d.querySelector('#l555').innerHTML = ledDot(f > 25 ? true : on, '#FF3B30', 22); tid = later(f > 25 ? 500 : (on ? th : tl) * 1000, tick); }; tick(); };
    rng(box, 'R1', 1, 100, 1, R1, x => x + ' kΩ', x => { R1 = x; up(); });
    rng(box, 'R2', 1, 220, 1, R2, x => x + ' kΩ', x => { R2 = x; up(); });
    selectCtl(box, 'C', [[1, '1 µF'], [4.7, '4,7 µF'], [10, '10 µF'], [47, '47 µF'], [100, '100 µF']], 10, x => { C = +x; up(); }); } },
  hc595: { t: 'Escolha os bits', f(box) {
    const bits = [1, 0, 1, 0, 0, 1, 1, 0]; const d = dv(box); const r = ro(box, [['bin', 'Binário'], ['dec', 'Decimal'], ['hex', 'Hexa']]);
    const up = () => { const n = bits.reduce((s, b, i) => s + (b << (7 - i)), 0);
      d.innerHTML = `<div style="display:flex;gap:6px;padding:16px;flex-wrap:wrap;justify-content:center">${bits.map((b, i) => `<button class="btn" data-b="${i}" style="flex-direction:column;gap:4px;padding:6px 8px">${ledDot(b, '#FF3B30', 9)}<span class="mono" style="font-size:11px">Q${7 - i}</span></button>`).join('')}</div>`;
      d.querySelectorAll('[data-b]').forEach(bt => bt.addEventListener('click', () => { bits[+bt.dataset.b] ^= 1; up(); }));
      r.bin.textContent = 'B' + bits.join(''); r.dec.textContent = n; r.hex.textContent = hex2(n); };
    up(); } },
  c4017: { t: 'Sequencial com CD4017', f(box) {
    const d = dv(box); let q = 0, auto = true; const draw = () => { d.innerHTML = `<div style="display:flex;gap:6px;padding:20px;flex-wrap:wrap;justify-content:center">${Array.from({ length: 10 }, (_, i) => `<span style="display:flex;flex-direction:column;align-items:center;gap:4px">${ledDot(i === q, '#34C759', 10)}<small class="mono">Q${i}</small></span>`).join('')}</div>`; };
    const r = row(box); button(r, 'Pulso no clock', () => { q = (q + 1) % 10; draw(); }); button(r, 'Reset', () => { q = 0; draw(); });
    const t = button(r, 'Parar automático', () => { auto = !auto; t.textContent = auto ? 'Parar automático' : 'Clock automático'; });
    every(350, () => { if (auto) { q = (q + 1) % 10; draw(); } }); draw(); } },
  seg7: { t: 'Escolha o caractere', f(box) {
    const MAP = { 0: 0x3F, 1: 0x06, 2: 0x5B, 3: 0x4F, 4: 0x66, 5: 0x6D, 6: 0x7D, 7: 0x07, 8: 0x7F, 9: 0x6F, A: 0x77, b: 0x7C, C: 0x39, d: 0x5E, E: 0x79, F: 0x71, H: 0x76, L: 0x38, P: 0x73, U: 0x3E };
    const v = dv(box); const r = ro(box, [['seg', 'Segmentos acesos'], ['hex', 'Byte (gfedcba)']]); const b = el('div', 'seg7b'); box.appendChild(b); let dp = false, cur = '8';
    const up = () => { const m = MAP[cur]; const on = [0, 1, 2, 3, 4, 5, 6].map(i => (m >> i) & 1).concat([dp ? 1 : 0]); v.innerHTML = artSVG(CMAP.seg7, { on }); r.seg.textContent = 'abcdefg'.split('').filter((_, i) => on[i]).join(' ') + (dp ? ' + DP' : ''); r.hex.textContent = hex2(m | (dp ? 0x80 : 0)); b.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.k === cur || (x.dataset.k === 'dp' && dp))); };
    Object.keys(MAP).forEach(k => { const x = el('button', '', k); x.dataset.k = k; x.type = 'button'; x.addEventListener('click', () => { cur = k; up(); }); b.appendChild(x); });
    const x = el('button', '', '.'); x.dataset.k = 'dp'; x.type = 'button'; x.title = 'Ponto decimal'; x.addEventListener('click', () => { dp = !dp; up(); }); b.appendChild(x); up(); } },
  lcd: { t: 'Escreva no LCD', f(box) {
    const v = dv(box); let l1 = 'Voltaica Lab', l2 = 'Temp: 24.5 C', bl = true;
    const up = () => { v.innerHTML = artSVG(CMAP.lcd16, { l1, l2 }); if (!bl) { const s = v.querySelector('svg rect:nth-of-type(3)'); if (s) s.setAttribute('fill', '#1C2A4A'); } };
    const g = el('div', 'row2'); box.appendChild(g);
    [['Linha 1', () => l1, x => { l1 = x; }], ['Linha 2', () => l2, x => { l2 = x; }]].forEach(([lab, get, set]) => { const w = el('label', 'fld', `${lab}<input maxlength="16" value="${esc(get())}" id="lcd${++UID}">`); w.querySelector('input').addEventListener('input', e => { set(e.target.value); up(); }); g.appendChild(w); });
    const rr = row(box); const b = button(rr, 'Desligar luz de fundo', () => { bl = !bl; b.textContent = bl ? 'Desligar luz de fundo' : 'Ligar luz de fundo'; up(); });
    up(); } },
  oled: { t: 'Desenhe na tela OLED', f(box) {
    const v = dv(box, '<canvas width="128" height="64" class="lcdpx" style="width:100%;max-width:384px;background:#000;border-radius:6px;margin:12px"></canvas>');
    const cv = v.querySelector('canvas'), ctx = cv.getContext('2d'); let txt = 'Olá!', sz = 2, gr = true;
    const up = () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 128, 64); ctx.fillStyle = '#9FD7FF'; ctx.font = `${sz * 8}px monospace`; ctx.textBaseline = 'top'; ctx.fillText(txt, 2, 2);
      if (gr) { ctx.strokeStyle = '#9FD7FF'; ctx.beginPath(); for (let x = 0; x < 128; x++) { const y = 50 + Math.sin(x / 8) * 8; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
      const id = ctx.getImageData(0, 0, 128, 64); for (let i = 0; i < id.data.length; i += 4) { const on = id.data[i + 2] > 90; id.data[i] = on ? 159 : 0; id.data[i + 1] = on ? 215 : 0; id.data[i + 2] = on ? 255 : 0; id.data[i + 3] = 255; } ctx.putImageData(id, 0, 0); };
    const w = el('label', 'fld', `Texto<input maxlength="20" value="${txt}" id="ol${++UID}">`); w.querySelector('input').addEventListener('input', e => { txt = e.target.value; up(); }); box.appendChild(w);
    selectCtl(box, 'Tamanho (setTextSize)', [[1, '1 (8 px)'], [2, '2 (16 px)'], [3, '3 (24 px)']], 2, x => { sz = +x; up(); });
    const b = button(row(box), 'Esconder gráfico', () => { gr = !gr; b.textContent = gr ? 'Esconder gráfico' : 'Mostrar gráfico'; up(); }); } },
  matrix: { t: 'Desenhe na matriz 8×8', f(box) {
    const P = { 'Coração': ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000'], 'Sorriso': ['00111100', '01000010', '10100101', '10000001', '10100101', '10011001', '01000010', '00111100'], 'Seta': ['00011000', '00111100', '01111110', '11111111', '00011000', '00011000', '00011000', '00011000'], 'Limpar': Array(8).fill('00000000') };
    let g = P['Coração'].map(r => r.split('').map(Number)); const d = dv(box, '<div class="mx" style="margin:14px"></div>'); const mx = d.querySelector('.mx'); const out = el('div', 'code', '<pre></pre>');
    const up = () => { mx.innerHTML = g.flat().map((b, i) => `<button type="button" data-i="${i}" class="${b ? 'on' : ''}" aria-label="LED ${i}"></button>`).join(''); out.querySelector('pre').textContent = 'byte desenho[8] = {\n' + g.map(r => '  B' + r.join('')).join(',\n') + '\n};'; };
    mx.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; g[Math.floor(i / 8)][i % 8] ^= 1; up(); });
    const rr = row(box); Object.keys(P).forEach(k => button(rr, k, () => { g = P[k].map(r => r.split('').map(Number)); up(); })); box.appendChild(out); up(); } },
  bar: { t: 'Nível do bargraph', f(box) {
    const d = dv(box); rng(box, 'Nível (entrada analógica)', 0, 1023, 1, 640, x => x, x => { const n = Math.round(x / 1023 * 10); d.innerHTML = `<div style="display:flex;gap:5px;padding:24px;background:#1A1A1A;border-radius:6px;margin:16px">${Array.from({ length: 10 }, (_, i) => { const c = i < 6 ? '#2ECC71' : i < 8 ? '#F1C40F' : '#E74C3C'; return `<span style="width:16px;height:52px;border-radius:2px;background:${i < n ? c : '#2A2A2A'};box-shadow:${i < n ? '0 0 8px ' + c : 'none'}"></span>`; }).join('')}</div>`; }); } },
  dht: { t: 'Simule o ambiente', f(box) {
    const r = ro(box, [['t', 'Temperatura'], ['u', 'Umidade'], ['hi', 'Sensação térmica'], ['dp', 'Ponto de orvalho']]); let T = 26, U = 60; const d = dv(box);
    const up = () => { const a = 17.27, b = 237.7, gm = a * T / (b + T) + Math.log(U / 100), dp = b * gm / (a - gm);
      const F = T * 9 / 5 + 32; let hi = T; if (T >= 27) { const HI = -42.379 + 2.04901523 * F + 10.14333127 * U - .22475541 * F * U - .00683783 * F * F - .05481717 * U * U + .00122874 * F * F * U + .00085282 * F * U * U - .00000199 * F * F * U * U; hi = (HI - 32) * 5 / 9; }
      r.t.textContent = fmt(T, 1) + ' °C'; r.u.textContent = fmt(U, 0) + ' %'; r.hi.textContent = fmt(hi, 1) + ' °C'; r.dp.textContent = fmt(dp, 1) + ' °C';
      d.innerHTML = `<svg viewBox="0 0 200 120"><rect x="40" y="14" width="16" height="80" rx="8" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><rect x="44" y="${90 - (T + 10) / 60 * 72}" width="8" height="${(T + 10) / 60 * 72}" fill="#E74C3C"/><circle cx="48" cy="100" r="12" fill="#E74C3C"/><path d="M140 20C128 44 116 58 116 74a24 24 0 0 0 48 0c0-16-12-30-24-54z" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><clipPath id="dh${UID}"><path d="M140 20C128 44 116 58 116 74a24 24 0 0 0 48 0c0-16-12-30-24-54z"/></clipPath><rect x="110" y="${98 - U / 100 * 78}" width="60" height="${U / 100 * 78}" fill="#3FA7D6" clip-path="url(#dh${UID})"/></svg>`; };
    rng(box, 'Temperatura', -10, 50, 0.5, T, x => fmt(x, 1) + ' °C', x => { T = x; up(); });
    rng(box, 'Umidade', 5, 100, 1, U, x => x + ' %', x => { U = x; up(); }); } },
  sonar: { t: 'Aproxime o objeto', f(box) {
    const d = dv(box); const r = ro(box, [['cm', 'Distância'], ['us', 'Duração do eco'], ['calc', 'Conta']]); let D = 80, ph = 0;
    const draw = () => { const x = 40 + D / 400 * 140; let arcs = ''; const k = (ph % 1); for (let i = 0; i < 3; i++) { const p = (k + i / 3) % 1; const rx = 28 + p * (x - 40); arcs += `<path d="M${10 + rx} 40a18 30 0 0 1 0 60" stroke="var(--accent)" stroke-width="2" fill="none" opacity="${1 - p}"/>`; }
      d.innerHTML = `<svg viewBox="0 0 200 140"><rect x="8" y="46" width="26" height="48" rx="3" fill="${PCB.blue}"/><circle cx="21" cy="58" r="8" fill="#C5CCD3"/><circle cx="21" cy="82" r="8" fill="#C5CCD3"/>${arcs}<rect x="${x}" y="30" width="14" height="80" rx="2" fill="var(--fg)" opacity=".75"/><line x1="34" y1="122" x2="${x}" y2="122" stroke="var(--muted)" marker-end=""/><text x="${(34 + x) / 2}" y="134" class="ak" text-anchor="middle">${fmt(D, 0)} cm</text></svg>`; };
    rng(box, 'Distância do objeto', 2, 400, 1, D, x => x + ' cm', x => { D = x; r.cm.textContent = x + ' cm'; r.us.textContent = fmt(x * 58.3, 0) + ' µs'; r.calc.textContent = `${fmt(x * 58.3, 0)} ÷ 58`; draw(); });
    loop(dt => { ph += dt * 0.8; draw(); }); } },
  pir: { t: 'Passe na frente do sensor', f(box) {
    const d = dv(box); const r = ro(box, [['out', 'Pino OUT'], ['t', 'Desliga em']]); let left = 0, delay = 5, person = false;
    const draw = () => { d.innerHTML = `<svg viewBox="0 0 200 130"><path d="M100 18L30 120H170Z" fill="var(--accent)" opacity="${left > 0 ? .18 : .07}"/><circle cx="100" cy="18" r="12" fill="#F4F4F2" stroke="var(--line)"/>${person ? `<g transform="translate(${100 + Math.sin(performance.now() / 300) * 30} 76)"><circle r="8" cy="-18" fill="var(--fg)"/><rect x="-8" y="-8" width="16" height="30" rx="6" fill="var(--fg)"/></g>` : ''}<circle cx="182" cy="18" r="8" fill="${left > 0 ? '#FF3B30' : 'var(--surface-2)'}"/></svg>`; r.out.innerHTML = left > 0 ? '<span class="chip ok">HIGH</span>' : '<span class="chip">LOW</span>'; r.t.textContent = left > 0 ? fmt(left, 1) + ' s' : '—'; };
    const b = row(box); hold(b, 'Segure para andar na frente', () => { person = true; left = delay; }, () => { person = false; });
    rng(box, 'Tempo ligado (trimpot Tx)', 3, 20, 1, delay, x => x + ' s', x => { delay = x; });
    loop(dt => { if (person) left = delay; else left = Math.max(0, left - dt); draw(); }); } },
  gas: { t: 'Vazamento de gás', f(box) {
    const r = ro(box, [['ao', 'Saída AO'], ['do', 'Saída DO'], ['st', 'Situação']]); let ppm = 300, lim = 600; const d = dv(box);
    const up = () => { const ao = Math.round(1023 * ppm / (ppm + 2500)); const al = ao > lim; r.ao.textContent = ao; r.do.innerHTML = al ? '<span class="chip bad">LOW (alarme)</span>' : '<span class="chip">HIGH</span>'; r.st.textContent = ppm < 1000 ? 'ar normal' : ppm < 3000 ? 'gás detectado' : 'perigo: ventile'; d.innerHTML = `<div style="padding:18px;display:flex;gap:12px;align-items:center">${ledDot(al, '#FF3B30', 14)}<div style="width:200px;height:14px;border-radius:7px;background:var(--surface-2);overflow:hidden"><div style="height:100%;width:${ao / 10.23}%;background:${al ? 'var(--bad)' : 'var(--warn)'}"></div></div></div>`; };
    rng(box, 'Concentração', 0, 10000, 50, ppm, x => x + ' ppm', x => { ppm = x; up(); });
    rng(box, 'Limite do alarme (trimpot)', 100, 1000, 10, lim, x => x, x => { lim = x; up(); }); } },
  mpu: { t: 'Incline a placa', f(box) {
    const d = dv(box, `<div style="perspective:500px;padding:30px"><div class="cube" style="width:120px;height:80px;background:${PCB.blue};border-radius:6px;transform-style:preserve-3d;display:grid;place-items:center;color:#fff;font:600 12px var(--f-mono);box-shadow:0 8px 20px rgba(0,0,0,.3)">MPU6050<br>↑ Y &nbsp; X →</div></div>`);
    const cube = d.querySelector('.cube'); const r = ro(box, [['ax', 'ax'], ['ay', 'ay'], ['az', 'az']]); let p = 20, rl = -15;
    const up = () => { cube.style.transform = `rotateX(${p}deg) rotateY(${rl}deg)`; const pr = p * Math.PI / 180, rr = rl * Math.PI / 180; r.ax.textContent = fmt(Math.sin(rr), 2) + ' g'; r.ay.textContent = fmt(-Math.sin(pr) * Math.cos(rr), 2) + ' g'; r.az.textContent = fmt(Math.cos(pr) * Math.cos(rr), 2) + ' g'; };
    rng(box, 'Inclinação frente/trás (pitch)', -80, 80, 1, p, x => x + '°', x => { p = x; up(); });
    rng(box, 'Inclinação lateral (roll)', -80, 80, 1, rl, x => x + '°', x => { rl = x; up(); }); } },
  bmp: { t: 'Suba a montanha', f(box) {
    const r = ro(box, [['p', 'Pressão'], ['h', 'Altitude'], ['ref', 'Referência']]);
    rng(box, 'Altitude', 0, 3000, 10, 760, x => x + ' m', h => { const P = 1013.25 * Math.pow(1 - 2.25577e-5 * h, 5.25588); r.p.textContent = fmt(P, 1) + ' hPa'; r.h.textContent = h + ' m'; r.ref.textContent = h < 50 ? 'nível do mar (Rio, Recife)' : h < 900 ? 'São Paulo fica a ~760 m' : h < 1400 ? 'Brasília fica a ~1.170 m' : h < 2000 ? 'Campos do Jordão ~1.630 m' : 'Pico da Bandeira 2.892 m'; }); } },
  lm35: { t: 'Aqueça o sensor', f(box) {
    const r = ro(box, [['mv', 'Saída'], ['adc', 'analogRead() em 5 V'], ['c', 'Temperatura calculada']]);
    rng(box, 'Temperatura real', -20, 100, 0.5, 25, x => fmt(x, 1) + ' °C', t => { const v = Math.max(0, t) * 0.01; const adc = Math.round(v / 5 * 1023); r.mv.textContent = fmt(v * 1000, 0) + ' mV'; r.adc.textContent = adc; r.c.textContent = fmt(adc * 5 / 1023 * 100, 1) + ' °C'; }); box.appendChild(el('p', 'note', 'Abaixo de 0 °C o LM35 precisa de alimentação negativa. Com um só 5 V, a leitura para em 0. A conta perde precisão por causa dos 1024 passos do conversor.')); } },
  ds18: { t: 'Leitura de 12 bits', f(box) {
    const r = ro(box, [['c', 'Leitura'], ['raw', 'Valor bruto'], ['res', 'Resolução']]);
    rng(box, 'Temperatura da água', -10, 100, 0.01, 36.6, x => fmt(x, 2) + ' °C', t => { const raw = Math.round(t * 16); r.c.textContent = fmt(raw / 16, 4) + ' °C'; r.raw.textContent = hex2(raw & 0xFFFF, 4); r.res.textContent = '0,0625 °C'; }); } },
  ldr: { t: 'Mude a iluminação', f(box) {
    const d = dv(box); const r = ro(box, [['r', 'Resistência do LDR'], ['v', 'Tensão em A0'], ['adc', 'analogRead()'], ['led', 'Luz automática']]);
    rng(box, 'Luz no ambiente', 0, 100, 1, 60, x => x + '%', p => { const R = Math.pow(10, 6 - p / 100 * 3.8); const v = 5 * 10000 / (R + 10000); const adc = Math.round(v / 5 * 1023); const dark = adc < 300;
      r.r.textContent = eng(R, 'Ω'); r.v.textContent = fmt(v, 2) + ' V'; r.adc.textContent = adc; r.led.innerHTML = dark ? '<span class="chip ok">acesa</span>' : '<span class="chip">apagada</span>';
      d.innerHTML = `<svg viewBox="0 0 200 120"><circle cx="40" cy="36" r="${10 + p / 6}" fill="#FFC83A" opacity="${.15 + p / 120}"/><circle cx="40" cy="36" r="10" fill="#FFC83A" opacity="${p / 100}"/><g transform="translate(-30 -10) scale(.8)">${ART.ldr()}</g>${lamp(dark ? 1 : 0, 160, 60)}</svg>`; }); } },
  solo: { t: 'Regue a planta', f(box) {
    const r = ro(box, [['ao', 'Saída AO'], ['st', 'Solo']]); const d = dv(box);
    rng(box, 'Umidade do solo', 0, 100, 1, 30, x => x + '%', m => { const ao = Math.round(1023 - m * 7.2); r.ao.textContent = ao; r.st.innerHTML = m < 25 ? '<span class="chip bad">seco: regar</span>' : m < 70 ? '<span class="chip ok">úmido</span>' : '<span class="chip blue">encharcado</span>'; d.innerHTML = `<div style="padding:16px;width:100%;max-width:260px"><div style="height:60px;border-radius:0 0 30px 30px;background:linear-gradient(180deg,#8D6E63 0%,#5D4037 100%);position:relative;overflow:hidden"><div style="position:absolute;inset:auto 0 0;height:${m}%;background:#3FA7D6;opacity:.45"></div></div></div>`; }); } },
  chama: { t: 'Acenda o isqueiro', f(box) {
    const r = ro(box, [['ao', 'Saída AO'], ['do', 'Saída DO']]); const d = dv(box); let on = false, dist = 30;
    const up = () => { const k = on ? clamp(1 - dist / 100, 0, 1) : 0; const ao = Math.round(1023 - k * 900); r.ao.textContent = ao; r.do.innerHTML = ao < 500 ? '<span class="chip bad">LOW: fogo!</span>' : '<span class="chip">HIGH</span>'; const s = on ? 1.6 - dist / 90 : 0.5; d.innerHTML = `<svg viewBox="0 0 200 120"><g transform="translate(150 70)"><rect x="-12" y="-30" width="24" height="60" rx="4" fill="${PCB.blue}"/><rect x="-5" y="-40" width="10" height="16" rx="5" fill="#141414"/></g><g transform="translate(${40 + dist * 0.9} 100) scale(${s})" opacity="${on ? 1 : .25}"><path d="M0 0C-18 0-22-22-8-38C-6-26 0-26 0-40C10-30 22-18 16-4C12 0 6 0 0 0Z" fill="#FF7A1A"/><path d="M0 0C-8 0-10-10-3-18C-2-12 2-12 2-20C8-14 10-6 6-2Z" fill="#FFD23F"/><rect x="-6" y="0" width="12" height="20" rx="2" fill="var(--muted)"/></g></svg>`; };
    const b = button(row(box), 'Acender chama', () => { on = !on; b.textContent = on ? 'Apagar chama' : 'Acender chama'; up(); });
    rng(box, 'Distância até o sensor', 5, 100, 1, dist, x => x + ' cm', x => { dist = x; up(); }); } },
  som: { t: 'Bata palma', f(box) {
    const d = dv(box, '<canvas width="400" height="140" style="width:100%;height:auto"></canvas>'); const cv = d.querySelector('canvas'), ctx = cv.getContext('2d'); const r = ro(box, [['do', 'Saída DO'], ['n', 'Palmas detectadas']]);
    const buf = new Array(200).fill(0); let amp = 0, lim = 0.6, n = 0, trig = 0;
    hold(row(box), 'Bater palma', () => { amp = 1; }, () => {});
    rng(box, 'Sensibilidade (limite)', 0.2, 0.95, 0.01, lim, x => fmt(x * 100, 0) + '%', x => { lim = x; });
    loop(dt => { const s = (Math.random() - .5) * 0.12 + Math.sin(performance.now() / 20) * amp * (Math.random() * .4 + .6); amp *= Math.pow(0.02, dt); buf.push(s); buf.shift(); if (Math.abs(s) > lim && trig <= 0) { n++; trig = 0.3; } trig -= dt;
      const st = getComputedStyle(document.documentElement); ctx.clearRect(0, 0, 400, 140); ctx.strokeStyle = st.getPropertyValue('--accent'); ctx.lineWidth = 2; ctx.beginPath(); buf.forEach((v, i) => { const y = 70 - v * 60; i ? ctx.lineTo(i * 2, y) : ctx.moveTo(0, y); }); ctx.stroke(); ctx.strokeStyle = st.getPropertyValue('--bad'); ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(0, 70 - lim * 60); ctx.lineTo(400, 70 - lim * 60); ctx.stroke(); ctx.setLineDash([]);
      r.do.innerHTML = trig > 0 ? '<span class="chip ok">HIGH</span>' : '<span class="chip">LOW</span>'; r.n.textContent = n; }); } },
  hall: { t: 'Aproxime o ímã', f(box) {
    const r = ro(box, [['b', 'Campo'], ['out', 'Saída']]); const d = dv(box);
    rng(box, 'Distância do ímã', 0, 10, 0.1, 4, x => fmt(x, 1) + ' cm', x => { const B = 120 / (1 + Math.pow(x, 2.6)); const on = B > 9; r.b.textContent = fmt(B, 1) + ' mT'; r.out.innerHTML = on ? '<span class="chip ok">LOW: ímã detectado</span>' : '<span class="chip">HIGH</span>'; d.innerHTML = `<svg viewBox="0 0 200 90"><rect x="20" y="30" width="40" height="30" rx="3" fill="${PCB.black}"/><rect x="54" y="38" width="8" height="14" fill="#111"/><g transform="translate(${70 + x * 11} 30)"><rect width="22" height="30" fill="#D32F2F"/><rect x="22" width="22" height="30" fill="#1E5FB4"/></g><circle cx="30" cy="22" r="6" fill="${on ? '#FF3B30' : 'var(--surface-2)'}"/></svg>`; }); } },
  reed: { t: 'Abra e feche a porta', f(box) {
    const d = dv(box); const r = ro(box, [['c', 'Contato'], ['al', 'Alarme']]); let open = 0;
    rng(box, 'Abertura da porta', 0, 100, 1, 0, x => x + '%', x => { open = x; const closed = x < 12; r.c.innerHTML = closed ? '<span class="chip ok">fechado</span>' : '<span class="chip warn">aberto</span>'; r.al.textContent = closed ? 'armado, sem disparo' : 'DISPARADO'; d.innerHTML = `<svg viewBox="0 0 200 120"><rect x="30" y="10" width="10" height="100" fill="var(--wall)"/><g transform="rotate(${-x * 0.8} 40 10)"><rect x="40" y="10" width="100" height="10" rx="2" fill="var(--accent)"/><rect x="128" y="20" width="14" height="10" fill="#D32F2F"/></g><rect x="128" y="34" width="14" height="10" fill="var(--fg)" opacity=".7"/>${lamp(closed ? 0 : 1, 170, 80, '#FF3B30')}</svg>`; }); } },
  touch: { t: 'Toque no sensor', f(box) {
    const r = ro(box, [['sig', 'Pino SIG'], ['lamp', 'Lâmpada (modo alternado)']]); let lampOn = false;
    const up = p => { r.sig.innerHTML = p ? '<span class="chip ok">HIGH</span>' : '<span class="chip">LOW</span>'; r.lamp.innerHTML = lampOn ? '<span class="chip ok">acesa</span>' : '<span class="chip">apagada</span>'; };
    hold(row(box), 'Tocar', () => { lampOn = !lampOn; up(true); }, () => up(false)); up(false); } },
  acs: { t: 'Passe corrente', f(box) {
    const r = ro(box, [['v', 'Saída OUT'], ['adc', 'analogRead()'], ['i', 'Corrente calculada']]);
    rng(box, 'Corrente na carga', -5, 5, 0.05, 1.2, x => fmt(x, 2) + ' A', I => { const v = 2.5 + 0.185 * I; const adc = Math.round(v / 5 * 1023); r.v.textContent = fmt(v, 3) + ' V'; r.adc.textContent = adc; r.i.textContent = fmt((adc * 5 / 1023 - 2.5) / 0.185, 2) + ' A'; }); } },
  hx711: { t: 'Ponha peso na balança', f(box) {
    const d = dv(box); const r = ro(box, [['raw', 'Valor bruto (24 bits)'], ['g', 'Peso exibido']]); let w = 250, tara = 0;
    const up = () => { const raw = 84210 + Math.round(w * 415.3); r.raw.textContent = raw; r.g.textContent = fmt(Math.max(0, w - tara), 0) + ' g'; d.innerHTML = `<div style="padding:16px;display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:${40 + Math.min(w, 5000) / 60}px;height:${16 + Math.min(w, 5000) / 120}px;background:var(--accent);border-radius:4px"></div><div style="width:180px;height:10px;background:var(--muted);border-radius:3px"></div><div class="mono" style="font-size:26px;font-weight:700;background:#B9C9A7;color:#1a1a1a;padding:2px 12px;border-radius:4px">${fmt(Math.max(0, w - tara), 0)} g</div></div>`; };
    rng(box, 'Peso sobre a célula', 0, 5000, 5, w, x => x + ' g', x => { w = x; up(); });
    button(row(box), 'Tara (zerar)', () => { tara = w; up(); }); } },
  irobs: { t: 'Aproxime a mão', f(box) {
    const r = ro(box, [['out', 'Saída OUT'], ['led', 'LED do módulo']]); let dist = 20, lim = 12;
    const up = () => { const det = dist <= lim; r.out.innerHTML = det ? '<span class="chip ok">LOW: obstáculo</span>' : '<span class="chip">HIGH</span>'; r.led.innerHTML = ledDot(det, '#34C759', 9); };
    rng(box, 'Distância do objeto', 1, 40, 1, dist, x => x + ' cm', x => { dist = x; up(); });
    rng(box, 'Alcance (trimpot)', 2, 30, 1, lim, x => x + ' cm', x => { lim = x; up(); }); } },
  cor: { t: 'Mostre uma cor ao sensor', f(box) {
    const d = dv(box); const r = ro(box, [['r', 'Filtro R'], ['g', 'Filtro G'], ['b', 'Filtro B'], ['n', 'Cor detectada']]);
    const NM = [['vermelho', [220, 40, 40]], ['verde', [40, 170, 70]], ['azul', [40, 80, 210]], ['amarelo', [230, 210, 40]], ['laranja', [240, 130, 30]], ['roxo', [130, 50, 170]], ['branco', [240, 240, 240]], ['preto', [20, 20, 20]], ['rosa', [240, 120, 180]], ['ciano', [40, 200, 210]]];
    const w = el('label', 'fld', `Cor do objeto<input type="color" value="#E8452C" id="cor${++UID}" style="height:40px;padding:2px">`); box.appendChild(w);
    const up = v => { const c = [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)); const f = c.map(x => Math.round(2000 + x * 60)); r.r.textContent = f[0] + ' Hz'; r.g.textContent = f[1] + ' Hz'; r.b.textContent = f[2] + ' Hz'; let best = NM[0], bd = 1e9; NM.forEach(n => { const dd = n[1].reduce((s, x, i) => s + (x - c[i]) ** 2, 0); if (dd < bd) { bd = dd; best = n; } }); r.n.textContent = best[0]; d.innerHTML = `<div style="width:90px;height:90px;border-radius:50%;background:${v};margin:16px;border:3px solid var(--line)"></div>`; };
    w.querySelector('input').addEventListener('input', e => up(e.target.value)); up('#e8452c'); } },
  pulso: { t: 'Batimentos no dedo', f(box) {
    const d = dv(box, '<canvas width="400" height="130" style="width:100%;height:auto"></canvas>'); const cv = d.querySelector('canvas'), ctx = cv.getContext('2d'); const r = ro(box, [['bpm', 'Frequência'], ['spo', 'SpO₂']]); let bpm = 72, t = 0; const buf = new Array(200).fill(0);
    rng(box, 'Frequência cardíaca', 40, 180, 1, bpm, x => x + ' bpm', x => { bpm = x; r.bpm.textContent = x + ' bpm'; });
    rng(box, 'Oxigenação', 85, 100, 1, 98, x => x + '%', x => { r.spo.textContent = x + '%'; });
    loop(dt => { t += dt * bpm / 60; const ph = t % 1; const v = Math.exp(-Math.pow((ph - .12) / .03, 2)) - .25 * Math.exp(-Math.pow((ph - .2) / .04, 2)) + .3 * Math.exp(-Math.pow((ph - .45) / .08, 2)); buf.push(v); buf.shift();
      ctx.clearRect(0, 0, 400, 130); ctx.strokeStyle = '#E53935'; ctx.lineWidth = 2.2; ctx.beginPath(); buf.forEach((y, i) => { const yy = 95 - y * 70; i ? ctx.lineTo(i * 2, yy) : ctx.moveTo(0, yy); }); ctx.stroke(); }); } },
  servo: { t: 'Mova o servo', f(box) {
    const v = dv(box); const r = ro(box, [['a', 'Ângulo'], ['us', 'Largura do pulso'], ['code', 'Comando']]);
    rng(box, 'Ângulo', 0, 180, 1, 90, x => x + '°', a => { v.innerHTML = artSVG(CMAP.servo, { angle: a - 90 }); r.a.textContent = a + '°'; r.us.textContent = Math.round(1000 + a / 180 * 1000) + ' µs'; r.code.textContent = `s.write(${a})`; }); } },
  motor: { t: 'Velocidade por PWM', f(box) {
    const set = rotor(box); const r = ro(box, [['duty', 'Ciclo ativo'], ['v', 'Tensão média'], ['rpm', 'Rotação aprox.']]); let pwm = 150, dir = 1;
    const up = () => { const k = pwm / 255; set(dir * k * 1400); r.duty.textContent = fmt(k * 100, 0) + '%'; r.v.textContent = fmt(k * 5, 2) + ' V'; r.rpm.textContent = fmt(k < .15 ? 0 : k * 9000, 0) + ' RPM'; };
    rng(box, 'analogWrite()', 0, 255, 1, pwm, x => x, x => { pwm = x; up(); });
    button(row(box), 'Inverter sentido', () => { dir = -dir; up(); }); } },
  stepper: { t: 'Dê passos', f(box) {
    const d = dv(box); const r = ro(box, [['st', 'Passos'], ['ang', 'Ângulo'], ['coil', 'Bobina ativa']]); let steps = 0, target = 0, dir = 1;
    const coils = ['IN1', 'IN2', 'IN3', 'IN4'];
    const draw = () => { const ang = steps / 2048 * 360; const c = ((steps % 4) + 4) % 4;
      d.innerHTML = `<svg viewBox="0 0 200 140"><circle cx="80" cy="70" r="50" fill="var(--surface)" stroke="var(--line)" stroke-width="3"/>${[0, 1, 2, 3].map(i => `<rect x="${74}" y="${14}" width="12" height="16" rx="2" transform="rotate(${i * 90} 80 70)" fill="${i === c ? 'var(--accent)' : 'var(--surface-2)'}" stroke="var(--line)"/>`).join('')}<g transform="rotate(${ang} 80 70)"><path d="M80 70V30" stroke="var(--fg)" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="70" r="9" fill="var(--fg)"/></g>${coils.map((n, i) => `<text x="150" y="${40 + i * 20}" class="ak" font-size="9" style="${i === c ? 'fill:var(--accent)' : ''}">${n} ${i === c ? '●' : '○'}</text>`).join('')}</svg>`;
      r.st.textContent = steps; r.ang.textContent = fmt(((ang % 360) + 360) % 360, 1) + '°'; r.coil.textContent = coils[c]; };
    const b = row(box); button(b, '+1 passo', () => { target += dir; }); button(b, '+ 1/8 de volta', () => { target += dir * 256; }); button(b, '+ 1 volta', () => { target += dir * 2048; }); const dd = button(b, 'Sentido: horário', () => { dir = -dir; dd.textContent = 'Sentido: ' + (dir > 0 ? 'horário' : 'anti-horário'); });
    loop(dt => { if (steps !== target) { const n = Math.min(Math.abs(target - steps), Math.max(1, Math.round(dt * 900))); steps += Math.sign(target - steps) * n; draw(); } }); draw(); } },
  relay: { t: 'Ligue a lâmpada de 127 V', f(box) {
    const d = dv(box); const r = ro(box, [['s', 'Pino S'], ['c', 'Contato C–NO']]); let on = false;
    const up = () => { d.innerHTML = `<svg viewBox="0 0 200 140"><g transform="translate(-30 0) scale(.85)">${ART.relay({ on })}</g>${lamp(on ? 1 : 0, 165, 70)}</svg>`; r.s.innerHTML = on ? '<span class="chip ok">HIGH</span>' : '<span class="chip">LOW</span>'; r.c.textContent = on ? 'fechado' : 'aberto'; };
    button(row(box), 'Alternar relé', () => { on = !on; tone(on ? 120 : 90, 25, 'square', 0.08); up(); }); up(); } },
  buzzerA: { t: 'Segure para apitar', f(box) {
    let t = null; hold(row(box), 'Bip (2,5 kHz)', () => { t = tone(2500, 0, 'square', 0.04); }, () => { if (t) t.stop(); t = null; }); box.appendChild(el('p', 'note', 'O som toca pelo seu alto-falante. Ajuste o volume antes.')); } },
  buzzerP: { t: 'Toque notas', f(box) {
    let f = 440; const N = [['Dó', 262], ['Ré', 294], ['Mi', 330], ['Fá', 349], ['Sol', 392], ['Lá', 440], ['Si', 494], ['Dó', 523]];
    const b = row(box); N.forEach(([n, hz]) => button(b, n, () => tone(hz, 280, 'square', 0.04)));
    rng(box, 'Frequência livre', 100, 4000, 10, f, x => x + ' Hz', x => { f = x; });
    button(row(box), 'Tocar frequência', () => tone(f, 400, 'square', 0.04));
    box.appendChild(el('p', 'note', 'No Arduino: tone(8, frequência, duração). O som toca pelo seu alto-falante.')); } },
  l298: { t: 'Comande o motor A', f(box) {
    const set = rotor(box); const r = ro(box, [['in', 'IN1 / IN2'], ['st', 'Motor']]); let in1 = 1, in2 = 0, en = 200;
    const up = () => { const k = en / 255; const st = in1 === in2 ? (in1 ? 'freio' : 'parado') : in1 ? 'para frente' : 'para trás'; set(in1 === in2 ? 0 : (in1 ? 1 : -1) * k * 1200); r.in.textContent = `${in1} / ${in2}`; r.st.textContent = st; b1.textContent = 'IN1: ' + (in1 ? 'HIGH' : 'LOW'); b2.textContent = 'IN2: ' + (in2 ? 'HIGH' : 'LOW'); };
    const rw = row(box); const b1 = button(rw, '', () => { in1 ^= 1; up(); }); const b2 = button(rw, '', () => { in2 ^= 1; up(); });
    rng(box, 'ENA (PWM)', 0, 255, 1, en, x => x, x => { en = x; up(); }); } },
  ws2812: { t: 'Programe a fita', f(box) {
    const d = dv(box); let mode = 'arco', col = '#00AAFF', t = 0; const N = 12;
    selectCtl(box, 'Efeito', [['arco', 'Arco-íris'], ['corre', 'Luz correndo'], ['solida', 'Cor sólida'], ['respira', 'Respiração']], mode, x => { mode = x; });
    const w = el('label', 'fld', `Cor<input type="color" value="${col}" id="ws${++UID}" style="height:40px;padding:2px">`); w.querySelector('input').addEventListener('input', e => { col = e.target.value; }); box.appendChild(w);
    loop(dt => { t += dt; const cs = []; for (let i = 0; i < N; i++) { let c; if (mode === 'arco') c = `hsl(${(t * 80 + i * 30) % 360} 100% 55%)`; else if (mode === 'corre') c = (Math.floor(t * 10) % N) === i ? col : '#222'; else if (mode === 'solida') c = col; else { const a = (Math.sin(t * 2.5) + 1) / 2; c = col + Math.round(40 + a * 215).toString(16).padStart(2, '0'); } cs.push(c); }
      d.innerHTML = `<div style="display:flex;gap:6px;padding:20px 12px;background:#F2F2F2;border-radius:6px;margin:16px;flex-wrap:wrap;justify-content:center">${cs.map(c => `<span style="width:18px;height:18px;border-radius:3px;background:${c};box-shadow:0 0 10px ${c}"></span>`).join('')}</div>`; }); } },
  botao: { t: 'Aperte o botão (INPUT_PULLUP)', f(box) {
    const v = dv(box); const r = ro(box, [['read', 'digitalRead()'], ['led', 'LED 13'], ['n', 'Toques']]); let n = 0;
    const up = p => { v.innerHTML = artSVG(CMAP.botao, { down: p }); r.read.textContent = p ? '0 (LOW)' : '1 (HIGH)'; r.led.innerHTML = ledDot(p, '#FFCC00', 9); r.n.textContent = n; };
    hold(row(box), 'Segure aqui', () => { n++; up(true); }, () => up(false)); up(false);
    box.appendChild(el('p', 'note', 'Com o pull-up interno, o pino fica em HIGH solto e vai para LOW quando o botão liga ao GND. Por isso a lógica parece invertida.')); } },
  gangorra: { t: 'Liga e desliga', f(box) {
    const v = dv(box); let on = false; const up = () => { v.innerHTML = `<svg viewBox="0 0 200 150"><g transform="translate(-40 0)">${ART.rocker({ on })}</g>${lamp(on ? 1 : 0, 160, 70)}</svg>`; };
    button(row(box), 'Virar a chave', () => { on = !on; up(); }); up(); } },
  keypad: { t: 'Digite a senha 1234 e #', f(box) {
    const d = dv(box, '<div class="keypad-d" style="margin:14px"></div>'); const r = ro(box, [['buf', 'Digitado'], ['st', 'Fechadura']]); let buf = '', st = 'trancada';
    const k = d.querySelector('.keypad-d'); '123A456B789C*0#D'.split('').forEach(ch => { const b = el('button', '', ch); b.type = 'button'; b.addEventListener('click', () => { tone(1200, 40, 'square', .03); if (ch === '#') { st = buf === '1234' ? 'ABERTA' : 'senha errada'; buf = ''; } else if (ch === '*') { buf = ''; st = 'trancada'; } else buf = (buf + ch).slice(-8); r.buf.textContent = buf || '—'; r.st.innerHTML = st === 'ABERTA' ? '<span class="chip ok">ABERTA</span>' : st === 'senha errada' ? '<span class="chip bad">senha errada</span>' : '<span class="chip">trancada</span>'; }); k.appendChild(b); });
    r.buf.textContent = '—'; r.st.innerHTML = '<span class="chip">trancada</span>'; } },
  encoder: { t: 'Gire o encoder', f(box) {
    const d = dv(box); const r = ro(box, [['c', 'Contador'], ['dir', 'Último sentido'], ['sw', 'Botão']]); let c = 0, last = '—', sw = 0;
    const up = () => { d.innerHTML = `<svg viewBox="0 0 200 130"><circle cx="100" cy="65" r="44" fill="#1E1E1E"/>${Array.from({ length: 20 }, (_, i) => `<line x1="100" y1="25" x2="100" y2="31" stroke="#666" stroke-width="2" transform="rotate(${i * 18} 100 65)"/>`).join('')}<g transform="rotate(${c * 18} 100 65)"><rect x="97" y="30" width="6" height="22" rx="3" fill="var(--accent)"/></g></svg>`; r.c.textContent = c; r.dir.textContent = last; r.sw.textContent = sw ? 'pressionado' : 'solto'; };
    const b = row(box); button(b, '⟲ anti-horário', () => { c--; last = 'anti-horário'; up(); }); button(b, 'horário ⟳', () => { c++; last = 'horário'; up(); }); hold(b, 'Apertar eixo', () => { sw = 1; up(); }, () => { sw = 0; c = 0; up(); }); up(); } },
  joystick: { t: 'Arraste a alavanca', f(box) {
    const d = dv(box, '<div class="joy" style="width:180px;height:180px;margin:14px;border-radius:50%;background:var(--surface);border:2px solid var(--line);position:relative;touch-action:none"><div class="knob" style="width:56px;height:56px;border-radius:50%;background:#2A2A2A;position:absolute;left:62px;top:62px;box-shadow:0 4px 10px rgba(0,0,0,.35);cursor:grab"></div></div>');
    const pad = d.querySelector('.joy'), kn = d.querySelector('.knob'); const r = ro(box, [['x', 'VRx'], ['y', 'VRy']]); let drag = false;
    const set = (dx, dy) => { const m = Math.hypot(dx, dy), lim = 62; if (m > lim) { dx *= lim / m; dy *= lim / m; } kn.style.left = 62 + dx + 'px'; kn.style.top = 62 + dy + 'px'; r.x.textContent = Math.round(512 + dx / lim * 511); r.y.textContent = Math.round(512 + dy / lim * 511); };
    const mv = e => { if (!drag) return; const b = pad.getBoundingClientRect(); set(e.clientX - b.left - 90, e.clientY - b.top - 90); };
    pad.addEventListener('pointerdown', e => { drag = true; pad.setPointerCapture(e.pointerId); mv(e); }); pad.addEventListener('pointermove', mv);
    const up = () => { drag = false; set(0, 0); }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); set(0, 0); } },
  ir: { t: 'Aperte o controle remoto', f(box) {
    const K = [['CH−', 'FFA25D'], ['CH', 'FF629D'], ['CH+', 'FFE21D'], ['⏮', 'FF22DD'], ['⏭', 'FF02FD'], ['⏯', 'FFC23D'], ['−', 'FFE01F'], ['+', 'FFA857'], ['EQ', 'FF906F'], ['0', 'FF6897'], ['1', 'FF30CF'], ['2', 'FF18E7'], ['3', 'FF7A85'], ['4', 'FF10EF'], ['5', 'FF38C7'], ['6', 'FF5AA5'], ['7', 'FF42BD'], ['8', 'FF4AB5'], ['9', 'FF52AD']];
    const d = dv(box, '<div class="keypad-d" style="grid-template-columns:repeat(3,1fr);max-width:200px;margin:14px"></div>'); const r = ro(box, [['k', 'Tecla'], ['c', 'Código NEC']]); const g = d.querySelector('.keypad-d');
    K.forEach(([n, c]) => { const b = el('button', '', n); b.type = 'button'; b.addEventListener('click', () => { r.k.textContent = n; r.c.textContent = '0x' + c; }); g.appendChild(b); });
    box.appendChild(el('p', 'note', 'Códigos de um controle genérico de 21 teclas. Cada controle tem os seus: leia-os com a biblioteca IRremote e o monitor serial.')); } },
  bat: { t: 'Descarregue a bateria', f(box) {
    const v = dv(box); const r = ro(box, [['v', 'Tensão'], ['st', 'Estado']]);
    rng(box, 'Carga restante', 0, 100, 1, 80, x => x + '%', p => { const f = p / 100; const V = 3.0 + 0.55 * Math.pow(f, .35) + 0.65 * Math.pow(f, 2.2); v.innerHTML = artSVG(CMAP.b18650, { lvl: f }); r.v.textContent = fmt(V, 2) + ' V'; r.st.innerHTML = p < 10 ? '<span class="chip bad">recarregue já</span>' : p < 25 ? '<span class="chip warn">baixa</span>' : '<span class="chip ok">ok</span>'; }); } },
  buck: { t: 'Ajuste o step-down', f(box) {
    const r = ro(box, [['vo', 'Saída'], ['iin', 'Corrente na entrada'], ['p', 'Calor (perdas)']]); let vi = 12, set = 5, io = 1;
    const up = () => { const vo = Math.min(set, Math.max(0, vi - 1.5)); const pout = vo * io, pin = pout / 0.88; r.vo.textContent = fmt(vo, 2) + ' V'; r.iin.textContent = fmt(vi ? pin / vi : 0, 2) + ' A'; r.p.textContent = fmt(pin - pout, 2) + ' W'; };
    rng(box, 'Entrada', 4.5, 40, 0.5, vi, x => fmt(x, 1) + ' V', x => { vi = x; up(); });
    rng(box, 'Trimpot (saída desejada)', 1.25, 30, 0.05, set, x => fmt(x, 2) + ' V', x => { set = x; up(); });
    rng(box, 'Corrente da carga', 0, 3, 0.05, io, x => fmt(x, 2) + ' A', x => { io = x; up(); });
    box.appendChild(el('p', 'note', 'Com 12 V → 5 V a 1 A, um 7805 viraria 7 W em calor. O step-down perde menos de 1 W.')); } }
};

/* ---------- realce de código ---------- */
function hl(code) {
  const re = /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*")|(#include\s*<[^>]*>|#include)|\b(void|int|float|long|bool|byte|const|for|if|else|while|return|true|false|char|unsigned|HIGH|LOW|OUTPUT|INPUT|INPUT_PULLUP|MSBFIRST|LED_BUILTIN)\b|\b(\d+(?:\.\d+)?|0x[0-9A-Fa-f]+)\b|\b([a-zA-Z_]\w*)(?=\()/g;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] ? 'cm' : m[2] ? 'st' : m[3] ? 'kw' : m[4] ? 'kw' : m[5] ? 'nu' : 'fn';
    out += `<span class="${cls}">${esc(m[0])}</span>`; last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}

/* ---------- biblioteca ---------- */
let cat = 'todas', q = '', onlyDemo = false;
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[^\x00-\x7f]/g, '');
const match = c => (!onlyDemo || c.demo) && (!q || norm([c.n, c.t, c.d, CC[c.c].n, (c.s || []).map(x => x.join(' ')).join(' ')].join(' ')).includes(norm(q)));
function renderCats() {
  const count = id => COMPS.filter(c => (id === 'todas' || c.c === id) && match(c)).length;
  const all = [{ id: 'todas', n: 'Todas', c: 'var(--muted)' }, ...CCATS];
  $('#catList').innerHTML = all.map(c => `<button class="cat-btn${cat === c.id ? ' on' : ''}" data-cat="${c.id}" style="--cc:${c.c}"><i></i>${c.n}<span class="n">${count(c.id)}</span></button>`).join('');
  $('#catChips').innerHTML = all.map(c => `<button class="${cat === c.id ? 'on' : ''}" data-cat="${c.id}">${c.n} · ${count(c.id)}</button>`).join('');
}
function card(c) {
  return `<button class="card" data-comp="${c.id}" style="--cc:${CC[c.c].c}"><div class="art">${artSVG(c)}</div><div class="meta"><b>${esc(c.n)}</b><small>${esc(c.t)}</small><div class="tags">${c.demo ? '<span class="chip ok">interativo</span>' : ''}${c.code ? '<span class="chip blue">código</span>' : ''}</div></div></button>`;
}
function renderLib() {
  renderCats();
  const cats = cat === 'todas' ? CCATS : CCATS.filter(c => c.id === cat);
  let h = '', total = 0;
  cats.forEach(k => {
    const its = COMPS.filter(c => c.c === k.id && match(c)); if (!its.length) return; total += its.length;
    h += `<section class="cat-sec" style="--cc:${k.c}"><h3><i></i>${k.n}</h3><p>${k.d}</p><div class="cgrid">${its.map(card).join('')}</div></section>`;
  });
  $('#libBody').innerHTML = h || '<p class="muted">Nada encontrado. Tente outro termo, como "temperatura" ou "motor".</p>';
  $('#libCount').textContent = `${total} ${total === 1 ? 'componente' : 'componentes'}`;
}
function setCat(c) { cat = c; renderLib(); }
$('#catList').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) { setCat(b.dataset.cat); window.scrollTo({ top: 0, behavior: 'smooth' }); } });
$('#catChips').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) setCat(b.dataset.cat); });
$('#libQ').addEventListener('input', e => { q = e.target.value; renderLib(); });
$('#onlyDemo').addEventListener('change', e => { onlyDemo = e.target.checked; renderLib(); });
$('#libBody').addEventListener('click', e => { const b = e.target.closest('[data-comp]'); if (b) openComp(b.dataset.comp); });

/* ---------- modal ---------- */
let lastFocus = null;
const BENCH = { led: 'led', rgb: 'rgb', resistor: 'resistor', botao: 'button', gangorra: 'switch', pot: 'pot', ldr: 'ldr', solo: 'solo', lm35: 'lm35', dht22: 'dht22', hcsr04: 'hcsr04', pir: 'pir', joystick: 'joystick', buzzerA: 'buzzer', buzzerP: 'buzzer', servo: 'servo', rele: 'relay', motordc: 'motor', lcd16: 'lcd', oled: 'oled', seg7: 'seg7', uno: 'uno', nano: 'nano', esp32: 'esp32', pico: 'pico' };
function openComp(id) {
  const c = CMAP[id]; if (!c) return;
  stopAll(); lastFocus = document.activeElement;
  const k = CC[c.c];
  const rel = COMPS.filter(x => x.c === c.c && x.id !== c.id).slice(0, 4);
  const P = $('#mPanel');
  P.innerHTML = `<button class="m-close" id="mClose" aria-label="Fechar"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <div class="m-left">
    <div class="m-art">${artSVG(c)}</div>
    <div class="m-title"><h2 id="mTitle">${esc(c.n)}</h2><div class="tags"><span class="chip" style="background:${k.c}22;color:${k.c}">${k.n}</span><span class="chip">${esc(c.t)}</span></div></div>
    ${BENCH[c.id] && window.benchHas && window.benchHas(BENCH[c.id]) ? `<button class="btn pri" id="toBench" style="align-self:flex-start">${['uno', 'nano', 'esp32', 'pico'].includes(BENCH[c.id]) ? 'Programar esta placa na bancada' : 'Montar na bancada'}</button>` : ''}
    <p class="m-desc">${esc(c.d)}</p>
    ${c.tip ? `<div class="tip"><b>Dica</b><span>${esc(c.tip)}</span></div>` : ''}
    ${c.s ? `<div class="m-sec"><h4>Especificações</h4><table class="spec">${c.s.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table></div>` : ''}
    ${c.p ? `<div class="m-sec"><h4>Pinagem</h4><div class="pins">${c.p.map(([a, b]) => `<div class="pin"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div></div>` : ''}
  </div>
  <div class="m-right">
    ${c.demo && DEMOS[c.demo] ? `<div class="demo"><div class="demo-h"><h4>${DEMOS[c.demo].t}</h4><span class="chip ok">interativo</span></div><div class="ctls" id="demoBox"></div></div>` : ''}
    ${c.code ? `<div class="m-sec"><h4>Exemplo para Arduino</h4><div class="code"><button class="btn" id="copyCode">Copiar</button><pre>${hl(c.code)}</pre></div></div>` : ''}
    ${!c.demo && !c.code ? `<div class="demo"><h4>Como testar</h4><p class="pp-desc">${testTip(c)}</p></div>` : ''}
    ${rel.length ? `<div class="m-sec"><h4>Na mesma categoria</h4><div class="cgrid" style="grid-template-columns:repeat(2,minmax(0,1fr))">${rel.map(card).join('')}</div></div>` : ''}
  </div>`;
  $('#modal').hidden = false; document.body.style.overflow = 'hidden';
  if (c.demo && DEMOS[c.demo]) { try { DEMOS[c.demo].f($('#demoBox'), c); } catch (err) { $('#demoBox').textContent = 'Não foi possível carregar a demonstração.'; console.error(err); } }
  const cb = $('#copyCode'); if (cb) cb.addEventListener('click', () => copyText(c.code, cb));
  const tb = $('#toBench'); if (tb) tb.addEventListener('click', () => { closeComp(); window.benchAdd(BENCH[c.id]); });
  $('#mClose').addEventListener('click', closeComp);
  P.querySelectorAll('[data-comp]').forEach(b => b.addEventListener('click', () => { openComp(b.dataset.comp); $('#modal').scrollTop = 0; }));
  $('#mClose').focus();
}
function testTip(c) {
  return { placas: 'Ligue pela USB, abra a IDE do Arduino, escolha a placa e a porta em Ferramentas e carregue o exemplo Blink (Arquivo > Exemplos > Basics).', comunic: 'Procure a biblioteca do módulo no Gerenciador de Bibliotecas da IDE do Arduino. Quase todas trazem um exemplo pronto para testar a ligação.', energia: 'Meça a tensão com o multímetro na escala de tensão contínua antes de ligar qualquer circuito.', bancada: 'Comece montando um LED com resistor de 220 Ω na protoboard, alimentado pelos 5 V do Arduino.' }[c.c] || 'Monte o componente na protoboard, alimente com a tensão indicada e meça com o multímetro para conferir o comportamento.';
}
function closeComp() { stopAll(); $('#modal').hidden = true; document.body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeComp(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeComp(); });
document.addEventListener('viewchange', () => { if (!$('#modal').hidden) closeComp(); });

renderLib();
const sc = $('#statComp'); if (sc) sc.textContent = `${COMPS.length} componentes em ${CCATS.length} categorias · ${COMPS.filter(c => c.demo).length} interativos`;
})();
