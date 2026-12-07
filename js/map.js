// Campus Life Super App - map page: filterable list of campus spots

import { SPOTS } from './data.js';
import { el } from './utils.js';

// Bootstrap badge color for each spot category
const SPOT_BADGE = {
  Study: 'text-bg-primary',
  Dining: 'text-bg-success',
  Athletics: 'text-bg-warning',
  Greek: 'text-bg-info'
};

/* ==========================================================================
   MAP PAGE: filterable spot list (category checkboxes + name search)
   The map itself is an OpenStreetMap iframe in map.html (no JS needed).
   ========================================================================== */
export function initSpotList() {
  const list = document.getElementById('spotList');
  const searchInput = document.getElementById('spotSearch');
  const countText = document.getElementById('spotCount');
  if (!list || !searchInput) return;

  // Checkbox ids map to the category names used in SPOTS
  const checkboxes = {
    Study: document.getElementById('catStudy'),
    Dining: document.getElementById('catDining'),
    Athletics: document.getElementById('catAthletics'),
    Greek: document.getElementById('catGreek')
  };

  function render() {
    const query = searchInput.value.trim().toLowerCase();

    const matches = SPOTS.filter((spot) => {
      const categoryOn = checkboxes[spot.category] && checkboxes[spot.category].checked;
      return categoryOn && spot.name.toLowerCase().includes(query);
    });

    // aria-live on #spotCount makes screen readers announce the new count
    if (countText) countText.textContent = `Showing ${matches.length} of ${SPOTS.length} spots`;

    list.replaceChildren();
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

  searchInput.addEventListener('input', render);
  Object.values(checkboxes).forEach((box) => {
    if (box) box.addEventListener('change', render);
  });

  render();
}
