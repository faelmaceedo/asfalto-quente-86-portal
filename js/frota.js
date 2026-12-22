import { h, dados, n, img, vista, secao, tocar, tempoSom, usarPalco, carretel, memoria } from './base.js';
const tracao = { fwd: 'Dianteira', rwd: 'Traseira', awd: 'Integral' }, acab = { solida: 'sólida', metalica: 'metálica', perolizada: 'perolizada' };
const dono = { gol: 'Beto', chevette: 'Chagas', kadett: 'Socorro', civic: 'Rafa', eclipse: 'Ítalo', uno: 'Lígia', corsa: 'Dudu', voyage: 'Toinho', alpina: 'Otávio' };
const motores = { gol: 'VW AP 2.0 8V, injeção', alpina: 'BMW M73 6.0 V12', eclipse: 'Mitsubishi 4G63T 2.0 turbo', chevette: 'GM 1.6, carburador', kadett: 'GM 2.0 8V', civic: 'Honda D16 1.6 VTEC', uno: 'Fiat 1.4 turbo', corsa: 'GM 1.6 8V', voyage: 'VW AP 1.8, carburador' };
// O mesmo roteiro usado para gravar o som (ferramentas/_motor.html).
const roteiro = [[0, 0], [1.4, 0], [1.8, .55], [2.3, .05], [2.6, 0], [2.9, .7], [3.5, .06], [4, .02], [6.9, .99], [7.4, .99], [9, .05], [10, 0]];
export const giroEm = (t, c) => { let i = 0; while (i < roteiro.length - 2 && roteiro[i + 1][0] <= t) i++; const [a, r0] = roteiro[i], [b, r1] = roteiro[i + 1]; return c.lenta + (c.corte - c.lenta) * (r0 + (r1 - r0) * Math.min(1, (t - a) / (b - a))); };
export function contaGiros(c) {
  const el = h('canvas', { width: 300, height: 300, 'aria-hidden': 'true' }), x = el.getContext('2d'), max = Math.ceil(c.corte / 1000) + 1, ang = r => Math.PI * (.75 + 1.5 * r / (max * 1000));
  el.por = rpm => {
    x.clearRect(0, 0, 300, 300); x.fillStyle = '#1b1f22'; x.beginPath(); x.arc(150, 150, 146, 0, 7); x.fill(); x.lineWidth = 12; x.strokeStyle = '#c61f2b'; x.beginPath(); x.arc(150, 150, 128, ang(c.corte), ang(max * 1000)); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 30px "Barlow Condensed", sans-serif';
    for (let i = 0; i <= max * 2; i++) { const a = ang(i * 500), g = i % 2 === 0; x.strokeStyle = '#eef2f0'; x.lineWidth = g ? 4 : 2; x.beginPath(); x.moveTo(150 + Math.cos(a) * 134, 150 + Math.sin(a) * 134); x.lineTo(150 + Math.cos(a) * (g ? 114 : 124), 150 + Math.sin(a) * (g ? 114 : 124)); x.stroke(); if (g) { x.fillStyle = '#eef2f0'; x.fillText(i / 2, 150 + Math.cos(a) * 92, 150 + Math.sin(a) * 92); } }
    const a = ang(rpm); x.strokeStyle = '#f5b91a'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(150 - Math.cos(a) * 18, 150 - Math.sin(a) * 18); x.lineTo(150 + Math.cos(a) * 112, 150 + Math.sin(a) * 112); x.stroke(); x.fillStyle = '#eef2f0'; x.beginPath(); x.arc(150, 150, 11, 0, 7); x.fill(); x.font = '700 34px "Barlow Condensed", sans-serif'; x.fillText(n(Math.round(rpm / 10) * 10), 150, 232); x.font = '600 19px "Barlow Condensed", sans-serif'; x.fillText('rpm', 150, 258);
  };
  el.por(0); return el;
}
export function motor(c) {
  const g = contaGiros(c), b = tocar(`motores/${c.id}`, 'Ligar o motor', `Lenta em ${n(c.lenta)}, corte em ${n(c.corte)} rpm`); let q;
  b.addEventListener('tocou', () => { const f = () => { if (!b.isConnected) return; g.por(giroEm(tempoSom(), c)); q = requestAnimationFrame(f); }; f(); }); b.addEventListener('parou', () => { cancelAnimationFrame(q); g.por(0); });
  document.fonts?.ready.then(() => g.por(0)); return h('div', { class: 'giro' }, g, b);
}
export default async function () {
  const [{ carros, preco }, imagens] = await Promise.all([dados('frota'), dados('imagens')]);
  const palcoEl = h('div', { class: 'palco' }), ficha = h('div', { class: 'ficha' }), fila = h('div', { class: 'minis' }); let p3, atual = carros.find(c => c.id === memoria.ler('carro')) || carros.find(c => c.id === 'civic');
  function abre(c, rola) {
    atual = c; memoria.gravar('carro', c.id); fila.querySelectorAll('.mini').forEach(b => { const s = b.c === c; b.setAttribute('aria-pressed', String(s)); if (s && rola) fila.scrollLeft = b.offsetLeft - fila.offsetLeft - fila.clientWidth / 2 + 66; });
    const nomeCor = h('p', { class: 'fraca', role: 'status' }, `${c.original.nome}, de fábrica`), latas = h('div', { class: 'latas' });
    const lata = (nome, hex, id, tipo) => h('button', { type: 'button', class: 'lata', style: `background:${hex}`, 'aria-label': nome, title: nome, 'aria-pressed': String(!id), onclick: e => { latas.querySelectorAll('.lata').forEach(l => l.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); nomeCor.textContent = id ? `${nome}, tinta ${acab[tipo]}` : `${nome}, de fábrica`; p3?.palco.pintar(c.id, id); } });
    latas.append(lata(c.original.nome, c.original.hex), ...c.cores.map(k => lata(k.nome, k.hex, k.id, k.acabamento)));
    ficha.replaceChildren(h('h2', {}, c.nome), h('p', { class: 'fraca' }, c.ano + (dono[c.id] ? `, na história é de ${dono[c.id]}` : ', chegou em 22 de dezembro')),
      h('dl', {}, [['Motor', c.motor || motores[c.id]], ['Potência', `${c.cv} cv`], ['Torque', `${c.nm} Nm`], ['Peso', `${n(c.kg)} kg`], ['Peso por cavalo', `${n(c.kg / c.cv, 1)} kg`], ['Tração', c.moto ? 'Traseira, por corrente' : tracao[c.tracao]], ['Marchas', c.marchas.length]].map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])),
      h('h3', {}, 'Pintura da época'), latas, nomeCor, motor(c));
    p3?.mostrar(p => p.carro(c.id));
  }
  fila.append(...carros.map(c => { const b = h('button', { type: 'button', class: 'mini', onclick: () => abre(c) }, img(`mini/carros/${c.id}.webp`, ''), c.nome); b.c = c; return b; }));
  const cols = [['nome', 'Veículo'], ['cv', 'Potência'], ['nm', 'Torque'], ['kg', 'Peso'], ['rel', 'kg por cv'], ['corte', 'Corte']], corpo = h('tbody'), cab = h('tr'); let ord = 'rel', sentido = 1; const linhas = carros.map(c => ({ ...c, rel: c.kg / c.cv }));
  const tabela = () => { linhas.sort((a, b) => sentido * (ord === 'nome' ? a.nome.localeCompare(b.nome) : a[ord] - b[ord])); cab.replaceChildren(...cols.map(([k, t]) => h('th', { scope: 'col', 'aria-sort': k === ord ? (sentido > 0 ? 'ascending' : 'descending') : null }, h('button', { type: 'button', onclick: () => { sentido = k === ord ? -sentido : k === 'nome' || k === 'rel' || k === 'kg' ? 1 : -1; ord = k; tabela(); } }, t)))); corpo.replaceChildren(...linhas.map(c => h('tr', {}, h('td', {}, `${c.nome} `, h('span', { class: 'fraca' }, c.ano)), h('td', {}, `${c.cv} cv`), h('td', {}, `${c.nm} Nm`), h('td', {}, `${n(c.kg)} kg`), h('td', {}, n(c.rel, 1)), h('td', {}, n(c.corte))))); }; tabela();
  const el = vista('A frota', `${carros.length} veículos com massa, motor, câmbio e tração dos modelos reais. O 3D, a placa e a tinta daqui saem do mesmo código que roda no jogo.`,
    h('div', { class: 'dupla' }, h('div', { style: 'min-width:0' }, palcoEl, fila), ficha),
    secao('Quem anda mais', 'Quanto menos peso para cada cavalo, melhor. Toque em uma coluna para ordenar.', h('div', { class: 'rola' }, h('table', {}, h('thead', {}, cab), corpo))),
    secao('Do arquivo quebrado ao asfalto', `Rodas coladas, vidros opacos, escalas erradas. Cada veículo passou por esta mesa antes de rodar. Na oficina do jogo, a pintura custa R$ ${n(preco?.carro ?? 1400)} no carro e R$ ${n(preco?.moto ?? 450)} na moto.`, carretel(imagens.filter(x => x.grupo === 'sessoes' && (x.tema === 'carros' || x.tema === 'oficina')))),
    secao('Mesa de inspeção', 'As fotos que conferiram eixo, roda e carroceria dos nove primeiros carros.', carretel(imagens.filter(x => x.grupo === 'inspecao'))));
  return { el, async pronto() { abre(atual, true); p3 = await usarPalco(palcoEl); p3?.mostrar(p => p.carro(atual.id)); } };
}
