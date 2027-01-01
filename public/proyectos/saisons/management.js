const lists = ["habits", "goals", "moments"];
const records = () => lists.flatMap((k) => data[k]);
const isDemo = (r) => r.demo === true;
// Las versiones antiguas no tenían etiquetas. Solo reconocer el conjunto original.
function upgrade() {
  data.habits.forEach(syncAmounts);
  data.moments.forEach(
    (m) => (m.status ??= m.date > today ? "pending" : "done"),
  );
  const [a, b, c] = data.moments;
  if (
    a &&
    !a.createdAt &&
    !("demo" in a) &&
    [es.cafe, en.cafe].includes(a.title) &&
    [es.interview, en.interview].includes(b?.title) &&
    [es.route, en.route].includes(c?.title)
  ) {
    const ago = (n) => key(offset(date(a.date), -n));
    const match = (r, title, n) =>
      r &&
      !r.createdAt &&
      [es[title], en[title]].includes(r.title) &&
      r.date === ago(n);
    ["study", "bike", "read"].forEach((name, i) => {
      const r = data.habits[i];
      if (
        match(r, name, 20) &&
        JSON.stringify(r.checks) ===
          JSON.stringify(
            [1, 3, 6, 8, 11, 14]
              .map((n) => ago(n + i))
              .concat(i ? [] : [a.date]),
          )
      )
        r.demo = true;
    });
    ["books", "trip"].forEach((name, i) => {
      const g = data.goals[i];
      if (
        match(g, name, i ? 60 : 40) &&
        g.log.length === 1 &&
        g.log[0].n === (i ? 620 : 4) &&
        g.log[0].date === ago(i ? 9 : 4)
      )
        g.demo = true;
    });
    ["cafe", "interview", "route"].forEach((name, i) => {
      if (match(data.moments[i], name, [0, 2, 7][i]))
        data.moments[i].demo = true;
    });
  }
  for (const r of records()) r.demo ??= false;
}
function refreshExamples() {
  const count = records().filter(isDemo).length;
  $("#demoHint").hidden = $("#examples").hidden = !count;
  $("#examples").textContent =
    tr("Borrar datos de prueba") + " (" + count + ")";
}
function showExamples() {
  if (records().some(isDemo)) $("#demoDialog").showModal();
}
function refreshSettings() {
  $("#archives").innerHTML =
    lists
      .map((k) =>
        data[k]
          .map((r, i) =>
            r.archived
              ? `<button class="item" onclick="unarchive('${k}',${i})"><span>${esc(r.title)}<small>${k === "habits" ? endLabel(r) : t(k)}</small></span>${k === "habits" ? tr("Reactivar") : tr("Recuperar")}</button>`
              : "",
          )
          .join(""),
      )
      .join("") || `<p>${tr("No hay registros archivados.")}</p>`;
  const last = localStorage.getItem("saisons_export");
  $("#lastCopy").textContent =
    tr("Última exportación") +
    " · " +
    (last
      ? new Date(last).toLocaleString(locale, {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : tr("Ninguna"));
}
function unarchive(k, i) {
  const r = data[k][i];
  if (k === "habits" && r.archived) {
    const end = lastCheck(r);
    if (!end) {
      r.date = today;
      r.base = today;
      r.breaks = [];
    } else if (end < today) (r.breaks ??= []).push([end, today]);
  }
  r.archived = false;
  save();
}
async function clearJournal(examples) {
  const dialog = $("#demoDialog");
  const remove = $("#removeExamples");
  if (examples) {
    if (!dialog.open || remove.disabled) return;
    remove.disabled = true;
  } else if (
    !confirm(
      tr(
        "¿Estás seguro de que quieres borrar todos los datos de Saisons en este navegador? Incluye los archivados y los ajustes. Esta acción no se puede deshacer. Exporta una copia antes si quieres conservarlos.",
      ),
    )
  )
    return;
  const next = Object.fromEntries(
    lists.map((k) => [k, examples ? data[k].filter((r) => !isDemo(r)) : []]),
  );
  try {
    await persist(next);
  } catch {
    alert(tr("No se pudo completar el borrado. Recarga la página."));
    return;
  } finally {
    remove.disabled = false;
  }
  if (examples) dialog.close();
  localStorage.removeItem(store);
  if (!examples) {
    localStorage.removeItem("saisons_memories");
    localStorage.removeItem("saisons_export");
    localStorage.removeItem("saisons_lang");
    history.replaceState(null, "", location.pathname);
    localStorage.removeItem("saisons_appearance");
    location.reload();
    return;
  }
  $("#undoTrackingUI").hidden = true;
  previousState = structuredClone(next);
  data = next;
  render();
}
let editing = null;
function manage(k, i) {
  const r = data[k][i];
  edit();
  editing = { k, i, r };
  const f = form.elements;
  form.querySelector("h2 span").textContent =
    tr("Editar") +
    " " +
    { habits: tr("hábito"), goals: tr("meta"), moments: tr("momento") }[k];
  f.kind.value = r.current ? "track" : k.slice(0, -1);
  f.kind.closest("label").hidden = true;
  f.title.value = r.title;
  f.date.value = r.base || r.date;
  fields();
  if (k === "moments") {
    f.mood.value = r.mood;
    f.status.value = r.status;
    f.note.value = r.note || "";
    momentFields();
  } else {
    const habit = k === "habits",
      u = habit ? f.hu : f.unit;
    u.value = r.unit && !units.includes(r.unit) ? "other" : r.unit || "";
    custom(u);
    if (u.value === "other") u.nextElementSibling.value = r.unit;
    if (habit) {
      f.weekly.value = r.weekly || 0;
      f.quantity.value = r.quantity || "";
      form.querySelector("details").open = !!r.quantity;
    } else {
      f.limit.value = r.limit ?? "";
      f.initial.value = r.initial ?? "";
      f.method.value = r.current
        ? "current"
        : r.simple
          ? "simple"
          : r.best
            ? "best"
            : "sum";
      f.deadline.value = r.deadline || "";
      goalFields();
    }
  }
  linkFields();
  $("#actions").innerHTML =
    (!r.current && !r.source && r.log?.length
      ? `<details><summary>${tr("Corregir progreso")} (${r.log.length})</summary>${r.log.map((x, j) => `<button type="button" class="item" onclick="modal.close();progress(${i},${j})"><span>${num(x.n)} ${esc(r.unit)} · ${esc(x.note || "")}<small>${format(date(x.date), { dateStyle: "medium" })}</small></span>${tr("Editar")}</button>`).join("")}</details>`
      : "") +
    `<button type="button" class="item" onclick="finishEdit(false)">${k === "habits" ? tr("Finalizar hábito") : tr("Archivar")}</button><button type="button" class="item danger" onclick="finishEdit(true)">${tr("Eliminar")}</button>`;
  modal.scrollTop = 0;
}
function finishEdit(remove) {
  const { k, i, r } = editing;
  if (remove) {
    if (
      !confirm(
        tr("¿Eliminar «") +
          r.title +
          tr("» y todos sus registros? Esta acción no se puede deshacer."),
      )
    )
      return;
    data[k].splice(i, 1);
    previousState = null;
  } else {
    if (k === "habits") {
      const end = lastCheck(r);
      const message =
        tr("¿Finalizar el hábito «") +
        r.title +
        tr("»?") +
        (end ? "\n" + tr("Último registro · ") + prettyDay(end) : "") +
        "\n\n" +
        tr(
          "Dejará de aparecer entre tus hábitos activos. Conservarás todos los registros anteriores.",
        );
      if (!confirm(message)) return;
    }
    r.archived = true;
    r.demo = false;
  }
  modal.close();
  save();
}
function updateRecord(o) {
  const r = editing.r;
  if (r.log?.some((x) => x.date < o.date))
    return alert(tr("El inicio debe ser anterior o igual al primer registro."));
  if (
    r.checks?.length &&
    (r.unit || "") !== (o.huExtra || o.hu || "") &&
    Object.values(r.amounts).some(Boolean)
  )
    return alert(
      tr(
        "Crea otro hábito para cambiar de unidad sin mezclar las cantidades anteriores.",
      ),
    );
  if (r.log?.length && o.method === "simple" && !r.simple)
    return alert(
      tr(
        "Para convertirla en una meta simple, elimina antes los registros de progreso.",
      ),
    );
  if (
    r.log?.length &&
    (r.unit || "") !== (o.huExtra || o.hu || o.unitExtra || o.unit || "") &&
    !confirm(
      tr(
        "La unidad cambiará en todo el historial sin convertir los valores. ¿Continuar?",
      ),
    )
  )
    return;
  Object.assign(r, { title: o.title.trim(), date: o.date, demo: false });
  if (r.checks) {
    Object.assign(r, {
      base: o.date,
      weekly: +o.weekly,
      quantity: +o.quantity,
      unit: o.huExtra || o.hu,
    });
    setStart(r);
  } else if (r.log)
    Object.assign(r, {
      simple: o.method === "simple",
      deadline: o.deadline,
      limit: +o.limit,
      unit: o.unitExtra || o.unit,
      best: o.method === "best",
    });
  else {
    r.status = o.status;
    r.note = o.note.trim();
    r.mood = o.mood;
    day = o.date;
  }
  attach(o, r);
  modal.close();
  save();
}
