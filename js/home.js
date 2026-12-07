// Campus Life Super App - home page extras: today's date, saved-event count
// and the next-meal countdown

import { EVENTS, DINING } from './data.js';
import { isFavorite } from './favorites.js';
import { getStatus, describeStatus } from './hours.js';

export function initTodayDate() {
  const target = document.getElementById('todayDate');
  if (!target) return;
  target.textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'short', day: 'numeric'
  });
}

// "Your saved events" card: how many events are starred on the events page
export function initSavedCount() {
  const target = document.getElementById('savedCount');
  if (!target) return;
  // Count only ids that still match an event in data.js
  const count = EVENTS.filter((event) => isFavorite(event.id)).length;
  if (count === 0) {
    target.textContent = 'No saved events yet. Tap ☆ on any event.';
  } else {
    target.textContent = `You have ${count} saved event${count === 1 ? '' : 's'}.`;
  }
}

// "Next meal" card: the dining hall's live status, refreshed every 30 seconds
export function initMealCountdown() {
  const target = document.getElementById('mealCountdown');
  const diningHall = DINING.find((location) => location.id === 'dining-hall');
  if (!target || !diningHall) return;

  function refresh() {
    target.textContent = `Dining hall: ${describeStatus(getStatus(diningHall, new Date()))}`;
  }
  refresh();
  setInterval(refresh, 30 * 1000);
}
