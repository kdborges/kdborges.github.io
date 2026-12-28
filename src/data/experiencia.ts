import type { ExperienciaItem } from "../types/experiencia";
export const experiencia: ExperienciaItem[] = [
  {
    id: "minsait-cloud-2026",
    empresa: "Minsait · Indra Group",
    inicio: "2026-03",
    fin: null,
    rol: {
      es: "Cloud Engineer",
      en: "Cloud Engineer",
    },
    stack: ["AWS", "VPC", "Lambda", "IAM", "Kubernetes", "Bash", "ENS"],
    bullets: {
      es: [
        "Diseño redes en AWS con VPC, subredes públicas y privadas, bloques CIDR secundarios, NAT Gateways y NLB. Resuelvo incidencias de enrutamiento, DNS, grupos de seguridad y NACL.",
        "Automatizo el apagado de instancias y la limpieza de recursos con AWS Lambda y scripts. Analizo recursos infrautilizados para reducir costes.",
        "Desarrollo middleware de trazabilidad y alertas para peticiones REST y configuro métricas y alarmas de servicio.",
        "Gestiono permisos de mínimo privilegio en IAM, cifrado de EBS y planes de copia y recuperación diarios y mensuales.",
        "Administro recursos de Kubernetes, CronJobs y certificados TLS. Automatizo tareas con Bash y preparo evidencias para auditorías del Esquema Nacional de Seguridad (ENS).",
      ],
      en: [
        "I design AWS networks with VPCs, public and private subnets, secondary CIDR blocks, NAT gateways and NLBs. I troubleshoot routing, DNS, security groups and network ACLs.",
        "I schedule instance shutdowns and resource cleanup with AWS Lambda and scripts. I identify underused resources to reduce costs.",
        "I build middleware to log incoming REST requests and trigger alerts, and configure service metrics and alarms.",
        "I manage least-privilege IAM policies, EBS encryption and daily and monthly backup and recovery plans.",
        "I manage Kubernetes resources, CronJobs and TLS certificates. I automate tasks in Bash and prepare evidence for Spanish National Security Framework (ENS) audits.",
      ],
    },
  },
  {
    id: "accenture-2025",
    empresa: "Accenture",
    inicio: "2025-02",
    fin: "2026-03",
    rol: {
      es: "Analista programador",
      en: "Programmer Analyst",
    },
    stack: [
      "GitHub Actions",
      "YAML",
      "Java",
      "Apache Spark",
      "LRBA",
      "APX",
      "AWS",
    ],
    resumen: {
      es: "Participé en proyectos para grandes empresas. Entre asignaciones obtuve las certificaciones AWS Cloud Practitioner y Solutions Architect – Associate.",
      en: "I worked on enterprise projects and earned AWS Cloud Practitioner and Solutions Architect – Associate certifications between assignments.",
    },
    proyectos: [
      {
        id: "el-corte-ingles",
        cliente: "El Corte Inglés",
        inicio: "2026-02",
        fin: "2026-03",
        stack: ["Bitbucket", "GitHub Actions", "YAML"],
        bullets: {
          es: [
            "Migré repositorios de Bitbucket a GitHub.",
            "Automaticé despliegues con GitHub Actions y YAML.",
          ],
          en: [
            "Migrated repositories from Bitbucket to GitHub.",
            "Automated deployments with GitHub Actions and YAML.",
          ],
        },
      },
      {
        id: "bbva",
        cliente: "BBVA",
        inicio: "2025-06",
        fin: "2025-09",
        stack: ["Java", "Apache Spark", "LRBA", "APX"],
        bullets: {
          es: [
            "Desarrollé procesos batch en Java y Apache Spark con LRBA.",
            "Obtuve las certificaciones internas APX y LRBA.",
          ],
          en: [
            "Built batch jobs in Java and Apache Spark with LRBA.",
            "Earned internal APX and LRBA certifications.",
          ],
        },
      },
    ],
  },
  {
    id: "fds-dxc-2024",
    empresa: "FDS · DXC Technology",
    inicio: "2024-09",
    fin: "2025-02",
    rol: {
      es: "Ingeniero de software",
      en: "Software Engineer",
    },
    stack: [
      "Spring Boot",
      "OpenAPI",
      "Swagger",
      "JUnit",
      "Mockito",
      "Newman",
      "SonarQube",
    ],
    bullets: {
      es: [
        "Diseñé contratos con Swagger y OpenAPI y desarrollé APIs REST con Spring Boot para CaixaBank.",
        "Automaticé pruebas unitarias y de integración con JUnit y Mockito.",
        "Documenté y validé APIs con Newman y revisé la calidad del código con SonarQube.",
      ],
      en: [
        "I designed contracts with Swagger and OpenAPI and built REST APIs with Spring Boot for CaixaBank.",
        "Automated unit and integration tests with JUnit and Mockito.",
        "Documented and validated APIs with Newman and reviewed code quality with SonarQube.",
      ],
    },
  },
  {
    id: "minsait-2023",
    empresa: "Minsait · Indra Group",
    inicio: "2023-09",
    fin: "2024-08",
    rol: {
      es: "Consultor técnico de software",
      en: "Technical Software Consultant",
    },
    stack: ["OpenShift", "YAML", "JSON", "Python", "PL/SQL", "CronJobs"],
    bullets: {
      es: [
        "Desplegué y monitoricé aplicaciones en Red Hat OpenShift con YAML y JSON y resolví incidencias en producción.",
        "Automaticé tareas con Python y PL/SQL y optimicé procesos batch y cronjobs.",
        "Realicé demostraciones técnicas para un cliente en Brasil.",
      ],
      en: [
        "I deployed and monitored applications on Red Hat OpenShift using YAML and JSON and resolved production incidents.",
        "Automated tasks with Python and PL/SQL and optimized batch jobs and cron jobs.",
        "Delivered technical demos for a client in Brazil.",
      ],
    },
  },
];
