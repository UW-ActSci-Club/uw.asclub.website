# Public site guide

**Last updated:** 2026-11-30 · Reflects the code at commit `2d27c8e` plus the key-links change.
**Audience:** anyone who needs to know what each public page contains, where its content comes from, and what happens when you click things. The Account tab has its own page: [account-guide.md](account-guide.md).

**Contents:** [How navigation works](#how-navigation-works) · [Banner, menu and footer](#banner-menu-and-footer) · [Home](#home) · [Events](#events) · [Resources](#resources) · [Programs](#programs) · [Guide](#guide) · [Execs](#execs) · [Account](#account) · [Check-in page](#check-in-page) · [Where to change what](#where-to-change-what)

---

## How navigation works

- The site is a single page. The part after `#` in the address chooses the page: `#home`, `#events`, `#resources`, `#programs`, `#guide`, `#execs`, `#account`.
- A second part scrolls to a section on that page: `#programs/mentorship`, `#guide/faq`. For Account it chooses a tab: `#account/events`.
- An address with an unknown page (including a bare `#`) shows **Home**. This matters for placeholder links: a link whose address is just `#` sends the visitor to Home.
- Changing page scrolls to the top (unless a section was named), closes the mobile menu and any open pop-up.
- If a data file has a typo, the whole site shows "The site could not load its data" with the reason.

---

## Banner, menu and footer

| Part | What it does | Content comes from |
|---|---|---|
| **Banner** | A wide picture with the club name on top. If `bannerImage` is empty, it falls back to a generated "loss triangle" of numbers with the club name and tagline. | `data/site.json`: `bannerImage`, `bannerLogo`, `organization`, `name`, `tagline` |
| **Menu tabs** | Home, Events, Resources, Programs, Guide, Execs, Account. The current tab is highlighted. On a phone, a **Menu** button opens and closes the list. | Tabs are written in `index.html` |
| **Footer** | One line of text. | `site.json`: `footer` |
| **Browser tab title** | The club name. | `site.json`: `name` |

---

## Home

`#home`. A two-column page (one column on phones).

**Main column**

1. **About the club**: paragraphs, then an intro line and a bullet list. From `site.json`: `about`, `aboutListIntro`, `aboutList`.
2. **Exec group photo** with a caption and a link **Meet everyone** (goes to Execs). Photo: `site.json` > `execGroupPhoto` (grey placeholder if empty).
3. **Join the club**: a short pitch and a **Register now** button that goes to the Account tab (`site.json` > `registerUrl`).
4. **How membership works**: three steps (sign in and register, pay $5 per term, get started). The MathSoc and WUSA links come from `data/links.json`. **Read the member guide** goes to the Guide page. *The wording of these steps and the fee are written in `js/pages/home.js`, not in a data file.*
5. **Next event**: the first event that hasn't finished yet, with date tile, title, when and where, and description. Buttons:
   - **Register for this event**: depends on the event. Portal sign-up goes to Account > Events; an outside link opens that link; "No registration needed" events show no button; finished events say so.
   - **See details**: opens the Events page on that month with that day's pop-up already open.
   If there are no upcoming events it says so.

**Side column**

- **Office hours**: if `site.json` > `officeHoursImage` is set it shows that picture; otherwise it builds a weekly schedule (day, time range, first name, coloured dot) from `data/office-hours.json`. A link goes to the calendar.
- **Find us**: Discord, Instagram (both from `site.json`) and **Email us** (`mailto:` the club email).
- **Key programs**: links to Mentorship and Resume critique on the Programs page.

---

## Events

`#events`. The club calendar.

**The calendar**

- Header: **‹** and **›** (previous / next month), **Today**, and the month name. The month you were on is remembered while you move between pages.
- A legend: teal = **Event**, purple = **Key date**, coloured dots = **Office hours** (one per exec, labelled with first names).
- Each day shows up to three lines, then "… N more". Multi-day items (all-day events and key dates such as reading week) are drawn as bars that line up across days. Timed events show their start time (for example `6p`). Office-hour dots sit at the bottom of each day.
- A line under the calendar tells people to select a day.
- **On phones** a list called **This month** appears below the calendar with the same items; multi-day items appear once, on their first day.

**Clicking a day** (or pressing Enter / Space on it) opens a pop-up with:

- **Key info**: purple key-date tags (with date ranges) and that day's office hours (who, role, time range).
- **One card per event**: date, time, location, description, promo photos, a **Register** button, and sponsors (logo, or the name as text if there is no logo).
- Closing: the **×**, clicking outside, or **Esc**. Focus returns to where you were.

**What the Register button does** (the same on Home and in the pop-up):

| In `data/events.json` | Button |
|---|---|
| `registerUrl` is `""` or `"#"`, no `registration` field | **Register** goes to Account > Events (portal sign-up). Shows "Limited spots" if there is a capacity. |
| `registerUrl` is a real link, no `registration` field | **Register** opens that link. |
| `"registration": false` and no real link | "No registration needed." |
| `"registration": { ... }` | Portal sign-up with capacity, deadline, questions. |
| The event has ended | "This event has passed." |

**Where the data comes from:** `data/events.json` (teal), `data/key-dates.json` (purple), `data/office-hours.json` (dots). Office hours don't show outside the listed periods or during key dates marked `pausesOfficeHours`.

---

## Resources

`#resources`. A stack of sections, each with a title, text, a list of links, and a picture beside it (grey placeholder if no image).

- Links starting with `http` open in a **new tab**. Links starting with `#` stay on the site (for example `#account/programs` or `#programs/resume`).
- A link that is only `#` goes nowhere useful (it shows Home). These are the placeholders still to fill in; see the issues list.
- Content: `data/resources.json`. Two sections go stale each term: the exam-material discount text (it names the term and percentages) and **Event slides**.

---

## Programs

`#programs`. Two cards, **Mentorship** (`#programs/mentorship`) and **Resume critique** (`#programs/resume`).

- Each shows its description and a button. The button goes to **Account > Programs**; the label is `buttonLabel` in `data/programs.json`.
- A **Volunteer** button only appears if `volunteerUrl` in `programs.json` is a real link (not empty or `#`).
- The **Out Performance Games (OPG)** section is switched off. Instructions to bring it back are in a comment in `js/pages/programs.js`.

---

## Guide

`#guide`. The member guide, all from `data/guide.json`. In order:

1. Intro.
2. **Getting started**: numbered steps and a **Go to my account** button.
3. **What you get access to**: a table of ticks and dashes (Registered, not paid / WUSA awaiting verification / Paid).
4. Sections, each with an anchor you can link to: `#guide/paying`, `#guide/verification`, `#guide/account`, `#guide/codes`, `#guide/privacy`. A section can list `"linkKeys": ["wusa"]` to show buttons for links from `data/links.json`; **Paying for your membership** uses this for the WUSA payment page.
5. **Common questions** (`#guide/faq`): click a question to open its answer. A link at the bottom emails the club.

---

## Execs

`#execs`. A large group photo, then one card per team.

- Each team card has a team photo (placeholder if empty) and a grid of members: photo, name, role, year and program.
- A member with no photo shows their **initials** instead.
- Content: `data/execs.json`. A person's `id` must stay stable because `office-hours.json` refers to it. This page does **not** give anyone portal access.

---

## Account

`#account`. Sign-in and the whole member portal. See [account-guide.md](account-guide.md). The public site only loads the portal code when this tab is opened. If the portal isn't configured, the page says "The member portal isn't switched on yet".

---

## Check-in page

`#checkin/<event-id>`. This is the page the door QR code opens. It isn't in the menu. See [account-guide.md](account-guide.md#checking-in-to-events) for what it checks and says.

---

## Where to change what

| I want to change... | Edit |
|---|---|
| Club name, about text, footer, office, email, Discord/Instagram | `data/site.json` |
| WUSA or MathSoc links in page text | `data/links.json` |
| Events and event sign-up | `data/events.json` |
| Reading week, last day of classes, other purple items | `data/key-dates.json` |
| Office hours | `data/office-hours.json` |
| Exec teams and photos | `data/execs.json`, `images/execs/`, `images/teams/` |
| Resources page | `data/resources.json`, `images/resources/` |
| Program descriptions | `data/programs.json` |
| Member guide and FAQ | `data/guide.json` |
| Current term, year/exam/interest lists | `data/portal.json` |
| Colours and fonts | top of `css/styles.css` |

The full term-by-term checklist is in [webmaster-guide.md](webmaster-guide.md).
