# Webmaster guide: what to update

**Last updated:** 2026-11-30 · Reflects the code at commit `2d27c8e` plus the key-links change.
**Audience:** whoever is the club's webmaster. You do **not** need to write code. Almost everything you maintain is in two folders: **`data/`** (text, dates and links) and **`images/`** (pictures).

**Contents:** [The rule of thumb](#the-rule-of-thumb) · [How to make an update](#how-to-make-an-update) · [Each-term checklist](#each-term-checklist) · [During the term](#during-the-term) · [File-by-file guide](#file-by-file-guide) · [Images](#images) · [Dates, times and JSON rules](#dates-times-and-json-rules) · [What you shouldn't need to touch](#what-you-shouldnt-need-to-touch) · [Content still written in code](#content-still-written-in-code)

---

## The rule of thumb

| If it's... | It lives in | Needs |
|---|---|---|
| Words, dates, links, names, lists | `data/*.json` | A normal pull request. A second webmaster or exec can approve. |
| Pictures | `images/` | A normal pull request. |
| How the site behaves, its look, or the database rules | `js/`, `css/`, `supabase/` | A pull request reviewed by a **code owner**. See [contributing.md](contributing.md). |
| Who is an exec in the portal, discount codes, who has paid | Inside the portal (**Account > Admin** and the exec tabs), not in this repository | The club account or an exec. |

---

## How to make an update

The easy way, with no software to install:

1. Open the file on GitHub (for example `data/events.json`) and press the pencil icon.
2. Make the change. For a picture, use **Add file > Upload files** inside the right `images/` folder instead.
3. Choose **Create a new branch** and **Propose changes**, then open the pull request. Follow the title and checklist in [contributing.md](contributing.md).
4. After it is merged, the live site updates within a couple of minutes.

**Before you ask for a review**, check your change on a real copy of the site. Preview locally (below) or ask a reviewer to.

### Preview on your computer

Browsers block data files if you double-click `index.html`. Instead, in the project folder run:

```
python3 -m http.server
```

and visit <http://localhost:8000>. Click through Home, Events, Resources, Programs, Guide and Execs. If any page says **"The site could not load its data"**, a JSON file has a typo (see [JSON rules](#dates-times-and-json-rules)).

You can also check a file from the command line: `python3 -m json.tool data/events.json` prints it if it's valid and shows the line of the error if it isn't.

---

## Each-term checklist

Do these at the start of each term (Winter, Spring, Fall). The order works well. **Everything marked ★ is easy to forget.**

- [ ] **1. `data/portal.json`: set `currentTerm`** to the new season and year. ★ This is the switch that moves the whole portal to the new term. Every membership, program and exec view is tied to it, and every member shows **Expired** until they press **Renew**. Do it when registration should open, after last term's programs have wrapped up.
- [ ] **2. `data/events.json`**: add the term's events; remove or archive old ones. Give any event that will have sign-ups a fixed `id` ([see why](#dataeventsjson)).
- [ ] **3. `data/key-dates.json`**: start of term, reading week, last day of classes, program deadlines.
- [ ] **4. `data/office-hours.json`**: the date ranges (`periods`) and each exec's weekly slots and colour.
- [ ] **5. `data/execs.json`**: the new exec team, years and photos.
- [ ] **6. Account > Admin > Who's an exec** (in the portal, not the repo): ★ add the new execs and switch off the outgoing ones. This is separate from step 5. The club account does this.
- [ ] **7. Account > Admin > Discount codes** (portal): ★ add or replace this term's study-material codes. They live in the database, not in this repository.
- [ ] **8. `data/resources.json`**: the exam-material discount text (it names the term and percentages) and the **Event slides** list.
- [ ] **9. `data/guide.json` and `data/site.json`**: anything that changed (fee, how WUSA verification works, office, contact email, footer year).
- [ ] **10. `data/links.json`**: if the WUSA payment page or MathSoc page changed.
- [ ] **11. `data/programs.json`**: only if the program descriptions changed.
- [ ] **12. `images/`**: new exec photos, event posters, sponsor logos.
- [ ] **13. Supabase SQL Editor: run `supabase/purge-old-terms.sql`** ★ (dry run first; see [supabase-setup.md](supabase-setup.md#what-is-cleaned-up-and-when)). Keep `emailListTerms` in `portal.json` equal to `v_keep` in that script.
- [ ] **14. Process any account deletion requests** (Account > Admin; steps in [supabase-setup.md](supabase-setup.md#deleting-someones-data)).
- [ ] **15. Click through the live site** and make sure nothing says "could not load its data".

**Next up (as of 2026-11-30):** Fall 2026 office hours end 2026-12-04 and Winter classes begin 2027-01-11, so the Winter 2027 rollover (`currentTerm` to Winter 2027, plus steps 2 to 8) is the next big update.

## During the term

| When | Task | Where |
|---|---|---|
| Every ~2 weeks | Verify WUSA payments: upload the CSV WUSA sends | Account > Manage members > **Check WUSA file...** |
| After each event | Add the slides to **Event slides** | `data/resources.json` |
| When an event is added or moved | Update the calendar. Give sign-up events a fixed `id`. | `data/events.json` |
| When an exec joins or leaves | Update the Execs page **and** the portal exec list | `data/execs.json` and Account > Admin |
| When a sponsor logo arrives | Add the image and point the sponsor at it | `images/sponsors/`, `data/events.json` |
| If the club email, Discord or Instagram changes | Update the links | `data/site.json` |

---

## File-by-file guide

All files are in `data/`. Dates are `YYYY-MM-DD`; times are 24-hour `HH:MM`. A `null` picture shows a grey placeholder.

### `data/portal.json`

Portal settings. **`currentTerm` is the most important setting in the whole project.**

```json
{
  "currentTerm": { "season": "Fall", "year": 2026 },
  "emailListTerms": 4,
  "mentorMaxMentees": 3,
  "checkInOpensMinutesBefore": 15,
  "years": ["1A", "1B", "..."],
  "credentials": { "designations": ["ASA", "..."], "tracks": { "SOA (ASA)": ["P", "FM", "..."] } },
  "mentorInterests": ["Life", "..."],
  "interests": ["Life", "..."],
  "skills": ["Excel", "..."],
  "programs": ["Actuarial Science", "..."]
}
```

- `currentTerm.season` is `Winter`, `Spring` or `Fall`.
- `emailListTerms`: how many terms (including the current one) are on the email list. Keep it equal to `v_keep` in `purge-old-terms.sql`.
- `mentorMaxMentees`: `schema.sql` also hard-codes a maximum of 3. To allow more, change both.
- `years`, `credentials`, `interests`, `skills`, `programs`, `mentorInterests` are the choices shown on the registration and mentorship forms. Edit when exam names change. The rule that hides exams "covered by" a designation is written in code (`coveredByDesignation()` in `views/membership.js` and `views/directory.js`); update both if the exam structure changes.
- `checkInOpensMinutesBefore`: how early the check-in prompt and QR code start working.

### `data/events.json`

A list of events. Add an object to the list.

```json
{
  "title": "Exam P Workshop",
  "start": "2026-11-03",
  "startTime": "17:00",
  "endTime": "19:00",
  "location": "Library, Study Room 3",
  "registerUrl": "",
  "description": "A guided problem session.",
  "photos": ["images/events/exam-p-poster.jpg"],
  "sponsors": [{ "name": "Acme Insurance", "logo": "images/sponsors/acme.png" }],
  "registration": { "capacity": 40, "deadline": "2026-11-02" }
}
```

- **All-day or multi-day:** add `"allDay": true`, optionally `"end": "2026-11-22"`, and leave out the times.
- `photos` and `sponsors` can be empty lists (`[]`). A `null` sponsor `logo` shows the sponsor's name as text.
- **How people sign up** depends on `registerUrl` and `registration`:

| You write | What happens |
|---|---|
| `registerUrl` empty or `"#"`, no `registration` | Portal sign-up (the default). The button goes to Account > Events. |
| `registerUrl` is a real link, no `registration` | The button opens that link. |
| `"registration": false` and no real link | No sign-up. The pop-up says "No registration needed". **Use this for drop-in events** (study nights, socials). |
| `"registration": { ... }` | Portal sign-up with options (below). |

- **Portal sign-up options** (all optional):

```json
"registration": {
  "capacity": 40,
  "deadline": "2026-11-20",
  "questions": [
    { "label": "Any food allergies?", "type": "text" },
    { "label": "Will you attend in person?", "type": "yesno", "required": true },
    { "label": "Which session?", "type": "choice", "options": ["Early", "Late"] },
    { "label": "I agree to the photo policy", "type": "checkbox", "required": true }
  ]
}
```

  - `capacity`: after this many people, further sign-ups join a waitlist in sign-up order. When someone cancels, everyone behind them moves up automatically.
  - `deadline`: `"2026-11-20"` means the end of that day; `"2026-11-20 17:00"` is an exact local time. Sign-ups after the deadline aren't counted.
  - `questions`: up to 10. Types: `text`, `yesno`, `choice` (needs `options`), `checkbox`.
- **Event ids: read before opening sign-up.** Sign-ups, attendance and the door QR code identify an event by its `id`. If you don't write one it is made from the title and start date (for example `excel-101-2026-11-23`). **If you rename an event or move its date after people have signed up, the id changes and those records no longer match.** Give any event with sign-ups a fixed id and never change it:

```json
{ "id": "excel-101-fall-2026", "title": "Excel 101", "...": "..." }
```

  If you must change a title or date after sign-up opened, first add `"id"` set to the *old* generated id.

### `data/key-dates.json`

Purple calendar items.

```json
{ "title": "Reading week", "start": "2026-10-12", "end": "2026-10-16", "pausesOfficeHours": true }
```

`end` is optional (for a range). `"pausesOfficeHours": true` hides office-hour dots during that range.

### `data/office-hours.json`

- `periods`: date ranges when office hours run (usually one per term).
- `people`: each is linked to `execs.json` by `execId`, which must match exactly.
  - `slots`: `day` is 0 (Sunday) to 6 (Saturday); `start` and `end` are 24-hour times.
  - `color`: that person's dot colour on the calendar and Home page.

### `data/execs.json`

A list of teams, each with `name`, `photo`, and `members`. Each member has `id`, `name`, `role`, `year`, `program`, `photo`.

- Keep each `id` stable (lowercase, hyphenated); `office-hours.json` refers to it.
- A `null` photo shows the person's initials.
- This file does **not** give anyone portal access. That is Account > Admin.

### `data/site.json`

| Field | Used for |
|---|---|
| `name`, `organization`, `tagline` | Banner and browser tab. `tagline` only shows when there is no banner image. |
| `bannerImage`, `bannerLogo` | Banner picture and logo mark. |
| `execGroupPhoto` | Home and Execs group photo. |
| `officeHoursImage` | If set, replaces the generated office-hours schedule on Home. |
| `registerUrl` | The **Register now** button on Home (normally `#account`). |
| `discord`, `instagram` | **Find us** on Home. A `#` means "not set". |
| `email` | Contact email: the **Email us** link, the Guide's "Email the club", and "email proof of payment" links in the portal. |
| `office` | Shown to members in payment instructions ("pay at the club office (M3 1003)"). |
| `about`, `aboutListIntro`, `aboutList` | The About card on Home. |
| `footer` | Footer text. |

Every field in `site.json` is now shown somewhere. The unused ones (`opgRegisterUrl`, `facebook`, `linkedin`, `address`, `joinTitle`, `joinSubtitle`, `joinText`) were removed on 2026-11-30. If the club adds a Facebook or LinkedIn page later, add the field back **and** show it in `js/pages/home.js` in the same PR.

### `data/links.json`

Key links used inside page text. **Change a link here once and it updates everywhere.**

```json
{
  "wusa":    { "label": "Pay through WUSA", "url": "https://wusa.ca/product/uw-actsci-club/" },
  "mathsoc": { "label": "MathSoc website",  "url": "https://mathsoc.uwaterloo.ca" }
}
```

- `wusa` is used on Home (How membership works) and on the Guide (Paying for your membership).
- `mathsoc` is used on Home (How membership works).
- To use a link in another Guide section, add `"linkKeys": ["wusa"]` to that section in `guide.json`.
- To add a new link, add an entry here. Code that uses it calls `link("key")` (see `js/data.js`); a missing key is reported in the browser console.

### `data/resources.json`

A list of sections, each with `title`, `image`, `text` and `links` (`label` and `url`). Two parts go stale each term: the exam-material discount text, and the **Event slides** list. Links starting with `http` open in a new tab; a link that is only `#` is a placeholder and sends visitors to Home.

### `data/programs.json`

Text and button labels for Mentorship and Resume critique. `volunteerUrl` must be a real link (not `#`) for a Volunteer button to appear. The OPG entry is kept but switched off.

### `data/guide.json`

The member guide: `title`, `intro`, `steps`, the `access` table (`head` and `rows`; `true` shows a tick, `false` a dash), `sections` (each with `id`, `title`, `paragraphs`, `bullets`, optional `linkKeys`) and the `faq` (`q` and `a`). Section `id`s become link anchors like `#guide/paying`, so don't rename them casually.

---

## Images

Put pictures in `images/` and point the JSON at them, for example `"photo": "images/execs/jordan-lee.jpg"`. The files named `blank` only exist so Git keeps the empty folders.

| Folder | For | Suggested file name |
|---|---|---|
| `images/banner/` | Banner image and logo mark | (already set) |
| `images/general/` | Exec group photo, office-hours schedule picture | `exec-group-fall-2026.jpg` |
| `images/execs/` | Individual exec photos (square works best) | the exec's `id`: `jordan-lee.jpg` |
| `images/teams/` | Team photos (4:3 works best) | the team name: `events.jpg` |
| `images/events/` | Promotional photos and posters | `<event-slug>-poster.jpg` |
| `images/sponsors/` | Sponsor logos (transparent PNG or SVG) | the sponsor name: `canada-life.png` |
| `images/resources/` | Pictures for the Resources page | the section: `calculators.jpg` |

- Use **lowercase names with hyphens** and no spaces.
- Resize photos to about **1600 px wide** (exec photos about 600 px square) before uploading, and aim for under 500 KB each, so pages load quickly.
- Get permission before putting someone's photo on the site.
- Check the picture shows up after the change; a wrong file name just shows the grey placeholder.

---

## Dates, times and JSON rules

- Dates are always `YYYY-MM-DD`. Times are 24-hour `HH:MM`.
- JSON doesn't allow comments or trailing commas. Every item in a list except the last needs a comma after it.
- Text with a double quote inside needs a backslash: `"The \"Big\" Night"`.
- If the site shows "could not load its data", paste the file you changed into a JSON validator (or run `python3 -m json.tool <file>`) to find the typo.

---

## What you shouldn't need to touch

- `js/`, `css/` (except the colours and fonts at the top of `styles.css`), and `supabase/`. If you need to, make a pull request and request a code owner.
- `js/portal/config.js` holds the Supabase address and the admin email. Only change it when moving to a new Supabase project (see [supabase-setup.md](supabase-setup.md)). **Never** put a Supabase *service_role* / secret key anywhere in this repository.

---

## Content still written in code

These are things a webmaster might reasonably want to change that are **not yet in a data file**. For now they need a code change, so mention them in a pull request. They are candidates for moving into `data/` later.

| Content | Where it lives |
|---|---|
| The **$5 per term** fee and "MathSoc members only" wording | `js/pages/home.js` (Join the club, How membership works), `js/portal/views/membership.js` (registration text), and also written out in `data/guide.json` |
| The three "How membership works" steps | `js/pages/home.js` |
| The banner's fallback "loss triangle" numbers | `js/components/banner.js` |
| Sign-in explainer text shown when someone clicks through from Events or Programs | `js/portal/app.js` |
| Payment-state messages shown to members | `js/portal/views/membership.js`, `views/checkin-view.js`, `eventreg.js` |
