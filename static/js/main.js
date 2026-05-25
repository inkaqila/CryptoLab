/**
 * CryptoLab — main.js
 * Theme toggle · History drawer · Toast · Shared utilities
 */
'use strict';

/* ── Theme ─────────────────────────────────────────────────────────────────── */
(function initTheme() {
  const saved = localStorage.getItem('cl-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
})();

document.addEventListener('DOMContentLoaded', () => {

  // Theme toggle
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const html    = document.documentElement;
      const current = html.getAttribute('data-theme');
      const next    = current === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      localStorage.setItem('cl-theme', next);
    });
  }

  // History drawer
  const historyToggle  = document.getElementById('historyToggle');
  const historyClose   = document.getElementById('historyClose');
  const historyDrawer  = document.getElementById('historyDrawer');
  const drawerOverlay  = document.getElementById('drawerOverlay');
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');

  function openDrawer() {
    historyDrawer?.classList.add('open');
    drawerOverlay?.classList.add('show');
    historyDrawer?.setAttribute('aria-hidden', 'false');
  }
  function closeDrawer() {
    historyDrawer?.classList.remove('open');
    drawerOverlay?.classList.remove('show');
    historyDrawer?.setAttribute('aria-hidden', 'true');
  }

  historyToggle?.addEventListener('click', openDrawer);
  historyClose?.addEventListener('click', closeDrawer);
  drawerOverlay?.addEventListener('click', closeDrawer);

  // Clear history
  clearHistoryBtn?.addEventListener('click', async () => {
    try {
      await fetch('/api/history', { method: 'DELETE' });
      const list = document.getElementById('historyList');
      if (list) list.innerHTML = '<div class="history-empty">History cleared.</div>';
      const dot = document.querySelector('.badge-dot');
      dot?.remove();
      showToast('Riwayat dihapus.');
    } catch (_) {
      showToast('Gagal menghapus riwayat.', 'error');
    }
  });

  // Keyboard: Escape closes drawer
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

});

/* ── Toast ─────────────────────────────────────────────────────────────────── */
let _toastTimer;

function showToast(msg, type = 'info') {
  const el = document.getElementById('toast');
  if (!el) return;
  clearTimeout(_toastTimer);
  el.textContent = msg;
  el.className   = 'toast' + (type === 'error' ? ' error' : '');
  // Force reflow
  void el.offsetWidth;
  el.classList.add('show');
  _toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

// Expose globally so cipher.js can use it
window.showToast = showToast;
