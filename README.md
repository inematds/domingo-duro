# Domingo Duro — planejamento para uma semana tranquila

[![Domingo Duro](guia/assets/banner.jpg)](https://inematds.github.io/domingo-duro/guia/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## O que é

Você quer chegar na segunda com a semana decidida e cada pessoa já trabalhando. O Domingo Duro é um kit gratuito com um planejador que abre no navegador: você escreve como a semana precisa terminar, quem faz o quê e o que fazer se der errado. Ele mostra o que falta, soma as horas de cada um e escreve a mensagem de segunda de cada pessoa. Serve para uma equipe pequena ou para quem trabalha só. Só precisa de um navegador; a ajuda da IA é opcional.

## 📖 Guia e planejador

- Guia completo: **https://inematds.github.io/domingo-duro/guia/**
- Planejador: **https://inematds.github.io/domingo-duro/app/**

## Peça para a sua IA

Copie o pedido de [`prompts/planejar.md`](prompts/planejar.md) e cole na IA que você já usa. Ela pergunta uma coisa de cada vez e devolve o plano pronto para colar no planejador.

## Quanto custa

O guia, o planejador e o kit são grátis, sem cadastro e sem cobrança por uso. Nenhuma API é chamada. Se você quiser que uma IA faça as perguntas, ela gasta o limite do plano que você já tem nela; confira o preço no site oficial.

## O que vem no kit

Este kit serve para você decidir a semana no domingo e entregar, na segunda, a tarefa e a orientação de cada pessoa. Para isso, você recebe:

| Peça | Para que serve |
|---|---|
| `app/` | o planejador: confere o plano, soma as horas, escreve as mensagens, ajuda quando alguém falta e fecha a semana |
| `prompts/planejar.md` | o pedido para a sua IA fazer as perguntas e montar o plano |
| `exemplo/semana.json` | a semana inventada de uma doceria com três pessoas |
| `conferir.mjs` | as mesmas regras pelo terminal, para a IA ou um técnico |
| `testes/` | 19 testes das regras |
| `PLAYBOOK.md` | como montar o kit do zero |

## O processo, do início ao fim

Quem faz: 🧠 você · ⚙️ o planejador · 🤖 a sua IA (opcional).

| # | Passo | Onde | Quem |
|---|---|---|---|
| 1 | Decidir de um a três resultados para a semana | app, “No domingo” | 🧠 (ou 🤖 com `prompts/planejar.md`) |
| 2 | Dar a cada pessoa tarefa, dia, horas, começo e fim | app, “No domingo” | 🧠 |
| 3 | Escrever o “se der errado”, a hora de parar e a folga | app, “No domingo” | 🧠 |
| 4 | Conferir o que falta e as horas | app, painel ao lado; ou `node conferir.mjs plano.json` | ⚙️ |
| 5 | Copiar a mensagem de cada pessoa e mandar na segunda | app, “Na segunda”; ou `node conferir.mjs plano.json --fichas fichas` | ⚙️ escreve · 🧠 manda |
| 6 | Marcar o que ficou pronto e passar tarefa de quem faltou | app, “Durante a semana” | 🧠 |
| 7 | Decidir cada sobra e abrir a semana seguinte | app, “No fim da semana” | 🧠 |

---

## Instalação técnica

Para usar não há instalação. Para rodar uma cópia sua:

```bash
git clone https://github.com/inematds/domingo-duro
cd domingo-duro
```

Abra `app/index.html` no navegador. Funciona sem servidor e sem internet (sem internet, só a fonte das letras muda).

Pelo terminal, com Node.js 20 ou mais novo (testado com o 24, no Linux):

```bash
node conferir.mjs exemplo/semana.json --fichas fichas              # grava uma mensagem por pessoa
node conferir.mjs exemplo/semana.en.json --fichas fichas --idioma en   # o mesmo em inglês (ou es)
```

Saída `0` = pronto para a segunda, `1` = falta alguma coisa (e nenhuma mensagem é gravada), `2` = arquivo ou opção errada.

### Como funciona por dentro

- `app/motor.js`: todas as regras, sem tela. O navegador, o terminal e os testes usam este mesmo arquivo.
- `app/pagina.js`: a tela. O plano fica no `localStorage` do navegador; nada é enviado.
- `textos/pt.json`, `en.json`, `es.json`: todos os textos. Mexeu neles? Rode `node testes/montar.mjs` para refazer `app/textos.js` e o exemplo.
- Regras que são escolha do kit, não medida científica: até 3 resultados por semana e aviso acima de 80% das horas (`MAX_FIM` e `RESERVA`, no topo do `motor.js`).

### Formato do plano

Veja [`exemplo/semana.json`](exemplo/semana.json). Os nomes dos campos e os dias (`seg` a `dom`) são em português nos três idiomas.

### Testes

```bash
node --test testes/motor.test.mjs
```

### Privacidade

O `.gitignore` deixa fora do repositório as pastas `semanas/` e `fichas/` e os planos baixados. Não envie plano de verdade para um repositório público.

## Licença

MIT. Kit do [INEMA.CLUB](https://inema.club), aberto e gratuito.
