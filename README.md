# IA SUPREMA

Plataforma visual para descubrir videos de inteligencia artificial.

## Funciones actuales
- Interfaz renovada para móvil y escritorio.
- Categorías, búsqueda y feed de tarjetas.
- Añadir un enlace público de TikTok con su reproductor oficial incrustado.
- Los enlaces añadidos se guardan en el almacenamiento local del navegador.
- Subida local de video para vista previa en el dispositivo.
- No descarga ni vuelve a alojar videos de TikTok.

## Añadir videos de TikTok
Usa el botón **Añadir TikTok** y pega un enlace canónico que contenga `/video/NUMERO`, por ejemplo `https://www.tiktok.com/@usuario/video/1234567890123456789`. Los enlaces cortos deben abrirse primero en TikTok y copiarse como URL completa.

**Importante:** la lista de enlaces se guarda solo en el navegador donde se añadió. No se comparte con otros visitantes. Para que aparezcan automáticamente para todos se necesita backend con base de datos y autenticación.

## Sincronización automática oficial de TikTok
La Display API permite consultar los videos recientes de creadores que autoricen la aplicación. Requisitos:
- Cuenta en TikTok for Developers.
- Aprobación de Login Kit y Display API.
- Scopes `user.info.basic` y `video.list`.
- Backend seguro para el OAuth, guardar y renovar tokens y consultar `POST /v2/video/list/`.
- Guardar metadatos y `embed_link` en una base de datos; no guardar secretos en el JavaScript público.

La Display API no es un buscador abierto de todos los videos públicos de TikTok. Research API está restringida a investigadores que cumplan los requisitos y reciban aprobación.

Documentación:
- https://developers.tiktok.com/docs/en/display-api-overview
- https://developers.tiktok.com/docs/en/display-api-get-started
- https://developers.tiktok.com/docs/en/login-kit-manage-user-access-tokens
- https://developers.tiktok.com/docs/en/about-research-api

## Próxima infraestructura
Para sincronizar contenido entre todos los visitantes, configurar Supabase (Auth + Postgres + Edge Functions) o un servidor equivalente. Variables y secretos de TikTok deben permanecer exclusivamente en el backend.

## GitHub Pages
Settings → Pages → Deploy from a branch → main → /(root).
