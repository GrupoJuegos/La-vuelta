# Publicación de La Vuelta de Pipo con Vercel

El proyecto ya está publicado en el repositorio **privado** [GrupoJuegos/La-vuelta](https://github.com/GrupoJuegos/La-vuelta), rama `main`.

## Conectar Vercel

1. Abre https://vercel.com/new e inicia sesión en la cuenta donde desplegarás el juego.
2. Elige **Import Git Repository** y selecciona `GrupoJuegos/La-vuelta`.
3. Si no aparece, autoriza a Vercel acceso al repositorio privado desde las opciones de integración de GitHub.
4. Comprueba estos valores (también se incluyen en `vercel.json`):
   - Framework Preset: **Other**
   - Root Directory: **./**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: no es necesario instalar dependencias adicionales
5. Selecciona **Deploy**. Cada actualización posterior de `main` puede iniciar un nuevo despliegue.

## Ejecución local

Con Node.js 20+:

```bash
npm run check
npm run build
npm run dev
```

La versión web se publica desde `dist/` (generado por el script de build); el repositorio conserva `src/`, `assets/`, `index.html` y los scripts de desarrollo. No subas carpetas `dist/` ni `node_modules/`; están excluidas con `.gitignore`.

## Datos y restricciones

El guardado de partidas usa `localStorage` en el dominio donde se despliegue. No se trasladará automáticamente el progreso de una versión abierta como archivo local a la URL de Vercel. El proyecto está en desarrollo y las verificaciones automáticas no garantizan la ausencia de fallos de juego en todos los dispositivos.

El repositorio sigue siendo privado; la URL de Vercel, una vez desplegada, puede tener su propia visibilidad y configuración de acceso.
