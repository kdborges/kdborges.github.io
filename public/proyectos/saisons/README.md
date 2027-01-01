# Saisons 1.2.1

Diario personal en español e inglés. La aplicación funciona con HTML, CSS y JavaScript. Desde la carpeta public del portfolio ejecuta `python3 -m http.server 8000` y abre http://localhost:8000/proyectos/saisons/. También funciona con el servidor de Astro.

## Guía de edición

| Quiero cambiar | Archivo |
| --- | --- |
| Icono de la aplicación y del catálogo | logo.svg |
| Pantalla de inicio en iPhone | apple-touch-icon.png · exporta logo.svg a 136 px centrado sobre fondo #101319 de 180 × 180 px |
| Instalación en Android | manifest.webmanifest, icon-192.png e icon-512.png · mismo logo y fondo que en iPhone, con un margen del 12 % a cada lado |
| Colores por estación y tintes claros y oscuros | appearance.css |
| Paisajes, árboles y preferencias visuales | appearance.js |
| Tipografía, tarjetas, botones y formularios | theme.css |
| Reglas comunes con Sommet | ../shared/base.css y ../shared/components.css |
| Formularios y ajustes | index.html |
| Español e inglés | locales/es.js, locales/en.js e i18n.js |
| Calendario, pestañas y datos de ejemplo | app.js |
| Unidades habituales y registro de días | tracking.js |
| Metas, cantidades por día y acontecimientos futuros | journal.js |
| Edición, archivo y eliminación | management.js |
| Seguimientos, gráficas, movimientos en euros, vínculos y ampliaciones | tracking-ui.js y tracking-ui.css |
| Rachas, tarjetas anuales y meses desplegables | insights.js e insights.css |
| Resumen imprimible | report.js y report.css |
| Copias JSON y base de datos | storage.js |
| Archivos disponibles sin conexión | sw.js |

Para nuevos textos con clave usa t en ambos catálogos. Las frases de interfaz que usan tr tienen su equivalente en el diccionario english de locales/en.js. Los textos guardados por el usuario mantienen su idioma. Elige idioma desde Ajustes → Preferencias. El parámetro ?lang=en tiene prioridad al abrir el enlace.

## Datos y copias

Los registros viven en IndexedDB, base saisons. Las preferencias viven en localStorage. Cada navegador y origen tiene sus datos. Los scripts del mismo origen comparten acceso al almacenamiento. No se envían entradas a GitHub ni se sincronizan entre dispositivos. Los archivos JSON contienen texto legible. Guárdalos fuera del repositorio.

Antes de cambiar de dispositivo, URL o navegador, exporta desde Ajustes. Restaurar reemplaza el diario tras confirmar. Se aceptan copias v1, v2 y v3. Los registros antiguos sin cantidades individuales usan el valor que tenían al migrar. El PDF se obtiene desde Mi año mediante el diálogo de impresión y no permite restaurar el diario.

El borrado de ejemplos conserva las entradas personalizadas. Los archivados cuentan para las estadísticas. Las semanas se cuentan desde el lunes. Para objetivos de 1 a 6 días por semana la racha mide semanas cumplidas. Los demás hábitos cuentan días seguidos.

## Antes de publicar

Prueba en HTTPS o localhost. Espera a que termine la primera carga con conexión antes de probar sin red. Al cambiar JS, CSS o HTML, incrementa la versión de sw.js y actualiza la lista de recursos si añades archivos. Cierra las pestañas anteriores para activar la actualización. La caché puede ser eliminada por el navegador. Comprueba las copias con datos ficticios.

## Primera visita

El botón rojo de la cabecera y la opción de Ajustes abren la misma ventana para quitar los ejemplos. Cuando ya no quedan ejemplos, ambos accesos desaparecen. Puedes gestionar los registros archivados en Ajustes.

[Instrucciones para Codex](AGENTS.md) · [Portfolio](../../../README.md) · [Abrir Saisons](https://kdborges.github.io/proyectos/saisons/)

## Seguimientos y metas

En Metas → Seguimientos puedes registrar valores diarios con objetivo opcional. En euros se permiten varios movimientos y correcciones de saldo. Un seguimiento sigue activo tras alcanzar su objetivo. Las metas completadas se pueden ampliar conservando el hito anterior. Una meta acumulativa admite un hábito compatible. Desvincular elimina sus aportaciones calculadas y conserva las marcas del hábito. Las nuevas exportaciones usan v3.

En Mi año y Mi historia cada tarjeta abre su detalle. Cada mes puede abrirse, ampliarse o cerrarse de forma independiente. El PDF incluye el periodo completo. Las copias JSON están en Ajustes. Los recuerdos usan el día elegido en Inicio y la cuenta atrás se muestra en Hoy.

En Hábitos → ••• → Finalizar hábito, el último día marcado cierra el periodo. Los hábitos archivados anteriormente siguen esta misma regla. Ajustes → Archivados y finalizados permite reactivar desde hoy. Se conservan las marcas, cantidades y pausas entre periodos. Sin marcas, el hábito finalizado solo se puede recuperar desde Ajustes.
