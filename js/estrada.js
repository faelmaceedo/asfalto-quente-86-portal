// A linha do tempo: uma estrada que serpenteia entre os marcos, com o Civic do Rafa acompanhando a leitura.
import { h, dados, img, carretel, video, tocar, dataLonga, medidas, n, calmo } from './base.js';
import { marcos, frentes, proximos } from '../dados/marcos.js';
const NS = 'http://www.w3.org/2000/svg', svg = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
const somNome = { 'motores/alpina': ['Alpina B12, V12 de 6 litros', 'Da marcha lenta ao corte'], 'vozes/ligia': ['A voz da Lígia', 'Frase de teste'], 'musica/pisa-fundo': ['Pisa fundo', 'Versão aprovada, com o refrão novo'] };
export const chapa = q => { const m = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'][+q.slice(5, 7) - 1]; return h('span', { class: 'chapa', 'aria-hidden': 'true' }, h('small', {}, 'PI - TERESINA'), h('b', {}, `${m}-${q.slice(8, 10)}${q.slice(11, 13)}`)); };
export default async function () {
  const [imagens, num] = await Promise.all([dados('imagens'), dados('numeros')]), porId = new Map(imagens.map(x => [x.id, x]));
  const heroi = h('section', { class: 'heroi' }, img('projeto/arte-conceitual.webp', 'Os nove carros do jogo lado a lado no asfalto molhado, com o céu magenta e laranja do fim de tarde', { fetchpriority: 'high' }),
    h('div', { class: 'miolo' }, h('h1', {}, 'Asfalto', h('br'), 'Quente 86'), h('div', {}, h('p', {}, 'Um jogo de corrida de rua em mundo aberto, na Teresina de 2005. Esta é a estrada da construção dele: cada placa é um dia e uma hora em que alguma coisa mudou.'),
      h('div', { class: 'fila' }, h('button', { type: 'button', class: 'bot cheio', onclick: () => caixa.scrollIntoView() }, 'Pegar a estrada'), h('a', { class: 'bot claro', href: '#cinema' }, 'Ver os trailers')))));
  let estado = {};
  const blocos = marcos.map(m => {
    estado = { ...estado, ...m.e };
    const el = h('article', { class: 'marco', 'data-f': m.f.join(' ') },
      m.obra && h('div', { class: 'obra', 'aria-hidden': 'true', style: 'margin-bottom:1.2rem' }),
      h('header', {}, chapa(m.q), h('time', { class: 'fraca', datetime: m.q }, dataLonga(m.q), h('br'), m.f.map(f => frentes[f]).join(', '))),
      h('h2', {}, m.t), m.pedido && h('blockquote', { class: 'pedido', style: 'margin-inline:0' }, h('cite', {}, 'O pedido'), m.pedido), m.x.map(p => h('p', {}, p)),
      m.n && medidas(m.n, m.setas !== false), m.v && video(m.v, m.t), m.a && tocar(m.a, ...somNome[m.a]), m.m && carretel(m.m.map(i => Array.isArray(i) ? { ...porId.get(i[0]), legenda: i[1] } : porId.get(i)).filter(Boolean)),
      (m.ir || m.c) && h('div', { class: 'fila' }, m.ir?.map(([v, t]) => h('a', { class: 'bot', href: '#' + v }, t)), m.c && h('span', { class: 'c' }, 'Salvo no projeto como ', h('code', {}, m.c))));
    el.estado = estado; el.q = m.q; return el;
  });
  const fim = h('article', { class: 'marco fim' }, h('div', { class: 'obra', 'aria-hidden': 'true' }), h('h2', { style: 'margin-top:1.2rem' }, 'A pista continua'), h('ul', { class: 'proximos' }, proximos.map(([a, b]) => h('li', {}, h('b', {}, a), h('span', {}, b)))),
    h('p', { class: 'fraca' }, `Até aqui: ${n(num.arquivos)} arquivos no projeto, ${n(num.linhas)} linhas de código e ferramentas, ${num.testes} arquivos de teste e ${num.falas} falas e narrações na história.`));
  const desenho = svg('svg', { 'aria-hidden': 'true' }), carro = h('div', { class: 'piloto', 'aria-hidden': 'true' }, img('mini/civic-topo.webp', '')), caixa = h('div', { class: 'estrada' }, desenho, carro, blocos, fim);
  const campo = (r, k) => { const b = h('b', {}, '0'); return [h('div', {}, b, h('span', {}, r)), k, b]; };
  const campos = [campo('km de ruas', 'km'), campo('veículos', 'veiculos'), campo('modelos na cidade', 'modelos'), campo('personagens', 'elenco'), campo('cenas filmadas', 'cenas')];
  const painel = h('div', { class: 'painel', role: 'group', 'aria-label': 'Tamanho do jogo neste ponto da estrada' }, campos.map(c => c[0]));
  let filtro = '';
  const filtros = h('div', { class: 'miolo filtros' }, h('div', { class: 'fila', role: 'group', 'aria-label': 'Mostrar só uma frente' }));
  const pintaFiltros = () => filtros.firstChild.replaceChildren(...[['', 'Tudo'], ...Object.entries(frentes)].map(([k, t]) => h('button', { type: 'button', class: 'bot', 'aria-pressed': String(k === filtro), onclick: () => { filtro = k; pintaFiltros(); for (const b of blocos) b.hidden = !!k && !b.dataset.f.split(' ').includes(k); lados(); tracar(); filtros.querySelector('[aria-pressed=true]').focus(); } }, t)));
  pintaFiltros();
  const lados = () => [...blocos, fim].filter(b => !b.hidden).forEach((b, i) => b.classList.toggle('dir', i % 2 === 1)); lados();

  // Traçado: passa ao lado de cada marco e cruza a página nos intervalos.
  let guia, total = 0, altura = 0, onde = -1;
  function tracar() {
    const W = caixa.clientWidth, H = caixa.clientHeight; if (!W) return; altura = H;
    const estreito = W < 761, larg = estreito ? 38 : Math.min(112, W * .085);
    const vivos = [...blocos, fim].filter(b => !b.hidden), lado = b => { const dir = b.classList.contains('dir'); return estreito ? (dir ? 34 : 26) : dir ? W - (W - (b.offsetLeft + b.offsetWidth)) / 2 : b.offsetLeft / 2; };
    let x = lado(vivos[0]), d = `M${x},-20`; const R = estreito ? 0 : Math.min(130, W * .1), s = 26;
    vivos.forEach((b, i) => {
      const t = b.offsetTop, f = t + b.offsetHeight, prox = vivos[i + 1], de = i ? t + 40 : 0, barriga = estreito ? 0 : (b.classList.contains('dir') ? 1 : -1) * Math.min(24, W * .016), fimReta = prox ? (f + prox.offsetTop) / 2 - s - R : H + 20;
      if (fimReta > de + 200) { const m = (de + fimReta) / 2, q = (fimReta - de) / 4; d += `L${x},${de}C${x},${de + q} ${x + barriga},${m - q} ${x + barriga},${m}S${x},${fimReta - q} ${x},${fimReta}`; } else d += `L${x},${fimReta}`;
      if (!prox) return; const nx = lado(prox), m = (f + prox.offsetTop) / 2, v = Math.sign(nx - x);
      d += estreito || Math.abs(nx - x) < R * 2 ? `C${x},${m + 20} ${nx},${m - 20} ${nx},${m + s + R + 40}` : `Q${x},${m - s} ${x + v * R},${m - s + 6}L${nx - v * R},${m + s - 6}Q${nx},${m + s} ${nx},${m + s + R}`; x = nx;
    });
    const p = (stroke, w, extra = {}) => svg('path', { d, fill: 'none', stroke, 'stroke-width': w, 'stroke-linejoin': 'round', ...extra });
    guia = p('none', 0); desenho.setAttribute('viewBox', `0 0 ${W} ${H}`);
    desenho.replaceChildren(p('var(--acostamento)', larg * 1.24), p('var(--asfalto)', larg), p('#e9ecea', larg * .9), p('var(--asfalto)', larg * .9 - (estreito ? 2 : 5)), p('var(--faixa)', estreito ? 2 : 4.5, { 'stroke-dasharray': estreito ? '14 12' : '34 28' }), guia);
    total = guia.getTotalLength(); andar();
  }
  let quadro = 0;
  function andar() {
    quadro = 0; if (!guia || !carro.isConnected) return;
    const alvo = Math.max(30, Math.min(altura - 60, innerHeight * .46 - caixa.getBoundingClientRect().top)); let a = 0, b = total;
    for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (guia.getPointAtLength(m).y < alvo) a = m; else b = m; }
    onde = onde < 0 || calmo() || Math.abs(a - onde) > 4000 ? a : onde + (a - onde) * .16; if (Math.abs(a - onde) > .6) quadro = requestAnimationFrame(andar); a = onde;
    const p = guia.getPointAtLength(a), q = guia.getPointAtLength(Math.min(total, a + 12)), ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI - 90, w = carro.offsetWidth, hh = carro.offsetHeight;
    carro.style.transform = `translate(${p.x - w / 2}px, ${p.y - hh / 2}px) rotate(${ang}deg)`;
    let e = {}; for (const bl of blocos) if (!bl.hidden && bl.offsetTop <= alvo + 40) e = bl.estado;
    for (const [, k, el] of campos) { const v = n(e[k] || 0); if (el.textContent !== v) el.textContent = v; }
  }
  const pede = () => { quadro ||= requestAnimationFrame(andar); }, obs = new ResizeObserver(tracar);
  addEventListener('scroll', pede, { passive: true });
  return { el: h('div', {}, heroi, h('div', {}, filtros, caixa, painel)), pronto() { obs.observe(caixa); tracar(); }, sair() { obs.disconnect(); removeEventListener('scroll', pede); } };
}
