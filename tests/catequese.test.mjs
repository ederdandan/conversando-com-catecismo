import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { encontroDaTrilha, htmlEncontroLinha, htmlRoteiro, prepararCatequese, roteiroDe, trilhasDoPublico } from '../web/js/catequese.js';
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
