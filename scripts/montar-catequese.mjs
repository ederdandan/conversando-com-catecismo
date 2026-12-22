// Monta web/data/catequese.json a partir das fontes em data/catequese/:
//   publicos.json            públicos (infantil, perseverança, crisma, adultos)
//   trilhas/*.md             trilhas e a lista de encontros (cada encontro aponta para um tema)
//   lotes/*.md               temas e roteiros (um tema pode receber roteiros de vários públicos em lotes diferentes)
// Valida: § existentes, ids de dúvidas e objeções, tempos dentro da duração, roteiro para cada encontro.
// Avisa (sem barrar) quando o texto de um ponto do "Iluminar" parece não bater com os § citados.
// Uso: node scripts/montar-catequese.mjs [--avisos] [--so=lote-ou-trilha]
//
// Formato de lote (texto simples, uma chave por linha):
//   # tema: confirmacao-efeitos
//   titulo: Confirmação: o que muda em mim
//   cic: 1285, 1302-1305
//   biblia: At 8,14-17; Rm 8,15
//   youcat: 203-207            (opcional; "youcat-conferido: sim" quando conferido no PDF)
//   faq: P2-S2-Q097, ...       (opcional; sem isso, escolhe pelas dúvidas que citam os mesmos §)
//   objecoes: O-4-025, ...     (opcional; idem)
//   ## crisma 60               (público e duração em minutos)
//   objetivo: ...
//   acolhida 5: ...
//   ver 10: pergunta de partida || orientação ao catequista
//   iluminar 20:              (ou "iluminar 30: =crisma" para herdar os pontos do roteiro da Crisma do mesmo tema)
//   - ponto doutrinal [1303, 1831]
//   analogia: ...   (pode repetir: cada linha é uma analogia)
//   agir 5: ...
//   celebrar 10: ...
//   dica: ...                  (pode repetir)
//   material: ...
// Um "# tema: id" sem titulo acrescenta roteiros a um tema já definido em outro lote.
//
// Formato de trilha:
//   # trilha: crisma-2anos | crisma | 2 anos
//   ## 1º ano · Eu creio
//   - tema-id | título do encontro (opcional) | cic (opcional)
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const FONTE = path.join(RAIZ, 'data', 'catequese');
const ler = (f) => JSON.parse(fs.readFileSync(path.join(RAIZ, f), 'utf8'));
const args = process.argv.slice(2);
const mostrarAvisos = args.includes('--avisos');
const so = args.find((a) => a.startsWith('--so='))?.slice(5);

const erros = [];
const avisos = [];
const erro = (m) => erros.push(m);
const aviso = (onde, m) => { if (!so || onde.includes(so)) avisos.push(`${onde}: ${m}`); };

// ---------- textos de apoio ----------
const cat = ler('web/data/catecismo.json');
const textoPar = new Map(cat.paragrafos.map((p) => [p.n, p.texto]));
const faq = ler('web/data/faq.json').perguntas;
const objecoes = ler('web/data/objecoes.json').objecoes;
const idsFaq = new Set(faq.map((q) => q.id));
const idsOb = new Set(objecoes.map((o) => o.id));

export function faixasDe(txt, onde) {
  return String(txt).split(/[,;]/).map((s) => s.trim()).filter(Boolean).map((s) => {
    const m = s.match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
    if (!m) { erro(`${onde}: faixa de § inválida "${s}"`); return [0, 0]; }
    return [Number(m[1]), Number(m[2] ?? m[1])];
  });
}
const lista = (txt) => String(txt).split(/[,;]/).map((s) => s.trim()).filter(Boolean);

// ---------- leitura dos lotes ----------
function lerLote(arquivo, temas) {
  const nome = path.basename(arquivo);
  const linhas = fs.readFileSync(arquivo, 'utf8').split(/\r?\n/);
  let tema = null;
  let r = null; // roteiro em construção
  let onde = nome;
  linhas.forEach((bruta, i) => {
    const l = bruta.trim();
    const aqui = `${nome}:${i + 1}`;
    if (!l || l.startsWith('//')) return;
    let m;
    if ((m = l.match(/^#\s*tema:\s*([a-z0-9-]+)$/))) {
      tema = temas.get(m[1]) ?? { id: m[1], roteiros: {} };
      temas.set(m[1], tema);
      r = null;
      onde = `${nome} ${m[1]}`;
      return;
    }
    if (!tema) { erro(`${aqui}: linha fora de um tema`); return; }
    if ((m = l.match(/^##\s*(infantil|perseveranca|crisma|adultos)\s+(\d+)$/))) {
      if (tema.roteiros[m[1]]) erro(`${aqui}: roteiro ${tema.id}/${m[1]} repetido`);
      r = { duracao: Number(m[2]), dica: [] };
      tema.roteiros[m[1]] = r;
      onde = `${nome} ${tema.id}/${m[1]}`;
      return;
    }
    if (l.startsWith('- ')) {
      if (!r?.iluminar) { erro(`${aqui}: ponto fora do "iluminar"`); return; }
      const p = l.slice(2).match(/^(.*\S)\s*\[([\d\s,;–-]+)\]$/);
      if (!p) { erro(`${aqui}: ponto sem § entre colchetes`); return; }
      r.iluminar.pontos.push({ t: p[1], cic: faixasDe(p[2], aqui) });
      return;
    }
    m = l.match(/^([a-z-]+)(?:\s+(\d+))?:\s*(.*)$/);
    if (!m) { erro(`${aqui}: linha não reconhecida`); return; }
    const [, chave, min, valor] = m;
    if (!r) {
      if (chave === 'titulo') tema.titulo = valor;
      else if (chave === 'cic') tema.cic = faixasDe(valor, aqui);
      else if (chave === 'biblia') tema.biblia = valor.split(/;\s*/).map((s) => s.trim()).filter(Boolean); // a vírgula separa capítulo e versículo
      else if (chave === 'youcat') tema.youcat = faixasDe(valor, aqui);
      else if (chave === 'youcat-conferido') tema.youcatConferido = /^sim$/i.test(valor);
      else if (chave === 'faq') tema.faq = lista(valor);
      else if (chave === 'objecoes') tema.objecoes = lista(valor);
      else erro(`${aqui}: chave "${chave}" no tema`);
      return;
    }
    const passo = { min: Number(min) || 0 };
    if (chave === 'objetivo' || chave === 'analogia' || chave === 'material') {
      if (chave === 'analogia') { if (!r.iluminar) erro(`${aqui}: analogia antes do iluminar`); else (r.iluminar.analogias ??= []).push(valor); } else r[chave] = valor;
    } else if (chave === 'dica') r.dica.push(valor);
    else if (chave === 'ver') {
      const [pergunta, texto = ''] = valor.split(/\s*\|\|\s*/);
      r.ver = { ...passo, pergunta, texto };
    } else if (chave === 'iluminar') {
      // "iluminar 30: =crisma" (ou "=outro-tema/crisma") herda os pontos já conferidos; "- ..." abaixo acrescenta outros.
      const h = valor.match(/^=\s*(?:([a-z0-9-]+)\/)?(infantil|perseveranca|crisma|adultos)$/);
      if (valor && !h) erro(`${aqui}: use "iluminar N:" ou "iluminar N: =publico"`);
      r.iluminar = { ...passo, pontos: [], ...(h ? { herda: { tema: h[1] || tema.id, publico: h[2], onde: aqui } } : {}) };
    }
    else if (['acolhida', 'agir', 'celebrar'].includes(chave)) r[chave] = { ...passo, texto: valor };
    else erro(`${aqui}: chave "${chave}" no roteiro`);
  });
  void onde;
}

// ---------- leitura das trilhas ----------
function lerTrilhas(arquivo) {
  const nome = path.basename(arquivo);
  const trilhas = [];
  let t = null;
  let bloco = null;
  fs.readFileSync(arquivo, 'utf8').split(/\r?\n/).forEach((bruta, i) => {
    const l = bruta.trim();
    const aqui = `${nome}:${i + 1}`;
    if (!l || l.startsWith('//')) return;
    let m;
    if ((m = l.match(/^#\s*trilha:\s*(.+)$/))) {
      const [id, publico, titulo, previstos] = m[1].split('|').map((s) => s.trim());
      t = { id, publico, titulo, previstos: Number(previstos) || 0, blocos: [] };
      trilhas.push(t);
      bloco = null;
    } else if ((m = l.match(/^##\s*(.+)$/))) {
      if (!t) return erro(`${aqui}: bloco fora de trilha`);
      bloco = { titulo: m[1], encontros: [] };
      t.blocos.push(bloco);
    } else if (l.startsWith('- ')) {
      if (!bloco) return erro(`${aqui}: encontro fora de bloco`);
      const [tema, titulo, cic] = l.slice(2).split('|').map((s) => s.trim());
      const e = { tema };
      if (titulo) e.titulo = titulo;
      if (cic) e.cic = faixasDe(cic, aqui);
      bloco.encontros.push(e);
    } else erro(`${aqui}: linha não reconhecida`);
  });
  return trilhas;
}

// ---------- conferência do texto do ponto com os § citados ----------
const PARADAS = new Set('porque quando sobre entre seus suas nosso nossa nossos nossas outro outra outros outras muito muitos todos todas mesmo mesma desde ainda assim cada pelas pelos aquele aquela aqueles aquelas sempre também apenas através somos sendo seria serão podem pode deve devem fazer feito dizer coisa coisas quem onde como qual quais isso esse essa este esta estes estas esses essas ele ela eles elas tudo nada vida deus'.split(' '));
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const raizes = (s) => new Set((norm(s).match(/[a-z]{5,}/g) || []).filter((w) => !PARADAS.has(w)).map((w) => w.slice(0, 5)));
// Pontos já conferidos à mão contra o texto do CIC (paráfrases simples que o critério automático não reconhece).
const CONFERIDOS = fs.existsSync(path.join(FONTE, 'conferidos.txt'))
  ? fs.readFileSync(path.join(FONTE, 'conferidos.txt'), 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('//'))
  : [];
function conferePonto(p, onde) {
  if (CONFERIDOS.some((c) => p.t.startsWith(c))) return;
  const doPonto = raizes(p.t);
  if (doPonto.size < 4) return;
  const texto = p.cic.flatMap(([a, b]) => Array.from({ length: Math.min(b - a + 1, 40) }, (_, k) => textoPar.get(a + k) || '')).join(' ');
  const doCic = raizes(texto);
  const achou = [...doPonto].filter((w) => doCic.has(w)).length;
  const taxa = achou / doPonto.size;
  if (process.env.TAXAS) console.log(Math.round(taxa*100), onde, p.t.slice(0,50)); if (taxa < 0.4) aviso(onde, `ponto com pouca relação aparente com § ${p.cic.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(', ')} (${Math.round(taxa * 100)}%): "${p.t.slice(0, 90)}…"`);
}

// ---------- dúvidas e objeções escolhidas pelos § ----------
// Candidatas: as que citam só § do tema. Preferência: as que citam os § usados nos pontos do "Iluminar".
// Uma por § inicial, para variar os assuntos.
function escolherPorCic(itens, faixas, foco, quantos = 5) {
  const dentro = (fx) => (n) => fx.some(([a, b]) => n >= a && n <= b);
  const noTema = dentro(faixas);
  const noFoco = dentro(foco);
  const nums = (it) => (it.cic || []).flatMap((c) => {
    if (Array.isArray(c)) { const [a, b] = c; return Array.from({ length: b - a + 1 }, (_, k) => a + k); }
    const m = String(c).match(/^(\d+)(?:-(\d+))?$/); if (!m) return [];
    const a = Number(m[1]); const b = Number(m[2] ?? m[1]); return Array.from({ length: b - a + 1 }, (_, k) => a + k);
  });
  const cand = itens.map((it) => {
    const ns = nums(it);
    const d = ns.filter(noTema).length;
    return { it, d, todo: ns.length > 0 && d === ns.length, foco: ns.filter(noFoco).length, primeiro: Math.min(...ns) };
  }).filter((x) => x.d > 0)
    .sort((a, b) => (b.todo - a.todo) || (b.foco > 0) - (a.foco > 0) || b.d - a.d || a.primeiro - b.primeiro);
  const pegos = [];
  const vistos = new Set();
  for (const x of cand) { if (pegos.length >= quantos) break; if (vistos.has(x.primeiro)) continue; vistos.add(x.primeiro); pegos.push(x); }
  for (const x of cand) { if (pegos.length >= quantos) break; if (!pegos.includes(x)) pegos.push(x); }
  return pegos.sort((a, b) => a.primeiro - b.primeiro).map((x) => x.it.id);
}

// ---------- montagem ----------
const publicos = JSON.parse(fs.readFileSync(path.join(FONTE, 'publicos.json'), 'utf8'));
const temas = new Map();
const arquivosLote = fs.readdirSync(path.join(FONTE, 'lotes')).filter((f) => f.endsWith('.md')).sort();
for (const f of arquivosLote) lerLote(path.join(FONTE, 'lotes', f), temas);
const trilhas = fs.readdirSync(path.join(FONTE, 'trilhas')).filter((f) => f.endsWith('.md')).sort()
  .flatMap((f) => lerTrilhas(path.join(FONTE, 'trilhas', f)));
const ordem = publicos.ordemTrilhas || [];
trilhas.sort((a, b) => ordem.indexOf(a.id) - ordem.indexOf(b.id));

// Herança de pontos do "Iluminar" entre públicos (a doutrina é a mesma; muda a linguagem do resto).
for (const t of temas.values()) for (const r of Object.values(t.roteiros)) {
  const h = r.iluminar?.herda;
  if (!h) continue;
  const base = temas.get(h.tema)?.roteiros[h.publico]?.iluminar;
  if (!base || base.herda) { erro(`${h.onde}: não há roteiro ${h.tema}/${h.publico} (sem herança) para herdar`); continue; }
  r.iluminar.pontos = [...base.pontos, ...r.iluminar.pontos];
  r.iluminar.analogias ??= base.analogias && [...base.analogias];
  delete r.iluminar.herda;
}

// Analogias extras (data/catequese/analogias/<público>.txt, linhas "tema | analogia"): vão depois das do roteiro.
const dirAnalogias = path.join(FONTE, 'analogias');
if (fs.existsSync(dirAnalogias)) for (const f of fs.readdirSync(dirAnalogias).filter((x) => x.endsWith('.txt'))) {
  const publico = f.replace(/\.txt$/, '');
  fs.readFileSync(path.join(dirAnalogias, f), 'utf8').split(/\r?\n/).forEach((l, i) => {
    if (!l.trim() || l.startsWith('//')) return;
    const m = l.match(/^([a-z0-9-]+)\s*\|\s*(.+\S)\s*$/);
    const onde = `analogias/${f}:${i + 1}`;
    if (!m) { erro(`${onde}: use "tema | analogia"`); return; }
    const r = temas.get(m[1])?.roteiros[publico];
    if (!r) { erro(`${onde}: não há roteiro ${m[1]}/${publico}`); return; }
    const lista = (r.iluminar.analogias ??= []);
    if (lista.includes(m[2])) erro(`${onde}: analogia repetida`); else lista.push(m[2]);
  });
}

// Infográficos ilustrados (gerados fora e revisados): moram no repositório de mídia irmão
// (conversando-com-catecismo-midia/infograficos/<tema>-<público>-<celular|tv>.webp), fora do
// repositório do site para a publicação continuar rápida. Sem o clone irmão, usa a pasta antiga.
const dirMidia = path.join(RAIZ, '..', 'conversando-com-catecismo-midia', 'infograficos');
const dirInfo = fs.existsSync(dirMidia) ? dirMidia : path.join(RAIZ, 'web', 'img', 'infograficos');
if (fs.existsSync(dirInfo)) for (const f of fs.readdirSync(dirInfo)) {
  const m = f.match(/^([a-z0-9-]+)-(infantil|perseveranca|crisma|adultos)-(celular|tv)\.webp$/);
  if (!m) { erro(`img/infograficos/${f}: use <tema>-<público>-<celular|tv>.webp`); continue; }
  const r = temas.get(m[1])?.roteiros[m[2]];
  if (!r) { erro(`img/infograficos/${f}: não há roteiro ${m[1]}/${m[2]}`); continue; }
  (r.ilustrado ??= {})[m[3]] = `img/infograficos/${f}`;
}

const PASSOS = ['acolhida', 'ver', 'iluminar', 'agir', 'celebrar'];
const confereFaixas = (fx, onde) => {
  for (const [a, b] of fx) {
    if (a > b) erro(`${onde}: faixa invertida ${a}-${b}`);
    for (let n = a; n <= b; n++) if (!textoPar.has(n)) { erro(`${onde}: § ${n} não existe`); break; }
  }
};
for (const t of temas.values()) {
  if (!t.titulo) { erro(`tema ${t.id}: sem título (só recebeu roteiros)`); continue; }
  if (!t.cic?.length) erro(`tema ${t.id}: sem cic`);
  else confereFaixas(t.cic, t.id);
  t.biblia ??= [];
  for (const id of t.faq || []) if (!idsFaq.has(id)) erro(`${t.id}: dúvida ${id} não existe`);
  for (const id of t.objecoes || []) if (!idsOb.has(id)) erro(`${t.id}: objeção ${id} não existe`);
  const foco = Object.values(t.roteiros).flatMap((r) => r.iluminar?.pontos.flatMap((p) => p.cic) || []);
  if (!t.faq && t.cic) t.faq = escolherPorCic(faq, t.cic, foco.length ? foco : t.cic);
  if (!t.objecoes && t.cic) t.objecoes = escolherPorCic(objecoes, t.cic, foco.length ? foco : t.cic);
  for (const [pub, r] of Object.entries(t.roteiros)) {
    const onde = `${t.id}/${pub}`;
    for (const k of ['objetivo', ...PASSOS]) if (!r[k]) erro(`${onde}: falta ${k}`);
    if (!r.dica.length) erro(`${onde}: falta dica`);
    if (r.ver && !r.ver.texto) erro(`${onde}: "ver" sem orientação (use pergunta || texto)`);
    if (r.iluminar && !r.iluminar.pontos.length) erro(`${onde}: iluminar sem pontos`);
    for (const p of r.iluminar?.pontos || []) { confereFaixas(p.cic, onde); conferePonto(p, onde); }
    const soma = PASSOS.reduce((s, k) => s + (r[k]?.min || 0), 0);
    if (soma > r.duracao) erro(`${onde}: tempos somam ${soma} min (encontro de ${r.duracao})`);
    if (soma < r.duracao - 20) aviso(onde, `tempos somam ${soma} de ${r.duracao} min`);
  }
}
for (const t of trilhas) {
  if (!publicos.publicos.some((p) => p.id === t.publico)) erro(`trilha ${t.id}: público ${t.publico}`);
  let n = 0;
  let prontos = 0;
  for (const b of t.blocos) for (const e of b.encontros) {
    e.n = ++n;
    const tema = temas.get(e.tema);
    if (!tema) {
      // Ainda sem roteiro escrito: o encontro aparece como "em preparação" (precisa de título e §).
      if (!e.titulo || !e.cic) erro(`${t.id} #${n}: tema ${e.tema} não existe e o encontro não tem título e §`);
      aviso(t.id, `#${n} ${e.tema}: em preparação`);
      delete e.tema;
      continue;
    }
    e.titulo ??= tema.titulo;
    e.cic ??= tema.cic;
    confereFaixas(e.cic || [], `${t.id} #${n}`);
    if (tema.roteiros[t.publico]) prontos++;
  }
  if (n && t.previstos && n !== t.previstos) erro(`${t.id}: ${n} encontros, previstos ${t.previstos}`);
  if (!t.previstos) t.previstos = n;
  console.log(`${t.id.padEnd(20)} ${String(n).padStart(3)} encontros · ${String(prontos).padStart(3)} roteiros`);
}
// Temas que nenhuma trilha usa entram mesmo assim (ficam prontos para trilhas futuras), com aviso.
const usados = new Set(trilhas.flatMap((t) => t.blocos.flatMap((b) => b.encontros.map((e) => e.tema))));
for (const id of temas.keys()) if (!usados.has(id)) aviso(id, 'tema sem encontro em nenhuma trilha');

if (mostrarAvisos || so) for (const a of avisos) console.log(`aviso · ${a}`);
else if (avisos.length) console.log(`${avisos.length} avisos (veja com --avisos)`);
if (erros.length) {
  for (const e of erros) console.error(`ERRO · ${e}`);
  process.exit(1);
}

const saida = {
  versao: 2,
  publicos: publicos.publicos,
  trilhas,
  temas: [...temas.values()].map(({ id, titulo, cic, youcat, youcatConferido, biblia, faq: f, objecoes: o, roteiros }) => ({
    id, titulo, cic, ...(youcat ? { youcat, youcatConferido: !!youcatConferido } : {}), biblia, faq: f, objecoes: o, roteiros,
  })),
};
fs.writeFileSync(path.join(RAIZ, 'web', 'data', 'catequese.json'), JSON.stringify(saida));
console.log(`OK · ${temas.size} temas · ${[...temas.values()].reduce((s, t) => s + Object.keys(t.roteiros).length, 0)} roteiros → web/data/catequese.json`);
