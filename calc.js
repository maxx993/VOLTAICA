/* Voltaica Lab — calculadoras */
(function () {
'use strict';
const E24 = [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];
const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
function nearest(R, series, up) {
  if (!(R > 0)) return NaN;
  const dec = Math.pow(10, Math.floor(Math.log10(R)));
  const cands = []; [-1, 0, 1].forEach(k => series.forEach(s => cands.push(s * dec * Math.pow(10, k))));
  if (up) return cands.filter(c => c >= R * 0.999).sort((a, b) => a - b)[0];
  return cands.sort((a, b) => Math.abs(a - R) - Math.abs(b - R))[0];
}
const N = id => parseNum($('#' + id).value);
const f = (id, label, val, unit, ph) => `<label class="fld">${label}${unit ? ` <span class="mono" style="font-size:11px">(${unit})</span>` : ''}<input id="${id}" value="${val}" placeholder="${ph || ''}" inputmode="decimal" autocomplete="off"></label>`;
const s = (id, label, opts, val) => `<label class="fld">${label}<select id="${id}">${opts.map(o => `<option value="${o[0]}"${String(o[0]) === String(val) ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></label>`;
const res = (id, small) => `<div class="res"><small>${small}</small><b id="${id}">—</b><span id="${id}s"></span></div>`;
const NAMES = ['Preto', 'Marrom', 'Vermelho', 'Laranja', 'Amarelo', 'Verde', 'Azul', 'Violeta', 'Cinza', 'Branco'];

const CALCS = [
 { id: 'ohm', t: 'Lei de Ohm', tag: 'V = R × I', p: 'Preencha dois campos e deixe o terceiro vazio. Aceita prefixos: 4k7 vira 4,7 k, 20m vira 0,02.',
   h: `<div class="grid3">${f('o-v', 'Tensão', '5', 'V')}${f('o-i', 'Corrente', '', 'A', 'vazio')}${f('o-r', 'Resistência', '220', 'Ω')}</div>${res('o-out', 'Resultado')}`,
   run() { const V = N('o-v'), I = N('o-i'), R = N('o-r'); const ok = [V, I, R].filter(x => isFinite(x)).length; let t = '—', sub = 'Deixe exatamente um campo vazio.';
     if (ok === 2) { if (!isFinite(I)) { const i = V / R; t = 'I = ' + eng(i, 'A'); sub = `P = V × I = ${eng(V * i, 'W')}`; } else if (!isFinite(R)) { const r = V / I; t = 'R = ' + eng(r, 'Ω'); sub = `P = ${eng(V * I, 'W')}`; } else { const v = R * I; t = 'V = ' + eng(v, 'V'); sub = `P = ${eng(v * I, 'W')}`; } }
     $('#o-out').textContent = t; $('#o-outs').textContent = sub; } },
 { id: 'cores', t: 'Código de cores', tag: '4 faixas', p: 'Escolha as cores para descobrir o valor, ou digite um valor para ver as cores.',
   h: `<div id="c-art"></div><div class="bandsel">${s('c-1', '1ª', NAMES.slice(1).map((n, i) => [i + 1, n]), 4)}${s('c-2', '2ª', NAMES.map((n, i) => [i, n]), 7)}${s('c-3', 'Mult.', [...NAMES.map((n, i) => [i, n]), [10, 'Dourado'], [11, 'Prata']], 2)}${s('c-4', 'Tol.', [[1, 'Marrom 1%'], [2, 'Vermelho 2%'], [10, 'Dourado 5%'], [11, 'Prata 10%']], 10)}</div>${res('c-out', 'Valor')}${f('c-rev', 'Ou digite um valor', '', 'Ω', 'ex.: 4k7, 330, 1M')}`,
   run(e) {
     if (e && e.target.id === 'c-rev') { const R = parseNum(e.target.value); if (R >= 1) { const ex = Math.floor(Math.log10(R)) - 1; let d = Math.round(R / Math.pow(10, ex)); let m = ex; if (d >= 100) { d = Math.round(d / 10); m++; } if (m >= -2 && m <= 9) { $('#c-1').value = Math.floor(d / 10); $('#c-2').value = d % 10; $('#c-3').value = m === -1 ? 10 : m === -2 ? 11 : m; } } }
     const b = ['c-1', 'c-2', 'c-3', 'c-4'].map(id => +$('#' + id).value);
     $('#c-art').innerHTML = `<svg viewBox="0 30 200 90">${ART.resistor({ bands: b })}</svg>`;
     const mult = b[2] === 10 ? .1 : b[2] === 11 ? .01 : Math.pow(10, b[2]); const R = (b[0] * 10 + b[1]) * mult; const tol = { 1: 1, 2: 2, 10: 5, 11: 10 }[b[3]];
     $('#c-out').textContent = eng(R, 'Ω') + ' ±' + tol + '%'; $('#c-outs').textContent = `${NAMES[b[0]]}, ${NAMES[b[1]]}, ${b[2] > 9 ? (b[2] === 10 ? 'Dourado' : 'Prata') : NAMES[b[2]]}`; } },
 { id: 'ledr', t: 'Resistor para LED', tag: 'R = (Vf − VLED) ÷ I', p: 'Calcula o resistor em série e já sugere o valor comercial mais próximo acima.',
   h: `<div class="row2">${f('l-vs', 'Tensão da fonte', '5', 'V')}${s('l-c', 'LED', [['2.0', 'Vermelho · 2,0 V'], ['2.1', 'Verde/Amarelo · 2,1 V'], ['3.2', 'Azul/Branco · 3,2 V'], ['1.3', 'Infravermelho · 1,3 V']], '2.0')}</div><div class="row2">${f('l-i', 'Corrente', '20', 'mA')}${f('l-n', 'LEDs em série', '1', '')}</div>${res('l-out', 'Resistor comercial (E12)')}`,
   run() { const vs = N('l-vs'), vf = +$('#l-c').value * (N('l-n') || 1), i = N('l-i') / 1000; const R = (vs - vf) / i;
     if (!(R > 0)) { $('#l-out').textContent = 'Fonte baixa'; $('#l-outs').textContent = `Os LEDs somam ${fmt(vf, 1)} V. A fonte precisa ser maior.`; return; }
     const Rc = nearest(R, E12, true), P = Math.pow((vs - vf) / Rc, 2) * Rc; const w = P < .125 ? '1/8 W' : P < .2 ? '1/4 W' : P < .4 ? '1/2 W' : P < .8 ? '1 W' : '2 W ou mais';
     $('#l-out').textContent = eng(Rc, 'Ω'); $('#l-outs').textContent = `Exato: ${eng(R, 'Ω')} · corrente real ${fmt((vs - vf) / Rc * 1000, 1)} mA · use ${w} (${fmt(P * 1000, 0)} mW)`; } },
 { id: 'div', t: 'Divisor de tensão', tag: 'Vout = Vin × R2 ÷ (R1 + R2)', p: 'Útil para ler 12 V num pino de 5 V ou baixar 5 V para 3,3 V em sinais.',
   h: `<svg viewBox="0 0 200 70"><path d="M10 35H40M80 35H100M140 35H190M100 35V60" stroke="var(--fg)" stroke-width="2.5" fill="none"/><rect x="40" y="27" width="40" height="16" rx="2" fill="var(--paper)" stroke="var(--fg)" stroke-width="2.5"/><rect x="140" y="27" width="40" height="16" rx="2" fill="var(--paper)" stroke="var(--fg)" stroke-width="2.5" transform="rotate(0)"/><circle cx="100" cy="35" r="4" fill="var(--accent)"/><text x="10" y="25" class="ak" font-size="9">Vin</text><text x="60" y="20" class="ak" font-size="9" text-anchor="middle">R1</text><text x="160" y="20" class="ak" font-size="9" text-anchor="middle">R2 → GND</text><text x="106" y="64" class="ak" font-size="9">Vout</text></svg><div class="grid3">${f('d-vi', 'Vin', '12', 'V')}${f('d-r1', 'R1', '10k', 'Ω')}${f('d-r2', 'R2', '6k8', 'Ω')}</div>${res('d-out', 'Tensão de saída')}${f('d-tg', 'Quero esta saída (calcula R2)', '', 'V', 'ex.: 5')}`,
   run() { const vi = N('d-vi'), r1 = N('d-r1'), r2 = N('d-r2'), tg = N('d-tg'); const vo = vi * r2 / (r1 + r2);
     $('#d-out').textContent = eng(vo, 'V'); let sub = `Corrente no divisor: ${eng(vi / (r1 + r2), 'A')}`;
     if (tg > 0 && tg < vi) { const R2 = r1 * tg / (vi - tg); sub += ` · Para ${fmt(tg, 2)} V use R2 ≈ ${eng(R2, 'Ω')} (comercial ${eng(nearest(R2, E24), 'Ω')})`; }
     $('#d-outs').textContent = sub; } },
 { id: 'kwh', t: 'Consumo na conta de luz', tag: 'kWh = W × h ÷ 1000', p: 'Descubra quanto um aparelho pesa no fim do mês.',
   h: `<div class="row2">${f('k-w', 'Potência', '5500', 'W')}${f('k-h', 'Horas por dia', '0,5', 'h')}</div><div class="row2">${f('k-d', 'Dias no mês', '30', '')}${f('k-t', 'Tarifa', '0,85', 'R$/kWh')}</div>${res('k-out', 'Custo por mês')}`,
   run() { const kwh = N('k-w') * N('k-h') * N('k-d') / 1000, c = kwh * N('k-t'); $('#k-out').textContent = 'R$ ' + fmt(c, 2); $('#k-outs').textContent = `${fmt(kwh, 1)} kWh por mês · R$ ${fmt(c * 12, 2)} por ano`; } },
 { id: 'cabo', t: 'Bitola do cabo e queda de tensão', tag: 'NBR 5410', p: 'Para circuitos monofásicos ou bifásicos em cobre com isolação PVC, embutidos. A queda máxima recomendada nos circuitos terminais é de 4%.',
   h: `<div class="row2">${f('b-p', 'Potência do circuito', '5500', 'W')}${s('b-v', 'Tensão', [[127, '127 V'], [220, '220 V']], 220)}</div><div class="row2">${f('b-l', 'Distância até o quadro', '18', 'm')}${s('b-s', 'Seção do cabo', [[1.5, '1,5 mm²'], [2.5, '2,5 mm²'], [4, '4 mm²'], [6, '6 mm²'], [10, '10 mm²'], [16, '16 mm²']], 6)}</div>${res('b-out', 'Queda de tensão')}`,
   run() { const P = N('b-p'), V = +$('#b-v').value, L = N('b-l'), S = +$('#b-s').value; const I = P / V; const dv = 2 * 0.0172 * L * I / S, pc = dv / V * 100;
     const IZ = { 1.5: 17.5, 2.5: 24, 4: 32, 6: 41, 10: 57, 16: 76 }; const okI = IZ[S] >= I;
     let best = [1.5, 2.5, 4, 6, 10, 16].find(x => IZ[x] >= I && (2 * 0.0172 * L * I / x) / V * 100 <= 4);
     $('#b-out').innerHTML = `${fmt(pc, 2)}% <span class="chip ${pc <= 4 && okI ? 'ok' : 'bad'}" style="vertical-align:middle">${pc <= 4 && okI ? 'dentro do limite' : 'insuficiente'}</span>`;
     $('#b-outs').textContent = `Corrente ${fmt(I, 1)} A · cabo aguenta ${IZ[S]} A · perde ${fmt(dv, 2)} V · menor cabo que atende: ${best ? fmt(best, 1) + ' mm²' : 'acima de 16 mm²'}`; } },
 { id: 'rc', t: 'Constante de tempo RC', tag: 'τ = R × C', p: 'Em 1τ o capacitor chega a 63% da tensão; em 5τ, praticamente 100%.',
   h: `<div class="grid3">${f('r-r', 'R', '10k', 'Ω')}${f('r-c', 'C', '100u', 'F')}${f('r-t', 'Tempo', '1', 's')}</div>${res('r-out', 'Constante τ')}`,
   run() { const R = N('r-r'), C = N('r-c'), t = N('r-t'), tau = R * C; $('#r-out').textContent = eng(tau, 's'); $('#r-outs').textContent = `Carga completa ≈ ${eng(5 * tau, 's')} · depois de ${eng(t, 's')}: ${fmt((1 - Math.exp(-t / tau)) * 100, 1)}% carregado`; } },
 { id: 'c555', t: '555 astável', tag: 'f = 1,44 ÷ ((R1 + 2·R2)·C)', p: 'Frequência e ciclo ativo do pisca-pisca com 555.',
   h: `<div class="grid3">${f('t-r1', 'R1', '1k', 'Ω')}${f('t-r2', 'R2', '68k', 'Ω')}${f('t-c', 'C', '10u', 'F')}</div>${res('t-out', 'Frequência')}`,
   run() { const r1 = N('t-r1'), r2 = N('t-r2'), c = N('t-c'); const th = .693 * (r1 + r2) * c, tl = .693 * r2 * c, fr = 1 / (th + tl); $('#t-out').textContent = eng(fr, 'Hz'); $('#t-outs').textContent = `Período ${eng(th + tl, 's')} · alto ${eng(th, 's')} · baixo ${eng(tl, 's')} · ciclo ativo ${fmt(th / (th + tl) * 100, 1)}%`; } },
 { id: 'btu', t: 'Ar-condicionado', tag: 'BTU/h', p: 'Estimativa rápida: 600 BTU por m², mais 600 por pessoa além da primeira e por aparelho que esquenta.',
   h: `<div class="row2">${f('a-m', 'Área do cômodo', '14', 'm²')}${f('a-p', 'Pessoas', '2', '')}</div><div class="row2">${f('a-e', 'Aparelhos (TV, PC)', '1', '')}${s('a-s', 'Sol da tarde', [[0, 'Não'], [1, 'Sim']], 0)}</div>${res('a-out', 'Capacidade sugerida')}`,
   run() { const m = N('a-m'), p = N('a-p'), e = N('a-e'), sol = +$('#a-s').value; const btu = m * (sol ? 800 : 600) + Math.max(0, p - 1) * 600 + e * 600; const std = [7000, 9000, 12000, 18000, 24000, 30000, 36000].find(x => x >= btu) || 36000;
     $('#a-out').textContent = fmt(std, 0) + ' BTU/h'; $('#a-outs').textContent = `Cálculo: ${fmt(btu, 0)} BTU/h · consumo elétrico aproximado ${fmt(std / 10.5 / 1000, 2)} kW · circuito exclusivo 220 V`; } },
 { id: 'bat', t: 'Autonomia de bateria', tag: 'h = mAh ÷ mA', p: 'Quanto tempo o projeto funciona. Considera 80% de aproveitamento.',
   h: `<div class="row2">${f('y-c', 'Capacidade', '2600', 'mAh')}${f('y-i', 'Consumo médio', '45', 'mA')}</div>${f('y-n', 'Baterias em paralelo', '1', '')}${res('y-out', 'Autonomia estimada')}`,
   run() { const h = N('y-c') * (N('y-n') || 1) * 0.8 / N('y-i'); $('#y-out').textContent = h >= 48 ? fmt(h / 24, 1) + ' dias' : fmt(h, 1) + ' horas'; $('#y-outs').textContent = `${fmt(h, 1)} h no total. Modo sleep no microcontrolador pode multiplicar esse tempo.`; } }
];

const grid = $('#calcGrid');
grid.innerHTML = CALCS.map(c => `<div class="calc" id="calc-${c.id}"><h3>${c.t} <span class="chip">${c.tag}</span></h3><p>${c.p}</p>${c.h}</div>`).join('');
CALCS.forEach(c => { const card = $('#calc-' + c.id); const go = e => { try { c.run(e); } catch (err) { console.error(err); } }; card.addEventListener('input', go); card.addEventListener('change', go); go(); });
})();
