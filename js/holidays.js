// Campus Life Super App - upcoming public holidays (Nager.Date API, no API key)
// Fills two spots:
//   - index.html  #nextHoliday  -> the single next holiday, with a countdown
//   - events.html #holidayList  -> the next few holidays as a list
// Same safety steps as weather.js: loading message, 8-second timeout,
// response.ok check, data-shape check, friendly error with a Retry button.
// Docs: https://date.nager.at/Api

import { el, parseLocalDate } from './utils.js';

// Returns the public holidays for the next 365 days in the US
const HOLIDAYS_URL = 'https://date.nager.at/api/v3/NextPublicHolidays/US';

// How many holidays to list on the events page
const LIST_LENGTH = 5;

// Data-shape check: the API should send an array of objects, each with a
// "YYYY-MM-DD" date string and a localName string (the holiday's name).
function isValidHolidayList(data) {
  return Array.isArray(data) && data.every((holiday) =>
    holiday &&
    typeof holiday.localName === 'string' &&
    typeof holiday.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(holiday.date)
  );
}

// Some US holidays are only observed in certain states. Keep a holiday if it
// is nationwide (global) or if Mississippi ("US-MS") is in its counties list.
function appliesToMississippi(holiday) {
  return holiday.global === true ||
    (Array.isArray(holiday.counties) && holiday.counties.includes('US-MS'));
}

// Fetch, check and filter the holiday list. Throws an Error on any problem.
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
    clearTimeout(timer);
  }
}

// Whole days from today until a "YYYY-MM-DD" date (0 = today)
function daysUntil(isoDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // compare midnight to midnight
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((parseLocalDate(isoDate) - today) / msPerDay);
}

// "Today", "Tomorrow" or "in 18 days"
function countdownText(isoDate) {
  const days = daysUntil(isoDate);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `in ${days} days`;
}

// "Fri, Dec 25"
function formatDate(isoDate) {
  return parseLocalDate(isoDate).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric'
  });
}

// Home page: show only the next holiday
function renderNextHoliday(container, holidays) {
  const next = holidays[0];
  container.replaceChildren(
    el('p', 'mb-0 fw-semibold', next.localName),
    el('p', 'mb-0 small', `${formatDate(next.date)} · ${countdownText(next.date)}`)
  );
}

// Events page: show the next few holidays as a list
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

// Show "Loading", fetch, then draw with renderFn or show the error + Retry.
// Rapid Retry clicks are safe: the button is removed from the page as soon as
// the loading message replaces it, so only one request runs at a time.
async function loadHolidays(container, renderFn) {
  container.replaceChildren(el('p', 'text-muted mb-0', 'Loading holidays…'));

  try {
    const holidays = await fetchHolidays();
    if (holidays.length === 0) {
      container.replaceChildren(el('p', 'text-muted mb-0', 'No upcoming holidays found.'));
      return;
    }
    renderFn(container, holidays);
  } catch (err) {
    console.warn('Holiday request failed:', err);

    const message = el('p', 'mb-2', 'Sorry, we couldn’t load the holiday list right now. Please check your connection and try again.');
    const retry = el('button', 'btn btn-sm btn-outline-primary', 'Try again');
    retry.type = 'button';
    retry.addEventListener('click', () => loadHolidays(container, renderFn));
    container.replaceChildren(message, retry);
  }
}

// Start-up: load into whichever holiday spot exists on this page
export function initHolidays() {
  const nextHoliday = document.getElementById('nextHoliday');
  if (nextHoliday) loadHolidays(nextHoliday, renderNextHoliday);

  const holidayList = document.getElementById('holidayList');
  if (holidayList) loadHolidays(holidayList, renderHolidayList);
}
