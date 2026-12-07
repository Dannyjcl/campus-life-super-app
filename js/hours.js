// Campus Life Super App - opening-hours math for the DINING data in data.js
// Shared by dining.js (status badges, weekly table) and home.js (next-meal card).
// Every function takes the current time as a parameter (`now`) instead of
// reading the clock itself, which keeps them easy to test with any date.

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Which schedule a date uses: 'weekday', 'saturday' or 'sunday'
function scheduleKey(date) {
  const day = date.getDay(); // 0 = Sunday ... 6 = Saturday
  if (day === 0) return 'sunday';
  if (day === 6) return 'saturday';
  return 'weekday';
}

// "07:30" -> 450 (minutes after midnight), so times can be compared as numbers
function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

// "17:00" -> "5:00 PM"
export function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

// 80 -> "1h 20m", 180 -> "3h", 45 -> "45m"
export function formatDuration(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

// The list of meal periods a location has on the given date
export function periodsFor(location, date) {
  return location.hours[scheduleKey(date)];
}

// Is the location open right now? Returns one of:
//   { isOpen: true,  meal, closesIn }            closesIn = minutes until closing
//   { isOpen: false, meal, opensAt, dayLabel }   dayLabel = 'today', 'tomorrow' or a weekday name
//   { isOpen: false, meal: null }                no hours at all in the next week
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

// Turn a getStatus() result into one readable sentence for the page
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
