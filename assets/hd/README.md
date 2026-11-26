# Recursos HD — La Vuelta de Pipo

Estos recursos provienen de las imágenes pixel art generadas para el rediseño del videojuego.

## Atlas de personajes

- `characters.webp`: hoja de **720 × 1428 píxeles**, 10 columnas × 17 filas, cada celda de 72 × 84 píxeles.
- Las filas siguen este orden: `pipo`, `mama`, `dueno`, `pescador`, `vendedor`, `vecino`, `gato`, `gallina`, `perro`, `mono`, `abeja`, `planta`, `roca`, `gallinagigante`, `radioloco`, `monogigante`, `abejagigante`.
- Pipo utiliza 10 poses diferentes; los otros 16 personajes utilizan tres poses extraídas de las imágenes generadas.
- El motor selecciona poses en `hdFrameIndex()` (`src/game.js`). Las animaciones que todavía no tienen pose HD y los personajes no incluidos conservan los sprites PNG originales.
- El ancho/alto visual se ajusta a `manifest` y `VISUAL_METRICS`, **sin modificar la caja de colisión** del actor.
- Si falla WebP se intenta decodificar el atlas compacto de `src/hd_sprites_data.js`, y si tampoco está disponible se utilizan los sprites originales.

## Mando táctil

- `controls.webp`: tres celdas de 128 × 128 píxeles con cruceta, botón A y botón B.
- Se usa exclusivamente como fondo decorativo de botones HTML reales, para mantener sus áreas táctiles, interacción simultánea, etiquetas accesibles y navegación con teclado.

## Limitaciones y próximas mejoras

Los sprites nuevos están **integrados pero todavía no contienen todas las fases de animación propias de cada personaje**. Para lograr ciclos completos por acción faltan más fotogramas coherentes, sin fondos ni solapamientos. Hay enemigos secundarios y objetos que todavía emplean recursos de la versión anterior. El juego conserva cinco mundos y sus colisiones originales.
