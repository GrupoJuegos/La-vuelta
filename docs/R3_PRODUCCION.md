# R3.0 — etapa artística 01: Pipo

Base: PR #17 fusionado, CI de main correcto. Se añade un atlas PNG real independiente de V8/R1.2, con cabeza, vestimenta y articulaciones nuevas dibujadas sobre una cuadrícula de píxeles, sin reutilizar recortes anteriores. 540 fotogramas, 48 clips, 338 imágenes distintas en total; 202 son repetidas entre estados o dentro de ciclos. Es un candidato, no una aprobación artística completa.

- `assets/r3/characters/pipo/pipo.png`: 2880 × 3888, celdas 144 × 144 con margen transparente, rejilla de 72 × 72 escalada 2x sin suavizado.
- `source.mjs`: fuente reproducible del arte y PNG.
- `assets/r3/manifests/pipo.json`: secuencias, FPS, anclajes y límites por celda.
- `assets/r3/previews/pipo-contact.png`: 96 muestras de 12 secuencias, revisadas visualmente. La primera versión tenía recortes; se amplió el margen hasta obtener 0 bordes, 0 celdas vacías y 0 operaciones fuera del área.
- `assets/r3/characters/pipo/preview.html`: visor independiente para revisar las 48 secuencias. No se activa en el juego.
- `tests/r3-pipo.mjs`: comprobación de reproducción exacta del PNG, cobertura de estados, transparencia y recorte sobre imagen decodificada.

## Puerta de calidad

Se mantiene cerrada: falta revisar los 540 fotogramas visualmente, mejorar poses repetidas y transiciones (en especial muerte, agachado, locomoción), comprobar visor en Chromium, y aprobar escala y anclajes sobre la física real. No hay archivos individuales exportados ni GIF por secuencia todavía. No se modifica game.js, IA, colisiones, escenarios ni producción. El inventario JSON cubre manifiesto nativo + río + caimán; fondos, tiles, escenas y estados extra de otros atlas todavía requieren inventario.

Siguiente paso de esta fase: pulir Pipo hasta aprobación, después NPC, enemigos, jefes, efectos y recursos. No adelantar IA/hitboxes antes de completar la fase artística.
