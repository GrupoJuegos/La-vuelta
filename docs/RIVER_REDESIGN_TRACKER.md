# Rediseño acuático V4

## Implementado
- Física de nado y fondo sólido de la rama feat/river-swimming (prueba previa 46993534306 aprobada).
- Atlas separado de 184 celdas de 112 × 112, 12 columnas, 16 filas. Pipo: 48 poses de una hoja generada; 13 clips con reutilización de poses entre estados. Cocodrilo: 82 celdas de arte pixelado articulado creado para el agua (cola, patas, mandíbula); 13 clips. 54 celdas de efectos: superficie, salpicadura, estela, burbuja, corriente visual, planta y pez. El atlas se carga únicamente al entrar al Río y sirve en ambos modos gráficos.
- Sin rotar las poses terrestres. Daño de mordida limitado a ventana .17–.46 s y región frontal, orientación fijada. No se añade oxígeno ni daño por agua normal.
- Muelle del pescador fijo, monedas submarinas opcionales, cámara y efectos limitados a 64. Corriente visual decorativa; no altera la física.
- Pruebas de integridad binaria, clips, selección de fotogramas, dibujo real en navegador, nado, mordida, respawn y campaña existente.

## Pendientes de validación
Revisar el resultado de GitHub Actions y los artefactos de navegador antes de publicar. No se afirma revisión manual de cada transición, rendimiento en dispositivos físicos ni 81 poses únicas de Pipo. La ilustración conceptual no es una captura del juego.
