import { h, memoria, pararSom } from './base.js';
const vistas = [['estrada', 'Estrada'], ['cidade', 'Cidade'], ['frota', 'Frota'], ['fisica', 'Física'], ['elenco', 'Elenco'], ['cinema', 'Cinema'], ['som', 'Som'], ['acervo', 'Acervo'], ['wiki', 'Wiki'], ['creditos', 'Créditos']];
const abas = document.getElementById('abas'), main = document.getElementById('conteudo'), rolagem = new Map();
for (const [id, nome] of vistas) abas.append(h('a', { href: '#' + id, 'data-v': id }, nome));
let agora, saida, vez = 0;
async function rota() {
  const id = vistas.some(v => v[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'estrada';
  if (location.hash === '#conteudo') return main.focus();
  if (id === agora) { scrollTo(0, 0); return; }
  if (agora) rolagem.set(agora, scrollY);
  const minha = ++vez; pararSom(); saida?.(); saida = undefined; agora = id;
  for (const a of abas.children) { if (a.dataset.v === id) { a.setAttribute('aria-current', 'page'); a.parentElement.scrollLeft = a.offsetLeft - a.parentElement.offsetLeft - 60; } else a.removeAttribute('aria-current'); }
  try {
    const { default: montar } = await import(`./${id}.js`); const { el, sair, pronto } = await montar();
    if (minha !== vez) return sair?.();
    main.replaceChildren(el); saida = sair; pronto?.();
    document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, rolagem.get(id) || 0); document.documentElement.style.scrollBehavior = '';
  } catch (e) { console.error(e); if (minha === vez) { agora = undefined; main.replaceChildren(h('div', { class: 'vista' }, h('div', { class: 'miolo' }, h('p', {}, 'Esta parte não carregou. Abra o portal pelo servidor do jogo, com npm run dev, e recarregue a página.')))); } }
}
addEventListener('hashchange', rota);
const turno = document.getElementById('turno'), raizEl = document.documentElement;
const escuro = () => raizEl.dataset.theme ? raizEl.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
const rotulo = () => { turno.textContent = escuro() ? 'Dia' : 'Noite'; turno.setAttribute('aria-label', escuro() ? 'Mudar para o dia' : 'Mudar para a noite'); turno.removeAttribute('aria-pressed'); };
if (memoria.ler('turno')) raizEl.dataset.theme = memoria.ler('turno');
turno.addEventListener('click', () => { raizEl.dataset.theme = escuro() ? 'light' : 'dark'; memoria.gravar('turno', raizEl.dataset.theme); rotulo(); dispatchEvent(new Event('turno')); });
rotulo(); rota();
