# R4.0 — candidato cartoon pixel art

Arte extraído de una de las láminas generadas como referencia al estilo solicitado: cabeza grande, formas redondeadas y proporciones compactas. El PNG real versionado en esta rama tiene 12 poses (reposo, caminar, correr), 160 × 120 px, celdas de 40 × 40, paleta indexada. No son las animaciones completas solicitadas.

- Vista previa jugable: `/?art=r4`. Solo Pipo en reposo, marcha y carrera. Otros estados y actores conservan el arte actual, por lo que se verá un cambio de estilo al saltar/atacar. La carga y selección del atlas es explícita, no modifica la producción normal ni las partidas guardadas.
- Pruebas: archivo PNG decodificado, SHA exacto, bordes transparentes, poses distintas. Se añade una prueba de Chromium para confirmar render hits y capturar el candidato. No se afirma que CI haya pasado hasta comprobarlo.
- Paquete local separado preparado en el chat: 25 diseños base, 177 poses candidatas agrupadas en 101 estados, 29 GIF y visor. No se ha transferido ese paquete completo a GitHub. Variaciones entre referencias, efectos incrustados y secuencias incompletas requieren revisión y redibujo.
- Puerta artística no aprobada. No se toca IA, muerte, combate, hitboxes ni mapas en este PR. No activar por defecto ni fusionar automáticamente.
