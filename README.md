# Kayler Borges · Portfolio

Astro estático con TypeScript. Usar Node.js 24 y ejecutar `npm ci` y `npm run dev`.

- Editar la biografía en `src/data/perfil.ts` y las competencias en `src/data/formacion.ts`.
- En `src/data/experiencia.ts`, añadir puestos con un id único, fechas AAAA-MM y fin null para el puesto actual. Los proyectos por cliente viven dentro de cada puesto. Cada texto traducible requiere es y en.
- Editar insignias AWS en `src/data/certificados.ts`.
- Para añadir un proyecto personal, crear su carpeta bajo `public/proyectos/` y añadir su ficha a `src/data/proyectos.ts`. El primero se destaca en portada.
- Editar GymLog solo en `public/proyectos/gymlog/index.html`. Mantener la ruta y las claves de almacenamiento.

## Publicación

Ejecutar `npm run build` antes de hacer commit. Comprueba los tipos, genera dist y copia la web en la raíz para GitHub Pages. Revisar y subir tanto las fuentes como el resultado generado. GitHub Pages publica desde main, sin instalar Node en el servidor.

No editar directamente el index.html raíz ni las copias generadas en proyectos/ y portfolio/. Al eliminar una ruta de public, retirar también su copia publicada.
