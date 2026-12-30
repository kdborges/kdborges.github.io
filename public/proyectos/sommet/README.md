# Sommet 1.2 · Personalización

Abre public/proyectos/sommet en VS Code. Guarda los cambios y recarga la web. Para trabajar solo con Sommet puedes servir la carpeta public con Live Server y abrir /proyectos/sommet/. Mantén shared al lado de sommet.

- theme.css controla el color principal, la tipografía, los fondos, los tamaños y los bordes. El bloque .dark cambia solo el modo oscuro.
- app.css define la portada y los detalles propios de Sommet.
- assets/logo.svg es el símbolo del encabezado y la pestaña. assets/icon.png es el icono para iPhone (180 × 180).
- assets/portada.svg es la ilustración. Para usar una foto, deja una imagen en assets y cambia --cover en theme.css. Mantén el lado izquierdo oscuro para leer el texto.
- assets/entrenar.svg, rutinas.svg e historial.svg son siluetas transparentes. La barra aplica el color activo.
- ../shared/components.css define los botones, tarjetas y campos compartidos. Para modificar solo Sommet añade la regla en app.css.
- utilities.css contiene las utilidades de maquetación ya compiladas con Tailwind 3.4.17. No necesitas instalar Tailwind. Para añadir estilos usa clases propias en app.css.
- js/workout.js contiene el texto de portada y las pantallas de entrenamiento. js/core.js incluye los datos iniciales, la migración y la guía de formatos.

## Ejemplo

Para botones morados y redondos cambia estos valores en theme.css dentro de :root y ajusta también --primary en .dark si quieres cambiar el modo oscuro.

    --primary: #6836ce;
    --button-radius: 30px;

## Datos

Sommet 1.2 exporta copias JSON v2 con rutinas, historial, sesión activa, tema, idioma y unidades de cardio por ejercicio. Al importar una copia v2 se reemplazan esos datos tras confirmar. Las copias JSON v1 de Sommet siguen siendo válidas y conservan el idioma y las preferencias de unidades locales. El TXT es solo para lectura.

Para crear un acceso en iPhone, abre [Sommet](https://kdborges.github.io/proyectos/sommet/) en Safari y usa Compartir → Añadir a pantalla de inicio. Guarda un JSON antes de sustituir un icono y comprueba los datos desde el nuevo acceso.

## Cambiar el logo

| Dónde aparece | Qué sustituir |
|---|---|
| Junto a Entrenar y en la pestaña del navegador | `assets/logo.svg` |
| Pantalla de inicio del iPhone | `assets/icon.png` cuadrado de 180 × 180 px |
| Fondo de la tarjeta de inicio | `assets/portada.svg` |

En `assets/logo.svg`, cambia --azul y --naranja para el modo claro, --cielo y --ambar para el oscuro. El favicon sigue el tema del sistema. Para usar otro SVG conserva el nombre. Si cambias de formato, actualiza el favicon y la imagen en index.html y la ruta en applyTheme de js/core.js. Sustituye también los PNG de instalación por separado.

Android utiliza `assets/icon-192.png` y `assets/icon-512.png` mediante manifest.webmanifest. En iOS puede ser necesario volver a añadir el acceso directo. Guarda una copia de tus datos antes.

## Cambiar una sola cosa

Para redondear únicamente el botón de inicio, añade al final de [app.css](app.css) esta regla.

```css
.hero .primary {
  border-radius: 30px;
}
```

Para cambiar la portada por una foto, guarda `assets/montana.jpg` y modifica la línea correspondiente de [theme.css](theme.css).

```css
--cover: url("assets/montana.jpg");
```

## Dónde está la lógica

| Archivo | Qué encontrarás |
|---|---|
| [index.html](index.html) | Cabecera, navegación y enlaces a los estilos |
| [js/app.js](js/app.js) | Arranque, ventanas y confirmaciones |
| [js/core.js](js/core.js) | Datos de ejemplo, almacenamiento, formatos y tema |
| [js/workout.js](js/workout.js) | Portada, series, unidades y cronómetro |
| [js/routines.js](js/routines.js) | Crear, editar y eliminar rutinas |
| [js/history.js](js/history.js) | Historial, importación y exportación |

El nombre, la ruta y las descripciones del portfolio se editan en [proyectos.ts](../../../src/data/proyectos.ts).

Consulta también la [guía de estilos compartidos](../shared/README.md).

El catálogo del portfolio reutiliza el mismo SVG. Si cambias la ruta, actualiza el campo `icono` en `src/data/proyectos.ts`.

## Idiomas

El botón EN o ES indica el idioma al que puedes cambiar. La preferencia se guarda en `sommet_language`. Puedes abrir la app con ?lang=en o ?lang=es.

Edita los textos en locales/es.js y locales/en.js con las mismas claves. Usa tr('clave') desde JavaScript o data-text="clave" en HTML. js/i18n.js controla el selector y el formato regional. Los nombres ya guardados se conservan en su idioma original.

## Retomar el mantenimiento

[Instrucciones para Codex](AGENTS.md) · [Portfolio](../../../README.md) · [Abrir Sommet](https://kdborges.github.io/proyectos/sommet/)

Las rutinas, el historial y la sesión en curso se guardan en localStorage. Para cambiar de dispositivo, exporta desde Historial y guarda el JSON fuera del repositorio. Usa un perfil de navegador aparte para probar restauraciones.
