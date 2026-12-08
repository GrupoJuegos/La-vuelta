# Revisión privada R1.2 sobre V8

Base verificada: `1a2b121db19fd9c04ce9c184e8207dec22e5b38e` (V8, rama main). No se reemplazan los recursos, niveles, combate, guardados ni pipeline V8. No fusionar automáticamente.

## Comparación
- V8: motor nativo en src/game.js, animaciones V6–V8, combate de 13 especies, Radio Loco con diez patrones, cámara interpolada, física fija, perfiles gráficos adaptativos, pruebas existentes. Mantiene la clave de guardado la-vuelta-de-pipo-v1.
- R1.2: candidato local basado en una copia histórica, 4,669 fotogramas y 470 animaciones disponibles, atlas compactos y nueva interfaz, con pruebas locales controladas. No es una actualización directa de V8. Usa una clave de guardado independiente. El HTML autocontenido original se incorpora sin cambios en review/r1.2/index.html (blob Git 2231ff0ad7fcbdfa8a9c348f5b9f8474478f001a).
- Se trasladan selectivamente al motor V8: aviso de fallo de almacenamiento, mensajes de checkpoint precisos, liberación de entradas en paneles, validación de índices y acceso desde el selector, salud no negativa, interrupción de proyectiles tras derrota y partículas acotadas en ambos ejes con movimiento reducido.
- No se han sustituido aún los sprites V8 por los R1.2 ni combinado los mapas. Requieren revisión visual, adaptación de pivotes y pruebas de balance.

## Revisión local
npm install
npm run check
node tests/smoke.js
PIPO_INCLUDE_REVIEW=1 npm run build

La copia en dist/revision-r12/index.html se genera únicamente en la preview de review/r1.2-integration o en un build local opt-in; no se incluye si VERCEL_ENV=production. No publicar la raíz completa ni promover la preview. Revisar protección de Vercel antes de compartir. Para comparar abrir / (V8 con correcciones selectivas) y /revision-r12/ (candidato R1.2 sin QA). La cobertura visual y jugable definitiva requiere pruebas reales y revisión humana antes de fusionar. No modificar main sin autorización.
