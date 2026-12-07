// Visor de fotos de los artículos del blog (src/components/VisorFotos.astro).
//
// Reúne, en orden, la imagen destacada (enlace con `data-visor`) y las fotos de
// la galería (`.galeria a`). Al pulsar una, abre el <dialog> en vez de seguir el
// enlace. La foto grande (el `href` del enlace) solo se pide al abrir el visor o
// al pasar a ella; después se precargan la anterior y la siguiente.
//
// - Cerrar: botón ✕, Esc (nativo del diálogo) o pulsar fuera de la foto.
// - Navegar: flechas, teclas ← y →, y deslizar el dedo en el móvil.
// - showModal() deja inerte el resto de la página (el foco no sale del visor);
//   al cerrar, el foco vuelve a la foto que lo abrió.
// - Ctrl/Cmd/Mayús + clic o clic central siguen abriendo la imagen como enlace.

interface Foto {
  enlace: HTMLAnchorElement;
  src: string;
  alt: string;
  ancho?: string;
  alto?: string;
}

const dialogo = document.querySelector<HTMLDialogElement>("[data-visor-dialogo]");

const enlaces = [
  ...document.querySelectorAll<HTMLAnchorElement>("a[data-visor], .prosa .galeria a"),
].filter((a) => a.querySelector("img"));

if (dialogo && typeof dialogo.showModal === "function" && enlaces.length > 0) {
  const imagen = dialogo.querySelector<HTMLImageElement>("[data-imagen]")!;
  const pie = dialogo.querySelector<HTMLElement>("[data-pie]")!;
  const contador = dialogo.querySelector<HTMLElement>("[data-contador]")!;
  const marco = dialogo.querySelector<HTMLElement>("[data-marco]")!;
  const anterior = dialogo.querySelector<HTMLButtonElement>("[data-anterior]")!;
  const siguiente = dialogo.querySelector<HTMLButtonElement>("[data-siguiente]")!;
  const cerrar = dialogo.querySelector<HTMLButtonElement>("[data-cerrar]")!;

  const fotos: Foto[] = enlaces.map((enlace) => {
    const img = enlace.querySelector("img")!;
    return {
      enlace,
      src: enlace.href,
      alt: img.alt.trim(),
      ancho: img.getAttribute("width") ?? undefined,
      alto: img.getAttribute("height") ?? undefined,
    };
  });

  const varias = fotos.length > 1;
  anterior.hidden = !varias;
  siguiente.hidden = !varias;
  contador.hidden = !varias;

  let actual = 0;
  let abridor: HTMLAnchorElement | null = null;

  const precargar = (i: number) => {
    const foto = fotos[(i + fotos.length) % fotos.length];
    new Image().src = foto.src;
  };

  const mostrar = (i: number) => {
    actual = (i + fotos.length) % fotos.length;
    const foto = fotos[actual];

    // Oculta la foto anterior mientras llega la nueva.
    imagen.classList.add("cargando");
    imagen.removeAttribute("src");
    if (foto.ancho && foto.alto) {
      imagen.width = Number(foto.ancho);
      imagen.height = Number(foto.alto);
    } else {
      imagen.removeAttribute("width");
      imagen.removeAttribute("height");
    }
    imagen.alt = foto.alt;
    imagen.src = foto.src;

    pie.textContent = foto.alt;
    pie.hidden = !foto.alt;
    contador.textContent = `${actual + 1} / ${fotos.length}`;
  };

  imagen.addEventListener("load", () => {
    imagen.classList.remove("cargando");
    if (varias) {
      precargar(actual + 1);
      precargar(actual - 1);
    }
  });
  imagen.addEventListener("error", () => imagen.classList.remove("cargando"));

  fotos.forEach((foto, i) => {
    foto.enlace.addEventListener("click", (e) => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      abridor = foto.enlace;
      mostrar(i);
      dialogo.showModal();
      cerrar.focus();
    });
  });

  anterior.addEventListener("click", () => mostrar(actual - 1));
  siguiente.addEventListener("click", () => mostrar(actual + 1));
  cerrar.addEventListener("click", () => dialogo.close());

  // Pulsar fuera de la foto (el fondo del diálogo o el hueco del marco) cierra.
  dialogo.addEventListener("click", (e) => {
    if (e.target === dialogo || e.target === marco) dialogo.close();
  });

  dialogo.addEventListener("keydown", (e) => {
    if (!varias) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      mostrar(actual - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      mostrar(actual + 1);
    }
  });

  // Deslizar en horizontal (más de 50 px y más que en vertical) cambia de foto.
  let inicioX = 0;
  let inicioY = 0;
  dialogo.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      inicioX = e.touches[0].clientX;
      inicioY = e.touches[0].clientY;
    },
    { passive: true },
  );
  dialogo.addEventListener("touchend", (e) => {
    if (!varias || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - inicioX;
    const dy = e.changedTouches[0].clientY - inicioY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      mostrar(actual + (dx < 0 ? 1 : -1));
    }
  });

  // Al cerrar (por cualquier vía), el foco vuelve a la foto que se pulsó.
  dialogo.addEventListener("close", () => {
    imagen.removeAttribute("src");
    abridor?.focus();
    abridor = null;
  });
}
