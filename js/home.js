/**
 * @file home.js - small home page (index.html) features:
 *   - today's date under the greeting
 *   - the "Your saved events" count
 *   - the live "Next meal" countdown for the dining hall
 * (The weather and next-holiday widgets have their own files:
 *  weather.js and holidays.js.)
 */

import { EVENTS, DINING } from './data.js';
import { isFavorite } from './favorites.js';
import { getStatus, describeStatus } from './hours.js';

/**
 * Write today's date (e.g. "Monday, Dec 7") into #todayDate.
 * Does nothing on pages without that element.
 *
 * @returns {void}
 */
export function initTodayDate() {
  const target = document.getElementById('todayDate');
  if (!target) return;
  target.textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'short', day: 'numeric'
  });
}

/**
 * Show how many events the user has starred on the events page, in the
 * "Your saved events" card (#savedCount).
 *
 * @returns {void}
 */
export function initSavedCount() {
  const target = document.getElementById('savedCount');
  if (!target) return;

  // Count only ids that still match an event in data.js (an event that was
  // removed from the data could still be in someone's saved list)
  const count = EVENTS.filter((event) => isFavorite(event.id)).length;

  if (count === 0) {
    target.textContent = 'No saved events yet. Tap ☆ on any event.';
  } else {
    // Add an "s" for anything other than exactly 1 event
    target.textContent = `You have ${count} saved event${count === 1 ? '' : 's'}.`;
  }
}

/**
 * Show the dining hall's live status in the "Next meal" card
 * (#mealCountdown), e.g. "Dining hall: Open for Lunch, closes in 1h 20m".
 * Refreshes every 30 seconds so the countdown stays current.
 *
 * @returns {void}
 */
export function initMealCountdown() {
  const target = document.getElementById('mealCountdown');
  const diningHall = DINING.find((location) => location.id === 'dining-hall');
  if (!target || !diningHall) return;

  /** Recalculate the status for the current time and show it. */
  function refresh() {
    target.textContent = `Dining hall: ${describeStatus(getStatus(diningHall, new Date()))}`;
  }
  refresh();
  setInterval(refresh, 30 * 1000);
}
