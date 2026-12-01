# Documentation index

**Last updated:** 2026-11-30

All documentation for the UW Actuarial Science Club website lives in this folder, plus the short [README](../README.md) at the top of the repository.

## Which page do I need?

| I want to... | Read | Last updated |
|---|---|---|
| Know what every public page shows and what each click does | [site-guide.md](site-guide.md) | 2026-11-30 |
| Know exactly what the Account page can do (members, execs, admin) | [account-guide.md](account-guide.md) | 2026-11-30 |
| Update events, execs, links, images, or do the start-of-term tasks | [webmaster-guide.md](webmaster-guide.md) | 2026-11-30 |
| Make a pull request, review one, or understand the rules | [contributing.md](contributing.md) | 2026-11-30 |
| Set up Supabase, delete a member's data, or fix sign-in problems | [supabase-setup.md](supabase-setup.md) | 2026-11-30 |
| Change the code | [architecture.md](architecture.md) | 2026-11-30 |

## Keeping the docs current

- **Every page starts with a "Last updated" date and the code version it describes.** If you change something a page describes, update the page and its date **in the same pull request**. The PR template has a box for this.
- If the docs and the code disagree, **the code is right**. Fix the doc.
- Put new knowledge in the page where someone would look first. Add a new page only when none fits, and add it to the table above.
- Write for the next webmaster: plain words, concrete steps, and why a rule exists.

## Changelog

| Date | Change |
|---|---|
| 2026-11-30 | Fixed four small issues: the directory year filter now covers every year (grouped 1st to 5th+/Grad); the "three weeks" and "6-digit" comments now match the code (14 days, 8 digits); removed the unused `site.json` fields. |
| 2026-11-30 | Account changes: execs can flag any account by hand; all profile/directory extras (co-ops, interests, skills, credentials, LinkedIn) are optional and every optional field is labelled "(optional)"; the discount-code request log is no longer termly and the club account can reset it (all, or per code). **Re-run `supabase/schema.sql` after merging.** Old per-term request rows stay until you press Reset once. |
| 2026-11-30 | Restructured the documentation: the single README became the short README plus these pages. Rewrote the account guide to match the current portal (WUSA trial and flags, discount codes, WUSA file check, door check-in). Added `data/links.json` for key links. Added the contributing guide and the PR and issue templates. Added the missing Supabase setup page. |

## Documentation backlog

Things that are **not yet documented** (or not yet decided) and should be written down. When one is done, delete it from this list and add a line to the changelog.

**Decisions the club still needs to make and record**

- [ ] **How long inactive members stay in the system.** Today only program data is purged automatically (after 4 terms). Member accounts, attendance and directory entries stay until someone asks for deletion. Agree on a number, write it here, and add a bulk version of `delete-member.sql`.
- [ ] **How long payment records must be kept.** Check with the university and WUSA.
- [ ] **Who holds the club account and Supabase project, and the yearly handover.** (The setup steps are in [supabase-setup.md](supabase-setup.md#owning-the-accounts); the actual names and dates aren't recorded.)
- [ ] **Backup and recovery.** Whether and how the database is backed up, and how to restore it.
- [ ] **Photo and privacy policy** for exec and member photos (consent, how long photos stay up).
- [ ] **Event id naming convention** (for example `<slug>-<season>-<year>`), so ids are predictable.

**Things to write once there is something to show**

- [ ] **Screenshots** of each public page and every Account tab, for the site guide and account guide.
- [ ] **The WUSA payment file.** The file reader finds 6-digit numbers and email columns by looking at the data. Document the real column names from a recent file (with names and numbers blanked out), and what to do if WUSA changes the layout.
- [ ] **Discount codes process:** where the codes come from each term, who adds them under Admin, and the vendors' rules (Coaching Actuaries, ACTEX, TIA).
- [ ] **Supabase screenshots** for the setup page, and the exact text of the sign-in email template.
- [ ] **Email provider:** which custom SMTP service is used (if any), the sender address, and the monthly limit.
- [ ] **How each program runs offline:** the mentorship timeline, how resume reviewers are recruited, how mock interview interviewers are scheduled. The portal only covers the online half.
- [ ] **An exec onboarding checklist:** how a new exec registers, gets the exec switch, and gets GitHub access.
- [ ] **A manual testing script** (what to click after changing code). There are no automated tests.
- [ ] **An incident runbook:** the site is down, Supabase is paused, codes aren't arriving, or someone's data was exposed.
- [ ] **Custom domain** (if the club has one): where it is registered, who renews it, and the Pages setting.
- [ ] **Accessibility and browser support:** which browsers and screen sizes are checked, and the last accessibility review.
- [ ] **Colours, fonts and tone** (a one-page style guide), including the logo files in `images/banner/`.

**Cleanups noticed while writing the docs**

- [ ] The quirks listed at the end of the [account guide](account-guide.md#quirks-and-known-issues) (sign-in code length check, drop-in events, duplicated admin email, and so on).
- [ ] Move the remaining hard-coded content (the fee, "How membership works" steps) into data files; see [webmaster-guide.md](webmaster-guide.md#content-still-written-in-code).
- [ ] An automated check on pull requests that every `data/*.json` file is valid, every image path exists, and every `execId` matches. This would catch most webmaster mistakes before they go live.
