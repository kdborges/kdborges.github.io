import type { Locale } from "../types/experiencia";
export function formacion(lang: Locale) {
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  return [
    [
      "Cloud & DevOps",
      "AWS · EKS, EC2, IAM, S3, VPC, CloudFormation, Aurora, Lambda",
      "Terraform · Docker · Kubernetes · Red Hat OpenShift",
      "Grafana · CloudWatch · Elasticsearch",
    ],
    [
      t("Desarrollo y datos", "Development and data"),
      "Java · Spring Boot · " +
        t("APIs REST y microservicios", "REST APIs and microservices"),
      "Oracle · MySQL · MongoDB · Apache Spark (" + t("básico", "basic") + ")",
      "Linux · Bash · Python · GitHub · GitLab · GitHub Actions · Jenkins · SonarQube",
    ],
    [
      t("Formación", "Education"),
      "09/2021 – 06/2023",
      t(
        "Técnico Superior en Desarrollo de Aplicaciones Multiplataforma (DAM)",
        "Higher Technician in Multiplatform Application Development (DAM)",
      ),
    ],
    [
      t("Idiomas", "Languages"),
      t(
        "Español y portugués de Brasil · Nativos",
        "Spanish and Brazilian Portuguese · Native",
      ),
      t("Inglés · C1 avanzado", "English · C1 advanced"),
      t("Francés · A1 básico", "French · A1 beginner"),
    ],
  ];
}
