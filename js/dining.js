/**
 * @file dining.js - dining page (dining.html):
 *   - meal-type filter chips (All, Breakfast, Lunch, ...)
 *   - live clock plus an OPEN/CLOSED badge, status line and today's hours on
 *     each location card, refreshed every 30 seconds
 *   - the weekly hours table, built from the same DINING data
 * The time math (is it open? when does it open next?) lives in hours.js.
 */

import { DINING } from './data.js';
import { el, setActiveChip } from './utils.js';
import { getStatus, describeStatus, periodsFor, formatTime } from './hours.js';

/** How often the clock and open/closed badges refresh: 30 seconds, in milliseconds. */
const REFRESH_MS = 30 * 1000;

/* ==========================================================================
   Meal-type filter
   ========================================================================== */

/**
 * Show only the cards that serve the chosen meal. Each card lists its meals
 * in a data-meals attribute, e.g. data-meals="lunch dinner", and each chip
 * has a data-meal value to compare against.
 *
 * @returns {void}
 */
export function initMealFilter() {
  const chipGroup = document.getElementById('mealChips');
  if (!chipGroup) return;
  const cards = document.querySelectorAll('.dining-card');
  const countText = document.getElementById('mealCount');

  // One listener for all chips (event delegation)
  chipGroup.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    const meal = chip.dataset.meal;
    setActiveChip(chipGroup, chip);

    cards.forEach((card) => {
      const meals = card.dataset.meals.split(' ');
      // The "hidden" attribute removes the card from layout and from screen readers
      card.hidden = !(meal === 'all' || meals.includes(meal));
    });

    // Update the count (aria-live, so screen readers hear the result)
    if (countText) {
      const shown = [...cards].filter((card) => !card.hidden).length; // [...] turns the NodeList into an array
      const label = chip.textContent.trim();
      if (meal === 'all') {
        countText.textContent = `Showing all ${cards.length} dining locations`;
      } else if (shown === 0) {
        countText.textContent = `No locations serve ${label}.`;
      } else {
        countText.textContent = `${shown} of ${cards.length} locations serve ${label}`;
      }
    }
  });
}

/* ==========================================================================
   Live status + weekly table
   ========================================================================== */

/**
 * Join one day's meal periods into a single line for the weekly table.
 *
 * @param {{open: string, close: string}[]} periods - That day's meal periods.
 * @returns {string} e.g. "11:00 AM–2:00 PM, 5:00 PM–8:00 PM", or "Closed".
 */
function hoursText(periods) {
  if (periods.length === 0) return 'Closed';
  return periods.map((p) => `${formatTime(p.open)}–${formatTime(p.close)}`).join(', ');
}

/**
 * Update one location card for the given time: the OPEN/CLOSED badge, the
 * status sentence and the list of today's meal periods.
 *
 * @param {HTMLElement} card - The .dining-card article.
 * @param {Object} location - The matching item from DINING.
 * @param {Date} now - The current time.
 * @returns {void}
 */
function updateCard(card, location, now) {
  const status = getStatus(location, now);

  // Badge: green OPEN or grey CLOSED (both pass AA contrast with white text)
  const badge = card.querySelector('.status-badge');
  badge.textContent = status.isOpen ? 'OPEN' : 'CLOSED';
  badge.className = `badge status-badge ${status.isOpen ? 'text-bg-success' : 'text-bg-secondary'}`;

  card.querySelector('.status-text').textContent = describeStatus(status);

  // Today's meal periods, e.g. "Lunch: 11:00 AM–2:00 PM"
  const list = card.querySelector('.today-hours');
  const periods = periodsFor(location, now);
  if (periods.length === 0) {
    list.replaceChildren(el('li', '', 'Closed today'));
  } else {
    // The ... spreads the array so each <li> is passed as its own argument
    list.replaceChildren(...periods.map((p) =>
      el('li', '', `${p.meal}: ${formatTime(p.open)}–${formatTime(p.close)}`)
    ));
  }
}

/**
 * Fill the weekly hours table body from DINING: one row per location with
 * its Mon–Fri, Saturday and Sunday hours.
 *
 * @param {HTMLElement} tbody - The #hoursTableBody element.
 * @returns {void}
 */
function renderHoursTable(tbody) {
  // periodsFor() picks a schedule from a date, so pass one sample date of
  // each type; any Monday, Saturday and Sunday would work
  const weekday = new Date(2027, 0, 11);
  const saturday = new Date(2027, 0, 16);
  const sunday = new Date(2027, 0, 17);

  tbody.replaceChildren(...DINING.map((location) => {
    const row = el('tr');
    // Row header cell, so screen readers announce the location with each time
    const name = el('th', '', location.name);
    name.scope = 'row';
    row.append(
      name,
      el('td', '', hoursText(periodsFor(location, weekday))),
      el('td', '', hoursText(periodsFor(location, saturday))),
      el('td', '', hoursText(periodsFor(location, sunday)))
    );
    return row;
  }));
}

/**
 * Start the live clock and status badges (refreshed every REFRESH_MS) and
 * build the weekly table. Does nothing on pages without #diningClock.
 *
 * @returns {void}
 */
export function initDiningStatus() {
  const clock = document.getElementById('diningClock');
  const tbody = document.getElementById('hoursTableBody');
  if (!clock) return; // not on the dining page

  // Pair each location in DINING with its card in the HTML (skip any missing card)
  const pairs = DINING
    .map((location) => ({ location, card: document.querySelector(`.dining-card[data-location="${location.id}"]`) }))
    .filter((pair) => pair.card);

  /** Redraw everything that depends on the current time. */
  function refresh() {
    const now = new Date();
    clock.textContent = now.toLocaleTimeString('en-US', {
      weekday: 'long', hour: 'numeric', minute: '2-digit'
    });
    pairs.forEach(({ location, card }) => updateCard(card, location, now));
  }

  refresh();
  setInterval(refresh, REFRESH_MS);
  if (tbody) renderHoursTable(tbody); // the table does not change, so draw it once
}
