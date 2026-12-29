function renderRoutinesTab(container) {
  container.innerHTML = `
    <div class="space-y-4">
      <button onclick="openRoutineFormModal()"
        class="w-full py-3.5 px-4 rounded-2xl primary font-semibold text-sm shadow-sm active:scale-[0.98] transition flex items-center justify-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Crear nueva rutina
      </button>

      ${state.routines.length === 0 ? `
        <div class="text-center py-12 text-gray-400">
          <p class="text-sm">No tienes rutinas creadas.</p>
        </div>
      ` : `
        <div class="space-y-3.5">
          ${state.routines.map(r => `
            <div class="card">
              <div class="flex items-center justify-between mb-3">
                <div>
                  <h3 class="text-lg font-bold">${escapeHtml(r.name)}</h3>
                  <p class="text-xs text-gray-500 dark:text-gray-400">${r.exercises.length} ejercicios</p>
                </div>
                <div class="flex items-center gap-1">
                  <button onclick="openRoutineFormModal('${r.id}')" aria-label="Editar rutina"
                    class="p-2 rounded-xl text-iosBlue bg-iosBlue/10 active:scale-95 transition">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button onclick="confirmDeleteRoutine('${r.id}')" aria-label="Eliminar rutina"
                    class="p-2 rounded-xl text-iosRed bg-iosRed/10 active:scale-95 transition">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
              <ul class="divide-y divide-gray-100 dark:divide-gray-800/80 text-sm">
                ${r.exercises.map((ex, i) => `
                  <li class="py-2 flex items-center justify-between gap-2">
                    <span class="font-medium">${i + 1}. ${escapeHtml(ex.name)}</span>
                    <span class="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">${escapeHtml(ex.target)}</span>
                  </li>
                `).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

let draftRoutine = null;

function openRoutineFormModal(routineId = null) {
  if (routineId) {
    const existing = state.routines.find(r => r.id === routineId);
    if (!existing) return;
    draftRoutine = JSON.parse(JSON.stringify(existing));
  } else {
    draftRoutine = {
      id: null,
      name: '',
      exercises: [
        { id: generateId('ex'), name: '', target: '', isTimed: false }
      ]
    };
  }
  renderRoutineFormModal();
}

function renderRoutineFormModal() {
  const isEdit = Boolean(draftRoutine.id);
  openModal(`
    <div class="bg-iosCardLight dark:bg-iosCardDark w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[88vh] flex flex-col animate-slide-up">
      <div class="w-10 h-1 bg-gray-300 dark:bg-gray-700 rounded-full mx-auto mb-3 sm:hidden"></div>
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-bold">${isEdit ? 'Editar rutina' : 'Nueva rutina'}</h3>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full bg-gray-100 dark:bg-iosCardDarkElevated flex items-center justify-center text-gray-500">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="overflow-y-auto flex-1 space-y-4 pr-1">
        <div>
          <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1.5">Nombre de la rutina</label>
          <input type="text" id="routine-name-input" value="${escapeHtml(draftRoutine.name)}"
            oninput="draftRoutine.name = this.value"
            placeholder="Ej. Tren superior, Pierna o Cardio"
            class="w-full h-11 px-3.5 rounded-xl bg-gray-100 dark:bg-iosCardDarkElevated border border-transparent focus:border-iosBlue outline-none text-sm font-medium">
        </div>

        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Ejercicios</label>
            <button onclick="addDraftExercise()" class="text-xs font-semibold text-iosBlue flex items-center gap-1">
              + Añadir ejercicio
            </button>
          </div>
          <div class="space-y-2.5">
            ${draftRoutine.exercises.map((ex, i) => `
              <div class="p-3 rounded-xl bg-gray-50 dark:bg-iosCardDarkElevated space-y-2">
                <div class="flex items-center gap-2">
                  <input type="text" placeholder="Ej. Press banca, Plancha o AirBike" value="${escapeHtml(ex.name)}"
                    oninput="draftRoutine.exercises[${i}].name = this.value"
                    class="flex-1 h-10 px-3 rounded-lg bg-white dark:bg-iosCardDark border border-gray-200 dark:border-gray-700 outline-none text-sm">
                  <button onclick="removeDraftExercise(${i})" class="p-2 text-iosRed">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <input type="text" placeholder="ej. 3x10, 3x40s o cardio" aria-label="Objetivo" value="${escapeHtml(ex.target)}"
                  oninput="draftRoutine.exercises[${i}].target = this.value"
                  class="w-full h-9 px-3 rounded-lg bg-white dark:bg-iosCardDark border border-gray-200 dark:border-gray-700 outline-none text-xs">
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="pt-4 mt-2 border-t border-gray-100 dark:border-gray-800">
        <button onclick="saveDraftRoutine()"
          class="w-full py-3.5 rounded-2xl primary font-semibold text-sm active:scale-[0.98] transition">
          Guardar rutina
        </button>
      </div>
    </div>
  `, true);
}

function addDraftExercise() {
  draftRoutine.exercises.push({ id: generateId('ex'), name: '', target: '', isTimed: false });
  renderRoutineFormModal();
}

function removeDraftExercise(index) {
  draftRoutine.exercises.splice(index, 1);
  renderRoutineFormModal();
}

function saveDraftRoutine() {
  const name = draftRoutine.name.trim();
  if (!name) {
    showToast('Escribe un nombre para la rutina', 'error');
    return;
  }
  const validExercises = draftRoutine.exercises
    .filter(ex => ex.name.trim() !== '')
    .map(ex => ({
      id: ex.id || generateId('ex'),
      name: ex.name.trim(),
      target: ex.target.trim() || '3 × 10-12',
      isTimed: isTimedExercise(ex.name, ex.target)
    }));

  if (validExercises.length === 0) {
    showToast('Añade al menos un ejercicio', 'error');
    return;
  }

  if (draftRoutine.id) {
    const idx = state.routines.findIndex(r => r.id === draftRoutine.id);
    if (idx !== -1) {
      state.routines[idx] = { id: draftRoutine.id, name, exercises: validExercises };
    }
    showToast('Rutina actualizada');
  } else {
    state.routines.push({ id: generateId('rutina'), name, exercises: validExercises });
    showToast('Rutina creada');
  }

  saveRoutines();
  closeModal();
  renderCurrentTab();
}

function confirmDeleteRoutine(routineId) {
  const r = state.routines.find(item => item.id === routineId);
  if (!r) return;
  openConfirmModal(
    `Eliminar "${r.name}"`,
    'La rutina se borrará de tu lista, pero tu historial guardado seguirá intacto.',
    'Eliminar',
    () => {
      state.routines = state.routines.filter(item => item.id !== routineId);
      saveRoutines();
      renderCurrentTab();
      showToast('Rutina eliminada', 'info');
    }
  );
}

// =========================================================================
// PESTAÑA 3: HISTORIAL Y EXPORTACIÓN
// =========================================================================
