# V6 — Registro de implementación y QA

## Alcance de esta iteración
Base: 1329a6130e5dc6fd3f44d75c4d283f96f210a025 (V5).
- Nuevo caimán terrestre, con 3 territorios secos fijos, dos ataques diferenciados, 15 clips y 142 celdas SVG de geometría original articulada. No son 142 dibujos únicos; algunas celdas repiten poses.
- Se mantienen 4 cocodrilos acuáticos y las 11 estructuras intermedias del Río.
- El daño del caimán se limita a una ventana de ejecución y a la región frontal/posterior correspondiente; no hay daño de contacto genérico.
- Cambio de caminar a correr conserva la fase normalizada del ciclo. Los estados específicos V5 de Radioloco se resuelven sin caer a idle.
- Laboratorio de animaciones: assets/hd/v6/animation-lab.html; carga de recursos real, pausa, tiempo, dirección, zoom y guía lógica.
- Se conservan los atlas V3–V5 de los 24 actores anteriores; no se ha efectuado su reconstrucción artística completa.

## Evidencias verificadas
- Actions 47002218527: campaña completa con caimanes.
- Actions 47002390429: 25 actores, 205 estados base, 2050 muestras de renderizado, 10 tamaños móviles, cinco mundos y final mediante entradas.
- Actions 47002476705: compilación y campaña aprobadas con laboratorio presente.
- Se incorporó posteriormente validación rasterizada de 142 celdas y prueba de interfaz del laboratorio; consultar Actions 47002734295 para el último resultado.

## Pendientes antes de publicación V6 completa
- Redibujar los atlas de los 24 actores preexistentes con poses nuevas y ciclos diferenciados según el encargo.
- Revisar manualmente las secuencias y contrastar tiempos de impacto por actor.
- Verificar todos los clips acuáticos y de Radioloco añadidos al laboratorio, incluidas sus guías de colisión específicas.
- Revisar visualmente el caimán, sus celdas repetidas, y el equilibrio en dispositivos físicos.
- Informe final y publicación solo tras cumplir los criterios del prompt maestro V6.

Estado: implementación parcial funcional, no certificada como reconstrucción artística completa.

## Continuación V6
- CI 47003762276 pasó las correcciones de orientación NPC, derrotas y duración de clips.
- Nueva hoja Pipo: 24 celdas compuestas distintas en caminar/correr/frenar, conservando rostro y gorra originales; integrada en el renderer, incluidas ambas opciones gráficas. No son 24 dibujos totalmente nuevos: se compusieron cuerpos generados con la cabeza V3. El resto de Pipo y los otros actores conservan sus atlas anteriores.
- Pendiente la inspección de continuidad entre acciones y reconstrucción artística del resto de entidades. No certificar V6 completa ni fusionar este PR sin revisión.
