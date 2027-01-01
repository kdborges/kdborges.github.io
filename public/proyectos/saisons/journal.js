// Cada marca conserva la cantidad que tenía al registrarla.
function syncAmounts(h) {
  h.amounts = Object.fromEntries(
    h.checks.map((k) => [k, h.amounts?.[k] ?? (h.quantity || 0)]),
  );
}
const isHours = (unit) =>
  ["h", "hora", "horas", "hour", "hours"].includes(unit?.toLowerCase());
function durationText(hours) {
  const minutes = Math.round(hours * 60);
  const h = Math.floor(minutes / 60),
    m = minutes % 60;
  return [h && num(h) + " h", (m || !h) && num(m) + " min"]
    .filter(Boolean)
    .join(" ");
}
function totalAmount(h, include) {
  const total = h.checks.reduce(
    (n, k) => n + (include(k) ? h.amounts[k] : 0),
    0,
  );
  if (total && isHours(h.unit)) return durationText(total);
  if (total >= 60 && h.unit === "min") return durationText(total / 60);
  return total ? [num(total), esc(h.unit || "")].join(" ") : "";
}
function amountButton(h, i, on) {
  const n = on ? h.amounts[day] : h.quantity;
  if (!n && !h.quantity) return "";
  const label = num(n || 0) + " " + esc(h.unit || "");
  return on
    ? `<button class="link amountEdit" onclick="changeAmount(${i})">${label} ✎</button>`
    : `<small>${label}</small>`;
}
function changeAmount(i) {
  const h = data.habits[i];
  panel.innerHTML = `<form><div class="row"><h2>${esc(h.title)}</h2><button class="circle" type="button" onclick="panel.close()">×</button></div>
 <label>${tr("Cantidad")} · ${esc(h.unit || "")}<input name="value" type="number" step=".01" min=".01" required></label>
 <p>${tr("Solo para el")} ${format(date(day), { dateStyle: "long" })}</p>
 <button class="save">${tr("Guardar")}</button></form>`;
  const editor = panel.querySelector("form"),
    f = editor.elements;
  f.value.value = h.amounts[day] || h.quantity;
  editor.onsubmit = (e) => {
    e.preventDefault();
    h.amounts[day] = +f.value.value;
    h.demo = false;
    panel.close();
    save();
  };
  panel.showModal();
}
function goalFields() {
  const f = form.elements,
    method = f.method.value;
  const simple = method === "simple";
  $("#numbers").hidden = simple;
  $("#numbers")
    .querySelectorAll("input,select")
    .forEach(
      (el) =>
        (el.disabled = simple || !["goal", "track"].includes(f.kind.value)),
    );
  if (!simple && ["goal", "track"].includes(f.kind.value)) custom(f.unit);
  $("#example").textContent = {
    sum: tr("Si ahorras 30 € y después 20 €, llevas 50 €."),
    best: tr(
      "Si corres 6 km y después 4 km, tu mejor marca sigue siendo 6 km.",
    ),
    simple: tr("Para algo que consigues una vez, como sacarte el carnet."),
  }[method];
  extraFields();
  f.deadline.min = f.date.value;
}
function goalSummary(g, n) {
  const due = g.deadline
    ? " · " +
      (g.deadline < today && sum(g, today) < g.limit
        ? tr("Venció el") + " "
        : tr("Plazo hasta el") + " ") +
      format(date(g.deadline), { dateStyle: "medium" })
    : "";
  return (
    (g.simple
      ? n
        ? tr("Completada")
        : tr("Pendiente")
      : num(isHours(g.unit) ? Math.round(n + 1e-7) : n) +
        (" " + tr("de") + " ") +
        num(g.limit) +
        " " +
        esc(g.unit) +
        (g.best ? " · " + tr("Mejor marca") : "")) + due
  );
}
function momentState(m) {
  if (m.status === "cancelled") return tr("Cancelado");
  if (m.date > today) return tr("Programado");
  if (m.status === "pending") return tr("Pendiente");
  return tr("Realizado");
}
function momentFields() {
  const f = form.elements,
    future = f.date.value > today;
  $("#momentExtra").hidden = f.kind.value !== "moment";
  f.status.querySelector("[value=done]").disabled = future;
  if (future && f.status.value === "done") f.status.value = "pending";
  f.status.querySelector("[value=pending]").textContent = future
    ? tr("Programado")
    : tr("Pendiente");
  $("#feel").hidden = f.kind.value !== "moment" || f.status.value !== "done";
}
function momentLine(m) {
  const i = data.moments.indexOf(m),
    state = momentState(m);
  return `<div class="item"><i class="moment"></i><span>${esc(m.title)}<small>${state}${state === tr("Realizado") && m.mood !== "none" ? " · " + esc(moodLabel(m.mood)) : ""}</small>${m.note ? `<small>${esc(m.note)}</small>` : ""}${state === tr("Pendiente") ? `<button class="link" onclick="resolvePlan(${i},'done')">${tr("Realizado")}</button> · <button class="link" onclick="resolvePlan(${i},'cancelled')">${tr("Cancelar")}</button>` : ""}</span><button class="more" aria-label="${tr("Editar momento")}" onclick="manage('moments',${i})">•••</button></div>`;
}
function resolvePlan(i, status) {
  Object.assign(data.moments[i], { status, demo: false });
  save();
}
function jump() {
  panel.innerHTML = `<form><div class="row"><h2>${tr("Ir a una fecha")}</h2><button class="circle" type="button" onclick="panel.close()">×</button></div><input type="date" aria-label="${tr("Fecha")}" min="1000-01-01" max="9999-12-31" required value="${day}"><button class="save">${tr("Ir")}</button></form>`;
  panel.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    panel.close();
    selectDay(panel.querySelector("input").value);
  };
  panel.showModal();
}
let touch;
document.addEventListener(
  "touchstart",
  (e) => {
    touch =
      e.touches.length === 1 && e.target.closest(".calendar,.scenery")
        ? e.touches[0]
        : null;
  },
  { passive: true },
);
document.addEventListener(
  "touchend",
  (e) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX,
      dy = e.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2)
      shift(dx < 0 ? 1 : -1);
  },
  { passive: true },
);
