function renderTrainTab(container) {
  if (!state.activeWorkout) {
    stopLiveTimer();
    const lastWorkout = state.history[0];
    container.innerHTML = `
      <div class="space-y-5 mt-2">
        <div class="hero">
          <p class="brand">Sommet</p>
          <h2>¿Listo para<br>entrenar?</h2>
          <button onclick="openSelectRoutineModal()" class="primary">Iniciar entrenamiento <span aria-hidden="true">→</span></button>
        </div>

        <div>
          <h3 class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-1 mb-2.5">Inicio rápido</h3>
          <div class="grid grid-cols-1 gap-3">
            ${state.routines.map(r => `
              <button onclick="startWorkout('${r.id}')"
                class="w-full text-left card flex items-center justify-between active:scale-[0.98] transition">
                <div>
                  <div class="font-semibold text-base">${escapeHtml(r.name)}</div>
                  <div class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">${r.exercises.length} ejercicios</div>
                </div>
                <span class="px-3 py-1.5 rounded-full bg-iosBlue/10 text-iosBlue text-xs font-semibold">
                  Empezar
                </span>
              </button>
            `).join('')}
          </div>
        </div>

        ${lastWorkout ? `
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-1 mb-2.5">Último entrenamiento</h3>
            <button onclick="openHistoryDetailModal('${lastWorkout.id}')"
              class="w-full text-left card flex items-center justify-between active:scale-[0.98] transition">
              <div>
                <div class="font-semibold text-sm">${escapeHtml(lastWorkout.routineName)}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  ${formatDate(lastWorkout.startTime)} · ${lastWorkout.duration}
                </div>
              </div>
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        ` : ''}
      </div>
    `;
    return;
  }

  const w = state.activeWorkout;
  const hasActiveRest = Boolean(w.lastRestTimestamp && w.lastRestExerciseName);
  container.innerHTML = `
    <div class="space-y-4">
      <div class="card flex items-center justify-between">
        <div>
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-iosGreen animate-pulse"></span>
            <span class="text-xs font-semibold uppercase tracking-wide text-iosGreen">En curso</span>
          </div>
          <h2 class="text-lg font-bold mt-0.5">${escapeHtml(w.routineName)}</h2>
          <p class="text-xs text-gray-500 dark:text-gray-400">Inicio: ${formatTime(w.startTime)} · ${formatDateShort(w.startTime)}</p>
        </div>
        <div class="text-right">
          <div id="live-timer" class="text-2xl font-mono font-bold text-iosBlue tabular-nums">00:00</div>
          <button onclick="confirmCancelWorkout()" class="text-xs text-iosRed font-medium mt-1 active:opacity-60">
            Cancelar
          </button>
        </div>
      </div>

      <div id="rest-pill" class="${hasActiveRest ? 'flex' : 'hidden'} sticky top-[68px] z-20 items-center justify-between px-4 py-2.5 rounded-full bg-iosOrange/15 dark:bg-iosOrange/20 ios-glass border border-iosOrange/30 shadow-sm">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-2 h-2 rounded-full bg-iosOrange animate-pulse shrink-0"></span>
          <span class="text-xs font-semibold text-iosOrange truncate">
            Descanso · <span id="rest-pill-exercise">${hasActiveRest ? escapeHtml(w.lastRestExerciseName) : ''}</span>
          </span>
        </div>
        <div class="flex items-center gap-2 shrink-0 ml-2">
          <span id="live-rest-timer" class="text-sm font-mono font-bold text-iosOrange tabular-nums">00:00</span>
          <button onclick="clearRestTimer()" aria-label="Ocultar descanso" class="w-5 h-5 rounded-full bg-iosOrange/20 text-iosOrange flex items-center justify-center">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div class="space-y-3.5">
        ${w.exercises.map((ex, exIndex) => renderActiveExerciseCard(ex, exIndex)).join('')}
      </div>

      <div class="pt-2 pb-4">
        <button onclick="finishWorkout()"
          class="w-full py-4 px-5 rounded-2xl positive font-bold text-base shadow-lg shadow-iosGreen/25 active:scale-[0.98] transition flex items-center justify-center gap-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          Finalizar entrenamiento
        </button>
      </div>
    </div>
  `;

  startLiveTimer();
}

function renderActiveExerciseCard(ex, exIndex) {
  const g=goal(ex.target), single=!g.cardio && ex.isTimed;
  const setsHtml = ex.sets.length === 0
    ? `<p class="text-xs text-gray-400 dark:text-gray-500 py-2 text-center">Sin series registradas todavía</p>`
    : `
      <div class="space-y-2 mb-3">
        <div class="grid ${single ? 'grid-cols-[36px_1fr_36px]' : 'grid-cols-[36px_1fr_1fr_36px]'} gap-2 px-1 text-[11px] font-semibold uppercase text-gray-400 dark:text-gray-500">
          <span class="text-center">#</span>
          <span class="text-center">${g.cardio ? 'Distancia' : single ? 'Segundos' : 'Reps'}</span>
          ${single ? '' : '<span class="text-center">'+(g.cardio?'Minutos':'Kg')+'</span>'}
          <span></span>
        </div>
        ${ex.sets.map((set, setIndex) => `
          <div class="space-y-1">
            ${set.restSeconds ? `
              <div class="flex items-center gap-1.5 pl-10">
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-iosOrange/10 dark:bg-iosOrange/20 text-iosOrange text-[10px] font-semibold">
                  <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Descanso: ${formatRestSeconds(set.restSeconds)}
                </span>
              </div>
            ` : ''}
            <div class="grid ${single ? 'grid-cols-[36px_1fr_36px]' : 'grid-cols-[36px_1fr_1fr_36px]'} gap-2 items-center">
              ${g.cardio ? `<div class="col-start-2 flex bg-gray-100 dark:bg-iosCardDarkElevated rounded-xl p-1 gap-1">
                ${['km','mi'].map(u=>`<button aria-pressed="${set.unit===u}" onclick="chooseUnit(${exIndex},${setIndex},'${u}')" class="flex-1 rounded-lg text-xs font-bold h-7 ${set.unit===u?'primary shadow-sm':'text-gray-500 dark:text-gray-300'}">${u}</button>`).join('')}
              </div><span class="col-span-2"></span>` : ''}
              <div class="w-8 h-8 rounded-full bg-gray-100 dark:bg-iosCardDarkElevated flex items-center justify-center text-xs font-bold text-gray-600 dark:text-gray-300 mx-auto">
                ${setIndex + 1}
              </div>
              <input type="${g.cardio?'text':'number'}" inputmode="${g.cardio?'decimal':'numeric'}" step="any"  placeholder="${g.cardio ? '—' : single ? '30' : '10'}"
                value="${set.reps}"
                oninput="updateSetField(${exIndex}, ${setIndex}, 'reps', this.value)"
                class="w-full h-11 text-center text-base font-semibold rounded-xl bg-gray-100 dark:bg-iosCardDarkElevated border border-transparent focus:border-iosBlue focus:bg-white dark:focus:bg-black outline-none transition">
              ${single ? '' : `
                <input type="${g.cardio?'text':'number'}" inputmode="decimal" step="${g.cardio?'any':'0.5'}"  placeholder="0"
                  value="${set.weight}"
                  oninput="updateSetField(${exIndex}, ${setIndex}, 'weight', this.value)"
                  class="w-full h-11 text-center text-base font-semibold rounded-xl bg-gray-100 dark:bg-iosCardDarkElevated border border-transparent focus:border-iosBlue focus:bg-white dark:focus:bg-black outline-none transition">
              `}
              <button onclick="deleteSet(${exIndex}, ${setIndex})" aria-label="Eliminar serie"
                class="w-9 h-9 rounded-xl flex items-center justify-center text-gray-400 hover:text-iosRed active:bg-iosRed/10 transition mx-auto">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

  return `
    <div class="card">
      <div class="flex items-start justify-between mb-3">
        <div>
          <h3 class="font-bold text-base leading-snug">${exIndex + 1}. ${escapeHtml(ex.name)}</h3>
          <span class="inline-block mt-1 px-2 py-0.5 rounded-md bg-gray-100 dark:bg-iosCardDarkElevated text-xs font-medium text-gray-600 dark:text-gray-300">
            ${/^cardio$/i.test(ex.target)?'cardio':'Objetivo: '+escapeHtml(ex.target)}
          </span>
        </div>
        <span class="text-xs font-semibold text-iosBlue">${ex.sets.length} ${ex.sets.length === 1 ? 'serie' : 'series'}</span>
      </div>

      ${setsHtml}

      <button onclick="addSet(${exIndex})"
        class="w-full py-3 rounded-xl bg-iosBlue/10 dark:bg-iosBlue/20 text-iosBlue font-semibold text-sm active:scale-[0.98] transition flex items-center justify-center gap-1.5">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Añadir serie
      </button>
    </div>
  `;
}

function openSelectRoutineModal() {
  if (state.routines.length === 0) {
    showToast('Crea una rutina primero en la pestaña Rutinas', 'info');
    switchTab('routines');
    return;
  }
  openModal(`
    <div class="bg-iosCardLight dark:bg-iosCardDark w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl animate-slide-up">
      <div class="w-10 h-1 bg-gray-300 dark:bg-gray-700 rounded-full mx-auto mb-4 sm:hidden"></div>
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-bold">Elegir rutina</h3>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full bg-gray-100 dark:bg-iosCardDarkElevated flex items-center justify-center text-gray-500">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div class="space-y-2.5 max-h-[60vh] overflow-y-auto">
        ${state.routines.map(r => `
          <button onclick="startWorkout('${r.id}'); closeModal();"
            class="w-full text-left p-4 rounded-2xl bg-gray-50 dark:bg-iosCardDarkElevated active:scale-[0.98] transition flex items-center justify-between">
            <div>
              <div class="font-bold text-base">${escapeHtml(r.name)}</div>
              <div class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">${r.exercises.length} ejercicios</div>
            </div>
            <svg class="w-5 h-5 text-iosBlue" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        `).join('')}
      </div>
    </div>
  `, true);
}

function startWorkout(routineId) {
  const routine = state.routines.find(r => r.id === routineId);
  if (!routine) return;

  state.activeWorkout = {
    id: generateId('workout'),
    routineId: routine.id,
    routineName: routine.name,
    startTime: new Date().toISOString(),
    lastRestTimestamp: null,
    lastRestExerciseName: null,
    exercises: routine.exercises.map(ex => ({
      id: ex.id,
      name: ex.name,
      target: ex.target,
      isTimed: typeof ex.isTimed === 'boolean' ? ex.isTimed : isTimedExercise(ex.name, ex.target),
      lastTimestamp: null,
      sets: []
    }))
  };
  saveActiveWorkout();
  switchTab('train');
  showToast(`¡Entrenamiento iniciado!`);
}

function startLiveTimer() {
  stopLiveTimer();
  const update = () => {
    const el = document.getElementById('live-timer');
    if (el && state.activeWorkout) {
      const elapsed = Date.now() - new Date(state.activeWorkout.startTime).getTime();
      el.textContent = formatElapsed(elapsed);
    }
    const restEl = document.getElementById('live-rest-timer');
    const restPill = document.getElementById('rest-pill');
    if (restEl && restPill && state.activeWorkout && state.activeWorkout.lastRestTimestamp) {
      const restElapsed = Date.now() - state.activeWorkout.lastRestTimestamp;
      restEl.textContent = formatElapsed(restElapsed);
    }
  };
  update();
  state.timerInterval = setInterval(update, 1000);
}

function clearRestTimer() {
  if (!state.activeWorkout) return;
  state.activeWorkout.lastRestTimestamp = null;
  state.activeWorkout.lastRestExerciseName = null;
  saveActiveWorkout();
  const pill = document.getElementById('rest-pill');
  if (pill) {
    pill.classList.add('hidden');
    pill.classList.remove('flex');
  }
}

function stopLiveTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

function addSet(exIndex) {
  if (!state.activeWorkout) return;
  const now = Date.now();
  const ex = state.activeWorkout.exercises[exIndex];
  const lastSet = ex.sets[ex.sets.length - 1];

  let restSeconds = null;
  if (ex.sets.length > 0 && ex.lastTimestamp) {
    const diffSec = Math.round((now - ex.lastTimestamp) / 1000);
    if (diffSec >= 1) restSeconds = diffSec;
  }

  ex.sets.push({
    ...(goal(ex.target).cardio ? {unit:lastSet?.unit || goal(ex.target).unit || (localStorage.getItem(STORAGE_KEYS.ROUTINES+':unit:'+ex.id)==='mi'?'mi':'km')} : {}),
    reps: lastSet ? lastSet.reps : goal(ex.target).first ?? '',
    weight: lastSet ? lastSet.weight : goal(ex.target).second ?? '',
    restSeconds: restSeconds,
    timestamp: now
  });

  ex.lastTimestamp = now;
  state.activeWorkout.lastRestTimestamp = now;
  state.activeWorkout.lastRestExerciseName = ex.name;

  saveActiveWorkout();
  renderCurrentTab();
}

function updateSetField(exIndex, setIndex, field, value) {
  if (!state.activeWorkout) return;
  const ex = state.activeWorkout.exercises[exIndex];
  const set = ex.sets[setIndex];
  if(goal(ex.target).cardio){
    value=value.replace(',','.');
    if(!/^(?:\d+(?:\.\d*)?|\.\d+)?$/.test(value)) { if(document.activeElement.tagName==='INPUT') document.activeElement.value=set[field]; return; }
  }
  set[field] = value;

  const isFilled = ex.isTimed || (goal(ex.target).cardio && !goal(ex.target).unit)
    ? String(set.reps).trim() !== ''
    : (String(set.reps).trim() !== '' && String(set.weight).trim() !== '');

  if (isFilled && setIndex === ex.sets.length - 1) {
    const now = Date.now();
    ex.lastTimestamp = now;
    state.activeWorkout.lastRestTimestamp = now;
    state.activeWorkout.lastRestExerciseName = ex.name;

    const pill = document.getElementById('rest-pill');
    const pillEx = document.getElementById('rest-pill-exercise');
    if (pill && pillEx) {
      pillEx.textContent = ex.name;
      pill.classList.remove('hidden');
      pill.classList.add('flex');
    }
  }

  saveActiveWorkout();
}

function deleteSet(exIndex, setIndex) {
  if (!state.activeWorkout) return;
  state.activeWorkout.exercises[exIndex].sets.splice(setIndex, 1);
  saveActiveWorkout();
  renderCurrentTab();
}

function confirmCancelWorkout() {
  openConfirmModal(
    'Cancelar entrenamiento',
    'Se perderán las series registradas en esta sesión actual.',
    'Sí, cancelar',
    () => {
      state.activeWorkout = null;
      saveActiveWorkout();
      stopLiveTimer();
      renderCurrentTab();
      showToast('Entrenamiento cancelado', 'info');
    }
  );
}

function finishWorkout() {
  if (!state.activeWorkout) return;
  const endTime = new Date().toISOString();
  const startTime = state.activeWorkout.startTime;
  const duration = formatDurationMinutes(startTime, endTime);

  const cleanedExercises = state.activeWorkout.exercises.map(ex => ({
    name: ex.name,
    target: ex.target,
    isTimed: ex.isTimed,
    sets: ex.sets.filter(s => String(s.reps).trim() !== '' || String(s.weight).trim() !== '')
  }));

  const totalSets = cleanedExercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  if (totalSets === 0) {
    openConfirmModal(
      'Sin series registradas',
      'No has añadido ninguna serie todavía. ¿Quieres finalizar y guardar igualmente?',
      'Guardar igual',
      () => completeWorkoutSave(startTime, endTime, duration, cleanedExercises, totalSets)
    );
    return;
  }

  completeWorkoutSave(startTime, endTime, duration, cleanedExercises, totalSets);
}

function completeWorkoutSave(startTime, endTime, duration, cleanedExercises, totalSets) {
  const record = {
    id: generateId('hist'),
    routineName: state.activeWorkout.routineName,
    startTime,
    endTime,
    duration,
    exercises: cleanedExercises
  };

  state.history.unshift(record);
  saveHistory();
  state.activeWorkout = null;
  saveActiveWorkout();
  stopLiveTimer();
  renderCurrentTab();

  openModal(`
    <div class="bg-iosCardLight dark:bg-iosCardDark w-full max-w-sm rounded-3xl p-6 shadow-2xl text-center animate-fade-in">
      <div class="w-16 h-16 mx-auto mb-3 rounded-full bg-iosGreen/15 flex items-center justify-center">
        <svg class="w-9 h-9 text-iosGreen" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h3 class="text-xl font-bold mb-1">¡Entrenamiento guardado!</h3>
      <p class="text-sm text-gray-500 dark:text-gray-400 mb-5">${escapeHtml(record.routineName)}</p>
      <div class="grid grid-cols-2 gap-3 mb-6">
        <div class="bg-gray-50 dark:bg-iosCardDarkElevated rounded-2xl p-3">
          <div class="text-xs text-gray-500 dark:text-gray-400">Duración</div>
          <div class="text-lg font-bold mt-0.5">${duration}</div>
        </div>
        <div class="bg-gray-50 dark:bg-iosCardDarkElevated rounded-2xl p-3">
          <div class="text-xs text-gray-500 dark:text-gray-400">Series totales</div>
          <div class="text-lg font-bold mt-0.5">${totalSets}</div>
        </div>
      </div>
      <button onclick="closeModal(); switchTab('history');"
        class="w-full py-3.5 rounded-2xl primary font-semibold text-sm active:scale-[0.98] transition mb-2">
        Ver en el historial
      </button>
      <button onclick="closeModal()"
        class="w-full py-2.5 text-sm font-medium text-gray-500 dark:text-gray-400">
        Cerrar
      </button>
    </div>
  `);
}

// =========================================================================
// PESTAÑA 2: RUTINAS
// =========================================================================
