# Plano da seção "Para catequistas"

São **8 fases (0 a 7)**. Cada fase termina com testes passando, revisão sua e publicação.
Marque `[x]` conforme for concluindo.

| Fase | O quê | Roteiros novos | Situação |
|---|---|---|---|
| 0 | Protótipo: telas e encontro 27 | 1 | ✅ feito |
| 1 | Ajustes da validação, ferramentas de lote e YOUCAT | 0 | ✅ feito (YOUCAT pendente) |
| 2 | Crisma · 2 anos completa | 59 | ✅ feito |
| 3 | Crisma · 1 ano | 11 combinados (o resto reaproveita a fase 2) | ✅ feito |
| 4 | Adultos · 2 anos, 1 ano, 6 meses e intensivo | 89 | ✅ feito |
| 5 | Perseverança · 1, 2 e 3 anos | 90 | ✅ feito |
| 6 | Infantil · 2 a 5 anos | 150 | ✅ feito |
| 7 | Melhorias de uso (busca, progresso da turma, imprimir a trilha) | — | ✅ feito |

A ordem segue o que é mais próximo do que já existe: a Crisma serve de base para Adultos, e Adultos e Crisma servem de base para Perseverança e Infantil, que pedem mais adaptação de linguagem.

---

## Regras que valem para todas as fases

- **Doutrina só do Catecismo.** Todo ponto do "Iluminar" tem § e é conferido no texto do CIC (`web/data/catecismo.json`).
- **YOUCAT só por número**, nunca transcrito (direitos autorais). Número conferido no PDF antes de tirar o "(a conferir)".
- **Sugestão pedagógica** marcada em acolhida, ver, agir, celebrar e analogias. Nada de costume local, direito canônico ou devoção apresentado como ensinamento da Igreja.
- **Perguntas e objeções** são ligadas pelos ids que já existem no app (o teste falha se o id não existir).
- **Revisão de cada lote** igual à das objeções: tirar repetições, frases sem base no CIC e conteúdo pastoral inventado.
- A cada publicação: `npm test`, subir a `VERSAO` em `web/sw.js`, commit em português.

### Como um encontro vira roteiro

Um **tema** tem um roteiro por público (`roteiros.crisma`, `roteiros.adultos`…). A **trilha** só aponta para o tema.
Nas trilhas curtas, quando um encontro junta vários assuntos (ex.: "Batismo, Crisma e Eucaristia" no formato de 6 meses), cria-se um **tema combinado** próprio, com roteiro escrito para aquele encontro.

---

## Fase 0 · Protótipo ✅

- [x] Esboço da estrutura (`ESBOCO-CATEQUISTAS.md`)
- [x] Dados: 4 públicos, 14 trilhas, 60 encontros da Crisma de 2 anos (`web/data/catequese.json`)
- [x] Telas: público → duração → encontros → roteiro (`web/js/catequese.js`, rota `#/catequistas`)
- [x] Roteiro completo do encontro 27, com dúvidas e objeções do app, imprimir e compartilhar
- [x] Testes (`tests/catequese.test.mjs`)
- [x] Validação: você pediu para seguir com todas as fases e validar no site

**Pronto quando:** você aprovar o formato do roteiro.

---

## Fase 1 · Ajustes e ferramentas

- [x] Aplicar os ajustes pedidos na validação (incluindo a altura do botão Imprimir)
- [x] Revisar os 8 encontros de tempos litúrgicos (temas e §)
- [ ] YOUCAT (fica com você, pelo NotebookLM; o PDF é só imagem): conferir no PDF (via NotebookLM) a faixa de números de cada encontro da Crisma de 2 anos; guardar como `youcat` e `youcatConferido: true`
- [x] `scripts/montar-catequese.mjs`: junta `data/catequese/trilhas/*.md` e `data/catequese/lotes/*.md` (formato de texto descrito no topo do script), valida (§ existentes, ids de dúvidas e objeções, tempos dentro da duração), escolhe dúvidas e objeções pelos § quando o lote não indica, avisa quando um ponto parece não bater com o § citado e publica em `web/data/catequese.json`
- [x] Formato do lote documentado no topo de `scripts/montar-catequese.mjs` (os roteiros passam a ser escritos aqui mesmo, conferidos com o texto do CIC)
- [x] Publicar a seção com o encontro 27 (as outras trilhas aparecem como "em preparação")

**Pronto quando:** a seção está no ar e o processo de lotes está testado com 1 lote de exemplo.

---

## Fase 2 · Crisma · 2 anos (59 roteiros)

Lotes de cerca de 10 encontros:

- [x] Lote 1: encontros 1–10 (Revelação, fé, Trindade, criação, Jesus)
- [x] Lote 2: encontros 11–21 (vida de Jesus, Páscoa, Espírito Santo, Igreja, novíssimos)
- [x] Lote 3: encontros 22–30, menos o 27 (liturgia e sacramentos)
- [x] Lote 4: encontros 31–43 (vida em Cristo e mandamentos)
- [x] Lote 5: encontros 44–52 (oração e preparação próxima)
- [x] Lote 6: encontros 53–60 (tempos litúrgicos)
- [ ] Sua revisão no site (publicado lote a lote)

**Pronto quando:** os 60 encontros têm roteiro e a trilha mostra "60 roteiros prontos".

---

## Fase 3 · Crisma · 1 ano (30 encontros)

- [x] Definir a lista dos 30 encontros (`data/catequese/trilhas/crisma-1ano.md`)
- [x] Encontros com um tema só: reaproveitam o roteiro da fase 2 (19)
- [x] Encontros que juntam temas: 11 temas combinados (`lotes/crisma1-01.md`)
- [ ] Sua revisão

---

## Fase 4 · Adultos (cerca de 80 roteiros)

- [x] Roteiros `adultos` para os 60 temas da Crisma de 2 anos (90 min; o Iluminar herda os pontos conferidos da Crisma com `iluminar 30: =crisma`)
- [x] Trilha de 1 ano: mesmos 30 encontros da Crisma de 1 ano, com roteiros adultos
- [x] Trilha de 6 meses (20 encontros): 9 temas combinados novos (`lotes/adultos-04.md`)
- [x] Trilha intensiva (10 encontros de 2 h): 9 temas novos (`lotes/adultos-05.md`)
- [ ] Sua revisão

---

## Fase 5 · Perseverança (cerca de 90 roteiros)

- [x] Trilhas de 1, 2 e 3 anos (`trilhas/perseveranca.md`): 1º ano Jesus e a Bíblia, 2º celebrar e viver, 3º rezar, vocação e missão; a de 3 anos tem os 90 temas e as menores são seleções
- [x] 90 roteiros `perseveranca` com pontos próprios em linguagem simples (30 temas novos `p-*`); `data/catequese/conferidos.txt` guarda os pontos conferidos à mão
- [ ] Sua revisão

---

## Fase 6 · Infantil (cerca de 150 roteiros)

- [x] Trilhas de 2 a 5 anos (`trilhas/infantil.md`): a de 5 anos tem os 142 temas + 8 tempos litúrgicos; as menores são seleções que sempre incluem o núcleo de Confissão e Eucaristia
- [x] 150 roteiros `infantil` de 45 min (5/5/15/5/10), com pontos próprios em linguagem de criança (temas novos `i-*`)
- [x] Núcleo de preparação: consciência, pai misericordioso, como me confessar, Última Ceia, presença real, como comungar, frutos da comunhão
- [ ] Sua revisão

---

## Fase 7 · Melhorias de uso

- [x] Busca dentro dos roteiros (`#/catequistas/busca/<texto>`)
- [x] Marcar encontros já dados com a turma (fica salvo no aparelho)
- [x] Imprimir ou gerar PDF de uma trilha inteira (`#/catequistas/t/<trilha>/tudo`, um roteiro por página)
- [x] "Encontro do tempo litúrgico": sugestão do encontro conforme a data (Advento, Quaresma…)
- [x] Atualizar `CONTEXTO.md` e `spec.md`

---

## Registro

| Data | Fase | O que foi feito | Commit |
|---|---|---|---|
| 2026-12-20 | 0 | Protótipo das telas e encontro 27 | 7a7afd6 |
| 2026-12-20 | 1–2 | Crisma 2 anos (60) e 1 ano (30) | 13ca2aa, 26ba12f |
| 2026-12-20 | 3–4 | Adultos 2 anos, 1 ano, 6 meses, intensivo | c37504f, 89962b4, b38b5bf |
| 2026-12-20 | 5 | Perseverança 1, 2 e 3 anos (90) | a82c0ca |
| 2026-12-20 | 6 | Infantil 2, 3, 4 e 5 anos (150) | 9dd810f … 012ee7d |
| 2026-12-20 | 7 | Busca, encontros dados, imprimir trilha, tempo litúrgico | (este) |
