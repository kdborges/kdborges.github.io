interface CertificadoBase {
  nombre: string;
  entidad: string;
  año: number;
  nivel?: string;
}
export type Certificado = CertificadoBase & (
  | { tipo: "externo"; url: `https://${string}` }
  | { tipo: "pdf"; url: `/certificados/${string}.pdf` }
);

export const certificados: Certificado[] = [
  {
    nombre: "CloudOps Engineer – Associate",
    entidad: "AWS Certified",
    año: 2026,
    tipo: "externo",
    url: "https://www.credly.com/badges/5d0a3b37-eecd-48c4-9879-5a257c659192",
  },
  {
    nombre: "Solutions Architect – Associate",
    entidad: "AWS Certified",
    año: 2026,
    tipo: "externo",
    url: "https://www.credly.com/badges/3e1bab4c-90da-407d-8179-9253a887431b",
  },
  {
    nombre: "Cloud Practitioner",
    entidad: "AWS Certified",
    año: 2025,
    tipo: "externo",
    url: "https://www.credly.com/badges/65851358-c0a3-4313-92b7-40cdd7ced2d1",
  },
  {
    nombre: "Certificate of English Proficiency",
    entidad: "goFLUENT",
    año: 2025,
    nivel: "CEFR C1 · goFLUENT C1.3",
    tipo: "pdf",
    url: "/certificados/gofluent-c1.pdf",
  },
];
