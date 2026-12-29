// Ventanas e inicio
function openModal(innerHtml, bottomSheet = false) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div id="modal-backdrop" onclick="if(event.target === this) closeModal()"
      class="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] flex ${bottomSheet ? 'items-end sm:items-center' : 'items-center'} justify-center p-0 sm:p-4">
      ${innerHtml}
    </div>
  `;
}

function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}

function openConfirmModal(title, message, confirmLabel, onConfirm) {
  window._pendingConfirmAction = onConfirm;
  openModal(`
    <div class="bg-iosCardLight dark:bg-iosCardDark w-full max-w-xs rounded-3xl p-5 shadow-2xl text-center animate-fade-in">
      <h3 class="text-base font-bold mb-1.5">${escapeHtml(title)}</h3>
      <p class="text-xs text-gray-500 dark:text-gray-400 mb-5">${escapeHtml(message)}</p>
      <div class="space-y-2">
        <button onclick="executeConfirmAction()"
          class="w-full py-3 rounded-2xl negative font-semibold text-sm active:scale-[0.98] transition">
          ${escapeHtml(confirmLabel)}
        </button>
        <button onclick="closeModal()"
          class="w-full py-2.5 rounded-2xl bg-gray-100 dark:bg-iosCardDarkElevated font-semibold text-sm active:scale-[0.98] transition">
          ${tr('back')}
        </button>
      </div>
    </div>
  `);
}

function executeConfirmAction() {
  const fn = window._pendingConfirmAction;
  window._pendingConfirmAction = null;
  closeModal();
  if (typeof fn === 'function') fn();
}

// =========================================================================
// INICIALIZACIÓN
// =========================================================================
window.addEventListener('DOMContentLoaded', () => {
  migrateGymLog();
  initTheme();
  loadData();
  renderCurrentTab();
});
