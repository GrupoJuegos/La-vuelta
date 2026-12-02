# Río V4 — informe de verificación
Fecha: 2026-12-02
Commit funcional probado: 8c08f331885ec304362b770d47e570ed68fc16be
Pruebas: https://github.com/GrupoJuegos/La-vuelta/actions/runs/46995946064
Artefactos: https://github.com/GrupoJuegos/La-vuelta/actions/runs/46995946064/artifacts/15666537807

## Cambios
- src/game.js: agua nadable, flotación, ascenso y descenso, fondo sólido, salida a tierra, cámara y estados de animación independientes, mordida frontal sincronizada, efectos temporales limitados a 64.
- assets/hd/river/river-art-v4.webp y river-art-v4.json: atlas 1344 × 1792, celdas de 112 × 112, 184 celdas ocupadas (48 poses nuevas de Pipo, 82 celdas de cocodrilo articulado pixel art, 54 efectos), 26 clips y 7 familias de efectos. Carga diferida al Río. SHA-256: 0d0d67238dc03314cf538e8e2739be63bd5966b84945e71a5b71e88484e467d8.
- Muelle fijo del pescador, ruta submarina opcional de monedas, vegetación y peces decorativos. Corrientes visuales, no físicas. Sin oxígeno ni daño automático por agua.
- scripts/check.mjs, tests/smoke.js y tests/browser-qa.mjs: validación de archivo y celdas, física, entrada/salida, mordida y regresión de campaña.

## Resultados observados
- npm run check, smoke.js, build y browser-qa: éxito.
- 184 celdas acuáticas no vacías, 260 muestras acuáticas (26 estados × 5 instantes × 2 modos gráficos) sin recortes de borde ni imágenes vacías.
- 1900 muestras de los 190 estados anteriores, 24 personajes.
- En Chromium Pipo pasó de (1120, 438.03) a (1190.63, 506.62), salud 6/6, con entrada y salida comprobadas. Cuatro cocodrilos dentro del volumen x=520–4160, y=464–628.
- Pruebas aisladas: fondo, salida a orilla, patrulla, aviso/mordida, reaparición y efectos limitados.
- Diez resoluciones móviles y controles simultáneos en la suite existente.
- Campaña por controles: Pueblo, Colmado, Monte, Río superados, Montaña terminada con victoria final y ambos jefes derrotados. No se alteró directamente salud ni progreso para la campaña.
- Cero errores JavaScript y cero fallos HTTP en el informe del navegador.
- Captura real revisada: river-swimming.png, dentro del artefacto browser-qa.
- Vista previa Vercel READY y manifiesto HTTP 200: https://la-vuelta-kze8l4qnm-grupo-juegos.vercel.app/

## Alcance y limitaciones
Las 48 poses nuevas de Pipo se reutilizan en 13 clips; no son 81 dibujos únicos. El cocodrilo y los efectos son arte pixelado articulado/procedural exportado a sprites reales, no ampliaciones del atlas terrestre. Algunos estados están disponibles para el renderizador y las pruebas, sin una transición individual exhaustivamente ensayada. La espuma se integra en la superficie animada. No hay prueba de rendimiento en dispositivos físicos, ni medición FPS exhaustiva, ni recorrido acuático humano de todos los casos de aceptación. Los controles móviles se verificaron por la suite existente, no cada maniobra acuática por separado. La ilustración conceptual generada no representa una captura del juego. No se garantiza ausencia absoluta de fallos.
