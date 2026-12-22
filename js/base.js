// Peças usadas por todas as vistas.
export const h = (tag, props = {}, ...filhos) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'class') el.className = v; else if (k === 'style') el.style.cssText = v; else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(9)) if (f !== undefined && f !== null && f !== false) el.append(f);
  return el;
};
export const raiz = import.meta.url.replace(/js.[^/]*$/, ''); // sem new URL: o Vite reescreve essa forma e perde a barra final
const cache = new Map();
export const dados = nome => { if (!cache.has(nome)) cache.set(nome, fetch(`${raiz}dados/${nome}.json`).then(r => { if (!r.ok) throw Error(nome); return r.json(); })); return cache.get(nome); };
export const n = (x, casas = 0) => Number(x).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const dataLonga = q => `${+q.slice(8, 10)} de ${meses[+q.slice(5, 7) - 1]}, ${+q.slice(11, 13)}h${q.slice(14, 16)}`;
export const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const memoria = { ler(k) { try { return localStorage.getItem('aq86-' + k); } catch { return null; } }, gravar(k, v) { try { localStorage.setItem('aq86-' + k, v); } catch { /* sem armazenamento */ } } };

export const endereco = async c => `${raiz}midia/${c}`;
const vigia = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { vigia.unobserve(e.target); endereco(e.target.dataset.m).then(u => { e.target.src = u; }); } }, { rootMargin: '900px 600px' });
export function img(caminho, alt, props = {}) { const el = h('img', { alt, decoding: 'async', 'data-m': caminho, ...props }); vigia.observe(el); return el; }

// Lupa
let grupo = [], atual = 0; const lupa = document.getElementById('lupa');
export function abrirLupa(itens, i) {
  grupo = itens; atual = i; mostrar(); if (!lupa.open) lupa.showModal();
}
async function mostrar() {
  const it = grupo[atual], cena = h('div', { class: 'cena' }), im = h('img', { alt: it.legenda, onclick: () => cena.classList.toggle('perto') });
  cena.append(im);
  const anda = d => { atual = (atual + d + grupo.length) % grupo.length; mostrar(); };
  lupa.replaceChildren(cena, h('footer', {}, h('p', {}, it.legenda, h('span', { class: 'num' }, `${dataLonga(it.quando)}. Imagem ${atual + 1} de ${grupo.length}`)),
    grupo.length > 1 && h('button', { type: 'button', onclick: () => anda(-1) }, 'Anterior'), grupo.length > 1 && h('button', { type: 'button', onclick: () => anda(1) }, 'Próxima'), h('button', { type: 'button', onclick: () => lupa.close() }, 'Fechar')));
  lupa.onkeydown = e => { if (e.key === 'ArrowRight') anda(1); if (e.key === 'ArrowLeft') anda(-1); };
  let x0; cena.addEventListener('touchstart', e => { x0 = e.touches.length === 1 && !cena.classList.contains('perto') ? e.touches[0].clientX : undefined; }, { passive: true });
  cena.addEventListener('touchend', e => { if (x0 === undefined || grupo.length < 2) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 55) anda(d < 0 ? 1 : -1); });
  im.src = await endereco(it.src);
}
export const foto = (itens, i, legenda = true) => { const it = itens[i]; return h('button', { type: 'button', class: 'foto', onclick: () => abrirLupa(itens, i), 'aria-label': `Ampliar: ${it.legenda}` }, img(it.src, it.legenda, { width: it.w, height: it.h }), legenda && h('span', {}, it.legenda)); };
export function carretel(todos) {
  const itens = todos.filter(x => !x.segredo || segredos.abertos); if (!itens.length) return '';
  if (itens.length === 1) { const f = foto(itens, 0); f.style.marginTop = '1.2rem'; return f; }
  const trilho = h('div', { class: 'trilho', tabindex: 0, role: 'group', 'aria-label': `${itens.length} imagens, role para o lado` }, itens.map((_, i) => foto(itens, i)));
  const vai = d => trilho.scrollBy({ left: d * trilho.clientWidth * .8, behavior: calmo() ? 'auto' : 'smooth' });
  const a = h('button', { type: 'button', 'aria-label': 'Imagens anteriores', onclick: () => vai(-1) }, '‹'), b = h('button', { type: 'button', 'aria-label': 'Próximas imagens', onclick: () => vai(1) }, '›');
  const ver = () => { a.disabled = trilho.scrollLeft < 4; b.disabled = trilho.scrollLeft + trilho.clientWidth > trilho.scrollWidth - 4; };
  trilho.addEventListener('scroll', ver, { passive: true }); new ResizeObserver(ver).observe(trilho); ver();
  return h('div', { class: 'carretel' }, trilho, h('div', { class: 'setas' }, a, b));
}

// Som: um por vez, e o vídeo cala o som.
const som = new Audio(); let dono;
export const pararSom = () => { som.pause(); if (dono) { dono.classList.remove('on'); dono.dispatchEvent(new Event('parou')); dono = undefined; } };
som.addEventListener('ended', pararSom);
som.addEventListener('timeupdate', () => { if (dono && som.duration) dono.querySelector('em').style.width = som.currentTime / som.duration * 100 + '%'; });
export const tempoSom = () => som.currentTime;
export function tocar(caminho, nome, sub) {
  const el = h('button', { type: 'button', class: 'tocar', 'aria-label': `Tocar ou parar: ${nome}` }, h('i'), h('b', {}, nome, sub && h('span', {}, sub)), h('em'));
  el.addEventListener('click', () => { const era = dono === el; pararSom(); if (era) return; document.querySelectorAll('video').forEach(v => v.pause()); dono = el; el.classList.add('on'); som.src = `${raiz}midia/audio/${caminho}.mp3`; som.play().then(() => el.dispatchEvent(new Event('tocou'))).catch(pararSom); });
  return el;
}
export function video(caminho, titulo) {
  const caixa = h('div', { class: 'video' }), capa = h('button', { type: 'button', class: 'capa', 'aria-label': `Assistir: ${titulo}`, onclick: () => { pararSom(); document.querySelectorAll('video').forEach(v => v.pause()); const v = h('video', { controls: true, playsinline: true, src: `${raiz}midia/video/${caminho}.mp4` }); capa.replaceWith(v); v.addEventListener('play', pararSom); v.play().catch(() => {}); v.focus(); } }, img(`mini/video/${caminho}.webp`, ''));
  caixa.append(capa); return caixa;
}

// Um único palco 3D, levado de vista em vista.
let palco, girador, giros;
// No site público, alguns modelos não têm licença para distribuir o arquivo 3D: dados/giros.json diz quais aparecem em fotos.
const listaGiros = () => giros ??= fetch(`${raiz}dados/giros.json`).then(r => r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : {}).catch(() => ({}));
function criarGirador(caixa) {
  const tela = h('canvas'), el = h('div', { class: 'girador', hidden: true, tabindex: 0, role: 'img', 'aria-label': 'Fotos do veículo por todos os lados. Arraste ou use as setas para girar.' }, tela), x = tela.getContext('2d'), Q = 36; let foto, q = 0, de;
  const pinta = () => { const w = el.clientWidth, a = el.clientHeight, r = Math.min(2, devicePixelRatio); if (!foto || !w) return; tela.width = w * r; tela.height = a * r; const fw = foto.width, fh = foto.height / Q, k = Math.min(tela.width / fw, tela.height / fh); x.imageSmoothingQuality = 'high'; x.drawImage(foto, 0, (((Math.round(q) % Q) + Q) % Q) * fh, fw, fh, (tela.width - fw * k) / 2, (tela.height - fh * k) / 2, fw * k, fh * k); };
  el.addEventListener('pointerdown', e => { de = e.clientX; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', e => { if (de === undefined) return; q -= (e.clientX - de) / Math.max(8, el.clientWidth / 45); de = e.clientX; pinta(); }); for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => { de = undefined; });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { q += e.key === 'ArrowLeft' ? 1 : -1; pinta(); e.preventDefault(); } });
  new ResizeObserver(pinta).observe(el); caixa.append(el); let vez = 0;
  return { el, async abrir(id, cor, novo) { const minha = ++vez, im = new Image(); im.src = `${raiz}midia/giros/${id}-${cor || 'original'}.webp`; await im.decode(); if (minha !== vez) return false; foto = im; if (novo) q = 0; el.hidden = false; pinta(); }, fechar() { vez++; el.hidden = true; } };
}
export async function usarPalco(caixa) {
  const aviso = h('div', { class: 'aviso', role: 'status' }, 'Carregando o modelo'); caixa.append(aviso);
  try { if (!palco) { const { Palco } = await import('../lib/estudio.js'); palco = new Palco(); } await palco.pronto; } catch (e) { console.error(e); aviso.textContent = 'Este navegador não abriu o 3D. As fotos e os dados continuam disponíveis.'; return null; }
  const emFotos = await listaGiros(); girador = criarGirador(caixa); palco.canvas.style.visibility = '';
  if (!palco.original) { palco.original = { carro: palco.carro.bind(palco), pintar: palco.pintar.bind(palco) };
    palco.carro = async (id, cor) => { if (emFotos[id]) { palco.canvas.style.visibility = 'hidden'; return girador.abrir(id, cor, true); } girador.fechar(); palco.canvas.style.visibility = ''; return palco.original.carro(id, cor); };
    palco.pintar = (id, cor) => emFotos[id] ? girador.abrir(id, cor) : palco.original.pintar(id, cor); }
  caixa.prepend(palco.canvas); palco.girar = !calmo();
  return { palco, async mostrar(tarefa) { aviso.textContent = 'Carregando o modelo'; aviso.hidden = false; try { let ok; try { ok = await tarefa(palco); } catch { await new Promise(r => setTimeout(r, 1200)); ok = await tarefa(palco); } if (ok !== false) aviso.textContent = 'Arraste para girar'; } catch (e) { console.error(e); aviso.textContent = 'O modelo não carregou. Confira a internet e recarregue a página.'; } } };
}
export const vista = (titulo, texto, ...partes) => h('div', { class: 'vista' }, h('div', { class: 'miolo' }, h('h1', {}, titulo), h('p', { class: 'abre' }, texto), partes));
export const secao = (titulo, texto, ...partes) => h('section', {}, h('h2', {}, titulo), texto && h('p', {}, texto), partes);
export const escolha = (opcoes, atualId, aoMudar) => { const f = h('div', { class: 'fila' }); const pinta = id => f.replaceChildren(...opcoes.map(([v, t]) => h('button', { type: 'button', class: 'bot', 'aria-pressed': String(v === id), onclick: () => { pinta(v); aoMudar(v); f.querySelector('[aria-pressed=true]').focus(); } }, t))); pinta(atualId); return f; };
export const medidas = (lista, setas = true) => h('dl', { class: 'medidas' }, lista.map(([r, a, b]) => h('div', {}, h('dt', {}, r), h('dd', {}, b === undefined ? a : setas ? [h('s', {}, a), b] : `${a} / ${b}`))));
export const segredos = { get abertos() { return memoria.ler('segredos') === '1'; }, abrir() { memoria.gravar('segredos', '1'); } };
