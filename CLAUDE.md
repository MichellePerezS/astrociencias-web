# Web de AstroCiencias Ecuador (ACE)

Web y blog de AstroCiencias Ecuador, asociación de divulgación de astronomía y más ciencias desde 2012. Sustituye al blog actual en Blogger (astrocienciasecu.blogspot.com).

## Pila técnica
- Astro (plantilla mínima), sin frameworks de UI ni Tailwind: CSS propio con variables.
- Contenido del blog en Markdown con colecciones de contenido de Astro.
- Despliegue en Netlify (adaptador `@astrojs/netlify`): las páginas son estáticas; solo el panel de Keystatic se ejecuta como función.
- Editor visual: Keystatic en `/keystatic`, con almacenamiento local en desarrollo y Keystatic Cloud en producción (equipo editorial de 3 personas). Configuración en `keystatic.config.ts`; su esquema debe coincidir con `src/content.config.ts`.
- Formularios con Netlify Forms: boletín (`boletin`) y envío de artículos (`articulo-colaborador`). Comentarios con Cusdis (`PUBLIC_CUSDIS_APP_ID`).

## Estructura
- `src/styles/global.css`: variables de color, tipografía, espacios y botones. Usa siempre estas variables, no colores sueltos.
- `src/layouts/Base.astro`: estructura común (cabecera, pie, fuentes, metadatos).
- `src/components/`: Header, Footer y una pieza por sección de la portada.
- Cabecera (`src/components/Header.astro`): en escritorio (≥ 1024 px), rejilla `1fr auto 1fr` con logo, navegación en el centro real y «Colabora» a la derecha. Por debajo, logo y botón de menú (`aria-controls`, `aria-expanded`, «Abrir menú»/«Cerrar menú») con un panel a todo el ancho, cuyo primer enlace es «Inicio» (solo en ese panel: en escritorio y sin JavaScript no se muestra, porque el logo ya lleva a la portada); se cierra con Esc, al pulsar un enlace y al pasar a escritorio. Sin JavaScript el botón queda `hidden` y los enlaces se ven en la cabecera; un script inline justo después de la cabecera activa el modo menú (`con-menu`) antes de pintar.
- `global.css` tiene `[hidden] { display: none !important; }`: `hidden` oculta siempre, aunque el elemento tenga su propio `display`.
- `src/pages/index.astro`: portada.
- `src/content/blog/`: un `.md` por artículo; esquema en `src/content.config.ts`.
- `src/content/autores/`: un `.yaml` por autor; los artículos lo citan en `autor` por su nombre de archivo.
- `src/content/revista/`: un `.md` por número de la revista Astro&Ciencias (colección «Revista Astro&Ciencias» en Keystatic): número, título, periodo, fecha, portada (`public/images/revista/`; opcional: sin ella se muestra un sustituto con el número), enlace al PDF (Google Drive o la web de la revista; los PDF no se suben al repositorio) y el texto de qué trae el número. Funciones en `src/lib/revista.ts`: orden (la más reciente por fecha es la «Edición vigente») y extracto (primer párrafo del texto).
  - Página de cada número: `/recursos/revista/<slug>` (`src/pages/recursos/revista/[slug].astro`), con botón «Leer la revista» en una pestaña nueva.
  - En `/recursos`, sección «Revista Astro&Ciencias» con las portadas (solo si hay números). En la portada, la sección «Revista Astro&Ciencias» muestra el último número.
- `src/content/eventos/`: un `.md` por evento, escrito a mano en Keystatic (colección «Eventos», en «Contenido»): título, inicio y fin opcional, modalidad (`presencial`, `en-linea`, `hibrido`), ciudad y lugar, enlace en línea, inscripción, grabación (`video`), área, portada (`public/images/eventos/`), resumen y descripción.
  - Horas en hora de Ecuador (America/Guayaquil, UTC−5, sin horario de verano) y se muestran como «hora de Ecuador». Keystatic las guarda con una «Z» que NO es UTC (`2026-12-13T20:00:00.000Z` = 20:00 en Ecuador); el esquema las reduce a «2026-12-13T20:00» (`src/lib/hora-ecuador.ts`) y `instante()` da el momento real. Lógica y formatos en `src/lib/eventos.ts`.
  - Un evento es «próximo» hasta que termina (`fin`, o inicio + 2 h si no tiene).
  - `/eventos`: «Próximos eventos» (el más cercano primero) y «Eventos pasados» (el más reciente primero). `/eventos/<slug>`: ficha con fecha, hora, modalidad y lugar; botones «Inscribirme» (si hay inscripción) y «Unirme en línea» (en línea o híbrido con enlace); si ya terminó, «Este evento ya terminó» en lugar de los botones y, si hay `video`, el botón secundario «Ver la grabación».
  - Se publica pocas veces (créditos de Netlify), así que próximo/pasado se decide al compilar Y en el navegador: `src/scripts/vigencia.ts` reordena `/eventos`, cambia los botones de la ficha y elige el evento de la portada («Próximo evento» o «Último evento») con la hora actual. Usa atributos `data-*` documentados en el script; si cambias esas páginas, consérvalos.
  - Crónicas: los artículos tienen un campo opcional `evento` («Evento relacionado», uno solo, por nombre de archivo), en Keystatic y en el editor `/escribir` (lista de eventos, del más reciente al más antiguo). La página del artículo muestra al final la caja «Evento relacionado» con enlace al evento; la del evento, «Lee la crónica» (o «Lee las crónicas» si son varias) con los artículos publicados que lo citan. Funciones en `src/lib/cronicas.ts`.
  - El calendario astronómico automático no va aquí (es parte del TFG).
- `src/content/equipos/`: un `.yaml` por equipo (colección «Equipos» en Keystatic, en «Contenido»). Hay cinco: `norte`, `centro` y `sur` (presenciales) y `redes-sociales` e `internacionales` (virtuales). Campos: nombre, orden opcional en `/equipos`, tipo (`presencial` o `virtual`, insignia «Presencial»/«Virtual» en `src/components/TipoEquipo.astro`), región o ciudades (vacía mientras no estén definidas), descripción breve (una línea en blanco separa párrafos), foto de grupo opcional (`public/images/equipos/`, con texto alternativo y crédito) y coordinación. Solo datos reales: los campos vacíos no se muestran.
  - Artículos y eventos tienen un campo opcional `equipos` (varios, por nombre de archivo). Aún no está en el editor `/escribir`.
  - `/equipos`: una tarjeta por equipo; sin foto, el nombre sobre los colores de la marca (como la revista sin portada) y una ilustración de línea (`src/components/IconoEquipo.astro`, por id, decorativa): Norte/Centro/Sur, el contorno del Ecuador continental con su tercio en dorado; Redes Sociales, chat y compartir; Internacionales, globo con órbita. Un equipo nuevo sin ilustración no la muestra. La página del equipo sin foto la muestra en un panel.
  - Las URL antiguas de equipos por ciudad (`/equipos/quito`, `/equipos/cuenca`, etc.) redirigen con 301 (`redirects` en `astro.config.mjs`). `/equipos/<slug>`: datos del equipo y, automáticamente, sus eventos y artículos publicados, del más reciente al más antiguo. Funciones en `src/lib/equipos.ts`.
  - En las páginas de artículos y eventos, los equipos se muestran como enlaces (`src/components/EquiposEtiquetas.astro`). «Quiénes somos» enlaza a `/equipos`.
- `src/content/areas.ts`: lista única de áreas, compartida por el esquema, Keystatic y los formularios.
- Páginas: `/blog`, `/blog/[slug]`, `/autores`, `/equipos`, `/equipos/[slug]`, `/quienes-somos`, `/eventos`, `/eventos/[slug]`, `/recursos`, `/recursos/revista/[slug]`, `/colabora`, `/colabora/escribe` (y su `/gracias`).
- Páginas de texto editables en Keystatic (grupo «Páginas»): un singleton por página, guardado en `src/content/paginas/<página>.yaml`, con su propia colección y el mismo esquema en `src/content.config.ts` (`inicio`, `quienesSomos`, `colabora`). En los campos de varias líneas, una línea en blanco separa párrafos. Correo y WhatsApp vienen de `src/content/contacto.ts`, compartido con el pie.
  - `/quienes-somos`: cabecera con datos destacados (solo datos reales), introducción, historia + misión + enfoque, «Nuestros equipos» (salen de la colección «Equipos», en su orden, con enlace a su página e insignia «Presencial» o «Virtual»), qué hacemos, liderazgo y coordinación (personas con foto opcional en `public/images/equipo/`; sin foto, iniciales) y llamada final con dos botones. Todo, incluidas las listas y los enlaces de los botones, se edita en Keystatic.
  - `/colabora`: tres tarjetas. Voluntariado (botón `mailto:` con asunto), colaboraciones (visitas a escuelas, colegios o universidades y otras propuestas, con botón `mailto:`) y donaciones («Próximamente», sin enlace). El botón «Colabora» de la cabecera lleva aquí.
- `/recursos` (`src/pages/recursos.astro`): solo contenido real, en este orden:
  1. Revista Astro&Ciencias (solo si hay números; `#revista`): una fila con desplazamiento lateral y scroll-snap, del más reciente al más antiguo (~1,3 portadas visibles en móvil, 3 en tableta, ~3,5 en escritorio). Flechas anterior/siguiente solo con ratón (`src/scripts/carrusel-revista.ts`; sin JavaScript quedan ocultas); sin librerías ni pase automático.
  2. Conferencias de YouTube (`src/components/Conferencias.astro`): los 6 últimos vídeos del feed `YOUTUBE_FEED_URL` (`src/lib/youtube.ts`; para una lista de reproducción, `feeds/videos.xml?playlist_id=…`). Se leen al compilar (estado inicial en el HTML) y `src/scripts/conferencias.ts` los actualiza desde `/api/videos` (función de Netlify, `prerender = false`), que la CDN guarda 6 h (`Netlify-CDN-Cache-Control` con `s-maxage` y `stale-while-revalidate`): los vídeos nuevos aparecen sin desplegar. NO uses compilaciones diarias (300 créditos al mes, 15 por despliegue). Reproductor ligero: la miniatura es un enlace a YouTube y, con JavaScript, al pulsarla se carga el iframe de youtube-nocookie.com. Si el feed falla (al compilar o en el navegador) no se rompe nada y queda «Ver todas en YouTube».
  3. Podcast (`src/components/Podcast.astro`): reproductor oficial de Spotify y botón «Escuchar en Spotify». Si se rellena `PODCAST_RSS_URL` (`src/lib/podcast.ts`), lista los últimos episodios del RSS (título, fecha, duración, enlace) y vuelve al reproductor si falla.
  4. «Más recursos»: AstroCiencias Radio, biblioteca virtual y la revista como «Próximamente» mientras no haya números (datos en `src/content/recursos.ts`, compartidos con la franja de la portada, que solo usa podcast, radio y charlas).
  5. «¿Generas contenido científico o astrofotografía?» con botón a `/colabora`.
  - XML sin dependencias: `src/lib/xml.ts` (expresiones regulares para estos feeds de estructura fija).
  - El enlace «Recursos» de la cabecera lleva a esta página; en la portada solo va la franja compacta.
- Editor propio (en construcción por fases, independiente de Keystatic): zona privada `/escribir`, acceso en `/escribir/entrar`.
  - Login con Netlify Identity, solo por invitación (`gotrue-js` en el navegador).
  - Roles en `app_metadata.roles`: `editor` (ve todo) o `autor` + `autor:<slug>` (ve los artículos de `src/content/autores/<slug>.yaml`).
  - El servidor valida el token contra Identity en cada petición (`src/middleware.ts`, `src/lib/identidad.ts`); el navegador lo entrega en `/api/sesion` y se guarda en la cookie HttpOnly `ace_sesion`.
  - Toda página nueva bajo `/escribir` debe llevar `export const prerender = false`.
  - Fase 2: editor visual TipTap (isla React `src/components/editor/EditorArticulo.tsx`) en `/escribir/nuevo` y `/escribir/editar/[id]`, con guardado automático.
    - Borradores en Netlify Blobs, tienda `editor-borradores` (clave = id); imágenes en `editor-imagenes` (`<id>/<uuid>.<ext>`). Lógica y permisos en `src/lib/borradores.ts`: el autor solo accede a lo que creó (`propietario.id`), el editor a todo; si no hay permiso se responde 404.
    - API privada: `POST /api/borradores`, `PUT /api/borradores/[id]` (con `version` = ETag; si no coincide, 409), `POST /api/borradores/[id]/imagenes`, `GET /api/imagenes/[borrador]/[archivo]`. El middleware exige sesión y, en escrituras, mismo `Origin`.
    - El HTML se limpia en el servidor con `src/lib/limpiar-html.ts` (solo p, h2, h3, strong, em, listas, a, blockquote e imágenes del propio borrador). Imágenes: JPG, PNG, WebP o GIF comprobados por sus bytes, máximo 4 MB (`src/lib/imagenes.ts`); SVG no.
    - En `astro dev`, el emulador local de Blobs no envía ETag al leer: `leerBorrador` lo toma del listado (solo en dev) y avisa en la terminal del motivo de cada 404.
    - Publicar en GitHub es la fase 4 (abajo).
  - Fase 3: flujo de revisión. Estados `edicion` → `revision` → `aprobado`, y `devuelto` (con comentario obligatorio) desde `revision` o `aprobado`. Las reglas están en `src/lib/flujo.ts` y se aplican siempre en el servidor:
    - Enviar: solo el propietario, desde `edicion` o `devuelto`, con título y texto. Aprobar y devolver: solo editores.
    - Editar: propietario y editores en `edicion`/`devuelto`; solo editores en `revision`; nadie en `aprobado` (403).
    - `POST /api/borradores/[id]/estado` con `{ accion, version, comentario? }`; con versión antigua, 409. Cada acción queda en `historial`.
    - Cola de editores en `/escribir/revision`, con los más antiguos primero y la marca «Reenviado».
  - Fase 4: publicación. Un editor pulsa «Publicar» en un borrador `aprobado` → `POST /api/borradores/[id]/publicar` (`{ version }`) → `src/lib/publicar.ts`:
    - Solo editores y solo desde `aprobado`, comprobado en el servidor. `/estado` no acepta `publicar`: el estado `publicado` solo se pone después de subir a GitHub. `publicado` es final: nadie edita ni devuelve.
    - Exige título, resumen, área y texto.
    - El evento relacionado (`Borrador.evento`) se valida al guardar (si no existe, se guarda sin evento) y al publicar (si se borró, se publica sin él).
    - El autor es siempre la ficha del rol `autor:<ficha>` de quien creó el borrador (`Borrador.autor`, en `src/lib/firma.ts`); nadie lo elige y el servidor ignora cualquier autor que mande el navegador. Se muestra como texto en el editor, la cola y el diálogo de publicar. Los editores también pueden tener `autor:<ficha>` (solo firma, no cambia permisos). `Borrador.autor` se actualiza cada vez que el propietario guarda o envía.
    - Sin ficha (`sin-ficha`) o con una que no existe en `src/content/autores` (`ficha-inexistente`) no se publica (422): un editor debe asignar el rol `autor:<ficha>` en Netlify Identity y devolver el borrador para que su creador lo reenvíe.
    - Convierte el HTML a Markdown (`src/lib/markdown.ts`, escapa la sintaxis de Markdown) con el frontmatter del esquema del blog, `fecha` = hoy en Ecuador y `borrador: false`.
    - Imágenes (`src/lib/optimizar-imagen.ts`): máximo 1600 px de ancho y WebP (calidad 82, bajando hasta 60 si pasa de 300 KB); los GIF van tal cual. Códecs de @jsquash en WebAssembly incrustados con `?inline` (no sharp: sin binarios nativos) y reducción propia en JavaScript, fila a fila, para no acercarse al límite de 1024 MB de la función.
    - Un solo commit en la rama con `src/content/blog/<slug>.md` y `public/images/blog/<slug>/…` (`src/lib/github.ts`, Git Data API). Si el slug existe, `-2`, `-3`…; si el .md idéntico ya existe (reintento), no vuelve a subirlo. Si la rama avanza, reintenta sin forzar. Netlify recompila con el commit.
    - Variables (solo servidor, de `process.env`, nunca `import.meta.env` ni `PUBLIC_`): `ACE_GITHUB_TOKEN` (fine-grained, solo este repositorio, «Contents: Read and write»), `ACE_GITHUB_REPO` (`propietario/repo`), `ACE_GITHUB_RAMA` (por defecto `main`), `ACE_GITHUB_API` (solo para pruebas). En `astro dev`, `astro.config.mjs` las copia de `.env`.
    - Los títulos y resúmenes se guardan como texto plano (sin entidades HTML): `textoPlano` decodifica lo que devuelve sanitize-html.
  - Prueba e2e del flujo de revisión y publicación: `npm run test:e2e` (`tests/e2e/`). Usa Chrome instalado (o `CHROME_PATH`) con `playwright-core` y sustitutos locales de Identity (autora y editora) y de la API de GitHub (repositorio en memoria); nunca escribe en el repositorio real. Arranca y para su propio `astro dev`, así que antes hay que parar el que esté en marcha (`npx astro dev stop`). Restaura `.netlify/blobs-serve` al acabar. Si cambias el flujo o los textos de la interfaz que comprueba, actualízala.
  - Correos de Identity: se usan los de por defecto (las plantillas propias exigen el plan Pro de Netlify). Enlazan a la portada con `#invite_token`, `#recovery_token` o `#confirmation_token`; un script mínimo en `Base.astro` redirige a `/escribir/entrar` conservando el hash, y esa página procesa los tres tokens. No quites ese script de Base.
  - En local, `IDENTITY_URL` apunta a la Identity del sitio publicado y `PUBLIC_IDENTITY_URL=/identidad-dev`, un proxy de Vite (solo en `astro dev`, en `astro.config.mjs`) que reenvía a ella para evitar el error de CORS. En producción `PUBLIC_IDENTITY_URL` no se define y se usa `/.netlify/identity`.
- `public/`: escudo.png y logotipo-blanco.png; Keystatic guarda las imágenes en `public/images/blog/`, `public/images/autores/`, `public/images/eventos/` y `public/images/revista/`.

## Diseño
- Estilo científico y tecnológico, tipo panel de observatorio: fondo azul noche, cuadrícula técnica sutil y órbitas.
- Colores: `--cosmos` #061423 (fondo), `--cosmos-2` #0b1a2a, `--cosmos-3` #0b2a44, `--linea` #1c3954, `--texto` #eef2f6, `--texto-suave` #a9b8c6, `--azul` #4fa3cf (botones y enlaces), `--dorado` #c6b99b (detalles y etiquetas).
- Tipografías, servidas desde el propio sitio con @fontsource (importadas en `Base.astro`, solo subconjunto latino; nada de Google Fonts): IBM Plex Sans Condensed (`--font-titulos`: títulos y botones), IBM Plex Sans (`--font-texto`: texto y etiquetas) e IBM Plex Mono (`--font-mono`: solo fechas, horas y código).
- Antetítulos y etiquetas (`.etiqueta` y las de cada componente): sin «//», IBM Plex Sans en mayúsculas, tamaño pequeño, peso 600 y `letter-spacing: 0.06em`. Sin versalitas sintéticas.
- Esquinas: `--radius-md` (8 px) para tarjetas, paneles y la caja de los formularios; `--radius-sm` (6 px) para botones, campos e insignias.
- Colores de área (`--area-<clave>` en `global.css`, mapa en `src/content/areas.ts`): las tarjetas del blog sin imagen muestran un panel de ese color, con un patrón tenue de estrellas y el nombre del área en estilo de etiqueta.
- Los artículos del blog van en fondo blanco, en modo lectura.
- Visor de fotos de los artículos (`src/components/VisorFotos.astro` y `src/scripts/visor-fotos.ts`): la imagen destacada (enlace con `data-visor`) y las fotos de la galería (`.galeria a`) se abren en un `<dialog>` nativo sobre fondo oscuro, con flechas, contador («3 / 8»), el texto alternativo como pie, cierre con ✕, Esc o clic fuera, teclas ← → y deslizar en móvil. La foto grande se pide al abrirla; el foco vuelve a la foto pulsada. Sin JavaScript, son enlaces a la imagen.
- Sin degradados morados ni emojis. Accesible: contraste 4.5:1, enlaces y botones reales, textos alternativos.

## Portada (orden de secciones)
Secciones de `src/pages/index.astro`, en orden (las cabeceras de sección usan `.cabecera-seccion` de `global.css`: el enlace «Ver todos…» va a la derecha y, por debajo de 768 px, bajo el título; sin subrayado salvo al pasar el ratón o con el foco del teclado, `:focus-visible`):
1. Hero (`HeroPortada.astro`), en el flujo normal debajo de la cabecera: antetítulo «AstroCiencias Ecuador», lema en el `h1` («Astronomía y más Ciencias»), una frase (la primera de la introducción de «Quiénes somos») y dos botones («Próximos eventos» → `/eventos`, «Únete» → `/colabora`). Todo se edita en Keystatic, singleton «Página de inicio» (`src/content/paginas/inicio.yaml`, colección `inicio`). Sin logo: ya está en la cabecera.
   - Fondo: `CieloEcuador.astro`, SVG en línea y decorativo: el ecuador como un arco dorado a modo de horizonte, la Tierra debajo con meridianos punteados y el cielo encima con constelaciones en sus posiciones reales (el Carro al norte, Orión, la Cruz del Sur y los punteros al sur) y estrellas de fondo con semilla fija. Sobre el arco, el contorno del Ecuador continental en dorado (trazo algo más grueso y relleno dorado muy tenue), girado según el arco, y un punto dorado con «0° 0′ 0″» en la Mitad del Mundo; la etiqueta va al este del contorno. Lo importante está a la derecha (`xMaxYMid slice`).
   - Escritorio (≥ 1024 px): la ilustración ocupa el fondo y una máscara CSS la borra antes de la columna del texto (nada detrás del texto). Tablet y móvil: banda arriba y texto debajo.
2. «Próximo evento» (`ProximoEvento.astro`): tarjeta compacta sin foto, como las de `/eventos` (bloque de fecha, área, título, modalidad y lugar o «En línea») con un botón: «Inscribirme» si hay inscripción. Si no queda ninguno, «Último evento»: el pasado más reciente con grabación (o el más reciente, si ninguno la tiene), con «Ver la grabación». Sin inscripción ni grabación, «Ver el evento». `candidatosEvento()` (`src/lib/portada.ts`) da hasta 5 próximos más ese pasado; `src/scripts/vigencia.ts` elige con la hora actual y cambia título y botones (`data-modo`).
3. «Últimos artículos» (`UltimosArticulos.astro`): los tres más recientes; el primero más grande, con su entradilla (`TarjetaArticulo` con `grande`).
4. «Revista Astro&Ciencias» (`RevistaPortada.astro`): el último número con su portada, «En este número» (los primeros puntos de la lista del texto, o su primer párrafo) y enlaces a su página y a `/recursos#revista`. Solo si hay números. Por debajo de 768 px, solo la portada (unos 60 % del ancho, centrada), la insignia, el título y el botón.
5. «Nuestros equipos» (`EquiposPortada.astro`): una tarjeta compacta por equipo (ilustración o foto, insignia y nombre); en una fila desde 600 px, en lista en móvil.
6. Franja «Escucha y mira» (`FranjaRecursos.astro`): podcast, radio y charlas en YouTube (a `/recursos#conferencias`), con enlace a `/recursos`. La revista no va aquí: tiene su sección.
7. Banda final «Colabora» (`BandaColabora.astro`), a todo el ancho: una línea, una frase y el botón «Quiero colaborar» a `/colabora`.
8. Pie con contacto (correo y WhatsApp) y redes: Instagram, Facebook, TikTok, YouTube, LinkedIn, X.

Los recursos tienen su propia página, `/recursos`; en la portada solo va la franja compacta.

## Reglas
- Todo el texto en español.
- Excepción: los mensajes de commit se escriben en inglés.
- Nunca ejecutes `git add`, `git commit` ni `git push`: Michelle lo hace ella misma. Al terminar un cambio, enumera los archivos modificados y propón un mensaje de commit breve en inglés.
- No inventes datos de la asociación: usa marcadores entre corchetes, como [Texto de presentación].
- El calendario de eventos calculado automáticamente queda FUERA de esta web: es parte del TFG de Michelle y se conectará más adelante mediante una API. Aquí los eventos se escriben a mano (colección «Eventos»).
- Al migrar desde Blogger, conserva las URL antiguas con redirecciones en Netlify.
