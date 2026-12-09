# R4.0 — candidato cartoon pixel art

Arte extraído de una de las láminas generadas como referencia al estilo solicitado: cabeza grande, formas redondeadas y proporciones compactas. El PNG real versionado en esta rama tiene 12 poses (reposo, caminar, correr), 160 × 120 px, celdas de 40 × 40, paleta indexada. No son las animaciones completas solicitadas.

- Vista previa jugable: `/?art=r4`. Solo Pipo en reposo, marcha y carrera. Otros estados y actores conservan el arte actual, por lo que se verá un cambio de estilo al saltar/atacar. La carga y selección del atlas es explícita, no modifica la producción normal ni las partidas guardadas.
- Pruebas: archivo PNG decodificado, SHA exacto, bordes transparentes, poses distintas. Se añade una prueba de Chromium para confirmar render hits y capturar el candidato. No se afirma que CI haya pasado hasta comprobarlo.
- Paquete local separado preparado en el chat: 25 diseños base, 177 poses candidatas agrupadas en 101 estados, 29 GIF y visor. No se ha transferido ese paquete completo a GitHub. Variaciones entre referencias, efectos incrustados y secuencias incompletas requieren revisión y redibujo.
- Puerta artística no aprobada. No se toca IA, muerte, combate, hitboxes ni mapas en este PR. No activar por defecto ni fusionar automáticamente.


## R4.1 — corrección del comportamiento visual de Pipo
R4 activo por defecto sin parámetro de URL. `?art=v8` vuelve al estilo anterior; `?art=r12&complete=r12` sigue siendo independiente. Se esperan ambas páginas antes de iniciar el menú. Se versionan 34 PNG key poses adicionales extraídas del paquete original y reducidas a 32 px con paleta de 16 colores, fondo transparente, eliminación de sombras y agua cian. Con las 12 poses anteriores son 46 imágenes fuente. 49 estados mapeados, incluidas todas las animaciones nativas y de río de Pipo; estados sin secuencia exclusiva reutilizan poses R4 de forma explícita. Ataque alineado temporalmente a .22s, no se recalibran las cajas de daño. Menú, partida y final usan el candidato. Comparadores V8 siguen disponibles. Falta pulir animaciones individuales, especialmente ataque/daño/muerte acuáticos, y sustituir NPC/enemigos/jefes. No se altera IA ni hitboxes. Pruebas de PNG y Chromium ampliadas; ejecución de CI pendiente.
