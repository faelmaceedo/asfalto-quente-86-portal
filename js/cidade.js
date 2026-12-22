// Mapa de Teresina em quatro fases e a galeria dos modelos da cidade.
import { h, dados, n, img, vista, secao, escolha, medidas, usarPalco, carretel } from './base.js';
const nomesCat = { Popular: 'Casas simples', Antiga: 'Casas antigas', Media: 'Casas de classe média', Sobrado: 'Sobrados', Comercio: 'Comércio', Oficina: 'Oficinas', Posto: 'Postos', Arvore: 'Árvores', Estrutura: 'Rua e estrutura', Outros: 'Outros', Revisar: 'Em revisão' };
const bonito = f => { const t = f.replace('.glb', '').replace(/__from.*|_v\d+$/, '').replace(/[_-]+/g, ' ').trim(); return t[0].toUpperCase() + t.slice(1); };
export default async function () {
  const [mapa, cat, imagens] = await Promise.all([dados('mapa'), dados('cidade'), dados('imagens')]);
  const final = mapa[3], ponte = f => f.marcos.find(m => m[0] === 'Ponte JK').slice(1), base = ponte(final);
  // Tudo na régua do jogo (1:2), alinhado pela Ponte JK.
  for (const f of mapa) {
    const k = f.escala === 1 ? .5 : 1, [px, pz] = ponte(f), X = x => (x - px) * k + base[0], Z = z => (z - pz) * k + base[1];
    const faz = linhas => { const p = new Path2D(); for (const l of linhas) { p.moveTo(X(l[0]), Z(l[1])); for (let i = 2; i < l.length; i += 2) p.lineTo(X(l[i]), Z(l[i + 1])); } return p; };
    const b = f.limites; Object.assign(f, { vias: f.ruas.map(faz), rio: faz(f.agua.flat()), caixa: [X(b.minX), Z(b.minZ), X(b.maxX), Z(b.maxZ)] });
  }
  let fase = 3, cam = { x: 0, y: 0, k: .1 }, nomes = true, achado; const tela = h('canvas', { tabindex: 0, role: 'img', 'aria-label': 'Mapa das ruas de Teresina no jogo. Arraste para mover e use os botões para aproximar.' }), ctx = tela.getContext('2d');
  const info = h('div'), noite = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  let pend = 0; const pede = () => { pend ||= requestAnimationFrame(desenha); };
  function desenha() {
    pend = 0; const r = Math.min(2, devicePixelRatio), w = tela.clientWidth, a = tela.clientHeight; if (!w) return;
    if (tela.width !== w * r || tela.height !== a * r) { tela.width = w * r; tela.height = a * r; }
    const f = mapa[fase], esc = noite(), cor = esc ? { chao: '#17222b', rio: '#1f4d6b', rua: ['#40515d', '#7b8d97', '#f0b83a'], txt: '#edf2f3', halo: '#17222b', fant: '#22313c' } : { chao: '#dfe6dc', rio: '#8fbdd3', rua: ['#a9b5ab', '#6b786f', '#c61f2b'], txt: '#17211c', halo: '#f4f7f3', fant: '#ccd6cb' };
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = cor.chao; ctx.fillRect(0, 0, tela.width, tela.height);
    ctx.setTransform(cam.k * r, 0, 0, cam.k * r, (w / 2 - cam.x * cam.k) * r, (a / 2 - cam.y * cam.k) * r); ctx.lineCap = ctx.lineJoin = 'round'; const px = 1 / cam.k;
    if (fase < 3) { ctx.strokeStyle = cor.fant; ctx.lineWidth = Math.max(6, px); for (const v of final.vias) ctx.stroke(v); }
    ctx.fillStyle = cor.rio; ctx.fill(f.rio, 'evenodd');
    [Math.max(4, .6 * px), Math.max(8, 1.1 * px), Math.max(13, 1.9 * px)].forEach((l, i) => { ctx.strokeStyle = cor.rua[i]; ctx.lineWidth = l; ctx.stroke(f.vias[i]); });
    if (fase < 3) { ctx.strokeStyle = cor.txt; ctx.lineWidth = 1.5 * px; ctx.setLineDash([8 * px, 6 * px]); const [x0, y0, x1, y1] = f.caixa; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); ctx.setLineDash([]); }
    ctx.setTransform(r, 0, 0, r, 0, 0); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const ocup = [], escreve = (t, x, y, forte) => { const X = (x - cam.x) * cam.k + w / 2, Y = (y - cam.y) * cam.k + a / 2; if (X < -60 || Y < -20 || X > w + 60 || Y > a + 20) return; ctx.font = `${forte ? 700 : 500} ${forte ? 14 : 13}px Asap, sans-serif`; const L = ctx.measureText(t).width / 2 + 5; if (!forte && ocup.some(o => Math.abs(o[0] - X) < o[2] + L && Math.abs(o[1] - Y) < 17)) return; ocup.push([X, Y, L]); ctx.lineWidth = 4; ctx.strokeStyle = cor.halo; ctx.strokeText(t, X, Y); ctx.fillStyle = cor.txt; ctx.fillText(t, X, Y); return [X, Y]; };
    if (achado) { const p = escreve(achado[0], achado[1], achado[2], true); if (p) { ctx.fillStyle = '#c61f2b'; ctx.beginPath(); ctx.arc(p[0], p[1] + 12, 7, 0, 7); ctx.fill(); ctx.stroke(); } }
    if (nomes && fase === 3) { for (const m of final.marcos) if (/Ponte|Potycabana/.test(m[0]) && cam.k > .11) escreve(m[0], m[1], m[2], true); for (const b of final.bairros) if (b[3] || cam.k > .22) escreve(b[0], b[1], b[2]); }
  }
  const enquadra = ([x0, y0, x1, y1], folga = 1.06) => { cam = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, k: Math.min(tela.clientWidth / (x1 - x0), tela.clientHeight / (y1 - y0)) / folga }; pede(); };
  const mostraFase = i => { fase = i; achado = undefined; const f = mapa[i]; info.replaceChildren(h('p', { style: 'margin-top:.4rem' }, f.texto), medidas([['Quando', f.quando], ['Trechos de rua', n(f.trechos)], ['Ruas no jogo', n(f.km) + ' km'], ['Escala', f.escala === 1 ? '1:1' : '1:2']])); enquadra(mapa[i === 3 ? 3 : i].caixa, i === 3 ? 1.04 : 1.5); };
  const zoom = (k, x = tela.clientWidth / 2, y = tela.clientHeight / 2) => { const wx = (x - tela.clientWidth / 2) / cam.k + cam.x, wy = (y - tela.clientHeight / 2) / cam.k + cam.y; cam.k = Math.min(2.5, Math.max(.03, cam.k * k)); cam.x = wx - (x - tela.clientWidth / 2) / cam.k; cam.y = wy - (y - tela.clientHeight / 2) / cam.k; pede(); };
  const dedos = new Map(); let pinca = 0, meio, apaga; const dica = h('div', { class: 'dica', 'aria-hidden': 'true' }, 'Use dois dedos para mover o mapa');
  // Um dedo rola a página; dois movem e aproximam o mapa.
  for (const t of ['touchstart', 'touchmove']) tela.addEventListener(t, e => { if (e.touches.length > 1) { e.preventDefault(); dica.classList.remove('on'); } else if (t === 'touchmove') { dica.classList.add('on'); clearTimeout(apaga); apaga = setTimeout(() => dica.classList.remove('on'), 900); } }, { passive: false });
  tela.addEventListener('pointerdown', e => { tela.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.offsetX, e.offsetY]); pinca = 0; meio = undefined; });
  tela.addEventListener('pointermove', e => { const a = dedos.get(e.pointerId); if (!a) return; if (dedos.size === 1 && e.pointerType !== 'touch') { cam.x -= (e.offsetX - a[0]) / cam.k; cam.y -= (e.offsetY - a[1]) / cam.k; } dedos.set(e.pointerId, [e.offsetX, e.offsetY]); if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]), c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (meio) { cam.x -= (c[0] - meio[0]) / cam.k; cam.y -= (c[1] - meio[1]) / cam.k; } meio = c; if (pinca) zoom(d / pinca, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); pinca = d; } pede(); });
  for (const t of ['pointerup', 'pointercancel']) tela.addEventListener(t, e => { dedos.delete(e.pointerId); pinca = 0; meio = undefined; });
  tela.addEventListener('wheel', e => { if (!e.ctrlKey && document.activeElement !== tela) return; e.preventDefault(); zoom(Math.exp(-e.deltaY * .0015), e.offsetX, e.offsetY); }, { passive: false });
  tela.addEventListener('keydown', e => { const p = 60 / cam.k, m = { ArrowLeft: [-p, 0], ArrowRight: [p, 0], ArrowUp: [0, -p], ArrowDown: [0, p] }[e.key]; if (m) { cam.x += m[0]; cam.y += m[1]; pede(); e.preventDefault(); } if (e.key === '+' || e.key === '=') zoom(1.4); if (e.key === '-') zoom(1 / 1.4); });
  const lista = h('datalist', { id: 'bairros' }, final.bairros.map(b => h('option', { value: b[0] })));
  const busca = h('input', { class: 'campo', type: 'search', list: 'bairros', placeholder: 'Procurar um bairro', 'aria-label': 'Procurar um bairro' });
  let trocaFase; const cx = h('div'); const fases = i => { trocaFase = escolha(mapa.map((f, j) => [j, f.nome]), i, mostraFase); cx.replaceChildren(trocaFase); }; fases(3);
  busca.addEventListener('input', () => { const b = final.bairros.find(x => x[0].toLowerCase() === busca.value.trim().toLowerCase()); if (!b) return; if (fase !== 3) { fases(3); mostraFase(3); } achado = b; cam = { x: b[1], y: b[2], k: .5 }; pede(); });
  const quadro = h('div', { class: 'mapa' }, tela, dica, h('div', { class: 'zoom' }, h('button', { type: 'button', 'aria-label': 'Aproximar', onclick: () => zoom(1.5) }, '+'), h('button', { type: 'button', 'aria-label': 'Afastar', onclick: () => zoom(1 / 1.5) }, '−')), h('small', {}, '© OpenStreetMap contributors'));

  // Galeria
  const palcoEl = h('div', { class: 'palco' }), ficha = h('div', { class: 'ficha' }), grade = h('div', { class: 'minis grade' }), cats = Object.keys(nomesCat).filter(c => cat.modelos.some(m => m.c === c));
  let p3, escolhido;
  const abre = m => { escolhido = m; grade.querySelectorAll('.mini').forEach(b => b.setAttribute('aria-pressed', String(b.m === m))); ficha.replaceChildren(h('h2', {}, bonito(m.f)), h('dl', {}, h('dt', {}, 'Tipo'), h('dd', {}, nomesCat[m.c] || m.c), h('dt', {}, 'Triângulos'), h('dd', {}, n(m.t)), h('dt', {}, 'Arquivo original'), h('dd', {}, n(m.a, 2) + ' MB'), h('dt', {}, 'No jogo'), h('dd', {}, n(m.d, 2) + ' MB'))); p3?.mostrar(p => p.modelo(m.f)); };
  const enche = c => { const ms = cat.modelos.filter(m => m.c === c); grade.replaceChildren(...ms.map(m => { const b = h('button', { type: 'button', class: 'mini', 'aria-pressed': 'false', onclick: () => abre(m) }, img(`mini/cidade/${m.f.replace('.glb', '')}.webp`, ''), bonito(m.f)); b.m = m; return b; })); abre(ms[0]); };
  const el = vista('Teresina, 2005', 'Ruas, rios e relevo de dados abertos, sem os bairros que só surgiram depois. A cidade cresceu em quatro saltos, desenhados aqui na mesma régua.',
    h('section', { style: 'margin-top:26px' }, cx, quadro, h('div', { class: 'busca', style: 'margin-top:.9rem' }, busca, lista, h('button', { type: 'button', class: 'bot', 'aria-pressed': 'true', onclick: e => { nomes = !nomes; e.currentTarget.setAttribute('aria-pressed', String(nomes)); pede(); } }, 'Nomes dos bairros')), info),
    secao('Noventa peças de cidade', `Casas, comércios, prédios e árvores, reduzidos de ${n(cat.antes, 1)} MB para ${n(cat.depois, 1)} MB e vestidos no mesmo estilo.`, h('div', { style: 'margin-top:1rem' }, escolha(cats.map(c => [c, nomesCat[c] || c]), 'Popular', enche)), h('div', { class: 'dupla' }, palcoEl, ficha), grade),
    secao('A cidade em imagens', 'Das primeiras prévias aos bairros conferidos um a um.', carretel(imagens.filter(x => x.tema === 'cidade' && x.grupo !== 'inspecao'))));
  const obs = new ResizeObserver(pede); addEventListener('turno', pede);
  return { el, pronto() { obs.observe(tela); mostraFase(3); if (tela.clientWidth < 700) { cam.k *= 1.9; cam.x = 900; cam.y = -1300; } const io = new IntersectionObserver(async es => { if (!es[0].isIntersecting) return; io.disconnect(); p3 = await usarPalco(palcoEl); if (p3 && escolhido) p3.mostrar(p => p.modelo(escolhido.f)); }, { rootMargin: '200px' }); enche('Popular'); io.observe(palcoEl); }, sair() { obs.disconnect(); removeEventListener('turno', pede); } };
}
