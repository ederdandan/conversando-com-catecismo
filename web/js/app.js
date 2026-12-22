// Roteamento, telas e preferências.
import { carregar } from './dados.js';
import { htmlSumario, htmlCapitulo, htmlNota, htmlParagrafo, nomeParte, partesDe } from './leitor.js';
import { sairDaIA, telaConversar, telaEntrar, temIA } from './chat.js';
import { criarIndice, buscar, numerosCitados, radicaisDaPergunta, trecho } from './busca.js';
import { esc, partesHtml } from './html.js';
import { aoMudar, htmlInstrucoesIOS, iniciarInstalacao, instalado, instalar, modoInstalacao } from './instalar.js';
import { contarEvento, contarTela } from './metricas.js';
import { iniciarGestos } from './gestos.js';
import { aspas, buscarFaq, carregarFaq, htmlListaPerguntas, htmlPergunta, perguntasDoCapitulo, perguntasDoTema } from './faq.js';
import { buscarObjecoes, carregarObjecoes, htmlListaObjecoes, htmlObjecao, objecoesDoCapitulo, objecoesDoTema } from './objecoes.js';
import { buscarRoteiros, carregarCatequese, chaveDados, encontroDaTrilha, gravarDados, htmlEncontroLinha, htmlRoteiro, lerDados, roteiroDe, tempoLiturgico, trilhasDoPublico } from './catequese.js';
import { baixarPng, medidorCanvas, svgInfografico, usarMedidor } from './infografico.js';
import { urlMidia } from './config.js';
import { telaQuadrinhos } from './quadrinhos.js';

const $ = (s, el = document) => el.querySelector(s);
const main = $('#conteudo');
const icone = (nome) => `<svg class="ic" aria-hidden="true"><use href="#i-${nome}"/></svg>`;

// ---------- preferências (localStorage pode falhar: modo privado etc.) ----------
const pref = {
  ler(k, padrao) { try { return localStorage.getItem(k) ?? padrao; } catch { return padrao; } },
  gravar(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* sem armazenamento */ } },
};

// Tamanho da letra em 5 níveis (passos de ~15%, perceptíveis no celular).
const ESCALAS = [0.875, 1, 1.15, 1.3, 1.5];
function nivelFonte() {
  const atual = Number(pref.ler('fonte', '1')) || 1;
  return ESCALAS.reduce((melhor, v, i) => (Math.abs(v - atual) < Math.abs(ESCALAS[melhor] - atual) ? i : melhor), 1);
}
function aplicarFonte(nivel = nivelFonte()) {
  const i = Math.min(ESCALAS.length - 1, Math.max(0, nivel));
  document.documentElement.style.setProperty('--escala', String(ESCALAS[i]));
  pref.gravar('fonte', String(ESCALAS[i]));
  $('#ajustes .passos').innerHTML = ESCALAS.map((_, k) => `<span${k === i ? ' class="on"' : ''}></span>`).join('');
  $('#bt-menor').disabled = i === 0;
  $('#bt-maior').disabled = i === ESCALAS.length - 1;
}
// Cor da barra do navegador no celular: segue o tema escolhido (no automático, as duas <meta> por media query).
const metasCor = [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => [m, m.content]);
// Temas: cores sóbrias para leitura longa. As amostras usam as cores fixas de cada tema (não as atuais).
const TEMAS = [
  { id: 'light', nome: 'Claro', desc: 'Creme e dourado', fundo: '#fbf8f3', texto: '#2b2420', acento: '#7a5410' },
  { id: 'dark', nome: 'Escuro', desc: 'Para a noite', fundo: '#1b1714', texto: '#ece4da', acento: '#e9c35a' },
  { id: 'sepia', nome: 'Leitura', desc: 'Papel envelhecido', fundo: '#f3e9d2', texto: '#3b2e1f', acento: '#73500f' },
  { id: 'oliva', nome: 'Oliveira', desc: 'Verde suave', fundo: '#f2f3ec', texto: '#26291f', acento: '#4a5a26' },
  { id: 'quaresma', nome: 'Quaresma', desc: 'Roxo sóbrio', fundo: '#f4f1f5', texto: '#2b2430', acento: '#5d3d78' },
  { id: 'manto', nome: 'Manto', desc: 'Azul mariano', fundo: '#121822', texto: '#e4e8ef', acento: '#dcbc63' },
  { id: 'auto', nome: 'Automático', desc: 'Segue o aparelho', fundo: 'linear-gradient(135deg, #fbf8f3 50%, #1b1714 50%)', texto: '#8a7d70', acento: '#c79a2a' },
];
const htmlTemasCor = () => TEMAS.map((t) => `<button type="button" class="tema-bt" data-tema="${t.id}" aria-pressed="false">
    <span class="tema-amostra" style="background:${t.fundo}" aria-hidden="true"><i style="background:${t.texto}"></i><i style="background:${t.texto}"></i><b style="background:${t.acento}"></b></span>
    <span><span class="tema-nome">${t.nome}</span><small>${t.desc}</small></span>
  </button>`).join('');
$('#temas-ajustes').innerHTML = htmlTemasCor();
function marcarTema(tema = pref.ler('tema', 'auto')) {
  document.querySelectorAll('[data-tema]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tema === tema)));
}
function aplicarTema(tema) {
  if (!TEMAS.some((t) => t.id === tema)) tema = 'auto';
  if (tema === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = tema;
  const fundo = getComputedStyle(document.documentElement).getPropertyValue('--fundo').trim();
  metasCor.forEach(([m, original]) => { m.content = tema === 'auto' ? original : fundo; });
  pref.gravar('tema', tema);
  marcarTema(tema);
}
aplicarFonte();
aplicarTema(pref.ler('tema', 'auto'));
// Ao mudar a letra o texto reflui: volta ao § que estava no topo da leitura.
function mudarFonte(delta) {
  aplicarFonte(nivelFonte() + delta);
  contarEvento(`letra/nivel-${nivelFonte() + 1}`, 'Tamanho da letra');
  if (document.body.dataset.rota === 'p' && paragrafoVisivel) document.getElementById(`p${paragrafoVisivel}`)?.scrollIntoView({ block: 'start' });
}
$('#bt-menor').addEventListener('click', () => mudarFonte(-1));
$('#bt-maior').addEventListener('click', () => mudarFonte(1));
// Botões de tema existem na folha Aa e na aba Mais (que é redesenhada): um ouvinte só, no documento.
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-tema]');
  if (!b) return;
  aplicarTema(b.dataset.tema);
  contarEvento(`tema/${b.dataset.tema}`, 'Tema de cores');
});

// ---------- índice de busca (criado sob demanda) ----------
let indice = null;
const obterIndice = (d) => (indice ??= criarIndice(d.paragrafos));

// ---------- pedaços comuns ----------
const botaoAa = '<button type="button" class="bt-icone bt-aa" aria-label="Ajustes de leitura">Aa</button>';
// Ícone do app no cabeçalho das telas principais (só no celular; no computador ele já está na barra do topo).
// Não entra no leitor nem em telas com seta de voltar, para não poluir.
const iconeCab = '<a class="cab-icone" href="#/" aria-label="Início"><img src="icones/icone-192.png" alt="" width="28" height="28" /></a>';
const cabecalho = (titulo) => `<header class="cab">${iconeCab}<h1>${titulo}</h1>${botaoAa}</header>`;

function formBusca(valor = '') {
  return `<form class="busca" id="form-busca" role="search">
    <label>${icone('busca')}
      <input type="search" name="q" value="${esc(valor)}" placeholder="Buscar palavra ou nº do §" aria-label="Buscar no Catecismo" autocomplete="off" enterkeyhint="search" />
    </label>
    <button type="submit">Buscar</button>
  </form>`;
}

function ligarFormBusca() {
  $('#form-busca')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const q = new FormData(ev.target).get('q').toString().trim();
    if (!q) return;
    const so = q.match(/^§?\s*(\d{1,4})$/);
    location.hash = so ? `#/p/${so[1]}` : `#/busca/${encodeURIComponent(q)}`;
  });
}

// ---------- telas ----------
function telaCarregando() {
  main.innerHTML = '<div class="carregando" role="status"><span class="spinner"></span> Carregando o Catecismo…</div>';
}

function telaErro(e) {
  main.innerHTML = `<div class="aviso erro"><p>${esc(e.message)}</p><button type="button" id="bt-repetir">Tentar de novo</button></div>`;
  $('#bt-repetir').addEventListener('click', rotear);
}

function telaInicio(d) {
  const ultimo = Number(pref.ler('ultimo', '0'));
  const pct = (n) => ((n / d.totalParagrafos) * 100).toFixed(1);
  const cartaoLeitura = ultimo && d.porN.has(ultimo)
    ? `<a class="cartao-leitura" href="#/p/${ultimo}">
        <small>Continuar a leitura</small>
        <strong>${esc(d.capituloDe(ultimo)?.titulo || 'Catecismo')}</strong>
        <span class="cartao-leitura-desc">Você parou no § ${ultimo} de ${d.totalParagrafos.toLocaleString('pt-BR')}. Retome de onde estava, no seu ritmo.</span>
        <span class="linha-progresso"><span class="barra"><span style="width:${pct(ultimo)}%"></span></span>${pct(ultimo).replace('.', ',')}%</span>
        <span class="cartao-leitura-acao">Continuar lendo ${icone('dir')}</span>
      </a>`
    : `<a class="cartao-leitura" href="#/p/1">
        <small>Começar a leitura</small>
        <strong>Prólogo</strong>
        <span class="cartao-leitura-desc">O Catecismo inteiro, parágrafo por parágrafo, do Prólogo ao Amém final.</span>
        <span class="linha-progresso">§ 1 · ${d.totalParagrafos.toLocaleString('pt-BR')} parágrafos</span>
        <span class="cartao-leitura-acao">Começar a ler ${icone('dir')}</span>
      </a>`;
  const partes = partesDe(d).filter((pt) => pt.parte > 0).map((pt) => {
    const { curto, rotulo } = nomeParte(pt.parte, pt.titulo);
    return `<a class="cartao-parte" href="#/sumario/${pt.parte}"><small>${rotulo}</small><strong>${esc(curto)}</strong></a>`;
  }).join('');
  main.innerHTML = `
    <header class="cab cab-marca">
      <a class="marca" href="#/" aria-label="Início"><img src="icones/icone-192.png" alt="" width="30" height="30" /><span>Catecismo da Igreja Católica</span></a>
      ${botaoAa}
    </header>
    <section class="inicio">
      <div>
        <h1 class="titulo-inicio">Catecismo da Igreja Católica</h1>
        <p class="sub">${d.totalParagrafos.toLocaleString('pt-BR')} parágrafos · texto integral</p>
      </div>
      ${formBusca()}
      ${cartaoLeitura}
      <div class="lista-acoes">
        <a class="linha-acao" href="#/duvidas"><span class="icone-caixa">${icone('duvida')}</span><span class="t"><strong>Dúvidas frequentes</strong><small id="n-duvidas">Perguntas de católicos, respondidas com o Catecismo</small></span>${icone('dir')}</a>
        <a class="linha-acao" href="#/objecoes"><span class="icone-caixa">${icone('cruz')}</span><span class="t"><strong>Respostas a objeções</strong><small id="n-objecoes">O que dizer quando questionam a fé católica</small></span>${icone('dir')}</a>
        <a class="linha-acao" href="#/catequistas"><span class="icone-caixa">${icone('livro')}</span><span class="t"><strong>Para catequistas</strong><small>Roteiros de encontros para cada idade e duração da catequese</small></span>${icone('dir')}</a>
        <a class="linha-acao" href="#/quadrinhos"><span class="icone-caixa">${icone('imagem')}</span><span class="t"><strong>Quadrinhos do Catecismo</strong><small>As quatro partes em história, para crianças, adolescentes e adultos</small></span>${icone('dir')}</a>
        <a class="linha-acao" href="#/conversar"><span class="icone-caixa">${icone('chat')}</span><span class="t"><strong>Tire uma dúvida</strong><small>${temIA() ? 'Um catequista responde com o Catecismo' : 'Escreva sua pergunta; a resposta vem do Catecismo'}</small></span>${icone('dir')}</a>
      </div>
      <div>
        <h2 class="rotulo">As quatro partes</h2>
        <div class="grade-partes">${partes}</div>
      </div>
    </section>`;
  ligarFormBusca();
  carregarFaq().then((faq) => {
    const el = $('#n-duvidas', main);
    if (el) el.textContent = `${faq.perguntas.length.toLocaleString('pt-BR')} perguntas de católicos, respondidas com o Catecismo`;
  }).catch(() => { /* sem FAQ: fica o texto padrão */ });
  carregarObjecoes().then((ob) => {
    const el = $('#n-objecoes', main);
    if (el) el.textContent = `${ob.objecoes.length.toLocaleString('pt-BR')} objeções, com resposta curta e explicação do Catecismo`;
  }).catch(() => { /* sem objeções */ });
}

function telaSumario(d, parte) {
  const ultimo = Number(pref.ler('ultimo', '0'));
  const aberta = Number.isInteger(parte) ? parte : (d.capituloDe(ultimo)?.parte ?? null);
  main.innerHTML = `${cabecalho('Ler o Catecismo')}<div class="tela">${formBusca()}${htmlSumario(d, { aberta, ultimo })}</div>`;
  ligarFormBusca();
  const alvo = $(`.parte[data-parte="${aberta}"]`);
  if (Number.isInteger(parte) && alvo) alvo.scrollIntoView({ block: 'start' });
  preencherFaqSumario();
}

// No sumário, em cada capítulo que tem perguntas frequentes: "N perguntas frequentes" → dúvidas do capítulo.
async function preencherFaqSumario() {
  let faq;
  try { faq = await carregarFaq(); } catch { return; }
  document.querySelectorAll('.sumario li[data-ini]').forEach((li) => {
    if (li.querySelector('.faq-cap-link')) return;
    const ini = Number(li.dataset.ini);
    const n = perguntasDoCapitulo(faq, ini, Number(li.dataset.fim)).length;
    if (!n) return;
    li.classList.add('tem-faq');
    li.insertAdjacentHTML('beforeend', `<a class="faq-cap-link" href="#/duvidas/cap/${ini}">${icone('duvida')}${plural(n, 'pergunta frequente', 'perguntas frequentes')}</a>`);
  });
}

// ---------- perguntas frequentes ----------
// "Seção 1: 'Eu creio' – 'Nós cremos'" → "Seção 1"
const nomeSecao = (s) => s.titulo.split(':')[0];
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

const cabVoltar = (href, rotulo, titulo, sub = '') => `<header class="cab cab-leitor">
    <a class="bt-icone" href="${href}" aria-label="${esc(rotulo)}">${icone('esq')}</a>
    <div class="cab-titulos">${sub ? `<small>${esc(sub)}</small>` : ''}<strong>${esc(titulo)}</strong></div>
    ${botaoAa}
  </header>`;

const formFaq = (valor = '') => `<form class="busca" id="form-faq" role="search">
    <label>${icone('busca')}
      <input type="search" name="q" value="${esc(valor)}" placeholder="Buscar nas dúvidas frequentes" aria-label="Buscar nas dúvidas frequentes" autocomplete="off" enterkeyhint="search" />
    </label>
    <button type="submit">Buscar</button>
  </form>`;

function ligarFormFaq() {
  $('#form-faq')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const q = new FormData(ev.target).get('q').toString().trim();
    if (q) location.hash = `#/duvidas/busca/${encodeURIComponent(q)}`;
  });
}

function htmlTemas(faq, s) {
  // Tema ainda sem perguntas (seção em andamento) não aparece.
  return `<div class="lista-acoes">${s.temas.map((t) => {
    const n = perguntasDoTema(faq, s.id, t.c).length;
    if (!n) return '';
    return `<a class="linha-acao" href="#/duvidas/${s.id}/${t.c}"><span class="t"><strong>${esc(aspas(t.titulo))}</strong><small>${esc(t.faixa)} · ${plural(n, 'pergunta', 'perguntas')}</small></span>${icone('dir')}</a>`;
  }).join('')}</div>`;
}

const htmlSecoesDaParte = (faq, parte) => faq.secoes.filter((s) => s.parte === parte)
  .map((s) => `<section class="faq-secao"><h2 class="faq-secao-titulo">${esc(aspas(s.titulo))}</h2>${htmlTemas(faq, s)}</section>`).join('');

// Temas grandes: as perguntas em grupos, pelos subtítulos do próprio Catecismo ("I. O nome deste sacramento").
const TITULO_ESTRUTURA = /^(PR[ÓO]LOGO|(PRIMEIRA|SEGUNDA|TERCEIRA|QUARTA) PARTE|(PRIMEIRA|SEGUNDA|TERCEIRA|QUARTA)? ?SEC?[ÇC][ÃA]O\b|CAP[ÍI]TULO\b|ARTIGO\b|PAR[ÁA]GRAFO\b)/i;
const ehSubtitulo = (t) => t.length <= 140 && !TITULO_ESTRUTURA.test(t)
  && (/^[IVXL]+\.\s/.test(t) || (t === t.toUpperCase() && /[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{3}/.test(t)));
let grupoDe = null;
function grupoDoParagrafo(d, n) {
  if (!grupoDe) {
    grupoDe = new Map();
    let atual = '';
    for (const p of d.paragrafos) {
      for (const t of p.titulos || []) if (ehSubtitulo(t)) atual = t;
      grupoDe.set(p.n, atual);
    }
  }
  return grupoDe.get(n) || '';
}
// "O BATISMO NA ECONOMIA DA SALVAÇÃO" → "O batismo na economia da salvação" (mantendo os nomes próprios).
const PROPRIOS = new Set(['deus', 'jesus', 'cristo', 'espírito', 'santo', 'pai', 'filho', 'igreja', 'maria', 'senhor', 'trindade',
  'escritura', 'evangelho', 'reino', 'israel', 'abraão', 'moisés', 'davi', 'elias', 'verbo', 'decálogo', 'lei', 'eucaristia', 'batismo',
  'confirmação', 'penitência', 'matrimônio', 'ordem', 'unção', 'enfermos', 'apóstolos', 'magistério', 'mandamento', 'amém', 'pai-nosso']);
function tituloGrupo(t) {
  if (!t) return 'Introdução';
  if (t !== t.toUpperCase()) return t;
  const min = t.toLowerCase().replace(/\p{L}[\p{L}-]*/gu, (w) => (PROPRIOS.has(w) ? w[0].toUpperCase() + w.slice(1) : w));
  return min.replace(/\p{L}/u, (c) => c.toUpperCase()); // «mestre…» → «Mestre…»
}
function htmlAgrupada(d, lista, render = htmlListaPerguntas, nomes = ['pergunta', 'perguntas']) {
  if (lista.length <= 20) return render(lista);
  const grupos = [];
  for (const q of [...lista].sort((x, y) => x.principal - y.principal)) {
    const g = grupoDoParagrafo(d, q.principal);
    const ult = grupos[grupos.length - 1];
    if (ult && ult.g === g) ult.qs.push(q); else grupos.push({ g, qs: [q] });
  }
  // Grupo muito pequeno (1–3 perguntas) junta com o anterior (ou com o seguinte, se for o primeiro).
  for (let i = 0; i < grupos.length && grupos.length > 1; i++) {
    if (grupos[i].qs.length >= 4) continue;
    if (i > 0) grupos[i - 1].qs.push(...grupos[i].qs);
    else grupos[1].qs.unshift(...grupos[0].qs);
    grupos.splice(i, 1);
    i -= 1;
  }
  if (grupos.length < 2) return render(lista);
  return `<div class="faq-grupos">${grupos.map(({ g, qs }) => `<details class="faq-grupo">
      <summary><span class="t"><strong>${esc(tituloGrupo(g))}</strong><small>§ ${qs[0].principal}–${qs[qs.length - 1].principal} · ${plural(qs.length, ...nomes)}</small></span>${icone('baixo')}</summary>
      ${render(qs)}
    </details>`).join('')}</div>`;
}

// #/duvidas · #/duvidas/s1 · #/duvidas/s1/3 · #/duvidas/cap/26 · #/duvidas/busca/<texto>
async function telaFaq(d, arg) {
  let faq;
  try { faq = await carregarFaq(); } catch (e) { return telaErro(e); }
  const [a, ...resto] = arg.split('/');
  const b = resto.join('/');
  const secao = faq.secoes.find((s) => s.id === a);
  let html;
  if (a === 'busca' && b) {
    const lista = buscarFaq(faq, b);
    html = `${cabVoltar('#/duvidas', 'Voltar às dúvidas frequentes', 'Buscar', 'Dúvidas frequentes')}<div class="tela faq">${formFaq(b)}
      <p class="contagem">${lista.length ? `${plural(lista.length, 'pergunta', 'perguntas')} sobre <strong>${esc(b)}</strong>` : `Nenhuma dúvida frequente sobre <strong>${esc(b)}</strong>. <a href="#/busca/${encodeURIComponent(b)}">Buscar no texto do Catecismo</a>.`}</p>
      ${htmlListaPerguntas(lista)}</div>`;
    document.title = `${b} · Perguntas frequentes`;
    contarEvento(`${lista.length ? 'busca-duvidas' : 'busca-duvidas-sem-resultado'}/${b.toLowerCase().slice(0, 60)}`, `${lista.length} perguntas`);
  } else if (a === 'cap' && d.capituloDe(Number(b))) {
    const cap = d.capituloDe(Number(b));
    const lista = perguntasDoCapitulo(faq, cap.ini, cap.fim).sort((x, y) => x.principal - y.principal);
    html = `${cabVoltar(`#/p/${cap.ini}`, 'Voltar ao capítulo', cap.titulo || cap.tituloParte, 'Dúvidas sobre o capítulo')}<div class="tela faq">
      <p class="contagem">${plural(lista.length, 'pergunta', 'perguntas')} · § ${cap.ini}–${cap.fim}, na ordem do texto</p>
      ${htmlListaPerguntas(lista)}</div>`;
  } else if (a === 'q') {
    // Uma pergunta só (link compartilhado): já aberta, com caminho para o tema.
    const q = faq.perguntas.find((x) => x.id === b);
    const s = q && faq.secoes.find((x) => x.id === q.s);
    const t = s?.temas.find((x) => x.c === q.c);
    if (!t) { location.replace('#/duvidas'); return; }
    const n = perguntasDoTema(faq, s.id, t.c).length;
    html = `${cabVoltar(`#/duvidas/${s.id}/${t.c}`, 'Ver o tema', aspas(t.titulo), `${s.parte}ª Parte · ${nomeSecao(s)}`)}<div class="tela faq">
      ${htmlPergunta(q, { aberta: true })}
      <a class="linha-acao" href="#/duvidas/${s.id}/${t.c}"><span class="icone-caixa">${icone('duvida')}</span><span class="t"><strong>Mais dúvidas sobre este tema</strong><small>${plural(n, 'pergunta', 'perguntas')} · ${esc(t.faixa)}</small></span>${icone('dir')}</a></div>`;
    document.title = `${q.p} · Dúvidas frequentes`;
  } else if (a === 'parte' && faq.secoes.some((s) => s.parte === Number(b))) {
    const pt = partesDe(d).find((x) => x.parte === Number(b));
    const { curto, rotulo } = nomeParte(Number(b), pt?.titulo || '');
    html = `${cabVoltar('#/duvidas', 'Voltar às dúvidas frequentes', curto, `${rotulo} · Dúvidas frequentes`)}<div class="tela faq">
      ${formFaq()}${htmlSecoesDaParte(faq, Number(b))}</div>`;
  } else if (secao && b) {
    const tema = secao.temas.find((t) => String(t.c) === b);
    if (!tema) { location.replace(`#/duvidas/parte/${secao.parte}`); return; }
    const lista = perguntasDoTema(faq, secao.id, tema.c);
    const agrupada = htmlAgrupada(d, lista);
    html = `${cabVoltar(`#/duvidas/parte/${secao.parte}`, 'Voltar aos temas', aspas(tema.titulo), `${secao.parte}ª Parte · ${nomeSecao(secao)}`)}<div class="tela faq">
      <p class="contagem">${plural(lista.length, 'pergunta', 'perguntas')} · ${esc(tema.faixa)}${agrupada.includes('faq-grupo') ? ' · toque num assunto para ver as perguntas' : ''}</p>
      ${agrupada}</div>`;
  } else if (secao) {
    html = `${cabVoltar(`#/duvidas/parte/${secao.parte}`, 'Voltar', nomeSecao(secao), `${secao.parte}ª Parte · Dúvidas frequentes`)}<div class="tela faq">
      <p class="sub">${esc(aspas(secao.titulo))} · § ${secao.ini}–${secao.fim}</p>${formFaq()}${htmlTemas(faq, secao)}</div>`;
  } else {
    const contagem = new Map();
    const parteDaSecao = new Map(faq.secoes.map((s) => [s.id, s.parte]));
    for (const q of faq.perguntas) contagem.set(parteDaSecao.get(q.s), (contagem.get(parteDaSecao.get(q.s)) || 0) + 1);
    const cartoes = partesDe(d).filter((pt) => contagem.get(pt.parte)).map((pt) => {
      const { curto, rotulo } = nomeParte(pt.parte, pt.titulo);
      return `<a class="cartao-parte" href="#/duvidas/parte/${pt.parte}"><small>${rotulo}</small><strong>${esc(curto)}</strong><span class="cartao-n">${contagem.get(pt.parte).toLocaleString('pt-BR')} perguntas</span></a>`;
    }).join('');
    html = `${cabecalho('Dúvidas frequentes')}<div class="tela faq">${abasDuvidas('duvidas')}
      <p class="sub">Dúvidas comuns de católicos, respondidas com o Catecismo, com passagens da Bíblia e uma comparação para ajudar a entender. Toque num § para ler o texto oficial.</p>
      ${formFaq()}
      <div><h2 class="rotulo">Escolha uma parte do Catecismo</h2><div class="grade-partes">${cartoes}</div></div></div>`;
  }
  main.innerHTML = html;
  ligarFormFaq();
}

// ---------- objeções ----------
const abasDuvidas = (atual) => `<nav class="seg" aria-label="Dúvidas ou objeções">
    <a href="#/duvidas"${atual === 'duvidas' ? ' aria-current="page"' : ''}>Dúvidas</a>
    <a href="#/objecoes"${atual === 'objecoes' ? ' aria-current="page"' : ''}>Objeções</a>
  </nav>`;

const formObj = (valor = '') => `<form class="busca" id="form-obj" role="search">
    <label>${icone('busca')}
      <input type="search" name="q" value="${esc(valor)}" placeholder="Buscar nas objeções" aria-label="Buscar nas objeções" autocomplete="off" enterkeyhint="search" />
    </label>
    <button type="submit">Buscar</button>
  </form>`;

function ligarFormObj() {
  $('#form-obj')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const q = new FormData(ev.target).get('q').toString().trim();
    if (q) location.hash = `#/objecoes/busca/${encodeURIComponent(q)}`;
  });
}

const OBJ_NOMES = ['objeção', 'objeções'];
const linhaTemaObj = (ob, s, t) => {
  const lista = objecoesDoTema(ob, s.id, t.c);
  if (!lista.length) return '';
  const ps = lista.map((o) => o.principal);
  const faixa = `§ ${Math.min(...ps)}–${Math.max(...ps)}`;
  return `<a class="linha-acao" href="#/objecoes/${s.id}/${t.c}"><span class="t"><strong>${esc(t.titulo)}</strong><small>${faixa} · ${plural(lista.length, ...OBJ_NOMES)}</small></span>${icone('dir')}</a>`;
};

// Mesma navegação das dúvidas: partes do Catecismo → seções e temas → objeções agrupadas.
const htmlSecoesObjDaParte = (ob, parte) => ob.secoes.filter((s) => s.parte === parte)
  .map((s) => `<section class="faq-secao"><h2 class="faq-secao-titulo">${esc(s.titulo)}</h2>
      <div class="lista-acoes">${s.temas.map((t) => linhaTemaObj(ob, s, t)).join('')}</div></section>`).join('');

// #/objecoes · #/objecoes/s1/2 · #/objecoes/q/<id> · #/objecoes/cap/<ini> · #/objecoes/busca/<texto>
async function telaObjecoes(d, arg) {
  let ob;
  try { ob = await carregarObjecoes(); } catch (e) { return telaErro(e); }
  const [a, ...resto] = arg.split('/');
  const b = resto.join('/');
  const secao = ob.secoes.find((s) => s.id === a);
  let html;
  if (a === 'busca' && b) {
    const lista = buscarObjecoes(ob, b);
    html = `${cabVoltar('#/objecoes', 'Voltar às objeções', 'Buscar', 'Respostas a objeções')}<div class="tela faq">${formObj(b)}
      <p class="contagem">${lista.length ? `${plural(lista.length, ...OBJ_NOMES)} sobre <strong>${esc(b)}</strong>` : `Nenhuma objeção sobre <strong>${esc(b)}</strong>. <a href="#/duvidas/busca/${encodeURIComponent(b)}">Buscar nas dúvidas frequentes</a>.`}</p>
      ${htmlListaObjecoes(lista)}</div>`;
    document.title = `${b} · Objeções`;
    contarEvento(`${lista.length ? 'busca-objecoes' : 'busca-objecoes-sem-resultado'}/${b.toLowerCase().slice(0, 60)}`, `${lista.length} objeções`);
  } else if (a === 'cap' && d.capituloDe(Number(b))) {
    const cap = d.capituloDe(Number(b));
    const lista = objecoesDoCapitulo(ob, cap.ini, cap.fim).sort((x, y) => x.principal - y.principal);
    html = `${cabVoltar(`#/p/${cap.ini}`, 'Voltar ao capítulo', cap.titulo || cap.tituloParte, 'Objeções sobre o capítulo')}<div class="tela faq">
      <p class="contagem">${plural(lista.length, ...OBJ_NOMES)} · § ${cap.ini}–${cap.fim}</p>
      ${htmlListaObjecoes(lista)}</div>`;
  } else if (a === 'q') {
    const o = ob.objecoes.find((x) => x.id === b);
    const s = o && ob.secoes.find((x) => x.id === o.s);
    const t = s?.temas.find((x) => x.c === o.c);
    if (!t) { location.replace('#/objecoes'); return; }
    html = `${cabVoltar(`#/objecoes/${s.id}/${t.c}`, 'Ver o tema', t.titulo, 'Respostas a objeções')}<div class="tela faq">
      ${htmlObjecao(o, { aberta: true })}
      <div class="lista-acoes">${linhaTemaObj(ob, s, t)}</div></div>`;
    document.title = `${o.o} · Objeções`;
  } else if (a === 'parte' && ob.secoes.some((s) => s.parte === Number(b))) {
    const pt = partesDe(d).find((x) => x.parte === Number(b));
    const { curto, rotulo } = nomeParte(Number(b), pt?.titulo || '');
    html = `${cabVoltar('#/objecoes', 'Voltar às objeções', curto, `${rotulo} · Respostas a objeções`)}<div class="tela faq">
      ${formObj()}${htmlSecoesObjDaParte(ob, Number(b))}</div>`;
    document.title = `${curto} · Objeções`;
  } else if (secao && b) {
    const tema = secao.temas.find((t) => String(t.c) === b);
    if (!tema) { location.replace(`#/objecoes/parte/${secao.parte}`); return; }
    const lista = objecoesDoTema(ob, secao.id, tema.c);
    const agrupada = htmlAgrupada(d, lista, htmlListaObjecoes, OBJ_NOMES);
    html = `${cabVoltar(`#/objecoes/parte/${secao.parte}`, 'Voltar aos temas', tema.titulo, `${secao.parte}ª Parte · ${secao.titulo}`)}<div class="tela faq">
      <p class="contagem">${plural(lista.length, ...OBJ_NOMES)}${agrupada.includes('faq-grupo') ? ' · toque num assunto para ver as objeções' : ''}</p>
      ${agrupada}</div>`;
    document.title = `${tema.titulo} · Objeções`;
  } else {
    const contagem = new Map();
    const parteDaSecao = new Map(ob.secoes.map((s) => [s.id, s.parte]));
    for (const o of ob.objecoes) contagem.set(parteDaSecao.get(o.s), (contagem.get(parteDaSecao.get(o.s)) || 0) + 1);
    const cartoes = partesDe(d).filter((pt) => contagem.get(pt.parte)).map((pt) => {
      const { curto, rotulo } = nomeParte(pt.parte, pt.titulo);
      return `<a class="cartao-parte" href="#/objecoes/parte/${pt.parte}"><small>${rotulo}</small><strong>${esc(curto)}</strong><span class="cartao-n">${contagem.get(pt.parte).toLocaleString('pt-BR')} objeções</span></a>`;
    }).join('');
    const blocos = `<div><h2 class="rotulo">Escolha uma parte do Catecismo</h2><div class="grade-partes">${cartoes}</div></div>`;
    html = `${cabecalho('Dúvidas frequentes')}<div class="tela faq">${abasDuvidas('objecoes')}
      <p class="sub">${ob.objecoes.length.toLocaleString('pt-BR')} objeções comuns à fé católica, com uma resposta curta para a conversa e a explicação do Catecismo. Responda “com mansidão e respeito” (1Pd 3,15).</p>
      ${formObj()}${blocos}</div>`;
  }
  main.innerHTML = html;
  ligarFormObj();
}

// ---------- Catequistas: público → duração → encontros → roteiro ----------
// #/catequistas · #/catequistas/<público> · #/catequistas/t/<trilha> · #/catequistas/t/<trilha>/<n>
// #/catequistas/t/<trilha>/tudo (todos os roteiros, para imprimir) · #/catequistas/busca/<texto>
// #/catequistas/t/<trilha>/<n>/infografico (imagem do roteiro para baixar)
const dadosDa = (trilhaId) => lerDados(pref.ler(chaveDados(trilhaId), ''));
const formCq = (valor = '') => `<form class="busca" id="form-cq" role="search">
    <label>${icone('busca')}
      <input type="search" name="q" value="${esc(valor)}" placeholder="Buscar nos roteiros (ex.: perdão, Maria, Zaqueu)" aria-label="Buscar nos roteiros" autocomplete="off" enterkeyhint="search" />
    </label>
    <button type="submit">Buscar</button>
  </form>`;

// Aviso do tempo litúrgico com o encontro correspondente da trilha (se ela tiver um).
function htmlTempoLiturgico(trilha) {
  const tl = tempoLiturgico();
  const enc = tl && trilha.encontros.find((e) => e.tema === tl.tema);
  if (!enc) return '';
  return `<a class="linha-acao cq-tempo" href="#/catequistas/t/${esc(trilha.id)}/${enc.n}"><span class="t"><small>Estamos no ${esc(tl.nome)}</small><strong>Sugestão: encontro ${enc.n} · ${esc(enc.titulo)}</strong></span>${icone('dir')}</a>`;
}

async function telaCatequistas(arg) {
  let cq;
  try { cq = await carregarCatequese(); } catch (e) { return telaErro(e); }
  const [a = '', b = '', c = '', sub = ''] = arg.split('/');
  let html;
  if (a === 'busca') {
    const q = decodeURIComponent(b);
    const res = buscarRoteiros(cq, q);
    const nomePub = new Map(cq.publicos.map((p) => [p.id, p.titulo]));
    const linhas = res.map((r) => `<a class="linha-acao" href="#/catequistas/t/${esc(r.trilha.id)}/${r.enc.n}"><span class="t"><strong>${esc(r.tema.titulo)}</strong><small>${esc(nomePub.get(r.publico))} · ${esc(r.trilha.titulo)} · encontro ${r.enc.n}</small></span>${icone('dir')}</a>`).join('');
    html = `${cabVoltar('#/catequistas', 'Voltar aos públicos', 'Busca nos roteiros', '')}<div class="tela faq">${formCq(q)}
      <p class="contagem">${res.length ? `${plural(res.length, 'roteiro', 'roteiros')} com <strong>${esc(q)}</strong>${res.length >= 60 ? ' (os 60 primeiros)' : ''}` : `Nenhum roteiro com <strong>${esc(q)}</strong>. <a href="#/duvidas/busca/${encodeURIComponent(q)}">Buscar nas dúvidas frequentes</a>.`}</p>
      <div class="lista-acoes">${linhas}</div></div>`;
    document.title = `${q} · Busca · Catequistas`;
  } else if (a === 't') {
    const trilha = cq.trilhas.find((t) => t.id === b);
    if (!trilha) { location.replace('#/catequistas'); return; }
    const pub = cq.publicos.find((p) => p.id === trilha.publico);
    const dados = dadosDa(trilha.id);
    if (c === 'tudo') {
      const roteiros = trilha.blocos.map((bl) => {
        const itens = bl.encontros.filter((e) => roteiroDe(cq, trilha, e)).map((e) => `<section class="cq-tudo-item"><h2 class="cq-tudo-titulo">${e.n}. ${esc(e.titulo)}</h2>${htmlRoteiro(cq, trilha, e, { acoes: false })}</section>`).join('');
        return itens ? `<h2 class="faq-secao-titulo cq-tudo-bloco">${esc(bl.titulo)}</h2>${itens}` : '';
      }).join('');
      html = `${cabVoltar(`#/catequistas/t/${trilha.id}`, 'Voltar aos encontros', `${pub.titulo} · ${trilha.titulo}`, 'Todos os roteiros')}<div class="tela faq cq-tudo">
        <div class="cq-acoes"><button type="button" class="bt-pri" data-cq-imprimir>${icone('imprimir')}Imprimir ou salvar em PDF</button></div>
        <p class="sub">${plural(trilha.prontos, 'roteiro', 'roteiros')}. Na janela de impressão, escolha “Salvar como PDF” para guardar o arquivo. Cada roteiro começa numa página nova.</p>
        ${roteiros}</div>`;
      document.title = `${pub.titulo} · ${trilha.titulo} · Roteiros · Catequistas`;
    } else if (c && sub === 'infografico') {
      usarMedidor(medidorCanvas());
      const enc = encontroDaTrilha(trilha, Number(c));
      const r = roteiroDe(cq, trilha, enc);
      if (!r) { location.replace(`#/catequistas/t/${trilha.id}`); return; }
      const nome = `${enc.titulo} ${pub.titulo}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
      const simples = `<div class="cq-acoes"><button type="button" class="${r.ilustrado ? 'bt-sec' : 'bt-pri'}" data-cq-png="${esc(trilha.id)}/${enc.n}">${icone('imagem')}Baixar imagem</button>
        <button type="button" class="bt-sec" data-cq-imprimir>${icone('imprimir')}Imprimir</button></div>
        <div class="cq-info-img">${svgInfografico(cq, trilha, enc)}</div>`;
      if (r.ilustrado) {
        const fmts = [['celular', 'Celular'], ['tv', 'TV e computador']].filter(([k]) => r.ilustrado[k]);
        // Padrão pela largura da tela (mesmo corte do CSS): computador/TV abre em 16:9, celular em 9:16.
        // Só o formato exibido ganha src e baixa; o outro fica em data-src e só carrega ao tocar na aba.
        const desejado = window.matchMedia('(min-width: 761px)').matches ? 'tv' : 'celular';
        const padrao = fmts.some(([k]) => k === desejado) ? desejado : fmts[0][0];
        const abas = fmts.length > 1 ? `<div class="cq-formatos" role="group" aria-label="Formato">${fmts.map(([k, t]) => `<button type="button" class="bt-sec${k === padrao ? ' ativo' : ''}" data-cq-formato="${k}" aria-pressed="${k === padrao}">${t}</button>`).join('')}</div>` : '';
        const urlInfo = (k) => urlMidia(r.ilustrado[k].replace(/^img\//, ''));
        const imgs = fmts.map(([k, t]) => `<figure class="cq-ilustrado" data-formato="${k}"${k === padrao ? '' : ' hidden'}>
          <img ${k === padrao ? `src="${esc(urlInfo(k))}" fetchpriority="high"` : `data-src="${esc(urlInfo(k))}" loading="lazy"`} alt="Infográfico ilustrado: ${esc(enc.titulo)} (${t})" decoding="async" />
          <div class="cq-acoes"><a class="bt-pri" href="${esc(urlInfo(k))}" download="${nome}-${k}.webp" data-cq-baixar="${esc(trilha.id)}/${enc.n}/${k}">${icone('imagem')}Baixar imagem</a></div></figure>`).join('');
        html = `${cabVoltar(`#/catequistas/t/${trilha.id}/${enc.n}`, 'Voltar ao roteiro', enc.titulo, 'Infográfico')}<div class="tela cq-info">
          <p class="sub">Infográfico ilustrado, conferido com o roteiro e os § do Catecismo. Para mostrar à turma ou mandar no grupo.</p>
          ${abas}${imgs}
          <details class="cq-simples"><summary>Versão simples (gerada pelo app, para imprimir)</summary>${simples}</details></div>`;
      } else {
        html = `${cabVoltar(`#/catequistas/t/${trilha.id}/${enc.n}`, 'Voltar ao roteiro', enc.titulo, 'Infográfico')}<div class="tela cq-info">
        <p class="sub">Imagem para mostrar à turma, projetar ou mandar no grupo. A doutrina é a do roteiro, com os § do Catecismo; analogias e compromisso são sugestões pedagógicas.</p>
        ${simples}</div>`;
      }
      document.title = `${enc.titulo} · Infográfico · Catequistas`;
    } else if (c) {
      const enc = encontroDaTrilha(trilha, Number(c));
      if (!roteiroDe(cq, trilha, enc)) { location.replace(`#/catequistas/t/${trilha.id}`); return; }
      const [faq, ob] = await Promise.all([carregarFaq().catch(() => null), carregarObjecoes().catch(() => null)]);
      html = `${cabVoltar(`#/catequistas/t/${trilha.id}`, 'Voltar aos encontros', enc.titulo, `${pub.titulo} · ${trilha.titulo}`)}<div class="tela faq">
        ${htmlRoteiro(cq, trilha, enc, { faq, ob, dado: dados.has(enc.n) })}</div>`;
      document.title = `${enc.titulo} · Catequistas`;
    } else if (!trilha.encontros.length) {
      html = `${cabVoltar(`#/catequistas/${pub.id}`, 'Voltar às durações', trilha.titulo, pub.titulo)}<div class="tela">
        <div class="aviso"><p>Os ${trilha.previstos} encontros desta trilha estão em preparação.</p></div></div>`;
    } else {
      const blocos = trilha.blocos.map((bl) => `<section class="faq-secao"><h2 class="faq-secao-titulo">${esc(bl.titulo)}</h2>
        <div class="lista-acoes">${bl.encontros.map((e) => htmlEncontroLinha(trilha, e, roteiroDe(cq, trilha, e), dados.has(e.n))).join('')}</div></section>`).join('');
      const nDados = trilha.encontros.filter((e) => dados.has(e.n)).length;
      html = `${cabVoltar(`#/catequistas/${pub.id}`, 'Voltar às durações', `${pub.titulo} · ${trilha.titulo}`, pub.faixa)}<div class="tela faq">
        <p class="contagem">${plural(trilha.encontros.length, 'encontro', 'encontros')} · ${plural(trilha.prontos, 'roteiro pronto', 'roteiros prontos')}${nDados ? ` · ${nDados} já ${nDados === 1 ? 'dado' : 'dados'} com a turma` : ''}. Os § indicam a parte do Catecismo de cada encontro.</p>
        ${htmlTempoLiturgico(trilha)}
        <div class="cq-acoes"><a class="bt-sec" href="#/catequistas/t/${esc(trilha.id)}/tudo">${icone('imprimir')}Imprimir a trilha inteira</a></div>
        ${blocos}
        <p class="cq-ajuda">Dentro de cada roteiro, “Marcar como dado” registra o encontro neste aparelho.</p></div>`;
      document.title = `${pub.titulo} · ${trilha.titulo} · Catequistas`;
    }
  } else if (a) {
    const pub = cq.publicos.find((p) => p.id === a);
    if (!pub) { location.replace('#/catequistas'); return; }
    const linhas = trilhasDoPublico(cq, pub.id).map((t) => {
      const n = t.encontros.filter((e) => dadosDa(t.id).has(e.n)).length;
      return `<a class="linha-acao" href="#/catequistas/t/${t.id}"><span class="t"><strong>${esc(t.titulo)}</strong><small>${t.encontros.length ? `${plural(t.encontros.length, 'encontro', 'encontros')} · ${plural(t.prontos, 'roteiro pronto', 'roteiros prontos')}${n ? ` · ${n} já ${n === 1 ? 'dado' : 'dados'}` : ''}` : `${t.previstos} encontros · em preparação`}</small></span>${icone('dir')}</a>`;
    }).join('');
    html = `${cabVoltar('#/catequistas', 'Voltar aos públicos', pub.titulo, pub.faixa)}<div class="tela">
      <p class="sub">${esc(pub.descricao)}. Quanto tempo tem a preparação na sua comunidade?</p>
      <div class="lista-acoes">${linhas}</div></div>`;
    document.title = `${pub.titulo} · Catequistas`;
  } else {
    const cartoes = cq.publicos.map((p) => `<a class="cartao-parte" href="#/catequistas/${p.id}"><small>${esc(p.faixa)}</small><strong>${esc(p.titulo)}</strong><span class="cartao-n">${esc(p.descricao)}</span></a>`).join('');
    const tl = tempoLiturgico();
    html = `${cabecalho('Para catequistas')}<div class="tela">
      <p class="sub">Roteiros de encontros com base no Catecismo, com referências ao YOUCAT, perguntas frequentes e objeções. O que é acolhida, dinâmica ou analogia vem marcado como sugestão pedagógica.</p>
      ${formCq()}
      ${tl ? `<p class="cq-ajuda">Estamos no <strong>${esc(tl.nome)}</strong>: cada trilha sugere o encontro deste tempo no alto da lista.</p>` : ''}
      <div><h2 class="rotulo">Para quem é a catequese?</h2><div class="grade-partes">${cartoes}</div></div></div>`;
    document.title = 'Para catequistas · Catecismo';
  }
  main.innerHTML = html;
  $('#form-cq')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const q = new FormData(ev.target).get('q').toString().trim();
    if (q) location.hash = `#/catequistas/busca/${encodeURIComponent(q)}`;
  });
}

// Imprimir abre as perguntas e objeções do roteiro (fechadas não saem no papel).
document.addEventListener('click', (ev) => {
  if (ev.target.closest('[data-cq-imprimir]')) {
    main.querySelectorAll('.cq-roteiro details').forEach((el) => { el.open = true; });
    contarEvento('catequistas/imprimir', 'Imprimir roteiro');
    window.print();
  }
  const fmt = ev.target.closest('[data-cq-formato]');
  if (fmt) {
    main.querySelectorAll('[data-cq-formato]').forEach((b) => { const on = b === fmt; b.classList.toggle('ativo', on); b.setAttribute('aria-pressed', String(on)); });
    main.querySelectorAll('.cq-ilustrado').forEach((f) => {
      f.hidden = f.dataset.formato !== fmt.dataset.cqFormato;
      // O formato escondido não baixou ao abrir a tela: carrega só agora, ao ser exibido.
      const img = f.querySelector('img[data-src]');
      if (!f.hidden && img) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
    });
  }
  const baixar = ev.target.closest('[data-cq-baixar]');
  if (baixar) {
    contarEvento(`catequistas/ilustrado/${baixar.dataset.cqBaixar}`, 'Baixar infográfico ilustrado');
    // A imagem mora no repositório de mídia (outro endereço): sem isto, o clique só abriria a imagem.
    ev.preventDefault();
    fetch(baixar.href).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = baixar.getAttribute('download') || 'infografico.webp';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }).catch(() => window.open(baixar.href, '_blank', 'noopener'));
  }
  const png = ev.target.closest('[data-cq-png]');
  if (png) {
    const svg = main.querySelector('.cq-info-img svg');
    const nome = document.title.replace(/ · Infográfico · Catequistas$/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
    contarEvento(`catequistas/infografico/${png.dataset.cqPng}`, 'Baixar infográfico');
    if (svg) baixarPng(svg.outerHTML, nome || 'infografico').catch(() => avisoRapido('Não foi possível gerar a imagem'));
  }
  const b = ev.target.closest('[data-cq-compartilhar]');
  if (b) compartilharRoteiro(b.dataset.cqCompartilhar);
  const m = ev.target.closest('[data-cq-dado]');
  if (m) {
    const [trilhaId, n] = m.dataset.cqDado.split('/');
    const dados = dadosDa(trilhaId);
    const dado = !dados.has(Number(n));
    if (dado) dados.add(Number(n)); else dados.delete(Number(n));
    pref.gravar(chaveDados(trilhaId), dados.size ? gravarDados(dados) : null);
    m.classList.toggle('ativo', dado);
    m.setAttribute('aria-pressed', String(dado));
    m.innerHTML = `${icone('ok')}${dado ? 'Encontro dado' : 'Marcar como dado'}`;
    avisoRapido(dado ? 'Encontro marcado como dado' : 'Marca removida');
  }
});

async function compartilharRoteiro(chave) {
  const url = `${location.origin}${location.pathname}#/catequistas/t/${chave}`;
  const titulo = document.title.replace(/ · Catequistas$/, '');
  contarEvento(`catequistas/compartilhado/${chave}`, titulo);
  if (navigator.share) {
    try { await navigator.share({ title: titulo, text: `Roteiro de encontro: ${titulo}`, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(`Roteiro de encontro: ${titulo}\n\n${url}`);
    avisoRapido('Link do roteiro copiado');
  } catch { avisoRapido('Não foi possível copiar'); }
}

// Fim do capítulo no leitor: "Dúvidas sobre este capítulo", se houver perguntas frequentes dele.
async function preencherFaqCapitulo(cap) {
  let faq;
  try { faq = await carregarFaq(); } catch { return; }
  const el = $('.faq-cap', main);
  if (!el || capituloAtual !== cap) return;
  const n = perguntasDoCapitulo(faq, cap.ini, cap.fim).length;
  if (!n) return;
  el.innerHTML = `<div class="lista-acoes"><a class="linha-acao" href="#/duvidas/cap/${cap.ini}"><span class="icone-caixa">${icone('duvida')}</span><span class="t"><strong>Dúvidas sobre este capítulo</strong><small>${plural(n, 'pergunta frequente', 'perguntas frequentes')}, com a Bíblia e o Catecismo</small></span>${icone('dir')}</a></div>`;
  el.hidden = false;
  carregarObjecoes().then((ob) => {
    const k = objecoesDoCapitulo(ob, cap.ini, cap.fim).length;
    if (!k || capituloAtual !== cap) return;
    $('.lista-acoes', el)?.insertAdjacentHTML('beforeend', `<a class="linha-acao" href="#/objecoes/cap/${cap.ini}"><span class="icone-caixa">${icone('cruz')}</span><span class="t"><strong>Objeções sobre este capítulo</strong><small>${plural(k, 'objeção respondida', 'objeções respondidas')} com o Catecismo</small></span>${icone('dir')}</a>`);
  }).catch(() => { /* sem objeções */ });
}

let capituloAtual = null;
let paragrafoVisivel = 0;
function telaLeitor(d, n) {
  const p = d.porN.get(n);
  if (!p) {
    main.innerHTML = `${cabecalho('Ler')}<div class="tela"><div class="aviso">O Catecismo tem parágrafos de 1 a ${d.totalParagrafos}.</div>${formBusca(String(n))}</div>`;
    ligarFormBusca();
    return;
  }
  const cap = d.capituloDe(n);
  if (capituloAtual !== cap || !$('.texto', main)) {
    main.innerHTML = htmlCapitulo(d, cap, { comIA: temIA() });
    capituloAtual = cap;
    observarLeitura(d);
    preencherFaqCapitulo(cap);
    contarTela(`/ler/${cap.ini}`, cap.titulo || cap.tituloParte || 'Leitura');
  }
  const alvo = document.getElementById(`p${n}`);
  document.querySelectorAll('.par.alvo').forEach((el) => el.classList.remove('alvo'));
  if (n !== cap.ini) alvo.classList.add('alvo');
  if (n === cap.ini) window.scrollTo({ top: 0 });
  else {
    // Os títulos da seção vêm logo antes do §: rola até o primeiro deles para não ficarem escondidos.
    let topo = alvo;
    while (topo.previousElementSibling && !topo.previousElementSibling.classList.contains('par')) topo = topo.previousElementSibling;
    topo.scrollIntoView({ block: 'start' });
  }
  marcarLido(d, n);
  document.title = `§ ${n} · Catecismo`;
}

function marcarLido(d, n) {
  paragrafoVisivel = n;
  pref.gravar('ultimo', String(n));
  const barra = $('.cab-leitor .progresso span');
  if (barra) barra.style.width = `${((n / d.totalParagrafos) * 100).toFixed(1)}%`;
}

// Guarda o último § visível ("Continuar a leitura") e atualiza a barra de progresso.
let observador = null;
function observarLeitura(d) {
  observador?.disconnect();
  if (!('IntersectionObserver' in window)) return;
  observador = new IntersectionObserver((entradas) => {
    const vis = entradas.filter((e) => e.isIntersecting).map((e) => Number(e.target.dataset.n));
    if (vis.length) marcarLido(d, Math.min(...vis));
  }, { rootMargin: '-80px 0px -65% 0px' });
  document.querySelectorAll('.texto .par').forEach((el) => observador.observe(el));
}

function telaBusca(d, q) {
  const ix = obterIndice(d);
  const diretos = numerosCitados(q, d.totalParagrafos);
  const res = buscar(ix, q, 30).filter((r) => !diretos.includes(r.n));
  const rads = radicaisDaPergunta(q);
  const item = (n, partes) => {
    const cap = d.capituloDe(n);
    return `<li><a href="#/p/${n}"><span class="r-num">§ ${n}</span><span class="r-cap">${esc(cap?.titulo || cap?.tituloParte || '')}</span>
      <span class="r-trecho">${partes}</span></a></li>`;
  };
  const lista = [
    ...diretos.map((n) => item(n, esc(d.porN.get(n).texto.slice(0, 220)) + '…')),
    ...res.map((r) => item(r.n, partesHtml(trecho(d.porN.get(r.n).texto, rads)))),
  ];
  main.innerHTML = `${cabecalho('Buscar')}<div class="tela">${formBusca(q)}
    <p class="contagem">${lista.length ? `${lista.length} resultado${lista.length > 1 ? 's' : ''} para <strong>${esc(q)}</strong>` : `Nada encontrado para <strong>${esc(q)}</strong>. Tente outras palavras.`}</p>
    <ol class="resultados">${lista.join('')}</ol></div>`;
  ligarFormBusca();
  document.title = `${q} · Busca · Catecismo`;
  contarEvento(`${lista.length ? 'busca' : 'busca-sem-resultado'}/${q.toLowerCase().slice(0, 60)}`, `${lista.length} resultados`);
  // Busca única: as dúvidas frequentes sobre o mesmo assunto aparecem junto do texto.
  carregarFaq().then((faq) => {
    const l = buscarFaq(faq, q, 3);
    const cont = $('.contagem', main);
    if (!l.length || !cont || document.body.dataset.rota !== 'busca') return;
    cont.insertAdjacentHTML('afterend', `<section class="faq-na-busca"><h2 class="rotulo">Dúvidas frequentes</h2>${htmlListaPerguntas(l)}
      <a class="faq-ver-todas" href="#/duvidas/busca/${encodeURIComponent(q)}">Ver todas as dúvidas sobre “${esc(q)}” ${icone('dir')}</a></section>
      <h2 class="rotulo">No texto do Catecismo</h2>`);
  }).catch(() => { /* sem FAQ */ });
  carregarObjecoes().then((ob) => {
    const l = buscarObjecoes(ob, q, 2);
    const cont = $('.contagem', main);
    if (!l.length || !cont || document.body.dataset.rota !== 'busca') return;
    cont.insertAdjacentHTML('afterend', `<section class="faq-na-busca"><h2 class="rotulo">Objeções</h2>${htmlListaObjecoes(l)}
      <a class="faq-ver-todas" href="#/objecoes/busca/${encodeURIComponent(q)}">Ver todas as objeções sobre “${esc(q)}” ${icone('dir')}</a></section>`);
  }).catch(() => { /* sem objeções */ });
}

// Linha "Instalar o app" na aba Mais (aparece só quando dá para instalar).
function preencherInstalar() {
  const el = $('#linha-instalar');
  if (!el) return;
  const modo = modoInstalacao();
  el.innerHTML = !modo ? '' : `
    <button type="button" class="linha-acao" id="bt-instalar"><span class="icone-caixa"><img src="icones/icone-192.png" alt="" width="28" height="28" /></span><span class="t"><strong>Instalar o app</strong><small>Na tela inicial, funciona sem internet</small></span>${icone(modo === 'ios' ? 'baixo' : 'dir')}</button>
    ${modo === 'ios' ? `<div class="instrucoes-ios" hidden>${htmlInstrucoesIOS()}</div>` : ''}`;
  $('#bt-instalar')?.addEventListener('click', () => {
    if (modo === 'nativo') instalar();
    else { const i = $('.instrucoes-ios'); i.hidden = !i.hidden; }
  });
}
aoMudar(preencherInstalar);
iniciarInstalacao();

function telaSobre(d) {
  const ia = temIA();
  main.innerHTML = `${cabecalho('Mais')}<div class="tela">
    <div class="lista-acoes">
      <div id="linha-instalar"></div>
      <a class="linha-acao" href="#/catequistas"><span class="icone-caixa">${icone('livro')}</span><span class="t"><strong>Para catequistas</strong><small>Roteiros de encontros com o Catecismo</small></span>${icone('dir')}</a>
      <a class="linha-acao" href="#/quadrinhos"><span class="icone-caixa">${icone('imagem')}</span><span class="t"><strong>Quadrinhos do Catecismo</strong><small>Leia no site ou baixe o PDF leve</small></span>${icone('dir')}</a>
      <button type="button" class="linha-acao abrir-ajustes"><span class="icone-caixa"><span class="aa">Aa</span></span><span class="t"><strong>Tamanho da letra e tema</strong><small>Letra maior ou menor e cores do app</small></span>${icone('dir')}</button>
      ${ia
    ? `<button type="button" class="linha-acao" id="bt-sair-ia"><span class="icone-caixa">${icone('chat')}</span><span class="t"><strong>Sair do modo IA</strong><small>O chat volta a responder só pelo Compêndio</small></span>${icone('dir')}</button>`
    : `<a class="linha-acao" href="#/entrar"><span class="icone-caixa">${icone('chat')}</span><span class="t"><strong>Usar o catequista com IA</strong><small>Entre com seu código de convite</small></span>${icone('dir')}</a>`}
    </div>
    <section class="sobre">
      <h2>Sobre</h2>
      <p>Texto integral do <strong>Catecismo da Igreja Católica</strong> em português, conforme publicado em
        <a href="${esc(d.fonte)}" target="_blank" rel="noopener">vatican.va</a> (edição de Portugal), com a grafia adaptada ao Brasil (ação, batismo, matrimônio).
        © Libreria Editrice Vaticana. Uso não comercial.</p>
      <p>O leitor funciona sem internet depois da primeira visita.</p>
      <h2>Estatísticas de uso</h2>
      <p>Para saber o que é mais usado e melhorar o app, contamos de forma anônima as telas abertas e algumas ações
        (perguntas frequentes abertas, buscas, tema escolhido), pelo GoatCounter. Não usamos cookies, não guardamos
        dados pessoais nem o texto das perguntas feitas no chat. Se o seu navegador pede para não ser rastreado
        («Do Not Track»), nada é contado.</p>
      <h2>Sobre o chat</h2>
      <p>Sem código de convite, o chat responde com o <strong>Compêndio do Catecismo da Igreja Católica</strong>
        (Santa Sé, 2005) ou com as <strong>perguntas frequentes</strong> deste site: a pergunta mais parecida com a sua,
        com os parágrafos do Catecismo indicados. Funciona sem internet e não usa inteligência artificial.</p>
      <p>Com o catequista com IA, uma pergunta que já existe quase igual no Compêndio ou nas perguntas frequentes
        é respondida na hora, sem gastar a cota; se quiser, toque em "Pedir explicação ao catequista".</p>
      <p>Com código de convite, as respostas do catequista com IA são geradas por inteligência artificial (Google Gemini; Groq como reserva),
        usando apenas os parágrafos do Catecismo enviados junto com a pergunta. A IA pode errar:
        confira sempre os parágrafos citados (§), que são a fonte de verdade.</p>
      <p>A pergunta e os parágrafos são enviados a esses serviços para gerar a resposta. Nos planos gratuitos,
        eles podem usar esses dados para melhorar os seus modelos — não escreva dados pessoais nas perguntas.</p>
      <p class="nota-sistema">Dados gerados em ${esc(d.geradoEm)}.</p>
    </section></div>`;
  marcarTema();
  preencherInstalar();
  $('#bt-sair-ia')?.addEventListener('click', () => {
    sairDaIA();
    location.hash = '#/conversar';
  });
}

// ---------- métricas: nome estável de cada tela (sem dados da pessoa) ----------
function caminhoMetrica(rota, arg) {
  const fixas = { inicio: 'Início', busca: 'Busca', conversar: 'Conversar', entrar: 'Código de convite' };
  if (rota === 'quadrinhos') {
    const [a = '', b = ''] = arg.split('/');
    if (!a) return ['/quadrinhos', 'Quadrinhos'];
    if (!b) return [`/quadrinhos/${a}`, 'Quadrinhos: série'];
    return [`/quadrinhos/${a}/parte-${b}/leitor`, 'Quadrinhos: leitor'];
  }
  if (rota === 'sumario') return ['/ler', 'Ler o Catecismo'];
  if (rota === 'sobre') return ['/mais', 'Mais'];
  if (rota === 'catequistas') {
    const [a = '', b = '', c = '', d = ''] = arg.split('/');
    if (!a) return ['/catequistas', 'Catequistas'];
    if (a === 't' && c && d === 'infografico') return [`/catequistas/${b}/encontro-${c}/infografico`, 'Catequistas: infográfico'];
    if (a === 'busca') return ['/catequistas/busca', 'Catequistas: busca'];
    if (a === 't' && c === 'tudo') return [`/catequistas/${b}/todos`, 'Catequistas: imprimir trilha'];
    if (a === 't' && c) return [`/catequistas/${b}/encontro-${c}`, 'Catequistas: roteiro'];
    if (a === 't') return [`/catequistas/${b}`, 'Catequistas: trilha'];
    return [`/catequistas/publico-${a}`, 'Catequistas: público'];
  }
  if (rota === 'objecoes') {
    const [a = '', b = ''] = arg.split('/');
    if (!a) return ['/objecoes', 'Objeções'];
    if (a === 'busca') return ['/objecoes/busca', 'Objeções: busca'];
    if (a === 'cap') return [`/objecoes/capitulo-${b}`, 'Objeções do capítulo'];
    if (a === 'q') return [`/objecoes/objecao/${b}`, 'Objeção compartilhada'];
    return [`/objecoes/${a}${b ? `-${b}` : ''}`, 'Objeções: tema'];
  }
  if (rota !== 'duvidas') return [`/${fixas[rota] ? rota : 'outra'}`, fixas[rota] || 'Outra'];
  const [a = '', b = ''] = arg.split('/');
  if (!a) return ['/duvidas', 'Dúvidas frequentes'];
  if (a === 'busca') return ['/duvidas/busca', 'Dúvidas: busca'];
  if (a === 'parte') return [`/duvidas/parte-${b}`, `Dúvidas: ${b}ª Parte`];
  if (a === 'cap') return [`/duvidas/capitulo-${b}`, 'Dúvidas do capítulo'];
  if (a === 'q') return [`/duvidas/pergunta/${b}`, 'Pergunta compartilhada'];
  return [`/duvidas/${a}${b ? `-${b}` : ''}`, 'Dúvidas: tema'];
}

// Pergunta frequente aberta, "Reportar erro" e "Perguntar sobre este trecho".
document.addEventListener('toggle', (ev) => {
  const it = ev.target;
  if (it.classList?.contains('faq-item') && it.open) contarEvento(`${it.id.startsWith('O-') ? 'objecao' : 'duvida'}/aberta/${it.id}`, it.querySelector('summary')?.textContent.trim() || '');
}, true);
document.addEventListener('click', (ev) => {
  const rep = ev.target.closest('.bt-reportar');
  if (rep) contarEvento(`duvida/reportar-erro/${rep.closest('.faq-item')?.id || ''}`, 'Reportar erro');
  if (ev.target.closest('[data-perguntar]')) contarEvento('leitor/perguntar-sobre-trecho', 'Perguntar sobre este trecho');
});
contarEvento(instalado() ? 'sessao/app-instalado' : 'sessao/navegador', 'Abertura do app');

// ---------- roteador ----------
async function rotear() {
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  const [rota, ...resto] = h.split('/');
  const arg = resto.join('/');
  const atual = rota === 'p' || rota === 'busca' ? 'sumario' : rota === 'entrar' ? 'sobre' : rota === 'objecoes' ? 'objecoes' : rota === 'catequistas' ? 'catequistas' : (rota || 'inicio');
  // Nas abas do celular, Objeções continua dentro de Dúvidas e Catequistas dentro do Início.
  const atualAbas = rota === 'objecoes' ? 'duvidas' : rota === 'catequistas' ? 'inicio' : atual;
  document.querySelectorAll('.nav a, .abas a').forEach((a) => {
    const ativo = a.dataset.rota === (a.closest('.abas') ? atualAbas : atual);
    a.classList.toggle('ativo', ativo);
    if (ativo) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  document.body.dataset.rota = rota || 'inicio';
  if (rota !== 'p') contarTela(...caminhoMetrica(rota || 'inicio', arg));
  if (rota !== 'p') { capituloAtual = null; window.scrollTo({ top: 0 }); document.title = 'Catecismo da Igreja Católica'; }
  if (rota === 'conversar') return telaConversar(main, { carregar, obterIndice });
  if (rota === 'entrar') return telaEntrar(main, { carregar, obterIndice });
  let d;
  try {
    if (!main.querySelector('.texto, .inicio, .sumario, .resultados, .faq, .qd')) telaCarregando();
    d = await carregar();
  } catch (e) { return telaErro(e); }
  if (rota === 'p') return telaLeitor(d, Number(arg));
  if (rota === 'sumario') return telaSumario(d, arg === '' ? null : Number(arg));
  if (rota === 'busca' && arg) return telaBusca(d, arg);
  if (rota === 'duvidas') return telaFaq(d, arg);
  if (rota === 'objecoes') return telaObjecoes(d, arg);
  if (rota === 'catequistas') return telaCatequistas(arg);
  if (rota === 'quadrinhos') return telaQuadrinhos(main, arg, { icone, cabecalho, cabVoltar });
  if (rota === 'sobre') return telaSobre(d);
  return telaInicio(d);
}

// Notas de rodapé: clique no número abre/fecha a nota abaixo do §.
async function alternarNota(bt) {
  const d = await carregar();
  const art = bt.closest('.par');
  const caixa = $('.notas', art);
  const chave = bt.dataset.nota;
  const aberta = !caixa.hidden && caixa.dataset.nota === chave;
  caixa.hidden = aberta;
  caixa.dataset.nota = chave;
  caixa.innerHTML = aberta ? '' : htmlNota(d.porN.get(Number(bt.dataset.n)), chave);
  art.querySelectorAll('.nota-ref').forEach((b) => b.setAttribute('aria-expanded', String(!aberta && b === bt)));
}

// "Perguntar sobre este trecho": leva o § visível para a caixa do chat (sem enviar).
main.addEventListener('click', (ev) => {
  const nota = ev.target.closest('.nota-ref');
  if (nota) { alternarNota(nota); return; }
  if (ev.target.closest('[data-perguntar]') && paragrafoVisivel) {
    try { sessionStorage.setItem('rascunho', `Explique o § ${paragrafoVisivel}`); } catch { /* sem armazenamento */ }
  }
});

// ---------- folhas: parágrafo citado e ajustes ----------
function abrirFolha(el, foco) {
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('aberto'));
  foco?.focus({ preventScroll: true });
}
function fecharFolha(el) {
  if (el.hidden) return;
  el.classList.remove('aberto');
  setTimeout(() => { el.hidden = true; }, 200);
}

const painel = $('#painel');
const ajustes = $('#ajustes');
let painelN = 0;
async function abrirPainel(n) {
  const d = await carregar();
  const p = d.porN.get(n);
  if (!p) return;
  painelN = n;
  const cap = d.capituloDe(n);
  const { rotulo } = nomeParte(cap?.parte, cap?.tituloParte || '');
  $('#painel-titulo').textContent = `§ ${n}`;
  $('#painel-local').textContent = [rotulo, cap?.titulo !== cap?.tituloParte ? cap?.titulo : ''].filter(Boolean).join(' › ');
  $('#painel-corpo').innerHTML = `<div class="texto">${htmlParagrafo(p, { comTitulos: false })}</div>`;
  $('#painel-corpo').scrollTop = 0;
  $('#painel-ler').href = `#/p/${n}`;
  const ant = $('#painel-ant');
  const prox = $('#painel-prox');
  ant.disabled = n <= 1;
  prox.disabled = n >= d.totalParagrafos;
  $('span', ant).textContent = n > 1 ? `§ ${n - 1}` : '';
  $('span', prox).textContent = n < d.totalParagrafos ? `§ ${n + 1}` : '';
  ant.setAttribute('aria-label', `Parágrafo anterior, § ${n - 1}`);
  prox.setAttribute('aria-label', `Próximo parágrafo, § ${n + 1}`);
  if (painel.hidden) abrirFolha(painel, $('#painel-fechar'));
}
$('#painel-ant').addEventListener('click', () => abrirPainel(painelN - 1));
$('#painel-prox').addEventListener('click', () => abrirPainel(painelN + 1));
$('#painel-ler').addEventListener('click', () => fecharFolha(painel));
painel.addEventListener('click', (ev) => {
  const nota = ev.target.closest('.nota-ref');
  if (nota) alternarNota(nota);
});

document.addEventListener('click', (ev) => {
  const c = ev.target.closest('button.cita');
  if (c) { abrirPainel(Number(c.dataset.n)); return; }
  if (ev.target.closest('.bt-aa, .abrir-ajustes')) { abrirFolha(ajustes, $('#ajustes-fechar')); return; }
  if (ev.target.closest('#painel-fechar') || ev.target === painel) fecharFolha(painel);
  if (ev.target.closest('#ajustes-fechar') || ev.target === ajustes) fecharFolha(ajustes);
});
// Aviso curto no rodapé ("Pergunta copiada", "Atualizando…").
function avisoRapido(msg, ms = 2500) {
  let el = $('#aviso-rapido');
  if (!el) {
    el = document.createElement('div');
    el.id = 'aviso-rapido';
    el.className = 'aviso-rapido';
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.textContent = msg;
  el.classList.add('visivel');
  clearTimeout(avisoRapido.t);
  avisoRapido.t = setTimeout(() => el.classList.remove('visivel'), ms);
}

// Compartilhar uma dúvida frequente: menu do celular (WhatsApp etc.) ou cópia do texto com o link.
async function compartilharPergunta(id) {
  let q;
  try { q = (await carregarFaq()).perguntas.find((x) => x.id === id); } catch { return; }
  if (!q) return;
  contarEvento(`duvida/compartilhada/${id}`, q.p);
  const url = `${location.origin}${location.pathname}#/duvidas/q/${encodeURIComponent(id)}`;
  const texto = `${q.p}\n\n${q.r}`;
  if (navigator.share) {
    try { await navigator.share({ title: q.p, text: texto, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(`${texto}\n\n${url}`);
    avisoRapido('Pergunta copiada, com o link');
  } catch { avisoRapido('Não foi possível copiar'); }
}
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-compartilhar]');
  if (b) compartilharPergunta(b.dataset.compartilhar);
  const o = ev.target.closest('[data-compartilhar-obj]');
  if (o) compartilharObjecao(o.dataset.compartilharObj);
});

async function compartilharObjecao(id) {
  let o;
  try { o = (await carregarObjecoes()).objecoes.find((x) => x.id === id); } catch { return; }
  if (!o) return;
  contarEvento(`objecao/compartilhada/${id}`, o.o);
  const url = `${location.origin}${location.pathname}#/objecoes/q/${encodeURIComponent(id)}`;
  const texto = `“${o.o}”\n\n${o.r}\n\n${o.e}`;
  if (navigator.share) {
    try { await navigator.share({ title: o.o, text: texto, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(`${texto}\n\n${url}`);
    avisoRapido('Objeção copiada, com o link');
  } catch { avisoRapido('Não foi possível copiar'); }
}

document.addEventListener('keydown', (ev) => {
  if (ev.key !== 'Escape') return;
  fecharFolha(painel);
  fecharFolha(ajustes);
});

window.addEventListener('hashchange', async () => {
  fecharFolha(painel); fecharFolha(ajustes);
  // Troca de aba por gesto: a tela nova entra pelo lado para onde o dedo foi.
  const entrada = document.body.dataset.entrada;
  delete document.body.dataset.entrada;
  await rotear();
  if (entrada) {
    main.classList.remove('entra-dir', 'entra-esq');
    void main.offsetWidth; // reinicia a animação
    main.classList.add(entrada === 'dir' ? 'entra-dir' : 'entra-esq');
  }
});
iniciarGestos({ rotaAtual: () => document.body.dataset.rota });
rotear();

// ---------- PWA ----------
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // Versão nova do app assumiu (sw.js com outra VERSAO): recarrega uma vez para usar os arquivos novos.
  // Na primeira visita não há controlador anterior, então não recarrega.
  const tinhaVersao = Boolean(navigator.serviceWorker.controller);
  let recarregou = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!tinhaVersao || recarregou) return;
    recarregou = true;
    location.reload();
  });
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
    // Versão nova baixando: avisa (a página recarrega sozinha quando terminar).
    reg.addEventListener('updatefound', () => { if (tinhaVersao) avisoRapido('Atualizando o app para a versão nova…', 10000); });
    // App aberto há muito tempo (instalado): procura versão nova ao voltar para ele.
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => { /* offline indisponível */ });
}
