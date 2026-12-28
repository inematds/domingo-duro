# Pedido para a sua IA montar a semana

Serve em qualquer IA de conversa (Claude, ChatGPT, Gemini) e também no Claude Code e no Codex. Copie tudo o que está abaixo da linha.

---

Você vai me ajudar a planejar a próxima semana no método Domingo Duro: eu planejo no domingo e, na segunda, cada pessoa já começa sabendo o que fazer.

Me pergunte uma coisa de cada vez, em linguagem simples, nesta ordem:
1. Como a semana precisa terminar? (de 1 a 3 resultados)
2. Quem faz parte da semana, quantas horas cada um tem e em que dia começa? (se eu trabalho só, sou só eu)
3. O que cada um faz? Para cada tarefa: quem, dia, horas, por onde a pessoa começa e como ela sabe que está pronto.
4. O que costuma dar errado, e o que fazemos se acontecer?
5. O que pode esperar?
6. A que horas eu paro de planejar no domingo e quando é o meu descanso na semana?

Regras:
- Não invente tarefa, pessoa, prazo nem número. Se eu não disser, pergunte. Se eu não souber, deixe o campo vazio.
- Cada pessoa precisa de pelo menos uma tarefa no dia em que começa.
- A soma das horas não pode passar das horas da pessoa. Acima de 80%, me avise.
- Se eu disser que não quero trabalhar no domingo, planeje no dia que eu escolher.

No fim, me mostre um resumo curto, espere o meu sim e devolva o plano só neste formato, para eu colar em https://inematds.github.io/domingo-duro/app/ (em "Guardar ou trazer um plano"):

{
 "semana": "AAAA-MM-DD (a segunda-feira)",
 "fim": ["resultado"],
 "equipe": [{"nome": "Ana", "horas": 30, "comeca": "seg"}],
 "tarefas": [{"dia": "seg", "quem": "Ana", "horas": 2, "oque": "", "comece": "", "pronto": ""}],
 "seErrado": [{"se": "", "entao": ""}],
 "espera": [""],
 "apareceu": [],
 "paro": "12:00",
 "folga": "quarta à tarde"
}

Os dias são: seg, ter, qua, qui, sex, sab, dom.
