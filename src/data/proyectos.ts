// Para añadir un proyecto, crea su carpeta en public/proyectos/ y duplica este objeto.
// El primer proyecto aparece también en la portada.
export const proyectos: {
  nombre: string;
  ruta: string;
  codigo?: string;
  es: string;
  en: string;
}[] = [
  {
    nombre: "GymLog",
    ruta: "proyectos/gymlog/",
    codigo:
      `https://github.com/${import.meta.env.GITHUB_REPOSITORY ?? "kdborges/kdborges.github.io"}/tree/main/public/proyectos/gymlog`,
    es: "Registra rutinas, pesos y repeticiones. Consulta tu historial y guarda una copia de seguridad en JSON.",
    en: "Track routines, weights and reps. Review your training history and save a JSON backup.",
  },
];
