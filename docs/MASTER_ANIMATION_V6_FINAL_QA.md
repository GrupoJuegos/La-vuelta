# V6 — Informe de animaciones y QA

## Alcance
Actualización del juego V5 publicado (base 1329a6130e5dc6fd3f44d75c4d283f96f210a025). Mantiene niveles, guardados, narración, físicas y combate de Radioloco.

- Pipo: 24 poses de locomoción compuestas a partir de cuerpos generados y cabeza/gorra originales, con caminar, correr y frenado.
- Caimán: especie terrestre con tres territorios secos, mordida y coletazo, atlas SVG original articulado de 142 celdas (69 distintas en la fuente), 15 clips.
- Cocodrilo: cuatro ejemplares exclusivamente acuáticos. No se recupera la cadena de plataformas: 11 estructuras intermedias del Río.
- Todos los 25 actores: atlas por personaje generados en compilación a partir de las poses anteriores, interpolación conservadora de siluetas con muestreo vecino más cercano, movimiento secundario y anclaje estable. Se preservan los tiempos de ataque. No son dibujos independientes de cada fotograma.
- NPC: orientación y desplazamiento continuo, ciclos de movimiento asociados al desplazamiento.
- Laboratorio: reproducción, pausa, paso por fotogramas reales de la línea temporal, velocidad, dirección, zoom, comparación de poses base, guías de cuerpo y ataques de Pipo/reptiles.
- Los recursos se precargan por mundo; las versiones fuente y las hojas anteriores se conservan como respaldo. Cada página del atlas está limitada a 4096 píxeles por dimensión.

## Inventario generado
| Concepto | Cantidad |
|---|---:|
| Actores | 25 |
| Secuencias | 247 |
| Entradas de reproducción | 2764 |
| Celdas distintas por actor (deduplicadas) | 2155 |
| Entradas de poses clave | 991 |
| Intermedios por interpolación | 1199 |
| Movimiento secundario | 510 |
| Poses mantenidas | 64 |

Informe reproducible de compilación: assets/hd/v6/motion/report.json.
Los recuentos de entradas no equivalen a dibujos originales únicos. Los alias de Radioloco mantienen compatibilidad con los nombres de estados anteriores.

## Pruebas verificadas
- Actions 47024954127: las 24 celdas de Pipo son distintas y no están recortadas; campaña completa.
- Actions 47025900696 y 47025897593, commit 69821dc2da3df9200530482a0fcccb8087273bc5: compilación, 25 actores, 247 secuencias, 2764 muestras de línea temporal sin recorte/ausencia, 2050 muestras HD/clásico de estados base, 260 muestras acuáticas, 24 muestras de Pipo, 10 resoluciones móviles, pruebas de hábitats, ataques y checkpoints, victoria por entradas normales contra Radioloco y final narrativo.
- La revisión adicional del laboratorio (commit 1c3725b9424b0cee717ff48a714c6e74d5b9977c) se comprueba en Actions 47026225690 y 47026221430.

## Limitaciones y alcance artístico
Esta entrega mejora técnicamente todos los actores y los deja integrados en el motor. No equivale a redibujar a mano desde cero todos los atlas V3–V5: parte de las poses clave son las anteriores. No se ha certificado subjetivamente cada pose ni hecho QA exhaustivo en móviles físicos. No se han medido FPS o memoria en una matriz de dispositivos físicos. Las guías del laboratorio no simulan todas las trayectorias de proyectiles ni todos los ataques de arena; se verifican por separado en la partida. No se garantiza ausencia absoluta de errores.
