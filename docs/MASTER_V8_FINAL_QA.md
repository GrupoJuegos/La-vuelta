# V8 — Informe QA y recursos

## Inventario generado

| Actor | Clips | Entradas | Celdas distintas |
|---|---:|---:|---:|
| Pipo | 36 | 332 | 144 |
| Mamá | 9 | 72 | 35 |
| Dueño | 8 | 68 | 44 |
| Pescador | 8 | 64 | 37 |
| Vendedor | 6 | 60 | 33 |
| Vecino | 6 | 56 | 33 |
| Gato | 6 | 56 | 37 |
| Gallina | 9 | 92 | 36 |
| Perro | 10 | 96 | 44 |
| Cangrejo | 8 | 76 | 53 |
| Motorista | 10 | 100 | 65 |
| Mono | 11 | 108 | 45 |
| Iguana | 8 | 80 | 65 |
| Serpiente | 7 | 68 | 54 |
| Abeja | 8 | 80 | 46 |
| Planta | 8 | 80 | 12 |
| Lata | 8 | 76 | 37 |
| Botella | 8 | 76 | 43 |
| Cocodrilo | 20 | 188 | 99 |
| Caimán | 15 | 144 | 64 |
| Gallina Gigante | 10 | 96 | 42 |
| Roca | 7 | 68 | 34 |
| Mono gigante | 10 | 100 | 74 |
| Abeja gigante | 8 | 80 | 54 |
| Radioloco (3 fases) | 21 | 684 | 480 |
| **Total** | **265** | **3000** | **1710** |

Los 21 clips de Radioloco están disponibles en las tres fases. Las 1290 entradas restantes reutilizan celdas. Los recursos se generan con geometría pixelada articulada propia y composición de cabezas originales; no se presentan como dibujos manuales independientes. Los manifiestos y los dos informes de arte de la compilación están en assets/hd/v8/. Las dimensiones de atlas están limitadas a 4096 px; los 21 atlas de actores ordinarios ocupan aproximadamente 37.2 MiB decodificados, sin contar los cuatro de montaña.

## Pruebas verificadas

- [Run 47204685967](https://github.com/GrupoJuegos/La-vuelta/actions/runs/47204685967), commit 1afd2b9c: success. 25 actores, 265 clips, 3000 entradas V8 renderizadas por el atlas real, 1710 distintas, cero inválidas. 2050 muestras visuales adicionales, 10 tamaños móviles, 5 mundos, final alcanzado sin reintentos. Pruebas aisladas de los diez ataques y tres fases de Radioloco, limpieza de peligros, vulnerabilidad y salida. La campaña usa controles normales, no edición directa de progreso.
- Cambios posteriores e005f940 (sprites V8 en menú/ending y corrección de chancla duplicada) y 87db9945 (13 diagnósticos de especies): [run 47205516901](https://github.com/GrupoJuegos/La-vuelta/actions/runs/47205516901), check, smoke y build aprobados al redactar; consultar estado final en Actions.
- Evidencias: artefacto browser-qa de la ejecución aprobada, informe report.json, v8-character-contact.png, v8-radio-phase3.png, river-swimming.png y campaign-5.png.

## Rendimiento observado
Chromium automatizado (muestras por mundo, no certificación de dispositivos reales): 56.55, 59.67, 59.34, 60 y 60 FPS; p95 de render: 2.1, 0.6, 0.6, 0.7 y 0.7 ms. Conserva el scheduler de V7. No se ha medido de manera independiente toda la batalla final a 120/144 Hz.

## Limitaciones
Consultar MASTER_V8_TRACKER.md. Los atlas incluyen poses repetidas deduplicadas, no todos los objetivos orientativos de poses únicas ni habilidades hipotéticas. Las revisiones visuales incluyen lámina de contacto y capturas reales; no son una certificación manual exhaustiva de todos los clips. No se afirma ausencia absoluta de errores ni rediseño físico completo del mapa.
