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
function feelings(moments) {
  const groups = new Map();
  for (const m of moments) {
    if (!m.mood || m.mood === "none") continue;
    const month = m.date.slice(0, 7);
    if (!groups.has(month)) groups.set(month, new Map());
    const row = groups.get(month);
    row.set(m.mood, (row.get(m.mood) || 0) + 1);
  }
  return [...groups.keys()]
    .sort()
    .reverse()
    .map(
      (k) =>
        `<div class="item"><span>${format(date(k + "-01"), { month: "long", year: "numeric" })}<small>${[...groups.get(k)].map(([m, n]) => esc(moodLabel(m)) + " · " + n).join("　")}</small></span></div>`,
    )
    .join("");
}
function review(include) {
  const days = activity(include),
    highlights = milestones().filter((x) => include(x.date));
  const moments = data.moments
    .filter((m) => include(m.date) && finished(m))
    .sort((a, b) => b.date.localeCompare(a.date));
  const mood = feelings(moments);
  const title = allYears ? tr("Mi historia") : tr("Mi año");
  const figure = (n, label) => `<span><b>${n}</b>${label}</span>`;
  return (
    `<div class="row"><h1>${title}</h1>${allYears ? "" : `<button class="arrow" aria-label="${tr("Año anterior")}" onclick="year--;render()">‹</button>${year}<button class="arrow" aria-label="${tr("Año siguiente")}" onclick="year++;render()">›</button>`}</div>
 <button class="link" onclick="allYears=!allYears;render()">${allYears ? tr("Ver año") : tr("Mi historia")} ›</button>
 <div class="card overview"><h1>${days.size} ${days.size === 1 ? tr("día activo") : tr("días activos")}</h1><div>${figure(
   [...days.values()].reduce((a, b) => a + b, 0),
   tr("Registros"),
 )}${figure(highlights.filter((x) => x.goal).length, tr("Metas logradas"))}${figure(moments.length, tr("Momentos"))}</div></div>` +
    (allYears
      ? ""
      : section(
          tr("Tu actividad"),
          heatmap(days) +
            `<p class="hint">${tr("Cada cuadro es un día. Toca un mes para abrirlo.")}</p>`,
        )) +
    recap(include) +
    section(tr("Hitos"), links(highlights)) +
    (mood ? section(tr("Momentos por estado de ánimo"), mood) : "") +
    section(tr("Momentos"), links(moments))
  );
}
