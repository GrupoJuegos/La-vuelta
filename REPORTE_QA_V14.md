# Informe de verificación — La Vuelta de Pipo V14

**Fecha:** 18 de noviembre de 2026.

## Alcance verificado

- **54 comprobaciones de Chromium** mediante `tests/qa_v14.py`: arranque, carga de los cinco niveles, movimiento, salto, pausa, coleccionables, guardado, checkpoints, power-ups, daño, plataformas frágiles, jefes, diálogos, final y controles móviles simulados. **Resultado: PASS (54/54)**.
- **Prueba de recorrido de los cinco mundos**, `tests/check_traversal_v14.py`: acceso a las metas usando la física. **Resultado: PASS (5/5)**. Para aislar la accesibilidad de los saltos y plataformas, la prueba otorgó invulnerabilidad al protagonista y derrotó jefes mediante funciones de prueba. No equivale a vencer toda la campaña manualmente.
- **Integridad del arte**, `tests/test_art.py`: **45 hojas de sprites**, **213 estados de animación**, **1.110 fotogramas usados por esos estados** y **5 nuevos atlas de 224×48 px**. Sin fotogramas vacíos ni duplicados dentro de un mismo estado, y sin PNG/JSON ausentes según los manifiestos.
- **Comprobación de sintaxis JavaScript** mediante `node --check`.
- **Carga y captura real en Chromium** para menú y mundos 1–5; cero excepciones JavaScript detectadas durante los recorridos comprobados.

## Cambios V14

- Cinco fondos pixel art nuevos: Pueblo, Colmado, Monte, Río y Montaña.
- Cinco tilesets de 16×16 con tres variantes por material y vegetación superior.
- Bordes y subsuelo de piedra, bordes de plataformas y flores/raíces.
- Fondo desplazado por cámara, partículas luminosas y haces de luz de bosque.
- UI actualizada a un estilo de fantasía pixel oscuro.
- Arcos de ataque pixelados y brillo alrededor de coleccionables especiales.
- Hitboxes y controles originales conservados.

## Límites

- Las capturas del videojuego se han revisado en Chromium de escritorio y emulación de móvil, no en dispositivos físicos.
- La integración artística de esta versión es una reinterpretación del estilo solicitado, no un calco ni una reproducción pixel a pixel de la imagen de referencia.
- Las 54 comprobaciones cubren casos críticos pero **no demuestran la ausencia de cualquier fallo** ni sustituyen pruebas humanas prolongadas.
- Se reutilizan sprites y diseños V13; no todos los elementos han sido redibujados como parte de V14.

## Archivos de evidencias

- `RESULTADOS_QA_V14.txt`
- `RESULTADOS_ARTE_V14.txt`
- `RESULTADOS_TRAVESIA_V14.txt`
- `REPORTE_QA_INTEGRAL.json`
- `REPORTE_TRAVESIA.json`
- `capturas/` (capturas del juego en Chromium)
