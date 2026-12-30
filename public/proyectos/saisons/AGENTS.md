# Saisons · instrucciones de mantenimiento

Lee la [guía local](README.md) y las [reglas del repositorio](../../../AGENTS.md). Los scripts clásicos se cargan en el orden de index.html. Revisa las dependencias antes de reordenarlos.

## Comportamiento que hay que conservar

- storage.js usa IndexedDB, base saisons, almacén journal, clave current. Conserva la comprobación de revisión entre pestañas, las escrituras atómicas y la validación previa a restaurar. No confundas la versión de la base, schemaVersion del JSON y la versión de caché en sw.js.
- management.js distingue ejemplos y contenido personal. Los dos accesos para quitar ejemplos dependen de la misma comprobación. Tras eliminarlos deben desaparecer de Inicio y Ajustes incluso después de recargar. Conserva las entradas editadas. Borrar todo requiere una confirmación diferente.
- Usa fechas locales. Distingue la creación del hábito de su inicio efectivo. Permite registros anteriores y bloquea los futuros. Un plan pendiente solo se completa por acción del usuario.
- Las cantidades diarias conservan su valor histórico. Verifica que siete días de 15 minutos siguen sumando 105 tras cambiar el valor por defecto. El siguiente día de 35 debe llevar el total a 140.
- Comprueba los tres tipos de meta, las semanas de lunes a domingo y la coherencia de Mi año con el PDF. Los textos escritos por el usuario se conservan al cambiar de idioma.
- Si cambian recursos de la aplicación, revisa la lista y versión de sw.js. Limita el alcance de la caché a Saisons. Para CSS común lee [shared](../shared/AGENTS.md).

## Pruebas según el cambio

Verifica el flujo afectado en ambos idiomas. Para persistencia, exporta y restaura en otro perfil, prueba una copia inválida y comprueba que no sustituye el diario. Para cambios de caché, prueba una primera carga en línea y una recarga sin red tras activar el servicio. Para informes, revisa el PDF con un año bisiesto y con varias páginas.
