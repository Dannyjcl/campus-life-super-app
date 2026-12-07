// Campus Life Super App - dining page: meal-type filter chips, live clock,
// open/closed status on each card, and the weekly hours table

import { DINING } from './data.js';
import { el, setActiveChip } from './utils.js';
import { getStatus, describeStatus, periodsFor, formatTime } from './hours.js';

// How often the clock and open/closed badges refresh (30 seconds)
const REFRESH_MS = 30 * 1000;

/* ==========================================================================
   Meal-type filter (shows only cards serving that meal)
   Each card lists its meals in data-meals, e.g. data-meals="lunch dinner".
   ========================================================================== */
export function initMealFilter() {
  const chipGroup = document.getElementById('mealChips');
  if (!chipGroup) return;
  const cards = document.querySelectorAll('.dining-card');
  const countText = document.getElementById('mealCount');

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
      const shown = [...cards].filter((card) => !card.hidden).length;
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
   Live status: clock, OPEN/CLOSED badge and today's hours on each card
   ========================================================================== */

// "08:00"-"10:00" style list of a location's meal periods for one day
function hoursText(periods) {
  if (periods.length === 0) return 'Closed';
  return periods.map((p) => `${formatTime(p.open)}–${formatTime(p.close)}`).join(', ');
}

// Update one card (matched by its data-location attribute) for the given time
function updateCard(card, location, now) {
  const status = getStatus(location, now);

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
    list.replaceChildren(...periods.map((p) =>
      el('li', '', `${p.meal}: ${formatTime(p.open)}–${formatTime(p.close)}`)
    ));
  }
}

// Fill the weekly hours table body from DINING (one row per location)
function renderHoursTable(tbody) {
  // Any date that falls on each schedule type works; these are Mon, Sat, Sun
  const weekday = new Date(2027, 0, 11);
  const saturday = new Date(2027, 0, 16);
  const sunday = new Date(2027, 0, 17);

  tbody.replaceChildren(...DINING.map((location) => {
    const row = el('tr');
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

export function initDiningStatus() {
  const clock = document.getElementById('diningClock');
  const tbody = document.getElementById('hoursTableBody');
  if (!clock) return; // not on the dining page

  // Pair each location in DINING with its card in the HTML (skip any missing card)
  const pairs = DINING
    .map((location) => ({ location, card: document.querySelector(`.dining-card[data-location="${location.id}"]`) }))
    .filter((pair) => pair.card);

  // Redraw everything that depends on the current time
  function refresh() {
    const now = new Date();
    clock.textContent = now.toLocaleTimeString('en-US', {
      weekday: 'long', hour: 'numeric', minute: '2-digit'
    });
    pairs.forEach(({ location, card }) => updateCard(card, location, now));
  }

  refresh();
  setInterval(refresh, REFRESH_MS);
  if (tbody) renderHoursTable(tbody);
}
