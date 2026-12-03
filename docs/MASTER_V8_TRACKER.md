# V8 — Registro de implementación

Base: V7 c1c6e0e. Rama: fix/master-character-combat-v8.

| Área | Cambios | Verificación |
|---|---|---|
| Arte de 25 actores | Atlas articulados específicos, deduplicación, anclajes y dimensiones; cabezas originales en seis humanos | Render real de 3000 entradas: run 47204685967 |
| Combate | Advertencia, ataque, recuperación, dirección fija durante impacto, interrupción por daño y muerte; regiones de impacto por especie | Smoke y campaña; pruebas específicas de 13 especies añadidas en 87db9945 |
| Montaña | Roca, mono y abeja gigantes; instalaciones, torres, señalización, plataformas metálicas | Campaña hasta ending |
| Radioloco | 3 apariencias, 21 clips por fase, diez patrones conservados, limpieza de peligros | Smoke de patrones y victoria real |
| Laboratorio | Comparación V7/V8/base, fases, FPS de clips, regiones de ataque | Chromium |
| Compatibilidad | Guardados, hábitats acuático/terrestre, checkpoints y 10 tamaños móviles | Smoke + browser QA |

## Alcance pendiente
No son dibujos independientes hechos a mano: la geometría pixelada se anima proceduralmente, con cabezas humanas originales conservadas y poses reutilizadas. Los clips y acciones adicionales propuestos que no existen en la mecánica no se presentan como implementados. No se certifica subjetivamente cada fotograma ni se prueba en dispositivos físicos. Se conserva la geometría jugable de la montaña; se remodelan sus elementos gráficos, enemigos y arena. Efectos existentes integrados con los nuevos ataques; no se afirma una reconstrucción independiente de todos los atlas de efectos. V7 se conserva como referencia y respaldo.
