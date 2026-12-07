// Campus Life Super App - content data (sample entries, not an official schedule)
// Kept separate from the logic files: to add an event or a campus spot,
// edit only this file.
// Both arrays are exported; events.js and map.js import the one they need.

/* ==========================================================================
   EVENTS - shown on events.html (search + category filter)
   Stored as plain JS arrays and exported, so other modules can import them
   directly with no extra network request.
   date uses "YYYY-MM-DD" so it can be parsed as a local date.
   ========================================================================== */
export const EVENTS = [
  { id: 1, title: 'Honors Convocation',      category: 'Academic',   date: '2026-11-19', location: 'Christian Center' },
  { id: 2, title: 'Fall Choir Concert',      category: 'Arts',       date: '2026-11-20', location: 'Christian Center' },
  { id: 3, title: 'Home Football Game',      category: 'Athletics',  date: '2026-11-21', location: 'Harper Davis Field' },
  { id: 4, title: 'Greek Philanthropy Night', category: 'Greek Life', date: '2026-11-22', location: 'Greek houses' },
  { id: 5, title: 'Study Break Social',      category: 'Social',     date: '2026-11-23', location: 'Millsaps-Wilson Library' },
  { id: 6, title: 'Finals Study Session',    category: 'Academic',   date: '2026-11-30', location: 'Ford Academic Complex' },
  { id: 7, title: 'Student Art Gallery Opening', category: 'Arts',   date: '2026-12-02', location: 'Christian Center' },
  { id: 8, title: 'Intramural Kickball',     category: 'Athletics',  date: '2026-12-03', location: 'Harper Davis Field' },
  { id: 9, title: 'Return to Campus: Spring Classes Begin', category: 'Academic', date: '2027-01-11', location: 'Millsaps campus' }
];

/* ==========================================================================
   SPOTS - shown in the map.html spot list (category checkboxes + search)
   category must match one of the checkbox groups: Study, Dining, Athletics, Greek
   ========================================================================== */
export const SPOTS = [
  { id: 'millsaps-wilson-library', name: 'Millsaps-Wilson Library', category: 'Study' },
  { id: 'ford-academic-complex',   name: 'Ford Academic Complex',   category: 'Study' },
  { id: 'dining-hall',             name: 'Dining hall',             category: 'Dining' },
  { id: 'cafe',                    name: 'Cafe',                    category: 'Dining' },
  { id: 'harper-davis-field',      name: 'Harper Davis Field',      category: 'Athletics' },
  { id: 'greek-houses',            name: 'Greek houses',            category: 'Greek' }
];
