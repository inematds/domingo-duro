# Domingo Duro — planificación para una semana tranquila

[![Domingo Duro](guia/assets/banner-es.jpg)](https://inematds.github.io/domingo-duro/guia/es/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## Qué es

Quieres llegar al lunes con la semana decidida y cada persona ya trabajando. Domingo Duro es un kit gratuito con un planificador que se abre en el navegador: escribes cómo tiene que terminar la semana, quién hace qué y qué hacer si algo sale mal. Te muestra qué falta, suma las horas de cada quien y escribe el mensaje del lunes de cada persona. Sirve para un equipo pequeño o para quien trabaja sin equipo. Solo necesitas un navegador; la ayuda de la IA es opcional.

## 📖 Guía y planificador

- Guía completa: **https://inematds.github.io/domingo-duro/guia/es/**
- Planificador: **https://inematds.github.io/domingo-duro/app/?l=es**

## Pídeselo a tu IA

Copia el pedido de [`prompts/planejar.md`](prompts/planejar.md) y pégalo en la IA que ya usas. Te pregunta una cosa a la vez y te devuelve el plan listo para pegar en el planificador.

## Cuánto cuesta

La guía, el planificador y el kit son gratis, sin registro y sin cobro por uso. No se llama a ninguna API. Si quieres que una IA haga las preguntas, eso consume el límite del plan que ya tienes en ella; revisa el precio en el sitio oficial.

## Qué incluye el kit

Este kit sirve para que decidas la semana el domingo y entregues, el lunes, la tarea y la guía de cada persona. Para eso, recibes:

| Pieza | Para qué sirve |
|---|---|
| `app/` | el planificador: revisa el plan, suma las horas, escribe los mensajes, ayuda cuando alguien falta y cierra la semana |
| `prompts/planejar.md` | el pedido para que tu IA haga las preguntas y arme el plan |
| `exemplo/semana.json` | la semana inventada de una repostería con tres personas |
| `conferir.mjs` | las mismas reglas desde la terminal, para la IA o un técnico |
| `testes/` | 19 pruebas de las reglas |
| `PLAYBOOK.md` | cómo armar el kit desde cero |

## El proceso, de principio a fin

Quién lo hace: 🧠 tú · ⚙️ el planificador · 🤖 tu IA (opcional).

| # | Paso | Dónde | Quién |
|---|---|---|---|
| 1 | Decidir de uno a tres resultados para la semana | app, “El domingo” | 🧠 (o 🤖 con `prompts/planejar.md`) |
| 2 | Dar a cada persona tarea, día, horas, comienzo y final | app, “El domingo” | 🧠 |
| 3 | Escribir el “si algo sale mal”, la hora de terminar y el descanso | app, “El domingo” | 🧠 |
| 4 | Revisar qué falta y las horas | app, panel lateral; o `node conferir.mjs plano.json` | ⚙️ |
| 5 | Copiar el mensaje de cada persona y enviarlo el lunes | app, “El lunes”; o `node conferir.mjs plano.json --fichas fichas` | ⚙️ escribe · 🧠 envía |
| 6 | Marcar lo que quedó listo y pasar las tareas de quien faltó | app, “Durante la semana” | 🧠 |
| 7 | Decidir qué hacer con cada pendiente y abrir la semana siguiente | app, “Al final de la semana” | 🧠 |

---

## Instalación técnica

Para usarlo no hay que instalar nada. Para ejecutar tu propia copia:

```bash
git clone https://github.com/inematds/domingo-duro
cd domingo-duro
```

Abre `app/index.html` en el navegador. Funciona sin servidor y sin internet (sin internet, solo cambia la tipografía).

Desde la terminal, con Node.js 20 o más reciente (probado con la versión 24, en Linux):

```bash
node conferir.mjs exemplo/semana.json --fichas fichas              # guarda un mensaje por persona
node conferir.mjs exemplo/semana.json --idioma en                  # avisos en inglés (o es)
```

Salida `0` = listo para el lunes, `1` = falta algo (y no se guarda ningún mensaje), `2` = archivo u opción incorrectos.

### Cómo funciona por dentro

- `app/motor.js`: todas las reglas, sin interfaz. El navegador, la terminal y las pruebas usan este mismo archivo.
- `app/pagina.js`: la interfaz. El plan se queda en el `localStorage` del navegador; no se envía nada.
- `textos/pt.json`, `en.json`, `es.json`: todos los textos. ¿Los modificaste? Ejecuta `node testes/montar.mjs` para volver a generar `app/textos.js` y el ejemplo.
- Reglas que son una decisión del kit, no una medida científica: hasta 3 resultados por semana y aviso por encima del 80% de las horas (`MAX_FIM` y `RESERVA`, al inicio de `motor.js`).

### Formato del plan

Consulta [`exemplo/semana.json`](exemplo/semana.json). Los nombres de los campos y los días (`seg` a `dom`) están en portugués en los tres idiomas.

### Pruebas

```bash
node --test testes/motor.test.mjs
```

### Privacidad

El `.gitignore` deja fuera del repositorio las carpetas `semanas/` y `fichas/` y los planes descargados. No subas un plan real a un repositorio público.

## Licencia

MIT. Kit de [INEMA.CLUB](https://inema.club), abierto y gratuito.
