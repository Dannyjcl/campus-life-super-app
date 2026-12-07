// Campus Life Super App - events page: render cards, search and category filter

import { EVENTS } from './data.js';
import { el, parseLocalDate, setActiveChip } from './utils.js';

/* ==========================================================================
   5. EVENTS PAGE: render cards from EVENTS, then search + category filter
   ========================================================================== */
export function initEvents() {
  const list = document.getElementById('eventList');
  const searchInput = document.getElementById('eventSearch');
  const chipGroup = document.getElementById('categoryChips');
  const countText = document.getElementById('eventCount');
  if (!list || !searchInput || !chipGroup || !countText) return;

  // Current filter state; both filters combine
  const state = { query: '', category: 'All' };

  // Build one event card with DOM methods
  function buildCard(event) {
    const date = parseLocalDate(event.date);

    const card = el('article', 'card event-card');
    const body = el('div', 'card-body');

    const badge = el('div', 'date-badge');
    badge.setAttribute('aria-hidden', 'true');
    badge.append(
      el('span', '', date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()),
      el('strong', '', String(date.getDate()))
    );

    const info = el('div');
    const link = el('a', '', '\u{1F4CD} ' + event.location + ' → map');
    // Link to the map page; map.html will use ?spot=... once the map is built
    link.href = 'map.html?spot=' + encodeURIComponent(event.location.toLowerCase().replace(/\s+/g, '-'));
    info.append(
      el('span', 'badge text-bg-primary', event.category),
      el('h2', 'h5 mt-1', event.title),
      link
    );

    body.append(badge, info);
    card.append(body);
    return card;
  }

  // Re-render the list from the current filter state
  function render() {
    const query = state.query.trim().toLowerCase();

    const matches = EVENTS.filter((event) => {
      const matchesCategory = state.category === 'All' || event.category === state.category;
      const matchesQuery = !query ||
        event.title.toLowerCase().includes(query) ||
        event.location.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    list.replaceChildren();
    if (matches.length === 0) {
      // Friendly empty state
      list.append(el('p', 'text-muted', 'No events match your search.'));
    } else {
      matches.forEach((event) => list.append(buildCard(event)));
    }

    // aria-live on this element makes screen readers announce the new count
    countText.textContent = `Showing ${matches.length} of ${EVENTS.length} events`;
  }

  // Filter as the user types
  searchInput.addEventListener('input', (e) => {
    state.query = e.target.value;
    render();
  });

  // One listener on the chip group handles every chip (event delegation)
  chipGroup.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    state.category = chip.dataset.category;
    setActiveChip(chipGroup, chip);
    render();
  });

  render();

  // TODO (In progress): favorites (star button + localStorage) and the
  // Nager.Date holidays list.
}
