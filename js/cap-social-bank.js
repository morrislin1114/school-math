import { hashString, mulberry32 } from "./engine.js?v=20261227p";
import { SOCIAL_DOMAIN, SOCIAL_UNITS } from "./social-topics.js?v=20261227p";
import { formatCitation } from "./cap-format.js?v=20261227p";
import { ITEMS as ITEMS_106 } from "./cap-social-items/106.js?v=20261227p";
import { ITEMS as ITEMS_107 } from "./cap-social-items/107.js?v=20261227p";
import { ITEMS as ITEMS_108 } from "./cap-social-items/108.js?v=20261227p";
import { ITEMS as ITEMS_109 } from "./cap-social-items/109.js?v=20261227p";
import { ITEMS as ITEMS_110 } from "./cap-social-items/110.js?v=20261227p";
import { ITEMS as ITEMS_111 } from "./cap-social-items/111.js?v=20261227p";
import { ITEMS as ITEMS_112 } from "./cap-social-items/112.js?v=20261227p";
import { ITEMS as ITEMS_113 } from "./cap-social-items/113.js?v=20261227p";
import { ITEMS as ITEMS_114 } from "./cap-social-items/114.js?v=20261227p";
import { ITEMS as ITEMS_115 } from "./cap-social-items/115.js?v=20261227p";

export const CAP_SOCIAL_UNIT_ORDER = [
  "indig", "ancworld", "earlycn", "midcn", "latecn", "modworld", "earlytw", "qingtw", "moderncn", "jptw", "contemp", "postwar",
  "mapskill", "twland", "twclim", "twhuman", "cngeo", "wphys", "wregion", "whuman", "global",
  "culture", "family", "media", "rights", "gov", "law", "econ", "intl",
];

const RAW = [ITEMS_106, ITEMS_107, ITEMS_108, ITEMS_109, ITEMS_110, ITEMS_111, ITEMS_112, ITEMS_113, ITEMS_114, ITEMS_115].flat().map((item) => ({
  ...item,
  figures: item.figures || [],
  passage: item.passage || "",
  group: item.group || "",
}));

assignDifficulty(RAW);

export const CAP_SOCIAL_BANK = RAW;

export function socialCapSeed(date, unitId, variant, year = 0) {
  return hashString(`social|${date}|${unitId}|${year || 0}|${variant}`);
}

export function socialCapPool(unitId, year = 0) {
  return CAP_SOCIAL_BANK.filter((item) => item.unit === unitId && (!year || item.year === Number(year)));
}

export function sampleSocialCapSet(unitId, seed, year = 0, limit = 10) {
  const pool = socialCapPool(unitId, year);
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

export function socialCapUnitForDate(dateStr) {
  const units = socialCapRailUnits();
  const [year, month, day] = dateStr.split("-").map(Number);
  const utc = Date.UTC(year, month - 1, day);
  const epoch = Date.UTC(2026, 0, 1);
  const diff = Math.floor((utc - epoch) / 86400000);
  const index = ((diff % units.length) + units.length) % units.length;
  return units[index];
}

export function socialCapDraftKey(date, unitId, variant, year = 0) {
  return `social|${date}|${unitId}|${variant}|${Number(year) || 0}`;
}

export function socialCapVariantKey(date, unitId, year = 0) {
  return `social|${date}|${unitId}|${Number(year) || 0}`;
}

export function socialCapYears() {
  return [...new Set(CAP_SOCIAL_BANK.map((item) => item.year))].sort((left, right) => right - left);
}

export function socialCapRailUnits() {
  const present = new Set(CAP_SOCIAL_BANK.map((item) => item.unit));
  return CAP_SOCIAL_UNIT_ORDER.filter((id) => present.has(id)).map((id) => ({
    id,
    name: SOCIAL_UNITS[id],
    domain: SOCIAL_DOMAIN[id],
    grade: "會考",
    blurb: `${SOCIAL_UNITS[id]}的 106–115 年社會科歷屆選擇題。`,
    hint: "",
  }));
}

export function socialToProblem(item) {
  return {
    id: `${item.year}-${item.number}`,
    year: item.year,
    number: item.number,
    unit: item.unit,
    difficulty: item.difficulty,
    prompt: SOCIAL_UNITS[item.unit] || item.unit,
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

