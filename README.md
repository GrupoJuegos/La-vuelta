# La Vuelta de Pipo — repositorio preparado para GitHub y Vercel

Esta carpeta contiene el **proyecto fuente V14**, su juego web en `index.html`, recursos PNG/JSON de los cinco mundos y pruebas heredadas. El juego web se construye desde `index.html`, `src/` y `assets/`. Si necesitas un HTML autónomo, ejecuta `python build_standalone.py`; el archivo resultante se guarda en la carpeta superior del proyecto.

## Ejecutar y construir

Requiere Node.js 20 o superior. No necesita dependencias de terceros.

```bash
npm run check   # valida las rutas y sprites esenciales
npm run build   # genera dist/ con index.html, src/ y assets/
npm run dev     # servidor local en http://localhost:4173
```

## Publicar con Vercel (después de subir a GitHub)

1. Desde Vercel → **Add New → Project**, importa `GrupoJuegos/La-vuelta` ya creado.
2. Framework Preset: **Other**.
3. Build Command: `npm run build`.
4. Output Directory: `dist`.
5. Root Directory: `./`.
6. Deploy. Los próximos commits a `main` pueden activar nuevos despliegues al enlazar GitHub.

Estos parámetros también están definidos en `vercel.json`. No se requiere backend, base de datos ni variables de entorno para esta versión. El progreso se almacena en `localStorage` del navegador por dominio, y al pasar de `file://` a Vercel no se migra automáticamente.

## Estado y derechos

Se conserva V14 con sus limitaciones artísticas y de compatibilidad documentadas. Las pruebas incluidas son las del proyecto anterior; para una puesta en producción, volver a ejecutar pruebas funcionales, de móvil y de rendimiento. **No se garantiza que esté libre de fallos.** El repositorio no incorpora una licencia de código abierto: la titularidad y la decisión de distribución quedan a cargo del propietario. No incluimos la captura de otro juego utilizada únicamente como referencia artística.

---

# LA VUELTA DE PIPO — V14 · Bosque Pixel Art

## Juega ahora

Abre **LA_VUELTA_DE_PIPO_V14_BOSQUE_PIXEL_ART.html** en Chrome o Edge. Es autónomo: incluye el motor y todos los recursos incrustados, sin descargas externas ni instalación.

También puedes editar y probar `index.html` desde la carpeta raíz. Por seguridad de carga de recursos, inicia un servidor local:

```bash
python -m http.server 8000
```

Después abre http://localhost:8000

## Controles

| Acción | Teclado |
| --- | --- |
| Mover | Flechas izquierda/derecha o A/D |
| Saltar (altura variable) | Espacio, arriba o W |
| Ataque de chancla | Z o J |
| Interactuar / continuar diálogo | E o Intro |
| Agacharse | Abajo o S |
| Deslizarse | Mayús + dirección |
| Pausar | P o Esc |
| Silenciar | M |

En móviles horizontales: ◀, ▶, ▲, E, chancla y pausa. Los botones admiten pulsación simultánea.

## Cinco mundos jugables

1. El Pueblo Alborotado — gallinas, perros ciclistas, cangrejos y motoristas.
2. El Colmado Imposible — latas, botellas, plataformas móviles y Gallina Gigante.
3. El Monte — monos ladrones, reptiles, abejas y plataformas de bosque.
4. El Río — troncos flotantes, cocodrilos y el pescador.
5. La Montaña — viento, puentes frágiles y batalla final con Radioloco.

## Arte de esta versión

La captura de referencia se usó como **dirección de arte**, no como fuente de sprites copiados. Esta versión incluye cinco fondos nuevos dibujados en una cuadrícula de píxeles, cinco tilesets de 16 × 16 con variantes, vegetación y elementos ambientales animados, arcos luminosos y una interfaz pixel más oscura. Conserva los sprites V13 de Pipo, enemigos, NPC y jefes, así como las animaciones, el motor y la lógica previa.

**Importante:** no se han modificado las colisiones por cambiar las texturas. Los escenarios se renderizan con la física del nivel original.

## Arquitectura

- `src/game.js`: escenas, físicas, IA, jefes, renderizado, sonido y guardado.
- `src/style.css`: interfaz y controles táctiles.
- `assets/backgrounds/`: nuevos fondos V14 de los cinco biomas.
- `assets/tilesets/`: nuevos mosaicos 16 × 16.
- `assets/sprites/`: PNG de sprites y JSON de animaciones.
- `create_pixel_worlds.py`: reconstruye los fondos y tilesets con generación determinista.
- `upgrade_render_v14.py`, `upgrade_juice_v14.py`: scripts usados para adaptar el motor a V14 (aplícalos sobre la base V13, no sobre código ya adaptado).
- `build_standalone.py`: genera el HTML autónomo en el directorio superior del proyecto.
- `tests/`: pruebas de recursos, flujo de juego y recorrido.
- `REPORTE_QA_V14.md`: detalle y limitaciones de verificación.

## Guardado

La partida se guarda en `localStorage` del navegador. El guardado se conserva entre versiones que utilicen el mismo origen, navegador y clave de progreso. Al abrir por `file://`, algunos navegadores pueden aplicar reglas de origen diferentes; para mayor consistencia, utiliza el servidor local.

## Limitaciones conocidas

El contenido jugable de cinco mundos y dos jefes existe, pero **no está garantizada la ausencia de cualquier fallo** ni se ha realizado un ciclo de certificación comercial o pruebas prolongadas en teléfonos físicos. El nuevo estilo utiliza gráficos pixel art generados por código y reutiliza personajes de V13; todavía podrían pulirse manualmente detalles de animación, diseño de niveles y ambientación para acercarse aún más a la calidad de la captura. No se han añadido diálogos o cinemáticas extra fuera del diseño existente.
