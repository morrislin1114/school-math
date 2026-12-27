import { hashString, mulberry32 } from "./engine.js";

export const Q1_STORAGE_KEY = "school-math-q1-v1";
export const Q1_VERSION = 1;
export const Q1_MAX_SHIELDS = 3;
export const Q1_DAILY_COUNT = 5;
export const Q1_MIXED_SUBJECTS = ["chinese", "english", "math", "nature", "social"];
export const Q1_SUBJECT_LABELS = {
  chinese: "國文",
  english: "英文",
  math: "數學",
  nature: "自然",
  social: "社會",
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const KEY_RE = /^(chinese|english|math|nature|social):\d{3}-\d{1,2}$/;
const ALLOWED_TOP_KEYS = [
  "version",
  "streak",
  "bestStreak",
  "shields",
  "frozenDates",
  "lastCheckIn",
  "checkIns",
  "daily",
];
const ALLOWED_DAILY_KEYS = [
  "keys",
  "answers",
  "checked",
  "mode",
  "subject",
  "variant",
  "completed",
  "correctCount",
];
const PII_KEY_RE = /(name|nick|email|school|account|phone|user|student|parent|address|token)/i;

export function emptyQ1Store() {
  return {
    version: Q1_VERSION,
    streak: 0,
    bestStreak: 0,
    shields: 0,
    frozenDates: [],
    lastCheckIn: "",
    checkIns: [],
    daily: {},
  };
}

export function isIsoDate(value) {
  if (typeof value !== "string" || !DATE_RE.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function addIsoDays(iso, amount) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + amount);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function daysBetween(fromIso, toIso) {
  const [fy, fm, fd] = fromIso.split("-").map(Number);
  const [ty, tm, td] = toIso.split("-").map(Number);
  const from = Date.UTC(fy, fm - 1, fd);
  const to = Date.UTC(ty, tm - 1, td);
  return Math.round((to - from) / 86400000);
}

export function questionKey(subject, year, number) {
  return `${subject}:${year}-${number}`;
}

export function parseQuestionKey(key) {
  if (!KEY_RE.test(key || "")) return null;
  const [subject, rest] = key.split(":");
  const [year, number] = rest.split("-").map(Number);
  return { subject, year, number };
}

export function daily5Seed(date, mode, variant, subject = "") {
  const safeMode = mode === "single" ? "single" : "mixed";
  const safeSubject = safeMode === "single" ? subject : "all";
  return hashString(`${date}|${safeMode}|${safeSubject}|${Number(variant) || 0}`);
}

function shuffle(rng, list) {
  const out = list.slice();
  for (let index = out.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1));
    [out[index], out[swap]] = [out[swap], out[index]];
  }
  return out;
}

function bankItems(bank) {
  return Array.isArray(bank) ? bank : [];
}

export function pickDaily5({ date, mode = "mixed", variant = 0, subject = "math", banks }) {
  if (!isIsoDate(date)) throw new Error("invalid date");
  const safeMode = mode === "single" ? "single" : "mixed";
  const rng = mulberry32(daily5Seed(date, safeMode, variant, subject));
  if (safeMode === "mixed") {
    return Q1_MIXED_SUBJECTS.map((subj) => {
      const pool = bankItems(banks?.[subj]);
      if (!pool.length) throw new Error(`empty bank ${subj}`);
      const item = shuffle(rng, pool)[0];
      return {
        subject: subj,
        year: item.year,
        number: item.number,
        key: questionKey(subj, item.year, item.number),
        item,
      };
    });
  }
  if (!Q1_MIXED_SUBJECTS.includes(subject)) throw new Error("invalid subject");
  const pool = bankItems(banks?.[subject]);
  if (pool.length < Q1_DAILY_COUNT) throw new Error(`short bank ${subject}`);
  return shuffle(rng, pool).slice(0, Q1_DAILY_COUNT).map((item) => ({
    subject,
    year: item.year,
    number: item.number,
    key: questionKey(subject, item.year, item.number),
    item,
  }));
}

export function subjectUsesKatex(subject) {
  return subject === "math" || subject === "nature";
}

function uniqueDates(list) {
  return [...new Set((Array.isArray(list) ? list : []).filter(isIsoDate))].sort();
}

function clampInt(value, min, max) {
  const number = Number(value);
  if (!Number.isInteger(number)) return min;
  return Math.min(max, Math.max(min, number));
}

function sanitizeDaily(raw) {
  if (!raw || typeof raw !== "object") return null;
  const mode = raw.mode === "single" ? "single" : "mixed";
  const subject = Q1_MIXED_SUBJECTS.includes(raw.subject) ? raw.subject : "math";
  const keys = (Array.isArray(raw.keys) ? raw.keys : []).filter((key) => KEY_RE.test(key)).slice(0, Q1_DAILY_COUNT);
  const answers = Array.from({ length: Q1_DAILY_COUNT }, (_, index) => {
    const value = Array.isArray(raw.answers) ? raw.answers[index] : "";
    return value === "A" || value === "B" || value === "C" || value === "D" ? value : "";
  });
  const checked = Array.from({ length: Q1_DAILY_COUNT }, (_, index) => Boolean(Array.isArray(raw.checked) ? raw.checked[index] : false));
  return {
    keys,
    answers,
    checked,
    mode,
    subject,
    variant: clampInt(raw.variant, 0, 9999),
    completed: Boolean(raw.completed),
    correctCount: clampInt(raw.correctCount, 0, Q1_DAILY_COUNT),
  };
}

export function sanitizeQ1Store(raw) {
  const empty = emptyQ1Store();
  if (!raw || typeof raw !== "object") return empty;
  const daily = {};
  if (raw.daily && typeof raw.daily === "object") {
    for (const [date, value] of Object.entries(raw.daily)) {
      if (!isIsoDate(date)) continue;
      const clean = sanitizeDaily(value);
      if (clean) daily[date] = clean;
    }
  }
  return {
    version: Q1_VERSION,
    streak: clampInt(raw.streak, 0, 100000),
    bestStreak: clampInt(raw.bestStreak, 0, 100000),
    shields: clampInt(raw.shields, 0, Q1_MAX_SHIELDS),
    frozenDates: uniqueDates(raw.frozenDates),
    lastCheckIn: isIsoDate(raw.lastCheckIn) ? raw.lastCheckIn : "",
    checkIns: uniqueDates(raw.checkIns),
    daily,
  };
}

export function storeHasPii(store) {
  if (!store || typeof store !== "object") return false;
  for (const key of Object.keys(store)) {
    if (PII_KEY_RE.test(key) || !ALLOWED_TOP_KEYS.includes(key)) return true;
  }
  const daily = store.daily && typeof store.daily === "object" ? store.daily : {};
  for (const [date, entry] of Object.entries(daily)) {
    if (!isIsoDate(date) || !entry || typeof entry !== "object") return true;
    for (const key of Object.keys(entry)) {
      if (PII_KEY_RE.test(key) || !ALLOWED_DAILY_KEYS.includes(key)) return true;
    }
  }
  return false;
}

function coveredDates(store) {
  return uniqueDates([...(store.checkIns || []), ...(store.frozenDates || []), store.lastCheckIn].filter(Boolean));
}

export function lastCoveredDate(store, today) {
  const dates = coveredDates(store).filter((date) => date < today);
  return dates.length ? dates[dates.length - 1] : "";
}

export function missedDatesBefore(store, today) {
  const last = lastCoveredDate(store, today);
  if (!last) return [];
  const gap = daysBetween(last, today) - 1;
  if (gap <= 0) return [];
  return Array.from({ length: gap }, (_, index) => addIsoDays(last, index + 1));
}

function cloneStore(store) {
  return sanitizeQ1Store(store);
}

export function syncQ1StreakState(store, today) {
  return applyVisit(store, today);
}

export function applyVisit(store, today) {
  const next = cloneStore(store);
  const notices = [];
  if (!isIsoDate(today)) return { store: next, notices, consumed: 0, reset: false };
  if (next.lastCheckIn && today < next.lastCheckIn) {
    return { store: next, notices, consumed: 0, reset: false };
  }
  if (next.checkIns.includes(today) || next.frozenDates.includes(today)) {
    return { store: next, notices, consumed: 0, reset: false };
  }
  const missed = missedDatesBefore(next, today);
  if (!missed.length) return { store: next, notices, consumed: 0, reset: false };
  if (next.streak <= 0) return { store: next, notices, consumed: 0, reset: false };
  if (missed.length <= next.shields) {
    next.shields -= missed.length;
    next.frozenDates = uniqueDates([...next.frozenDates, ...missed]);
    notices.push(missed.length === 1
      ? "已自動使用 1 張段考連勝盾保住連勝！"
      : `已自動使用 ${missed.length} 張段考連勝盾保住連勝！`);
    return { store: next, notices, consumed: missed.length, reset: false };
  }
  next.streak = 0;
  return { store: next, notices, consumed: 0, reset: true };
}

export function todayDaily(store, today) {
  return store?.daily?.[today] || null;
}

export function checkedCount(daily) {
  if (!daily || !Array.isArray(daily.checked)) return 0;
  return daily.checked.filter(Boolean).length;
}

export function isDailyComplete(daily) {
  return Boolean(daily && Array.isArray(daily.checked) && daily.checked.length === Q1_DAILY_COUNT && daily.checked.every(Boolean));
}

export function saveDailyProgress(store, today, patch) {
  const next = cloneStore(store);
  if (!isIsoDate(today)) return next;
  const current = next.daily[today] || sanitizeDaily({});
  next.daily[today] = sanitizeDaily({ ...current, ...patch, completed: current.completed || Boolean(patch?.completed) });
  return next;
}

export function completeCheckIn(store, today, payload = {}) {
  const visited = applyVisit(store, today);
  const next = visited.store;
  const notices = [...visited.notices];
  let awarded = 0;
  if (!isIsoDate(today)) {
    return { store: next, notices, awarded, consumed: visited.consumed, alreadyDone: false, reset: visited.reset };
  }
  if (next.lastCheckIn && today < next.lastCheckIn) {
    return { store: next, notices, awarded: 0, consumed: 0, alreadyDone: true, reset: false, ignored: true };
  }
  const previous = next.daily[today] || {};
  const daily = sanitizeDaily({
    ...previous,
    ...payload,
    completed: true,
    correctCount: typeof payload.correctCount === "number"
      ? payload.correctCount
      : (typeof previous.correctCount === "number" ? previous.correctCount : 0),
  });
  next.daily[today] = daily;
  if (next.checkIns.includes(today) || next.lastCheckIn === today) {
    return { store: next, notices, awarded: 0, consumed: visited.consumed, alreadyDone: true, reset: visited.reset };
  }
  next.checkIns = uniqueDates([...next.checkIns, today]);
  next.lastCheckIn = today;
  next.streak = (next.streak || 0) + 1;
  next.bestStreak = Math.max(next.bestStreak || 0, next.streak);
  if (next.streak > 0 && next.streak % 7 === 0 && next.shields < Q1_MAX_SHIELDS) {
    next.shields += 1;
    awarded = 1;
    notices.push("已獲得 1 張段考連勝盾！");
  }
  return { store: next, notices, awarded, consumed: visited.consumed, alreadyDone: false, reset: visited.reset };
}

export function landingStatus(store, today) {
  const daily = todayDaily(store, today);
  const done = Boolean(daily?.completed) || (store.checkIns || []).includes(today);
  const checked = done ? Q1_DAILY_COUNT : checkedCount(daily);
  return {
    checked,
    total: Q1_DAILY_COUNT,
    done,
    streak: store.streak || 0,
    shields: store.shields || 0,
    correctCount: typeof daily?.correctCount === "number" ? daily.correctCount : 0,
    label: done ? "已完成 5/5" : `${checked}/5`,
  };
}

function storageAvailable(storage) {
  return Boolean(storage && typeof storage.getItem === "function" && typeof storage.setItem === "function");
}

export function q1StoresEqual(left, right) {
  return JSON.stringify(sanitizeQ1Store(left)) === JSON.stringify(sanitizeQ1Store(right));
}

function mergeDaily(fresh, local) {
  if (!fresh) return local;
  if (!local) return fresh;
  const sameKeys = Array.isArray(fresh.keys) && Array.isArray(local.keys) && fresh.keys.join("|") === local.keys.join("|");
  const completed = Boolean(fresh.completed || local.completed);
  const correctCount = fresh.completed
    ? (typeof fresh.correctCount === "number" ? fresh.correctCount : 0)
    : local.completed
      ? (typeof local.correctCount === "number" ? local.correctCount : 0)
      : (typeof local.correctCount === "number" ? local.correctCount : (typeof fresh.correctCount === "number" ? fresh.correctCount : 0));
  return sanitizeDaily({
    keys: local.keys?.length ? local.keys : fresh.keys,
    answers: sameKeys
      ? local.answers.map((value, index) => value || fresh.answers[index] || "")
      : (local.keys?.length ? local.answers : fresh.answers),
    checked: sameKeys
      ? local.checked.map((value, index) => Boolean(value || fresh.checked[index]))
      : (local.keys?.length ? local.checked : fresh.checked),
    mode: local.mode || fresh.mode,
    subject: local.subject || fresh.subject,
    variant: Number.isInteger(local.variant) ? local.variant : fresh.variant,
    completed,
    correctCount,
  });
}

export function mutateStoredQ1(storage, mutator, { selftest = false, fallback = null } = {}) {
  if (selftest) {
    const base = sanitizeQ1Store(fallback || emptyQ1Store());
    return { store: sanitizeQ1Store(mutator(base)), wrote: false, changed: false, readable: false };
  }
  let readable = false;
  let fresh = sanitizeQ1Store(fallback || emptyQ1Store());
  try {
    if (storageAvailable(storage)) {
      fresh = loadQ1Store(storage, { selftest: false });
      readable = true;
    }
  } catch {
    readable = false;
  }
  const next = sanitizeQ1Store(mutator(fresh));
  const changed = !q1StoresEqual(fresh, next);
  let wrote = false;
  if (changed && readable) wrote = saveQ1Store(storage, next, { selftest: false });
  return { store: next, wrote, changed, readable };
}

export function mergeQ1Stores(freshRaw, localRaw) {
  const fresh = sanitizeQ1Store(freshRaw);
  const local = sanitizeQ1Store(localRaw);
  const lastCheckIn = [fresh.lastCheckIn, local.lastCheckIn].filter(Boolean).sort().pop() || "";
  const primary = (local.lastCheckIn || "") > (fresh.lastCheckIn || "") ? local : fresh;
  const daily = { ...fresh.daily };
  for (const [date, entry] of Object.entries(local.daily)) {
    daily[date] = mergeDaily(fresh.daily[date], entry);
  }
  return sanitizeQ1Store({
    version: Q1_VERSION,
    streak: primary.streak,
    bestStreak: Math.max(fresh.bestStreak, local.bestStreak),
    shields: primary.shields,
    frozenDates: uniqueDates([...fresh.frozenDates, ...local.frozenDates]),
    lastCheckIn,
    checkIns: uniqueDates([...fresh.checkIns, ...local.checkIns]),
    daily,
  });
}

export function recordQ1CheckIn(store, today, payload = {}) {
  return completeCheckIn(store, today, payload);
}

export function loadQ1Store(storage, { selftest = false } = {}) {
  if (selftest) return emptyQ1Store();
  if (!storageAvailable(storage)) return emptyQ1Store();
  try {
    const parsed = JSON.parse(storage.getItem(Q1_STORAGE_KEY) || "null");
    return sanitizeQ1Store(parsed);
  } catch {
    return emptyQ1Store();
  }
}

export function saveQ1Store(storage, store, { selftest = false } = {}) {
  if (selftest) return false;
  if (!storageAvailable(storage)) return false;
  try {
    const clean = sanitizeQ1Store(store);
    storage.setItem(Q1_STORAGE_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

export function readRawQ1(storage, { selftest = false } = {}) {
  if (selftest) return null;
  if (!storageAvailable(storage)) return null;
  try {
    return storage.getItem(Q1_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function removeQ1Store(storage, { selftest = false } = {}) {
  if (selftest) return false;
  if (!storage || typeof storage.removeItem !== "function") return false;
  try {
    storage.removeItem(Q1_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

const Q1Progress = {
  Q1_STORAGE_KEY,
  Q1_VERSION,
  Q1_MAX_SHIELDS,
  Q1_DAILY_COUNT,
  Q1_MIXED_SUBJECTS,
  Q1_SUBJECT_LABELS,
  emptyQ1Store,
  isIsoDate,
  addIsoDays,
  daysBetween,
  questionKey,
  parseQuestionKey,
  daily5Seed,
  pickDaily5,
  subjectUsesKatex,
  sanitizeQ1Store,
  storeHasPii,
  lastCoveredDate,
  missedDatesBefore,
  applyVisit,
  syncQ1StreakState,
  mutateStoredQ1,
  todayDaily,
  checkedCount,
  isDailyComplete,
  saveDailyProgress,
  completeCheckIn,
  recordQ1CheckIn,
  landingStatus,
  q1StoresEqual,
  mergeQ1Stores,
  loadQ1Store,
  saveQ1Store,
  readRawQ1,
  removeQ1Store,
};

if (typeof window !== "undefined") {
  window.Q1Progress = Q1Progress;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = Q1Progress;
}

export default Q1Progress;
