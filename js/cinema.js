import { h, dados, n, img, vista, secao, escolha, video, carretel, raiz, pararSom, segredos } from './base.js';
const caps = ['Prólogo', 'Só vim buscar o carro', 'Beira-rio', 'Sprint Ponte JK', 'O banco de trás', 'Veículo não identificado', 'Farol apagado', 'Batizado da Camila', 'Vidro amarelo', 'Segue assim mesmo', 'A ponte e os finais'];
const variacao = { derrota: 'se você perder', vitoria: 'se você vencer' };
const nomeCena = c => { const t = c.id.replace(/-(derrota|vitoria)$/, '').replace(/-/g, ' '); const v = c.id.match(/-(derrota|vitoria)$/)?.[1]; const especial = { prologo: 'O carro inteiro', atelie: 'O ateliê', 'era-pra-mim': 'Era pra mim', 'ze-viu': 'Zé viu', italo: 'Ítalo', otavio: 'Otávio', trofeu: 'O troféu', 'beira-rio': 'Beira-rio', 'sprint-fim': 'Chegada da Sprint', 'ultima-chamada': 'Última chamada' }[c.id.replace(/-(derrota|vitoria)$/, '')]; return (especial || t[0].toUpperCase() + t.slice(1)) + (v ? `, ${variacao[v]}` : ''); };
const tempo = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export default async function () {
  const [cenas, imagens, tomadas] = await Promise.all([dados('historia'), dados('imagens'), dados('tomadas')]), total = cenas.reduce((s, c) => s + c.segundos, 0);
  const sala = h('div'), fotos = h('div'); let cap = 0;
  function abreCap(k) {
    cap = +k; const l = cenas.filter(c => c.capitulo === cap);
    if (cap > 3 && !segredos.abertos) { sala.replaceChildren(h('div', { class: 'aviso-caixa' }, h('p', {}, 'Daqui para a frente as cenas entregam a história, do meio até os finais. Se você pretende jogar sem saber, pare no capítulo 3.'), h('button', { type: 'button', class: 'bot', onclick: () => { segredos.abrir(); abreCap(cap); } }, 'Mostrar mesmo assim'))); fotos.replaceChildren(); return; }
    const tela = h('div'), lista = h('ol', {}, l.map((c, i) => h('li', {}, h('button', { type: 'button', class: 'sessao', onclick: () => passa(i, true) }, img(`mini/video/cenas/${c.id}.webp`, ''), h('b', {}, nomeCena(c), h('span', {}, `${tempo(c.segundos)}, ${c.falas} falas`))))));
    const passa = (i, toca) => { pararSom(); lista.querySelectorAll('.sessao').forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); const c = l[i]; if (!toca) { const cx = video(`cenas/${c.id}`, nomeCena(c)); cx.style.margin = 0; tela.replaceChildren(cx); return; } const v = h('video', { controls: true, playsinline: true, src: `${raiz}midia/video/cenas/${c.id}.mp4` }); v.addEventListener('play', pararSom); v.addEventListener('ended', () => { if (i + 1 < l.length && !/-(derrota|vitoria)$/.test(l[i + 1].id)) passa(i + 1, true); }); tela.replaceChildren(v); v.play().catch(() => {}); };
    sala.replaceChildren(h('div', { class: 'sala' }, tela, lista)); passa(0, false);
    const ids = new Set(l.map(c => c.id)), fs = imagens.filter(x => ids.has(x.cena)); fotos.replaceChildren(h('h3', { style: 'margin-top:1.6rem' }, `Fotos de conferência deste capítulo (${fs.length})`), h('p', { class: 'fraca' }, 'Antes de gravar, cada plano vira uma foto para achar câmera torta, gente fora do quadro e sombra errada.'), fs.length ? carretel(fs) : '');
  }
  abreCap(0);
  const doTrailer = q => imagens.filter(x => x.grupo === 'storyboard' && x.id.includes(`trailer-${q}`)).sort((a, b) => a.id.localeCompare(b.id));
  const el = vista('O cinema', `Tudo é filmado dentro do jogo, com os mesmos carros e as mesmas ruas. São dois trailers prontos, dois em preparo e ${cenas.length} cenas de história, com ${n(Math.round(total / 60))} minutos.`,
    secao('Teresina acorda', 'O primeiro trailer: nove carros, 29 tomadas e um dia inteiro na cidade.', h('div', { style: 'max-width:960px' }, video('trailer-cidade', 'Trailer da cidade'))),
    secao('A volta de Rafa', 'O trailer da história, montado com as primeiras cutscenes. Esta versão não convenceu: ainda não tem vozes e usa os bonecos antigos. Dela nasceram os dois roteiros novos.', h('div', { style: 'max-width:960px' }, video('trailer-historia', 'Trailer da história'))),
    secao('Os próximos dois', 'Cada foto é um plano pronto para filmar. O de lançamento segue o rap "Pisa fundo". O da história é conduzido pelas falas.', h('h3', { style: 'margin-top:1.2rem' }, 'Trailer de lançamento'), carretel(doTrailer('lancamento')), h('h3', { style: 'margin-top:1.6rem' }, 'Trailer da história'), carretel(doTrailer('historia'))),
    secao('Sessão da história', 'Escolha um capítulo. As cenas tocam em sequência, com legenda.', h('div', { style: 'margin-top:1rem' }, escolha(caps.map((c, i) => [i, i && i < 10 ? `${i}. ${c}` : i ? `10. ${c}` : c]), 0, abreCap)), sala, fotos),
    secao('Tomada por tomada', 'As gravações do trailer da cidade, sem corte e sem música.', h('div', { class: 'fitas' }, tomadas.map(([f, lugar, acao]) => { const v = video(`tomadas/${f}`, lugar); v.style.margin = 0; return h('figure', {}, v, h('figcaption', { style: 'line-height:1.35;margin-top:.4rem' }, h('b', {}, lugar), h('span', { class: 'fraca', style: 'display:block;font-size:.92rem' }, acao))); }))),
    secao('Antes das placas de Teresina', 'A primeira montagem do trailer, com as placas originais dos modelos.', h('div', { style: 'max-width:640px' }, video('trailer-cidade-v1', 'Primeira montagem'))),
    secao('Bastidores', null, carretel(imagens.filter(x => x.tema === 'cinema' && x.grupo === 'sessoes' && (segredos.abertos || !x.segredo)))));
  return { el };
}
