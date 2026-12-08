import { config, collection, fields, singleton } from "@keystatic/core";
import { AREAS } from "./src/content/areas";

// Proyecto de Keystatic Cloud con el formato «equipo/proyecto».
const PROYECTO_CLOUD = "astrociencias/astrociencias-web";

/** Bloque con título y texto (los párrafos se separan con una línea en blanco). */
const bloqueTexto = (label: string) =>
  fields.object(
    {
      titulo: fields.text({ label: "Título", validation: { isRequired: true } }),
      texto: fields.text({
        label: "Texto",
        description: "Deja una línea en blanco entre párrafos.",
        multiline: true,
        validation: { isRequired: true },
      }),
    },
    { label },
  );

/** Botón con texto y dirección (p. ej. /colabora). */
const enlaceBoton = (label: string) =>
  fields.object(
    {
      texto: fields.text({ label: "Texto", validation: { isRequired: true } }),
      enlace: fields.text({ label: "Dirección (p. ej. /colabora)", validation: { isRequired: true } }),
    },
    { label },
  );

export default config({
  // En local se edita directamente en los archivos; en producción, con Keystatic Cloud.
  storage: import.meta.env.DEV ? { kind: "local" } : { kind: "cloud" },
  cloud: { project: PROYECTO_CLOUD },
  locale: "es-ES",

  ui: {
    brand: { name: "AstroCiencias Ecuador" },
    navigation: { Contenido: ["blog", "autores", "equipos", "eventos", "revista"], Páginas: ["inicio", "quienesSomos", "colabora"] },
  },

  collections: {
    blog: collection({
      label: "Artículos del blog",
      slugField: "titulo",
      path: "src/content/blog/*",
      format: { contentField: "contenido" },
      entryLayout: "content",
      columns: ["titulo", "fecha"],
      previewUrl: "/blog/{slug}",
      schema: {
        titulo: fields.slug({
          name: { label: "Título" },
          slug: {
            label: "Dirección (URL)",
            description: "Se genera a partir del título. No la cambies una vez publicado.",
          },
        }),
        descripcion: fields.text({
          label: "Entradilla",
          description: "Una o dos frases. Se muestra bajo el título y en las tarjetas.",
          multiline: true,
          validation: { isRequired: true },
        }),
        fecha: fields.date({
          label: "Fecha de publicación",
          defaultValue: { kind: "today" },
          validation: { isRequired: true },
        }),
        area: fields.select({
          label: "Área",
          options: AREAS.map((a) => ({ label: a, value: a })),
          defaultValue: AREAS[0],
        }),
        tema: fields.text({
          label: "Tema (opcional)",
          description: "Etiqueta corta para la tarjeta, p. ej. «Radioastronomía».",
        }),
        autor: fields.relationship({
          label: "Autor o autora",
          collection: "autores",
          validation: { isRequired: true },
        }),
        equipos: fields.multiRelationship({
          label: "Equipos (opcional)",
          description: "Equipos relacionados. Aparece en la página de cada equipo.",
          collection: "equipos",
        }),
        evento: fields.relationship({
          label: "Evento relacionado (opcional)",
          description: "Si el artículo trata de un evento (p. ej. su crónica). El artículo enlaza al evento y el evento al artículo.",
          collection: "eventos",
        }),
        imagen: fields.image({
          label: "Imagen destacada",
          directory: "public/images/blog",
          publicPath: "/images/blog/",
        }),
        imagenAlt: fields.text({
          label: "Texto alternativo de la imagen",
          description: "Describe la imagen para quien no puede verla.",
        }),
        borrador: fields.checkbox({
          label: "Borrador",
          description: "Si está marcado, el artículo no se publica en la web.",
          defaultValue: true,
        }),
        urlBlogger: fields.text({
          label: "URL antigua en Blogger (solo artículos migrados)",
        }),
        contenido: fields.markdoc({
          label: "Texto",
          extension: "md",
          options: {
            heading: [2, 3],
            image: {
              directory: "public/images/blog",
              publicPath: "/images/blog/",
            },
          },
        }),
      },
    }),

    autores: collection({
      label: "Autores",
      slugField: "nombre",
      path: "src/content/autores/*",
      format: { data: "yaml" },
      columns: ["nombre", "rol"],
      schema: {
        nombre: fields.slug({ name: { label: "Nombre" } }),
        rol: fields.text({ label: "Rol en ACE" }),
        bio: fields.text({ label: "Biografía breve", multiline: true }),
        foto: fields.image({
          label: "Foto",
          directory: "public/images/autores",
          publicPath: "/images/autores/",
        }),
        enlace: fields.url({ label: "Web o red social (opcional)" }),
      },
    }),

    // Equipos de ACE (presenciales y virtuales). Esquema igual que la colección `equipos` de
    // src/content.config.ts. Los artículos y eventos los citan en `equipos`.
    equipos: collection({
      label: "Equipos",
      slugField: "nombre",
      path: "src/content/equipos/*",
      format: { data: "yaml" },
      columns: ["nombre", "region"],
      previewUrl: "/equipos/{slug}",
      schema: {
        nombre: fields.slug({
          name: { label: "Nombre" },
          slug: {
            label: "Dirección (URL)",
            description: "Se genera a partir del nombre. No la cambies una vez publicada.",
          },
        }),
        orden: fields.integer({
          label: "Orden (opcional)",
          description: "Posición en la página de equipos: 1 va primero. Sin orden, al final.",
        }),
        region: fields.text({ label: "Región o ciudades (opcional)", description: "Ciudades o provincias que abarca. Déjalo vacío si aún no están definidas." }),
        tipo: fields.select({
          label: "Tipo",
          description: "Se muestra como insignia en las tarjetas, la página del equipo y «Quiénes somos».",
          options: [
            { label: "Presencial", value: "presencial" },
            { label: "Virtual", value: "virtual" },
          ],
          defaultValue: "presencial",
        }),
        descripcion: fields.text({
          label: "Descripción breve (opcional)",
          description: "Deja una línea en blanco entre párrafos.",
          multiline: true,
        }),
        foto: fields.image({
          label: "Foto de grupo (opcional)",
          directory: "public/images/equipos",
          publicPath: "/images/equipos/",
        }),
        fotoAlt: fields.text({
          label: "Texto alternativo de la foto",
          description: "Describe la foto para quien no puede verla.",
        }),
        fotoCredito: fields.text({ label: "Crédito de la foto", description: "Autoría de la foto, p. ej. «Foto: Nombre Apellido»." }),
        coordinacion: fields.text({ label: "Coordinador o coordinadora (opcional)" }),
      },
    }),

    // Eventos escritos a mano (el calendario astronómico automático va aparte).
    // Esquema igual que la colección `eventos` de src/content.config.ts.
    eventos: collection({
      label: "Eventos",
      slugField: "titulo",
      path: "src/content/eventos/*",
      format: { contentField: "contenido" },
      entryLayout: "content",
      columns: ["titulo", "inicio"],
      previewUrl: "/eventos/{slug}",
      schema: {
        titulo: fields.slug({
          name: { label: "Título" },
          slug: {
            label: "Dirección (URL)",
            description: "Se genera a partir del título. No la cambies una vez publicado.",
          },
        }),
        inicio: fields.datetime({
          label: "Inicio (hora de Ecuador)",
          description: "Fecha y hora de inicio, en hora de Ecuador.",
          validation: { isRequired: true },
        }),
        fin: fields.datetime({
          label: "Fin (opcional, hora de Ecuador)",
          description: "Si lo dejas vacío, el evento pasa a «Eventos pasados» 2 horas después del inicio.",
        }),
        modalidad: fields.select({
          label: "Modalidad",
          options: [
            { label: "Presencial", value: "presencial" },
            { label: "En línea", value: "en-linea" },
            { label: "Híbrido", value: "hibrido" },
          ],
          defaultValue: "presencial",
        }),
        ciudad: fields.text({ label: "Ciudad (presencial o híbrido)", description: "Por ejemplo, «Quito»." }),
        lugar: fields.text({
          label: "Lugar (presencial o híbrido)",
          description: "Nombre del sitio o dirección.",
        }),
        enlaceEnLinea: fields.url({
          label: "Enlace para unirse en línea (en línea o híbrido)",
          description: "YouTube, Zoom, Meet… Se muestra el botón «Unirme en línea».",
        }),
        inscripcion: fields.url({
          label: "Enlace de inscripción (opcional)",
          description: "Si lo pones, se muestra el botón «Inscribirme».",
        }),
        video: fields.url({
          label: "Grabación (opcional)",
          description: "Enlace al vídeo (p. ej. YouTube). Cuando el evento termine, se muestra el botón «Ver la grabación».",
        }),
        area: fields.select({
          label: "Área",
          options: AREAS.map((a) => ({ label: a, value: a })),
          defaultValue: AREAS[0],
        }),
        equipos: fields.multiRelationship({
          label: "Equipos (opcional)",
          description: "Equipos relacionados. Aparece en la página de cada equipo.",
          collection: "equipos",
        }),
        portada: fields.image({
          label: "Imagen de portada",
          directory: "public/images/eventos",
          publicPath: "/images/eventos/",
        }),
        portadaAlt: fields.text({
          label: "Texto alternativo de la imagen",
          description: "Describe la imagen para quien no puede verla.",
        }),
        resumen: fields.text({
          label: "Resumen",
          description: "Una o dos frases. Se muestra en la portada y bajo el título.",
          multiline: true,
          validation: { isRequired: true },
        }),
        contenido: fields.markdoc({
          label: "Descripción",
          extension: "md",
          options: { heading: [2, 3], image: false, table: false },
        }),
      },
    }),

    // Revista Astro&Ciencias: una entrada por número. El PDF no se sube al
    // repositorio: el enlace apunta a Google Drive o a la web de la revista.
    // Esquema igual que la colección `revista` de src/content.config.ts.
    revista: collection({
      label: "Revista Astro&Ciencias",
      slugField: "titulo",
      path: "src/content/revista/*",
      format: { contentField: "contenido" },
      entryLayout: "content",
      columns: ["numero", "titulo", "periodo"],
      previewUrl: "/recursos/revista/{slug}",
      schema: {
        numero: fields.integer({
          label: "Número",
          description: "Número de la edición, p. ej. 12.",
          validation: { isRequired: true, min: 1 },
        }),
        titulo: fields.slug({
          name: { label: "Título" },
          slug: {
            label: "Dirección (URL)",
            description: "Se genera a partir del título. No la cambies una vez publicada.",
          },
        }),
        periodo: fields.text({
          label: "Periodo",
          description: "Por ejemplo, «Abril – Junio 2026».",
          validation: { isRequired: true },
        }),
        fecha: fields.date({
          label: "Fecha de publicación",
          description: "Ordena las ediciones: la más reciente es la «Edición vigente».",
          defaultValue: { kind: "today" },
          validation: { isRequired: true },
        }),
        portada: fields.image({
          label: "Portada",
          description: "Si no la hay, se muestra un sustituto con el número.",
          directory: "public/images/revista",
          publicPath: "/images/revista/",
        }),
        portadaAlt: fields.text({
          label: "Texto alternativo de la portada",
          description: "Describe la portada para quien no puede verla.",
        }),
        enlace: fields.url({
          label: "Enlace a la revista",
          description: "URL del PDF en Google Drive o de la web de la revista. No subas el PDF aquí.",
          validation: { isRequired: true },
        }),
        contenido: fields.markdoc({
          label: "Qué trae este número",
          description: "El primer párrafo se usa como extracto en las tarjetas.",
          extension: "md",
          options: { heading: [2, 3], image: false, table: false },
        }),
      },
    }),
  },

  // Páginas de texto. Cada una tiene su colección en src/content.config.ts con el
  // mismo esquema (inicio, quienesSomos, colabora).
  singletons: {
    inicio: singleton({
      label: "Página de inicio",
      path: "src/content/paginas/inicio",
      format: { data: "yaml" },
      schema: {
        etiqueta: fields.text({
          label: "Antetítulo",
          description: "Línea pequeña en mayúsculas sobre el lema.",
          validation: { isRequired: true },
        }),
        lema: fields.text({ label: "Lema", validation: { isRequired: true } }),
        texto: fields.text({
          label: "Texto",
          description: "Una o dos frases sobre quiénes somos.",
          multiline: true,
          validation: { isRequired: true },
        }),
        botonPrincipal: enlaceBoton("Botón principal"),
        botonSecundario: enlaceBoton("Botón secundario"),
      },
    }),
    quienesSomos: singleton({
      label: "Quiénes somos",
      path: "src/content/paginas/quienes-somos",
      format: { data: "yaml" },
      schema: {
        cabecera: fields.object(
          {
            etiqueta: fields.text({ label: "Etiqueta sobre el título", validation: { isRequired: true } }),
            titulo: fields.text({ label: "Título", validation: { isRequired: true } }),
            lema: fields.text({ label: "Lema", multiline: true, validation: { isRequired: true } }),
            datos: fields.array(
              fields.object({
                etiqueta: fields.text({ label: "Etiqueta (p. ej. «Fundación»)", validation: { isRequired: true } }),
                valor: fields.text({ label: "Valor (p. ej. «2012»)", validation: { isRequired: true } }),
              }),
              {
                label: "Datos destacados",
                description: "Solo datos reales. Se muestran junto al título.",
                itemLabel: (props) => `${props.fields.etiqueta.value} · ${props.fields.valor.value}`,
              },
            ),
          },
          { label: "Cabecera" },
        ),
        intro: fields.text({
          label: "Introducción",
          description: "Deja una línea en blanco entre párrafos.",
          multiline: true,
          validation: { isRequired: true },
        }),
        historia: bloqueTexto("Nuestra historia (tarjeta grande)"),
        mision: bloqueTexto("Nuestra misión"),
        enfoque: bloqueTexto("Nuestro enfoque"),
        presencia: fields.object(
          {
            titulo: fields.text({ label: "Título", validation: { isRequired: true } }),
            intro: fields.text({
              label: "Introducción",
              description: "Deja una línea en blanco entre párrafos.",
              multiline: true,
              validation: { isRequired: true },
            }),
          },
          {
            label: "Nuestros equipos",
            description: "Los equipos se editan en «Contenido» → «Equipos».",
          },
        ),
        queHacemos: fields.object(
          {
            titulo: fields.text({ label: "Título", validation: { isRequired: true } }),
            actividades: fields.array(
              fields.text({ label: "Actividad", multiline: true, validation: { isRequired: true } }),
              { label: "Actividades", itemLabel: (props) => props.value },
            ),
            cierre: fields.text({ label: "Frase de cierre", multiline: true }),
          },
          { label: "Qué hacemos" },
        ),
        equipo: fields.object(
          {
            titulo: fields.text({ label: "Título", validation: { isRequired: true } }),
            personas: fields.array(
              fields.object({
                nombre: fields.text({ label: "Nombre", validation: { isRequired: true } }),
                cargo: fields.text({ label: "Cargo", validation: { isRequired: true } }),
                foto: fields.image({
                  label: "Foto (opcional)",
                  description: "Cuadrada. Sin foto se muestran sus iniciales.",
                  directory: "public/images/equipo",
                  publicPath: "/images/equipo/",
                }),
              }),
              { label: "Personas", itemLabel: (props) => `${props.fields.nombre.value} · ${props.fields.cargo.value}` },
            ),
          },
          { label: "Liderazgo y coordinación" },
        ),
        llamada: fields.object(
          {
            titulo: fields.text({ label: "Título", validation: { isRequired: true } }),
            texto: fields.text({ label: "Texto (opcional)", multiline: true }),
            botonPrincipal: enlaceBoton("Botón principal"),
            botonSecundario: enlaceBoton("Botón secundario"),
          },
          { label: "Llamada final" },
        ),
      },
    }),
    colabora: singleton({
      label: "Colabora",
      path: "src/content/paginas/colabora",
      format: { data: "yaml" },
      schema: {
        titulo: fields.text({ label: "Título", validation: { isRequired: true } }),
        entradilla: fields.text({
          label: "Entradilla",
          description: "Una frase bajo el título.",
          multiline: true,
          validation: { isRequired: true },
        }),
        voluntariado: fields.object(
          {
            titulo: fields.text({ label: "Título de la tarjeta", validation: { isRequired: true } }),
            cita: fields.text({
              label: "Cita",
              description: "Se muestra entre comillas « ».",
              multiline: true,
              validation: { isRequired: true },
            }),
            introLista: fields.text({ label: "Frase antes de la lista", validation: { isRequired: true } }),
            actividades: fields.array(
              fields.text({ label: "Actividad", validation: { isRequired: true } }),
              { label: "Qué puede hacer un voluntario", itemLabel: (props) => props.value },
            ),
            boton: fields.text({ label: "Texto del botón", validation: { isRequired: true } }),
            asunto: fields.text({
              label: "Asunto del correo",
              description: "El botón abre un correo a la dirección de src/content/contacto.ts con este asunto.",
              validation: { isRequired: true },
            }),
          },
          { label: "Hazte voluntario" },
        ),
        colaboraciones: fields.object(
          {
            titulo: fields.text({ label: "Título de la tarjeta", validation: { isRequired: true } }),
            texto: fields.text({ label: "Texto", multiline: true, validation: { isRequired: true } }),
            boton: fields.text({ label: "Texto del botón", validation: { isRequired: true } }),
            asunto: fields.text({
              label: "Asunto del correo",
              description: "El botón abre un correo a la dirección de src/content/contacto.ts con este asunto.",
              validation: { isRequired: true },
            }),
          },
          { label: "Colaboraciones" },
        ),
        apoyo: fields.object(
          {
            titulo: fields.text({ label: "Título de la tarjeta", validation: { isRequired: true } }),
            texto: fields.text({ label: "Texto", multiline: true, validation: { isRequired: true } }),
          },
          { label: "Apóyanos (próximamente)" },
        ),
      },
    }),
  },
});
