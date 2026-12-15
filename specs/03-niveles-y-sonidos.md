# SPEC 03 — Tres niveles y sonidos de final de partida

> **Status:** Implementado
> **Depends on:** SPEC 01, SPEC 02
> **Date:** 2026-12-14
> **Objective:** Convertir la partida en una progresión de 3 niveles con dibujo y velocidad propios, con sonidos de victoria y derrota y la opción de silenciar.

## Por qué existe este spec

El SPEC 01 deja un único nivel y la partida acaba al romper el primer muro.
Tampoco suena nada al ganar o perder.

## Scope

**In:**

- 3 niveles: muro completo, pirámide y damero.
- La pelota va más rápida en cada nivel.
- Mensaje de nivel superado en los niveles 1 y 2, y Espacio o clic para cargar el siguiente.
- Los puntos y las vidas se conservan entre niveles.
- Victoria al superar el nivel 3.
- Tras ganar o perder, el reinicio vuelve al nivel 1.
- Número de nivel en el marcador.
- Sonidos de victoria y derrota generados con Web Audio API.
- Tecla `M` para silenciar y reactivar todos los sonidos.

**Out of scope (for future specs):**

- Bloques resistentes o indestructibles.
- Power-ups.
- Música de fondo y control de volumen.
- Sonidos de perder una vida y de nivel superado.
- Récord guardado, preferencia de silencio guardada u otra persistencia.
- Selector de nivel, pantalla de título y menús.
- Indicador de silencio en pantalla.

## Data model

Los niveles se definen en `game.js`.
Cada fila de `layout` es un texto de 10 caracteres: `#` es un bloque y `.` es un hueco.

```js
const LEVELS = [
  {
    // Muro: 60 bloques, el nivel actual
    speed: 360,
    layout: [
      '##########',
      '##########',
      '##########',
      '##########',
      '##########',
      '##########',
    ],
  },
  {
    // Pirámide: 30 bloques
    speed: 410,
    layout: [
      '....##....',
      '...####...',
      '..######..',
      '.########.',
      '##########',
    ],
  },
  {
    // Damero: 30 bloques
    speed: 460,
    layout: [
      '#.#.#.#.#.',
      '.#.#.#.#.#',
      '#.#.#.#.#.',
      '.#.#.#.#.#',
      '#.#.#.#.#.',
      '.#.#.#.#.#',
    ],
  },
];
```

Cambios en `state`:

```js
const state = {
  phase: 'serve', // añade 'cleared': nivel 1 o 2 superado, a la espera de Espacio o clic
  level: 0,       // índice en LEVELS; en pantalla se muestra level + 1
  muted: false,
  // score, lives, paddle, ball, blocks y explosions no cambian
};
```

Convenciones:

- `createBlocks(layout)` crea solo los bloques marcados con `#`.
- El color depende de la fila, con el orden de `ROW_COLORS` del SPEC 01.
- La posición y el tamaño de los bloques siguen siendo los de `WALL`.
- `LEVELS[state.level].speed` sustituye a la constante `BALL_SPEED`.
- La puntuación máxima es 1200: 120 bloques de 10 puntos.

Sonidos generados, con onda cuadrada y volumen bajo:

| Sonido | Notas (Hz) | Duración por nota |
| --- | --- | --- |
| Victoria | 523, 659, 784, 1047 | 120 ms |
| Derrota | 392, 330, 262, 196 | 180 ms |

## Implementation plan

1. En `game.js`, añadir `LEVELS` y `state.level`, y hacer que `createBlocks` y `serve` usen el nivel actual. Prueba: el nivel 1 se juega como antes, y cambiando a mano el valor inicial de `state.level` se ven la pirámide y el damero.
2. En `game.js`, añadir el estado `cleared`: al romper el último bloque de los niveles 1 y 2, mostrar «Nivel N superado» cuando terminen las explosiones, y con Espacio o clic cargar el siguiente con la pelota en la paleta. `won` queda para el nivel 3. Prueba: se avanza del nivel 1 al 3 conservando puntos y vidas.
3. En `game.js`, hacer que el reinicio vuelva al nivel 1. Prueba: perder en el nivel 2 y reiniciar muestra el muro completo, 3 vidas y 0 puntos.
4. En `game.js`, mostrar «Nivel: N» centrado en el marcador. Prueba: el número cambia al avanzar.
5. En `game.js`, generar los sonidos de victoria y derrota con un único `AudioContext`, creado tras la primera pulsación del jugador. El de derrota suena al perder la última vida y el de victoria cuando aparece el mensaje. Prueba: cada final suena una sola vez.
6. En `game.js`, añadir la tecla `M`, que afecta a los sonidos `.mp3` y a los generados. Prueba: con `M` no suena nada y al pulsarla otra vez vuelve el sonido.
7. Actualizar `CLAUDE.md` si su descripción del estado del proyecto queda desfasada. Prueba: lo que dice coincide con el repositorio.

## Acceptance criteria

- [x] Al abrir `index.html` no hay errores en la consola.
- [x] El nivel 1 tiene 60 bloques, el 2 es una pirámide de 30 y el 3 un damero de 30.
- [x] La pelota va a 360, 410 y 460 px/s en los niveles 1, 2 y 3.
- [x] El marcador muestra el número del nivel actual.
- [x] Al superar los niveles 1 y 2 aparece «Nivel N superado» cuando termina la última explosión.
- [x] Espacio y clic no cargan el siguiente nivel antes de que aparezca ese mensaje.
- [x] Tras el mensaje, Espacio o clic carga el siguiente nivel con la pelota pegada a la paleta, sin sacarla.
- [x] Los puntos y las vidas se conservan al cambiar de nivel.
- [x] Al superar el nivel 3 aparece el mensaje de victoria, y con todos los bloques rotos son 1200 puntos.
- [x] Tras ganar o perder, Espacio o clic vuelve al nivel 1 con 3 vidas y 0 puntos.
- [x] El sonido de victoria suena una vez, al aparecer el mensaje de victoria.
- [x] El sonido de derrota suena una vez, al perder la última vida.
- [x] Perder una vida que no sea la última no hace sonar la melodía de derrota.
- [x] `M` silencia y reactiva el rebote, la rotura, la victoria y la derrota.
- [x] El silencio se mantiene al cambiar de nivel y al reiniciar la partida.

## Decisions

- **Sí:** los niveles se distinguen por dibujo y velocidad. **No:** bloques duros o indestructibles, que cambian las reglas de colisión.
- **Sí:** 3 niveles y victoria. **No:** 5 niveles ni bucle infinito.
- **Sí:** muro, pirámide y damero a 360, 410 y 460 px/s. **No:** subidas más suaves de 25 px/s.
- **Sí:** mensaje y Espacio o clic entre niveles. **No:** avance automático ni cambio sin aviso.
- **Sí:** conservar puntos y vidas, y volver al nivel 1 al perder. **No:** recargar vidas ni reintentar el nivel.
- **Sí:** sonidos solo para victoria y derrota. **No:** pérdida de vida, nivel superado ni música de fondo.
- **Sí:** generar los sonidos por código. **No:** archivos de audio nuevos.
- **Sí:** silenciar con `M`, sin guardarlo. **No:** control de volumen.
- **Sustituye al SPEC 01:** el nivel único y la victoria con 600 puntos.
- **Valores propuestos:** el detalle de los dibujos, las notas y duraciones, los textos, la posición del número de nivel y el momento del sonido de victoria son propuestas de este spec para revisar antes de aprobarlo.

## Risks

| Riesgo | Mitigación |
| --- | --- |
| El navegador bloquea Web Audio antes de una interacción. | Crear o reanudar el `AudioContext` al pulsar tecla o hacer clic. Si falla, el juego sigue sin sonido. |
| Con rebote simple, la pelota puede tardar en alcanzar los últimos bloques, sobre todo en el damero. | El ángulo cambia en cada saque. Si ocurre al probar, ajustar el rebote en otro spec. |

## What is **not** in this spec

- Bloques resistentes o indestructibles.
- Power-ups.
- Música y volumen.
- Persistencia.
- Menús y selector de nivel.

Cada uno, si llega, va en su propio spec.
