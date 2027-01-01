// Una instantánea por navegador y origen. Las escrituras son atómicas.
let db,
  revision = 0;
function persist(next) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction("journal", "readwrite"),
      table = tx.objectStore("journal");
    const read = table.get("current");
    read.onsuccess = () => {
      if ((read.result?.revision ?? 0) !== revision) {
        tx.abort();
        return;
      }
      table.put({ revision: revision + 1, data: next }, "current");
    };
    tx.oncomplete = () => {
      revision++;
      resolve();
    };
    tx.onabort = () => reject(tx.error);
  });
}
function save() {
  syncLinks();
  remember();
  if (settings.open) refreshSettings();
  render();
  persist(data).catch(() => {
    alert(
      tr(
        "No se pudo guardar. Comprueba el espacio disponible y si tienes otra pestaña abierta.",
      ),
    );
    location.reload();
  });
}
async function start() {
  try {
    const snapshot = await new Promise((resolve, reject) => {
      const open = indexedDB.open("saisons", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("journal");
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        db = open.result;
        const read = db
          .transaction("journal")
          .objectStore("journal")
          .get("current");
        read.onsuccess = () => resolve(read.result);
        read.onerror = () => reject(read.error);
      };
    });
    if (snapshot) {
      data = snapshot.data;
      revision = snapshot.revision;
    } else {
      const previous = localStorage.getItem(store);
      if (previous) data = JSON.parse(previous);
      upgrade();
      await persist(data);
    }
    upgrade();
    syncLinks();
    previousState = structuredClone(data);
    document.body.inert = false;
    render();
  } catch {
    alert(
      tr(
        "No se pudo abrir el diario local. Revisa los permisos de almacenamiento y recarga la página.",
      ),
    );
  }
}
function backup() {
  const a = document.createElement("a");
  a.download = "saisons-" + today + ".json";
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ app: "saisons", schemaVersion: 3, data })], {
      type: "application/json",
    }),
  );
  a.click();
  localStorage.setItem("saisons_export", new Date().toISOString());
  refreshSettings();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function valid(d) {
  const text = (v) => typeof v === "string";
  const iso = (v) =>
    text(v) && /^\d{4}-\d\d-\d\d$/.test(v) && key(date(v)) === v;
  const entries = (a) =>
    Array.isArray(a) &&
    a.every(
      (x) =>
        x &&
        text(x.title) &&
        x.title.trim() &&
        (x.demo == null || typeof x.demo === "boolean") &&
        (x.archived == null || typeof x.archived === "boolean") &&
        iso(x.date) &&
        (!x.createdAt ||
          (text(x.createdAt) && Number.isFinite(Date.parse(x.createdAt)))),
    );
  const positive = (v) => Number.isFinite(v) && v > 0;
  return (
    d &&
    entries(d.habits) &&
    entries(d.goals) &&
    entries(d.moments) &&
    d.moments.every(
      (m) =>
        text(m.mood) &&
        (!m.note || text(m.note)) &&
        (!m.status || ["done", "pending", "cancelled"].includes(m.status)),
    ) &&
    d.habits.every(
      (h) =>
        (h.unit == null || text(h.unit)) &&
        (!h.amounts ||
          (typeof h.amounts === "object" &&
            !Array.isArray(h.amounts) &&
            Object.entries(h.amounts).every(
              ([d, v]) => iso(d) && (v === 0 || positive(v)),
            ))) &&
        Array.isArray(h.checks) &&
        h.checks.every((k) => iso(k) && k <= today) &&
        new Set(h.checks).size === h.checks.length &&
        (!h.weekly ||
          (Number.isInteger(h.weekly) && h.weekly > 0 && h.weekly <= 7)) &&
        (!h.base || iso(h.base)) &&
        (h.breaks == null ||
          (Array.isArray(h.breaks) &&
            h.breaks.every(
              (period) =>
                Array.isArray(period) &&
                period.length === 2 &&
                period.every(iso) &&
                period[0] < period[1],
            ))) &&
        (h.quantity == null ||
          h.quantity === 0 ||
          (positive(h.quantity) && text(h.unit))),
    ) &&
    d.goals.every(
      (g) =>
        (g.current
          ? Number.isFinite(g.initial) &&
            (g.limit === null || Number.isFinite(g.limit))
          : positive(g.limit)) &&
        (g.history == null ||
          (Array.isArray(g.history) &&
            g.history.every((x) => iso(x.date) && positive(x.limit)))) &&
        (!g.source ||
          (typeof g.source === "string" &&
            typeof g.since === "string" &&
            !g.current &&
            d.habits.some(
              (h) => h.uid === g.source && ratio(h.unit, g.unit),
            ))) &&
        (g.current == null || typeof g.current === "boolean") &&
        (!g.deadline || iso(g.deadline)) &&
        text(g.unit) &&
        Array.isArray(g.log) &&
        g.log.every(
          (l) =>
            iso(l.date) &&
            (l.delta == null || Number.isFinite(l.delta)) &&
            (g.current ? Number.isFinite(l.n) : positive(l.n)) &&
            (!l.note || text(l.note)),
        ),
    )
  );
}
async function restore(input) {
  const file = input.files[0];
  input.value = "";
  if (!file) return;
  try {
    const copy = JSON.parse(await file.text()),
      d = copy.data;
    if (
      copy.app !== "saisons" ||
      ![1, 2, 3].includes(copy.schemaVersion) ||
      !valid(d)
    )
      throw Error();
    if (
      !confirm(
        lang === "en"
          ? `Replace local data with ${d.habits.length} habits, ${d.goals.length} goals and ${d.moments.length} moments? Export a backup first to keep your current entries.`
          : `¿Reemplazar los datos locales por ${d.habits.length} hábitos, ${d.goals.length} metas y ${d.moments.length} momentos? Exporta antes si quieres conservar los actuales.`,
      )
    )
      return;
    await persist(d);
    location.reload();
  } catch {
    alert(tr("No se pudo restaurar esta copia. Tus datos siguen intactos."));
  }
}
