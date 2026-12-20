# IA SUPREMA

Comunidad para descubrir y compartir videos creados con inteligencia artificial.

## Primera versión
- Interfaz adaptable a móviles y escritorio.
- Buscador y filtros por categoría.
- Formulario para seleccionar un video y crear una vista previa local.
- Sección preparada para integrar TikTok.

**Importante:** los videos que aparecen como ejemplo son imágenes ilustrativas. El formulario de subida crea una vista previa únicamente en el navegador actual; todavía no guarda archivos en un servidor ni los muestra a otros visitantes. La autenticación, el panel de administración, la moderación y las descargas públicas requieren configurar un backend.

## Archivos
- `index.html`: estructura.
- `styles.css`: diseño.
- `app.js`: galería y vista previa local.

## Siguiente fase: backend
Necesitamos una base de datos, almacenamiento de videos, autenticación, panel de administración y moderación. Las claves privadas y tokens nunca deben ponerse en JavaScript público.

## Integración oficial con TikTok
La Display API permite mostrar videos recientes de una cuenta que autorice la aplicación, con Login Kit y los permisos `user.info.basic` y `video.list`. No permite rastrear automáticamente todos los videos de TikTok. La API entrega metadatos y enlaces de inserción; no concede por sí sola permiso para descargar el archivo original.

Documentación oficial:
- https://developers.tiktok.com/docs/en/display-api-overview
- https://developers.tiktok.com/docs/en/display-api-get-started
- https://developers.tiktok.com/docs/en/login-kit-overview

## Activar GitHub Pages
En el repositorio, abre Settings → Pages → Build and deployment → Deploy from a branch. Selecciona `main` y `/ (root)`, y guarda.
