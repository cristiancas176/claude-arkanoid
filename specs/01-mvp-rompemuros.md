# SPEC 01 — MVP jugable de Rompemuros

> **Status:** Implementado
> **Depends on:** —
> **Date:** 2026-12-13
> **Objective:** Crear un nivel jugable en canvas donde el jugador usa la paleta y la pelota para romper todos los bloques, con vidas, puntos, victoria y derrota.

## Por qué existe este spec

El repositorio solo tiene assets, así que este spec crea la base del juego.
Rompemuros es un juego original de romper bloques, no una copia de Arkanoid: tiene nombre y nivel propios.

## Scope

**In:**

- `index.html`, `styles.css` y `game.js` en la raíz, en JavaScript sin módulos ni dependencias.
- Los assets de `assets/assets/` se mueven a `assets/`, y se borran `assets/__MACOSX/` y los `.DS_Store`.
- Canvas de 800×600.
- Un nivel con un muro de 10 columnas × 6 filas, un color por fila.
- Paleta controlada con las flechas izquierda y derecha y con el ratón.
- Pelota con rebote simple y velocidad constante.
- La pelota empieza pegada a la paleta y se lanza con Espacio o clic, con un ángulo aleatorio.
- 3 vidas, 10 puntos por bloque y marcador en pantalla.
- Estados de victoria y derrota, con reinicio con Espacio o clic.
- Pausa con la tecla `P`.
- Sonidos de rebote y de rotura.
- Animación de explosión al romper un bloque.

**Out of scope (for future specs):**

- Varios niveles.
- Power-ups.
- Récord guardado u otra persistencia.
- Pantalla de título y menús.
- Control táctil y escalado del canvas.
- Bloques resistentes o indestructibles.
- Aceleración de la pelota y ángulo según el punto de impacto.
- Música y control de volumen.

## Data model

Todo el estado vive en memoria, en `game.js`.

```js
const state = {
  phase: 'serve', // 'serve' | 'playing' | 'paused' | 'won' | 'lost'
  score: 0,
  lives: 3,
  paddle: { x: 319, y: 560, w: 162, h: 14 },
  ball: { x: 392, y: 544, w: 16, h: 16, vx: 0, vy: 0 },
  blocks: [ /* { x, y, w: 64, h: 32, color, alive } */ ],
  explosions: [ /* { x, y, w, h, color, startTime } */ ],
};
```

Convenciones:

- El origen está arriba a la izquierda, y `x`, `y` son la esquina superior izquierda.
- Las velocidades son en píxeles por segundo y el movimiento usa el tiempo entre frames.
- Velocidad de la pelota: 360 px/s. Velocidad de la paleta con teclado: 500 px/s.
- Ángulo de saque: siempre hacia arriba, entre 20° y 60° respecto a la vertical, a izquierda o derecha al azar.
- Muro: bloques de 64×32 sin separación, desde `x = 80`, `y = 60`.
- Colores por fila, de arriba abajo: `red`, `yellow`, `cyan`, `magenta`, `hotpink`, `green`.

## Implementation plan

1. Mover el contenido de `assets/assets/` a `assets/` y borrar `assets/__MACOSX/` y los `.DS_Store`. Prueba: existe `assets/spritesheet-breakout.png`.
2. Crear `index.html`, `styles.css` y `game.js` con el canvas, la carga del spritesheet y el bucle de juego. Prueba: al abrir `index.html` se ven la paleta y la pelota.
3. Añadir el movimiento de la paleta con teclado y ratón, limitado a los bordes del canvas. La pelota la sigue en estado `serve`. Prueba: la paleta se mueve con ambos.
4. Añadir el saque con Espacio o clic y los rebotes en paredes, techo y paleta. Si la pelota cae, vuelve a `serve`. Prueba: se puede mantener la pelota en juego.
5. Crear el muro y la colisión con los bloques: el bloque desaparece y la pelota rebota en el eje del lado golpeado. Como máximo se rompe un bloque por frame. Prueba: se rompen bloques de uno en uno.
6. Añadir puntos, vidas y marcador en el canvas. Prueba: cada bloque suma 10 y cada caída resta una vida.
7. Añadir los estados `won` y `lost`, sus mensajes y el reinicio. Prueba: se puede perder y volver a empezar.
8. Añadir la pausa con `P`. Prueba: el juego se congela y se reanuda donde estaba.
9. Añadir los dos sonidos: `ball-bounce.mp3` en paredes, techo y paleta, y `break-sound.mp3` al romper un bloque. Prueba: se oyen.
10. Añadir la explosión con `EXPLOSION_FRAMES` durante `EXPLOSION_DURATION` ms. Prueba: cada bloque roto se anima y desaparece.

## Acceptance criteria

- [x] Al abrir `index.html` no hay errores en la consola.
- [x] Se ven 60 bloques en 6 filas de colores distintos.
- [x] La paleta se mueve con las flechas y con el ratón, y nunca sale del canvas.
- [x] La pelota sigue a la paleta hasta que se pulsa Espacio o se hace clic.
- [x] La pelota sale hacia arriba, y el ángulo cambia entre saques.
- [x] La pelota rebota en paredes, techo, paleta y bloques.
- [x] Cada bloque desaparece de un golpe y suma exactamente 10 puntos.
- [x] Cuando la pelota cae, se resta una vida y la pelota vuelve a la paleta.
- [x] Al perder la tercera vida aparece el mensaje de derrota.
- [x] Al romper el bloque número 60 aparece el mensaje de victoria con 600 puntos.
- [x] Tras ganar o perder, Espacio o clic reinicia con 3 vidas, 0 puntos y el muro completo.
- [x] `P` pausa y reanuda la partida sin mover ni perder la pelota.
- [x] Suena `ball-bounce.mp3` en los rebotes y `break-sound.mp3` al romper un bloque.
- [x] Cada bloque roto muestra su animación de explosión.

## Decisions

- **Sí:** JavaScript sin módulos ni dependencias, porque `spritesheet.js` usa variables globales.
- **Sí:** mover los assets a `assets/`. No: editar la ruta dentro de `spritesheet.js`.
- **Sí:** teclado y ratón. No: táctil, que obliga a escalar el canvas.
- **Sí:** un nivel, 3 vidas y puntos. No: varios niveles ni récord guardado en el MVP.
- **Sí:** rebote simple. No: ángulo según el impacto ni aceleración.
- **Sí:** ángulo de saque aleatorio. No: ángulo fijo ni según el movimiento de la paleta.
- **Sí:** todos los bloques caen de un golpe.
- **Sí:** sonidos, explosiones y pausa. No: power-ups, que merecen su propio spec.
- **Sí:** nombre propio, Rompemuros.
- **Valores ajustables:** velocidades, rango de ángulo, tamaño y posición de bloques, orden de colores y tecla de pausa son propuestas de este spec para revisar antes de aprobarlo.

## Risks

| Riesgo | Mitigación |
| --- | --- |
| Con rebote simple, la pelota puede repetir una trayectoria que no toca los últimos bloques. | El ángulo aleatorio solo cambia al sacar de nuevo. Si ocurre al probar, ajustar el rebote en otro spec. |
| La pelota atraviesa un bloque o la paleta si un frame tarda demasiado. | Limitar el tiempo entre frames a un máximo de 1/30 s. |
| El navegador bloquea el audio antes de una interacción. | El primer sonido ocurre después del saque, que requiere tecla o clic. |

## What is **not** in this spec

- Varios niveles.
- Power-ups.
- Persistencia.
- Menús.
- Control táctil.

Cada uno, si llega, va en su propio spec.
