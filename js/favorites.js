// Campus Life Super App - favorite events, saved in the browser (localStorage)
// Used by events.js (star buttons, "Favorites only" switch, sidebar list)
// and home.js (the "Your saved events" count on the home page).
//
// Favorites are stored as a JSON array of event ids, e.g. "[1,5,9]".
// They are kept in memory too, so starring still works for the current
// page view even if the browser blocks localStorage (some private modes do).

const STORAGE_KEY = 'favoriteEvents';

// Read the saved ids once when this module loads. Anything unexpected
// (blocked storage, hand-edited or corrupted JSON) falls back to "no favorites".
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

// Write the current set back to localStorage (optional: may be blocked)
function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...favorites]));
  } catch (err) {
    // saving failed; favorites still work until the page is closed
  }
}

// True if the event with this id is saved
export function isFavorite(id) {
  return favorites.has(id);
}

// Add the id if missing, remove it if present. Returns the new state (true = saved).
export function toggleFavorite(id) {
  if (favorites.has(id)) {
    favorites.delete(id);
  } else {
    favorites.add(id);
  }
  saveFavorites();
  return favorites.has(id);
}
