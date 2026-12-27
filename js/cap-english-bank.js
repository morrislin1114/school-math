import { hashString, mulberry32 } from "./engine.js?v=20261227l";
import { ENGLISH_DOMAIN, ENGLISH_UNITS } from "./english-topics.js?v=20261227l";
import { formatCitation } from "./cap-format.js?v=20261227l";
import { ITEMS as ITEMS_106 } from "./cap-english-items/106.js?v=20261227l";
import { ITEMS as ITEMS_107 } from "./cap-english-items/107.js?v=20261227l";
import { ITEMS as ITEMS_108 } from "./cap-english-items/108.js?v=20261227l";
import { ITEMS as ITEMS_109 } from "./cap-english-items/109.js?v=20261227l";
import { ITEMS as ITEMS_110 } from "./cap-english-items/110.js?v=20261227l";
import { ITEMS as ITEMS_111 } from "./cap-english-items/111.js?v=20261227l";
import { ITEMS as ITEMS_112 } from "./cap-english-items/112.js?v=20261227l";
import { ITEMS as ITEMS_113 } from "./cap-english-items/113.js?v=20261227l";
import { ITEMS as ITEMS_114 } from "./cap-english-items/114.js?v=20261227l";
import { ITEMS as ITEMS_115 } from "./cap-english-items/115.js?v=20261227l";

export const CAP_ENGLISH_UNIT_ORDER = [
  "evword", "evphrase",
  "etense", "evoice", "ecomp", "erel", "everb", "econj", "eprep", "epron", "eclause", "eagree", "eorder",
  "ecloze",
  "euse", "echart", "eread", "ecross", "edialog", "epoem", "ecomic",
];

const RAW = [ITEMS_106, ITEMS_107, ITEMS_108, ITEMS_109, ITEMS_110, ITEMS_111, ITEMS_112, ITEMS_113, ITEMS_114, ITEMS_115].flat().map((item) => ({
  ...item,
  figures: item.figures || [],
  passage: item.passage || "",
  group: item.group || "",
}));

assignDifficulty(RAW);

export const CAP_ENGLISH_BANK = RAW;

export function englishCapSeed(date, unitId, variant, year = 0) {
  return hashString(`english|${date}|${unitId}|${year || 0}|${variant}`);
}

export function englishCapPool(unitId, year = 0) {
  return CAP_ENGLISH_BANK.filter((item) => item.unit === unitId && (!year || item.year === Number(year)));
}

export function sampleEnglishCapSet(unitId, seed, year = 0, limit = 10) {
  const pool = englishCapPool(unitId, year);
  if (pool.length <= limit) return orderBand(pool);
  const rng = mulberry32(seed >>> 0);
  const picked = [];
  const seen = new Set();
  const take = (list, count) => {
    for (const item of list) {
      if (count <= 0 || picked.length >= limit) return;
      const id = `${item.year}-${item.number}`;
      if (seen.has(id)) continue;
      seen.add(id);
      picked.push(item);
      count -= 1;
    }
  };
  take(shuffle(rng, pool.filter((item) => item.difficulty === "basic")), 6);
  take(shuffle(rng, pool.filter((item) => item.difficulty === "advanced")), 4);
  if (picked.length < limit) take(shuffle(rng, pool), limit - picked.length);
  return orderBand(picked).slice(0, limit);
}

export function englishCapUnitForDate(dateStr) {
  const units = englishCapRailUnits();
  const [year, month, day] = dateStr.split("-").map(Number);
  const utc = Date.UTC(year, month - 1, day);
  const epoch = Date.UTC(2026, 0, 1);
  const diff = Math.floor((utc - epoch) / 86400000);
  const index = ((diff % units.length) + units.length) % units.length;
  return units[index];
}

export function englishCapDraftKey(date, unitId, variant, year = 0) {
  return `english|${date}|${unitId}|${variant}|${Number(year) || 0}`;
}

export function englishCapVariantKey(date, unitId, year = 0) {
  return `english|${date}|${unitId}|${Number(year) || 0}`;
}

export function englishCapYears() {
  return [...new Set(CAP_ENGLISH_BANK.map((item) => item.year))].sort((left, right) => right - left);
}

export function englishCapRailUnits() {
  const present = new Set(CAP_ENGLISH_BANK.map((item) => item.unit));
  return CAP_ENGLISH_UNIT_ORDER.filter((id) => present.has(id)).map((id) => ({
    id,
    name: ENGLISH_UNITS[id],
    domain: ENGLISH_DOMAIN[id],
    grade: "會考",
    blurb: `${ENGLISH_UNITS[id]}的 106–115 年英文科閱讀歷屆選擇題。收錄閱讀測驗（不含聽力音檔，聽力題本可於「歷屆試題」檢視）`,
    hint: "",
  }));
}

export function englishToProblem(item) {
  return {
    id: `${item.year}-${item.number}`,
    year: item.year,
    number: item.number,
    unit: item.unit,
    difficulty: item.difficulty,
    prompt: ENGLISH_UNITS[item.unit] || item.unit,
    stem: item.stem,
    passage: item.passage || "",
    figures: (item.figures || []).map((figure) => ({
      src: figure.src,
      alt: figure.alt || `${item.year}年第${item.number}題附圖`,
    })),
    options: item.options,
    answer: {
      kind: "choice",
      letter: item.answer,
      plain: item.answer,
      latex: item.answer,
    },
    steps: item.steps,
    citation: formatCitation(item.year, item.number),
  };
}

function assignDifficulty(items) {
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.unit)) groups.set(item.unit, []);
    groups.get(item.unit).push(item);
  }
  for (const list of groups.values()) {
    const ranked = [...list].sort((left, right) => right.number - left.number || right.year - left.year);
    let advancedCount = 0;
    if (list.length >= 10) {
      advancedCount = Math.min(list.length - 6, Math.max(4, Math.round(list.length * 0.4)));
    } else if (list.length >= 4) {
      advancedCount = 1;
    }
    const advanced = new Set(ranked.slice(0, advancedCount));
    for (const item of list) item.difficulty = advanced.has(item) ? "advanced" : "basic";
  }
}

function shuffle(rng, list) {
  const out = list.slice();
  for (let index = out.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1));
    [out[index], out[swap]] = [out[swap], out[index]];
  }
  return out;
}

function orderBand(list) {
  return [...list].sort((left, right) => {
    const band = (left.difficulty === "advanced") - (right.difficulty === "advanced");
    if (band) return band;
    return right.year - left.year || left.number - right.number;
  });
}
