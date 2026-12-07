/**
 * @file map.js - map page (map.html): the list of campus spots, filtered by
 * the category checkboxes and the search box.
 * The map itself is an OpenStreetMap iframe in map.html and needs no
 * JavaScript.
 */

import { SPOTS } from './data.js';
import { el } from './utils.js';

/** Bootstrap badge color class for each spot category. */
const SPOT_BADGE = {
  Study: 'text-bg-primary',
  Dining: 'text-bg-success',
  Athletics: 'text-bg-warning',
  Greek: 'text-bg-info'
};

/**
 * Build the spot list and keep it in sync with the filters.
 * Does nothing on pages without #spotList and #spotSearch.
 *
 * @returns {void}
 */
export function initSpotList() {
  const list = document.getElementById('spotList');
  const searchInput = document.getElementById('spotSearch');
  const countText = document.getElementById('spotCount');
  if (!list || !searchInput) return;

  // One checkbox per category, keyed by the category names used in SPOTS
  const checkboxes = {
    Study: document.getElementById('catStudy'),
    Dining: document.getElementById('catDining'),
    Athletics: document.getElementById('catAthletics'),
    Greek: document.getElementById('catGreek')
  };

  /**
   * Redraw the list: keep spots whose category box is checked AND whose
   * name contains the search text (an empty search matches everything).
   * @returns {void}
   */
  function render() {
    const query = searchInput.value.trim().toLowerCase();

    const matches = SPOTS.filter((spot) => {
      const categoryOn = checkboxes[spot.category] && checkboxes[spot.category].checked;
      return categoryOn && spot.name.toLowerCase().includes(query);
    });

    // aria-live on #spotCount makes screen readers announce the new count
    if (countText) countText.textContent = `Showing ${matches.length} of ${SPOTS.length} spots`;

    list.replaceChildren(); // clear the old list
    if (matches.length === 0) {
      list.append(el('li', 'list-group-item text-muted', 'No spots match your filters.'));
      return;
    }
    matches.forEach((spot) => {
      const row = el('li', 'list-group-item');
      row.append(el('span', 'badge me-2 ' + SPOT_BADGE[spot.category], spot.category), spot.name);
      list.append(row);
    });
  }

  // Redraw while typing and whenever a checkbox changes
  searchInput.addEventListener('input', render);
  Object.values(checkboxes).forEach((box) => {
    if (box) box.addEventListener('change', render);
  });

  render(); // first draw
}
