# Sommet · instrucciones de mantenimiento

Lee la [guía local](README.md) y las [reglas del repositorio](../../../AGENTS.md). Empieza por el módulo correspondiente de js según la tabla del README.

- Conserva /proyectos/sommet/, el manifiesto y el acceso desde /proyectos/gymlog/. La migración de js/core.js usa sommet_migrated_v1. Comprueba que se puede repetir la apertura sin sobrescribir datos de Sommet.
- Respeta las claves de rutinas, historial, sesión activa y preferencias. Antes de cambiar la persistencia, revisa tanto js/core.js como js/history.js. Comprueba copias de GymLog y Sommet.
- Mantén la edición rápida en móvil. Comprueba formatos como 3x12, 3 x 12, 40 s y cardio. En cardio verifica minutos, distancias decimales y cambio entre km y mi.
- Traduce los textos de interfaz con js/i18n.js. Conserva los nombres de rutinas y ejercicios que escribió la persona.
- Para un cambio visual propio usa theme.css o app.css. Si afecta a ambas apps, consulta [shared](../shared/AGENTS.md).

## Prueba de regresión

Crea una rutina de prueba, inicia el entrenamiento, añade una serie y recarga. Verifica que la sesión se recupera. Termina, comprueba el historial y restaura una exportación JSON en otro perfil. Si cambias navegación o iconos, prueba también el acceso antiguo.
