import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { AREAS } from "./content/areas";
import { horaLocal } from "./lib/hora-ecuador";

// Este esquema debe coincidir con keystatic.config.ts.
// Los campos opcionales aceptan null porque Keystatic guarda así los campos vacíos.

// Equipos: lista de equipos a los que se puede asociar un artículo
// o un evento (campo `equipos`, opcional). Keystatic guarda [] o nada.
const equiposAsociados = z
  .array(reference("equipos"))
  .nullish()
  .transform((v) => v ?? []);

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    titulo: z.string(),
    // Entradilla: se muestra bajo el título y en las tarjetas.
    descripcion: z.string(),
    fecha: z.coerce.date(),
    area: z.enum(AREAS),
    // Etiqueta corta opcional para la tarjeta (p. ej. «Radioastronomía»).
    tema: z.string().nullish(),
    autor: reference("autores"),
    imagen: z.string().nullish(),
    imagenAlt: z.string().nullish(),
    // URL antigua en Blogger, para generar redirecciones al migrar.
    urlBlogger: z.string().nullish(),
    borrador: z.boolean().default(false),
    equipos: equiposAsociados,
    // Evento del que trata el artículo (p. ej. su crónica). Opcional: la página
    // del artículo enlaza al evento y la del evento muestra «Lee la crónica».
    evento: reference("eventos").nullish(),
  }),
});

const autores = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/content/autores" }),
  schema: z.object({
    nombre: z.string(),
    rol: z.string().nullish(),
    bio: z.string().nullish(),
    foto: z.string().nullish(),
    enlace: z.string().nullish(),
  }),
});

// Equipos de ACE (src/content/equipos/<slug>.yaml), igual que en
// keystatic.config.ts. Solo el nombre es obligatorio.
const equipos = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/content/equipos" }),
  schema: z.object({
    nombre: z.string(),
    // Orden en /equipos (de menor a mayor); sin orden, al final.
    orden: z.number().int().nullish(),
    region: z.string().nullish(),
    // Presencial o virtual (insignia en las tarjetas, la página y «Quiénes somos»).
    tipo: z.enum(["presencial", "virtual"]),
    descripcion: z.string().nullish(),
    foto: z.string().nullish(),
    fotoAlt: z.string().nullish(),
    fotoCredito: z.string().nullish(),
    coordinacion: z.string().nullish(),
  }),
});

// Revista Astro&Ciencias: un .md por número (igual que en keystatic.config.ts).
// El texto describe qué trae el número; el PDF está fuera del repositorio
// (`enlace`, Google Drive o la web de la revista).
const revista = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/revista" }),
  schema: z.object({
    numero: z.number().int().positive(),
    titulo: z.string(),
    periodo: z.string(),
    fecha: z.coerce.date(),
    // Opcional: algunos números antiguos no tienen portada (se muestra un sustituto).
    portada: z.string().nullish(),
    portadaAlt: z.string().nullish(),
    enlace: z.string().url(),
  }),
});

// Eventos escritos a mano (igual que en keystatic.config.ts). Las horas son de
// Ecuador; Keystatic las guarda con una «Z» que no significa UTC (ver
// src/lib/eventos.ts): aquí se reducen a «2026-12-13T20:00».
const horaEcuador = z
  .union([z.string(), z.date()])
  .transform(horaLocal)
  .refine((v) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v), "Fecha y hora no válidas");

const eventos = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/eventos" }),
  schema: z.object({
    titulo: z.string(),
    inicio: horaEcuador,
    fin: horaEcuador.nullish(),
    modalidad: z.enum(["presencial", "en-linea", "hibrido"]),
    ciudad: z.string().nullish(),
    lugar: z.string().nullish(),
    enlaceEnLinea: z.string().url().nullish(),
    inscripcion: z.string().url().nullish(),
    // Grabación: botón «Ver la grabación» cuando el evento ya terminó.
    video: z.string().url().nullish(),
    area: z.enum(AREAS),
    equipos: equiposAsociados,
    portada: z.string().nullish(),
    portadaAlt: z.string().nullish(),
    resumen: z.string(),
  }),
});

// Páginas de texto editables en Keystatic como singletons: un .yaml por página
// en src/content/paginas y una colección por página (cada una con su esquema,
// igual que su singleton en keystatic.config.ts). Los párrafos van en campos de
// texto de varias líneas: una línea en blanco separa párrafos.
const paginaDe = (archivo: string) => glob({ pattern: archivo, base: "./src/content/paginas" });

// Quiénes somos (src/content/paginas/quienes-somos.yaml).
const bloqueTexto = z.object({ titulo: z.string(), texto: z.string() });
const boton = z.object({ texto: z.string(), enlace: z.string() });

const quienesSomos = defineCollection({
  loader: paginaDe("quienes-somos.yaml"),
  schema: z.object({
    cabecera: z.object({
      etiqueta: z.string(),
      titulo: z.string(),
      lema: z.string(),
      datos: z.array(z.object({ etiqueta: z.string(), valor: z.string() })),
    }),
    intro: z.string(),
    historia: bloqueTexto,
    mision: bloqueTexto,
    enfoque: bloqueTexto,
    // Los equipos salen de la colección `equipos`.
    presencia: z.object({
      titulo: z.string(),
      intro: z.string(),
    }),
    queHacemos: z.object({
      titulo: z.string(),
      actividades: z.array(z.string()),
      cierre: z.string().nullish(),
    }),
    equipo: z.object({
      titulo: z.string(),
      personas: z.array(z.object({ nombre: z.string(), cargo: z.string(), foto: z.string().nullish() })),
    }),
    llamada: z.object({
      titulo: z.string(),
      texto: z.string().nullish(),
      botonPrincipal: boton,
      botonSecundario: boton,
    }),
  }),
});

// Página de inicio: textos del hero de la portada (src/content/paginas/inicio.yaml).
const inicio = defineCollection({
  loader: paginaDe("inicio.yaml"),
  schema: z.object({
    etiqueta: z.string(),
    lema: z.string(),
    texto: z.string(),
    botonPrincipal: boton,
    botonSecundario: boton,
  }),
});

// Colabora (src/content/paginas/colabora.yaml).
const colabora = defineCollection({
  loader: paginaDe("colabora.yaml"),
  schema: z.object({
    titulo: z.string(),
    entradilla: z.string(),
    voluntariado: z.object({
      titulo: z.string(),
      cita: z.string(),
      introLista: z.string(),
      actividades: z.array(z.string()),
      boton: z.string(),
      asunto: z.string(),
    }),
    colaboraciones: z.object({
      titulo: z.string(),
      texto: z.string(),
      boton: z.string(),
      asunto: z.string(),
    }),
    apoyo: z.object({
      titulo: z.string(),
      texto: z.string(),
    }),
  }),
});

export const collections = { blog, autores, equipos, revista, eventos, inicio, quienesSomos, colabora };
