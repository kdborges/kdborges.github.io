// Añade aquí más unidades frecuentes.
const units = [
  tr("libros"),
  "€",
  "kg",
  "km",
  "min",
  tr("horas"),
  tr("páginas"),
  tr("días"),
];
function unitPicker(id) {
  return `<select name="${id}" aria-label="${tr("Unidad")}" onchange="custom(this)"><option value="">${tr("Sin unidad")}</option>${units.map((u) => `<option>${esc(u)}</option>`).join("")}<option value="other">${tr("Otra…")}</option></select><input hidden disabled name="${id}Extra" placeholder="${tr("Tu unidad")}" maxlength="35" required>`;
}
function custom(s) {
  const x = s.nextElementSibling;
  x.hidden = x.disabled = s.value !== "other";
}
// También sirve para hábitos archivados antes de introducir Finalizar.
function lastCheck(h) {
  return h.checks.reduce((last, k) => (k > last ? k : last), "");
}
function habitOnDate(h, k) {
  if (h.checks.includes(k)) return true;
  if (k < h.date || (h.archived && k > lastCheck(h))) return false;
  return !h.breaks?.some(([after, resumed]) => k > after && k < resumed);
}
function endLabel(h) {
  if (!h.archived) return "";
  const end = lastCheck(h);
  return tr("Finalizado") + (end ? " · " + prettyDay(end) : "");
}
function weeklyLabel(h) {
  if (!h.weekly) return "";
  const monday = offset(date(day), -((date(day).getDay() + 6) % 7));
  const count = h.checks.filter(
    (k) => k >= key(monday) && k < key(offset(monday, 7)),
  ).length;
  return `<small>${count} ${tr("de")} ${h.weekly} ${tr("días esta semana")}</small>`;
}
const panel = document.createElement("dialog");
document.body.append(panel);
function historyDays(i) {
  const h = data.habits[i],
    marked = new Set(h.checks);
  let month = date((h.archived && lastCheck(h)) || day);
  month.setDate(1);
  function draw() {
    const first = (month.getDay() + 6) % 7;
    let cells = "";
    for (let j = 0; offset(month, j).getMonth() === month.getMonth(); j++) {
      const k = key(offset(month, j));
      cells += `<button style="${j ? "" : "grid-column:" + (first + 1)}" aria-label="${k}" aria-pressed="${marked.has(k)}" class="${marked.has(k) ? "chosen" : ""}" ${k > today ? "disabled" : ""} data-day="${k}">${j + 1}</button>`;
    }
    panel.innerHTML = `<div class="row"><h2>${esc(h.title)}</h2><button class="circle" aria-label="${tr("Cerrar")}" onclick="panel.close()">×</button></div><p>${tr("Marca o desmarca los días que quieras.")}</p><div class="row stamp"><b>${format(month, { month: "long", year: "numeric" })}</b><button class="arrow">‹</button><button class="arrow" ${key(offset(month, 32)).slice(0, 7) > today.slice(0, 7) ? "disabled" : ""}>›</button></div><div class="grid">${Array.from(tr("LMXJVSD"), (c) => "<small>" + c + "</small>").join("")}${cells}</div><button class="save">${tr("Guardar")} · ${marked.size} ${tr("días")}</button>`;
    panel.querySelectorAll(".arrow").forEach(
      (b, j) =>
        (b.onclick = () => {
          month.setMonth(month.getMonth() + (j ? 1 : -1));
          draw();
        }),
    );
    panel.querySelectorAll("[data-day]").forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.day;
          marked.has(k) ? marked.delete(k) : marked.add(k);
          draw();
        }),
    );
    panel.querySelector(".save").onclick = () => {
      h.demo = false;
      h.checks = [...marked].sort();
      setStart(h);
      panel.close();
      save();
    };
  }
  draw();
  panel.showModal();
}
function setStart(h) {
  syncAmounts(h);
  h.base ??= h.date;
  h.date = h.checks.reduce((a, b) => (a < b ? a : b), h.base);
}
function progress(i, j) {
  const g = data.goals[i];
  if (g.simple && j === undefined) {
    g.log.push({ date: day, n: 1 });
    g.demo = false;
    save();
    return;
  }
  panel.innerHTML = `<form><div class="row"><h2>${esc(g.title)}</h2><button type="button" class="circle" onclick="panel.close()">×</button></div><label>${g.best ? tr("Marca") : tr("Añadir")} · ${esc(g.unit)}<input type="number" step="0.01" min="0.01" required name="n" value="1"></label><label>${tr("Nota opcional")}<input name="note" maxlength="140" placeholder="${tr("Ej. título del libro")}"></label><button class="save">${tr("Guardar")}</button></form>`;
  const x = g.log[j],
    editor = panel.querySelector("form");
  if (x) {
    editor.elements.n.closest("label").hidden = !!g.simple;
    editor.elements.n.value = x.n;
    editor.elements.note.value = x.note || "";
    editor
      .querySelector(".save")
      .insertAdjacentHTML(
        "beforebegin",
        `<label>${tr("Fecha")}<input type="date" name="date" required></label>`,
      );
    Object.assign(editor.elements.date, {
      value: x.date,
      min: g.date,
      max: today,
    });
    editor.insertAdjacentHTML(
      "beforeend",
      `<button type="button" class="item danger">${tr("Eliminar registro")}</button>`,
    );
    editor.querySelector(".danger").onclick = () => {
      if (confirm(tr("¿Eliminar este registro de progreso?"))) {
        g.log.splice(j, 1);
        g.demo = false;
        panel.close();
        save();
      }
    };
  }
  panel.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target.elements;
    g.demo = false;
    g.log[j ?? g.log.length] = {
      date: x ? f.date.value : day,
      n: +f.n.value,
      note: f.note.value.trim(),
    };
    panel.close();
    save();
  };
  panel.showModal();
}
function recap(include) {
  return section(
    tr("Tus hábitos"),
    data.habits
      .map((h, i) => {
        const n = h.checks.filter(include).length;
        if (!n && !include(h.date)) return "";
        return `<button class="item" onclick="historyDays(${i})"><span>${esc(h.title)}<small>${tr("Desde el")} ${format(date(h.date), { dateStyle: "medium" })}${h.archived ? " · " + endLabel(h) : ""}${h.createdAt ? " · " + tr("Creado el") + " " + format(new Date(h.createdAt), { dateStyle: "medium" }) : ""}</small><small>${streak(h, include)}</small></span><b>${n} ${n === 1 ? tr("día") : tr("días")}${totalAmount(h, include) ? "<small>" + totalAmount(h, include) + "</small>" : ""}</b></button>`;
      })
      .join(""),
  );
}
