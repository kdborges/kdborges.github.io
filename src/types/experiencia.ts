export type Locale = "es" | "en";
export type Localized<T = string> = Record<Locale, T>;
export interface Periodo {
  inicio: string;
  fin: string | null;
}
export interface ProyectoDestacado extends Periodo {
  id: string;
  cliente: string;
  stack?: string[];
  bullets: Localized<string[]>;
}
export interface ExperienciaItem extends Periodo {
  id: string;
  empresa: string;
  rol: Localized;
  resumen?: Localized;
  stack: string[];
  bullets?: Localized<string[]>;
  proyectos?: ProyectoDestacado[];
}
export function periodo(item: Periodo, lang: Locale) {
  const formatter = new Intl.DateTimeFormat(lang, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const format = (date: string) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(date))
      throw new Error("Fecha inválida: " + date);
    return formatter.format(new Date(date + "-01T00:00:00Z"));
  };
  if (item.fin && item.fin < item.inicio)
    throw new Error("Periodo inválido: " + item.inicio);
  return (
    format(item.inicio) +
    " – " +
    (item.fin === null
      ? lang === "es"
        ? "Actualidad"
        : "Present"
      : format(item.fin))
  );
}
