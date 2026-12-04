// Áreas temáticas de ACE (las mismas que en la portada).
// Las usan el esquema del blog, Keystatic y el formulario de colaboradores.
export const AREAS = [
  "Astronomía y astrofísica",
  "Física y química",
  "Biología y salud",
  "Ciencias de la Tierra",
  "Tecnología e IA",
  "Mujer y niña en la ciencia",
] as const;

export type Area = (typeof AREAS)[number];

/**
 * Color de cada área: variables `--area-<clave>` de src/styles/global.css
 * (fondos oscuros con texto claro, contraste > 7:1). Lo usan las tarjetas del
 * blog sin imagen.
 */
export const CLAVE_AREA: Record<Area, string> = {
  "Astronomía y astrofísica": "astronomia",
  "Física y química": "fisica",
  "Biología y salud": "biologia",
  "Ciencias de la Tierra": "tierra",
  "Tecnología e IA": "tecnologia",
  "Mujer y niña en la ciencia": "mujer",
};

export const colorArea = (area: Area) => `var(--area-${CLAVE_AREA[area]})`;
