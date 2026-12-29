// Para añadir un proyecto, crea su carpeta en public/proyectos/ y duplica este objeto.
// El primer proyecto aparece también en la portada.
export const proyectos: {
  nombre: string;
  icono?: string;
  ruta: string;
  codigo?: string;
  es: string;
  en: string;
}[] = [
  {
    nombre: "Sommet",
    icono: "proyectos/sommet/assets/logo.svg",
    ruta: "proyectos/sommet/",
    es: "Registra tus entrenamientos de fuerza y cardio. Consulta tu historial y guarda una copia de seguridad en JSON.",
    en: "Track strength and cardio workouts. Review your training history and save a JSON backup.",
  },
];
