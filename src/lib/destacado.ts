// Bloque «Destacado» de la portada: una sola pieza grande.
//
// Prioridad:
//   1. El próximo evento (`proximoEvento`), si hay alguno que no haya terminado.
//   2. Si no, el último artículo publicado del blog.
//
// La web se publica pocas veces, así que la portada no recibe un solo destacado
// sino una lista de candidatos en orden (`candidatosDestacado`): los próximos
// eventos y, al final, el último artículo. Cada evento lleva `caduca` (su fin) y
// el navegador (src/scripts/vigencia.ts) muestra el primero que no ha caducado.
// Sin JavaScript se ve el primero, elegido al compilar.
import { articulosPublicados, autorDe, fechaLarga, type Articulo } from "./blog";
import {
  MODALIDADES,
  dondeEs,
  fechaMedia,
  finDe,
  hora,
  inicioDe,
  proximos,
  todosLosEventos,
  urlEvento,
  type Evento,
} from "./eventos";

export interface Destacado {
  tipo: "evento" | "articulo";
  /** Etiqueta corta sobre el título, p. ej. «Física y química». */
  categoria: string;
  /** Línea de metadatos en monoespaciada (fecha, autor, lugar…). */
  meta: string[];
  titulo: string;
  resumen: string;
  imagen?: string | null;
  imagenAlt?: string | null;
  boton: { texto: string; enlace: string };
  /** Si es un artículo, su id: «Últimos artículos» lo excluye. */
  articuloId?: string;
  /** Si es un evento, cuándo termina (ISO): a partir de entonces ya no se muestra. */
  caduca?: string;
}

/** Cuántos próximos eventos se preparan como candidatos (por si pasan antes de recompilar). */
const MAX_EVENTOS = 5;

function desdeEvento(evento: Evento): Destacado {
  const { titulo, resumen, area, modalidad, portada, portadaAlt } = evento.data;
  const inicio = inicioDe(evento);
  const donde = dondeEs(evento);
  return {
    tipo: "evento",
    categoria: area,
    meta: [
      `${fechaMedia(inicio)} · ${hora(inicio)} (hora de Ecuador)`,
      donde === MODALIDADES[modalidad] ? donde : `${MODALIDADES[modalidad]} · ${donde}`,
    ],
    titulo,
    resumen,
    imagen: portada,
    imagenAlt: portadaAlt,
    boton: { texto: "Ver el evento", enlace: urlEvento(evento) },
    caduca: finDe(evento).toISOString(),
  };
}

/** Próximos eventos (aún sin terminar al compilar), del más cercano al más lejano. */
async function proximosEventos(): Promise<Destacado[]> {
  return proximos(await todosLosEventos())
    .slice(0, MAX_EVENTOS)
    .map(desdeEvento);
}

/** El próximo evento para destacar, o null si no queda ninguno. */
export async function proximoEvento(): Promise<Destacado | null> {
  return (await proximosEventos())[0] ?? null;
}

/** Artículos publicados, del más nuevo al más antiguo (nunca borradores, tampoco en dev). */
export async function ultimosArticulos(): Promise<Articulo[]> {
  return (await articulosPublicados()).filter((a) => !a.data.borrador);
}

async function desdeArticulo(articulo: Articulo): Promise<Destacado> {
  const { titulo, descripcion, area, tema, fecha, imagen, imagenAlt } = articulo.data;
  const autor = await autorDe(articulo);
  return {
    tipo: "articulo",
    categoria: tema || area,
    meta: [fechaLarga(fecha), autor.data.nombre],
    titulo,
    resumen: descripcion,
    imagen,
    imagenAlt,
    boton: { texto: "Leer el artículo", enlace: `/blog/${articulo.id}` },
    articuloId: articulo.id,
  };
}

/**
 * Candidatos a «Destacado», en orden de preferencia: los próximos eventos y, al
 * final, el último artículo (que no caduca). La portada los incluye todos y
 * muestra el primero vigente.
 */
export async function candidatosDestacado(): Promise<Destacado[]> {
  const eventos = await proximosEventos();
  const [ultimo] = await ultimosArticulos();
  return ultimo ? [...eventos, await desdeArticulo(ultimo)] : eventos;
}

/** Lo que se destaca al compilar, o null si no hay nada que mostrar. */
export async function obtenerDestacado(): Promise<Destacado | null> {
  return (await candidatosDestacado())[0] ?? null;
}
