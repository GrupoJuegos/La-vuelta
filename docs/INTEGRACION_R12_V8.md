# R1.2 → V8: integración visual experimental

- Ejecutar `npm run build`, servir `dist` y abrir `/?art=r12`. Sin ese parámetro se conserva V8.
- El build extrae y valida las 37 páginas y 4.669 fotogramas de la copia R1.2 que ya reside en `review/r1.2/index.html`. No se evalúa el HTML ni se sustituye el motor.
- El adaptador carga por mundo, valida dimensiones, conserva pivotes y calcula escala a partir de los tamaños visuales V8. Los clips no compatibles vuelven al renderizador V8. Fondos de tres capas y algunos efectos/objetos usan el paquete R1.2.
- Primera etapa: Pipo y NPC (estados compatibles), enemigos, Gallina Gigante, escenarios y partículas. Los ataques con ventanas de impacto, natación y las tres fases de Radioloco siguen en V8 hasta validar equivalencias y sincronización. No se cambian mapas, plataformas, físicas, guardado ni IA.
- Diagnóstico de la preview: `window.PIPO_R12.stats()` (páginas, usos y errores). QA pendiente: npm test, navegador en cinco mundos, hitboxes, 60 FPS, transición de mundos, aspecto y sincronía de ataques. No fusionar a main antes de completarlo.
