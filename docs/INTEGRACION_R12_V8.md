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

## PR #11: combate visual experimental de Pipo
Activación explícita: `/?art=r12&combat=r12`. La opción `?art=r12` por sí sola mantiene los ataques V8. Sin art=r12 se conserva V8 completo.

El adaptador utiliza los dos clips originales R1.2 de diez fotogramas: attack_chancla (18 FPS nominales, hitbox_on 4, hitbox_off 7) y throw_chancla (16 FPS nominales, release_projectile 5). Los índices son locales y comienzan en cero. Remapea el reloj visual por segmentos para que el fotograma de impacto o lanzamiento comience a .22 s, el final visual de la ventana de golpe a .26 s y la recuperación concluya a .64 s. La ventana .22–.26 es la usada en la previsualización de geometría V8; el daño real sigue siendo una única ejecución a partir de .22 s. No se disparan los eventos del atlas como acciones de juego. Los clips con metadatos incompatibles o páginas ausentes vuelven a V8.

Las pruebas comprueban ambos lados de los límites temporales, renderizado real en dos direcciones, geometría intacta y conservación de las rutas V8 para enemigos, natación y las tres fases de Radio Loco. Los resultados se guardan en el informe R1.2. Pendiente CI y revisión visual del movimiento de la chancla; no se afirma que todos los ataques o todas las fases estén integrados. Los enemigos y jefes requieren su propia correspondencia entre eventos y tiempos V8.

## PR #12: fases visuales de enemigos (opt-in)
Activación: `/?art=r12&combat=r12&enemies=r12`. V8 sigue siendo el modo predeterminado y las dos opciones anteriores conservan su comportamiento. Se usan los clips verificados del atlas para gallina, perro, cangrejo, motorista, iguana, serpiente, abeja, lata, botella, mono gigante (puñetazo y golpe al suelo) y abeja gigante. Preparación y recuperación recorren sus clips no cíclicos con el progreso de la fase V8; los eventos hitbox_on y hitbox_off se alinean con 30% y el límite inclusivo de 78% de la fase activa. No se ejecutan acciones de juego desde los eventos gráficos. Los alias no comprobados, estados de daño, atlas ausentes y metadatos inválidos conservan la ruta anterior.

No se integran todavía el robo del mono, el ataque de planta, la roca, los reptiles del río, el lanzamiento de plátanos del mono gigante, Gallina Gigante ni Radio Loco. El daño efectivo sigue dependiendo de la geometría, strikeDone, IA y colisiones de V8. La recuperación visual no aumenta el tiempo de vulnerabilidad. No se modifica guardado, niveles, físicas ni parámetros de combate.

QA: se añaden verificaciones de los límites temporales de 12 clips, selección del atlas, dibujo en ambas direcciones, geometría de colisiones y estados no compatibles. Pendientes: ejecución CI, revisión visual de las transiciones durante la campaña, rendimiento en dispositivos reales y pruebas del resto de ataques. No fusionar hasta revisar resultados.

## PR #13: ataques especiales terrestres (opt-in)
Activación: `/?art=r12&combat=r12&enemies=r12&specials=r12`. Se conservan V8 y los opt-ins previos. Tres clips adicionales: mono/steal, planta/snap (estado V8 stretch) y monogigante/throw. El robo muestra steal_coin al 30% (primer contacto posible, no confirmación de robo); el lanzamiento muestra projectile_release al inicio de la fase activa, cuando V8 crea el proyectil; la planta conserva 30–78% inclusivo. Preparación y recuperación usan los clips correspondientes. El evento gráfico nunca modifica monedas, daño ni proyectiles. El aviso del lanzamiento sigue usando warn; no se afirma una sincronización visual perfecta con colisiones reales. Roca, reptiles, Gallina Gigante y Radio Loco quedan pendientes. Se añaden pruebas de muestras, límites y fallback; verificar CI y revisar visualmente antes de fusionar.

## PR #14: preview consolidada
Activación única: `/?art=r12&complete=r12` (incluye combate, enemigos y especiales). V8 sigue siendo el predeterminado. Incorpora los clips existentes de roca (caída, rodar, recuperación), caimán (mordida y cola, ventana V8 .24–.47 s), cocodrilo (nado, aviso, ataque visual continuo .17–.46 s), nado hacia adelante/rápido y entrada/salida de Pipo, Gallina Gigante (huevos, salto, ataque, aterrizaje, fase) y las equivalencias disponibles de Radio Loco (sonido, gravedad, invocación, carga, movimiento, recuperación y otros estados).

Los eventos de inicio para jefes se alinean al inicio de ejecución; no representan un segundo daño ni reproducen efectos del juego. Roca utiliza su estado de caída y animación cíclica de rodar, no un hitbox fijo. El atlas solo tiene un conjunto de Radio Loco, no tres diseños específicos. Los avisos de Radio Loco siguen en V8.

Se mantienen las rutas V8 de ataques acuáticos de Pipo, nado direccional sin clip equivalente, teletransporte, rayo de interferencia, lluvia, plataformas, sobrecarga y otros estados sin equivalencia explícita. No se cambian mapas, físicas, colisiones, guardado, IA, dificultad ni despliegue. Pruebas nuevas de muestras en ambos sentidos, límites, fallback y medición en cinco mundos en Chromium; pendientes CI, recorrido real, revisión de capturas y FPS en dispositivos físicos. No convertir esta opción en predeterminada antes de completar QA.


## PR #15: estabilidad de atlas y carga por mundo
R1.2 sigue experimental y V8 predeterminado. La disponibilidad se verifica por clip completo, incluso locomoción y efectos; si falta una página, el clip no dibuja nada en R1.2 y conserva el fallback V8. La comprobación se guarda por instantánea de recursos para evitar recorrer fotogramas en cada dibujo. Durante la carga no se dibujan los fondos ni sprites de la instantánea anterior; sólo la última generación publica páginas y errores. `stats()` incluye `preparedWorld` (índice o null) y `loading`; `errors` describe la última carga vigente, no un historial acumulado. Los recursos fallidos se pueden volver a intentar al cambiar o recargar un mundo.

Las pruebas unitarias con recursos simulados cubren atlas parcial, reintento, cambio concurrente e índice inválido. La suite Chromium comprueba recursos precargados por el juego sin reemplazarlos manualmente y la recuperación de fondos. No se alteran físicas, IA, mapas, guardado ni parámetros de combate. No activar R1.2 por defecto hasta revisar CI, capturas, FPS y estados visuales restantes.


## PR #16: colisiones de combate y alineación visual
- Física de plataformas, agua, pickups y checkpoints conserva el cuerpo lógico de Pipo (26 × 38). El daño usa perfiles independientes para estar de pie, agachado/deslizarse y nadar. Los enemigos y jefes tienen perfiles estables por especie (19), no cajas dependientes de píxeles de cada fotograma; la chancla cuerpo a cuerpo es simétrica y el lanzamiento no muestra arco de golpe.
- Pisotón requiere cruce descendente de la parte superior de la caja del enemigo; no se activa entrando por el costado. Ataques de enemigos conservan sus ventanas y bloquean la orientación visual durante aviso/ejecución.
- Correcciones de render: ancla terrestre de Pipo coincide con sus pies físicos, fallback PNG usa la línea base de reposo, vista previa acuática usa el mismo centro vertical que en juego con R1.2. No se redibujan los atlas ni se certifican todos los fotogramas; perfiles de combate son estimaciones conservadoras y requieren revisión visual.
- Diagnóstico local: `/?hitboxes=1` (V8) o `/?art=r12&complete=r12&hitboxes=1` (experimental). Cian=física; rosa=zona de daño; naranja=ataque; amarillo=preparación. No altera opciones de guardado.
- Verificación previa: sintaxis del motor y 27 comprobaciones aisladas sobre funciones reales. Pruebas de humo ampliadas; CI, campaña real, comparación de sprites y ajuste de balance pendientes. V8 continúa predeterminado, no fusionar automáticamente.


## R2.0 — primera integración de arte y derrota
Base PR #16 fusionada. Se modifica el generador de atlas V8 real (25 actores); no se reemplazan todos los diseños ni se redibujan las cabezas de referencia. Se amplían ciclos de locomoción y derrota, se añade arte vectorial pixelado por especie (20 perfiles, incluyendo Pipo), se ajustan posturas bajas, brazada al morir y lanzamiento, y se diferencian piezas del Radio Loco por fase. El compilador genera los WebP y mantiene sus pruebas de transparencia, recorte y unicidad. Se corrigen prioridad del estado death, temporización, reinicio, aviso residual y caja de rodamiento. La revisión de cada frame en Chromium, balance, todos los objetos, fondos, rediseño completo de NPC y visor independiente siguen pendientes. No se activa R1.2 por defecto ni se publica producción.
