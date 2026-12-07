/**
 * @file main.js - entry point: the only <script> each page loads
 * (<script type="module" src="js/main.js">). It imports every feature and
 * starts them once the page's HTML is ready.
 *
 * Why ES modules? Every file in js/ is a module, so its variables stay
 * private to that file instead of becoming globals, and the import lines
 * below show exactly where each feature lives. Modules work on GitHub Pages
 * and with VS Code Live Server; they do NOT run when a page is opened by
 * double-clicking it (file://), because browsers block module loading from
 * local files.
 *
 * Every init function first checks that its elements exist on the current
 * page and returns early if not, so it is safe to call all of them on every
 * page. For example, initEvents() does nothing on the dining page.
 *
 * File map:
 *   data.js      content: EVENTS, SPOTS, DINING (sample data)
 *   utils.js     shared helpers (el, parseLocalDate, setActiveChip)
 *   theme.js     dark/light toggle                     (all pages)
 *   home.js      date, saved count, meal countdown      (index.html)
 *   weather.js   Open-Meteo weather API                 (index.html)
 *   holidays.js  Nager.Date holidays API                (index.html, events.html)
 *   events.js    event cards, search, chips, favorites  (events.html)
 *   favorites.js saving starred events in localStorage
 *   dining.js    meal filter, live status, hours table  (dining.html)
 *   hours.js     open/closed time math for dining
 *   map.js       campus spot list                       (map.html)
 */

import { initThemeToggle } from './theme.js';
import { initTodayDate, initSavedCount, initMealCountdown } from './home.js';
import { initWeather } from './weather.js';
import { initHolidays } from './holidays.js';
import { initEvents } from './events.js';
import { initSpotList } from './map.js';
import { initMealFilter, initDiningStatus } from './dining.js';

// Modules are deferred automatically, but waiting for DOMContentLoaded makes
// the "HTML is ready" guarantee explicit.
document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initTodayDate();
  initSavedCount();
  initMealCountdown();
  initWeather();
  initHolidays();
  initEvents();
  initSpotList();
  initMealFilter();
  initDiningStatus();
});
