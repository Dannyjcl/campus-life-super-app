// Campus Life Super App - dark/light theme toggle (runs on every page)

/* ==========================================================================
   3. THEME TOGGLE (dark / light) - runs on every page
   Bootstrap 5.3 switches colors when <html data-bs-theme="dark"> is set.
   The choice is saved in localStorage so it carries across pages.
   ========================================================================== */
export function initThemeToggle() {
  const button = document.getElementById('themeToggle');
  if (!button) return;

  // localStorage can throw (private mode, blocked storage), so wrap it
  let theme = null;
  try {
    theme = localStorage.getItem('theme');
  } catch (err) {
    // ignore: fall back to the system preference below
  }
  if (!theme) {
    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(value) {
    document.documentElement.setAttribute('data-bs-theme', value);
    button.setAttribute('aria-pressed', String(value === 'dark'));
  }

  applyTheme(theme);

  button.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    try {
      localStorage.setItem('theme', theme);
    } catch (err) {
      // saving is optional; the toggle still works for this page view
    }
  });
}
