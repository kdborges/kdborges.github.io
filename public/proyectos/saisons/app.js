const $ = (s) => document.querySelector(s),
  form = $("form"),
  modal = $("dialog");
const key = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const date = (s) => new Date(s + "T12:00:00");
const offset = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
let today = key(new Date()),
  back = (n) => key(offset(date(today), -n));
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const format = (d, opts) =>
  d.toLocaleDateString(locale, opts).replace(/^./, (x) => x.toUpperCase());
let day = today,
  tab = 0,
  expanded = false,
  year = +today.slice(0, 4);
const store = "saisons_demo_1";
let data = {
  habits: [t("study"), t("bike"), t("read")].map((title, i) => ({
    title,
    date: back(20),
    checks: [1, 3, 6, 8, 11, 14]
      .map((n) => back(n + i))
      .concat(i === 0 ? [today] : []),
  })),
  moments: [
    { date: today, title: t("cafe"), mood: "happy" },
    { date: back(2), title: t("interview"), mood: "sad" },
    { date: back(7), title: t("route"), mood: "calm" },
  ],
  goals: [
    {
      title: t("books"),
      date: back(40),
      limit: 12,
      unit: t("bookUnit"),
      log: [{ date: back(4), n: 4 }],
    },
    {
      title: t("trip"),
      date: back(60),
      limit: 1500,
      unit: "€",
      log: [{ date: back(9), n: 620 }],
    },
  ],
};

const sum = (g, d) =>
  g.log.reduce(
    (n, x) =>
      x.date > d
        ? n
        : g.best
          ? Math.max(n, x.n)
          : Math.round((n + x.n) * 1e8) / 1e8,
    0,
  );
let allYears = false;
$("#goalUnits").innerHTML = unitPicker("unit");
$("#habitUnits").innerHTML = unitPicker("hu");
function selectDay(d) {
  day = d;
  render();
}
function shift(n) {
  const d = date(day);
  selectDay(
    key(
      expanded
        ? new Date(d.getFullYear(), d.getMonth() + n, 1, 12)
        : offset(d, n * 7),
    ),
  );
}
function calendar() {
  const d = date(day),
    month = expanded;
  const first = month ? new Date(d.getFullYear(), d.getMonth(), 1, 12) : d;
  const skip = (first.getDay() + 6) % 7;
  const count = month
    ? new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
    : 7;
  let cells =
    [...t("weekdays")].map((l) => "<small>" + l + "</small>").join("") +
    (month ? "<span></span>".repeat(skip) : "");
  for (let j = 0; j < count; j++) {
    const t = offset(first, j - (month ? 0 : skip)),
      k = key(t);
    const dots =
      (data.habits.some((h) => h.checks.includes(k))
        ? '<i class="habit"></i>'
        : "") +
      (data.moments.some((m) => !m.archived && m.date === k)
        ? '<i class="moment"></i>'
        : "") +
      (data.goals.some((g) => g.log.some((l) => l.date === k))
        ? "<i></i>"
        : "");
    cells += `<button aria-label="${k}" class="${k === day ? "chosen" : k === today ? "today" : ""}" onclick="selectDay('${k}')">${t.getDate()}<span class="dots">${dots}</span></button>`;
  }
  const head = `<div class="scenery">${landscape()}<div class="row"><button type="button" class="month" aria-label="${tr("Ir a una fecha")}" onclick="jump()"><small>${format(d, { month: "long" })} ${d.getFullYear()}</small><span class="selected-day">${format(d, { weekday: "long" })}, ${d.getDate()}</span></button><button class="link" onclick="selectDay(today)">${t("today")}</button><button aria-label="${t("previous")}" class="arrow" onclick="shift(-1)">‹</button><button aria-label="${t("next")}" class="arrow" onclick="shift(1)">›</button></div></div>`;
  return (
    head +
    `<div class="card calendar"><div class="grid">${cells}</div><button class="expand link" aria-expanded="${expanded}" onclick="expanded=!expanded;render()">${expanded ? t("weekView") : t("monthView")}</button></div>`
  );
}
function section(title, body, right = "") {
  return `<section><div class="row"><h2>${title}</h2>${right}</div><div class="card">${body || `<p class="item">${t("empty")}</p>`}</div></section>`;
}
function toggle(i) {
  const h = data.habits[i];
  if (day > today || day < h.date) return;
  h.demo = false;
  h.checks = h.checks.includes(day)
    ? h.checks.filter((k) => k !== day)
    : [...h.checks, day];
  setStart(h);
  save();
}
function edit() {
  editing = null;
  form.querySelector("h2 span").textContent = t("newEntry");
  form.elements.kind.closest("label").hidden = false;
  $("#actions").innerHTML = "";
  form.reset();
  form.querySelector("details").open = false;
  form.elements.date.value = day;
  form.elements.kind.selectedIndex = [0, 2, 1, 0][tab];
  if (tab === 1 && filterIndex === 3) form.elements.kind.value = "track";
  fields();
  modal.showModal();
}
function fields() {
  const f = form.elements,
    track = f.kind.value === "track",
    i = track ? 2 : f.kind.selectedIndex;
  f.method.parentElement.hidden = track;
  f.deadline.parentElement.hidden = track;
  if (track) {
    if (f.method.value !== "current" && !editing) f.limit.value = "";
    f.method.value = "current";
  } else if (f.method.value === "current") f.method.value = "sum";
  $("#feel").hidden = i !== 0;
  $("#amount").hidden = i !== 2;
  $("#frequency").hidden = i !== 1;
  for (const [id, on] of [
    ["#amount", i === 2],
    ["#frequency", i === 1],
  ]) {
    const part = $(id);
    part.querySelectorAll("input,select").forEach((el) => (el.disabled = !on));
    if (on) custom(part.querySelector("[name=unit],[name=hu]"));
  }
  form.elements.date.max = i === 1 ? today : "9999-12-31";
  if (i === 1 && form.elements.date.value > today)
    form.elements.date.value = today;
  form.elements.date.previousElementSibling.textContent =
    i === 1
      ? tr("Fecha de inicio del hábito")
      : i === 2
        ? tr("Fecha de inicio de la meta")
        : tr("Fecha");
  if (track) {
    f.date.previousElementSibling.textContent = tr("Fecha de inicio");
    f.date.max = today;
    if (f.date.value > today) f.date.value = today;
  }
  momentFields();
  goalFields();
}
form.elements.kind.onchange = fields;
form.elements.date.onchange = () => {
  momentFields();
  goalFields();
};
form.onsubmit = (e) => {
  e.preventDefault();
  const o = Object.fromEntries(new FormData(form));
  if (o.kind === "track") o.kind = "goal";
  if (!o.title.trim()) return;
  if (o.method === "simple") {
    o.limit = 1;
    o.unit = "";
  }
  if (o.kind === "moment" && o.status !== "done") o.mood = "none";
  if (!checkTrackingUI(o)) return;
  if (editing) return updateRecord(o);
  day = o.date;
  filterIndex = 0;
  const entry = {
    demo: false,
    createdAt: new Date().toISOString(),
    date: day,
    title: o.title.trim(),
  };
  if (o.kind === "moment")
    data.moments.push({
      ...entry,
      mood: o.mood,
      status: o.status,
      note: o.note.trim(),
    });
  if (o.kind === "habit")
    data.habits.push({
      ...entry,
      base: day,
      weekly: +o.weekly,
      quantity: +o.quantity,
      unit: o.huExtra || o.hu,
      amounts: {},
      checks: [],
    });
  if (o.kind === "goal")
    data.goals.push({
      ...entry,
      simple: o.method === "simple",
      deadline: o.deadline,
      limit: +o.limit,
      unit: o.unitExtra || o.unit,
      best: o.method === "best",
      log: [],
    });
  attach(o, data[o.kind + "s"].at(-1));
  if (o.method === "current") {
    filterIndex = 3;
    tab = 1;
  } else tab = o.kind === "habit" ? 2 : 0;
  modal.close();
  save();
};
function render() {
  syncLinks();
  refreshExamples();
  applyAppearance(day);
  const paths = [
    "M3 9h18M7 3v4m10-4v4M3 5h18v16H3z",
    "M12 2a10 10 0 1 0 .01 0M12 7a5 5 0 1 0 .01 0M12 12h.1",
    "M4 12l5 5L20 6",
    "M5 20V10m7 10V4m7 16v-7",
  ];
  $("nav").innerHTML = [t("home"), t("goals"), t("habits"), t("year")]
    .map(
      (v, i) =>
        `<button class="${tab === i ? "active" : ""}" onclick="tab=${i};window.scrollTo(0,0);render()"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="${paths[i]}"/></svg>${v}</button>`,
    )
    .join("");
  const dateLabel = format(date(day), {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const active = data.habits.filter(
      (h) => !h.archived && (h.date <= day || tab === 2),
    ),
    done = active.filter((h) => h.checks.includes(day)).length;
  const habits = section(
    t("habits"),
    active
      .map((h) => {
        const on = h.checks.includes(day);
        return `<div class="habitline"><button class="item" aria-pressed="${on}" ${day > today || day < h.date ? "disabled" : ""} onclick="toggle(${data.habits.indexOf(h)})"><b class="check ${on ? "done" : ""}">${on ? "✓" : ""}</b><span>${esc(h.title)}${weeklyLabel(h)}</span></button>${amountButton(h, data.habits.indexOf(h), on)}${tab === 2 ? `<button class="link" onclick="historyDays(${data.habits.indexOf(h)})">${tr("Días ›")}</button><button class="more" aria-label="${tr("Editar hábito")}" onclick="manage('habits',${data.habits.indexOf(h)})">•••</button>` : ""}</div>`;
      })
      .join(""),
    `<small>${t("ratio", { done, total: active.length })}</small>`,
  );
  const goals = goalCards();
  const moments = section(
    t("moments"),
    data.moments
      .filter((m) => !m.archived && m.date === day)
      .map(momentLine)
      .join("") +
      data.goals
        .flatMap((g) =>
          g.log
            .filter((x) => x.date === day && !x.auto)
            .map(
              (x) =>
                `<div class="item"><i></i>${esc(g.title)} · ${g.simple ? tr("Conseguida") : (g.current || g.best ? "" : "+") + num(x.n) + " " + esc(g.unit)} ${esc(x.note || "")}</div>`,
            ),
        )
        .join(""),
    `<button class="link" onclick="edit()">${t("add")}</button>`,
  );
  const stamp = `<div class="row stamp"><h2>${dateLabel}</h2><button class="link" onclick="selectDay(today)">${t("today")}</button></div>`;
  const inYear = (k) => allYears || k.startsWith(year + "-");
  const annual = tab === 3 ? review(inYear) : "";
  $("main").innerHTML = [
    calendar() + (tab === 0 ? memories() : "") + habits + moments + goals,
    stamp + goals,
    stamp + habits,
    annual +
      trackingRecap(inYear) +
      `<section><h2>${tr("Mis datos")}</h2><div class="card"><button class="item" onclick="printStory()">${tr("Imprimir o guardar PDF")} · ${allYears ? tr("Mi historia") : year}</button><button class="item" onclick="backup()">${tr("Exportar copia JSON ↓")}</button><button class="item" onclick="this.nextElementSibling.click()">${tr("Restaurar copia JSON ↑")}</button><input hidden type="file" accept=".json" onchange="restore(this)"></div></section>`,
  ][tab];
}
document.body.inert = true;
initTrackingUI();
if (location.hash === "#seguimientos") {
  tab = 1;
  filterIndex = 3;
}
start();
function refreshToday() {
  const now = key(new Date());
  if (now !== today) {
    if (day === today) day = now;
    today = now;
    render();
  }
}
window.addEventListener("focus", refreshToday);
setInterval(refreshToday, 30000);
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch((error) => console.warn("Saisons offline", error));
