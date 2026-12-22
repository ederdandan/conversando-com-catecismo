import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buscarRoteiros, encontroDaTrilha, gravarDados, htmlEncontroLinha, htmlRoteiro, lerDados, pascoa, prepararCatequese, roteiroDe, tempoLiturgico, trilhasDoPublico } from '../web/js/catequese.js';
import { quebrar, svgInfografico } from '../web/js/infografico.js';
import { preparar as prepararFaq } from '../web/js/faq.js';
import { prepararObjecoes } from '../web/js/objecoes.js';

const ler = (f) => JSON.parse(fs.readFileSync(new URL(`../web/data/${f}`, import.meta.url), 'utf8'));
const cq = prepararCatequese(ler('catequese.json'));
const faq = prepararFaq(ler('faq.json'));
const ob = prepararObjecoes(ler('objecoes.json'));
const existe = new Set(ler('catecismo.json').paragrafos.map((p) => p.n));
const confereCic = (lista, onde) => {
  for (const [a, b] of lista) {
    assert.ok(a <= b, `${onde}: faixa invertida ${a}–${b}`);
    for (let n = a; n <= b; n++) assert.ok(existe.has(n), `${onde}: § ${n}`);
  }
};

test('dados: públicos e trilhas válidos, encontros numerados em sequência', () => {
  const publicos = new Set(cq.publicos.map((p) => p.id));
  const ids = new Set();
  for (const t of cq.trilhas) {
    assert.ok(publicos.has(t.publico), `público inválido em ${t.id}`);
    assert.ok(!ids.has(t.id), `trilha repetida ${t.id}`);
    ids.add(t.id);
    assert.ok(t.previstos > 0, t.id);
    t.encontros.forEach((e, i) => {
      assert.equal(e.n, i + 1, `${t.id}: numeração`);
      assert.ok(e.titulo, `${t.id} #${e.n}`);
      confereCic(e.cic || [], `${t.id} #${e.n}`);
      if (e.tema) assert.ok(cq.porTema.has(e.tema), `${t.id} #${e.n}: tema ${e.tema} não existe`);
    });
    if (t.encontros.length) assert.equal(t.encontros.length, t.previstos, `${t.id}: total de encontros`);
  }
  for (const p of cq.publicos) assert.ok(trilhasDoPublico(cq, p.id).length, `sem trilha: ${p.id}`);
});

test('dados: temas com § existentes, dúvidas e objeções que existem no app e roteiro completo', () => {
  const idsFaq = new Set(faq.perguntas.map((q) => q.id));
  const idsOb = new Set(ob.objecoes.map((o) => o.id));
  for (const t of cq.temas) {
    confereCic(t.cic, t.id);
    for (const id of t.faq || []) assert.ok(idsFaq.has(id), `${t.id}: dúvida ${id}`);
    for (const id of t.objecoes || []) assert.ok(idsOb.has(id), `${t.id}: objeção ${id}`);
    for (const [pub, r] of Object.entries(t.roteiros)) {
      assert.ok(cq.publicos.some((p) => p.id === pub), `${t.id}: público ${pub}`);
      assert.ok(r.objetivo && r.duracao && r.acolhida.texto && r.ver.pergunta && r.agir.texto && r.celebrar.texto && r.dica.length, `${t.id}/${pub}`);
      assert.ok(r.iluminar.pontos.length, `${t.id}/${pub}: iluminar`);
      for (const p of r.iluminar.pontos) {
        assert.ok(p.cic.length, `${t.id}/${pub}: ponto sem §`);
        confereCic(p.cic, `${t.id}/${pub}`);
      }
      const soma = ['acolhida', 'ver', 'iluminar', 'agir', 'celebrar'].reduce((s, k) => s + (r[k].min || 0), 0);
      assert.ok(soma <= r.duracao, `${t.id}/${pub}: os tempos somam ${soma} min (encontro de ${r.duracao})`);
    }
  }
});

test('trilha piloto: Crisma de 2 anos com o encontro 27 pronto e contagem de roteiros', () => {
  const t = cq.trilhas.find((x) => x.id === 'crisma-2anos');
  assert.equal(t.encontros.length, 60);
  assert.ok(roteiroDe(cq, t, encontroDaTrilha(t, 27)));
  assert.equal(t.prontos, t.encontros.filter((e) => roteiroDe(cq, t, e)).length);
  assert.ok(t.prontos >= 1);
});

test('html: linha do encontro e roteiro com passos, § clicáveis, dúvidas e objeções', () => {
  const t = cq.trilhas.find((x) => x.id === 'crisma-2anos');
  const e27 = encontroDaTrilha(t, 27);
  assert.match(htmlEncontroLinha(t, e27, true), /href="#\/catequistas\/t\/crisma-2anos\/27"/);
  assert.match(htmlEncontroLinha(t, encontroDaTrilha(t, 1), false), /roteiro em preparação/);
  assert.match(htmlRoteiro(cq, t, e27), /i-imprimir/);
  const h = htmlRoteiro(cq, t, e27, { faq, ob });
  for (const s of ['Acolhida', 'Ver: pergunta de partida', 'Iluminar', 'Perguntas que costumam aparecer', 'Objeções que eles vão ouvir', 'Agir', 'Celebrar', 'Dicas para o catequista']) assert.ok(h.includes(s), s);
  assert.match(h, /class="cita fonte" data-n="1303"/);
  assert.match(h, /id="P2-S2-Q097"/);
  assert.match(h, /id="O-4-025"/);
  assert.match(h, /Sugestão pedagógica/);
  assert.match(h, /YOUCAT 203–207/);
  assert.match(h, /a conferir/);
  // Sem dúvidas/objeções carregadas (offline): o roteiro sai sem essas seções, sem erro.
  assert.doesNotMatch(htmlRoteiro(cq, t, e27), /Perguntas que costumam aparecer/);
});

test('busca nos roteiros: acha por palavra sem acento e aponta para um encontro da trilha', () => {
  const r = buscarRoteiros(cq, 'zaqueu');
  assert.ok(r.length >= 1);
  for (const x of r) {
    assert.equal(x.enc.tema, x.tema.id);
    assert.equal(x.trilha.publico, x.publico);
  }
  assert.ok(buscarRoteiros(cq, 'PERDÃO').length > 5);
  assert.equal(buscarRoteiros(cq, 'xyzinexistente').length, 0);
  assert.equal(buscarRoteiros(cq, ' ').length, 0);
});

test('tempo litúrgico: Páscoa e tempos pelas datas', () => {
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  assert.equal(iso(pascoa(2025)), '2025-04-20');
  assert.equal(iso(pascoa(2026)), '2026-04-05');
  assert.equal(iso(pascoa(2027)), '2027-03-28');
  const t = (a, m, d) => tempoLiturgico(new Date(a, m - 1, d))?.tema ?? null;
  assert.equal(t(2026, 12, 20), 'advento');
  assert.equal(t(2026, 11, 29), 'advento');
  assert.equal(t(2026, 11, 28), null);
  assert.equal(t(2026, 12, 25), 'natal');
  assert.equal(t(2027, 1, 5), 'natal');
  assert.equal(t(2026, 2, 18), 'quaresma');
  assert.equal(t(2026, 3, 29), 'semana-santa');
  assert.equal(t(2026, 4, 5), 'pascoa');
  assert.equal(t(2026, 5, 20), 'pentecostes');
  assert.equal(t(2026, 5, 24), 'pentecostes');
  assert.equal(t(2026, 5, 30), 'maria-ano-liturgico');
  assert.equal(t(2026, 11, 1), 'santos-finados');
  assert.equal(t(2026, 7, 15), null);
  // As trilhas de 60 encontros ou mais têm os encontros de tempos litúrgicos (as curtas não têm espaço).
  for (const tr of cq.trilhas.filter((x) => x.encontros.length >= 60)) for (const tema of ['advento', 'natal', 'quaresma', 'pascoa', 'pentecostes']) {
    assert.ok(tr.encontros.some((e) => e.tema === tema), `${tr.id}: ${tema}`);
  }
});

test('encontros dados: guardar, ler e mostrar', () => {
  assert.deepEqual([...lerDados('3,1,x,,2')], [3, 1, 2]);
  assert.equal(gravarDados(new Set([5, 2, 9])), '2,5,9');
  assert.equal(lerDados(null).size, 0);
  const t = cq.trilhas.find((x) => x.id === 'crisma-2anos');
  const e = encontroDaTrilha(t, 27);
  assert.match(htmlEncontroLinha(t, e, true, true), /cq-dado/);
  assert.doesNotMatch(htmlEncontroLinha(t, e, true, false), /cq-dado/);
  assert.match(htmlRoteiro(cq, t, e, { dado: false }), /data-cq-dado="crisma-2anos\/27"[^>]*>.*Marcar como dado/);
  assert.match(htmlRoteiro(cq, t, e, { dado: true }), /Encontro dado/);
  assert.doesNotMatch(htmlRoteiro(cq, t, e), /data-cq-dado/);
  assert.doesNotMatch(htmlRoteiro(cq, t, e, { acoes: false }), /cq-acoes/);
});

test('bíblia: cada referência traz livro e capítulo (a vírgula não separa itens)', () => {
  for (const t of cq.temas) for (const b of t.biblia) assert.match(b, /^[1-3]?\s?[A-ZÁ-Úa-zá-ú]/, `${t.id}: "${b}"`);
});

test('analogias: todo roteiro tem ao menos uma, em lista', () => {
  for (const t of cq.temas) for (const [p, r] of Object.entries(t.roteiros)) {
    assert.ok(Array.isArray(r.iluminar.analogias) && r.iluminar.analogias.length, `${t.id}/${p}`);
  }
  const t = cq.trilhas.find((x) => x.id === 'infantil-2anos');
  const html = htmlRoteiro(cq, t, t.encontros[0], {});
  assert.match(html, /Para entender/);
  assert.match(html, /\/infografico"/);
});

test('infográfico: quebra respeita a largura e todo roteiro gera SVG válido', () => {
  const linhas = quebrar('palavra '.repeat(40), 300, 30);
  assert.ok(linhas.length > 1 && linhas.every((l) => l.length <= Math.floor(300 / (30 * 0.53))));
  for (const t of cq.trilhas) for (const e of t.encontros) {
    if (!roteiroDe(cq, t, e)) continue;
    const svg = svgInfografico(cq, t, e);
    assert.ok(svg.startsWith('<svg') && !/NaN|undefined/.test(svg), `${t.id}/${e.n}`);
    assert.ok(svg.includes('Catecismo §'), `${t.id}/${e.n}: sem §`);
  }
});

test('infográficos ilustrados: cada imagem declarada existe e o roteiro mostra o botão', () => {
  // No CI, a existência é conferida na lista de arquivos do repo de mídia
  // (midia-arquivos.json, baixada pelo workflow); local, no clone irmão.
  const listaUrl = new URL('../midia-arquivos.json', import.meta.url);
  const naMidia = fs.existsSync(listaUrl)
    ? new Set(JSON.parse(fs.readFileSync(listaUrl, 'utf8')).tree.map((e) => e.path))
    : null;
  let n = 0;
  for (const t of cq.temas) for (const r of Object.values(t.roteiros)) for (const src of Object.values(r.ilustrado || {})) {
    const arquivo = src.replace(/^img\//, '');
    assert.ok(naMidia ? naMidia.has(arquivo)
      : fs.existsSync(new URL(`../../conversando-com-catecismo-midia/${arquivo}`, import.meta.url)), src);
    n++;
  }
  assert.ok(n >= 5);
  const tr = cq.trilhas.find((x) => x.id === 'infantil-2anos');
  assert.match(htmlRoteiro(cq, tr, tr.encontros.find((e) => e.tema === 'eucaristia'), {}), /Infográfico ilustrado/);
});
