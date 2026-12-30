# Portfolio de Kayler Borges

## Al comenzar

- Lee el [README](README.md) y abre de forma explícita el README.md y el AGENTS.md del área afectada. Si trabajas desde la raíz, las guías anidadas pueden quedar fuera del contexto inicial.
- Localiza el cambio en el código actual. Comprueba la rama, el estado de Git y los cambios locales. Respeta las modificaciones ajenas a la tarea.
- Responde en español salvo indicación distinta. Para prototipos, ofrece una vista local y pasos concretos de prueba. Publica únicamente cuando el usuario lo solicite. Un push a main despliega Pages.

## Mapa del repositorio

- Astro y TypeScript en src. Edita el contenido bilingüe en src/data, las vistas en src/components y la navegación en src/pages/index.astro. dist es generado.
- Diario en [Saisons](public/proyectos/saisons/AGENTS.md), entrenamientos en [Sommet](public/proyectos/sommet/AGENTS.md), CSS común en [shared](public/proyectos/shared/AGENTS.md) y redirección histórica en [GymLog](public/proyectos/gymlog/AGENTS.md).
- Mantén las aplicaciones estáticas, ligeras y fáciles de editar. Prioriza JavaScript nativo y estilos separados. Evita añadir dependencias para tareas que resuelve el navegador.
- Conserva las rutas públicas, los enlaces guardados y el acceso antiguo de iPhone en la raíz. Al cambiar el destacado, revisa el catálogo, la portada, sus imágenes y etiquetas accesibles en ambos idiomas.

## Datos y verificación

- Las aplicaciones comparten origen. Limita las operaciones a las claves y bases de la aplicación correspondiente. Evita borrar todo el almacenamiento del navegador. Prueba en perfiles aislados con datos ficticios.
- Conserva las copias anteriores al cambiar esquemas. Trata las importaciones y el texto del usuario como datos sin confianza. Usa textContent o escapa los valores al generar HTML.
- Comprueba español e inglés, tema claro y oscuro, móvil estrecho y escritorio cuando cambie la interfaz. Para cambios de código del portfolio ejecuta npm ci si faltan dependencias y npm run build con Node 24. Las aplicaciones de public requieren pruebas directas en navegador.
- Actualiza la documentación afectada. Revisa el diff y los archivos preparados antes de confirmar. Si se pidió publicar, verifica Actions y las rutas públicas. Indica qué pruebas realizaste y qué quedó sin verificar.
