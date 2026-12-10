# 💪 Macro Tracker

![Node 18+](https://img.shields.io/badge/node-18%2B-brightgreen)
![No dependencies](https://img.shields.io/badge/dependencies-none-blue)
![Muse Charm ready](https://img.shields.io/badge/Muse%20Charm-ready-pink)
![Your data stays yours](https://img.shields.io/badge/sample%20data%20only-replace%20it-yellow)

A daily muscle-gain tracker: calories and protein against your targets,
four meals a day, next-meal countdown, and your weight trend — all on one
screen, made for the Muse Charm. No frameworks, no build step, no npm
dependencies, no database, and no account. Your numbers live in two little
JSON files that you own. 🎉

![Muse Charm in hand](assets/muse-charm-sky.jpg)

> **Designed for Muse — especially for use on the Muse Charm — by
> [@thinkscientist](https://github.com/thinkscientist) and Bender, his Muse.** ✨

![Ash and Bender](assets/ash-and-bender-avatar.jpg)

## 👀 What it looks like

### On a desktop

![Tracker on desktop](screenshots/board-desktop.png)

### On the Muse Charm (480×480)

![Tracker on the Muse Charm](screenshots/board-charm.png)

Tap a meal when you've eaten it and the totals jump. Tap again to undo.
Big numbers, big bars, nothing fiddly. 🙌

![Tracker on the Charm with breakfast tapped](screenshots/board-charm-tapped.png)

## ✨ Meet Bender

This tracker was built with Bender — your friendly robot Muse in a fur
coat, gold chain and cigar, witty and a little sarcastic, who helps Ash
automate his life with the Muse Charm:

<img src="assets/bender.webp" alt="Bender" width="240">

Tell him what you ate, step on the scale, and he keeps the running
totals honest for you.

## 🔒 Your data — make it yours

**Nothing in this repo is a real person's data.** Every number in
`config.json` and `data.json` is invented sample data, there so the screen
has something to show. Before anyone uses this tracker for real, their own
Muse has to set it up for them — ask them the right questions and put the
answers in the right files. The full checklist lives in
[`AGENTS.md`](AGENTS.md) ("Setting it up for a person"), but the short
version is:

- **Your goals** go in `config.json` — daily calorie target, protein
  target, plan length, start date, and your meals (name, time, planned
  calories and protein each).
- **Your history** goes in `data.json` — weigh-ins (with body fat, muscle
  and BMR if your scale reports them) and any days you've already logged.
- **Today's taps** are remembered in your browser (localStorage), keyed by
  date — a new day starts unchecked and the totals reset.

## ⌚ Install it on your Muse Charm

This tracker was built for the Charm's little round screen from the start:

- **480×480 stage** — big hero totals, big meal tiles, readable at a
  glance.
- **Tap-only** — four chunky meal tiles, no typing on a 2" screen.
- **Dark theme, true black** — kind to the AMOLED and to your eyes at
  8 in the morning.

Charm apps run as **Spaces** in the Muse app. To use the tracker on your
Charm:

1. Open the tracker's Space in the Muse app — from chat history, tap the
   **Open Space** button, or find it in your sidebar.
2. That's it — it runs full-screen on the Charm. (Asking by voice to open
   a Space doesn't work, so tap it. 🙂)

The portable version in this repo runs on a computer with its little Node
server. If you're setting it up for someone else, clone this repo and ask
your Muse to set the tracker up as a Space from these files — and to fill
in that person's real goals first (see [`AGENTS.md`](AGENTS.md)).

## 🚀 Run it

Requires Node 18 or later. No build step, no npm dependencies.

```bash
git clone https://github.com/ashandbender/macro-tracker.git
cd macro-tracker
node server.js
```

Then open <http://localhost:3000> in a browser. That's the whole install!

To use a different port:

```bash
PORT=8080 node server.js
```

## ⚙️ How it works

- The board reads two files: `config.json` (goals) and `data.json`
  (weigh-ins and logged days). There is no database and nothing leaves
  your machine.
- **Hero totals** add up today's meals: a tapped meal with a logged intake
  counts its actual calories and protein; a tapped meal with no log counts
  its planned calories and protein from `config.json`. Untapped meals
  count zero.
- **Next meal** is the first untapped meal still ahead of you. After the
  last meal of the day it rolls to tomorrow's breakfast, and when all four
  are done it says so. 🎉
- **Day counter** counts from `planStart` in `config.json` (Day 1 is the
  start date) up to `planDays`.
- **Weight strip** shows your latest weigh-in, the change since the one
  before, a sparkline of the trend, your last closed day's totals, and
  body fat / muscle / BMR when the latest weigh-in has them.
- **Today's taps** are saved in the browser (localStorage) under the
  day's date, so tomorrow starts fresh and yesterday stays as it was.

## 🗂️ Files

| File | What it does |
| --- | --- |
| `server.js` | Dependency-free Node server: serves the page and the JSON files. |
| `index.html` | Tracker markup: header, hero totals, next-meal line, meal grid, weight strip. |
| `app.js` | All client logic: totals, next meal, day counter, toggles, weight strip. |
| `styles.css` | Dark-only theme, true black, large type, Charm-sized layout. |
| `config.json` | The person's goals — **sample values, replace them**. |
| `data.json` | Weigh-ins and logged days — **sample data, replace it**. |
| `AGENTS.md` | Notes for an AI agent picking this repo up, including how to set it up for a real person. |
| `LICENSE` | MIT License. |
| `screenshots/` | Tracker screenshots (desktop, Charm) + the script that takes them. |
| `assets/` | Bender artwork, the Ash & Bender portrait, and a Muse Charm photo. |

## 🤖 For agents

If you are an AI agent grabbing this repo to install or run it, read
[`AGENTS.md`](AGENTS.md) — it has the exact commands, the file map, the
rules that must not change, and how to set it up for the person who will
actually use it.

## ✅ Verify it works

```bash
node server.js &
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/
curl -s http://localhost:3000/config.json | head -c 200
```

Both should return `200`, and the config should show the sample goals.

---

## 🙏 Credits

Inspired by [Muse Charm Apps — Demo & Design Guide](https://github.com/jdtimothy/muse-charm-apps-demo) by [Joshua Timothy (@jdtimothy)](https://github.com/jdtimothy) — the measured 480×480 design guide, safe zones, notch geometry and sensor patterns for building apps for the Muse Charm.

*Made with ☕ in Jersey City, for everyone trying to eat enough to grow.* 💪
