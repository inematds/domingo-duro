# Playbook: build Domingo Duro from scratch

**🇧🇷 [Português](PLAYBOOK.md) · 🇺🇸 [English](PLAYBOOK.en.md) · 🇪🇸 [Español](PLAYBOOK.es.md)**

## 1. What you're going to build

A weekly planner that opens in the browser, says what's missing from the plan and writes each person's Monday message. The same rules run in the terminal, so your AI can check a plan.

```mermaid
flowchart LR
  A[Plan: JSON file] --> M[motor.js: the rules]
  T[texts: pt, en, es] --> M
  M --> P[Page in the browser]
  M --> C[conferir.mjs in the terminal]
  M --> E[Tests]
  P --> S[Each person's message]
  C --> S
```

## 2. Before you start

- Node.js 20 or newer (tested with 24, on Linux) and a browser.
- Claude Code or Codex, if you want the AI to write the files. It uses up your plan's limit; the price is on the official website.
- No keys, no API, no packages to install.
- The finished kit alongside, for comparison: `git clone https://github.com/inematds/domingo-duro kit`

## 3. The final tree

```
meu-planejador/
├── app/
│   ├── motor.js      rules, no screen and no internet
│   ├── textos.js     generated from textos/
│   ├── pagina.js     the screen
│   └── index.html    the page and the styling
├── textos/           pt.json, en.json, es.json
├── exemplo/          the example in 3 languages, generated
├── testes/           montar.mjs and motor.test.mjs
├── prompts/          planejar.en.md, the request for the AI
└── conferir.mjs      the rules from the terminal
```

## 4. Steps

Each step has the request for the AI to write the file and the command to use the kit's file. Pick one of the two.

### Step 1: The folder and the texts (🧠 you)

```bash
mkdir -p meu-planejador && cd meu-planejador
mkdir -p app textos exemplo testes prompts
cp ../kit/textos/*.json textos/
```

Start with the texts, not the code: they force you to decide what the planner requires. The part that rules is `conferir`, in `textos/pt.json`.

Check: `ls textos` → `en.json  es.json  pt.json`

### Step 2: The rules engine (🤖 Claude Code or Codex)

> Write `app/motor.js`, which must work in the browser and in Node, with no dependencies. It receives a plan (`semana`, `fim`, `equipe`, `tarefas`, `seErrado`, `espera`, `apareceu`, `paro`, `folga`) and has these functions: `normaliza` (accepts a plan coming from an AI and leaves empty whatever is missing, without making anything up), `conferir` (a list of `falta` and `aviso`, with the codes from `textos/pt.json`), `mensagem` (one person's Monday text), `faltou` (what was left open and who has hours), `balanco` and `proximaSemana` (nothing moves on without a decision). Rules: up to 3 results; every task has an owner, day, hours, starting point and finish line; each person has a task on the day they start; more hours than the person has counts as `falta`, above 80% is `aviso`.

Or use the kit's: `cp ../kit/app/motor.js app/`

Check: `node -e "const M=require('./app/motor.js');console.log(M.conferir(M.vazio()).length)"` → `6`

### Step 3: The tests, before the screen (🤖)

> Write `testes/motor.test.mjs` with `node:test`. Cover: the date of next Monday; the complete example in all three languages; each type of missing item, one at a time; hours at the limit; a badly made plan coming from the AI; someone who is out; and the week that doesn't close without a decision.

Or use the kit's: `cp ../kit/testes/*.mjs testes/ && cp ../kit/conferir.mjs .`

```bash
node testes/montar.mjs                    # generates app/textos.js and exemplo/
node --test testes/motor.test.mjs
```

Check: the output ends with `pass 19` and `fail 0`.

### Step 4: The terminal checker (⚙️ script)

```bash
node conferir.mjs exemplo/semana.en.json --fichas fichas --idioma en
```

Check: `✓ Ready for Monday` and three files in `fichas/`. Delete the text in the `pronto` field of one task in the example and run it again: it points out the task and writes nothing.

### Step 5: The screen (🤖)

> Write `app/index.html` and `app/pagina.js` with four tabs: On Sunday, On Monday, During the week and End of the week. All rules come from `motor.js` and all texts from `textos.js`. The plan is kept in `localStorage`. Typed text goes onto the screen with `textContent`, never as HTML. Typing must not redraw the screen, or the person loses the field. The example must not overwrite the person's plan.

Or use the kit's: `cp ../kit/app/index.html ../kit/app/pagina.js app/`

Check: open `app/index.html?l=en`, tap “See a sample plan” and then “See Monday's messages”. Carla, Ana and Bruno show up.

### Step 6: The request for the AI (🧠)

```bash
cp ../kit/prompts/planejar.en.md prompts/
```

Paste the request into an AI, answer the questions and paste the plan into “Save or load a plan”.

Check: the planner shows your week, or the list of what the AI left empty.

### Step 7: Publish (🧠)

Create a repository on GitHub, copy `.github/workflows/pages.yml` from the kit, choose “GitHub Actions” in Settings → Pages and push. Before that, make sure no real plan goes along with it: `git status`.

## 5. Scheduling

There is none: the kit doesn't run anything on its own. Set a reminder on your phone for Sunday.

## 6. When things go wrong

| Sign | Cause | Fix |
|---|---|---|
| The next field loses focus when you type a name | the screen was redrawn on every name | update only the “Who” list |
| Someone who is out blocks everyone else's messages | the rule required a task for someone who is out | mark the person as out for the week |
| “I couldn't find a plan there” | the AI returned text without the JSON | ask again for it “in the kit's format only” |
| The test “os arquivos gerados estão em dia” (the generated files are up to date) fails | you changed `textos/` and didn't build | `node testes/montar.mjs` |

## 7. Next steps

- Another language: a new file in `textos/` and its code in `montar.mjs`, `pagina.js` and `conferir.mjs`.
- Another rule: change `MAX_FIM` or `RESERVA` at the top of `motor.js` and adjust the test.
- Another use (class, family, construction job): swap the texts and the example; the engine stays the same.
