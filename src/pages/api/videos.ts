// Últimos vídeos del canal de YouTube en JSON, para que /recursos los
// actualice sin volver a publicar la web (src/scripts/conferencias.ts).
//
// Netlify guarda la respuesta en su CDN unas 6 horas y, pasado ese tiempo,
// sigue sirviendo la copia anterior mientras pide una nueva (hasta 1 día), así
// que la función se ejecuta muy pocas veces. Si el feed falla se responde 502
// con una caché corta y la página se queda con los vídeos de la compilación.
import type { APIRoute } from "astro";
import { leerVideos } from "../../lib/youtube";

export const prerender = false;

const SEIS_HORAS = 6 * 60 * 60;
const UN_DIA = 24 * 60 * 60;

export const GET: APIRoute = async () => {
  try {
    const videos = await leerVideos();
    return new Response(JSON.stringify({ videos }), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        // Navegador: 10 minutos. CDN de Netlify: 6 h, y luego la copia vieja
        // mientras se renueva en segundo plano.
        "Cache-Control": "public, max-age=600",
        "Netlify-CDN-Cache-Control": `public, durable, s-maxage=${SEIS_HORAS}, stale-while-revalidate=${UN_DIA}`,
      },
    });
  } catch (error) {
    console.warn(`[api/videos] ${error instanceof Error ? error.message : error}`);
    return new Response(JSON.stringify({ videos: [], error: "feed" }), {
      status: 502,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "Netlify-CDN-Cache-Control": "public, s-maxage=300",
      },
    });
  }
};
