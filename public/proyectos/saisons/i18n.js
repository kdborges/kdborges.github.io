const catalogs = { es, en };
const requested =
  new URLSearchParams(location.search).get("lang") ||
  localStorage.getItem("saisons_lang");
const lang = Object.hasOwn(catalogs, requested) ? requested : "es";
const locale = { es: "es-ES", en: "en-GB" }[lang];
document.documentElement.lang = lang;
const numbers = new Intl.NumberFormat(locale);
const num = (value) => numbers.format(value);
function t(key, params = {}) {
  const message = catalogs[lang][key] ?? es[key] ?? key;
  return message.replace(/\{(\w+)\}/g, (_, name) => params[name] ?? "");
}
function moodLabel(value) {
  const keys = ["none", "happy", "calm", "hope", "sad", "frustrated"];
  const key = keys.find((k) => k === value || es[k] === value);
  return key ? t(key) : value;
}
for (const el of document.querySelectorAll("[data-text]"))
  el.textContent = t(el.dataset.text);
for (const el of document.querySelectorAll("[data-label]"))
  el.setAttribute("aria-label", t(el.dataset.label));
for (const el of document.querySelectorAll("[data-hint]"))
  el.placeholder = t(el.dataset.hint);

// Solo se procesa el HTML inicial. El contenido del diario se carga después.
function tr(label) {
  return lang === "en" && Object.hasOwn(english, label)
    ? english[label]
    : label;
}
const picker = document.querySelector("#language");
picker.value = lang;
picker.onchange = () => {
  localStorage.setItem("saisons_lang", picker.value);
  const url = new URL(location.href);
  url.searchParams.delete("lang");
  location.replace(url.href);
};
if (lang === "en") {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.data.trim().replace(/\s+/g, " ");
    if (text !== tr(text)) node.data = tr(text);
  }
  for (const input of document.querySelectorAll("[placeholder]"))
    input.placeholder = tr(input.placeholder);
}
