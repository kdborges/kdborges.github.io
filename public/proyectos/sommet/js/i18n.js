const catalogs = {es, en};
const preference = 'sommet_language';
const requestedLanguage = new URLSearchParams(location.search).get('lang');
if (requestedLanguage === 'es' || requestedLanguage === 'en') localStorage.setItem(preference, requestedLanguage);
let language = localStorage.getItem(preference) === 'en' ? 'en' : 'es';
let locale;
function tr(key) {
  return catalogs[language][key] ?? es[key] ?? key;
}
function applyLanguage() {
  locale = language === 'en' ? 'en-GB' : 'es-ES';
  document.documentElement.lang = language;
  document.querySelectorAll('[data-text]').forEach(node => node.textContent = tr(node.dataset.text));
  document.querySelectorAll('[data-label]').forEach(node => node.setAttribute('aria-label', tr(node.dataset.label)));
  const button = document.getElementById('language');
  button.textContent = language === 'es' ? 'EN' : 'ES';
  button.setAttribute('aria-label', language === 'es' ? 'Switch to English' : 'Cambiar a español');
}
function changeLanguage() {
  language = language === 'es' ? 'en' : 'es';
  localStorage.setItem(preference,language);
  const url = new URL(location.href);
  url.searchParams.delete("lang");
  history.replaceState(null,"",url);
  applyLanguage();
  switchTab(state.currentTab);
}
applyLanguage();
