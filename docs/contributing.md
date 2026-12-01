# Contributing: branches, pull requests and reviews

**Last updated:** 2026-11-30
**Audience:** anyone changing this repository: the webmaster, other execs, and volunteers.

The `main` branch **is the live website**. When a pull request is merged, GitHub Pages publishes it within a couple of minutes. There is no staging site. These conventions exist so a typo in a data file never takes the site down.

**Contents:** [The short version](#the-short-version) · [Who reviews what](#who-reviews-what) · [Branches](#branches) · [Commits](#commits) · [Pull requests](#pull-requests) · [Reviewing](#reviewing) · [Database changes](#database-changes) · [Never commit](#never-commit) · [Issues and labels](#issues-and-labels) · [If something breaks](#if-something-breaks) · [Repository settings to turn on](#repository-settings-to-turn-on)

---

## The short version

1. Nobody pushes directly to `main`. Every change is a pull request (PR).
2. One PR does one thing.
3. Name the branch `type/short-description`, and the PR `type: short summary`.
4. Check it on a local copy (see [webmaster-guide.md](webmaster-guide.md#preview-on-your-computer)) before asking for a review.
5. Fill in the PR template. It has the checklist.
6. Someone other than the author approves it. Then **Squash and merge** and delete the branch.
7. If the change affects behaviour, update the matching page in `docs/` and its **Last updated** date in the same PR.

---

## Who reviews what

| What changed | Reviewer needed |
|---|---|
| Only `data/` and `images/` (content) | One approval from the webmaster or another exec |
| `docs/` or `README.md` | One approval from anyone with write access |
| `js/`, `css/`, `index.html` (code) | One approval from a **code owner** |
| `supabase/` (database rules and scripts) or `js/portal/config.js` | One approval from a **code owner**, plus the [database checklist](#database-changes) |
| `.github/` (templates, workflows, settings files) | A **code owner** |

Code owners are listed in `.github/CODEOWNERS` once it exists (the suggested file is below). Until then, ask in the PR.

---

## Branches

Format: `type/short-description` in lowercase with hyphens.

| Type | Use for | Example |
|---|---|---|
| `content` | Data or image changes: events, execs, resources, links | `content/winter-2027-events` |
| `fix` | Fixing something broken | `fix/directory-year-filter` |
| `feat` | A new feature or page | `feat/links-for-guide` |
| `docs` | Documentation only | `docs/account-guide` |
| `db` | Anything in `supabase/` | `db/new-admin-email` |
| `chore` | Cleanups with no visible change | `chore/remove-unused-site-fields` |

---

## Commits

- Start with the same type, then a short summary in the present tense: `content: add Winter 2027 events`.
- Keep the first line under about 70 characters. Add detail on the following lines if the reason isn't obvious.
- Mention the issue if there is one: `Closes #12`.
- Editing on GitHub's website: the default message ("Update events.json") is fine for a one-line fix, but give the **PR** a proper title.

---

## Pull requests

**Title:** `type: short summary`, for example `content: add exec photos for Fall 2026`.

**Description** (the template asks for this):

- **What changed and why.** One or two sentences.
- **Linked issue**, if any: `Closes #12`.
- **How you tested it.** For example "ran locally, clicked through Home, Events and Execs".
- **Screenshots** for anything visible (a before/after for images, layout, or a new page).

**Keep it small.** A PR that only adds exec photos is easy to review. A PR that adds photos, rewrites the guide and changes a database rule is not. Open separate PRs.

**Checklist before requesting review**

For content PRs:

- [ ] Every JSON file I changed is valid (the site loads and no page says "could not load its data").
- [ ] New images load, are the right size (about 1600 px wide, under about 500 KB), and use lowercase hyphenated names.
- [ ] I have permission to use any photos of people.
- [ ] Links open the right page. No new links are just `#`.
- [ ] Events that will have sign-ups have a fixed `id`, and drop-in events have `"registration": false`.
- [ ] Dates are `YYYY-MM-DD` and times are 24-hour `HH:MM`.

For code PRs:

- [ ] I tried it in the browser, including on a narrow (phone-sized) window.
- [ ] I didn't add a build step or a new dependency.
- [ ] The portal still works for a member, an exec, and the admin (whichever the change touches).
- [ ] The docs are updated and dated.

---

## Reviewing

Reviewers, please check:

- The PR does what its title says and nothing else.
- Data files are valid and consistent: every `execId` in `office-hours.json` exists in `execs.json`, every image path exists, event dates make sense, the `currentTerm` isn't changed by accident.
- No personal data (see [Never commit](#never-commit)).
- For code, nothing user-supplied is put into the page without `esc()` (the helper that escapes text).
- Ask questions rather than guess. If you can't tell whether it works, open the branch and try it.

Approve only what you have actually looked at. Authors resolve every comment before merging. Once approved: **Squash and merge**, then delete the branch.

---

## Database changes

Anything in `supabase/` changes the live database rules, but **merging does not run the SQL**. Someone with access to the Supabase project has to run it.

- [ ] The PR says exactly what changed and why, and which collections or rules it touches.
- [ ] If `app_admin_email()` or `ADMIN_EMAIL` changed, both are changed and match.
- [ ] A code owner reviewed it.
- [ ] After merge, the person with Supabase access runs the updated file in SQL Editor, then comments on the PR with the date and "ran".
- [ ] For `purge-old-terms.sql` and `delete-member.sql`: never commit a real member email or a term you've edited for one use. Revert those lines before opening the PR.

---

## Never commit

- A Supabase **service_role** / secret key, any password, or the club account password. (The publishable "anon" key in `config.js` is meant to be public.)
- Exports or downloads that contain members' details: the member CSV, the email list, the **WUSA payment CSV**, event sign-up sheets, attendance sheets.
- Screenshots that show member names, emails or WUSA numbers.

If something like this is committed by accident, tell a code owner straight away. It stays in the history even after a later commit removes it.

---

## Issues and labels

Use the issue templates (**Content update** and **Bug report**). A good issue says what is wrong or missing, where in the repository to change it, and how to know it's done.

| Label | Meaning |
|---|---|
| `content` | Data or image update; no code needed |
| `good first issue` | Small, clear, and safe for a newcomer |
| `bug` | Something is broken |
| `docs` | Documentation |
| `infra` | Supabase, GitHub settings, accounts |
| `time-sensitive` | Has a date attached (for example the start of a term) |

---

## If something breaks

The site is down or showing "could not load its data" after a merge:

1. Open the merged PR and press **Revert**. GitHub makes a new PR that undoes it. Approve and merge it.
2. Then investigate, and open a new PR with the fix.

Members can't sign in, codes don't arrive, or the portal says it couldn't load: see the troubleshooting table in [supabase-setup.md](supabase-setup.md#troubleshooting).

---

## Repository settings to turn on

These are GitHub settings (Settings > Branches, and so on), not files in the repository. They need someone with admin access.

**Branch protection rule for `main`**

- [ ] Require a pull request before merging
- [ ] Require **1** approving review
- [ ] Require review from Code Owners
- [ ] Dismiss stale approvals when new commits are pushed
- [ ] Require conversation resolution before merging
- [ ] Block force pushes and branch deletion
- [ ] Do not allow bypassing the rules (admins included) once things are working

**Repository**

- [ ] Allow **squash merging** only; delete head branches automatically after merge
- [ ] GitHub Pages: deploy from `main` / root
- [ ] Enable **secret scanning** and push protection, if available
- [ ] At least two people with admin access (so the project doesn't depend on one person)

**Suggested `.github/CODEOWNERS`** (fill in the real GitHub usernames before adding it; a file that names someone without write access is ignored):

```
# Content: webmaster
/data/      @WEBMASTER-USERNAME
/images/    @WEBMASTER-USERNAME

# Code, database and repository settings: code owners
/js/        @CODE-OWNER-USERNAME
/css/       @CODE-OWNER-USERNAME
/index.html @CODE-OWNER-USERNAME
/supabase/  @CODE-OWNER-USERNAME
/.github/   @CODE-OWNER-USERNAME
/docs/      @WEBMASTER-USERNAME @CODE-OWNER-USERNAME
```
