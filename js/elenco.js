import { h, dados, img, vista, secao, escolha, tocar, usarPalco, carretel } from './base.js';
// nome no jogo, arquivo, nome mostrado, idade, carro, texto, fala, tem voz
const gente = [
  ['Rafa', 'rafa', 'Rafa', 29, 'Civic 2000', 'Volta de São Paulo depois de três anos entregando encomenda de moto. Fala pouco, teima muito, e veio só buscar um carro.', 'Eu só vim buscar o carro.', 1],
  ['Lígia', 'ligia', 'Lígia', 35, 'Uno Turbo 1994', 'Mora no Aeroporto, na Zona Norte, e montou sozinha o motor do Uno. Levou onze meses. Ensina quem senta e não mexe em nada.', 'Todo mundo respeita o Uno depois que ele passa. Eu queria que respeitassem quando ele encosta.', 1],
  ['Raimundo', 'raimundo', 'Seu Raimundo', 61, 'Oficina 86', 'Pai de Rafa e dono da oficina. Mecânico de poucas palavras. Não foi buscar o filho na rodoviária, mandou alguém.', '', 1],
  ['Toinho', 'toinho', 'Toinho', 29, 'Voyage GL 1990', 'O melhor amigo. Conhece cada atalho da cidade e fala o caminho inteiro.', 'Vai por aí não. Vamos pela Primavera, que é mais fresco.', 1],
  ['Neguinho', 'chagas', 'Chagas', 31, 'Chevette SL 1976', 'Trabalha com barro no Poti Velho e corre de tração traseira. Calmo na fala e de lado na curva.', 'Tração traseira, parceiro. Segura essa.', 1],
  ['Socorro', 'socorro', 'Socorro', 43, 'Kadett 1990', 'Escrivã de polícia há vinte anos. Larga melhor que todo mundo porque não tem pressa.', 'Pisca no verde, não antes.', 1],
  ['Dudu', 'dudu', 'Dudu', 19, 'Corsa 1998', 'Filma tudo e publica no fórum. Tem uma lan house como quartel-general.', 'Calma, deixa eu filmar. Faz de novo, mas agora com emoção.', 1],
  ['Beto', 'beto', 'Beto', 36, 'Gol GTI 1999', 'Perito de seguradora, vindo do Recife. Educado, frio e muito difícil de enganar.', 'Batida não mente. Quem mente é o dono.', 1],
  ['Ítalo', 'italo', 'Ítalo', 27, 'Eclipse GSX 1999', 'Cantor de banda de forró. Chega depois de todos para que todos vejam.', 'Boa noite, Teresina! Quem tá solteiro levanta a chave do carro!', 1],
  ['Otávio', 'otavio', 'Otávio', 54, 'Alpina B12 1998', 'Dono da Meireles Veículos. Resolve o problema dos outros e nunca esquece que resolveu.', 'Eu nunca obriguei ninguém. Eu só perguntei do que cada um precisava.', 1],
  ['Zé do Uno', 'ze-do-uno', 'Zé do Uno', 45, 'Muita conversa', 'Já venceu todo mundo, em corridas que ninguém viu. De vez em quando acerta.', '', 1],
  ['Dona Graça', 'dona-graca', 'Dona Graça', 65, 'Feijão no fogo', 'Mãe da Lígia. Na casa dela ninguém sai de barriga vazia.', '', 1],
  ['Kelly', 'kelly', 'Kelly', 0, '', 'Mulher do Toinho e mãe da Yasmin. Faz unha, não faz milagre.', '', 0], ['Nildo', 'nildo', 'Nildo', 0, 'Saveiro com paredão', 'Dono de carro de som. Anuncia festa, promoção e despedida.', '', 0],
  ['Renata', 'renata', 'Renata', 0, '', 'Professora na Ininga e ex-noiva de Rafa. Tem uma caixa dele guardada.', '', 0], ['Nazaré', 'nazare', 'Tia Nazaré', 0, '', 'Tia de Chagas e ceramista do polo do Poti Velho. Molda sem olhar.', '', 0],
  ['Lourdes', 'lourdes', 'Dona Lourdes', 0, '', 'Mãe de Rafa. Mora em Picos e telefona a cobrar.', '', 0], ['Wellington', 'wellington', 'Wellington', 0, '', 'Filho da Socorro.', '', 0], ['Clara', 'clara', 'Clara', 0, '', 'Filha do Beto. Eles se veem a cada dois meses.', '', 0],
  ['Genésio', 'genesio', 'Seu Genésio', 0, '', 'Mora na Santa Maria da Codipi.', '', 0], ['Hélio', 'helio', 'Hélio', 0, '', 'Está chegando à história.', '', 0], ['Verônica', 'veronica', 'Verônica', 0, '', 'Está chegando à história.', '', 0] ];
export default async function () {
  const imagens = await dados('imagens'), palcoEl = h('div', { class: 'palco' }), ficha = h('div', { class: 'ficha' }), a = h('div', { class: 'minis gente' }), b = h('div', { class: 'minis gente' }); let p3, atual = gente[0];
  const rosto = (rotulo, forma) => { const r = h('input', { type: 'range', min: 0, max: 100, value: 0, 'aria-label': rotulo }); r.addEventListener('input', () => p3?.palco.expressao(forma, r.value / 100)); return h('label', { style: 'display:grid;grid-template-columns:110px 1fr;align-items:center' }, rotulo, r); };
  function abre(g) {
    atual = g; for (const x of [a, b]) x.querySelectorAll('.mini').forEach(m => m.setAttribute('aria-pressed', String(m.g === g)));
    const [, arq, nome, idade, carro, texto, fala, voz] = g, som = voz && tocar(`vozes/${arq}`, `Ouvir ${nome}`, 'Voz sintética, criada por descrição');
    if (som) { som.addEventListener('tocou', () => p3?.palco.falar(30)); som.addEventListener('parou', () => p3?.palco.falar(0)); }
    ficha.replaceChildren(h('h2', {}, nome), h('p', { class: 'fraca' }, [idade ? `${idade} anos` : 'Personagem novo, em construção', carro].filter(Boolean).join('. ')), h('p', { style: 'margin-top:.7rem' }, texto), fala && h('blockquote', { class: 'pedido', style: 'margin-inline:0' }, fala), som && h('div', { style: 'margin-top:1rem' }, som),
      h('h3', {}, 'Câmera'), escolha([['busto', 'Rosto'], ['perfil', 'Perfil'], ['corpo', 'Corpo inteiro']], 'busto', k => { if (p3) { p3.palco.girar = false; p3.palco.plano(k); } }), h('h3', {}, 'Expressão'), rosto('Sorriso', 'sorriso'), rosto('Boca', 'boca'), rosto('Olhos', 'pisca'));
    p3?.mostrar(p => p.elenco(g[0]));
  }
  gente.forEach((g, i) => { const m = h('button', { type: 'button', class: 'mini', 'aria-pressed': 'false', onclick: () => { abre(g); if (i > 11 || palcoEl.getBoundingClientRect().top < 0) palcoEl.scrollIntoView({ block: 'center' }); } }, img(`mini/elenco/${g[1]}.webp`, ''), g[2]); m.g = g; (i < 12 ? a : b).append(m); });
  const el = vista('O elenco', 'Doze pessoas com casa, carro e motivo. Mais dez estão chegando com as missões novas. Rostos e vozes são inventados: nenhum é cópia de alguém.',
    h('div', { class: 'dupla' }, h('div', { style: 'min-width:0' }, palcoEl, a), ficha), secao('Quem está chegando', 'Já têm corpo, rosto e roupa. As histórias delas ainda estão sendo escritas.', b),
    secao('Do boneco à pessoa', 'A evolução dos modelos em 22 de dezembro, defeitos incluídos.', carretel(imagens.filter(x => x.tema === 'elenco'))));
  return { el, async pronto() { abre(atual); p3 = await usarPalco(palcoEl); if (p3) { p3.palco.girar = false; p3.mostrar(p => p.elenco(atual[0])); } } };
}
