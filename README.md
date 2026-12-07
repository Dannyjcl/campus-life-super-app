# Campus Life Super App

A one-stop website for Millsaps College students in Jackson, MS. Campus information is usually spread across separate places: the weather app, flyers and emails for events, the dining hall door for hours, and the school website for building locations. This app puts that everyday information on four simple pages that work on a phone or a laptop. You can check the live weather and forecast, find and save campus events, see which dining locations are open right now, count down to the next holiday break, and explore a campus map.

Built as the final project for my Web Development course (Rize Education).

- **Live demo:** https://dannyjcl.github.io/campus-life-super-app/
- **Repository:** https://github.com/Dannyjcl/campus-life-super-app
- **Design:** wireframes are in [`docs/Campus_Life_Super_App_Wireframe.pdf`](docs/Campus_Life_Super_App_Wireframe.pdf)

> Event and dining-hours data are **sample data** for the project, not the official Millsaps schedule. The weather and holiday data are live.

## Screenshots

All screenshots are in dark mode. The Theme button in the header switches to the light theme.

| Desktop | Mobile |
| --- | --- |
| ![Home page on desktop with campus photo, live weather and next meal](screenshots/home-desktop.png) | <img src="screenshots/home-mobile.jpg" alt="Home page on a phone" width="280"> |
| ![Events page with search, category chips, event cards and upcoming holidays](screenshots/events-desktop.png) | <img src="screenshots/events-mobile.jpg" alt="Events page on a phone with starred favorites" width="280"> |
| ![Dining page with open/closed badges and today's hours](screenshots/dining-desktop.png) | <img src="screenshots/dining-mobile.jpg" alt="Dining page on a phone" width="280"> |

## Technologies

| Technology | How it is used |
| --- | --- |
| **HTML5** | Semantic page structure (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`), one `h1` per page, labeled form controls, a real `<table>` for dining hours, and ARIA attributes such as `aria-live` and `aria-pressed` for accessibility. |
| **CSS3** | Custom styles in `css/style.css`: Flexbox for most layouts, CSS Grid for the footer, CSS variables for the light and dark themes, and media queries for tablet (under 992px) and phone (under 768px). |
| **Bootstrap 5.3** | Loaded from a CDN *before* `style.css`, so the custom rules can override it. Provides the grid, cards, buttons, badges, form styles, the collapsing mobile menu, and built-in dark mode through `data-bs-theme`. |
| **JavaScript (ES6+)** | Vanilla JavaScript split into ES modules (`import`/`export`), using `const`/`let`, arrow functions, template literals, `async`/`await` with `fetch`, `AbortController` timeouts, event delegation and `localStorage`. No frameworks and no build step. |
| **[Open-Meteo API](https://open-meteo.com/)** | Live current weather and a 3-day forecast for Jackson, MS. Free, no API key. |
| **[Nager.Date API](https://date.nager.at/)** | Upcoming US public holidays, filtered to the ones observed in Mississippi. Free, no API key. |
| **[OpenStreetMap](https://www.openstreetmap.org/)** | The campus map, embedded with OpenStreetMap's own embed page in an `<iframe>`. No library or key needed. |

## Features

| Feature | Where | How to use it |
| --- | --- | --- |
| Live weather + 3-day forecast | Home | Loads automatically. If it fails, a friendly message and a **Try again** button appear. |
| Next holiday / break countdown | Home, Events | Loads automatically, e.g. "Christmas Day · Fri, Dec 25 · in 18 days". The events page lists the next 5. |
| Next-meal countdown | Home | Shows whether the dining hall is open and when it closes or opens next. Updates every 30 seconds. |
| Event search | Events | Type in the search box to filter by event title or location as you type. |
| Category filter | Events | Click a chip (Academic, Arts, Athletics, …). It combines with the search box. |
| Favorite events | Events, Home | Click **☆** on an event to save it (it becomes **★**). Favorites stay after a reload, show in the **My favorites** sidebar, and are counted on the home page. Turn on **Favorites only** to see just those. |
| Live dining status | Dining | Each location shows **OPEN** or **CLOSED**, when it closes or opens next, and today's hours, with a live clock. |
| Meal filter | Dining | Click Breakfast, Lunch, Dinner or Late night to see which locations serve that meal. |
| Weekly hours table | Dining | Mon–Fri, Saturday and Sunday hours for every location. |
| Campus map | Map | Drag to move around campus and use + / − to zoom. **View larger map** opens it on OpenStreetMap. |
| Dark / light theme | All pages | Click **◐ Theme** in the header. Your choice is remembered on every page. |
| Mobile menu | All pages | Under 768px wide, the navigation collapses into a ☰ menu button. |
| Keyboard access | All pages | Press **Tab** first to reveal **Skip to main content**. Every control works with Tab, Enter and Space, with a visible focus ring. |

### Error handling (both APIs)

Both API integrations follow the same steps:
1. Show a loading message.
2. Cancel the request after 8 seconds (`AbortController`).
3. Check `response.ok`, because `fetch` does not fail on HTTP errors by itself.
4. Validate the data shape before using it. For the weather, every field that gets displayed is type-checked.
5. Show a friendly message and a **Try again** button if anything fails.

Results are announced to screen readers through `aria-live="polite"` regions.

## Setup (run it locally)

No install, build step or API keys are needed.

1. Clone the repository:
   ```
   git clone https://github.com/Dannyjcl/campus-life-super-app.git
   ```
2. Open the folder in **VS Code**.
3. Install the **Live Server** extension (by Ritwick Dey) if you don't have it.
4. Right-click `index.html` and choose **Open with Live Server**.

> **Use Live Server (or any local web server). Don't double-click the HTML files.** The JavaScript uses ES modules, and browsers block modules on pages opened as `file://`. Without a server the pages load, but nothing interactive works. A quick alternative is `python -m http.server` in the project folder, then visit http://localhost:8000.

An internet connection is required for Bootstrap (CDN), the two APIs and the map.

## Deployment (GitHub Pages)

The site is static, so GitHub Pages hosts it as is:

1. Push the code to the `main` branch on GitHub.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, then pick **main** and **/ (root)** and click **Save**.
4. After a minute or two the site is live at `https://<username>.github.io/campus-life-super-app/`. Every later push to `main` redeploys it automatically.

All links, scripts, styles and images use **relative paths** (for example `css/style.css`, not `/css/style.css`), so they work under the `/campus-life-super-app/` sub-folder that GitHub Pages uses. File names are all lowercase, because GitHub Pages is case-sensitive.

## Troubleshooting

| Problem | What to do |
| --- | --- |
| Weather or holidays say "couldn't load" | Check your internet connection, then click **Try again**. A slow network gives up after 8 seconds. If it keeps failing, the API itself may be down for a moment. |
| Nothing is interactive (no events, no weather) on your computer | You probably opened the file directly. Use **Open with Live Server** instead (see Setup). |
| The live site doesn't show your latest change | GitHub Pages can take 1–2 minutes to redeploy. Then do a hard refresh: **Ctrl+Shift+R** (Windows) or **Cmd+Shift+R** (Mac). |
| Favorites or theme don't stay after closing the browser | Private/incognito windows clear `localStorage` when closed. Use a normal window. |
| The map area is blank | The map comes from openstreetmap.org. Check your connection, or some school and work networks block it. |
| Something still looks broken | Open DevTools (F12) → **Console** and look for red errors. |

## File structure

```
campus-life-super-app/
├── index.html          Home: weather, next meal, next holiday, highlights, quick links
├── events.html         Events: search, category chips, favorites, holidays sidebar
├── dining.html         Dining: live open/closed status, meal filter, weekly hours
├── map.html            Map: embedded OpenStreetMap view of campus
├── css/
│   └── style.css       Custom styles (loaded after Bootstrap), with a table of contents
├── js/
│   ├── main.js         Entry point: the only <script> each page loads; starts every feature
│   ├── data.js         Content: EVENTS and DINING sample data
│   ├── utils.js        Shared helpers (el, parseLocalDate, setActiveChip)
│   ├── theme.js        Dark/light theme toggle
│   ├── home.js         Today's date, saved-event count, next-meal countdown
│   ├── weather.js      Open-Meteo weather API
│   ├── holidays.js     Nager.Date holidays API
│   ├── events.js       Event cards, search, category filter, favorites
│   ├── favorites.js    Saves starred events in localStorage
│   ├── dining.js       Meal filter, live status, weekly hours table
│   └── hours.js        Open/closed time calculations for dining
├── images/             Campus photo, Millsaps crest and dining photos (JPG/PNG)
├── screenshots/        README screenshots
├── docs/               Wireframe PDF
└── README.md
```

## Future improvements

- **Real data:** connect to an official Millsaps events calendar and dining-services feed instead of sample data.
- **Campus building markers:** plot the library, academic buildings, dining locations and athletic fields on the map with a mapping library such as Leaflet, and highlight the right building when you arrive from an event's "→ map" link (the link already passes `?spot=`).
- **Backend and accounts:** save favorites to a user account so they sync between phone and laptop.
- **Daily menus:** show what is being served at each dining location.
- **Event reminders:** a notification or calendar (.ics) download for saved events.
- **Real photos** of the actual Millsaps dining locations (the dining cards use public-domain stock photos for now).
- **Offline support:** a service worker so the last-loaded schedule works without signal.

## Credits

- Weather data: [Open-Meteo](https://open-meteo.com/) (free, CC BY 4.0)
- Holiday data: [Nager.Date](https://date.nager.at/) public holiday API
- Map: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
- UI framework: [Bootstrap 5](https://getbootstrap.com/)
- Campus photo and crest: Millsaps College (used for this student project only)
- Dining photos (all public domain, CC0, via Wikimedia Commons):
  [salad bar](https://commons.wikimedia.org/wiki/File:Salad-bar-2094459_1920.jpg) by HNBS,
  [cappuccino](https://commons.wikimedia.org/wiki/File:Latte_art_on_cappuccino_(Unsplash).jpg) by Drew Coffman,
  [food display case](https://commons.wikimedia.org/wiki/File:Food_display_case_at_the_counter_of_French_Coffee_Shop,_Dieppe_2026-05-11.jpg) by Onthewings
- Peer code review: thanks to Jodi for suggesting the separate `data.js` file and the stronger weather data checks.

Student project, not an official Millsaps College website.
