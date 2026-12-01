<!-- Title format:  type: short summary     e.g.  content: add exec photos for Fall 2026
     Types: content, fix, feat, docs, db, chore.  Full rules: docs/contributing.md -->

## What changed and why


## Linked issue
<!-- e.g. Closes #12 (delete this section if none) -->

## How I tested it
<!-- e.g. ran locally with `python3 -m http.server` and clicked through Home, Events and Execs -->

## Screenshots
<!-- Before/after for anything visible. Delete if not applicable. -->

## Checklist

**Always**
- [ ] This PR does one thing
- [ ] No passwords, secret keys, or member data (exports, WUSA CSVs, screenshots with names/emails)
- [ ] If behaviour changed, I updated the matching page in `docs/` and its "Last updated" date

**Content (`data/`, `images/`)**
- [ ] The site loads and no page says "could not load its data"
- [ ] New images load, are about 1600 px wide or less and under about 500 KB, with lowercase hyphenated names
- [ ] I have permission to use any photos of people
- [ ] No new links are just `#`
- [ ] Sign-up events have a fixed `id`; drop-in events have `"registration": false`

**Code (`js/`, `css/`, `index.html`)**
- [ ] Tried in the browser, including a narrow (phone-sized) window
- [ ] No build step or new dependency added

**Database (`supabase/`, `config.js`)**
- [ ] `ADMIN_EMAIL` in `config.js` and `app_admin_email()` in `schema.sql` match
- [ ] I've said what needs to be run in Supabase after merging
