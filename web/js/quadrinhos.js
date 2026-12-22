// Quadrinhos do Catecismo: biblioteca, série e leitor página por página.
//
// Onde ficam os arquivos (decisão de 22/12/2026):
// - Páginas de leitura otimizadas: repo de mídia separado (GitHub Pages), fora do repo do site.
// - PDF leve para baixar: GitHub Releases deste repo (fora do histórico do git).
// - Só o PDF leve é disponibilizado; a versão em maior qualidade é pedida pelo WhatsApp.
// As duas bases são constantes únicas abaixo: para migrar (ex.: Cloudflare R2) basta trocá-las.
// Teste local / migração sem publicar: localStorage 'quadrinhos-base' sobrescreve a base das
// páginas (texto simples) ou as duas bases (JSON {"paginas":"...","downloads":"..."}).
import { esc } from './html.js';
import { contarEvento } from './metricas.js';
import { urlMidia } from './config.js';

const BASE_PAGINAS = urlMidia('quadrinhos/');
const BASE_DOWNLOADS = 'https://github.com/ederdandan/conversando-com-catecismo/releases/download/quadrinhos-v1/';

function bases() {
  let paginas = BASE_PAGINAS;
  let downloads = BASE_DOWNLOADS;
  try {
    const bruto = localStorage.getItem('quadrinhos-base');
    if (bruto) {
      if (bruto.trim().startsWith('{')) {
        const o = JSON.parse(bruto);
        if (o.paginas) paginas = o.paginas;
        if (o.downloads) downloads = o.downloads;
      } else paginas = bruto;
    }
  } catch { /* sem armazenamento ou JSON inválido: valem as bases oficiais */ }
  const barra = (u) => (u.endsWith('/') ? u : `${u}/`);
  return { paginas: barra(paginas), downloads: barra(downloads) };
}

// As 12 partes estão disponíveis (22/12/2026); parte sem disponivel aparece como "em breve".
export const SERIES = [
  {
    id: 'infantil', titulo: 'Infantil', faixa: '7 a 10 anos',
    descricao: 'Davi, Clara e Pedro aprendem a fé em família, com a catequista Ana.',
    partes: [
      { n: 1, titulo: 'O Creio, a nossa fé', paginas: 62, disponivel: true, capa: 'img/quadrinhos/infantil-parte1-capa.webp', pdf: 'infantil-parte1-creio-leve.pdf', pdfMB: '18 MB' },
      { n: 2, titulo: 'Os Sacramentos, sinais do amor de Deus', disponivel: true, capa: 'img/quadrinhos/infantil-parte2-capa.webp', pdf: 'infantil-parte2-sacramentos-leve.pdf', pdfMB: '18 MB', paginas: 62 },
      { n: 3, titulo: 'Viver como Jesus', disponivel: true, capa: 'img/quadrinhos/infantil-parte3-capa.webp', pdf: 'infantil-parte3-viver-como-jesus-leve.pdf', pdfMB: '20 MB', paginas: 62 },
      { n: 4, titulo: 'Rezar com Jesus', disponivel: true, capa: 'img/quadrinhos/infantil-parte4-capa.webp', pdf: 'infantil-parte4-rezar-com-jesus-leve.pdf', pdfMB: '20 MB', paginas: 62 },
    ],
  },
  {
    id: 'adolescentes', titulo: 'Adolescentes — “E agora?”', faixa: '15 a 17 anos',
    descricao: 'Pedro, Marta e João na preparação para a Crisma, com o catequista Paulo.',
    partes: [
      { n: 1, titulo: 'Creio — e agora?', disponivel: true, capa: 'img/quadrinhos/adolescentes-parte1-capa.webp', pdf: 'adolescentes-parte1-creio-leve.pdf', pdfMB: '18 MB', paginas: 102 },
      { n: 2, titulo: 'Sacramentos — e agora?', disponivel: true, capa: 'img/quadrinhos/adolescentes-parte2-capa.webp', pdf: 'adolescentes-parte2-sacramentos-leve.pdf', pdfMB: '17 MB', paginas: 102 },
      { n: 3, titulo: 'Viver como Jesus — e agora?', disponivel: true, capa: 'img/quadrinhos/adolescentes-parte3-capa.webp', pdf: 'adolescentes-parte3-viver-como-jesus-leve.pdf', pdfMB: '16 MB', paginas: 102 },
      { n: 4, titulo: 'Rezar com Jesus — e agora?', disponivel: true, capa: 'img/quadrinhos/adolescentes-parte4-capa.webp', pdf: 'adolescentes-parte4-rezar-com-jesus-leve.pdf', pdfMB: '17 MB', paginas: 102 },
    ],
  },
  {
    id: 'adultos', titulo: 'Adultos — “De volta à Igreja”', faixa: '18 anos ou mais',
    descricao: 'Mônica, Camila e Roberto na catequese de Crisma de adultos.',
    partes: [
      { n: 1, titulo: 'Voltar pra casa — O Creio', disponivel: true, capa: 'img/quadrinhos/adultos-parte1-capa.webp', pdf: 'adultos-parte1-creio-leve.pdf', pdfMB: '11 MB', paginas: 62 },
      { n: 2, titulo: 'Os Sacramentos — sinais que tocam', disponivel: true, capa: 'img/quadrinhos/adultos-parte2-capa.webp', pdf: 'adultos-parte2-sacramentos-leve.pdf', pdfMB: '12 MB', paginas: 62 },
      { n: 3, titulo: 'Viver como Jesus — a fé com os pés no chão', disponivel: true, capa: 'img/quadrinhos/adultos-parte3-capa.webp', pdf: 'adultos-parte3-viver-como-jesus-leve.pdf', pdfMB: '9 MB', paginas: 62 },
      { n: 4, titulo: 'Rezar com Jesus — aprender a escutar', disponivel: true, capa: 'img/quadrinhos/adultos-parte4-capa.webp', pdf: 'adultos-parte4-oracao-leve.pdf', pdfMB: '9 MB', paginas: 62 },
    ],
  },
];

const WHATSAPP = '5511949699224';
const linkWhatsApp = (serie, parte) => {
  const texto = `Olá! Quero a versão em maior qualidade do quadrinho ${serie.titulo}, Parte ${parte.n} — ${parte.titulo}.`;
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
};
const obsWhatsApp = (serie, parte) => `<p class="qd-obs">Quer este quadrinho em qualidade maior, para imprimir? <a href="${linkWhatsApp(serie, parte)}" target="_blank" rel="noopener" data-qd-whatsapp="${serie.id}/${parte.n}">Peça pelo WhatsApp (11) 94969-9224</a>.</p>`;

const chaveProgresso = (serie, parte) => `quadrinhos-progresso-${serie.id}-${parte.n}`;
function progresso(serie, parte) {
  try {
    const n = Number(localStorage.getItem(chaveProgresso(serie, parte)));
    return Number.isInteger(n) && n > 1 && n <= parte.paginas ? n : 0;
  } catch { return 0; }
}
function gravarProgresso(serie, parte, pagina) {
  try { localStorage.setItem(chaveProgresso(serie, parte), String(pagina)); } catch { /* sem armazenamento */ }
}

const urlPagina = (serie, parte, pagina) =>
  `${bases().paginas}${serie.id}/parte${parte.n}/pagina-${String(pagina).padStart(2, '0')}.webp`;
const rotaLeitor = (serie, parte, pagina) => `#/quadrinhos/${serie.id}/${parte.n}/p/${pagina}`;

function htmlBiblioteca(ctx) {
  const cartoes = SERIES.map((s) => {
    const disponiveis = s.partes.filter((p) => p.disponivel).length;
    const capa = s.partes.find((p) => p.capa)?.capa;
    return `<a class="linha-acao qd-serie" href="#/quadrinhos/${s.id}">
      ${capa ? `<img class="qd-capa-mini" src="${esc(capa)}" alt="" width="64" height="85" loading="lazy" decoding="async" />` : `<span class="icone-caixa">${ctx.icone('livro')}</span>`}
      <span class="t"><strong>${esc(s.titulo)}</strong><small>${esc(s.descricao)}</small>
      <small class="qd-faixa">${esc(s.faixa)} · 4 partes${disponiveis ? ` · ${disponiveis} ${disponiveis === 1 ? 'disponível' : 'disponíveis'}` : ' · em breve'}</small></span>${ctx.icone('dir')}</a>`;
  }).join('');
  return `${ctx.cabecalho('Quadrinhos')}<div class="tela qd">
    <p class="sub">As quatro partes do Catecismo em história, para cada idade. Leia no site, página por página, ou baixe o PDF leve para guardar e compartilhar.</p>
    <div class="lista-acoes">${cartoes}</div></div>`;
}

function htmlSerie(serie, ctx) {
  const partes = serie.partes.map((p) => {
    if (!p.disponivel) {
      return `<article class="qd-parte qd-breve">
        ${p.capa ? `<img class="qd-capa" src="${esc(p.capa)}" alt="Capa: ${esc(p.titulo)}" width="480" height="640" loading="lazy" decoding="async" />` : `<span class="qd-capa-vazia" aria-hidden="true">${ctx.icone('livro')}</span>`}
        <div class="qd-parte-txt"><small>Parte ${p.n}</small><strong>${esc(p.titulo)}</strong>
        <span class="qd-pilula">Em breve</span></div></article>`;
    }
    const onde = progresso(serie, p);
    return `<article class="qd-parte">
      <img class="qd-capa" src="${esc(p.capa)}" alt="Capa: ${esc(p.titulo)}" width="480" height="640" loading="lazy" decoding="async" />
      <div class="qd-parte-txt"><small>Parte ${p.n} · ${p.paginas} páginas</small><strong>${esc(p.titulo)}</strong>
        <div class="cq-acoes qd-acoes">
          ${onde ? `<a class="bt-pri" href="${rotaLeitor(serie, p, onde)}">${ctx.icone('livro')}Continuar da página ${onde}</a>
          <a class="bt-sec" href="${rotaLeitor(serie, p, 1)}">Começar do início</a>`
    : `<a class="bt-pri" href="${rotaLeitor(serie, p, 1)}">${ctx.icone('livro')}Ler agora</a>`}
          <a class="bt-sec" href="${esc(bases().downloads + p.pdf)}" download data-qd-baixar="${serie.id}/${p.n}">${ctx.icone('imagem')}Baixar PDF leve · ${esc(p.pdfMB)}</a>
        </div>
        ${obsWhatsApp(serie, p)}
      </div></article>`;
  }).join('');
  return `${ctx.cabVoltar('#/quadrinhos', 'Voltar aos quadrinhos', serie.titulo, `Quadrinhos · ${serie.faixa}`)}<div class="tela qd">
    <p class="sub">${esc(serie.descricao)}</p>${partes}</div>`;
}

function htmlLeitor(serie, parte, pagina, ctx) {
  const pct = ((pagina / parte.paginas) * 100).toFixed(1);
  const rotulo = pagina === 1 ? 'Capa' : pagina === parte.paginas ? 'Contracapa' : `Página ${pagina - 1} da história`;
  const anterior = pagina > 1
    ? `<a class="bt-sec" href="${rotaLeitor(serie, parte, pagina - 1)}" aria-label="Página anterior">${ctx.icone('esq')}Anterior</a>`
    : '<button type="button" class="bt-sec" disabled aria-label="Página anterior">' + ctx.icone('esq') + 'Anterior</button>';
  const proxima = pagina < parte.paginas
    ? `<a class="bt-pri" href="${rotaLeitor(serie, parte, pagina + 1)}" aria-label="Próxima página">Próxima${ctx.icone('dir')}</a>`
    : '<button type="button" class="bt-pri" disabled aria-label="Próxima página">Próxima' + ctx.icone('dir') + '</button>';
  return `${ctx.cabVoltar(`#/quadrinhos/${serie.id}`, 'Voltar à série', parte.titulo, `${serie.titulo} · Parte ${parte.n}`)}
  <div class="tela qd qd-leitor" data-qd-serie="${serie.id}" data-qd-parte="${parte.n}" data-qd-pagina="${pagina}" data-qd-total="${parte.paginas}">
    <figure class="qd-pagina">
      <img src="${esc(urlPagina(serie, parte, pagina))}" alt="${esc(rotulo)} do quadrinho ${esc(parte.titulo)}" width="1080" height="1440" fetchpriority="high" decoding="async" />
    </figure>
    <div class="qd-barra">
      <span class="qd-trilho" aria-hidden="true"><span style="width:${pct}%"></span></span>
      <span>Página ${pagina} de ${parte.paginas}</span>
    </div>
    <nav class="qd-nav" aria-label="Páginas do quadrinho">${anterior}${proxima}</nav>
    <div class="cq-acoes qd-acoes">
      <a class="bt-sec" href="${esc(bases().downloads + parte.pdf)}" download data-qd-baixar="${serie.id}/${parte.n}">${ctx.icone('imagem')}Baixar PDF leve · ${esc(parte.pdfMB)}</a>
    </div>
    ${obsWhatsApp(serie, parte)}
  </div>`;
}

// Setas do teclado no computador (registrado uma vez; só age com o leitor aberto).
let tecladoLigado = false;
function ligarTeclado() {
  if (tecladoLigado) return;
  tecladoLigado = true;
  document.addEventListener('keydown', (ev) => {
    const el = document.querySelector('.qd-leitor');
    if (!el || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const serie = SERIES.find((s) => s.id === el.dataset.qdSerie);
    const parte = serie?.partes.find((p) => p.n === Number(el.dataset.qdParte));
    if (!parte) return;
    const pagina = Number(el.dataset.qdPagina);
    if (ev.key === 'ArrowRight' && pagina < parte.paginas) location.hash = rotaLeitor(serie, parte, pagina + 1);
    else if (ev.key === 'ArrowLeft' && pagina > 1) location.hash = rotaLeitor(serie, parte, pagina - 1);
    else return;
    ev.preventDefault();
  });
}

// Deslizar no celular: esquerda avança, direita volta. O gesto de trocar de aba não atua aqui
// (a rota quadrinhos não pertence a nenhuma aba, ver gestos.js).
function ligarSwipe(main, serie, parte, pagina) {
  const figura = main.querySelector('.qd-pagina');
  if (!figura) return;
  let ini = null;
  figura.addEventListener('touchstart', (ev) => {
    ini = ev.touches.length === 1 ? { x: ev.touches[0].clientX, y: ev.touches[0].clientY } : null;
  }, { passive: true });
  figura.addEventListener('touchend', (ev) => {
    if (!ini) return;
    const dx = ev.changedTouches[0].clientX - ini.x;
    const dy = ev.changedTouches[0].clientY - ini.y;
    ini = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0 && pagina < parte.paginas) location.hash = rotaLeitor(serie, parte, pagina + 1);
    else if (dx > 0 && pagina > 1) location.hash = rotaLeitor(serie, parte, pagina - 1);
  }, { passive: true });
  figura.addEventListener('touchcancel', () => { ini = null; }, { passive: true });
}

function ligarEventos(main) {
  main.querySelectorAll('[data-qd-baixar]').forEach((a) => a.addEventListener('click', () =>
    contarEvento(`quadrinhos/baixar/${a.dataset.qdBaixar}`, 'Baixar PDF leve do quadrinho')));
  main.querySelectorAll('[data-qd-whatsapp]').forEach((a) => a.addEventListener('click', () =>
    contarEvento(`quadrinhos/whatsapp/${a.dataset.qdWhatsapp}`, 'Pedir quadrinho em maior qualidade')));
}

// #/quadrinhos · #/quadrinhos/<série> · #/quadrinhos/<série>/<parte>/p/<página>
export function telaQuadrinhos(main, arg, ctx) {
  ligarTeclado();
  const [serieId = '', parteN = '', , paginaN = ''] = arg.split('/');
  const serie = SERIES.find((s) => s.id === serieId);
  if (!serieId) {
    main.innerHTML = htmlBiblioteca(ctx);
    document.title = 'Quadrinhos · Catecismo';
  } else if (!serie) {
    location.replace('#/quadrinhos');
    return;
  } else if (!parteN) {
    main.innerHTML = htmlSerie(serie, ctx);
    document.title = `${serie.titulo} · Quadrinhos · Catecismo`;
  } else {
    const parte = serie.partes.find((p) => p.n === Number(parteN) && p.disponivel);
    const pagina = Number(paginaN);
    if (!parte || !Number.isInteger(pagina) || pagina < 1 || pagina > parte.paginas) {
      location.replace(`#/quadrinhos/${serie.id}`);
      return;
    }
    main.innerHTML = htmlLeitor(serie, parte, pagina, ctx);
    document.title = `${parte.titulo} · Página ${pagina} de ${parte.paginas} · Quadrinhos`;
    gravarProgresso(serie, parte, pagina);
    ligarSwipe(main, serie, parte, pagina);
    // Pré-carrega só a próxima página (a anterior já veio da navegação ou do cache).
    if (pagina < parte.paginas) { const img = new Image(); img.src = urlPagina(serie, parte, pagina + 1); }
  }
  ligarEventos(main);
}
