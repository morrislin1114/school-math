import { hashString, mulberry32 } from "./engine.js?v=20261227j";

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
export const Q1_REVENGE_DELAY_MS = 72 * 60 * 60 * 1000;
export const Q1_REVENGE_SESSION_MAX = 10;
export const Q1_BACKUP_MAX_BYTES = 256 * 1024;
export const Q1_TITLE_IDS = ["first_revenge", "revenge_5", "streak_7", "five_subjects", "math_savior"];
export const Q1_TITLE_LABELS = {
  first_revenge: "初嘗復仇",
  revenge_5: "錯題終結者",
  streak_7: "七日不敗",
  five_subjects: "五科全開",
  math_savior: "數學救星",
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const KEY_RE = /^(chinese|english|math|nature|social):\d{3}-\d{1,3}$/;
const UNIT_RE = /^[a-z][a-z0-9_-]{0,40}$/;
const ALLOWED_TOP_KEYS = [
  "version",
  "streak",
  "bestStreak",
  "shields",
  "frozenDates",
  "lastCheckIn",
  "checkIns",
  "daily",
  "wrongBank",
  "subjectStats",
  "revengeCleared",
  "unlockedTitles",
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
const ALLOWED_WRONG_KEYS = [
  "subject",
  "year",
  "number",
  "unit",
  "wrongCount",
  "firstWrongAt",
  "lastWrongAt",
  "revengeDueAt",
  "masteredAt",
  "revengeCount",
];
const ALLOWED_STATS_KEYS = ["attempted", "correct"];
const PII_KEY_RE = /(name|nick|email|school|account|phone|user|student|parent|address|token)/i;
const XSS_RE = /<\s*\/?\s*[a-z]|javascript:|onerror\s*=|onload\s*=|onclick\s*=|<script|<img/i;
const MAX_COUNT = 1000000;
const MAX_EPOCH = 1e15;

export function emptySubjectStats() {
  return {
    math: { attempted: 0, correct: 0 },
    nature: { attempted: 0, correct: 0 },
    social: { attempted: 0, correct: 0 },
    english: { attempted: 0, correct: 0 },
    chinese: { attempted: 0, correct: 0 },
  };
}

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
    wrongBank: {},
    subjectStats: emptySubjectStats(),
    revengeCleared: 0,
    unlockedTitles: [],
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

export function isCanonicalQuestionKey(key) {
  return Boolean(parseQuestionKey(key));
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

function isSafeInt(value, min, max) {
  return typeof value === "number" && Number.isInteger(value) && Number.isFinite(value) && value >= min && value <= max;
}

function sanitizeUnit(value) {
  return typeof value === "string" && UNIT_RE.test(value) ? value : "";
}

function sanitizeEpoch(value, fallback = 0) {
  if (value == null) return fallback;
  const number = Number(value);
  if (!Number.isInteger(number) || !Number.isFinite(number) || number < 0 || number > MAX_EPOCH) return fallback;
  return number;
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

function sanitizeWrongEntry(key, raw) {
  const parsed = parseQuestionKey(key);
  if (!parsed || !raw || typeof raw !== "object") return null;
  const firstWrongAt = sanitizeEpoch(raw.firstWrongAt, 0);
  const lastWrongAt = sanitizeEpoch(raw.lastWrongAt, firstWrongAt);
  const revengeDueAt = sanitizeEpoch(raw.revengeDueAt, lastWrongAt + Q1_REVENGE_DELAY_MS);
  const masteredAt = raw.masteredAt == null ? null : sanitizeEpoch(raw.masteredAt, 0) || null;
  return {
    subject: parsed.subject,
    year: parsed.year,
    number: parsed.number,
    unit: sanitizeUnit(raw.unit),
    wrongCount: clampInt(raw.wrongCount, 1, MAX_COUNT) || 1,
    firstWrongAt,
    lastWrongAt,
    revengeDueAt,
    masteredAt,
    revengeCount: clampInt(raw.revengeCount, 0, MAX_COUNT),
  };
}

function sanitizeWrongBank(raw) {
  const bank = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return bank;
  for (const [key, value] of Object.entries(raw)) {
    const clean = sanitizeWrongEntry(key, value);
    if (clean) bank[key] = clean;
  }
  return bank;
}

function sanitizeSubjectStats(raw) {
  const stats = emptySubjectStats();
  if (!raw || typeof raw !== "object") return stats;
  for (const subject of Q1_MIXED_SUBJECTS) {
    const entry = raw[subject];
    if (!entry || typeof entry !== "object") continue;
    const attempted = clampInt(entry.attempted, 0, MAX_COUNT);
    const correct = Math.min(attempted, clampInt(entry.correct, 0, MAX_COUNT));
    stats[subject] = { attempted, correct };
  }
  return stats;
}

function sanitizeTitles(raw) {
  const seen = new Set();
  const titles = [];
  for (const id of Array.isArray(raw) ? raw : []) {
    if (!Q1_TITLE_IDS.includes(id) || seen.has(id)) continue;
    seen.add(id);
    titles.push(id);
  }
  return titles;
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
    wrongBank: sanitizeWrongBank(raw.wrongBank),
    subjectStats: sanitizeSubjectStats(raw.subjectStats),
    revengeCleared: clampInt(raw.revengeCleared, 0, MAX_COUNT),
    unlockedTitles: sanitizeTitles(raw.unlockedTitles),
  };
}

function objectHasForbiddenKey(value) {
  if (!value || typeof value !== "object") return false;
  for (const key of Object.keys(value)) {
    if (PII_KEY_RE.test(key) || key === "__proto__" || key === "constructor" || key === "prototype") return true;
  }
  return false;
}

function nestedHasPii(store) {
  if (objectHasForbiddenKey(store)) return true;
  const daily = store.daily && typeof store.daily === "object" ? store.daily : {};
  for (const [date, entry] of Object.entries(daily)) {
    if (!isIsoDate(date) || !entry || typeof entry !== "object") return true;
    for (const key of Object.keys(entry)) {
      if (PII_KEY_RE.test(key) || !ALLOWED_DAILY_KEYS.includes(key)) return true;
    }
  }
  const wrongBank = store.wrongBank && typeof store.wrongBank === "object" ? store.wrongBank : {};
  for (const [key, entry] of Object.entries(wrongBank)) {
    if (!KEY_RE.test(key) || !entry || typeof entry !== "object") return true;
    for (const field of Object.keys(entry)) {
      if (PII_KEY_RE.test(field) || !ALLOWED_WRONG_KEYS.includes(field)) return true;
    }
  }
  const stats = store.subjectStats && typeof store.subjectStats === "object" ? store.subjectStats : {};
  for (const [subject, entry] of Object.entries(stats)) {
    if (!Q1_MIXED_SUBJECTS.includes(subject) || !entry || typeof entry !== "object") return true;
    for (const field of Object.keys(entry)) {
      if (PII_KEY_RE.test(field) || !ALLOWED_STATS_KEYS.includes(field)) return true;
    }
  }
  return false;
}

export function storeHasPii(store) {
  if (!store || typeof store !== "object") return false;
  for (const key of Object.keys(store)) {
    if (PII_KEY_RE.test(key) || !ALLOWED_TOP_KEYS.includes(key)) return true;
  }
  return nestedHasPii(store);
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

export function isRevengeDue(entry, now = Date.now()) {
  if (!entry || entry.masteredAt) return false;
  return Number(now) >= Number(entry.revengeDueAt);
}

export function isRevengeCooling(entry, now = Date.now()) {
  if (!entry || entry.masteredAt) return false;
  return Number(now) < Number(entry.revengeDueAt);
}

export function revengeCounts(store, now = Date.now()) {
  const clean = sanitizeQ1Store(store);
  let due = 0;
  let cooling = 0;
  const pendingBySubject = emptySubjectStats();
  for (const entry of Object.values(clean.wrongBank)) {
    if (entry.masteredAt) continue;
    pendingBySubject[entry.subject].attempted += 1;
    if (isRevengeDue(entry, now)) due += 1;
    else cooling += 1;
  }
  return {
    due,
    cooling,
    pending: due + cooling,
    pendingBySubject: Object.fromEntries(Q1_MIXED_SUBJECTS.map((subject) => [subject, pendingBySubject[subject].attempted])),
  };
}

export function pickRevengeItems(store, now = Date.now(), limit = Q1_REVENGE_SESSION_MAX) {
  const clean = sanitizeQ1Store(store);
  return Object.entries(clean.wrongBank)
    .filter(([, entry]) => isRevengeDue(entry, now))
    .sort((left, right) => left[1].revengeDueAt - right[1].revengeDueAt || left[0].localeCompare(right[0]))
    .slice(0, Math.max(0, limit))
    .map(([key, entry]) => ({
      key,
      subject: entry.subject,
      year: entry.year,
      number: entry.number,
      unit: entry.unit,
    }));
}

export function masteryRows(store, now = Date.now()) {
  const clean = sanitizeQ1Store(store);
  const pending = revengeCounts(clean, now).pendingBySubject;
  return Q1_MIXED_SUBJECTS.map((subject) => {
    const stats = clean.subjectStats[subject];
    const attempted = stats.attempted || 0;
    const correct = stats.correct || 0;
    const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;
    return {
      subject,
      label: Q1_SUBJECT_LABELS[subject],
      attempted,
      correct,
      accuracy,
      pending: pending[subject] || 0,
    };
  });
}

function titleEligible(store, id) {
  if (id === "first_revenge") return store.revengeCleared >= 1;
  if (id === "revenge_5") return store.revengeCleared >= 5;
  if (id === "streak_7") return store.streak >= 7 || store.bestStreak >= 7;
  if (id === "five_subjects") return Q1_MIXED_SUBJECTS.every((subject) => (store.subjectStats[subject]?.attempted || 0) > 0);
  if (id === "math_savior") return (store.subjectStats.math?.correct || 0) >= 10;
  return false;
}

export function unlockPresetTitles(store) {
  const next = cloneStore(store);
  const notices = [];
  const unlocked = [];
  for (const id of Q1_TITLE_IDS) {
    if (next.unlockedTitles.includes(id) || !titleEligible(next, id)) continue;
    next.unlockedTitles.push(id);
    unlocked.push(id);
    notices.push(`解鎖稱號：${Q1_TITLE_LABELS[id]}`);
  }
  return { store: next, notices, unlocked };
}

export function recordPracticeResult(store, payload = {}) {
  const next = cloneStore(store);
  const notices = [];
  const parsed = parseQuestionKey(questionKey(payload.subject, payload.year, payload.number));
  if (!parsed) return { store: next, notices, mastered: false, recorded: false, unlocked: [] };
  const now = sanitizeEpoch(payload.now, Date.now()) || Date.now();
  const stats = next.subjectStats[parsed.subject];
  stats.attempted += 1;
  if (payload.correct) stats.correct += 1;
  const key = questionKey(parsed.subject, parsed.year, parsed.number);
  const existing = next.wrongBank[key];
  let mastered = false;
  if (!payload.correct) {
    const unit = sanitizeUnit(payload.unit) || existing?.unit || "";
    if (existing) {
      existing.wrongCount += 1;
      existing.lastWrongAt = now;
      existing.revengeDueAt = now + Q1_REVENGE_DELAY_MS;
      existing.masteredAt = null;
      existing.unit = unit;
      if (payload.revengeMode) existing.revengeCount += 1;
    } else {
      next.wrongBank[key] = {
        subject: parsed.subject,
        year: parsed.year,
        number: parsed.number,
        unit,
        wrongCount: 1,
        firstWrongAt: now,
        lastWrongAt: now,
        revengeDueAt: now + Q1_REVENGE_DELAY_MS,
        masteredAt: null,
        revengeCount: payload.revengeMode ? 1 : 0,
      };
    }
  } else if (existing && !existing.masteredAt) {
    if (payload.revengeMode) existing.revengeCount += 1;
    if (payload.revengeMode || now >= existing.revengeDueAt) {
      existing.masteredAt = now;
      next.revengeCleared += 1;
      mastered = true;
      notices.push("復仇成功！已從待復仇清單消滅");
    }
  }
  const titled = unlockPresetTitles(next);
  return {
    store: titled.store,
    notices: [...notices, ...titled.notices],
    mastered,
    recorded: true,
    unlocked: titled.unlocked,
  };
}

function containsXss(value) {
  if (typeof value === "string") return XSS_RE.test(value);
  if (Array.isArray(value)) return value.some(containsXss);
  if (value && typeof value === "object") return Object.values(value).some(containsXss);
  return false;
}

function rejectBackup(error) {
  return { ok: false, store: null, error };
}

function validateDailyEntry(date, entry) {
  if (!isIsoDate(date) || !entry || typeof entry !== "object" || Array.isArray(entry)) return "每日進度格式不正確。";
  if (objectHasForbiddenKey(entry)) return "備份含有不允許的欄位。";
  for (const key of Object.keys(entry)) {
    if (!ALLOWED_DAILY_KEYS.includes(key)) return "備份含有不允許的欄位。";
  }
  if (entry.mode != null && entry.mode !== "mixed" && entry.mode !== "single") return "每日進度格式不正確。";
  if (entry.subject != null && !Q1_MIXED_SUBJECTS.includes(entry.subject)) return "每日進度格式不正確。";
  if (entry.keys != null) {
    if (!Array.isArray(entry.keys) || entry.keys.length > Q1_DAILY_COUNT) return "題號鍵格式不正確。";
    if (entry.keys.some((key) => !isCanonicalQuestionKey(key))) return "題號鍵格式不正確。";
  }
  if (entry.answers != null) {
    if (!Array.isArray(entry.answers) || entry.answers.length > Q1_DAILY_COUNT) return "每日進度格式不正確。";
    if (entry.answers.some((value) => value !== "" && value !== "A" && value !== "B" && value !== "C" && value !== "D")) {
      return "每日進度格式不正確。";
    }
  }
  if (entry.checked != null) {
    if (!Array.isArray(entry.checked) || entry.checked.some((value) => typeof value !== "boolean")) return "每日進度格式不正確。";
  }
  if (entry.variant != null && !isSafeInt(entry.variant, 0, 9999)) return "每日進度格式不正確。";
  if (entry.correctCount != null && !isSafeInt(entry.correctCount, 0, Q1_DAILY_COUNT)) return "每日進度格式不正確。";
  if (entry.completed != null && typeof entry.completed !== "boolean") return "每日進度格式不正確。";
  return "";
}

function validateWrongEntry(key, entry) {
  const parsed = parseQuestionKey(key);
  if (!parsed) return "題號鍵格式不正確。";
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return "錯題紀錄格式不正確。";
  if (objectHasForbiddenKey(entry)) return "備份含有不允許的欄位。";
  for (const field of Object.keys(entry)) {
    if (!ALLOWED_WRONG_KEYS.includes(field)) return "備份含有不允許的欄位。";
  }
  if (entry.subject != null && entry.subject !== parsed.subject) return "題號鍵格式不正確。";
  if (entry.year != null && entry.year !== parsed.year) return "題號鍵格式不正確。";
  if (entry.number != null && entry.number !== parsed.number) return "題號鍵格式不正確。";
  if (entry.unit != null && entry.unit !== "" && !UNIT_RE.test(entry.unit)) return "錯題紀錄格式不正確。";
  if (entry.wrongCount != null && !isSafeInt(entry.wrongCount, 1, MAX_COUNT)) return "錯題紀錄格式不正確。";
  if (entry.revengeCount != null && !isSafeInt(entry.revengeCount, 0, MAX_COUNT)) return "錯題紀錄格式不正確。";
  for (const field of ["firstWrongAt", "lastWrongAt", "revengeDueAt"]) {
    if (entry[field] != null && !isSafeInt(entry[field], 0, MAX_EPOCH)) return "錯題紀錄格式不正確。";
  }
  if (entry.masteredAt != null && !isSafeInt(entry.masteredAt, 0, MAX_EPOCH)) return "錯題紀錄格式不正確。";
  return "";
}

export function validateQ1Backup(raw, { byteLength = 0 } = {}) {
  if (byteLength > Q1_BACKUP_MAX_BYTES) return rejectBackup("備份檔太大，請使用 256 KB 以內的 JSON。");
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return rejectBackup("備份檔不是有效的 JSON 物件。");
  if (containsXss(raw)) return rejectBackup("備份檔含有不安全的內容，已拒絕匯入。");
  if (objectHasForbiddenKey(raw)) return rejectBackup("備份檔含有不允許的欄位。");
  for (const key of Object.keys(raw)) {
    if (!ALLOWED_TOP_KEYS.includes(key)) return rejectBackup("備份檔含有不允許的欄位。");
  }
  if (raw.version !== Q1_VERSION) return rejectBackup("備份檔版本不符。");
  for (const field of ["streak", "bestStreak"]) {
    if (raw[field] != null && !isSafeInt(raw[field], 0, 100000)) return rejectBackup("備份檔數字格式不正確。");
  }
  if (raw.shields != null && !isSafeInt(raw.shields, 0, Q1_MAX_SHIELDS)) return rejectBackup("備份檔數字格式不正確。");
  if (raw.revengeCleared != null && !isSafeInt(raw.revengeCleared, 0, MAX_COUNT)) return rejectBackup("備份檔數字格式不正確。");
  if (raw.lastCheckIn != null && raw.lastCheckIn !== "" && !isIsoDate(raw.lastCheckIn)) return rejectBackup("備份檔日期格式不正確。");
  for (const field of ["frozenDates", "checkIns"]) {
    if (raw[field] == null) continue;
    if (!Array.isArray(raw[field]) || raw[field].some((value) => !isIsoDate(value))) return rejectBackup("備份檔日期格式不正確。");
  }
  if (raw.daily != null) {
    if (!raw.daily || typeof raw.daily !== "object" || Array.isArray(raw.daily)) return rejectBackup("每日進度格式不正確。");
    for (const [date, entry] of Object.entries(raw.daily)) {
      const error = validateDailyEntry(date, entry);
      if (error) return rejectBackup(error);
    }
  }
  if (raw.wrongBank != null) {
    if (!raw.wrongBank || typeof raw.wrongBank !== "object" || Array.isArray(raw.wrongBank)) return rejectBackup("錯題紀錄格式不正確。");
    for (const [key, entry] of Object.entries(raw.wrongBank)) {
      const error = validateWrongEntry(key, entry);
      if (error) return rejectBackup(error);
    }
  }
  if (raw.subjectStats != null) {
    if (!raw.subjectStats || typeof raw.subjectStats !== "object" || Array.isArray(raw.subjectStats)) {
      return rejectBackup("練習統計格式不正確。");
    }
    for (const [subject, entry] of Object.entries(raw.subjectStats)) {
      if (!Q1_MIXED_SUBJECTS.includes(subject) || !entry || typeof entry !== "object" || Array.isArray(entry)) {
        return rejectBackup("練習統計格式不正確。");
      }
      if (objectHasForbiddenKey(entry)) return rejectBackup("備份含有不允許的欄位。");
      for (const field of Object.keys(entry)) {
        if (!ALLOWED_STATS_KEYS.includes(field)) return rejectBackup("備份含有不允許的欄位。");
      }
      if (entry.attempted != null && !isSafeInt(entry.attempted, 0, MAX_COUNT)) return rejectBackup("練習統計格式不正確。");
      if (entry.correct != null && !isSafeInt(entry.correct, 0, MAX_COUNT)) return rejectBackup("練習統計格式不正確。");
      if ((entry.correct || 0) > (entry.attempted || 0)) return rejectBackup("練習統計格式不正確。");
    }
  }
  if (raw.unlockedTitles != null) {
    if (!Array.isArray(raw.unlockedTitles) || raw.unlockedTitles.some((id) => !Q1_TITLE_IDS.includes(id))) {
      return rejectBackup("稱號資料格式不正確。");
    }
  }
  const store = sanitizeQ1Store(raw);
  if (storeHasPii(store)) return rejectBackup("備份檔含有不允許的欄位。");
  return { ok: true, store, error: "" };
}

export function parseQ1BackupText(text, byteLength = 0) {
  const size = byteLength || (typeof text === "string" ? new TextEncoder().encode(text).length : 0);
  if (size > Q1_BACKUP_MAX_BYTES) return rejectBackup("備份檔太大，請使用 256 KB 以內的 JSON。");
  if (typeof text !== "string" || !text.trim()) return rejectBackup("備份檔不是有效的 JSON。");
  if (XSS_RE.test(text)) return rejectBackup("備份檔含有不安全的內容，已拒絕匯入。");
  try {
    return validateQ1Backup(JSON.parse(text), { byteLength: size });
  } catch {
    return rejectBackup("備份檔不是有效的 JSON。");
  }
}

export function exportQ1Backup(store) {
  return sanitizeQ1Store(store);
}

export function backupContainsForbiddenText(payload) {
  const text = typeof payload === "string" ? payload : JSON.stringify(payload);
  if (XSS_RE.test(text)) return true;
  if (PII_KEY_RE.test(text) && /"(name|nick|email|school|phone|nickname)"\s*:/.test(text)) return true;
  return /"stem"|"passage"|"figures"|"options"/.test(text);
}

export function backupFileName(date) {
  return `school-math-backup-${isIsoDate(date) ? date : "export"}.json`;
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

export function isDailyBatchGraded(daily) {
  return isDailyComplete(daily);
}

export function normalizeChoiceLetter(value) {
  return value === "A" || value === "B" || value === "C" || value === "D" ? value : "";
}

export function answeredChoiceCount(answers) {
  return (Array.isArray(answers) ? answers : []).filter((value) => normalizeChoiceLetter(value)).length;
}

export function gradeGameChoice(answer, selected) {
  const key = normalizeChoiceLetter(answer);
  const choice = normalizeChoiceLetter(selected);
  if (!choice) {
    return { status: "unanswered", selected: "", answer: key, ok: false, recorded: false };
  }
  const ok = Boolean(key) && choice === key;
  return { status: ok ? "ok" : "bad", selected: choice, answer: key, ok, recorded: true };
}

function sameDailyKeys(daily, keys) {
  return Boolean(
    daily
    && Array.isArray(daily.keys)
    && Array.isArray(keys)
    && daily.keys.length === keys.length
    && daily.keys.join("|") === keys.join("|"),
  );
}

function batchItems(payload) {
  return Array.isArray(payload?.items) ? payload.items : [];
}

function batchAnswers(payload, count) {
  return Array.from({ length: count }, (_, index) => normalizeChoiceLetter(Array.isArray(payload?.answers) ? payload.answers[index] : ""));
}

function recordBatchItem(store, item, graded, { revengeMode = false, now } = {}) {
  if (!graded.recorded) {
    return { store, notices: [], mastered: false, recorded: false, unlocked: [] };
  }
  return recordPracticeResult(store, {
    subject: item?.subject,
    year: item?.year,
    number: item?.number,
    unit: item?.unit || "",
    correct: graded.ok,
    revengeMode,
    now,
  });
}

export function settleDailyBatch(store, today, payload = {}) {
  const next = cloneStore(store);
  const notices = [];
  const items = batchItems(payload);
  const keys = (Array.isArray(payload.keys) ? payload.keys : items.map((item) => questionKey(item?.subject, item?.year, item?.number)))
    .filter((key) => KEY_RE.test(key))
    .slice(0, Q1_DAILY_COUNT);
  const answers = batchAnswers(payload, Q1_DAILY_COUNT);
  const existing = todayDaily(next, today);
  const sameSet = sameDailyKeys(existing, keys);
  if (sameSet && isDailyBatchGraded(existing)) {
    const results = items.slice(0, Q1_DAILY_COUNT).map((item, index) => gradeGameChoice(item?.answer, answers[index] || existing.answers?.[index] || ""));
    return {
      store: next,
      notices,
      alreadySettled: true,
      rejected: false,
      results,
      correctCount: typeof existing.correctCount === "number" ? existing.correctCount : results.filter((row) => row.ok).length,
      unansweredCount: results.filter((row) => row.status === "unanswered").length,
      unlocked: [],
    };
  }
  if (answeredChoiceCount(answers) === 0) {
    return {
      store: next,
      notices: ["請至少作答 1 題再核對答案"],
      alreadySettled: false,
      rejected: true,
      results: items.slice(0, Q1_DAILY_COUNT).map((item, index) => gradeGameChoice(item?.answer, answers[index])),
      correctCount: 0,
      unansweredCount: Q1_DAILY_COUNT,
      unlocked: [],
    };
  }
  let current = next;
  const results = [];
  let correctCount = 0;
  let unansweredCount = 0;
  const priorChecked = sameSet && Array.isArray(existing?.checked) ? existing.checked : [];
  for (let index = 0; index < Q1_DAILY_COUNT; index += 1) {
    const item = items[index] || {};
    const graded = gradeGameChoice(item.answer, answers[index]);
    results.push(graded);
    if (graded.status === "unanswered") unansweredCount += 1;
    if (graded.ok) correctCount += 1;
    if (priorChecked[index] === true) continue;
    const recorded = recordBatchItem(current, item, graded, { revengeMode: false, now: payload.now });
    current = recorded.store;
    if (recorded.notices?.length) notices.push(...recorded.notices);
  }
  const checked = Array.from({ length: Q1_DAILY_COUNT }, () => true);
  const allAnswered = unansweredCount === 0;
  const saved = saveDailyProgress(current, today, {
    keys,
    answers,
    checked,
    mode: payload.mode === "single" ? "single" : "mixed",
    subject: Q1_MIXED_SUBJECTS.includes(payload.subject) ? payload.subject : "math",
    variant: clampInt(payload.variant, 0, 9999),
    completed: allAnswered,
    correctCount,
  });
  if (!allAnswered) {
    notices.push("需完成全部 5 題才算今日連勝打卡");
    return {
      store: saved,
      notices,
      alreadySettled: false,
      rejected: false,
      results,
      correctCount,
      unansweredCount,
      unlocked: saved.unlockedTitles.filter((id) => !next.unlockedTitles.includes(id)),
      awarded: 0,
      alreadyDone: false,
    };
  }
  const checkin = completeCheckIn(saved, today, {
    keys,
    answers,
    checked,
    mode: payload.mode === "single" ? "single" : "mixed",
    subject: Q1_MIXED_SUBJECTS.includes(payload.subject) ? payload.subject : "math",
    variant: clampInt(payload.variant, 0, 9999),
    correctCount,
  });
  return {
    store: checkin.store,
    notices: [...notices, ...checkin.notices],
    alreadySettled: false,
    rejected: false,
    results,
    correctCount,
    unansweredCount,
    unlocked: checkin.store.unlockedTitles.filter((id) => !next.unlockedTitles.includes(id)),
    awarded: checkin.awarded,
    alreadyDone: checkin.alreadyDone,
  };
}

export function settleRevengeBatch(store, payload = {}) {
  const next = cloneStore(store);
  const notices = [];
  const items = batchItems(payload);
  const answers = batchAnswers(payload, items.length);
  if (payload.alreadySettled) {
    const results = items.map((item, index) => gradeGameChoice(item?.answer, answers[index]));
    return {
      store: next,
      notices,
      alreadySettled: true,
      rejected: false,
      results,
      correctCount: results.filter((row) => row.ok).length,
      unansweredCount: results.filter((row) => row.status === "unanswered").length,
      clearedCount: 0,
      unlocked: [],
    };
  }
  if (answeredChoiceCount(answers) === 0) {
    return {
      store: next,
      notices: ["請至少作答 1 題再核對答案"],
      alreadySettled: false,
      rejected: true,
      results: items.map((item, index) => gradeGameChoice(item?.answer, answers[index])),
      correctCount: 0,
      unansweredCount: items.length,
      clearedCount: 0,
      unlocked: [],
    };
  }
  let current = next;
  const results = [];
  let correctCount = 0;
  let unansweredCount = 0;
  let clearedCount = 0;
  for (let index = 0; index < items.length; index += 1) {
    const item = items[index] || {};
    const graded = gradeGameChoice(item.answer, answers[index]);
    const recorded = recordBatchItem(current, item, graded, { revengeMode: true, now: payload.now });
    current = recorded.store;
    if (recorded.notices?.length) notices.push(...recorded.notices);
    if (graded.status === "unanswered") unansweredCount += 1;
    if (graded.ok) correctCount += 1;
    if (recorded.mastered) clearedCount += 1;
    results.push({ ...graded, mastered: Boolean(recorded.mastered) });
  }
  return {
    store: current,
    notices,
    alreadySettled: false,
    rejected: false,
    results,
    correctCount,
    unansweredCount,
    clearedCount,
    unlocked: current.unlockedTitles.filter((id) => !next.unlockedTitles.includes(id)),
  };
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
    const titled = unlockPresetTitles(next);
    return { store: titled.store, notices: [...notices, ...titled.notices], awarded: 0, consumed: visited.consumed, alreadyDone: true, reset: visited.reset };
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
  const titled = unlockPresetTitles(next);
  return { store: titled.store, notices: [...notices, ...titled.notices], awarded, consumed: visited.consumed, alreadyDone: false, reset: visited.reset };
}

export const Q1_GAME_TABS = ["daily", "revenge", "stats"];
export const Q1_STARTER_TITLE = "新手刷題者";
export const Q1_MASTERY_DISCLAIMER = "本機練習統計（僅供個人練習參考，非官方會考成績預測）";

export function normalizeGameTab(tab) {
  return Q1_GAME_TABS.includes(tab) ? tab : "daily";
}

export function currentPresetTitle(store) {
  const clean = sanitizeQ1Store(store);
  const titles = Array.isArray(clean.unlockedTitles) ? clean.unlockedTitles : [];
  if (!titles.length) return { id: "", label: Q1_STARTER_TITLE, starter: true };
  const id = titles[titles.length - 1];
  const label = Q1_TITLE_LABELS[id];
  if (typeof label !== "string" || !label) return { id: "", label: Q1_STARTER_TITLE, starter: true };
  return { id, label, starter: false };
}

export function remainingCooldownMs(entry, now = Date.now()) {
  if (!entry || entry.masteredAt) return 0;
  const due = Number(entry.revengeDueAt);
  const stamp = Number(now);
  if (!Number.isFinite(due) || !Number.isFinite(stamp)) return 0;
  return Math.max(0, due - stamp);
}

export function formatCooldownRemaining(ms) {
  const total = Math.max(0, Math.ceil(Number(ms) / 1000) || 0);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (hours >= 1) return minutes ? `剩餘 ${hours} 小時 ${minutes} 分` : `剩餘 ${hours} 小時`;
  if (minutes >= 1) return `剩餘 ${minutes} 分`;
  return "即將可復仇";
}

export function coolingRevengeItems(store, now = Date.now()) {
  const clean = sanitizeQ1Store(store);
  return Object.entries(clean.wrongBank)
    .filter(([, entry]) => isRevengeCooling(entry, now))
    .sort((left, right) => left[1].revengeDueAt - right[1].revengeDueAt || left[0].localeCompare(right[0]))
    .map(([key, entry]) => ({
      key,
      subject: entry.subject,
      year: entry.year,
      number: entry.number,
      remainingMs: remainingCooldownMs(entry, now),
    }));
}

export function dueRevengeItems(store, now = Date.now()) {
  const clean = sanitizeQ1Store(store);
  return Object.entries(clean.wrongBank)
    .filter(([, entry]) => isRevengeDue(entry, now))
    .sort((left, right) => left[1].revengeDueAt - right[1].revengeDueAt || left[0].localeCompare(right[0]))
    .map(([key, entry]) => ({
      key,
      subject: entry.subject,
      year: entry.year,
      number: entry.number,
    }));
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

export function mutateStoredQ1(storage, mutator, { selftest = false, fallback = null, dirty = false } = {}) {
  if (selftest) {
    const base = sanitizeQ1Store(fallback || emptyQ1Store());
    return { store: sanitizeQ1Store(mutator(base)), wrote: false, changed: false, readable: false };
  }
  let readable = false;
  let fresh = sanitizeQ1Store(fallback || emptyQ1Store());
  if (!dirty) {
    try {
      if (storageAvailable(storage)) {
        fresh = loadQ1Store(storage, { selftest: false });
        readable = true;
      }
    } catch {
      readable = false;
    }
  } else {
    readable = storageAvailable(storage);
  }
  const next = sanitizeQ1Store(mutator(fresh));
  const changed = !q1StoresEqual(fresh, next);
  let wrote = false;
  if ((changed || dirty) && readable) wrote = saveQ1Store(storage, next, { selftest: false });
  return { store: next, wrote, changed, readable };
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

export function clearQ1Store(storage, { selftest = false } = {}) {
  if (selftest) return emptyQ1Store();
  removeQ1Store(storage, { selftest: false });
  return emptyQ1Store();
}

const Q1Progress = {
  Q1_STORAGE_KEY,
  Q1_VERSION,
  Q1_MAX_SHIELDS,
  Q1_DAILY_COUNT,
  Q1_MIXED_SUBJECTS,
  Q1_SUBJECT_LABELS,
  Q1_REVENGE_DELAY_MS,
  Q1_REVENGE_SESSION_MAX,
  Q1_BACKUP_MAX_BYTES,
  Q1_TITLE_IDS,
  Q1_TITLE_LABELS,
  emptyQ1Store,
  emptySubjectStats,
  isIsoDate,
  addIsoDays,
  daysBetween,
  questionKey,
  parseQuestionKey,
  isCanonicalQuestionKey,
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
  isDailyBatchGraded,
  normalizeChoiceLetter,
  answeredChoiceCount,
  gradeGameChoice,
  settleDailyBatch,
  settleRevengeBatch,
  saveDailyProgress,
  completeCheckIn,
  recordQ1CheckIn,
  landingStatus,
  Q1_GAME_TABS,
  Q1_STARTER_TITLE,
  Q1_MASTERY_DISCLAIMER,
  normalizeGameTab,
  currentPresetTitle,
  remainingCooldownMs,
  formatCooldownRemaining,
  coolingRevengeItems,
  dueRevengeItems,
  q1StoresEqual,
  loadQ1Store,
  saveQ1Store,
  readRawQ1,
  removeQ1Store,
  clearQ1Store,
  isRevengeDue,
  isRevengeCooling,
  revengeCounts,
  pickRevengeItems,
  masteryRows,
  unlockPresetTitles,
  recordPracticeResult,
  validateQ1Backup,
  parseQ1BackupText,
  exportQ1Backup,
  backupContainsForbiddenText,
  backupFileName,
};

if (typeof window !== "undefined") {
  window.Q1Progress = Q1Progress;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = Q1Progress;
}

export default Q1Progress;
