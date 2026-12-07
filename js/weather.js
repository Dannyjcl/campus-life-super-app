/**
 * @file weather.js - live weather widget on the home page (#weather), using
 * the free Open-Meteo forecast API (no API key needed).
 * Docs: https://open-meteo.com/en/docs
 *
 * How the API call works:
 *   1. loadWeather() shows "Loading weather…" right away.
 *   2. fetchWeather() requests WEATHER_URL with an 8-second timeout.
 *   3. It checks response.ok (HTTP errors like 500 do not make fetch fail
 *      on their own), parses the JSON, and checks its shape with
 *      isValidWeather() (added after peer code review).
 *   4. renderWeather() builds the current conditions + 3-day forecast.
 *   5. If any step throws, loadWeather() catches it and shows a friendly
 *      message with a "Try again" button instead of a blank widget.
 */

import { el, parseLocalDate } from './utils.js';

/** Jackson, MS coordinates (from the wireframe). */
const JACKSON = { latitude: 32.32, longitude: -90.18 };

/**
 * Request URL. Asks for: current temperature + weather code, and daily
 * weather code + high + low, in Fahrenheit, in Central time.
 * forecast_days=4 returns today plus the next 3 days.
 */
const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast' +
  `?latitude=${JACKSON.latitude}&longitude=${JACKSON.longitude}` +
  '&current=temperature_2m,weather_code' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
  '&temperature_unit=fahrenheit&timezone=America%2FChicago&forecast_days=4';

/**
 * Translate an Open-Meteo weather code (the international WMO code number)
 * into a short description and an emoji icon.
 *
 * @param {number} code - WMO weather code, e.g. 0 = clear, 61 = rain.
 * @returns {{text: string, icon: string}} Description and emoji.
 */
function describeWeather(code) {
  if (code === 0) return { text: 'Clear sky', icon: '☀️' };
  if (code === 1) return { text: 'Mostly clear', icon: '\u{1F324}️' };
  if (code === 2) return { text: 'Partly cloudy', icon: '⛅' };
  if (code === 3) return { text: 'Overcast', icon: '☁️' };
  if (code === 45 || code === 48) return { text: 'Fog', icon: '\u{1F32B}️' };
  if (code >= 51 && code <= 57) return { text: 'Drizzle', icon: '\u{1F326}️' };
  if (code >= 61 && code <= 67) return { text: 'Rain', icon: '\u{1F327}️' };
  if (code >= 71 && code <= 77) return { text: 'Snow', icon: '\u{1F328}️' };
  if (code >= 80 && code <= 82) return { text: 'Rain showers', icon: '\u{1F326}️' };
  if (code === 85 || code === 86) return { text: 'Snow showers', icon: '\u{1F328}️' };
  if (code >= 95 && code <= 99) return { text: 'Thunderstorm', icon: '⛈️' };
  return { text: 'Conditions unavailable', icon: '❓' };
}

/**
 * Check that a value is an array containing only numbers.
 * (A null or a string inside would print as "NaN°" on the page.)
 *
 * @param {*} value - Anything.
 * @returns {boolean} True for arrays of numbers (including an empty array).
 */
function isNumberArray(value) {
  return Array.isArray(value) && value.every((item) => typeof item === 'number');
}

/**
 * Data-shape check (added after peer code review): make sure every field
 * that renderWeather() reads exists and has the expected type. If the API
 * ever changes or sends a partial response, the user sees the friendly
 * error instead of broken text like "undefined°F".
 *
 * @param {*} data - Parsed JSON from Open-Meteo.
 * @returns {boolean} True if the data is safe to render.
 */
function isValidWeather(data) {
  // data, data.current and data.daily must all exist
  if (!data || !data.current || !data.daily) return false;

  // Current conditions: one temperature number and one weather code number
  if (typeof data.current.temperature_2m !== 'number') return false;
  if (typeof data.current.weather_code !== 'number') return false;

  // Daily forecast: four parallel arrays, one entry per day
  const daily = data.daily;
  if (!Array.isArray(daily.time)) return false;
  if (!isNumberArray(daily.weather_code)) return false;
  if (!isNumberArray(daily.temperature_2m_max)) return false;
  if (!isNumberArray(daily.temperature_2m_min)) return false;

  // The arrays line up by index (day 1 is index 1 in each), so their lengths must match
  const days = daily.time.length;
  return daily.weather_code.length === days &&
    daily.temperature_2m_max.length === days &&
    daily.temperature_2m_min.length === days;
}

/**
 * Request the forecast and return it only if it passes every check.
 *
 * @async
 * @returns {Promise<Object>} The validated Open-Meteo response.
 * @throws {Error} On timeout, network failure, an HTTP error status, or
 *   data in an unexpected shape. The caller decides how to show it.
 */
async function fetchWeather() {
  // AbortController cancels the request if the network hangs for more than 8 seconds
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(WEATHER_URL, { signal: controller.signal });

    // fetch() only rejects on network failure; HTTP errors (404, 500...) still
    // "succeed", so response.ok must be checked by hand
    if (!response.ok) {
      throw new Error(`Weather service returned HTTP ${response.status}`);
    }

    const data = await response.json();

    // Confirm every field renderWeather() reads is really there before using it
    if (!isValidWeather(data)) {
      throw new Error('Weather data was in an unexpected format');
    }
    return data;
  } finally {
    // Always clear the timer, whether the request worked or failed
    clearTimeout(timer);
  }
}

/**
 * Draw the weather widget: a current-conditions line ("52°F · Overcast")
 * and a row of three forecast tiles for the next three days.
 *
 * @param {HTMLElement} container - The #weather element.
 * @param {Object} data - Validated Open-Meteo response.
 * @returns {void}
 */
function renderWeather(container, data) {
  const now = describeWeather(data.current.weather_code);

  // Current conditions line, e.g. "72°F · Partly cloudy"
  const current = el('p', 'weather-current');
  const icon = el('span', 'weather-icon', now.icon);
  icon.setAttribute('aria-hidden', 'true'); // the text next to it already says the same thing
  current.append(
    icon,
    el('strong', '', `${Math.round(data.current.temperature_2m)}°F`),
    ` · ${now.text}`
  );

  // 3-day forecast: skip index 0 (today), show the next three days
  const forecast = el('ul', 'forecast-row list-unstyled mb-0');
  for (let i = 1; i <= 3 && i < data.daily.time.length; i++) {
    const day = parseLocalDate(data.daily.time[i]).toLocaleDateString('en-US', { weekday: 'short' });
    const info = describeWeather(data.daily.weather_code[i]);
    const tile = el('li', 'forecast-tile');
    // In the tiles the emoji is the only description, so give it a text
    // alternative (role="img" + aria-label) for screen readers
    const tileIcon = el('span', 'weather-icon', info.icon);
    tileIcon.setAttribute('aria-label', info.text);
    tileIcon.setAttribute('role', 'img');
    tile.append(
      el('strong', '', day),
      tileIcon,
      el('span', 'small', `${Math.round(data.daily.temperature_2m_max[i])}° / ${Math.round(data.daily.temperature_2m_min[i])}°`)
    );
    forecast.append(tile);
  }

  // Swap the loading message (or an old error) for the new content in one step
  container.replaceChildren(current, forecast);
}

/**
 * Show the loading state, fetch the forecast, then render it, or show the
 * error message and a "Try again" button that runs this function again.
 * Rapid Retry clicks are safe: the button is removed as soon as the loading
 * message replaces it, so only one request runs at a time.
 *
 * @async
 * @param {HTMLElement} container - The #weather element.
 * @returns {Promise<void>}
 */
async function loadWeather(container) {
  container.replaceChildren(el('p', 'text-muted mb-0', 'Loading weather…'));

  try {
    const data = await fetchWeather();
    renderWeather(container, data);
  } catch (err) {
    // Log the technical detail for debugging; show the user something friendly
    console.warn('Weather request failed:', err);

    const message = el('p', 'mb-2', 'Sorry, we couldn’t load the weather right now. Please check your connection and try again.');
    const retry = el('button', 'btn btn-sm btn-outline-primary', 'Try again');
    retry.type = 'button';
    retry.addEventListener('click', () => loadWeather(container));
    container.replaceChildren(message, retry);
  }
}

/**
 * Start the weather widget if this page has one (only index.html does).
 *
 * @returns {void}
 */
export function initWeather() {
  const container = document.getElementById('weather');
  if (container) loadWeather(container);
}
