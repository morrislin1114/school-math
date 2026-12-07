import { checkAnswer } from "./engine.js";
import {
  BAND_LABEL,
  DIFFICULTY_LABEL,
  bandOf,
  buildSet,
  planFor,
  seedFor,
  unitForDate,
  unitsFor,
} from "./units.js";
import { recordVisit } from "./visits.js";
import { PAPERS, driveFile, paperByYear } from "./papers.js";
import { PAPER_ITEMS, TOPIC_DOMAIN, TOPIC_DOMAIN_ORDER, TOPIC_UNITS, itemCaption, itemsByUnit } from "./paper-topics.js";

const STORAGE_KEY = "school-math-v1";
const PDF_PAGE_W = 734;
const PDF_PAGE_H = 1040;
const PDF_MARGIN_MM = 8;
const PDF_SCALE = 2;
const HTML2CANVAS_SRC = "https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js";
const JSPDF_SRC = "https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js";
const params = new URLSearchParams(location.search);
const SELFTEST = params.get("selftest") === "1";
let pdfBusy = false;
let pdfUrl = "";

const state = {
  track: params.get("track") === "cap" ? "cap" : params.get("track") === "papers" ? "papers" : "drill",
  date: "",
  unitId: "",
  variant: 0,
  problems: [],
  error: "",
  paperYear: PAPERS[0].year,
  paperDoc: "exam",
  paperView: "year",
  paperUnit: "angle",
  paperFocus: "",
};
let store = loadStore();

const railEl = document.getElementById("rail");
const mastEl = document.getElementById("mast");
const problemsEl = document.getElementById("problems");
const loadNote = document.getElementById("load-note");

document.body.addEventListener("click", onClick);
problemsEl.addEventListener("input", onInput);
problemsEl.addEventListener("keydown", onKeydown);

const preview = params.get("preview");
if (preview === "blank" || preview === "key") {
  document.body.classList.add(preview === "key" ? "print-key" : "print-blank");
}

try {
  if (isPapers()) {
    applyPaperRoute();
    renderPapers();
    if (!SELFTEST) recordVisit();
  } else {
    applyInitialRoute();
    renderAll();
    if (SELFTEST) runSelftest();
    else recordVisit();
  }
} catch (error) {
  showFatal(error);
}

function storageKey() {
  return state.track === "cap" ? "school-math-cap-v1" : STORAGE_KEY;
}

function units() {
  return unitsFor(state.track);
}

function dayUnit(date = state.date) {
  return unitForDate(date, state.track);
}

function isCap() {
  return state.track === "cap";
}

function isPapers() {
  return state.track === "papers";
}

function shownLabel(problem) {
  if (isCap()) {
    const band = bandOf(problem.difficulty);
    return { key: band, text: BAND_LABEL[band] };
  }
  return { key: problem.difficulty, text: DIFFICULTY_LABEL[problem.difficulty] };
}

function loadStore() {
  const empty = { variant: {}, drafts: {}, open: {}, done: {} };
  if (SELFTEST) return empty;
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey()) || "null");
    if (!parsed || typeof parsed !== "object") return empty;
    return {
      variant: parsed.variant || {},
      drafts: parsed.drafts || {},
      open: parsed.open || {},
      done: parsed.done || {},
    };
  } catch {
    return empty;
  }
}

function saveStore() {
  if (SELFTEST) return;
  localStorage.setItem(storageKey(), JSON.stringify(store));
}

function todayIso() {
  return isoFromDate(new Date());
}

function isoFromDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return "";
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return "";
  return value;
}

function addDays(iso, amount) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + amount);
  return isoFromDate(date);
}

function formatDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("zh-TW", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date(year, month - 1, day));
}

function draftKey() {
  return `${state.date}|${state.unitId}|${state.variant}`;
}

function variantKey() {
  return `${state.date}|${state.unitId}`;
}

function currentUnit() {
  return units().find((unit) => unit.id === state.unitId) || dayUnit();
}

function applyPaperRoute() {
  const year = Number(params.get("year"));
  state.paperYear = PAPERS.some((paper) => paper.year === year) ? year : PAPERS[0].year;
  state.paperDoc = params.get("doc") === "key" ? "key" : "exam";
  state.paperView = params.get("view") === "unit" ? "unit" : "year";
  state.paperUnit = TOPIC_UNITS[params.get("unit")] ? params.get("unit") : "angle";
  state.paperFocus = params.get("focus") || "";
}

function applyInitialRoute() {
  state.date = validDate(params.get("date")) || todayIso();
  const requested = units().find((unit) => unit.id === params.get("unit"));
  state.unitId = (requested || dayUnit()).id;
  const fromUrl = Number(params.get("variant"));
  if (Number.isInteger(fromUrl) && fromUrl >= 0) state.variant = fromUrl;
  else state.variant = store.variant[variantKey()] || 0;
}

function syncUrl() {
  if (SELFTEST) return;
  const next = new URLSearchParams();
  if (isCap()) next.set("track", "cap");
  next.set("date", state.date);
  if (state.unitId !== dayUnit().id) next.set("unit", state.unitId);
  if (state.variant) next.set("variant", String(state.variant));
  const query = next.toString();
  history.replaceState(null, "", query ? `?${query}` : location.pathname);
}

function loadProblems() {
  const unit = currentUnit();
  try {
    state.problems = buildSet(unit, seedFor(state.date, unit.id, state.variant), planFor(state.track));
    state.error = "";
  } catch (error) {
    state.problems = [];
    state.error = "這組題目組不出來，請換一組。";
    console.error(error);
  }
}

function renderAll() {
  store.variant[variantKey()] = state.variant;
  saveStore();
  syncUrl();
  loadProblems();
  problemsEl.hidden = false;
  const paperPanel = document.getElementById("paper-panel");
  if (paperPanel) {
    paperPanel.hidden = true;
    paperPanel.replaceChildren();
  }
  renderRail();
  renderMast();
  renderProblems();
  markNav();
  document.title = `${isCap() ? "會考每日十題" : "每日十題"}・${currentUnit().name}`;
  document.body.dataset.track = state.track;
  document.body.dataset.unit = state.unitId;
  document.body.dataset.date = state.date;
}

function renderRail() {
  const scheduled = dayUnit();
  const mark = state.date === todayIso() ? "今日" : "當日";
  railEl.classList.remove("is-unit-index");
  railEl.replaceChildren();
  const kicker = document.createElement("p");
  kicker.className = "rail-kicker";
  kicker.textContent = isCap() ? "會考每日十題" : "每日十題";
  const switcher = document.createElement("div");
  switcher.className = "track-switch";
  switcher.append(trackButton("基本功", "drill"), trackButton("會考", "cap"), trackButton("歷屆試題", "papers"));
  const title = document.createElement("p");
  title.className = "rail-title";
  title.textContent = isCap() ? "主題" : "單元";
  railEl.append(kicker, switcher, title);
  let domain = "";
  for (const unit of units()) {
    if (isCap() && unit.domain !== domain) {
      domain = unit.domain;
      const head = document.createElement("p");
      head.className = "rail-domain";
      head.textContent = domain;
      railEl.append(head);
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = "unit-btn";
    button.dataset.action = "unit";
    button.dataset.unit = unit.id;
    if (unit.id === state.unitId) button.classList.add("is-active");
    button.setAttribute("aria-current", unit.id === state.unitId ? "true" : "false");
    const grade = document.createElement("span");
    grade.className = "grade";
    grade.textContent = unit.grade;
    const name = document.createElement("span");
    name.className = "unit-name";
    name.textContent = unit.name;
    button.append(grade, name);
    if (unit.id === scheduled.id) {
      const flag = document.createElement("span");
      flag.className = "day-mark";
      flag.textContent = mark;
      button.append(flag);
    }
    railEl.append(button);
  }
}

function renderMast() {
  const unit = currentUnit();
  const scheduled = dayUnit().id === unit.id;
  mastEl.replaceChildren();

  const kicker = document.createElement("p");
  kicker.className = "kicker";
  kicker.textContent = isCap() ? "國中會考數學" : "國中數學基本功";

  const heading = document.createElement("h1");
  heading.textContent = unit.name;

  const rule = document.createElement("hr");
  rule.className = "rule";

  const meta = document.createElement("p");
  meta.className = "meta";
  const time = document.createElement("time");
  time.dateTime = state.date;
  time.textContent = formatDate(state.date);
  const grade = document.createElement("span");
  grade.textContent = unit.grade;
  const setNo = document.createElement("span");
  setNo.textContent = `第 ${state.variant + 1} 組`;
  const dayNote = document.createElement("span");
  dayNote.textContent = scheduled
    ? (isCap() ? "這一天的主題" : "這一天的單元")
    : (isCap() ? "複習其他主題" : "複習其他單元");
  if (isCap()) {
    const domain = document.createElement("span");
    domain.textContent = unit.domain;
    meta.append(time, domain, grade, setNo, dayNote);
  } else {
    meta.append(time, grade, setNo, dayNote);
  }

  const blurb = document.createElement("p");
  blurb.className = "blurb";
  blurb.textContent = unit.blurb;

  const mix = document.createElement("p");
  mix.className = "mix";
  mix.textContent = isCap()
    ? "基本 6 題、進階 4 題。基本題是單一觀念，進階題要多判斷一步。"
    : "基礎 2 題、中等 6 題、進階 2 題。只練計算，沒有應用題。";

  const toolbar = document.createElement("div");
  toolbar.className = "toolbar no-print";
  const dates = document.createElement("div");
  dates.className = "cluster";
  dates.append(
    button("前一天", "prev", "ghost"),
    button("今天", "today", "ghost"),
    button("後一天", "next", "ghost", state.date >= todayIso()),
  );
  const actions = document.createElement("div");
  actions.className = "cluster";
  if (state.variant > 0) actions.append(button("上一組", "prev-set", "ghost"));
  actions.append(button("換一組", "reshuffle", "ghost"), button("全部核對", "check-all", "primary"));
  const prints = document.createElement("div");
  prints.className = "cluster";
  prints.append(button("下載題目及答案", "download-pdf", "ghost"));
  toolbar.append(dates, actions, prints);

  const pdfStatus = document.createElement("p");
  pdfStatus.id = "pdf-status";
  pdfStatus.className = "pdf-status no-print";
  pdfStatus.setAttribute("role", "status");

  const help = document.createElement("p");
  help.className = "help no-print";
  help.textContent = isCap()
    ? "分數寫 a/b，根號寫 sqrt(3)，次方寫 ^，科學記號寫 3.2×10^5。沒有解寫「無解」。度數直接寫數字。體積若是 kπ，只寫 k。"
    : "分數寫 a/b，根號寫 sqrt(3)，次方寫 ^，科學記號寫 3.2×10^5。沒有解寫「無解」。";

  const scoreline = document.createElement("div");
  scoreline.className = "scoreline no-print";
  const score = document.createElement("p");
  score.className = "score";
  score.id = "score";
  const streak = document.createElement("p");
  streak.className = "streak";
  streak.id = "streak";
  scoreline.append(score, streak);

  const pieces = [kicker, heading, rule, meta, blurb, mix];
  if (isCap()) pieces.push(capSource());
  pieces.push(toolbar, pdfStatus, help, scoreline);
  mastEl.append(...pieces);
}

function capSource() {
  const source = document.createElement("p");
  source.className = "source";
  source.append("依 106–115 年會考主題現編，不是試題原文。歷屆試題：");
  const sourceLink = document.createElement("a");
  sourceLink.href = "https://cap.rcpet.edu.tw/examination.html";
  sourceLink.target = "_blank";
  sourceLink.rel = "noreferrer";
  sourceLink.textContent = "心測中心";
  source.append(sourceLink);
  return source;
}

function markNav() {
  document.documentElement.dataset.track = state.track;
  const drill = document.getElementById("nav-drill");
  const cap = document.getElementById("nav-cap");
  const papers = document.getElementById("nav-papers");
  if (drill) {
    drill.classList.toggle("is-active", state.track === "drill");
    drill.setAttribute("aria-current", state.track === "drill" ? "page" : "false");
  }
  if (cap) {
    cap.classList.toggle("is-active", isCap());
    cap.setAttribute("aria-current", isCap() ? "page" : "false");
  }
  if (papers) {
    papers.classList.toggle("is-active", isPapers());
    papers.setAttribute("aria-current", isPapers() ? "page" : "false");
  }
}

function renderPapers() {
  ensurePaperFocus();
  syncPaperUrl();
  loadNote.hidden = true;
  problemsEl.hidden = true;
  problemsEl.replaceChildren();
  renderPaperRail();
  renderPaperMast();
  renderPaperFrame();
  markNav();
  document.title = state.paperView === "unit"
    ? `歷屆試題・${TOPIC_UNITS[state.paperUnit]}`
    : `歷屆試題・${state.paperYear}年數學`;
  document.body.dataset.track = "papers";
}

function ensurePaperFocus() {
  if (state.paperView !== "unit") return;
  const rows = itemsByUnit(state.paperUnit);
  const current = rows.some((row) => row.year === state.paperYear && row.label === state.paperFocus);
  if (current) return;
  state.paperYear = rows[0]?.year || state.paperYear;
  state.paperFocus = rows[0]?.label || "";
}

function syncPaperUrl() {
  if (SELFTEST) return;
  const next = new URLSearchParams();
  next.set("track", "papers");
  next.set("year", String(state.paperYear));
  if (state.paperDoc === "key") next.set("doc", "key");
  if (state.paperView === "unit") {
    next.set("view", "unit");
    next.set("unit", state.paperUnit);
    if (state.paperFocus) next.set("focus", state.paperFocus);
  }
  history.replaceState(null, "", `?${next}`);
}

function renderPaperRail() {
  railEl.classList.toggle("is-unit-index", state.paperView === "unit");
  railEl.replaceChildren();
  const kicker = document.createElement("p");
  kicker.className = "rail-kicker";
  kicker.textContent = "歷屆數學試題";
  const switcher = document.createElement("div");
  switcher.className = "track-switch";
  switcher.append(trackButton("基本功", "drill"), trackButton("會考", "cap"), trackButton("歷屆試題", "papers"));
  const views = document.createElement("div");
  views.className = "track-switch";
  views.append(viewButton("依年份", "year"), viewButton("依單元", "unit"));
  const title = document.createElement("p");
  title.className = "rail-title";
  title.textContent = state.paperView === "unit" ? "單元" : "年份";
  railEl.append(kicker, switcher, views, title);
  if (state.paperView === "unit") {
    renderUnitRail();
    return;
  }
  for (const paper of PAPERS) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "unit-btn";
    button.dataset.action = "year";
    button.dataset.year = String(paper.year);
    if (paper.year === state.paperYear) button.classList.add("is-active");
    button.setAttribute("aria-current", paper.year === state.paperYear ? "true" : "false");
    const name = document.createElement("span");
    name.className = "unit-name";
    name.textContent = `${paper.year}年`;
    button.append(name);
    railEl.append(button);
  }
}

function renderUnitRail() {
  let domain = "";
  for (const name of TOPIC_DOMAIN_ORDER) {
    const units = Object.keys(TOPIC_UNITS).filter((id) => TOPIC_DOMAIN[id] === name && itemsByUnit(id).length);
    if (!units.length) continue;
    if (name !== domain) {
      domain = name;
      const head = document.createElement("p");
      head.className = "rail-domain";
      head.textContent = domain;
      railEl.append(head);
    }
    for (const id of units) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "unit-btn";
      button.dataset.action = "paper-unit";
      button.dataset.unit = id;
      if (id === state.paperUnit) button.classList.add("is-active");
      button.setAttribute("aria-current", id === state.paperUnit ? "true" : "false");
      const count = document.createElement("span");
      count.className = "grade";
      count.textContent = String(itemsByUnit(id).length);
      const label = document.createElement("span");
      label.className = "unit-name";
      label.textContent = TOPIC_UNITS[id];
      button.append(count, label);
      railEl.append(button);
    }
  }
}

function viewButton(label, view) {
  const node = document.createElement("button");
  node.type = "button";
  node.className = "track-btn";
  node.dataset.action = "paper-view";
  node.dataset.view = view;
  node.textContent = label;
  node.setAttribute("aria-pressed", state.paperView === view ? "true" : "false");
  if (state.paperView === view) node.classList.add("is-active");
  return node;
}

function renderPaperMast() {
  if (state.paperView === "unit") {
    renderUnitMast();
    return;
  }
  const paper = paperByYear(state.paperYear);
  mastEl.replaceChildren();
  const kicker = document.createElement("p");
  kicker.className = "kicker";
  kicker.textContent = "國中教育會考";
  const heading = document.createElement("h1");
  heading.textContent = `${paper.year}年數學科`;
  const rule = document.createElement("hr");
  rule.className = "rule";
  const blurb = document.createElement("p");
  blurb.className = "blurb";
  blurb.textContent = "這是心測中心公布的數學科試題 PDF。參考答案是該年各科答案，數學在其中。本站不另存副本。";
  const source = document.createElement("p");
  source.className = "source";
  source.append("檔案來源：");
  const sourceLink = document.createElement("a");
  sourceLink.href = `https://cap.rcpet.edu.tw/exam/${paper.year}/${paper.year}exam.html`;
  sourceLink.target = "_blank";
  sourceLink.rel = "noreferrer";
  sourceLink.textContent = `心測中心 ${paper.year}年試題頁`;
  source.append(sourceLink);
  const docs = document.createElement("div");
  docs.className = "paper-switch";
  docs.append(docButton("試題", "exam"), docButton("參考答案", "key"));
  const open = document.createElement("a");
  open.className = "btn ghost";
  open.href = driveFile(paper[state.paperDoc], "view");
  open.target = "_blank";
  open.rel = "noreferrer";
  open.textContent = "另開檔案";
  docs.append(open);
  mastEl.append(kicker, heading, rule, blurb, source, docs, renderTopics(paper.year));
}

function renderUnitMast() {
  const rows = itemsByUnit(state.paperUnit);
  const paper = paperByYear(state.paperYear);
  mastEl.replaceChildren();
  const kicker = document.createElement("p");
  kicker.className = "kicker";
  kicker.textContent = "依單元看歷屆試題";
  const heading = document.createElement("h1");
  heading.textContent = TOPIC_UNITS[state.paperUnit];
  const rule = document.createElement("hr");
  rule.className = "rule";
  const blurb = document.createElement("p");
  blurb.className = "blurb";
  blurb.textContent = "同一單元的題號集中在這裡。點題號會打開該年的官方試題 PDF，題目仍在原檔裡。本站不把試題截圖另存。";
  const source = document.createElement("p");
  source.className = "source";
  source.append("檔案來源：");
  const sourceLink = document.createElement("a");
  sourceLink.href = `https://cap.rcpet.edu.tw/exam/${paper.year}/${paper.year}exam.html`;
  sourceLink.target = "_blank";
  sourceLink.rel = "noreferrer";
  sourceLink.textContent = `心測中心 ${paper.year}年試題頁`;
  source.append(sourceLink);
  const docs = document.createElement("div");
  docs.className = "paper-switch";
  docs.append(docButton("試題", "exam"), docButton("參考答案", "key"));
  const open = document.createElement("a");
  open.className = "btn ghost";
  open.href = driveFile(paper[state.paperDoc], "view");
  open.target = "_blank";
  open.rel = "noreferrer";
  open.textContent = "另開檔案";
  docs.append(open);
  const practiced = unitsFor("cap").some((item) => item.id === state.paperUnit);
  if (practiced) {
    const practice = document.createElement("a");
    practice.className = "btn ghost";
    practice.href = `./?track=cap&unit=${state.paperUnit}`;
    practice.textContent = "練這個單元";
    docs.append(practice);
  }
  const list = document.createElement("div");
  list.className = "topic-list";
  for (const row of rows) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "topic-row";
    button.dataset.action = "paper-item";
    button.dataset.year = String(row.year);
    button.dataset.label = row.label;
    const active = row.year === state.paperYear && row.label === state.paperFocus;
    if (active) button.classList.add("is-active");
    button.setAttribute("aria-pressed", active ? "true" : "false");
    button.textContent = itemCaption(row.year, row.label);
    list.append(button);
  }
  mastEl.append(kicker, heading, rule, blurb, source, docs, list);
}

function renderTopics(year) {
  const section = document.createElement("section");
  section.className = "topic-board";
  const title = document.createElement("h2");
  title.className = "topic-title";
  title.textContent = "每一題的單元";
  const note = document.createElement("p");
  note.className = "source";
  note.textContent = "依題幹用到的主要觀念分類，一題一個單元。點上方的單元，會把十年的題號集中在一起。題號旁邊的名稱，有每日練習的可以點進去。";
  const items = PAPER_ITEMS[year] || [];
  const counts = new Map();
  for (const [, unit] of items) counts.set(unit, (counts.get(unit) || 0) + 1);
  const summary = document.createElement("div");
  summary.className = "topic-summary";
  const ranked = [...counts.entries()].sort((left, right) => {
    if (right[1] !== left[1]) return right[1] - left[1];
    return TOPIC_UNITS[left[0]].localeCompare(TOPIC_UNITS[right[0]], "zh-Hant");
  });
  for (const [unit, count] of ranked) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "topic-count";
    chip.dataset.action = "paper-unit";
    chip.dataset.unit = unit;
    chip.textContent = `${TOPIC_UNITS[unit]} ${count}`;
    summary.append(chip);
  }
  const list = document.createElement("ul");
  list.className = "topic-list";
  for (const [label, unit] of items) {
    const row = document.createElement("li");
    row.className = "topic-row";
    const mark = document.createElement("span");
    mark.className = "topic-q";
    mark.textContent = label;
    row.append(mark, topicName(unit));
    list.append(row);
  }
  section.append(title, note, summary, list);
  return section;
}

function topicName(unit) {
  const name = TOPIC_UNITS[unit] || unit;
  const practiced = unitsFor("cap").some((item) => item.id === unit);
  if (!practiced) {
    const span = document.createElement("span");
    span.className = "topic-name";
    span.textContent = name;
    return span;
  }
  const link = document.createElement("a");
  link.className = "topic-name";
  link.href = `./?track=cap&unit=${unit}`;
  link.textContent = name;
  return link;
}

function renderPaperFrame() {
  const panel = document.getElementById("paper-panel");
  const paper = paperByYear(state.paperYear);
  const label = state.paperDoc === "key" ? "參考答案" : "試題";
  panel.hidden = false;
  panel.replaceChildren();
  const frame = document.createElement("iframe");
  frame.className = "paper-frame";
  frame.title = `${paper.year}年數學科${label}`;
  frame.src = driveFile(paper[state.paperDoc], "preview");
  frame.loading = "lazy";
  panel.append(frame);
}

function docButton(label, doc) {
  const node = document.createElement("button");
  node.type = "button";
  node.className = "track-btn";
  node.dataset.action = "paper-doc";
  node.dataset.doc = doc;
  node.textContent = label;
  node.setAttribute("aria-pressed", state.paperDoc === doc ? "true" : "false");
  if (state.paperDoc === doc) node.classList.add("is-active");
  return node;
}

function trackButton(label, track) {
  const node = document.createElement("button");
  node.type = "button";
  node.className = "track-btn";
  node.dataset.action = "track";
  node.dataset.track = track;
  node.textContent = label;
  node.setAttribute("aria-pressed", state.track === track ? "true" : "false");
  if (state.track === track) node.classList.add("is-active");
  return node;
}

function button(label, action, kind, disabled = false) {
  const node = document.createElement("button");
  node.type = "button";
  node.className = `btn ${kind}`;
  node.dataset.action = action;
  node.textContent = label;
  node.disabled = disabled;
  if (disabled) node.title = "先做今天的";
  return node;
}

function renderProblems() {
  problemsEl.replaceChildren();
  loadNote.hidden = true;
  if (state.error) {
    const note = document.createElement("p");
    note.className = "error-note";
    note.textContent = state.error;
    problemsEl.append(note);
    paintProgress();
    return;
  }
  const drafts = store.drafts[draftKey()] || [];
  const open = store.open[draftKey()] || [];
  const unit = currentUnit();
  let previous = "";
  state.problems.forEach((problem, index) => {
    const card = document.createElement("li");
    card.className = "card";
    card.dataset.index = String(index);
    const shown = shownLabel(problem);
    if (shown.key !== previous) card.classList.add("group-start");
    previous = shown.key;

    const top = document.createElement("div");
    top.className = "card-top";
    const num = document.createElement("span");
    num.className = "num";
    num.textContent = String(index + 1);
    const diff = document.createElement("span");
    diff.className = `diff diff-${shown.key}`;
    diff.textContent = shown.text;
    const prompt = document.createElement("span");
    prompt.className = "prompt";
    prompt.textContent = problem.prompt;
    top.append(num, diff, prompt);

    const stem = document.createElement("div");
    stem.className = "stem";
    typeset(stem, problem.stem, true);

    const row = document.createElement("div");
    row.className = "answer-row";
    const label = document.createElement("label");
    const sr = document.createElement("span");
    sr.className = "sr";
    sr.textContent = `第 ${index + 1} 題答案`;
    const ans = document.createElement("span");
    ans.className = "ans-label";
    ans.setAttribute("aria-hidden", "true");
    ans.textContent = "答";
    const input = document.createElement("input");
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.autocapitalize = "off";
    input.placeholder = unit.hint;
    input.setAttribute("aria-label", `第 ${index + 1} 題答案`);
    input.value = drafts[index] || "";
    label.append(sr, ans, input);
    const check = document.createElement("button");
    check.type = "button";
    check.className = "btn";
    check.dataset.action = "check";
    check.textContent = "核對";
    row.append(label, check);

    const write = document.createElement("div");
    write.className = "write-line";
    write.textContent = "答：";

    const feedback = document.createElement("p");
    feedback.className = "feedback";
    feedback.setAttribute("role", "status");

    const reveal = document.createElement("button");
    reveal.type = "button";
    reveal.className = "reveal no-print";
    reveal.dataset.action = "reveal";
    reveal.textContent = open[index] ? "收起詳解" : "看詳解";

    const solution = document.createElement("div");
    solution.className = "solution";
    if (open[index]) card.classList.add("is-open");
    const solutionLabel = document.createElement("p");
    solutionLabel.className = "solution-label";
    solutionLabel.textContent = "解答";
    const answer = document.createElement("div");
    answer.className = "answer-tex";
    typeset(answer, problem.answer.latex, true);
    const steps = document.createElement("div");
    steps.className = "steps";
    for (const step of problem.steps) {
      if (step.t) {
        const text = document.createElement("p");
        text.className = "step-text";
        text.textContent = step.t;
        steps.append(text);
      } else if (step.m) {
        const math = document.createElement("div");
        math.className = "step-math";
        typeset(math, step.m, true);
        steps.append(math);
      }
    }
    solution.append(solutionLabel, answer, steps);
    card.append(top, stem, row, write, feedback, reveal, solution);
    if (problem.lead) card.insertBefore(leadLine(problem), stem);
    problemsEl.append(card);
    if (input.value.trim()) applyCheck(card, problem, input.value, false);
  });
  paintProgress();
}

function typeset(node, latex, display) {
  node.replaceChildren();
  if (!latex) return;
  if (!window.katex) {
    node.textContent = latex;
    return;
  }
  try {
    node.innerHTML = window.katex.renderToString(latex, {
      displayMode: display,
      throwOnError: false,
      strict: "ignore",
    });
  } catch {
    node.textContent = latex;
  }
}

function onClick(event) {
  const trigger = event.target.closest("[data-action]");
  if (!trigger) return;
  const action = trigger.dataset.action;
  if (action === "track") selectTrack(trigger.dataset.track);
  else if (action === "year") selectYear(Number(trigger.dataset.year));
  else if (action === "paper-doc") selectPaperDoc(trigger.dataset.doc);
  else if (action === "paper-view") selectPaperView(trigger.dataset.view);
  else if (action === "paper-unit") selectPaperUnit(trigger.dataset.unit);
  else if (action === "paper-item") selectPaperItem(Number(trigger.dataset.year), trigger.dataset.label);
  else if (action === "unit") selectUnit(trigger.dataset.unit);
  else if (action === "prev") shiftDate(-1);
  else if (action === "next") shiftDate(1);
  else if (action === "today") goToday();
  else if (action === "reshuffle") shiftVariant(1);
  else if (action === "prev-set") shiftVariant(-1);
  else if (action === "check-all") checkAll();
  else if (action === "check") checkCard(trigger.closest(".card"));
  else if (action === "reveal") toggleReveal(trigger.closest(".card"));
  else if (action === "download-pdf") downloadWorksheet(trigger);
}

function onInput(event) {
  if (event.target.tagName !== "INPUT") return;
  const card = event.target.closest(".card");
  if (!card) return;
  card.dataset.status = "";
  card.querySelector(".feedback").textContent = "";
  saveDrafts();
  paintProgress();
}

function onKeydown(event) {
  if (event.key !== "Enter" || event.target.tagName !== "INPUT") return;
  event.preventDefault();
  const card = event.target.closest(".card");
  checkCard(card);
  const next = document.querySelector(`.card[data-index="${Number(card.dataset.index) + 1}"] input`);
  if (next) next.focus();
}

function selectTrack(track) {
  if (track !== "drill" && track !== "cap" && track !== "papers") return;
  if (track === state.track) return;
  if (state.track !== "papers") saveStore();
  const keepId = state.unitId;
  state.track = track;
  if (track === "papers") {
    renderPapers();
    return;
  }
  store = loadStore();
  const keep = units().find((unit) => unit.id === keepId);
  state.unitId = (keep || dayUnit()).id;
  state.variant = store.variant[variantKey()] || 0;
  renderAll();
}

function selectYear(year) {
  if (!PAPERS.some((paper) => paper.year === year)) return;
  state.paperYear = year;
  renderPapers();
}

function selectPaperDoc(doc) {
  if (doc !== "exam" && doc !== "key") return;
  state.paperDoc = doc;
  renderPapers();
}

function selectPaperView(view) {
  if (view !== "year" && view !== "unit") return;
  state.paperView = view;
  renderPapers();
}

function selectPaperUnit(unit) {
  if (!TOPIC_UNITS[unit]) return;
  state.paperView = "unit";
  state.paperUnit = unit;
  const rows = itemsByUnit(unit);
  state.paperYear = rows[0]?.year || state.paperYear;
  state.paperFocus = rows[0]?.label || "";
  renderPapers();
}

function selectPaperItem(year, label) {
  if (!PAPERS.some((paper) => paper.year === year)) return;
  state.paperView = "unit";
  state.paperYear = year;
  state.paperFocus = label;
  renderPapers();
  document.getElementById("paper-panel")?.scrollIntoView({ block: "start" });
}

function selectUnit(unitId) {
  if (!units().some((unit) => unit.id === unitId)) return;
  state.unitId = unitId;
  state.variant = store.variant[variantKey()] || 0;
  renderAll();
}

function shiftDate(amount) {
  const next = addDays(state.date, amount);
  if (amount > 0 && next > todayIso()) return;
  state.date = next;
  state.unitId = dayUnit().id;
  state.variant = store.variant[variantKey()] || 0;
  renderAll();
}

function goToday() {
  state.date = todayIso();
  state.unitId = dayUnit().id;
  state.variant = store.variant[variantKey()] || 0;
  renderAll();
}

function shiftVariant(amount) {
  state.variant = Math.max(0, state.variant + amount);
  renderAll();
}

function checkCard(card) {
  if (!card) return null;
  const index = Number(card.dataset.index);
  const problem = state.problems[index];
  const value = card.querySelector("input").value;
  return applyCheck(card, problem, value, true);
}

function applyCheck(card, problem, value, persist) {
  const result = checkAnswer(problem.answer, value);
  card.dataset.status = result.ok ? "ok" : "bad";
  card.querySelector(".feedback").textContent = result.ok ? "答對了。" : result.feedback;
  if (persist) {
    saveDrafts();
    paintProgress();
  }
  return result;
}

function checkAll() {
  let firstBad = null;
  for (const card of problemsEl.querySelectorAll(".card")) {
    const result = checkCard(card);
    if (result && !result.ok && !firstBad) firstBad = card;
  }
  if (firstBad) firstBad.scrollIntoView({ block: "center" });
}

function toggleReveal(card) {
  if (!card) return;
  const open = card.classList.toggle("is-open");
  card.querySelector(".reveal").textContent = open ? "收起詳解" : "看詳解";
  saveOpen();
}

function saveDrafts() {
  const values = [...problemsEl.querySelectorAll(".card input")].map((input) => input.value);
  store.drafts[draftKey()] = values;
  saveStore();
}

function saveOpen() {
  store.open[draftKey()] = [...problemsEl.querySelectorAll(".card")].map((card) => card.classList.contains("is-open"));
  saveStore();
}

function paintProgress() {
  const score = document.getElementById("score");
  const streak = document.getElementById("streak");
  if (!score || !streak) return;
  const cards = [...problemsEl.querySelectorAll(".card")];
  const correct = cards.filter((card) => card.dataset.status === "ok").length;
  const scheduled = dayUnit().id === state.unitId;
  if (scheduled && cards.length === 10 && correct === 10) store.done[state.date] = true;
  saveStore();
  if (!cards.length) score.textContent = "";
  else if (correct === 10 && scheduled) {
    score.textContent = state.date === todayIso()
      ? "十題都對了。今天的單元完成。"
      : "十題都對了。這一天的單元完成。";
  } else if (correct === 10) score.textContent = "這組十題都對了。";
  else score.textContent = `答對 ${correct}／10`;
  streak.textContent = streakText();
}

function streakText() {
  const today = todayIso();
  const info = streakEnding(today);
  if (info.todayDone && info.days > 0) return `今日已完成 · 連續 ${info.days} 天`;
  if (info.days > 0) return `連續 ${info.days} 天 · 今天還沒完成`;
  return "完成今天的十題，連續天數就從這裡開始。";
}

function streakEnding(today) {
  const todayDone = !!store.done[today];
  let cursor = todayDone ? today : addDays(today, -1);
  let days = 0;
  while (store.done[cursor]) {
    days += 1;
    cursor = addDays(cursor, -1);
    if (days > 4000) break;
  }
  return { todayDone, days };
}

function setPdfStatus(text, isError = false) {
  const node = document.getElementById("pdf-status");
  if (!node) return;
  node.classList.toggle("is-error", isError);
  node.replaceChildren(document.createTextNode(text));
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-src="${src}"]`);
    if (existing?.dataset.loaded === "1") {
      resolve();
      return;
    }
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("PDF 工具載入失敗")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.dataset.src = src;
    script.onload = () => {
      script.dataset.loaded = "1";
      resolve();
    };
    script.onerror = () => {
      script.remove();
      reject(new Error("PDF 工具載入失敗"));
    };
    document.head.append(script);
  });
}

async function ensurePdfLibs() {
  await loadScript(HTML2CANVAS_SRC);
  await loadScript(JSPDF_SRC);
  if (typeof window.html2canvas !== "function" || !window.jspdf?.jsPDF) {
    throw new Error("PDF 工具載入失敗");
  }
}

function pdfBanner(kind) {
  const unit = currentUnit();
  const banner = document.createElement("header");
  banner.className = "pdf-banner";
  const title = document.createElement("h1");
  title.textContent = kind === "answers" ? "解答" : unit.name;
  const meta = document.createElement("p");
  meta.className = "pdf-meta";
  const when = isCap()
    ? `${formatDate(state.date)}　${unit.domain}　${unit.grade}　第 ${state.variant + 1} 組`
    : `${formatDate(state.date)}　${unit.grade}　第 ${state.variant + 1} 組`;
  meta.textContent = kind === "answers" ? `${unit.name}　${when}` : `${when}　題目`;
  banner.append(title, meta);
  return banner;
}

function pdfFooter(text) {
  const foot = document.createElement("p");
  foot.className = "pdf-foot";
  foot.textContent = text;
  return foot;
}

function itemLabel(problem, index) {
  return `${index + 1}　${shownLabel(problem).text}　${problem.prompt}`;
}

function leadLine(problem) {
  const lead = document.createElement("p");
  lead.className = "lead";
  lead.textContent = problem.lead;
  return lead;
}

function questionItem(problem, index) {
  const item = document.createElement("section");
  item.className = "pdf-q";
  const main = document.createElement("div");
  main.className = "pdf-q-main";
  const top = document.createElement("p");
  top.className = "pdf-q-top";
  top.textContent = itemLabel(problem, index);
  const stem = document.createElement("div");
  stem.className = "stem";
  typeset(stem, problem.stem, true);
  main.append(top, stem);
  if (problem.lead) main.insertBefore(leadLine(problem), stem);
  const write = document.createElement("div");
  write.className = "write-line";
  write.textContent = "答：";
  item.append(main, write);
  return item;
}

function answerItem(problem, index) {
  const item = document.createElement("section");
  item.className = "pdf-a";
  const top = document.createElement("p");
  top.className = "pdf-q-top";
  top.textContent = itemLabel(problem, index);
  const stem = document.createElement("div");
  stem.className = "stem";
  typeset(stem, problem.stem, false);
  const label = document.createElement("p");
  label.className = "pdf-answer-label";
  label.textContent = "答案";
  const answer = document.createElement("div");
  answer.className = "pdf-answer";
  typeset(answer, problem.answer.latex, true);
  const steps = document.createElement("div");
  steps.className = "pdf-steps";
  for (const step of problem.steps) {
    if (step.t) {
      const text = document.createElement("p");
      text.className = "pdf-step-text";
      text.textContent = step.t;
      steps.append(text);
    } else if (step.m) {
      const math = document.createElement("div");
      math.className = "pdf-step-math";
      typeset(math, step.m, true);
      steps.append(math);
    }
  }
  const nodes = [top];
  if (problem.lead) nodes.push(leadLine(problem));
  nodes.push(stem, label, answer, steps);
  item.append(...nodes);
  return item;
}

function blockHeight(node, gauge) {
  gauge.append(node);
  const height = node.offsetHeight;
  node.remove();
  return height;
}

function packPdfPages(heights, headerHeight, runHeight, footerHeight) {
  const pages = [];
  let current = [];
  let used = headerHeight + footerHeight;
  for (let index = 0; index < heights.length; index += 1) {
    const height = heights[index];
    if (current.length && used + height > PDF_PAGE_H) {
      pages.push(current);
      current = [];
      used = runHeight + footerHeight;
    }
    current.push(index);
    used += height;
  }
  if (current.length) pages.push(current);
  return pages;
}

function buildQuestionSheet() {
  const page = document.createElement("div");
  page.className = "pdf-page pdf-questions";
  page.append(pdfBanner("questions"));
  state.problems.forEach((problem, index) => page.append(questionItem(problem, index)));
  page.append(pdfFooter("題目　共 10 題　解答從下一頁開始"));
  return page;
}

function buildAnswerPages(root) {
  const gauge = document.createElement("div");
  gauge.className = "pdf-page pdf-answers";
  root.append(gauge);
  const banner = pdfBanner("answers");
  const running = document.createElement("p");
  running.className = "pdf-run";
  running.textContent = `${currentUnit().name}　解答　續`;
  const footer = pdfFooter("解答");
  const cards = state.problems.map((problem, index) => answerItem(problem, index));
  const bannerHeight = blockHeight(banner, gauge);
  const runHeight = blockHeight(running, gauge);
  const footerHeight = blockHeight(footer, gauge);
  const heights = cards.map((card) => blockHeight(card, gauge));
  gauge.remove();
  const groups = packPdfPages(heights, bannerHeight, runHeight, footerHeight);
  return groups.map((indexes, pageIndex) => {
    const page = document.createElement("div");
    page.className = "pdf-page pdf-answers";
    page.append(pageIndex === 0 ? banner : running.cloneNode(true));
    for (const index of indexes) page.append(cards[index]);
    page.append(pdfFooter(`解答　${pageIndex + 1}／${groups.length}`));
    return page;
  });
}

function pdfFileName() {
  return `每日十題-${currentUnit().name}-${state.date}-第${state.variant + 1}組.pdf`;
}

function offerPdf(blob, name) {
  if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  pdfUrl = URL.createObjectURL(blob);
  const node = document.getElementById("pdf-status");
  if (node) {
    node.classList.remove("is-error");
    const link = document.createElement("a");
    link.href = pdfUrl;
    link.download = name;
    link.textContent = name;
    node.replaceChildren(document.createTextNode("PDF 已下載："), link, document.createTextNode("。第一頁是題目，後面是解答。"));
  }
  const a = document.createElement("a");
  a.href = pdfUrl;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
}

async function addPdfPage(pdf, page, isFirst) {
  const canvas = await window.html2canvas(page, {
    backgroundColor: "#ffffff",
    scale: PDF_SCALE,
    useCORS: true,
    logging: false,
    width: page.offsetWidth,
    height: page.offsetHeight,
  });
  if (!isFirst) pdf.addPage();
  const mmPerPx = 25.4 / 96;
  const maxHeight = 297 - PDF_MARGIN_MM * 2;
  let widthMm = PDF_PAGE_W * mmPerPx;
  let heightMm = (canvas.height / PDF_SCALE) * mmPerPx;
  if (heightMm > maxHeight) {
    widthMm *= maxHeight / heightMm;
    heightMm = maxHeight;
  }
  pdf.addImage(
    canvas.toDataURL("image/jpeg", 0.95),
    "JPEG",
    (210 - widthMm) / 2,
    PDF_MARGIN_MM,
    widthMm,
    heightMm,
  );
}

async function renderWorksheetPdf() {
  await document.fonts.ready;
  const root = document.createElement("div");
  root.className = "pdf-root";
  root.setAttribute("aria-hidden", "true");
  document.body.append(root);
  try {
    const question = buildQuestionSheet();
    root.append(question);
    const answers = buildAnswerPages(root);
    for (const page of answers) root.append(page);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
    await addPdfPage(pdf, question, true);
    for (const page of answers) await addPdfPage(pdf, page, false);
    return pdf.output("blob");
  } finally {
    root.remove();
  }
}

function downloadWorksheet(trigger) {
  if (pdfBusy) return;
  if (!state.problems.length) {
    setPdfStatus("這組題目組不出來，沒有卷子可存。", true);
    return;
  }
  pdfBusy = true;
  trigger.disabled = true;
  const previous = trigger.textContent;
  trigger.textContent = "正在做 PDF…";
  setPdfStatus("正在做題目和解答 PDF…");
  ensurePdfLibs()
    .then(() => renderWorksheetPdf())
    .then((blob) => {
      offerPdf(blob, pdfFileName());
    })
    .catch((error) => {
      console.error(error);
      const failedLibs = error && error.message === "PDF 工具載入失敗";
      setPdfStatus(failedLibs ? "PDF 工具載入失敗，請再試一次。" : "PDF 沒有做成，請再試一次。", true);
    })
    .finally(() => {
      pdfBusy = false;
      if (trigger.isConnected) {
        trigger.disabled = false;
        trigger.textContent = previous;
      }
    });
}

function showFatal(error) {
  loadNote.hidden = true;
  problemsEl.replaceChildren();
  const note = document.createElement("p");
  note.className = "error-note";
  note.textContent = "練習頁載入失敗。";
  problemsEl.append(note);
  console.error(error);
  if (!SELFTEST) return;
  const box = document.getElementById("selftest");
  box.hidden = false;
  box.dataset.status = "fail";
  box.textContent = `SELFTEST fail\n${error && error.stack ? error.stack : error}`;
}

function runSelftest() {
  const box = document.getElementById("selftest");
  const openedOn = state.date;
  const openedUnit = state.unitId;
  try {
    assert(openedUnit === unitForDate(openedOn).id, "opened unit is not the day's unit");
    assert(unitForDate("2026-11-12").id === "intfrac", "2026-11-12 should be 整數與分數");
    assert(problemsEl.querySelectorAll(".card").length === 10, "card count");
    const labels = [...problemsEl.querySelectorAll(".diff")].map((node) => node.textContent).join(",");
    assert(labels === "基礎,基礎,中等,中等,中等,中等,中等,中等,進階,進階", `difficulty ${labels}`);
    assert(document.querySelector("h1").textContent === currentUnit().name, "heading");
    assert(problemsEl.querySelectorAll(".stem .katex").length === 10, "katex stems");
    document.querySelector(".reveal").click();
    assert(document.querySelector(".card").classList.contains("is-open"), "reveal");
    assert(document.querySelector(".answer-tex .katex"), "answer latex");

    const cards = [...problemsEl.querySelectorAll(".card")];
    cards.forEach((card, index) => {
      card.querySelector("input").value = state.problems[index].answer.plain;
      card.querySelector("[data-action='check']").click();
      assert(card.dataset.status === "ok", `correct ${index} ${state.problems[index].answer.plain}`);
    });
    assert(document.getElementById("score").textContent.includes("十題都對了"), "score");
    assert(store.done[openedOn] === true, "day marked done");

    const first = cards[0];
    first.querySelector("input").value = "999999";
    first.querySelector("[data-action='check']").click();
    assert(first.dataset.status === "bad", "wrong status");
    assert(first.querySelector(".feedback").textContent.length > 0, "wrong feedback");
    first.querySelector("input").value = state.problems[0].answer.plain;
    first.querySelector("[data-action='check']").click();
    assert(first.dataset.status === "ok", "restored");

    document.body.classList.add("print-blank");
    assert(getComputedStyle(document.querySelector(".write-line")).display !== "none", "print blank");
    document.body.classList.remove("print-blank");
    document.body.classList.add("print-key");
    const closed = cards.find((card) => !card.classList.contains("is-open"));
    assert(closed && getComputedStyle(closed.querySelector(".solution")).display !== "none", "print key");
    document.body.classList.remove("print-key");

    const pdfButton = document.querySelector("[data-action='download-pdf']");
    assert(pdfButton?.textContent === "下載題目及答案", "pdf button");
    assert(!document.querySelector("[data-action='print-blank']"), "no print blank button");
    assert(!document.querySelector("[data-action='print-key']"), "no print key button");
    assert(!document.querySelector("[data-action='ibon-pdf']"), "no ibon button");
    assert(!document.querySelector(".ibon-note"), "no ibon note");

    const before = state.problems.map((problem) => problem.stem).join("\n");
    const variantBefore = state.variant;
    document.querySelector("[data-action='reshuffle']").click();
    assert(state.variant === variantBefore + 1, "variant");
    assert(state.problems.map((problem) => problem.stem).join("\n") !== before, "reshuffle stems");
    assert(problemsEl.querySelectorAll(".card").length === 10, "reshuffle count");

    document.querySelector("[data-unit='quad']").click();
    assert(state.unitId === "quad", "unit switch");
    assert(document.querySelector("h1").textContent === "一元二次方程式", "quad heading");
    assert(problemsEl.querySelectorAll(".card").length === 10, "quad count");
    assert(problemsEl.querySelectorAll(".stem .katex").length === 10, "quad katex");

    document.querySelector("[data-track='cap']").click();
    assert(state.track === "cap", "cap track");
    assert(document.getElementById("nav-cap").textContent === "會考", "nav cap");
    assert(document.getElementById("nav-cap").classList.contains("is-active"), "nav cap active");
    assert(document.querySelector(".kicker").textContent === "國中會考數學", "cap heading");
    assert(problemsEl.querySelectorAll(".card").length === 10, "cap cards");
    const capLabels = [...problemsEl.querySelectorAll(".diff")].map((node) => node.textContent).join(",");
    assert(capLabels === "基本,基本,基本,基本,基本,基本,進階,進階,進階,進階", `cap ${capLabels}`);
    assert(document.querySelectorAll(".rail-domain").length === 4, "cap domains");
    document.querySelector("[data-track='drill']").click();
    assert(state.track === "drill", "back to drill");
    assert(document.getElementById("nav-drill").classList.contains("is-active"), "nav drill active");
    assert(document.querySelector(".diff").textContent === "基礎", "drill label restored");

    document.querySelector("[data-track='papers']").click();
    assert(state.track === "papers", "papers track");
    assert(document.getElementById("nav-papers").textContent === "歷屆試題", "nav papers");
    assert(document.getElementById("nav-papers").classList.contains("is-active"), "nav papers active");
    assert(document.querySelectorAll("[data-action='year']").length === 10, "paper years");
    assert(document.querySelector(".paper-frame").getAttribute("src").includes("/preview"), "paper frame");
    assert(document.querySelector(".topic-row").textContent.includes("二元一次聯立方程式"), "115 q1 unit");
    document.querySelector("[data-year='106']").click();
    assert(document.querySelector("h1").textContent === "106年數學科", "106 heading");
    assert(document.querySelector(".topic-row").textContent.includes("整數與分數的四則運算"), "106 q1 unit");
    document.querySelector("[data-view='unit']").click();
    assert(document.querySelector("h1").textContent === "三角形與多邊形的角", "unit heading");
    document.querySelector("[data-action='paper-unit'][data-unit='circle']").click();
    assert(document.querySelectorAll("[data-action='paper-item']").length === 20, "circle items");
    assert(document.querySelector("[data-action='paper-item']").textContent.includes("115年"), "circle year");
    document.querySelector("[data-doc='key']").click();
    assert(document.querySelector(".paper-frame").title.includes("參考答案"), "answer frame");
    document.querySelector("[data-track='drill']").click();
    assert(state.track === "drill", "back from papers");
    assert(document.querySelector(".diff").textContent === "基礎", "drill after papers");

    document.querySelector("[data-action='today']").click();
    assert(state.date === todayIso(), "today");
    assert(document.querySelector("[data-action='next']").disabled, "next disabled");
    const todayDate = state.date;
    document.querySelector("[data-action='prev']").click();
    assert(state.date === addDays(todayDate, -1), "prev day");
    assert(state.unitId === unitForDate(state.date).id, "prev unit follows the day");

    box.hidden = false;
    box.dataset.status = "pass";
    box.textContent = [
      "SELFTEST pass",
      `date=${openedOn}`,
      `unit=${openedUnit}`,
      "cards=10",
      "mix=2/6/2",
      "correct=10",
      "wrongRejected=1",
      "katex=10",
      "print=blank,key",
      "pdf=1",
      "reshuffle=1",
      "unitSwitch=quad",
      "dateNav=1",
    ].join("\n");
  } catch (error) {
    box.hidden = false;
    box.dataset.status = "fail";
    box.textContent = `SELFTEST fail\n${error && error.stack ? error.stack : error}`;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
