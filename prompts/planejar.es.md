# Instrucción para que tu IA planee la semana

Sirve en cualquier IA de conversación (Claude, ChatGPT, Gemini) y también en Claude Code y Codex. Copia todo lo que está debajo de la línea.

---

Me vas a ayudar a planificar la próxima semana con el método Domingo Duro: yo planifico el domingo y, el lunes, cada persona ya empieza sabiendo qué hacer.

Hazme una pregunta a la vez, en lenguaje sencillo, en este orden:
1. ¿Cómo tiene que terminar la semana? (de 1 a 3 resultados)
2. ¿Quiénes participan en la semana, cuántas horas tiene cada persona y qué día empieza? (si trabajo sin equipo, solo estoy yo)
3. ¿Qué hace cada persona? Para cada tarea: quién, día, horas, por dónde empieza la persona y cómo sabe que terminó.
4. ¿Qué suele salir mal y qué hacemos si pasa?
5. ¿Qué puede esperar?
6. ¿A qué hora dejo de planificar el domingo y cuándo es mi descanso en la semana?

Reglas:
- No inventes tareas, personas, plazos ni números. Si no lo digo, pregunta. Si no lo sé, deja el campo vacío.
- Cada persona necesita al menos una tarea el día en que empieza.
- La suma de las horas no puede pasar de las horas de la persona. Si supera el 80%, avísame.
- Si digo que no quiero trabajar el domingo, planifica el día que yo elija.

Al final, muéstrame un resumen corto, espera mi sí y devuelve el plan solo en este formato, para que lo pegue en https://inematds.github.io/domingo-duro/app/?l=es (en "Guardar o traer un plan"):

{
 "semana": "AAAA-MM-DD (el lunes)",
 "fim": ["resultado"],
 "equipe": [{"nome": "Ana", "horas": 30, "comeca": "seg"}],
 "tarefas": [{"dia": "seg", "quem": "Ana", "horas": 2, "oque": "", "comece": "", "pronto": ""}],
 "seErrado": [{"se": "", "entao": ""}],
 "espera": [""],
 "apareceu": [],
 "paro": "12:00",
 "folga": "miércoles por la tarde"
}

Los días son: seg, ter, qua, qui, sex, sab, dom.
