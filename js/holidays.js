/**
 * @file holidays.js - upcoming US public holidays from the free Nager.Date
 * API (no API key needed). Docs: https://date.nager.at/Api
 *
 * Fills two spots:
 *   - index.html  #nextHoliday : the single next holiday, with a countdown
 *   - events.html #holidayList : the next few holidays as a list
 *
 * How the API call works (same safety steps as weather.js):
 *   1. loadHolidays() shows "Loading holidays…" right away.
 *   2. fetchHolidays() requests HOLIDAYS_URL with an 8-second timeout.
 *   3. It checks response.ok, parses the JSON, checks its shape with
 *      isValidHolidayList(), and keeps only holidays observed in Mississippi.
 *   4. A render function (one per page) draws the result.
 *   5. If any step throws, loadHolidays() shows a friendly message with a
 *      "Try again" button.
 */

import { el, parseLocalDate } from './utils.js';

/** Returns the US public holidays for the next 365 days, soonest first. */
const HOLIDAYS_URL = 'https://date.nager.at/api/v3/NextPublicHolidays/US';

/** How many holidays to list on the events page. */
const LIST_LENGTH = 5;

/**
 * Data-shape check: the API should send an array of objects, each with a
 * "YYYY-MM-DD" date string and a localName string (the holiday's name).
 * The regular expression /^\d{4}-\d{2}-\d{2}$/ means "exactly 4 digits,
 * dash, 2 digits, dash, 2 digits".
 *
 * @param {*} data - Parsed JSON from Nager.Date.
 * @returns {boolean} True if every item has a valid date and name.
 */
function isValidHolidayList(data) {
  return Array.isArray(data) && data.every((holiday) =>
    holiday &&
    typeof holiday.localName === 'string' &&
    typeof holiday.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(holiday.date)
  );
}

/**
 * Some US holidays are only observed in certain states. Keep a holiday if
 * it is nationwide (global) or if Mississippi ("US-MS") is in its list of
 * states (the API calls that field "counties").
 *
 * @param {Object} holiday - One item from the API response.
 * @returns {boolean} True if the holiday applies in Mississippi.
 */
function appliesToMississippi(holiday) {
  return holiday.global === true ||
    (Array.isArray(holiday.counties) && holiday.counties.includes('US-MS'));
}

/**
 * Request the holiday list, check it, and filter it to Mississippi.
 *
 * @async
 * @returns {Promise<Object[]>} Holidays ({ date, localName, ... }), soonest first.
 * @throws {Error} On timeout, network failure, an HTTP error status, or
 *   data in an unexpected shape.
 */
async function fetchHolidays() {
  // Cancel the request if it takes longer than 8 seconds
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(HOLIDAYS_URL, { signal: controller.signal });

    // HTTP errors (404, 500...) do not make fetch() fail on their own
    if (!response.ok) {
      throw new Error(`Holiday service returned HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!isValidHolidayList(data)) {
      throw new Error('Holiday data was in an unexpected format');
    }
    return data.filter(appliesToMississippi);
  } finally {
    // Always clear the timer, whether the request worked or failed
    clearTimeout(timer);
  }
}

/**
 * Count whole days from today until a date.
 *
 * @param {string} isoDate - Date like "2026-12-25".
 * @returns {number} 0 for today, 1 for tomorrow, and so on.
 */
function daysUntil(isoDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // compare midnight to midnight
  const msPerDay = 24 * 60 * 60 * 1000;
  // Subtracting two Dates gives milliseconds; Math.round absorbs the extra or
  // missing hour on daylight-saving change days
  return Math.round((parseLocalDate(isoDate) - today) / msPerDay);
}

/**
 * Friendly countdown text for a date.
 *
 * @param {string} isoDate - Date like "2026-12-25".
 * @returns {string} "Today", "Tomorrow" or "in 18 days".
 */
function countdownText(isoDate) {
  const days = daysUntil(isoDate);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `in ${days} days`;
}

/**
 * Short readable date.
 *
 * @param {string} isoDate - Date like "2026-12-25".
 * @returns {string} e.g. "Fri, Dec 25".
 */
function formatDate(isoDate) {
  return parseLocalDate(isoDate).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric'
  });
}

/**
 * Home page version: show only the next holiday (name + date + countdown).
 *
 * @param {HTMLElement} container - The #nextHoliday element.
 * @param {Object[]} holidays - Non-empty list from fetchHolidays().
 * @returns {void}
 */
function renderNextHoliday(container, holidays) {
  const next = holidays[0];
  container.replaceChildren(
    el('p', 'mb-0 fw-semibold', next.localName),
    el('p', 'mb-0 small', `${formatDate(next.date)} · ${countdownText(next.date)}`)
  );
}

/**
 * Events page version: show the next LIST_LENGTH holidays as a list.
 *
 * @param {HTMLElement} container - The #holidayList element.
 * @param {Object[]} holidays - Non-empty list from fetchHolidays().
 * @returns {void}
 */
function renderHolidayList(container, holidays) {
  const list = el('ul', 'list-unstyled mb-0');
  holidays.slice(0, LIST_LENGTH).forEach((holiday) => {
    const item = el('li', 'mb-2');
    item.append(
      el('strong', 'd-block', holiday.localName),
      el('span', 'small', `${formatDate(holiday.date)} · ${countdownText(holiday.date)}`)
    );
    list.append(item);
  });
  container.replaceChildren(list);
}

/**
 * Show the loading state, fetch, then draw with renderFn, or show the error
 * message and a "Try again" button that runs this function again.
 * Passing the render function in lets both pages share this one loader.
 * Rapid Retry clicks are safe: the button is removed from the page as soon
 * as the loading message replaces it, so only one request runs at a time.
 *
 * @async
 * @param {HTMLElement} container - Where to show the result.
 * @param {function(HTMLElement, Object[]): void} renderFn - Draws the holidays.
 * @returns {Promise<void>}
 */
async function loadHolidays(container, renderFn) {
  container.replaceChildren(el('p', 'text-muted mb-0', 'Loading holidays…'));

  try {
    const holidays = await fetchHolidays();
    // Edge case: a valid but empty list
    if (holidays.length === 0) {
      container.replaceChildren(el('p', 'text-muted mb-0', 'No upcoming holidays found.'));
      return;
    }
    renderFn(container, holidays);
  } catch (err) {
    // Log the technical detail for debugging; show the user something friendly
    console.warn('Holiday request failed:', err);

    const message = el('p', 'mb-2', 'Sorry, we couldn’t load the holiday list right now. Please check your connection and try again.');
    const retry = el('button', 'btn btn-sm btn-outline-primary', 'Try again');
    retry.type = 'button';
    retry.addEventListener('click', () => loadHolidays(container, renderFn));
    container.replaceChildren(message, retry);
  }
}

/**
 * Start-up: load holidays into whichever holiday spot exists on this page
 * (#nextHoliday on the home page, #holidayList on the events page).
 *
 * @returns {void}
 */
export function initHolidays() {
  const nextHoliday = document.getElementById('nextHoliday');
  if (nextHoliday) loadHolidays(nextHoliday, renderNextHoliday);

  const holidayList = document.getElementById('holidayList');
  if (holidayList) loadHolidays(holidayList, renderHolidayList);
}
