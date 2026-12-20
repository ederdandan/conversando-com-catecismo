// Seção Catequistas (data/catequese.json): públicos → trilhas (duração) → encontros → roteiro.
// A doutrina vem só do Catecismo; acolhida, dinâmicas, analogias e gestos são sugestões pedagógicas.
// YOUCAT: só a indicação dos números (o texto tem direitos autorais). Sem DOM.
import { esc } from './html.js';
import { htmlCicFaq, htmlPergunta } from './faq.js';
import { htmlObjecao } from './objecoes.js';
import { normalizar } from './busca.js';

let carregando = null;
export function carregarCatequese(url = 'data/catequese.json') {
  carregando ??= fetch(url).then((r) => {
    if (!r.ok) throw new Error(`Falha ao carregar a seção de catequistas (HTTP ${r.status})`);
    return r.json();
  }).then(prepararCatequese).catch((e) => { carregando = null; throw e; });
  return carregando;
}

export function prepararCatequese(d) {
  d.porTema = new Map(d.temas.map((t) => [t.id, t]));
  for (const t of d.trilhas) {
    t.encontros = t.blocos.flatMap((b) => b.encontros);
    t.prontos = t.encontros.filter((e) => roteiroDe(d, t, e)).length;
  }
  return d;
}

export const trilhasDoPublico = (d, publico) => d.trilhas.filter((t) => t.publico === publico);
export const encontroDaTrilha = (t, n) => t.encontros.find((e) => e.n === n) ?? null;
// Roteiro do encontro para o público da trilha (null enquanto não foi escrito).
export const roteiroDe = (d, trilha, enc) => d.porTema.get(enc?.tema)?.roteiros?.[trilha.publico] ?? null;

// ---------- Busca nos roteiros ----------
// Texto pesquisável de um roteiro: título do tema, objetivo, pontos, analogia, pergunta e dinâmicas.
const textoRoteiro = (tema, r) => normalizar([tema.titulo, r.objetivo, r.ver.pergunta, ...(r.iluminar.analogias || []),
  ...r.iluminar.pontos.map((p) => p.t), r.acolhida.texto, r.agir.texto, r.celebrar.texto, tema.biblia.join(' ')].join(' '));

// Resultados: { tema, publico, trilha, enc, titulo } para cada roteiro em que aparecem todas as palavras.
// Cada roteiro aponta para a primeira trilha do seu público que tem o tema; título conta mais na ordem.
export function buscarRoteiros(d, q, max = 60) {
  const palavras = normalizar(q).split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  if (!palavras.length) return [];
  const res = [];
  for (const tema of d.temas) {
    for (const [publico, r] of Object.entries(tema.roteiros)) {
      const txt = textoRoteiro(tema, r);
      if (!palavras.every((w) => txt.includes(w))) continue;
      let trilha = null, enc = null;
      for (const t of d.trilhas) {
        if (t.publico !== publico) continue;
        enc = t.encontros.find((e) => e.tema === tema.id);
        if (enc) { trilha = t; break; }
      }
      if (!trilha) continue;
      const tit = normalizar(tema.titulo);
      res.push({ tema, publico, trilha, enc, nota: palavras.filter((w) => tit.includes(w)).length });
    }
  }
  const ordemPub = new Map(d.publicos.map((p, i) => [p.id, i]));
  return res.sort((a, b) => b.nota - a.nota || ordemPub.get(a.publico) - ordemPub.get(b.publico) || a.tema.titulo.localeCompare(b.tema.titulo, 'pt'))
    .slice(0, max);
}

// ---------- Tempo litúrgico ----------
// Domingo de Páscoa (algoritmo gregoriano anônimo), em hora local.
export function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia);
}
const somaDias = (data, n) => new Date(data.getFullYear(), data.getMonth(), data.getDate() + n);
const TEMPOS = { advento: 'Advento', natal: 'Tempo do Natal', quaresma: 'Quaresma', 'semana-santa': 'Semana Santa',
  pascoa: 'Tempo Pascal', pentecostes: 'Pentecostes', 'maria-ano-liturgico': 'Mês de Maria', 'santos-finados': 'Todos os Santos e Finados' };

// Tema de tempo litúrgico sugerido para a data (ou null no Tempo Comum sem festa próxima).
// Datas aproximadas para fins pedagógicos: Natal até 13/1; Maria em outubro; Santos de 25/10 a 2/11.
export function tempoLiturgico(data = new Date()) {
  const dia = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  const ano = dia.getFullYear();
  const p = pascoa(ano);
  const natal = new Date(ano, 11, 25);
  const advento = somaDias(natal, -(natal.getDay() || 7) - 21);
  const tema = (() => {
    if (dia >= natal || dia <= new Date(ano, 0, 13)) return 'natal';
    if (dia >= advento) return 'advento';
    if (dia >= somaDias(p, -7) && dia < p) return 'semana-santa';
    if (dia >= somaDias(p, -46) && dia < somaDias(p, -7)) return 'quaresma';
    if (dia >= somaDias(p, 42) && dia <= somaDias(p, 49)) return 'pentecostes';
    if (dia >= p && dia < somaDias(p, 42)) return 'pascoa';
    if (dia >= new Date(ano, 9, 25) && dia <= new Date(ano, 10, 2)) return 'santos-finados';
    if (dia.getMonth() === 4 || dia.getMonth() === 9) return 'maria-ano-liturgico';
    return null;
  })();
  return tema ? { tema, nome: TEMPOS[tema] } : null;
}

// ---------- Encontros já dados (guardados no aparelho, por trilha) ----------
export const chaveDados = (trilhaId) => `cq-dados:${trilhaId}`;
export const lerDados = (txt) => new Set(String(txt || '').split(',').map(Number).filter((n) => n > 0));
export const gravarDados = (set) => [...set].sort((a, b) => a - b).join(',');

const icone = (nome) => `<svg class="ic" aria-hidden="true"><use href="#i-${nome}"/></svg>`;
const faixas = (lista = []) => lista.map(([a, b]) => (b > a ? `${a}–${b}` : `${a}`)).join(', ');
const minutos = (m) => (m ? ` <small>${m} min</small>` : '');
const SUGESTAO = '<span class="cq-selo">Sugestão pedagógica</span>';

// Analogias para explicar os pontos (sugestão pedagógica; a doutrina está nos pontos acima).
function htmlAnalogias(lista = []) {
  if (!lista.length) return '';
  if (lista.length === 1) return `<p class="faq-analogia"><strong>Para entender:</strong> ${esc(lista[0])} ${SUGESTAO}</p>`;
  return `<div class="faq-analogia cq-analogias"><strong>Para entender, use uma destas comparações:</strong> ${SUGESTAO}
      <ul>${lista.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></div>`;
}

export function htmlEncontroLinha(trilha, enc, pronto, dado = false) {
  const cic = enc.cic?.length ? `CIC ${faixas(enc.cic)}` : '';
  const conteudo = `<span class="cq-n${dado ? ' cq-dado' : ''}">${enc.n}</span><span class="t"><strong>${esc(enc.titulo)}</strong><small>${cic}${pronto ? '' : `${cic ? ' · ' : ''}roteiro em preparação`}${dado ? `${cic ? ' · ' : ''}<span class="cq-dado-txt">${icone('ok')}já dado</span>` : ''}</small></span>`;
  return pronto
    ? `<a class="linha-acao cq-encontro" href="#/catequistas/t/${esc(trilha.id)}/${enc.n}">${conteudo}${icone('dir')}</a>`
    : `<div class="linha-acao cq-encontro cq-pendente">${conteudo}</div>`;
}

// Roteiro completo. faq e ob são os dados já carregados (podem faltar: offline sem cache).
export function htmlRoteiro(d, trilha, enc, { faq, ob, dado = null, acoes = true } = {}) {
  const tema = d.porTema.get(enc.tema);
  const r = tema.roteiros[trilha.publico];
  const youcat = tema.youcat?.length
    ? `<span>YOUCAT ${faixas(tema.youcat)}${tema.youcatConferido ? '' : ' <em class="cq-conferir">(a conferir)</em>'}</span>`
    : '';
  const perguntas = (tema.faq || []).map((id) => faq?.perguntas.find((q) => q.id === id)).filter(Boolean);
  const objecoes = (tema.objecoes || []).map((id) => ob?.objecoes.find((o) => o.id === id)).filter(Boolean);
  const secao = (num, titulo, min, corpo, sugestao = false) => `<section class="cq-passo">
      <h2><span class="cq-num">${num}</span>${esc(titulo)}${minutos(min)}</h2>${sugestao ? SUGESTAO : ''}${corpo}</section>`;
  const pontos = r.iluminar.pontos.map((p) => `<li><p>${esc(p.t)}</p><div class="fontes-lista">${htmlCicFaq(p.cic)}</div></li>`).join('');
  return `<article class="cq-roteiro">
    <div class="cq-ficha">
      <p class="cq-meta">Encontro ${enc.n} · ${r.duracao} min</p>
      <p class="cq-objetivo"><span class="rotulo">Objetivo</span>${esc(r.objetivo)}</p>
      <div class="cq-fontes">
        <div class="fontes"><span class="rotulo">No Catecismo · toque para ler</span><div class="fontes-lista">${htmlCicFaq(tema.cic)}</div></div>
        <p class="faq-biblia"><strong>Na Bíblia:</strong> ${tema.biblia.map(esc).join(' · ')}${youcat ? ` · ${youcat}` : ''}</p>
      </div>
    </div>
    ${secao(1, 'Acolhida e oração inicial', r.acolhida.min, `<p>${esc(r.acolhida.texto)}</p>`, true)}
    ${secao(2, 'Ver: pergunta de partida', r.ver.min, `<blockquote class="cq-pergunta">${esc(r.ver.pergunta)}</blockquote><p>${esc(r.ver.texto)}</p>`, true)}
    ${secao(3, 'Iluminar: o que a Igreja ensina', r.iluminar.min, `<ul class="cq-pontos">${pontos}</ul>
      ${htmlAnalogias(r.iluminar.analogias)}`)}
    ${perguntas.length ? secao(4, 'Perguntas que costumam aparecer', 0, `<p class="cq-ajuda">Respostas prontas do app, com o Catecismo.</p><div class="faq-lista">${perguntas.map((q) => htmlPergunta(q)).join('')}</div>`) : ''}
    ${objecoes.length ? secao(5, 'Objeções que eles vão ouvir', 0, `<p class="cq-ajuda">O que dizer quando questionarem, “com mansidão e respeito” (1Pd 3,15).</p><div class="faq-lista">${objecoes.map((o) => htmlObjecao(o)).join('')}</div>`) : ''}
    ${secao(6, 'Agir: compromisso da semana', r.agir.min, `<p>${esc(r.agir.texto)}</p>`, true)}
    ${secao(7, 'Celebrar', r.celebrar.min, `<p>${esc(r.celebrar.texto)}</p>`, true)}
    <section class="cq-passo cq-dica"><h2>Dicas para o catequista</h2><ul>${r.dica.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      ${r.material ? `<p><strong>Material:</strong> ${esc(r.material)}</p>` : ''}</section>
    ${acoes ? `<div class="cq-acoes">
      ${dado === null ? '' : `<button type="button" class="bt-sec${dado ? ' ativo' : ''}" data-cq-dado="${esc(trilha.id)}/${enc.n}" aria-pressed="${dado}">${icone('ok')}${dado ? 'Encontro dado' : 'Marcar como dado'}</button>`}
      <a class="bt-sec" href="#/catequistas/t/${esc(trilha.id)}/${enc.n}/infografico">${icone('imagem')}${r.ilustrado ? 'Infográfico ilustrado' : 'Infográfico'}</a>
      <button type="button" class="bt-sec" data-cq-imprimir>${icone('imprimir')}Imprimir</button>
      <button type="button" class="bt-sec bt-compartilhar" data-cq-compartilhar="${esc(trilha.id)}/${enc.n}">${icone('compartilhar')}Compartilhar</button>
    </div>` : ''}
  </article>`;
}
