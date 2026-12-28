# Playbook — construir o Domingo Duro do zero

**🇧🇷 [Português](PLAYBOOK.md) · 🇺🇸 [English](PLAYBOOK.en.md) · 🇪🇸 [Español](PLAYBOOK.es.md)**

## 1. O que você vai construir

Um planejador de semana que abre no navegador, diz o que falta no plano e escreve a mensagem de segunda de cada pessoa. As mesmas regras rodam no terminal, para a sua IA conferir um plano.

```mermaid
flowchart LR
  A[Plano: arquivo JSON] --> M[motor.js: as regras]
  T[textos: pt, en, es] --> M
  M --> P[Página no navegador]
  M --> C[conferir.mjs no terminal]
  M --> E[Testes]
  P --> S[Mensagem de cada pessoa]
  C --> S
```

## 2. Antes de começar

- Node.js 20 ou mais novo (testado com o 24, no Linux) e um navegador.
- Claude Code ou Codex, se quiser que a IA escreva os arquivos. Gasta o limite do seu plano; o preço está no site oficial.
- Nenhuma chave, nenhuma API, nenhum pacote para instalar.
- O kit pronto ao lado, para comparar: `git clone https://github.com/inematds/domingo-duro kit`

## 3. A árvore final

```
meu-planejador/
├── app/
│   ├── motor.js      regras, sem tela e sem internet
│   ├── textos.js     gerado a partir de textos/
│   ├── pagina.js     a tela
│   └── index.html    a página e o estilo
├── textos/           pt.json, en.json, es.json
├── exemplo/          semana.json, gerado
├── testes/           montar.mjs e motor.test.mjs
├── prompts/          planejar.md, o pedido para a IA
└── conferir.mjs      as regras pelo terminal
```

## 4. Passos

Cada passo tem o pedido para a IA escrever e o comando para usar o arquivo do kit. Escolha um dos dois.

### Passo 1 — A pasta e os textos (🧠 você)

```bash
mkdir -p meu-planejador && cd meu-planejador
mkdir -p app textos exemplo testes prompts
cp ../kit/textos/*.json textos/
```

Comece pelos textos, não pelo código: eles obrigam a decidir o que o planejador cobra. O trecho que manda é `conferir`, em `textos/pt.json`.

Conferência: `ls textos` → `en.json  es.json  pt.json`

### Passo 2 — O motor de regras (🤖 Claude Code ou Codex)

> Escreva `app/motor.js`, que funcione no navegador e no Node, sem dependência. Ele recebe um plano (`semana`, `fim`, `equipe`, `tarefas`, `seErrado`, `espera`, `apareceu`, `paro`, `folga`) e tem as funções: `normaliza` (aceita plano vindo de IA e deixa vazio o que falta, sem inventar), `conferir` (lista de `falta` e `aviso`, com os códigos de `textos/pt.json`), `mensagem` (o texto de segunda de uma pessoa), `faltou` (o que ficou aberto e quem tem horas), `balanco` e `proximaSemana` (nada passa sem decisão). Regras: até 3 resultados; toda tarefa tem dono, dia, horas, começo e fim; cada pessoa tem tarefa no dia em que começa; horas acima do que a pessoa tem é falta, acima de 80% é aviso.

Ou use o do kit: `cp ../kit/app/motor.js app/`

Conferência: `node -e "const M=require('./app/motor.js');console.log(M.conferir(M.vazio()).length)"` → `6`

### Passo 3 — Os testes, antes da tela (🤖)

> Escreva `testes/motor.test.mjs` com `node:test`. Cubra: a data da próxima segunda; o exemplo completo nos três idiomas; cada tipo de falta, um por vez; horas no limite; plano malfeito vindo da IA; quem está fora; e a semana que não fecha sem decisão.

Ou use os do kit: `cp ../kit/testes/*.mjs testes/ && cp ../kit/conferir.mjs .`

```bash
node testes/montar.mjs                    # gera app/textos.js e exemplo/semana.json
node --test testes/motor.test.mjs
```

Conferência: a saída termina com `pass 18` e `fail 0`.

### Passo 4 — O conferidor de terminal (⚙️ script)

```bash
node conferir.mjs exemplo/semana.json --fichas fichas
```

Conferência: `✓ Pronto para a segunda` e três arquivos em `fichas/`. Apague o texto do campo `pronto` de uma tarefa do exemplo e rode de novo: ele aponta a tarefa e não grava nada.

### Passo 5 — A tela (🤖)

> Escreva `app/index.html` e `app/pagina.js` com quatro abas: No domingo, Na segunda, Durante a semana e No fim da semana. Todas as regras vêm de `motor.js` e todos os textos de `textos.js`. O plano fica no `localStorage`. O texto digitado entra na tela com `textContent`, nunca como HTML. Digitar não pode redesenhar a tela, senão a pessoa perde o campo. O exemplo não pode sobrescrever o plano da pessoa.

Ou use a do kit: `cp ../kit/app/index.html ../kit/app/pagina.js app/`

Conferência: abra `app/index.html`, toque em “Ver um exemplo pronto” e depois em “Ver as mensagens de segunda”. Aparecem Carla, Ana e Bruno.

### Passo 6 — O pedido para a IA (🧠)

```bash
cp ../kit/prompts/planejar.md prompts/
```

Cole o pedido numa IA, responda às perguntas e cole o plano em “Guardar ou trazer um plano”.

Conferência: o planejador mostra a sua semana, ou a lista do que a IA deixou vazio.

### Passo 7 — Publicar (🧠)

Crie um repositório no GitHub, copie `.github/workflows/pages.yml` do kit, escolha “GitHub Actions” em Settings → Pages e faça o push. Antes, confira se nenhum plano de verdade vai junto: `git status`.

## 5. Agendamento

Não há: o kit não roda nada sozinho. Ponha um lembrete no seu celular para o domingo.

## 6. Quando der errado

| Sinal | Causa | Correção |
|---|---|---|
| O campo seguinte perde o foco ao digitar um nome | a tela era redesenhada a cada nome | atualizar só a lista de “Quem” |
| Quem faltou trava as mensagens dos outros | a regra cobrava tarefa de quem está fora | marcar a pessoa como fora da semana |
| “Não reconheci um plano aí” | a IA devolveu texto sem o JSON | peça de novo “só no formato do kit” |
| O teste “os arquivos gerados estão em dia” falha | mexeu em `textos/` e não montou | `node testes/montar.mjs` |

## 7. Próximos passos

- Outro idioma: um arquivo novo em `textos/` e o código dele em `montar.mjs`, `pagina.js` e `conferir.mjs`.
- Outra regra: mude `MAX_FIM` ou `RESERVA` no topo do `motor.js` e ajuste o teste.
- Outro uso (turma, família, obra): troque os textos e o exemplo; o motor continua igual.
