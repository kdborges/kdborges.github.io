// GitHub Pages publica la raíz de main. Copiar solo los archivos de la web.
import { cpSync } from "node:fs";
for (const path of ["index.html", "proyectos", "portfolio"]) {
  cpSync("dist/" + path, path, { recursive: true });
}
