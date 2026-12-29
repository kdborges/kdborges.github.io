function formatWorkoutToPlainText(record, includeRest = true) {
  const blocks = [];
  record.exercises.forEach(ex => {
    if (!ex.sets || ex.sets.length === 0) return;
    const formattedSets = ex.sets.map(s => {
      const base = cardioText(ex,s) || (ex.isTimed
        ? `${s.reps || 0}s`
        : `${s.reps !== '' ? s.reps : '0'}x${s.weight !== '' ? s.weight : '0'}`);
      if (includeRest && s.restSeconds) {
        return `${base} (desc: ${formatRestSeconds(s.restSeconds)})`;
      }
      return base;
    });
    blocks.push(`${ex.name}\n${formattedSets.join(', ')}`);
  });
  const header = `${formatDateShort(record.startTime)} - ${record.routineName} (${record.duration})`;
  return `${header}\n${blocks.join('\n')}`;
}

function validateBackup(data) {
  const id = v => typeof v === 'string' && /^[a-zA-Z0-9_-]+$/.test(v);
  const date = v => typeof v === 'string' && Number.isFinite(Date.parse(v));
  const number = v => v === '' || (['number', 'string'].includes(typeof v) && Number.isFinite(Number(v)));
  const time = v => v === null || Number.isFinite(v);
  const list = (items, valid) => Array.isArray(items) && items.every(valid) &&
    new Set(items.map(item => item.id)).size === items.length;
  const named = item => item && id(item.id) && typeof item.name === 'string';
  const exercise = ex => named(ex) && typeof ex.target === 'string' && typeof ex.isTimed === 'boolean';
  const routine = r => named(r) && list(r.exercises, exercise);
  const series = s => s && (s.unit===undefined || ['mi','km'].includes(s.unit)) && number(s.reps) && number(s.weight) &&
    time(s.restSeconds) && Number.isFinite(s.timestamp);
  const workout = w => w && id(w.id) && typeof w.routineName === 'string' && date(w.startTime) &&
    Array.isArray(w.exercises) && w.exercises.every(ex => ex && typeof ex.name === 'string' && typeof ex.target === 'string' &&
      typeof ex.isTimed === 'boolean' && Array.isArray(ex.sets) && ex.sets.every(series));
  const record = w => workout(w) && date(w.endTime) && typeof w.duration === 'string' && /^(?:< )?[0-9hm in]+$/.test(w.duration);
  const active = data?.activeWorkout;
  if (!['GymLog','Sommet'].includes(data?.app) || data.version !== 1 || !date(data.createdAt) ||
      !list(data.routines, routine) || !list(data.history, record) ||
      ![null, 'light', 'dark'].includes(data.theme) ||
      !(active === null || (workout(active) && id(active.routineId) && time(active.lastRestTimestamp) &&
        (active.lastRestExerciseName === null || typeof active.lastRestExerciseName === 'string') &&
        list(active.exercises, ex => exercise(ex) && time(ex.lastTimestamp))))) {
    throw new Error('Copia incompatible');
  }
}

async function exportBackup() {
  try {
    const data = {
      app: 'Sommet', version: 1, createdAt: new Date().toISOString(),
      routines: JSON.parse(localStorage.getItem(STORAGE_KEYS.ROUTINES) ?? JSON.stringify(DEFAULT_ROUTINES)),
      history: JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) ?? '[]'),
      activeWorkout: JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE_WORKOUT) ?? 'null'),
      theme: localStorage.getItem(STORAGE_KEYS.THEME)
    };
    validateBackup(data);
    const name = 'Sommet-' + data.createdAt.replace(/[:.]/g, '-') + '.json';
    const json = JSON.stringify(data, null, 2);
    const files = [new File([json], name, { type: 'application/json' })];
    if (navigator.share && navigator.canShare?.({ files })) {
      try {
        await navigator.share({ files });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    downloadFile(json, name, 'application/json');
  } catch {
    alert('No se pudo crear la copia. Conserva la aplicación y exporta también el historial en TXT.');
  }
}

async function importBackup(input) {
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  let data;
  try {
    data = JSON.parse(await file.text());
    validateBackup(data);
  } catch {
    alert('Archivo inválido o incompatible. Elige una copia JSON de Sommet o GymLog. Tus datos siguen intactos.');
    return;
  }
  const summary = new Date(data.createdAt).toLocaleString() + '\n' +
    data.routines.length + ' rutinas · ' + data.history.length + ' entrenamientos\n' +
    'Sesión en curso: ' + (data.activeWorkout ? 'sí' : 'no');
  if (!confirm(summary + '\n\nSe reemplazarán las rutinas, el historial, la sesión y el tema actuales. Guarda primero una copia si quieres conservarlos. ¿Restaurar?')) return;

  const changes = [
    [STORAGE_KEYS.ROUTINES, JSON.stringify(data.routines)],
    [STORAGE_KEYS.HISTORY, JSON.stringify(data.history)],
    [STORAGE_KEYS.ACTIVE_WORKOUT, data.activeWorkout && JSON.stringify(data.activeWorkout)],
    [STORAGE_KEYS.THEME, data.theme]
  ];
  const write = (key, value) => value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value);
  const undo = [];
  try {
    for (const [key, value] of changes) {
      const previous = localStorage.getItem(key);
      write(key, value);
      undo.push([key, previous]);
    }
  } catch {
    try {
      for (const [key, value] of undo.reverse()) write(key, value);
    } catch {
      alert('Restauración incompleta. Conserva el archivo y comprueba el espacio disponible.');
      return;
    }
    alert('No se pudo guardar la copia. Comprueba el espacio disponible. Se conservaron los datos anteriores.');
    return;
  }
  alert('Copia restaurada. Sommet se volverá a abrir.');
  location.reload();
}

function renderHistoryTab(container) {
  container.innerHTML = `
    <div class="space-y-4">
      <section class="rounded-3xl bg-iosCardLight dark:bg-iosCardDark p-4 shadow-sm">
        <h3 class="font-bold">Copia de seguridad</h3>
        <p class="mt-1 mb-3 text-xs text-gray-500 dark:text-gray-400">Incluye rutinas, historial, sesión en curso y tema. En iPhone, elige «Guardar en Archivos» para conservar el JSON.</p>
        <div class="grid grid-cols-2 gap-2 text-sm font-semibold">
          <button onclick="exportBackup()" class="rounded-xl py-3 primary">Guardar copia</button>
          <button onclick="document.getElementById('backup-file').click()" class="rounded-xl py-3 text-iosBlue border border-iosBlue">Restaurar copia</button>
          <input hidden type="file" id="backup-file" accept=".json,application/json" onchange="importBackup(this)">
        </div>
      </section>
      ${state.history.length > 0 ? `
        <button onclick="openExportAllModal()"
          class="w-full py-3.5 px-4 rounded-2xl bg-iosCardLight dark:bg-iosCardDark text-iosBlue font-semibold text-sm shadow-sm border border-gray-100 dark:border-gray-800/80 active:scale-[0.98] transition flex items-center justify-center gap-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          Exportar historial completo
        </button>
      ` : ''}

      ${state.history.length === 0 ? `
        <div class="bg-iosCardLight dark:bg-iosCardDark rounded-3xl p-8 text-center shadow-sm border border-gray-100 dark:border-gray-800/80 mt-2">
          <div class="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gray-100 dark:bg-iosCardDarkElevated flex items-center justify-center text-gray-400">
            <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 class="font-bold text-base mb-1">Aún no hay entrenamientos</h3>
          <p class="text-xs text-gray-500 dark:text-gray-400">Cuando finalices una sesión aparecerá guardada aquí.</p>
        </div>
      ` : `
        <div class="space-y-3">
          ${state.history.map(item => {
            const totalSets = item.exercises.reduce((acc, ex) => acc + (ex.sets ? ex.sets.length : 0), 0);
            return `
              <button onclick="openHistoryDetailModal('${item.id}')"
                class="w-full text-left card active:scale-[0.98] transition flex items-center justify-between">
                <div>
                  <div class="font-bold text-base">${escapeHtml(item.routineName)}</div>
                  <div class="text-xs text-gray-500 dark:text-gray-400 mt-0.5 capitalize">
                    ${formatDate(item.startTime)} · ${formatTime(item.startTime)}
                  </div>
                  <div class="flex items-center gap-2 mt-2">
                    <span class="px-2 py-0.5 rounded-md bg-iosBlue/10 text-iosBlue text-[11px] font-semibold">
                      ${item.duration}
                    </span>
                    <span class="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-iosCardDarkElevated text-gray-600 dark:text-gray-300 text-[11px] font-medium">
                      ${totalSets} series
                    </span>
                  </div>
                </div>
                <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;
}

function openHistoryDetailModal(recordId) {
  const record = state.history.find(h => h.id === recordId);
  if (!record) return;

  openModal(`
    <div class="bg-iosCardLight dark:bg-iosCardDark w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[88vh] flex flex-col animate-slide-up">
      <div class="w-10 h-1 bg-gray-300 dark:bg-gray-700 rounded-full mx-auto mb-3 sm:hidden"></div>
      <div class="flex items-start justify-between mb-3">
        <div>
          <h3 class="text-lg font-bold">${escapeHtml(record.routineName)}</h3>
          <p class="text-xs text-gray-500 dark:text-gray-400 capitalize">
            ${formatDate(record.startTime)} · ${formatTime(record.startTime)} - ${formatTime(record.endTime)} (${record.duration})
          </p>
        </div>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full bg-gray-100 dark:bg-iosCardDarkElevated flex items-center justify-center text-gray-500">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="overflow-y-auto flex-1 space-y-3 pr-1 my-2">
        ${record.exercises.map(ex => `
          <div class="p-3 rounded-xl bg-gray-50 dark:bg-iosCardDarkElevated">
            <div class="font-semibold text-sm mb-1.5">${escapeHtml(ex.name)}</div>
            ${!ex.sets || ex.sets.length === 0 ? `
              <p class="text-xs text-gray-400">Sin series</p>
            ` : `
              <div class="flex flex-wrap gap-1.5">
                ${ex.sets.map(s => `
                  <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-iosCardDark border border-gray-200 dark:border-gray-700 text-xs font-semibold">
                    ${cardioText(ex,s) || (ex.isTimed ? `${s.reps || 0}s` : `${s.reps || 0}×${s.weight || 0} kg`)}
                    ${s.restSeconds ? `<span class="text-[10px] font-medium text-iosOrange">(${formatRestSeconds(s.restSeconds)})</span>` : ''}
                  </span>
                `).join('')}
              </div>
            `}
          </div>
        `).join('')}
      </div>

      <div class="pt-3 mt-2 border-t border-gray-100 dark:border-gray-800 space-y-2">
        <button onclick="openExportDayModal('${record.id}')"
          class="w-full py-3 rounded-2xl primary font-semibold text-sm active:scale-[0.98] transition">
          Exportar este día
        </button>
        <button onclick="confirmDeleteHistory('${record.id}')"
          class="w-full py-2.5 rounded-xl text-iosRed font-semibold text-xs active:opacity-60">
          Eliminar registro
        </button>
      </div>
    </div>
  `, true);
}

function openExportDayModal(recordId) {
  const record = state.history.find(h => h.id === recordId);
  if (!record) return;
  exportState = {
    title: 'Exportar día',
    filename: `entrenamiento-${formatDateShort(record.startTime).replace(/\//g, '-')}.txt`,
    records: [record],
    includeRest: true
  };
  renderExportModal();
}

function openExportAllModal() {
  exportState = {
    title: 'Historial completo',
    filename: 'sommet-historial-completo.txt',
    records: state.history,
    includeRest: true
  };
  renderExportModal();
}

function toggleExportRest(checked) {
  exportState.includeRest = checked;
  const textarea = document.getElementById('export-textarea');
  if (textarea) {
    textarea.value = exportState.records.map(r => formatWorkoutToPlainText(r, exportState.includeRest)).join('\n\n');
  }
}

function renderExportModal() {
  const text = exportState.records.map(r => formatWorkoutToPlainText(r, exportState.includeRest)).join('\n\n');
  openModal(`
    <div class="bg-iosCardLight dark:bg-iosCardDark w-full max-w-md rounded-3xl p-5 shadow-2xl animate-fade-in">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-lg font-bold">${escapeHtml(exportState.title)}</h3>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full bg-gray-100 dark:bg-iosCardDarkElevated flex items-center justify-center text-gray-500">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <label class="flex items-center justify-between p-3 mb-3 rounded-2xl bg-gray-50 dark:bg-iosCardDarkElevated cursor-pointer select-none">
        <span class="text-sm font-medium">Incluir tiempos de descanso</span>
        <input type="checkbox" ${exportState.includeRest ? 'checked' : ''}
          onchange="toggleExportRest(this.checked)"
          class="w-5 h-5 accent-iosBlue rounded">
      </label>

      <textarea id="export-textarea" readonly
        class="w-full h-56 p-3 rounded-2xl bg-gray-50 dark:bg-iosCardDarkElevated text-xs font-mono leading-relaxed border border-gray-200 dark:border-gray-700 outline-none resize-none">${escapeHtml(text)}</textarea>
      <div class="grid grid-cols-2 gap-2.5 mt-4">
        <button onclick="handleCopyExport()"
          class="py-3 rounded-2xl primary font-semibold text-sm active:scale-[0.98] transition">
          Copiar texto
        </button>
        <button onclick="handleDownloadExport()"
          class="py-3 rounded-2xl bg-gray-100 dark:bg-iosCardDarkElevated text-gray-800 dark:text-gray-200 font-semibold text-sm active:scale-[0.98] transition">
          Descargar .txt
        </button>
      </div>
    </div>
  `);
}

function handleCopyExport() {
  const textarea = document.getElementById('export-textarea');
  if (!textarea) return;
  const ok = copyTextToClipboard(textarea.value);
  showToast(ok ? 'Copiado al portapapeles' : 'No se pudo copiar', ok ? 'success' : 'error');
}

function handleDownloadExport() {
  const textarea = document.getElementById('export-textarea');
  if (!textarea) return;
  downloadFile(textarea.value, exportState.filename);
}

function downloadFile(content, filename, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function confirmDeleteHistory(recordId) {
  openConfirmModal(
    'Eliminar registro',
    'Esta sesión se eliminará permanentemente de tu historial.',
    'Eliminar',
    () => {
      state.history = state.history.filter(h => h.id !== recordId);
      saveHistory();
      closeModal();
      renderCurrentTab();
      showToast('Registro eliminado', 'info');
    }
  );
}

// =========================================================================
// SISTEMA DE MODALES
// =========================================================================
