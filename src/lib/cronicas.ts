// Relación entre artículos y eventos: un artículo puede citar un evento en su
// campo opcional `evento` (p. ej. la crónica de lo que pasó). La página del
// artículo enlaza al evento y la del evento muestra «Lee la crónica».
import { getCollection, getEntry } from "astro:content";
import { articulosPublicados, type Articulo } from "./blog";
import { fechaMedia, inicioDe, type Evento } from "./eventos";

/** El evento relacionado del artículo, si tiene y existe. */
export async function eventoDe(articulo: Articulo): Promise<Evento | undefined> {
  const ref = articulo.data.evento;
  return ref ? getEntry(ref) : undefined;
}

/** Artículos publicados que citan el evento, del más reciente al más antiguo. */
export async function cronicasDe(evento: Evento): Promise<Articulo[]> {
  const articulos = await articulosPublicados();
  return articulos.filter((a) => a.data.evento?.id === evento.id);
}

/** Opción de la lista «Evento relacionado» del editor /escribir. */
export interface OpcionEvento {
  id: string;
  /** «13 de diciembre de 2026 · Título del evento» */
  etiqueta: string;
}

/** Todos los eventos para el editor, del más reciente al más antiguo. */
export async function opcionesEventos(): Promise<OpcionEvento[]> {
  const eventos = await getCollection("eventos");
  return eventos
    .sort((a, b) => inicioDe(b).getTime() - inicioDe(a).getTime())
    .map((e) => ({ id: e.id, etiqueta: `${fechaMedia(inicioDe(e))} · ${e.data.titulo}` }));
}

/** Si existe un evento con ese id (lo comprueba el servidor al guardar y al publicar). */
export async function existeEvento(id: unknown): Promise<boolean> {
  return typeof id === "string" && id !== "" && !!(await getEntry("eventos", id));
}
