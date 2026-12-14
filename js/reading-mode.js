(() => {
  const key = 'notes-reading-mode';
  const root = document.documentElement;
  try {
    if (localStorage.getItem(key) === 'dark') root.dataset.readingMode = 'dark';
  } catch {
    // The page remains readable when storage is unavailable.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const control = document.querySelector('.reading-mode');
    if (!control) return;
    const buttons = [...control.querySelectorAll('button[data-mode]')];

    function apply(mode) {
      root.dataset.readingMode = mode;
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
      }
    }

    apply(root.dataset.readingMode || 'light');
    for (const button of buttons) {
      button.addEventListener('click', () => {
        apply(button.dataset.mode);
        try {
          localStorage.setItem(key, button.dataset.mode);
        } catch {
          // Keep the selection for this page when storage is unavailable.
        }
      });
    }
    control.hidden = false;
  });
})();
