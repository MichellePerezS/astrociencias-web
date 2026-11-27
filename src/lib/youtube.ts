// Conferencias de YouTube en /recursos.
//
// El feed se lee al compilar (estado inicial en el HTML) y en /api/videos (que
// Netlify guarda en su CDN unas 6 horas), así que los vídeos nuevos aparecen
// sin volver a publicar la web. No se usan compilaciones diarias: cada
// despliegue gasta créditos de Netlify.
import { ZONA } from "./hora-ecuador";
import { bloques, descargar, texto } from "./xml";

/**
 * Feed del canal. Para mostrar una lista de reproducción en su lugar:
 * https://www.youtube.com/feeds/videos.xml?playlist_id=<ID de la lista>
 */
export const YOUTUBE_FEED_URL = "https://www.youtube.com/feeds/videos.xml?channel_id=UCA5cPLHPVuBDF4X53rGny2g";

/** Canal: el enlace «Ver todas en YouTube». */
export const YOUTUBE_CANAL_URL = "https://www.youtube.com/@AstroCienciasEcuador";

export const MAX_VIDEOS = 6;

export interface Video {
  id: string;
  titulo: string;
  /** ISO 8601. */
  fecha: string;
  /** «8 de noviembre de 2026», en hora de Ecuador. */
  fechaTexto: string;
  url: string;
  miniatura: string;
}

const ID_VALIDO = /^[\w-]{11}$/;

const formatoFecha = new Intl.DateTimeFormat("es-EC", {
  timeZone: ZONA,
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** Convierte el XML del feed en vídeos (los que no tengan id o fecha válidos se descartan). */
export function analizarFeed(xml: string, max = MAX_VIDEOS): Video[] {
  const videos: Video[] = [];
  for (const entrada of bloques(xml, "entry")) {
    const id = texto(entrada, "yt:videoId");
    const titulo = texto(entrada, "title");
    const publicado = texto(entrada, "published");
    if (!id || !ID_VALIDO.test(id) || !titulo || !publicado) continue;
    const fecha = new Date(publicado);
    if (Number.isNaN(fecha.getTime())) continue;
    videos.push({
      id,
      titulo,
      fecha: fecha.toISOString(),
      fechaTexto: formatoFecha.format(fecha),
      // URL construidas a partir del id validado, no copiadas del feed.
      url: `https://www.youtube.com/watch?v=${id}`,
      miniatura: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    });
  }
  return videos.sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, max);
}

/** Últimos vídeos del feed. Lanza un error si no se puede leer. */
export async function leerVideos(url = YOUTUBE_FEED_URL, max = MAX_VIDEOS): Promise<Video[]> {
  return analizarFeed(await descargar(url), max);
}

/** Igual que `leerVideos`, pero devuelve [] si falla (para la compilación). */
export async function leerVideosSinFallar(): Promise<Video[]> {
  try {
    return await leerVideos();
  } catch (error) {
    console.warn(`[youtube] No se pudo leer el feed: ${error instanceof Error ? error.message : error}`);
    return [];
  }
}
