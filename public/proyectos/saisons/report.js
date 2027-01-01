function printStory() {
  const report = document.createElement("article");
  report.id = "story";
  document.querySelector("#story")?.remove();
  const includes = (d) => allYears || d.startsWith(year + "-");
  const highlights = milestones().filter((x) => includes(x.date));
  const until = allYears ? today : year + "-12-31";
  const when = (d) => format(date(d), { dateStyle: "medium" });
  const moments = data.moments
    .filter((m) => includes(m.date))
    .sort((a, b) => a.date.localeCompare(b.date));
  const goals = data.goals.filter(
    (g) =>
      g.date <= until &&
      (allYears ||
        includes(g.date) ||
        g.current ||
        g.log.some((l) => includes(l.date)) ||
        sum(g, year - 1 + "-12-31") < g.limit),
  );
  const row = (name, detail) =>
    `<div class="record"><div>${name}</div><b>${detail}</b></div>`;
  const group = (title, rows) => (rows ? `<h2>${title}</h2>${rows}` : "");
  const habits = data.habits
    .map((h) => {
      const n = h.checks.filter(includes).length;
      if (!n && !includes(h.date)) return "";
      return row(
        esc(h.title) +
          `<small>${tr("Desde el")} ${when(h.date)}</small><small>${streak(h, includes)}</small>`,
        `${n} ${n === 1 ? tr("día") : tr("días")}${totalAmount(h, includes) ? " · " + totalAmount(h, includes) : ""}`,
      );
    })
    .join("");
  const targets = goals
    .map((g) => {
      const n = sum(g, until);
      if (g.current) return row(esc(g.title), summaryValue(g, until));
      if (g.simple)
        return row(esc(g.title), n ? tr("Conseguida") : tr("Pendiente"));
      const notes = g.log
        .filter((l) => includes(l.date) && l.note)
        .map((l) => esc(l.note))
        .join(" · ");
      return row(
        esc(g.title) + (notes ? "<small>" + notes + "</small>" : ""),
        `${isHours(g.unit) ? durationText(n) : num(n)} / ${num(g.limit)} ${esc(g.unit)}<div class="meter"><div style="width:${Math.min(100, (n / g.limit) * 100)}%"></div></div>`,
      );
    })
    .join("");
  const timeline = moments
    .map((m) =>
      row(
        esc(m.title) + (m.note ? "<small>" + esc(m.note) + "</small>" : ""),
        when(m.date) +
          " · " +
          momentState(m) +
          (m.mood === "none" ? "" : " · " + esc(moodLabel(m.mood))),
      ),
    )
    .join("");
  const stat = (n, label) => `<div><strong>${num(n)}</strong>${label}</div>`;
  report.innerHTML = `<div class="cover">${landscape("report")}<div>S A I S O N S<h1>${allYears ? tr("Mi historia") : tr("Mi") + " " + year}</h1></div></div>
 <div class="stats">${stat(activity(includes).size, tr("Días activos"))}${stat(
   [...activity(includes).values()].reduce((a, b) => a + b, 0),
   tr("Registros"),
 )}${stat(highlights.filter((x) => x.goal).length, tr("Metas cumplidas"))}${stat(moments.filter(finished).length, tr("Momentos realizados"))}</div>
 ${allYears ? "" : group(tr("Actividad · días activos por mes"), heatmap(activity(includes)))}
 ${group(tr("Hábitos"), habits)}${group(tr("Metas · progreso acumulado"), targets)}${group(tr("Hitos"), highlights.map((x) => row(esc(x.title), when(x.date))).join(""))}${group(tr("Momentos"), timeline)}
 <footer>Saisons · ${when(today)}</footer>`;
  document.body.append(report);
  window.print();
}
window.addEventListener("afterprint", () =>
  document.querySelector("#story")?.remove(),
);
