# domingo-duro

Kit de planejamento da semana: planejador no navegador (`app/`), guia (`guia/`, 3 idiomas) e conferidor (`conferir.mjs`).

- Regras só em `app/motor.js`; textos só em `textos/*.json` → `node testes/montar.mjs` → `node --test testes/motor.test.mjs`.
- `app/textos.js` e `exemplo/semana.json` são gerados. Não editar.
- Texto do usuário entra na tela sempre como texto (`h()` em `pagina.js`), nunca como HTML.
- Nada é enviado para fora: sem fetch, sem analytics. O guia promete isso.
- Mudou o pedido em `prompts/planejar.md` → mudar também o do guia (`~/projetos/output/domingo-duro-guia/corpo.*.html` → `novo-guia.py`).
- O kit não diz que trabalhar no domingo faz bem nem que serve para todos; as mensagens são mandadas na segunda.
- Commits: `inematds <inematds@gmail.com>`. Publicar = push (GitHub Pages por Actions).
