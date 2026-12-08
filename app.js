// Macro Tracker — client logic.
// Reads config.json (the person's goals) and data.json (their weigh-ins and
// logged days). Today's meal checks live in localStorage, keyed by date, so
// a new day starts unchecked and totals reset daily. Tapping a meal done
// with no logged intake credits that meal's planned calories/protein from
// config.json; a logged meal uses its actual calories/protein.
'use strict';

const STORE_PREFIX = 'macro-tracker-';

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, '0');
const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtDay = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

let config = null;
let data = null;
let today = new Date();
let todayKey = dateKey(today);
let checks = {}; // meal id -> { done, calories|null, protein|null }

function loadChecks() {
  // Start from any logged day in data.json for today, then apply localStorage.
  const logged = (data.days && data.days[todayKey]) || null;
  checks = {};
  for (const m of config.meals) {
    const entry = logged && logged.meals ? logged.meals[m.id] : null;
    checks[m.id] = entry
      ? { done: !!entry.done, calories: entry.calories ?? null, protein: entry.protein ?? null }
      : { done: false, calories: null, protein: null };
  }
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_PREFIX + todayKey) || 'null');
    if (saved) {
      for (const id of Object.keys(checks)) {
        if (saved[id]) checks[id] = saved[id];
      }
    }
  } catch (e) { /* localStorage unavailable — session-only checks */ }
}

function saveChecks() {
  try {
    localStorage.setItem(STORE_PREFIX + todayKey, JSON.stringify(checks));
  } catch (e) { /* ignore */ }
}

function dayNumber() {
  const start = new Date(config.planStart + 'T00:00:00');
  const days = Math.floor((today - start) / 86400000) + 1;
  return Math.max(1, Math.min(config.planDays, days));
}

function totals() {
  let cal = 0, pro = 0;
  for (const m of config.meals) {
    const c = checks[m.id];
    if (!c.done) continue;
    cal += (c.calories ?? m.calories);
    pro += (c.protein ?? m.protein);
  }
  return { cal, pro };
}

function nextMeal() {
  const now = today.getHours() * 60 + today.getMinutes();
  for (const m of config.meals) {
    const [h, min] = m.time.split(':').map(Number);
    if (!checks[m.id].done && h * 60 + min > now) return { meal: m, tomorrow: false };
  }
  // Nothing left today: roll to tomorrow's first meal (same as the Space).
  if (config.meals.every((m) => checks[m.id].done)) return { meal: null, tomorrow: false };
  return { meal: config.meals[0], tomorrow: true };
}

function renderHeader() {
  $('dayLabel').textContent = `DAY ${dayNumber()} / ${config.planDays}`;
  $('dateLabel').textContent = fmtDay(today);
}

function renderHero() {
  const { cal, pro } = totals();
  $('calTarget').textContent = config.calorieTarget.toLocaleString();
  $('proTarget').textContent = config.proteinTarget;
  $('calNow').textContent = cal.toLocaleString();
  $('proNow').textContent = pro;
  $('calBar').style.width = Math.min(100, (cal / config.calorieTarget) * 100) + '%';
  $('proBar').style.width = Math.min(100, (pro / config.proteinTarget) * 100) + '%';
  const n = nextMeal();
  if (n.meal === null) {
    $('nextLabel').textContent = 'All meals done 🎉';
    $('leftLabel').textContent = '';
  } else {
    $('nextLabel').textContent = `Next ${n.meal.name} ${n.meal.time}${n.tomorrow ? ' (tomorrow)' : ''}`;
    $('leftLabel').textContent = `${(config.calorieTarget - cal).toLocaleString()} left`;
  }
}

function renderMeals() {
  const grid = $('mealGrid');
  grid.innerHTML = '';
  const n = nextMeal();
  for (const m of config.meals) {
    const c = checks[m.id];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'meal' + (c.done ? ' done' : '') + (n.meal === m ? ' next' : '');
    btn.setAttribute('aria-pressed', c.done ? 'true' : 'false');
    const logged = c.done && c.calories != null
      ? `${c.calories} cal · ${c.protein}g`
      : `~${m.calories} cal`;
    btn.innerHTML =
      `<span class="meal-top"><span>${m.time}</span><span>${logged}</span></span>` +
      `<span class="meal-name">${m.name}</span>` +
      `<span class="meal-check" aria-hidden="true">${c.done ? '✓' : ''}</span>`;
    btn.addEventListener('click', () => {
      checks[m.id].done = !checks[m.id].done;
      saveChecks();
      renderAll();
      if (navigator.vibrate) { try { navigator.vibrate(15); } catch (e) {} }
    });
    grid.appendChild(btn);
  }
}

function renderWeight() {
  const wins = (data.weighIns || []).slice().sort((a, b) => a.date.localeCompare(b.date));
  if (!wins.length) {
    $('weightNow').textContent = '—';
    $('closedDay').textContent = 'No weigh-ins yet';
    $('bodyComp').textContent = 'Add your weight in data.json';
    return;
  }
  const latest = wins[wins.length - 1];
  const prev = wins.length > 1 ? wins[wins.length - 2] : null;
  $('weightNow').textContent = `${latest.kg.toFixed(2).replace(/\.?0+$/, '')} kg`;
  if (prev) {
    const d = latest.kg - prev.kg;
    $('weightDelta').textContent = `${d > 0 ? '+' : ''}${d.toFixed(2).replace(/\.?0+$/, '')}`;
  }
  // Sparkline from weigh-ins.
  const svg = $('spark');
  const pts = wins.map((w) => w.kg);
  const min = Math.min(...pts), max = Math.max(...pts);
  const span = (max - min) || 1;
  const coords = pts.map((v, i) => {
    const x = pts.length === 1 ? 36 : (i / (pts.length - 1)) * 68 + 2;
    const y = 24 - ((v - min) / span) * 20;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  svg.innerHTML = `<polyline points="${coords}" fill="none" stroke="#a3e635" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  // Last closed day: latest logged day before today.
  const days = Object.keys(data.days || {}).filter((k) => k < todayKey).sort();
  if (days.length) {
    const k = days[days.length - 1];
    const d = data.days[k];
    let cal = 0, pro = 0;
    for (const m of config.meals) {
      const e = d.meals && d.meals[m.id];
      if (e && e.done) { cal += e.calories ?? m.calories; pro += e.protein ?? m.protein; }
    }
    $('closedDay').textContent = `D${d.day} ${cal.toLocaleString()} · ${pro}g`;
  } else {
    $('closedDay').textContent = 'No closed day yet';
  }
  if (latest.bodyFat != null) {
    const d = new Date(latest.date + 'T00:00:00');
    $('bodyComp').textContent =
      `BF ${latest.bodyFat}% · Muscle ${latest.muscle} · BMR ${latest.bmr} · ${fmtDay(d)}`;
  } else {
    $('bodyComp').textContent = `Weighed ${fmtDay(new Date(latest.date + 'T00:00:00'))}`;
  }
}

function renderAll() {
  renderHeader();
  renderHero();
  renderMeals();
  renderWeight();
}

async function init() {
  try {
    const [c, d] = await Promise.all([
      fetch('config.json').then((r) => r.json()),
      fetch('data.json').then((r) => r.json()),
    ]);
    config = c; data = d;
    today = new Date();
    todayKey = dateKey(today);
    loadChecks();
    renderAll();
  } catch (e) {
    $('planNote').textContent = 'Could not load config.json / data.json — is the server running?';
  }
}

init();
