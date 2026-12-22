# Contexto do projeto (para continuar em outra sessão)

Atualizado em 2026-11-12. A especificação técnica completa está em [spec.md](spec.md); este arquivo resume o **estado atual**, **como trabalhar** e **as regras combinadas**.

## O que é

PWA estático **Conversando com o Catecismo**:
- **Leitor** do Catecismo da Igreja Católica, parágrafo por parágrafo (texto do vatican.va, grafia brasileira).
- **Chat** que responde só com o Catecismo, citando [§ N]. Dois modos: **Compêndio** (padrão, sem IA, respostas prontas) e **IA** (via Worker).
- **Dúvidas**: perguntas frequentes (FAQ) e **Objeções** (apologética), ambas respondidas só com o CIC.
- **Para catequistas** (`#/catequistas`): roteiros de encontros por público (Infantil 7–10, Perseverança 11–14, Crisma 15–17, Adultos) e duração da catequese.

| Item | Onde |
|---|---|
| Site | https://ederdandan.github.io/conversando-com-catecismo/ (GitHub Actions publica `web/` a cada push na `main`) |
| Repositório | https://github.com/ederdandan/conversando-com-catecismo |
| Worker (IA) | https://catecismo-api.catecismo-api.workers.dev (Cloudflare; Gemini Flash em fila de modelos + Groq de reserva) |
| Métricas | GoatCounter anônimo: https://catequeseemcancao.goatcounter.com (sem cookies, respeita Do Not Track) |
| Contato "Reportar erro" | catequeseemcancao@gmail.com |

## Estado atual

- **FAQ**: 8 seções (Partes I–IV), 3.150 perguntas → `web/data/faq.json`.
- **Objeções**: 8 seções, 1.038 objeções → `web/data/objecoes.json`.
  s1 144 · s2 225 · s3 64 · s4 221 · s5 92 · s6 214 · s7 50 · s8 28.
- **Navegação de Dúvidas e Objeções é igual**: partes do Catecismo (cartões) → seções e temas (com faixa de §) → itens agrupados pelos subtítulos do Catecismo (`htmlAgrupada` em `web/js/app.js`, para temas com mais de 20 itens).
- **Chat com IA**: sinônimos de busca (tatuagem, apostas, drogas etc.) em `web/js/busca.js`; se a IA recusar ou não citar fonte, mostra a resposta pronta do Compêndio mais próxima; a IA termina com uma analogia em parágrafo próprio "**Para entender:**" (sem citação e sem doutrina nova), destacada no visual.
- **Catequistas**: 13 trilhas completas, 184 temas, 400 roteiros → `web/data/catequese.json` (ver `PLANO-CATEQUISTAS.md`).
  Infantil 2/3/4/5 anos (60/90/120/150, 45 min) · Perseverança 1/2/3 anos (30/60/90, 60 min) · Crisma 2 anos e 1 ano (60/30, 60 min) · Adultos 2 anos, 1 ano, 6 meses e intensivo (60/30/20/10; 90 min, intensivo 120 min).
  Na tela: busca nos roteiros, "Marcar como dado" (localStorage `cq-dados:<trilha>`), imprimir/PDF da trilha inteira (`#/catequistas/t/<trilha>/tudo`) e sugestão do encontro do tempo litúrgico (`tempoLiturgico` em `web/js/catequese.js`).
  YOUCAT só por número e ainda **não conferido** (fica com o usuário, via NotebookLM).
- Versão do cache do service worker: `web/sw.js` → `VERSAO = 'catecismo-v55'`.
- Testes: `npm test` (71) e `cd worker && npm test` (19), todos passando.

## Estrutura

```
web/                 site (index.html, estilo.css, sw.js, manifest)
  js/app.js          telas e rotas (#/, #/p/N, #/duvidas…, #/objecoes…, #/conversar, #/sobre)
  js/chat.js         chat (modo Compêndio e IA), fallback para resposta local
  js/busca.js        busca BM25 + SINONIMOS
  js/citacoes.js     [§ N]: extração, validação e HTML da resposta
  js/catequese.js    seção de catequistas: roteiro em HTML, busca, tempo litúrgico, encontros dados
  js/faq.js, objecoes.js, compendio.js, leitor.js, metricas.js …
  data/              catecismo.json, compendio.json, faq.json, objecoes.json, catequese.json (gerados)
worker/              Cloudflare Worker (src/app.js tem o prompt de sistema)
scripts/
  gerar-catecismo.mjs    npm run dados — gera web/data/catecismo.json do vatican.va
  gerar-compendio.mjs    npm run dados:compendio
  montar-faq.mjs sN      junta data/fonte-sN/loteNN.json → data/faq-parteX-secaoY.json e web/data/faq.json
  montar-objecoes.mjs    junta data/objecoes/fonte-sN/loteNN.json, valida e publica web/data/objecoes.json
  montar-catequese.mjs   junta data/catequese (publicos.json, trilhas/*.md, lotes/*.md), valida e publica web/data/catequese.json
  salvar-lote.ps1        salva o JSON copiado (área de transferência) como lote
  servir.mjs             npm run servir — servidor local
data/                lotes-fonte da FAQ, das objeções e dos roteiros (data/catequese); REVISAO-FAQ.md
tests/               testes do site (node --test)
```

## Como trabalhar

- **Testar localmente**: `npm run servir` e abrir o endereço indicado. Depois de mudar arquivos do site, **subir a `VERSAO` em `web/sw.js`** para quem tem o app instalado receber a atualização.
- **Objeções – formato de cada item** do lote: `{"c":tema,"o":"objeção","r":"resposta curta","e":"explicação","b":["Mt 16,18"],"bt":[{"ref":"…","t":"…"}],"cic":["881-882"],"a":"analogia"}`. Texto bíblico (`bt`) só fica se estiver transcrito no próprio Catecismo. Abreviações bíblicas seguem `LIVROS` em `montar-objecoes.mjs` (ex.: Filêmon = `Fm 1,16`).
- **Geração no NotebookLM** (FAQ e objeções): notebook só com o PDF do Catecismo (o PDF é ignorado pelo git). Revisar cada lote: remover duplicatas de sentido (inclusive entre seções), frases sem base no texto do CIC e conteúdo pastoral inventado (costumes, direito canônico, devoções), que costuma aparecer na segunda metade dos lotes.
- **Roteiros de catequese**: formato de texto documentado no topo de `scripts/montar-catequese.mjs`. Rodar `node scripts/montar-catequese.mjs --avisos`: ele avisa quando o texto de um ponto do Iluminar tem pouca relação com o § citado (pegou erros reais; corrigir sempre, conferindo no `catecismo.json`). Paráfrases conferidas à mão vão para `data/catequese/conferidos.txt`. Adultos herdam os pontos da Crisma com `iluminar 30: =crisma`. Acolhida, ver, agir, celebrar e analogias aparecem como sugestão pedagógica; nada de costume local ou devoção apresentado como ensinamento.
- **Analogias extras** dos roteiros: `data/catequese/analogias/<público>.txt` (linhas `tema | analogia`), somadas às do lote pelo montador. Meta: 3 por roteiro.
- **Infográficos**: cada roteiro tem um infográfico simples gerado pelo app (`web/js/infografico.js`, SVG → PNG). Os **ilustrados** são feitos no NotebookLM/Gemini (passo a passo e andamento em `PLANO-INFOGRAFICOS.md`; ferramentas na pasta local `infograficos/`, fora do git), revisados por Claude (§, Bíblia, imagens) e convertidos para `infograficos/<tema>-<público>-<celular|tv>.webp` (1080 px de largura, ~200 KB) no **repositório de mídia separado** `ederdandan/conversando-com-catecismo-midia` (clone irmão `../conversando-com-catecismo-midia`, publicado no GitHub Pages dele), fora deste repo para a publicação do site continuar rápida; o site aponta para lá por `urlMidia()` em `web/js/config.js`. O montador liga a imagem ao roteiro pelo nome do arquivo, lendo a pasta do clone de mídia.
- **Quadrinhos**: biblioteca em `#/quadrinhos` (3 séries × 4 partes; piloto Infantil Parte 1 no ar em 22/12/2026, demais "em breve"). Páginas de leitura otimizadas (1080 px WebP) no repo de mídia, em `quadrinhos/<série>/parte<n>/pagina-<nn>.webp`; capas em miniatura em `web/img/quadrinhos/`. Só o **PDF leve** é disponibilizado, na release `quadrinhos-v1` deste repo; versão em maior qualidade é pedida pelo WhatsApp indicado no site.
- **Worker**: o deploy (`cd worker; npx wrangler deploy`) e os segredos (`npx wrangler secret bulk .dev.vars`) são feitos **pelo usuário**.

## Regras combinadas com o usuário

- **Email só quando o usuário pedir.**
- Commit e push: feitos quando o usuário pede. Mensagens de commit em português, terminando com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Nunca commitar**: `data/desktop.ini`, `data/duvidas-catolicos-versao-com-tudo.json`, `data/objecoes-apologetica-catolica.json`, `iconOk_v2.jpg`, nem o PDF.
- Respostas sempre fundamentadas apenas no texto do Catecismo; não reintroduzir upload de PDF/ChatPDF.
- Economizar tokens (evitar capturas de tela desnecessárias).
- Textos e interface em português do Brasil.

## Histórico recente (commits)

| Commit | O quê |
|---|---|
| (fase 7) | Catequistas: busca, encontros dados, imprimir trilha, tempo litúrgico |
| `012ee7d` | Catequistas: Infantil 5 anos; todas as 13 trilhas completas (400 roteiros) |
| `a82c0ca` | Catequistas: Perseverança 1, 2 e 3 anos |
| `b38b5bf` | Catequistas: Adultos (2 anos, 1 ano, 6 meses, intensivo) |
| `13ca2aa` | Catequistas: Crisma de 2 anos completa |
| `bc7ecdb` | Objeções com a mesma navegação das dúvidas (partes → temas → grupos) |
| `9bd0390` | Objeções: Seção 5 completa; 1.038 no total |
| `fda06a5` | Objeções: Seção 6 completa |
| `3e95252` | Objeções: Seção 8 completa |
| `4e83f43` | Chat com IA: analogia "Para entender:" no fim |
| `17324ab` | Chat: sinônimos (tatuagem, apostas, drogas…) e fallback para resposta pronta |
