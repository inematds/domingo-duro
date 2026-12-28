# Domingo Duro — planning for a calm week

[![Domingo Duro](guia/assets/banner-en.jpg)](https://inematds.github.io/domingo-duro/guia/en/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## What it is

You want to reach Monday with the week decided and everyone already working. Domingo Duro is a free kit with a planner that opens in your browser: you write how the week needs to end, who does what, and what to do if something goes wrong. It shows what's missing, adds up each person's hours, and writes each person's Monday message. It works for a small team or for someone working alone. All you need is a browser; AI help is optional.

## 📖 Guide and planner

- Full guide: **https://inematds.github.io/domingo-duro/guia/en/**
- Planner: **https://inematds.github.io/domingo-duro/app/?l=en**

## Ask your AI

Copy the request in [`prompts/planejar.md`](prompts/planejar.md) and paste it into the AI you already use. It asks one thing at a time and gives you back the plan, ready to paste into the planner.

## How much it costs

The guide, the planner, and the kit are free, with no sign-up and no usage fees. No API is called. If you want an AI to ask you the questions, it uses up the limit of the plan you already have with it; check the price on its official website.

## What's in the kit

This kit helps you decide the week on Sunday and, on Monday, hand each person their task and directions. For that, you get:

| Piece | What it's for |
|---|---|
| `app/` | the planner: checks the plan, adds up the hours, writes the messages, helps when someone is out, and closes the week |
| `prompts/planejar.md` | the request for your AI to ask the questions and put the plan together |
| `exemplo/semana.json` | the made-up week of a sweet shop with three people |
| `conferir.mjs` | the same rules from the terminal, for the AI or a technician |
| `testes/` | 19 tests of the rules |
| `PLAYBOOK.md` | how to build the kit from scratch |

## The process, from start to finish

Who does it: 🧠 you · ⚙️ the planner · 🤖 your AI (optional).

| # | Step | Where | Who |
|---|---|---|---|
| 1 | Decide on one to three results for the week | app, “On Sunday” | 🧠 (or 🤖 with `prompts/planejar.md`) |
| 2 | Give each person a task, day, hours, starting point, and finish line | app, “On Sunday” | 🧠 |
| 3 | Write the “if something goes wrong,” the time you stop, and your time off | app, “On Sunday” | 🧠 |
| 4 | Check what's missing and the hours | app, side panel; or `node conferir.mjs plano.json` | ⚙️ |
| 5 | Copy each person's message and send it on Monday | app, “On Monday”; or `node conferir.mjs plano.json --fichas fichas` | ⚙️ writes · 🧠 sends |
| 6 | Check off what's done and reassign tasks from anyone who's out | app, “During the week” | 🧠 |
| 7 | Decide on each leftover and start the next week | app, “End of the week” | 🧠 |

---

## Technical setup

There's nothing to install to use it. To run your own copy:

```bash
git clone https://github.com/inematds/domingo-duro
cd domingo-duro
```

Open `app/index.html` in your browser. It works without a server and without internet (offline, only the font changes).

From the terminal, with Node.js 20 or newer (tested with 24, on Linux):

```bash
node conferir.mjs exemplo/semana.json --fichas fichas              # saves one message per person
node conferir.mjs exemplo/semana.json --idioma en                  # messages in English (or es)
```

Exit code `0` = ready for Monday, `1` = something is missing (and no message is saved), `2` = wrong file or option.

### How it works inside

- `app/motor.js`: all the rules, with no interface. The browser, the terminal, and the tests use this same file.
- `app/pagina.js`: the interface. The plan stays in the browser's `localStorage`; nothing is sent.
- `textos/pt.json`, `en.json`, `es.json`: all the texts. Changed them? Run `node testes/montar.mjs` to rebuild `app/textos.js` and the example.
- Rules that are the kit's own choice, not a scientific measure: up to 3 results per week and a warning above 80% of the hours (`MAX_FIM` and `RESERVA`, at the top of `motor.js`).

### Plan format

See [`exemplo/semana.json`](exemplo/semana.json). The field names and the days (`seg` to `dom`) are in Portuguese in all three languages.

### Tests

```bash
node --test testes/motor.test.mjs
```

### Privacy

The `.gitignore` keeps the `semanas/` and `fichas/` folders and downloaded plans out of the repository. Don't push a real plan to a public repository.

## License

MIT. A kit from [INEMA.CLUB](https://inema.club), open and free.
