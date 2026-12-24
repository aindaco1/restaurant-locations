// Load in the head to apply a saved choice before first paint.
(() => {
  const key = document.currentScript?.dataset.appearanceKey;
  const sheet = document.querySelector('link[data-appearance-dark]');
  if (!key || (!sheet && !document.currentScript.hasAttribute('data-appearance-theme'))) return;

  const root = document.documentElement;
  const systemMedia = sheet?.media || '(prefers-color-scheme: dark)';
  const system = window.matchMedia(systemMedia);
  const chrome = document.querySelector('meta[data-appearance-color]');
  let preference = 'system';
  let storage;
  try { storage = window.localStorage; } catch { /* Storage can be blocked. */ }

  function device() {
    return system.matches ? 'dark' : 'light';
  }

  function render() {
    const theme = preference === 'system' ? device() : preference;
    if (sheet) sheet.media = preference === 'system' ? systemMedia : theme === 'dark' ? 'all' : 'not all';
    else root.dataset.theme = theme;
    root.dataset.appearance = preference;
    if (chrome) chrome.content = getComputedStyle(root).backgroundColor;
    const select = document.querySelector('select[data-appearance-select]');
    if (select) select.value = preference;
    const toggle = document.querySelector('button[data-appearance-toggle]');
    toggle?.setAttribute('aria-pressed', String(theme === 'dark'));
    if (select || toggle) root.dataset.appearanceReady = '';
  }

  function apply(value) {
    preference = value === 'light' || value === 'dark' ? value : 'system';
    render();
  }

  function restore() {
    let saved = preference;
    try { if (storage) saved = storage.getItem(key); } catch { /* Keep the current page's choice. */ }
    apply(saved);
  }

  function choose(value) {
    apply(value);
    try {
      if (preference === 'system') storage?.removeItem(key);
      else storage?.setItem(key, preference);
    } catch { /* The choice still applies to this page. */ }
  }

  restore();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render, { once: true });
  // Delegation keeps the control working when an app replaces its header.
  document.addEventListener('click', event => {
    if (!event.target.closest?.('button[data-appearance-toggle]')) return;
    const current = preference === 'system' ? device() : preference;
    const next = current === 'dark' ? 'light' : 'dark';
    choose(next === device() ? 'system' : next);
  });
  document.addEventListener('change', event => {
    if (event.target.matches?.('select[data-appearance-select]')) choose(event.target.value);
  });
  system.addEventListener('change', () => {
    if (preference === 'system') render();
  });
  window.addEventListener('storage', event => {
    if (event.storageArea === storage && (event.key === key || event.key === null)) restore();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) restore();
  });
})();
