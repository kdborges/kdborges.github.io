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
    nombre: "Saisons",
    icono: "proyectos/saisons/logo.svg",
    ruta: "proyectos/saisons/",
    es: "Un diario para tus hábitos, metas y recuerdos. Recorre el calendario y guarda un resumen de tu año en PDF.",
    en: "A journal for your habits, goals and memories. Browse the calendar and save your year in review as a PDF.",
  },
  {
    nombre: "Sommet",
    icono: "proyectos/sommet/assets/logo.svg",
    ruta: "proyectos/sommet/",
    es: "Registra tus entrenamientos de fuerza y cardio. Consulta tu historial y guarda una copia de seguridad en JSON.",
    en: "Track strength and cardio workouts. Review your training history and save a JSON backup.",
  },
];
