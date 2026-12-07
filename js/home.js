// Campus Life Super App - home page extras: today's date and saved-event count

import { EVENTS } from './data.js';
import { isFavorite } from './favorites.js';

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
