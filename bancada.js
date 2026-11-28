/* Voltaica Lab — bancada: monte circuitos e programe em C++ (Arduino) */
(function () {
'use strict';

/* =================== PLACAS =================== */
function boardDef(id) {
  const B = {
    uno: { n: 'Arduino Uno', short: 'Uno', logic: 5, adc: 1023, color: '#00878F', led: 13, h: 190, baud: 9600,
      top: ['GND~1', 'D13', 'D12', 'D11', 'D10', 'D9', 'D8', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'D1', 'D0'],
      bottom: ['3V3', '5V', 'GND~2', 'GND~3', 'VIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
      pwm: [3, 5, 6, 9, 10, 11], analog: [14, 15, 16, 17, 18, 19], i2c: ['A4', 'A5'],
      consts: { A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, LED_BUILTIN: 13, SDA: 18, SCL: 19 },
      key(n) { return n <= 13 ? 'D' + n : n <= 19 ? 'A' + (n - 14) : null; } },
    nano: { n: 'Arduino Nano', short: 'Nano', logic: 5, adc: 1023, color: '#1D4F9E', led: 13, h: 120, baud: 9600,
      top: ['D13', 'D12', 'D11', 'D10', 'D9', 'D8', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'GND~1', 'D1', 'D0'],
      bottom: ['3V3', '5V', 'GND~2', 'VIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7'],
      pwm: [3, 5, 6, 9, 10, 11], analog: [14, 15, 16, 17, 18, 19, 20, 21], i2c: ['A4', 'A5'], inputOnly: [20, 21],
      consts: { A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, A6: 20, A7: 21, LED_BUILTIN: 13, SDA: 18, SCL: 19 },
      key(n) { return n <= 13 ? 'D' + n : n <= 21 ? 'A' + (n - 14) : null; } },
    esp32: { n: 'ESP32 DevKit', short: 'ESP32', logic: 3.3, adc: 4095, color: '#1C1E22', led: 2, h: 160, baud: 115200,
      top: ['3V3', 'GND~1', 'D15', 'D2', 'D4', 'D16', 'D17', 'D5', 'D18', 'D19', 'D21', 'D3', 'D1', 'D22', 'D23'],
      bottom: ['VIN', 'GND~2', 'D13', 'D12', 'D14', 'D27', 'D26', 'D25', 'D33', 'D32', 'D35', 'D34', 'D39', 'D36'],
      pwm: 'all', analog: [32, 33, 34, 35, 36, 39, 25, 26, 27, 14, 12, 13, 15, 2, 4], i2c: ['D21', 'D22'], inputOnly: [34, 35, 36, 39],
      consts: { A0: 36, A3: 39, A4: 32, A5: 33, A6: 34, A7: 35, A10: 4, A11: 0, A12: 2, A13: 15, A14: 13, A15: 12, A16: 14, A17: 27, A18: 25, A19: 26, LED_BUILTIN: 2, SDA: 21, SCL: 22 },
      key(n) { return 'D' + n; } },
    pico: { n: 'Raspberry Pi Pico', short: 'Pico', logic: 3.3, adc: 1023, color: '#1E7A3D', led: 25, h: 130, baud: 115200,
      top: ['GP0', 'GP1', 'GND~1', 'GP2', 'GP3', 'GP4', 'GP5', 'GND~2', 'GP6', 'GP7', 'GP8', 'GP9', 'GND~3', 'GP10', 'GP11', 'GP12', 'GP13', 'GND~4', 'GP14', 'GP15'],
      bottom: ['VBUS', 'VSYS', 'GND~5', '3V3', 'GP28', 'GND~6', 'GP27', 'GP26', 'GP22', 'GND~7', 'GP21', 'GP20', 'GP19', 'GP18', 'GND~8', 'GP17', 'GP16'],
      pwm: 'all', analog: [26, 27, 28], i2c: ['GP4', 'GP5'],
      consts: { A0: 26, A1: 27, A2: 28, LED_BUILTIN: 25, SDA: 4, SCL: 5 },
      key(n) { return n === 25 ? 'LED' : 'GP' + n; } }
  };
  const b = B[id] || B.uno;
  b.id = id in B ? id : 'uno';
  const cols = Math.max(b.top.length, b.bottom.length);
  b.w = 40 + (cols - 1) * 20 + 20;
  b.pins = [];
  const kind = k => /^GND/.test(k) ? 'gnd' : /^(5V|VIN|VBUS|VSYS)$/.test(k) ? 'v5' : k === '3V3' ? 'v33' : 'io';
  b.top.forEach((k, i) => b.pins.push({ n: k, l: k.split('~')[0], x: 30 + i * 20, y: 14, kind: kind(k), dir: 'up' }));
  b.bottom.forEach((k, i) => b.pins.push({ n: k, l: k.split('~')[0], x: 30 + i * 20, y: b.h - 14, kind: kind(k), dir: 'down' }));
  b.num = {}; // chave -> número
  b.pins.forEach(p => { if (p.kind !== 'io') return; for (let n = 0; n < 40; n++) if (b.key(n) === p.n) b.num[p.n] = n; });
  return b;
}
const BOARD_IDS = ['uno', 'nano', 'esp32', 'pico'];

/* =================== PEÇAS =================== */
const RES_COL = ['#111', '#7B4A21', '#D32F2F', '#F57C00', '#FBC02D', '#2E7D32', '#1565C0', '#7B1FA2', '#8E8E8E', '#F5F5F5'];
const leg = (x1, y1, x2, y2, w = 2.6) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#AEB5BD" stroke-width="${w}" stroke-linecap="round"/>`;
const pcb = (w, h, c = '#1D4F9E', y = 0) => `<rect x="0" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}"/><rect x="2" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="4" fill="none" stroke="#ffffff22"/>`;
const lbl = (x, y, t, a = 'middle', s = 7) => `<text x="${x}" y="${y}" class="bb-pl" text-anchor="${a}" font-size="${s}">${t}</text>`;
const wtx = (x, y, t, s = 7, a = 'middle') => `<text x="${x}" y="${y}" fill="#ffffffd0" font-size="${s}" font-family="JetBrains Mono,monospace" font-weight="600" text-anchor="${a}">${t}</text>`;
const hdr = (pins, h) => pins.map(([n, x]) => `<rect x="${x - 3.5}" y="${h - 9}" width="7" height="7" fill="#111"/>`).join('');
const LED_COLORS = { '#FF3B30': 'Vermelho', '#FFCC00': 'Amarelo', '#34C759': 'Verde', '#2F80FF': 'Azul', '#F5F7FF': 'Branco' };
const RES_VALUES = [100, 220, 330, 470, 1000, 2200, 4700, 10000, 47000, 100000];
function bands(R) { const e = Math.floor(Math.log10(R)) - 1; const d = Math.round(R / Math.pow(10, e)); return [Math.floor(d / 10), d % 10, e]; }

const PT = {
  led: { n: 'LED', cat: 'Saídas', w: 30, h: 70, props: { color: '#FF3B30' },
    pins: [['A', 10, 70, 'Ânodo (+), perna longa'], ['K', 20, 70, 'Cátodo (−)']],
    draw(p, s) { const c = p.props.color, b = s.b || 0; return `${b ? `<circle cx="15" cy="22" r="${22 + b * 10}" fill="${c}" opacity="${0.18 + b * 0.32}"/>` : ''}${leg(10, 40, 10, 70)}${leg(20, 40, 20, 64)}<path d="M3 41V18a12 12 0 0 1 24 0v23z" fill="${c}" opacity="${0.42 + b * 0.58}" stroke="#00000030"/><rect x="1" y="38" width="28" height="5" rx="1.5" fill="${c}" opacity=".9"/><path d="M8 18a7 7 0 0 1 5-7" stroke="#ffffff90" stroke-width="2.5" fill="none" stroke-linecap="round"/>${s.burn ? '<circle cx="27" cy="6" r="7" fill="var(--bad)"/><text x="27" y="9.5" fill="#fff" font-size="10" text-anchor="middle" font-weight="700">!</text>' : ''}`; } },
  rgb: { n: 'LED RGB', cat: 'Saídas', w: 44, h: 72, props: {},
    pins: [['R', 7, 72, 'Vermelho'], ['K', 17, 72, 'Cátodo comum (−)'], ['G', 27, 72, 'Verde'], ['B', 37, 72, 'Azul']],
    draw(p, s) { const c = s.rgb || [0, 0, 0]; const any = Math.max(...c); const col = `rgb(${c.map(v => Math.round(v * 255)).join(',')})`; return `${any ? `<circle cx="22" cy="22" r="${24 + any * 10}" fill="${col}" opacity="${any * .45}"/>` : ''}${leg(7, 42, 7, 72)}${leg(17, 42, 17, 72)}${leg(27, 42, 27, 72)}${leg(37, 42, 37, 72)}<path d="M8 43V20a14 14 0 0 1 28 0v23z" fill="#F2F2F2" opacity=".9" stroke="#00000030"/><path d="M8 43V20a14 14 0 0 1 28 0v23z" fill="${col}" opacity="${any * .9}"/><rect x="5" y="40" width="34" height="5" rx="1.5" fill="#E6E6E6"/>`; } },
  resistor: { n: 'Resistor', cat: 'Passivos', w: 90, h: 20, props: { r: 220 },
    pins: [['1', 0, 10, 'Terminal'], ['2', 90, 10, 'Terminal']],
    draw(p) { const b = bands(p.props.r); const C = i => RES_COL[i] || '#111'; return `${leg(0, 10, 90, 10)}<rect x="22" y="2" width="46" height="16" rx="6" fill="#E6CB9B"/><rect x="29" y="2" width="4" height="16" fill="${C(b[0])}"/><rect x="37" y="2" width="4" height="16" fill="${C(b[1])}"/><rect x="45" y="2" width="4" height="16" fill="${C(b[2])}"/><rect x="58" y="2" width="4" height="16" fill="#C9A227"/>${lbl(45, -3, eng(p.props.r, 'Ω'), 'middle', 8)}`; } },
  button: { n: 'Botão', cat: 'Entradas', w: 44, h: 44, props: {}, interactive: true,
    pins: [['1', 0, 22, 'Terminal'], ['2', 44, 22, 'Terminal']],
    draw(p, s) { const d = s.pressed; return `<rect x="4" y="4" width="36" height="36" rx="4" fill="#1F1F1F"/><rect x="7" y="7" width="30" height="30" rx="3" fill="#BFC6CD"/><circle cx="22" cy="22" r="${d ? 9 : 10}" fill="${d ? 'var(--accent)' : '#2E2E2E'}"/>${leg(0, 22, 4, 22)}${leg(40, 22, 44, 22)}`; } },
  switch: { n: 'Chave liga/desliga', cat: 'Entradas', w: 56, h: 30, props: { on: false }, interactive: true,
    pins: [['1', 0, 15, 'Terminal'], ['2', 56, 15, 'Terminal']],
    draw(p) { const on = p.props.on; return `<rect x="6" y="5" width="44" height="20" rx="3" fill="#1F1F1F"/><rect x="${on ? 28 : 10}" y="8" width="18" height="14" rx="2" fill="${on ? 'var(--ok)' : '#8D959E'}"/>${leg(0, 15, 6, 15)}${leg(50, 15, 56, 15)}${lbl(28, 36, on ? 'ligada' : 'desligada')}`; } },
  pot: { n: 'Potenciômetro', cat: 'Entradas', w: 50, h: 64, props: { pos: 0.5 },
    pins: [['1', 10, 64, 'Extremidade (GND)'], ['W', 25, 64, 'Cursor (sinal)'], ['3', 40, 64, 'Extremidade (VCC)']],
    draw(p) { const a = -135 + p.props.pos * 270; return `<rect x="2" y="4" width="46" height="42" rx="4" fill="#2059A8"/><g class="bb-knob" data-knob="${p.id}"><title>Arraste para cima ou para a direita para aumentar (ou use a rodinha do mouse)</title><circle cx="25" cy="25" r="19" fill="transparent"/><circle cx="25" cy="25" r="17" fill="#9AA3AD"/><circle cx="25" cy="25" r="11" fill="#C9D0D7"/><g transform="rotate(${a} 25 25)"><rect x="23" y="10" width="4" height="15" rx="2" fill="#4A525B"/></g></g>${lbl(25, -4, Math.round(p.props.pos * 100) + '%', 'middle', 8)}${leg(10, 46, 10, 64)}${leg(25, 46, 25, 64)}${leg(40, 46, 40, 64)}`; } },
  ldr: { n: 'Módulo LDR (luz)', cat: 'Sensores', w: 60, h: 52, props: { light: 60 },
    pins: [['VCC', 14, 52, '5 V ou 3,3 V'], ['GND', 30, 52, 'Terra'], ['AO', 46, 52, 'Saída analógica (escuro = alto)']],
    draw(p, s) { return `${pcb(60, 44, '#1D4F9E')}<circle cx="30" cy="18" r="10" fill="#E7D1A6"/><path d="M23 14h14M23 18h14M23 22h14" stroke="#C0392B" stroke-width="2"/>${wtx(30, 38, 'LDR')}${hdr([[0, 14], [0, 30], [0, 46]], 44)}${leg(14, 44, 14, 52)}${leg(30, 44, 30, 52)}${leg(46, 44, 46, 52)}${pw(s)}`; } },
  solo: { n: 'Umidade do solo', cat: 'Sensores', w: 60, h: 52, props: { moist: 30 },
    pins: [['VCC', 14, 52, 'Alimentação'], ['GND', 30, 52, 'Terra'], ['AO', 46, 52, 'Saída analógica (seco = alto)']],
    draw(p, s) { return `${pcb(60, 44, '#B02A2E')}<path d="M14 8v24M30 8v24" stroke="#D4AF37" stroke-width="5"/><path d="M40 10h14v14h-14z" fill="#1F5FB5"/>${wtx(47, 38, 'SOLO', 6)}${leg(14, 44, 14, 52)}${leg(30, 44, 30, 52)}${leg(46, 44, 46, 52)}${pw(s)}`; } },
  lm35: { n: 'LM35 (temperatura)', cat: 'Sensores', w: 36, h: 64, props: { temp: 25 },
    pins: [['+V', 8, 64, 'Alimentação'], ['OUT', 18, 64, 'Saída: 10 mV por °C'], ['GND', 28, 64, 'Terra']],
    draw(p, s) { return `${leg(8, 34, 8, 64)}${leg(18, 34, 18, 64)}${leg(28, 34, 28, 64)}<path d="M3 36V16a15 15 0 0 1 30 0v20z" fill="#1E1E1E"/><text x="18" y="27" fill="#C8C8C8" font-size="7" text-anchor="middle" font-family="monospace">LM35</text>${pw(s, 30, 2)}`; } },
  dht22: { n: 'DHT22', cat: 'Sensores', w: 44, h: 72, props: { temp: 26, hum: 60 },
    pins: [['VCC', 10, 72, 'Alimentação'], ['DAT', 22, 72, 'Dados'], ['GND', 34, 72, 'Terra']],
    draw(p, s) { let g = ''; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) g += `<rect x="${9 + c * 10}" y="${8 + r * 10}" width="6" height="5" rx="1" fill="#0000003a"/>`; return `<rect x="2" y="2" width="40" height="50" rx="4" fill="#F2F2EE" stroke="#ccc"/>${g}<text x="22" y="50" font-size="6.5" text-anchor="middle" fill="#666" font-family="monospace">DHT22</text>${leg(10, 52, 10, 72)}${leg(22, 52, 22, 72)}${leg(34, 52, 34, 72)}${pw(s, 40, 0)}`; } },
  hcsr04: { n: 'Ultrassônico HC-SR04', cat: 'Sensores', w: 110, h: 58, props: { dist: 60 },
    pins: [['VCC', 25, 58, '5 V'], ['TRIG', 45, 58, 'Dispara a medição'], ['ECHO', 65, 58, 'Pulso do eco'], ['GND', 85, 58, 'Terra']],
    draw(p, s) { return `${pcb(110, 48, '#1D4F9E')}${[28, 82].map(x => `<circle cx="${x}" cy="22" r="17" fill="#C5CCD3"/><circle cx="${x}" cy="22" r="12" fill="#2A2E33"/>`).join('')}${wtx(55, 42, 'HC-SR04', 6)}${leg(25, 48, 25, 58)}${leg(45, 48, 45, 58)}${leg(65, 48, 65, 58)}${leg(85, 48, 85, 58)}${pw(s, 104, 6)}`; } },
  pir: { n: 'Sensor PIR (presença)', cat: 'Sensores', w: 60, h: 62, props: { motion: false }, interactive: true,
    pins: [['VCC', 15, 62, '5 V'], ['OUT', 30, 62, 'HIGH com movimento'], ['GND', 45, 62, 'Terra']],
    draw(p, s) { return `${pcb(60, 52, '#1E6B47')}<circle cx="30" cy="24" r="20" fill="${p.props.motion ? '#FFF3D6' : '#F4F4F2'}"/><circle cx="30" cy="24" r="10" fill="none" stroke="#D8D8D4"/>${p.props.motion ? '<circle cx="30" cy="24" r="24" fill="none" stroke="var(--accent)" stroke-width="2"/>' : ''}${leg(15, 52, 15, 62)}${leg(30, 52, 30, 62)}${leg(45, 52, 45, 62)}${pw(s, 54, 6)}`; } },
  joystick: { n: 'Joystick', cat: 'Entradas', w: 74, h: 76, props: { x: 0.5, y: 0.5, sw: false },
    pins: [['GND', 9, 76, 'Terra'], ['5V', 23, 76, 'Alimentação'], ['VRx', 37, 76, 'Eixo X'], ['VRy', 51, 76, 'Eixo Y'], ['SW', 65, 76, 'Botão (vai ao GND)']],
    draw(p, s) { const kx = 37 + (p.props.x - .5) * 22, ky = 30 + (p.props.y - .5) * 22; return `${pcb(74, 66, '#24282D')}<rect x="17" y="10" width="40" height="40" rx="3" fill="#8D959E"/><g class="bb-knob" data-knob="${p.id}"><title>Arraste a alavanca</title><circle cx="37" cy="30" r="17" fill="#1A1A1A"/><circle cx="${kx}" cy="${ky}" r="11" fill="${p.props.sw ? 'var(--accent)' : '#3A3A3A'}"/></g>${[9, 23, 37, 51, 65].map(x => leg(x, 66, x, 76)).join('')}${pw(s, 68, 6)}`; } },
  buzzer: { n: 'Buzzer', cat: 'Saídas', w: 44, h: 56, props: {},
    pins: [['+', 16, 56, 'Positivo / sinal'], ['-', 28, 56, 'Negativo (GND)']],
    draw(p, s) { const on = s.freq > 0; return `${on ? `<path d="M46 10a20 20 0 0 1 0 22M52 4a28 28 0 0 1 0 34" stroke="var(--accent)" stroke-width="2.5" fill="none"/>` : ''}${leg(16, 36, 16, 56)}${leg(28, 36, 28, 56)}<circle cx="22" cy="20" r="19" fill="#151515"/><circle cx="22" cy="20" r="4" fill="#050505"/>${on ? lbl(22, -4, Math.round(s.freq) + ' Hz', 'middle', 8) : ''}`; } },
  servo: { n: 'Servo SG90', cat: 'Saídas', w: 96, h: 50, props: {},
    pins: [['GND', 0, 14, 'Fio marrom'], ['V+', 0, 25, 'Fio vermelho (5 V)'], ['SIG', 0, 36, 'Fio laranja (sinal)']],
    draw(p, s) { const a = s.angle == null ? 90 : s.angle; return `<path d="M0 14h12M0 25h12M0 36h12" stroke-width="3" stroke="#7B4A21"/><path d="M0 25h12" stroke-width="3" stroke="#D32F2F"/><path d="M0 36h12" stroke-width="3" stroke="#F57C00"/><rect x="12" y="8" width="80" height="36" rx="3" fill="#1E5FB4"/><rect x="6" y="18" width="92" height="9" rx="2" fill="#1E5FB4"/><circle cx="66" cy="26" r="11" fill="#2B6CC4"/><g transform="rotate(${a - 90} 66 26)"><path d="M62 26L66 -2L70 26Z" fill="#F7F7F7" stroke="#bbb"/></g><circle cx="66" cy="26" r="5" fill="#F7F7F7"/>${wtx(34, 40, 'SG90', 7)}${s.angle != null ? lbl(66, 58, a + '°', 'middle', 8) : ''}`; } },
  relay: { n: 'Módulo relé', cat: 'Saídas', w: 110, h: 58, props: {},
    pins: [['S', 15, 58, 'Sinal'], ['+', 30, 58, '5 V'], ['-', 45, 58, 'GND']],
    draw(p, s) { const on = s.on; return `${pcb(70, 48, '#1D4F9E')}<rect x="8" y="8" width="38" height="28" rx="2" fill="#1C6FD8"/>${wtx(27, 24, 'RELÉ', 6.5)}<circle cx="58" cy="14" r="4" fill="${on ? '#FF3B30' : '#5A1A16'}"/>${leg(15, 48, 15, 58)}${leg(30, 48, 30, 58)}${leg(45, 48, 45, 58)}<path d="M70 18h14M70 30h14" stroke="var(--muted)" stroke-width="2"/><circle cx="96" cy="24" r="${on ? 14 : 10}" fill="${on ? 'var(--glow)' : 'var(--surface-2)'}" stroke="var(--fg)" stroke-width="2"/>${on ? '<circle cx="96" cy="24" r="22" fill="var(--glow)" opacity=".3"/>' : ''}${lbl(96, 48, '127 V')}${pw(s, 64, 42)}`; } },
  motor: { n: 'Motor DC', cat: 'Saídas', w: 80, h: 46, props: {},
    pins: [['+', 0, 15, 'Terminal +'], ['-', 0, 31, 'Terminal −']],
    draw(p, s) { const a = (s.spin || 0); return `${leg(0, 15, 10, 15)}${leg(0, 31, 10, 31)}<rect x="10" y="6" width="50" height="34" rx="8" fill="#C3CAD1"/><rect x="58" y="15" width="10" height="16" rx="2" fill="#E1E5E9"/><g transform="rotate(${a} 72 23)"><rect x="70" y="5" width="4" height="36" rx="2" fill="var(--bad)"/></g>`; } },
  lcd: { n: 'LCD 16×2 I2C', cat: 'Displays', w: 200, h: 84, props: {},
    pins: [['GND', 20, 84, 'Terra'], ['VCC', 36, 84, '5 V'], ['SDA', 52, 84, 'Dados I2C'], ['SCL', 68, 84, 'Clock I2C']],
    draw(p, s) { const lines = s.lines || ['', '']; const bl = s.bl; return `<rect x="0" y="0" width="200" height="74" rx="4" fill="#1E6B47"/><rect x="8" y="8" width="184" height="52" rx="3" fill="#1A1A1A"/><rect x="13" y="13" width="174" height="42" fill="${bl ? '#4E7BDF' : '#22345E'}"/>${lines.map((t, i) => `<text x="17" y="${30 + i * 18}" font-family="JetBrains Mono,monospace" font-size="13.4" fill="${bl ? '#E8F0FF' : '#7F8FB8'}" xml:space="preserve">${esc(t)}</text>`).join('')}${[20, 36, 52, 68].map(x => leg(x, 74, x, 84)).join('')}${pw(s, 192, 68)}`; } },
  oled: { n: 'OLED 128×64 I2C', cat: 'Displays', w: 110, h: 84, props: {},
    pins: [['GND', 31, 84, 'Terra'], ['VCC', 47, 84, '3,3–5 V'], ['SCL', 63, 84, 'Clock I2C'], ['SDA', 79, 84, 'Dados I2C']],
    draw(p, s) { return `<rect x="0" y="0" width="110" height="74" rx="4" fill="#1F3E8C"/><rect x="5" y="5" width="100" height="56" rx="2" fill="#050505"/>${s.img ? `<image href="${s.img}" x="7" y="7" width="96" height="48" style="image-rendering:pixelated"/>` : ''}${[31, 47, 63, 79].map(x => leg(x, 74, x, 84)).join('')}${pw(s, 104, 68)}`; } },
  seg7: { n: 'Display 7 segmentos', cat: 'Displays', w: 96, h: 112, props: {},
    pins: 'a,b,c,d,e,f,g,dp,COM'.split(',').map((n, i) => [n, 8 + i * 10, 112, n === 'COM' ? 'Comum (cátodo, vai ao GND)' : 'Segmento ' + n]),
    draw(p, s) { const on = s.seg || []; const C = i => on[i] ? `rgba(255,59,48,${0.35 + on[i] * 0.65})` : '#4A1714';
      return `<rect x="18" y="0" width="60" height="96" rx="4" fill="#1A1A1A"/><g transform="translate(48 48) skewX(-7)"><rect x="-14" y="-38" width="28" height="6" rx="3" fill="${C(0)}"/><rect x="14" y="-34" width="6" height="30" rx="3" fill="${C(1)}"/><rect x="14" y="4" width="6" height="30" rx="3" fill="${C(2)}"/><rect x="-14" y="32" width="28" height="6" rx="3" fill="${C(3)}"/><rect x="-20" y="4" width="6" height="30" rx="3" fill="${C(4)}"/><rect x="-20" y="-34" width="6" height="30" rx="3" fill="${C(5)}"/><rect x="-14" y="-3" width="28" height="6" rx="3" fill="${C(6)}"/><circle cx="26" cy="36" r="3.5" fill="${C(7)}"/></g>${'a,b,c,d,e,f,g,dp,COM'.split(',').map((n, i) => leg(8 + i * 10, 96, 8 + i * 10, 112, 2) + `<text x="${8 + i * 10}" y="${n.length > 2 ? 106 : 106}" class="bb-pl" font-size="${n.length > 1 ? 5 : 6.5}" text-anchor="middle" transform="translate(0 0)"></text>`).join('')}`; } }
};
function pw(s, x = 54, y = 6) { return s.unpowered ? `<g><circle cx="${x}" cy="${y}" r="6" fill="var(--warn)"/><text x="${x}" y="${y + 3}" fill="#fff" font-size="8" text-anchor="middle" font-weight="700">!</text></g>` : ''; }
Object.values(PT).forEach(t => { t.pins = t.pins.map(([n, x, y, d]) => ({ n, x, y, d, dir: y >= t.h ? 'down' : y <= 0 ? 'up' : x <= 0 ? 'left' : 'right' })); });

/* =================== ESTADO =================== */
const KEY = 'voltaica-bancada-v1';
let S = null; // {board, parts:[{id,t,x,y,props}], wires:[{id,a:{p,n},b:{p,n},c}], code, seq}
let BD = boardDef('uno');
let sel = null, wireStart = null, wireColor = '#E53935', view = { x: -120, y: -260, w: 640, h: 560 }, drag = null, ptr = { x: 0, y: 0 };
const svg = $('#bb'), LW = $('#B-wires'), LP = $('#B-parts'), LO = $('#B-over');
const nid = () => 'p' + (S.seq++);
const part = id => S.parts.find(p => p.id === id);
let saveT; function save() { clearTimeout(saveT); saveT = setTimeout(() => store.set(KEY, S), 300); }

/* =================== SIMULAÇÃO ELÉTRICA =================== */
let RUN = null; // estado de execução
function pinState(k) { return RUN && RUN.pins[k]; }
function pinsOf(p) { return p.id === 'board' ? BD.pins : PT[p.t].pins; }
function pinAbs(p, n) { const pin = pinsOf(p).find(x => x.n === n); return pin ? { x: p.x + pin.x, y: p.y + pin.y, dir: pin.dir } : null; }
function evaluate() {
  const par = {}; const find = a => { while (par[a] !== undefined && par[a] !== a) { par[a] = par[par[a]] === undefined ? par[a] : par[par[a]]; a = par[a]; } return a; };
  const uni = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; };
  const K = (p, n) => p + ':' + n;
  S.parts.forEach(p => pinsOf(p).forEach(pin => { par[K(p.id, pin.n)] = K(p.id, pin.n); }));
  S.wires.forEach(w => { if (par[K(w.a.p, w.a.n)] !== undefined && par[K(w.b.p, w.b.n)] !== undefined) uni(K(w.a.p, w.a.n), K(w.b.p, w.b.n)); });
  const gnds = BD.pins.filter(p => p.kind === 'gnd'); gnds.forEach(g => uni(K('board', g.n), K('board', gnds[0].n)));
  S.parts.forEach(p => {
    if (p.t === 'button' && p._pressed) uni(K(p.id, '1'), K(p.id, '2'));
    if (p.t === 'switch' && p.props.on) uni(K(p.id, '1'), K(p.id, '2'));
    if (p.t === 'joystick' && p.props.sw) uni(K(p.id, 'SW'), K(p.id, 'GND'));
  });
  const net = (p, n) => find(K(p, n));
  // ligações fracas (resistores)
  const wp = {}; const wf = a => { while (wp[a] !== undefined && wp[a] !== a) a = wp[a]; return a; };
  const wu = (a, b) => { a = wf(a); b = wf(b); if (a !== b) wp[a] = b; };
  S.parts.filter(p => p.t === 'resistor').forEach(p => wu(net(p.id, '1'), net(p.id, '2')));
  const drv = {}; const add = (n, v, src) => { (drv[n] = drv[n] || []).push({ v, src }); };
  const L = BD.logic;
  BD.pins.forEach(pin => {
    const n = net('board', pin.n);
    if (pin.kind === 'gnd') add(n, 0, 'gnd'); else if (pin.kind === 'v5') add(n, 5, 'v5'); else if (pin.kind === 'v33') add(n, 3.3, 'v33');
    else { const st = pinState(pin.n); if (st && st.mode === 'OUTPUT') add(n, st.tone ? L * 0.5 : st.duty != null ? L * st.duty : st.val ? L : 0, 'pin'); }
  });
  const weakIdx = {}; Object.keys(drv).forEach(n => { const w = wf(n); (weakIdx[w] = weakIdx[w] || []).push(n); });
  const V = n => { if (drv[n]) return drv[n][0].v; const w = wf(n); const ds = weakIdx[w]; return ds ? drv[ds[0]][0].v : null; };
  const powered = (p, vcc, gnd) => { const a = V(net(p.id, vcc)), b = V(net(p.id, gnd)); return a != null && b === 0 && a >= 2.7; };
  // drivers de componentes (2ª passada)
  const comp = [];
  S.parts.forEach(p => {
    const pr = p.props;
    if (p.t === 'pot') { const a = V(net(p.id, '1')), b = V(net(p.id, '3')); if (a != null && b != null) comp.push([net(p.id, 'W'), a + (b - a) * pr.pos]); }
    if (p.t === 'ldr' && powered(p, 'VCC', 'GND')) comp.push([net(p.id, 'AO'), V(net(p.id, 'VCC')) * (1 - pr.light / 100) * 0.95 + 0.05]);
    if (p.t === 'solo' && powered(p, 'VCC', 'GND')) comp.push([net(p.id, 'AO'), V(net(p.id, 'VCC')) * (1 - pr.moist / 100 * 0.75)]);
    if (p.t === 'lm35' && powered(p, '+V', 'GND')) comp.push([net(p.id, 'OUT'), Math.max(0, pr.temp) * 0.01]);
    if (p.t === 'pir' && powered(p, 'VCC', 'GND')) comp.push([net(p.id, 'OUT'), pr.motion ? 3.3 : 0]);
    if (p.t === 'joystick' && powered(p, '5V', 'GND')) { const vc = V(net(p.id, '5V')); comp.push([net(p.id, 'VRx'), vc * pr.x]); comp.push([net(p.id, 'VRy'), vc * pr.y]); }
  });
  comp.forEach(([n, v]) => { add(n, v, 'comp'); const w = wf(n); (weakIdx[w] = weakIdx[w] || []).push(n); });
  // curto-circuito
  const shorts = Object.values(drv).filter(ds => ds.some(d => d.v === 0 && (d.src === 'gnd' || d.src === 'pin')) && ds.some(d => d.v > 0.5 && (d.src === 'v5' || d.src === 'v33' || d.src === 'pin')));
  // estados das peças
  const st = {}, warns = [];
  if (shorts.length) warns.push(['bad', 'Curto-circuito: um ponto com tensão está ligado direto ao GND. Na vida real isso pode queimar a placa.']);
  const boardPinOnNet = n => BD.pins.find(pin => pin.kind === 'io' && net('board', pin.n) === n);
  S.parts.forEach(p => {
    const s = st[p.id] = {}; const pr = p.props;
    const vd = (a, b) => { const va = V(net(p.id, a)), vb = V(net(p.id, b)); return va == null || vb == null ? 0 : va - vb; };
    if (p.t === 'led') { const d = vd('A', 'K'); s.b = d > 0.4 ? clamp(d / L, 0.08, 1) : 0; s.burn = s.b > 0 && !!drv[net(p.id, 'A')] && (drv[net(p.id, 'K')] || []).some(x => x.v === 0); if (s.burn) warns.push(['warn', 'LED sem resistor em série. Na vida real ele queimaria: coloque um resistor de 220 Ω.']); }
    if (p.t === 'rgb') s.rgb = ['R', 'G', 'B'].map(c => { const d = vd(c, 'K'); return d > 0.4 ? clamp(d / L, 0.05, 1) : 0; });
    if (p.t === 'seg7') s.seg = 'a,b,c,d,e,f,g,dp'.split(',').map(c => { const d = vd(c, 'COM'); return d > 0.4 ? clamp(d / L, 0.1, 1) : 0; });
    if (p.t === 'button') s.pressed = !!p._pressed;
    if (['ldr', 'solo', 'pir', 'hcsr04', 'dht22'].includes(p.t)) s.unpowered = !powered(p, 'VCC', 'GND');
    if (p.t === 'lm35') s.unpowered = !powered(p, '+V', 'GND');
    if (p.t === 'joystick') s.unpowered = !powered(p, '5V', 'GND');
    if (p.t === 'buzzer') { const d = vd('+', '-'); const bp = boardPinOnNet(net(p.id, '+')); const ps = bp && pinState(bp.n); s.freq = ps && ps.tone && V(net(p.id, '-')) === 0 ? ps.tone : d > L * 0.6 ? 2400 : 0; }
    if (p.t === 'servo') { const ok = powered(p, 'V+', 'GND'); const bp = boardPinOnNet(net(p.id, 'SIG')); const ps = bp && pinState(bp.n); s.angle = ok && ps && ps.servo != null ? ps.servo : null; s.unpowered = !ok; }
    if (p.t === 'relay') { const ok = powered(p, '+', '-'); s.unpowered = !ok; const v = V(net(p.id, 'S')); s.on = ok && v != null && v > L * 0.5; }
    if (p.t === 'motor') { const d = vd('+', '-'); s.speed = clamp(Math.abs(d) / L, 0, 1) * Math.sign(d); s.spin = p._spin || 0; }
    if (p.t === 'lcd' || p.t === 'oled') {
      const ok = powered(p, 'VCC', 'GND'); s.unpowered = !ok;
      const wired = net(p.id, 'SDA') === net('board', BD.i2c[0]) && net(p.id, 'SCL') === net('board', BD.i2c[1]);
      if (ok && wired && RUN) {
        if (p.t === 'lcd') { const d = RUN.lcds[0]; if (d && d.ok) { s.lines = d.buf.map(r => r.join('')); s.bl = d.bl; } }
        else { const d = RUN.oleds[0]; if (d && d.shown) s.img = d.shown; }
      }
      if (ok && !wired && S.wires.some(w => w.a.p === p.id || w.b.p === p.id)) warns.push(['warn', `${PT[p.t].n}: ligue SDA em ${BD.i2c[0]} e SCL em ${BD.i2c[1]} (I2C da ${BD.short}).`]);
    }
    if (s.unpowered && S.wires.some(w => w.a.p === p.id || w.b.p === p.id)) warns.push(['warn', `${PT[p.t].n} sem alimentação: ligue VCC e GND.`]);
  });
  return { V, net, st, warns, boardPinOnNet, powered, drv };
}
let EV = null;

/* =================== DESENHO =================== */
function drawBoard() {
  const b = BD; let s = '';
  s += `<rect x="0" y="0" width="${b.w}" height="${b.h}" rx="8" fill="${b.color}"/><rect x="3" y="3" width="${b.w - 6}" height="${b.h - 6}" rx="6" fill="none" stroke="#ffffff22"/>`;
  if (b.id === 'uno') s += `<rect x="-14" y="44" width="40" height="34" rx="2" fill="#C3CAD1"/><rect x="-8" y="120" width="34" height="28" rx="3" fill="#151515"/><rect x="${b.w - 150}" y="${b.h - 70}" width="110" height="20" rx="2" fill="#1B1D20"/><text x="${b.w - 95}" y="${b.h - 56}" fill="#c9ced6" font-size="8" text-anchor="middle" font-family="monospace">ATMEGA328P</text><text x="90" y="110" fill="#ffffffe6" font-size="26" font-weight="800" font-family="Sora,sans-serif">UNO</text>`;
  if (b.id === 'nano') s += `<rect x="-10" y="44" width="24" height="30" rx="2" fill="#C3CAD1"/><rect x="${b.w / 2 - 14}" y="40" width="30" height="30" rx="2" fill="#1B1D20"/><text x="${b.w - 40}" y="64" fill="#ffffffe6" font-size="14" font-weight="800" font-family="Sora,sans-serif" text-anchor="end">NANO</text>`;
  if (b.id === 'esp32') s += `<rect x="${b.w - 120}" y="36" width="100" height="84" rx="3" fill="#C3CAD1"/><path d="M${b.w - 112} 44h10v10h10v-10h10v10h10v-10h10v10" stroke="#D4AF37" stroke-width="2" fill="none"/><text x="${b.w - 70}" y="96" fill="#333" font-size="8" text-anchor="middle" font-family="monospace">ESP32-WROOM</text><rect x="-10" y="64" width="22" height="26" rx="2" fill="#C3CAD1"/><text x="60" y="88" fill="#ffffffe6" font-size="18" font-weight="800" font-family="Sora,sans-serif">ESP32</text>`;
  if (b.id === 'pico') s += `<rect x="-10" y="50" width="24" height="28" rx="2" fill="#C3CAD1"/><rect x="${b.w / 2 - 22}" y="42" width="44" height="44" rx="2" fill="#1B1D20"/><text x="${b.w / 2}" y="68" fill="#c9ced6" font-size="8" text-anchor="middle" font-family="monospace">RP2040</text><text x="${b.w - 20}" y="72" fill="#ffffffe6" font-size="13" font-weight="800" font-family="Sora,sans-serif" text-anchor="end">Pico</text>`;
  // LEDs da placa
  const lk = b.key(b.led), ps = lk && pinState(lk), on = ps && ps.mode === 'OUTPUT' && (ps.duty != null ? ps.duty > 0.02 : ps.val);
  const lx = b.id === 'uno' ? 70 : b.id === 'esp32' ? 30 : 40, ly = b.id === 'uno' ? 46 : b.h / 2 - 6;
  s += `<rect x="${lx}" y="${ly}" width="10" height="6" rx="1" fill="${on ? '#FFB020' : '#5a4a2a'}"/>${on ? `<circle cx="${lx + 5}" cy="${ly + 3}" r="10" fill="#FFB020" opacity=".45"/>` : ''}<text x="${lx + 14}" y="${ly + 6}" fill="#fff" font-size="7" font-family="monospace">L (${b.id === 'pico' ? 'GP25' : 'pino ' + b.led})</text>`;
  s += `<rect x="${lx}" y="${ly + 12}" width="10" height="6" rx="1" fill="#3BE36B"/><text x="${lx + 14}" y="${ly + 18}" fill="#fff" font-size="7" font-family="monospace">ON</text>`;
  b.pins.forEach(p => { s += `<rect x="${p.x - 7}" y="${p.y - 7}" width="14" height="14" rx="1" fill="#151515"/>${wtx(p.x, p.dir === 'up' ? p.y + 18 : p.y - 11, p.l, p.l.length > 3 ? 5.6 : 6.6)}`; });
  return s;
}
function pinCircles(p) {
  return pinsOf(p).map(pin => { const on = wireStart && wireStart.p === p.id && wireStart.n === pin.n; const used = S.wires.some(w => (w.a.p === p.id && w.a.n === pin.n) || (w.b.p === p.id && w.b.n === pin.n)); return `<circle class="bb-pin${on ? ' on' : ''}${used ? ' used' : ''}" data-pin="${p.id}|${pin.n}" cx="${pin.x}" cy="${pin.y}" r="5"><title>${esc(pin.l || pin.n)}${pin.d ? ' — ' + esc(pin.d) : ''}</title></circle>`; }).join('');
}
function wirePath(a, b) {
  const off = d => d === 'up' ? [0, -1] : d === 'down' ? [0, 1] : d === 'left' ? [-1, 0] : [1, 0];
  const L = Math.min(80, Math.max(30, Math.hypot(a.x - b.x, a.y - b.y) * 0.4));
  const [ax, ay] = off(a.dir), [bx, by] = off(b.dir);
  return `M${a.x} ${a.y}C${a.x + ax * L} ${a.y + ay * L} ${b.x + bx * L} ${b.y + by * L} ${b.x} ${b.y}`;
}
function render() {
  EV = evaluate();
  applyView();
  let wh = '';
  S.wires.forEach(w => {
    const pa = part(w.a.p), pb = part(w.b.p); if (!pa || !pb) return;
    const a = pinAbs(pa, w.a.n), b = pinAbs(pb, w.b.n); if (!a || !b) return;
    const d = wirePath(a, b), isSel = sel && sel.type === 'wire' && sel.id === w.id;
    wh += `<g data-wire="${w.id}"><path d="${d}" class="bb-whit"/><path d="${d}" class="bb-wout${isSel ? ' sel' : ''}"/><path d="${d}" class="bb-w" style="stroke:${w.c}"/></g>`;
  });
  LW.innerHTML = wh;
  let ph = '';
  S.parts.forEach(p => {
    const isSel = sel && sel.type === 'part' && sel.id === p.id;
    if (p.id === 'board') { ph += `<g class="bb-part" data-part="board" transform="translate(${p.x} ${p.y})">${drawBoard()}${isSel ? `<rect class="bb-sel" x="-6" y="-6" width="${BD.w + 12}" height="${BD.h + 12}" rx="10"/>` : ''}${pinCircles(p)}</g>`; return; }
    const T = PT[p.t]; if (!T) return;
    ph += `<g class="bb-part${T.interactive ? ' inter' : ''}" data-part="${p.id}" transform="translate(${p.x} ${p.y})"><rect class="bb-hit" x="-4" y="-4" width="${T.w + 8}" height="${T.h + 8}"/>${T.draw(p, EV.st[p.id] || {})}${isSel ? `<rect class="bb-sel" x="-6" y="-6" width="${T.w + 12}" height="${T.h + 12}" rx="6"/>` : ''}${pinCircles(p)}</g>`;
  });
  LP.innerHTML = ph;
  renderOver(); renderStatus(); sound();
}
function renderOver() {
  if (wireStart) { const p = part(wireStart.p); const a = p && pinAbs(p, wireStart.n); LO.innerHTML = a ? `<path d="M${a.x} ${a.y}L${ptr.x} ${ptr.y}" class="bb-rub" style="stroke:${wireColor}"/>` : ''; }
  else LO.innerHTML = '';
}
function applyView() { svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`); }
function fit() {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  S.parts.forEach(p => { const w = p.id === 'board' ? BD.w : PT[p.t].w, h = p.id === 'board' ? BD.h : PT[p.t].h; x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x + w); y1 = Math.max(y1, p.y + h); });
  const pad = 60; view = { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 }; applyView();
}
function renderStatus() {
  const el = $('#bbStatus'); const ws = EV ? EV.warns : [];
  const uniq = [...new Map(ws.map(w => [w[1], w])).values()].slice(0, 3);
  const t = RUN && RUN.running ? `<span class="chip ok">● Executando · ${fmt((performance.now() - RUN.t0) / 1000, 1)} s</span>` : '<span class="chip">Parado</span>';
  const h = t + uniq.map(w => `<div class="bb-warn ${w[0]}">${esc(w[1])}</div>`).join('') + (wireStart ? '<div class="bb-warn">Clique em outro pino para ligar o fio. Esc cancela.</div>' : '');
  if (el.innerHTML !== h) el.innerHTML = h;
}

/* =================== SOM =================== */
let actx = null, osc = null, gain = null, mute = false;
function sound() {
  let f = 0; if (RUN && RUN.running && !mute && EV) S.parts.forEach(p => { if (p.t === 'buzzer' && EV.st[p.id] && EV.st[p.id].freq) f = f || EV.st[p.id].freq; });
  if (!actx) return;
  if (f) { if (!osc) { osc = actx.createOscillator(); gain = actx.createGain(); osc.type = 'square'; gain.gain.value = 0.035; osc.connect(gain); gain.connect(actx.destination); osc.start(); } osc.frequency.value = f; }
  else if (osc) { try { osc.stop(); } catch (e) {} osc = null; }
}

/* =================== CONTROLES DA SIMULAÇÃO =================== */
const CTRL = {
  pot: p => [['pos', 'Posição do eixo', 0, 1, 0.01, v => Math.round(v * 100) + '%']],
  ldr: p => [['light', 'Luz no ambiente', 0, 100, 1, v => v + '%']],
  solo: p => [['moist', 'Umidade do solo', 0, 100, 1, v => v + '%']],
  lm35: p => [['temp', 'Temperatura', -10, 100, 0.5, v => fmt(v, 1) + ' °C']],
  dht22: p => [['temp', 'Temperatura', -20, 60, 0.5, v => fmt(v, 1) + ' °C'], ['hum', 'Umidade', 0, 100, 1, v => v + '%']],
  hcsr04: p => [['dist', 'Distância do objeto', 2, 400, 1, v => v + ' cm']],
  joystick: p => [['x', 'Eixo X', 0, 1, 0.01, v => Math.round(v * 1023)], ['y', 'Eixo Y', 0, 1, 0.01, v => Math.round(v * 1023)]]
};
function renderCtrl() {
  const box = $('#bbCtrl'); const items = S.parts.filter(p => CTRL[p.t] || ['button', 'switch', 'pir', 'joystick'].includes(p.t));
  if (!items.length) { box.innerHTML = '<p class="note" style="padding:4px 2px">Sensores, botões e potenciômetros que você colocar aparecem aqui com controles para mudar o valor durante a simulação.</p>'; return; }
  box.innerHTML = items.map(p => {
    const T = PT[p.t]; const idx = S.parts.filter(x => x.t === p.t).indexOf(p) + 1;
    let h = `<div class="bb-c"><b>${T.n}${S.parts.filter(x => x.t === p.t).length > 1 ? ' ' + idx : ''}</b>`;
    (CTRL[p.t] ? CTRL[p.t](p) : []).forEach(([k, l, mi, ma, st, f]) => { h += `<label class="ctl"><span>${l}<b data-o="${p.id}.${k}">${f(p.props[k])}</b></span><input type="range" data-c="${p.id}.${k}" min="${mi}" max="${ma}" step="${st}" value="${p.props[k]}"></label>`; });
    if (p.t === 'pot') h += '<small class="note">Ou arraste o potenciômetro na bancada: para cima ou para a direita aumenta.</small>';
    if (p.t === 'button') h += `<button class="pushbtn" data-hold="${p.id}">Segure para apertar</button>`;
    if (p.t === 'joystick') h += `<button class="pushbtn" data-hold="${p.id}" data-k="sw">Apertar alavanca (SW)</button>`;
    if (p.t === 'switch') h += `<button class="btn" data-tog="${p.id}.on">${p.props.on ? 'Desligar' : 'Ligar'}</button>`;
    if (p.t === 'pir') h += `<button class="pushbtn" data-hold="${p.id}" data-k="motion">Segure para mexer na frente</button>`;
    return h + '</div>';
  }).join('');
  const fmts = {}; items.forEach(p => (CTRL[p.t] ? CTRL[p.t](p) : []).forEach(c => { fmts[p.id + '.' + c[0]] = c[5]; })); box._fmts = fmts;
  box.oninput = e => { const k = e.target.dataset.c; if (!k) return; const [id, prop] = k.split('.'); const p = part(id); if (!p) return; p.props[prop] = +e.target.value; const o = box.querySelector(`[data-o="${k}"]`); if (o) o.textContent = fmts[k](p.props[prop]); render(); save(); };
}
function setHold(id, k, v) { const p = part(id); if (!p) return; if (k === 'sw') p.props.sw = v; else if (k === 'motion') p.props.motion = v; else p._pressed = v; render(); }
$('#bbCtrl').addEventListener('pointerdown', e => { const b = e.target.closest('[data-hold]'); if (!b) return; e.preventDefault(); b.classList.add('down'); setHold(b.dataset.hold, b.dataset.k, true); const up = () => { b.classList.remove('down'); setHold(b.dataset.hold, b.dataset.k, false); window.removeEventListener('pointerup', up); }; window.addEventListener('pointerup', up); });
$('#bbCtrl').addEventListener('click', e => { const b = e.target.closest('[data-tog]'); if (!b) return; const [id, k] = b.dataset.tog.split('.'); const p = part(id); p.props[k] = !p.props[k]; b.textContent = p.props[k] ? 'Desligar' : 'Ligar'; render(); save(); });

/* =================== SELEÇÃO =================== */
const WCOLS = [['#E53935', 'vermelho'], ['#212121', 'preto'], ['#FDD835', 'amarelo'], ['#1E88E5', 'azul'], ['#43A047', 'verde'], ['#FB8C00', 'laranja'], ['#8E24AA', 'roxo'], ['#F5F5F5', 'branco']];
function renderSel() {
  const box = $('#bbSel');
  if (!sel) { box.hidden = true; return; }
  let h = '';
  if (sel.type === 'part') {
    const p = part(sel.id); if (!p) { sel = null; box.hidden = true; return; }
    if (p.id === 'board') h = `<b>${BD.n}</b><p class="note">Lógica de ${fmt(BD.logic, 1)} V · ADC de ${Math.log2(BD.adc + 1)} bits. Troque a placa no seletor da barra.</p>`;
    else {
      const T = PT[p.t]; h = `<b>${T.n}</b><div class="note">${T.pins.map(x => `<span class="mono">${x.n}</span> ${esc(x.d)}`).join('<br>')}</div>`;
      if (p.t === 'led') h += `<label class="fld">Cor<select data-sp="color">${Object.entries(LED_COLORS).map(([c, n]) => `<option value="${c}"${p.props.color === c ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
      if (p.t === 'resistor') h += `<label class="fld">Valor<select data-sp="r">${RES_VALUES.map(r => `<option value="${r}"${p.props.r === r ? ' selected' : ''}>${eng(r, 'Ω')}</option>`).join('')}</select></label>`;
      h += `<div class="actions"><button class="btn" data-sa="dup">Duplicar</button><button class="btn danger" data-sa="del">Excluir</button></div>`;
    }
  } else {
    const w = S.wires.find(x => x.id === sel.id); if (!w) { sel = null; box.hidden = true; return; }
    const nm = e => (e.p === 'board' ? BD.short : PT[part(e.p).t].n) + ' ' + e.n.split('~')[0];
    h = `<b>Fio</b><p class="note">${esc(nm(w.a))} → ${esc(nm(w.b))}</p><div class="bb-cols">${WCOLS.map(([c, n]) => `<button style="background:${c}" data-wc="${c}" aria-label="Fio ${n}" class="${w.c === c ? 'on' : ''}"></button>`).join('')}</div><div class="actions"><button class="btn danger" data-sa="del">Excluir fio</button></div>`;
  }
  box.innerHTML = h; box.hidden = false;
}
$('#bbSel').addEventListener('change', e => { const k = e.target.dataset.sp; if (!k || !sel) return; const p = part(sel.id); p.props[k] = k === 'r' ? +e.target.value : e.target.value; render(); save(); });
$('#bbSel').addEventListener('click', e => {
  const c = e.target.closest('[data-wc]'); if (c && sel && sel.type === 'wire') { S.wires.find(w => w.id === sel.id).c = c.dataset.wc; render(); renderSel(); save(); return; }
  const a = e.target.closest('[data-sa]'); if (!a) return;
  if (a.dataset.sa === 'del') delSel();
  if (a.dataset.sa === 'dup') { const p = part(sel.id); const n = { id: nid(), t: p.t, x: p.x + 30, y: p.y + 30, props: { ...p.props } }; S.parts.push(n); sel = { type: 'part', id: n.id }; afterChange(); }
});
function delSel() {
  if (!sel) return;
  if (sel.type === 'part' && sel.id !== 'board') { S.parts = S.parts.filter(p => p.id !== sel.id); S.wires = S.wires.filter(w => w.a.p !== sel.id && w.b.p !== sel.id); }
  if (sel.type === 'wire') S.wires = S.wires.filter(w => w.id !== sel.id);
  sel = null; afterChange();
}
function afterChange() { render(); renderSel(); renderCtrl(); save(); }

/* =================== PONTEIRO =================== */
function toSvg(e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
svg.addEventListener('pointerdown', e => {
  const pt = toSvg(e); ptr = pt; const t = e.target;
  const pinEl = t.closest('[data-pin]'), partEl = t.closest('[data-part]'), wEl = t.closest('[data-wire]');
  if (pinEl) {
    const [p, n] = pinEl.dataset.pin.split('|');
    if (!wireStart) { wireStart = { p, n }; render(); return; }
    if (wireStart.p === p && wireStart.n === n) { wireStart = null; render(); return; }
    const pinKind = (pp, nn) => pp === 'board' ? (BD.pins.find(x => x.n === nn) || {}).kind : (/^(GND|-|K|COM)$/.test(nn) ? 'gnd' : /^(VCC|\+V|5V|V\+|\+)$/.test(nn) ? 'v5' : '');
    let c = wireColor; const ks = [pinKind(wireStart.p, wireStart.n), pinKind(p, n)];
    if (wireColor === '#E53935' || wireColor === '#212121') { if (ks.includes('gnd')) c = '#212121'; else if (ks.includes('v5') || ks.includes('v33')) c = '#E53935'; }
    S.wires.push({ id: 'w' + (S.seq++), a: wireStart, b: { p, n }, c }); wireStart = null; afterChange(); return;
  }
  if (wireStart) { wireStart = null; render(); }
  const knobEl = t.closest('[data-knob]');
  let kp = knobEl && part(knobEl.dataset.knob);
  if (!kp && partEl && RUN && RUN.running) { const q = part(partEl.dataset.part); if (q && (q.t === 'pot' || q.t === 'joystick')) kp = q; }
  if (kp) { e.preventDefault(); drag = { kind: 'knob', p: kp, sx: pt.x, sy: pt.y, start: kp.props.pos }; try { svg.setPointerCapture(e.pointerId); } catch (_) {} if (kp.t === 'joystick') knobMove(kp, pt); return; }
  if (partEl) {
    const id = partEl.dataset.part, p = part(id);
    if (RUN && RUN.running && p && PT[p.t] && PT[p.t].interactive) {
      if (p.t === 'switch') { p.props.on = !p.props.on; renderCtrl(); render(); save(); return; }
      if (p.t === 'button') p._pressed = true; else if (p.t === 'pir') p.props.motion = true; render();
      const up = () => { if (p.t === 'button') p._pressed = false; else if (p.t === 'pir') p.props.motion = false; render(); window.removeEventListener('pointerup', up); };
      window.addEventListener('pointerup', up); return;
    }
    sel = { type: 'part', id }; renderSel();
    drag = { kind: 'part', p, dx: pt.x - p.x, dy: pt.y - p.y, moved: false };
    try { svg.setPointerCapture(e.pointerId); } catch (_) {}
    render(); return;
  }
  if (wEl) { sel = { type: 'wire', id: wEl.dataset.wire }; renderSel(); render(); return; }
  sel = null; renderSel(); render();
  drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y }; try { svg.setPointerCapture(e.pointerId); } catch (_) {}
});
svg.addEventListener('pointermove', e => {
  const pt = toSvg(e); ptr = pt;
  if (drag && drag.kind === 'pan') { const r = svg.getBoundingClientRect(); const s = Math.max(view.w / r.width, view.h / r.height); view.x = drag.vx - (e.clientX - drag.sx) * s; view.y = drag.vy - (e.clientY - drag.sy) * s; applyView(); return; }
  if (drag && drag.kind === 'knob') { knobMove(drag.p, pt, drag); return; }
  if (drag && drag.kind === 'part') { const nx = Math.round((pt.x - drag.dx) / 5) * 5, ny = Math.round((pt.y - drag.dy) / 5) * 5; if (nx !== drag.p.x || ny !== drag.p.y) { drag.p.x = nx; drag.p.y = ny; drag.moved = true; render(); } return; }
  if (wireStart) renderOver();
});
function knobMove(p, pt, d) {
  if (p.t === 'pot') {
    if (!d) return;
    // arrastar para cima ou para a direita aumenta; a escala acompanha o zoom da tela
    const r = svg.getBoundingClientRect(), u = Math.max(view.w / r.width, view.h / r.height);
    const delta = ((pt.x - d.sx) - (pt.y - d.sy)) / (u * 160);
    p.props.pos = Math.round(clamp(d.start + delta, 0, 1) * 1000) / 1000;
  } else if (p.t === 'joystick') {
    p.props.x = Math.round(clamp(0.5 + (pt.x - (p.x + 37)) / 22, 0, 1) * 100) / 100;
    p.props.y = Math.round(clamp(0.5 + (pt.y - (p.y + 30)) / 22, 0, 1) * 100) / 100;
  }
  syncCtrl(p); render();
}
function syncCtrl(p) {
  Object.keys(p.props).forEach(k => { const i = document.querySelector(`#bbCtrl [data-c="${p.id}.${k}"]`); if (i) { i.value = p.props[k]; i.dispatchEvent(new Event('sync')); } });
  const box = $('#bbCtrl'); if (box._fmts) Object.keys(p.props).forEach(k => { const o = box.querySelector(`[data-o="${p.id}.${k}"]`); if (o && box._fmts[p.id + '.' + k]) o.textContent = box._fmts[p.id + '.' + k](p.props[k]); });
}
const endDrag = () => {
  if (drag && drag.kind === 'knob') { if (drag.p.t === 'joystick') { drag.p.props.x = 0.5; drag.p.props.y = 0.5; syncCtrl(drag.p); render(); } save(); }
  if (drag && drag.moved) save(); drag = null;
};
svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
svg.addEventListener('wheel', e => {
  e.preventDefault();
  const k = e.target.closest && e.target.closest('[data-knob]'); const p = k && part(k.dataset.knob);
  if (p && p.t === 'pot') { p.props.pos = Math.round(clamp(p.props.pos - e.deltaY * 0.0008, 0, 1) * 1000) / 1000; syncCtrl(p); render(); save(); return; }
  zoomAt(toSvg(e), Math.exp(e.deltaY * 0.0015));
}, { passive: false });
function zoomAt(p, f) { const nw = clamp(view.w * f, 150, 4000); f = nw / view.w; view.x = p.x - (p.x - view.x) * f; view.y = p.y - (p.y - view.y) * f; view.w *= f; view.h *= f; applyView(); }
$('#bbZin').addEventListener('click', () => zoomAt({ x: view.x + view.w / 2, y: view.y + view.h / 2 }, 0.8));
$('#bbZout').addEventListener('click', () => zoomAt({ x: view.x + view.w / 2, y: view.y + view.h / 2 }, 1.25));
$('#bbZfit').addEventListener('click', fit);
document.addEventListener('keydown', e => {
  if ($('#v-bancada').hidden) return;
  const tag = (document.activeElement || {}).tagName || '';
  if (/INPUT|SELECT|TEXTAREA/.test(tag)) { if (e.key === 'Escape' && tag === 'TEXTAREA') document.activeElement.blur(); return; }
  if (e.key === 'Escape') { wireStart = null; sel = null; renderSel(); render(); }
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); delSel(); }
});

/* =================== PALETA =================== */
function renderPal(q) {
  const nq = (q || '').toLowerCase();
  const groups = {}; Object.entries(PT).forEach(([k, T]) => { if (nq && !T.n.toLowerCase().includes(nq)) return; (groups[T.cat] = groups[T.cat] || []).push([k, T]); });
  $('#bbPal').innerHTML = Object.entries(groups).map(([g, its]) => `<div class="bb-pg"><h4>${g}</h4>${its.map(([k, T]) => `<button class="pal-it" data-add="${k}" draggable="true"><svg viewBox="${-6} ${-6} ${T.w + 12} ${T.h + 12}">${T.draw({ props: { ...T.props } }, {})}</svg><span>${T.n}<small>${T.pins.length} pinos</small></span></button>`).join('')}</div>`).join('') || '<p class="note" style="padding:12px">Nenhuma peça.</p>';
}
function addPart(t, x, y) {
  const T = PT[t]; if (!T) return;
  let auto = false;
  if (x == null) { // procura um espaço livre acima da placa
    auto = true; const bd = part('board'); const n = S.parts.length;
    x = bd.x + ((n * 70) % Math.max(140, BD.w - T.w)); y = bd.y - T.h - 60;
    const hit = (ax, ay) => S.parts.some(q => { const w = q.id === 'board' ? BD.w : PT[q.t].w, h = q.id === 'board' ? BD.h : PT[q.t].h; return ax < q.x + w + 10 && ax + T.w + 10 > q.x && ay < q.y + h + 10 && ay + T.h + 10 > q.y; });
    for (let k = 0; k < 40 && hit(x, y); k++) { x += 60; if (x > bd.x + BD.w) { x = bd.x; y -= 70; } }
  }
  const p = { id: nid(), t, x: Math.round(x / 5) * 5, y: Math.round(y / 5) * 5, props: JSON.parse(JSON.stringify(T.props)) };
  S.parts.push(p); sel = { type: 'part', id: p.id }; afterChange();
  if (auto && (p.x < view.x || p.y < view.y || p.x + T.w > view.x + view.w || p.y + T.h > view.y + view.h)) { fit(); }
  toast(`${T.n} adicionado. Clique num pino e depois em outro para ligar um fio.`);
}
$('#bbPal').addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) addPart(b.dataset.add); });
$('#bbPal').addEventListener('dragstart', e => { const b = e.target.closest('[data-add]'); if (b) e.dataTransfer.setData('text/plain', 'bb:' + b.dataset.add); });
svg.addEventListener('dragover', e => e.preventDefault());
svg.addEventListener('drop', e => { e.preventDefault(); const d = e.dataTransfer.getData('text/plain'); if (d.startsWith('bb:')) { const p = toSvg(e); const T = PT[d.slice(3)]; addPart(d.slice(3), p.x - T.w / 2, p.y - T.h / 2); } });
$('#bbQ').addEventListener('input', e => renderPal(e.target.value));
$('#bbCols').innerHTML = WCOLS.map(([c, n]) => `<button style="background:${c}" data-col="${c}" title="Fio ${n}" aria-label="Cor do fio: ${n}" class="${c === wireColor ? 'on' : ''}"></button>`).join('');
$('#bbCols').addEventListener('click', e => { const b = e.target.closest('[data-col]'); if (!b) return; wireColor = b.dataset.col; $$('#bbCols button').forEach(x => x.classList.toggle('on', x === b)); });

/* =================== TRADUTOR C++ → JS =================== */
const TYPE = '(?:(?:const|static|volatile|unsigned|signed|constexpr)\\s+)*(?:long\\s+long|long\\s+int|long|int|short|char|float|double|bool|boolean|byte|word|String|void|size_t|uint8_t|uint16_t|uint32_t|uint64_t|int8_t|int16_t|int32_t|int64_t|auto)(?:\\s*[*&]+\\s*|\\s+)';
const INTY = /\b(long|int|short|byte|word|size_t|uint\d+_t|int\d+_t)\b/;
const LIBS = ['Servo', 'LiquidCrystal_I2C', 'DHT', 'Adafruit_SSD1306'];
function matchParen(s, i) { let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')') { d--; if (!d) return j; } } return -1; }
function transpile(src) {
  const lits = [];
  let c = src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, m => {
    if (m.startsWith('/*')) return m.replace(/[^\n]/g, ' ');
    if (m.startsWith('//')) return '';
    if (m[0] === '"') { lits.push({ s: m }); return `__L${lits.length - 1}__`; }
    let ch; try { ch = JSON.parse('"' + m.slice(1, -1).replace(/\\'/g, "'").replace(/"/g, '\\"') + '"'); } catch (e) { ch = m[1]; }
    lits.push({ ch }); return `__L${lits.length - 1}__`;
  });
  // pré-processador
  c = c.replace(/^[ \t]*#\s*include[^\n]*/gm, '')
    .replace(/^[ \t]*#\s*define\s+(\w+)\(([^)]*)\)[ \t]+([^\n]*)/gm, 'const $1 = ($2) => ($3);')
    .replace(/^[ \t]*#\s*define\s+(\w+)(?:[ \t]+([^\n]*))?/gm, (m, n, v) => `const ${n} = ${v && v.trim() ? v.trim() : 1};`)
    .replace(/^[ \t]*#[^\n]*/gm, '');
  // literais e sintaxe
  c = c.replace(/\bB([01]{1,8})\b/g, '0b$1').replace(/\b(0x[0-9A-Fa-f]+|\d+)(?:UL|ul|LL|ll|L|l|U|u)\b/g, '$1').replace(/\b(\d+\.\d*)[fF]\b/g, '$1')
    .replace(/\bsizeof\s*\(\s*(\w+)\s*\)\s*\/\s*sizeof\s*\(\s*\w+\s*\[\s*0\s*\]\s*\)/g, '$1.length').replace(/\bsizeof\s*\(\s*(\w+)\s*\)/g, '__sizeof($1)')
    .replace(/\bPROGMEM\b/g, '').replace(/([(,]\s*)&\s*(?=[A-Za-z_])/g, '$1').replace(/->/g, '.').replace(/\.length\(\)/g, '.length').replace(/\bnullptr\b|\bNULL\b/g, 'null');
  // funções
  const fnames = [];
  c = c.replace(new RegExp('^([ \\t]*)(?:(?:static|inline)\\s+)*' + TYPE + '(\\w+)\\s*\\(([^)]*)\\)\\s*(\\{|;)', 'gm'), (m, ind, name, params, end) => {
    if (/^(if|for|while|switch|return|else)$/.test(name)) return m;
    const nl = '\n'.repeat((m.match(/\n/g) || []).length);
    if (end === ';') return ind + nl;
    fnames.push(name);
    const ps = !params.trim() || params.trim() === 'void' ? '' : params.split(',').map(p => { const mm = p.replace(/=.*/, '').replace(/\[[^\]]*\]/g, '').match(/(\w+)\s*$/); return mm ? mm[1] : '_'; }).join(', ');
    return `${ind}async function ${name}(${ps}) {${nl}`;
  });
  // objetos de bibliotecas
  c = c.replace(new RegExp('\\b(' + LIBS.join('|') + ')\\s+(\\w+)\\s*(?:\\(([^;]*)\\))?\\s*;', 'g'), (m, T, n, a) => `let ${n} = new ${T}(${a || ''});`);
  // vetores
  c = c.replace(new RegExp('\\b' + TYPE + '(\\w+)\\s*((?:\\[[^\\]]*\\])+)(\\s*=\\s*(\\{)?)?', 'g'), (m, name, dims, init, brace) => {
    const kw = /\bconst\b/.test(m) ? 'const' : 'let';
    if (init && brace) return `${kw} ${name} = __AI__{`;
    if (init) return `${kw} ${name} = `;
    return `${kw} ${name} = __arr(${dims.match(/\[([^\]]*)\]/g).map(d => d.slice(1, -1) || '0').join(',')})`;
  });
  let k; while ((k = c.indexOf('__AI__{')) >= 0) { let d = 0, j = k + 6, out = ''; for (; j < c.length; j++) { const ch = c[j]; if (ch === '{') { d++; out += '['; } else if (ch === '}') { d--; out += ']'; if (!d) break; } else out += ch; } c = c.slice(0, k) + out + c.slice(j + 1); }
  // variáveis
  const intVars = new Set(), fltVars = new Set(), chrVars = new Set(), other = new Set();
  c = c.replace(new RegExp('\\b(' + TYPE + ')(?=([A-Za-z_]\\w*)\\s*(?:=|;|,|\\)|:))', 'g'), (m, t, name) => {
    if (/^(return|else|case|new|delete|typeof)$/.test(name)) return m;
    if (INTY.test(t) && !/\*/.test(t)) intVars.add(name); else if (/\b(float|double)\b/.test(t)) fltVars.add(name); else if (/\bchar\b/.test(t) && !/\*/.test(t)) chrVars.add(name); else other.add(name);
    return /\bconst\b/.test(t) ? 'const ' : 'let '; });
  // nomes reaproveitados com tipos diferentes ficam sem tratamento especial
  [...intVars].forEach(n => { if (fltVars.has(n) || chrVars.has(n) || other.has(n)) intVars.delete(n); });
  [...fltVars].forEach(n => { if (chrVars.has(n) || other.has(n)) fltVars.delete(n); });
  [...chrVars].forEach(n => { if (other.has(n)) chrVars.delete(n); });
  if (fltVars.size) c = c.replace(new RegExp('(\\.(?:print|println)\\s*\\(\\s*)(' + [...fltVars].join('|') + ')\\s*(?=[,)])', 'g'), '$1__F($2)');
  if (chrVars.size) c = c.replace(new RegExp('(\\.(?:print|println)\\s*\\(\\s*)(' + [...chrVars].join('|') + ')\\s*(?=\\))', 'g'), '$1__chr($2)');
  c = c.replace(/\bfor\s*\(\s*(let|const)\s+(\w+)\s*:/g, 'for (let $2 of');
  // conversões (casts)
  c = c.replace(/\(\s*(?:unsigned\s+)?(int|long|byte|short|word|uint8_t|uint16_t|uint32_t|int16_t|int32_t|char|float|double)\s*\)\s*/g, (m, t) => t === 'char' ? '\u0001C' : /float|double/.test(t) ? '\u0001F' : '\u0001I');
  c = wrapCasts(c);
  // truncamento de inteiros
  const topComma = ex => { let d = 0; for (const ch of ex) { if ('([{'.includes(ch)) d++; else if (')]}'.includes(ch)) d--; else if (ch === ',' && !d) return true; } return d !== 0; };
  c = c.replace(/(^|[;{}])(\s*)(\w+)\.(trim|toUpperCase|toLowerCase)\(\)\s*;/gm, '$1$2$3 = $3.$4();');
  if (intVars.size) c = c.replace(new RegExp('\\b(' + [...intVars].join('|') + ')\\s*(\\/=|=)(?!=)\\s*([^;{}]+);', 'g'), (m, n, op, ex) => { if (/^-?\s*\d+$/.test(ex.trim()) || /^\s*new\b|^\s*\[/.test(ex) || topComma(ex)) return m; return op === '/=' ? `${n} = __int(${n} / (${ex}));` : `${n} = __int(${ex});`; });
  c = c.replace(/\bString\s*\(/g, '__String(');
  // await
  const asyncN = [...fnames, 'delay', 'delayMicroseconds', 'pulseIn'];
  c = c.replace(new RegExp('(?<!function\\s)(?<![\\w.])\\b(' + asyncN.join('|') + ')\\s*\\(', 'g'), 'await $1(');
  c = addYields(c);
  // literais de volta
  c = c.replace(/(\.(?:print|println|write)\s*\(\s*)__L(\d+)__/g, (m, pre, i) => { const L = lits[+i]; return pre + (L.ch != null ? JSON.stringify(L.ch) : L.s); });
  c = c.replace(/\bcase\s+__L(\d+)__/g, (m, i) => { const L = lits[+i]; return 'case ' + (L.ch != null ? L.ch.charCodeAt(0) : L.s); });
  c = c.replace(/__L(\d+)__/g, (m, i) => { const L = lits[+i]; return L.ch != null ? String(L.ch.charCodeAt(0)) : L.s; });
  return c;
}
function wrapCasts(c) {
  let i; while ((i = c.search(/\u0001[CFI]/)) >= 0) {
    const kind = c[i + 1]; let j = i + 2; while (c[j] === ' ') j++;
    let end = j;
    if (c[j] === '(') end = matchParen(c, j) + 1;
    else { const m = c.slice(j).match(/^-?[\w.]+/); end = j + (m ? m[0].length : 0); while (c[end] === '(' || c[end] === '[') { end = c[end] === '(' ? matchParen(c, end) + 1 : c.indexOf(']', end) + 1; if (c[end] === '.') { const m2 = c.slice(end).match(/^\.\w+/); end += m2 ? m2[0].length : 0; } } }
    const fn = kind === 'C' ? '__chr' : kind === 'F' ? '__num' : '__int';
    c = c.slice(0, i) + fn + '(' + c.slice(j, end) + ')' + c.slice(end);
  }
  return c;
}
function addYields(c) {
  const ins = []; const re = /\b(for|while)\s*\(|\bdo\s*\{/g; let m;
  while ((m = re.exec(c))) {
    if (m[0].startsWith('do')) { ins.push([m.index + m[0].length, ' await __y();']); continue; }
    const open = c.indexOf('(', m.index); const close = matchParen(c, open); if (close < 0) continue;
    let k = close + 1; while (/\s/.test(c[k])) k++;
    if (c[k] === '{') ins.push([k + 1, ' await __y();']);
    else if (c[k] === ';') { let b = m.index - 1; while (b >= 0 && /\s/.test(c[b])) b--; if (c[b] !== '}') ins.push([k, '{ await __y(); }', 1]); }
    else { let d = 0, e = k; for (; e < c.length; e++) { if (c[e] === '(' || c[e] === '{' || c[e] === '[') d++; else if (c[e] === ')' || c[e] === '}' || c[e] === ']') d--; else if (c[e] === ';' && d === 0) break; } ins.push([k, '{ await __y(); ']); ins.push([e + 1, ' }']); }
  }
  ins.sort((a, b) => b[0] - a[0]).forEach(([pos, txt, rep]) => { c = c.slice(0, pos) + txt + c.slice(pos + (rep || 0)); });
  return c;
}

/* =================== EXECUÇÃO =================== */
const STOP = { stop: true };
const SP = String.prototype;
if (!SP.toInt) { SP.toInt = function () { return parseInt(this, 10) || 0; }; SP.toFloat = function () { return parseFloat(this) || 0; }; SP.equals = function (s) { return String(this) === String(s); }; SP.equalsIgnoreCase = function (s) { return String(this).toLowerCase() === String(s).toLowerCase(); }; SP.c_str = function () { return String(this); }; }
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
function fmtPrint(x, a) {
  if (typeof x === 'boolean') return x ? '1' : '0';
  if (x && typeof x === 'object' && 'f' in x) { const v = +x.f; return isNaN(v) ? 'nan' : v.toFixed(a === undefined ? 2 : clamp(a, 0, 10)); }
  if (typeof x === 'number') {
    if (isNaN(x)) return 'nan'; if (!isFinite(x)) return x > 0 ? 'inf' : '-inf';
    if (a === undefined) return Number.isInteger(x) ? String(x) : x.toFixed(2);
    if (Number.isInteger(x) && [2, 8, 10, 16].includes(a)) return (x < 0 ? x >>> 0 : x).toString(a).toUpperCase();
    return x.toFixed(clamp(a, 0, 10));
  }
  if (x && typeof x === 'object' && x.ip) return x.ip;
  return String(x);
}
function serialWrite(t, cls) { const o = $('#serOut'); const span = document.createElement('span'); if (cls) span.className = cls; span.textContent = t; o.appendChild(span); while (o.childNodes.length > 1500) o.removeChild(o.firstChild); if (!serPending) { serPending = true; requestAnimationFrame(() => { serPending = false; o.scrollTop = o.scrollHeight; }); } }
let serPending = false;
function sys(t, cls = 'sys') { serialWrite((($('#serOut').textContent.endsWith('\n') || !$('#serOut').textContent) ? '' : '\n') + t + '\n', cls); }
function makeAPI() {
  const R = RUN, b = BD;
  const key = n => { n = +n; const k = b.key(n); if (k === 'LED') return 'LED'; return k && (b.pins.some(p => p.n === k)) ? k : null; };
  const warned = new Set(); const warn = (id, t) => { if (!warned.has(id)) { warned.add(id); sys('⚠ ' + t, 'warn'); } };
  const ps = n => { const k = key(n); if (!k) { warn('pin' + n, `O pino ${n} não existe na ${b.n}.`); return null; } return R.pins[k] = R.pins[k] || { mode: 'INPUT', val: 0 }; };
  const pinNum = n => +n;
  const sleep = ms => new Promise((res, rej) => { if (R.stop) return rej(STOP); const t = setTimeout(() => { R.waits.delete(w); R.stop ? rej(STOP) : res(); }, Math.max(0, ms)); const w = () => { clearTimeout(t); rej(STOP); }; R.waits.add(w); });
  const readV = n => { const k = key(n); if (!k || k === 'LED') return null; const e = evaluate(); return e.V(e.net('board', k)); };
  let ycount = 0;
  const api = {
    HIGH: 1, LOW: 0, INPUT: 'INPUT', OUTPUT: 'OUTPUT', INPUT_PULLUP: 'INPUT_PULLUP', INPUT_PULLDOWN: 'INPUT_PULLDOWN', true: undefined,
    HEX: 16, DEC: 10, BIN: 2, OCT: 8, MSBFIRST: 1, LSBFIRST: 0, PI: Math.PI, TWO_PI: Math.PI * 2, HALF_PI: Math.PI / 2, DEG_TO_RAD: Math.PI / 180, RAD_TO_DEG: 180 / Math.PI,
    DHT22: 22, DHT11: 11, SSD1306_SWITCHCAPVCC: 2, WHITE: 1, BLACK: 0, SSD1306_WHITE: 1, SSD1306_BLACK: 0, WL_CONNECTED: 3, WL_DISCONNECTED: 6,
    ...b.consts,
    __y: async () => { if (R.stop) throw STOP; if (++ycount % 400 === 0) await new Promise(r => setTimeout(r, 0)); if (R.stop) throw STOP; },
    __arr: (...d) => { const mk = i => i >= d.length ? 0 : Array.from({ length: +d[i] || 0 }, () => mk(i + 1)); return mk(0); },
    __F: x => ({ f: x }),
    __int: x => { x = +x; return isFinite(x) ? Math.trunc(x) : 0; }, __num: x => +x, __chr: x => String.fromCharCode(+x), __sizeof: x => Array.isArray(x) ? x.length : typeof x === 'string' ? x.length + 1 : 4,
    __String: (x, d) => typeof x === 'number' ? fmtPrint(x, d) : String(x),
    int: x => Math.trunc(+x) || 0, float: x => +x, long: x => Math.trunc(+x) || 0, byte: x => (Math.trunc(+x) || 0) & 255, char: x => String.fromCharCode(+x), double: x => +x, F: s => s,
    pinMode(n, m) { const s = ps(n); if (!s) return; if (m === 'OUTPUT' && (b.inputOnly || []).includes(pinNum(n))) warn('io' + n, `O pino ${n} da ${b.short} é só de entrada.`); s.mode = m; },
    digitalWrite(n, v) { const s = ps(n); if (!s) return; if (s.mode !== 'OUTPUT') { warn('dw' + n, `digitalWrite no pino ${n} sem pinMode(${n}, OUTPUT). Considerei como saída.`); s.mode = 'OUTPUT'; } s.val = v ? 1 : 0; s.duty = null; R.dirty = true; },
    digitalRead(n) { const k = key(n); if (k === 'LED') { const s = R.pins.LED; return s ? s.val : 0; } const s = ps(n); if (!s) return 0; if (s.mode === 'OUTPUT') return s.duty != null ? (s.duty > 0 ? 1 : 0) : s.val; const v = readV(n); if (v == null) return s.mode === 'INPUT_PULLUP' ? 1 : s.mode === 'INPUT_PULLDOWN' ? 0 : (warn('fl' + n, `Pino ${n} flutuando: nada ligado a ele. Use INPUT_PULLUP ou um resistor.`), Math.random() < .5 ? 1 : 0); return v > b.logic * 0.5 ? 1 : 0; },
    analogRead(n) { n = +n; if (n >= 0 && n < 8 && b.consts['A' + n] != null && !b.analog.includes(n)) n = b.consts['A' + n]; if (!b.analog.includes(n)) { warn('ar' + n, `O pino ${n} não tem entrada analógica na ${b.short}.`); return 0; } const v = readV(n); if (v == null) return Math.floor(Math.random() * b.adc * 0.15); return Math.round(clamp(v / b.logic, 0, 1) * b.adc); },
    analogWrite(n, v) { const s = ps(n); if (!s) return; s.mode = 'OUTPUT'; v = clamp(Math.trunc(+v) || 0, 0, 255); if (b.pwm !== 'all' && !b.pwm.includes(pinNum(n))) { warn('pwm' + n, `O pino ${n} não tem PWM na ${b.short}. Use ${b.pwm.join(', ')}. O valor virou HIGH/LOW.`); s.val = v >= 128 ? 1 : 0; s.duty = null; } else { s.duty = v / 255; s.val = v > 0 ? 1 : 0; } R.dirty = true; },
    tone(n, f, d) { const s = ps(n); if (!s) return; s.mode = 'OUTPUT'; s.tone = +f; R.dirty = true; if (d) { clearTimeout(s.tt); s.tt = setTimeout(() => { s.tone = 0; R.dirty = true; }, +d); } },
    noTone(n) { const s = ps(n); if (s) { s.tone = 0; R.dirty = true; } },
    delay: ms => sleep(+ms), delayMicroseconds: us => us >= 1000 ? sleep(us / 1000) : api.__y(),
    millis: () => Math.floor(performance.now() - R.t0), micros: () => Math.floor((performance.now() - R.t0) * 1000),
    async pulseIn(n, v, timeout) {
      const e = evaluate(); const k = key(n); const nt = k && e.net('board', k);
      const h = S.parts.find(p => p.t === 'hcsr04' && e.net(p.id, 'ECHO') === nt && e.powered(p, 'VCC', 'GND') && e.boardPinOnNet(e.net(p.id, 'TRIG')));
      await sleep(h ? Math.max(2, h.props.dist * 0.06) : 30);
      return h ? Math.round(h.props.dist * 58.3) : 0;
    },
    shiftOut() {}, randomSeed() {},
    random: (a, c) => { if (c === undefined) { c = a; a = 0; } return Math.floor(a + Math.random() * (c - a)); },
    map: (x, a, c, d, e) => Math.trunc((x - a) * (e - d) / (c - a) + d), constrain: (x, a, c) => Math.min(c, Math.max(a, x)),
    abs: Math.abs, min: Math.min, max: Math.max, pow: Math.pow, sqrt: Math.sqrt, sq: x => x * x, sin: Math.sin, cos: Math.cos, tan: Math.tan, atan2: Math.atan2, floor: Math.floor, ceil: Math.ceil, round: Math.round, isnan: isNaN, isinf: x => !isFinite(x),
    bitRead: (x, i) => (x >> i) & 1, bitSet: (x, i) => x | (1 << i), bitClear: (x, i) => x & ~(1 << i), bitWrite: (x, i, v) => v ? x | (1 << i) : x & ~(1 << i), bit: i => 1 << i, lowByte: x => x & 255, highByte: x => (x >> 8) & 255,
    Serial: {
      begin(baud) { R.baud = baud; $('#serBaud').textContent = baud + ' baud'; if (baud !== b.baud && baud !== 9600 && baud !== 115200) warn('baud', `Velocidade incomum: ${baud}.`); },
      print(x, a) { serialWrite(fmtPrint(x, a)); }, println(x, a) { serialWrite((x === undefined ? '' : fmtPrint(x, a)) + '\n'); },
      write(x) { serialWrite(typeof x === 'number' ? String.fromCharCode(x) : String(x)); }, printf(f, ...a) { let i = 0; serialWrite(String(f).replace(/%(\.\d+)?[dfsicxu]/g, (m, p) => { const v = a[i++]; return m.endsWith('f') ? (+v).toFixed(p ? +p.slice(1) : 6) : m.endsWith('x') ? (+v).toString(16) : m.endsWith('c') ? String.fromCharCode(v) : String(v); })); },
      available() { return R.serIn.length; }, read() { return R.serIn.length ? R.serIn.shift() : -1; }, peek() { return R.serIn.length ? R.serIn[0] : -1; },
      readString() { const s = String.fromCharCode(...R.serIn); R.serIn = []; return s; },
      readStringUntil(t) { t = typeof t === 'number' ? t : String(t).charCodeAt(0); const i = R.serIn.indexOf(t); const part = i < 0 ? R.serIn.splice(0) : R.serIn.splice(0, i + 1).slice(0, -1); return String.fromCharCode(...part); },
      parseInt() { const s = api.Serial.readString(); const m = s.match(/-?\d+/); return m ? +m[0] : 0; }, parseFloat() { const s = api.Serial.readString(); const m = s.match(/-?\d+(\.\d+)?/); return m ? +m[0] : 0; },
      flush() {}, setTimeout() {}, end() {}
    },
    Wire: { begin() {}, setClock() {} },
    WiFi: { _t: 0, mode() {}, begin(s) { this._t = performance.now() + 1800; sys(`(simulação) Conectando à rede "${s}"…`, 'sys'); }, status() { return this._t && performance.now() > this._t ? 3 : 6; }, localIP() { return { ip: '192.168.0.42', toString() { return this.ip; } }; }, RSSI() { return -58; }, disconnect() {}, macAddress() { return '24:6F:28:AA:BB:CC'; } },
    Servo: class { attach(n) { this.p = ps(n); if (this.p) { this.p.mode = 'OUTPUT'; this.p.servo = 90; R.dirty = true; } } write(a) { if (this.p) { this.p.servo = clamp(Math.round(+a), 0, 180); R.dirty = true; } } writeMicroseconds(us) { this.write((us - 1000) / 1000 * 180); } read() { return this.p ? this.p.servo : 0; } attached() { return !!this.p; } detach() { if (this.p) this.p.servo = null; } },
    LiquidCrystal_I2C: class { constructor(addr = 0x27, c = 16, r = 2) { this.c = c; this.r = r; this.clear(); this.bl = false; this.ok = false; R.lcds.push(this); } init() { this.ok = true; R.dirty = true; } begin() { this.ok = true; R.dirty = true; } backlight() { this.bl = true; R.dirty = true; } noBacklight() { this.bl = false; R.dirty = true; } clear() { this.buf = Array.from({ length: this.r }, () => Array(this.c).fill(' ')); this.cx = 0; this.cy = 0; R.dirty = true; } home() { this.cx = 0; this.cy = 0; } setCursor(x, y) { this.cx = +x; this.cy = +y; } print(x, a) { const s = fmtPrint(x, a); for (const ch of s) { if (this.cy < this.r && this.cx < this.c && this.cx >= 0) this.buf[this.cy][this.cx] = ch; this.cx++; } R.dirty = true; return s.length; } write(x) { return this.print(typeof x === 'number' ? String.fromCharCode(x) : x); } display() {} noDisplay() {} blink() {} noBlink() {} cursor() {} noCursor() {} createChar() {} scrollDisplayLeft() {} scrollDisplayRight() {} },
    DHT: class { constructor(n) { this.n = n; } begin() {} _f() { const e = evaluate(); const k = key(this.n); const nt = k && e.net('board', k); return S.parts.find(p => p.t === 'dht22' && e.net(p.id, 'DAT') === nt && e.powered(p, 'VCC', 'GND')); } readTemperature(f) { const p = this._f(); if (!p) return NaN; const t = Math.round(p.props.temp * 10) / 10; return f ? t * 9 / 5 + 32 : t; } readHumidity() { const p = this._f(); return p ? Math.round(p.props.hum * 10) / 10 : NaN; } computeHeatIndex(t) { return t; } },
    Adafruit_SSD1306: class { constructor(w = 128, h = 64) { this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.x = this.cv.getContext('2d'); this.ts = 1; this.cx = 0; this.cy = 0; this.col = 1; this.shown = null; this.clearDisplay(); R.oleds.push(this); } begin() { return true; } clearDisplay() { this.x.fillStyle = '#000'; this.x.fillRect(0, 0, this.cv.width, this.cv.height); this.cx = 0; this.cy = 0; } setTextSize(n) { this.ts = +n || 1; } setTextColor(c) { this.col = c; } setCursor(x, y) { this.cx = +x; this.cy = +y; } setRotation() {} invertDisplay() {} dim() {} _c(c) { return (c === undefined ? 1 : c) ? '#9FD7FF' : '#000'; } print(v, a) { const s = fmtPrint(v, a); this.x.font = `${8 * this.ts}px monospace`; this.x.textBaseline = 'top'; this.x.fillStyle = this._c(this.col); for (const ch of s) { if (ch === '\n') { this.cx = 0; this.cy += 8 * this.ts; continue; } this.x.fillText(ch, this.cx, this.cy); this.cx += 6 * this.ts; } } println(v, a) { this.print((v === undefined ? '' : fmtPrint(v, a)) + '\n'); } write(c) { this.print(typeof c === 'number' ? String.fromCharCode(c) : c); } display() { this.shown = this.cv.toDataURL(); R.dirty = true; } drawPixel(x, y, c) { this.x.fillStyle = this._c(c); this.x.fillRect(x, y, 1, 1); } drawLine(a, b, c, d, col) { this.x.strokeStyle = this._c(col); this.x.lineWidth = 1; this.x.beginPath(); this.x.moveTo(a + .5, b + .5); this.x.lineTo(c + .5, d + .5); this.x.stroke(); } drawRect(x, y, w, h, c) { this.x.strokeStyle = this._c(c); this.x.strokeRect(x + .5, y + .5, w - 1, h - 1); } fillRect(x, y, w, h, c) { this.x.fillStyle = this._c(c); this.x.fillRect(x, y, w, h); } drawCircle(x, y, r, c) { this.x.strokeStyle = this._c(c); this.x.beginPath(); this.x.arc(x, y, r, 0, Math.PI * 2); this.x.stroke(); } fillCircle(x, y, r, c) { this.x.fillStyle = this._c(c); this.x.beginPath(); this.x.arc(x, y, r, 0, Math.PI * 2); this.x.fill(); } width() { return this.cv.width; } height() { return this.cv.height; } }
  };
  delete api.true;
  return api;
}
function friendly(msg) {
  return msg.replace(/^Unexpected token '?(.+?)'?$/, 'Símbolo inesperado: $1. Confira ponto e vírgula, parênteses e chaves.')
    .replace(/^Unexpected end of input$/, 'O código terminou antes da hora: falta fechar uma chave } ou parêntese ).')
    .replace(/^(\w+) is not defined$/, '"$1" não foi declarado. Confira o nome (maiúsculas contam) ou declare a variável.')
    .replace(/^Unexpected identifier '?(\w+)'?$/, 'Palavra inesperada: "$1". Talvez falte um ponto e vírgula na linha anterior.')
    .replace(/^Identifier '(\w+)' has already been declared$/, '"$1" foi declarado duas vezes.')
    .replace(/^(.+) is not a function$/, '"$1" não é uma função conhecida no simulador.')
    .replace(/^Cannot read properties of (undefined|null) \(reading '(.+)'\)$/, 'Tentou usar "$2" de algo que não existe (vetor fora do tamanho?).');
}
let lineOffset = null;
function getOffset(prefix) {
  if (lineOffset != null) return lineOffset;
  try { new AsyncFunction('__A', prefix + 'throw new Error("x")')({}).catch(e => { const m = String(e.stack).match(/<anonymous>:(\d+):/); lineOffset = m ? +m[1] - 1 : 3; }); } catch (e) { lineOffset = 3; }
  return 3;
}
function errLine(e) { const m = String(e && e.stack).match(/<anonymous>:(\d+):\d+/); return m ? +m[1] - (lineOffset != null ? lineOffset : 3) : null; }
function balance(src) {
  const s = src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, '');
  const st = []; const pairs = { ')': '(', '}': '{', ']': '[' }; let line = 1;
  for (const ch of s) { if (ch === '\n') line++; if ('({['.includes(ch)) st.push([ch, line]); else if (pairs[ch]) { const t = st.pop(); if (!t || t[0] !== pairs[ch]) return [`"${ch}" sem abertura correspondente.`, line]; } }
  if (st.length) { const t = st.pop(); return [`"${t[0]}" aberto e nunca fechado.`, t[1]]; }
  // ponto e vírgula esquecido (o C++ exige, o simulador também)
  const L = src.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).split('\n').map(l => l.replace(/\/\/.*$/, '').replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""').trim());
  for (let i = 0; i < L.length; i++) {
    const l = L[i]; if (!l || l.startsWith('#')) continue;
    if (/[;{}),([:\\&|+\-*/%=<>!?.]$/.test(l) && !/\)$/.test(l)) continue;
    const head = l.replace(/^\}\s*/, '');
    if (/^(if|else|for|while|switch|do)\b/.test(head) || /^(case\b|default\s*:)/.test(head)) continue;
    let j = i + 1; while (j < L.length && !L[j]) j++;
    const nx = L[j] || '';
    if (/^[{).,?:&|+\-*/%=<>]/.test(nx)) continue;
    if (/^\}/.test(nx) && !/[(=]/.test(l)) continue;
    if (/\)$/.test(l) && /^[\w\s*&:<>,]+\([^;]*\)$/.test(l) && /^\{/.test(nx)) continue;
    if (/^(public|private|protected)\s*:/.test(l)) continue;
    return [`falta ponto e vírgula ( ; ) no fim da linha.`, i + 1];
  }
  return null;
}
async function start() {
  stopRun(true);
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; }
  const src = $('#edTa').value; markErr(null);
  $('#serOut').textContent = '';
  const bal = balance(src); if (bal) { sys(`✖ Erro na linha ${bal[1]}: ${bal[0]}`, 'err'); markErr(bal[1]); return; }
  if (!/\bvoid\s+setup\s*\(/.test(src) || !/\bvoid\s+loop\s*\(/.test(src)) { sys('✖ Todo programa Arduino precisa de void setup() e void loop().', 'err'); return; }
  let js; try { js = transpile(src); } catch (e) { sys('✖ Não consegui entender o código: ' + e.message, 'err'); return; }
  RUN = { running: true, stop: false, pins: {}, t0: performance.now(), lcds: [], oleds: [], serIn: [], waits: new Set(), dirty: true, baud: BD.baud };
  const api = makeAPI(); const names = Object.keys(api).filter(k => /^[A-Za-z_$][\w$]*$/.test(k));
  const prefix = `const {${names.join(',')}} = __A; {\n`;
  getOffset(prefix);
  let fn; try { fn = new AsyncFunction('__A', prefix + js + '\n;return {setup: typeof setup === "function" ? setup : null, loop: typeof loop === "function" ? loop : null};}'); }
  catch (e) { sys('✖ Erro de sintaxe: ' + friendly(e.message), 'err'); RUN.running = false; uiRun(); return; }
  uiRun(); sys(`▶ Executando na ${BD.n}…`, 'sys');
  const myRun = RUN;
  try {
    const m = await fn(api);
    await m.setup();
    while (!myRun.stop) { await m.loop(); await new Promise(r => setTimeout(r, 0)); }
  } catch (e) {
    if (e !== STOP && !myRun.stop) { const ln = errLine(e); sys(`✖ Erro${ln ? ' na linha ' + ln : ''}: ${friendly(e.message || String(e))}`, 'err'); if (ln) markErr(ln); }
  } finally { myRun.running = false; if (RUN === myRun) { uiRun(); render(); } }
}
function stopRun(quiet) {
  if (!RUN) return; const was = RUN.running; RUN.stop = true; RUN.waits.forEach(w => w()); RUN.waits.clear(); RUN.running = false;
  Object.values(RUN.pins).forEach(p => clearTimeout(p.tt)); RUN.pins = {}; RUN.lcds = []; RUN.oleds = [];
  S.parts.forEach(p => { p._spin = 0; });
  if (was && !quiet) sys('■ Parado.', 'sys');
  uiRun(); render();
}
function uiRun() { const r = RUN && RUN.running; $('#bbRun').disabled = !!r; $('#bbStop').disabled = !r; $('#bbRun').innerHTML = r ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>Executando' : '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>Executar'; }
// laço de animação
let lastT = 0;
(function anim(t) {
  requestAnimationFrame(anim);
  if ($('#v-bancada').hidden || !S) return;
  if (t - lastT < 45) return; const dt = (t - lastT) / 1000; lastT = t;
  if (RUN && RUN.running) {
    let spin = false; S.parts.forEach(p => { if (p.t === 'motor' && EV && EV.st[p.id] && EV.st[p.id].speed) { p._spin = ((p._spin || 0) + EV.st[p.id].speed * 900 * dt) % 360; spin = true; } });
    render();
  }
})(0);

/* =================== EDITOR =================== */
const ta = $('#edTa'), hlEl = $('#edHl'), gut = $('#edGut');
const KW = 'void|int|float|double|long|short|unsigned|signed|char|bool|boolean|byte|word|String|const|static|volatile|if|else|for|while|do|switch|case|default|break|continue|return|true|false|struct|class|new|sizeof|uint8_t|uint16_t|uint32_t|int8_t|int16_t|int32_t|size_t|auto';
const CONSTS = 'HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP|LED_BUILTIN|A\\d|HEX|DEC|BIN|DHT22|DHT11|WL_CONNECTED|MSBFIRST|LSBFIRST';
function hlCpp(code) {
  const re = new RegExp(`(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)|("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*')|(#\\w+(?:\\s*<[^>\\n]*>)?)|\\b(${KW})\\b|\\b(${CONSTS})\\b|\\b(\\d+(?:\\.\\d+)?|0x[0-9A-Fa-f]+|0b[01]+|B[01]{8})\\b|\\b([A-Za-z_]\\w*)(?=\\s*\\()`, 'g');
  let out = '', last = 0, m;
  while ((m = re.exec(code))) { out += esc(code.slice(last, m.index)); const cls = m[1] ? 'cm' : m[2] ? 'st' : m[3] ? 'pp' : m[4] ? 'kw' : m[5] ? 'ct' : m[6] ? 'nu' : 'fn'; out += `<span class="${cls}">${esc(m[0])}</span>`; last = re.lastIndex; }
  return out + esc(code.slice(last)) + '\n';
}
let errLineN = null;
function markErr(n) { errLineN = n; refreshEd(); }
function refreshEd() {
  hlEl.innerHTML = hlCpp(ta.value);
  const n = ta.value.split('\n').length; let g = ''; for (let i = 1; i <= n; i++) g += `<div${i === errLineN ? ' class="err"' : ''}>${i}</div>`; gut.innerHTML = g;
  syncScroll();
}
function syncScroll() { hlEl.scrollTop = ta.scrollTop; hlEl.scrollLeft = ta.scrollLeft; gut.scrollTop = ta.scrollTop; }
ta.addEventListener('input', () => { S.code = ta.value; if (errLineN) errLineN = null; refreshEd(); save(); });
ta.addEventListener('scroll', syncScroll);
ta.addEventListener('keydown', e => {
  if (e.key === 'Tab') { e.preventDefault(); document.execCommand('insertText', false, '  '); }
  else if (e.key === 'Enter') { const s = ta.selectionStart; const ln = ta.value.slice(0, s).split('\n').pop(); const ind = (ln.match(/^\s*/) || [''])[0] + (/\{\s*$/.test(ln) ? '  ' : ''); e.preventDefault(); document.execCommand('insertText', false, '\n' + ind); }
  else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); start(); }
});
$('#bbCopy').addEventListener('click', e => copyText(ta.value, e.currentTarget));
$('#serClr').addEventListener('click', () => { $('#serOut').textContent = ''; });
$('#serForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#serIn').value; if (!RUN || !RUN.running) { toast('Execute o programa para enviar dados pela serial.'); return; } for (const ch of v + '\n') RUN.serIn.push(ch.charCodeAt(0)); serialWrite('» ' + v + '\n', 'you'); $('#serIn').value = ''; });

/* =================== EXEMPLOS =================== */
const EX = [
 { id: 'blink', n: 'Pisca LED', b: 'uno', parts: [['r1', 'resistor', 60, -95], ['l1', 'led', 175, -150]], wires: [['B', 'D13', 'r1', '1', '#FB8C00'], ['r1', '2', 'l1', 'A', '#FB8C00'], ['l1', 'K', 'B', 'GND~1', '#212121']],
   code: `// Pisca um LED ligado ao pino 13\nconst int LED = 13;\n\nvoid setup() {\n  pinMode(LED, OUTPUT);\n  Serial.begin(9600);\n  Serial.println("Pisca-pisca iniciado");\n}\n\nvoid loop() {\n  digitalWrite(LED, HIGH);  // acende\n  delay(500);\n  digitalWrite(LED, LOW);   // apaga\n  delay(500);\n}\n` },
 { id: 'semaforo', n: 'Semáforo', b: 'uno', parts: [['r1', 'resistor', 40, -70], ['r2', 'resistor', 40, -115], ['r3', 'resistor', 40, -160], ['l1', 'led', 180, -200], ['l2', 'led', 230, -200], ['l3', 'led', 280, -200]],
   wires: [['B', 'D12', 'r1', '1', '#E53935'], ['B', 'D11', 'r2', '1', '#FDD835'], ['B', 'D10', 'r3', '1', '#43A047'], ['r1', '2', 'l1', 'A', '#E53935'], ['r2', '2', 'l2', 'A', '#FDD835'], ['r3', '2', 'l3', 'A', '#43A047'], ['l1', 'K', 'B', 'GND~1', '#212121'], ['l2', 'K', 'B', 'GND~1', '#212121'], ['l3', 'K', 'B', 'GND~1', '#212121']],
   props: { l2: { color: '#FFCC00' }, l3: { color: '#34C759' } },
   code: `// Semáforo com três LEDs\nconst int VERMELHO = 12, AMARELO = 11, VERDE = 10;\n\nvoid setup() {\n  pinMode(VERMELHO, OUTPUT);\n  pinMode(AMARELO, OUTPUT);\n  pinMode(VERDE, OUTPUT);\n}\n\nvoid acende(int pino, int tempo) {\n  digitalWrite(pino, HIGH);\n  delay(tempo);\n  digitalWrite(pino, LOW);\n}\n\nvoid loop() {\n  acende(VERDE, 3000);\n  acende(AMARELO, 1000);\n  acende(VERMELHO, 3000);\n}\n` },
 { id: 'botao', n: 'Botão acende LED', b: 'uno', parts: [['r1', 'resistor', 40, -95], ['l1', 'led', 150, -150], ['b1', 'button', 255, -110]], wires: [['B', 'D13', 'r1', '1', '#FB8C00'], ['r1', '2', 'l1', 'A', '#FB8C00'], ['l1', 'K', 'B', 'GND~1', '#212121'], ['B', 'D2', 'b1', '2', '#1E88E5'], ['b1', '1', 'B', 'GND~1', '#212121']],
   code: `// Segure o botão (aqui ou no painel de controles) para acender o LED\nconst int BOTAO = 2;\nconst int LED = 13;\nint apertos = 0;\nbool antes = false;\n\nvoid setup() {\n  pinMode(BOTAO, INPUT_PULLUP);  // solto = HIGH, apertado = LOW\n  pinMode(LED, OUTPUT);\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  bool apertado = digitalRead(BOTAO) == LOW;\n  digitalWrite(LED, apertado ? HIGH : LOW);\n  if (apertado && !antes) {\n    apertos++;\n    Serial.print("Apertos: ");\n    Serial.println(apertos);\n  }\n  antes = apertado;\n  delay(20);\n}\n` },
 { id: 'pot', n: 'Potenciômetro controla brilho', b: 'uno', parts: [['r1', 'resistor', 80, -95], ['l1', 'led', 190, -150], ['p1', 'pot', 105, 240]], wires: [['B', 'D9', 'r1', '1', '#FB8C00'], ['r1', '2', 'l1', 'A', '#FB8C00'], ['l1', 'K', 'B', 'GND~1', '#212121'], ['p1', '1', 'B', 'GND~2', '#212121'], ['p1', '3', 'B', '5V', '#E53935'], ['p1', 'W', 'B', 'A0', '#FDD835']],
   code: `// Gire o potenciômetro para mudar o brilho do LED (PWM)\nconst int POT = A0;\nconst int LED = 9;   // pino com PWM (~)\n\nvoid setup() {\n  pinMode(LED, OUTPUT);\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  int leitura = analogRead(POT);              // 0 a 1023\n  int brilho = map(leitura, 0, 1023, 0, 255);  // 0 a 255\n  analogWrite(LED, brilho);\n  Serial.print("Leitura: ");\n  Serial.print(leitura);\n  Serial.print("  Brilho: ");\n  Serial.println(brilho);\n  delay(200);\n}\n` },
 { id: 'ldr', n: 'Luz automática (LDR)', b: 'uno', parts: [['r1', 'resistor', 40, -95], ['l1', 'led', 150, -150], ['s1', 'ldr', 130, 240]], wires: [['B', 'D13', 'r1', '1', '#FB8C00'], ['r1', '2', 'l1', 'A', '#FB8C00'], ['l1', 'K', 'B', 'GND~1', '#212121'], ['s1', 'VCC', 'B', '5V', '#E53935'], ['s1', 'GND', 'B', 'GND~2', '#212121'], ['s1', 'AO', 'B', 'A0', '#FDD835']],
   code: `// Acende o LED quando escurece. Mude a luz no painel de controles.\nconst int SENSOR = A0;\nconst int LUZ = 13;\nconst int LIMITE = 600;   // acima disso está escuro\n\nvoid setup() {\n  pinMode(LUZ, OUTPUT);\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  int valor = analogRead(SENSOR);\n  Serial.println(valor);\n  if (valor > LIMITE) {\n    digitalWrite(LUZ, HIGH);   // escuro: acende\n  } else {\n    digitalWrite(LUZ, LOW);\n  }\n  delay(300);\n}\n` },
 { id: 'servo', n: 'Servo com potenciômetro', b: 'uno', parts: [['m1', 'servo', 160, -120], ['p1', 'pot', 105, 240]], wires: [['m1', 'SIG', 'B', 'D9', '#FB8C00'], ['m1', 'V+', 'B', '5V', '#E53935'], ['m1', 'GND', 'B', 'GND~1', '#7B4A21'], ['p1', '1', 'B', 'GND~2', '#212121'], ['p1', '3', 'B', '5V', '#E53935'], ['p1', 'W', 'B', 'A0', '#FDD835']],
   code: `#include <Servo.h>\n\nServo motor;\n\nvoid setup() {\n  motor.attach(9);\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  int leitura = analogRead(A0);\n  int angulo = map(leitura, 0, 1023, 0, 180);\n  motor.write(angulo);\n  Serial.print("Angulo: ");\n  Serial.println(angulo);\n  delay(50);\n}\n` },
 { id: 'lcd', n: 'Termômetro com LCD', b: 'uno', parts: [['d1', 'lcd', 220, 235], ['t1', 'lm35', 95, 240]], wires: [['d1', 'GND', 'B', 'GND~3', '#212121'], ['d1', 'VCC', 'B', '5V', '#E53935'], ['d1', 'SDA', 'B', 'A4', '#1E88E5'], ['d1', 'SCL', 'B', 'A5', '#FDD835'], ['t1', '+V', 'B', '5V', '#E53935'], ['t1', 'OUT', 'B', 'A0', '#43A047'], ['t1', 'GND', 'B', 'GND~2', '#212121']],
   code: `#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\n\nLiquidCrystal_I2C lcd(0x27, 16, 2);\n\nvoid setup() {\n  lcd.init();\n  lcd.backlight();\n  lcd.setCursor(0, 0);\n  lcd.print("Termometro LM35");\n}\n\nvoid loop() {\n  int leitura = analogRead(A0);\n  float volts = leitura * 5.0 / 1023.0;\n  float celsius = volts * 100.0;   // 10 mV por grau\n  lcd.setCursor(0, 1);\n  lcd.print("Temp: ");\n  lcd.print(celsius, 1);\n  lcd.print(" C   ");\n  delay(500);\n}\n` },
 { id: 'dht', n: 'Temperatura e umidade (DHT22)', b: 'uno', parts: [['h1', 'dht22', 250, -150]], wires: [['h1', 'VCC', 'B', '5V', '#E53935'], ['h1', 'DAT', 'B', 'D2', '#43A047'], ['h1', 'GND', 'B', 'GND~1', '#212121']],
   code: `#include <DHT.h>\n\nDHT dht(2, DHT22);\n\nvoid setup() {\n  Serial.begin(9600);\n  dht.begin();\n}\n\nvoid loop() {\n  float t = dht.readTemperature();\n  float u = dht.readHumidity();\n  if (isnan(t) || isnan(u)) {\n    Serial.println("Falha ao ler o DHT22. Confira as ligacoes.");\n  } else {\n    Serial.print("Temperatura: ");\n    Serial.print(t);\n    Serial.print(" C   Umidade: ");\n    Serial.print(u);\n    Serial.println(" %");\n  }\n  delay(2000);\n}\n` },
 { id: 're', n: 'Sensor de ré (HC-SR04 + buzzer)', b: 'uno', parts: [['u1', 'hcsr04', 110, -150], ['z1', 'buzzer', 255, -110]], wires: [['u1', 'VCC', 'B', '5V', '#E53935'], ['u1', 'TRIG', 'B', 'D9', '#1E88E5'], ['u1', 'ECHO', 'B', 'D10', '#43A047'], ['u1', 'GND', 'B', 'GND~1', '#212121'], ['z1', '+', 'B', 'D8', '#FB8C00'], ['z1', '-', 'B', 'GND~1', '#212121']],
   code: `// Quanto mais perto, mais rápido o bip. Mude a distância no painel.\nconst int TRIG = 9, ECHO = 10, BUZZER = 8;\n\nvoid setup() {\n  pinMode(TRIG, OUTPUT);\n  pinMode(ECHO, INPUT);\n  Serial.begin(9600);\n}\n\nlong medirDistancia() {\n  digitalWrite(TRIG, LOW);\n  delayMicroseconds(2);\n  digitalWrite(TRIG, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(TRIG, LOW);\n  long duracao = pulseIn(ECHO, HIGH);\n  return duracao / 58;   // ida e volta do som\n}\n\nvoid loop() {\n  long cm = medirDistancia();\n  Serial.print(cm);\n  Serial.println(" cm");\n  if (cm < 100) {\n    tone(BUZZER, 1500, 80);\n    delay(cm * 6 + 40);\n  } else {\n    noTone(BUZZER);\n    delay(200);\n  }\n}\n` },
 { id: 'pir', n: 'Alarme com sensor de presença', b: 'uno', parts: [['s1', 'pir', 230, -150], ['r1', 'resistor', 30, -95], ['l1', 'led', 140, -150], ['z1', 'buzzer', 300, 240]],
   wires: [['s1', 'VCC', 'B', '5V', '#E53935'], ['s1', 'OUT', 'B', 'D2', '#43A047'], ['s1', 'GND', 'B', 'GND~1', '#212121'], ['B', 'D13', 'r1', '1', '#FB8C00'], ['r1', '2', 'l1', 'A', '#FB8C00'], ['l1', 'K', 'B', 'GND~1', '#212121'], ['z1', '+', 'B', 'D8', '#1E88E5'], ['z1', '-', 'B', 'GND~3', '#212121']],
   code: `const int PIR = 2, LED = 13, BUZZER = 8;\n\nvoid setup() {\n  pinMode(PIR, INPUT);\n  pinMode(LED, OUTPUT);\n  Serial.begin(9600);\n  Serial.println("Alarme armado");\n}\n\nvoid loop() {\n  if (digitalRead(PIR) == HIGH) {\n    Serial.println("Movimento detectado!");\n    for (int i = 0; i < 3; i++) {\n      digitalWrite(LED, HIGH);\n      tone(BUZZER, 2000);\n      delay(150);\n      digitalWrite(LED, LOW);\n      noTone(BUZZER);\n      delay(150);\n    }\n  }\n  delay(100);\n}\n` },
 { id: 'rgb', n: 'LED RGB arco-íris', b: 'uno', parts: [['r1', 'resistor', 40, -70], ['r2', 'resistor', 40, -110], ['r3', 'resistor', 40, -150], ['c1', 'rgb', 200, -200]],
   wires: [['B', 'D9', 'r1', '1', '#E53935'], ['B', 'D10', 'r2', '1', '#43A047'], ['B', 'D11', 'r3', '1', '#1E88E5'], ['r1', '2', 'c1', 'R', '#E53935'], ['r2', '2', 'c1', 'G', '#43A047'], ['r3', '2', 'c1', 'B', '#1E88E5'], ['c1', 'K', 'B', 'GND~1', '#212121']],
   code: `const int R = 9, G = 10, B = 11;\n\nvoid cor(int r, int g, int b) {\n  analogWrite(R, r);\n  analogWrite(G, g);\n  analogWrite(B, b);\n}\n\nvoid setup() {\n  pinMode(R, OUTPUT);\n  pinMode(G, OUTPUT);\n  pinMode(B, OUTPUT);\n}\n\nvoid loop() {\n  for (int i = 0; i < 256; i += 5) { cor(255 - i, i, 0); delay(20); }\n  for (int i = 0; i < 256; i += 5) { cor(0, 255 - i, i); delay(20); }\n  for (int i = 0; i < 256; i += 5) { cor(i, 0, 255 - i); delay(20); }\n}\n` },
 { id: 'seg', n: 'Contador no display 7 segmentos', b: 'uno', parts: [['d1', 'seg7', 200, -190], ['r1', 'resistor', 330, -60]],
   wires: [['d1', 'a', 'B', 'D2', '#E53935'], ['d1', 'b', 'B', 'D3', '#FB8C00'], ['d1', 'c', 'B', 'D4', '#FDD835'], ['d1', 'd', 'B', 'D5', '#43A047'], ['d1', 'e', 'B', 'D6', '#1E88E5'], ['d1', 'f', 'B', 'D7', '#8E24AA'], ['d1', 'g', 'B', 'D8', '#F5F5F5'], ['d1', 'COM', 'r1', '1', '#212121'], ['r1', '2', 'B', 'GND~1', '#212121']],
   code: `// Display de catodo comum: segmentos a..g nos pinos 2..8\nconst byte DIGITOS[10] = {\n  B00111111, B00000110, B01011011, B01001111, B01100110,\n  B01101101, B01111101, B00000111, B01111111, B01101111\n};\n\nvoid setup() {\n  for (int p = 2; p <= 8; p++) {\n    pinMode(p, OUTPUT);\n  }\n}\n\nvoid mostra(int n) {\n  for (int s = 0; s < 7; s++) {\n    digitalWrite(2 + s, bitRead(DIGITOS[n], s));\n  }\n}\n\nvoid loop() {\n  for (int n = 0; n <= 9; n++) {\n    mostra(n);\n    delay(800);\n  }\n}\n` },
 { id: 'joy', n: 'Joystick no monitor serial', b: 'uno', parts: [['j1', 'joystick', 110, 240]], wires: [['j1', 'GND', 'B', 'GND~2', '#212121'], ['j1', '5V', 'B', '5V', '#E53935'], ['j1', 'VRx', 'B', 'A0', '#1E88E5'], ['j1', 'VRy', 'B', 'A1', '#43A047'], ['j1', 'SW', 'B', 'D2', '#FDD835']],
   code: `void setup() {\n  pinMode(2, INPUT_PULLUP);\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  int x = analogRead(A0);\n  int y = analogRead(A1);\n  bool botao = digitalRead(2) == LOW;\n  Serial.print("X: ");\n  Serial.print(x);\n  Serial.print("  Y: ");\n  Serial.print(y);\n  Serial.print("  Botao: ");\n  Serial.println(botao ? "apertado" : "solto");\n  delay(250);\n}\n` },
 { id: 'serial', n: 'Conversa pela serial', b: 'uno', parts: [['r1', 'resistor', 40, -95], ['l1', 'led', 150, -150]], wires: [['B', 'D13', 'r1', '1', '#FB8C00'], ['r1', '2', 'l1', 'A', '#FB8C00'], ['l1', 'K', 'B', 'GND~1', '#212121']],
   code: `// Digite "liga" ou "desliga" no monitor serial e aperte Enviar\nconst int LED = 13;\n\nvoid setup() {\n  pinMode(LED, OUTPUT);\n  Serial.begin(9600);\n  Serial.println("Comandos: liga, desliga");\n}\n\nvoid loop() {\n  if (Serial.available() > 0) {\n    String cmd = Serial.readStringUntil('\\n');\n    cmd.trim();\n    if (cmd == "liga") {\n      digitalWrite(LED, HIGH);\n      Serial.println("LED ligado");\n    } else if (cmd == "desliga") {\n      digitalWrite(LED, LOW);\n      Serial.println("LED desligado");\n    } else {\n      Serial.print("Nao entendi: ");\n      Serial.println(cmd);\n    }\n  }\n  delay(10);\n}\n` },
 { id: 'esp32', n: 'ESP32: Wi-Fi e LED da placa', b: 'esp32', parts: [['r1', 'resistor', 90, -95], ['l1', 'led', 200, -150]], wires: [['B', 'D4', 'r1', '1', '#FB8C00'], ['r1', '2', 'l1', 'A', '#FB8C00'], ['l1', 'K', 'B', 'GND~1', '#212121']],
   code: `#include <WiFi.h>\n\nconst int LED_PLACA = 2;   // LED azul da placa\nconst int LED_EXTERNO = 4;\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(LED_PLACA, OUTPUT);\n  pinMode(LED_EXTERNO, OUTPUT);\n  WiFi.begin("MinhaRede", "minhasenha");\n  Serial.print("Conectando");\n  while (WiFi.status() != WL_CONNECTED) {\n    delay(300);\n    Serial.print(".");\n  }\n  Serial.println();\n  Serial.print("Conectado! IP: ");\n  Serial.println(WiFi.localIP());\n}\n\nvoid loop() {\n  digitalWrite(LED_PLACA, HIGH);\n  digitalWrite(LED_EXTERNO, LOW);\n  delay(500);\n  digitalWrite(LED_PLACA, LOW);\n  digitalWrite(LED_EXTERNO, HIGH);\n  delay(500);\n}\n` },
 { id: 'esp32oled', n: 'ESP32: tela OLED', b: 'esp32', parts: [['o1', 'oled', 150, 250], ['p1', 'pot', 40, 250]], wires: [['o1', 'GND', 'B', 'GND~2', '#212121'], ['o1', 'VCC', 'B', 'VIN', '#E53935'], ['o1', 'SDA', 'B', 'D21', '#1E88E5'], ['o1', 'SCL', 'B', 'D22', '#FDD835'], ['p1', '1', 'B', 'GND~2', '#212121'], ['p1', '3', 'B', '3V3', '#E53935'], ['p1', 'W', 'B', 'D34', '#43A047']],
   code: `#include <Wire.h>\n#include <Adafruit_SSD1306.h>\n\nAdafruit_SSD1306 tela(128, 64, &Wire, -1);\n\nvoid setup() {\n  tela.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n}\n\nvoid loop() {\n  int valor = analogRead(34);          // 0 a 4095 no ESP32\n  int barra = map(valor, 0, 4095, 0, 118);\n  tela.clearDisplay();\n  tela.setTextSize(1);\n  tela.setTextColor(WHITE);\n  tela.setCursor(0, 0);\n  tela.println("Voltaica Lab");\n  tela.setTextSize(2);\n  tela.setCursor(0, 18);\n  tela.print(valor);\n  tela.drawRect(0, 44, 122, 14, WHITE);\n  tela.fillRect(2, 46, barra, 10, WHITE);\n  tela.display();\n  delay(100);\n}\n` },
 { id: 'pico', n: 'Raspberry Pi Pico: dois LEDs', b: 'pico', parts: [['r1', 'resistor', 300, -95], ['l1', 'led', 410, -150]], wires: [['B', 'GP15', 'r1', '1', '#FB8C00'], ['r1', '2', 'l1', 'A', '#FB8C00'], ['l1', 'K', 'B', 'GND~4', '#212121']],
   code: `// Raspberry Pi Pico com o núcleo Arduino (C++)\nconst int LED_EXTERNO = 15;\n\nvoid setup() {\n  pinMode(LED_BUILTIN, OUTPUT);\n  pinMode(LED_EXTERNO, OUTPUT);\n  Serial.begin(115200);\n}\n\nvoid loop() {\n  digitalWrite(LED_BUILTIN, HIGH);\n  digitalWrite(LED_EXTERNO, LOW);\n  delay(400);\n  digitalWrite(LED_BUILTIN, LOW);\n  digitalWrite(LED_EXTERNO, HIGH);\n  delay(400);\n  Serial.print("Tempo ligado: ");\n  Serial.print(millis() / 1000.0);\n  Serial.println(" s");\n}\n` }
];
function loadExample(id) {
  const ex = EX.find(e => e.id === id); if (!ex) return;
  stopRun(true);
  BD = boardDef(ex.b); $('#bbBoard').value = ex.b;
  S = { board: ex.b, parts: [{ id: 'board', t: 'board', x: 0, y: 0, props: {} }], wires: [], code: ex.code, seq: 1 };
  const map = { B: 'board' };
  ex.parts.forEach(([ref, t, x, y]) => { const p = { id: nid(), t, x, y, props: JSON.parse(JSON.stringify(PT[t].props)) }; if (ex.props && ex.props[ref]) Object.assign(p.props, ex.props[ref]); map[ref] = p.id; S.parts.push(p); });
  ex.wires.forEach(([a, an, b, bn, c]) => S.wires.push({ id: 'w' + (S.seq++), a: { p: map[a], n: an }, b: { p: map[b], n: bn }, c }));
  sel = null; wireStart = null; ta.value = S.code; markErr(null); $('#serOut').textContent = '';
  fit(); afterChange(); boardChip();
  sys(`Exemplo "${ex.n}" carregado. Clique em Executar.`, 'sys');
}
$('#bbEx').innerHTML = '<option value="">Exemplos prontos…</option>' + BOARD_IDS.map(b => { const its = EX.filter(e => e.b === b); return its.length ? `<optgroup label="${boardDef(b).n}">${its.map(e => `<option value="${e.id}">${e.n}</option>`).join('')}</optgroup>` : ''; }).join('');
$('#bbEx').addEventListener('change', e => { if (e.target.value) loadExample(e.target.value); e.target.value = ''; });

/* =================== PLACA =================== */
const BLINK = b => `// ${boardDef(b).n}: pisca o LED da placa\nvoid setup() {\n  pinMode(LED_BUILTIN, OUTPUT);\n  Serial.begin(${boardDef(b).baud});\n}\n\nvoid loop() {\n  digitalWrite(LED_BUILTIN, HIGH);\n  delay(1000);\n  digitalWrite(LED_BUILTIN, LOW);\n  delay(1000);\n}\n`;
function boardChip() { $('#bbBoardChip').textContent = `${BD.n} · C++`; $('#serBaud').textContent = BD.baud + ' baud'; }
$('#bbBoard').innerHTML = BOARD_IDS.map(b => `<option value="${b}">${boardDef(b).n}</option>`).join('');
$('#bbBoard').addEventListener('change', e => {
  stopRun(true); BD = boardDef(e.target.value); S.board = BD.id;
  const valid = new Set(BD.pins.map(p => p.n)); const before = S.wires.length;
  S.wires = S.wires.filter(w => (w.a.p !== 'board' || valid.has(w.a.n)) && (w.b.p !== 'board' || valid.has(w.b.n)));
  boardChip(); afterChange();
  toast(`${BD.n} selecionada.${before !== S.wires.length ? ' Fios em pinos que não existem nela foram removidos.' : ''}`);
});
$('#bbRun').addEventListener('click', start);
$('#bbStop').addEventListener('click', () => stopRun());
$('#bbClear').addEventListener('click', () => { stopRun(true); S.parts = S.parts.filter(p => p.id === 'board'); S.wires = []; sel = null; afterChange(); toast('Bancada limpa. O código continua no editor.'); });
$('#bbNew').addEventListener('click', () => { stopRun(true); ta.value = BLINK(BD.id); S.code = ta.value; markErr(null); save(); toast('Código novo criado.'); });
$('#bbMute').addEventListener('change', e => { mute = !e.target.checked; sound(); });

/* =================== INÍCIO =================== */
window.benchAdd = function (t) {
  if (BOARD_IDS.includes(t)) { location.hash = '#bancada'; $('#bbBoard').value = t; $('#bbBoard').dispatchEvent(new Event('change')); return; }
  if (!PT[t]) return; location.hash = '#bancada'; setTimeout(() => addPart(t), 60);
};
window.benchHas = t => !!PT[t] || BOARD_IDS.includes(t);
const saved = store.get(KEY, null);
renderPal(''); uiRun();
if (saved && saved.parts && saved.parts.some(p => p.id === 'board')) { S = saved; S.parts = S.parts.filter(p => p.id === 'board' || PT[p.t]); BD = boardDef(S.board); $('#bbBoard').value = BD.id; ta.value = S.code || BLINK(BD.id); boardChip(); fit(); afterChange(); refreshEd(); }
else loadExample('blink');
let fitted = false;
document.addEventListener('viewchange', e => { if (e.detail === 'bancada') { if (!fitted) { fitted = true; requestAnimationFrame(fit); } render(); } else if (RUN && RUN.running) stopRun(); });
const st = $('#statBench'); if (st) st.textContent = `${Object.keys(PT).length} peças · 4 placas · ${EX.length} exemplos`;
})();
