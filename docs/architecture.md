# How the code is organised

**Last updated:** 2026-11-30 · Reflects the code at commit `2d27c8e` plus the key-links change.
**Audience:** anyone changing code in `js/`, `css/` or `index.html`. Webmasters don't need this page.

## What it is

A **static website with no build step**: plain HTML, CSS and JavaScript (ES modules), published on GitHub Pages. There is nothing to install, compile or deploy: merge to `main` and the site updates.

- Public content lives in `data/*.json`; pictures live in `images/`.
- The only "backend" is Supabase, and it is only loaded when someone opens the Account tab, so the public pages never depend on it.

## Folder layout

```
index.html                 Page shell: banner, navigation tabs, footer
css/
  styles.css               Public-site styling (colours and fonts are variables at the top)
  portal.css               Styling for the Account / portal pages
data/                      All public content, and the portal's settings
  site.json                Club name, social links, office, about text, footer
  links.json               Key links used inside page text (WUSA, MathSoc)
  events.json              Calendar events (and how people sign up for them)
  key-dates.json           Purple calendar items: reading week, last day of classes, ...
  office-hours.json        Office-hour date ranges, and each exec's weekly slots and colour
  execs.json               Exec teams and members (the public Execs page)
  resources.json           Sections on the Resources page
  programs.json            Text for the Programs page
  guide.json               The member Guide page
  portal.json              Portal settings: CURRENT TERM, form lists, limits
images/                    Pictures (see webmaster-guide.md)
docs/                      This documentation
.github/                   Pull request and issue templates
js/
  main.js                  Starts the site, loads data, handles page navigation
  data.js                  Loads the JSON files; office-hours, next-event and link() helpers
  utils.js                 Date, time and image helpers
  components/              Banner, icons, and the day pop-up on the calendar
  pages/                   One file per public page (home, events, resources, programs, guide, execs)
                           plus account.js and checkin.js, which hand off to the portal
  portal/                  The member portal (only loaded on the Account tab)
    config.js              Supabase URL + public key, the club account email
    supabase.js            Creates the Supabase connection
    auth.js                Email-code sign-in and sign-out
    session.js             "Who is signed in, and are they a member / exec / admin?"
    app.js                 Decides which tabs to show; loads one view per tab
    db.js, dbcore.js       The database layer (see "How data moves")
    terms.js               Term helpers (Winter -> Spring -> Fall, "fall-2026")
    ui.js                  Shared interface bits: toggles, chips, star ratings, toasts, formatters
    payments.js            Payment states: awaiting / confirming (WUSA trial) / flagged / paid
    wusa-csv.js            Reading WUSA's payment file and matching it to members
    codes.js               Discount codes (requests go through database functions)
    eventreg-core.js       Event sign-up rules: capacity, deadline, waitlist, questions
    eventreg.js            Event sign-up database calls
    checkin-core.js        Check-in windows and self check-in
    profile-fields.js      The profile form fields shared by registration and the dashboard
    views/                 One file per Account tab (membership, events, programs, directory,
                           manage, attendance, registrations, emaillist, programadmin, admin)
                           plus checkin-view.js and signin.js
    programs/              Member side of resume critique, mock interviews, mentorship
    programadmin/          Exec side of the same three programs
supabase/
  schema.sql               Creates the database and ALL the security rules (safe to re-run)
  purge-old-terms.sql      Clears old program data (run once a term)
  delete-member.sql        Deletes one person's data and login (for deletion requests)
```

## Run it on your computer

Browsers block data files when you double-click `index.html`. In the project folder run:

```
python3 -m http.server
```

and visit <http://localhost:8000>.

## How the site starts up

1. `index.html` loads `js/main.js`.
2. `main.js` calls `loadData()` (in `data.js`), which fetches all **ten** JSON files at once. If any file has a typo, the page shows "The site could not load its data".
3. `data.js` joins the data together: office-hour slots are linked to execs by `execId`, and events plus key dates are merged into one list for the calendar. Any event without an `id` is given one (see the [webmaster guide](webmaster-guide.md#dataeventsjson)).
4. Navigation uses the URL hash (`#home`, `#events`, `#account/membership`, `#checkin/<event-id>`, ...). Each page file exports `render()` (returns HTML) and optionally `mount()` / `unmount()`.

**To add a page:** create `js/pages/<name>.js` exporting `render()`, import it in `js/main.js`, add it to `PAGES`, and add a tab in `index.html`.

**To use a key link in code:** `import { link } from '../data.js'` and write `link('wusa')`. Add new links to `data/links.json`, never as a URL typed into JavaScript.

## How the member portal is wired in

- `js/pages/account.js` only checks that Supabase is configured, then lazy-loads `js/portal/app.js`. `js/pages/checkin.js` does the same for the door QR page.
- `app.js` asks `session.js` who is signed in, builds the tab list for that person, and loads one view file per tab.
- Four exec pages (Manage members, Attendance, Event sign-ups, Program admin) refresh themselves about every 5 seconds (`POLL_MS` in `dbcore.js`) and immediately after you save. The other pages load once when opened.

## How data moves

All club records live in **one Supabase table, `docs`**: a collection name, an id and a block of JSON. `js/portal/dbcore.js` wraps this in Firestore-style calls (`setDoc`, `updateDoc`, `batch`, `watch`) because the portal was originally built on Firestore.

```
Browser  ->  query_docs()  ->  docs table   (reads: rows filtered by the read rules)
Browser  ->  apply_ops()   ->  docs table   (writes: every change checked by app_authorize())
```

Nobody can read or write the table directly. See [supabase-setup.md](supabase-setup.md#how-the-data-is-protected).

## Conventions in the code

- **Always escape text** with `esc()` before putting it into HTML. Never insert data into a template without it.
- Page content belongs in `data/`, not in JavaScript. If you find yourself typing a link, a price or a paragraph a webmaster might change, move it to a data file. The current exceptions are listed in the [webmaster guide](webmaster-guide.md#content-still-written-in-code).
- No build step and no dependencies. The two libraries that are loaded (Supabase's browser library and the QR code library) come from the jsDelivr CDN at the moment they're needed.
- Match the surrounding style: two-space indent, single quotes, small functions with a one-line comment saying what they are for.
