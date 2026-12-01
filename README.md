# UW ActSci Club Website

The website for the University of Waterloo Actuarial Science Club. It has two halves:

- **The public site**: Home, Events (calendar), Resources, Programs, Guide and Execs pages. All of its content comes from small JSON files in `data/` and pictures in `images/`, so updating it never means touching code.
- **The member portal** (the **Account** tab): sign-in, club registration, payments, event sign-up and check-in, the member directory, and the mentorship, resume critique and mock interview programs. It runs on [Supabase](https://supabase.com).

It is a static site (plain HTML, CSS and JavaScript, no build step) published with GitHub Pages. **Merging to `main` publishes the site.**

**Last updated:** 2026-11-30

## Start here

| I want to... | Read |
|---|---|
| Update events, execs, links, images, or do the start-of-term tasks | [Webmaster guide](docs/webmaster-guide.md) |
| Know what each public page does | [Site guide](docs/site-guide.md) |
| Know exactly what the Account page does | [Account guide](docs/account-guide.md) |
| Make or review a pull request | [Contributing](docs/contributing.md) |
| Set up Supabase, or handle a deletion request | [Supabase setup](docs/supabase-setup.md) |
| Change the code | [Architecture](docs/architecture.md) |

The full index, changelog, and the list of things still to document are in [docs/README.md](docs/README.md).

## Preview it on your computer

Browsers block data files when you double-click `index.html`. In the project folder, run:

```
python3 -m http.server
```

and visit <http://localhost:8000>.

## What you normally edit

Only these two folders:

```
data/     text, dates and links  (site, links, events, key-dates, office-hours, execs,
          resources, programs, guide, portal)
images/   pictures               (banner, general, execs, teams, events, sponsors, resources)
```

Everything else (`js/`, `css/`, `supabase/`) is code. Changes there need a code owner's review. See [Contributing](docs/contributing.md).

## Publishing

Settings > Pages > Deploy from a branch > `main` / root. The site appears at `https://<username>.github.io/<repo>/`.

## Getting help

- Something on the site is broken or wrong: open an issue using the **Bug report** template.
- A page needs new text, links or pictures: open an issue using the **Content update** template.
- Sign-in or portal trouble: see the troubleshooting table in [Supabase setup](docs/supabase-setup.md#troubleshooting).
