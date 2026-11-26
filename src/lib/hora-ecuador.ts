// Hora de Ecuador (America/Guayaquil): UTC−5 todo el año, sin horario de verano.
// Sin dependencias de Astro: lo usan el esquema (src/content.config.ts), las
// páginas y el script del navegador.

export const ZONA = "America/Guayaquil";
export const DESFASE = "-05:00";

/**
 * «2026-12-13T20:00» a partir de lo que guarda Keystatic: la hora tal como se
 * escribió, con una «Z» al final que no significa UTC (`2026-12-13T20:00:00.000Z`),
 * o ya leída por YAML como fecha (entonces sus cifras UTC son la hora escrita).
 */
export function horaLocal(valor: string | Date): string {
  const texto = valor instanceof Date ? valor.toISOString() : String(valor);
  return texto.replace(" ", "T").slice(0, 16);
}

/** Momento real de una hora de Ecuador («2026-12-13T20:00»). */
export const instante = (local: string) => new Date(`${local}:00${DESFASE}`);
