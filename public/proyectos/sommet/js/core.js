// =========================================================================
// CLAVES DE LOCALSTORAGE Y ESTADO INICIAL
// =========================================================================
const STORAGE_KEYS = {
  ROUTINES: 'sommet_routines_v1',
  HISTORY: 'sommet_history_v1',
  ACTIVE_WORKOUT: 'sommet_active_workout_v1',
  THEME: 'sommet_theme_v1'
};


const DEFAULT_ROUTINES = [{id:'demo', name:'Entrenamiento completo', exercises:[
  {id:'bench',name:'Press banca',target:'3x10',isTimed:false},
  {id:'core',name:'Plancha abdominal',target:'3x40s',isTimed:true},
  {id:'bike',name:'AirBike',target:'cardio',isTimed:false}
]}];

function demoSession(){
  const end=Date.now()-86400000, routine=DEFAULT_ROUTINES[0];
  return {id:'demo-session',routineName:routine.name,startTime:new Date(end-2700000).toISOString(),
    endTime:new Date(end).toISOString(),duration:'45 min',
    exercises:routine.exercises.map((ex,i)=>({...ex, sets:Array.from({length:i<2?3:1},(_,j)=>({
      reps:['10','40','4'][i],weight:['60','','15'][i],...(i===2?{unit:'mi'}:{}),restSeconds:null,
      timestamp:end-([40,30,0][i]-j*2)*60000
    }))}))};
}

function goal(target){
  const t=target.toLowerCase().replace(/\s/g,'').replace(/,/g,'.');
  if(t==='cardio') return {cardio:true};
  const seconds=t.match(/^(\d+)(?:s|seg|segundos?)$/);
  if(seconds) return {timed:true,first:seconds[1]};
  const series=t.match(/^\d+[x×](\d+)(s|seg|segundos?)?$/);
  if(series) return {first:series[1],timed:!!series[2]};
  const compact=t.replace(/minutos?/g,"min").replace(/millas?/g,"mi");
  const parts=compact.match(/\d+(?:\.\d+)?(?:min|km|mi)/g);
  if(!parts || parts.join('')!==compact || parts.length>2) return {};
  const time=parts.find(v=>v.endsWith('min')), dist=parts.find(v=>!v.endsWith('min'));
  if(!time && dist && parts.length===1) return {cardio:true,unit:dist.slice(-2),first:dist.slice(0,-2)};
  if(!time || (!dist && parts.length>1)) return {};
  const minutes=time.slice(0,-3);
  return {cardio:true,unit:dist?.slice(-2),first:dist?dist.slice(0,-2):'',second:minutes};
}
function cardioText(ex,s){
  const g=goal(ex.target);
  if(!g.cardio) return '';

  if(!s.unit && !g.unit && g.second) return s.reps+' min';
  const unit=s.unit==='mi'||(!s.unit && g.unit==='mi')?'mi':'km';
  return [s.reps!=='' ? s.reps+' '+unit:'',s.weight!=='' ? s.weight+' min':''].filter(Boolean).join(' · ');
}

function chooseUnit(i,j,unit){
  const ex=state.activeWorkout.exercises[i];
  ex.sets[j].unit=unit;
  localStorage.setItem(STORAGE_KEYS.ROUTINES+':unit:'+ex.id,unit);
  saveActiveWorkout();
  renderCurrentTab();
}

function formats(){
  openModal(`<section class="w-full max-w-md bg-white dark:bg-iosCardDark rounded-t-3xl sm:rounded-3xl p-6 overflow-auto max-h-[88dvh]">
    <h2 class="text-xl font-bold">Formatos de entrenamiento</h2>
    ${[['Fuerza',['3x10','3 series de 10 repeticiones']],['Tiempo',['3x40s','3 series de 40 segundos'],['60s','60 segundos']],['Cardio',['cardio','Distancia y minutos libres'],['10min','Solo tiempo previsto'],['5km','Solo distancia prevista'],['4mi 15min','Distancia y tiempo previstos']]].map(([title,...rows])=>`
      <h3 class="mt-5 mb-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">${title}</h3>
      ${rows.map(([code,label])=>`<div class="flex items-center gap-3 py-1 text-sm"><b class="text-iosBlue bg-iosBlue/10 rounded-lg text-center py-1 w-24 shrink-0">${code}</b>${label}</div>`).join('')}`).join('')}
    <p class="my-5 text-sm text-gray-500 dark:text-gray-400">Puedes usar espacios y mayúsculas. Por ejemplo, 3 x 10 y 3X10 funcionan igual. En cardio puedes cambiar entre km y mi en cada serie.</p>
    <button onclick="closeModal()" class="w-full primary font-semibold rounded-xl py-3">Entendido</button></section>`,true);
}

let state = {
  currentTab: 'train',
  routines: [],
  history: [],
  activeWorkout: null,
  timerInterval: null
};

let exportState = {
  title: '',
  filename: '',
  records: [],
  includeRest: true
};

// =========================================================================
// PERSISTENCIA Y TEMA
// =========================================================================
function loadData() {
  try {
    const savedRoutines = localStorage.getItem(STORAGE_KEYS.ROUTINES);
    state.routines = savedRoutines ? JSON.parse(savedRoutines) : JSON.parse(JSON.stringify(DEFAULT_ROUTINES));

    const savedHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);
    state.history = savedHistory ? JSON.parse(savedHistory) : [];

    const savedActive = localStorage.getItem(STORAGE_KEYS.ACTIVE_WORKOUT);
    state.activeWorkout = savedActive ? JSON.parse(savedActive) : null;
    // Before the unit selector, time-only sets stored minutes in reps.
    for(const ex of state.activeWorkout?.exercises || []){
      const g=goal(ex.target);
      if(!g.cardio) continue;
      for(const set of ex.sets){
        if(set.unit) continue;
        if(!g.unit && g.second){ set.weight=set.reps; set.reps=''; }
        set.unit=g.unit || 'km';
      }
    }
    if(savedActive===null && savedHistory===null && savedRoutines===null){
      state.history=[demoSession()];
      saveRoutines(); saveHistory();
    }
  } catch (e) {
    console.error('Error cargando datos:', e);
    state.routines = JSON.parse(JSON.stringify(DEFAULT_ROUTINES));
    state.history = [];
    state.activeWorkout = null;
  }
}

function saveRoutines() {
  localStorage.setItem(STORAGE_KEYS.ROUTINES, JSON.stringify(state.routines));
}

function saveHistory() {
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(state.history));
}

function saveActiveWorkout() {
  if (state.activeWorkout) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_WORKOUT, JSON.stringify(state.activeWorkout));
  } else {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_WORKOUT);
  }
}

function initTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = savedTheme ? savedTheme === 'dark' : prefersDark;
  applyTheme(isDark);
}

function applyTheme(isDark) {
  document.getElementById("brand-logo").src = "assets/logo.svg#" + (isDark ? "dark" : "light");
  const html = document.documentElement;
  const iconSun = document.getElementById('icon-sun');
  const iconMoon = document.getElementById('icon-moon');
  if (isDark) {
    html.classList.add('dark');
    iconSun.classList.remove('hidden');
    iconMoon.classList.add('hidden');
  } else {
    html.classList.remove('dark');
    iconSun.classList.add('hidden');
    iconMoon.classList.remove('hidden');
  }
}

function toggleTheme() {
  const isDark = document.documentElement.classList.contains('dark');
  const nextDark = !isDark;
  applyTheme(nextDark);
  localStorage.setItem(STORAGE_KEYS.THEME, nextDark ? 'dark' : 'light');
}

// =========================================================================
// UTILIDADES GENERALES
// =========================================================================
function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function isTimedExercise(name, target = '') {
  const g=goal(target);
  if(g.cardio) return false;
  if(g.timed!==undefined) return g.timed;
  const combined = `${name} ${target}`.toLowerCase();
  return combined.includes('plancha') || combined.includes('segundo') || combined.includes('seg');
}

function formatDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function formatDateShort(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function formatTime(isoString) {
  const d = new Date(isoString);
  return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

function formatElapsed(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (hours > 0) return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return `${pad(minutes)}:${pad(seconds)}`;
}

function formatRestSeconds(totalSeconds) {
  if (totalSeconds == null || isNaN(totalSeconds) || totalSeconds < 1) return '';
  const s = Math.round(totalSeconds);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
}

function formatDurationMinutes(startIso, endIso) {
  const diffMs = Math.max(0, new Date(endIso) - new Date(startIso));
  const totalMin = Math.round(diffMs / 60000);
  if (totalMin < 1) return '< 1 min';
  if (totalMin >= 60) {
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return m > 0 ? `${h} h ${m} min` : `${h} h`;
  }
  return `${totalMin} min`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const bg = type === 'error' ? 'bg-iosRed' : type === 'info' ? 'bg-gray-800 dark:bg-gray-700' : 'bg-gray-900 dark:bg-iosCardDarkElevated';
  const el = document.createElement('div');
  el.className = `${bg} text-white text-sm font-medium px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 animate-fade-in whitespace-nowrap`;
  el.textContent = message;
  container.innerHTML = '';
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => { if (el.parentNode) el.remove(); }, 250);
  }, 2200);
}

function copyTextToClipboard(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  textarea.style.top = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  let success = false;
  try {
    success = document.execCommand('copy');
  } catch (err) {
    success = false;
  }
  document.body.removeChild(textarea);
  return success;
}

// =========================================================================
// NAVEGACIÓN ENTRE PESTAÑAS
// =========================================================================
function switchTab(tab) {
  state.currentTab = tab;
  const titles = {
    train: 'Entrenar',
    routines: 'Rutinas',
    history: 'Historial'
  };
  document.getElementById('header-title').textContent = titles[tab];
  if(tab==='routines') document.getElementById('header-title').insertAdjacentHTML('beforeend', '<button aria-label="Guía de formatos" onclick="formats()" class="inline-flex items-center justify-center w-9 h-9 text-iosBlue align-middle"><span class="border-2 border-current rounded-full w-5 h-5 text-sm leading-4">i</span></button>');

  ['train', 'routines', 'history'].forEach((t) => {
    const btn = document.getElementById(`tab-${t}`);
    if (t === tab) {
      btn.classList.add('text-iosBlue');
      btn.classList.remove('text-gray-400', 'dark:text-gray-500');
    } else {
      btn.classList.remove('text-iosBlue');
      btn.classList.add('text-gray-400', 'dark:text-gray-500');
    }
  });

  renderCurrentTab();
}

function renderCurrentTab() {
  const container = document.getElementById('app-content');
  if (state.currentTab === 'train') {
    renderTrainTab(container);
  } else if (state.currentTab === 'routines') {
    renderRoutinesTab(container);
  } else {
    renderHistoryTab(container);
  }
}

// =========================================================================
// PESTAÑA 1: ENTRENAR
// =========================================================================

// Solo en el primer acceso. Conservamos las claves originales de GymLog.
function migrateGymLog() {
  const marker = 'sommet_migrated_v1';
  if (localStorage.getItem(marker)) return;
  const legacy = Object.values(STORAGE_KEYS).map(key => key.replace('sommet_', 'gymlog_'));
  for (const key of Object.keys(localStorage)) {
    if (!legacy.includes(key) && !key.startsWith('gymlog_routines_v1:unit:')) continue;
    const target = key.replace('gymlog_', 'sommet_');
    if (localStorage.getItem(target) === null) {
      localStorage.setItem(target, localStorage.getItem(key));
    }
  }
  localStorage.setItem(marker, '1');
}
