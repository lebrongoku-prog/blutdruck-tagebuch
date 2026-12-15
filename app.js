'use strict';
/* Blutdruck-Tagebuch – alle Daten bleiben auf dem Gerät (localStorage).
   Werte lassen sich aus einer CSV-Datei einlesen (Einstellungen). */

const STORE_KEY = 'blutdruck.v1';
const SLOTS = [
  { id: 'morgen', name: 'Morgen', from: 4 },
  { id: 'mittag', name: 'Mittag', from: 11 },
  { id: 'abend', name: 'Abend', from: 16 },
  { id: 'nacht', name: 'Nacht', from: 21 }
];
const ICON = {
  morgen: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 4v4M5.6 10.6l1.4 1.4M18.4 10.6 17 12"/>',
  mittag: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  abend: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 4v5M9.5 6.5 12 9l2.5-2.5"/>',
  nacht: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  next: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  alert: '<path d="M12 8v5M12 17h.01"/><circle cx="12" cy="12" r="9"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9 21v-6h6v6"/>',
  cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
  print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  cam: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4M12 2v13"/>'
};
const NOTE_TAGS = ['Tablette genommen', 'Schwindel', 'Kopfweh', 'Aufgeregt', 'Nach Sport'];
const WD = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const WD_SHORT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

/* ---------- Hilfsfunktionen ---------- */
const $app = document.getElementById('app');
const $nav = document.getElementById('nav');
const $toast = document.getElementById('toast');
const svg = (name, size = 26, sw = 2) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dmy = (d) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const slotById = (id) => SLOTS.find((s) => s.id === id);
const keyOf = (day, slot) => `${day}|${slot}`;

// Messungen kurz nach Mitternacht (bis 4 Uhr) zählen noch zur Nacht des Vortags.
function logicalDay(now = new Date()) { return ymd(now.getHours() < 4 ? addDays(now, -1) : now); }
function currentSlot(now = new Date()) {
  const h = now.getHours();
  if (h < 4) return 'nacht';
  let s = 'morgen';
  for (const x of SLOTS) if (h >= x.from) s = x.id;
  return s;
}

/* ---------- Speicher ---------- */
function defaults() { return { goodSys: 130, goodDia: 85, highSys: 140, highDia: 90 }; }
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE_KEY));
    if (d && d.entries) return { entries: d.entries, settings: Object.assign(defaults(), d.settings || {}) };
  } catch (e) { /* beschädigt: neu beginnen */ }
  return { entries: {}, settings: defaults() };
}
let db = load();
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); }
  catch (e) { toast('Speichern fehlgeschlagen – Speicher voll?'); }
}
// iOS bitten, die Daten nicht automatisch zu löschen.
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

function rate(e) {
  const s = db.settings;
  if (e.sys >= s.highSys || e.dia >= s.highDia) return { cls: 'hoch', label: 'Hoch', mark: '!' };
  if (e.sys >= s.goodSys || e.dia >= s.goodDia) return { cls: 'erhoeht', label: 'Leicht erhöht', mark: '↑' };
  return { cls: 'gut', label: 'Gut', mark: '' };
}
function chip(e) {
  const r = rate(e);
  const icon = r.cls === 'gut' ? svg('check', 14, 3) : r.cls === 'erhoeht' ? svg('up', 14, 3) : svg('alert', 14, 2.5);
  return `<span class="chip ${r.cls}">${icon}${r.label}</span>`;
}

/* ---------- Ansicht / Navigation ---------- */
let view = { name: 'home' };
let draft = null;

// mode: 'screen' = Bildschirmwechsel mit Einblenden, 'soft' = nur Inhalte animieren, '' = ohne Animation
function go(v, mode = 'screen') { view = v; render(mode); if (mode === 'screen') window.scrollTo(0, 0); }
// Zurück zu einer Seite: Tabs behalten ihren letzten Zustand (z. B. Übersicht im November)
function goBack(name, mode) { go(TABS.includes(name) ? { ...tabViews[name] } : { name }, mode); }
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function toast(msg) {
  $toast.textContent = msg; $toast.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => { $toast.classList.remove('show'); }, 2600);
}

function countUp() {
  if (reduceMotion()) return;
  $app.querySelectorAll('[data-count]').forEach((el) => {
    const end = +el.dataset.count; const t0 = performance.now(); const dur = 700;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
function segHtml(opts, cur, prev, act) {
  const hit = opts.findIndex(([v]) => v === cur);
  const i = Math.max(0, hit);
  const fromHit = opts.findIndex(([v]) => v === (prev ?? cur));
  const from = fromHit < 0 ? i : fromHit;
  const btns = opts.map(([v, l]) => `<button type="button" data-act="${act}" data-n="${v}" aria-pressed="${cur === v}">${l}</button>`).join('');
  return `<div class="seg${hit < 0 ? ' nopill' : ''}" role="group" aria-label="Zeitraum" style="--n:${opts.length};--from:${from};--to:${i}"><span class="seg-pill" aria-hidden="true"></span>${btns}</div>`;
}

function renderNav(active = TABS.includes(view.name) ? view.name : '') {
  const tabs = [['home', 'Heute', 'home'], ['week', 'Übersicht', 'cal'], ['trend', 'Verlauf', 'chart']];
  $nav.innerHTML = tabs.map(([id, label, icon]) =>
    `<button type="button" data-act="tab" data-v="${id}" ${active === id ? 'aria-current="page"' : ''}>${svg(icon, 28, active === id ? 2.2 : 2)}${label}</button>`).join('');
}

/* ---------- Tabs: Heute, Übersicht, Verlauf nebeneinander zum Wischen (wie FitTrack) ----------
   Die drei Tabs liegen nebeneinander in einem waagerechten Scroller mit CSS-Scroll-Snap. Die
   Wischgeste selbst macht der Browser (Mitziehen, Einrasten, höchstens ein Tab pro Wisch); hier
   wird nur mitgelesen, welcher Tab vorne ist. Ein Tipp auf die Tableiste fährt mit derselben
   Bewegung hinüber (320 ms, ease-out), wie in FitTrack «wischeZuTab». */
const TABS = ['home', 'week', 'trend'];
const tabScroll = {};
const tabViews = { home: { name: 'home' }, week: { name: 'week' }, trend: { name: 'trend' } };
const WISCH_MS = 320;
let suppressTabSync = false;
let wischRaf = null;
const $tabs = () => document.getElementById('tabs');

function pageHtml(name) {
  const saved = view; view = tabViews[name];
  try { return { home: viewHome, week: viewWeek, trend: viewTrend }[name](); } finally { view = saved; }
}
function tabsJump(box, name) {
  suppressTabSync = true;
  box.scrollLeft = TABS.indexOf(name) * box.clientWidth;
  requestAnimationFrame(() => requestAnimationFrame(() => { suppressTabSync = false; }));
}
function initTabSwipe(box) {
  let ticking = false, settle = null, shown = view.name;
  box.addEventListener('scroll', () => {
    if (suppressTabSync || ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const w = box.clientWidth;
      if (suppressTabSync || w <= 0 || !box.isConnected) return;
      const idx = Math.max(0, Math.min(TABS.length - 1, Math.round(box.scrollLeft / w)));
      const name = TABS[idx];
      // Tableiste schon an der 50-%-Schwelle umschalten, nicht erst beim Einrasten
      if (name !== shown) { shown = name; renderNav(name); }
      clearTimeout(settle);
      settle = setTimeout(() => {
        if (Math.abs(box.scrollLeft - idx * w) > 1) tabsJump(box, name);
        if (view.name !== name) { view = tabViews[name]; renderNav(); }
      }, 90);
    });
  }, { passive: true });
}
// Stellt Ansicht und Tableiste auf den Tab, der gerade vorne steht.
function syncTabFromScroll(box) {
  const w = box.clientWidth;
  if (w <= 0 || !box.isConnected) return;
  const name = TABS[Math.max(0, Math.min(TABS.length - 1, Math.round(box.scrollLeft / w)))];
  if (view.name !== name) { view = tabViews[name]; renderNav(); }
}
function wischeZuTab(name) {
  const box = $tabs();
  if (!box || box.clientWidth <= 0) { go({ name }); return; }
  const page = box.children[TABS.indexOf(name)];
  if (view.name === name) { page.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  // Wer Bewegung reduziert haben möchte, bekommt den Sprung.
  if (reduceMotion()) { tabsJump(box, name); view = tabViews[name]; renderNav(); return; }
  tabFahrt(box, TABS.indexOf(name) * box.clientWidth);
}
// Programmatische Fahrt zum Tab. Snap muss währenddessen aus sein, sonst springt WebKit nach
// jedem Schreiben von scrollLeft auf den nächsten Rastpunkt. Notbremse, falls die Seite in den
// Hintergrund geht (dann ruht requestAnimationFrame). Fingerberührung bricht die Fahrt ab.
function tabFahrt(box, ziel) {
  if (wischRaf) { cancelAnimationFrame(wischRaf); wischRaf = null; }
  const start = box.scrollLeft, weg = ziel - start;
  if (!weg) return;
  box.style.scrollSnapType = 'none';
  let notbremse = null;
  const beenden = () => {
    if (wischRaf) { cancelAnimationFrame(wischRaf); wischRaf = null; }
    clearTimeout(notbremse);
    box.style.scrollSnapType = '';
    box.removeEventListener('pointerdown', beenden);
    syncTabFromScroll(box);
  };
  box.addEventListener('pointerdown', beenden, { once: true });
  notbremse = setTimeout(() => { box.scrollLeft = ziel; beenden(); }, WISCH_MS + 400);
  const t0 = performance.now();
  const schritt = (jetzt) => {
    const p = Math.min(1, (jetzt - t0) / WISCH_MS);
    box.scrollLeft = start + weg * (1 - Math.pow(1 - p, 3));
    if (p < 1) { wischRaf = requestAnimationFrame(schritt); return; }
    box.scrollLeft = ziel; beenden();
  };
  wischRaf = requestAnimationFrame(schritt);
}
function refreshTabs() {
  const box = $tabs();
  if (!box) return;
  TABS.forEach((n, i) => { box.children[i].firstElementChild.innerHTML = pageHtml(n); });
}

function render(mode = '') {
  // Scroll-Position der Tabs merken, bevor eine Vollbild-Seite sie ersetzt
  if (!TABS.includes(view.name) && $tabs()) TABS.forEach((n, i) => { tabScroll[n] = $tabs().children[i].scrollTop; });
  const fullScreen = ['entry', 'saved', 'settings', 'report', 'scan'].includes(view.name);
  document.body.classList.toggle('no-nav', fullScreen);
  const isTab = TABS.includes(view.name);
  document.body.classList.toggle('tabs-mode', isTab);
  if (isTab) {
    tabViews[view.name] = view;
    const box = $tabs();
    if (box) {
      box.children[TABS.indexOf(view.name)].firstElementChild.innerHTML = pageHtml(view.name);
      // Wechsel per Code zu einem anderen Tab: Tabs mitschieben
      if (box.clientWidth > 0 && Math.round(box.scrollLeft / box.clientWidth) !== TABS.indexOf(view.name)) tabsJump(box, view.name);
    } else {
      $app.innerHTML = `<div id="tabs" class="tabs">${TABS.map((n) =>
        `<section class="tabpage" data-tab="${n}"><div class="page">${pageHtml(n)}</div></section>`).join('')}</div>`;
      tabsJump($tabs(), view.name);
      TABS.forEach((n, i) => { $tabs().children[i].scrollTop = tabScroll[n] || 0; });
      initTabSwipe($tabs());
    }
  } else {
    const fn = { entry: viewEntry, saved: viewSaved, settings: viewSettings, report: viewReport, scan: viewScan }[view.name];
    $app.innerHTML = fn();
  }
  if (view.name === 'settings') fillVersion();
  $app.classList.remove('enter', 'screen');
  if (mode) {
    void $app.offsetWidth; // Animation neu starten
    $app.classList.add('enter');
    if (mode === 'screen') $app.classList.add('screen');
    countUp();
  }
  renderNav();
  // einmalige Animations-Merker zurücksetzen
  if (draft) { draft.pop = null; draft.justActive = false; draft.shake = false; }
  if (scan) scan.justOk = null;
}

/* ---------- Heute ---------- */
function viewHome() {
  const now = new Date();
  const day = logicalDay(now);
  const d = parseYmd(day);
  const cur = currentSlot(now);
  const curIdx = SLOTS.findIndex((s) => s.id === cur);
  const done = SLOTS.filter((s) => db.entries[keyOf(day, s.id)]).length;

  const cards = SLOTS.map((s, i) => {
    const e = db.entries[keyOf(day, s.id)];
    const icon = `<span class="slot-icon i-${s.id}">${svg(s.id, 28)}</span>`;
    if (e) {
      return `<button type="button" class="slot rise" style="--d:${i + 1}" data-act="open" data-slot="${s.id}" aria-label="${s.name}: ${e.sys} zu ${e.dia}, ${rate(e).label}. Antippen zum Ändern">
        ${icon}<span class="stack" style="gap:2px"><span class="slot-name">${s.name}</span><span class="slot-info">${e.time ? `gemessen ${esc(e.time)}` : 'eingelesen'}</span></span>
        <span class="right"><span class="slot-value">${e.sys}/${e.dia}</span>${chip(e)}</span></button>`;
    }
    if (s.id === cur) {
      return `<div class="card current slot-wrap rise" style="--d:${i + 1}">
        <div class="row">${icon}<span class="stack" style="gap:2px"><span class="slot-name">${s.name}</span><span class="slot-info" style="color:var(--accent);font-weight:700">Jetzt dran</span></span></div>
        <button type="button" class="btn" data-act="open" data-slot="${s.id}">${svg('plus', 26, 2.5)}Jetzt messen</button></div>`;
    }
    const info = i < curIdx ? 'nicht gemessen' : `ab ${pad(s.from)}:00 Uhr`;
    const right = i < curIdx ? 'nachtragen' : 'noch offen';
    return `<button type="button" class="slot rise" style="--d:${i + 1}" data-act="open" data-slot="${s.id}" aria-label="${s.name}: ${right}">
      ${icon}<span class="stack" style="gap:2px"><span class="slot-name">${s.name}</span><span class="slot-info">${info}</span></span>
      <span class="right small" style="font-size:17px">${right}</span></button>`;
  }).join('');


  return `
  <div class="row between" style="align-items:flex-start">
    <div class="stack" style="gap:4px">
      <div class="sub">${WD[d.getDay()]}, ${d.getDate()}. ${MONTHS[d.getMonth()]}</div>
      <h1>Heute</h1>
      <div class="sub">${done} von 4 Messungen erledigt</div>
    </div>
    <button type="button" class="round" data-act="go" data-v="settings" aria-label="Einstellungen">${svg('gear', 26)}</button>
  </div>
  <div class="stack" style="gap:12px">${cards}</div>`;
}

/* ---------- Wert eintippen ---------- */
function openEntry(day, slot, from = 'home') {
  const e = db.entries[keyOf(day, slot)];
  // Freie Notiz = alle Notizen, die keine der Schnellnotizen («Schwindel» usw.) sind
  const note = e ? (e.notes || []).filter((t) => !NOTE_TAGS.includes(t)).join(', ') : '';
  draft = e
    ? { day, slot, from, sys: String(e.sys), dia: String(e.dia), pulse: e.pulse ? String(e.pulse) : '', note, active: 'sys', error: '', existing: true }
    : { day, slot, from, sys: '', dia: '', pulse: '', note: '', active: 'sys', error: '', existing: false };
  if (e) draft.fresh = true; // erste Ziffer ersetzt den alten Wert
  go({ name: 'entry' });
}
function advanceIfDone(f, v) {
  if (f === 'pulse') return false;
  if (v.length === 3) return true;
  if (v.length === 2 && f === 'sys' && v[0] >= '3') return true;  // z.B. 95
  if (v.length === 2 && f === 'dia' && v[0] !== '1') return true; // z.B. 84
  return false;
}
function press(k) {
  const order = ['sys', 'dia', 'pulse'];
  const f = draft.active;
  draft.error = '';
  if (k === 'del') { draft[f] = draft.fresh ? '' : draft[f].slice(0, -1); draft.fresh = false; }
  else if (k === 'next') { draft.active = order[Math.min(order.indexOf(f) + 1, 2)]; draft.fresh = !!draft[draft.active]; draft.justActive = draft.active !== f; }
  else {
    let v = draft.fresh ? '' : draft[f];
    draft.fresh = false;
    if (v.length >= 3) return;
    v += k; draft[f] = v; draft.pop = f;
    if (advanceIfDone(f, v)) { draft.active = order[order.indexOf(f) + 1]; draft.fresh = !!draft[draft.active]; draft.justActive = true; draft.pop = null; }
  }
  render();
}
function viewEntry() {
  const s = slotById(draft.slot);
  const isToday = draft.day === logicalDay();
  const d = parseYmd(draft.day);
  const fields = [['sys', 'Oberer Wert', 'SYS · mmHg'], ['dia', 'Unterer Wert', 'DIA · mmHg'], ['pulse', 'Puls', 'freiwillig · pro Minute']].map(([id, label, hint]) => {
    const on = draft.active === id; const v = draft[id];
    const cursor = '<span class="cursor">_</span>';
    let shown;
    if (v === '') shown = on ? cursor : '–';
    else if (!on || draft.fresh) shown = v;
    else if (draft.pop === id) shown = `${v.slice(0, -1)}<span class="pop">${v.slice(-1)}</span>${cursor}`;
    else shown = v + cursor;
    return `<button type="button" class="field ${on ? 'active' : ''} ${on && draft.justActive ? 'just-active' : ''}" data-act="field" data-f="${id}" aria-label="${label}: ${v || 'leer'}">
      <span class="lbl"><b>${label}</b><span>${hint}</span></span><span class="val">${shown}</span></button>`;
  }).join('');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'next'].map((k) => {
    if (k === 'del') return `<button type="button" class="key fn" data-act="key" data-k="del" aria-label="Letzte Ziffer löschen">Löschen</button>`;
    if (k === 'next') return `<button type="button" class="key fn" data-act="key" data-k="next" aria-label="Nächstes Feld">Weiter</button>`;
    return `<button type="button" class="key" data-act="key" data-k="${k}">${k}</button>`;
  }).join('');
  const ready = draft.sys && draft.dia;
  return `
  <button type="button" class="back" data-act="go" data-v="${draft.from || 'home'}">${svg('back', 22, 2.5)}Zurück</button>
  <div class="stack" style="gap:2px">
    ${isToday ? '' : `<div class="sub" style="font-weight:700;color:var(--accent)">${WD[d.getDay()]}, ${d.getDate()}. ${MONTHS[d.getMonth()]} ${d.getFullYear()}</div>`}
    <h1 style="font-size:32px">${s.name} ${draft.existing ? 'ändern' : (isToday ? 'messen' : 'nachtragen')}</h1>
    <div class="sub">${isToday ? 'Heute · ' : ''}Zahlen vom Messgerät abtippen</div>
  </div>
  <div class="stack ${draft.shake ? 'shake' : ''}">${fields}</div>
  ${draft.error ? `<div class="error pop-in" role="alert">${esc(draft.error)}</div>` : ''}
  <div class="keypad">${keys}</div>
  <label class="stack notefield" style="gap:6px">
    <span class="row between"><b>Notizen</b><span class="small">freiwillig</span></span>
    <textarea class="input" id="entryNote" rows="2" maxlength="300" placeholder="z. B. Tablette später genommen, schlecht geschlafen">${esc(draft.note || '')}</textarea>
  </label>
  <button type="button" class="btn" data-act="save" ${ready ? '' : 'disabled'}>${svg('check', 26, 2.5)}Speichern</button>
  ${draft.existing ? '<button type="button" class="btn danger" data-act="delete">Diese Messung löschen</button>' : ''}`;
}
function saveEntry() {
  const sys = +draft.sys, dia = +draft.dia, pulse = draft.pulse ? +draft.pulse : null;
  if (sys < 60 || sys > 260) draft.error = 'Der obere Wert sieht ungewöhnlich aus. Bitte prüfen.';
  else if (dia < 30 || dia > 160) draft.error = 'Der untere Wert sieht ungewöhnlich aus. Bitte prüfen.';
  else if (dia >= sys) draft.error = 'Der untere Wert muss kleiner sein als der obere.';
  else if (pulse !== null && (pulse < 30 || pulse > 220)) draft.error = 'Der Puls sieht ungewöhnlich aus. Bitte prüfen.';
  if (draft.error) { draft.shake = true; render(); return; }
  const k = keyOf(draft.day, draft.slot);
  const old = db.entries[k];
  // Schnellnotizen behalten, freie Notiz ersetzen. Semikolon und Zeilenumbruch würden die
  // CSV-Datei (Einlesen) durcheinanderbringen, darum durch Komma bzw. Leerzeichen ersetzen.
  const note = String(draft.note || '').replace(/;/g, ',').replace(/\s+/g, ' ').trim();
  const tags = old ? (old.notes || []).filter((t) => NOTE_TAGS.includes(t)) : [];
  db.entries[k] = { sys, dia, pulse, time: old ? old.time : (draft.day === logicalDay() ? hm(new Date()) : ''), notes: note ? [...tags, note] : tags };
  save();
  go({ name: 'saved', key: k, from: draft.from || 'home' });
}

/* ---------- Gespeichert ---------- */
function viewSaved() {
  const e = db.entries[view.key];
  if (!e) return viewHome();
  const [day, slot] = view.key.split('|');
  const r = rate(e);
  const text = {
    gut: 'Der Wert liegt im grünen Bereich.',
    erhoeht: 'Kein Grund zur Sorge. Bleibt es über mehrere Tage so, mit der Ärztin besprechen.',
    hoch: 'Nach 5 Minuten Ruhe nochmals messen. Bleibt er hoch, die Arztpraxis anrufen.'
  }[r.cls];
  const icon = r.cls === 'gut' ? 'check' : r.cls === 'erhoeht' ? 'up' : 'alert';
  const d = parseYmd(day);
  const tags = NOTE_TAGS.map((t) => {
    const on = (e.notes || []).includes(t);
    return `<button type="button" class="tag" data-act="note" data-t="${esc(t)}" aria-pressed="${on}">${on ? '✓ ' : ''}${esc(t)}</button>`;
  }).join('');
  return `
  <div class="stack" style="align-items:center;text-align:center;padding-top:16px">
    <div class="check-pop" style="width:84px;height:84px;border-radius:42px;background:var(--good);color:#fff;display:flex;align-items:center;justify-content:center"><svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="draw" pathLength="1" d="M20 6 9 17l-5-5"/></svg></div>
    <h1>Gespeichert</h1>
    <div class="sub">${slotById(slot).name} · ${WD[d.getDay()]}${day === logicalDay() ? '' : `, ${d.getDate()}. ${MONTHS[d.getMonth()]}`}${e.time ? `, ${esc(e.time)} Uhr` : ''}</div>
  </div>
  <div class="card stack rise" style="gap:14px;--d:2">
    <div class="grid3" style="text-align:center">
      <div><div class="small">Oben</div><div style="font-size:34px;font-weight:700">${e.sys}</div></div>
      <div><div class="small">Unten</div><div style="font-size:34px;font-weight:700">${e.dia}</div></div>
      <div><div class="small">Puls</div><div style="font-size:34px;font-weight:700">${e.pulse || '–'}</div></div>
    </div>
    <div class="verdict ${r.cls} rise" style="--d:4">${svg(icon, 24, 2.4)}<div><b>${r.label}</b><span style="font-size:16px">${text}</span></div></div>
  </div>
  <div class="stack rise" style="--d:5">
    <h2>Notiz dazu? <span style="font-weight:400;color:var(--muted)">(freiwillig)</span></h2>
    <div class="tags">${tags}</div>
    ${(() => { const free = (e.notes || []).filter((t) => !NOTE_TAGS.includes(t)).join(', ');
      return free ? `<div class="card" style="padding:12px 14px"><div class="small">Deine Notiz</div><div>${esc(free)}</div></div>` : ''; })()}
  </div>
  <button type="button" class="btn" data-act="go" data-v="${view.from || 'home'}">Fertig</button>`;
}

/* ---------- Woche ---------- */
/* ---------- Übersicht: Woche oder Monat ----------
   view.mode = 'week' | 'month', view.at = ein Tag (JJJJ-MM-TT) im angezeigten Zeitraum
   (ohne Angabe: heute). */
function mondayOf(d) { return addDays(d, -((d.getDay() + 6) % 7)); }
function overviewPeriod(v) {
  const mode = v.mode || 'month';
  const at = parseYmd(v.at || logicalDay());
  const start = mode === 'month' ? new Date(at.getFullYear(), at.getMonth(), 1) : mondayOf(at);
  const end = mode === 'month' ? new Date(at.getFullYear(), at.getMonth() + 1, 0) : addDays(start, 6);
  const today = logicalDay();
  return { mode, at, start, end, isCurrent: ymd(start) <= today && today <= ymd(end) };
}
function periodLabel(p) {
  const { mode, start, end } = p;
  const yearNow = parseYmd(logicalDay()).getFullYear();
  if (mode === 'month') return `${MONTHS[start.getMonth()]} ${start.getFullYear()}`;
  const yr = end.getFullYear() !== yearNow ? ` ${end.getFullYear()}` : '';
  return start.getMonth() === end.getMonth()
    ? `${start.getDate()}. – ${end.getDate()}. ${MONTHS[end.getMonth()]}${yr}`
    : `${start.getDate()}. ${MONTHS[start.getMonth()].slice(0, 3)}. – ${end.getDate()}. ${MONTHS[end.getMonth()].slice(0, 3)}.${yr}`;
}
function viewWeek() {
  const p = overviewPeriod(view);
  const today = logicalDay();
  const all = [];
  let rows = '';
  const n = Math.round((p.end - p.start) / 864e5) + 1;
  for (let i = 0; i < n; i++) {
    const d = addDays(p.start, i); const day = ymd(d);
    const cells = SLOTS.map((s) => {
      const e = db.entries[keyOf(day, s.id)];
      const tap = (inner, label) => day > today ? `<td>${inner}</td>`
        : `<td class="tap"><button type="button" class="cellbtn" data-act="cell" data-day="${day}" data-slot="${s.id}" aria-label="${s.name}, ${d.getDate()}. ${MONTHS[d.getMonth()]}: ${label}">${inner}</button></td>`;
      if (!e) return tap('<span class="small">–</span>', 'keine Messung, nachtragen');
      all.push(e);
      const r = rate(e);
      const pulse = e.pulse ? `<span class="pl">${e.pulse}</span>` : '';
      return tap(`<span class="cv"><span class="c ${r.cls}">${r.mark}${e.sys}/${e.dia}</span>${pulse}</span>`,
        `${e.sys} zu ${e.dia}${e.pulse ? `, Puls ${e.pulse}` : ''}, ${r.label}, ändern`);
    }).join('');
    const weekSep = p.mode === 'month' && d.getDay() === 1 && i > 0 ? ' wk-sep' : '';
    rows += `<tr class="${day === today ? 'today' : ''}${weekSep} rise" style="--d:${Math.min(i + 1, 10)}"><th scope="row"><span class="dayname" style="${day === today ? 'color:var(--accent)' : ''}">${WD_SHORT[d.getDay()]}</span><span class="daynum">${d.getDate()}.</span></th>${cells}</tr>`;
  }
  const avg = average(all);
  const unit = p.mode === 'month' ? 'Monat' : 'Woche';
  const modeSeg = segHtml([['week', 'Woche'], ['month', 'Monat']], p.mode, view.prevMode ?? p.mode, 'wmode');
  return `
  <div class="row between" style="gap:10px">
    <h1>Übersicht</h1>
    <div class="seg-sm">${modeSeg}</div>
  </div>
  <div class="row between">
    <button type="button" class="round" data-act="wnav" data-d="-1" aria-label="Vorherige ${unit}">${svg('back', 22, 2.5)}</button>
    <button type="button" class="period" data-act="pick" aria-label="${unit} aus dem Kalender wählen">
      <span class="period-l">${periodLabel(p)}${svg('down', 18, 2.6)}</span>
      <span class="small" style="font-size:16px">${avg ? `Ø ${avg.sys}/${avg.dia}${avg.pulse ? ` · Puls ${avg.pulse}` : ''}` : 'Keine Werte'}</span></button>
    <button type="button" class="round" data-act="wnav" data-d="1" aria-label="Nächste ${unit}" ${p.isCurrent || ymd(p.end) > today ? 'disabled style="opacity:.35"' : ''}>${svg('next', 22, 2.5)}</button>
  </div>
  ${p.isCurrent ? '' : `<button type="button" class="jump rise" data-act="wtoday">${svg('undo', 18, 2.4)}${p.mode === 'month' ? 'Zum aktuellen Monat' : 'Zur aktuellen Woche'}</button>`}
  <table class="wk ${view.dir > 0 ? 'from-right' : view.dir < 0 ? 'from-left' : ''}">
    <thead><tr><th scope="col" style="width:14%;text-align:left;padding-left:10px">Tag</th>${SLOTS.map((s) => `<th scope="col" style="width:21.5%">${s.name}</th>`).join('')}</tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="row" style="flex-wrap:wrap;gap:8px 14px;font-size:15px">
    <span class="row" style="gap:6px"><span class="chip gut">${svg('check', 14, 3)}</span>gut</span>
    <span class="row" style="gap:6px"><span class="chip erhoeht">↑</span>leicht erhöht</span>
    <span class="row" style="gap:6px"><span class="chip hoch">!</span>hoch</span>
  </div>
`;
}
function overviewGo(patch, mode = 'soft') {
  const cur = tabViews.week;
  go({ name: 'week', mode: cur.mode || 'month', at: cur.at, ...patch }, mode);
}
function overviewNav(d) {
  const p = overviewPeriod(tabViews.week);
  const at = p.mode === 'month' ? new Date(p.start.getFullYear(), p.start.getMonth() + d, 1) : addDays(p.start, 7 * d);
  if (ymd(at) > logicalDay()) return;
  overviewGo({ at: ymd(at), dir: d });
}
function overviewMode(mode) {
  const cur = tabViews.week; const p = overviewPeriod(cur);
  if (mode === p.mode) return;
  // Woche → Monat: der Monat, in dem die Woche überwiegend liegt (der ihres Donnerstags).
  // Monat → Woche: aktuelle Woche, sonst die erste Woche, die überwiegend im Monat liegt.
  const at = p.isCurrent ? logicalDay() : ymd(addDays(p.start, 3));
  overviewGo({ mode, at, prevMode: p.mode, dir: 0 });
}

/* ---------- Kalender zum Auswählen einer Woche bzw. eines Monats ---------- */
let picker = null;
function openPicker(state) {
  if (!state) { const p = overviewPeriod(tabViews.week); state = { mode: p.mode, y: p.start.getFullYear(), m: p.start.getMonth(), sel: ymd(p.start) }; }
  picker = state;
  const bg = document.createElement('div');
  bg.id = 'picker'; bg.className = 'sheet-bg';
  bg.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"></div>';
  bg.addEventListener('click', (e) => { if (e.target === bg) closePicker(); });
  document.body.appendChild(bg);
  renderPicker();
}
function closePicker() {
  const bg = document.getElementById('picker');
  picker = null;
  if (!bg) return;
  if (reduceMotion()) { bg.remove(); return; }
  bg.classList.add('closing');
  setTimeout(() => bg.remove(), 220);
}
function hasValues(day) { return SLOTS.some((s) => db.entries[keyOf(day, s.id)]); }
function renderPicker() {
  const sheet = document.querySelector('#picker .sheet');
  if (!sheet || !picker) return;
  const today = logicalDay(); const t = parseYmd(today);
  let body, title, label, nextOk;
  let foot = '<div class="small" style="text-align:center">Ein Punkt bedeutet: An diesem Tag gibt es Werte.</div>';
  if (picker.mode === 'range') {
    title = 'Zeitraum wählen';
    label = `${MONTHS[picker.m]} ${picker.y}`;
    nextOk = picker.y < t.getFullYear() || (picker.y === t.getFullYear() && picker.m < t.getMonth());
    const first = new Date(picker.y, picker.m, 1);
    const lead = (first.getDay() + 6) % 7;
    const len = new Date(picker.y, picker.m + 1, 0).getDate();
    const lo = picker.a, hi = picker.b || picker.a;
    let cells = '<span></span>'.repeat(lead);
    for (let i = 1; i <= len; i++) {
      const d = new Date(picker.y, picker.m, i); const dy = ymd(d);
      const cls = [dy === today ? 'is-today' : '', dy > lo && dy < hi ? 'in' : '', dy === lo || dy === hi ? 'end' : '',
        dy === lo && hi > lo ? 'first' : '', dy === hi && hi > lo ? 'last' : ''].join(' ');
      cells += `<button type="button" class="cal-day ${cls}" data-act="pickday" data-at="${dy}" ${dy > today ? 'disabled' : ''}>${i}${hasValues(dy) ? '<i></i>' : ''}</button>`;
    }
    body = `<div class="cal-h">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d) => `<span>${d}</span>`).join('')}</div><div class="cal-grid">${cells}</div>`;
    const sel = picker.b
      ? `<b>${dmy(parseYmd(picker.a))} – ${dmy(parseYmd(picker.b))}</b>`
      : `<b>Ab ${dmy(parseYmd(picker.a))}</b> · jetzt den letzten Tag antippen`;
    foot = `<div style="text-align:center;font-size:17px">${sel}</div>
      <div class="small" style="text-align:center">Ersten und letzten Tag antippen. Ein Punkt bedeutet: An diesem Tag gibt es Werte.</div>
      <button type="button" class="btn" data-act="pickapply" ${picker.b ? '' : 'disabled'}>${svg('check', 24, 2.5)}Übernehmen</button>`;
  } else if (picker.mode === 'week') {
    title = 'Woche wählen';
    label = `${MONTHS[picker.m]} ${picker.y}`;
    nextOk = picker.y < t.getFullYear() || (picker.y === t.getFullYear() && picker.m < t.getMonth());
    const first = new Date(picker.y, picker.m, 1);
    let mon = mondayOf(first);
    let weeks = '';
    while (mon.getMonth() === picker.m || mon < first) {
      const monY = ymd(mon);
      const future = monY > today;
      const days = [0, 1, 2, 3, 4, 5, 6].map((i) => {
        const d = addDays(mon, i); const dy = ymd(d);
        const cls = [d.getMonth() !== picker.m ? 'out' : '', dy === today ? 'is-today' : '', dy > today ? 'future' : ''].join(' ');
        return `<span class="cal-d ${cls}">${d.getDate()}${hasValues(dy) ? '<i></i>' : ''}</span>`;
      }).join('');
      weeks += `<button type="button" class="cal-w ${monY === picker.sel ? 'sel' : ''}" data-act="pickat" data-at="${monY}" ${future ? 'disabled' : ''} aria-label="Woche ab ${dmy(mon)}">${days}</button>`;
      mon = addDays(mon, 7);
    }
    body = `<div class="cal-h">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d) => `<span>${d}</span>`).join('')}</div>${weeks}`;
  } else {
    title = 'Monat wählen';
    label = String(picker.y);
    nextOk = picker.y < t.getFullYear();
    body = '<div class="cal-m">' + MONTHS.map((mn, i) => {
      const first = new Date(picker.y, i, 1); const f = ymd(first);
      const last = ymd(new Date(picker.y, i + 1, 0));
      const any = Object.keys(db.entries).some((k) => { const d = k.split('|')[0]; return d >= f && d <= last; });
      return `<button type="button" class="cal-mo ${f === picker.sel ? 'sel' : ''}" data-act="pickat" data-at="${f}" ${f > today ? 'disabled' : ''}>${mn.slice(0, 3)}${any ? '<i></i>' : ''}</button>`;
    }).join('') + '</div>';
  }
  sheet.innerHTML = `
    <div class="row between"><h2>${title}</h2><button type="button" class="linkbtn" style="color:var(--accent);text-decoration:none" data-act="pickclose">Abbrechen</button></div>
    <div class="row between">
      <button type="button" class="round" data-act="picknav" data-d="-1" aria-label="Zurück">${svg('back', 22, 2.5)}</button>
      <b style="font-size:20px">${label}</b>
      <button type="button" class="round" data-act="picknav" data-d="1" aria-label="Weiter" ${nextOk ? '' : 'disabled style="opacity:.35"'}>${svg('next', 22, 2.5)}</button>
    </div>
    ${body}
    ${foot}`;
}

function average(list) {
  if (!list.length) return null;
  const p = list.filter((e) => e.pulse);
  return {
    sys: Math.round(list.reduce((a, e) => a + e.sys, 0) / list.length),
    dia: Math.round(list.reduce((a, e) => a + e.dia, 0) / list.length),
    pulse: p.length ? Math.round(p.reduce((a, e) => a + e.pulse, 0) / p.length) : null
  };
}

/* ---------- Verlauf ---------- */
function chartSvg(days) {
  const W = 350, H = 200, x0 = 40, x1 = 342;
  const vals = days.filter((d) => d.avg);
  let lo = 60, hi = 160;
  vals.forEach((d) => { lo = Math.min(lo, d.avg.dia - 5); hi = Math.max(hi, d.avg.sys + 5); });
  lo = Math.floor(lo / 20) * 20; hi = Math.ceil(hi / 20) * 20;
  const X = (i) => (x0 + (days.length === 1 ? 0 : i * (x1 - x0) / (days.length - 1))).toFixed(1);
  const Y = (v) => (12 + (hi - v) * (H - 30) / (hi - lo)).toFixed(1);
  const g = db.settings;
  let grid = '';
  for (let v = lo; v <= hi; v += 20) grid += `<line x1="36" x2="344" y1="${Y(v)}" y2="${Y(v)}" stroke="#E2DED5"/><text x="30" y="${+Y(v) + 5}" text-anchor="end" font-size="13" fill="#4A5058">${v}</text>`;
  const line = (key, color, dash) => {
    let segs = [], cur = [];
    days.forEach((d, i) => { if (d.avg) cur.push(`${X(i)},${Y(d.avg[key])}`); else if (cur.length) { segs.push(cur); cur = []; } });
    if (cur.length) segs.push(cur);
    const dots = days.length <= 31 ? days.map((d, i) => d.avg ? `<circle class="dot" style="--d:${i}" cx="${X(i)}" cy="${Y(d.avg[key])}" r="3.5" fill="${color}"/>` : '').join('') : '';
    return segs.map((s) => `<polyline points="${s.join(' ')}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" ${dash ? 'stroke-dasharray="7 4"' : ''}/>`).join('') + dots;
  };
  const top = Math.min(Math.max(+Y(g.goodSys), 12), H - 18);
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Verlauf der Tagesdurchschnitte">
    <rect x="36" y="${top}" width="308" height="${(H - 18 - top).toFixed(1)}" fill="#E3F1E6"/>
    ${grid}
    <line x1="36" x2="344" y1="${top}" y2="${top}" stroke="#1E5B2E" stroke-width="1.5" stroke-dasharray="5 4"/>
    <defs><clipPath id="reveal"><rect class="reveal" x="0" y="0" width="${W}" height="${H}"/></clipPath></defs>
    <g clip-path="url(#reveal)">${line('sys', '#1D4E89', false)}${line('dia', '#C2610F', true)}</g>
  </svg>`;
}
function dailyRange(from, to) {
  const out = [];
  for (let d = parseYmd(from); ymd(d) <= to; d = addDays(d, 1)) {
    const day = ymd(d);
    const list = SLOTS.map((s) => db.entries[keyOf(day, s.id)]).filter(Boolean);
    out.push({ day, avg: average(list), list });
  }
  return out;
}
// view.from/view.to (JJJJ-MM-TT)
// Zeitraum im Verlauf; ohne Angabe der ganze aktuelle Monat («1 Monat»)
function trendRange(v) {
  if (!v.from && !v.to) return currentMonthRange();
  const today = logicalDay();
  let to = v.to || today, from = v.from || ymd(addDays(parseYmd(to), -13));
  if (from > to) [from, to] = [to, from];
  return [from, to];
}
// «1 Monat» = der ganze aktuelle Kalendermonat (1. bis Monatsende)
function currentMonthRange() {
  const t = parseYmd(logicalDay());
  return [ymd(new Date(t.getFullYear(), t.getMonth(), 1)), ymd(new Date(t.getFullYear(), t.getMonth() + 1, 0))];
}
function trendPreset(from, to) {
  const today = logicalDay();
  const [mFrom, mTo] = currentMonthRange();
  if (from === mFrom && to === mTo) return 'month';
  if (to !== today) return 0;
  return [14, 90].find((n) => from === ymd(addDays(parseYmd(today), -(n - 1)))) || 0;
}
function rangeLabel(from, to) {
  const a = parseYmd(from), b = parseYmd(to);
  const yearNow = parseYmd(logicalDay()).getFullYear();
  const yr = (d) => (d.getFullYear() !== yearNow ? ` ${d.getFullYear()}` : '');
  if (from === to) return `${a.getDate()}. ${MONTHS[a.getMonth()]}${yr(a)}`;
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return `${a.getDate()}. – ${b.getDate()}. ${MONTHS[b.getMonth()]}${yr(b)}`;
  const sameYear = a.getFullYear() === b.getFullYear();
  return `${a.getDate()}. ${MONTHS[a.getMonth()].slice(0, 3)}.${sameYear ? '' : ' ' + a.getFullYear()} – ${b.getDate()}. ${MONTHS[b.getMonth()].slice(0, 3)}.${sameYear ? yr(b) : ' ' + b.getFullYear()}`;
}
function viewTrend() {
  const [from, to] = trendRange(view);
  const n = trendPreset(from, to);
  const days = dailyRange(from, to);
  const avg = average(days.flatMap((d) => d.list));
  return `
  <h1>Verlauf</h1>
  ${segHtml([[14, '14 Tage'], ['month', '1 Monat'], [90, '3 Monate']], n, view.prev, 'range')}
  <button type="button" class="period" data-act="tpick" aria-label="Zeitraum im Kalender wählen" style="margin-top:-6px">
    <span class="period-l">${rangeLabel(from, to)}${svg('down', 18, 2.6)}</span>
    <span class="small" style="font-size:16px">${days.length} ${days.length === 1 ? 'Tag' : 'Tage'} · im Kalender wählen</span></button>
  ${n ? '' : `<button type="button" class="jump rise" data-act="ttoday">${svg('undo', 18, 2.4)}Zum aktuellen Monat</button>`}
  <div class="card stack" style="padding:14px 6px;align-items:center">
    ${avg ? chartSvg(days) : '<div class="sub" style="padding:40px 10px;text-align:center">Noch keine Werte in diesem Zeitraum.</div>'}
    <div class="row" style="flex-wrap:wrap;justify-content:center;gap:6px 16px;font-size:15px">
      <span class="row" style="gap:6px"><svg width="22" height="8" aria-hidden="true"><line x1="0" x2="22" y1="4" y2="4" stroke="#1D4E89" stroke-width="3"/></svg>Oberer Wert</span>
      <span class="row" style="gap:6px"><svg width="22" height="8" aria-hidden="true"><line x1="0" x2="22" y1="4" y2="4" stroke="#C2610F" stroke-width="3" stroke-dasharray="7 4"/></svg>Unterer Wert</span>
      <span class="row" style="gap:6px"><span style="width:16px;height:12px;background:#E3F1E6;border-top:2px dashed #1E5B2E" aria-hidden="true"></span>Zielbereich</span>
    </div>
  </div>
  <div class="grid3">
    <div class="stat"><span class="small">Ø Oben</span><b ${avg ? `data-count="${avg.sys}"` : ''}>${avg ? avg.sys : '–'}</b><span class="small">mmHg</span></div>
    <div class="stat"><span class="small">Ø Unten</span><b ${avg ? `data-count="${avg.dia}"` : ''}>${avg ? avg.dia : '–'}</b><span class="small">mmHg</span></div>
    <div class="stat"><span class="small">Ø Puls</span><b ${avg && avg.pulse ? `data-count="${avg.pulse}"` : ''}>${avg && avg.pulse ? avg.pulse : '–'}</b><span class="small">pro Min.</span></div>
  </div>
  <button type="button" class="btn" data-act="go" data-v="report" style="padding:10px 16px">${svg('print', 24, 2.2)}<span style="text-align:center;line-height:1.25">Bericht erstellen und<br>per Mail senden</span></button>`;
}

/* ---------- Bericht (drucken / als PDF sichern) ---------- */
// Zeitraum frei wählbar (Von/Bis). Ohne Angabe: «1 Monat» = aktueller Monat vom 1. bis heute
// (ein Bericht enthält keine künftigen Tage).
function reportMonthRange() { return [currentMonthRange()[0], logicalDay()]; }
function reportRange(v) {
  if (!v.from && !v.to) return reportMonthRange();
  const today = logicalDay();
  let to = v.to || today;
  let from = v.from || ymd(addDays(parseYmd(to), -29));
  if (from > to) [from, to] = [to, from];
  return [from, to];
}
function reportPreset(from, to) {
  const today = logicalDay();
  if (to !== today) return 0;
  if (from === reportMonthRange()[0]) return 'month';
  return [90].find((n) => from === ymd(addDays(parseYmd(today), -(n - 1)))) || 0;
}
function reportData(from, to) {
  const days = [];
  // aufsteigend: vom ersten bis zum letzten Tag
  for (let d = parseYmd(from); ymd(d) <= to; d = addDays(d, 1)) {
    const day = ymd(d);
    const list = SLOTS.map((s) => db.entries[keyOf(day, s.id)]).filter(Boolean);
    if (list.length) days.push({ day, list });
  }
  return { days, avg: average(days.flatMap((d) => d.list)), count: days.reduce((a, d) => a + d.list.length, 0) };
}
// Alle Tage des Zeitraums (wie in der Übersicht), je Tag die vier Tageszeiten und die Notizen
// Alle Tage des Zeitraums (wie in der Übersicht). Messungen mit Notiz bekommen eine Nummer,
// die Notizen selbst stehen gesammelt in «notes» (für die Liste unter der Tabelle).
function reportGrid(from, to) {
  const rows = [], notes = [];
  for (let d = parseYmd(from); ymd(d) <= to; d = addDays(d, 1)) {
    const day = ymd(d);
    const cells = SLOTS.map((s) => db.entries[keyOf(day, s.id)] || null);
    const nos = cells.map((e, i) => {
      const t = e && e.notes && e.notes.length ? e.notes.join(', ') : '';
      if (!t) return 0;
      notes.push({ no: notes.length + 1, d, slot: SLOTS[i], e, text: t });
      return notes.length;
    });
    rows.push({ day, d, cells, nos });
  }
  return { rows, notes };
}
function reportParts(from, to, prev) {
  const { avg, count } = reportData(from, to);
  const grid = reportGrid(from, to);
  const rows = count ? grid.rows.map((g, i) => {
    const cells = g.cells.map((e, k) => {
      if (!e) return '<td><span class="small">–</span></td>';
      const r = rate(e);
      const no = g.nos[k] ? `<sup class="nn">${g.nos[k]}</sup>` : '';
      return `<td><span class="cv"><span class="c ${r.cls}">${r.mark}${e.sys}/${e.dia}</span>${no}${e.pulse ? `<span class="pl">${e.pulse}</span>` : ''}</span></td>`;
    }).join('');
    const sep = g.d.getDay() === 1 && i > 0 ? ' wk-sep' : '';
    return `<tr class="${sep}"><th scope="row"><span class="dayname">${WD_SHORT[g.d.getDay()]}</span><span class="daynum">${g.d.getDate()}.${g.d.getMonth() + 1}.</span></th>${cells}</tr>`;
  }).join('') : '';
  const noteList = rows && grid.notes.length ? `<div class="repnotes"><h2>Notizen</h2>${grid.notes.map((n) =>
    `<div class="rn"><b class="rn-no">${n.no}</b><span class="rn-when"><b>${WD_SHORT[n.d.getDay()]} ${n.d.getDate()}.${n.d.getMonth() + 1}. · ${n.slot.name}</b><span>${n.e.sys}/${n.e.dia}${n.e.pulse ? `, Puls ${n.e.pulse}` : ''}</span></span><span class="rn-t">${esc(n.text)}</span></div>`).join('')}</div>` : '';
  const cur = reportPreset(from, to);
  return {
    head: `Zeitraum ${dmy(parseYmd(from))} – ${dmy(parseYmd(to))} · erstellt am ${dmy(new Date())}`,
    seg: segHtml([['month', '1 Monat'], [90, '3 Monate']], cur, prev ?? cur, 'rrange'),
    body: `${avg ? `<div><b>Durchschnitt: ${avg.sys}/${avg.dia} mmHg${avg.pulse ? `, Puls ${avg.pulse}` : ''}</b> · ${count} ${count === 1 ? 'Messung' : 'Messungen'}</div>` : ''}
    ${rows ? `<table class="wk"><thead><tr><th scope="col" style="width:14%;text-align:left;padding-left:10px">Tag</th>${SLOTS.map((s) => `<th scope="col" style="width:21.5%">${s.name}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>${noteList}` : '<div class="sub">Keine Werte in diesem Zeitraum.</div>'}`
  };
}
function viewReport() {
  const [from, to] = reportRange(view);
  const p = reportParts(from, to, view.prev);
  const today = logicalDay();
  return `
  <button type="button" class="back no-print" data-act="go" data-v="trend">${svg('back', 22, 2.5)}Zurück</button>
  <div class="report card stack">
    <h1 style="font-size:28px">Blutdruck-Protokoll</h1>
    <div class="sub" id="repHead">${p.head}</div>
    <div class="no-print stack" style="gap:10px">
      <div id="repSeg">${p.seg}</div>
      <div class="daterange">
        <label><span class="small">Von</span><input type="date" class="input" id="repFrom" value="${from}" max="${today}"></label>
        <label><span class="small">Bis</span><input type="date" class="input" id="repTo" value="${to}" max="${today}"></label>
      </div>
      <button type="button" class="btn" data-act="pdf">${svg('share', 24, 2.2)}Als PDF teilen</button>
    </div>
    <div class="stack" id="repBody">${p.body}</div>
  </div>`;
}
// Nach Eingabe im Datumsfeld nur Kopfzeile, Auswahl und Tabelle neu zeichnen. Die Datumsfelder
// selbst bleiben stehen, sonst schliesst sich auf dem iPhone die Datumsauswahl.
function updateReportDates() {
  const f = document.getElementById('repFrom').value, t = document.getElementById('repTo').value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f) || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return;
  const prev = reportPreset(...reportRange(view));
  view.from = f; view.to = t;
  const [from, to] = reportRange(view);
  const p = reportParts(from, to, prev);
  document.getElementById('repHead').textContent = p.head;
  document.getElementById('repSeg').innerHTML = p.seg;
  document.getElementById('repBody').innerHTML = p.body;
}

/* ---------- Bericht als PDF (direkt auf dem iPhone erzeugt, ohne fremden Dienst) ----------
   Aus der Home-Bildschirm-App lässt sich auf dem iPhone kein Druckdialog öffnen (window.print
   tut dort nichts). Deshalb baut die App die PDF-Datei selbst und gibt sie ans Teilen-Menü;
   dort gibt es «Drucken», «Mail», «WhatsApp» und «In Dateien sichern». */
const HELV_W = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const WIN_ANSI = { '€': 0x80, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '↑': 0x5E };
function pdfChars(t) {
  let out = '';
  for (const ch of String(t)) {
    const c = ch.codePointAt(0);
    const b = WIN_ANSI[ch] ?? (c < 256 ? c : 63);
    const x = String.fromCharCode(b);
    out += x === '\\' || x === '(' || x === ')' ? '\\' + x : x;
  }
  return out;
}
function pdfWidth(t, size, bold) {
  let w = 0;
  for (const ch of String(t)) { const c = ch.codePointAt(0); w += c >= 32 && c <= 126 ? HELV_W[c - 32] : 556; }
  return w * size / 1000 * (bold ? 1.08 : 1);
}
function pdfFit(t, size, max, bold) {
  t = String(t || '');
  if (pdfWidth(t, size, bold) <= max) return t;
  while (t && pdfWidth(t + '…', size, bold) > max) t = t.slice(0, -1);
  return t + '…';
}
// Text in Zeilen umbrechen, die höchstens «max» Punkte breit sind
function pdfWrap(t, size, max) {
  const lines = []; let cur = '';
  String(t || '').split(/\s+/).filter(Boolean).forEach((w) => {
    const next = cur ? cur + ' ' + w : w;
    if (pdfWidth(next, size) <= max) { cur = next; return; }
    if (cur) lines.push(cur);
    cur = pdfWidth(w, size) <= max ? w : pdfFit(w, size, max);
  });
  if (cur) lines.push(cur);
  return lines;
}
function buildReportPdf(from, to) {
  const { days, avg, count } = reportData(from, to);
  const g = db.settings;
  const W = 595, H = 842, L = 50, R = 545;
  const pages = []; let ops = []; let y = 0;
  const text = (x, yy, t, size = 10, bold = false, rgb = '0.12 0.14 0.16') =>
    ops.push(`BT ${rgb} rg /${bold ? 'F2' : 'F1'} ${size} Tf ${x.toFixed(1)} ${yy.toFixed(1)} Td (${pdfChars(t)}) Tj ET`);
  const line = (x1, y1, x2, y2, grey = 0.82, w = 0.6) => ops.push(`${grey} G ${w} w ${x1} ${y1.toFixed(1)} m ${x2} ${y2.toFixed(1)} l S`);
  // Spalten wie in der Übersicht: Tag | Morgen | Mittag | Abend | Nacht
  const dayW = 78, slotW = (R - L - dayW) / 4;
  const sx = (i) => L + dayW + i * slotW;
  const rect = (x, yy, w, h, rgb) => ops.push(`${rgb} rg ${x.toFixed(1)} ${yy.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);
  const center = (cx, yy, t, size, bold, rgb) => text(cx - pdfWidth(t, size, bold) / 2, yy, t, size, bold, rgb);
  const head = () => {
    rect(L, y - 6, R - L, 20, '0.93 0.93 0.93');
    text(L + 6, y, 'Tag', 9.5, true, '0.29 0.31 0.35');
    SLOTS.forEach((s, i) => center(sx(i) + slotW / 2, y, s.name, 9.5, true, '0.29 0.31 0.35'));
    y -= 20;
  };
  const newPage = () => { if (ops.length) pages.push(ops); ops = []; y = H - 60; };
  const fill = { gut: '0.89 0.95 0.90', erhoeht: '1 0.95 0.84', hoch: '0.99 0.88 0.88' };
  const ink = { gut: '0.12 0.36 0.18', erhoeht: '0.55 0.32 0.02', hoch: '0.70 0.10 0.10' };
  // kleines Dreieck nach oben (Zeichen ↑ gibt es in der PDF-Grundschrift nicht)
  const arrow = (x, yy, rgb) => ops.push(`${rgb} rg ${x.toFixed(1)} ${yy.toFixed(1)} m ${(x + 7).toFixed(1)} ${yy.toFixed(1)} l ${(x + 3.5).toFixed(1)} ${(yy + 7).toFixed(1)} l f`);

  newPage();
  text(L, y, 'Blutdruck-Protokoll', 22, true); y -= 24;
  text(L, y, `Zeitraum ${dmy(parseYmd(from))} – ${dmy(parseYmd(to))}  ·  erstellt am ${dmy(new Date())}`, 11, false, '0.29 0.31 0.35'); y -= 18;
  if (avg) { text(L, y, `Durchschnitt: ${avg.sys}/${avg.dia} mmHg${avg.pulse ? `, Puls ${avg.pulse}` : ''}  ·  ${count} ${count === 1 ? 'Messung' : 'Messungen'}`, 11, true); y -= 18; }
  // Legende mit Farbfeldern
  let lx = L;
  [['gut', `Gut (unter ${g.goodSys}/${g.goodDia})`], ['erhoeht', `Leicht erhöht (ab ${g.goodSys}/${g.goodDia})`], ['hoch', `! Hoch (ab ${g.highSys}/${g.highDia})`]].forEach(([c, t]) => {
    rect(lx, y - 3, 14, 12, fill[c]);
    if (c === 'erhoeht') arrow(lx + 3.5, y - 0.5, ink[c]);
    text(lx + 18, y, t, 9, false, ink[c]); lx += 18 + pdfWidth(t, 9, false) + 18;
  });
  y -= 14;
  text(L, y, 'Oben/Unten in mmHg, darunter Puls pro Minute. Eine kleine Nummer verweist auf die Notizen unter der Tabelle.', 9, false, '0.45 0.47 0.5'); y -= 24;
  if (!days.length) text(L, y, 'Keine Werte in diesem Zeitraum.', 11);
  else {
    head();
    const grid = reportGrid(from, to);
    grid.rows.forEach((row) => {
      const rowH = 30;
      if (y - rowH < 60) { newPage(); head(); }
      const top = y + 14;
      // Tag
      text(L + 6, top - 13, WD_SHORT[row.d.getDay()], 10, true);
      text(L + 6, top - 25, dmy(row.d), 8.5, false, '0.29 0.31 0.35');
      row.cells.forEach((e, i) => {
        const cx = sx(i) + slotW / 2;
        if (!e) { center(cx, top - 18, '–', 10, false, '0.6 0.6 0.6'); return; }
        const r = rate(e);
        const val = `${r.cls === 'hoch' ? '! ' : ''}${e.sys}/${e.dia}`;
        const aw = r.cls === 'erhoeht' ? 10 : 0;
        const vw = pdfWidth(val, 11, true) + aw;
        rect(cx - vw / 2 - 5, top - 16, vw + 10, 15, fill[r.cls]);
        if (aw) arrow(cx - vw / 2, top - 12, ink[r.cls]);
        text(cx - vw / 2 + aw, top - 12, val, 11, true, ink[r.cls]);
        if (row.nos[i]) text(cx + vw / 2 + 7, top - 7, String(row.nos[i]), 7.5, true, '0.11 0.31 0.54');
        const sub = [e.pulse ? `Puls ${e.pulse}` : '', e.time || ''].filter(Boolean).join('  ·  ');
        if (sub) center(cx, top - 26, sub, 8, false, '0.4 0.42 0.45');
      });
      const bottom = top - rowH;
      // Trennlinie; vor einem Montag kräftiger (Wochenbeginn)
      const next = addDays(row.d, 1);
      const weekEnd = next.getDay() === 1;
      line(L, bottom, R, bottom, weekEnd ? 0.55 : 0.85, weekEnd ? 1.2 : 0.4);
      y = bottom - 14;
    });
    // Notizen gesammelt unter der Tabelle, mit derselben Nummer wie beim Wert
    if (grid.notes.length) {
      const tx = L + 150, tw = R - tx;
      const title = (t) => { text(L, y, t, 13, true); y -= 20; };
      y -= 8;
      if (y < 110) newPage();
      title('Notizen');
      grid.notes.forEach((n) => {
        const lines = pdfWrap(n.text, 9.5, tw);
        const h = Math.max(2, lines.length) * 12 + 6;
        if (y - h < 60) { newPage(); title('Notizen (Fortsetzung)'); }
        text(L, y, String(n.no), 9.5, true, '0.11 0.31 0.54');
        text(L + 18, y, `${WD_SHORT[n.d.getDay()]} ${dmy(n.d)} · ${n.slot.name}`, 9.5, true);
        text(L + 18, y - 12, `${n.e.sys}/${n.e.dia}${n.e.pulse ? `, Puls ${n.e.pulse}` : ''}`, 8.5, false, '0.4 0.42 0.45');
        lines.forEach((l, k) => text(tx, y - k * 12, l, 9.5));
        const bottom = y - h + 8;
        line(L, bottom, R, bottom, 0.88, 0.4);
        y = bottom - 13;
      });
    }
  }
  pages.push(ops);

  // PDF-Objekte zusammensetzen
  const objs = [];
  const add = (body) => { objs.push(body); return objs.length; };
  const catalog = add(''), pagesId = add('');
  const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const kids = [];
  pages.forEach((po, i) => {
    const foot = `BT 0.45 0.47 0.5 rg /F1 9 Tf ${L} 32 Td (${pdfChars(`Blutdruck-Tagebuch  ·  Seite ${i + 1} von ${pages.length}`)}) Tj ET`;
    const stream = [...po, foot].join('\n');
    const c = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${c} 0 R >>`));
  });
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;
  let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets = [];
  objs.forEach((o, i) => { offsets.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
  out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xFF;
  return new Blob([bytes], { type: 'application/pdf' });
}
async function shareReportPdf() {
  const [from, to] = reportRange(view);
  const name = `Blutdruck-Bericht ${dmy(parseYmd(from))} bis ${dmy(parseYmd(to))}.pdf`;
  const file = new File([buildReportPdf(from, to)], name, { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Blutdruck-Bericht' }); }
    catch (e) { if (e && e.name !== 'AbortError') toast('Teilen hat nicht geklappt. Bitte nochmals versuchen.'); }
  } else {
    // Geräte ohne Teilen-Menü (z. B. Computer): Datei herunterladen
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
}

/* ---------- App-Version (wie in FitTrack) ---------- */
// Installiert = Version des Zwischenspeichers auf dem iPhone; GitHub = Version in sw.js auf dem Server.
function versionNum(text) { const m = /blutdruck-v(\d+)/.exec(text || ''); return m ? +m[1] : 0; }
async function fillVersion() {
  const inst = document.getElementById('verInst'), gh = document.getElementById('verGh'), st = document.getElementById('verState');
  if (!inst) return;
  let installed = 0, latest = 0;
  try { installed = Math.max(0, ...(await caches.keys()).map(versionNum)); } catch (e) { /* kein Zwischenspeicher */ }
  inst.textContent = installed ? `v${installed}` : 'unbekannt';
  try {
    const r = await fetch(`sw.js?versionscheck=${Date.now()}`, { cache: 'no-store' });
    latest = versionNum(await r.text());
  } catch (e) { /* offline */ }
  if (!document.body.contains(gh)) return;
  gh.textContent = latest ? `v${latest}` : 'nicht erreichbar';
  st.textContent = !latest ? 'Ohne Internet lässt sich die neueste Version nicht abfragen.'
    : installed && latest <= installed ? 'Die App ist auf dem neuesten Stand.'
    : 'Eine neuere Version ist verfügbar. Zum Laden auf den Knopf tippen.';
  st.classList.toggle('ver-new', !!latest && latest > installed);
}
async function updateNow() {
  if (!confirm('Neueste Version laden? Die App startet neu. Alle Messwerte bleiben erhalten.')) return;
  // Bewusst OHNE Abmelden des Service Workers: Das liess auf dem iPhone eine leere Seite zurück.
  // Stattdessen die neue Version holen, alte Zwischenspeicher leeren und frisch vom Server laden.
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (reg) await Promise.race([reg.update(), new Promise((r) => setTimeout(r, 4000))]);
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
  } catch (e) { /* trotzdem neu laden */ }
  location.replace(location.pathname + '?neu=' + Date.now());
}

function viewSettings() {
  const s = db.settings;
  const num = (id, val) => `<input class="input" id="${id}" data-set="${id}" inputmode="numeric" pattern="[0-9]*" value="${val}" style="text-align:center;font-weight:700" aria-label="${id}">`;
  return `
  <button type="button" class="back" data-act="go" data-v="home">${svg('back', 22, 2.5)}Zurück</button>
  <h1>Einstellungen</h1>

  <section class="card stack">
    <h2>Alte Werte per Foto einlesen</h2>
    <div class="small">Eine Liste mit bisherigen Werten fotografieren. Jede erkannte Zeile wird vor dem Speichern zur Prüfung angezeigt.</div>
    <button type="button" class="btn secondary" data-act="scan" style="font-size:18px;min-height:52px">${svg('cam', 22, 2.2)}Liste fotografieren</button>
  </section>

  <section class="card stack">
    <h2>Werte aus Datei einlesen</h2>
    <div class="small">Eine Liste mit Werten als CSV-Datei (Datum;Tageszeit;Uhrzeit;Oben;Unten;Puls;Notizen) auswählen. Bereits vorhandene Werte bleiben unverändert.</div>
    <label class="btn secondary" style="font-size:18px;min-height:52px">Datei auswählen<input type="file" id="restoreFile" accept=".csv,.txt,text/plain,text/csv" hidden></label>
    <details>
      <summary class="small" style="min-height:44px;display:flex;align-items:center;cursor:pointer">Oder Text einfügen</summary>
      <textarea class="input" id="restoreText" placeholder="Inhalt der Datei hier einfügen"></textarea>
      <button type="button" class="btn secondary" data-act="restore" style="font-size:18px;min-height:52px;margin-top:8px">Text einlesen</button>
    </details>
  </section>

  <section class="card stack">
    <h2>Grenzwerte</h2>
    <div class="small">Am besten zusammen mit der Ärztin festlegen.</div>
    <div class="row between"><span>«Gut» unter</span><span class="row" style="gap:6px;width:180px">${num('goodSys', s.goodSys)}<b>/</b>${num('goodDia', s.goodDia)}</span></div>
    <div class="row between"><span>«Hoch» ab</span><span class="row" style="gap:6px;width:180px">${num('highSys', s.highSys)}<b>/</b>${num('highDia', s.highDia)}</span></div>
  </section>

  <section class="card stack">
    <h2>App-Version</h2>
    <div class="row between"><span>Auf diesem iPhone</span><b id="verInst">…</b></div>
    <div class="row between"><span>Neueste auf GitHub</span><b id="verGh">…</b></div>
    <div class="small" id="verState">Wird abgefragt …</div>
    <button type="button" class="btn secondary" data-act="update" style="font-size:18px;min-height:52px">${svg('refresh', 22, 2.2)}Neueste Version laden</button>
  </section>

  <div class="small" style="text-align:center">Alle Werte sind nur auf diesem iPhone gespeichert.</div>`;
}

function restoreFrom(text) {
  const names = Object.fromEntries(SLOTS.map((s) => [s.name.toLowerCase(), s.id]));
  const re = /^(\d{2})\.(\d{2})\.(\d{4});([A-Za-z]+);(\d{1,2}:\d{2})?;(\d{2,3});(\d{2,3});(\d{0,3});?(.*)$/;
  let added = 0, found = 0;
  text.split(/\r?\n/).forEach((raw) => {
    const m = raw.trim().replace(/^﻿/, '').match(re);
    if (!m) return;
    const slot = names[m[4].toLowerCase()];
    if (!slot) return;
    found++;
    const k = keyOf(`${m[3]}-${m[2]}-${m[1]}`, slot);
    if (db.entries[k]) return; // vorhandene Werte nicht überschreiben
    db.entries[k] = { sys: +m[6], dia: +m[7], pulse: m[8] ? +m[8] : null, time: m[5] || '', notes: m[9] ? m[9].split(',').map((t) => t.trim()).filter(Boolean) : [] };
    added++;
  });
  save();
  if (!found) toast('Keine Werte im Text gefunden.');
  else toast(added ? `${added} Messungen wiederhergestellt.` : 'Alle Werte waren schon vorhanden.');
  render();
}

/* ---------- Alte Liste per Foto einlesen ----------
   Die Texterkennung (Tesseract.js) läuft auf dem iPhone selbst; das Foto verlässt das Gerät nicht.
   Nur das Programm zur Texterkennung wird beim ersten Mal aus dem Internet geladen. */
const TESS_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
let scan = null;

function startScan(mode = 'screen') {
  if (scan && scan.imgUrl) URL.revokeObjectURL(scan.imgUrl);
  scan = { phase: 'pick', file: null, imgUrl: '', rows: [], rawText: '', progress: '', error: '', nextId: 1 };
  go({ name: 'scan' }, mode);
}
// «Zurück» bzw. «Abbrechen» beim Einlesen. Gibt false zurück, wenn abgebrochen wurde.
function scanBack(mode = 'screen') {
  if (scan.phase === 'pick') { go({ name: 'settings' }, mode); return true; }
  if (scan.phase === 'review' && scan.rows.some((r) => r.ok) && !confirm('Abbrechen? Bestätigte Werte werden nicht gespeichert.')) return false;
  startScan(mode); return true;
}
function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (window.Tesseract) return resolve();
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = () => reject(new Error('Laden fehlgeschlagen'));
    document.head.appendChild(s);
  });
}
// Foto verkleinern, in Graustufen umwandeln und Kontrast erhöhen: schneller und genauer.
function prepareImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 2200 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * scale); c.height = Math.round(img.naturalHeight * scale);
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const px = ctx.getImageData(0, 0, c.width, c.height); const d = px.data;
      for (let i = 0; i < d.length; i += 4) {
        let g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        g = Math.max(0, Math.min(255, (g - 128) * 1.5 + 128));
        d[i] = d[i + 1] = d[i + 2] = g;
      }
      ctx.putImageData(px, 0, 0);
      resolve(c);
    };
    img.onerror = () => reject(new Error('Bild unlesbar'));
    img.src = url;
  });
}
function setScanProgress(t, pct) {
  scan.progress = t; if (pct !== undefined) scan.pct = pct;
  const el = document.getElementById('scanProgress'); if (el) el.textContent = t;
  const bar = document.getElementById('scanBar'); if (bar && pct !== undefined) bar.style.width = `${pct}%`;
}
async function runOcr() {
  scan.phase = 'reading'; scan.error = ''; scan.pct = 0; render('soft');
  setScanProgress('Texterkennung wird geladen …');
  try {
    await loadScript(TESS_URL);
    const canvas = await prepareImage(scan.imgUrl);
    const worker = await Tesseract.createWorker('deu', 1, {
      logger: (m) => { if (m.status === 'recognizing text') setScanProgress(`Liste wird gelesen … ${Math.round(m.progress * 100)} %`, Math.round(m.progress * 100)); }
    });
    const { data } = await worker.recognize(canvas);
    await worker.terminate();
    scan.rawText = data.text;
    scan.rows = parseList(data.text);
    scan.phase = 'review';
  } catch (e) {
    scan.phase = 'preview';
    scan.error = 'Das Auslesen hat nicht geklappt. Ist das iPhone mit dem Internet verbunden? Beim ersten Mal wird die Texterkennung geladen.';
  }
  render('screen'); window.scrollTo(0, 0);
}

// Erkennt Zeilen wie «13.12.2026 Morgen 07:40 128/82 68» oder eine Datumszeile mit Werten darunter.
function parseList(text) {
  const rows = [];
  const today = parseYmd(logicalDay());
  const perDay = {};
  let curDay = '';
  const slotWords = [[/morgen|früh|frueh|morg/i, 'morgen'], [/mittag|mitt/i, 'mittag'], [/abend|abd/i, 'abend'], [/nacht|nachts/i, 'nacht']];
  text.split(/\r?\n/).forEach((raw) => {
    let line = raw.trim();
    if (!line) return;
    // häufige Lesefehler: O statt 0, l/I statt 1 neben Ziffern
    line = line.replace(/(\d)[Oo]/g, '$10').replace(/[Oo](\d)/g, '0$1').replace(/(\d)[lI]/g, '$11').replace(/[lI](\d)/g, '1$1');
    let rest = line;
    const dm = rest.match(/(\d{1,2})\s?[.\-]\s?(\d{1,2})\s?[.\-](?:\s?(\d{4}|\d{2})(?!\d))?/) || rest.match(/(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})(?!\d)/);
    if (dm) {
      const dd = +dm[1], mm = +dm[2];
      if (dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12) {
        let yy = dm[3] ? +dm[3] : today.getFullYear();
        if (yy < 100) yy += 2000;
        let dt = new Date(yy, mm - 1, dd);
        if (!dm[3] && dt > today) dt = new Date(yy - 1, mm - 1, dd);
        curDay = ymd(dt);
        rest = rest.replace(dm[0], ' ');
      }
    }
    let time = '';
    // ohne «Lookbehind» geschrieben, damit es auch auf älteren iPhones (vor iOS 16.4) läuft
    const tm = rest.match(/(^|\D)(\d{1,2})\s?[:h]\s?(\d{2})(?!\d)/);
    if (tm && +tm[2] < 24 && +tm[3] < 60) { time = `${pad(+tm[2])}:${tm[3]}`; rest = rest.replace(tm[0], `${tm[1]} `); }
    let slot = '';
    for (const [re, id] of slotWords) if (re.test(rest)) { slot = id; break; }
    let sys = null, dia = null, pulse = null;
    const bp = rest.match(/(^|\D)(\d{2,3})\s*[\/\\|:\-]\s*(\d{2,3})(?!\d)/);
    if (bp) { sys = +bp[2]; dia = +bp[3]; rest = rest.replace(bp[0], `${bp[1]} `); }
    const nums = (rest.match(/\d+/g) || []).filter((x) => x.length >= 2 && x.length <= 3).map(Number);
    if (sys === null) {
      // ohne Schrägstrich: drei Zahlen hintereinander, z. B. «128 82 68»
      const i = nums.findIndex((n, k) => n >= 70 && n <= 260 && nums[k + 1] >= 35 && nums[k + 1] < n);
      if (i < 0) return; // keine Werte in dieser Zeile (z. B. nur Datum oder Überschrift)
      sys = nums[i]; dia = nums[i + 1]; nums.splice(0, i + 2);
    }
    const p = nums.find((n) => n >= 30 && n <= 220);
    if (p) pulse = p;
    if (!slot && time) slot = currentSlot(new Date(2000, 0, 1, +time.slice(0, 2)));
    if (!slot) { const n = perDay[curDay] || 0; slot = SLOTS[Math.min(n, 3)].id; }
    perDay[curDay] = (perDay[curDay] || 0) + 1;
    rows.push({ id: scan.nextId++, source: raw.trim(), day: curDay, slot, time, sys: String(sys), dia: String(dia), pulse: pulse ? String(pulse) : '', ok: false });
  });
  return rows;
}
function rowProblem(r) {
  const sys = +r.sys, dia = +r.dia, pulse = r.pulse ? +r.pulse : null;
  if (!r.day) return 'Datum fehlt';
  if (parseYmd(r.day) > parseYmd(logicalDay())) return 'Datum liegt in der Zukunft';
  if (!(sys >= 60 && sys <= 260)) return 'Oberer Wert prüfen';
  if (!(dia >= 30 && dia <= 160)) return 'Unterer Wert prüfen';
  if (dia >= sys) return 'Unterer Wert muss kleiner sein';
  if (pulse !== null && !(pulse >= 30 && pulse <= 220)) return 'Puls prüfen';
  return '';
}
function rowDuplicate(r) {
  return scan.rows.some((o) => o !== r && o.day === r.day && o.slot === r.slot);
}

function viewScan() {
  const back = `<button type="button" class="back" data-act="scanback">${svg('back', 22, 2.5)}${scan.phase === 'pick' ? 'Zurück' : 'Abbrechen'}</button>`;
  if (scan.phase === 'pick') {
    return `${back}
    <h1>Alte Werte einlesen</h1>
    <div class="sub">Fotografiere die Liste mit den bisherigen Werten. Danach zeigt die App jede erkannte Zeile zum Prüfen. Gespeichert wird erst, wenn du es bestätigst.</div>
    <label class="btn">${svg('cam', 26, 2.2)}Liste fotografieren<input type="file" id="scanFile" accept="image/*" hidden></label>
    <div class="hint">Tipps: Liste flach hinlegen, gutes Licht, die ganze Seite im Bild. Gedruckte Listen klappen am besten. Handschrift nur, wenn sie gut leserlich ist.</div>
    <details class="card stack">
      <summary style="font-weight:700;min-height:44px;display:flex;align-items:center;cursor:pointer">Oder: Text einfügen statt Foto</summary>
      <div class="small" style="margin-top:8px">Im Fotos-App den Text auf dem Bild lange drücken, «Alles auswählen» und «Kopieren» antippen und hier einfügen.</div>
      <textarea class="input" id="scanText" placeholder="Zum Beispiel: 12.12.2026 Morgen 128/82 68" style="margin-top:8px"></textarea>
      <button type="button" class="btn secondary" data-act="scantext" style="margin-top:8px;font-size:18px;min-height:52px">Text prüfen</button>
    </details>`;
  }
  if (scan.phase === 'preview' || scan.phase === 'reading') {
    const reading = scan.phase === 'reading';
    return `${back}
    <h1>${reading ? 'Wird gelesen …' : 'Ist das die richtige Liste?'}</h1>
    <div class="scanimg ${reading ? 'reading' : ''}"><img src="${scan.imgUrl}" alt="Foto der Liste" style="width:100%;max-height:52vh;object-fit:contain;border-radius:16px;background:#fff;border:2px solid var(--line);display:block"></div>
    ${scan.error ? `<div class="error" role="alert">${esc(scan.error)}</div>` : ''}
    ${reading
      ? `<div class="card stack" style="align-items:center"><b id="scanProgress">${esc(scan.progress)}</b><div class="bar"><span id="scanBar" style="width:${scan.pct || 0}%"></span></div></div><div class="small" style="text-align:center">Das kann eine halbe Minute dauern.</div>`
      : `<div class="sub">Sind alle Zahlen gut lesbar und scharf?</div>
         <button type="button" class="btn" data-act="scanrun">${svg('check', 26, 2.5)}Ja, Liste auslesen</button>
         <label class="btn secondary">Anderes Foto wählen<input type="file" id="scanFile" accept="image/*" hidden></label>`}`;
  }
  // Prüfliste
  const confirmed = scan.rows.filter((r) => r.ok).length;
  const slotOpts = (sel) => SLOTS.map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${s.name}</option>`).join('');
  const rows = scan.rows.map((r, i) => {
    const prob = rowProblem(r);
    const exists = !prob && db.entries[keyOf(r.day, r.slot)];
    const dup = rowDuplicate(r);
    const warn = prob || (dup ? 'Gleicher Tag und gleiche Tageszeit kommt mehrmals vor' : '') || (exists ? `Ersetzt den gespeicherten Wert ${exists.sys}/${exists.dia}` : '');
    const inp = (k, label, w) => `<label class="stack" style="gap:2px;flex:${w}"><span class="small">${label}</span><input class="input" data-r="${r.id}" data-k="${k}" inputmode="numeric" pattern="[0-9]*" value="${esc(r[k])}" style="text-align:center;font-weight:700;padding:0 6px"></label>`;
    return `<div class="card stack scanrow rise ${r.ok ? 'ok' : ''} ${scan.justOk === r.id ? 'just-ok' : ''}" style="--d:${Math.min(i, 8) + 1}">
      <div class="row between"><b>Zeile ${i + 1}</b><button type="button" class="linkbtn" data-act="scandel" data-r="${r.id}">Entfernen</button></div>
      ${r.source ? `<div class="small">Gelesen: «${esc(r.source)}»</div>` : ''}
      <div class="row" style="gap:8px;align-items:flex-end">
        <label class="stack" style="gap:2px;flex:3"><span class="small">Datum</span><input class="input" type="date" data-r="${r.id}" data-k="day" value="${esc(r.day)}" max="${logicalDay()}" style="padding:0 8px;font-size:17px"></label>
        <label class="stack" style="gap:2px;flex:2"><span class="small">Tageszeit</span><select class="input" data-r="${r.id}" data-k="slot" style="padding:0 6px;font-size:17px">${slotOpts(r.slot)}</select></label>
      </div>
      <div class="row" style="gap:8px">${inp('sys', 'Oben', 1)}${inp('dia', 'Unten', 1)}${inp('pulse', 'Puls', 1)}</div>
      ${warn ? `<div class="${prob || dup ? 'error' : 'hint'}" style="font-size:16px">${esc(warn)}</div>` : ''}
      <button type="button" class="tag okbtn" data-act="scanok" data-r="${r.id}" aria-pressed="${r.ok}" ${prob || dup ? 'disabled' : ''}>${r.ok ? '✓ Bestätigt' : 'Stimmt so – bestätigen'}</button>
    </div>`;
  }).join('');
  return `${back}
  <h1>Werte prüfen</h1>
  <div class="row" style="align-items:flex-start;gap:12px">
    ${scan.imgUrl ? `<a href="${scan.imgUrl}" target="_blank" style="flex:none"><img src="${scan.imgUrl}" alt="Foto der Liste – antippen zum Vergrössern" style="width:84px;height:112px;object-fit:cover;border-radius:10px;border:2px solid var(--line)"></a>` : ''}
    <div class="sub">${scan.rows.length ? `${scan.rows.length} Zeilen erkannt. Bitte jede Zeile mit der Liste vergleichen, falls nötig korrigieren und dann bestätigen.` : 'Es wurden keine Werte erkannt. Versuche ein schärferes Foto oder trage die Werte unten von Hand ein.'}</div>
  </div>
  ${scan.rows.length > 1 ? `<button type="button" class="btn secondary" data-act="scanall" style="font-size:18px;min-height:52px">Alle fehlerfreien Zeilen bestätigen</button>` : ''}
  ${rows}
  <button type="button" class="btn secondary" data-act="scanadd" style="font-size:18px;min-height:52px">${svg('plus', 22, 2.5)}Zeile hinzufügen</button>
  <div class="scanbar">
    <button type="button" class="btn" data-act="scanimport" ${confirmed ? '' : 'disabled'}>${confirmed ? `${confirmed} ${confirmed === 1 ? 'Wert' : 'Werte'} übernehmen` : 'Noch nichts bestätigt'}</button>
  </div>`;
}
function scanRow(id) { return scan.rows.find((r) => r.id === +id); }
function importScan() {
  const ok = scan.rows.filter((r) => r.ok && !rowProblem(r) && !rowDuplicate(r));
  if (!ok.length) return;
  const replaced = ok.filter((r) => db.entries[keyOf(r.day, r.slot)]).length;
  const msg = `${ok.length} ${ok.length === 1 ? 'Wert' : 'Werte'} übernehmen?` + (replaced ? `\n${replaced} davon ersetzen schon gespeicherte Werte.` : '');
  if (!confirm(msg)) return;
  ok.forEach((r) => {
    const k = keyOf(r.day, r.slot);
    const old = db.entries[k];
    db.entries[k] = { sys: +r.sys, dia: +r.dia, pulse: r.pulse ? +r.pulse : null, time: r.time || '', notes: old ? old.notes || [] : [] };
  });
  save();
  if (scan.imgUrl) URL.revokeObjectURL(scan.imgUrl);
  scan = null;
  toast(`${ok.length} ${ok.length === 1 ? 'Wert' : 'Werte'} übernommen.`);
  go({ name: 'week' });
}

/* ---------- Ereignisse ---------- */
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const a = el.dataset.act;
  if (a === 'tab' && $tabs()) wischeZuTab(el.dataset.v);
  else if (a === 'tab' || a === 'go') goBack(el.dataset.v);
  else if (a === 'cell') openEntry(el.dataset.day, el.dataset.slot, 'week');
  else if (a === 'open') openEntry(logicalDay(), el.dataset.slot);
  else if (a === 'field') { draft.justActive = draft.active !== el.dataset.f; draft.active = el.dataset.f; draft.fresh = !!draft[draft.active]; render(); }
  else if (a === 'key') press(el.dataset.k);
  else if (a === 'save') saveEntry();
  else if (a === 'delete') {
    if (confirm('Diese Messung wirklich löschen?')) { delete db.entries[keyOf(draft.day, draft.slot)]; save(); toast('Messung gelöscht.'); goBack(draft.from || 'home'); }
  }
  else if (a === 'note') {
    const e = db.entries[view.key]; const t = el.dataset.t;
    e.notes = e.notes || [];
    const on = !e.notes.includes(t);
    e.notes = on ? [...e.notes, t] : e.notes.filter((x) => x !== t);
    save();
    el.setAttribute('aria-pressed', String(on));
    el.textContent = (on ? '✓ ' : '') + t;
  }
  else if (a === 'wnav') overviewNav(+el.dataset.d);
  else if (a === 'wmode') overviewMode(el.dataset.n);
  else if (a === 'wtoday') { overviewGo({ at: logicalDay(), dir: 1 }); }
  else if (a === 'pick') openPicker();
  else if (a === 'pickclose') closePicker();
  else if (a === 'picknav') {
    const d = +el.dataset.d;
    if (picker.mode !== 'month') { const x = new Date(picker.y, picker.m + d, 1); picker.y = x.getFullYear(); picker.m = x.getMonth(); }
    else picker.y += d;
    renderPicker();
  }
  else if (a === 'pickat') {
    const at = el.dataset.at; const cur = overviewPeriod(tabViews.week);
    closePicker();
    overviewGo({ at, dir: at < ymd(cur.start) ? -1 : at > ymd(cur.start) ? 1 : 0 });
  }
  else if (a === 'range') {
    const today = logicalDay();
    const [from, to] = el.dataset.n === 'month' ? currentMonthRange() : [ymd(addDays(parseYmd(today), -(+el.dataset.n - 1))), today];
    go({ name: 'trend', from, to, prev: trendPreset(...trendRange(tabViews.trend)) }, 'soft');
  }
  else if (a === 'ttoday') {
    const [from, to] = currentMonthRange();
    go({ name: 'trend', from, to, prev: 0 }, 'soft');
  }
  else if (a === 'tpick') {
    const [from, to] = trendRange(tabViews.trend); const b = parseYmd(to);
    openPicker({ mode: 'range', y: b.getFullYear(), m: b.getMonth(), a: from, b: to, step: 0 });
  }
  else if (a === 'pickday') {
    const d = el.dataset.at;
    if (picker.step === 0) { picker.a = d; picker.b = null; picker.step = 1; }
    else { if (d < picker.a) { picker.b = picker.a; picker.a = d; } else picker.b = d; picker.step = 0; }
    renderPicker();
  }
  else if (a === 'pickapply') {
    const { a: from, b: to } = picker;
    if (!from || !to) return;
    closePicker();
    go({ name: 'trend', from, to, prev: trendPreset(...trendRange(tabViews.trend)) }, 'soft');
  }
  else if (a === 'rrange') {
    const today = logicalDay();
    const [from, to] = el.dataset.n === 'month' ? reportMonthRange() : [ymd(addDays(parseYmd(today), -(+el.dataset.n - 1))), today];
    go({ name: 'report', from, to, prev: reportPreset(...reportRange(view)) }, 'soft');
  }
  else if (a === 'update') updateNow();
  else if (a === 'pdf') shareReportPdf();
  else if (a === 'restore') restoreFrom(document.getElementById('restoreText').value);
  else if (a === 'scan') startScan();
  else if (a === 'scanback') scanBack();
  else if (a === 'scanrun') runOcr();
  else if (a === 'scantext') {
    const t = document.getElementById('scanText').value;
    scan.rawText = t; scan.rows = parseList(t); scan.phase = 'review'; go({ name: 'scan' });
  }
  else if (a === 'scanok') { const r = scanRow(el.dataset.r); r.ok = !r.ok; scan.justOk = r.ok ? r.id : null; render(); }
  else if (a === 'scanall') { scan.rows.forEach((r) => { if (!rowProblem(r) && !rowDuplicate(r)) r.ok = true; }); render(); }
  else if (a === 'scandel') {
    const card = el.closest('.scanrow'); const id = +el.dataset.r;
    card.style.maxHeight = `${card.offsetHeight}px`; void card.offsetHeight;
    card.classList.add('collapse');
    setTimeout(() => { scan.rows = scan.rows.filter((r) => r.id !== id); render(); }, reduceMotion() ? 0 : 280);
  }
  else if (a === 'scanadd') {
    const last = scan.rows[scan.rows.length - 1];
    scan.rows.push({ id: scan.nextId++, source: '', day: last ? last.day : logicalDay(), slot: 'morgen', time: '', sys: '', dia: '', pulse: '', ok: false });
    render();
  }
  else if (a === 'scanimport') importScan();
});
document.addEventListener('input', (ev) => {
  const t = ev.target;
  if (t.id === 'entryNote' && draft) { draft.note = t.value; return; }
  if (t.dataset && t.dataset.r && scan) {
    const r = scanRow(t.dataset.r);
    if (r) { r[t.dataset.k] = t.value.trim(); r.ok = false; }
    return;
  }
  if (t.dataset && t.dataset.set) {
    const v = parseInt(t.value, 10);
    if (v >= 40 && v <= 250) { db.settings[t.dataset.set] = v; save(); }
  }
});
document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.dataset && t.dataset.r && scan) {
    const r = scanRow(t.dataset.r);
    if (r) { r[t.dataset.k] = t.value.trim(); r.ok = false; render(); }
    return;
  }
  if (t.id === 'scanFile' && t.files[0]) {
    if (scan.imgUrl) URL.revokeObjectURL(scan.imgUrl);
    scan.file = t.files[0]; scan.imgUrl = URL.createObjectURL(t.files[0]); scan.error = ''; scan.phase = 'preview';
    go({ name: 'scan' });
    return;
  }
  if (t.id === 'repFrom' || t.id === 'repTo') { updateReportDates(); return; }
  if (ev.target.id === 'restoreFile' && ev.target.files[0]) {
    ev.target.files[0].text().then(restoreFrom);
  }
});
// Wenn die App nach Stunden wieder geöffnet wird: «Heute» aktualisieren.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && TABS.includes(view.name)) refreshTabs();
});

/* ---------- Zurückwischen aus den Einstellungen (wie FitTrack «initOverlayEdgeSwipe») ----------
   Finger am linken Rand (erste 24 px) aufsetzen und nach rechts ziehen: Die Seite folgt dem
   Finger, darunter liegt schon «Heute». Über 40 % der Breite oder schneller Wisch (0.6 px/ms)
   schliesst, sonst federt die Seite zurück. Senkrechte Bewegung = normales Scrollen. */
const EDGE = { PX: 24, LOCK: 8, RATIO: 0.4, VELO: 0.6, MS: 290 };
let edge = null;
// Wohin der «Zurück»-Knopf oben links führt. Das Wischen tut genau dasselbe.
function backTarget() {
  if (TABS.includes(view.name)) return null;
  const b = $app.querySelector('.back');
  if (!b) return null;
  if (b.dataset.act === 'go') return { kind: 'go', name: b.dataset.v };
  if (b.dataset.act === 'scanback') return { kind: 'scan', name: scan.phase === 'pick' ? 'settings' : 'scan' };
  return null;
}
// Die Seite, die beim Wischen darunter schon sichtbar ist.
function underHtml(tg) {
  if (TABS.includes(tg.name)) {
    const nav = TABS.map((id, i) => { const [label, icon] = [['Heute', 'home'], ['Übersicht', 'cal'], ['Verlauf', 'chart']][i];
      return `<button type="button" tabindex="-1" ${id === tg.name ? 'aria-current="page"' : ''}>${svg(icon, 28, id === tg.name ? 2.2 : 2)}${label}</button>`; }).join('');
    return `<div class="page">${pageHtml(tg.name)}</div><nav class="nav">${nav}</nav>`;
  }
  if (tg.name === 'settings') return `<div class="page">${viewSettings()}</div>`;
  const saved = scan; scan = { ...saved, phase: 'pick' };   // Anfang des Einlesens
  try { return `<div class="page">${viewScan()}</div>`; } finally { scan = saved; }
}
function edgeUnder(tg) {
  let u = document.getElementById('under');
  if (u) return u;
  u = document.createElement('div');
  u.id = 'under'; u.className = 'under'; u.setAttribute('aria-hidden', 'true');
  u.innerHTML = underHtml(tg);
  document.body.appendChild(u);
  return u;
}
function edgeReset() {
  $app.style.transition = ''; $app.style.transform = '';
  document.body.classList.remove('edge-drag');
  const u = document.getElementById('under'); if (u) u.remove();
}
document.addEventListener('touchstart', (e) => {
  if (e.touches.length !== 1 || e.touches[0].clientX > EDGE.PX) return;
  const target = backTarget();
  if (!target || e.touches.length !== 1 || e.touches[0].clientX > EDGE.PX) return;
  const t = e.touches[0];
  edge = { x: t.clientX, y: t.clientY, t0: Date.now(), w: window.innerWidth, dir: null, target };
}, { passive: true });
document.addEventListener('touchmove', (e) => {
  if (!edge || e.touches.length !== 1) return;
  const t = e.touches[0];
  const dx = t.clientX - edge.x, dy = t.clientY - edge.y;
  if (!edge.dir) {
    if (Math.abs(dx) < EDGE.LOCK && Math.abs(dy) < EDGE.LOCK) return;
    edge.dir = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
    if (edge.dir === 'v') { edge = null; return; }   // senkrecht: normal scrollen
    edgeUnder(edge.target);
    document.body.classList.add('edge-drag');
    $app.style.transition = 'none';
  }
  if (e.cancelable) e.preventDefault();
  $app.style.transform = `translateX(${Math.max(0, dx)}px)`;
}, { passive: false });
function edgeEnd(e, cancelled) {
  if (!edge) return;
  const g = edge; edge = null;
  if (g.dir !== 'h') return;
  const dx = cancelled ? 0 : e.changedTouches[0].clientX - g.x;
  const close = !cancelled && (dx > g.w * EDGE.RATIO || dx / Math.max(1, Date.now() - g.t0) > EDGE.VELO);
  $app.style.transition = 'transform .28s cubic-bezier(.2,.7,.2,1)';
  $app.style.transform = close ? 'translateX(100%)' : 'translateX(0)';
  setTimeout(() => {
    if (close) {
      const done = g.target.kind === 'scan' ? scanBack('') : (goBack(g.target.name, ''), true);
      if (done) window.scrollTo(0, 0);
    }
    edgeReset();
  }, EDGE.MS);
}
document.addEventListener('touchend', (e) => edgeEnd(e, false), { passive: true });
document.addEventListener('touchcancel', (e) => edgeEnd(e, true), { passive: true });

/* ---------- Kein Zoomen (Doppeltipp, zwei Finger) ----------
   iOS beachtet «user-scalable=no» nicht mehr. Doppeltipp verhindert CSS «touch-action:
   manipulation», das Aufziehen mit zwei Fingern wird hier abgefangen. */
['gesturestart', 'gesturechange', 'gestureend'].forEach((t) => document.addEventListener(t, (e) => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

// Beim Drehen ändert sich die Breite der Tabs: vorne bleibt derselbe Tab.
window.addEventListener('resize', () => { const box = $tabs(); if (box && TABS.includes(view.name)) tabsJump(box, view.name); });

render('screen');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
