// Conferencias de YouTube en /recursos (src/components/Conferencias.astro).
//
// 1. Reproductor ligero: cada miniatura es un enlace al vídeo en YouTube (sin
//    JavaScript funciona así); con JavaScript, al pulsarla se cambia por el
//    iframe de youtube-nocookie.com. Antes no se carga nada de YouTube.
// 2. Actualización: pide /api/videos (en caché en la CDN de Netlify) y, si hay
//    vídeos distintos de los de la compilación, rehace la lista con la
//    plantilla `#plantilla-video`. Si falla, se queda lo que había.

interface Video {
  id: string;
  titulo: string;
  fecha: string;
  fechaTexto: string;
  url: string;
  miniatura: string;
}

const ID_VALIDO = /^[\w-]{11}$/;

const seccion = document.querySelector<HTMLElement>("[data-conferencias]");
const lista = seccion?.querySelector<HTMLElement>("[data-videos]");
const plantilla = document.querySelector<HTMLTemplateElement>("#plantilla-video");
const sinVideos = seccion?.querySelector<HTMLElement>("[data-sin-videos]");

function reproducir(enlace: HTMLAnchorElement) {
  const id = enlace.dataset.id ?? "";
  if (!ID_VALIDO.test(id)) return;
  const iframe = document.createElement("iframe");
  iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
  iframe.title = enlace.dataset.titulo ?? "Vídeo de YouTube";
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  enlace.replaceWith(iframe);
  iframe.focus();
}

function esVideo(v: unknown): v is Video {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    ID_VALIDO.test(o.id) &&
    ["titulo", "fecha", "fechaTexto"].every((k) => typeof o[k] === "string")
  );
}

function tarjeta(v: Video): DocumentFragment | null {
  if (!plantilla) return null;
  const copia = plantilla.content.cloneNode(true) as DocumentFragment;
  // URL rehechas a partir del id validado, no tomadas de la respuesta.
  const url = `https://www.youtube.com/watch?v=${v.id}`;
  const miniatura = copia.querySelector<HTMLAnchorElement>("[data-reproducir]");
  if (miniatura) {
    miniatura.href = url;
    miniatura.dataset.id = v.id;
    miniatura.dataset.titulo = v.titulo;
    miniatura.setAttribute("aria-label", `Reproducir «${v.titulo}»`);
  }
  const img = copia.querySelector("img");
  if (img) img.src = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;
  // `h3`: el enlace de la miniatura también lleva data-titulo (para el iframe).
  const titulo = copia.querySelector("h3[data-titulo]");
  if (titulo) titulo.textContent = v.titulo;
  const fecha = copia.querySelector("time");
  if (fecha) {
    fecha.dateTime = v.fecha;
    fecha.textContent = v.fechaTexto;
  }
  const enlace = copia.querySelector<HTMLAnchorElement>("[data-enlace]");
  if (enlace) enlace.href = url;
  return copia;
}

async function actualizar() {
  if (!lista) return;
  try {
    const respuesta = await fetch("/api/videos", { headers: { Accept: "application/json" } });
    if (!respuesta.ok) return;
    const datos: unknown = await respuesta.json();
    const recibidos = (datos as { videos?: unknown[] })?.videos;
    if (!Array.isArray(recibidos)) return;
    const videos = recibidos.filter(esVideo);
    if (videos.length === 0) return;

    const actuales = Array.from(lista.querySelectorAll<HTMLElement>("[data-reproducir]"), (a) => a.dataset.id).join();
    if (actuales === videos.map((v) => v.id).join()) return;
    // No interrumpir un vídeo que alguien ya está viendo.
    if (lista.querySelector("iframe")) return;

    const nuevas = videos.map(tarjeta).filter((t): t is DocumentFragment => t !== null);
    if (nuevas.length === 0) return;
    lista.replaceChildren(...nuevas);
    lista.hidden = false;
    if (sinVideos) sinVideos.hidden = true;
  } catch {
    // Sin red o respuesta rara: se quedan los vídeos de la compilación.
  }
}

lista?.addEventListener("click", (e) => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const enlace = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[data-reproducir]") : null;
  if (!enlace) return;
  e.preventDefault();
  reproducir(enlace);
});

void actualizar();
