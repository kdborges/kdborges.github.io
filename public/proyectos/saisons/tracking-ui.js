let filterIndex = 0,
  previousState,
  undoTimer,
  trackingDialog,
  range = 30;
function remember() {
  const old = previousState;
  previousState = structuredClone(data);
  if (!old) {
    $("#undoTrackingUI").hidden = true;
    return;
  }
  const box = $("#undoTrackingUI");
  box.innerHTML = tr("Guardado") + "<button>" + tr("Deshacer") + "</button>";
  clearTimeout(undoTimer);
  box.hidden = false;
  box.querySelector("button").onclick = () => {
    box.hidden = true;
    trackingDialog.close();
    data = old;
    previousState = null;
    save();
  };
  const idx = data.goals.findIndex(
    (g, i) =>
      !g.current &&
      !g.simple &&
      old.goals[i]?.title === g.title &&
      sum(old.goals[i], today) < old.goals[i].limit &&
      sum(g, today) >= g.limit,
  );
  if (idx >= 0) {
    box.firstChild.textContent = tr("✓ Completada");
    box.insertAdjacentHTML(
      "beforeend",
      `<button onclick="extendGoal(${idx})">${tr("Ampliar")}</button>`,
    );
  }
  undoTimer = setTimeout(() => (box.hidden = true), 8500);
}
function initTrackingUI() {
  document.body.insertAdjacentHTML(
    "beforeend",
    '<dialog id="trackingDialog"></dialog><div id="undoTrackingUI" hidden>Guardado<button>Deshacer</button></div>',
  );
  trackingDialog = $("#trackingDialog");
  form
    .querySelector("#actions")
    .insertAdjacentHTML("beforebegin", '<div id="linkTrackingUI"></div>');
  form.addEventListener("change", (e) => {
    if (["hu", "unit"].includes(e.target.name)) linkFields();
  });
  const toggle = $("#memoToggle");
  const label = () =>
    (toggle.textContent =
      tr("Recuerdos en Inicio · ") +
      (localStorage.saisons_memories === "off" ? "No" : tr("Sí")));
  toggle.onclick = () => {
    localStorage.saisons_memories =
      localStorage.saisons_memories === "off" ? "on" : "off";
    label();
    render();
  };
  label();
}
function memories() {
  if (day !== today) return "";
  const rows =
    localStorage.saisons_memories === "off"
      ? []
      : [
          ...milestones().filter((x) => x.goal),
          ...data.moments.filter(
            (m) =>
              finished(m) &&
              !m.archived &&
              ["none", "happy", "hope"].includes(m.mood),
          ),
        ].filter((x) => x.date < today && x.date.slice(4) === today.slice(4));
  const plans = data.moments
    .filter(
      (m) =>
        !m.archived &&
        m.status === "pending" &&
        m.date > today &&
        m.date <= back(-30),
    )
    .sort(byDate);
  const line = (a, s, id) =>
    a.length
      ? `<button class="item" id="${id}"><span>${esc(a[0].title)}<small>${s} ${a.length > 1 ? " · " + (a.length - 1) + tr(" más") : ""}</small></span>›</button>`
      : "";
  const n =
    plans.length && Math.round((date(plans[0].date) - date(today)) / 86400000);
  const html =
    line(
      plans,
      (n === 1 ? tr("Mañana") : tr("En ") + n + tr(" días")) +
        " · " +
        (n ? prettyDay(plans[0].date) : ""),
      "futureTrackingUI",
    ) +
    line(
      rows,
      rows.length ? tr("Tal día como hoy · ") + rows[0].date.slice(0, 4) : "",
      "pastTrackingUI",
    );
  queueMicrotask(() => {
    for (const [id, a] of [
      ["#futureTrackingUI", plans],
      ["#pastTrackingUI", rows],
    ])
      if ($(id))
        $(id).onclick = () =>
          showTrackingUI(
            tr("Fechas"),
            links(a).replaceAll("openDay(", "trackingDialog.close();openDay("),
          );
  });
  return html ? '<div class="card soon">' + html + "</div>" : "";
}
const byDate = (a, b) => a.date.localeCompare(b.date);
function hit(g) {
  return g.limit == null
    ? null
    : [...g.log]
        .sort(byDate)
        .find((x) => (g.initial > g.limit ? x.n <= g.limit : x.n >= g.limit));
}
function valueAt(g, d) {
  return (
    g.log
      .filter((x) => x.date <= d)
      .sort(byDate)
      .at(-1)?.n ?? g.initial
  );
}
function reached(g, n) {
  return g.limit != null && (g.initial > g.limit ? n <= g.limit : n >= g.limit);
}
function pct(g, n) {
  const start =
    g.unit === "€" && g.limit > g.initial && g.limit > 0 ? 0 : g.initial;
  return reached(g, n)
    ? 100
    : Math.max(
        0,
        Math.min(99, Math.round((100 * (n - start)) / (g.limit - start))),
      );
}
function statusText(g, n) {
  return reached(g, n)
    ? `<b class="good">${tr("✓ Alcanzado")}</b>`
    : pct(g, n) + " %";
}
function summaryValue(g, d) {
  let n = valueAt(g, d);
  return (
    num(n) +
    " " +
    esc(g.unit) +
    (g.limit == null
      ? tr(" · Sin objetivo")
      : " → " + num(g.limit) + " " + esc(g.unit) + " · " + statusText(g, n))
  );
}
function segments(options, selected, action, index) {
  return (
    '<div class="segs">' +
    options
      .map(
        ([id, label]) =>
          `<button class="${selected === id ? "chosen" : ""}" onclick="${action}(${index === undefined ? "" : index + ","}${id})">${label}</button>`,
      )
      .join("") +
    "</div>"
  );
}
function chooseFilter(i) {
  filterIndex = i;
  render();
}
function goalCards() {
  const filter = tab === 1 ? filterIndex : 0;
  const rows = data.goals
    .map((g, i) => {
      const done = g.current ? false : sum(g, today) >= g.limit;
      if (
        tab === 0
          ? g.archived || done || g.date > day
          : (g.archived ? 2 : g.current ? 3 : done ? 1 : 0) !== filter
      )
        return "";
      const d = tab === 1 ? today : day,
        n = g.current ? valueAt(g, d) : sum(g, d);
      const bar =
        g.simple || g.limit == null
          ? ""
          : `<progress max="100" value="${g.current ? pct(g, n) : (100 * n) / g.limit}"></progress>`;
      const open = g.current
        ? "detail(" + i + ")"
        : "manage('goals'," + i + ")";
      return `<div class="item"><button class="goalName" onclick="${open}">${esc(g.title)}<small>${g.current ? summaryValue(g, d) : goalSummary(g, n)}</small>${bar}</button>${g.archived ? `<button class="link" onclick="unarchive('goals',${i})">Recuperar</button>` : done ? (g.simple ? "✓" : `<button class="link" onclick="extendGoal(${i})">${tr("Ampliar")}</button>`) : day > today || day < g.date || g.source ? "" : `<button class="circle primary" onclick="${g.current ? (g.unit === "€" ? "detail" : "measure") : "progress"}(${i})">${g.simple ? "✓" : "+"}</button>`}<button class="more" onclick="manage('goals',${i})">•••</button></div>`;
    })
    .join("");
  return (
    (tab === 1
      ? segments(
          [
            [0, tr("Activas")],
            [3, tr("Seguimientos")],
            [1, tr("Completadas")],
          ],
          filter,
          "chooseFilter",
        )
      : "") +
    (rows || tab === 1
      ? section(filter === 3 ? tr("Seguimientos") : tr("Metas"), rows)
      : "")
  );
}
function showTrackingUI(title, body) {
  trackingDialog.innerHTML =
    `<div class="row"><h2>${esc(title)}</h2><button class="circle" onclick="trackingDialog.close()">×</button></div>` +
    body;
  if (!trackingDialog.open) trackingDialog.showModal();
  trackingDialog.scrollTop = 0;
}
function chart(rows) {
  if (!rows.length) return "<p>" + tr("Sin registros en este periodo") + "</p>";
  const min = rows.reduce((v, x) => Math.min(v, x.n), Infinity),
    max = rows.reduce((v, x) => Math.max(v, x.n), -Infinity),
    span = max - min || 1;
  const first = date(rows[0].date),
    len = date(rows.at(-1).date) - first;
  const dots = rows.map((x) => [
    len ? 12 + (247 * (date(x.date) - first)) / len : 130,
    128 - (94 * (x.n - min)) / span,
  ]);
  const line = "M" + dots.join(" L");
  const grid = [0, 0.5, 1]
    .map(
      (f) =>
        `<path d="M12 ${128 - 94 * f}H260" stroke="currentColor" opacity=".2" stroke-dasharray="3 4"/><text x="317" text-anchor="end" y="${132 - 94 * f}">${num(+(min + span * f).toFixed(2))}</text>`,
    )
    .join("");
  const labels = [...new Set([0, Math.floor(rows.length / 2), rows.length - 1])]
    .map(
      (i) =>
        `<text x="${dots[i][0]}" y="154" text-anchor="${i ? "middle" : "start"}">${format(date(rows[i].date), { day: "numeric", month: "short" })}</text>`,
    )
    .join("");
  return `<svg viewBox="0 0 320 166" aria-label="Evolución"><defs><linearGradient id="tint" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".28"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${line}V135H12Z" fill="url(#tint)"/><path d="${line}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>${dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${dots.length < 15 ? 3.5 : 1}" fill="currentColor"/>`).join("")}${labels}<g id="mark"></g></svg>`;
}
function detail(i, r = range) {
  range = r;
  const g = data.goals[i],
    n = valueAt(g, today),
    unit = esc(g.unit),
    delta = n - g.initial;
  const rows = [...g.log].sort(byDate),
    visible = rows.filter(
      (x) =>
        x.date >=
        (r === 0 ? "" : r === 365 ? today.slice(0, 4) + "-01-01" : back(r - 1)),
    );
  const target =
    g.limit == null
      ? ""
      : `<div class="row">${tr("Objetivo")} · ${num(g.limit)} ${unit}<b>${statusText(g, n)}</b></div><progress max="100" value="${pct(g, n)}"></progress><small>${tr("Inicio")} · ${num(g.initial)} ${unit}　${reached(g, n) ? (n === g.limit ? tr("Objetivo alcanzado") : num(Math.abs(n - g.limit)) + " " + unit + (n > g.limit ? tr(" por encima") : tr(" por debajo"))) : tr("Faltan ") + num(Math.abs(g.limit - n)) + " " + unit}</small>`;
  const list = rows
    .reverse()
    .map(
      (x, j) =>
        `<button class="item" onclick="measure(${i},'${x.date}')"><span>${prettyDay(x.date)}<small>${esc(x.note || "")}</small></span><b>${num(x.n)} ${unit} ›</b></button>`,
    );
  showTrackingUI(
    g.title,
    `<div class="card"><small>${tr("Último valor")} · ${prettyDay(rows[0]?.date || g.date)}</small><div class="row"><strong>${num(n)} ${unit}</strong><span>${delta > 0 ? "+" : ""}${num(delta)} ${unit}<small>${tr("Desde el inicio")}</small></span></div>${segments(
      [
        [7, tr("7 días")],
        [30, tr("30 días")],
        [365, tr("Año")],
        [0, tr("Todo")],
      ],
      r,
      "detail",
      i,
    )}<small id="readout">${tr("Toca o desliza sobre la curva")}</small>${chart(visible)}${target}</div><button class="save primary" onclick="measure(${i},today)">＋ ${tr("Registrar valor")}</button><div class="row"><h2>${tr("Registros")}</h2><button class="link" onclick="trackingDialog.close();manage('goals',${i})">${tr("Editar seguimiento")}</button></div>${list.slice(0, 5).join("")}${list.length > 5 ? "<details><summary>" + tr("Ver todos") + " (" + list.length + ")</summary>" + list.slice(5).join("") + "</details>" : ""}`,
  );
  if (g.unit === "€") moneyActions(i);
  const svg = trackingDialog.querySelector("svg");
  if (svg)
    svg.onpointerdown = svg.onpointermove = (e) => {
      const x =
        ((e.clientX - svg.getBoundingClientRect().left) * 320) /
        svg.clientWidth;
      const pts = [...svg.querySelectorAll("svg > circle")];
      const pt = pts.reduce((a, b) =>
        Math.abs(+a.getAttribute("cx") - x) <
        Math.abs(+b.getAttribute("cx") - x)
          ? a
          : b,
      );
      const v = visible[pts.indexOf(pt)];
      $("#readout").textContent =
        prettyDay(v.date) + " · " + num(v.n) + " " + g.unit;
      $("#mark").innerHTML =
        `<circle cx="${pt.getAttribute("cx")}" cy="${pt.getAttribute("cy")}" r="6" fill="currentColor" stroke="var(--surface)" stroke-width="2"/>`;
    };
}
function measure(i, k = day) {
  const g = data.goals[i];
  showTrackingUI(
    g.title,
    `<form><label>${tr("Fecha")}<input type="date" name="when" required max="${today}" value="${k}"></label><label>${tr("Valor actual")} · ${esc(g.unit)}<input name="amount" type="number" step="any" inputmode="decimal" required></label><label>${tr("Nota opcional")}<input name="note" maxlength="140"></label><button class="primary save">${tr("Guardar")}</button><button type="button" class="link" id="removeMeasure">${tr("Eliminar registro")}</button></form>`,
  );
  const editor = trackingDialog.querySelector("form"),
    f = editor.elements;
  function loadDay() {
    const x = g.log.find((x) => x.date === f.when.value);
    f.amount.value = x?.n ?? "";
    f.note.value = x?.note || "";
    $("#removeMeasure").hidden = !x;
  }
  f.when.onchange = loadDay;
  loadDay();
  function change(del) {
    g.demo = false;
    const d = f.when.value;
    g.log = g.log.filter((x) => x.date !== d);
    if (!del) {
      g.log.push({ date: d, n: +f.amount.value, note: f.note.value.trim() });
      if (d < g.date) g.date = d;
    }
    g.log.sort(byDate);
    trackingDialog.close();
    save();
  }
  editor.onsubmit = (e) => {
    e.preventDefault();
    change(false);
  };
  $("#removeMeasure").onclick = () => change(true);
}
function trackingRecap(include) {
  const rows = data.goals
    .map((g, i) => {
      if (!g.current && isHours(g.unit)) {
        const logs = g.log.filter((x) => include(x.date));
        if (!logs.length) return "";
        const hours = sum({ ...g, log: logs }, today);
        return (
          '<div class="item"><span>' +
          esc(g.title) +
          "<small>" +
          durationText(hours) +
          "</small></span></div>"
        );
      }
      if (!g.current) return "";
      const last = g.log
        .filter((x) => include(x.date))
        .sort(byDate)
        .at(-1);
      return last
        ? `<button class="item" onclick="detail(${i})"><span>${esc(g.title)}<small>${summaryValue(g, last.date)}</small></span>›</button>`
        : "";
    })
    .join("");
  return rows ? section(tr("Evolución"), rows) : "";
}
function extraFields() {
  const f = form.elements,
    c = f.kind.value === "track";
  $("#baseInput").hidden = !c;
  f.initial.required = c;
  f.initial.disabled = !c;
  f.limit.required = !c;
  f.limit.min = c ? "" : "0.01";
  f.limit.previousElementSibling.textContent = c
    ? tr("Objetivo · opcional")
    : tr("Objetivo");
  if (c) {
    $("#example").textContent = tr(
      "Registra el valor de cada día. Deja el objetivo vacío para ver solo la evolución.",
    );
  }
  linkFields();
}
function ratio(a, b) {
  return a === b
    ? 1
    : a === "min" && isHours(b)
      ? 1 / 60
      : isHours(a) && b === "min"
        ? 60
        : 0;
}
function syncLinks() {
  for (const g of data.goals) {
    if (!g.source) continue;
    const h = data.habits.find((h) => h.uid === g.source);
    if (!h || !ratio(h.unit, g.unit)) {
      delete g.source;
      g.log.forEach((x) => delete x.auto);
      continue;
    }
    g.log = g.log
      .filter((x) => !x.auto)
      .concat(
        h.checks
          .filter((k) => k >= g.since && h.amounts[k] > 0)
          .map((k) => ({
            date: k,
            n: h.amounts[k] * ratio(h.unit, g.unit),
            auto: true,
          })),
      );
  }
}
function linkFields() {
  const f = form.elements,
    box = $("#linkTrackingUI"),
    habit = f.kind.value === "habit",
    r = editing?.r;
  box.innerHTML = "";
  if (!habit && (f.kind.value !== "goal" || f.method.value !== "sum")) return;
  const unit = habit ? f.hu.value : f.unit.value;
  if (!unit || unit === "other") return;
  const pool = habit ? data.goals : data.habits;
  const opts = pool
    .map((x, i) => {
      const g = habit ? x : r,
        h = habit ? r : x;
      if (
        (x.archived && !(g?.source && g.source === h?.uid)) ||
        (!habit &&
          data.goals.some((y) => y !== r && y.source && y.source === x.uid)) ||
        (habit
          ? g.best || g.simple || g.current || (g.source && g.source !== h?.uid)
          : !x.quantity) ||
        !ratio(habit ? unit : x.unit, habit ? x.unit : unit)
      )
        return "";
      return `<option value="${i}" ${g?.source && g.source === h?.uid ? "selected" : ""}>${esc(x.title)}</option>`;
    })
    .join("");
  if (!opts) return;
  box.innerHTML = `<label>${tr(habit ? "Vincular meta · opcional" : "Vincular hábito · opcional")}<select name="bindTo"><option value="">${tr("Sin vínculo")}</option>${opts}</select></label><label id="pastLink"><select name="past"><option value="yes">${tr("Incluir registros anteriores")}</option><option value="no">${tr("Solo desde hoy")}</option></select></label>`;
  const update = () => {
    $("#pastLink").hidden = f.bindTo.value === "";
  };
  f.bindTo.onchange = update;
  update();
  if (f.bindTo.value) {
    f.past.add(
      new Option(tr("Mantener periodo actual"), "keep", true, true),
      0,
    );
    f.bindTo.onchange = () => {
      update();
      if (f.past.options[0].value === "keep") f.past.remove(0);
    };
  }
}
function checkTrackingUI(o) {
  if (
    editing?.r.source &&
    (o.method !== "sum" ||
      !o.bindTo ||
      data.habits[o.bindTo]?.uid !== editing.r.source) &&
    !confirm(
      tr(
        "Se retirará el progreso vinculado. El historial del hábito se conserva.",
      ),
    )
  )
    return false;
  if (
    o.kind === "habit" &&
    editing?.r.uid &&
    data.goals.some(
      (g) => g.source === editing.r.uid && g !== data.goals[o.bindTo],
    ) &&
    !confirm(
      tr(
        "Se retirará el progreso vinculado. El historial del hábito se conserva.",
      ),
    )
  )
    return false;
  if (o.bindTo && o.kind === "habit" && !(+o.quantity > 0)) {
    alert(tr("Indica una cantidad para vincular el hábito"));
    return false;
  }
  if (o.method === "current" && o.limit !== "" && +o.limit === +o.initial) {
    alert(tr("El objetivo debe ser distinto del inicio"));
    return false;
  }
  if (
    editing?.r.log?.length &&
    !!editing.r.current !== (o.method === "current")
  ) {
    alert(tr("Crea otra meta para cambiar de tipo de seguimiento"));
    return false;
  }
  return true;
}
function attach(o, r) {
  if (o.kind === "moment") return;
  const habit = o.kind === "habit";
  if (!habit) {
    r.current = o.method === "current";
    if (r.current) {
      r.initial = +o.initial;
      r.limit = o.limit === "" ? null : +o.limit;
    }
  }
  if (habit) r.uid ??= crypto.randomUUID?.() || String(Math.random());
  if (o.bindTo === undefined) {
    if (r.source) {
      delete r.source;
      r.log = r.log.filter((x) => !x.auto);
    }
    return;
  }
  const selected = o.bindTo
    ? (habit ? data.goals : data.habits)[o.bindTo]
    : null;
  for (const g of data.goals)
    if (g.source && (habit ? g.source === r.uid : g === r)) {
      if (
        (habit ? selected === g : selected?.uid === g.source) &&
        o.past === "keep"
      )
        return;
      g.log = g.log.filter((x) => !x.auto);
      delete g.source;
    }
  if (!o.bindTo) return;
  const h = habit ? r : data.habits[o.bindTo],
    g = habit ? data.goals[o.bindTo] : r;
  h.uid ??= crypto.randomUUID?.() || String(Math.random());
  h.demo = false;
  g.demo = false;
  g.source = h.uid;
  g.since = o.past === "yes" ? "0001-01-01" : today;
  if (o.past === "yes" && h.date < g.date) g.date = h.date;
}
function moneyActions(i) {
  const g = data.goals[i];
  trackingDialog.querySelector(".save").outerHTML =
    `<div class="row"><button class="cash" onclick="moveCash(${i},-1)">− ${tr("Retirar")}</button><button class="cash primary" onclick="moveCash(${i},1)">＋ ${tr("Añadir")}</button></div><button class="link adjust" onclick="moveCash(${i},0)">${tr("Corregir saldo")}</button>`;
  trackingDialog.querySelectorAll("button.item").forEach((el, j) => {
    const x = [...g.log].sort(byDate).reverse()[j];
    el.onclick = () => moveCash(i, 0, x);
    if (x.delta)
      el.querySelector("small").textContent =
        (x.delta > 0 ? "+" : "") +
        num(x.delta) +
        " € · " +
        (x.note || tr("Movimiento"));
  });
}
function recompute(g) {
  let balance = g.initial;
  g.log.sort(byDate);
  for (const x of g.log) {
    if (x.delta != null) x.n = Math.round((balance + x.delta) * 100) / 100;
    balance = x.n;
  }
}
function moveCash(i, sign, x) {
  const g = data.goals[i],
    title =
      sign === 1
        ? tr("Añadir dinero")
        : sign === -1
          ? tr("Retirar dinero")
          : tr("Corregir saldo");
  showTrackingUI(
    title,
    `<form><div class="card"><small>${tr("Saldo actual")}</small><strong>${num(valueAt(g, today))} €</strong></div><label>${sign ? tr("Importe") : tr("Saldo")} (€)<input type="number" inputmode="decimal" step=".01" min="${sign ? 0.01 : 0}" name="amount" required></label><label>${tr("Nota opcional")}<input name="note" maxlength="140"></label><label>${tr("Fecha")}<input type="date" name="when" required max="${today}"></label><p id="afterCash"></p><button class="save primary">${sign === 1 ? tr("Añadir") : sign === -1 ? tr("Retirar") : "Guardar"}</button><button class="link adjust" type="button" onclick="detail(${i})">${tr("Cancelar")}</button></form>`,
  );
  const editor = trackingDialog.querySelector("form"),
    f = editor.elements;
  f.when.value = x?.date || today;
  f.amount.value = x?.n ?? "";
  f.note.value = x?.note || "";
  function preview() {
    const next = structuredClone(g),
      record = {
        date: f.when.value,
        n: +f.amount.value,
        note: f.note.value.trim(),
      };
    if (sign) record.delta = sign * record.n;
    if (x) next.log[g.log.indexOf(x)] = record;
    else next.log.push(record);
    recompute(next);
    const bad = next.log.some((r) => r.n < 0);
    $("#afterCash").textContent = bad
      ? tr("Saldo insuficiente")
      : tr("Saldo resultante · ") + num(valueAt(next, today)) + " €";
    editor.querySelector(".save").disabled = bad;
    return bad ? null : next;
  }
  editor.oninput = preview;
  preview();
  editor.onsubmit = (e) => {
    e.preventDefault();
    const next = preview();
    if (!next) return;
    g.demo = false;
    g.log = next.log;
    if (f.when.value < g.date) g.date = f.when.value;
    trackingDialog.close();
    save();
  };
}
function extendGoal(i) {
  const g = data.goals[i],
    n = sum(g, today);
  const entry = [...g.log].sort(byDate).find((x) => sum(g, x.date) >= g.limit);
  $("#undoTrackingUI").hidden = true;
  showTrackingUI(
    tr("Ampliar meta"),
    `<form><div class="card">${esc(g.title)}<h2 class="good">✓ ${num(g.limit)} ${esc(g.unit)} · ${prettyDay(entry.date)}</h2></div><label>${tr("Nuevo objetivo total")}<input type="number" step="any" name="target" required></label><div id="nextGoal"></div><p>${tr("El logro anterior seguirá en Mi año.")}</p><button class="save primary">${tr("Ampliar")}</button><button class="link adjust" type="button" onclick="trackingDialog.close()">${tr("Mantener completada")}</button></form>`,
  );
  const editor = trackingDialog.querySelector("form"),
    input = editor.elements.target;
  input.oninput = () => {
    const valid = +input.value > n;
    input.setCustomValidity(
      valid ? "" : tr("El nuevo objetivo debe superar el valor actual"),
    );
    $("#nextGoal").textContent = valid
      ? num(n) +
        " de " +
        num(+input.value) +
        " " +
        g.unit +
        " · " +
        Math.round((100 * n) / input.value) +
        " %"
      : "";
  };
  editor.onsubmit = (e) => {
    e.preventDefault();
    if (+input.value <= n) return;
    (g.history ??= []).push({ date: entry.date, limit: g.limit });
    g.demo = false;
    g.limit = +input.value;
    filterIndex = 0;
    trackingDialog.close();
    save();
  };
}
