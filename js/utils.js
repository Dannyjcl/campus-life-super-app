// Campus Life Super App - small shared helpers
// Imported by the feature modules (events.js, map.js, dining.js, weather.js).

/* ==========================================================================
   2. SMALL HELPERS
   ========================================================================== */
// Build an element with optional class and text (textContent keeps data safe from HTML injection)
export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Turn "2026-11-19" into a local Date (new Date("2026-11-19") would be read as UTC and can shift a day)
export function parseLocalDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// Mark one chip in a group as selected (visual class + aria-pressed for screen readers)
export function setActiveChip(group, activeChip) {
  group.querySelectorAll('.chip').forEach((chip) => {
    const isActive = chip === activeChip;
    chip.classList.toggle('active', isActive);
    chip.setAttribute('aria-pressed', String(isActive));
  });
}
