# SPEC 02 — Animación de rotura de bloques visible

> **Status:** Implementado
> **Depends on:** SPEC 01
> **Date:** 2026-12-14
> **Objective:** Hacer que la rotura de cada bloque se vea claramente, con la secuencia completa del spritesheet durante 400 ms.

## Por qué existe este spec

El SPEC 01 ya anima la rotura, pero casi no se aprecia.
La animación dura 150 ms y solo usa los 4 últimos fotogramas, que son partículas muy tenues.
El spritesheet tiene 10 fotogramas de rotura por color, desde las primeras grietas hasta las últimas partículas.

## Scope

**In:**

- `EXPLOSION_FRAMES`, en `assets/spritesheet.js`, pasa de 4 a 10 fotogramas por color.
- `EXPLOSION_DURATION`, en el mismo archivo, pasa de 150 a 400 ms.
- En `game.js`, el mensaje de victoria espera a que termine la última animación.
- En `game.js`, Espacio y clic no reinician la partida ganada hasta que aparece ese mensaje.

**Out of scope (for future specs):**

- Bloques resistentes o que aguantan varios golpes.
- Bloques indestructibles.
- Partículas generadas por código, sacudida de pantalla u otros efectos.
- Sonidos nuevos o cambios en `break-sound.mp3`.
- Retrasar el mensaje de derrota.

## Data model

Este spec no añade estructuras ni campos nuevos.
Reutiliza `state.explosions` y `clock` del SPEC 01.

Cambian dos constantes de `assets/spritesheet.js`:

- `EXPLOSION_DURATION = 400`.
- `EXPLOSION_FRAMES[color]`: 10 fotogramas de 32×16, con `sx` de 64 a 352 en pasos de 32.

La fila `sy` de cada color no cambia:

| Color | `sy` |
| --- | --- |
| `red` | 176 |
| `cyan` | 192 |
| `green` | 208 |
| `magenta` | 224 |
| `yellow` | 240 |
| `hotpink` | 256 |
| `gray` | 176 (reutiliza `red`) |

El fotograma con `sx: 32` es el bloque intacto y no forma parte de la animación.

## Implementation plan

1. En `assets/spritesheet.js`, ampliar `EXPLOSION_FRAMES` a los 10 fotogramas por color. Prueba: cada bloque roto muestra grietas, fragmentos y partículas.
2. En `assets/spritesheet.js`, subir `EXPLOSION_DURATION` a 400. Prueba: la rotura se sigue a simple vista.
3. En `game.js`, dibujar el mensaje de victoria solo cuando `state.explosions` esté vacío. Prueba: el último bloque termina de romperse antes del mensaje.
4. En `game.js`, hacer que `pressAction` no reinicie una partida ganada mientras queden explosiones. Prueba: pulsar Espacio durante la última rotura no hace nada.

## Acceptance criteria

- [x] Al abrir `index.html` no hay errores en la consola.
- [x] Cada bloque roto muestra, en orden, grietas, fragmentos y partículas de su propio color.
- [x] La animación dura 400 ms y después no queda ningún resto en pantalla.
- [x] La pelota rebota en el instante del golpe y puede atravesar el hueco mientras dura la animación.
- [x] Cada bloque sigue cayendo de un golpe y suma exactamente 10 puntos.
- [x] Varios bloques rotos seguidos se animan a la vez, cada uno a su ritmo.
- [x] Al pausar con `P` las animaciones se congelan, y al reanudar continúan donde estaban.
- [x] El mensaje de victoria aparece cuando termina la animación del último bloque.
- [x] Espacio y clic no reinician la partida ganada antes de que aparezca el mensaje.
- [x] Tras aparecer el mensaje, Espacio o clic reinicia como en el SPEC 01.
- [x] El mensaje de derrota sigue apareciendo al instante.

## Decisions

- **Sí:** mejorar la animación. **No:** bloques resistentes en este spec.
- **Sí:** usar solo los sprites de `assets/spritesheet-breakout.png`. **No:** crear imágenes o efectos nuevos.
- **Sí:** los 10 fotogramas. **No:** empezar a mitad de la secuencia, porque se perderían las grietas.
- **Sí:** 400 ms. **No:** 250 ms, por rápido, ni 600 ms, porque acumula restos en pantalla.
- **Sí:** esperar a la última explosión antes del mensaje de victoria.
- **Sí:** editar las constantes en `assets/spritesheet.js`, donde ya viven. **No:** sobrescribirlas desde `game.js`, que dejaría dos definiciones.
- **Sí:** el estado pasa a `won` al romper el último bloque, como hasta ahora. Solo esperan el mensaje y el reinicio. **No:** añadir un estado nuevo.

## What is **not** in this spec

- Bloques resistentes o indestructibles.
- Efectos generados por código.
- Sonidos nuevos.

Cada uno, si llega, va en su propio spec.
