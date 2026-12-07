// Campus Life Super App - dining page: meal-type filter chips

import { setActiveChip } from './utils.js';

/* ==========================================================================
   7. DINING PAGE: meal-type filter (shows only cards serving that meal)
   Each card lists its meals in data-meals, e.g. data-meals="lunch dinner".
   ========================================================================== */
export function initMealFilter() {
  const chipGroup = document.getElementById('mealChips');
  if (!chipGroup) return;
  const cards = document.querySelectorAll('.dining-card');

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
  });

  // TODO (In progress): live clock and OPEN / CLOSED status from today's hours.
}
