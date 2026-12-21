# Plano — Infográficos ilustrados e analogias dos roteiros

Acompanha a seção **Para catequistas** (ver `PLANO-CATEQUISTAS.md` e `CONTEXTO.md`).
Atualizado em 20/12/2026 (v87).

## Decisão atual
- **Gemini, opção "Imagens"** (Nano Banana), na conta Plus dos cadernos (`/u/1/`): **gera 10 infográficos numa só chamada** (teste de 20/12: 10 de 10, 9 aprovados). Antes de abrir o Gemini, avisar o usuário para trocar de conta.
- **Muse.ai** (aba do usuário): também gera o lote de 10, com qualidade igual à do Gemini. Entrega 4 imagens por resposta, então é preciso pedir "continue" duas vezes (cerca de 3,5 min por lote). Usado nos lotes 7–11 do Infantil, em toda a Perseverança e em toda a Crisma, na mesma conversa (estilo aquarela, referência `ref-perseveranca.jpg`). Regra 7 do prompt: Jesus aparece uma só vez por cena e ninguém se parece com ele.
- **NotebookLM**: cerca de 60 por dia, libera por volta das 21h.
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

### Ilustrados publicados (celular 9:16), v87

| Público | Publicados | Total | Faltam |
|---|---|---|---|
| Infantil | 150 | 150 | 0 |
| Perseverança | 90 | 90 | 0 |
| Crisma | 71 | 71 | 0 |
| Adultos | 89 | 89 | 0 |

- **Para refazer no fim** (aprovados com ressalva):
  - Infantil: i-samuel, i-lazaro, i-ceu, i-paralitico, i-jesus-criancas, i-comungar-bem.
  - Perseverança: p-milagres (antigo), maria-mae-de-deus, hierarquia-leigos, pecado-original (§ na comparação).
  - Crisma: ler-a-biblia (ícone "7" no compromisso), pecado-original (§ 386-387 repetido), perdao-pecados (título com serifa), mandamentos-7-10 e c-criacao-pecado (§ no compromisso).
  - Adultos: revelacao (§ 67 no compromisso), escritura-tradicao (§ entre parênteses), pai-nosso-invocacao (aspa sobrando no título), ai-mandamentos (Jesus segurando as tábuas, numerais repetidos).
- **Formato TV/computador (16:9):** nada publicado ainda. Fazer depois do celular, com os prompts `infograficos/prompts/*-tv.txt`.

## Como produzir

Ferramentas locais na pasta `infograficos/`. Ela fica fora do git: o `.gitignore` usa **`/infograficos/`**, com barra. Sem a barra, a regra ignorava também `web/img/infograficos`.

### Gemini (lote de 10)
1. `node infograficos/gemini-lote.mjs <público> <tema1> … <tema10> > infograficos/gemini-lote.txt` monta um prompt único (estilo, regras e o conteúdo de cada roteiro, com "§ em letra grande").
2. Abrir `gemini.google.com/u/1/image`, anexar a referência reduzida (`originais/desejo-de-deus-infantil-celular.png`, 720 px), colar o prompt e escolher a proporção **9:16** e o formato **Imagem**.
3. Saem 10 imagens de 756×1344 na tela. Em "⋯ → Baixar" vem o tamanho original (1512×2688 JPEG).
4. **Baixar uma de cada vez, com uns 20 s entre elas.** Cliques seguidos se perdem enquanto o Gemini prepara o download, e todos os arquivos saem com o mesmo nome (`Gemini_Generated_Image_….jpeg`, `(1)`, `(2)`…). Por isso, conferir o título de cada um antes de renomear para `originais/<tema>-<público>-celular.jpg`.

### Muse.ai (lote de 10)
1. Montar o prompt com `gemini-lote.mjs` e trocar `(1080x1920)` por `(1512x2688)`. Colar no Muse (Ctrl+V) e enviar. **Não digitar quebra de linha**: o Enter envia a mensagem.
2. A cada resposta vêm 4 imagens. Mandar "continue" até chegar a 10 de 10.
3. O download direto é bloqueado. No visualizador, usar **⋯ → Copiar** (1512×2688), depois ArrowLeft para a anterior. O `vigia-clip.ps1` (scratchpad), rodando em segundo plano, salva cada imagem do clipboard em `infograficos/muse-in/`. A cópia sai em ordem inversa.
4. `python infograficos/muse.py titulos` mostra os títulos e os índices. `python infograficos/muse.py montar infograficos/loteNN <índices na ordem dos temas>` gera `00.jpg…`.
5. `revisar.mjs` → conferir as prévias → `sh infograficos/publicar.sh <pasta> "<msg>"`.
6. Para refazer um reprovado, acrescentar uma linha "ATENÇÃO: …" logo depois do cabeçalho do infográfico no prompt.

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
3. `node scripts/montar-catequese.mjs` → `npm test` → subir `VERSAO` em `web/sw.js` (próxima: **v62**) → commit e push.
4. Conferir com `git ls-files web/img/infograficos` se as imagens entraram no commit.

No NotebookLM, o arquivo baixado às vezes chega segundos depois. Renomear pelo nome do arquivo (título), nunca pelo "mais recente".

## Próximos passos (em ordem)
1. [x] Perseverança: 17 baixados, 16 publicados (v61).
2. [x] Infantil completo, 150/150 (v72): Gemini lotes 1–6 e Muse lotes 7–11.
   - [x] Perseverança 90/90 (v80) e Crisma 71/71 (v87) no Muse.
   - [x] Adultos 89/89 (v96) no Muse: celular completo, 400/400.
3. [-] NotebookLM: dispensado, o Muse é mais rápido.
4. [ ] Refazer os 3 de `refazer/`:
   - [x] `i-samuel` e `jesus-deus-homem`: refeitos no lote 11 (v72).
   - `pecado-original` (perseverança): "comparação sem §".
5. [ ] Escrever as analogias extras da Crisma e dos Adultos.
6. [ ] Formato TV/computador (16:9).
7. [ ] Opcional: apagar os cadernos sem uso da outra conta (não Plus).

## Regras que não mudam
- A doutrina vem só do Catecismo, com § conferido. O YOUCAT é citado só pelo número, nunca transcrito.
- Analogias, acolhida, ver, agir e celebrar são marcados como **sugestão pedagógica**.
- Nunca commitar: `data/desktop.ini`, `data/duvidas-catolicos-versao-com-tudo.json`, `data/objecoes-apologetica-catolica.json`, `iconOk_v2.jpg` e PDFs.
