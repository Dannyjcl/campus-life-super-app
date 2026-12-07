/**
 * @file events.js - events page (events.html): builds an event card for each
 * item in EVENTS (js/data.js) and lets the user narrow the list with:
 *   - the search box (matches title or location)
 *   - the category chips (All, Academic, Arts, ...)
 *   - the "Favorites only" switch
 * It also handles the ☆ favorite buttons and the "My favorites" sidebar.
 *
 * Pattern: all filters live in one `state` object. Every change updates
 * `state` and calls render(), which rebuilds the list from scratch. That
 * keeps the three filters in sync without special cases.
 */

import { EVENTS } from './data.js';
import { el, parseLocalDate, setActiveChip } from './utils.js';
import { isFavorite, toggleFavorite } from './favorites.js';

/**
 * Set up the events page. Does nothing on other pages (it returns early
 * when #eventList and the filter controls are missing).
 *
 * @returns {void}
 */
export function initEvents() {
  const list = document.getElementById('eventList');
  const searchInput = document.getElementById('eventSearch');
  const chipGroup = document.getElementById('categoryChips');
  const countText = document.getElementById('eventCount');
  if (!list || !searchInput || !chipGroup || !countText) return;

  // Optional pieces: the code below checks for them before using them
  const favoritesSwitch = document.getElementById('favoritesOnly');
  const favoritesList = document.getElementById('favoritesList');

  // Current filter state; all three filters combine
  const state = { query: '', category: 'All', favoritesOnly: false };

  /**
   * Build one event card with DOM methods:
   * [date badge] [category, title, location link] [☆ button]
   *
   * @param {{id: number, title: string, category: string, date: string, location: string}} event
   *   One item from EVENTS.
   * @returns {HTMLElement} The <article> card.
   */
  function buildCard(event) {
    const date = parseLocalDate(event.date);

    const card = el('article', 'card event-card');
    const body = el('div', 'card-body');

    // Calendar-style badge ("NOV" over "19"). Hidden from screen readers
    // because it only repeats the date in a visual format.
    const badge = el('div', 'date-badge');
    badge.setAttribute('aria-hidden', 'true');
    badge.append(
      el('span', '', date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()),
      el('strong', '', String(date.getDate()))
    );

    const info = el('div');
    const link = el('a', '', '\u{1F4CD} ' + event.location + ' → map');
    // Link to the map page. The ?spot= part names the location in a URL-safe
    // way ("Christian Center" -> "christian-center"); map.html does not read
    // it yet (see Future improvements in the README).
    link.href = 'map.html?spot=' + encodeURIComponent(event.location.toLowerCase().replace(/\s+/g, '-'));
    info.append(
      el('span', 'badge text-bg-primary', event.category),
      el('h2', 'h5 mt-1', event.title),
      link
    );

    // Star button: aria-pressed tells screen readers whether it is "on";
    // data-id lets the click handler know which event it belongs to
    const saved = isFavorite(event.id);
    const star = el('button', 'btn btn-sm btn-outline-secondary fav-btn ms-auto align-self-start', saved ? '★' : '☆');
    star.type = 'button';
    star.dataset.id = String(event.id);
    star.setAttribute('aria-pressed', String(saved));
    star.setAttribute('aria-label', `Favorite: ${event.title}`);
    star.title = saved ? 'Remove from favorites' : 'Save to favorites';

    body.append(badge, info, star);
    card.append(body);
    return card;
  }

  /**
   * Sidebar "My favorites": titles + dates of saved events, in date order
   * (EVENTS is already sorted by date).
   *
   * @returns {void}
   */
  function renderFavorites() {
    if (!favoritesList) return;
    const saved = EVENTS.filter((event) => isFavorite(event.id));

    if (saved.length === 0) {
      favoritesList.replaceChildren(el('p', 'mb-0 text-muted', 'No favorites yet. Tap ☆ on an event to save it.'));
      return;
    }

    const ul = el('ul', 'list-unstyled mb-0');
    saved.forEach((event) => {
      const day = parseLocalDate(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      ul.append(el('li', 'mb-1', `${event.title} (${day})`));
    });
    favoritesList.replaceChildren(ul);
  }

  /**
   * Rebuild the event list from the current `state` and update the
   * "Showing X of Y events" count.
   *
   * @returns {void}
   */
  function render() {
    // Ignore spaces at the ends and letter case; an empty search matches everything
    const query = state.query.trim().toLowerCase();

    // An event is shown only if it passes ALL three filters
    const matches = EVENTS.filter((event) => {
      const matchesCategory = state.category === 'All' || event.category === state.category;
      const matchesQuery = !query ||
        event.title.toLowerCase().includes(query) ||
        event.location.toLowerCase().includes(query);
      const matchesFavorites = !state.favoritesOnly || isFavorite(event.id);
      return matchesCategory && matchesQuery && matchesFavorites;
    });

    list.replaceChildren(); // clear the old cards
    if (matches.length === 0) {
      // Friendly empty state; a different hint when the list is empty because
      // "Favorites only" is on and nothing has been starred yet
      const noFavorites = state.favoritesOnly && !EVENTS.some((event) => isFavorite(event.id));
      const message = noFavorites
        ? 'You haven’t saved any events yet. Turn off “Favorites only” and tap ☆ on an event.'
        : 'No events match your search.';
      list.append(el('p', 'text-muted', message));
    } else {
      matches.forEach((event) => list.append(buildCard(event)));
    }

    // aria-live on this element makes screen readers announce the new count
    countText.textContent = `Showing ${matches.length} of ${EVENTS.length} events`;
  }

  // ----- Event listeners -----

  // Filter as the user types
  searchInput.addEventListener('input', (e) => {
    state.query = e.target.value;
    render();
  });

  // One listener on the chip group handles every chip (event delegation):
  // closest('.chip') finds the chip even if the click landed on its text
  chipGroup.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return; // clicked the gap between chips
    state.category = chip.dataset.category;
    setActiveChip(chipGroup, chip);
    render();
  });

  // Star clicks: one listener on the whole list (event delegation), because
  // the cards are rebuilt on every render
  list.addEventListener('click', (e) => {
    const star = e.target.closest('.fav-btn');
    if (!star) return; // the click was somewhere else on a card
    const id = Number(star.dataset.id); // data-* values are always strings
    toggleFavorite(id);
    render();
    renderFavorites();

    // render() replaced the button, so put keyboard focus back on the new one
    // (if the card is still showing; it disappears when "Favorites only" is on)
    const sameStar = list.querySelector(`.fav-btn[data-id="${id}"]`);
    if (sameStar) sameStar.focus();
  });

  // "Favorites only" switch
  if (favoritesSwitch) {
    favoritesSwitch.addEventListener('change', () => {
      state.favoritesOnly = favoritesSwitch.checked;
      render();
    });
  }

  // First draw
  render();
  renderFavorites();
}
