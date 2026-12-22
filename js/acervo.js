import { h, dados, n, img, vista, abrirLupa, segredos } from './base.js';
import { frentes } from '../dados/marcos.js';
const grupos = { '': 'Tudo', sessoes: 'Capturas das sessões', storyboard: 'Fotos das cenas', trailer: 'Provas do trailer', inspecao: 'Inspeção dos carros', batidas: 'Batidas', projeto: 'Arte e prévias' };
const doGrupo = (x, g) => !g || (g === 'batidas' ? /^(funilaria|paineis)/.test(x.grupo) : x.grupo === g);
export default async function () {
  const todas = await dados('imagens'); let ver = 60, lista = [];
  const grade = h('div', { class: 'acervo' }), conta = h('p', { class: 'fraca', role: 'status', style: 'margin-top:1rem' }), mais = h('button', { type: 'button', class: 'bot', style: 'margin-top:1.4rem', onclick: () => { const de = ver; ver += 60; enche(de); } }, 'Mostrar mais 60');
  const busca = h('input', { class: 'campo', type: 'search', 'aria-label': 'Procurar nas legendas' }), sel = (rot, ops) => h('select', { class: 'campo', 'aria-label': rot }, ops.map(([v, t]) => h('option', { value: v }, t)));
  busca.placeholder = 'Procurar na legenda, como Opala ou ponte';
  const g = sel('Tipo de imagem', Object.entries(grupos)), f = sel('Frente', [['', 'Todas as frentes'], ...Object.entries(frentes)]), d = sel('Dia', [['', 'Todos os dias'], ...[...new Set(todas.map(x => x.quando.slice(0, 10)))].sort().map(x => [x, `${+x.slice(8)} de dezembro`])]), o = sel('Ordem', [['1', 'Mais antigas primeiro'], ['-1', 'Mais novas primeiro']]);
  const limpo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const enche = (de = 0) => {
    if (!de) grade.replaceChildren(); const aberto = segredos.abertos;
    lista.slice(de, ver).forEach(x => { const tapa = x.segredo && !aberto; grade.append(h('button', { type: 'button', class: 'foto' + (tapa ? ' segredo' : ''), 'aria-label': tapa ? 'Imagem com segredo da história. Mostrar todas.' : `Ampliar: ${x.legenda}`, onclick: () => { if (x.segredo && !segredos.abertos) { segredos.abrir(); enche(); return; } abrirLupa(lista.filter(y => segredos.abertos || !y.segredo), lista.filter(y => segredos.abertos || !y.segredo).indexOf(x)); } }, img(x.src, tapa ? '' : x.legenda, { width: x.w, height: x.h }), h('span', {}, tapa ? 'Conta parte da história. Toque para mostrar.' : x.legenda))); });
    mais.hidden = ver >= lista.length; conta.textContent = lista.length ? `${n(lista.length)} imagens, ${n(Math.min(ver, lista.length))} na tela` : 'Nenhuma imagem com esses filtros. Tente outra palavra ou volte para Tudo.';
  };
  const filtra = () => { const q = limpo(busca.value.trim()); ver = 60; lista = todas.filter(x => doGrupo(x, g.value) && (!f.value || x.tema === f.value) && (!d.value || x.quando.startsWith(d.value)) && (!q || limpo(x.legenda + ' ' + (x.cena || '')).includes(q))); if (o.value === '-1') lista.reverse(); enche(); };
  let espera; busca.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(filtra, 180); }); for (const s of [g, f, d, o]) s.addEventListener('change', filtra); g.value = 'sessoes'; filtra();
  const exporta = e => e.detail?.setRows?.(lista.map(x => ({ quando: x.quando, frente: frentes[x.tema], legenda: x.legenda }))); addEventListener('claude:export', exporta);
  return { el: vista('O acervo', `${n(todas.length)} imagens feitas durante a construção: capturas de tela, folhas de contato, provas de câmera, inspeções e testes de batida. As dos erros também estão aqui.`, h('div', { class: 'busca' }, busca, g, f, d, o), conta, grade, mais), sair() { removeEventListener('claude:export', exporta); } };
}
