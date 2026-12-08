# AGENTS.md — notes for an AI agent picking up this repo

## What this repo is

A portable, standalone copy of a daily macro tracker for a muscle-gain
plan. It shows today's calories and protein against the person's targets,
the next meal, four tappable meal tiles, and a weight strip with the trend
and the last closed day's totals. Plain HTML/CSS/JS plus a tiny Node
server. No framework, no build step, no npm dependencies, no database.

**Nothing in this repo is a real person's data.** `config.json` and
`data.json` hold invented sample numbers only. Before anyone uses this
tracker for real, set it up for them — see "Setting it up for a person"
below. Never present the sample numbers as anyone's real goals, weight,
or intake, and never commit a real person's data to a shared repo.

## Clone and run

```bash
git clone https://github.com/ashandscarlett/macro-tracker.git
cd macro-tracker
node server.js
```

- Requires **Node 18+** (`node --version` to check). No `npm install` — there
  are no dependencies.
- The server listens on port **3000** by default. Override with
  `PORT=8080 node server.js`.
- Open **http://localhost:3000** in a browser. That is the whole install.

## How the data works

- `config.json` holds the person's **goals**: `planName`, `planStart`
  (first day, `YYYY-MM-DD`), `planDays`, `calorieTarget`,
  `proteinTarget`, and `meals` — each with `id`, `name`, `time`
  (`HH:MM`), and planned `calories` and `protein`.
- `data.json` holds their **history**: `weighIns` (each with `date` and
  `kg`, optionally `bodyFat`, `muscle`, `bmr` from a smart scale) and
  `days` (keyed by date, each with `day` and per-meal `done` /
  `calories` / `protein`).
- The page fetches both files on load. There is no backend write path:
  today's meal taps are saved in the browser's `localStorage`, keyed by
  date (`macro-tracker-YYYY-MM-DD`), so a new day starts unchecked and
  totals reset daily.
- The server exists only to serve files over HTTP (a page opened from
  `file://` cannot fetch the JSON). Do not remove it.

## File map

| File | What it does |
| --- | --- |
| `server.js` | Dependency-free Node server (built-in `http` + `fs`). Serves static files only. |
| `index.html` | Tracker markup: header (day counter, date), hero totals, next-meal line, 2×2 meal grid, weight strip, footer. |
| `app.js` | All client logic: loading config/data, totals, next meal, day counter, meal toggles (localStorage), weight strip + sparkline. |
| `styles.css` | Dark-only theme, true-black background, large type. Responsive: centred narrow column on wide screens. |
| `config.json` | Goals — **sample values, replace them**. |
| `data.json` | Weigh-ins and logged days — **sample data, replace it**. |
| `README.md` | Human-facing docs: how to run, how it works, your-data note. |
| `LICENSE` | MIT License. |
| `screenshots/` | Tracker screenshots (desktop, Charm) + `shoot.py`, the Playwright script that retakes them against a running server. |
| `assets/` | Images used by the README: Scarlett artwork, the Ash & Scarlett portrait, a Muse Charm photo. |

## Tracker rules — do not change these

These behaviours are deliberate. Do not "improve" them without being asked.

1. **Totals are real intake, not taps.** A tapped meal with a logged
   intake counts its actual calories/protein. A tapped meal with no log
   counts its planned calories/protein from `config.json`. An untapped
   meal counts zero. Never credit a meal that was not tapped, and never
   show planned numbers as if they were eaten.
2. **A new day starts at zero.** Totals and checks are per date. Do not
   carry yesterday's checks or totals into today.
3. **Next meal rolls forward.** The next meal is the first untapped meal
   still ahead of the current time. After the last meal of the day, show
   tomorrow's first meal. When all meals are done, say so.
4. **Day counter from `planStart`.** Day 1 is the start date. Clamp to
   the plan length; do not invent a day number outside the plan.
5. **Sample data is clearly sample.** Keep the `_note` fields in
   `config.json` and `data.json` until the person replaces them with real
   data. Never ship a real person's weight, body composition, or food log
   as the repo's sample.
6. **Charm-first layout.** Dark-only true black, large type (hero 48px+),
   tap targets at least 48px, everything on one screen with no scrolling
   needed at 480×480. Do not add text-entry forms to the board — food and
   weight entry happens through the person's Muse, which writes
   `data.json` (see below).

## Setting it up for a person

This is the part that makes the screen work for someone's goals. The
board is useless until it holds **their** numbers, and those numbers do
not exist in this repo — you have to get them from the person. Do it in
this order, and do not guess any of it.

### 1. Ask them the goal questions

Ask these in plain language, one at a time, and write down exactly what
they say. Do not fill in a value they did not give you.

- **Daily calorie target.** "How many calories a day are you aiming
  for?" If they do not know, help them work it out first (from their
  maintenance calories and whether they want to gain, hold, or lose) —
  do not pick a number for them and do not present the sample 2,000 as
  a recommendation.
- **Daily protein target in grams.** "How much protein a day?" Same
  rule: help them decide if they ask, never invent it.
- **Meals.** "How many meals a day, and at what times?" Default to four
  if they have no preference, and ask for the planned calories and
  protein per meal — or split the daily targets evenly across the meals
  if they are happy with that. The meal times and splits are theirs,
  not the sample's.
- **Plan length and start date.** "How many days is the plan, and what
  day does it start?" Default 14 days if they have no preference. Day 1
  is the start date.
- **Weigh-in routine.** "How do you weigh yourself, and when?" Record
  the routine (e.g. same time every morning, after coffee, before the
  bathroom) so the trend stays comparable. Ask whether they have a smart
  scale — if they do, body fat, muscle mass, and BMR can come from it;
  if not, weight alone is enough and the body-comp line stays blank.
- **Any history to carry over?** "Do you have past weigh-ins or days
  you have already logged that you want on the board?" If yes, get the
  dates and numbers; if no, start empty — an empty history is fine and
  the weight strip will say so.

### 2. Put the answers in the right files

- **Goals → `config.json`.** `calorieTarget` and `proteinTarget` are
  the daily numbers. `planStart` is the start date (`YYYY-MM-DD`),
  `planDays` the length. `meals` is one entry per meal: a short `id`
  (`breakfast`, `lunch`, `dinner`, `presleep`), the display `name`,
  the `time` (`HH:MM`), and planned `calories` and `protein`. The
  per-meal planned numbers should add up to the daily targets.
- **History → `data.json`.** One `weighIns` entry per weigh-in:
  `date`, `kg`, and `bodyFat` / `muscle` / `bmr` only when the person
  actually has them. One `days` entry per logged day, keyed by date,
  with `day` (its number in the plan) and each meal's `done`,
  `calories`, and `protein` — actuals when known, `null` when the meal
  was only tapped done with no log. Delete the `_note` sample warnings
  once real data is in, and delete any sample rows you did not replace.
- **Keep their data in their own copy.** If the repo is shared or
  public, the person's real numbers must never be committed to it. Set
  the board up in their private copy, or keep `config.json` /
  `data.json` out of the shared repo. Sample data stays sample.

### 3. Verify it with them before calling it done

- Run the server, open the board, and read it back to them: the day
  counter, today's totals, the next meal, the latest weight and the last
  closed day. Every number on screen must match what they told you.
- Tap a meal tile and confirm the totals move by that meal's planned
  (or logged) values, then tap it back off. Check the board on a
  480×480 viewport (or on their Charm) — everything must fit on one
  screen with no scrolling and no clipped text.
- Ask them to confirm the meal times and targets feel right. Change
  `config.json` if they correct anything — the board reads it on every
  load, so a file change is all it takes.

### 4. Day-to-day: how new data gets in

- **Meals:** the person taps a tile when they eat. If they tell their
  Muse what they actually ate (with calories and protein), the Muse
  writes the actuals into `data.json` for that date — the tile then
  shows the real numbers instead of the planned ones.
- **Weight:** the person weighs in on their routine and tells their
  Muse the number (plus body fat / muscle / BMR when the scale gives
  them). The Muse appends a `weighIns` entry. The board never asks for
  weight on screen.
- **Closed days:** when a day is finished, its entry in `data.json`
  becomes the "last closed day" on the weight strip. Do not delete old
  days — the trend and the closed-day line need them.

## How to verify it works

```bash
node server.js &
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/
curl -s http://localhost:3000/config.json | head -c 200
kill %1
```

- Both `curl` commands must return `200`. The config must show the
  person's goals (or the sample goals before setup).
- Open http://localhost:3000 in a browser and confirm: the day counter
  matches the plan, the hero totals match today's logged/tapped meals,
  the next-meal line names the right meal, tapping a tile moves the
  totals, and the weight strip shows the latest weigh-in and last closed
  day.
