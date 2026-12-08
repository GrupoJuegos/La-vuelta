# R1.2 → V8: integración visual experimental

- Ejecutar `npm run build`, servir `dist` y abrir `/?art=r12`. Sin ese parámetro se conserva V8.
- El build extrae y valida las 37 páginas y 4.669 fotogramas de la copia R1.2 que ya reside en `review/r1.2/index.html`. No se evalúa el HTML ni se sustituye el motor.
- El adaptador carga por mundo, valida dimensiones, conserva pivotes y calcula escala a partir de los tamaños visuales V8. Los clips no compatibles vuelven al renderizador V8. Fondos de tres capas y algunos efectos/objetos usan el paquete R1.2.
- Primera etapa: Pipo y NPC (estados compatibles), enemigos, Gallina Gigante, escenarios y partículas. Los ataques con ventanas de impacto, natación y las tres fases de Radioloco siguen en V8 hasta validar equivalencias y sincronización. No se cambian mapas, plataformas, físicas, guardado ni IA.
- Diagnóstico de la preview: `window.PIPO_R12.stats()` (páginas, usos y errores). QA pendiente: npm test, navegador en cinco mundos, hitboxes, 60 FPS, transición de mundos, aspecto y sincronía de ataques. No fusionar a main antes de completarlo.

## Estabilización posterior al PR #7
El PR #7 se fusionó en main y la ejecución 185 de GitHub Actions pasó la suite V8. La cobertura R1.2 específica se añade en `tests/r12-browser.mjs`; ejecutar `npm run build` y `npm run test:r12` con Chromium instalado. Comprueba los cinco mundos, muestras reales de actores, fondos completos, fallback de combate/natación/Radioloco, geometría de Pipo y fallos simulados de recursos. No certifica la calidad visual ni el rendimiento a 60 FPS: siguen pendientes las capturas revisadas y las mediciones específicas. No activar R1.2 por defecto hasta completar QA. Los resultados de esta nueva suite deben verificarse en CI antes de fusionar.

## PR #10: corregir QA de partida nueva y medir rendimiento
La ejecución 188 de main compiló correctamente y aprobó la suite V8, incluida la campaña de cinco mundos y las tres fases del jefe final. Falló la nueva suite R1.2 porque el primer mundo comienza legítimamente con el diálogo de Mamá en una partida nueva. La prueba ahora cierra los diálogos mediante KeyE y exige que el mundo correcto llegue a play; se utiliza el mismo flujo en los casos de recursos ausentes.

La suite incorpora mediciones de 120 intervalos requestAnimationFrame por mundo y modo (V8 y R1.2, perfil equilibrado, mismo viewport), con FPS observado, p95 del intervalo de fotograma, telemetría del motor y relación R1.2/V8. Se guardan en qa-artifacts/r12/report.json. También verifica movimiento, salto y ataque por teclado real en el primer mundo con R1.2. Son mediciones de CI headless, no una certificación de 60 FPS en dispositivos reales ni un benchmark de toda la campaña. Revisar las capturas y los resultados antes de habilitar R1.2 por defecto.

El alcance de este PR es desbloquear y ampliar QA; no cambia el combate, la natación, los sprites de ataque, la IA ni Radio Loco. Esas integraciones quedan condicionadas a resultados verdes y validación de ventanas de impacto y transiciones.
