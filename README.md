# Rompemuros

Juego original de romper bloques hecho con JavaScript y `<canvas>`, sin dependencias, sin módulos y sin paso de compilación.

## Cómo jugar

Abre `index.html` en un navegador. No hace falta instalar nada ni levantar un servidor.

### Controles

| Acción | Teclas |
| --- | --- |
| Mover la paleta | Flechas izquierda y derecha, o el ratón |
| Sacar la pelota / continuar / reiniciar | Espacio o clic izquierdo |
| Pausar y reanudar | `P` |
| Silenciar y reactivar el sonido | `M` |

### Reglas

- La pelota empieza pegada a la paleta y sale hacia arriba con un ángulo aleatorio de entre 20° y 60° respecto a la vertical.
- Cada bloque se rompe de un golpe y suma 10 puntos.
- Tienes 3 vidas. Si la pelota cae, pierdes una y vuelve a la paleta.
- Hay 3 niveles. Al superar uno aparece «Nivel N superado» y, con Espacio o clic, se carga el siguiente. Los puntos y las vidas se conservan.
- Ganas al superar el nivel 3. La puntuación máxima es 1200 puntos.
- Tras ganar o perder, Espacio o clic reinicia la partida en el nivel 1, con 3 vidas y 0 puntos.

### Niveles

| Nivel | Dibujo | Bloques | Velocidad de la pelota |
| --- | --- | --- | --- |
| 1 | Muro completo | 60 | 360 px/s |
| 2 | Pirámide | 30 | 410 px/s |
| 3 | Damero | 30 | 460 px/s |

Los colores dependen de la fila. De arriba abajo son rojo, amarillo, cian, magenta, rosa y verde.

### Sonido

- `assets/sounds/ball-bounce.mp3` suena en los rebotes contra paredes, techo y paleta.
- `assets/sounds/break-sound.mp3` suena al romper un bloque.
- Las melodías de victoria y derrota se generan con la Web Audio API. No hay archivos de audio para ellas.
- El navegador bloquea el audio hasta la primera tecla o clic, así que antes de esa interacción no suena nada.

## Estructura del proyecto

```text
.
├── index.html              # Canvas de 800×600; carga spritesheet.js y game.js
├── styles.css              # Estilos de la página
├── game.js                 # Todo el juego: niveles, estado, entrada, colisiones, sonido y dibujo
├── assets/
│   ├── spritesheet.js       # Capa de dibujo: loadSpritesheet, drawSprite, drawFrame, explosiones
│   ├── spritesheet-breakout.png
│   └── sounds/
│       ├── ball-bounce.mp3
│       └── break-sound.mp3
└── specs/                  # Especificaciones de cada funcionalidad
```

### Cómo funciona

- `game.js` usa variables globales del navegador, igual que `assets/spritesheet.js`.
- El juego corre en un bucle de `requestAnimationFrame` que llama a `update(dt)` y después a `draw()`. El tiempo entre frames se limita a 1/30 s para que la pelota no atraviese bloques.
- Los niveles se definen en `LEVELS`, dentro de `game.js`. Cada fila es un texto de 10 caracteres en el que `#` es un bloque y `.` un hueco.
- Al romperse, cada bloque muestra una animación de 10 fotogramas que dura 400 ms (`EXPLOSION_FRAMES` y `EXPLOSION_DURATION` en `assets/spritesheet.js`).

## Especificaciones

El comportamiento del juego está especificado en `specs/`:

| Spec | Contenido | Estado |
| --- | --- | --- |
| [01-mvp-rompemuros](specs/01-mvp-rompemuros.md) | Nivel jugable, vidas, puntos, pausa, sonidos y explosiones | Implementado |
| [02-animacion-rotura-bloques](specs/02-animacion-rotura-bloques.md) | Animación de rotura completa y visible | Implementado |
| [03-niveles-y-sonidos](specs/03-niveles-y-sonidos.md) | Tres niveles, melodías de victoria y derrota, y silencio con `M` | Implementado |

### Flujo de trabajo con specs

Las funcionalidades grandes se especifican antes de programarlas, con dos skills de Claude Code que viven en `.agents/skills/`:

1. `/spec <descripción>` hace preguntas y escribe `specs/NN-slug.md` en estado `Draft`. No escribe código.
2. La persona que mantiene el proyecto revisa el spec y cambia su estado a `Approved`.
3. `/spec-impl NN-slug` lo implementa paso a paso en una rama `spec-NN-slug`. Rechaza cualquier spec que no esté aprobado.

## Fuera del alcance actual

Todavía no hay power-ups, bloques resistentes o indestructibles, récord guardado, menús, control táctil ni control de volumen. Cada uno, si llega, tendrá su propio spec.
