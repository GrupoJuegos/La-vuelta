# V7 — Registro de implementación y verificación

Base: 4bec88dff4d8cf2ef072dd64090b312321437e5c (V6).
Rama: fix/master-render-animation-v7.

## Cambios realizados
- Scheduler de simulación de 60 pasos/s independiente de la frecuencia de pantalla, con presupuesto de recuperación de ocho pasos y conservación del remanente fraccional.
- Interpolación visual de cámara, actores y plataformas; los estados físicos no se interpolan ni se aceleran.
- Perfiles gráficos automático, rendimiento, equilibrado y alta calidad; contador FPS opcional persistente. El perfil ajusta efectos decorativos y no el daño, velocidad o colisiones. No se han implementado todavía resolución interna variable ni WebGL.
- HUD actualizado solo si cambia su texto; dos copias del fondo como máximo; reducción adaptativa de partículas y elementos ambientales.
- 20 materiales originales pixelados de plataformas (SVG, cinco biomas, cuatro tipos). Caché por tiras de hasta 512 unidades, confines alineados a la geometría y variantes de plataformas. Se conserva la cantidad de estructuras del Río, los hábitats de reptiles y los checkpoints.
- Variación de alturas de las plataformas del Pueblo y corrección de gato suspendido en el Colmado.
- Inspector de mapas real en assets/hd/v7/map-lab.html: zoom, arrastre, filtros y auditoría de límites, NPC, checkpoints y hábitats.
- 24 poses nuevas generadas del caimán (WebP, 128x80, 6 columnas, 4 filas), limpias y normalizadas, integradas en las 15 secuencias. Los otros 24 actores conservan sus poses base V3–V6, no se presentan como nuevos dibujos. Dos generaciones de imágenes promocionales se descartaron por no ser spritesheets.
- Generador de movimiento con objetivo de muestreo 24 Hz, 30 Hz en clips seleccionados de jefes, preservando la duración y los eventos. La ruta y el nombre de informe V6 se conservan por compatibilidad.

## Inventario exacto de la compilación
| Concepto | V6 | V7 |
|---|---:|---:|
| Actores | 25 | 25 |
| Secuencias | 247 | 247 |
| Entradas de reproducción | 2764 | 3120 |
| Celdas distintas deduplicadas | 2155 | 2468 |
| Entradas de poses clave | 991 | 911 |
| Intermedios | 1199 | 1475 |
| Movimiento secundario | 510 | 641 |
| Poses mantenidas | 64 | 93 |

La reducción de entradas de poses clave se debe al reemplazo de la fuente procedural del caimán por 24 poses generadas. No equivale a 3120 dibujos nuevos. Informe reproducible: assets/hd/v6/motion/report.json.

## Evidencia de pruebas
CI 47143549932 (66a8ca3e7cbc6c38280eeeec71cfad93c95ea6f6) aprobada:
- 600 pasos en 10 segundos simulados a 30, 60, 90, 120 y 144 Hz; presupuesto ante pausas.
- Auditoría de geometría de cinco mundos y 10 checkpoints.
- Transporte horizontal y vertical en plataformas, despegue al saltar, prueba de reaparición de plataformas frágiles.
- 3120 entradas de animación renderizadas; 2050 muestras base; controles en diez resoluciones móviles.
- Natación, caimanes y cocodrilos, campaña completa hasta ending con entradas normales, ambos jefes derrotados.
- Inspector de mapas y laboratorio verificados en Chromium.

## Mediciones (CI headless, perfil equilibrado)
| Mundo | FPS observados | P95 intervalo (ms) | P95 coste CPU del render (ms) | CPU terreno anterior (ms) | CPU terreno caché (ms) |
|---|---:|---:|---:|---:|---:|
| Pueblo | 48.87 | 33.4 | 5.7 | 7.022 | 0.0178 |
| Colmado | 60.01 | 16.7 | 1.4 | 8.078 | 0.0167 |
| Monte | 60.00 | 16.8 | 1.9 | 6.567 | 0.0656 |
| Río | 60.00 | 16.8 | 2.9 | 7.086 | 0.0267 |
| Montaña | 60.00 | 16.8 | 2.8 | 12.301 | 0.0722 |

El FPS de Pueblo incluye la ventana de muestras de carga y microbenchmark. El benchmark de terreno mide emisión de órdenes Canvas en un punto fijo durante 90 iteraciones (sin sincronización de GPU); no es una comparación de rendimiento integral V6 vs V7. La CPU, GPU y monitor de cada dispositivo determinan la frecuencia real. No se ha certificado 120/144 FPS reales.

## Pendientes del prompt maestro
Redibujar las poses originales de los otros 24 actores, revisión manual exhaustiva de sprites y escenarios, reconstrucción de efectos y todos los detalles de niveles, ampliar el laboratorio con comparación V6/V7 exacta y eventos, medir dispositivos físicos y pantallas reales de alta frecuencia, comparar rendimiento total en condiciones equivalentes, ampliar las pruebas a todas las resoluciones de escritorio solicitadas. Mantener V6 pública hasta que se apruebe el alcance artístico definitivo.

Estado: V7 parcial funcional con pruebas aprobadas; no certificar como versión final completa.
