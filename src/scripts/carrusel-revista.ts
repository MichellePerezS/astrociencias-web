// Flechas de la fila de la revista en /recursos (src/pages/recursos.astro).
//
// La fila funciona sin este script: es una lista con desplazamiento lateral y
// scroll-snap (con el dedo, la rueda, el trackpad o tabulando por los enlaces).
// Este script solo muestra las flechas (llevan `hidden` en el HTML; en pantallas
// táctiles las oculta el CSS) y las mueve una portada por pulsación.
//
// Las flechas usan aria-disabled en vez de disabled al llegar a un extremo:
// así no pierden el foco del teclado.

const seccion = document.querySelector<HTMLElement>("[data-carrusel]");
const pista = seccion?.querySelector<HTMLElement>("[data-pista]");
const flechas = seccion?.querySelector<HTMLElement>("[data-flechas]");
const anterior = seccion?.querySelector<HTMLButtonElement>("[data-anterior]");
const siguiente = seccion?.querySelector<HTMLButtonElement>("[data-siguiente]");

if (pista && flechas && anterior && siguiente) {
  /** Distancia entre el inicio de dos portadas seguidas (ancho + hueco). */
  const paso = () => {
    const [a, b] = pista.children as unknown as HTMLElement[];
    return a && b ? b.offsetLeft - a.offsetLeft : pista.clientWidth;
  };

  const actualizar = () => {
    const max = pista.scrollWidth - pista.clientWidth;
    // Si todo cabe, sobran las flechas.
    flechas.hidden = max <= 1;
    anterior.setAttribute("aria-disabled", String(pista.scrollLeft <= 1));
    siguiente.setAttribute("aria-disabled", String(pista.scrollLeft >= max - 1));
  };

  const mover = (sentido: 1 | -1, boton: HTMLButtonElement) => {
    if (boton.getAttribute("aria-disabled") === "true") return;
    // Suave salvo con «reducir movimiento» (lo decide el CSS: scroll-behavior).
    pista.scrollBy({ left: sentido * paso() });
  };

  anterior.addEventListener("click", () => mover(-1, anterior));
  siguiente.addEventListener("click", () => mover(1, siguiente));

  let pendiente = 0;
  pista.addEventListener(
    "scroll",
    () => {
      cancelAnimationFrame(pendiente);
      pendiente = requestAnimationFrame(actualizar);
    },
    { passive: true },
  );
  new ResizeObserver(actualizar).observe(pista);
  actualizar();
}
