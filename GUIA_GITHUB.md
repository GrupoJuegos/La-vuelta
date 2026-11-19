# Publicar el repositorio en GitHub

Nombre del repositorio: `la-vuelta-de-pipo`  
Cuenta conectada: `GrupoJuegos`  
Rama principal: `main`

**Paso 1 — Crear un repositorio vacío** en https://github.com/new con ese nombre en tu cuenta. No actives README, .gitignore ni licencia durante la creación, porque ya están dentro del proyecto. Elige privado si prefieres revisar el material antes de publicarlo.

**Paso 2 — Subir el proyecto** desde una terminal instalada con Git, situándote dentro de esta carpeta descomprimida:

```bash
git init -b main
git add .
git -c user.name="GrupoJuegos" -c user.email="grupo-juegos@users.noreply.github.com" commit -m "feat: juego V14 y configuración Vercel"
git remote add origin https://github.com/GrupoJuegos/la-vuelta-de-pipo.git
git push -u origin main
```

El último comando puede solicitar autenticación de GitHub. **No pegues contraseñas ni tokens en el chat.**

**Paso 3 — Vercel:** importa el repositorio en https://vercel.com/new. `vercel.json` define `npm run build`, carpeta de salida `dist` y framework Other.

Alternativa: si prefieres hacerlo desde esta conversación con el conector GitHub, después de crear el repositorio vacío envía su enlace. El conector puede escribir archivos en un repositorio existente.
