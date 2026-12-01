# Supabase: setup, security, retention and deletion

**Last updated:** 2026-11-30 · Reflects the code at commit `2d27c8e`.
**Audience:** the person who owns the club's Supabase project and the club account. Most webmasters never need this page; the day-to-day guide is [webmaster-guide.md](webmaster-guide.md).

**Contents:** [What Supabase does here](#what-supabase-does-here) · [Settings in config.js](#settings-in-configjs) · [Setting up a new project](#setting-up-a-new-project) · [Test it](#test-it-after-setup) · [How the data is protected](#how-the-data-is-protected) · [What is stored](#what-is-stored) · [What is cleaned up, and when](#what-is-cleaned-up-and-when) · [Deleting someone's data](#deleting-someones-data) · [Owning the accounts](#owning-the-accounts) · [Troubleshooting](#troubleshooting)

---

## What Supabase does here

Supabase is a hosted database plus a sign-in service. The site uses it for two things:

1. **Sign-in.** Members sign in with a one-time code emailed to their `@uwaterloo.ca` address. There are no passwords.
2. **Storing and protecting club records:** members, payments, attendance, event sign-ups, directory entries, program data and discount codes.

There is no server code to maintain. The "backend" is the SQL in `supabase/schema.sql`, which lives inside Supabase. The public pages never touch Supabase; it is only loaded when someone opens the Account tab (`js/portal/supabase.js`).

All records live in **one table, `docs`**: each row is a *collection name* (like `memberships`), an *id*, and a block of JSON. `js/portal/dbcore.js` wraps this in Firestore-style calls because the portal was originally built on Firestore.

```
Browser  ->  query_docs()  ->  docs table   (reads: rows filtered by the read rules)
Browser  ->  apply_ops()   ->  docs table   (writes: every change checked by app_authorize())
Browser  ->  submit_wusa_payment(), request_discount_code(), event_queues() ...   (special actions)
```

Nobody can read or write the table directly.

---

## Settings in `config.js`

`js/portal/config.js`:

| Setting | What it is |
|---|---|
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Which Supabase project to talk to. **These are meant to be public** (they ship in the page); the data is protected by the rules in `schema.sql`, not by hiding them. **Never** put the `service_role` / secret key in this repository. |
| `ADMIN_EMAIL` | The club account. It **must match** `app_admin_email()` near the top of `supabase/schema.sql`. |
| `MEMBER_EMAIL_ENDING` | `@uwaterloo.ca`. Only these addresses can register. |
| `SUPABASE_JS_VERSION` | Version of Supabase's browser library, loaded from the jsDelivr CDN. |

> **Heads up:** as of 2026-11-30 the repository contains values for a **test** project and a personal admin email. They must be replaced when the club's real project is created (steps below).

---

## Setting up a new project

You need two accounts. Use accounts the **club controls**, not a personal one, so the project outlives any one person (see [Owning the accounts](#owning-the-accounts)).

1. **Create the club account email.** A new club-owned address that is used for this and nothing else, for example `asclub-noreply@gmail.com` (the name is only an example). It must be an inbox someone can actually read: Supabase emails the sign-in code there every time the admin signs in. Turn on two-step verification and store the recovery details somewhere at least two execs can reach. **It cannot end in `@uwaterloo.ca`.** Do not share its password in an issue or chat; use a password manager or hand it over in person.
2. **Create a Supabase project** (sign up with a club email or GitHub account). Choose a region close to Waterloo (for example, Canada Central). Save the database password in the password manager.
3. **Copy the project URL and the publishable ("anon") key** from Project Settings > API (or the **Connect** button) into `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `js/portal/config.js`.
4. **Put the club account email in two places**, spelled the same:
   - `ADMIN_EMAIL` in `js/portal/config.js`
   - `app_admin_email()` at the top of `supabase/schema.sql`
5. **Run the schema.** Paste all of `supabase/schema.sql` into Supabase > SQL Editor > New query, and press Run. It is safe to run again later; it replaces its own functions. This creates the table, every security rule, the WUSA trial and discount-code functions, and the sign-up filter function.
6. **Switch on the sign-up filter:** Authentication > Hooks > Before User Created > Postgres function > `public.hook_before_user_created`. This stops anyone without an `@uwaterloo.ca` address (or the club address) from creating an account.
7. **Check the sign-in email.** The Supabase email template must include the code (`{{ .Token }}`), not just a link. The site asks people to type a code because university email scanners often open links and use them up. The sign-in page tells people the code has **8 digits**, so Supabase's email OTP length setting must also be 8.
8. **Plan for busy weeks.** Supabase's built-in email sender is rate-limited. If codes stop arriving during registration week, set up custom SMTP in Supabase before it becomes a problem.
9. **Open a pull request** with the two changed files (`config.js`, `schema.sql`), following [contributing.md](contributing.md). After it merges the site uses the new project.
10. **Sign in once as the club account**, open **Account > Admin**, and add the execs (**Who's an exec**). Then add this term's discount codes (**Discount codes**).

**Moving to a different project later?** Redo steps 2 to 10. Records don't move automatically.

---

## Test it after setup

A quick end-to-end check. Use two browsers (or one normal and one private window).

- [ ] The Account tab shows the sign-in form (not "isn't switched on yet").
- [ ] Signing in with a non-Waterloo address (other than the club account) is refused.
- [ ] Signing in with the club account works, and shows the **Admin** and exec tabs but no member tabs.
- [ ] Signing in with a real `@uwaterloo.ca` address works, and the registration form appears.
- [ ] After registering, **My membership** shows **Awaiting payment**.
- [ ] The club account marks them paid from **Manage members** (WUSA with a 6-digit number, or cash). The member's page changes to **Paid** after a reload, and **Programs** unlocks.
- [ ] Add a test exec under **Admin > Who's an exec**; after they reload, the exec tabs appear.
- [ ] Entering a 6-digit WUSA number as a second test member shows **Awaiting confirmation**, and **Events** sign-in is allowed while **Programs** stays locked.
- [ ] Add a test discount code; a paid member can request it and the request appears under **Code requests**.
- [ ] Delete the test accounts afterward (see [Deleting someone's data](#deleting-someones-data)).

---

## How the data is protected

- Row-level security is on and direct access to the `docs` table is revoked. The only ways in are the functions:
  - **`query_docs`** reads. Which rows come back is decided by `app_can_read()` for the signed-in person.
  - **`apply_ops`** writes (up to 50 changes at once, all-or-nothing). Each change is checked by `app_authorize()` before it is saved.
  - Special functions: `submit_wusa_payment` (starts the WUSA trial), `list_discount_codes` and `request_discount_code`, `event_queues` (anonymous queue positions).
- The rules are enforced **in the database**, so editing the website's JavaScript cannot give anyone more access.
- Rules worth knowing: members can never set `paid` on their own membership; programs, check-in and discount codes require a paid membership (check-in also allows an active WUSA trial); a mentor can never have more than 3 mentees; event sign-ups must have a current timestamp (so nobody can back-date to skip the queue); resume links must start with `http(s)://`; only the club account can delete member and membership records.
- To change what anyone is allowed to do, edit `app_can_read` / `app_authorize` in `schema.sql` and run the file again.

---

## What is stored

| Collection | Contents | Who can read it |
|---|---|---|
| `users` | Profile: name, year, work term, dietary, programs, interests, skills, co-ops, LinkedIn, credentials, exams, email preference | The person; execs |
| `memberships` | One per person per term (`<uid>_<term>`), with `paid`, payment status, `verifyBy`, flags | The person; execs |
| `payments` | Method, WUSA number, who verified, full history | Execs only |
| `attendance` | One per person per event | The person; execs |
| `directory` | The public profile for the current term | Signed-in members; execs |
| `eventRegistrations` | Event sign-ups and answers | The person; execs |
| `resumeRequests` (+ comments), `mockSessions`, `mockRegistrations`, `mentorProfiles`, `pairings` | Program data | The people involved; execs |
| `ratings` | Anonymous reviewer ratings | Club account only (a member can read back their own) |
| `discountCodes` | The actual codes | Club account only |
| `codeRequests` | Who requested which code (not termly; the club account resets it from Admin) | Club account only |
| `execs` | Who has exec access | Execs |
| `deletionRequests` | Members asking to be deleted | Club account only |

---

## What is cleaned up, and when

- **Old program data: run `supabase/purge-old-terms.sql` once a term.** It deletes mentorship pairings, mentor/mentee profiles, resume requests (with comments), mock interview sign-ups (with feedback), and their ratings, for any term older than the last 4 (the current term plus 3 before it, the same window as the email list).
  1. Open it in Supabase > SQL Editor.
  2. Set `v_current` (for example `'winter-2027'`) and `v_keep` on the two lines marked `CHANGE THIS`.
  3. Run it as is. It only **counts** what it would delete (see the Messages tab).
  4. If the numbers look right, change `v_dry_run` to `false` and run it again.
- **Not removed by that script:** members and their memberships, attendance, directory entries, event sign-ups, mock interview *sessions*, and payment records.
- **Nothing automatically deletes inactive members.** A member who stops renewing stays in the system (and shows under "Past members") until they ask to be deleted or an admin removes them. This is an open decision for the club (see [docs/README.md](README.md#documentation-backlog)).
- **Keep `emailListTerms` in `portal.json` and `v_keep` in the purge script the same.** The mentorship tab tells execs that pairings are cleared after the same number of terms as the email list.

## Deleting someone's data

When a member presses **Request account deletion** (My membership), the request appears under **Account > Admin > Account deletion requests**.

1. Open `supabase/delete-member.sql` in Supabase > SQL Editor.
2. Replace the email on the line marked `CHANGE THIS`, and run it.
3. Back on the Admin tab, press **Mark done**.

The script removes their profile, memberships, attendance, directory entry, event sign-ups, program records, the comments and ratings attached to their requests, their discount-code request log, their mentorship pairings (and fixes every mentor's mentee count), and their login. **Payment records are kept on purpose.** Check the university's and WUSA's rules for how long payment records must be kept before removing that exception (the script says where).

---

## Owning the accounts

The project should survive an exec team changing. Before you finish setup:

- [ ] At least **two** current execs can sign in to the Supabase project (Organization settings > Team) and to the club account email.
- [ ] The password manager entry, 2-step verification and recovery email/phone for the club account email are recorded somewhere two execs can reach.
- [ ] The Supabase project is owned by a club account, not a personal one.
- [ ] A yearly handover step is written down: who gets the club account, and who is removed.
- [ ] A free-plan project can be paused after a period of inactivity, so check the dashboard at the start of each term (or move to a plan that doesn't pause).

---

## Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| Account tab says "The member portal isn't switched on yet" | `config.js` values are empty or still placeholders. |
| "The member portal couldn't load" | No internet, or Supabase is unreachable. If it persists, check the Supabase dashboard (the project may be paused). |
| "Please use your @uwaterloo.ca email address" | Only `@uwaterloo.ca` and the club address can sign in. |
| Sign-in code doesn't arrive | Check spam/junk; use **Send a new code**. If it happens to many people, see setup steps 7 and 8. |
| "That code is wrong or has expired" | Codes are single-use and last about an hour. Send a new one. |
| An exec doesn't see the exec tabs | They must be added under Admin > Who's an exec, must have registered as a member, and need to reload the site. |
| A member can't open Programs | Their payment hasn't been confirmed (a WUSA trial doesn't unlock programs). Mark it paid in Manage members. |
| A member can't check in | Their membership is awaiting payment, in a flag, or the check-in window isn't open (it opens 15 minutes before the event). |
| Registration says it was blocked | They signed in with a non-Waterloo address. |
| Everything is "Expired" at the start of a term | Expected after you change `currentTerm`. Members press **Renew**. |
| Discount codes section doesn't appear for a member | They aren't paid, or the admin hasn't added any active code. |
| "The site could not load its data" | A typo in a JSON file in `data/` (no comments or trailing commas allowed). |
| Admin or exec pages show an error about a missing function or table | `schema.sql` wasn't run (or an older version was). Run the current file again. |
