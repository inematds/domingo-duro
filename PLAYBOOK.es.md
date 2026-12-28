# Playbook — construir Domingo Duro desde cero

**🇧🇷 [Português](PLAYBOOK.es.md) · 🇺🇸 [English](PLAYBOOK.en.md) · 🇪🇸 [Español](PLAYBOOK.es.md)**

## 1. Qué vas a construir

Un planificador semanal que se abre en el navegador, dice qué le falta al plan y escribe el mensaje del lunes de cada persona. Las mismas reglas se ejecutan en la terminal, para que tu IA revise un plan.

```mermaid
flowchart LR
  A[Plan: archivo JSON] --> M[motor.js: las reglas]
  T[textos: pt, en, es] --> M
  M --> P[Página en el navegador]
  M --> C[conferir.mjs en la terminal]
  M --> E[Pruebas]
  P --> S[Mensaje de cada persona]
  C --> S
```

## 2. Antes de empezar

- Node.js 20 o más reciente (probado con el 24, en Linux) y un navegador.
- Claude Code o Codex, si quieres que la IA escriba los archivos. Consume el límite de tu plan; el precio está en el sitio oficial.
- Ninguna clave, ninguna API, ningún paquete por instalar.
- El kit listo al lado, para comparar: `git clone https://github.com/inematds/domingo-duro kit`

## 3. El árbol final

```
meu-planejador/
├── app/
│   ├── motor.js      reglas, sin pantalla y sin internet
│   ├── textos.js     generado a partir de textos/
│   ├── pagina.js     la pantalla
│   └── index.html    la página y el estilo
├── textos/           pt.json, en.json, es.json
├── exemplo/          semana.json, generado
├── testes/           montar.mjs y motor.test.mjs
├── prompts/          planejar.md, el pedido para la IA
└── conferir.mjs      las reglas desde la terminal
```

## 4. Pasos

Cada paso tiene el pedido para que la IA escriba y el comando para usar el archivo del kit. Elige uno de los dos.

### Paso 1 — La carpeta y los textos (🧠 tú)

```bash
mkdir -p meu-planejador && cd meu-planejador
mkdir -p app textos exemplo testes prompts
cp ../kit/textos/*.json textos/
```

Empieza por los textos, no por el código: te obligan a decidir qué exige el planificador. La parte que manda es `conferir`, en `textos/pt.json`.

Comprobación: `ls textos` → `en.json  es.json  pt.json`

### Paso 2 — El motor de reglas (🤖 Claude Code o Codex)

> Escribe `app/motor.js`, que funcione en el navegador y en Node, sin dependencias. Recibe un plan (`semana`, `fim`, `equipe`, `tarefas`, `seErrado`, `espera`, `apareceu`, `paro`, `folga`) y tiene las funciones: `normaliza` (acepta un plan hecho por una IA y deja vacío lo que falta, sin inventar), `conferir` (lista de `falta` y `aviso`, con los códigos de `textos/pt.json`), `mensagem` (el texto del lunes de una persona), `faltou` (lo que quedó pendiente y quién tiene horas), `balanco` y `proximaSemana` (nada pasa sin una decisión). Reglas: hasta 3 resultados; toda tarea tiene responsable, día, horas, comienzo y fin; cada persona tiene una tarea el día en que empieza; recibir más horas de las que la persona tiene es `falta`, más del 80% es `aviso`.

O usa el del kit: `cp ../kit/app/motor.js app/`

Comprobación: `node -e "const M=require('./app/motor.js');console.log(M.conferir(M.vazio()).length)"` → `6`

### Paso 3 — Las pruebas, antes de la pantalla (🤖)

> Escribe `testes/motor.test.mjs` con `node:test`. Cubre: la fecha del próximo lunes; el ejemplo completo en los tres idiomas; cada tipo de faltante, uno a la vez; horas en el límite; un plan mal hecho por la IA; quién está fuera; y la semana que no se cierra sin una decisión.

O usa los del kit: `cp ../kit/testes/*.mjs testes/ && cp ../kit/conferir.mjs .`

```bash
node testes/montar.mjs                    # genera app/textos.js y exemplo/semana.json
node --test testes/motor.test.mjs
```

Comprobación: la salida termina con `pass 19` y `fail 0`.

### Paso 4 — El revisor de terminal (⚙️ script)

```bash
node conferir.mjs exemplo/semana.json --fichas fichas
```

Comprobación: `✓ Pronto para a segunda` (Listo para el lunes) y tres archivos en `fichas/`. Borra el texto del campo `pronto` de una tarea del ejemplo y vuelve a ejecutarlo: señala la tarea y no graba nada.

### Paso 5 — La pantalla (🤖)

> Escribe `app/index.html` y `app/pagina.js` con cuatro pestañas: El domingo, El lunes, Durante la semana y Al final de la semana. Todas las reglas vienen de `motor.js` y todos los textos de `textos.js`. El plan se guarda en `localStorage`. El texto que se escribe entra en la pantalla con `textContent`, nunca como HTML. Escribir no puede volver a dibujar la pantalla, porque la persona pierde el campo. El ejemplo no puede sobrescribir el plan de la persona.

O usa la del kit: `cp ../kit/app/index.html ../kit/app/pagina.js app/`

Comprobación: abre `app/index.html`, toca “Ver un ejemplo listo” y después “Ver los mensajes del lunes”. Aparecen Carla, Ana y Bruno.

### Paso 6 — El pedido para la IA (🧠)

```bash
cp ../kit/prompts/planejar.md prompts/
```

Pega el pedido en una IA, responde las preguntas y pega el plan en “Guardar o traer un plan”.

Comprobación: el planificador muestra tu semana, o la lista de lo que la IA dejó vacío.

### Paso 7 — Publicar (🧠)

Crea un repositorio en GitHub, copia `.github/workflows/pages.yml` del kit, elige “GitHub Actions” en Settings → Pages y haz el push. Antes, revisa que no se vaya ningún plan real: `git status`.

## 5. Programación automática

No hay: el kit no ejecuta nada solo. Pon un recordatorio en tu celular para el domingo.

## 6. Cuando algo salga mal

| Señal | Causa | Solución |
|---|---|---|
| El campo siguiente pierde el foco al escribir un nombre | la pantalla se volvía a dibujar con cada nombre | actualizar solo la lista de “Quién” |
| La persona que faltó traba los mensajes de las demás | la regla exigía tarea a quien está fuera | marcar a la persona como fuera de la semana |
| “No reconocí ningún plan ahí” | la IA devolvió texto sin el JSON | pide de nuevo “solo en el formato del kit” |
| La prueba `os arquivos gerados estão em dia` (los archivos generados están al día) falla | cambiaste algo en `textos/` y no lo generaste | `node testes/montar.mjs` |

## 7. Próximos pasos

- Otro idioma: un archivo nuevo en `textos/` y su código en `montar.mjs`, `pagina.js` y `conferir.mjs`.
- Otra regla: cambia `MAX_FIM` o `RESERVA` al inicio de `motor.js` y ajusta la prueba.
- Otro uso (grupo de clase, familia, obra): cambia los textos y el ejemplo; el motor sigue igual.
