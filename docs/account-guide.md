# Account page guide (the member portal)

**Last updated:** 2026-11-30 · Reflects the code at commit `2d27c8e` plus the key-links change.
**Audience:** execs, the webmaster, and anyone who needs to remember exactly what the Account tab does.

The **Account** tab is the member portal. It is the only part of the site that needs Supabase. Everything on this page is read from the code, so if the two ever disagree, the code wins. Please fix this page in the same pull request.

**Contents:** [Who sees what](#who-sees-what) · [Signing in](#signing-in) · [Registering](#registering-first-visit) · [Membership and payment states](#membership-and-payment-states) · [Member tabs](#member-tabs) · [Checking in to events](#checking-in-to-events) · [Exec tools](#exec-tools) · [Admin tab](#admin-tab-club-account-only) · [Live updates](#live-updates) · [Privacy](#privacy-summary) · [Quirks and known issues](#quirks-and-known-issues)

---

## Who sees what

There are three kinds of signed-in person. The site works out which one you are every time you open it.

| | **Member** | **Exec** | **Admin (the club account)** |
|---|---|---|---|
| How you're recognised | Signed in with an `@uwaterloo.ca` address | A member whose email is on the exec list (Admin tab) | The email in `ADMIN_EMAIL` (`js/portal/config.js`) |
| Tabs | My membership, Events, Programs, Directory | All member tabs, plus the **Exec tools** group: Manage members, Attendance, Event sign-ups, Email list, Program admin | The Exec tools group plus the **Admin** tab. **No member tabs**, because the club address isn't `@uwaterloo.ca` |
| Must register first? | Yes, on first visit | Yes. Until an exec has registered as a member, they only see the registration form | No |

Things worth remembering:

- **Being on the public Execs page does not make someone an exec in the portal.** `data/execs.json` is only the photo/bio page and the office-hours roster. Portal access is controlled in **Account > Admin > Who's an exec**.
- Execs should use **their own `@uwaterloo.ca` account**, not the club account, so "Verified by", "Marked by" and comment authors show real names.
- A new exec gets access the next time they open the site after the admin adds them.
- Tab links look like `#account/membership`, `#account/manage`, and so on. A link to a tab you can't see opens the first tab you can.

---

## Signing in

1. On the Account tab, enter your `@uwaterloo.ca` email.
2. Supabase emails a one-time code. The page says **8 digits** (see [quirks](#quirks-and-known-issues)). The code works for about an hour and can only be used once. The same step creates the account for someone new.
3. Type the code. The page reloads and you are signed in on that device. The session is remembered until you press **Sign out**.
4. A first-time member lands on the registration form.

Other things that can happen:

| Situation | What the person sees |
|---|---|
| Not an `@uwaterloo.ca` address | "Please use your @uwaterloo.ca email address." (The club account address is also allowed.) |
| Wrong or expired code | "That code is wrong or has expired." Buttons: **Use a different email**, **Send a new code**. |
| Already signed in with a non-Waterloo address | "Use your Waterloo email" with a **Sign out** button. |
| Clicked **Sign in** from an Events or Programs button | A note explains why they need to sign in, then the same form. |

Why a code and not a link? University email scanners often open links automatically, which uses them up.

---

## Registering (first visit)

The registration form is **Register for <term>** (the term comes from `currentTerm` in `data/portal.json`). Fields marked * are required.

**Your details this term**

| Field | Notes |
|---|---|
| First name*, Last name* | Used everywhere execs see the person's name. |
| Year of study* | List comes from `years` in `portal.json`. |
| Work term status* | On study / On co-op. |
| Program* | Tick all that apply. List comes from `programs` in `portal.json`. |
| Dietary restrictions | Optional. Execs see it; used for food orders. |

**Tell us more** (labelled *Public to club members*; everything here is optional)

| Field | Notes |
|---|---|
| Interests | Tick boxes from `interests` in `portal.json`, plus a free-text "Other". |
| Actuarial co-ops so far | None yet up to 8. Each one needs a start month, company **and** role. |
| Other experience | Free text. |
| Skills | Tick boxes from `skills` in `portal.json`. |
| Credentials & Exams | Pick designations (ASA, FSA, ...) and exams, grouped into tabs (SOA, CAS, CIA / Other). Exams already covered by a chosen designation are hidden from the summary. |
| Contact | LinkedIn, contact email, website or GitHub. Links must start with `https://`. |
| **Show me in the member directory** | On by default. Turning it off hides the person completely. |

**Send me club emails** (on by default) controls whether they appear on the exec Email list.

Pressing **Register** creates their profile, an **unpaid** membership for the term, and a directory entry (if the directory switch is on). The form also explains who sees what, and the $5 fee.

---

## Membership and payment states

Every membership for a term is in exactly one state. This table is the most useful thing on this page.

| State | How a member gets there | Banner the member sees | Can sign up for events | Can **check in** to events | Programs and discount codes |
|---|---|---|---|---|---|
| **Not registered this term** | New term, hasn't pressed Renew | "You haven't registered for <term> yet", with a **Renew** button | No | No | No |
| **Awaiting payment** | Registered, nothing paid | Cash instructions, plus the WUSA number form | Yes | No ("Payment required" pop-up) | No |
| **Awaiting confirmation** (WUSA trial) | Member entered a 6-digit WUSA number | "We'll verify your WUSA payment by <date>" | Yes | **Yes**, until the trial ends | **No** (locked until verified) |
| **Awaiting confirmation, trial over** | The trial window passed and nobody confirmed | "We haven't been able to verify your WUSA payment yet" | Yes | No | No |
| **Flagged** | Same WUSA number is on two accounts, or WUSA had no record of it | Red box: "under review" or "Unverified" | Yes | **No** (paused until an exec sorts it out) | No |
| **Paid** | An exec confirmed it | No banner; **Paid** badge | Yes | Yes | **Yes** |
| **Paid, with a flag** | An exec marked a flagged account paid but hasn't cleared the flag | Asks them to confirm with an exec | Yes | Yes | Yes |

Key rules, straight from the code and `supabase/schema.sql`:

- **Event sign-up (RSVP) needs a current-term registration, not payment.** Check-in is where payment starts to matter.
- **The WUSA trial lasts 14 days** from the moment the number is entered (`submit_wusa_payment` in `schema.sql`). It can be used **once per term**. The code comments in `payments.js` and `schema.sql` say "three weeks", but the number actually used is 14 days, and the Guide page says "up to two weeks".
- A WUSA number must be exactly **6 digits**. If the same number is already on another account, both accounts are flagged and an exec reviews them.
- **Cash:** the member pays an exec (at the office or an event), and the exec marks them paid. There is no trial for cash.
- Members can never mark themselves paid. The database refuses it.
- WUSA sends the club a list of payments roughly every two weeks. Execs check the numbers against it (see [Check WUSA file](#manage-members)).

---

## Member tabs

### My membership

The main page after registering. From top to bottom:

- **Banners** (only when relevant): event check-in prompts, reminders for events they signed up for in the next 48 hours (including "You're on the waitlist (#3)"), and the payment banner for their state (above).
- **Left column**
  - **Membership**: one row per term with a status badge. If they haven't registered this term there is a **Renew for <term>** button. Renewing creates this term's membership (unpaid) and copies their details, so it is one click. Older terms show **Expired**.
  - **Events attended** this term, with how they signed in ("Signed in on phone", "Signed in with the door code", "Marked by <exec>").
  - **Email**: the club-emails switch.
  - **Account**: their email, **Sign out**, **Request account deletion** (asks for confirmation, then sends the request to the Admin tab).
- **Right column**: the same two forms as registration (**Your details this term** and **Tell us more**) with a **Save changes** button. Saving also updates this term's membership and their directory entry (created, updated or removed to match the directory switch).

### Events

Sign-up for events that use portal sign-up. Needs a current-term registration; payment is not needed.

- Shows every upcoming portal event, soonest first. Each card has the date, time, place, description, and either "N of M spots taken" or "Full · N on the waitlist", plus "Sign up by <deadline>" if there is one.
- **Register** (or **Join the waitlist** when full). If the event has questions, a short form opens first (text, yes/no, choice, checkbox; some are required).
- Once signed up the card shows **You're registered ✓** or **Waitlist #n**, with **Change my answers** and **Cancel my spot** / **Leave the waitlist**. Cancelling moves everyone behind them up automatically. Nothing is stored for the waitlist; positions are worked out from sign-up times.
- After the deadline, new sign-ups are not counted ("Not counted", with a **Remove it** button). After the event, the card says it has passed.
- Whether an event appears here, its capacity, deadline and questions are all set in `data/events.json` (see the [webmaster guide](webmaster-guide.md#dataeventsjson)).
- Unpaid members see a notice that they can sign up now but must pay before they can check in.

### Programs

**Locked until an exec has confirmed payment.** Members in a WUSA trial see: "Programs are for paid members ... While a WUSA payment is being verified, only events are open."

Once paid, the page has up to four cards:

1. **Resume critique**
   - Submit a link (Google Drive, OneDrive, anything reviewers can open), the roles they're applying for, optional companies, what feedback they want, an optional deadline, and tick a consent box. **The club stores only the link, never the file.**
   - Status badge: *Waiting for a reviewer* → *In review* → *Reviewed*, or *Link needs fixing*.
   - A timeline (Submitted / Viewed by a reviewer / Comments), the reviewers' comments, and a 1–5 star rating of the reviewer (optional comment). **Only the club account can read ratings.**
   - **Submit a new version** starts the next round. If a reviewer couldn't open the link, the form reopens for a new link.
2. **Mock interviews**: sessions created by execs for this term. **Register** / **Cancel**; "Full" sessions can't be joined. After an interview the member sees the written feedback (and an optional attached link) and can rate the session.
3. **Mentorship**: a sign-up form (mentor or mentee, year, work term, areas of interest, co-op experience, goals, LinkedIn, preferred meeting style, availability, and for mentors how many mentees they can take, up to `mentorMaxMentees`). Once matched, they see their partner's profile card with LinkedIn and email. A member **can't change their own role**; they ask an exec. Mentors get a **Mentor** badge in the directory if they are listed.
4. **Exam study discounts**: only appears if the admin has added at least one active code. Members press **Request** to reveal a code (with a **Copy** link); **Show again** reveals it again. **Every request is logged** (who, which code, how many times). Codes are stored in the database, never in the repository.

### Directory

Signed-in members search the other members of the **current term** who left the directory switch on.

- Cards show name, year, interests, co-ops, other experience, skills, LinkedIn/website/contact email, credentials and exams, and a **Mentor** badge. Email addresses and dietary details are never shown unless the person typed a public contact email.
- Search box matches name, skills and interests. Filters: year (see [quirks](#quirks-and-known-issues)) and Everyone / Mentors.

---

## Checking in to events

There are three ways a person ends up marked present:

1. **From their phone, on My membership.** From `checkInOpensMinutesBefore` minutes before the event starts (default 15, set in `portal.json`) until it ends, a prompt appears for every event in `events.json` they haven't attended: **<event> is on now → Sign in to this event**. Members who can't check in yet see "Payment required" with instructions.
2. **By scanning the door QR code.** An exec opens **Attendance > Show door check-in QR** and prints or displays it. The code is a link to `#checkin/<event-id>`. The scan page checks, in order: the event exists → they're an `@uwaterloo.ca` member → they've registered → they aren't already checked in → this term's membership exists → they can sign in (paid, or in an active WUSA trial, and not flagged) → the check-in window is open. Then it marks them present and shows a green "You're signed in" screen to show an exec.
3. **An exec marks them present** in the Attendance tab.

Each attendance record remembers how it was made (phone, door code, exec), and whether it happened during an unverified WUSA trial.

---

## Exec tools

Everything here needs the exec flag. These pages use the same live-update mechanism, so several execs can work at once.

### Manage members

The member table for the current term.

- **Stat tiles:** Registered this term, Paid, Awaiting payment, Awaiting confirmation (and how many are due to verify), Flagged, Past members who haven't renewed.
- **Search** by name or email. **Filters:** All, Awaiting payment, Awaiting confirmation, Flagged, Paid, Past members, No club emails.
- **Export list (CSV)** downloads whoever the current filter and search show (name, email, term, year, program, events attended, payment status). WUSA numbers and dietary notes are deliberately left out.
- **Click a row** to open the drawer: details, programs/interests/co-ops/skills/exams, events attended, the **Club emails** switch, and the payment panel.
- **Payment panel**
  - *Awaiting payment:* choose **WUSA** (6-digit confirmation number required) or **Cash**, then **Mark as paid**. "Verified by" is filled from your login. Every payment is logged with who and when.
  - *Awaiting confirmation (WUSA):* a box shows the number they entered, when, and the "check with WUSA by" date. **WUSA confirmed it: mark paid** or **WUSA can't find it: flag**.
  - *Flagged:* shows the reason, with **Clear flag**. Marking a flagged account paid from proof clears the flag.
  - *Paid:* shows how and by whom, with **Undo this payment** (kept in the history; an unpaid mentor loses their Mentor badge).
  - *Past member:* **Renew for <term> and mark paid** in one step.
  - Typing a WUSA number that is already on another account asks you to confirm, and flags both accounts.
- **Check WUSA file...** Upload the CSV WUSA sends. The tool finds every 6-digit number in it and shows a summary before changing anything:
  - **will be marked paid** (numbers in the file; the file's email may differ from the account, which is fine),
  - **not in the file → flagged as unverified** (only if the number was entered more than 14 days ago),
  - **entered recently** (left alone; they may be in the next file),
  - **shared numbers** that match no email (left for you to check by hand), and duplicates that stay flagged.
  Press **Apply changes** to commit.

### Attendance

For the door.

- Pick the event (it starts on the one nearest to today). Counters show **Present**, **Paid tonight**, **Awaiting verification**.
- Search a member (at least two letters of a name or email). What you see depends on their state:
  | Their state | Buttons |
  |---|---|
  | Already present | "Present ✓" and the time |
  | Paid | **Mark present** |
  | Awaiting confirmation (WUSA) | **Saw proof: mark paid + present** or **Wait for WUSA: mark present** |
  | Flagged | Ask for proof; **Mark paid + present** |
  | Registered, not paid | Collect payment, then **Mark paid + present** |
  | Not registered this term (expired) | **Renew + collect payment + mark present** |
- **Present so far** lists everyone, newest first, with how they were marked. Unverified trial members get an **Unverified** badge.
- **Show door check-in QR** opens a printable code for the event, with the window it works in.

### Event sign-ups

For events that use portal sign-up.

- Event picker (starts on the one nearest today). Tiles: Registered (out of capacity), Waitlist, Came (of registered), Walk-ins.
- A dietary-needs summary for everyone registered, then three lists: **Registered** (numbered), **Waitlist**, and **Signed up after the deadline (not counted)**. Each row shows year, dietary needs, answers to the event's questions, Paid / Not paid, and **Here ✓** if they attended.
- **Remove** takes someone off; everyone behind them moves up. **Copy list (CSV)** copies the whole sheet to the clipboard to paste into a spreadsheet.

### Email list

Everyone who registered in the **current term or the previous 3** (`emailListTerms` in `portal.json`), minus anyone who turned off club emails.

- Tiles: emails included, opted out, older members (not included), terms covered. A preview of the first 12 people.
- **Copy N emails** (comma-separated, for the BCC line) or **Download CSV**.
- Always include an unsubscribe option in what you send, and point people to the email switch on My membership.
- This page loads once; reload it to see recent changes.

### Program admin

Three sub-tabs for the current term.

- **Resume critique:** a queue sorted by urgency (link problems first). **Open resume link** opens it and marks it viewed, and assigns you as reviewer if no one is. **I'll review this** claims it without opening. **Can't open this link** sets *Link needs fixing* and posts a ready-made comment asking the member to fix sharing. **Save comment** (the member sees it immediately). **Mark reviewed.**
- **Mock interviews:** **New session** (date and time, location, interviewer). For each session: **Mark full** / **Reopen**, **Delete**, the list of registered members, and a feedback box (plus an optional file link) per person, saved with **Save feedback**.
- **Mentorship:** tiles for mentees, mentors, mentees without a mentor, mentors with room. Select a waiting mentee to see up to five suggested mentors, ranked by shared interests, a higher year, and a matching meeting style. **Pair** creates the match; **Unpair** removes it. These are suggestions; you choose. A mentor can never exceed the number they chose or `mentorMaxMentees` (3 by default; `schema.sql` also enforces 3). Earlier terms' pairs are listed below for reference.

---

## Admin tab (club account only)

- **Who's an exec:** search members and flip the switch. To add someone who hasn't registered yet, type their `@uwaterloo.ca` email under **Add an exec by email**. **At the start of each term, add new execs and switch off outgoing ones.**
- **Reviewer ratings:** anonymous 1–5 star ratings of resume reviewers and mock interviewers, shown as an average per reviewer with the latest comment.
- **Discount codes:** add a code (name, the code, an optional note for members), turn it off or on, or delete it. Saving with an existing name replaces that code. Codes live in the database only.
- **Code requests:** who requested which code, how many times, and when.
- **Account deletion requests:** members who pressed *Request account deletion*. The workflow is in [supabase-setup.md](supabase-setup.md#deleting-someones-data); press **Mark done** afterward.

The admin loads once when opened; reload to see recent changes.

---

## Live updates

Manage members, Attendance, Event sign-ups and Program admin check the database about **every 5 seconds** (and immediately after you save), so two execs working at once see each other's changes. All other pages load once when opened.

---

## Privacy summary

- Execs see everything a member enters, payments, attendance and all program data.
- Other members only see the "Tell us more" section, and only if the directory switch is on.
- Payment details (WUSA numbers) are only ever seen by execs.
- Resume links are shown only to the member, the assigned reviewers and execs, never in the directory.
- Ratings can only be read by the club account.
- All of this is enforced by rules inside the database (`supabase/schema.sql`), so editing the website's JavaScript can't grant more access.

---

## Quirks and known issues

Found while writing this page. Fixes are welcome as pull requests; each is small.

1. **Directory year filter only offers 1A, 1B, 2A and 2B.** `views/directory.js` shows `years.slice(0, 4)`, a leftover from when the year list was "1st year" to "4th year". Members in 3A and later can't be filtered by year.
2. **Sign-in code length.** The page says 8 digits and accepts 6–10. Supabase's email OTP length setting must match (see [supabase-setup.md](supabase-setup.md)).
3. **"Three weeks" in code comments.** `payments.js` and `schema.sql` comments say the WUSA trial is three weeks; the real value is 14 days. Fix the comments or the number so they agree.
4. **Drop-in events show a Register button.** An event with an empty `registerUrl` and no `registration` field gets portal sign-up. For study nights and socials add `"registration": false`.
5. **The club email and admin email are written in two places** (`config.js` and `app_admin_email()` in `schema.sql`). They must match.
6. **Fee and eligibility text is hard-coded in JS** (`$5 per term`, "MathSoc members only") in `pages/home.js` and `portal/views/membership.js`, and in `data/guide.json`. If the fee changes, update all three.
