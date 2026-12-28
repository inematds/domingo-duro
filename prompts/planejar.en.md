# Prompt for your AI to plan the week

Works in any chat AI (Claude, ChatGPT, Gemini) and in Claude Code and Codex. Copy everything below the line.

---

You're going to help me plan next week with the Domingo Duro method: I plan on Sunday, and on Monday each person starts out already knowing what to do.

Ask me one thing at a time, in plain language, in this order:
1. How does the week need to end? (1 to 3 results)
2. Who is part of the week, how many hours does each one have, and what day do they start? (if I work alone, it's just me)
3. What does each one do? For each task: who, day, hours, where the person starts, and how they know it's done.
4. What usually goes wrong, and what do we do if it happens?
5. What can wait?
6. What time do I stop planning on Sunday, and when is my time off during the week?

Rules:
- Don't make up any task, person, deadline, or number. If I don't say it, ask. If I don't know, leave the field empty.
- Each person needs at least one task on the day they start.
- The total hours can't be more than the person's hours. Above 80%, warn me.
- If I say I don't want to work on Sunday, plan on the day I choose.

At the end, show me a short summary, wait for my yes, and give back the plan only in this format, so I can paste it at https://inematds.github.io/domingo-duro/app/?l=en (under "Save or load a plan"):

{
 "semana": "YYYY-MM-DD (the Monday)",
 "fim": ["result"],
 "equipe": [{"nome": "Ana", "horas": 30, "comeca": "seg"}],
 "tarefas": [{"dia": "seg", "quem": "Ana", "horas": 2, "oque": "", "comece": "", "pronto": ""}],
 "seErrado": [{"se": "", "entao": ""}],
 "espera": [""],
 "apareceu": [],
 "paro": "12:00",
 "folga": "Wednesday afternoon"
}

The days are: seg, ter, qua, qui, sex, sab, dom.
