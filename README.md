# La vuelta de Pipo — El día que el pueblo se volvió loco

Juego de plataformas 2D con estética pixel art. Repositorio privado de producción.

## Estado de la versión

La entrega de combate V8 (3 de diciembre de 2026) registra 25 actores, 3000 entradas de animación y pruebas individuales de 13 especies de enemigos. Estos resultados corresponden a la verificación histórica del commit 87db9945; no constituyen una certificación de la rama actual. V14 identifica una etapa anterior del arte de escenarios, no la versión del sistema de combate.

## Desarrollo y verificación

Node.js 20 o superior. Instalar las dependencias declaradas (Sharp y Playwright):

```bash
npm install
npx playwright install chromium
npm test
npm run test:browser
```

Para desarrollo local: `npm run dev`. Para generar `dist/`: `npm run build`.
La prueba de navegador debe ejecutarse después de construir el proyecto y genera evidencias en `qa-artifacts/`.

## Mundos

1. El Pueblo Alborotado.
2. El Colmado Imposible.
3. El Monte.
4. El Río: natación, cocodrilos acuáticos y caimanes terrestres.
5. La Montaña: batalla final con Radioloco.

## Controles

| Acción | Teclado |
| --- | --- |
| Mover | Flechas izquierda/derecha o A/D |
| Saltar | Espacio, arriba o W |
| Ataque de chancla | Z o J |
| Interactuar | E o Intro |
| Agacharse | Abajo o S |
| Deslizarse | Mayús + dirección |
| Pausar | P o Esc |
| Silenciar | M |

Controles táctiles disponibles en móviles. El progreso se conserva en localStorage por origen.

## Arquitectura

- `src/game.js`: motor, escenas, físicas, IA, combate y renderizado.
- `src/style.css`: interfaz y controles.
- `assets/`: sprites, atlas, fondos y mosaicos.
- `scripts/`: construcción y comprobaciones.
- `tests/`: pruebas funcionales y de navegador.

## Vercel

Configuración: framework Other, comando `npm run build`, salida `dist`. No cambiar la privacidad ni promover un despliegue sin autorización del propietario.

## Límites de calidad

Las comprobaciones automatizadas no sustituyen la revisión artística, las pruebas en dispositivos físicos ni la evaluación de rendimiento. No se garantiza ausencia absoluta de fallos. El proyecto no incorpora una licencia de código abierto.

