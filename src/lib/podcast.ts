// Pódcast en /recursos. Mientras PODCAST_RSS_URL esté vacía se muestra el
// reproductor oficial de Spotify; si se rellena (p. ej. con el RSS del
// alojamiento del pódcast), la página lista los últimos episodios al compilar
// y, si el feed falla, vuelve al reproductor.
import { ZONA } from "./hora-ecuador";
import { bloques, descargar, texto, atributo } from "./xml";

/** RSS del pódcast. Vacía: se usa el reproductor de Spotify. */
export const PODCAST_RSS_URL = "";

export const SPOTIFY_SHOW_URL = "https://open.spotify.com/show/7sxgxENn3kVSwzXwgUkYZ7";
export const SPOTIFY_EMBED_URL = "https://open.spotify.com/embed/show/7sxgxENn3kVSwzXwgUkYZ7";

export interface Episodio {
  titulo: string;
  /** ISO 8601, o null si el feed no trae fecha válida. */
  fecha: string | null;
  fechaTexto: string | null;
  /** «1 h 5 min», «42 min», o null. */
  duracion: string | null;
  url: string | null;
}

const formatoFecha = new Intl.DateTimeFormat("es-EC", {
  timeZone: ZONA,
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** `itunes:duration` («3725», «62:05» o «1:02:05») → «1 h 2 min». */
export function duracionLegible(valor: string | null): string | null {
  if (!valor) return null;
  const partes = valor.trim().split(":").map(Number);
  if (partes.some((p) => !Number.isFinite(p))) return null;
  const segundos = partes.reduce((total, p) => total * 60 + p, 0);
  if (segundos <= 0) return null;
  const h = Math.floor(segundos / 3600);
  const min = Math.round((segundos % 3600) / 60);
  if (h === 0) return `${Math.max(1, min)} min`;
  return min === 0 ? `${h} h` : `${h} h ${min} min`;
}

const esHttp = (url: string | null) => (url && /^https?:\/\//i.test(url) ? url : null);

export function analizarRss(xml: string, max = 6): Episodio[] {
  return bloques(xml, "item")
    .map((item): Episodio | null => {
      const titulo = texto(item, "title");
      if (!titulo) return null;
      const fecha = new Date(texto(item, "pubDate") ?? "");
      const valida = !Number.isNaN(fecha.getTime());
      return {
        titulo,
        fecha: valida ? fecha.toISOString() : null,
        fechaTexto: valida ? formatoFecha.format(fecha) : null,
        duracion: duracionLegible(texto(item, "itunes:duration")),
        url: esHttp(texto(item, "link")) ?? esHttp(atributo(item, "enclosure", "url")),
      };
    })
    .filter((e): e is Episodio => e !== null)
    .slice(0, max);
}

/** Episodios del RSS si PODCAST_RSS_URL está definida; [] si está vacía o falla. */
export async function leerEpisodios(max = 6): Promise<Episodio[]> {
  if (!PODCAST_RSS_URL) return [];
  try {
    return analizarRss(await descargar(PODCAST_RSS_URL), max);
  } catch (error) {
    console.warn(`[podcast] No se pudo leer el RSS: ${error instanceof Error ? error.message : error}`);
    return [];
  }
}
