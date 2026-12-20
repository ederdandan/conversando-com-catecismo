# Plano — Infográficos ilustrados e analogias dos roteiros

Acompanha a seção **Para catequistas** (ver `PLANO-CATEQUISTAS.md` e `CONTEXTO.md`).
Atualizado em 20/12/2026.

## Decisão atual
- **Ferramenta principal agora: Gemini, opção "Imagens"** (Nano Banana), na conta Plus dos cadernos (`/u/1/`). O estilo fica parecido com o do NotebookLM.
- **NotebookLM** volta quando o limite liberar (por volta das 21h).
- **ChatGPT: não usar.** O texto saiu correto, mas o visual é diferente demais (cartoon, outra diagramação) e misturaria estilos nas trilhas.

## O que já está pronto

### No app
- **Infográfico simples, gerado pelo app** (`web/js/infografico.js`): existe para todos os 400 roteiros (PNG, impressão e SVG). Fica em `#/catequistas/t/<trilha>/<n>/infografico`.
- **Infográfico ilustrado**: aparece na mesma tela quando existe `web/img/infograficos/<tema>-<público>-<celular|tv>.webp`. O montador liga a imagem ao roteiro pelo nome do arquivo e preenche `r.ilustrado`.
- **Analogias**: `r.iluminar.analogias` é uma lista; as extras ficam em `data/catequese/analogias/<público>.txt`.
  - [x] Infantil: +2 por roteiro (150)
  - [x] Perseverança: +2 por roteiro (90)
  - [ ] Crisma: +2 por roteiro (71) → `data/catequese/analogias/crisma.txt`
  - [ ] Adultos: +2 por roteiro (89) → `data/catequese/analogias/adultos.txt`

### Ilustrados publicados (celular 9:16), v60

| Público | Publicados | Total | Faltam |
|---|---|---|---|
| Infantil | 31 | 150 | 119 |
| Perseverança | 1 | 90 | 89 |
| Crisma | 1 | 71 | 70 |
| Adultos | 1 | 89 | 88 |

- **Para refazer:** `i-samuel` (infantil). O sacerdote Eli saiu vestido de bispo católico. O PNG está em `infograficos/refazer/`.
- **Gerados no NotebookLM e ainda não baixados:** Perseverança 17, Crisma 7, Adultos 4 (cadernos "Infográficos · …").
- **Formato TV/computador (16:9):** nada publicado ainda. Fazer depois do celular, com os prompts `infograficos/prompts/*-tv.txt`.

## Como produzir

Ferramentas locais na pasta `infograficos/`. Ela fica fora do git: o `.gitignore` usa **`/infograficos/`**, com barra. Sem a barra, a regra ignorava também `web/img/infograficos`.

### Gemini (agora)
1. Abrir `gemini.google.com/u/1/image` (opção "Imagens") e escolher a proporção **9:16**.
2. Anexar a imagem de referência: uma aprovada, reduzida, por exemplo `originais/desejo-de-deus-infantil-celular.png`.
3. Colar o prompt de `infograficos/prompt-estilo.txt` (modelo do Abraão), trocando tema, público e CONTEÚDO pelo roteiro. O conteúdo sai de `web/data/catequese.json`: objetivo, pontos com §, analogias, Bíblia e compromisso.
   - Acrescentar ao prompt: **"números de § em letra grande"**, porque no teste saíram pequenos.
4. Baixar em tamanho original e salvar como `infograficos/originais/<tema>-<público>-celular.png`.

### NotebookLM (quando liberar, por volta das 21h)
1. Usar a conta Plus dos cadernos (`authuser=1`), um caderno por público.
2. `node infograficos/js-lote.mjs <público> <trilha> <n>` gera o lote e anota em `infograficos/pedidos.txt`.
3. Colar `infograficos/helpers.js` com o lote no caderno. A fila abre "Infográfico", escolhe **Retrato**, cola o prompt e clica em "Gere agora mesmo".
4. **Limite é por conta**: cerca de 60 gerações, depois trava até perto das 21h. Depois disso, "Gerar mais tarde" só aceita 1 por caderno e o resto se perde, então pare a fila.
5. **Baixar**: o Chrome só baixa com **clique real**. Colar `infograficos/baixar.js`: `__prox()` lê o tema em "Ver comando e fontes" e abre o menu ⋮, e o clique em "Baixar" é feito com o mouse. Os vários downloads já foram liberados no Chrome.
6. **Renomear**: o NotebookLM inventa o título. Conferir o nome do arquivo com o tema e mover para `infograficos/originais/<tema>-<público>-celular.png`.

### Revisão e publicação (vale para os dois)
1. **Revisar** cada imagem contra o roteiro:
   - § de cada ponto
   - Bíblia
   - compromisso
   - rodapé
   - sentido não alterado
   - imagens respeitosas: Deus Pai não aparece como pessoa, sem anacronismos

   As reprovadas vão para `infograficos/refazer/`.
2. **Converter** com PIL: 1080 px de largura, WEBP com qualidade 82 e method 6, em `web/img/infograficos/`.
3. `node scripts/montar-catequese.mjs` → `npm test` → subir `VERSAO` em `web/sw.js` (próxima: **v61**) → commit e push.
4. Conferir com `git ls-files web/img/infograficos` se as imagens entraram no commit.

## Próximos passos (em ordem)
1. [ ] Baixar, renomear, revisar e publicar os 28 já gerados no NotebookLM: Perseverança 17, Crisma 7, Adultos 4.
2. [ ] Gerar no **Gemini** o restante do Infantil (119), em lotes, revisando e publicando a cada ~20.
3. [ ] Às ~21h, voltar ao NotebookLM com cerca de 60 por dia: Crisma, depois Perseverança, depois Adultos.
4. [ ] Refazer `i-samuel` com a regra extra: "Eli é sacerdote do Antigo Testamento, não bispo".
5. [ ] Escrever as analogias extras da Crisma e dos Adultos.
6. [ ] Formato TV/computador (16:9).
7. [ ] Opcional: apagar os cadernos sem uso da outra conta (não Plus).

## Regras que não mudam
- A doutrina vem só do Catecismo, com § conferido. O YOUCAT é citado só pelo número, nunca transcrito.
- Analogias, acolhida, ver, agir e celebrar são marcados como **sugestão pedagógica**.
- Nunca commitar: `data/desktop.ini`, `data/duvidas-catolicos-versao-com-tudo.json`, `data/objecoes-apologetica-catolica.json`, `iconOk_v2.jpg` e PDFs.
