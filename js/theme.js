/**
 * @file theme.js - dark/light theme toggle (the "◐ Theme" button in the
 * header of every page).
 *
 * How it works: Bootstrap 5.3 switches its whole color scheme when the
 * <html> element has data-bs-theme="dark", and css/style.css swaps our own
 * color variables on the same attribute. So the toggle only has to change
 * that one attribute. The choice is saved in localStorage, so it carries
 * over to the other pages and to the next visit.
 */

/**
 * Set up the theme button: apply the saved (or system) theme now, and
 * switch themes on each click.
 * Does nothing if the page has no #themeToggle button.
 *
 * @returns {void}
 */
export function initThemeToggle() {
  const button = document.getElementById('themeToggle');
  if (!button) return;

  // 1. Pick the starting theme: the saved choice if there is one...
  //    (localStorage can throw in private mode or when storage is blocked)
  let theme = null;
  try {
    theme = localStorage.getItem('theme');
  } catch (err) {
    // ignore: fall back to the system preference below
  }
  // ...otherwise follow the operating system's dark/light setting
  if (!theme) {
    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  /**
   * Apply a theme to the page and update the button's pressed state
   * (pressed = dark mode on; the button's hidden label says "dark mode").
   * @param {'dark'|'light'} value - Theme to apply.
   * @returns {void}
   */
  function applyTheme(value) {
    document.documentElement.setAttribute('data-bs-theme', value);
    button.setAttribute('aria-pressed', String(value === 'dark'));
  }

  applyTheme(theme);

  // 2. On click: flip the theme, apply it, and try to remember it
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
