# Kayler Borges · Portfolio

Astro estático con TypeScript. Usar Node.js 24 y ejecutar `npm ci` y `npm run dev`.

- Editar la biografía en `src/data/perfil.ts` y las competencias en `src/data/formacion.ts`.
- En `src/data/experiencia.ts`, añadir puestos con un id único, fechas AAAA-MM y fin null para el puesto actual. Los proyectos por cliente viven dentro de cada puesto. Cada texto traducible requiere es y en.
- Editar insignias AWS en `src/data/certificados.ts`.
- Para añadir un proyecto personal, crear su carpeta bajo `public/proyectos/` y añadir su ficha a `src/data/proyectos.ts`. El primero se destaca en portada.
- Editar GymLog solo en `public/proyectos/gymlog/index.html`. Mantener la ruta y las claves de almacenamiento.

## Certificados

Para activar el enlace de goFLUENT, guarda el PDF en `public/certificados/gofluent-c1.pdf`. El archivo será público. Revisa antes sus datos personales.

Edita `src/data/certificados.ts` para añadir otras fichas. Usa `tipo: "pdf"` con una URL como `/certificados/nombre.pdf` o `tipo: "externo"` con una URL HTTPS. Si el PDF falta o está vacío, la ficha se muestra sin enlace.

## Publicación

El flujo Astro Pages compila en cada push a main con Node.js 24 y comprueba la copia de GymLog. En las pull requests solo valida la compilación. Para publicar dist, seleccionar GitHub Actions en Settings → Pages → Source.

Para comprobar el resultado localmente, ejecuta `npm run build` y revisa `dist/`. No subas dist al repositorio.
