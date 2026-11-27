// Lectura mínima de XML (feeds Atom de YouTube y RSS de pódcast) sin
// dependencias: expresiones regulares sobre bloques bien delimitados. Basta
// para estos feeds, que tienen una estructura fija; no es un analizador general.

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** Decodifica entidades XML (con nombre y numéricas) y quita un CDATA envolvente. */
export function decodificar(texto: string): string {
  const sinCdata = texto.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1");
  return sinCdata
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&(amp|lt|gt|quot|apos);/g, (_, n) => ENTIDADES[n]!)
    .trim();
}

const escaparRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Contenido de cada `<nombre>…</nombre>` (p. ej. «entry», «item»). */
export function bloques(xml: string, nombre: string): string[] {
  const n = escaparRegex(nombre);
  return Array.from(xml.matchAll(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, "g")), (m) => m[1]!);
}

/** Texto decodificado de la primera `<nombre>…</nombre>`, o null. */
export function texto(xml: string, nombre: string): string | null {
  const [primero] = bloques(xml, nombre);
  return primero === undefined ? null : decodificar(primero);
}

/** Valor de `atributo` en la primera etiqueta `<nombre …>` (también autocerrada), o null. */
export function atributo(xml: string, nombre: string, atributo: string): string | null {
  const etiqueta = xml.match(new RegExp(`<${escaparRegex(nombre)}\\s[^>]*>`))?.[0];
  if (!etiqueta) return null;
  const valor = etiqueta.match(new RegExp(`\\s${escaparRegex(atributo)}\\s*=\\s*("([^"]*)"|'([^']*)')`));
  return valor ? decodificar(valor[2] ?? valor[3] ?? "") : null;
}

/** Descarga un feed con límite de tiempo. Lanza un error si falla. */
export async function descargar(url: string, ms = 8000): Promise<string> {
  const respuesta = await fetch(url, {
    signal: AbortSignal.timeout(ms),
    headers: { Accept: "application/atom+xml, application/rss+xml, application/xml;q=0.9, */*;q=0.8" },
  });
  if (!respuesta.ok) throw new Error(`${url} respondió ${respuesta.status}`);
  return respuesta.text();
}
