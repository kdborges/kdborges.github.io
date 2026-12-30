const settings = document.getElementById("settings");
const systemDark = matchMedia("(prefers-color-scheme: dark)");
const colors = ["spring", "summer", "autumn", "winter", "violet"];
const preferences = {
  mode: "system",
  palette: "auto",
  ...JSON.parse(localStorage.getItem("saisons_appearance") || "{}"),
};
let season, accent;
function seasonLabel() {
  return t(season);
}
function applyAppearance(selected) {
  // Estaciones meteorológicas en España.
  const month = Number(selected.slice(5, 7));
  season = ["winter", "spring", "summer", "autumn"][
    Math.floor((month % 12) / 3)
  ];
  accent = preferences.palette === "auto" ? season : preferences.palette;
  document.body.dataset.color = accent;
  document.body.classList.toggle(
    "dark",
    preferences.mode === "dark" ||
      (preferences.mode === "system" && systemDark.matches),
  );
  if (settings.open) {
    populate();
    refreshSettings();
  }
}
function selectStyle(group, value) {
  preferences[group] = value;
  localStorage.setItem("saisons_appearance", JSON.stringify(preferences));
  render();
}
function openAppearance() {
  refreshSettings();
  settings.showModal();
  populate();
}
function populate() {
  document.getElementById("sample").innerHTML =
    landscape("panel") + `<b>${t(accent)}</b>`;
  for (const [group, values] of Object.entries({
    mode: ["light", "dark", "system"],
    palette: ["auto", ...colors],
  })) {
    document.getElementById(group).innerHTML = values
      .map(
        (value) =>
          `<button data-color="${value}" aria-pressed="${preferences[group] === value}" onclick="selectStyle('${group}','${value}')">${group === "palette" && value !== "auto" ? "<span></span>" : ""}${t(value)}</button>`,
      )
      .join("");
  }
}
systemDark.addEventListener("change", () => applyAppearance(day));
function landscape(id = "home") {
  const scene = accent === "violet" ? season : accent;
  const alpine = scene === "winter";
  const trees = [
    [210, 111, 0.37],
    [224, 113, 0.57],
    [239, 113, 0.42],
    [282, 112, 0.58],
    [298, 108, 0.9],
    [322, 102, 1.3],
    [343, 102, 0.83],
    [355, 98, 1.05],
  ];
  return `<svg aria-hidden="true" class="land" viewBox="0 0 360 128" preserveAspectRatio="none">
 <defs><linearGradient id="sky-${id}" x2="0" y2="1"><stop stop-color="var(--sky)"/><stop offset="1" stop-color="var(--mist)"/></linearGradient></defs>
 <rect width="360" height="128" fill="url(#sky-${id})"/>
 <circle cx="263" cy="68" r="${scene === "summer" ? 26 : 19}" fill="#fff6d8"/>
 <path fill="var(--far)" d="M0 104Q65 79 127 92L171 75 198 85 228 68 257 86 283 70 308 81 338 57 360 76V128H0Z"/>
 ${alpine ? '<path fill="#fff" opacity=".8" d="M212 77 228 68 247 80 229 74 226 77 223 73ZM317 74 338 57 355 71 340 66 335 70 331 66Z"/>' : ""}
 <path d="M0 86Q69 78 149 96T298 96L360 80V128H0Z" fill="var(--mid)"/>
 <path fill="var(--near)" d="M0 109Q56 92 141 111T287 108L360 93V128H0Z"/>
 <path fill="var(--mist)" d="M195 93Q278 95 225 103T256 128H211Q166 113 217 104T195 93Z"/>
 ${trees.map(([x, y, k]) => `<g transform="translate(${x},${y}) scale(${k})" fill="var(--near)"><rect x="-1" y="-25" width="2" height="27"/>${alpine ? '<path d="M0 -42 -7 -25H-4L-10 -13H-6L-12 -4H12L6 -13H10L4 -25H7Z"/>' : `<ellipse cy="-23" rx="${scene === "summer" ? 6 : 10}" ry="17" fill="${scene === "spring" ? "#f9b9be" : scene === "autumn" ? "#cb5027" : "#627b4a"}"/><path stroke="var(--near)" stroke-width="1.6" d="M0 -3V-27m0 9 5-6m-5 9-5-6" fill="none"/>`}</g>`).join("")}
 <path class="birds" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-linecap="round" d="M184 55q4 -1 6 3q2 -5 6 -5 M202 46q3 0 5 2q2 -4 5 -4"/>
 </svg>`;
}
