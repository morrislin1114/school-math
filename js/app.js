import { checkAnswer } from "./engine.js?v=20261227r";
import {
  BAND_LABEL,
  DIFFICULTY_LABEL,
  bandOf,
  buildSet,
  planFor,
  seedFor,
  unitForDate,
  unitsFor,
} from "./units.js?v=20261227r";
import { CAP_BANK, capDraftKey, capPool, capRailUnits, capSeed, capUnitForDate, capVariantKey, sampleCapSet, toProblem } from "./cap-bank.js?v=20261227r";
import { createNatureBankLoader, createRequestGate } from "./cap-nature-load.js?v=20261227r";
import { createSocialBankLoader } from "./cap-social-load.js?v=20261227r";
import { createEnglishBankLoader } from "./cap-english-load.js?v=20261227r";
import { createChineseBankLoader } from "./cap-chinese-load.js?v=20261227r";
import { CAP_CHINESE_SOURCE_NOTE, CAP_ENGLISH_SOURCE_NOTE, CAP_NATURE_SOURCE_NOTE, CAP_RIGHTS_SCOPE_NOTE, CAP_SOCIAL_SOURCE_NOTE, CAP_SOURCE_NOTE, CAP_TAKEDOWN_NOTE, CAP_TAKEDOWN_URL, CAP_THIRD_PARTY_NOTE } from "./cap-format.js?v=20261227r";
import { recordVisit } from "./visits.js?v=20261227r";
import { PAPERS, SUBJECTS, driveFile, paperByYear, paperFile, subjectById } from "./papers.js?v=20261227r";
import { PAPER_ITEMS, TOPIC_DOMAIN, TOPIC_DOMAIN_ORDER, TOPIC_UNITS, examFocus, itemCaption, itemsByUnit } from "./paper-topics.js?v=20261227r";
import { NATURE_DOMAIN, NATURE_DOMAIN_ORDER, NATURE_ITEMS, NATURE_UNITS, natureExamFocus, natureItemsByUnit } from "./nature-topics.js?v=20261227r";
import { CHINESE_DOMAIN, CHINESE_DOMAIN_ORDER, CHINESE_ITEMS, CHINESE_UNITS, chineseExamFocus, chineseItemsByUnit } from "./chinese-topics.js?v=20261227r";
import { ENGLISH_DOMAIN, ENGLISH_DOMAIN_ORDER, ENGLISH_ITEMS, ENGLISH_UNITS, englishExamFocus, englishItemsByUnit } from "./english-topics.js?v=20261227r";
import { SOCIAL_DOMAIN, SOCIAL_DOMAIN_ORDER, SOCIAL_ITEMS, SOCIAL_UNITS, socialExamFocus, socialItemsByUnit } from "./social-topics.js?v=20261227r";
import {
  Q1_BACKUP_MAX_BYTES,
  Q1_MASTERY_DISCLAIMER,
  Q1_MIXED_SUBJECTS,
  Q1_STORAGE_KEY,
  Q1_SUBJECT_LABELS,
  Q1_TITLE_LABELS,
  backupFileName,
  clearQ1Store,
  coolingRevengeItems,
  currentPresetTitle,
  dueRevengeItems,
  exportQ1Backup,
  formatCooldownRemaining,
  answeredChoiceCount,
  gradeGameChoice,
  isDailyBatchGraded,
  landingStatus,
  loadQ1Store,
  masteryRows,
  mutateStoredQ1,
  normalizeGameTab,
  parseQ1BackupText,
  pickDaily5,
  pickRevengeItems,
  recordPracticeResult,
  revengeCounts,
  saveDailyProgress,
  saveQ1Store,
  settleDailyBatch,
  settleRevengeBatch,
  subjectUsesKatex,
  syncQ1StreakState,
  todayDaily,
} from "./q1-progress.js?v=20261227r";
import {
  SHARE_CARD_FALLBACK,
  buildShareCardModel,
  renderShareCardCanvas,
  shareCardFileName,
} from "./q1-share-card.js?v=20261227r";
import HistoryScripts from "./history-scripts.js?v=20261227r";
import HistoryAnim from "./history-anim.js?v=20261227r";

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

const FOCUS_SUBJECTS = ["math", "chinese", "english", "social", "nature"];
const DRILL_GRADES = ["國一上", "國一下", "國二上", "國二下", "國三上"];

function papersTrackParam(track = params.get("track")) {
  return track === "papers" || track === "focus";
}

const state = {
  track: params.get("track") === "cap" ? "cap" : params.get("track") === "game" ? "game" : papersTrackParam() ? "papers" : "drill",
  date: todayIso(),
  unitId: "",
  variant: 0,
  problems: [],
  error: "",
  paperYear: PAPERS[0].year,
  paperSubject: "math",
  paperDoc: "exam",
  paperView: "year",
  paperUnit: "angle",
  paperFocus: "",
  capYear: 0,
  capSubject: params.get("track") === "cap" && (params.get("subject") === "nature" || params.get("subject") === "social" || params.get("subject") === "english" || params.get("subject") === "chinese")
    ? params.get("subject")
    : "math",
  q1Active: false,
  q1RevengeActive: false,
  q1Graded: false,
  q1RevengeGraded: false,
  q1Mode: "mixed",
  q1Subject: "math",
  q1Variant: 0,
  gameTab: normalizeGameTab(params.get("tab")),
  revengeAnswers: [],
  revengeChecked: [],
  revengeMastered: [],
};
let natureApi = null;
let socialApi = null;
let englishApi = null;
let chineseApi = null;
let natureBootFailed = false;
let socialBootFailed = false;
let englishBootFailed = false;
let chineseBootFailed = false;
const capSubjectGate = createRequestGate();
const natureBankLoader = createNatureBankLoader(() => import("./cap-nature-bank.js?v=20261227r"));
const socialBankLoader = createSocialBankLoader(() => import("./cap-social-bank.js?v=20261227r"));
const englishBankLoader = createEnglishBankLoader(() => import("./cap-english-bank.js?v=20261227r"));
const chineseBankLoader = createChineseBankLoader(() => import("./cap-chinese-bank.js?v=20261227r"));
let q1Notices = [];
let q1Busy = false;
let q1Restoring = false;
let q1StorageNotice = "";
let q1StoreDirty = false;
let q1ClearArmed = false;
let q1DataOpen = false;
let q1RevengeReturnDrill = false;
let q1BackupNotice = "";
let q1ShareOpen = false;
let q1ShareTrigger = null;
let q1ShareDateLabel = "";
let plainRenderSubject = "";
const q1Gate = createRequestGate();
let store = loadStore();
let q1Store = loadQ1Store(SELFTEST ? null : browserStorage(), { selftest: SELFTEST });

const filterEl = document.getElementById("filter-bar");
const mastEl = document.getElementById("mast");
const problemsEl = document.getElementById("problems");
const loadNote = document.getElementById("load-note");
const q1El = document.getElementById("q1-daily");
const SITE_BRAND = "會考練功房";
const SITE_TAGLINE = "國中數學基本功與五科歷屆會考題庫";

function siteBrandHeading() {
  const heading = document.createElement("h1");
  heading.textContent = SITE_BRAND;
  return heading;
}

function siteBrandTagline() {
  const tagline = document.createElement("p");
  tagline.className = "brand-tagline";
  tagline.textContent = SITE_TAGLINE;
  return tagline;
}

function pageHeading(text) {
  const heading = document.createElement("h2");
  heading.className = "page-heading";
  heading.textContent = text;
  return heading;
}

function setSiteTitle(detail) {
  document.title = detail ? `${SITE_BRAND}・${detail}` : SITE_BRAND;
}

document.body.addEventListener("click", onClick);
document.body.addEventListener("change", onChange);
syncNavHeight();
window.addEventListener("resize", syncNavHeight);
problemsEl.addEventListener("input", onInput);
problemsEl.addEventListener("keydown", onKeydown);
window.addEventListener("storage", onQ1Storage);
window.addEventListener("keydown", onShareKeydown);

const preview = params.get("preview");
if (preview === "blank" || preview === "key") {
  document.body.classList.add(preview === "key" ? "print-key" : "print-blank");
}

boot().catch((error) => {
  showFatal(error);
});

async function boot() {
  state.date = validDate(params.get("date")) || todayIso();
  if (isCap() && isNatureCap()) {
    setNatureLoadNote("載入自然科題庫中…");
    try {
      await ensureNatureBank();
    } catch (error) {
      console.error(error);
      state.capSubject = "math";
      store = loadStore();
      natureBootFailed = true;
    }
  }
  if (isCap() && isSocialCap()) {
    setNatureLoadNote("載入社會科題庫中…");
    try {
      await ensureSocialBank();
    } catch (error) {
      console.error(error);
      state.capSubject = "math";
      store = loadStore();
      socialBootFailed = true;
    }
  }
  if (isCap() && isEnglishCap()) {
    setNatureLoadNote("載入英文科題庫中…");
    try {
      await ensureEnglishBank();
    } catch (error) {
      console.error(error);
      state.capSubject = "math";
      store = loadStore();
      englishBootFailed = true;
    }
  }
  if (isCap() && isChineseCap()) {
    setNatureLoadNote("載入國文科題庫中…");
    try {
      await ensureChineseBank();
    } catch (error) {
      console.error(error);
      state.capSubject = "math";
      store = loadStore();
      chineseBootFailed = true;
    }
  }
  if (isPapers()) {
    applyPaperRoute();
    syncQ1Visit();
    renderPapers();
    if (!SELFTEST) recordVisit();
    return;
  }
  if (isGame()) {
    applyGameRoute();
    syncQ1Visit();
    renderGamePage();
    if (SELFTEST) await runSelftest();
    else recordVisit();
    return;
  }
  applyInitialRoute();
  syncQ1Visit();
  renderAll();
  if (natureBootFailed) setNatureLoadNote("自然科題庫載入失敗，請再試一次", true);
  if (socialBootFailed) setNatureLoadNote("社會科題庫載入失敗，請再試一次", true);
  if (englishBootFailed) setNatureLoadNote("英文科題庫載入失敗，請再試一次", true);
  if (chineseBootFailed) setNatureLoadNote("國文科題庫載入失敗，請再試一次", true);
  if (SELFTEST) await runSelftest();
  else recordVisit();
}

async function ensureNatureBank() {
  if (natureApi) return natureApi;
  natureApi = await natureBankLoader.load();
  return natureApi;
}

async function ensureSocialBank() {
  if (socialApi) return socialApi;
  socialApi = await socialBankLoader.load();
  return socialApi;
}

async function ensureEnglishBank() {
  if (englishApi) return englishApi;
  englishApi = await englishBankLoader.load();
  return englishApi;
}

async function ensureChineseBank() {
  if (chineseApi) return chineseApi;
  chineseApi = await chineseBankLoader.load();
  return chineseApi;
}

function setNatureLoadNote(text, isError = false) {
  if (!text) {
    loadNote.hidden = true;
    loadNote.textContent = "";
    loadNote.classList.remove("is-error");
    return;
  }
  loadNote.hidden = false;
  loadNote.textContent = text;
  loadNote.classList.toggle("is-error", isError);
}

function storageKey() {
  if (state.track !== "cap") return STORAGE_KEY;
  if (isNatureCap()) return "school-math-cap-nature-v1";
  if (isSocialCap()) return "school-math-cap-social-v1";
  if (isEnglishCap()) return "school-math-cap-english-v1";
  if (isChineseCap()) return "school-math-cap-chinese-v1";
  return "school-math-cap-v2";
}

function units() {
  if (isCap()) {
    if (isNatureCap()) return natureApi.natureCapRailUnits();
    if (isSocialCap()) return socialApi.socialCapRailUnits();
    if (isEnglishCap()) return englishApi.englishCapRailUnits();
    if (isChineseCap()) return chineseApi.chineseCapRailUnits();
    return capRailUnits();
  }
  return unitsFor(state.track);
}

function ensurePracticeDate() {
  state.date = validDate(state.date) || todayIso();
  return state.date;
}

function dayUnit(date = state.date) {
  const effectiveDate = validDate(date) || todayIso();
  if (isCap()) {
    if (isNatureCap()) return natureApi.natureCapUnitForDate(effectiveDate);
    if (isSocialCap()) return socialApi.socialCapUnitForDate(effectiveDate);
    if (isEnglishCap()) return englishApi.englishCapUnitForDate(effectiveDate);
    if (isChineseCap()) return chineseApi.chineseCapUnitForDate(effectiveDate);
    return capUnitForDate(effectiveDate);
  }
  return unitForDate(effectiveDate, state.track);
}

function isCap() {
  return state.track === "cap";
}

function isNatureCap() {
  return state.track === "cap" && state.capSubject === "nature";
}

function isSocialCap() {
  return state.track === "cap" && state.capSubject === "social";
}

function isEnglishCap() {
  return state.track === "cap" && state.capSubject === "english";
}

function isChineseCap() {
  return state.track === "cap" && state.capSubject === "chinese";
}

function normalizeCapSubject(subject) {
  return subject === "nature" || subject === "social" || subject === "english" || subject === "chinese" ? subject : "math";
}

function currentCapPool(unitId, year = 0) {
  if (isNatureCap()) return natureApi.natureCapPool(unitId, year);
  if (isSocialCap()) return socialApi.socialCapPool(unitId, year);
  if (isEnglishCap()) return englishApi.englishCapPool(unitId, year);
  if (isChineseCap()) return chineseApi.chineseCapPool(unitId, year);
  return capPool(unitId, year);
}

function currentCapSource() {
  if (isNatureCap()) return CAP_NATURE_SOURCE_NOTE;
  if (isSocialCap()) return CAP_SOCIAL_SOURCE_NOTE;
  if (isEnglishCap()) return CAP_ENGLISH_SOURCE_NOTE;
  if (isChineseCap()) return CAP_CHINESE_SOURCE_NOTE;
  return CAP_SOURCE_NOTE;
}

function currentCapYears() {
  if (isSocialCap()) return socialApi.socialCapYears();
  if (isEnglishCap()) return englishApi.englishCapYears();
  if (isChineseCap()) return chineseApi.chineseCapYears();
  return PAPERS.map((paper) => paper.year);
}

function isPapers() {
  return state.track === "papers";
}

function isGame() {
  return state.track === "game";
}

function applyGameRoute() {
  state.gameTab = normalizeGameTab(params.get("tab") || state.gameTab);
}

function syncGameUrl() {
  const next = new URLSearchParams();
  if (SELFTEST) next.set("selftest", "1");
  next.set("track", "game");
  if (state.gameTab && state.gameTab !== "daily") next.set("tab", state.gameTab);
  history.replaceState(null, "", `?${next}`);
}

function isFocusSection() {
  return isPapers() && (state.paperView === "focus" || state.paperView === "unit");
}

function focusSubject(subject) {
  return FOCUS_SUBJECTS.includes(subject) ? subject : "math";
}

function shownLabel(problem) {
  if (problem?.q1Subject) {
    return { key: problem.q1Subject, text: Q1_SUBJECT_LABELS[problem.q1Subject] || problem.q1Subject };
  }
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
    const storage = browserStorage();
    if (!storage) return empty;
    const parsed = JSON.parse(storage.getItem(storageKey()) || "null");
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
  try {
    const storage = browserStorage();
    if (!storage) return;
    storage.setItem(storageKey(), JSON.stringify(store));
  } catch {
    noteQ1StorageFailure();
  }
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
  if (isCap() && isNatureCap()) {
    return natureApi.natureCapDraftKey(state.date, state.unitId, state.variant, state.capYear);
  }
  if (isCap() && isSocialCap()) {
    return socialApi.socialCapDraftKey(state.date, state.unitId, state.variant, state.capYear);
  }
  if (isCap() && isEnglishCap()) {
    return englishApi.englishCapDraftKey(state.date, state.unitId, state.variant, state.capYear);
  }
  if (isCap() && isChineseCap()) {
    return chineseApi.chineseCapDraftKey(state.date, state.unitId, state.variant, state.capYear);
  }
  if (isCap()) return capDraftKey(state.date, state.unitId, state.variant, state.capYear);
  return `${state.date}|${state.unitId}|${state.variant}`;
}

function variantKey() {
  if (isCap() && isSocialCap()) return socialApi.socialCapVariantKey(state.date, state.unitId, state.capYear);
  if (isCap() && isEnglishCap()) return englishApi.englishCapVariantKey(state.date, state.unitId, state.capYear);
  if (isCap() && isChineseCap()) return chineseApi.chineseCapVariantKey(state.date, state.unitId, state.capYear);
  if (isCap()) return capVariantKey(state.date, state.unitId, state.capYear);
  return `${state.date}|${state.unitId}`;
}

function currentUnit() {
  return units().find((unit) => unit.id === state.unitId) || dayUnit();
}

function topicCatalog(subject = state.paperSubject) {
  if (subject === "math") {
    return {
      items: PAPER_ITEMS,
      units: TOPIC_UNITS,
      domainOrder: TOPIC_DOMAIN_ORDER,
      domainOf: TOPIC_DOMAIN,
      examFocus,
      itemsByUnit,
      defaultUnit: "angle",
    };
  }
  if (subject === "nature") {
    return {
      items: NATURE_ITEMS,
      units: NATURE_UNITS,
      domainOrder: NATURE_DOMAIN_ORDER,
      domainOf: NATURE_DOMAIN,
      examFocus: natureExamFocus,
      itemsByUnit: natureItemsByUnit,
      defaultUnit: "cell",
    };
  }
  if (subject === "chinese") {
    return {
      items: CHINESE_ITEMS,
      units: CHINESE_UNITS,
      domainOrder: CHINESE_DOMAIN_ORDER,
      domainOf: CHINESE_DOMAIN,
      examFocus: chineseExamFocus,
      itemsByUnit: chineseItemsByUnit,
      defaultUnit: "modern",
    };
  }
  if (subject === "english") {
    return {
      items: ENGLISH_ITEMS,
      units: ENGLISH_UNITS,
      domainOrder: ENGLISH_DOMAIN_ORDER,
      domainOf: ENGLISH_DOMAIN,
      examFocus: englishExamFocus,
      itemsByUnit: englishItemsByUnit,
      defaultUnit: "eread",
    };
  }
  if (subject === "social") {
    return {
      items: SOCIAL_ITEMS,
      units: SOCIAL_UNITS,
      domainOrder: SOCIAL_DOMAIN_ORDER,
      domainOf: SOCIAL_DOMAIN,
      examFocus: socialExamFocus,
      itemsByUnit: socialItemsByUnit,
      defaultUnit: "law",
    };
  }
  return null;
}

function applyPaperRoute() {
  const year = Number(params.get("year"));
  state.paperYear = PAPERS.some((paper) => paper.year === year) ? year : PAPERS[0].year;
  const requested = params.get("subject");
  const view = params.get("view");
  const focusAlias = params.get("track") === "focus";
  const wantsFocus = focusAlias || view === "focus" || view === "unit";
  if (wantsFocus) state.paperSubject = focusSubject(requested);
  else state.paperSubject = SUBJECTS.some((item) => item.id === requested) ? requested : "math";
  const doc = params.get("doc");
  state.paperDoc = doc === "key" || doc === "listen" ? doc : "exam";
  const catalog = topicCatalog();
  if (catalog && view === "unit") state.paperView = "unit";
  else if (catalog && (view === "focus" || focusAlias)) state.paperView = "focus";
  else state.paperView = "year";
  state.paperUnit = catalog?.units[params.get("unit")] ? params.get("unit") : (catalog?.defaultUnit || "angle");
  state.paperFocus = params.get("focus") || "";
  preferEnglishReadingInUnit();
  normalizePaperDoc();
}

function preferEnglishReadingInUnit() {
  if (state.paperSubject === "english" && state.paperView === "unit" && state.paperDoc === "listen") {
    state.paperDoc = "exam";
  }
}

function normalizePaperDoc() {
  if (!topicCatalog()) state.paperView = "year";
  preferEnglishReadingInUnit();
  if (!currentFileId()) state.paperDoc = "exam";
}

function currentFileId(paper = paperByYear(state.paperYear)) {
  return paperFile(paper, state.paperSubject, state.paperDoc);
}

function paperHeading(paper) {
  if (state.paperSubject === "english" && state.paperDoc === "listen") return `${paper.year}年英文聽力`;
  if (state.paperSubject === "english") return `${paper.year}年英文閱讀`;
  if (state.paperSubject === "writing") return `${paper.year}年寫作測驗`;
  if (state.paperSubject === "math") return `${paper.year}年數學科`;
  return `${paper.year}年${subjectById(state.paperSubject).name}科`;
}

function syncNavHeight() {
  const nav = document.querySelector(".site-nav");
  if (nav) document.documentElement.style.setProperty("--nav-h", `${nav.offsetHeight}px`);
}

function applyInitialRoute() {
  state.date = validDate(params.get("date")) || todayIso();
  const year = Number(params.get("year"));
  state.capYear = isCap() && year >= 106 && year <= 115 ? year : 0;
  if (isCap()) state.capSubject = normalizeCapSubject(params.get("subject"));
  if (isSocialCap() && state.capYear && !socialApi.socialCapYears().includes(state.capYear)) state.capYear = 0;
  if (isEnglishCap() && state.capYear && !englishApi.englishCapYears().includes(state.capYear)) state.capYear = 0;
  if (isChineseCap() && state.capYear && !chineseApi.chineseCapYears().includes(state.capYear)) state.capYear = 0;
  const requested = units().find((unit) => unit.id === params.get("unit"));
  state.unitId = (requested || dayUnit()).id;
  const fromUrl = Number(params.get("variant"));
  if (Number.isInteger(fromUrl) && fromUrl >= 0) state.variant = fromUrl;
  else state.variant = store.variant[variantKey()] || 0;
}

function syncUrl() {
  if (SELFTEST) return;
  if (isGame()) {
    syncGameUrl();
    return;
  }
  const next = new URLSearchParams();
  if (isCap()) {
    next.set("track", "cap");
    if (isNatureCap()) next.set("subject", "nature");
    if (isSocialCap()) next.set("subject", "social");
    if (isEnglishCap()) next.set("subject", "english");
    if (isChineseCap()) next.set("subject", "chinese");
    if (state.capYear) next.set("year", String(state.capYear));
  }
  next.set("date", state.date);
  if (state.unitId !== dayUnit().id) next.set("unit", state.unitId);
  if (state.variant) next.set("variant", String(state.variant));
  const query = next.toString();
  history.replaceState(null, "", query ? `?${query}` : location.pathname);
}

function loadProblems() {
  const unit = currentUnit();
  try {
    if (isCap()) {
      const picked = isNatureCap()
        ? natureApi.sampleNatureCapSet(
          state.unitId,
          natureApi.natureCapSeed(state.date, state.unitId, state.variant, state.capYear),
          state.capYear,
        )
        : isSocialCap()
          ? socialApi.sampleSocialCapSet(
            state.unitId,
            socialApi.socialCapSeed(state.date, state.unitId, state.variant, state.capYear),
            state.capYear,
          )
          : isEnglishCap()
            ? englishApi.sampleEnglishCapSet(
              state.unitId,
              englishApi.englishCapSeed(state.date, state.unitId, state.variant, state.capYear),
              state.capYear,
            )
            : isChineseCap()
              ? chineseApi.sampleChineseCapSet(
                state.unitId,
                chineseApi.chineseCapSeed(state.date, state.unitId, state.variant, state.capYear),
                state.capYear,
              )
              : sampleCapSet(state.unitId, capSeed(state.date, state.unitId, state.variant, state.capYear), state.capYear);
      state.problems = picked.map(isNatureCap() ? natureApi.natureToProblem : isSocialCap() ? socialApi.socialToProblem : isEnglishCap() ? englishApi.englishToProblem : isChineseCap() ? chineseApi.chineseToProblem : toProblem);
      state.error = state.problems.length ? "" : "這個範圍沒有歷屆選擇題。";
    } else {
      state.problems = buildSet(unit, seedFor(state.date, unit.id, state.variant), planFor(state.track));
      state.error = "";
    }
  } catch (error) {
    state.problems = [];
    state.error = "這組題目組不出來，請換一組。";
    console.error(error);
  }
}

function q1SessionActive() {
  return Boolean(state.q1Active || state.q1RevengeActive);
}

function leaveQ1Session() {
  state.q1Active = false;
  state.q1RevengeActive = false;
  state.q1Graded = false;
  state.q1RevengeGraded = false;
  state.revengeMastered = [];
  clearQ1AfterProblems();
}

function currentGameSetGraded() {
  return Boolean((state.q1Active && state.q1Graded) || (state.q1RevengeActive && state.q1RevengeGraded));
}

function q1AfterProblemsHost() {
  let host = document.getElementById("q1-after-problems");
  if (!host) {
    host = document.createElement("div");
    host.id = "q1-after-problems";
    host.className = "q1-after-problems no-print";
    problemsEl.after(host);
  }
  return host;
}

function clearQ1AfterProblems() {
  const host = document.getElementById("q1-after-problems");
  if (!host) return;
  host.replaceChildren();
  host.hidden = true;
}

function historyAnimHost() {
  let host = document.getElementById("history-anim");
  if (!host) {
    host = document.createElement("section");
    host.id = "history-anim";
    host.className = "history-anim no-print";
    host.hidden = true;
    mastEl.after(host);
  }
  return host;
}

function unmountHistoryAnim() {
  if (HistoryAnim && typeof HistoryAnim.unmount === "function") HistoryAnim.unmount();
  const host = document.getElementById("history-anim");
  if (!host) return;
  host.hidden = true;
  host.replaceChildren();
  host.dataset.unit = "";
  host.dataset.domain = "";
  host.dataset.playing = "0";
}

function syncHistoryAnim() {
  const unitId = state.unitId;
  const show = Boolean(
    HistoryAnim
    && HistoryScripts
    && HistoryAnim.shouldMount({
      track: state.track,
      subject: isCap() ? state.capSubject : "",
      unitId,
    }),
  );
  if (!show) {
    unmountHistoryAnim();
    return;
  }
  const host = historyAnimHost();
  const mounted = HistoryAnim.getActiveMount();
  if (mounted && mounted.host === host && host.dataset.unit === unitId && !host.hidden) return;
  HistoryAnim.mount(host, {
    script: HistoryScripts.getScript(unitId),
    unitId,
    questionsEl: problemsEl,
    expanded: true,
  });
}

function renderAll() {
  if (isGame()) {
    renderGamePage();
    return;
  }
  if (state.q1RevengeActive) {
    renderRevengeDrill();
    return;
  }
  if (state.q1Active) {
    renderQ1Drill();
    return;
  }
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
  if (filterEl) filterEl.hidden = false;
  renderFilterBar();
  renderMast();
  hideQ1Card();
  clearQ1AfterProblems();
  markNav();
  renderProblems();
  syncHistoryAnim();
  setSiteTitle(`${isCap() ? (isNatureCap() ? "自然會考每日十題" : isSocialCap() ? "社會會考每日十題" : isEnglishCap() ? "英文會考每日十題" : isChineseCap() ? "國文會考每日十題" : "會考每日十題") : "每日十題"}・${currentUnit().name}`);
  document.body.dataset.track = state.track;
  document.body.dataset.unit = state.unitId;
  document.body.dataset.date = state.date;
  document.body.dataset.q1 = "";
}

function filterField(label, select) {
  const field = document.createElement("label");
  field.className = "filter-field";
  const caption = document.createElement("span");
  caption.textContent = label;
  field.append(caption, select);
  return field;
}

function makeSelect(id, filter) {
  const select = document.createElement("select");
  select.id = id;
  select.dataset.filter = filter;
  return select;
}

function addOption(parent, value, text, selected) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  option.selected = selected;
  parent.append(option);
  return option;
}

function dayMark() {
  return state.date === todayIso() ? "今日" : "當日";
}

function unitOptionLabel(unit, scheduledId) {
  return unit.id === scheduledId ? `${unit.name}（${dayMark()}）` : unit.name;
}

function fillGroupedUnits(select, list, groupKey, selectedId, scheduledId) {
  const groups = [];
  const seen = new Map();
  for (const unit of list) {
    const key = unit[groupKey] || "";
    if (!seen.has(key)) {
      const group = document.createElement("optgroup");
      group.label = key;
      seen.set(key, group);
      groups.push(group);
    }
    addOption(seen.get(key), unit.id, unitOptionLabel(unit, scheduledId), unit.id === selectedId);
  }
  select.append(...groups);
}

function renderFilterBar() {
  if (!filterEl) return;
  filterEl.replaceChildren();
  if (isPapers()) {
    renderPaperFilterBar();
    return;
  }
  const scheduled = dayUnit();
  if (isCap()) {
    const subject = makeSelect("filter-subject", "cap-subject");
    addOption(subject, "math", "數學", state.capSubject === "math");
    addOption(subject, "nature", "自然", state.capSubject === "nature");
    addOption(subject, "social", "社會", state.capSubject === "social");
    addOption(subject, "english", "英文", state.capSubject === "english");
    addOption(subject, "chinese", "國文", state.capSubject === "chinese");
    filterEl.append(filterField("科目", subject));
  }
  const unit = makeSelect("filter-unit", "unit");
  if (isCap()) fillGroupedUnits(unit, units(), "domain", state.unitId, scheduled.id);
  else {
    const ordered = [...units()].sort((left, right) => DRILL_GRADES.indexOf(left.grade) - DRILL_GRADES.indexOf(right.grade));
    fillGroupedUnits(unit, ordered, "grade", state.unitId, scheduled.id);
  }
  filterEl.append(filterField("單元", unit));
  if (isCap()) {
    const year = makeSelect("filter-year", "cap-year");
    addOption(year, "0", "各年", state.capYear === 0);
    for (const yearValue of currentCapYears()) addOption(year, String(yearValue), `${yearValue}年`, state.capYear === yearValue);
    filterEl.append(filterField("年份", year));
  }
}

function renderMast() {
  const unit = currentUnit();
  const scheduled = dayUnit().id === unit.id;
  mastEl.replaceChildren();

  const kicker = document.createElement("p");
  kicker.className = "kicker";
  kicker.textContent = isCap() ? (isNatureCap() ? "國中會考自然" : isSocialCap() ? "國中會考社會" : isEnglishCap() ? "國中會考英文" : isChineseCap() ? "國中會考國文" : "國中會考數學") : "國中數學基本功";

  const heading = pageHeading(unit.name);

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
  mix.textContent = isCap() ? capMixText() : "基礎 2 題、中等 6 題、進階 2 題。只練計算，沒有應用題。";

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
  const oneSet = isCap() && currentCapPool(state.unitId, state.capYear).length <= 10;
  if (state.variant > 0 && !oneSet) actions.append(button("上一組", "prev-set", "ghost"));
  const reshuffle = button("換一組", "reshuffle", "ghost", oneSet);
  if (oneSet) reshuffle.title = "這個範圍只有一組，題目不會再換";
  actions.append(reshuffle, button("全部核對", "check-all", "primary"));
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
    ? (oneSet
      ? "點 A、B、C、D 後按核對。看詳解會展開這題的步驟。這個範圍的歷屆題都列在下面。"
      : "點 A、B、C、D 後按核對。看詳解會展開這題的步驟。換一組會換另一批歷屆題。")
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

  const pieces = [kicker, siteBrandHeading(), siteBrandTagline(), heading, rule, meta, blurb, mix];
  if (isCap()) pieces.push(capSource());
  pieces.push(toolbar, pdfStatus, help, scoreline);
  mastEl.append(...pieces);
}

function capMixText() {
  const pool = currentCapPool(state.unitId, state.capYear).length;
  const total = state.problems.length;
  if (!total) return "這個範圍沒有歷屆選擇題。";
  if (pool <= 10) return `這個範圍共 ${pool} 題歷屆選擇題，全部列在下面。`;
  const bands = { basic: 0, advanced: 0 };
  for (const problem of state.problems) bands[bandOf(problem.difficulty)] += 1;
  return `基本 ${bands.basic} 題、進階 ${bands.advanced} 題。同一天同一組不變，按換一組才換。`;
}

function capNoticeText() {
  return `${currentCapSource()}\n${CAP_THIRD_PARTY_NOTE}\n${CAP_RIGHTS_SCOPE_NOTE}\n${CAP_TAKEDOWN_NOTE}`;
}

function capSource() {
  const source = document.createElement("div");
  source.className = "source";
  const exam = document.createElement("p");
  exam.textContent = currentCapSource();
  const third = document.createElement("p");
  third.textContent = CAP_THIRD_PARTY_NOTE;
  const scope = document.createElement("p");
  scope.textContent = CAP_RIGHTS_SCOPE_NOTE;
  const take = document.createElement("p");
  take.append(document.createTextNode("若著作權人主張權利，請至 GitHub Issue（"));
  const link = document.createElement("a");
  link.href = CAP_TAKEDOWN_URL;
  link.textContent = CAP_TAKEDOWN_URL;
  take.append(link, document.createTextNode("）通知，接獲權利人通知後將立即移除相關引文或附圖。"));
  source.append(exam, third, scope, take);
  return source;
}

function pdfSourceNote() {
  const source = document.createElement("p");
  source.className = "pdf-source";
  source.textContent = capNoticeText();
  return source;
}

function markNav() {
  document.documentElement.dataset.track = state.track;
  if (isPapers()) {
    document.documentElement.dataset.subject = state.paperSubject;
    document.documentElement.dataset.section = isFocusSection() ? "focus" : "papers";
  } else if (isCap()) {
    document.documentElement.dataset.subject = state.capSubject;
    delete document.documentElement.dataset.section;
  } else {
    delete document.documentElement.dataset.subject;
    delete document.documentElement.dataset.section;
  }
  const items = [
    ["nav-drill", state.track === "drill"],
    ["nav-cap", isCap()],
    ["nav-focus", isFocusSection()],
    ["nav-papers", isPapers() && !isFocusSection()],
    ["nav-game", isGame()],
  ];
  for (const [id, active] of items) {
    const link = document.getElementById(id);
    if (!link) continue;
    link.classList.toggle("is-active", active);
    link.setAttribute("aria-current", active ? "page" : "false");
  }
  syncNavHeight();
}

function renderPapers() {
  invalidateQ1Load();
  leaveQ1Session();
  unmountHistoryAnim();
  normalizePaperDoc();
  ensurePaperFocus();
  syncPaperUrl();
  loadNote.hidden = true;
  problemsEl.hidden = true;
  problemsEl.replaceChildren();
  if (filterEl) filterEl.hidden = false;
  renderFilterBar();
  renderPaperMast();
  hideQ1Card();
  renderPaperFrame();
  markNav();
  document.body.dataset.q1 = "";
  const subject = subjectById(state.paperSubject);
  const catalog = topicCatalog();
  setSiteTitle(state.paperView === "focus"
    ? `${subject.nav}・考試重點`
    : state.paperView === "unit"
      ? `歷屆試題・${catalog.units[state.paperUnit]}`
      : `${subject.nav}・${state.paperYear}年`);
  document.body.dataset.track = "papers";
}

function ensurePaperFocus() {
  if (state.paperView !== "unit") return;
  const rows = topicCatalog().itemsByUnit(state.paperUnit);
  const current = rows.some((row) => row.year === state.paperYear && row.label === state.paperFocus);
  if (current) return;
  state.paperYear = rows[0]?.year || state.paperYear;
  state.paperFocus = rows[0]?.label || "";
}

function syncPaperUrl() {
  const next = new URLSearchParams();
  if (SELFTEST) next.set("selftest", "1");
  next.set("track", "papers");
  if (state.paperSubject !== "math") next.set("subject", state.paperSubject);
  const catalog = topicCatalog();
  if (catalog && state.paperView === "focus") {
    next.set("view", "focus");
    history.replaceState(null, "", `?${next}`);
    return;
  }
  next.set("year", String(state.paperYear));
  if (state.paperDoc === "key" || state.paperDoc === "listen") next.set("doc", state.paperDoc);
  if (catalog && state.paperView === "unit") {
    next.set("view", "unit");
    next.set("unit", state.paperUnit);
    if (state.paperFocus) next.set("focus", state.paperFocus);
  }
  history.replaceState(null, "", `?${next}`);
}

function renderPaperFilterBar() {
  const subject = makeSelect("filter-subject", "paper-subject");
  const subjects = isFocusSection() ? SUBJECTS.filter((item) => FOCUS_SUBJECTS.includes(item.id)) : SUBJECTS;
  for (const item of subjects) addOption(subject, item.id, item.name, state.paperSubject === item.id);
  filterEl.append(filterField("科目", subject));
  if (isFocusSection()) {
    const view = makeSelect("filter-view", "focus-view");
    addOption(view, "overview", "十年考試重點（總覽）", state.paperView !== "unit");
    const catalog = topicCatalog();
    if (catalog) {
      for (const name of catalog.domainOrder) {
        const listed = Object.keys(catalog.units).filter((id) => catalog.domainOf[id] === name && catalog.itemsByUnit(id).length);
        if (!listed.length) continue;
        const group = document.createElement("optgroup");
        group.label = name;
        for (const id of listed) addOption(group, id, catalog.units[id], state.paperView === "unit" && state.paperUnit === id);
        view.append(group);
      }
    }
    filterEl.append(filterField("檢視", view));
    return;
  }
  const year = makeSelect("filter-year", "paper-year");
  for (const paper of PAPERS) addOption(year, String(paper.year), `${paper.year}年`, state.paperYear === paper.year);
  filterEl.append(filterField("年份", year));
}

function renderFocusMast() {
  if (state.paperSubject === "nature") {
    renderNatureFocusMast();
    return;
  }
  if (state.paperSubject === "chinese") {
    renderChineseFocusMast();
    return;
  }
  if (state.paperSubject === "social") {
    renderSocialFocusMast();
    return;
  }
  if (state.paperSubject === "english") {
    renderEnglishFocusMast();
    return;
  }
  const focus = examFocus();
  const yearCount = focus.years.length;
  mastEl.replaceChildren();
  const kicker = document.createElement("p");
  kicker.className = "kicker";
  kicker.textContent = `${focus.years[0]}–${focus.years.at(-1)} 年數學科`;
  const heading = pageHeading("十年考試重點");
  const rule = document.createElement("hr");
  rule.className = "rule";
  const blurb = document.createElement("p");
  blurb.className = "blurb";
  blurb.textContent = `依每題的主要觀念計次，一共 ${focus.total} 個題號。非選若分成兩小題，會各算一次。一份試卷大約 27–28 題，所以「每年都有」通常是 1–2 題，不是整卷的一半。這不是心測中心的官方分類。`;
  const domains = TOPIC_DOMAIN_ORDER
    .filter((name) => focus.domains[name])
    .map((name) => `${name} ${focus.domains[name]} 題`)
    .join("、");
  const mix = document.createElement("p");
  mix.className = "source";
  mix.textContent = domains;
  mastEl.append(kicker, siteBrandHeading(), siteBrandTagline(), heading, rule, blurb, mix);
  appendFocusTable(mastEl, "十年都有", "這十年每年都至少出現一次。點單元名稱可以看題號。", focus.rows.filter((row) => row.yearCount === yearCount));
  appendFocusTable(mastEl, "九年有考", "只缺一年。比例式的題數多，也最常出現在非選擇題。", focus.rows.filter((row) => row.yearCount === yearCount - 1));
  appendFocusTable(mastEl, "七年或八年有考", "畢氏定理近五年每年都有，而且常當非選的一步。柱體與錐體近五年也每年都有。", focus.rows.filter((row) => row.yearCount === 7 || row.yearCount === 8));
  const nonRows = focus.rows.filter((row) => row.nonCount >= 2).sort((left, right) => right.nonCount - left.nonCount || right.count - left.count);
  const non = document.createElement("p");
  non.className = "blurb";
  const nonTitle = document.createElement("h2");
  nonTitle.className = "topic-title";
  nonTitle.textContent = "非選擇題";
  non.textContent = `每年 2 題非選。最常成為主觀念的是${nonRows.map((row) => `${row.name} ${row.nonCount} 次`).join("、")}。非選常常兩小題拼在一起，例如先算角，再接畢氏定理。`;
  mastEl.append(nonTitle, non);
  const rare = focus.rows.filter((row) => row.yearCount <= 2);
  const rareTitle = document.createElement("h2");
  rareTitle.className = "topic-title";
  rareTitle.textContent = "十年只出現一兩次";
  const rareText = document.createElement("p");
  rareText.className = "blurb";
  rareText.textContent = `${rare.map((row) => `${row.name} ${row.count} 次`).join("、")}。這些會出現，但不是每年的考試重點。`;
  mastEl.append(rareTitle, rareText);
}

function renderNatureFocusMast() {
  const focus = natureExamFocus();
  renderBandFocus(
    focus,
    NATURE_DOMAIN_ORDER,
    `${focus.years[0]}–${focus.years.at(-1)} 年自然科`,
    `依每題的主要觀念計次，一題一個單元，一共 ${focus.total} 個題號。106–110 年每卷 54 題，111–115 年每卷 50 題，所以「每年都有」通常是幾題，不是整卷的一半。探究與實驗只計真正在考實驗設計的題。這不是心測中心的官方分類。`,
  );
}

function renderChineseFocusMast() {
  const focus = chineseExamFocus();
  renderBandFocus(
    focus,
    CHINESE_DOMAIN_ORDER,
    `${focus.years[0]}–${focus.years.at(-1)} 年國文科`,
    `依每題的主要觀念計次，一題一個單元，一共 ${focus.total} 個題號。106–110 年每卷 48 題，111–115 年每卷 42 題，所以「每年都有」通常是幾題，不是整卷的一半。寫作測驗是另一科，不計在這裡。這不是心測中心的官方分類。`,
  );
}

function renderSocialFocusMast() {
  const focus = socialExamFocus();
  renderBandFocus(
    focus,
    SOCIAL_DOMAIN_ORDER,
    `${focus.years[0]}–${focus.years.at(-1)} 年社會科`,
    `依每題的主要觀念計次，一題一個單元，一共 ${focus.total} 個題號。106–110 年每卷 63 題，111–115 年每卷 54 題，所以「每年都有」通常是幾題，不是整卷的一半。跨科或圖表題依主要考點歸到一個單元。這不是心測中心的官方分類。`,
  );
}

function renderEnglishFocusMast() {
  const focus = englishExamFocus();
  renderBandFocus(
    focus,
    ENGLISH_DOMAIN_ORDER,
    `${focus.years[0]}–${focus.years.at(-1)} 年英文閱讀`,
    `依每題的主要觀念計次，一題一個單元，一共 ${focus.total} 個題號。111–115 年每卷 43 題，106–110 年每卷 41 題，所以「每年都有」通常是幾題，不是整卷的一半。英文聽力是另一份題本，不計在這裡。這不是心測中心的官方分類。`,
  );
}

function renderBandFocus(focus, domainOrder, kickerText, blurbText) {
  const yearCount = focus.years.length;
  mastEl.replaceChildren();
  const kicker = document.createElement("p");
  kicker.className = "kicker";
  kicker.textContent = kickerText;
  const heading = pageHeading("十年考試重點");
  const rule = document.createElement("hr");
  rule.className = "rule";
  const blurb = document.createElement("p");
  blurb.className = "blurb";
  blurb.textContent = blurbText;
  const domains = domainOrder
    .filter((name) => focus.domains[name])
    .map((name) => `${name} ${focus.domains[name]} 題`)
    .join("、");
  const leaders = [...focus.rows].sort((left, right) => right.count - left.count).slice(0, 3);
  const lead = document.createElement("p");
  lead.className = "blurb";
  lead.textContent = `題數最多的是${leaders.map((row) => `${row.name} ${row.count} 題`).join("、")}。`;
  const mix = document.createElement("p");
  mix.className = "source";
  mix.textContent = domains;
  const pieces = [kicker, siteBrandHeading(), siteBrandTagline(), heading, rule, blurb];
  if (leaders.length) pieces.push(lead);
  pieces.push(mix);
  mastEl.append(...pieces);
  appendFocusTable(mastEl, "十年都有", "這十年每年都至少出現一次。點單元名稱可以看題號。", focus.rows.filter((row) => row.yearCount === yearCount), { showNon: false });
  const nine = focus.rows.filter((row) => row.yearCount === yearCount - 1);
  if (nine.length) appendFocusTable(mastEl, "九年有考", "只缺一年。", nine, { showNon: false });
  const mid = focus.rows.filter((row) => row.yearCount === 7 || row.yearCount === 8);
  if (mid.length) {
    const hot = mid.filter((row) => row.recentYearCount === focus.recentSpan);
    const note = hot.length ? `${hot.map((row) => row.name).join("、")}近五年每年都有。` : "常出現，但不是每年都有。";
    appendFocusTable(mastEl, "七年或八年有考", note, mid, { showNon: false });
  }
  const half = focus.rows.filter((row) => row.yearCount === 5 || row.yearCount === 6);
  if (half.length) appendFocusTable(mastEl, "五年或六年有考", "這十年出現過半，但不是每年都有。", half, { showNon: false });
  appendFocusNames(mastEl, "三年或四年有考", focus.rows.filter((row) => row.yearCount === 3 || row.yearCount === 4), "這些會出現，頻率比上面幾區低。");
  appendFocusNames(mastEl, "十年只出現一兩次", focus.rows.filter((row) => row.yearCount <= 2), "這些會出現，但不是每年的考試重點。");
}

function appendFocusNames(parent, title, rows, tail) {
  if (!rows.length) return;
  const heading = document.createElement("h2");
  heading.className = "topic-title";
  heading.textContent = title;
  const text = document.createElement("p");
  text.className = "blurb";
  text.textContent = `${rows.map((row) => `${row.name} ${row.count} 題`).join("、")}。${tail}`;
  parent.append(heading, text);
}

function appendFocusTable(parent, title, note, rows, options = {}) {
  if (!rows.length) return;
  const showNon = options.showNon !== false;
  const heading = document.createElement("h2");
  heading.className = "topic-title";
  heading.textContent = title;
  const text = document.createElement("p");
  text.className = "source";
  text.textContent = note;
  const wrap = document.createElement("div");
  wrap.className = "focus-wrap";
  const table = document.createElement("table");
  table.className = "focus-table";
  const head = document.createElement("tr");
  const headers = ["單元", "題數", "有考年數", "近五年題數"];
  if (showNon) headers.push("非選");
  headers.push("沒考的年份");
  for (const label of headers) {
    const cell = document.createElement("th");
    cell.textContent = label;
    head.append(cell);
  }
  table.append(head);
  for (const row of rows) {
    const line = document.createElement("tr");
    const name = document.createElement("td");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "focus-unit";
    button.dataset.action = "paper-unit";
    button.dataset.unit = row.id;
    button.textContent = row.name;
    name.append(button);
    line.append(name);
    const values = [row.count, `${row.yearCount}/10`, row.recentCount];
    if (showNon) values.push(row.nonCount);
    values.push(row.missing.join("、") || "—");
    for (const value of values) {
      const cell = document.createElement("td");
      cell.textContent = String(value);
      line.append(cell);
    }
    table.append(line);
  }
  wrap.append(table);
  parent.append(heading, text, wrap);
}

function renderPaperMast() {
  if (state.paperView === "focus") {
    renderFocusMast();
    return;
  }
  if (state.paperView === "unit") {
    renderUnitMast();
    return;
  }
  const paper = paperByYear(state.paperYear);
  mastEl.replaceChildren();
  const kicker = document.createElement("p");
  kicker.className = "kicker";
  kicker.textContent = "國中教育會考";
  const heading = pageHeading(paperHeading(paper));
  const rule = document.createElement("hr");
  rule.className = "rule";
  const blurb = document.createElement("p");
  blurb.className = "blurb";
  blurb.textContent = paperBlurb(paper);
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
  appendPaperActions(docs);
  const pieces = [kicker, siteBrandHeading(), siteBrandTagline(), heading, rule, blurb, source, docs];
  const listening = state.paperSubject === "english" && state.paperDoc === "listen";
  if (topicCatalog() && !listening) pieces.push(renderTopics(paper.year));
  mastEl.append(...pieces);
}

function renderUnitMast() {
  const catalog = topicCatalog();
  const rows = catalog.itemsByUnit(state.paperUnit);
  const paper = paperByYear(state.paperYear);
  mastEl.replaceChildren();
  const kicker = document.createElement("p");
  kicker.className = "kicker";
  kicker.textContent = "依單元看歷屆試題";
  const heading = pageHeading(catalog.units[state.paperUnit]);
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
  appendPaperActions(docs);
  const practiced = paperUnitHasPractice(state.paperUnit);
  if (practiced) {
    const practice = document.createElement("a");
    practice.className = "btn ghost";
    practice.href = paperPracticeHref(state.paperUnit);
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
  mastEl.append(kicker, siteBrandHeading(), siteBrandTagline(), heading, rule, blurb, source, docs, list);
}

function renderTopics(year) {
  const section = document.createElement("section");
  section.className = "topic-board";
  const title = document.createElement("h2");
  title.className = "topic-title";
  title.textContent = "每一題的單元";
  const note = document.createElement("p");
  note.className = "source";
  const catalog = topicCatalog();
  const items = catalog.items[year] || [];
  const practiced = items.some(([, unit]) => paperUnitHasPractice(unit));
  note.textContent = practiced
    ? "依題幹用到的主要觀念分類，一題一個單元。點單元名稱，會把十年的題號集中在一起。題號旁邊的名稱，有每日練習的可以點進去。"
    : "依題幹用到的主要觀念分類，一題一個單元。點單元名稱，會把十年的題號集中在一起。";
  const counts = new Map();
  for (const [, unit] of items) counts.set(unit, (counts.get(unit) || 0) + 1);
  const summary = document.createElement("div");
  summary.className = "topic-summary";
  const ranked = [...counts.entries()].sort((left, right) => {
    if (right[1] !== left[1]) return right[1] - left[1];
    return catalog.units[left[0]].localeCompare(catalog.units[right[0]], "zh-Hant");
  });
  for (const [unit, count] of ranked) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "topic-count";
    chip.dataset.action = "paper-unit";
    chip.dataset.unit = unit;
    chip.textContent = `${catalog.units[unit]} ${count}`;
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

function socialCapIncludedYears() {
  return [106, 107, 108, 109, 110, 111, 112, 113, 114, 115];
}

function englishCapIncludedYears() {
  return [106, 107, 108, 109, 110, 111, 112, 113, 114, 115];
}

function chineseCapIncludedYears() {
  return [106, 107, 108, 109, 110, 111, 112, 113, 114, 115];
}

function paperUnitHasPractice(unit) {
  if (state.paperSubject === "nature") return Boolean(NATURE_UNITS[unit]);
  if (state.paperSubject === "social") {
    return socialCapIncludedYears().some((year) => (SOCIAL_ITEMS[year] || []).some(([, id]) => id === unit));
  }
  if (state.paperSubject === "english") {
    return englishCapIncludedYears().some((year) => (ENGLISH_ITEMS[year] || []).some(([, id]) => id === unit));
  }
  if (state.paperSubject === "chinese") {
    return chineseCapIncludedYears().some((year) => (CHINESE_ITEMS[year] || []).some(([, id]) => id === unit));
  }
  if (state.paperSubject === "math") return unitsFor("cap").some((item) => item.id === unit);
  return false;
}

function paperPracticeHref(unit) {
  if (state.paperSubject === "nature") return `./?track=cap&subject=nature&unit=${unit}`;
  if (state.paperSubject === "social") return `./?track=cap&subject=social&unit=${unit}`;
  if (state.paperSubject === "english") return `./?track=cap&subject=english&unit=${unit}`;
  if (state.paperSubject === "chinese") return `./?track=cap&subject=chinese&unit=${unit}`;
  return `./?track=cap&unit=${unit}`;
}

function topicName(unit) {
  const name = topicCatalog().units[unit] || unit;
  const practiced = paperUnitHasPractice(unit);
  if (!practiced) {
    const span = document.createElement("span");
    span.className = "topic-name";
    span.textContent = name;
    return span;
  }
  const link = document.createElement("a");
  link.className = "topic-name";
  link.href = paperPracticeHref(unit);
  link.textContent = name;
  return link;
}

function paperBlurb(paper) {
  if (state.paperSubject === "english") {
    const missing = paper.listen ? "" : "這一年的官方頁沒有另附聽力題本。";
    return `這是心測中心公布的英文 PDF，分成閱讀和聽力。參考答案是該年各科答案。${missing}本站不另存副本。`;
  }
  if (state.paperSubject === "math") {
    return "這是心測中心公布的數學科試題 PDF。參考答案是該年各科答案，數學在其中。本站不另存副本。";
  }
  const name = subjectById(state.paperSubject).name;
  return `這是心測中心公布的${name}試題 PDF。參考答案是該年各科答案。本站不另存副本。`;
}

function appendPaperActions(container) {
  if (state.paperSubject === "english") {
    container.append(docButton("閱讀", "exam"));
    if (state.paperView !== "unit" && paperByYear(state.paperYear).listen) container.append(docButton("聽力", "listen"));
  } else {
    container.append(docButton("試題", "exam"));
  }
  container.append(docButton("參考答案", "key"));
  const open = document.createElement("a");
  open.className = "btn ghost";
  open.href = driveFile(currentFileId(), "view");
  open.target = "_blank";
  open.rel = "noreferrer";
  open.textContent = "另開檔案";
  container.append(open);
}

function frameTitle(paper) {
  if (state.paperDoc === "key") return `${paper.year}年參考答案`;
  if (state.paperSubject === "writing") return `${paper.year}年寫作測驗`;
  if (state.paperSubject === "english" && state.paperDoc === "listen") return `${paper.year}年英文聽力`;
  if (state.paperSubject === "english") return `${paper.year}年英文閱讀`;
  return `${paperHeading(paper)}試題`;
}

function renderPaperFrame() {
  const panel = document.getElementById("paper-panel");
  if (state.paperView === "focus") {
    panel.hidden = true;
    panel.replaceChildren();
    return;
  }
  const paper = paperByYear(state.paperYear);
  panel.hidden = false;
  panel.replaceChildren();
  const frame = document.createElement("iframe");
  frame.className = "paper-frame";
  frame.title = frameTitle(paper);
  frame.src = driveFile(currentFileId(paper), "preview");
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
  clearQ1AfterProblems();
  loadNote.hidden = true;
  if (state.error) {
    const note = document.createElement("p");
    note.className = "error-note";
    note.textContent = state.error;
    problemsEl.append(note);
    paintProgress();
    return;
  }
  const gameSession = q1SessionActive();
  const q1Daily = state.q1Active ? todayDaily(q1Store, todayIso()) : null;
  const drafts = state.q1RevengeActive
    ? (state.revengeAnswers || [])
    : state.q1Active ? (q1Daily?.answers || []) : (store.drafts[draftKey()] || []);
  const open = gameSession ? [] : (store.open[draftKey()] || []);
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

    const choice = problem.answer?.kind === "choice";
    const selected = choice ? (drafts[index] || "") : "";
    if (choice && selected) card.dataset.choice = selected;
    const body = document.createElement("div");
    body.className = "card-body";
    withProblemRender(problem, () => appendQuestionBody(body, problem, true));

    const row = document.createElement("div");
    row.className = "answer-row";
    let input = null;
    if (choice) {
      withProblemRender(problem, () => row.append(choiceButtons(problem, selected)));
    } else {
      const label = document.createElement("label");
      const sr = document.createElement("span");
      sr.className = "sr";
      sr.textContent = `第 ${index + 1} 題答案`;
      const ans = document.createElement("span");
      ans.className = "ans-label";
      ans.setAttribute("aria-hidden", "true");
      ans.textContent = "答";
      input = document.createElement("input");
      input.type = "text";
      input.autocomplete = "off";
      input.spellcheck = false;
      input.autocapitalize = "off";
      input.placeholder = unit.hint;
      input.setAttribute("aria-label", `第 ${index + 1} 題答案`);
      input.value = drafts[index] || "";
      label.append(sr, ans, input);
      row.append(label);
    }
    if (!gameSession) {
      const check = document.createElement("button");
      check.type = "button";
      check.className = "btn";
      check.dataset.action = "check";
      check.textContent = "核對";
      row.append(check);
    }

    const write = document.createElement("div");
    write.className = "write-line";
    write.textContent = "答：";

    const feedback = document.createElement("p");
    feedback.className = "feedback";
    feedback.setAttribute("role", "status");

    const nodes = [top, body, row];
    if (!choice) nodes.push(write);
    nodes.push(feedback);
    if (!gameSession) {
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
      withProblemRender(problem, () => {
        if (choice) typesetRich(answer, `(${problem.answer.letter}) ${problem.options[problem.answer.letter]}`);
        else typeset(answer, problem.answer.latex, true);
        solution.append(solutionLabel, answer, stepList(problem, "steps", "step-text", "step-math"));
      });
      nodes.push(reveal, solution);
    }
    card.append(...nodes);
    if (problem.q1Subject) card.append(q1ItemSource(problem.q1Subject));
    if (problem.lead) card.insertBefore(leadLine(problem), body);
    problemsEl.append(card);
    const drafted = choice ? selected : input.value.trim();
    if (!gameSession && drafted) applyCheck(card, problem, drafted, false);
  });
  if (gameSession) renderQ1AfterProblems();
  paintProgress();
}

function choiceButtons(problem, selected) {
  const wrap = document.createElement("div");
  wrap.className = "choice-row";
  for (const letter of ["A", "B", "C", "D"]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    button.dataset.action = "choose";
    button.dataset.choice = letter;
    const pressed = selected === letter;
    button.setAttribute("aria-pressed", pressed ? "true" : "false");
    if (pressed) button.classList.add("is-selected");
    const mark = document.createElement("span");
    mark.className = "choice-letter";
    mark.textContent = letter;
    const text = document.createElement("span");
    text.className = "choice-body";
    typesetRich(text, problem.options[letter]);
    button.append(mark, text);
    wrap.append(button);
  }
  return wrap;
}

function appendQuestionBody(parent, problem, display, lazyFigures = true) {
  if (problem.answer?.kind !== "choice") {
    const stem = document.createElement("div");
    stem.className = "stem";
    typeset(stem, problem.stem, display);
    parent.append(stem);
    return;
  }
  if (problem.passage) {
    const passage = document.createElement("div");
    passage.className = "passage";
    typesetRich(passage, problem.passage);
    parent.append(passage);
  }
  const stem = document.createElement("div");
  stem.className = "stem";
  typesetRich(stem, problem.stem);
  const cite = document.createElement("span");
  cite.className = "citation";
  cite.textContent = problem.citation;
  stem.append(cite);
  parent.append(stem);
  if (problem.figures?.length) parent.append(figureBlock(problem, lazyFigures));
}

function figureBlock(problem, lazy = true) {
  const wrap = document.createElement("div");
  wrap.className = "figures";
  for (const figure of problem.figures) {
    const image = document.createElement("img");
    image.className = "figure";
    image.src = figure.src;
    image.alt = figure.alt || "";
    if (lazy) image.loading = "lazy";
    wrap.append(image);
  }
  return wrap;
}

function optionList(problem, reveal) {
  const list = document.createElement("div");
  list.className = "pdf-options";
  for (const letter of ["A", "B", "C", "D"]) {
    const row = document.createElement("p");
    row.className = "pdf-option";
    if (reveal && letter === problem.answer.letter) row.classList.add("is-key");
    const label = document.createElement("span");
    label.textContent = `(${letter}) `;
    const text = document.createElement("span");
    typesetRich(text, problem.options[letter]);
    row.append(label, text);
    list.append(row);
  }
  return list;
}

function stepList(problem, className, textClass, mathClass) {
  const steps = document.createElement("div");
  steps.className = className;
  for (const step of problem.steps) {
    if (step.t) {
      const text = document.createElement("p");
      text.className = textClass;
      typesetRich(text, step.t);
      steps.append(text);
    } else if (step.m) {
      const math = document.createElement("div");
      math.className = mathClass;
      typeset(math, step.m, true);
      steps.append(math);
    }
  }
  return steps;
}

function rendersEnglishPlainText() {
  return state.track === "cap" && (state.capSubject === "english" || state.capSubject === "chinese");
}

function rendersPlainText() {
  if (plainRenderSubject) return !subjectUsesKatex(plainRenderSubject);
  return rendersEnglishPlainText();
}

function withProblemRender(problem, fn) {
  const previous = plainRenderSubject;
  plainRenderSubject = problem?.q1Subject || "";
  try {
    fn();
  } finally {
    plainRenderSubject = previous;
  }
}

function typeset(node, latex, display) {
  node.replaceChildren();
  if (!latex) return;
  if (rendersPlainText() || rendersEnglishPlainText() && !plainRenderSubject || !window.katex) {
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

function typesetRich(node, source) {
  node.replaceChildren();
  const text = String(source || "");
  if (!text) return;
  if (rendersPlainText() || rendersEnglishPlainText() && !plainRenderSubject) {
    node.append(document.createTextNode(text));
    return;
  }
  const parts = text.split(/(\$[^$]+\$)/g);
  for (const part of parts) {
    if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
      const math = document.createElement("span");
      math.className = "rich-math";
      typeset(math, part.slice(1, -1), false);
      node.append(math);
    } else if (part) {
      node.append(document.createTextNode(part));
    }
  }
}

function onClick(event) {
  const trigger = event.target.closest("[data-action]");
  if (!trigger) return;
  const action = trigger.dataset.action;
  if (action === "track") {
    event.preventDefault();
    selectTrack(trigger.dataset.track, trigger.dataset.subject || "", trigger.dataset.view || "");
  }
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
  else if (action === "cap-year") selectCapYear(Number(trigger.dataset.year));
  else if (action === "cap-subject") selectCapSubject(trigger.dataset.subject);
  else if (action === "choose") chooseOption(trigger);
  else if (action === "check-all") checkAll();
  else if (action === "q1-batch-check") batchCheckGameSet();
  else if (action === "check") checkCard(trigger.closest(".card"));
  else if (action === "reveal") toggleReveal(trigger.closest(".card"));
  else if (action === "download-pdf") downloadWorksheet(trigger);
  else if (action === "q1-start") startQ1Drill();
  else if (action === "q1-back") exitQ1Drill();
  else if (action === "q1-reshuffle") reshuffleQ1();
  else if (action === "q1-mode") setQ1Mode(trigger.dataset.mode);
  else if (action === "q1-subject") setQ1Subject(trigger.dataset.subject);
  else if (action === "q1-revenge") startRevengeBattle();
  else if (action === "q1-revenge-back") exitRevengeBattle();
  else if (action === "q1-mastery") toggleQ1Mastery();
  else if (action === "q1-export") exportQ1BackupFile();
  else if (action === "q1-import") triggerQ1Import();
  else if (action === "q1-clear") armQ1Clear();
  else if (action === "q1-clear-confirm") confirmQ1Clear();
  else if (action === "q1-clear-cancel") cancelQ1Clear();
  else if (action === "q1-share") openQ1SharePreview(trigger);
  else if (action === "q1-share-close") closeQ1SharePreview();
  else if (action === "q1-share-download") downloadQ1ShareCard();
  else if (action === "q1-tab") selectGameTab(trigger.dataset.tab);
}

function onChange(event) {
  const fileInput = event.target.closest("input[data-q1-import]");
  if (fileInput) {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = "";
    if (file) importQ1BackupFile(file);
    return;
  }
  const select = event.target.closest("select[data-filter]");
  if (!select) return;
  const filter = select.dataset.filter;
  if (filter === "unit") selectUnit(select.value);
  else if (filter === "cap-subject") selectCapSubject(select.value);
  else if (filter === "cap-year") selectCapYear(Number(select.value));
  else if (filter === "paper-subject") selectPaperSubject(select.value);
  else if (filter === "paper-year") selectYear(Number(select.value));
  else if (filter === "focus-view") {
    if (select.value === "overview") selectPaperView("focus");
    else selectPaperUnit(select.value);
  }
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

function selectTrack(track, subject = "", view = "") {
  if (track === "focus") {
    track = "papers";
    view = view || "focus";
  }
  if (track !== "drill" && track !== "cap" && track !== "papers" && track !== "game") return;
  const nextView = track === "papers" ? (view === "focus" || view === "unit" ? view : "year") : "";
  let nextSubject = "";
  if (track === "papers") {
    if (subject) nextSubject = SUBJECTS.some((item) => item.id === subject) ? subject : "math";
    else nextSubject = isPapers() ? state.paperSubject : "math";
    if (nextView !== "year") nextSubject = focusSubject(nextSubject);
  }
  const nextCapSubject = track === "cap"
    ? (subject === "nature" || subject === "social" || subject === "english" || subject === "chinese"
      ? subject
      : (!subject && isCap() ? normalizeCapSubject(state.capSubject) : "math"))
    : "math";
  const samePapers = track === "papers" && nextSubject === state.paperSubject && (
    nextView === "year" ? state.paperView === "year" : nextView === "focus" ? state.paperView === "focus" : state.paperView === "unit"
  );
  invalidateQ1Load();
  setNatureLoadNote("");
  const leavingQ1 = q1SessionActive();
  if (leavingQ1) leaveQ1Session();
  if (track === state.track && (track !== "papers" || samePapers) && (track !== "cap" || nextCapSubject === state.capSubject) && track !== "game") {
    if (leavingQ1 && !isPapers()) renderAll();
    return;
  }
  capSubjectGate.next();
  setNatureLoadNote("");
  if (state.track !== "papers" && state.track !== "game") saveStore();
  const keepId = state.unitId;
  const previousTrack = state.track;
  const previousSubject = state.capSubject;
  state.track = track;
  if (track === "game") {
    leaveQ1Session();
    renderGamePage();
    return;
  }
  if (track === "papers") {
    state.paperSubject = nextSubject;
    const catalog = topicCatalog();
    if (nextView === "year" || !catalog) state.paperView = "year";
    else if (nextView === "unit") state.paperView = "unit";
    else state.paperView = "focus";
    if (state.paperView === "unit" && catalog && !catalog.units[state.paperUnit]) state.paperUnit = catalog.defaultUnit;
    if (state.paperDoc === "listen" && state.paperSubject !== "english") state.paperDoc = "exam";
    renderPapers();
    return;
  }
  ensurePracticeDate();
  if (!Number.isInteger(state.variant) || state.variant < 0) state.variant = 0;
  if (!(state.capYear === 0 || (state.capYear >= 106 && state.capYear <= 115))) state.capYear = 0;
  state.capSubject = normalizeCapSubject(state.capSubject);
  const finishCap = (subjectId) => {
    ensurePracticeDate();
    state.capSubject = normalizeCapSubject(subjectId);
    if (isSocialCap() && state.capYear && !socialApi.socialCapYears().includes(state.capYear)) state.capYear = 0;
    if (isEnglishCap() && state.capYear && !englishApi.englishCapYears().includes(state.capYear)) state.capYear = 0;
    if (isChineseCap() && state.capYear && !chineseApi.chineseCapYears().includes(state.capYear)) state.capYear = 0;
    store = loadStore();
    const keep = units().find((unit) => unit.id === keepId);
    state.unitId = (keep || dayUnit()).id;
    state.variant = store.variant[variantKey()] || 0;
    setNatureLoadNote("");
    renderAll();
  };
  if (track === "cap" && nextCapSubject === "nature" && !natureApi) {
    const reqId = capSubjectGate.next();
    setNatureLoadNote("載入自然科題庫中…");
    ensureNatureBank()
      .then(() => {
        if (!capSubjectGate.isCurrent(reqId) || state.track !== "cap") return;
        finishCap("nature");
      })
      .catch((error) => {
        console.error(error);
        if (!capSubjectGate.isCurrent(reqId)) return;
        state.track = previousTrack;
        state.capSubject = previousSubject;
        store = loadStore();
        if (state.track === "papers") renderPapers();
        else if (state.track === "game") renderGamePage();
        else renderAll();
        setNatureLoadNote("自然科題庫載入失敗，請再試一次", true);
      });
    return;
  }
  if (track === "cap" && nextCapSubject === "social" && !socialApi) {
    const reqId = capSubjectGate.next();
    setNatureLoadNote("載入社會科題庫中…");
    ensureSocialBank()
      .then(() => {
        if (!capSubjectGate.isCurrent(reqId) || state.track !== "cap") return;
        finishCap("social");
      })
      .catch((error) => {
        console.error(error);
        if (!capSubjectGate.isCurrent(reqId)) return;
        state.track = previousTrack;
        state.capSubject = previousSubject;
        store = loadStore();
        if (state.track === "papers") renderPapers();
        else if (state.track === "game") renderGamePage();
        else renderAll();
        setNatureLoadNote("社會科題庫載入失敗，請再試一次", true);
      });
    return;
  }
  if (track === "cap" && nextCapSubject === "english" && !englishApi) {
    const reqId = capSubjectGate.next();
    setNatureLoadNote("載入英文科題庫中…");
    ensureEnglishBank()
      .then(() => {
        if (!capSubjectGate.isCurrent(reqId) || state.track !== "cap") return;
        finishCap("english");
      })
      .catch((error) => {
        console.error(error);
        if (!capSubjectGate.isCurrent(reqId)) return;
        state.track = previousTrack;
        state.capSubject = previousSubject;
        store = loadStore();
        if (state.track === "papers") renderPapers();
        else if (state.track === "game") renderGamePage();
        else renderAll();
        setNatureLoadNote("英文科題庫載入失敗，請再試一次", true);
      });
    return;
  }
  if (track === "cap" && nextCapSubject === "chinese" && !chineseApi) {
    const reqId = capSubjectGate.next();
    setNatureLoadNote("載入國文科題庫中…");
    ensureChineseBank()
      .then(() => {
        if (!capSubjectGate.isCurrent(reqId) || state.track !== "cap") return;
        finishCap("chinese");
      })
      .catch((error) => {
        console.error(error);
        if (!capSubjectGate.isCurrent(reqId)) return;
        state.track = previousTrack;
        state.capSubject = previousSubject;
        store = loadStore();
        if (state.track === "papers") renderPapers();
        else if (state.track === "game") renderGamePage();
        else renderAll();
        setNatureLoadNote("國文科題庫載入失敗，請再試一次", true);
      });
    return;
  }
  if (track === "cap") finishCap(nextCapSubject);
  else {
    ensurePracticeDate();
    store = loadStore();
    const keep = units().find((unit) => unit.id === keepId);
    state.unitId = (keep || dayUnit()).id;
    state.variant = store.variant[variantKey()] || 0;
    renderAll();
  }
}

async function selectCapSubject(subject) {
  if (!isCap()) return;
  invalidateQ1Load();
  if (q1SessionActive()) leaveQ1Session();
  const next = normalizeCapSubject(subject);
  if (next === state.capSubject) {
    capSubjectGate.next();
    setNatureLoadNote("");
    return;
  }
  const reqId = capSubjectGate.next();
  if (next === "nature") {
    setNatureLoadNote("載入自然科題庫中…");
    try {
      await ensureNatureBank();
    } catch (error) {
      console.error(error);
      if (!capSubjectGate.isCurrent(reqId) || state.track !== "cap") return;
      setNatureLoadNote("自然科題庫載入失敗，請再試一次", true);
      renderFilterBar();
      return;
    }
    if (!capSubjectGate.isCurrent(reqId) || state.track !== "cap") return;
  }
  if (next === "social") {
    setNatureLoadNote("載入社會科題庫中…");
    try {
      await ensureSocialBank();
    } catch (error) {
      console.error(error);
      if (!capSubjectGate.isCurrent(reqId) || state.track !== "cap") return;
      setNatureLoadNote("社會科題庫載入失敗，請再試一次", true);
      renderFilterBar();
      return;
    }
    if (!capSubjectGate.isCurrent(reqId) || state.track !== "cap") return;
  }
  if (next === "english") {
    setNatureLoadNote("載入英文科題庫中…");
    try {
      await ensureEnglishBank();
    } catch (error) {
      console.error(error);
      if (!capSubjectGate.isCurrent(reqId) || state.track !== "cap") return;
      setNatureLoadNote("英文科題庫載入失敗，請再試一次", true);
      renderFilterBar();
      return;
    }
    if (!capSubjectGate.isCurrent(reqId) || state.track !== "cap") return;
  }
  if (next === "chinese") {
    setNatureLoadNote("載入國文科題庫中…");
    try {
      await ensureChineseBank();
    } catch (error) {
      console.error(error);
      if (!capSubjectGate.isCurrent(reqId) || state.track !== "cap") return;
      setNatureLoadNote("國文科題庫載入失敗，請再試一次", true);
      renderFilterBar();
      return;
    }
    if (!capSubjectGate.isCurrent(reqId) || state.track !== "cap") return;
  }
  saveStore();
  ensurePracticeDate();
  state.capSubject = next;
  state.capYear = 0;
  store = loadStore();
  state.unitId = dayUnit().id;
  state.variant = store.variant[variantKey()] || 0;
  setNatureLoadNote("");
  renderAll();
}

function selectPaperSubject(subject) {
  if (!isPapers()) return;
  const next = isFocusSection()
    ? focusSubject(subject)
    : (SUBJECTS.some((item) => item.id === subject) ? subject : "math");
  if (next === state.paperSubject) return;
  state.paperSubject = next;
  const catalog = topicCatalog();
  if (!catalog) state.paperView = "year";
  else if (state.paperView === "unit" && !catalog.units[state.paperUnit]) {
    state.paperView = "focus";
    state.paperUnit = catalog.defaultUnit;
  }
  if (state.paperDoc === "listen" && state.paperSubject !== "english") state.paperDoc = "exam";
  renderPapers();
}

function selectYear(year) {
  if (!PAPERS.some((paper) => paper.year === year)) return;
  state.paperYear = year;
  renderPapers();
}

function selectPaperDoc(doc) {
  if (doc !== "exam" && doc !== "key" && doc !== "listen") return;
  if (!paperFile(paperByYear(state.paperYear), state.paperSubject, doc)) return;
  state.paperDoc = doc;
  renderPapers();
}

function selectPaperView(view) {
  if (view !== "year" && view !== "unit" && view !== "focus") return;
  if (view !== "year" && !topicCatalog()) return;
  state.paperView = view;
  preferEnglishReadingInUnit();
  renderPapers();
}

function selectPaperUnit(unit) {
  const catalog = topicCatalog();
  if (!catalog?.units[unit]) return;
  state.paperView = "unit";
  state.paperUnit = unit;
  const rows = catalog.itemsByUnit(unit);
  state.paperYear = rows[0]?.year || state.paperYear;
  state.paperFocus = rows[0]?.label || "";
  preferEnglishReadingInUnit();
  renderPapers();
}

function selectPaperItem(year, label) {
  if (!PAPERS.some((paper) => paper.year === year)) return;
  state.paperView = "unit";
  state.paperYear = year;
  state.paperFocus = label;
  preferEnglishReadingInUnit();
  renderPapers();
  document.getElementById("paper-panel")?.scrollIntoView({ block: "start" });
}

function selectUnit(unitId) {
  if (!units().some((unit) => unit.id === unitId)) return;
  invalidateQ1Load();
  if (q1SessionActive()) leaveQ1Session();
  ensurePracticeDate();
  state.unitId = unitId;
  state.variant = store.variant[variantKey()] || 0;
  renderAll();
}

function selectCapYear(year) {
  if (!isCap()) return;
  invalidateQ1Load();
  if (q1SessionActive()) leaveQ1Session();
  ensurePracticeDate();
  const allowed = currentCapYears();
  state.capYear = allowed.includes(year) ? year : 0;
  state.variant = store.variant[variantKey()] || 0;
  renderAll();
}

function chooseOption(trigger) {
  const card = trigger.closest(".card");
  if (!card) return;
  if (q1SessionActive() && currentGameSetGraded() && !q1Restoring) return;
  const letter = trigger.dataset.choice;
  card.dataset.choice = letter;
  card.dataset.status = "";
  card.dataset.q1Logged = "";
  card.classList.remove("is-revenge-ok");
  card.querySelector(".feedback").textContent = "";
  for (const button of card.querySelectorAll(".choice")) {
    const selected = button.dataset.choice === letter;
    button.classList.toggle("is-selected", selected);
    button.classList.remove("is-wrong", "is-key");
    button.setAttribute("aria-pressed", selected ? "true" : "false");
  }
  saveDrafts();
  paintProgress();
}

function shiftDate(amount) {
  invalidateQ1Load();
  if (q1SessionActive()) leaveQ1Session();
  const next = addDays(ensurePracticeDate(), amount);
  if (amount > 0 && next > todayIso()) return;
  state.date = next;
  state.unitId = dayUnit().id;
  state.variant = store.variant[variantKey()] || 0;
  renderAll();
}

function goToday() {
  invalidateQ1Load();
  if (q1SessionActive()) leaveQ1Session();
  state.date = todayIso();
  state.unitId = dayUnit().id;
  state.variant = store.variant[variantKey()] || 0;
  renderAll();
}

function shiftVariant(amount) {
  invalidateQ1Load();
  if (q1SessionActive()) leaveQ1Session();
  if (isCap() && amount > 0 && currentCapPool(state.unitId, state.capYear).length <= 10) return;
  state.variant = Math.max(0, state.variant + amount);
  renderAll();
}

function cardAnswerValue(card) {
  if (card.dataset.choice) return card.dataset.choice;
  const input = card.querySelector("input");
  return input ? input.value : "";
}

function checkCard(card) {
  if (!card) return null;
  if (q1SessionActive()) return null;
  const index = Number(card.dataset.index);
  const problem = state.problems[index];
  return applyCheck(card, problem, cardAnswerValue(card), true);
}

function judgeAnswer(problem, value) {
  if (problem.answer?.kind === "choice") {
    if (!value) return { ok: false, feedback: "先選一個選項。" };
    const ok = String(value).trim().toUpperCase() === problem.answer.letter;
    return { ok, feedback: ok ? "" : "不是這個選項。" };
  }
  return checkAnswer(problem.answer, value);
}

function applyCheck(card, problem, value, persist) {
  const result = judgeAnswer(problem, value);
  if (problem.answer?.kind === "choice" && !value) {
    card.dataset.status = "";
    card.querySelector(".feedback").textContent = result.feedback;
    return result;
  }
  card.dataset.status = result.ok ? "ok" : "bad";
  card.querySelector(".feedback").textContent = result.ok ? "答對了。" : result.feedback;
  if (state.q1RevengeActive && result.ok && problem?.q1Key && q1Store.wrongBank?.[problem.q1Key]?.masteredAt) {
    card.classList.add("is-revenge-ok");
    card.querySelector(".feedback").textContent = "復仇成功！已從待復仇清單消滅";
  }
  if (problem.answer?.kind === "choice") {
    for (const button of card.querySelectorAll(".choice")) {
      const letter = button.dataset.choice;
      button.classList.toggle("is-key", result.ok && letter === problem.answer.letter);
      button.classList.toggle("is-wrong", !result.ok && letter === value);
    }
  }
  if (persist) {
    const recorded = recordQ1PracticeFromCheck(card, problem, value, result);
    if (recorded?.mastered && state.q1RevengeActive) {
      card.classList.add("is-revenge-ok");
      card.querySelector(".feedback").textContent = "復仇成功！已從待復仇清單消滅";
    }
    if (recorded?.notices?.length) {
      const extra = recorded.notices.filter((text) => text !== "復仇成功！已從待復仇清單消滅" || !state.q1RevengeActive);
      if (extra.length) q1Notices = [...q1Notices, ...extra];
    }
    saveDrafts();
    paintProgress();
    if (state.q1RevengeActive) paintRevengeDisplay();
    else if (isGame() && !state.q1Active) renderGamePage();
  }
  return result;
}

function checkAll() {
  if (q1SessionActive()) {
    batchCheckGameSet();
    return;
  }
  let firstBad = null;
  for (const card of problemsEl.querySelectorAll(".card")) {
    const result = checkCard(card);
    if (result && !result.ok && !firstBad) firstBad = card;
  }
  if (firstBad) firstBad.scrollIntoView({ block: "center" });
}

function toggleReveal(card) {
  if (!card || q1SessionActive()) return;
  const reveal = card.querySelector(".reveal");
  if (!reveal) return;
  const open = card.classList.toggle("is-open");
  reveal.textContent = open ? "收起詳解" : "看詳解";
  saveOpen();
}

function saveDrafts() {
  const values = [...problemsEl.querySelectorAll(".card")].map((card) => cardAnswerValue(card));
  if (state.q1RevengeActive) {
    if (q1Restoring) return;
    state.revengeAnswers = values;
    state.revengeChecked = state.q1RevengeGraded
      ? values.map(() => true)
      : [...problemsEl.querySelectorAll(".card")].map((card) => card.dataset.status === "ok" || card.dataset.status === "bad" || card.dataset.status === "skip");
    return;
  }
  if (state.q1Active) {
    if (q1Restoring) return;
    persistQ1Answers(values);
    return;
  }
  store.drafts[draftKey()] = values;
  saveStore();
}

function saveOpen() {
  if (state.q1Active || state.q1RevengeActive) return;
  store.open[draftKey()] = [...problemsEl.querySelectorAll(".card")].map((card) => card.classList.contains("is-open"));
  saveStore();
}

function paintProgress() {
  if (state.q1RevengeActive) {
    if (q1Restoring) return;
    paintRevengeDisplay();
    return;
  }
  if (state.q1Active) {
    if (q1Restoring) return;
    paintQ1Progress();
    return;
  }
  const score = document.getElementById("score");
  const streak = document.getElementById("streak");
  if (!score || !streak) return;
  const cards = [...problemsEl.querySelectorAll(".card")];
  const correct = cards.filter((card) => card.dataset.status === "ok").length;
  const total = cards.length;
  const scheduled = dayUnit().id === state.unitId;
  const daily = scheduled && !(isCap() && state.capYear);
  if (daily && total > 0 && correct === total) store.done[state.date] = true;
  saveStore();
  if (!total) score.textContent = "";
  else if (correct === total && daily && total === 10) {
    score.textContent = state.date === todayIso()
      ? (isCap() ? "十題都對了。今天的主題完成。" : "十題都對了。今天的單元完成。")
      : (isCap() ? "十題都對了。這一天的主題完成。" : "十題都對了。這一天的單元完成。");
  } else if (correct === total && daily) {
    score.textContent = state.date === todayIso()
      ? `${total} 題都對了。今天的主題完成。`
      : `${total} 題都對了。這一天的主題完成。`;
  } else if (correct === total && total === 10) score.textContent = "這組十題都對了。";
  else if (correct === total) score.textContent = `這 ${total} 題都對了。`;
  else score.textContent = `答對 ${correct}／${total}`;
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
  main.append(top);
  if (problem.answer?.kind === "choice") {
    appendQuestionBody(main, problem, true, false);
    main.append(optionList(problem, false));
    item.append(main);
    return item;
  }
  const stem = document.createElement("div");
  stem.className = "stem";
  typeset(stem, problem.stem, true);
  main.append(stem);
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
  const label = document.createElement("p");
  label.className = "pdf-answer-label";
  label.textContent = "答案";
  const answer = document.createElement("div");
  answer.className = "pdf-answer";
  const steps = stepList(problem, "pdf-steps", "pdf-step-text", "pdf-step-math");
  if (problem.answer?.kind === "choice") {
    const body = document.createElement("div");
    appendQuestionBody(body, problem, false, false);
    typesetRich(answer, `(${problem.answer.letter}) ${problem.options[problem.answer.letter]}`);
    item.append(top, body, optionList(problem, true), label, answer, steps);
    return item;
  }
  const stem = document.createElement("div");
  stem.className = "stem";
  typeset(stem, problem.stem, false);
  typeset(answer, problem.answer.latex, true);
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

function compactPdfCard(card, limit) {
  const figures = [...card.querySelectorAll(".figure")];
  const illustrated = isEnglishCap() || isChineseCap();
  const floor = illustrated ? 360 : 52;
  const fallback = illustrated ? 560 : 132;
  let guard = 0;
  while (card.offsetHeight > limit && guard < 10) {
    card.classList.add("pdf-compact");
    for (const image of figures) {
      const current = image.getBoundingClientRect().height || fallback;
      image.style.maxHeight = `${Math.max(floor, Math.floor(current * 0.78))}px`;
    }
    guard += 1;
  }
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

async function buildQuestionPages(root) {
  const gauge = document.createElement("div");
  gauge.className = "pdf-page pdf-questions";
  root.append(gauge);
  const banner = pdfBanner("questions");
  const running = document.createElement("p");
  running.className = "pdf-run";
  running.textContent = `${currentUnit().name}　題目　續`;
  const footer = pdfFooter("題目");
  const cards = state.problems.map((problem, index) => questionItem(problem, index));
  let source = null;
  if (isCap()) source = pdfSourceNote();
  const bannerHeight = blockHeight(banner, gauge);
  const runHeight = blockHeight(running, gauge);
  const footerHeight = blockHeight(footer, gauge) + (source ? blockHeight(source, gauge) : 0);
  const cardLimit = PDF_PAGE_H - bannerHeight - footerHeight - 8;
  for (const card of cards) gauge.append(card);
  await waitForImages(gauge);
  const heights = cards.map((card) => {
    compactPdfCard(card, cardLimit);
    return card.offsetHeight;
  });
  for (const card of cards) card.remove();
  gauge.remove();
  const groups = packPdfPages(heights, bannerHeight, runHeight, footerHeight);
  const total = state.problems.length;
  return groups.map((indexes, pageIndex) => {
    const page = document.createElement("div");
    page.className = "pdf-page pdf-questions";
    page.append(pageIndex === 0 ? banner : running.cloneNode(true));
    for (const index of indexes) page.append(cards[index]);
    const last = pageIndex === groups.length - 1;
    if (last && source) page.append(source);
    page.append(pdfFooter(last
      ? `題目　共 ${total} 題　${pageIndex + 1}／${groups.length}　解答從下一頁開始`
      : `題目　${pageIndex + 1}／${groups.length}`));
    return page;
  });
}

async function buildAnswerPages(root) {
  const gauge = document.createElement("div");
  gauge.className = "pdf-page pdf-answers";
  root.append(gauge);
  const banner = pdfBanner("answers");
  const running = document.createElement("p");
  running.className = "pdf-run";
  running.textContent = `${currentUnit().name}　解答　續`;
  const footer = pdfFooter("解答");
  const cards = state.problems.map((problem, index) => answerItem(problem, index));
  let source = null;
  if (isCap()) source = pdfSourceNote();
  const bannerHeight = blockHeight(banner, gauge);
  const runHeight = blockHeight(running, gauge);
  const footerHeight = blockHeight(footer, gauge) + (source ? blockHeight(source, gauge) : 0);
  const cardLimit = PDF_PAGE_H - bannerHeight - footerHeight - 8;
  for (const card of cards) gauge.append(card);
  await waitForImages(gauge);
  const heights = cards.map((card) => {
    compactPdfCard(card, cardLimit);
    return card.offsetHeight;
  });
  for (const card of cards) card.remove();
  gauge.remove();
  const groups = packPdfPages(heights, bannerHeight, runHeight, footerHeight);
  return groups.map((indexes, pageIndex) => {
    const page = document.createElement("div");
    page.className = "pdf-page pdf-answers";
    page.append(pageIndex === 0 ? banner : running.cloneNode(true));
    for (const index of indexes) page.append(cards[index]);
    const last = pageIndex === groups.length - 1;
    if (last && source) page.append(source);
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

function waitForImages(root) {
  const images = [...root.querySelectorAll("img")];
  return Promise.all(images.map((image) => new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    const timer = setTimeout(finish, 4000);
    const ready = () => {
      clearTimeout(timer);
      if (typeof image.decode === "function" && image.naturalWidth > 0) {
        image.decode().then(finish, finish);
        return;
      }
      finish();
    };
    if (image.complete && image.naturalWidth > 0) {
      ready();
      return;
    }
    image.addEventListener("load", () => {
      if (image.naturalWidth > 0) ready();
      else finish();
    }, { once: true });
    image.addEventListener("error", () => {
      clearTimeout(timer);
      finish();
    }, { once: true });
  })));
}

async function renderWorksheetPdf() {
  await document.fonts.ready;
  const root = document.createElement("div");
  root.className = "pdf-root";
  root.setAttribute("aria-hidden", "true");
  document.body.append(root);
  try {
    const questions = await buildQuestionPages(root);
    for (const page of questions) root.append(page);
    const answers = await buildAnswerPages(root);
    for (const page of answers) root.append(page);
    await waitForImages(root);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
    let first = true;
    for (const page of questions) {
      await addPdfPage(pdf, page, first);
      first = false;
    }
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

function setFilter(selector, value) {
  const node = document.querySelector(selector);
  assert(node, `missing ${selector}`);
  node.value = value;
  node.dispatchEvent(new Event("change", { bubbles: true }));
}

async function waitFor(predicate, message, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (predicate()) return;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(message);
}

function navLabels() {
  return [...document.querySelectorAll(".site-nav a")].map((node) => node.textContent);
}

async function runSelftest() {
  const box = document.getElementById("selftest");
  const openedOn = state.date;
  const openedUnit = state.unitId;
  try {
    assert(openedUnit === unitForDate(openedOn).id, "opened unit is not the day's unit");
    assert(unitForDate("2026-11-12").id === "intfrac", "2026-11-12 should be 整數與分數");
    assert(navLabels().join(",") === "基本功,單元會考,重點整理,歷屆試題,刷題遊戲", `nav ${navLabels().join(",")}`);
    assert(document.querySelectorAll(".site-nav a").length === 5, "five nav items");
    assert(document.getElementById("nav-game").textContent === "刷題遊戲", "nav game");
    assert(!document.querySelector("#q1-daily .q1-title") && document.getElementById("q1-daily").hidden, "drill hides q1");
    assert(!document.getElementById("rail"), "rail removed");
    assert(document.getElementById("nav-drill").classList.contains("is-active"), "nav drill active");
    assert(document.querySelector("#filter-unit"), "drill unit select");
    assert(document.querySelectorAll("#filter-unit optgroup").length === 5, "drill grades");
    assert([...document.querySelectorAll("#filter-unit option")].some((option) => /（今日）|（當日）/.test(option.textContent)), "drill today mark");
    assert(problemsEl.querySelectorAll(".card").length === 10, "card count");
    const labels = [...problemsEl.querySelectorAll(".diff")].map((node) => node.textContent).join(",");
    assert(labels === "基礎,基礎,中等,中等,中等,中等,中等,中等,進階,進階", `difficulty ${labels}`);
    assert(document.querySelector("#mast h1").textContent === "會考練功房", "brand heading");
    assert(document.title.includes("會考練功房"), "brand title");
    assert(document.querySelector("#mast .brand-tagline").textContent.includes("國中數學基本功"), "brand tagline");
    assert(document.querySelector("#mast .page-heading").textContent === currentUnit().name, "heading");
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
    pdfButton.click();
    await waitFor(() => {
      const status = document.getElementById("pdf-status");
      return status && (status.textContent.includes("PDF 已下載") || status.classList.contains("is-error"));
    }, "pdf download timeout", 45000);
    assert(document.getElementById("pdf-status").textContent.includes("PDF 已下載"), document.getElementById("pdf-status").textContent);

    const before = state.problems.map((problem) => problem.stem).join("\n");
    const variantBefore = state.variant;
    document.querySelector("[data-action='reshuffle']").click();
    assert(state.variant === variantBefore + 1, "variant");
    assert(state.problems.map((problem) => problem.stem).join("\n") !== before, "reshuffle stems");
    assert(problemsEl.querySelectorAll(".card").length === 10, "reshuffle count");
    assert(document.querySelector("[data-action='prev-set']"), "prev set");

    setFilter("#filter-unit", "quad");
    assert(state.unitId === "quad", "unit switch");
    assert(document.querySelector("#filter-unit").value === "quad", "unit select synced");
    assert(document.querySelector("#mast .page-heading").textContent === "一元二次方程式", "quad heading");
    assert(problemsEl.querySelectorAll(".card").length === 10, "quad count");
    assert(problemsEl.querySelectorAll(".stem .katex").length === 10, "quad katex");

    document.querySelector("#nav-cap").click();
    assert(state.track === "cap", "cap track");
    assert(document.getElementById("q1-daily").hidden, "cap hides q1");
    assert(document.getElementById("nav-cap").textContent === "單元會考", "nav cap");
    assert(document.getElementById("nav-cap").classList.contains("is-active"), "nav cap active");
    assert(document.querySelector(".kicker").textContent === "國中會考數學", "cap heading");
    assert(document.querySelector("#filter-subject").value === "math", "cap math subject");
    assert(document.querySelectorAll("#filter-unit optgroup").length === 4, "cap domains");
    assert(document.querySelectorAll("#filter-unit option").length === 34, "cap units");
    assert(document.querySelector("#filter-year").options.length === 11, "cap years");
    assert([...document.querySelectorAll("#filter-unit option")].some((option) => /（今日）|（當日）/.test(option.textContent)), "cap today mark");
    const capCards = [...problemsEl.querySelectorAll(".card")];
    assert(capCards.length >= 1 && capCards.length <= 10, "cap cards");
    const capLabels = capCards.map((card) => card.querySelector(".diff").textContent);
    assert(capLabels.every((label) => label === "基本" || label === "進階"), `cap ${capLabels.join(",")}`);
    if (capCards.length === 10) {
      const basic = capLabels.filter((label) => label === "基本").length;
      const advanced = capLabels.filter((label) => label === "進階").length;
      assert(basic === 6 && advanced === 4, `cap mix ${capLabels.join(",")}`);
    }
    assert(document.querySelector(".source").textContent.includes("心測中心"), "cap source");
    assert(document.querySelector(".source").textContent.includes("僅供個人學習練習使用"), "cap use");
    assert(document.querySelector(".source").textContent.includes("第三方文章、詩詞、圖表、漫畫、插畫及攝影照片"), "cap third party");
    assert(document.querySelector(".source").textContent.includes("https://github.com/morrislin1114/school-math/issues/new"), "cap takedown");
    assert(document.querySelector(".source").textContent.includes("接獲權利人通知後將立即移除相關引文或附圖"), "cap takedown action");
    assert(document.getElementById("site-footer").textContent.includes("本站程式碼與原創詳解"), "footer rights scope");
    const citation = document.querySelector(".citation").textContent;
    assert(/^\(\d{3}年，第[一二三四五六七八九十]+題\)$/.test(citation), `citation ${citation}`);
    assert(!citation.includes("一十"), "citation tens");
    assert(document.querySelectorAll(".choice").length >= 4, "cap choices");
    const capCard = capCards[0];
    const capLetter = state.problems[0].answer.letter;
    capCard.querySelector(`[data-choice='${capLetter}']`).click();
    capCard.querySelector("[data-action='check']").click();
    assert(capCard.dataset.status === "ok", "cap correct");
    setFilter("#filter-year", "115");
    assert(state.capYear === 115, "cap year 115");
    setFilter("#filter-unit", "circle");
    assert(state.unitId === "circle", "cap unit circle");
    document.querySelector("[data-action='today']").click();
    assert(state.date === todayIso(), "cap today date");
    assert(state.unitId === dayUnit().id, "cap today unit");

    setFilter("#filter-subject", "nature");
    await waitFor(() => state.capSubject === "nature" && problemsEl.querySelectorAll(".card").length >= 1, "nature cap load");
    assert(document.querySelector(".kicker").textContent === "國中會考自然", "nature cap heading");
    assert(document.querySelector("#filter-subject").value === "nature", "nature subject select");
    assert(document.querySelectorAll("#filter-unit optgroup").length === 5, "nature domains");
    assert(document.querySelectorAll("#filter-unit option").length === 33, "nature units");
    assert(document.querySelector(".source").textContent.includes("自然科"), "nature source");
    const natureCards = [...problemsEl.querySelectorAll(".card")];
    assert(natureCards.length >= 1 && natureCards.length <= 10, "nature cards");
    const natureCard = natureCards[0];
    natureCard.querySelector(`[data-choice='${state.problems[0].answer.letter}']`).click();
    natureCard.querySelector("[data-action='check']").click();
    assert(natureCard.dataset.status === "ok", "nature correct");

    setFilter("#filter-subject", "social");
    await waitFor(() => state.capSubject === "social" && problemsEl.querySelectorAll(".card").length >= 1, "social cap load");
    assert(document.querySelector(".kicker").textContent === "國中會考社會", "social cap heading");
    assert(document.querySelector("#filter-subject").value === "social", "social subject select");
    assert(document.querySelectorAll("#filter-unit optgroup").length === 3, "social domains");
    assert(document.querySelectorAll("#filter-unit option").length === 29, "social units");
    assert(document.querySelector("#filter-year").options.length === 11, "social years");
    assert([...document.querySelector("#filter-year").options].map((option) => option.textContent).join(",") === "各年,115年,114年,113年,112年,111年,110年,109年,108年,107年,106年", "social year labels");
    assert(document.querySelector(".source").textContent.includes("社會科"), "social source");
    const socialCards = [...problemsEl.querySelectorAll(".card")];
    assert(socialCards.length >= 1 && socialCards.length <= 10, "social cards");
    const socialCitation = document.querySelector(".citation").textContent;
    assert(/^\(\d{3}年，第[一二三四五六七八九十]+題\)$/.test(socialCitation), `social citation ${socialCitation}`);
    const socialCard = socialCards[0];
    socialCard.querySelector(`[data-choice='${state.problems[0].answer.letter}']`).click();
    socialCard.querySelector("[data-action='check']").click();
    assert(socialCard.dataset.status === "ok", "social correct");
    setFilter("#filter-year", "115");
    assert(state.capYear === 115, "social year 115");
    setFilter("#filter-year", "0");
    assert(state.capYear === 0, "social year all");
    setFilter("#filter-unit", "law");
    assert(state.unitId === "law", "social unit law");
    assert(problemsEl.querySelectorAll(".card").length >= 1, "social law cards");

    setFilter("#filter-subject", "english");
    await waitFor(() => state.capSubject === "english" && problemsEl.querySelectorAll(".card").length >= 1, "english cap load");
    assert(document.querySelector(".kicker").textContent === "國中會考英文", "english cap heading");
    assert(document.querySelector("#filter-subject").value === "english", "english subject select");
    assert(document.querySelectorAll("#filter-unit optgroup").length === 4, "english domains");
    assert(document.querySelectorAll("#filter-unit option").length === 21, "english units");
    assert(document.querySelector("#filter-year").options.length === 11, "english years");
    assert([...document.querySelector("#filter-year").options].map((option) => option.textContent).join(",") === "各年,115年,114年,113年,112年,111年,110年,109年,108年,107年,106年", "english year labels");
    assert(document.querySelector(".source").textContent.includes("英語科閱讀"), "english source");
    assert(document.querySelector(".blurb").textContent.includes("收錄閱讀測驗（不含聽力音檔，聽力題本可於「歷屆試題」檢視）"), "english listening blurb");
    const englishCards = [...problemsEl.querySelectorAll(".card")];
    assert(englishCards.length >= 1 && englishCards.length <= 10, "english cards");
    const englishCitation = document.querySelector(".citation").textContent;
    assert(/^\(\d{3}年，第[一二三四五六七八九十]+題\)$/.test(englishCitation), `english citation ${englishCitation}`);
    const englishCard = englishCards[0];
    englishCard.querySelector(`[data-choice='${state.problems[0].answer.letter}']`).click();
    englishCard.querySelector("[data-action='check']").click();
    assert(englishCard.dataset.status === "ok", "english correct");
    setFilter("#filter-year", "115");
    assert(state.capYear === 115, "english year 115");
    setFilter("#filter-unit", "eread");
    assert(state.unitId === "eread", "english unit eread");
    assert(problemsEl.querySelectorAll(".card").length >= 1, "english eread cards");
    assert([...document.querySelectorAll("#filter-unit option")].some((option) => option.value === "epoem"), "english shows epoem");

    setFilter("#filter-subject", "chinese");
    await waitFor(() => state.capSubject === "chinese" && problemsEl.querySelectorAll(".card").length >= 1, "chinese cap load");
    assert(document.querySelector(".kicker").textContent === "國中會考國文", "chinese cap heading");
    assert(document.querySelector("#filter-subject").value === "chinese", "chinese subject select");
    assert(document.querySelectorAll("#filter-unit optgroup").length === 2, "chinese domains");
    assert(document.querySelectorAll("#filter-unit option").length === 15, "chinese units");
    assert([...document.querySelectorAll("#filter-unit option")].some((option) => option.value === "rhetoric"), "chinese shows rhetoric");
    assert(document.querySelector("#filter-year").options.length === 11, "chinese years");
    assert([...document.querySelector("#filter-year").options].map((option) => option.textContent).join(",") === "各年,115年,114年,113年,112年,111年,110年,109年,108年,107年,106年", "chinese year labels");
    assert(document.querySelector(".source").textContent.includes("國文科"), "chinese source");
    const chineseCards = [...problemsEl.querySelectorAll(".card")];
    assert(chineseCards.length >= 1 && chineseCards.length <= 10, "chinese cards");
    const chineseCitation = document.querySelector(".citation").textContent;
    assert(/^\(\d{3}年，第[一二三四五六七八九十]+題\)$/.test(chineseCitation), `chinese citation ${chineseCitation}`);
    const chineseCard = chineseCards[0];
    chineseCard.querySelector(`[data-choice='${state.problems[0].answer.letter}']`).click();
    chineseCard.querySelector("[data-action='check']").click();
    assert(chineseCard.dataset.status === "ok", "chinese correct");
    setFilter("#filter-year", "115");
    assert(state.capYear === 115, "chinese year 115");
    setFilter("#filter-unit", "classical");
    assert(state.unitId === "classical", "chinese unit classical");
    assert(problemsEl.querySelectorAll(".card").length >= 1, "chinese classical cards");

    document.querySelector("#nav-drill").click();
    assert(state.track === "drill", "back to drill");
    assert(document.getElementById("nav-drill").classList.contains("is-active"), "nav drill active");
    assert(document.querySelector(".diff").textContent === "基礎", "drill label restored");

    document.querySelector("#nav-papers").click();
    assert(state.track === "papers", "papers track");
    assert(document.getElementById("q1-daily").hidden, "papers hides q1");
    assert(document.getElementById("nav-papers").textContent === "歷屆試題", "nav papers");
    assert(document.getElementById("nav-papers").classList.contains("is-active"), "nav papers active");
    assert(document.querySelector("#filter-subject").options.length === 6, "paper subjects");
    assert(document.querySelector("#filter-year").options.length === 10, "paper years");
    assert(document.querySelector(".paper-frame").getAttribute("src").includes("/preview"), "paper frame");
    assert(document.querySelector(".topic-row").textContent.includes("二元一次聯立方程式"), "115 q1 unit");
    setFilter("#filter-year", "106");
    assert(document.querySelector("#mast .page-heading").textContent === "106年數學科", "106 heading");
    assert(document.querySelector(".topic-row").textContent.includes("整數與分數的四則運算"), "106 q1 unit");
    document.querySelector("[data-doc='key']").click();
    assert(document.querySelector(".paper-frame").title.includes("參考答案"), "answer frame");

    document.querySelector("#nav-focus").click();
    assert(document.getElementById("nav-focus").classList.contains("is-active"), "nav focus active");
    assert(document.getElementById("q1-daily").hidden, "focus hides q1");
    assert(document.querySelector("#filter-subject").options.length === 5, "focus subjects");
    assert(![...document.querySelector("#filter-subject").options].some((option) => option.value === "writing"), "focus hides writing");
    assert(document.querySelector("#filter-view").value === "overview", "focus overview");
    assert(document.querySelector("#mast .page-heading").textContent === "十年考試重點", "focus heading");
    assert(document.querySelector(".focus-table [data-unit='quadfn']").closest("tr").textContent.includes("10"), "quadfn every year");
    assert(document.querySelector(".focus-table [data-unit='angle']").closest("tr").textContent.includes("22"), "angle count");
    assert(document.getElementById("paper-panel").hidden, "focus hides pdf");
    document.querySelector(".focus-table [data-unit='circle']").click();
    assert(document.querySelector("#mast .page-heading").textContent === "圓", "circle unit heading");
    assert(document.querySelector("#filter-view").value === "circle", "focus select synced");
    assert(document.querySelectorAll("[data-action='paper-item']").length === 20, "circle items");
    assert(document.querySelector("[data-action='paper-item']").textContent.includes("115年"), "circle year");
    assert([...document.querySelectorAll("a")].some((node) => node.textContent.includes("練這個單元")), "math unit practice link");
    setFilter("#filter-view", "overview");
    assert(document.querySelector("#mast .page-heading").textContent === "十年考試重點", "back to focus overview");

    setFilter("#filter-subject", "english");
    assert(document.querySelector("#mast .page-heading").textContent === "十年考試重點", "english focus heading");
    assert(document.querySelector(".kicker").textContent.includes("英文閱讀"), "english focus kicker");
    assert(document.querySelector(".blurb").textContent.includes("420"), "english total");
    assert(document.querySelector(".blurb").textContent.includes("聽力"), "english listening note");
    assert(document.querySelectorAll(".focus-table tr").length === 18, "english focus rows");
    assert(document.getElementById("paper-panel").hidden, "english focus hides pdf");
    document.querySelector(".focus-table [data-unit='eread']").click();
    assert(document.querySelector("#mast .page-heading").textContent === "篇章閱讀", "english unit heading");
    assert(document.querySelector("#filter-view").value === "eread", "english unit select");
    const englishPractice = [...document.querySelectorAll("a")].find((node) => node.textContent.includes("練這個單元"));
    assert(englishPractice, "english eread has practice link");
    assert(englishPractice.getAttribute("href").includes("subject=english&unit=eread"), "english eread practice href");
    assert(document.querySelectorAll("[data-action='paper-item']").length === 107, "eread items");
    setFilter("#filter-view", "epoem");
    assert(document.querySelector("#mast .page-heading").textContent === "詩歌", "english epoem heading");
    const epoemPractice = [...document.querySelectorAll("a")].find((node) => node.textContent.includes("練這個單元"));
    assert(epoemPractice, "english epoem has practice link");
    assert(epoemPractice.getAttribute("href").includes("subject=english&unit=epoem"), "english epoem practice href");
    setFilter("#filter-view", "eread");
    assert(!document.getElementById("paper-panel").hidden, "english unit shows pdf");
    assert(location.search.includes("view=unit"), "english unit url");
    assert(!document.querySelector("[data-doc='listen']"), "english unit hides listen");
    document.querySelector("[data-doc='exam']").click();
    assert(document.querySelector(".paper-frame").title.includes("閱讀"), "english unit reading pdf");

    setFilter("#filter-subject", "chinese");
    if (document.querySelector("#filter-view").value !== "overview") setFilter("#filter-view", "overview");
    assert(document.querySelector("#mast .page-heading").textContent === "十年考試重點", "chinese focus heading");
    assert(document.querySelector(".kicker").textContent.includes("國文科"), "chinese focus kicker");
    assert(document.querySelector(".blurb").textContent.includes("450"), "chinese total");
    assert(document.querySelector(".focus-table [data-unit='modern']").closest("tr").textContent.includes("150"), "modern count");
    document.querySelector(".focus-table [data-unit='classical']").click();
    assert(document.querySelector("#mast .page-heading").textContent === "文言文閱讀", "chinese unit heading");
    assert(document.querySelectorAll("[data-action='paper-item']").length === 98, "classical items");
    const chinesePractice = [...document.querySelectorAll("a")].find((node) => node.textContent.includes("練這個單元"));
    assert(chinesePractice, "chinese classical has practice link");
    assert(chinesePractice.getAttribute("href").includes("subject=chinese&unit=classical"), "chinese classical practice href");
    setFilter("#filter-view", "rhetoric");
    assert(document.querySelector("#mast .page-heading").textContent === "修辭", "chinese rhetoric heading");
    const rhetoricPractice = [...document.querySelectorAll("a")].find((node) => node.textContent.includes("練這個單元"));
    assert(rhetoricPractice, "chinese rhetoric has practice link");
    assert(rhetoricPractice.getAttribute("href").includes("subject=chinese&unit=rhetoric"), "chinese rhetoric practice href");

    setFilter("#filter-subject", "nature");
    if (document.querySelector("#filter-view").value !== "overview") setFilter("#filter-view", "overview");
    assert(document.querySelector("#mast .page-heading").textContent === "十年考試重點", "nature focus heading");
    assert(document.querySelector(".kicker").textContent.includes("自然科"), "nature focus kicker");
    assert(document.querySelector(".blurb").textContent.includes("520"), "nature total");
    assert(document.querySelector(".focus-table [data-unit='force']").closest("tr").textContent.includes("46"), "force count");
    document.querySelector(".focus-table [data-unit='force']").click();
    assert(document.querySelector("#mast .page-heading").textContent === "力與運動", "nature unit heading");
    assert(document.querySelectorAll("[data-action='paper-item']").length === 46, "force items");

    setFilter("#filter-subject", "social");
    if (document.querySelector("#filter-view").value !== "overview") setFilter("#filter-view", "overview");
    assert(document.querySelector("#mast .page-heading").textContent === "十年考試重點", "social focus heading");
    assert(document.querySelector(".kicker").textContent.includes("社會科"), "social focus kicker");
    assert(document.querySelector(".blurb").textContent.includes("585"), "social total");
    assert(document.querySelectorAll(".focus-table tr").length === 31, "social focus rows");
    document.querySelector(".focus-table [data-unit='law']").click();
    assert(document.querySelector("#mast .page-heading").textContent === "法律責任與權利救濟", "social unit heading");
    assert(document.querySelectorAll("[data-action='paper-item']").length === 48, "law items");

    selectTrack("focus", "writing");
    assert(state.paperSubject === "math", "focus writing falls back to math");
    assert(document.querySelector("#mast .page-heading").textContent === "十年考試重點", "writing fallback focus");

    document.querySelector("#nav-papers").click();
    setFilter("#filter-subject", "english");
    setFilter("#filter-year", "115");
    document.querySelector("[data-doc='exam']").click();
    assert(document.querySelector("#mast .page-heading").textContent === "115年英文閱讀", "english heading");
    assert(document.querySelector(".paper-frame").title.includes("閱讀"), "reading frame");
    assert(document.querySelector(".topic-board"), "english year shows units");
    document.querySelector("[data-doc='listen']").click();
    assert(document.querySelector("#mast .page-heading").textContent === "115年英文聽力", "english listen heading");
    assert(document.querySelector(".paper-frame").title.includes("聽力"), "listen frame");
    assert(!document.querySelector(".topic-board"), "listen hides reading units");
    assert(location.search.includes("doc=listen"), "listen url");
    setFilter("#filter-year", "109");
    assert(document.querySelector("#mast .page-heading").textContent === "109年英文閱讀", "109 english heading");
    assert(!document.querySelector("[data-doc='listen']"), "109 no listen");
    setFilter("#filter-subject", "writing");
    assert(document.querySelector("#mast .page-heading").textContent.includes("寫作"), "writing heading");
    assert(document.querySelector("#filter-subject").options.length === 6, "papers keep writing");
    assert(document.querySelector(".paper-frame").getAttribute("src").includes("/preview"), "writing frame");
    setFilter("#filter-subject", "chinese");
    assert(document.querySelector("#mast .page-heading").textContent.includes("國文科"), "chinese papers heading");
    assert(!document.getElementById("rail"), "papers still no rail");

    document.querySelector("#nav-drill").click();
    assert(state.track === "drill", "back from papers");
    assert(document.querySelector(".diff").textContent === "基礎", "drill after papers");
    assert(document.getElementById("q1-daily").hidden, "drill still hides q1");

    document.querySelector("#nav-game").click();
    assert(state.track === "game", "game track");
    assert(document.getElementById("nav-game").classList.contains("is-active"), "nav game active");
    assert(document.getElementById("filter-bar").hidden, "game hides filters");
    assert(document.getElementById("q1-daily").hidden === false, "game shows q1");
    assert(document.body.textContent.includes("今日快刷"), "game daily tab");
    assert(document.body.textContent.includes("📸 分享戰績圖卡"), "game share");
    assert(document.getElementById("site-footer").textContent.includes("本站程式碼與原創詳解"), "game footer");
    document.querySelector("[data-action='q1-tab'][data-tab='revenge']").click();
    assert(state.gameTab === "revenge", "revenge tab");
    assert(document.body.textContent.includes("可立即復仇（滿 72 小時）"), "revenge due section");
    assert(document.body.textContent.includes("累積中錯題（未滿 72 小時冷卻中）"), "revenge cooling section");
    document.querySelector("[data-action='q1-tab'][data-tab='stats']").click();
    assert(state.gameTab === "stats", "stats tab");
    assert(document.body.textContent.includes("本機練習統計（僅供個人練習參考，非官方會考成績預測）"), "stats disclaimer");
    const dataCard = document.querySelector(".q1-data-manage");
    assert(dataCard && dataCard.open === false, "data manage collapsed");
    document.querySelector("#nav-drill").click();
    assert(state.track === "drill", "back from game");
    assert(document.getElementById("q1-daily").hidden, "q1 hidden after game");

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
      "nav=5",
      "filters=1",
    ].join("\n");
  } catch (error) {
    box.hidden = false;
    box.dataset.status = "fail";
    box.textContent = `SELFTEST fail\n${error && error.stack ? error.stack : error}`;
  }
}

function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    q1StorageNotice = "這台裝置目前無法使用本機儲存，今日快刷進度只會留在這次開啟。";
    return null;
  }
}

function q1Storage() {
  return browserStorage();
}

function noteQ1StorageFailure() {
  q1StorageNotice = "這台裝置目前無法寫入本機儲存，今日快刷進度只會留在這次開啟。";
}

function clearQ1StorageNotice() {
  q1StorageNotice = "";
}

function q1NoticeText() {
  return [...new Set([...q1Notices, q1StorageNotice, q1BackupNotice].filter(Boolean))].join(" ");
}

function practiceIdentity(problem) {
  if (!problem || !problem.year || !problem.number) return null;
  if (problem.q1Subject && Q1_MIXED_SUBJECTS.includes(problem.q1Subject)) {
    return { subject: problem.q1Subject, year: problem.year, number: problem.number, unit: problem.unit || "" };
  }
  if (isCap() && Q1_MIXED_SUBJECTS.includes(state.capSubject)) {
    return { subject: state.capSubject, year: problem.year, number: problem.number, unit: problem.unit || "" };
  }
  return null;
}

function recordQ1PracticeFromCheck(card, problem, value, result) {
  if (SELFTEST || q1Restoring) return null;
  if (!card || !result || (problem?.answer?.kind === "choice" && !value)) return null;
  const identity = practiceIdentity(problem);
  if (!identity) return null;
  const stamp = `${value}|${result.ok ? "1" : "0"}`;
  if (card.dataset.q1Logged === stamp) return null;
  card.dataset.q1Logged = stamp;
  let recorded = null;
  mutateQ1Store((fresh) => {
    recorded = recordPracticeResult(fresh, {
      ...identity,
      correct: Boolean(result.ok),
      revengeMode: Boolean(state.q1RevengeActive),
      now: Date.now(),
    });
    return recorded.store;
  });
  return recorded;
}

function mutateQ1Store(mutator) {
  if (SELFTEST) {
    q1Store = mutator(q1Store);
    return q1Store;
  }
  const result = mutateStoredQ1(q1Storage(), mutator, {
    selftest: false,
    fallback: q1Store,
    dirty: q1StoreDirty,
  });
  q1Store = result.store;
  if (result.wrote) {
    q1StoreDirty = false;
    clearQ1StorageNotice();
  } else if (!result.readable || result.changed || q1StoreDirty) {
    q1StoreDirty = true;
    noteQ1StorageFailure();
  }
  return q1Store;
}

function syncQ1Visit() {
  if (SELFTEST) {
    q1Store = loadQ1Store(null, { selftest: true });
    q1Notices = [];
    return;
  }
  mutateQ1Store((fresh) => {
    const result = syncQ1StreakState(fresh, todayIso());
    if (result.notices.length) q1Notices = result.notices;
    return result.store;
  });
}

function onQ1Storage(event) {
  if (SELFTEST) return;
  if (!event || (event.key !== Q1_STORAGE_KEY && event.key !== null)) return;
  if (q1StoreDirty) return;
  q1Store = event.key === null
    ? loadQ1Store(q1Storage(), { selftest: SELFTEST })
    : loadQ1Store(q1Storage(), { selftest: SELFTEST });
  q1ClearArmed = false;
  if (state.q1RevengeActive) {
    renderRevengeToolbar();
    paintRevengeDisplay();
  } else if (state.q1Active) {
    syncDailyBatchFromStorage();
    renderQ1Toolbar();
    paintQ1Display();
  } else if (isGame()) {
    renderGamePage();
  }
  if (q1ShareOpen) paintQ1SharePreview();
}

function invalidateQ1Load() {
  q1Gate.next();
  q1Busy = false;
  setNatureLoadNote("");
}

function hideQ1Card() {
  if (!q1El) return;
  q1El.hidden = true;
  q1El.replaceChildren();
  if (q1ShareOpen) closeQ1SharePreview();
}

function q1Button(label, action, kind, extra = {}) {
  const node = document.createElement("button");
  node.type = "button";
  node.className = `btn ${kind}`;
  node.dataset.action = action;
  node.textContent = label;
  if (extra.mode) node.dataset.mode = extra.mode;
  if (extra.subject) node.dataset.subject = extra.subject;
  if (extra.tab) node.dataset.tab = extra.tab;
  if (extra.pressed != null) node.setAttribute("aria-pressed", extra.pressed ? "true" : "false");
  if (extra.active) node.classList.add("is-active");
  return node;
}

function q1LegalNote() {
  const note = document.createElement("p");
  note.className = "q1-legal";
  note.textContent = Q1_MASTERY_DISCLAIMER;
  return note;
}

function appendQ1BackupControls(parent) {
  const wrap = document.createElement("div");
  wrap.className = "q1-backup";
  const actions = document.createElement("div");
  actions.className = "q1-actions";
  actions.append(
    q1Button("匯出 JSON 備份", "q1-export", "ghost"),
    q1Button("匯入 JSON 備份", "q1-import", "ghost"),
  );
  if (q1ClearArmed) {
    actions.append(
      q1Button("確認清除", "q1-clear-confirm", "primary"),
      q1Button("取消", "q1-clear-cancel", "ghost"),
    );
  } else {
    actions.append(q1Button("清除本機紀錄", "q1-clear", "ghost"));
  }
  const picker = document.createElement("input");
  picker.type = "file";
  picker.accept = ".json,application/json";
  picker.hidden = true;
  picker.dataset.q1Import = "1";
  picker.setAttribute("aria-label", "選擇 JSON 備份檔");
  wrap.append(actions, picker);
  parent.append(wrap);
}

function q1ItemIdentityLabel(item) {
  const subject = Q1_SUBJECT_LABELS[item.subject] || item.subject;
  return `${subject} · ${item.year} 年 · 第 ${item.number} 題`;
}

function appendQ1HeaderStrip(parent) {
  const strip = document.createElement("div");
  strip.className = "q1-header-strip";
  strip.id = "q1-header-strip";
  const stats = document.createElement("div");
  stats.className = "q1-header-stats";
  const status = landingStatus(q1Store, todayIso());
  const title = currentPresetTitle(q1Store);
  const streak = document.createElement("p");
  streak.id = "q1-header-streak";
  streak.textContent = `🔥 連續打卡 ${status.streak} 天`;
  const shields = document.createElement("p");
  shields.id = "q1-header-shields";
  shields.textContent = `🛡️ 連勝盾 ×${status.shields}`;
  const badge = document.createElement("p");
  badge.id = "q1-header-title";
  badge.textContent = title.starter ? `🌱 ${title.label}` : title.label;
  stats.append(streak, shields, badge);
  const share = q1Button("📸 分享戰績圖卡", "q1-share", "ghost");
  share.id = "q1-header-share";
  const q2 = document.createElement("div");
  q2.id = "q2-slot";
  q2.className = "q2-slot";
  q2.hidden = true;
  strip.append(stats, share, q2);
  parent.append(strip);
}

function appendQ1Subtabs(parent) {
  const tabs = document.createElement("div");
  tabs.className = "q1-subtabs";
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "刷題遊戲分頁");
  const counts = revengeCounts(q1Store, Date.now());
  const items = [
    ["daily", "今日快刷"],
    ["revenge", "錯題復仇戰"],
    ["stats", "戰績與紀錄"],
  ];
  for (const [id, label] of items) {
    const button = q1Button(label, "q1-tab", "ghost", {
      tab: id,
      pressed: state.gameTab === id,
      active: state.gameTab === id,
    });
    button.classList.add("q1-subtab");
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", state.gameTab === id ? "true" : "false");
    if (id === "revenge" && counts.due > 0) {
      const badge = document.createElement("span");
      badge.className = "q1-badge";
      badge.id = "q1-revenge-badge";
      badge.textContent = String(counts.due);
      button.append(badge);
    }
    tabs.append(button);
  }
  parent.append(tabs);
}

function appendQ1Notice(parent) {
  const notice = document.createElement("p");
  notice.id = "q1-notice";
  notice.className = "q1-notice";
  notice.setAttribute("role", "status");
  notice.textContent = q1NoticeText();
  if (!notice.textContent) notice.hidden = true;
  parent.append(notice);
}

function appendQ1Mastery(parent) {
  const section = document.createElement("div");
  section.className = "q1-mastery";
  section.append(q1LegalNote());
  const rows = masteryRows(q1Store, Date.now());
  for (const row of rows) {
    const item = document.createElement("div");
    item.className = "q1-mastery-row";
    const label = document.createElement("p");
    label.className = "q1-mastery-label";
    label.textContent = `${row.label} · 已作答 ${row.attempted} 題 · 答對率 ${row.accuracy}% · 待復仇 ${row.pending} 題`;
    const bar = document.createElement("div");
    bar.className = "q1-bar";
    bar.setAttribute("aria-hidden", "true");
    const fill = document.createElement("span");
    fill.style.width = `${row.accuracy}%`;
    bar.append(fill);
    item.append(label, bar);
    section.append(item);
  }
  parent.append(section);
}

function appendQ1Titles(parent) {
  const heading = document.createElement("h3");
  heading.textContent = "已解鎖稱號";
  const list = document.createElement("ul");
  list.className = "q1-title-list";
  const titles = (q1Store.unlockedTitles || []).map((id) => Q1_TITLE_LABELS[id]).filter(Boolean);
  if (!titles.length) {
    const empty = document.createElement("li");
    empty.textContent = "尚未解鎖趣味稱號";
    list.append(empty);
  } else {
    for (const label of titles) {
      const item = document.createElement("li");
      item.textContent = label;
      list.append(item);
    }
  }
  parent.append(heading, list);
}

function appendQ1DataManage(parent) {
  const card = document.createElement("details");
  card.className = "q1-data-manage";
  card.open = q1DataOpen;
  card.addEventListener("toggle", () => {
    q1DataOpen = card.open;
  });
  const summary = document.createElement("summary");
  summary.textContent = "資料管理";
  card.append(summary);
  appendQ1BackupControls(card);
  parent.append(card);
}

function appendQ1DailyPanel(parent) {
  const panel = document.createElement("div");
  panel.className = "q1-panel";
  panel.id = "q1-panel-daily";
  const today = todayIso();
  const status = landingStatus(q1Store, today);
  const daily = todayDaily(q1Store, today);
  const title = document.createElement("h2");
  title.className = "q1-title";
  title.textContent = "今日快刷";
  const meta = document.createElement("p");
  meta.className = "q1-meta";
  const liveAnswered = answeredChoiceCount(daily?.answers);
  if (state.q1Active && state.q1Graded) meta.textContent = `本組得分 ${typeof daily?.correctCount === "number" ? daily.correctCount : 0} / 5 題`;
  else if (state.q1Active) meta.textContent = `已作答 ${liveAnswered} / 5 題`;
  else if (status.done) meta.textContent = "今日打卡完成";
  else meta.textContent = `今日快刷 ${status.label}`;
  const modes = document.createElement("div");
  modes.className = "q1-actions";
  modes.append(
    q1Button("全五科綜合", "q1-mode", "ghost", { mode: "mixed", pressed: state.q1Mode === "mixed", active: state.q1Mode === "mixed" }),
    q1Button("單科快刷", "q1-mode", "ghost", { mode: "single", pressed: state.q1Mode === "single", active: state.q1Mode === "single" }),
  );
  const subjects = document.createElement("div");
  subjects.className = "q1-actions";
  if (state.q1Mode === "single") {
    for (const subject of Q1_MIXED_SUBJECTS) {
      subjects.append(q1Button(Q1_SUBJECT_LABELS[subject], "q1-subject", "ghost", {
        subject,
        pressed: state.q1Subject === subject,
        active: state.q1Subject === subject,
      }));
    }
  }
  const actions = document.createElement("div");
  actions.className = "q1-actions";
  if (state.q1Active) {
    actions.append(
      q1Button("再刷一組 5 題", "q1-reshuffle", "ghost"),
      q1Button("返回今日快刷", "q1-back", "ghost"),
    );
  } else {
    actions.append(q1Button(status.done ? "再看今日快刷" : "開始 5 分鐘快刷", "q1-start", "primary"));
  }
  panel.append(title, meta, modes, subjects, actions);
  appendQ1Notice(panel);
  parent.append(panel);
}

function appendQ1RevengePanel(parent) {
  const panel = document.createElement("div");
  panel.className = "q1-panel";
  panel.id = "q1-panel-revenge";
  const now = Date.now();
  const counts = revengeCounts(q1Store, now);
  const dueItems = dueRevengeItems(q1Store, now);
  const coolingItems = coolingRevengeItems(q1Store, now);

  const due = document.createElement("section");
  due.className = "q1-section";
  const dueTitle = document.createElement("h3");
  dueTitle.textContent = "可立即復仇（滿 72 小時）";
  const dueMeta = document.createElement("p");
  dueMeta.className = "q1-meta";
  dueMeta.id = "q1-revenge-summary";
  dueMeta.textContent = counts.due ? `待復仇 ${counts.due} 題` : "目前沒有已滿 72 小時的錯題。";
  due.append(dueTitle, dueMeta);
  if (dueItems.length) {
    const list = document.createElement("ul");
    list.className = "q1-id-list";
    for (const item of dueItems.slice(0, 10)) {
      const row = document.createElement("li");
      row.textContent = q1ItemIdentityLabel(item);
      list.append(row);
    }
    due.append(list);
    const actions = document.createElement("div");
    actions.className = "q1-actions";
    actions.append(q1Button(`⚔️ 開始錯題復仇戰（${counts.due} 題）`, "q1-revenge", "primary"));
    due.append(actions);
  }

  const cooling = document.createElement("section");
  cooling.className = "q1-section";
  const coolingTitle = document.createElement("h3");
  coolingTitle.textContent = "累積中錯題（未滿 72 小時冷卻中）";
  const coolingMeta = document.createElement("p");
  coolingMeta.className = "q1-meta";
  coolingMeta.textContent = counts.cooling ? `冷卻中 ${counts.cooling} 題` : "目前沒有冷卻中的錯題。";
  cooling.append(coolingTitle, coolingMeta);
  if (coolingItems.length) {
    const list = document.createElement("ul");
    list.className = "q1-id-list";
    for (const item of coolingItems) {
      const row = document.createElement("li");
      row.textContent = `${q1ItemIdentityLabel(item)} · ${formatCooldownRemaining(item.remainingMs)}`;
      list.append(row);
    }
    cooling.append(list);
  }

  panel.append(due, cooling);
  if (state.q1RevengeActive) {
    const actions = document.createElement("div");
    actions.className = "q1-actions";
    actions.append(
      q1Button("返回錯題復仇戰", "q1-revenge-back", "ghost"),
    );
    panel.append(actions);
  }
  appendQ1Notice(panel);
  parent.append(panel);
}

function appendQ1StatsPanel(parent) {
  const panel = document.createElement("div");
  panel.className = "q1-panel";
  panel.id = "q1-panel-stats";
  const heading = document.createElement("h2");
  heading.className = "q1-title";
  heading.textContent = "戰績與紀錄";
  panel.append(heading);
  appendQ1Mastery(panel);
  const titles = document.createElement("section");
  titles.className = "q1-section";
  appendQ1Titles(titles);
  const shareActions = document.createElement("div");
  shareActions.className = "q1-actions";
  shareActions.append(q1Button("📸 分享戰績圖卡", "q1-share", "ghost"));
  titles.append(shareActions);
  panel.append(titles);
  appendQ1Notice(panel);
  appendQ1DataManage(panel);
  parent.append(panel);
}

function renderGameChrome() {
  if (!q1El) return;
  q1El.hidden = false;
  q1El.replaceChildren();
  appendQ1HeaderStrip(q1El);
  appendQ1Subtabs(q1El);
  if (state.q1RevengeActive || state.gameTab === "revenge") appendQ1RevengePanel(q1El);
  else if (state.gameTab === "stats") appendQ1StatsPanel(q1El);
  else appendQ1DailyPanel(q1El);
}

function renderGameMast() {
  mastEl.replaceChildren();
  const kicker = document.createElement("p");
  kicker.className = "kicker";
  kicker.textContent = "刷題遊戲";
  const heading = pageHeading("刷題遊戲");
  const rule = document.createElement("hr");
  rule.className = "rule";
  const blurb = document.createElement("p");
  blurb.className = "blurb";
  blurb.textContent = "每天 5 題快刷、錯題復仇與本機戰績。進度只存在這台裝置，僅供個人練習參考。";
  mastEl.append(kicker, siteBrandHeading(), siteBrandTagline(), heading, rule, blurb);
}

function renderGamePage() {
  if (!isGame()) {
    hideQ1Card();
    return;
  }
  if (state.q1RevengeActive) {
    renderRevengeDrill();
    return;
  }
  if (state.q1Active) {
    renderQ1Drill();
    return;
  }
  invalidateQ1Load();
  unmountHistoryAnim();
  syncGameUrl();
  loadNote.hidden = true;
  problemsEl.hidden = true;
  problemsEl.replaceChildren();
  clearQ1AfterProblems();
  const paperPanel = document.getElementById("paper-panel");
  if (paperPanel) {
    paperPanel.hidden = true;
    paperPanel.replaceChildren();
  }
  if (filterEl) {
    filterEl.hidden = true;
    filterEl.replaceChildren();
  }
  renderGameMast();
  renderQ1Card();
  markNav();
  setSiteTitle("刷題遊戲");
  document.body.dataset.track = "game";
  document.body.dataset.q1 = "";
}

function renderQ1Card() {
  if (!q1El) return;
  if (!isGame()) {
    hideQ1Card();
    return;
  }
  renderGameChrome();
}

function selectGameTab(tab) {
  const next = normalizeGameTab(tab);
  if (!isGame()) state.track = "game";
  if (state.q1Active || state.q1RevengeActive) {
    invalidateQ1Load();
    leaveQ1Session();
  }
  state.gameTab = next;
  q1ClearArmed = false;
  renderGamePage();
}

function q1SourceNote(subject) {
  if (subject === "nature") return CAP_NATURE_SOURCE_NOTE;
  if (subject === "social") return CAP_SOCIAL_SOURCE_NOTE;
  if (subject === "english") return CAP_ENGLISH_SOURCE_NOTE;
  if (subject === "chinese") return CAP_CHINESE_SOURCE_NOTE;
  return CAP_SOURCE_NOTE;
}

function q1ItemSource(subject) {
  const note = document.createElement("p");
  note.className = "q1-item-source";
  note.textContent = q1SourceNote(subject);
  return note;
}

function q1ToProblem(picked) {
  const converted = picked.subject === "nature"
    ? natureApi.natureToProblem(picked.item)
    : picked.subject === "social"
      ? socialApi.socialToProblem(picked.item)
      : picked.subject === "english"
        ? englishApi.englishToProblem(picked.item)
        : picked.subject === "chinese"
          ? chineseApi.chineseToProblem(picked.item)
          : toProblem(picked.item);
  converted.q1Subject = picked.subject;
  converted.q1Key = picked.key;
  converted.prompt = Q1_SUBJECT_LABELS[picked.subject];
  return converted;
}

async function ensureQ1Banks(mode, subject) {
  if (mode === "mixed") {
    await Promise.all([ensureNatureBank(), ensureSocialBank(), ensureEnglishBank(), ensureChineseBank()]);
    return;
  }
  if (subject === "nature") await ensureNatureBank();
  else if (subject === "social") await ensureSocialBank();
  else if (subject === "english") await ensureEnglishBank();
  else if (subject === "chinese") await ensureChineseBank();
}

function currentQ1Banks() {
  return {
    math: CAP_BANK,
    nature: natureApi?.CAP_NATURE_BANK || [],
    social: socialApi?.CAP_SOCIAL_BANK || [],
    english: englishApi?.CAP_ENGLISH_BANK || [],
    chinese: chineseApi?.CAP_CHINESE_BANK || [],
  };
}

function restoreQ1Selection() {
  const daily = todayDaily(q1Store, todayIso());
  if (!daily) return;
  if (daily.mode === "single" || daily.mode === "mixed") state.q1Mode = daily.mode;
  if (Q1_MIXED_SUBJECTS.includes(daily.subject)) state.q1Subject = daily.subject;
  if (Number.isInteger(daily.variant) && daily.variant >= 0) state.q1Variant = daily.variant;
}

async function startQ1Drill() {
  const reqId = q1Gate.next();
  q1Busy = true;
  try {
    if (!state.q1Active && !state.q1RevengeActive && !isGame()) saveDrafts();
    state.track = "game";
    state.gameTab = "daily";
    state.q1RevengeActive = false;
    restoreQ1Selection();
    setNatureLoadNote("載入今日快刷題庫中…");
    await ensureQ1Banks(state.q1Mode, state.q1Subject);
    if (!q1Gate.isCurrent(reqId)) return;
    state.q1Active = true;
    setNatureLoadNote("");
    renderQ1Drill();
  } catch (error) {
    console.error(error);
    if (!q1Gate.isCurrent(reqId)) return;
    state.q1Active = false;
    setNatureLoadNote("今日快刷題庫載入失敗，請再試一次", true);
  } finally {
    if (q1Gate.isCurrent(reqId)) q1Busy = false;
  }
}

function exitQ1Drill() {
  invalidateQ1Load();
  leaveQ1Session();
  setNatureLoadNote("");
  state.track = "game";
  state.gameTab = "daily";
  renderGamePage();
}

async function reshuffleQ1() {
  if (!state.q1Active) return;
  const previous = { mode: state.q1Mode, subject: state.q1Subject, variant: state.q1Variant };
  state.q1Variant += 1;
  const result = await reloadQ1Problems();
  if (result === "fail") {
    state.q1Mode = previous.mode;
    state.q1Subject = previous.subject;
    state.q1Variant = previous.variant;
  }
}

async function setQ1Mode(mode) {
  if (mode !== "mixed" && mode !== "single") return;
  const previous = { mode: state.q1Mode, subject: state.q1Subject, variant: state.q1Variant };
  state.q1Mode = mode;
  state.q1Variant = 0;
  if (!state.q1Active) {
    if (isGame()) renderGamePage();
    return;
  }
  const result = await reloadQ1Problems();
  if (result === "fail") {
    state.q1Mode = previous.mode;
    state.q1Subject = previous.subject;
    state.q1Variant = previous.variant;
    if (state.q1Active) renderQ1Toolbar();
  }
}

async function setQ1Subject(subject) {
  if (!Q1_MIXED_SUBJECTS.includes(subject)) return;
  const previous = { mode: state.q1Mode, subject: state.q1Subject, variant: state.q1Variant };
  state.q1Subject = subject;
  state.q1Mode = "single";
  state.q1Variant = 0;
  if (!state.q1Active) return;
  const result = await reloadQ1Problems();
  if (result === "fail") {
    state.q1Mode = previous.mode;
    state.q1Subject = previous.subject;
    state.q1Variant = previous.variant;
    if (state.q1Active) renderQ1Toolbar();
  }
}

async function reloadQ1Problems() {
  const reqId = q1Gate.next();
  q1Busy = true;
  try {
    setNatureLoadNote("載入今日快刷題庫中…");
    await ensureQ1Banks(state.q1Mode, state.q1Subject);
    if (!q1Gate.isCurrent(reqId) || !state.q1Active) return "stale";
    setNatureLoadNote("");
    renderQ1Drill();
    return "ok";
  } catch (error) {
    console.error(error);
    if (!q1Gate.isCurrent(reqId)) return "stale";
    setNatureLoadNote("今日快刷題庫載入失敗，請再試一次", true);
    return "fail";
  } finally {
    if (q1Gate.isCurrent(reqId)) q1Busy = false;
  }
}

function gameBatchItems() {
  return state.problems.map((problem) => ({
    key: problem.q1Key,
    subject: problem.q1Subject,
    year: problem.year,
    number: problem.number,
    unit: problem.unit || "",
    answer: problem.answer?.letter || "",
  }));
}

function gameCardAnswers() {
  return [...problemsEl.querySelectorAll(".card")].map((card) => cardAnswerValue(card));
}

function gameStatusLabel(status, mastered) {
  if (status === "unanswered") return "未作答";
  if (status === "ok") return mastered ? "答對 · 復仇成功！" : "答對";
  return "答錯";
}

function applyGameGrade(card, problem, selected, mastered = false) {
  const graded = gradeGameChoice(problem?.answer?.letter, selected);
  card.classList.remove("is-revenge-ok");
  if (graded.status === "unanswered") {
    card.dataset.status = "skip";
    card.querySelector(".feedback").textContent = "未作答";
  } else {
    card.dataset.status = graded.ok ? "ok" : "bad";
    card.querySelector(".feedback").textContent = gameStatusLabel(graded.status, mastered && state.q1RevengeActive);
    if (mastered && state.q1RevengeActive) card.classList.add("is-revenge-ok");
  }
  for (const button of card.querySelectorAll(".choice")) {
    const letter = button.dataset.choice;
    button.classList.toggle("is-key", graded.status !== "unanswered" && letter === problem.answer.letter);
    button.classList.toggle("is-wrong", graded.status === "bad" && letter === graded.selected);
  }
  return graded;
}

function applyGameSetGrades() {
  const cards = [...problemsEl.querySelectorAll(".card")];
  cards.forEach((card, index) => {
    const mastered = Boolean(state.q1RevengeActive && state.revengeMastered?.[index]);
    applyGameGrade(card, state.problems[index], cardAnswerValue(card), mastered);
  });
}

function lockGameSet() {
  for (const button of problemsEl.querySelectorAll(".choice")) button.disabled = true;
  const batch = document.querySelector("[data-action='q1-batch-check']");
  if (batch) {
    batch.disabled = true;
    batch.textContent = "已核對";
  }
}

function renderQ1AfterProblems() {
  const host = q1AfterProblemsHost();
  host.replaceChildren();
  if (!q1SessionActive() || !state.problems.length) {
    host.hidden = true;
    return;
  }
  host.hidden = false;
  const bar = document.createElement("div");
  bar.className = "q1-batch-bar";
  bar.id = "q1-batch-bar";
  const progress = document.createElement("p");
  progress.className = "q1-batch-progress";
  progress.id = "q1-batch-progress";
  const answers = gameCardAnswers();
  const total = state.problems.length;
  if (currentGameSetGraded()) {
    const correct = [...problemsEl.querySelectorAll(".card")].filter((card) => card.dataset.status === "ok").length;
    progress.textContent = `本組得分 ${correct} / ${total} 題`;
  } else {
    progress.textContent = `已作答 ${answeredChoiceCount(answers)} / ${total} 題`;
  }
  const batch = q1Button(currentGameSetGraded() ? "已核對" : "核對答案", "q1-batch-check", "primary");
  batch.id = "q1-batch-check";
  batch.disabled = currentGameSetGraded();
  bar.append(progress, batch);
  host.append(bar);
  if (currentGameSetGraded()) host.append(buildQ1Explanations());
}

function buildQ1Explanations() {
  const section = document.createElement("section");
  section.className = "q1-explanations";
  section.id = "q1-explanations";
  const heading = document.createElement("h2");
  heading.className = "q1-explanations-title";
  heading.textContent = "解答與詳解";
  section.append(heading);
  const cards = [...problemsEl.querySelectorAll(".card")];
  state.problems.forEach((problem, index) => {
    const item = document.createElement("article");
    item.className = "q1-explain-item";
    item.dataset.subject = problem.q1Subject || "";
    const selected = cards[index] ? cardAnswerValue(cards[index]) : "";
    const graded = gradeGameChoice(problem.answer?.letter, selected);
    const mastered = Boolean(state.q1RevengeActive && state.revengeMastered?.[index]);
    const head = document.createElement("div");
    head.className = "q1-explain-head";
    const number = document.createElement("p");
    number.className = "q1-explain-number";
    number.textContent = `第 ${index + 1} 題`;
    const badge = document.createElement("span");
    badge.className = "q1-explain-badge";
    badge.textContent = Q1_SUBJECT_LABELS[problem.q1Subject] || problem.prompt || "";
    const cite = document.createElement("span");
    cite.className = "citation";
    cite.textContent = problem.citation || "";
    head.append(number, badge, cite);
    const compare = document.createElement("p");
    compare.className = "q1-explain-compare";
    const yours = graded.selected || "未作答";
    compare.textContent = `你的答案 ${yours} · 正確答案 ${graded.answer || problem.answer?.letter || ""}`;
    const status = document.createElement("span");
    status.className = `q1-explain-status is-${graded.status === "unanswered" ? "skip" : graded.status}`;
    status.textContent = gameStatusLabel(graded.status, mastered);
    compare.append(status);
    const solution = document.createElement("div");
    solution.className = "q1-explain-solution";
    withProblemRender(problem, () => {
      const answer = document.createElement("div");
      answer.className = "answer-tex";
      typesetRich(answer, `(${problem.answer.letter}) ${problem.options[problem.answer.letter]}`);
      solution.append(answer, stepList(problem, "steps", "step-text", "step-math"));
    });
    item.append(head, compare, solution, q1ItemSource(problem.q1Subject));
    section.append(item);
  });
  return section;
}

function currentDailySetMatches(daily) {
  if (!daily || !Array.isArray(daily.keys) || !state.problems.length) return false;
  const keys = state.problems.map((problem) => problem.q1Key);
  if (daily.keys.join("|") !== keys.join("|")) return false;
  if ((daily.mode === "single" ? "single" : "mixed") !== state.q1Mode) return false;
  if (state.q1Mode === "single" && daily.subject !== state.q1Subject) return false;
  return Number(daily.variant) === Number(state.q1Variant);
}

function applyStoredDailyAnswers(daily) {
  const cards = [...problemsEl.querySelectorAll(".card")];
  cards.forEach((card, index) => {
    const letter = daily?.answers?.[index] || "";
    card.dataset.choice = "";
    card.dataset.status = "";
    card.classList.remove("is-revenge-ok");
    const feedback = card.querySelector(".feedback");
    if (feedback) feedback.textContent = "";
    for (const button of card.querySelectorAll(".choice")) {
      button.classList.remove("is-selected", "is-wrong", "is-key");
      button.setAttribute("aria-pressed", "false");
      button.disabled = false;
    }
    if (!letter) return;
    const selected = card.querySelector(`[data-choice='${letter}']`);
    if (selected) chooseOption(selected);
  });
}

function syncDailyBatchFromStorage() {
  if (!state.q1Active) return false;
  const daily = todayDaily(q1Store, todayIso());
  if (!currentDailySetMatches(daily) || !isDailyBatchGraded(daily)) return false;
  q1Restoring = true;
  try {
    applyStoredDailyAnswers(daily);
    state.q1Graded = true;
    applyGameSetGrades();
    lockGameSet();
  } finally {
    q1Restoring = false;
  }
  renderQ1AfterProblems();
  return true;
}

function batchCheckGameSet() {
  if (!q1SessionActive() || currentGameSetGraded() || q1Busy) return;
  const answers = gameCardAnswers();
  const items = gameBatchItems();
  let settled = null;
  if (state.q1Active) {
    mutateQ1Store((fresh) => {
      settled = settleDailyBatch(fresh, todayIso(), {
        keys: items.map((item) => item.key),
        answers,
        items,
        mode: state.q1Mode,
        subject: state.q1Subject,
        variant: state.q1Variant,
        now: Date.now(),
      });
      return settled.store;
    });
    if (settled?.rejected) {
      q1Notices = settled.notices || ["請至少作答 1 題再核對答案"];
      renderQ1Toolbar();
      paintQ1Display();
      return;
    }
    state.q1Graded = true;
    if (settled && !settled.alreadySettled) {
      q1Notices = settled.notices || [];
      if (settled.unansweredCount > 0 && !q1Notices.includes("需完成全部 5 題才算今日連勝打卡")) {
        q1Notices = [...q1Notices, "需完成全部 5 題才算今日連勝打卡"];
      }
    }
  } else if (state.q1RevengeActive) {
    mutateQ1Store((fresh) => {
      settled = settleRevengeBatch(fresh, {
        answers,
        items,
        alreadySettled: state.q1RevengeGraded,
        now: Date.now(),
      });
      return settled.store;
    });
    if (settled?.rejected) {
      q1Notices = settled.notices || ["請至少作答 1 題再核對答案"];
      renderRevengeToolbar();
      paintRevengeDisplay();
      return;
    }
    state.q1RevengeGraded = true;
    state.revengeChecked = answers.map(() => true);
    state.revengeMastered = (settled?.results || []).map((row) => Boolean(row.mastered));
    if (settled && !settled.alreadySettled) q1Notices = settled.notices || [];
  }
  applyGameSetGrades();
  lockGameSet();
  if (state.q1RevengeActive) {
    renderRevengeToolbar();
    paintRevengeDisplay();
  } else {
    renderQ1Toolbar();
    paintQ1Display();
  }
  renderQ1AfterProblems();
  const target = document.getElementById("q1-explanations") || document.getElementById("q1-batch-bar");
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
}

function persistQ1Answers(values) {
  const today = todayIso();
  mutateQ1Store((fresh) => {
    const daily = todayDaily(fresh, today) || {};
    const sameKeys = Array.isArray(daily.keys) && daily.keys.join("|") === state.problems.map((problem) => problem.q1Key).join("|");
    if (sameKeys && (isDailyBatchGraded(daily) || daily.completed && isDailyBatchGraded(daily))) return fresh;
    const checked = sameKeys && Array.isArray(daily.checked) ? daily.checked : [false, false, false, false, false];
    return saveDailyProgress(fresh, today, {
      keys: state.problems.map((problem) => problem.q1Key),
      answers: values,
      checked,
      mode: state.q1Mode,
      subject: state.q1Subject,
      variant: state.q1Variant,
      completed: Boolean(daily.completed),
      correctCount: typeof daily.correctCount === "number" ? daily.correctCount : 0,
    });
  });
}

function paintGameBatchProgress() {
  const progress = document.getElementById("q1-batch-progress");
  if (!progress || !q1SessionActive()) return;
  const cards = [...problemsEl.querySelectorAll(".card")];
  const total = cards.length;
  if (currentGameSetGraded()) {
    const correct = cards.filter((card) => card.dataset.status === "ok").length;
    progress.textContent = `本組得分 ${correct} / ${total} 題`;
    return;
  }
  const answered = cards.filter((card) => Boolean(card.dataset.choice)).length;
  progress.textContent = `已作答 ${answered} / ${total} 題`;
}

function paintQ1Display() {
  paintGameBatchProgress();
  const score = document.getElementById("score");
  const streak = document.getElementById("streak");
  if (!score || !streak) return;
  const cards = [...problemsEl.querySelectorAll(".card")];
  const answered = cards.filter((card) => Boolean(card.dataset.choice)).length;
  const checked = cards.filter((card) => card.dataset.status === "ok" || card.dataset.status === "bad" || card.dataset.status === "skip").length;
  const correct = cards.filter((card) => card.dataset.status === "ok").length;
  const total = cards.length;
  const today = todayIso();
  const status = landingStatus(q1Store, today);
  const setComplete = state.q1Graded && total > 0 && checked === total;
  if (setComplete && status.done) score.textContent = `本組得分 ${correct} / ${total} 題 · 今日打卡完成`;
  else if (setComplete) score.textContent = `本組得分 ${correct} / ${total} 題`;
  else score.textContent = `已作答 ${answered} / ${total || 5} 題`;
  streak.textContent = `🔥 連續打卡 ${status.streak} 天 · 🛡️ 連勝盾 ×${status.shields}`;
  const notice = document.getElementById("q1-notice");
  if (notice) {
    notice.textContent = q1NoticeText();
    notice.hidden = !notice.textContent;
  }
  const meta = q1El?.querySelector("#q1-panel-daily .q1-meta");
  if (meta) {
    if (setComplete && status.done) meta.textContent = "今日打卡完成";
    else if (setComplete) meta.textContent = `本組得分 ${correct} / ${total} 題`;
    else meta.textContent = `已作答 ${answered} / ${total || 5} 題`;
  }
  const headerStreak = document.getElementById("q1-header-streak");
  const headerShields = document.getElementById("q1-header-shields");
  if (headerStreak) headerStreak.textContent = `🔥 連續打卡 ${status.streak} 天`;
  if (headerShields) headerShields.textContent = `🛡️ 連勝盾 ×${status.shields}`;
  return { checked, correct, total, today };
}

function paintQ1Progress() {
  paintQ1Display();
}

function renderQ1Drill() {
  unmountHistoryAnim();
  const today = todayIso();
  const banks = currentQ1Banks();
  const picked = pickDaily5({
    date: today,
    mode: state.q1Mode,
    variant: state.q1Variant,
    subject: state.q1Subject,
    banks,
  });
  state.problems = picked.map(q1ToProblem);
  state.error = "";
  state.q1Graded = false;
  mutateQ1Store((fresh) => {
    const latest = todayDaily(fresh, today);
    const latestSame = latest && Array.isArray(latest.keys) && latest.keys.join("|") === picked.map((item) => item.key).join("|");
    return saveDailyProgress(fresh, today, {
      keys: picked.map((item) => item.key),
      answers: latestSame ? latest.answers : ["", "", "", "", ""],
      checked: latestSame ? latest.checked : [false, false, false, false, false],
      mode: state.q1Mode,
      subject: state.q1Subject,
      variant: state.q1Variant,
      completed: Boolean(latest?.completed),
      correctCount: typeof latest?.correctCount === "number" ? latest.correctCount : 0,
    });
  });

  problemsEl.hidden = false;
  const paperPanel = document.getElementById("paper-panel");
  if (paperPanel) {
    paperPanel.hidden = true;
    paperPanel.replaceChildren();
  }
  if (filterEl) {
    filterEl.hidden = true;
    filterEl.replaceChildren();
  }
  syncGameUrl();
  renderQ1Mast();
  renderQ1Toolbar();
  markNav();
  renderProblems();
  const restored = todayDaily(q1Store, today);
  const restoredSame = restored && Array.isArray(restored.keys) && restored.keys.join("|") === picked.map((item) => item.key).join("|");
  restoreQ1Drafts(restoredSame ? restored : null);
  paintQ1Progress();
  setSiteTitle("今日 5 題快刷");
  document.body.dataset.track = "game";
  document.body.dataset.q1 = "drill";
}

function restoreQ1Drafts(daily) {
  if (!daily) {
    state.q1Graded = false;
    renderQ1AfterProblems();
    return;
  }
  q1Restoring = true;
  try {
    const cards = [...problemsEl.querySelectorAll(".card")];
    cards.forEach((card, index) => {
      const letter = daily.answers?.[index] || "";
      if (letter) {
        const button = card.querySelector(`[data-choice='${letter}']`);
        if (button) chooseOption(button);
      }
    });
    if (isDailyBatchGraded(daily)) {
      state.q1Graded = true;
      applyGameSetGrades();
      lockGameSet();
    } else {
      state.q1Graded = false;
    }
  } finally {
    q1Restoring = false;
  }
  renderQ1AfterProblems();
}

function renderQ1Mast() {
  mastEl.replaceChildren();
  const kicker = document.createElement("p");
  kicker.className = "kicker";
  kicker.textContent = "每日微任務";
  const heading = pageHeading("今日 5 題快刷");
  const rule = document.createElement("hr");
  rule.className = "rule";
  const blurb = document.createElement("p");
  blurb.className = "blurb";
  blurb.textContent = "先選好答案，再按一次「核對答案」整組批改。五題核對完就算完成今天的打卡。答錯也沒關係。";
  const scoreline = document.createElement("div");
  scoreline.className = "scoreline no-print";
  const score = document.createElement("p");
  score.className = "score";
  score.id = "score";
  const streak = document.createElement("p");
  streak.className = "streak";
  streak.id = "streak";
  scoreline.append(score, streak);
  mastEl.append(kicker, siteBrandHeading(), siteBrandTagline(), heading, rule, blurb, scoreline);
}

function renderQ1Toolbar() {
  if (!q1El) return;
  state.gameTab = "daily";
  renderGameChrome();
}

function findBankItem(subject, year, number) {
  const bank = currentQ1Banks()[subject] || [];
  return bank.find((item) => item.year === year && item.number === number) || null;
}

async function ensureRevengeBanks(items) {
  const subjects = [...new Set(items.map((item) => item.subject))];
  await Promise.all(subjects.map((subject) => {
    if (subject === "nature") return ensureNatureBank();
    if (subject === "social") return ensureSocialBank();
    if (subject === "english") return ensureEnglishBank();
    if (subject === "chinese") return ensureChineseBank();
    return Promise.resolve();
  }));
}

function revengeToProblem(picked) {
  const item = findBankItem(picked.subject, picked.year, picked.number);
  if (!item) return null;
  return q1ToProblem({ ...picked, item, key: picked.key });
}

async function startRevengeBattle() {
  if (SELFTEST) return;
  const due = pickRevengeItems(q1Store, Date.now());
  if (!due.length) return;
  const reqId = q1Gate.next();
  q1Busy = true;
  try {
    if (!state.q1Active && !state.q1RevengeActive && !isGame()) saveDrafts();
    state.track = "game";
    state.gameTab = "revenge";
    q1RevengeReturnDrill = Boolean(state.q1Active);
    setNatureLoadNote("載入錯題復仇題庫中…");
    await ensureRevengeBanks(due);
    if (!q1Gate.isCurrent(reqId)) return;
    const problems = due.map(revengeToProblem).filter(Boolean);
    if (!problems.length) {
      setNatureLoadNote("錯題復仇題庫載入失敗，請再試一次", true);
      return;
    }
    state.q1Active = false;
    state.q1RevengeActive = true;
    state.q1RevengeGraded = false;
    state.problems = problems;
    state.revengeAnswers = Array.from({ length: problems.length }, () => "");
    state.revengeChecked = Array.from({ length: problems.length }, () => false);
    state.revengeMastered = Array.from({ length: problems.length }, () => false);
    state.error = "";
    setNatureLoadNote("");
    renderRevengeDrill();
  } catch (error) {
    console.error(error);
    if (!q1Gate.isCurrent(reqId)) return;
    state.q1RevengeActive = false;
    setNatureLoadNote("錯題復仇題庫載入失敗，請再試一次", true);
  } finally {
    if (q1Gate.isCurrent(reqId)) q1Busy = false;
  }
}

function exitRevengeBattle() {
  invalidateQ1Load();
  const resumeDrill = q1RevengeReturnDrill;
  state.q1RevengeActive = false;
  q1RevengeReturnDrill = false;
  setNatureLoadNote("");
  if (resumeDrill) {
    startQ1Drill();
    return;
  }
  state.track = "game";
  state.gameTab = "revenge";
  renderGamePage();
}

function renderRevengeMast() {
  mastEl.replaceChildren();
  const kicker = document.createElement("p");
  kicker.className = "kicker";
  kicker.textContent = "錯題復仇";
  const heading = pageHeading("72 小時錯題復仇戰");
  const rule = document.createElement("hr");
  rule.className = "rule";
  const blurb = document.createElement("p");
  blurb.className = "blurb";
  blurb.textContent = "把已滿 72 小時的錯題再做一次。先選答案，再按「核對答案」整組批改。答對就從待復仇清單消滅。";
  const scoreline = document.createElement("div");
  scoreline.className = "scoreline no-print";
  const score = document.createElement("p");
  score.className = "score";
  score.id = "score";
  const streak = document.createElement("p");
  streak.className = "streak";
  streak.id = "streak";
  scoreline.append(score, streak);
  mastEl.append(kicker, siteBrandHeading(), siteBrandTagline(), heading, rule, blurb, scoreline);
}

function renderRevengeToolbar() {
  if (!q1El) return;
  state.gameTab = "revenge";
  renderGameChrome();
}

function paintRevengeDisplay() {
  paintGameBatchProgress();
  const score = document.getElementById("score");
  const streak = document.getElementById("streak");
  if (!score || !streak) return;
  const cards = [...problemsEl.querySelectorAll(".card")];
  const answered = cards.filter((card) => Boolean(card.dataset.choice)).length;
  const correct = cards.filter((card) => card.dataset.status === "ok").length;
  const cleared = cards.filter((card) => card.classList.contains("is-revenge-ok")).length;
  const total = cards.length;
  score.textContent = state.q1RevengeGraded
    ? `本組得分 ${correct} / ${total || 0} 題 · 復仇成功 ${cleared} 題`
    : `已作答 ${answered} / ${total || 0} 題`;
  streak.textContent = `待復仇 ${revengeCounts(q1Store, Date.now()).due} 題`;
  const notice = document.getElementById("q1-notice");
  if (notice) {
    notice.textContent = q1NoticeText();
    notice.hidden = !notice.textContent;
  }
}

function renderRevengeDrill() {
  unmountHistoryAnim();
  problemsEl.hidden = false;
  const paperPanel = document.getElementById("paper-panel");
  if (paperPanel) {
    paperPanel.hidden = true;
    paperPanel.replaceChildren();
  }
  if (filterEl) {
    filterEl.hidden = true;
    filterEl.replaceChildren();
  }
  syncGameUrl();
  renderRevengeMast();
  renderRevengeToolbar();
  markNav();
  renderProblems();
  restoreRevengeDrafts();
  paintRevengeDisplay();
  setSiteTitle("72 小時錯題復仇戰");
  document.body.dataset.track = "game";
  document.body.dataset.q1 = "revenge";
}

function restoreRevengeDrafts() {
  q1Restoring = true;
  try {
    const cards = [...problemsEl.querySelectorAll(".card")];
    cards.forEach((card, index) => {
      const letter = state.revengeAnswers?.[index] || "";
      if (letter) {
        const button = card.querySelector(`[data-choice='${letter}']`);
        if (button) chooseOption(button);
      }
    });
    if (state.q1RevengeGraded) {
      applyGameSetGrades();
      lockGameSet();
    }
  } finally {
    q1Restoring = false;
  }
  renderQ1AfterProblems();
}

function toggleQ1Mastery() {
  if (isGame()) renderGamePage();
}

function triggerQ1Import() {
  if (SELFTEST) return;
  const picker = q1El?.querySelector("input[data-q1-import]");
  if (picker) picker.click();
}

function exportQ1BackupFile() {
  if (SELFTEST) return;
  const payload = exportQ1Backup(q1Store);
  const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = backupFileName(todayIso());
  link.click();
  URL.revokeObjectURL(url);
  q1BackupNotice = "已匯出 JSON 備份";
  q1DataOpen = true;
  if (isGame()) renderGamePage();
}

async function importQ1BackupFile(file) {
  if (SELFTEST) return;
  q1BackupNotice = "";
  if (!file) return;
  if (file.size > Q1_BACKUP_MAX_BYTES) {
    q1BackupNotice = "備份檔太大，請使用 256 KB 以內的 JSON。";
    q1DataOpen = true;
    if (isGame()) renderGamePage();
    return;
  }
  let text = "";
  try {
    text = await file.text();
  } catch {
    q1BackupNotice = "無法讀取備份檔。";
    q1DataOpen = true;
    if (isGame()) renderGamePage();
    return;
  }
  const result = parseQ1BackupText(text, file.size);
  if (!result.ok) {
    q1BackupNotice = result.error || "備份檔驗證失敗，原資料未變更。";
    q1DataOpen = true;
    if (isGame()) renderGamePage();
    return;
  }
  mutateQ1Store(() => result.store);
  q1BackupNotice = "已匯入 JSON 備份";
  q1Notices = [];
  q1ClearArmed = false;
  q1DataOpen = true;
  if (state.q1RevengeActive || state.q1Active) leaveQ1Session();
  if (isGame()) renderGamePage();
}

function armQ1Clear() {
  q1ClearArmed = true;
  q1BackupNotice = "再按一次「確認清除」才會清除本機紀錄。";
  q1DataOpen = true;
  if (isGame()) renderGamePage();
}

function cancelQ1Clear() {
  q1ClearArmed = false;
  q1BackupNotice = "";
  q1DataOpen = true;
  if (isGame()) renderGamePage();
}

function confirmQ1Clear() {
  if (SELFTEST) return;
  if (!q1ClearArmed) {
    armQ1Clear();
    return;
  }
  const storage = q1Storage();
  q1Store = clearQ1Store(storage, { selftest: false });
  let wiped = true;
  if (storage) {
    try {
      wiped = storage.getItem(Q1_STORAGE_KEY) == null;
    } catch {
      wiped = false;
    }
    if (!wiped) wiped = saveQ1Store(storage, q1Store, { selftest: false });
  }
  q1StoreDirty = !wiped && Boolean(storage);
  q1ClearArmed = false;
  q1Notices = [];
  q1BackupNotice = "已清除本機紀錄";
  q1StorageNotice = "";
  leaveQ1Session();
  q1DataOpen = true;
  state.track = "game";
  state.gameTab = "stats";
  renderGamePage();
}

function sharePreviewEl() {
  return document.getElementById("q1-share-preview");
}

function shareFocusableNodes() {
  const root = sharePreviewEl();
  if (!root || root.hidden) return [];
  return [...root.querySelectorAll("button:not([disabled])")].filter((node) => !node.hidden);
}

function onShareKeydown(event) {
  if (!q1ShareOpen) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeQ1SharePreview();
    return;
  }
  if (event.key !== "Tab") return;
  const nodes = shareFocusableNodes();
  if (!nodes.length) return;
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function paintQ1SharePreview() {
  const preview = sharePreviewEl();
  const canvas = document.getElementById("q1-share-canvas");
  const fallback = document.getElementById("q1-share-fallback");
  const download = document.getElementById("q1-share-download");
  if (!preview || !canvas || !fallback || !download) return;
  const model = buildShareCardModel(q1Store, todayIso());
  q1ShareDateLabel = model.dateLabel;
  const result = renderShareCardCanvas(canvas, model);
  if (!result || result.ok !== true) {
    canvas.hidden = true;
    fallback.hidden = false;
    fallback.textContent = (result && result.reason) || SHARE_CARD_FALLBACK;
    download.disabled = true;
    return;
  }
  canvas.hidden = false;
  fallback.hidden = true;
  fallback.textContent = "";
  download.disabled = false;
}

function openQ1SharePreview(trigger) {
  const preview = sharePreviewEl();
  if (!preview) return;
  q1ShareOpen = true;
  q1ShareTrigger = trigger || document.querySelector("[data-action='q1-share']");
  preview.hidden = false;
  document.body.classList.add("q1-share-open");
  paintQ1SharePreview();
  const closeBtn = document.getElementById("q1-share-close");
  if (closeBtn) closeBtn.focus();
  else preview.querySelector(".q1-share-dialog")?.focus();
}

function closeQ1SharePreview() {
  const preview = sharePreviewEl();
  q1ShareOpen = false;
  if (preview) preview.hidden = true;
  document.body.classList.remove("q1-share-open");
  const restore = (q1ShareTrigger && q1ShareTrigger.isConnected)
    ? q1ShareTrigger
    : document.querySelector("[data-action='q1-share']");
  q1ShareTrigger = null;
  if (restore && typeof restore.focus === "function") restore.focus();
}

function downloadQ1ShareCard() {
  const canvas = document.getElementById("q1-share-canvas");
  const download = document.getElementById("q1-share-download");
  const fallback = document.getElementById("q1-share-fallback");
  if (!canvas || canvas.hidden || (download && download.disabled)) return;
  if (typeof canvas.toBlob !== "function") {
    if (fallback) {
      fallback.hidden = false;
      fallback.textContent = "這台裝置目前無法下載圖卡。";
    }
    if (download) download.disabled = true;
    return;
  }
  try {
    canvas.toBlob((blob) => {
      if (!blob) {
        if (fallback) {
          fallback.hidden = false;
          fallback.textContent = "圖卡下載失敗，請再試一次。";
        }
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = shareCardFileName(q1ShareDateLabel || todayIso());
      link.rel = "noopener";
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    }, "image/png");
  } catch {
    if (fallback) {
      fallback.hidden = false;
      fallback.textContent = "圖卡下載失敗，請再試一次。";
    }
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
