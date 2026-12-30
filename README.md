# Kayler Borges · Portfolio

[Portfolio](https://kdborges.github.io/) · [English](https://kdborges.github.io/?lang=en) · [Saisons](https://kdborges.github.io/proyectos/saisons/) · [Sommet](https://kdborges.github.io/proyectos/sommet/)

El portfolio usa Astro y TypeScript. Las aplicaciones son páginas estáticas con HTML, CSS y JavaScript. Cada una guarda sus datos en el navegador.

## Retomar el proyecto

Para trabajar con Codex, empieza por las [instrucciones generales](AGENTS.md). Cada carpeta tiene una guía de edición y otra para el agente.

| Área | Guía de edición | Instrucciones para Codex |
| --- | --- | --- |
| Saisons · diario | [README](public/proyectos/saisons/README.md) | [AGENTS](public/proyectos/saisons/AGENTS.md) |
| Sommet · entrenamiento | [README](public/proyectos/sommet/README.md) | [AGENTS](public/proyectos/sommet/AGENTS.md) |
| Estilos compartidos | [README](public/proyectos/shared/README.md) | [AGENTS](public/proyectos/shared/AGENTS.md) |
| Enlaces antiguos de GymLog | [README](public/proyectos/gymlog/README.md) | [AGENTS](public/proyectos/gymlog/AGENTS.md) |

## Editar el portfolio

- [Perfil](src/data/perfil.ts), [experiencia](src/data/experiencia.ts), [formación](src/data/formacion.ts) y [certificados](src/data/certificados.ts). Los PDF están en `public/certificados/`.
- [Página principal](src/pages/index.astro), [componentes](src/components) y [estilos](src/styles/global.css).
- [Catálogo](src/data/proyectos.ts). La primera entrada aparece en portada. Cambiar el orden conserva las rutas.
- [Tarjetas de proyecto](src/components/Projects.astro). Las capturas de Saisons son `public/saisons-es.png` y `public/saisons-en.png`. Si cambia el destacado, revisa también la etiqueta accesible de la flecha en la página principal.

## Probar en local

Desde la raíz, con Node.js 24 y npm, ejecuta `npm ci` y después `npm run dev`. Abre la URL que aparece en la terminal. Para probar únicamente las aplicaciones puedes ejecutar `python3 -m http.server 8000 --directory public` y abrir las rutas bajo `http://localhost:8000/proyectos/`.

`npm run build` comprueba los tipos y genera `dist/`. El [flujo de GitHub Actions](.github/workflows/deploy.yml) publica en Pages al subir cambios a `main`.
