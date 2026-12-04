// Próximo o pasado, decidido otra vez en el navegador.
//
// La web se publica pocas veces, así que lo que se decidió al compilar puede
// estar desfasado: un evento «próximo» puede haber terminado ya. Este script
// vuelve a decidirlo con la hora actual. Sin JavaScript se ve lo de la
// compilación, que es correcto hasta que pasa algo.
//
// Atributos que lee (todas las fechas en ISO con zona, p. ej.
// «2026-12-13T22:00:00.000Z»):
//   /eventos
//     [data-evento][data-inicio][data-fin]    cada tarjeta
//     [data-lista="proximos" | "pasados"]     las dos listas
//     [data-vacio="proximos" | "pasados"]     mensaje si la lista queda vacía
//     [data-seccion="pasados"]                se oculta si no hay pasados
//   /eventos/<slug>
//     [data-evento-fin]                       el fin del evento de la página
//     [data-solo="proximo" | "pasado"]        lo que se muestra en cada caso
//   Portada
//     [data-destacado][data-caduca?]          candidatos a «Destacado», en orden:
//                                             se muestra el primero que no ha caducado
//     [data-destacado-articulo]               id del artículo de ese candidato
//     [data-ultimos][data-max]                rejilla de «Lo último publicado»
//     [data-ultimo][data-id]                  cada artículo (sin repetir el destacado)

const ahora = Date.now();
const vigente = (fin: string | undefined) => !fin || Date.parse(fin) > ahora;
const todos = (selector: string, raiz: ParentNode = document) =>
  Array.from(raiz.querySelectorAll<HTMLElement>(selector));

function listaDeEventos() {
  // Las tarjetas se marcan como pasadas en cualquier página (también en la de
  // cada equipo); solo /eventos tiene las dos listas entre las que se mueven.
  const eventos = todos("[data-evento]");
  for (const e of eventos) e.classList.toggle("pasado", !vigente(e.dataset.fin));

  const listaProximos = document.querySelector<HTMLElement>('[data-lista="proximos"]');
  const listaPasados = document.querySelector<HTMLElement>('[data-lista="pasados"]');
  if (!listaProximos || !listaPasados) return;

  const inicio = (e: HTMLElement) => Date.parse(e.dataset.inicio ?? "");
  const proximos = eventos.filter((e) => vigente(e.dataset.fin)).sort((a, b) => inicio(a) - inicio(b));
  const pasados = eventos.filter((e) => !vigente(e.dataset.fin)).sort((a, b) => inicio(b) - inicio(a));

  listaProximos.append(...proximos);
  listaPasados.append(...pasados);

  const vacio = (cual: string, siVacio: boolean) => {
    const el = document.querySelector<HTMLElement>(`[data-vacio="${cual}"]`);
    if (el) el.hidden = !siVacio;
  };
  vacio("proximos", proximos.length === 0);
  vacio("pasados", pasados.length === 0);
  listaProximos.hidden = proximos.length === 0;
  listaPasados.hidden = pasados.length === 0;
  const seccionPasados = document.querySelector<HTMLElement>('[data-seccion="pasados"]');
  if (seccionPasados) seccionPasados.hidden = pasados.length === 0;
}

function paginaDeEvento() {
  const pagina = document.querySelector<HTMLElement>("[data-evento-fin]");
  if (!pagina) return;
  const proximo = vigente(pagina.dataset.eventoFin);
  for (const el of todos('[data-solo="proximo"]')) el.hidden = !proximo;
  for (const el of todos('[data-solo="pasado"]')) el.hidden = proximo;
}

function portada() {
  const candidatos = todos("[data-destacado]");
  if (candidatos.length === 0) return;
  const elegido = candidatos.find((c) => vigente(c.dataset.caduca)) ?? null;
  for (const c of candidatos) c.hidden = c !== elegido;

  const rejilla = document.querySelector<HTMLElement>("[data-ultimos]");
  if (!rejilla) return;
  const max = Number(rejilla.dataset.max ?? 3);
  const excluir = elegido?.dataset.destacadoArticulo;
  let mostrados = 0;
  for (const a of todos("[data-ultimo]", rejilla)) {
    const mostrar = a.dataset.id !== excluir && mostrados < max;
    a.hidden = !mostrar;
    if (mostrar) mostrados++;
  }
}

listaDeEventos();
paginaDeEvento();
portada();
