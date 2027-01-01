const monthName = (m) =>
  format(new Date(year, m, 1), { month: "short" }).replace(".", "");
const prettyDay = (k) => format(date(k), { dateStyle: "medium" });
const finished = (m) => momentState(m) === tr("Realizado");
function streak(h, include) {
  const weekly = h.weekly > 0 && h.weekly < 7,
    step = weekly ? 7 : 1;
  const period = (k) =>
    weekly ? key(offset(date(k), -((date(k).getDay() + 6) % 7))) : k;
  const counts = new Map();
  for (const k of h.checks)
    if (include(k)) counts.set(period(k), (counts.get(period(k)) || 0) + 1);
  let last = "",
    run = 0,
    best = 0;
  for (const k of [...counts.keys()].sort()) {
    if (counts.get(k) < (weekly ? h.weekly : 1)) continue;
    run = last && key(offset(date(last), step)) === k ? run + 1 : 1;
    best = Math.max(best, run);
    last = k;
  }
  const current =
    last && last >= key(offset(date(period(today)), -step)) ? run : 0;
  const label = (n) =>
    weekly
      ? n === 1
        ? tr("semana")
        : tr("semanas")
      : n === 1
        ? tr("día")
        : tr("días");
  return (
    (include(today) && !h.archived
      ? tr("Racha actual") + " · " + current + " " + label(current) + "<br>"
      : "") +
    (tr("Mejor racha") + " · ") +
    best +
    " " +
    label(best)
  );
}
function milestones() {
  const rows = [];
  for (const h of data.habits) {
    rows.push({ date: h.date, title: tr("Empezaste") + " · " + h.title });
    const days = [...h.checks].sort();
    for (const n of [7, 30, 50, 100, 200, 365, 500, 1000])
      if (days[n - 1])
        rows.push({
          date: days[n - 1],
          title: n + (" " + tr("días") + " · ") + h.title,
        });
  }
  for (const g of data.goals) {
    for (const h of g.history || [])
      rows.push({
        date: h.date,
        title: g.title + " · " + num(h.limit) + " " + g.unit,
      });
    if (g.current) {
      const x = hit(g);
      if (x)
        rows.push({
          date: x.date,
          title: tr("Objetivo alcanzado · ") + g.title,
          tracking: true,
        });
      continue;
    }
    let n = 0;
    for (const x of [...g.log].sort((a, b) => a.date.localeCompare(b.date))) {
      n = g.best ? Math.max(n, x.n) : Math.round((n + x.n) * 1e8) / 1e8;
      if (n >= g.limit) {
        rows.push({
          date: x.date,
          title: tr("Conseguiste") + " · " + g.title,
          goal: true,
        });
        break;
      }
    }
  }
  return rows
    .filter((x) => x.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date));
}
function openDay(k) {
  tab = 0;
  selectDay(k);
  window.scrollTo(0, 0);
}
function links(rows) {
  return rows
    .map(
      (x) =>
        `<button class="item" onclick="openDay('${x.date}')"><span>${esc(x.title)}<small>${prettyDay(x.date)}</small></span>›</button>`,
    )
    .join("");
}
function activity(include) {
  const days = new Map();
  const add = (k) => {
    if (include(k) && k <= today) days.set(k, (days.get(k) || 0) + 1);
  };
  data.habits.forEach((h) => h.checks.forEach(add));
  data.goals.forEach((g) => g.log.forEach((x) => add(x.date)));
  data.moments.filter(finished).forEach((m) => add(m.date));
  return days;
}
function heatmap(days) {
  let html = "";
  for (let m = 0; m < 12; m++) {
    const first = new Date(year, m, 1, 12),
      count = new Date(year, m + 1, 0).getDate();
    let cells = "",
      active = 0;
    for (let j = 0; j < count; j++) {
      const k = key(offset(first, j)),
        n = days.get(k) || 0;
      if (n) active++;
      cells += `<i class="level${Math.min(n, 4)}" ${j ? "" : 'style="grid-column:' + (((first.getDay() + 6) % 7) + 1) + '"'}></i>`;
    }
    html += `<button class="mini" onclick="openMonth(${m})"><b>${monthName(m)} <small>${active}</small></b><span>${cells}</span></button>`;
  }
  return `<div class="heat">${html}</div><div class="scale">${tr("Menos")} <i></i><i class="level1"></i><i class="level2"></i><i class="level3"></i><i class="level4"></i> ${tr("Más")}</div>`;
}
function openMonth(m) {
  const d = new Date(year, m, 1, 12);
  const days = [
    ...activity((k) => k.startsWith(key(d).slice(0, 7))).keys(),
  ].sort();
  expanded = true;
  openDay(days.at(-1) || key(d));
}
let annualPage = -1;
const yearText = (es, en) => (lang === "en" ? en : es);
function changeReview(i) {
  annualPage = i;
  render();
  window.scrollTo(0, 0);
}
function review(include) {
  const T = yearText,
    days = activity(include),
    total = [...days.values()].reduce((a, b) => a + b, 0);
  const moments = data.moments.filter((m) => finished(m) && include(m.date));
  const moods = moments.filter((m) => m.mood && m.mood !== "none");
  const highlights = milestones().filter((x) => include(x.date));
  const habits = data.habits.filter(
    (h) => include(h.date) || h.checks.some(include),
  );
  const end = allYears ? today : year + "-12-31";
  const goals = data.goals.filter(
    (g) =>
      g.date <= end &&
      (include(g.date) ||
        g.log.some((l) => include(l.date)) ||
        (!g.current && sum(g, year - 1 + "-12-31") < g.limit)),
  );
  const targets = goals.filter((g) => !g.current),
    tracks = goals.filter((g) => g.current);
  const names = [
    t("habits"),
    t("goals"),
    T("Seguimientos", "Trackers"),
    tr("Hitos"),
    t("moments"),
    T("Ánimo", "Mood"),
  ];
  const counts = [
    habits.length,
    targets.length,
    tracks.length,
    highlights.length,
    moments.length,
    moods.length,
  ];
  const title = allYears ? tr("Mi historia") : tr("Mi año");
  if (annualPage >= 0) {
    const groups = new Map();
    const add = (k, title, info = "") => {
      if (!include(k) || k > today) return;
      const id = k.slice(0, 7);
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push({ k, title, info });
    };
    if (annualPage === 0)
      for (const h of habits) {
        h.checks.forEach((k) =>
          add(k, h.title, h.amounts[k] ? num(h.amounts[k]) + " " + h.unit : ""),
        );
        if (!h.checks.some(include)) add(h.date, h.title, T("Inicio", "Start"));
      }
    if (annualPage === 1 || annualPage === 2)
      for (const g of annualPage === 1 ? targets : tracks) {
        if (!g.log.some((x) => x.date === g.date))
          add(
            g.date,
            g.title,
            T("Inicio", "Start") +
              (g.current ? " · " + num(g.initial) + " " + g.unit : ""),
          );
        for (const x of g.log)
          add(
            x.date,
            g.title,
            g.simple
              ? "✓"
              : (isHours(g.unit)
                  ? durationText(x.n)
                  : num(x.n) + " " + g.unit) + (x.note ? " · " + x.note : ""),
          );
      }
    if (annualPage === 3) highlights.forEach((x) => add(x.date, x.title));
    if (annualPage >= 4)
      (annualPage === 4 ? moments : moods).forEach((m) =>
        add(
          m.date,
          m.title,
          m.mood && m.mood !== "none" ? moodLabel(m.mood) : "",
        ),
      );
    let html = `<div class="row yrTop"><button class="link" onclick="changeReview(-1)">‹　${title}</button>${allYears ? "" : year}</div><h1>${names[annualPage]}</h1>`;
    if (annualPage === 0) html += recap(include);
    if (annualPage === 1 || annualPage === 2)
      html += `<div class="card">${(annualPage === 1 ? targets : tracks).map((g) => `<div class="item"><span>${esc(g.title)}<small>${g.current ? summaryValue(g, end) : goalSummary(g, sum(g, end))}</small></span></div>`).join("")}</div>`;
    if (annualPage === 5)
      html += `<div class="card">${[...new Set(moods.map((m) => m.mood))].map((v) => `<div class="item">${esc(moodLabel(v))}<b>${moods.filter((m) => m.mood === v).length}</b></div>`).join("")}</div>`;
    if (!groups.size) return html + "<p>" + t("empty") + "</p>";
    const months = allYears
      ? [...groups.keys()].sort().reverse()
      : Array.from(
          { length: 12 },
          (_, i) => year + "-" + String(12 - i).padStart(2, "0"),
        );
    return (
      html +
      `<div class="card yrMonths">${months
        .map((id) => {
          const entries = (groups.get(id) || []).sort((a, b) =>
            b.k.localeCompare(a.k),
          );
          const label = format(
            date(id + "-01"),
            allYears ? { month: "long", year: "numeric" } : { month: "long" },
          );
          const row = (x) =>
            `<button class="item" onclick="openDay('${x.k}')"><small>${format(date(x.k), { day: "numeric", month: "short" })}</small><span>${esc(x.title)}${x.info ? "<small>" + esc(x.info) + "</small>" : ""}</span>›</button>`;
          return `<details data-month="${id}"><summary>${label}<small>${entries.length}</small></summary>${entries.length ? entries.slice(0, 3).map(row).join("") : "<p>" + t("empty") + "</p>"}${entries.length > 3 ? `<div hidden><template>${entries.slice(3).map(row).join("")}</template></div><button class="link yrMore" aria-expanded="false" onclick="moreEntries(this)">${T("Mostrar más", "Show more")} (${entries.length - 3})</button>` : ""}</details>`;
        })
        .join("")}</div>`
    );
  }
  const info = [
    habits.reduce((n, h) => n + h.checks.filter(include).length, 0) +
      " " +
      T("registros", "entries"),
    targets.filter((g) => sum(g, end) >= g.limit).length +
      " " +
      T("completadas", "completed"),
    tracks.filter((g) => g.limit != null).length +
      " " +
      T("con objetivo", "with targets"),
    highlights.length ? prettyDay(highlights[0].date) : "—",
    T("Realizados", "Completed"),
    T("Momentos con estado", "Rated moments"),
  ];
  const icons = [
    "M4 12l5 5L20 6",
    "M12 2a10 10 0 1 0 .01 0M12 7a5 5 0 1 0 .01 0M12 12h.1",
    "M3 12h4l3-8 4 16 3-8h4",
    "M5 3v18M5 4c6-5 8 5 15 0v10c-7 5-9-5-15 0",
    "M20 5C17 2 13 4 12 7 11 4 7 2 4 5S2 13 12 21C22 13 23 8 20 5Z",
    "M12 2a10 10 0 1 0 .01 0M8 14q4 5 8 0M9 9v1m6-1v1",
  ];
  return `<div class="row yrTop"><h1>${title}</h1>${allYears ? "" : `<button class="arrow" onclick="year--;render()">‹</button>${year}<button class="arrow" onclick="year++;render()">›</button>`}</div>
 <div class="row yrTop"><button class="link" onclick="allYears=!allYears;render()">${allYears ? tr("Ver año") : tr("Mi historia")} ›</button><button class="link" onclick="printStory()">↓ PDF</button></div>
 <div class="yrStats"><span><b>${days.size}</b>${tr("días activos")}</span><span><b>${num(total)}</b>${tr("Registros")}</span></div>
 <div class="yrGrid">${names.map((name, i) => `<button onclick="changeReview(${i})"><span style="--tone:${["#42ba8c", "#65a8ee", "#ae8cf6", "#ec994f", "#f7808d", "#e2b23e"][i]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[i]}"/></svg>${name}</span><b>${counts[i]}</b><small>${info[i]}</small></button>`).join("")}</div>`;
}
function moreEntries(btn) {
  const list = btn.previousElementSibling,
    template = list.querySelector("template");
  if (template) template.replaceWith(template.content);
  btn.dataset.label ??= btn.textContent;
  list.hidden = !list.hidden;
  btn.setAttribute("aria-expanded", String(!list.hidden));
  btn.textContent = list.hidden
    ? btn.dataset.label
    : yearText("Mostrar menos", "Show less");
  if (list.hidden) btn.closest("details").scrollIntoView({ block: "nearest" });
}
