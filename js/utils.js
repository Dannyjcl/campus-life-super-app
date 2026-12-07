/**
 * @file utils.js - small helper functions shared by the feature modules
 * (events.js, map.js, dining.js, weather.js, holidays.js).
 * None of these touch a specific page; they only build or update elements
 * they are given.
 */

/**
 * Create an HTML element with an optional class and text.
 * The text is set with textContent (never innerHTML), so any "<" or ">" in
 * the data shows up as plain characters instead of being run as HTML. That
 * keeps the page safe even if an API returns unexpected text.
 *
 * @param {string} tag - Tag name, e.g. 'p', 'li', 'button'.
 * @param {string} [className] - Space-separated CSS classes (optional).
 * @param {string} [text] - Text to put inside the element (optional).
 * @returns {HTMLElement} The new element (not yet added to the page).
 * @example el('span', 'badge text-bg-primary', 'Arts')
 */
export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * Turn a "YYYY-MM-DD" string into a Date at midnight LOCAL time.
 * new Date("2026-11-19") would be read as midnight UTC, which is the evening
 * before in Mississippi and would show the wrong day, so the parts are split
 * out and passed to new Date(year, monthIndex, day) instead.
 *
 * @param {string} isoDate - Date like "2026-11-19".
 * @returns {Date} That date at 00:00 local time.
 */
export function parseLocalDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day); // months count from 0 in JavaScript
}

/**
 * Mark one filter chip in a group as selected and all the others as not
 * selected. Updates both the look (the "active" class) and aria-pressed, so
 * screen readers announce which chip is on.
 *
 * @param {HTMLElement} group - The element that contains the .chip buttons.
 * @param {HTMLElement} activeChip - The chip that was just clicked.
 * @returns {void}
 */
export function setActiveChip(group, activeChip) {
  group.querySelectorAll('.chip').forEach((chip) => {
    const isActive = chip === activeChip;
    chip.classList.toggle('active', isActive);
    chip.setAttribute('aria-pressed', String(isActive));
  });
}
