/* Voltaica Lab — editor de planta elétrica residencial */
(function () {
'use strict';

const COLORS = ['#E4572E', '#2E86DE', '#16A085', '#D39E00', '#8E44AD', '#D35400', '#2BA84A', '#C2185B', '#3D7EA6', '#7CB342', '#8D6E63', '#5C6BC0'];
const COND = { F: ['Fase', '#D7263D'], N: ['Neutro', '#3FA7D6'], PE: ['Terra (PE)', '#2BA84A'], R: ['Retorno', '#9AA0A8'] };
const BRK = [6, 10, 16, 20, 25, 32, 40, 50, 63, 70, 80, 100];
const CABLE = [[1.5, 17.5], [2.5, 24], [4, 32], [6, 41], [10, 57], [16, 76], [25, 101], [35, 125]];
const TYPE_N = { ilum: 'Iluminação', tug: 'Tomadas (TUG)', tue: 'Uso específico (TUE)' };

function D(id, n, s, k, x) { return Object.assign({ id, n, s, k, w: 0, v: 0, wr: 0, h: 0, d: '' }, x || {}); }

const CAT = [
 { id: 'quadro', n: 'Quadro e entrada', items: [
  D('qdc', 'Quadro de distribuição (QDC)', 'qdc', 'fonte', { d: 'Recebe a energia do medidor e divide em circuitos protegidos por disjuntores, DR e DPS. A simulação parte daqui: tudo ligado a ele por eletrodutos recebe energia.' }),
  D('med', 'Medidor de energia', 'med', 'fonte', { d: 'Fica no padrão de entrada e é instalado pela concessionária. Registra o consumo em kWh.' }),
  D('cxp', 'Caixa de passagem', 'cxp', 'junc', { d: 'Caixa para emendas e mudanças de direção dos eletrodutos. Facilita puxar os fios em trechos longos.' }),
  D('terra', 'Haste de aterramento', 'terra', 'junc', { d: 'Haste de cobre cravada no solo. Liga o condutor de proteção (verde e amarelo) à terra e protege contra choques.' }),
  D('qcmd', 'Central de automação', 'equip', 'junc', { lbl: 'AUT', d: 'Painel com módulos de automação residencial, como relés Wi-Fi, controladores de cena e hub de sensores.' })
 ]},
 { id: 'tomadas', n: 'Tomadas', items: [
  D('tug10b', 'Tomada 10 A baixa (30 cm)', 'tom', 'tug', { w: 100, f: 'full', lbl: '10A', d: 'Tomada de uso geral (TUG) a 30 cm do piso. Para carregadores, TV, abajur e aparelhos pequenos.' }),
  D('tug10m', 'Tomada 10 A média (1,20 m)', 'tom', 'tug', { w: 100, f: 'half', lbl: '10A', d: 'Altura de bancada. Comum em cozinhas e escritórios, acima da pia ou da mesa.' }),
  D('tug10a', 'Tomada 10 A alta (2,20 m)', 'tom', 'tug', { w: 100, f: 'none', lbl: '10A', d: 'Perto do teto. Usada para TV na parede, roteador alto ou exaustor.' }),
  D('tug20', 'Tomada 20 A', 'tom', 'tug', { w: 600, f: 'full', lbl: '20A', d: 'Pino mais grosso (4,8 mm). Para micro-ondas, air fryer, máquina de lavar e outros aparelhos acima de 1.200 W.' }),
  D('tug2', 'Tomada dupla', 'tom2', 'tug', { w: 200, lbl: '2×10A', d: 'Dois módulos na mesma caixa 4×2. Conta como dois pontos de tomada.' }),
  D('tug3', 'Tomada tripla', 'tom3', 'tug', { w: 300, lbl: '3×10A', d: 'Três módulos na mesma caixa. Útil atrás da TV ou na bancada de trabalho.' }),
  D('tugusb', 'Tomada com USB', 'tom', 'tug', { w: 100, f: 'full', lbl: 'USB', d: 'Tomada com carregador USB embutido. Boa para cabeceiras e escrivaninhas.' }),
  D('tugpiso', 'Tomada de piso', 'tompiso', 'tug', { w: 100, lbl: 'piso', d: 'Embutida no piso, com tampa. Usada no meio da sala ou em escritórios.' }),
  D('tugext', 'Tomada externa IP65', 'tom', 'tug', { w: 100, f: 'full', lbl: 'IP65', d: 'Com tampa vedada contra chuva e poeira. Exige proteção por DR.' }),
  D('tue', 'Tomada de uso específico', 'tom', 'tue', { w: 1500, v: 220, f: 'full', lbl: 'TUE', d: 'Tomada dedicada a um único aparelho fixo. Sempre em circuito exclusivo.' })
 ]},
 { id: 'interruptores', n: 'Interruptores e comandos', items: [
  D('s1', 'Interruptor simples', 'int', 'int', { lbl: 'S', d: 'Liga e desliga uma lâmpada ou um grupo de lâmpadas a partir de um ponto. Interrompe a fase.' }),
  D('s2', 'Interruptor duplo', 'int', 'int', { lbl: 'S2', d: 'Duas teclas na mesma placa, para comandar dois grupos de luz separados.' }),
  D('s3', 'Interruptor triplo', 'int', 'int', { lbl: 'S3', d: 'Três teclas na mesma placa. Comum em salas com lustre, spots e fita LED.' }),
  D('sp', 'Interruptor paralelo (three-way)', 'int', 'int', { lbl: 'Sp', d: 'Usado em pares para comandar a mesma luz de dois lugares, como os dois lados de uma escada.' }),
  D('si', 'Interruptor intermediário', 'int', 'int', { lbl: 'Si', d: 'Fica entre dois paralelos para comandar a luz de três ou mais pontos, como corredores longos.' }),
  D('dim', 'Dimmer', 'int', 'int', { lbl: 'Dim', d: 'Controla a intensidade da luz. Use lâmpadas LED compatíveis com dimerização.' }),
  D('pres', 'Sensor de presença', 'pres', 'int', { d: 'Acende a luz quando detecta movimento e apaga após um tempo. Ótimo para garagens e corredores.' }),
  D('swifi', 'Interruptor inteligente Wi-Fi', 'int', 'int', { lbl: 'Wi', d: 'Comando pelo celular ou assistente de voz. Muitos modelos precisam de neutro na caixa.' }),
  D('foto', 'Relé fotocélula', 'int', 'int', { lbl: 'FC', d: 'Acende a iluminação externa ao anoitecer e apaga ao amanhecer.' }),
  D('puls', 'Pulsador de campainha', 'int', 'int', { lbl: 'P', d: 'Botão que fecha o contato só enquanto está pressionado. Comanda a campainha.' })
 ]},
 { id: 'luz', n: 'Iluminação', items: [
  D('luz', 'Ponto de luz no teto', 'luz', 'luz', { w: 100, wr: 9, h: 5, d: 'Ponto incandescente/LED no teto. A NBR 5410 pede pelo menos um ponto de luz no teto por cômodo.' }),
  D('plafon', 'Plafon LED', 'plafon', 'luz', { w: 100, wr: 18, h: 5, d: 'Luminária de sobrepor no teto, com luz difusa e uniforme.' }),
  D('spot', 'Spot embutido', 'spot', 'luz', { w: 50, wr: 5, h: 4, d: 'Luz pontual embutida no forro de gesso. Usada em grupos para destacar áreas.' }),
  D('arandela', 'Arandela', 'arandela', 'luz', { w: 60, wr: 7, h: 3, d: 'Luminária de parede. Luz indireta para corredores, cabeceiras e áreas externas.' }),
  D('pendente', 'Pendente', 'pend', 'luz', { w: 100, wr: 12, h: 4, d: 'Luminária suspensa por cabo, comum sobre mesas de jantar e bancadas.' }),
  D('lustre', 'Lustre', 'lustre', 'luz', { w: 200, wr: 30, h: 3, d: 'Luminária decorativa com várias lâmpadas. Verifique se o teto suporta o peso.' }),
  D('fita', 'Fita LED', 'fita', 'luz', { w: 60, wr: 14, h: 4, d: 'Iluminação linear em sancas, móveis e prateleiras. Funciona com fonte de 12 V ou 24 V.' }),
  D('tubo', 'Luminária tubular', 'tubo', 'luz', { w: 100, wr: 36, h: 6, d: 'Tubo LED T8 ou luminária linear. Comum em garagens, áreas de serviço e oficinas.' }),
  D('refl', 'Refletor externo', 'refl', 'luz', { w: 100, wr: 50, h: 8, d: 'Projetor de luz para fachadas, quintais e garagens. Use modelo IP65 ou superior.' }),
  D('bali', 'Balizador de jardim', 'bali', 'luz', { w: 50, wr: 5, h: 10, d: 'Luz baixa para marcar caminhos e degraus no jardim.' }),
  D('vent', 'Ventilador de teto', 'vent', 'luz', { w: 150, wr: 130, h: 6, d: 'Ventilador com ou sem luminária. Fica no ponto de luz do teto e costuma ter controle próprio.' }),
  D('smart', 'Lâmpada inteligente', 'luz', 'luz', { w: 100, wr: 10, h: 5, lbl: 'Wi', d: 'Lâmpada Wi-Fi ou Zigbee que muda de cor e intensidade pelo aplicativo.' })
 ]},
 { id: 'equip', n: 'Equipamentos (TUE)', items: [
  D('chuveiro', 'Chuveiro elétrico', 'equip', 'tue', { w: 5500, v: 220, wr: 5500, h: 0.6, lbl: 'CH', d: 'O maior consumidor da casa. Precisa de circuito exclusivo, cabo grosso e DR.' }),
  D('torneira', 'Torneira elétrica', 'equip', 'tue', { w: 4500, v: 220, wr: 4500, h: 0.3, lbl: 'TE', d: 'Aquece a água na hora, na pia da cozinha ou do banheiro. Circuito exclusivo.' }),
  D('ar9', 'Ar-condicionado 9.000 BTU', 'equip', 'tue', { w: 900, v: 220, wr: 820, h: 8, lbl: 'AC', d: 'Para ambientes de até cerca de 15 m². Modelos inverter gastam menos.' }),
  D('ar12', 'Ar-condicionado 12.000 BTU', 'equip', 'tue', { w: 1200, v: 220, wr: 1100, h: 8, lbl: 'AC', d: 'Para ambientes de 15 a 20 m², dependendo do sol e do número de pessoas.' }),
  D('forno', 'Forno elétrico de embutir', 'equip', 'tue', { w: 2000, v: 220, wr: 2000, h: 0.5, lbl: 'FO', d: 'Forno de embutir em gabinete. Ponto exclusivo com tomada 20 A ou ligação direta.' }),
  D('cooktop', 'Cooktop de indução', 'equip', 'tue', { w: 7000, v: 220, wr: 7000, h: 0.8, lbl: 'CK', d: 'Aquece a panela por indução magnética. Consome muito: exige cabo de 6 mm² ou mais.' }),
  D('micro', 'Micro-ondas', 'equip', 'tue', { w: 1400, v: 127, wr: 1400, h: 0.2, lbl: 'MO', d: 'Use tomada 20 A. Pode ficar num circuito de cozinha, mas o ideal é ter ponto próprio.' }),
  D('geladeira', 'Geladeira', 'equip', 'tue', { w: 250, v: 127, wr: 250, h: 5, lbl: 'GE', d: 'Liga e desliga o compressor ao longo do dia. Consumo típico de 30 a 60 kWh/mês.' }),
  D('lavalouca', 'Lava-louças', 'equip', 'tue', { w: 1500, v: 127, wr: 1500, h: 1, lbl: 'LL', d: 'Precisa de ponto de água, esgoto e tomada 20 A próximos.' }),
  D('lavadora', 'Máquina de lavar', 'equip', 'tue', { w: 1000, v: 127, wr: 600, h: 1, lbl: 'ML', d: 'Na área de serviço. Tomada 20 A, de preferência com DR.' }),
  D('secadora', 'Secadora de roupas', 'equip', 'tue', { w: 3000, v: 220, wr: 3000, h: 0.5, lbl: 'SC', d: 'Aparelho de alta potência com resistência. Circuito exclusivo.' }),
  D('portao', 'Motor de portão', 'equip', 'tue', { w: 400, v: 127, wr: 400, h: 0.1, lbl: 'MP', d: 'Motor deslizante ou basculante. Precisa de aterramento e proteção própria.' }),
  D('bomba', 'Bomba d\'água', 'equip', 'tue', { w: 750, v: 220, wr: 750, h: 1, lbl: 'BB', d: 'Pressurizador ou bomba de recalque para a caixa-d\'água. Circuito exclusivo.' }),
  D('wallbox', 'Carregador de carro elétrico', 'equip', 'tue', { w: 7400, v: 220, wr: 7400, h: 2, lbl: 'VE', d: 'Wallbox de 7,4 kW. Exige estudo de carga e, muitas vezes, aumento do padrão de entrada.' }),
  D('aquecedor', 'Aquecedor de ambiente', 'equip', 'tue', { w: 1500, v: 127, wr: 1500, h: 2, lbl: 'AQ', d: 'Aquecedor a óleo ou cerâmico. Alto consumo nos meses frios.' })
 ]},
 { id: 'dados', n: 'Rede, TV e comunicação', items: [
  D('rj45', 'Ponto de rede RJ45', 'sinal', 'sinal', { lbl: 'RJ', d: 'Cabo de rede (Cat 6) até o roteador ou switch. Mais estável que o Wi-Fi para TV e computador.' }),
  D('tv', 'Ponto de TV / antena', 'sinal', 'sinal', { lbl: 'TV', d: 'Cabo coaxial para antena ou TV por assinatura.' }),
  D('tel', 'Ponto de telefone', 'sinal', 'sinal', { lbl: 'TEL', d: 'Tomada RJ11 para telefone fixo ou interfone.' }),
  D('wifi', 'Roteador Wi-Fi', 'sinal', 'sinal', { w: 20, wr: 12, h: 24, lbl: 'Wi', d: 'Fica em local central e alto para espalhar melhor o sinal. Precisa de tomada perto.' }),
  D('interf', 'Interfone', 'sinal', 'sinal', { w: 10, wr: 3, h: 24, lbl: 'IF', d: 'Comunicação com o portão. Modelos com vídeo precisam de fonte própria.' }),
  D('camp', 'Campainha', 'sinal', 'sinal', { w: 10, wr: 1, h: 24, lbl: 'CP', d: 'Comandada pelo pulsador na entrada.' }),
  D('cftv', 'Câmera de segurança', 'sinal', 'sinal', { w: 10, wr: 6, h: 24, lbl: 'CAM', d: 'Câmera IP ou analógica. Muitas são alimentadas pelo próprio cabo de rede (PoE).' }),
  D('som', 'Caixa de som embutida', 'sinal', 'sinal', { lbl: 'SOM', d: 'Som ambiente no forro, ligado ao amplificador por cabo paralelo.' }),
  D('fech', 'Fechadura eletrônica', 'sinal', 'sinal', { w: 20, wr: 3, h: 24, lbl: 'FE', d: 'Abre com senha, biometria ou aplicativo. Algumas usam pilhas, outras são ligadas à rede.' })
 ]},
 { id: 'seg', n: 'Segurança', items: [
  D('fumaca', 'Detector de fumaça', 'seg', 'seg', { lbl: 'DF', d: 'Instalado no teto. Dispara alarme sonoro ao detectar fumaça. Existem modelos a pilha e ligados à rede.' }),
  D('gas', 'Detector de gás', 'seg', 'seg', { w: 5, wr: 2, h: 24, lbl: 'DG', d: 'Para cozinhas com gás de botijão ou encanado. Instale baixo (GLP) ou alto (gás natural).' }),
  D('ivp', 'Sensor infravermelho de alarme', 'seg', 'seg', { lbl: 'IVP', d: 'Detecta movimento e avisa a central de alarme.' }),
  D('mag', 'Sensor magnético de porta', 'seg', 'seg', { lbl: 'SM', d: 'Um ímã e um reed switch: abre a porta, o contato abre e a central dispara.' }),
  D('emerg', 'Luz de emergência', 'seg', 'seg', { w: 10, wr: 2, h: 24, lbl: 'LE', d: 'Acende sozinha quando falta energia. Tem bateria interna recarregável.' }),
  D('sirene', 'Sirene', 'seg', 'seg', { lbl: 'SI', d: 'Aviso sonoro da central de alarme.' }),
  D('central', 'Central de alarme', 'seg', 'seg', { w: 20, wr: 8, h: 24, lbl: 'CA', d: 'Recebe os sensores, liga a sirene e avisa pelo celular.' })
 ]},
 { id: 'solar', n: 'Energia solar', items: [
  D('painel', 'Módulo fotovoltaico 550 W', 'solar', 'gera', { gen: 550, d: 'Converte luz do sol em corrente contínua. Gera em média 65 kWh/mês no Brasil.' }),
  D('inversor', 'Inversor solar', 'inv', 'gera', { d: 'Converte a corrente contínua dos módulos em alternada (127/220 V) e sincroniza com a rede.' }),
  D('sbox', 'String box', 'equip', 'junc', { lbl: 'SB', d: 'Caixa com proteções do lado de corrente contínua: fusíveis, DPS e chave seccionadora.' }),
  D('bateria', 'Banco de baterias', 'equip', 'junc', { lbl: 'BAT', d: 'Armazena energia para usar à noite ou em quedas de energia (sistemas híbridos ou off-grid).' })
 ]}
];
const DEF = {}; const CATN = {};
CAT.forEach(c => { CATN[c.id] = c.n; c.items.forEach(d => { d.cat = c.id; DEF[d.id] = d; }); });
const ROT = new Set(['qdc', 'med', 'tom', 'tom2', 'tom3', 'arandela', 'fita', 'tubo', 'refl', 'solar', 'inv']);

/* ---------- Símbolos (inspirados na NBR 5444) ---------- */
const tri = (dx, f) => {
  const p = `M${dx} -15L${dx + 14} 12H${dx - 14}Z`;
  let s = `<path class="s-st" d="${p}"/>`;
  if (f === 'full') s += `<path class="s-fill" d="${p}"/>`;
  if (f === 'half') s += `<path class="s-fill" d="M${dx} -15V12H${dx - 14}Z"/>`;
  return s;
};
function sym(d) {
  const L = esc(d.lbl || '');
  switch (d.s) {
    case 'qdc': return '<rect class="s-st" x="-30" y="-17" width="60" height="34"/><path class="s-fill" d="M-30 17L30 -17V17Z"/>';
    case 'med': return '<rect class="s-st" x="-28" y="-17" width="56" height="34"/><text class="s-tx" y="1" style="font-size:12px">kWh</text>';
    case 'cxp': return '<rect class="s-st" x="-15" y="-15" width="30" height="30"/><path class="s-ln" d="M-15 -15L15 15M15 -15L-15 15"/>';
    case 'terra': return '<circle class="hitfill" r="1" fill="none"/><path class="s-ln" d="M0 -20V2M-18 2H18M-11 10H11M-5 18H5"/>';
    case 'tom': return tri(0, d.f || 'full');
    case 'tom2': return tri(-12, 'full') + tri(12, 'none');
    case 'tom3': return tri(-20, 'full') + tri(0, 'half') + tri(20, 'none');
    case 'tompiso': return '<rect class="s-st" x="-18" y="-18" width="36" height="36"/>' + '<path class="s-fill" d="M0 -10L10 8H-10Z"/>';
    case 'int': return `<circle class="s-st" r="15"/><text class="s-tx" style="font-size:${L.length > 2 ? 10 : 12}px">${L}</text>`;
    case 'pres': return '<circle class="s-st" r="15"/><path class="s-ln" d="M-5 -4a6 6 0 0 1 10 0M-9 -8a12 12 0 0 1 18 0" style="stroke-width:2.2"/><circle class="s-fill" cy="4" r="3.5"/>';
    case 'luz': return `<circle class="s-st" r="18"/><path class="s-ln" d="M-12.7 -12.7L12.7 12.7M12.7 -12.7L-12.7 12.7" style="stroke-width:2.4"/>` + (L ? `<text class="s-tx" y="31" style="font-size:10px">${L}</text>` : '');
    case 'plafon': return '<circle class="s-st" r="19"/><circle class="s-ln" r="11" style="stroke-width:2.4"/><circle class="s-fill" r="4"/>';
    case 'spot': return '<circle class="s-st" r="11"/><circle class="s-fill" r="4.5"/>';
    case 'arandela': return '<path class="s-st" d="M-17 0A17 17 0 0 1 17 0Z"/><path class="s-ln" d="M-22 0H22"/>';
    case 'pend': return '<circle class="s-st" r="17"/><circle class="s-fill" r="7"/><path class="s-ln" d="M0 -17V-7" style="stroke-width:2.2"/>';
    case 'lustre': { let s = '<circle class="s-st" r="12"/>'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; s += `<circle class="s-st" cx="${(22 * Math.cos(a)).toFixed(1)}" cy="${(22 * Math.sin(a)).toFixed(1)}" r="6" style="stroke-width:2.2"/>`; } return s; }
    case 'fita': return '<rect class="s-st" x="-44" y="-6" width="88" height="12" rx="3"/><path class="s-ln" d="M-36 0h8M-20 0h8M-4 0h8M12 0h8M28 0h8" style="stroke-width:3.5"/>';
    case 'tubo': return '<rect class="s-st" x="-42" y="-9" width="84" height="18"/><path class="s-ln" d="M-34 0H34" style="stroke-width:2.2"/>';
    case 'refl': return '<path class="s-st" d="M-16 -10H16L22 12H-22Z"/><path class="s-ln" d="M-10 18l-4 6M0 18v7M10 18l4 6" style="stroke-width:2.2"/>';
    case 'bali': return '<rect class="s-st" x="-12" y="-12" width="24" height="24"/><circle class="s-fill" r="5"/>';
    case 'vent': { let s = '<circle class="s-st" r="22"/>'; for (let i = 0; i < 3; i++) s += `<ellipse class="s-fill" rx="4.5" ry="12" transform="rotate(${i * 120}) translate(0 -10)" style="opacity:.85"/>`; return s + '<circle class="s-st" r="4" style="stroke-width:2"/>'; }
    case 'equip': return `<rect class="s-st" x="-23" y="-16" width="46" height="32" rx="4"/><text class="s-tx" style="font-size:${L.length > 2 ? 10.5 : 12.5}px">${L}</text>`;
    case 'sinal': return `<path class="s-st" d="M0 -20L20 0L0 20L-20 0Z"/><text class="s-tx" style="font-size:${L.length > 2 ? 9 : 11}px">${L}</text>`;
    case 'seg': return `<circle class="s-st" r="18" style="stroke-dasharray:5 3"/><text class="s-tx" style="font-size:${L.length > 2 ? 9.5 : 11}px">${L}</text>`;
    case 'solar': return '<rect class="s-st" x="-30" y="-19" width="60" height="38"/><path class="s-ln" d="M-15 -19V19M0 -19V19M15 -19V19M-30 0H30" style="stroke-width:1.8"/>';
    case 'inv': return '<rect class="s-st" x="-22" y="-18" width="44" height="36" rx="3"/><path class="s-ln" d="M-22 18L22 -18" style="stroke-width:1.5"/><text class="s-tx" x="-9" y="-6" style="font-size:10px">=</text><text class="s-tx" x="9" y="7" style="font-size:12px">~</text>';
  }
  return '<circle class="s-st" r="14"/>';
}
const lblBelow = d => (d.s === 'tom' || d.s === 'tom2' || d.s === 'tom3' || d.s === 'tompiso') && d.lbl ? `<text class="s-tx sm" y="27">${esc(d.lbl)}</text>` : '';

/* ---------- Estado ---------- */
const KEY = 'voltaica-planta-v1';
let S = null, sel = null, tool = 'sel', placing = null, wireFrom = null, qdcOn = true, tab = 'props';
let view = { x: -80, y: -80, w: 1060, h: 920 };
const opt = { snap: true, names: false };
const hist = [];
const svg = $('#plan');
const L = { rooms: $('#L-rooms'), glow: $('#L-glow'), wires: $('#L-wires'), items: $('#L-items'), over: $('#L-over') };
const side = $('#sideBody');

const blank = () => ({ rooms: [], doors: [], items: [], wires: [], circuits: [], seq: 1, tariff: 0.85 });
const nid = () => S.seq++;
const item = id => S.items.find(i => i.id === id);
const room = id => S.rooms.find(r => r.id === id);
const circ = id => S.circuits.find(c => c.id === id);
const cIndex = c => S.circuits.indexOf(c) + 1;
function snapshot() { hist.push(JSON.stringify(S)); if (hist.length > 80) hist.shift(); }
function undo() {
  if (!hist.length) { toast('Nada para desfazer'); return; }
  S = JSON.parse(hist.pop()); sel = null; wireFrom = null; renderAll(); toast('Desfeito');
}
let saveT;
function save() { clearTimeout(saveT); saveT = setTimeout(() => store.set(KEY, S), 300); }

const needsPower = d => d.k === 'luz' || d.k === 'tug' || d.k === 'tue' || d.w > 0;
const isSwitch = d => d.k === 'int';

/* ---------- Cômodos ---------- */
function roomType(r) {
  if (r.type && r.type !== 'auto') return r.type;
  const n = (r.n || '').toLowerCase();
  if (/banh|lavabo|wc|suíte banho/.test(n)) return 'banheiro';
  if (/coz|serv|lavand|copa|gourmet/.test(n)) return 'cozinha';
  if (/varand|garag|extern|jardim|quintal|área externa|terraço|sacada/.test(n)) return 'externo';
  return 'seco';
}
const RTYPE = { seco: 'Seco (sala, quarto)', cozinha: 'Cozinha / serviço', banheiro: 'Banheiro', externo: 'Externo / varanda' };
function roomAt(x, y) {
  for (let i = S.rooms.length - 1; i >= 0; i--) { const r = S.rooms[i]; if (x >= r.x - 12 && x <= r.x + r.w + 12 && y >= r.y - 12 && y <= r.y + r.h + 12) return r; }
  return null;
}
function roomCheck(r) {
  const area = r.w * r.h / 1e4, per = 2 * (r.w + r.h) / 100, t = roomType(r);
  const inside = S.items.filter(i => i.x >= r.x - 12 && i.x <= r.x + r.w + 12 && i.y >= r.y - 12 && i.y <= r.y + r.h + 12 && roomAt(i.x, i.y) === r);
  const luzVA = inside.filter(i => DEF[i.t].k === 'luz').reduce((s, i) => s + (+i.w || 0), 0);
  const luzMin = area <= 6 ? 100 : 100 + 60 * Math.floor((area - 6) / 4);
  const tugN = inside.filter(i => DEF[i.t].k === 'tug').reduce((s, i) => s + (DEF[i.t].s === 'tom2' ? 2 : DEF[i.t].s === 'tom3' ? 3 : 1), 0);
  let tugMin, rule;
  if (t === 'banheiro') { tugMin = 1; rule = '1 tomada perto do lavatório'; }
  else if (t === 'cozinha') { tugMin = Math.ceil(per / 3.5); rule = '1 a cada 3,5 m de perímetro'; }
  else if (t === 'externo') { tugMin = 1; rule = 'pelo menos 1'; }
  else { tugMin = area <= 6 ? 1 : Math.ceil(per / 5); rule = area <= 6 ? 'pelo menos 1 (até 6 m²)' : '1 a cada 5 m de perímetro'; }
  const hasLuz = inside.some(i => DEF[i.t].k === 'luz');
  return { area, per, t, luzVA, luzMin, tugN, tugMin, rule, hasLuz, inside };
}

/* ---------- Circuitos ---------- */
function mkCirc(type, n, v, tag) {
  const c = { id: nid(), n, type, v: v || 127, color: COLORS[S.circuits.length % COLORS.length], off: false, tag: tag || '' };
  S.circuits.push(c); return c;
}
function circLoad(c) { return S.items.filter(i => i.c === c.id).reduce((s, i) => s + (+i.w || 0), 0); }
function findOrMake(type, n, v, tag, add) {
  const limit = type === 'ilum' ? 1200 : 1800;
  const ok = S.circuits.filter(c => c.type === type && (c.tag || '') === (tag || ''));
  for (const c of ok) if (circLoad(c) + add <= limit) return c.id;
  return mkCirc(type, ok.length ? n + ' ' + (ok.length + 1) : n, v, tag).id;
}
function autoCircuit(d, it) {
  if (d.k === 'luz') return findOrMake('ilum', 'Iluminação', 127, '', +it.w || 0);
  if (d.k === 'tue') return mkCirc('tue', d.n, d.v || 127).id;
  if (d.k === 'tug' || ((d.k === 'sinal' || d.k === 'seg') && d.w > 0)) {
    const r = roomAt(it.x, it.y), t = r ? roomType(r) : 'seco';
    if (t === 'banheiro') return findOrMake('tug', 'TUG banheiro', 127, 'banheiro', +it.w || 0);
    if (t === 'cozinha') return findOrMake('tug', 'TUG cozinha e serviço', 127, 'cozinha', +it.w || 0);
    if (t === 'externo') return findOrMake('tug', 'TUG área externa', 127, 'externo', +it.w || 0);
    return findOrMake('tug', 'TUG geral', 127, 'seco', +it.w || 0);
  }
  return null;
}
function calcCirc(c) {
  const its = S.items.filter(i => i.c === c.id);
  const va = its.reduce((s, i) => s + (+i.w || 0), 0);
  const I = va / c.v;
  const In = BRK.find(b => b >= I) || null;
  const minS = c.type === 'ilum' ? 1.5 : 2.5;
  const cab = In ? CABLE.find(([s, iz]) => s >= minS && iz >= In) : null;
  const warns = [];
  const kinds = new Set(its.map(i => DEF[i.t].k));
  if (c.type === 'ilum' && (kinds.has('tug') || kinds.has('tue'))) warns.push(['bad', 'Iluminação e tomadas devem ficar em circuitos separados (NBR 5410).']);
  if (c.type === 'tug' && kinds.has('luz')) warns.push(['bad', 'Há lâmpadas num circuito de tomadas. Separe a iluminação.']);
  if (c.type === 'tue' && its.length > 1) warns.push(['warn', 'Circuito de uso específico deve alimentar um único aparelho.']);
  if ((c.type === 'ilum' || c.type === 'tug') && I > 16) warns.push(['warn', 'Corrente acima de 16 A. Considere dividir em dois circuitos.']);
  if (!In) warns.push(['bad', 'Carga alta demais para um circuito residencial comum.']);
  const wet = its.some(i => { const r = roomAt(i.x, i.y); return r && roomType(r) !== 'seco'; });
  const dr = c.type !== 'ilum' && (wet || c.type === 'tue');
  if (!its.length) warns.push(['', 'Nenhum ponto neste circuito ainda.']);
  return { its, va, I, In, cab, warns, dr, poles: c.v === 220 ? 'bipolar' : 'monopolar' };
}

/* ---------- Itens e fios ---------- */
function newItem(t, x, y) {
  const d = DEF[t];
  const it = { id: nid(), t, x, y, rot: 0, c: null, label: '', w: d.w, wr: d.wr, h: d.h, on: false, cmd: null };
  S.items.push(it); return it;
}
function addWire(a, b, silent) {
  if (a === b) return;
  if (S.wires.some(w => (w.a === a && w.b === b) || (w.a === b && w.b === a))) { if (!silent) toast('Esses dois itens já estão ligados'); return; }
  const A = item(a), B = item(b), da = DEF[A.t], db = DEF[B.t];
  let m = 'piso';
  if (da.k === 'luz' || db.k === 'luz') m = 'teto';
  else if (isSwitch(da) || isSwitch(db)) m = 'parede';
  S.wires.push({ id: nid(), a, b, m });
  const luz = da.k === 'luz' ? A : db.k === 'luz' ? B : null, sw = isSwitch(da) ? A : isSwitch(db) ? B : null;
  if (luz && sw && !luz.cmd) { luz.cmd = sw.id; if (!silent) toast(`${itemName(luz)} agora é comandada por ${itemName(sw)} (${letters()[sw.id]})`); }
}
function conductors(w) {
  const a = item(w.a), b = item(w.b); if (!a || !b) return [];
  const da = DEF[a.t], db = DEF[b.t];
  if (isSwitch(da) || isSwitch(db)) return ['F', 'R'];
  const load = [b, a].find(i => needsPower(DEF[i.t]));
  const c = load && circ(load.c);
  if (c && c.v === 220) return ['F', 'F', 'PE'];
  if (da.k === 'luz' && db.k === 'luz') return ['F', 'N', 'R'];
  return ['F', 'N', 'PE'];
}
function wireColor(w) {
  const a = item(w.a), b = item(w.b);
  const load = [b, a].find(i => i && needsPower(DEF[i.t]));
  const c = load && circ(load.c);
  return c ? c.color : 'var(--muted)';
}
const itemName = it => it.label || DEF[it.t].n;
function letters() {
  const m = {}; let n = 0;
  S.items.filter(i => isSwitch(DEF[i.t]) && S.items.some(l => l.cmd === i.id)).forEach(s => { m[s.id] = String.fromCharCode(97 + (n++ % 26)); });
  return m;
}

/* ---------- Simulação ---------- */
function energy() {
  const adj = {};
  S.wires.forEach(w => { (adj[w.a] = adj[w.a] || []).push(w.b); (adj[w.b] = adj[w.b] || []).push(w.a); });
  const q = qdcOn ? S.items.filter(i => i.t === 'qdc').map(i => i.id) : [];
  const seen = new Set(q);
  while (q.length) { const id = q.shift(); (adj[id] || []).forEach(n => { if (!seen.has(n)) { seen.add(n); q.push(n); } }); }
  return seen;
}
function powered(it, R) { if (!R.has(it.id)) return false; const c = circ(it.c); if (c && c.off) return false; if (needsPower(DEF[it.t]) && !c) return false; return true; }
function isLit(it, R) {
  if (!powered(it, R)) return false;
  if (it.cmd) { const s = item(it.cmd); return !!(s && s.on && R.has(s.id)); }
  return true;
}

/* ---------- Modelos de planta ---------- */
const LAYOUTS = {
  apto: { n: 'Apartamento 2 quartos',
    rooms: [['Sala', 0, 0, 480, 420], ['Cozinha', 480, 0, 260, 260], ['Área de serviço', 740, 0, 160, 260], ['Corredor', 480, 260, 420, 120], ['Quarto 1', 480, 380, 420, 380], ['Quarto 2', 0, 420, 320, 340], ['Banheiro', 320, 420, 160, 340]],
    doors: [[100, 0, 90, 'h'], [480, 300, 80, 'v'], [640, 260, 80, 'h'], [740, 150, 80, 'v'], [520, 380, 80, 'h'], [220, 420, 80, 'h'], [360, 420, 70, 'h']],
    sample: sampleApto },
  casa: { n: 'Casa térrea',
    rooms: [['Garagem', 0, 0, 320, 500], ['Sala', 320, 0, 480, 420], ['Cozinha', 800, 0, 400, 300], ['Lavanderia', 800, 300, 400, 180], ['Varanda', 0, 500, 320, 400], ['Quarto casal', 320, 420, 380, 480], ['Banheiro', 700, 480, 180, 220], ['Escritório', 700, 700, 180, 200], ['Quarto 2', 880, 480, 320, 420]],
    doors: [[320, 150, 90, 'v'], [800, 120, 90, 'v'], [900, 300, 80, 'h'], [420, 420, 90, 'h'], [700, 540, 70, 'v'], [880, 780, 80, 'v'], [700, 760, 80, 'v'], [120, 500, 90, 'h']],
    qdc: [750, 450] },
  kit: { n: 'Kitnet',
    rooms: [['Estúdio', 0, 0, 400, 500], ['Cozinha', 400, 0, 200, 250], ['Banheiro', 400, 250, 200, 250]],
    doors: [[150, 0, 90, 'h'], [400, 80, 80, 'v'], [400, 330, 70, 'v']],
    qdc: [60, 470] },
  vazio: { n: 'Em branco', rooms: [], doors: [], qdc: [100, 100] }
};
function loadLayout(k, quiet) {
  if (S) snapshot();
  const Lt = LAYOUTS[k];
  const tariff = S ? S.tariff : 0.85;
  S = blank(); S.tariff = tariff;
  Lt.rooms.forEach(r => S.rooms.push({ id: nid(), n: r[0], x: r[1], y: r[2], w: r[3], h: r[4], type: 'auto' }));
  S.doors = Lt.doors.map(d => ({ x: d[0], y: d[1], len: d[2], o: d[3] }));
  if (Lt.sample) Lt.sample(); else if (Lt.qdc) newItem('qdc', Lt.qdc[0], Lt.qdc[1]);
  sel = null; wireFrom = null; fit(); renderAll();
  if (!quiet) toast(`${Lt.n} carregada. Use Desfazer para voltar.`);
}
function sampleApto() {
  const C = [['Iluminação social', 'ilum', 127], ['Iluminação íntima', 'ilum', 127], ['TUG sala e quartos', 'tug', 127, 'seco'], ['TUG cozinha e serviço', 'tug', 127, 'cozinha'], ['TUG banheiro', 'tug', 127, 'banheiro'], ['Chuveiro', 'tue', 220], ['Ar-cond. quarto 1', 'tue', 220], ['Ar-cond. quarto 2', 'tue', 220]];
  const cid = C.map(c => mkCirc(c[1], c[0], c[2], c[3]).id);
  const I = [
    ['qdc', 540, 285, 0], ['luz', 240, 210, 1], ['luz', 610, 130, 1], ['luz', 820, 130, 1], ['luz', 720, 320, 1], ['luz', 690, 570, 2], ['luz', 160, 590, 2], ['luz', 400, 560, 2],
    ['s1', 462, 288, 0], ['s1', 728, 244, 0], ['s1', 756, 136, 0], ['sp', 884, 300, 0], ['s1', 497, 396, 0], ['s1', 204, 437, 0], ['s1', 343, 437, 0],
    ['tug10b', 14, 210, 3], ['tug10b', 240, 406, 3], ['tug2', 300, 14, 3], ['tug20', 700, 14, 4], ['tug10m', 590, 246, 4], ['tug20', 886, 200, 4], ['tug10b', 886, 590, 3], ['tug10b', 690, 746, 3], ['tug10b', 14, 610, 3], ['tug10b', 160, 746, 3], ['tug10m', 466, 520, 5],
    ['chuveiro', 400, 726, 6], ['ar12', 870, 430, 7], ['ar9', 30, 470, 8], ['tv', 14, 110, 0], ['rj45', 14, 320, 0], ['wifi', 450, 40, 3], ['fumaca', 620, 60, 0], ['geladeira', 520, 50, 4]
  ];
  const ids = I.map(a => { const it = newItem(a[0], a[1], a[2]); it.c = a[3] ? cid[a[3] - 1] : null; return it.id; });
  [[1, 8], [2, 9], [3, 10], [4, 11], [5, 12], [6, 13], [7, 14]].forEach(([l, s]) => { item(ids[l]).cmd = ids[s]; });
  [8, 9, 11].forEach(i => { item(ids[i]).on = true; });
  item(ids[15]).rot = 90; item(ids[23]).rot = 90; item(ids[21]).rot = -90; item(ids[20]).rot = -90; item(ids[25]).rot = -90; item(ids[16]).rot = 180; item(ids[22]).rot = 180; item(ids[24]).rot = 180;
  [[0, 4], [4, 11], [4, 2], [2, 9], [2, 3], [3, 10], [4, 5], [5, 12], [4, 1], [1, 8], [1, 6], [6, 13], [1, 7], [7, 14],
   [0, 19], [19, 18], [18, 33], [18, 20], [0, 22], [22, 21], [21, 27], [0, 16], [16, 15], [15, 17], [17, 31], [16, 24], [24, 23], [23, 28], [16, 25], [0, 26]
  ].forEach(([a, b]) => addWire(ids[a], ids[b], true));
}

/* ---------- Visão ---------- */
function applyView() { svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`); }
function fit() {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  S.rooms.forEach(r => { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); });
  S.items.forEach(i => { x0 = Math.min(x0, i.x - 40); y0 = Math.min(y0, i.y - 40); x1 = Math.max(x1, i.x + 40); y1 = Math.max(y1, i.y + 40); });
  if (!isFinite(x0)) { x0 = 0; y0 = 0; x1 = 900; y1 = 700; }
  const pad = 70; view = { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
  applyView();
}
function zoomAt(p, f) {
  const nw = clamp(view.w * f, 200, 8000); f = nw / view.w;
  view.x = p.x - (p.x - view.x) * f; view.y = p.y - (p.y - view.y) * f; view.w *= f; view.h *= f; applyView();
}
function center() { return { x: view.x + view.w / 2, y: view.y + view.h / 2 }; }

/* ---------- Desenho ---------- */
function renderPlan() {
  applyView();
  const R = tool === 'sim' ? energy() : null;
  const lt = letters();
  let h = '';
  S.rooms.forEach(r => { const s = sel && sel.type === 'room' && sel.id === r.id; h += `<g data-room="${r.id}"><rect class="room${s ? ' sel' : ''}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/></g>`; });
  S.doors.forEach(d => {
    if (d.o === 'h') h += `<rect class="door-gap" x="${d.x}" y="${d.y - 7}" width="${d.len}" height="14"/><path class="door" d="M${d.x} ${d.y}V${d.y + d.len}M${d.x + d.len} ${d.y}A${d.len} ${d.len} 0 0 1 ${d.x} ${d.y + d.len}"/>`;
    else h += `<rect class="door-gap" x="${d.x - 7}" y="${d.y}" width="14" height="${d.len}"/><path class="door" d="M${d.x} ${d.y}H${d.x + d.len}M${d.x} ${d.y + d.len}A${d.len} ${d.len} 0 0 0 ${d.x + d.len} ${d.y}"/>`;
  });
  S.rooms.forEach(r => { h += `<g data-room="${r.id}"><text class="room-n" x="${r.x + 16}" y="${r.y + 34}">${esc(r.n)}</text><text class="room-a" x="${r.x + 16}" y="${r.y + 54}">${fmt(r.w * r.h / 1e4, 1)} m²</text></g>`; });
  if (sel && sel.type === 'room') { const r = room(sel.id); if (r) h += `<rect class="handle" data-handle="${r.id}" x="${r.x + r.w - 12}" y="${r.y + r.h - 12}" width="24" height="24" rx="4"/>`; }
  L.rooms.innerHTML = h;

  // fios
  let wh = '';
  S.wires.forEach(w => {
    const a = item(w.a), b = item(w.b); if (!a || !b) return;
    const s = sel && sel.type === 'wire' && sel.id === w.id;
    const flow = R && R.has(a.id) && R.has(b.id);
    wh += `<g data-wire="${w.id}"><line class="w-hit" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><line class="wire ${w.m}${s ? ' sel' : ''}${flow ? ' flow' : ''}" style="stroke:${wireColor(w)}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
    const cs = conductors(w), dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    if (len > 70) {
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      cs.forEach((c, i) => { const o = (i - (cs.length - 1) / 2) * 9; const cx = mx + ux * o, cy = my + uy * o; wh += `<line class="tick" style="stroke:${COND[c][1]}" x1="${cx - uy * 8}" y1="${cy + ux * 8}" x2="${cx + uy * 8}" y2="${cy - ux * 8}"/>`; });
    }
    wh += '</g>';
  });
  L.wires.innerHTML = wh;

  // itens
  let ih = '', gl = '';
  S.items.forEach(it => {
    const d = DEF[it.t]; if (!d) return;
    const c = circ(it.c), col = c ? c.color : 'var(--muted)';
    const isSel = sel && sel.type === 'item' && sel.id === it.id;
    const lit = R && d.k === 'luz' && isLit(it, R);
    const pw = R && needsPower(d) ? powered(it, R) : null;
    if (lit) gl += `<circle cx="${it.x}" cy="${it.y}" r="${it.t === 'lustre' ? 170 : it.t === 'spot' || it.t === 'fita' ? 80 : 120}" fill="url(#glowg)"/>`;
    const cls = ['it']; if (isSel) cls.push('sel'); if (lit) cls.push('lit'); if (R && isSwitch(d) && it.on) cls.push('on'); if (wireFrom === it.id) cls.push('from');
    const rot = ROT.has(d.s) ? (it.rot || 0) : 0;
    ih += `<g class="${cls.join(' ')}" data-id="${it.id}" transform="translate(${it.x} ${it.y})" style="color:${col}"><circle class="hit" r="32"/>`;
    ih += `<g transform="rotate(${rot})">${sym(d)}</g>`;
    ih += lblBelow(d);
    if (c) ih += `<text class="i-tag" x="${d.s === 'qdc' || d.s === 'fita' || d.s === 'tubo' ? 34 : 22}" y="-20">${cIndex(c)}</text>`;
    if (d.k === 'luz' && it.cmd && lt[it.cmd]) ih += `<text class="i-cmd" x="-30" y="-16">${lt[it.cmd]}</text>`;
    if (isSwitch(d) && lt[it.id]) ih += `<text class="i-cmd" x="-26" y="-12">${lt[it.id]}</text>`;
    if (pw !== null && !lit) ih += `<circle class="pw ${pw ? 'ok' : 'no'}" cx="-20" cy="18" r="6"/>`;
    if (opt.names) ih += `<text class="i-name" y="${lblBelow(d) ? 46 : 40}">${esc(itemName(it))}</text>`;
    if (isSel || wireFrom === it.id) ih += '<rect class="selbox" x="-36" y="-36" width="72" height="72" rx="6"/>';
    ih += '</g>';
  });
  L.items.innerHTML = ih; L.glow.innerHTML = gl;
  renderOver();
  updateStatus(R);
  save();
}
let ptr = { x: 0, y: 0 }, drag = null;
function renderOver() {
  let h = '';
  if (placing) h += `<g class="ghost" transform="translate(${snap(ptr.x)} ${snap(ptr.y)})" style="color:var(--accent)">${sym(placing)}${lblBelow(placing)}</g>`;
  if (tool === 'fio' && wireFrom != null) { const a = item(wireFrom); if (a) h += `<line class="rubber" x1="${a.x}" y1="${a.y}" x2="${ptr.x}" y2="${ptr.y}"/>`; }
  if (drag && drag.kind === 'newroom') { const x = Math.min(drag.x0, drag.x1), y = Math.min(drag.y0, drag.y1), w = Math.abs(drag.x1 - drag.x0), hh = Math.abs(drag.y1 - drag.y0); h += `<rect class="newroom" x="${x}" y="${y}" width="${w}" height="${hh}"/><text class="room-a" x="${x + 8}" y="${y - 10}">${fmt(w / 100, 2)} × ${fmt(hh / 100, 2)} m</text>`; }
  L.over.innerHTML = h;
}
const HINTS = {
  sel: 'Clique num item para editar. Arraste para mover. Arraste o fundo para navegar e use a roda do mouse para zoom.',
  fio: 'Clique no item de origem e depois no destino para criar o eletroduto. Continue clicando para seguir a fiação. Esc encerra.',
  comodo: 'Arraste na planta para desenhar um cômodo. Depois renomeie e ajuste as medidas no painel.',
  sim: 'Clique nos interruptores para acender as luzes e no quadro para cortar a energia. Desligue disjuntores na aba Circuitos.'
};
function updateStatus(R) {
  let t = placing ? `Clique na planta para posicionar: ${placing.n}. Segure Shift para colocar vários. Esc cancela.` : HINTS[tool];
  if (R) {
    const loads = S.items.filter(i => needsPower(DEF[i.t]));
    const on = loads.filter(i => powered(i, R)).length;
    const lights = S.items.filter(i => DEF[i.t].k === 'luz'), litN = lights.filter(i => isLit(i, R)).length;
    t = `${qdcOn ? 'Quadro ligado' : 'Quadro DESLIGADO'} · ${on} de ${loads.length} pontos energizados · ${litN} de ${lights.length} luzes acesas. ` + (S.wires.length ? '' : 'Ligue os itens com a ferramenta Fiação para a energia chegar.');
  }
  $('#hint').textContent = t;
}

/* ---------- Painel lateral ---------- */
function field(label, inner) { return `<label class="fld">${label}${inner}</label>`; }
function circOptions(curr) {
  return '<option value="">Sem circuito</option>' + S.circuits.map(c => `<option value="${c.id}"${c.id === curr ? ' selected' : ''}>C${cIndex(c)} · ${esc(c.n)}</option>`).join('');
}
function renderPanel() {
  $$('#ptabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  let h = '';
  if (tab === 'props') h = propsHTML();
  else if (tab === 'circ') h = circHTML();
  else if (tab === 'rooms') h = roomsHTML();
  else h = sumHTML();
  side.innerHTML = h;
}
function propsHTML() {
  if (sel && sel.type === 'item') {
    const it = item(sel.id); if (!it) { sel = null; return propsHTML(); }
    const d = DEF[it.t], c = circ(it.c), lt = letters();
    let h = `<div class="pp-head"><svg viewBox="-42 -42 84 84" style="color:${c ? c.color : 'var(--fg)'}">${sym(d)}${lblBelow(d)}</svg><div style="min-width:0"><h3>${esc(itemName(it))}</h3><p class="muted" style="font-size:13px">${CATN[d.cat]}</p></div></div><p class="pp-desc">${esc(d.d)}</p>`;
    h += field('Nome na planta', `<input id="pp-label" value="${esc(it.label)}" placeholder="${esc(d.n)}">`);
    if (needsPower(d)) {
      h += field('Circuito', `<select id="pp-circ">${circOptions(it.c)}</select>`);
      h += `<div class="row2">${field('Potência prevista (VA)', `<input id="pp-w" type="number" min="0" step="10" value="${+it.w || 0}">`)}`;
      if (d.k !== 'tug') h += field('Potência real (W)', `<input id="pp-wr" type="number" min="0" step="1" value="${+it.wr || 0}">`); else h += '<span></span>';
      h += '</div>';
      if (d.k !== 'tug') h += field('Uso por dia (horas)', `<input id="pp-h" type="number" min="0" max="24" step="0.1" value="${+it.h || 0}">`);
      if (c) { const I = (+it.w || 0) / c.v; h += `<p class="note">Este ponto puxa cerca de <b class="mono">${fmt(I, 2)} A</b> em ${c.v} V.</p>`; }
    }
    if (d.k === 'luz') {
      const sws = S.items.filter(i => isSwitch(DEF[i.t]));
      h += field('Comandada por', `<select id="pp-cmd"><option value="">Sempre ligada (sem interruptor)</option>${sws.map(s => `<option value="${s.id}"${it.cmd === s.id ? ' selected' : ''}>${esc(itemName(s))}${lt[s.id] ? ' (' + lt[s.id] + ')' : ''} · #${s.id}</option>`).join('')}</select>`);
    }
    if (isSwitch(d)) {
      const ls = S.items.filter(l => l.cmd === it.id);
      h += `<div class="box"><h4>Comanda ${ls.length} ${ls.length === 1 ? 'ponto' : 'pontos'} de luz${lt[it.id] ? ` · letra <span class="mono" style="color:var(--accent)">${lt[it.id]}</span>` : ''}</h4>${ls.length ? `<p class="note">${ls.map(l => esc(itemName(l))).join(', ')}</p>` : '<p class="note">Ligue este interruptor a uma luz com a ferramenta Fiação, ou escolha o interruptor no campo "Comandada por" da luz.</p>'}<label class="fld" style="flex-direction:row;align-items:center;gap:10px"><span class="sw"><input type="checkbox" id="pp-on"${it.on ? ' checked' : ''}><span></span></span> Ligado na simulação</label></div>`;
    }
    if (d.id === 'painel') h += `<p class="note">Geração estimada: <b class="mono">${fmt(550 * 4.5 * 30 * 0.8 / 1000, 0)} kWh/mês</b> (4,5 h de sol pleno, 80% de rendimento).</p>`;
    const ws = S.wires.filter(w => w.a === it.id || w.b === it.id).length;
    h += `<p class="note">${ws} ${ws === 1 ? 'eletroduto ligado' : 'eletrodutos ligados'} · posição ${fmt(it.x / 100, 2)} m, ${fmt(it.y / 100, 2)} m</p>`;
    h += `<div class="actions">${ROT.has(d.s) ? '<button class="btn" data-act="rot">Girar 90°</button>' : ''}<button class="btn" data-act="dup">Duplicar</button><button class="btn" data-act="wire">Ligar fio daqui</button><button class="btn danger" data-act="del">Excluir</button></div>`;
    return h;
  }
  if (sel && sel.type === 'room') {
    const r = room(sel.id); if (!r) { sel = null; return propsHTML(); }
    const k = roomCheck(r);
    let h = `<h3 style="font-size:17px">${esc(r.n)}</h3>`;
    h += field('Nome do cômodo', `<input id="rm-n" value="${esc(r.n)}">`);
    h += field('Tipo (define as regras de tomadas)', `<select id="rm-type"><option value="auto"${r.type === 'auto' ? ' selected' : ''}>Automático pelo nome: ${RTYPE[roomType({ n: r.n, type: 'auto' })]}</option>${Object.keys(RTYPE).map(t => `<option value="${t}"${r.type === t ? ' selected' : ''}>${RTYPE[t]}</option>`).join('')}</select>`);
    h += `<div class="row2">${field('Largura (cm)', `<input id="rm-w" type="number" min="100" step="10" value="${r.w}">`)}${field('Profundidade (cm)', `<input id="rm-h" type="number" min="100" step="10" value="${r.h}">`)}</div>`;
    h += `<div class="row2">${field('Posição X (cm)', `<input id="rm-x" type="number" step="10" value="${r.x}">`)}${field('Posição Y (cm)', `<input id="rm-y" type="number" step="10" value="${r.y}">`)}</div>`;
    h += `<div class="box"><div class="kv"><span>Área</span><span>${fmt(k.area, 2)} m²</span><span>Perímetro</span><span>${fmt(k.per, 2)} m</span><span>Iluminação</span><span>${k.luzVA} / mín. ${k.luzMin} VA</span><span>Tomadas</span><span>${k.tugN} / mín. ${k.tugMin}</span></div></div>`;
    h += '<p class="note">Arraste o quadradinho azul no canto do cômodo para redimensionar.</p>';
    h += '<div class="actions"><button class="btn danger" data-act="delroom">Excluir cômodo</button></div>';
    return h;
  }
  if (sel && sel.type === 'wire') {
    const w = S.wires.find(x => x.id === sel.id); if (!w) { sel = null; return propsHTML(); }
    const a = item(w.a), b = item(w.b), cs = conductors(w);
    const len = Math.hypot(a.x - b.x, a.y - b.y) / 100;
    let h = `<h3 style="font-size:17px">Eletroduto</h3><p class="pp-desc">De <b>${esc(itemName(a))}</b> até <b>${esc(itemName(b))}</b>. Comprimento aproximado em linha reta: <span class="mono">${fmt(len, 2)} m</span>.</p>`;
    h += field('Por onde passa', `<select id="w-m"><option value="teto"${w.m === 'teto' ? ' selected' : ''}>Embutido no teto (linha contínua)</option><option value="piso"${w.m === 'piso' ? ' selected' : ''}>Embutido no piso (tracejado)</option><option value="parede"${w.m === 'parede' ? ' selected' : ''}>Descida pela parede (pontilhado)</option></select>`);
    h += `<div class="box"><h4>Condutores neste trecho</h4><div class="cond-row">${cs.map(c => `<span class="cond"><i style="background:${COND[c][1]}"></i>${COND[c][0]}</span>`).join('')}</div><p class="note">${cs.includes('R') ? 'Entre interruptor e lâmpada passam a fase e o retorno. O interruptor corta a fase, nunca o neutro.' : cs.filter(c => c === 'F').length === 2 ? 'Circuito 220 V em rede 127/220 V: duas fases e o terra.' : 'Fase, neutro e terra de proteção. Siga as cores: neutro azul-claro, terra verde-amarelo.'}</p></div>`;
    h += '<div class="actions"><button class="btn danger" data-act="delwire">Excluir eletroduto</button></div>';
    return h;
  }
  // nada selecionado
  return `<h3 style="font-size:17px">Como montar a planta</h3>
  <ol style="margin:0;padding-left:18px;font-size:13.5px;display:flex;flex-direction:column;gap:6px">
    <li>Escolha um item na lista da esquerda e clique na planta para posicionar. Também dá para arrastar.</li>
    <li>Use <b>Fiação</b> para ligar o quadro aos pontos. Ligar um interruptor a uma luz cria o comando entre eles.</li>
    <li>Confira os <b>Circuitos</b>: cada um mostra corrente, disjuntor e cabo sugeridos.</li>
    <li>Na aba <b>Cômodos</b>, veja se cada ambiente atende os mínimos da NBR 5410.</li>
    <li>Clique em <b>Simular</b> e acenda as luzes pelos interruptores.</li>
  </ol>
  <div class="box"><h4>Cores dos condutores</h4><div class="cond-row">${Object.values(COND).map(c => `<span class="cond"><i style="background:${c[1]}"></i>${c[0]}</span>`).join('')}</div><p class="note">Os tracinhos no meio de cada eletroduto mostram quais fios passam por ali.</p></div>
  <div class="box"><h4>Lendo os símbolos</h4><div class="kv"><span>Triângulo cheio</span><span>baixa</span><span>Meio cheio</span><span>média</span><span>Vazado</span><span>alta</span><span>Número colorido</span><span>circuito</span><span>Letra laranja</span><span>comando</span></div></div>
  <p class="note">Atalhos: V mover · F fiação · C cômodo · S simular · R girar · Del excluir · Ctrl+Z desfazer · Ctrl+D duplicar</p>`;
}
function circHTML() {
  let h = `<div class="actions"><button class="btn" data-act="addc">+ Novo circuito</button><button class="btn" data-act="autoc">Distribuir automaticamente</button></div>`;
  if (!S.circuits.length) h += '<p class="note">Ainda não há circuitos. Eles são criados sozinhos quando você coloca luzes, tomadas e equipamentos.</p>';
  S.circuits.forEach(c => {
    const k = calcCirc(c);
    h += `<div class="cz" style="--cc:${c.color}">
      <div class="cz-top"><span class="cz-n">C${cIndex(c)}</span><input data-cf="n" data-cid="${c.id}" value="${esc(c.n)}" aria-label="Nome do circuito"><label class="sw" title="Disjuntor ligado"><input type="checkbox" data-cf="on" data-cid="${c.id}"${c.off ? '' : ' checked'} aria-label="Disjuntor do circuito C${cIndex(c)}"><span></span></label></div>
      <div class="cz-grid"><select data-cf="type" data-cid="${c.id}" aria-label="Tipo">${Object.keys(TYPE_N).map(t => `<option value="${t}"${c.type === t ? ' selected' : ''}>${TYPE_N[t]}</option>`).join('')}</select><select data-cf="v" data-cid="${c.id}" aria-label="Tensão"><option value="127"${c.v === 127 ? ' selected' : ''}>127 V (F+N)</option><option value="220"${c.v === 220 ? ' selected' : ''}>220 V (F+F)</option></select></div>
      <div class="cz-stats"><div><small>Carga</small><b>${fmt(k.va, 0)} VA</b></div><div><small>Corrente</small><b>${fmt(k.I, 1)} A</b></div><div><small>Disjuntor</small><b>${k.In ? k.In + ' A' : '—'}</b></div><div><small>Cabo</small><b>${k.cab ? fmt(k.cab[0], 1) + ' mm²' : '—'}</b></div></div>
      <div class="cz-warn"><div><span class="chip">${k.its.length} pontos</span><span class="chip">${k.poles}</span>${k.dr ? '<span class="chip blue">DR 30 mA</span>' : ''}</div>${k.warns.map(w => `<div><span class="chip ${w[0]}">${w[0] === 'bad' ? 'Corrigir' : w[0] === 'warn' ? 'Atenção' : 'Info'}</span><span>${w[1]}</span></div>`).join('')}</div>
      <div class="actions"><button class="btn ghost" data-act="pickc" data-cid="${c.id}">Destacar pontos</button><button class="btn ghost danger" data-act="delc" data-cid="${c.id}">Remover</button></div>
    </div>`;
  });
  h += '<p class="note">Disjuntor: o menor valor comercial acima da corrente do circuito. Cabo: a menor seção que suporta o disjuntor (cobre, PVC, embutido), com mínimo de 1,5 mm² para iluminação e 2,5 mm² para tomadas.</p>';
  return h;
}
function roomsHTML() {
  if (!S.rooms.length) return '<p class="note">Não há cômodos. Use a ferramenta Cômodo para desenhar ou carregue um modelo em "Trocar planta".</p>';
  let h = '<p class="pp-desc">Mínimos da NBR 5410 para residências. Iluminação: 100 VA nos primeiros 6 m² e mais 60 VA a cada 4 m² inteiros. Tomadas: depende do tipo do cômodo.</p>';
  h += '<div style="overflow-x:auto"><table class="rm-table"><thead><tr><th>Cômodo</th><th>Luz (VA)</th><th>Tomadas</th></tr></thead><tbody>';
  S.rooms.forEach(r => {
    const k = roomCheck(r);
    const lOk = k.hasLuz && k.luzVA >= k.luzMin, tOk = k.tugN >= k.tugMin;
    h += `<tr><td><button class="btn ghost" style="padding:0;font-weight:600" data-act="pickroom" data-rid="${r.id}">${esc(r.n)}</button><div class="note">${fmt(k.area, 1)} m² · ${fmt(k.per, 1)} m · ${RTYPE[k.t].split(' (')[0]}</div></td>
    <td class="mono"><span class="chip ${lOk ? 'ok' : 'bad'}">${k.luzVA}/${k.luzMin}</span>${k.hasLuz ? '' : '<div class="note">sem ponto no teto</div>'}</td>
    <td class="mono"><span class="chip ${tOk ? 'ok' : 'warn'}">${k.tugN}/${k.tugMin}</span><div class="note">${k.rule}</div></td></tr>`;
  });
  h += '</tbody></table></div>';
  h += '<div class="box"><h4>Outras regras importantes</h4><ul style="margin:0;padding-left:18px;font-size:13px;display:flex;flex-direction:column;gap:4px"><li>Banheiro: tomadas a pelo menos 60 cm do box.</li><li>Cozinha e serviço: as 3 primeiras tomadas contam 600 VA cada.</li><li>DR de 30 mA obrigatório em áreas molhadas e externas.</li><li>Todo ponto de tomada precisa de condutor terra.</li></ul></div>';
  return h;
}
function sumHTML() {
  const tot = { ilum: 0, tug: 0, tue: 0 }; let all = 0;
  S.items.forEach(i => { const c = circ(i.c); const v = +i.w || 0; if (!v) return; all += v; if (c) tot[c.type] += v; });
  const kW = all / 1000;
  const entrada = kW <= 12 ? ['Monofásico', '1 fase + neutro, 127 V'] : kW <= 25 ? ['Bifásico', '2 fases + neutro, 127/220 V'] : ['Trifásico', '3 fases + neutro, 127/220 V'];
  const cons = S.items.map(i => ({ i, k: (+i.wr || 0) * (+i.h || 0) * 30 / 1000 })).filter(x => x.k > 0).sort((a, b) => b.k - a.k);
  const kwh = cons.reduce((s, x) => s + x.k, 0);
  const gen = S.items.filter(i => i.t === 'painel').length * 550 * 4.5 * 30 * 0.8 / 1000;
  const max = cons.length ? cons[0].k : 1;
  const counts = {}; S.items.forEach(i => { const c = DEF[i.t].cat; counts[c] = (counts[c] || 0) + 1; });
  let h = `<div class="box"><h4>Potência instalada</h4><div class="big mono">${fmt(kW, 2)} kW</div><div class="kv"><span>Iluminação</span><span>${fmt(tot.ilum, 0)} VA</span><span>Tomadas de uso geral</span><span>${fmt(tot.tug, 0)} VA</span><span>Uso específico</span><span>${fmt(tot.tue, 0)} VA</span></div></div>`;
  h += `<div class="box"><h4>Padrão de entrada sugerido</h4><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="chip acc">${entrada[0]}</span><span style="font-size:13px">${entrada[1]}</span></div><p class="note">Faixas comuns (até 12 kW mono, até 25 kW bi). Cada concessionária tem sua tabela: confira antes de pedir a ligação.</p></div>`;
  h += `<div class="box"><h4>Consumo estimado por mês</h4><div style="display:flex;gap:16px;align-items:baseline;flex-wrap:wrap"><span class="big mono">${fmt(kwh, 0)} kWh</span><span class="mono" style="font-weight:600">R$ ${fmt(Math.max(0, kwh - gen) * S.tariff, 2)}</span></div>
  ${field('Tarifa (R$ por kWh, com impostos)', `<input id="sm-tar" type="number" min="0" step="0.01" value="${S.tariff}">`)}
  ${gen ? `<p class="note">Geração solar estimada: <b class="mono">${fmt(gen, 0)} kWh/mês</b>, já descontada do valor.</p>` : ''}
  <div class="bars">${cons.slice(0, 7).map(x => `<div class="bar"><div class="t"><i style="width:${(x.k / max * 100).toFixed(1)}%"></i><span>${esc(itemName(x.i))}</span></div><b>${fmt(x.k, 0)} kWh</b></div>`).join('') || '<p class="note">Adicione luzes e equipamentos para ver o consumo.</p>'}</div>
  <p class="note">Usa a potência real e as horas por dia de cada item, em 30 dias. Ajuste no painel de propriedades.</p></div>`;
  h += `<div class="box"><h4>Itens na planta</h4><div class="kv">${CAT.filter(c => counts[c.id]).map(c => `<span>${c.n}</span><span>${counts[c.id]}</span>`).join('')}<span>Eletrodutos</span><span>${S.wires.length}</span><span>Circuitos</span><span>${S.circuits.length}</span></div></div>`;
  h += '<p class="note">Estimativas para estudo. Um projeto real precisa de cálculo de demanda, queda de tensão e ART de um profissional habilitado.</p>';
  return h;
}

/* eventos do painel */
side.addEventListener('focusin', e => { if (e.target.matches('input,select')) snapshot(); });
side.addEventListener('input', e => {
  const t = e.target, it = sel && sel.type === 'item' ? item(sel.id) : null, r = sel && sel.type === 'room' ? room(sel.id) : null;
  if (t.dataset.cf === 'n') { const c = circ(+t.dataset.cid); if (c) { c.n = t.value; save(); } return; }
  if (t.id === 'sm-tar') { S.tariff = Math.max(0, parseFloat(t.value) || 0); save(); return; }
  if (it) {
    if (t.id === 'pp-label') { it.label = t.value; renderPlan(); }
    if (t.id === 'pp-w') { it.w = Math.max(0, +t.value || 0); save(); }
    if (t.id === 'pp-wr') { it.wr = Math.max(0, +t.value || 0); save(); }
    if (t.id === 'pp-h') { it.h = clamp(+t.value || 0, 0, 24); save(); }
  }
  if (r) {
    if (t.id === 'rm-n') { r.n = t.value; renderPlan(); }
    const num = { 'rm-w': 'w', 'rm-h': 'h', 'rm-x': 'x', 'rm-y': 'y' }[t.id];
    if (num && t.value !== '') { let v = Math.round(+t.value); if (num === 'w' || num === 'h') v = Math.max(100, v); r[num] = v; renderPlan(); }
  }
});
side.addEventListener('change', e => {
  const t = e.target, it = sel && sel.type === 'item' ? item(sel.id) : null;
  if (t.dataset.cf) {
    const c = circ(+t.dataset.cid); if (!c) return;
    if (t.dataset.cf === 'on') c.off = !t.checked;
    if (t.dataset.cf === 'type') c.type = t.value;
    if (t.dataset.cf === 'v') c.v = +t.value;
    if (t.dataset.cf === 'n') return;
    renderAll(); return;
  }
  if (it) {
    if (t.id === 'pp-circ') it.c = t.value ? +t.value : null;
    if (t.id === 'pp-cmd') it.cmd = t.value ? +t.value : null;
    if (t.id === 'pp-on') it.on = t.checked;
  }
  if (t.id === 'rm-type') { const r = room(sel.id); if (r) r.type = t.value; }
  if (t.id === 'w-m') { const w = S.wires.find(x => x.id === sel.id); if (w) w.m = t.value; }
  if (['pp-w', 'pp-wr', 'pp-h', 'sm-tar', 'rm-w', 'rm-h', 'rm-x', 'rm-y', 'pp-label', 'rm-n'].includes(t.id)) { renderAll(); return; }
  renderAll();
});
side.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'rot') rotateSel();
  else if (a === 'dup') dupSel();
  else if (a === 'del' || a === 'delroom' || a === 'delwire') delSel();
  else if (a === 'wire') { wireFrom = sel.id; setTool('fio', true); }
  else if (a === 'addc') { snapshot(); mkCirc('tug', 'Novo circuito', 127); renderAll(); }
  else if (a === 'autoc') { snapshot(); S.circuits = []; S.items.forEach(i => { i.c = null; }); S.items.forEach(i => { i.c = autoCircuit(DEF[i.t], i); }); renderAll(); toast(`${S.circuits.length} circuitos criados pela regra: iluminação separada, tomadas por área e um circuito por equipamento.`); }
  else if (a === 'delc') { snapshot(); const id = +b.dataset.cid; S.circuits = S.circuits.filter(c => c.id !== id); S.items.forEach(i => { if (i.c === id) i.c = null; }); renderAll(); }
  else if (a === 'pickc') { const id = +b.dataset.cid; const its = S.items.filter(i => i.c === id); if (its.length) { sel = { type: 'item', id: its[0].id }; tab = 'props'; renderAll(); toast(`${its.length} pontos neste circuito. O primeiro foi selecionado.`); } }
  else if (a === 'pickroom') { sel = { type: 'room', id: +b.dataset.rid }; tab = 'props'; renderAll(); }
});
$('#ptabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.tab; renderPanel(); });

/* ---------- Ações ---------- */
function select(s) { sel = s; if (s) tab = 'props'; renderAll(); }
function rotateSel() { if (!sel || sel.type !== 'item') return; const it = item(sel.id); if (!ROT.has(DEF[it.t].s)) return; snapshot(); it.rot = ((it.rot || 0) + 90) % 360; renderAll(); }
function dupSel() {
  if (!sel || sel.type !== 'item') return; const it = item(sel.id); snapshot();
  const n = newItem(it.t, it.x + 50, it.y + 50); Object.assign(n, { rot: it.rot, c: it.c, w: it.w, wr: it.wr, h: it.h, cmd: it.cmd, label: it.label });
  if (DEF[it.t].k === 'tue') n.c = mkCirc('tue', DEF[it.t].n, circ(it.c) ? circ(it.c).v : 220).id;
  sel = { type: 'item', id: n.id }; renderAll();
}
function delSel() {
  if (!sel) return; snapshot();
  if (sel.type === 'item') { const id = sel.id; S.items = S.items.filter(i => i.id !== id); S.wires = S.wires.filter(w => w.a !== id && w.b !== id); S.items.forEach(i => { if (i.cmd === id) i.cmd = null; }); }
  if (sel.type === 'wire') S.wires = S.wires.filter(w => w.id !== sel.id);
  if (sel.type === 'room') S.rooms = S.rooms.filter(r => r.id !== sel.id);
  sel = null; renderAll();
}
function placeAt(d, p) {
  snapshot();
  const it = newItem(d.id, snap(p.x), snap(p.y));
  const r = roomAt(it.x, it.y);
  if (r && ROT.has(d.s) && d.s.startsWith('tom')) { // encosta a tomada virada para dentro do cômodo
    const dl = it.x - r.x, dr = r.x + r.w - it.x, dt = it.y - r.y, db = r.y + r.h - it.y, m = Math.min(dl, dr, dt, db);
    if (m < 40) it.rot = m === dl ? 90 : m === dr ? -90 : m === db ? 180 : 0;
  }
  it.c = autoCircuit(d, it);
  sel = { type: 'item', id: it.id }; tab = 'props'; renderAll();
  const c = circ(it.c); toast(`${d.n} adicionado${c ? ' ao circuito C' + cIndex(c) : ''}`);
}
function setPlacing(d) {
  placing = d; $$('.pal-it').forEach(b => b.classList.toggle('on', !!d && b.dataset.def === d.id));
  if (d && tool !== 'sel') setTool('sel'); renderOver(); updateStatus(tool === 'sim' ? energy() : null);
}
function setTool(t, keepFrom) {
  tool = t; if (!keepFrom) wireFrom = null;
  if (t !== 'sel') { placing = null; $$('.pal-it').forEach(b => b.classList.remove('on')); }
  $$('#tools button').forEach(b => b.classList.toggle('on', b.dataset.tool === t));
  svg.style.cursor = t === 'comodo' ? 'crosshair' : t === 'fio' ? 'cell' : '';
  renderPlan();
}
function simToggle(id) {
  const it = item(id), d = DEF[it.t];
  if (isSwitch(d)) { it.on = !it.on; renderPlan(); if (tab === 'props' && sel && sel.id === id) renderPanel(); }
  else if (it.t === 'qdc') { qdcOn = !qdcOn; toast(qdcOn ? 'Quadro religado' : 'Disjuntor geral desligado: tudo sem energia'); renderPlan(); }
  else { select({ type: 'item', id }); }
}
function renderAll() { renderPlan(); renderPanel(); }

/* ---------- Ponteiro ---------- */
function toPlan(e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
const snap = v => opt.snap ? Math.round(v / 10) * 10 : Math.round(v);
function startPan(e) { drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y }; try { svg.setPointerCapture(e.pointerId); } catch (_) {} }
svg.addEventListener('pointerdown', e => {
  if (e.button === 2) return;
  const p = toPlan(e); ptr = p;
  const t = e.target;
  const iEl = t.closest('[data-id]'), wEl = t.closest('[data-wire]'), rEl = t.closest('[data-room]'), hEl = t.closest('[data-handle]');
  const iid = iEl ? +iEl.dataset.id : null;
  if (e.button === 1) { e.preventDefault(); startPan(e); return; }
  if (placing) { const d = placing; placeAt(d, p); if (!e.shiftKey) setPlacing(null); return; }
  if (tool === 'sim') { if (iid) simToggle(iid); else startPan(e); return; }
  if (tool === 'fio') {
    if (iid) { if (wireFrom == null) wireFrom = iid; else if (wireFrom !== iid) { snapshot(); addWire(wireFrom, iid); wireFrom = iid; } renderAll(); }
    else if (wireFrom != null) { wireFrom = null; renderPlan(); }
    else startPan(e);
    return;
  }
  if (tool === 'comodo') { drag = { kind: 'newroom', x0: snap(p.x), y0: snap(p.y), x1: snap(p.x), y1: snap(p.y) }; try { svg.setPointerCapture(e.pointerId); } catch (_) {} return; }
  if (hEl) { const r = room(+hEl.dataset.handle); drag = { kind: 'resize', r, snap: JSON.stringify(S), moved: false }; try { svg.setPointerCapture(e.pointerId); } catch (_) {} return; }
  if (iid) { const it = item(iid); if (!(sel && sel.type === 'item' && sel.id === iid)) select({ type: 'item', id: iid }); drag = { kind: 'item', it, dx: p.x - it.x, dy: p.y - it.y, moved: false, snap: JSON.stringify(S) }; try { svg.setPointerCapture(e.pointerId); } catch (_) {} return; }
  if (wEl) { select({ type: 'wire', id: +wEl.dataset.wire }); return; }
  if (rEl) { const id = +rEl.dataset.room; if (!(sel && sel.type === 'room' && sel.id === id)) select({ type: 'room', id }); startPan(e); drag.click = true; return; }
  if (sel) select(null);
  startPan(e);
});
svg.addEventListener('pointermove', e => {
  const p = toPlan(e); ptr = p;
  $('#coords').textContent = `${fmt(p.x / 100, 2)} m · ${fmt(p.y / 100, 2)} m`;
  if (drag) {
    if (drag.kind === 'pan') { const r = svg.getBoundingClientRect(); const s = Math.max(view.w / r.width, view.h / r.height); view.x = drag.vx - (e.clientX - drag.sx) * s; view.y = drag.vy - (e.clientY - drag.sy) * s; applyView(); return; }
    if (drag.kind === 'item') { const nx = snap(p.x - drag.dx), ny = snap(p.y - drag.dy); if (nx !== drag.it.x || ny !== drag.it.y) { if (!drag.moved) { hist.push(drag.snap); drag.moved = true; } drag.it.x = nx; drag.it.y = ny; renderPlan(); } return; }
    if (drag.kind === 'newroom') { drag.x1 = snap(p.x); drag.y1 = snap(p.y); renderOver(); return; }
    if (drag.kind === 'resize') { const w = Math.max(100, snap(p.x - drag.r.x)), h = Math.max(100, snap(p.y - drag.r.y)); if (w !== drag.r.w || h !== drag.r.h) { if (!drag.moved) { hist.push(drag.snap); drag.moved = true; } drag.r.w = w; drag.r.h = h; renderPlan(); } return; }
  }
  if (placing || (tool === 'fio' && wireFrom != null)) renderOver();
});
function endDrag() {
  if (!drag) return; const d = drag; drag = null;
  if (d.kind === 'newroom') {
    const x = Math.min(d.x0, d.x1), y = Math.min(d.y0, d.y1), w = Math.abs(d.x1 - d.x0), h = Math.abs(d.y1 - d.y0);
    if (w >= 80 && h >= 80) { snapshot(); const r = { id: nid(), n: 'Cômodo ' + (S.rooms.length + 1), x, y, w, h, type: 'auto' }; S.rooms.push(r); sel = { type: 'room', id: r.id }; tab = 'props'; setTool('sel'); renderPanel(); toast('Cômodo criado. Dê um nome no painel à direita.'); }
    else renderOver();
  } else if ((d.kind === 'item' || d.kind === 'resize') && d.moved) renderAll();
}
svg.addEventListener('pointerup', endDrag);
svg.addEventListener('pointercancel', endDrag);
svg.addEventListener('pointerleave', () => { if (placing) { L.over.innerHTML = ''; } });
svg.addEventListener('wheel', e => { e.preventDefault(); zoomAt(toPlan(e), Math.exp(e.deltaY * 0.0015)); }, { passive: false });
svg.addEventListener('contextmenu', e => e.preventDefault());
svg.addEventListener('dragover', e => e.preventDefault());
svg.addEventListener('drop', e => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (DEF[id]) { ptr = toPlan(e); placeAt(DEF[id], ptr); setPlacing(null); } });

/* ---------- Paleta ---------- */
function renderPalette(q) {
  q = (q || '').trim().toLowerCase();
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[^\x00-\x7f]/g, c => (/[a-zç]/.test(c) ? c : ''));
  const nq = norm(q);
  let h = '';
  CAT.forEach(c => {
    const its = c.items.filter(d => !nq || norm(d.n + ' ' + d.d + ' ' + (d.lbl || '')).includes(nq));
    if (!its.length) return;
    h += `<details ${nq || c.id === 'tomadas' || c.id === 'luz' || c.id === 'interruptores' || c.id === 'quadro' ? 'open' : ''}><summary>${c.n}<span class="chip">${its.length}</span></summary><div class="pal-items">`;
    its.forEach(d => {
      const info = d.k === 'tue' ? `${fmt(d.w, 0)} W · ${d.v || 127} V` : d.w ? `${d.w} VA` : d.k === 'int' ? 'comando' : d.k === 'gera' ? (d.gen ? d.gen + ' Wp' : 'geração') : d.k === 'fonte' ? 'origem' : d.k === 'junc' ? 'passagem' : 'sinal';
      h += `<button class="pal-it" draggable="true" data-def="${d.id}" title="${esc(d.d)}"><svg viewBox="-44 -40 88 80">${sym(d)}${lblBelow(d)}</svg><span>${esc(d.n)}<small>${info}</small></span></button>`;
    });
    h += '</div></details>';
  });
  $('#palList').innerHTML = h || '<p class="note" style="padding:12px">Nenhum item encontrado.</p>';
}
$('#palList').addEventListener('click', e => { const b = e.target.closest('.pal-it'); if (!b) return; const d = DEF[b.dataset.def]; setPlacing(placing === d ? null : d); if (window.matchMedia('(max-width:900px)').matches && placing) { $('.canvas-wrap').scrollIntoView({ behavior: 'smooth', block: 'center' }); toast('Toque na planta para posicionar'); } });
$('#palList').addEventListener('dragstart', e => { const b = e.target.closest('.pal-it'); if (b) e.dataTransfer.setData('text/plain', b.dataset.def); });
$('#palQ').addEventListener('input', e => renderPalette(e.target.value));

/* ---------- Barra de ferramentas ---------- */
$('#tools').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTool(b.dataset.tool); });
$('#bUndo').addEventListener('click', undo);
$('#layoutSel').addEventListener('change', e => { if (e.target.value) loadLayout(e.target.value); e.target.value = ''; });
$('#optSnap').addEventListener('change', e => { opt.snap = e.target.checked; });
$('#optNames').addEventListener('change', e => { opt.names = e.target.checked; renderPlan(); });
$('#zIn').addEventListener('click', () => zoomAt(center(), 0.8));
$('#zOut').addEventListener('click', () => zoomAt(center(), 1.25));
$('#zFit').addEventListener('click', fit);
document.addEventListener('keydown', e => {
  if ($('#v-planta').hidden) return;
  if (/INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) return;
  const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  if (mod && k === 'z') { e.preventDefault(); undo(); return; }
  if (mod && k === 'd') { e.preventDefault(); dupSel(); return; }
  if (mod) return;
  if (k === 'escape') { if (placing) setPlacing(null); else if (wireFrom != null) { wireFrom = null; renderPlan(); } else select(null); }
  else if (k === 'delete' || k === 'backspace') { e.preventDefault(); delSel(); }
  else if (k === 'r') rotateSel();
  else if (k === 'v') setTool('sel'); else if (k === 'f') setTool('fio'); else if (k === 'c') setTool('comodo'); else if (k === 's') setTool('sim');
});

/* ---------- Início ---------- */
const saved = store.get(KEY, null);
renderPalette('');
if (saved && saved.items && saved.rooms) { S = Object.assign(blank(), saved); fit(); renderAll(); }
else loadLayout('apto', true);
const st = $('#statPlanta'); if (st) st.textContent = `${Object.keys(DEF).length} itens de instalação em ${CAT.length} categorias`;
let fitted = false;
document.addEventListener('viewchange', e => { if (e.detail === 'planta' && !fitted) { fitted = true; requestAnimationFrame(fit); } });
})();
