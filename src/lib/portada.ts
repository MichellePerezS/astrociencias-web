// Datos de la portada (src/pages/index.astro).
//
// «Próximo evento»: el próximo evento que aún no ha terminado y, si no hay
// ninguno, el último evento pasado (con preferencia por los que tienen
// grabación). La web se publica pocas veces, así que la portada recibe varios
// candidatos (`candidatosEvento`) y el navegador (src/scripts/vigencia.ts) elige
// con la hora actual; sin JavaScript se ve lo elegido al compilar.
import { articulosPublicados, type Articulo } from "./blog";
import { pasados, proximos, todosLosEventos, type Evento } from "./eventos";

/** Cuántos próximos eventos se preparan (por si terminan antes de recompilar). */
const MAX_PROXIMOS = 5;

/** El último evento pasado: el más reciente con grabación o, si ninguno la tiene, el más reciente. */
export function ultimoPasado(eventos: Evento[], ahora = new Date()): Evento | undefined {
  const lista = pasados(eventos, ahora);
  return lista.find((e) => e.data.video) ?? lista[0];
}

export interface CandidatosEvento {
  /** Próximos (como mucho 5) y, al final, el último pasado. */
  candidatos: Evento[];
  /** El que se muestra al compilar. */
  elegido: Evento | undefined;
  /** Si el elegido aún no había terminado al compilar. */
  esProximo: boolean;
}

export async function candidatosEvento(ahora = new Date()): Promise<CandidatosEvento> {
  const todos = await todosLosEventos();
  const siguientes = proximos(todos, ahora).slice(0, MAX_PROXIMOS);
  const pasado = ultimoPasado(todos, ahora);
  return {
    candidatos: pasado ? [...siguientes, pasado] : siguientes,
    elegido: siguientes[0] ?? pasado,
    esProximo: siguientes.length > 0,
  };
}

/** Los `max` artículos publicados más recientes (nunca borradores, tampoco en dev). */
export async function ultimosArticulos(max: number): Promise<Articulo[]> {
  return (await articulosPublicados()).filter((a) => !a.data.borrador).slice(0, max);
}
