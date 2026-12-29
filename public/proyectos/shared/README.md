# Estilos compartidos

Si solo quieres cambiar Sommet, empieza por [su tema](../sommet/theme.css). Los cambios en esta carpeta afectan a todas las aplicaciones que enlacen estas hojas.

| Archivo | Cuándo editarlo |
|---|---|
| [base.css](base.css) | Tipografía base, áreas seguras del móvil, animaciones y efecto de cristal |
| [components.css](components.css) | Botones, tarjetas, campos, barras e iconos de navegación |

Para una app nueva, guarda su carpeta junto a `shared` y enlaza las hojas en este orden. Si utilizas una hoja de utilidades, cárgala antes de estas cuatro.

```html
<link rel="stylesheet" href="../shared/base.css">
<link rel="stylesheet" href="theme.css">
<link rel="stylesheet" href="../shared/components.css">
<link rel="stylesheet" href="app.css">
```

Copia el tema de Sommet como punto de partida y ajusta los colores de `:root` y `.dark`. Guarda los recursos propios dentro de la carpeta de la nueva aplicación. Para personalizar solo un componente de esa app, escribe la regla en su `app.css`.

Antes de publicar, revisa ambos modos en móvil y escritorio. Comprueba especialmente el contraste del texto de los botones y el tamaño de los campos.
