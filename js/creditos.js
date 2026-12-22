import { h, dados, vista, secao } from './base.js';
const link = (u, t) => h('a', { href: u, target: '_blank', rel: 'noopener' }, t);
export default async function () {
  const { modelos, veiculos } = await dados('creditos');
  return { el: vista('Créditos', 'O jogo é feito em cima do trabalho aberto de muita gente.',
    secao('Cidade', null, h('p', {}, 'Ruas, rios e bairros: © ', link('https://www.openstreetmap.org/copyright', 'OpenStreetMap contributors'), ', sob ODbL. Relevo: NASADEM, distribuído pelo OpenTopography. Mancha urbana histórica: WSF Evolution © DLR, CC BY 4.0.')),
    secao('Motor do jogo e física', null, h('p', {}, link('https://threejs.org', 'three.js'), ' desenha, ', link('https://rapier.rs', 'Rapier'), ' calcula contatos. O modelo de pneus adapta o ', link('https://vehicle-fundamentals.prototypeeverything.com', 'Vehicle Fundamentals'), ', da Prototype Everything, MIT-0. O som dos motores é portado do ', link('https://github.com/ange-yaghi/engine-sim', 'Engine Simulator'), ', de Ange Yaghi, licença MIT. Batidas, buzina e partida são sons CC0 do OpenGameArt.')),
    secao('Vozes, músicas e rostos', null, h('p', {}, 'Criados por inteligência artificial, sem gravação nem imitação de pessoa real. Vozes: VoxCPM2, pelo VoiceStudio. Músicas: ACE-Step 1.5, com letra e descrição próprias. Os rostos partem de retratos fictícios.')),
    secao('Veículos', 'Modelos originais publicados no Sketchfab e adaptados: escala, rodas, vidros, placas e pintura. Portal de estudo, sem fins comerciais.', h('ul', { class: 'creditos' }, veiculos.map(([a, b, c, u]) => h('li', {}, u ? link(u, a) : h('b', {}, a), b ? `, por ${b}. ${c}` : `. ${c}`)))),
    secao('Casas, ruas e árvores', 'Publicados no Sketchfab sob CC BY 4.0 e adaptados para o jogo, salvo indicação na página de cada um. A lista inclui candidatos que não entraram na cidade.', h('ul', { class: 'creditos' }, modelos.map(([a, u, b]) => h('li', {}, link(u, a), `, por ${b}`)))),
    secao('Sobre este portal', null, h('p', {}, 'As citações dos pedidos foram encurtadas e tiveram a ortografia ajustada. Horários de Teresina.'))) };
}
