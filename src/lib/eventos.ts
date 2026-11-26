// Eventos escritos a mano en Keystatic (colección «Eventos», src/content/eventos/).
// El calendario astronómico automático NO va aquí: es parte del TFG y se
// conectará más adelante por API.
//
// Horas: todas son hora de Ecuador (America/Guayaquil, UTC−5 todo el año, sin
// horario de verano). Keystatic guarda la hora tal como se escribe, pero con
// una «Z» al final (p. ej. `2026-12-13T20:00:00.000Z` para las 20:00): esa Z no
// significa UTC. `horaLocal` (en el esquema) la reduce a «2026-12-13T20:00» e
// `instante` la convierte en el momento real.
//
// Próximo o pasado: un evento es «próximo» hasta que termina (`fin`, o 2 horas
// después del inicio si no tiene fin). Se decide al compilar y otra vez en el
// navegador (src/scripts/eventos.ts), porque la web se publica pocas veces.
import { getCollection, type CollectionEntry } from "astro:content";
import { ZONA, instante } from "./hora-ecuador";

export { ZONA, instante };

export type Evento = CollectionEntry<"eventos">;
export type Modalidad = "presencial" | "en-linea" | "hibrido";

/** Duración que se supone si el evento no tiene hora de fin. */
const DURACION_POR_DEFECTO_MS = 2 * 60 * 60 * 1000;

export const MODALIDADES: Record<Modalidad, string> = {
  presencial: "Presencial",
  "en-linea": "En línea",
  hibrido: "Híbrido",
};

export const inicioDe = (e: Evento) => instante(e.data.inicio);

/** Fin real, o inicio + 2 h si no tiene. Hasta entonces el evento es «próximo». */
export const finDe = (e: Evento) =>
  e.data.fin ? instante(e.data.fin) : new Date(inicioDe(e).getTime() + DURACION_POR_DEFECTO_MS);

export const esProximo = (e: Evento, ahora = new Date()) => finDe(e).getTime() > ahora.getTime();

export async function todosLosEventos(): Promise<Evento[]> {
  return getCollection("eventos");
}

/** Próximos (aún no han terminado), del más cercano al más lejano. */
export function proximos(eventos: Evento[], ahora = new Date()): Evento[] {
  return eventos
    .filter((e) => esProximo(e, ahora))
    .sort((a, b) => inicioDe(a).getTime() - inicioDe(b).getTime());
}

/** Pasados, del más reciente al más antiguo. */
export function pasados(eventos: Evento[], ahora = new Date()): Evento[] {
  return eventos
    .filter((e) => !esProximo(e, ahora))
    .sort((a, b) => inicioDe(b).getTime() - inicioDe(a).getTime());
}

export const urlEvento = (e: Evento) => `/eventos/${e.id}`;

// ---- Formatos (siempre en hora de Ecuador, compile donde compile) ----

const formato = (opciones: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-EC", { timeZone: ZONA, ...opciones });

const sinPunto = (t: string) => t.replace(".", "");

/** Piezas del bloque de fecha de las tarjetas: «SÁB», «13», «DIC», «2026». */
export function bloqueFecha(fecha: Date) {
  return {
    semana: sinPunto(formato({ weekday: "short" }).format(fecha)).toUpperCase(),
    dia: formato({ day: "numeric" }).format(fecha),
    mes: sinPunto(formato({ month: "short" }).format(fecha)).toUpperCase(),
    anio: formato({ year: "numeric" }).format(fecha),
  };
}

/** «20:00» */
export const hora = (fecha: Date) => formato({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(fecha);

/** «sábado, 13 de diciembre de 2026» */
export const fechaCompleta = (fecha: Date) =>
  formato({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(fecha);

/** «13 de diciembre de 2026» */
export const fechaMedia = (fecha: Date) => formato({ day: "numeric", month: "long", year: "numeric" }).format(fecha);

const mismoDia = (a: Date, b: Date) => fechaMedia(a) === fechaMedia(b);

/**
 * Fecha y hora para la página del evento, sin «hora de Ecuador» (se añade al
 * mostrarla): «sábado, 13 de diciembre de 2026 · 20:00 – 22:00».
 * Si termina otro día: «… · 20:00 – domingo, 14 de diciembre de 2026, 02:00».
 */
export function cuando(e: Evento): { fecha: string; horas: string } {
  const inicio = inicioDe(e);
  const fecha = fechaCompleta(inicio);
  if (!e.data.fin) return { fecha, horas: hora(inicio) };
  const fin = instante(e.data.fin);
  if (mismoDia(inicio, fin)) return { fecha, horas: `${hora(inicio)} – ${hora(fin)}` };
  return { fecha, horas: `${hora(inicio)} – ${fechaCompleta(fin)}, ${hora(fin)}` };
}

/** «Quito · Planetario» para presenciales e híbridos; «En línea» si no hay lugar. */
export function dondeEs(e: Evento): string {
  const { modalidad, ciudad, lugar } = e.data;
  const sitio = [ciudad, lugar].filter(Boolean).join(" · ");
  if (modalidad === "en-linea") return "En línea";
  return sitio || MODALIDADES[modalidad];
}
