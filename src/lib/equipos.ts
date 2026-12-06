// Equipos de ACE, presenciales y virtuales (colección `equipos`, src/content/equipos/<slug>.yaml) y
// lo que se les asocia: artículos y eventos con el campo `equipos`.
import { getCollection, getEntries, type CollectionEntry } from "astro:content";
import { articulosPublicados, type Articulo } from "./blog";
import { inicioDe, todosLosEventos, type Evento } from "./eventos";

export type Equipo = CollectionEntry<"equipos">;

/** Equipos por `orden` (los que no tienen, al final) y después por nombre. */
export async function todosLosEquipos(): Promise<Equipo[]> {
  const equipos = await getCollection("equipos");
  const orden = (e: Equipo) => e.data.orden ?? Number.POSITIVE_INFINITY;
  return equipos.sort((a, b) => orden(a) - orden(b) || a.data.nombre.localeCompare(b.data.nombre, "es"));
}

/** Texto de la insignia de cada tipo de equipo. */
export const TIPOS: Record<Equipo["data"]["tipo"], string> = {
  presencial: "Presencial",
  virtual: "Virtual",
};

/** Dirección de la página de un equipo. */
export const urlEquipo = (equipo: Equipo) => `/equipos/${equipo.id}`;

/** Equipos citados por un artículo o un evento (en el orden en que se citan). */
export async function equiposDe(entrada: Articulo | Evento): Promise<Equipo[]> {
  const refs = entrada.data.equipos;
  return refs.length > 0 ? getEntries(refs) : [];
}

const citaA = (entrada: Articulo | Evento, equipo: Equipo) =>
  entrada.data.equipos.some((r) => r.id === equipo.id);

/** Eventos del equipo, del más reciente al más antiguo (por inicio). */
export async function eventosDelEquipo(equipo: Equipo): Promise<Evento[]> {
  const eventos = await todosLosEventos();
  return eventos
    .filter((e) => citaA(e, equipo))
    .sort((a, b) => inicioDe(b).getTime() - inicioDe(a).getTime());
}

/** Artículos publicados del equipo, del más reciente al más antiguo. */
export async function articulosDelEquipo(equipo: Equipo): Promise<Articulo[]> {
  const articulos = await articulosPublicados();
  return articulos
    .filter((a) => citaA(a, equipo))
    .sort((a, b) => b.data.fecha.getTime() - a.data.fecha.getTime());
}

/** Párrafos de un texto de varias líneas (una línea en blanco los separa). */
export const parrafos = (texto?: string | null) =>
  (texto ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
