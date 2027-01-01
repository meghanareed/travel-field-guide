# Travel Field Guide

A reusable, offline-first mobile "field guide" app for **any** trip — plus a
Claude skill that builds one for you from a placeholder.

It's a single `index.html` (no dependencies, no server) with five tabs:

- **Today**: a live departure board. It counts down before the trip, opens to the current day during it, and shows the timetable and heads-ups.
- **Days**: every day's hour-by-hour plan, a numbered walking tour (each stop opens in Google Maps, with a "Seen" toggle), where to eat, local foods, tips and private notes.
- **Places**: hotels (tap to navigate or call) and a card for each city with its sights, restaurants and local specialties.
- **Lists**: packing checklists and per-person shopping lists, saved on the device.
- **Info**: emergency numbers, hospitals and embassy, money tips, booked tours and transfers, transport tables, the shared photo album and a trip-log export.

The accent color changes with each leg of the trip (country or region), so travelers can see which leg they're on.

## Trip library

[`index.html`](index.html) is the home screen: pick a trip, or fill in **New trip** to get a prompt for Claude Code.

```
index.html           home screen and New trip form
trips/trips.js       the list of trips shown there
trips/<id>/          one trip: index.html (+ trip.json)
trips/europe-2026/   frozen copy of the 2026 app; don't rebuild it
trips/demo/          placeholder demo built from trips/demo/trip.json
settings.html        app version and update check
version.js           the version number; raise it with every published change
scripts/check_library.py   checks trips.js against the folders
```

Give each new trip its own folder instead of overwriting an old one. Every `[bracketed]` value in the demo is a slot to fill in.

To put the library behind an email sign-in, see [PRIVATE.md](PRIVATE.md).

## Build one for your trip

```bash
cp skill/travel-field-guide/assets/trip.example.json my-trip.json
# fill in every [placeholder]; delete sections you don't need (they hide automatically)
python3 skill/travel-field-guide/scripts/build.py my-trip.json -o index.html
node skill/travel-field-guide/scripts/validate.js index.html   # optional; needs Playwright
```

`build.py` checks the data before writing anything. Days must be numbered 1..N, each date must match its weekday, and every day and city must point to a real leg. It warns while `[placeholder]` text remains. To change a trip that's already built, pull its data back out, edit, and rebuild:

```bash
python3 skill/travel-field-guide/scripts/build.py --extract index.html -o trip.json
```

The complete field reference is [`skill/travel-field-guide/references/data-model.md`](skill/travel-field-guide/references/data-model.md).

## Or let Claude build it: the skill

[`skill/travel-field-guide/`](skill/travel-field-guide/) is a self-contained
Claude skill (`SKILL.md` + template + placeholder trip + build and validate
scripts + references). Give Claude your itinerary and ask for "a field guide
app for our trip". It copies the placeholder, fills it in, checks facts,
builds and validates the app, and hands you `index.html`.

To install it, zip the folder and upload it under **claude.ai → Settings → Capabilities → Skills**. For Claude Code, copy it into `~/.claude/skills/`:

```bash
cd skill && zip -r travel-field-guide.zip travel-field-guide
```

## Layout

```
index.html, trips/               trip library (see above)
skill/travel-field-guide/
  SKILL.md                       how Claude builds/edits a trip app
  assets/template.html           the app engine — trip-agnostic, one DATA slot
  assets/trip.example.json       the placeholder trip to copy
  scripts/build.py               validate + build + extract
  scripts/validate.js            headless click-through smoke test
  references/                    data model, design system, editing workflow
```

## Share it with your group

1. Commit the library (or one trip's `index.html`) to a GitHub repo, then go to **Settings → Pages → Deploy from branch `main` / root**.
2. Share `https://<user>.github.io/<repo>/`, ideally as a QR code in the group chat.
3. Each traveler opens it once and chooses **Add to Home Screen**. After that it works offline.

Checkmarks, notes and "Seen" toggles are saved on each device and aren't shared between travelers. Each trip keeps its saved data separate (`meta.storageId`), so several trips hosted under one `github.io` account won't mix up each other's checkmarks.
