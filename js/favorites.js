/**
 * @file favorites.js - favorite (starred) events, saved in the browser with
 * localStorage so they survive a page reload and work across pages.
 * Used by events.js (star buttons, "Favorites only" switch, sidebar list)
 * and home.js (the "Your saved events" count on the home page).
 *
 * Favorites are stored under the key "favoriteEvents" as a JSON array of
 * event ids, e.g. "[1,5,9]". localStorage can only hold strings, which is
 * why the ids go through JSON.stringify / JSON.parse.
 * They are kept in memory too, so starring still works for the current
 * page view even if the browser blocks localStorage (some private modes do).
 */

/** localStorage key the favorite ids are saved under. */
const STORAGE_KEY = 'favoriteEvents';

/**
 * Read the saved ids once, when this module first loads. Anything
 * unexpected (blocked storage, hand-edited or corrupted JSON, non-number
 * ids) falls back to "no favorites" instead of crashing the page.
 *
 * @returns {Set<number>} The saved event ids.
 */
function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) {
      return new Set(saved.filter((id) => typeof id === 'number'));
    }
  } catch (err) {
    // ignore and start with an empty set
  }
  return new Set();
}

// A Set holds each id at most once, so a favorite can't be added twice
const favorites = loadFavorites();

/**
 * Write the current set back to localStorage. Saving is optional: if the
 * browser blocks it, favorites still work until the page is closed.
 *
 * @returns {void}
 */
function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...favorites]));
  } catch (err) {
    // saving failed; favorites still work until the page is closed
  }
}

/**
 * Is this event starred?
 *
 * @param {number} id - Event id from EVENTS.
 * @returns {boolean} True if the event is saved.
 */
export function isFavorite(id) {
  return favorites.has(id);
}

/**
 * Star or un-star an event: add the id if it is missing, remove it if it
 * is there, then save.
 *
 * @param {number} id - Event id from EVENTS.
 * @returns {boolean} The new state: true = now saved, false = now removed.
 */
export function toggleFavorite(id) {
  if (favorites.has(id)) {
    favorites.delete(id);
  } else {
    favorites.add(id);
  }
  saveFavorites();
  return favorites.has(id);
}
