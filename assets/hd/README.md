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


## Corrección visual y compatibilidad (noviembre 2026)

El motor reconstruye el atlas original con `repairHDAtlas()` al cargarlo:
- Recorta cada celda usando su transparencia y centra los personajes en un margen seguro, evitando cortar extremidades contra celdas vecinas.
- Alinea los pies visuales con la plataforma sin modificar las cajas de colisión.
- Reemplaza temporalmente poses contaminadas de enemigos y jefes por variantes de su pose completa. No deben confundirse con una animación nueva de ataque.
- En acciones complejas (ataque, daño, advertencia, muerte, etc.), conserva las secuencias originales completas cuando no existe un equivalente HD fiable.
- Utiliza el mismo atlas saneado para los retratos de diálogos.

Además, las cinco texturas de mundo se dibujan desde `assets/hd/tiles_{pueblo,colmado,monte,rio,montana}.svg`. Las hojas PNG originales permanecen como respaldo si un navegador no admite esos SVG.

**Limitación:** los fotogramas reconstruidos de monstruos no son 100 % animaciones HD redibujadas cuadro por cuadro. Para sustituirlos completamente aún hace falta ilustrar y revisar cada movimiento individual de esos personajes.

## Auditoría visual de celdas (revisión posterior)

La inspección del atlas renderizado en navegador reveló que las celdas HD del **perro** mezclan su silueta con otro personaje. No basta con recortar o recentrar una celda: los píxeles incorrectos ya forman parte de la misma figura.

- Se deshabilitó la utilización de las poses HD contaminadas del perro.
- El perro vuelve a utilizar **su hoja PNG original con las animaciones completas**; no se eliminó del juego.
- En enemigos y jefes con una sola pose HD útil, los movimientos, ataques, advertencias, daño y muerte ahora utilizan sus **animaciones PNG originales completas**, no copias desplazadas de una pose.
- Las poses HD fiables permanecen disponibles. `__PIPO_DEBUG.hdFallbacks` permite comprobar las exclusiones de calidad.
- **Pendiente:** redibujar y sustituir la hoja del perro y las animaciones HD individuales que todavía falten. No deben etiquetarse como completadas hasta que pasen una revisión visual.

La auditoría visual es necesaria además de los chequeos técnicos de dimensiones: una imagen puede tener transparencia correcta y no salirse del atlas, pero contener dos personajes mezclados.
