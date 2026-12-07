/**
 * @file data.js - all of the app's content (sample entries, not an official
 * Millsaps schedule). Kept separate from the logic files after peer code
 * review: to add an event, a campus spot or dining hours, edit only this file.
 *
 * Each array is exported; the modules that need one import it:
 *   EVENTS -> events.js, home.js     SPOTS -> map.js
 *   DINING -> dining.js, home.js
 * Stored as plain JS arrays (not a .json file) so other modules can import
 * them directly with no extra network request.
 */

/* ==========================================================================
   EVENTS - shown on events.html (search, category chips, favorites)
   Fields:
     id        unique number (favorites are saved by id, so never reuse one)
     title     event name
     category  must match a chip's data-category in events.html
     date      "YYYY-MM-DD" (parsed as a local date by parseLocalDate)
     location  place name, shown on the card and used in the map link
   Keep the list in date order; the page shows it in this order.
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
   Fields:
     id        URL-safe name ("dining-hall")
     name      shown in the list and matched by the search box
     category  one of the checkbox groups: Study, Dining, Athletics, Greek
   ========================================================================== */
export const SPOTS = [
  { id: 'millsaps-wilson-library', name: 'Millsaps-Wilson Library', category: 'Study' },
  { id: 'ford-academic-complex',   name: 'Ford Academic Complex',   category: 'Study' },
  { id: 'dining-hall',             name: 'Dining hall',             category: 'Dining' },
  { id: 'cafe',                    name: 'Cafe',                    category: 'Dining' },
  { id: 'harper-davis-field',      name: 'Harper Davis Field',      category: 'Athletics' },
  { id: 'greek-houses',            name: 'Greek houses',            category: 'Greek' }
];

/* ==========================================================================
   DINING - hours for dining.html (live open/closed status, weekly table)
   and the "Next meal" card on index.html.
   SAMPLE HOURS, not the official Millsaps schedule.
   Fields:
     id     must match the card's data-location attribute in dining.html
     name   shown in the weekly hours table
     hours  one list of meal periods per schedule: weekday (Mon-Fri),
            saturday and sunday. Each period is { meal, open, close }.
   Times are 24-hour "HH:MM" strings; an empty list means closed all day.
   Each location's meal names must match its data-meals attribute in
   dining.html so the meal filter chips stay accurate.
   ========================================================================== */
export const DINING = [
  {
    id: 'dining-hall',
    name: 'Dining hall',
    hours: {
      weekday: [
        { meal: 'Breakfast', open: '07:00', close: '09:30' },
        { meal: 'Lunch', open: '11:00', close: '14:00' },
        { meal: 'Dinner', open: '17:00', close: '19:30' }
      ],
      saturday: [
        { meal: 'Lunch', open: '10:30', close: '13:30' },
        { meal: 'Dinner', open: '17:00', close: '19:00' }
      ],
      sunday: [
        { meal: 'Lunch', open: '10:30', close: '13:30' },
        { meal: 'Dinner', open: '17:00', close: '19:00' }
      ]
    }
  },
  {
    id: 'cafe',
    name: 'Cafe',
    hours: {
      weekday: [
        { meal: 'Lunch', open: '11:00', close: '14:00' },
        { meal: 'Dinner', open: '17:00', close: '20:00' }
      ],
      saturday: [
        { meal: 'Lunch', open: '11:00', close: '14:00' }
      ],
      sunday: []
    }
  },
  {
    id: 'grab-and-go',
    name: 'Grab & go',
    hours: {
      weekday: [
        { meal: 'Breakfast', open: '07:30', close: '10:00' },
        { meal: 'Late night', open: '21:00', close: '23:30' }
      ],
      saturday: [
        { meal: 'Late night', open: '21:00', close: '23:30' }
      ],
      sunday: [
        { meal: 'Late night', open: '21:00', close: '23:30' }
      ]
    }
  }
];
