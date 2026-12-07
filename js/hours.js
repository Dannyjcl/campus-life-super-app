/**
 * @file hours.js - opening-hours math for the DINING data in data.js.
 * Shared by dining.js (status badges, weekly table) and home.js (next-meal
 * card).
 *
 * Every function takes the time as a parameter (`now` or `date`) instead of
 * reading the clock itself, which makes them easy to test with any date
 * (for example "what does it say at 2:00 PM on a Saturday?").
 *
 * Times in the data are "HH:MM" strings; toMinutes() turns them into
 * "minutes after midnight" numbers so they can be compared with < and >.
 */

/** Weekday names, indexed like Date.getDay() (0 = Sunday). */
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Which of a location's schedules applies on a date.
 *
 * @param {Date} date - Any date.
 * @returns {'weekday'|'saturday'|'sunday'} Key into location.hours.
 */
function scheduleKey(date) {
  const day = date.getDay(); // 0 = Sunday ... 6 = Saturday
  if (day === 0) return 'sunday';
  if (day === 6) return 'saturday';
  return 'weekday';
}

/**
 * Convert a clock time to minutes after midnight.
 *
 * @param {string} time - 24-hour "HH:MM", e.g. "07:30".
 * @returns {number} e.g. 450 (7 × 60 + 30).
 */
function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Convert a 24-hour time to a 12-hour time for display.
 *
 * @param {string} time - 24-hour "HH:MM", e.g. "17:00".
 * @returns {string} e.g. "5:00 PM" (and "12:00 PM" for noon, "12:00 AM" for midnight).
 */
export function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

/**
 * Format a number of minutes as hours and minutes.
 *
 * @param {number} totalMinutes - e.g. 80.
 * @returns {string} 80 -> "1h 20m", 180 -> "3h", 45 -> "45m".
 */
export function formatDuration(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

/**
 * A location's meal periods on a given date.
 *
 * @param {Object} location - One item from DINING.
 * @param {Date} date - The day to look up.
 * @returns {{meal: string, open: string, close: string}[]} That day's periods
 *   (an empty array means closed all day).
 */
export function periodsFor(location, date) {
  return location.hours[scheduleKey(date)];
}

/**
 * Is a location open at a given time, and if not, when does it open next?
 *
 * @param {Object} location - One item from DINING.
 * @param {Date} now - The time to check.
 * @returns {Object} One of three shapes:
 *   { isOpen: true,  meal, closesIn }           closesIn = minutes until closing
 *   { isOpen: false, meal, opensAt, dayLabel }  dayLabel = 'today', 'tomorrow' or a weekday name
 *   { isOpen: false, meal: null }               no hours at all in the next week
 */
export function getStatus(location, now) {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  // 1. Is a meal period happening right now? (open time included, close time excluded)
  for (const period of periodsFor(location, now)) {
    const open = toMinutes(period.open);
    const close = toMinutes(period.close);
    if (nowMinutes >= open && nowMinutes < close) {
      return { isOpen: true, meal: period.meal, closesIn: close - nowMinutes };
    }
  }

  // 2. Closed: look for the next opening, starting later today and then
  //    checking each of the next 7 days in order
  for (let offset = 0; offset <= 7; offset++) {
    const day = new Date(now);
    day.setDate(now.getDate() + offset);

    const next = periodsFor(location, day).find((period) =>
      offset > 0 || toMinutes(period.open) > nowMinutes
    );
    if (next) {
      let dayLabel = DAY_NAMES[day.getDay()];
      if (offset === 0) dayLabel = 'today';
      if (offset === 1) dayLabel = 'tomorrow';
      return { isOpen: false, meal: next.meal, opensAt: next.open, dayLabel };
    }
  }

  return { isOpen: false, meal: null };
}

/**
 * Turn a getStatus() result into one sentence for the page.
 *
 * @param {Object} status - Result of getStatus().
 * @returns {string} e.g. "Open for Lunch, closes in 1h 20m" or
 *   "Closed, opens tomorrow at 7:00 AM for Breakfast".
 */
export function describeStatus(status) {
  if (status.isOpen) {
    return `Open for ${status.meal}, closes in ${formatDuration(status.closesIn)}`;
  }
  if (!status.meal) {
    return 'Closed (no upcoming hours)';
  }
  const when = status.dayLabel === 'today' ? '' : ` ${status.dayLabel}`;
  return `Closed, opens${when} at ${formatTime(status.opensAt)} for ${status.meal}`;
}
