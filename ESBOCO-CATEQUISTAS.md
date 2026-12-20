# Esboço: seção Catequistas

> Rascunho para validação. Nada foi implementado no app ainda.
> Doutrina: só o Catecismo (CIC). YOUCAT: indicado por número, sem transcrever o texto (direitos autorais).
> O que não é doutrina (dinâmicas, analogias, gestos) aparece marcado como **sugestão pedagógica**.

---

## 1. Como fica no app

Nova aba **Catequistas** no menu, com 4 telas:

```
┌─────────────────────────────────┐
│ CATEQUISTAS                     │
│ Para quem é a catequese?        │
│                                 │
│ [ Infantil       7–10 anos   ]  │
│ [ Perseverança  11–14 anos   ]  │
│ [ Crisma        15–17 anos   ]  │
│ [ Adultos       18+          ]  │
└─────────────────────────────────┘
            ↓ (toca em Crisma)
┌─────────────────────────────────┐
│ CRISMA · 15–17 anos             │
│ Quanto tempo tem a preparação?  │
│                                 │
│ [ 2 anos  · 60 encontros     ]  │
│ [ 1 ano   · 30 encontros     ]  │
└─────────────────────────────────┘
            ↓ (2 anos)
┌─────────────────────────────────┐
│ CRISMA · 2 anos                 │
│ ▸ 1º ano – Eu creio (Credo)     │
│   01 Quem sou eu, o que busco?  │
│   02 Deus se revela             │
│   ...                           │
│ ▸ 1º ano – Celebrar a fé        │
│   26 Confirmação: o sinal       │
│   27 Confirmação: o que muda    │
│ ▸ 2º ano – Viver em Cristo      │
│ ▸ 2º ano – Rezar                │
│ ▸ Tempos litúrgicos (extras)    │
└─────────────────────────────────┘
            ↓ (27)
┌─────────────────────────────────┐
│ Encontro 27 · 60 min            │
│ Confirmação: o que muda em mim  │
│ CIC 1302–1305 · YOUCAT 203–207  │
│                                 │
│ Objetivo · Acolhida · Ver ·     │
│ Iluminar · Perguntas · Objeções │
│ Agir · Celebrar · Dica          │
│                                 │
│ [Imprimir] [Compartilhar]       │
│ [Ler os § no Catecismo]         │
└─────────────────────────────────┘
```

Os números do CIC levam ao leitor do app, e as perguntas e objeções levam às que o app já tem.

---

## 2. Públicos e trilhas

| Público | Trilhas | Encontros | Como é montada |
|---|---|---|---|
| Infantil (7–10) | 2, 3, 4 ou 5 anos | 30 por ano | Ano a ano: o essencial do Credo, depois sacramentos (foco na Eucaristia e na Reconciliação), depois mandamentos e oração. Nas trilhas longas, os temas são retomados com mais profundidade. |
| Perseverança (11–14) | 1, 2 ou 3 anos | 30 por ano | Aprofunda o que foi visto na Eucaristia, com foco em vida cristã, Bíblia, moral e vocação. |
| Crisma (15–17) | 2 anos / 1 ano | 60 / 30 | Lista completa abaixo; a trilha de 1 ano junta temas vizinhos. |
| Adultos (18+) | 2 anos / 1 ano / 6 meses / intensivo | 60 / 30 / 20 / 10 | O mesmo núcleo; quanto mais curta, mais temas por encontro. |

---

## 3. Trilha piloto: Crisma, 2 anos

### 1º ano: Eu creio
| Nº | Tema | CIC |
|---|---|---|
| 01 | Quem sou eu e o que busco? O desejo de Deus | 27–30 |
| 02 | Deus se revela | 50–67 |
| 03 | Escritura e Tradição | 74–100 |
| 04 | Como ler a Bíblia | 101–133 |
| 05 | A fé: resposta a Deus que fala | 142–184 |
| 06 | A Santíssima Trindade | 232–267 |
| 07 | A criação e o ser humano | 279–301 · 355–368 |
| 08 | O pecado original | 385–412 |
| 09 | Jesus Cristo, verdadeiro Deus e verdadeiro homem | 456–483 |
| 10 | Maria, Mãe de Deus | 484–511 |
| 11 | Jesus anuncia o Reino | 541–556 |
| 12 | Paixão e morte de Jesus | 571–630 |
| 13 | A Ressurreição | 638–658 |
| 14 | Ascensão e volta gloriosa | 659–682 |
| 15 | O Espírito Santo | 683–747 |
| 16 | A Igreja, povo de Deus e corpo de Cristo | 751–810 |
| 17 | Una, santa, católica e apostólica | 811–870 |
| 18 | Hierarquia, leigos e vida consagrada | 871–945 |
| 19 | Comunhão dos santos e Maria, Mãe da Igreja | 946–975 |
| 20 | O perdão dos pecados | 976–987 |
| 21 | Morte, juízo, céu, purgatório e inferno | 988–1060 |

### 1º ano: Celebrar a fé
| Nº | Tema | CIC |
|---|---|---|
| 22 | O que é a liturgia | 1066–1112 |
| 23 | O domingo e o ano litúrgico | 1163–1173 |
| 24 | Os sete sacramentos | 1113–1134 · 1210–1211 |
| 25 | Batismo | 1213–1284 |
| 26 | Confirmação: os sinais e o rito | 1285–1301 |
| 27 | **Confirmação: o que muda em mim** (exemplo completo abaixo) | 1302–1305 |
| 28 | Eucaristia | 1322–1419 |
| 29 | Penitência e Reconciliação | 1422–1498 |
| 30 | Unção dos Enfermos, Ordem e Matrimônio | 1499–1666 |

### 2º ano: Viver em Cristo
| Nº | Tema | CIC |
|---|---|---|
| 31 | Dignidade da pessoa e bem-aventuranças | 1700–1729 |
| 32 | Liberdade e consciência | 1730–1802 |
| 33 | Virtudes, dons e frutos do Espírito | 1803–1845 |
| 34 | O pecado | 1846–1876 |
| 35 | Pessoa, sociedade e justiça social | 1877–1948 |
| 36 | Lei e graça | 1949–2051 |
| 37 | 1º mandamento | 2083–2141 |
| 38 | 2º e 3º mandamentos | 2142–2195 |
| 39 | 4º mandamento: família | 2197–2257 |
| 40 | 5º mandamento: a vida | 2258–2330 |
| 41 | 6º e 9º: sexualidade e castidade | 2331–2400 · 2514–2533 |
| 42 | 7º e 10º: os bens | 2401–2463 · 2534–2557 |
| 43 | 8º: a verdade | 2464–2513 |

### 2º ano: Rezar
| Nº | Tema | CIC |
|---|---|---|
| 44 | O que é a oração | 2558–2565 · 2626–2643 |
| 45 | Jesus ensina a rezar | 2598–2615 |
| 46 | Oração vocal, meditação e contemplação | 2697–2724 |
| 47 | Pai-Nosso: “Pai nosso que estais nos céus” | 2759–2802 |
| 48 | Pai-Nosso: os sete pedidos | 2803–2865 |

### 2º ano: Preparação próxima
| Nº | Tema | CIC |
|---|---|---|
| 49 | Vocação e missão do leigo | 897–913 |
| 50 | Padrinhos e madrinhas | 1311 |
| 51 | Renovação das promessas do Batismo e o rito | 1298–1300 |
| 52 | Depois da Crisma: continuar na comunidade | 1309 |

### Extras: tempos litúrgicos (o catequista encaixa quando cair)
Advento · Natal · Quaresma · Semana Santa · Páscoa · Pentecostes (8 encontros).
**Total: 52 + 8 = 60.**

---

## 4. Exemplo completo: Encontro 27 (Crisma, 15–17 anos)

**Confirmação: o que muda em mim** · 60 min
**Fontes:** CIC 1302–1305, 1309, 1831 · YOUCAT 203–207 *(números a confirmar no PDF)* · At 8,14-17

**Objetivo**
Entender que a Crisma não é “eu confirmo que quero ser católico”, e sim Deus que confirma e fortalece em mim a graça do Batismo.

**1. Acolhida e oração inicial** (5 min)
Invocação ao Espírito Santo (“Vinde, Espírito Santo…”).

**2. Ver: pergunta de partida** (10 min)
> “Se alguém da sua sala perguntasse ‘por que você vai se crismar?’, o que você responderia de verdade?”

Deixe responderem sem corrigir. As respostas mostram o que eles pensam hoje (“porque minha mãe quer”, “para poder ser padrinho”…).

**3. Iluminar** (20 min)
- A Confirmação **completa o Batismo**: é “necessária para a plenitude da graça batismal” (CIC 1285).
- O que ela faz em nós (CIC 1303):
  1. enraíza mais profundamente na filiação divina: dizer “Abbá, Pai!”;
  2. une mais firmemente a Cristo;
  3. aumenta os **dons do Espírito Santo** (sabedoria, entendimento, conselho, fortaleza, ciência, piedade e temor de Deus: CIC 1831);
  4. torna mais perfeito o laço com a Igreja;
  5. dá força especial para **testemunhar** a fé e “nunca nos envergonharmos da cruz”.
- É recebida **uma só vez**: imprime um caráter, um selo indelével (CIC 1304).
- **Maturidade da fé não é idade do corpo**: a graça do Batismo “não precisa de uma ratificação” (CIC 1308).

> **Para entender** *(sugestão pedagógica)*: no Batismo você recebeu uma semente; a Crisma não planta outra semente, ela dá a força para a planta ficar de pé ao vento. Ou ainda: o celular já veio com a bateria (Batismo); a Crisma não é comprar outro aparelho, é a carga completa para sair de casa.

**4. Perguntas que costumam aparecer** (ligadas à FAQ do app)
- Por que preciso da Crisma se já recebi o Espírito no Batismo? → P2-S2-Q097
- O que é o “selo espiritual”? → P2-S2-Q109
- Por que não posso me crismar duas vezes? → P2-S1-Q137
- E se eu morrer sem ser crismado? → P2-S2-Q134
- Qual é o papel do padrinho? → P2-S2-Q125

**5. Objeções que eles vão ouvir** (ligadas às objeções do app)
- “A Crisma não existe na Bíblia.” → O-4-025
- “A Crisma é só o adolescente decidindo se quer ser católico.” → O-4-028
- “Se não falei em línguas, não serviu para nada.” → O-4-034
- “Crisma é burocracia para casar ou ser padrinho.” → O-4-043

**6. Agir: compromisso da semana** (5 min) *(sugestão pedagógica)*
Escolher um dos sete dons de que você mais precisa agora e pedir esse dom todos os dias da semana, numa oração curta.

**7. Celebrar** (10 min) *(sugestão pedagógica)*
Leitura de At 8,14-17. Cada um escreve num papel o dom escolhido e o coloca diante da vela acesa (lembrança do Batismo). Termina com o Glória ao Pai.

**8. Dica para o catequista**
- Muitos chegam achando que a Crisma é “formatura da catequese”. Insista que ela é **começo de missão** (CIC 1309: “responsabilidades apostólicas”).
- Não prometa experiências extraordinárias: a graça age mesmo sem sentir nada (objeção O-4-034).
- Material: Bíblia, vela, papel e caneta, YOUCAT se o grupo usar.

---

## 5. O mesmo tema em cada público (adaptação)

| | Infantil (7–10) | Perseverança (11–14) | Crisma (15–17) | Adultos |
|---|---|---|---|---|
| Foco | O Espírito Santo é amigo que ajuda | Os dons para a vida na escola e em casa | Completar o Batismo e testemunhar | Plenitude da graça batismal, missão do leigo |
| Pergunta de partida | “Quem te ajuda quando você tem medo?” | “Em que situação é difícil dizer que você é católico?” | “Por que você vai se crismar?” | “O que o Batismo que recebi pequeno significa hoje para mim?” |
| Analogia *(sugestão)* | Vento: não se vê, mas mexe as folhas | Treinador que dá força ao time | Semente e planta ao vento / carga completa | Selo num documento: autentica e não se apaga |
| Duração | 45 min | 60 min | 60 min | 75–90 min |

---

## 6. Como os dados ficariam guardados

```json
{
  "temas": [{
    "id": "confirmacao-efeitos",
    "titulo": "Confirmação: o que muda em mim",
    "cic": [[1302,1305],[1309,1309],[1831,1831]],
    "youcat": [[203,207]],
    "biblia": ["At 8,14-17"],
    "faq": ["P2-S2-Q097","P2-S2-Q109","P2-S1-Q137","P2-S2-Q134","P2-S2-Q125"],
    "objecoes": ["O-4-025","O-4-028","O-4-034","O-4-043"],
    "publicos": {
      "crisma": {
        "objetivo": "…", "ver": "…", "iluminar": ["…"], "analogia": "…",
        "agir": "…", "celebrar": "…", "dica": "…", "duracao": 60
      },
      "infantil": { "…": "…" }
    }
  }],
  "trilhas": [{
    "id": "crisma-2anos", "publico": "crisma", "titulo": "Crisma · 2 anos",
    "blocos": [{ "titulo": "1º ano – Celebrar a fé", "encontros": [["confirmacao-sinais"],["confirmacao-efeitos"]] }]
  }]
}
```

Nas trilhas curtas, um encontro lista vários temas (por exemplo `["batismo","confirmacao-sinais","confirmacao-efeitos"]` no formato de 6 meses).

---

## 7. Pontos para você validar

1. A navegação **Público → Duração → Encontros → Roteiro** está boa?
2. As partes do roteiro (Objetivo, Acolhida, Ver, Iluminar, Perguntas, Objeções, Agir, Celebrar, Dica) estão completas? Falta ou sobra algo?
3. A lista de 52 temas + 8 litúrgicos para a Crisma de 2 anos bate com a sua realidade?
4. O tom do exemplo (encontro 27) e as analogias estão adequados para os seus crismandos?
5. **YOUCAT:** o PDF é digitalizado (só imagem) e não consigo ler o texto por aqui. Os números entrariam pelo NotebookLM (que lê o PDF) e seriam conferidos na revisão. Pode ser assim?
