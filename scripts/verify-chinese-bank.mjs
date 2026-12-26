#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { CAP_TAKEDOWN_URL, CAP_THIRD_PARTY_NOTE, formatCitation } from "../js/cap-format.js";
import { CHINESE_ITEMS, CHINESE_UNITS } from "../js/chinese-topics.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ITEMS_DIR = join(ROOT, "js/cap-chinese-items");
const FIGURE_ROOT = join(ROOT, "assets/cap-chinese-figures");
const OFFICIAL_ANSWERS = {
  106: "BDCCACCBDDAADABCCBBBCACBDABDCCAADCBACDBDABADBADB",
  107: "CBADABDACABABCBAABDACCCDCACDCBBADADBCDCDBADCBDBD",
  108: "DADCDDACBAADCBCCDBACABABBCCDCCABDDAACBADBDBDCBAB",
  109: "BDDADBBBCADCCCAAABBBCDDACCBDDBADDABBDCBACACABDCD",
  110: "ADCBCAADDBBBABCBADCDBDADBCABDCDDDCCBBAACBABDADCD",
  111: "DAABDCCCBCADCADAAABCDABADCCDBBDCBCDBBADBCD",
  112: "DDCCDCAAADCABCBDACABCDDBDAABCACBCBBCBADDBD",
  113: "DDBBCDBCBACCCBCDBADACADAADABDCAABDCCBBBCDB",
  114: "DBBBAABCCADCCAAACDADDBDBBABCCDCCDADBCADBDB",
  115: "BADADDCCCDBDABAADDABDCBBABBADDCACBCCCACCBB",
};
const EXPECTED_COUNTS = {
  106: 48,
  107: 48,
  108: 48,
  109: 48,
  110: 48,
  111: 42,
  112: 42,
  113: 42,
  114: 42,
  115: 42,
};
const PASSAGE_GROUPS = {
  106: [
    { group: "35-36", numbers: [35, 36] },
    { group: "37-38", numbers: [37, 38] },
    { group: "39-40", numbers: [39, 40] },
    { group: "41-42", numbers: [41, 42] },
    { group: "43-44", numbers: [43, 44] },
    { group: "45-46", numbers: [45, 46] },
    { group: "47-48", numbers: [47, 48] },
  ],
  107: [
    { group: "34-35", numbers: [34, 35] },
    { group: "36-37", numbers: [36, 37] },
    { group: "38-39", numbers: [38, 39] },
    { group: "40-41", numbers: [40, 41] },
    { group: "42-43", numbers: [42, 43] },
    { group: "44-46", numbers: [44, 45, 46] },
    { group: "47-48", numbers: [47, 48] },
  ],
  108: [
    { group: "35-36", numbers: [35, 36] },
    { group: "37-38", numbers: [37, 38] },
    { group: "39-40", numbers: [39, 40] },
    { group: "41-42", numbers: [41, 42] },
    { group: "43-44", numbers: [43, 44] },
    { group: "45-46", numbers: [45, 46] },
    { group: "47-48", numbers: [47, 48] },
  ],
  109: [
    { group: "35-36", numbers: [35, 36] },
    { group: "37-38", numbers: [37, 38] },
    { group: "39-40", numbers: [39, 40] },
    { group: "41-42", numbers: [41, 42] },
    { group: "43-44", numbers: [43, 44] },
    { group: "45-46", numbers: [45, 46] },
    { group: "47-48", numbers: [47, 48] },
  ],
  110: [
    { group: "33-34", numbers: [33, 34] },
    { group: "35-36", numbers: [35, 36] },
    { group: "37-38", numbers: [37, 38] },
    { group: "39-41", numbers: [39, 40, 41] },
    { group: "42-43", numbers: [42, 43] },
    { group: "44-45", numbers: [44, 45] },
    { group: "46-48", numbers: [46, 47, 48] },
  ],
  111: [
    { group: "26-27", numbers: [26, 27] },
    { group: "28-29", numbers: [28, 29] },
    { group: "30-31", numbers: [30, 31] },
    { group: "32-33", numbers: [32, 33] },
    { group: "34-35", numbers: [34, 35] },
    { group: "36-38", numbers: [36, 37, 38] },
    { group: "39-40", numbers: [39, 40] },
    { group: "41-42", numbers: [41, 42] },
  ],
  112: [
    { group: "25-26", numbers: [25, 26] },
    { group: "27-29", numbers: [27, 28, 29] },
    { group: "30-31", numbers: [30, 31] },
    { group: "32-33", numbers: [32, 33] },
    { group: "34-35", numbers: [34, 35] },
    { group: "36-38", numbers: [36, 37, 38] },
    { group: "39-40", numbers: [39, 40] },
    { group: "41-42", numbers: [41, 42] },
  ],
  113: [
    { group: "25-26", numbers: [25, 26] },
    { group: "27-28", numbers: [27, 28] },
    { group: "29-30", numbers: [29, 30] },
    { group: "31-32", numbers: [31, 32] },
    { group: "33-35", numbers: [33, 34, 35] },
    { group: "36-37", numbers: [36, 37] },
    { group: "38-39", numbers: [38, 39] },
    { group: "40-42", numbers: [40, 41, 42] },
  ],
  114: [
    { group: "25-26", numbers: [25, 26] },
    { group: "27-28", numbers: [27, 28] },
    { group: "29-31", numbers: [29, 30, 31] },
    { group: "32-33", numbers: [32, 33] },
    { group: "34-35", numbers: [34, 35] },
    { group: "36-37", numbers: [36, 37] },
    { group: "38-39", numbers: [38, 39] },
    { group: "40-42", numbers: [40, 41, 42] },
  ],
  115: [
    { group: "24-25", numbers: [24, 25] },
    { group: "26-29", numbers: [26, 27, 28, 29] },
    { group: "30-32", numbers: [30, 31, 32] },
    { group: "33-34", numbers: [33, 34] },
    { group: "35-36", numbers: [35, 36] },
    { group: "37-38", numbers: [37, 38] },
    { group: "39-40", numbers: [39, 40] },
    { group: "41-42", numbers: [41, 42] },
  ],
};
const FIGURE_REQUIRED = {
  106: new Set([9, 10, 22, 24, 30]),
  107: new Set([4, 20, 36, 37, 39]),
  108: new Set([18, 20, 42, 43, 44]),
  109: new Set([1, 5, 7, 35, 36]),
  110: new Set([3, 13, 16]),
  111: new Set([1, 4, 11, 21, 25, 26, 27, 34, 35, 36]),
  112: new Set([6, 8, 17, 27, 28, 29, 38]),
  113: new Set([1, 5, 10, 20, 32, 33]),
  114: new Set([1, 3, 4, 5, 6, 7, 21, 27, 34, 38]),
  115: new Set([3, 4, 8, 10, 12, 16, 26, 27, 28, 29]),
};
const FIGURE_PROBES = {
  106: [
    { unit: "chart", figures: ["fig-q10-1.png", "fig-q22-1.png"] },
    { unit: "classic", figures: ["fig-q09-1.png", "fig-q24-1.png"] },
    { unit: "grammar", figures: ["fig-q30-1.png"] },
  ],
  107: [
    { unit: "chart", figures: ["fig-q04-1.png", "fig-q36-1.png"] },
    { unit: "poetry", figures: ["fig-q20-1.png"] },
    { unit: "classic", figures: ["fig-q39-1.png"] },
  ],
  108: [
    { unit: "chart", figures: ["fig-q20-1.png", "fig-q42-1.png"] },
    { unit: "classic", figures: ["fig-q18-1.png"] },
    { unit: "verse", figures: ["fig-q43-1.png"] },
  ],
  109: [
    { unit: "chart", figures: ["fig-q01-1.png", "fig-q07-1.png", "fig-q36-1.png"] },
    { unit: "modern", figures: ["fig-q05-1.png", "fig-q35-1.png"] },
  ],
  110: [
    { unit: "chart", figures: ["fig-q03-1.png", "fig-q16-1.png"] },
    { unit: "glyph", figures: ["fig-q13-1.png"] },
  ],
  111: [
    { unit: "chart", figures: ["fig-q01-1.png", "fig-q11-1.png", "fig-q25-1.png", "fig-q26-1.png"] },
    { unit: "classic", figures: ["fig-q04-1.png", "fig-q21-1.png"] },
    { unit: "modern", figures: ["fig-q34-1.png", "fig-q36-1.png"] },
  ],
  112: [
    { unit: "chart", figures: ["fig-q17-1.png", "fig-q27-1.png", "fig-q38-1.png"] },
    { unit: "classic", figures: ["fig-q06-1.png", "fig-q08-1.png"] },
  ],
  113: [
    { unit: "chart", figures: ["fig-q01-1.png", "fig-q05-1.png", "fig-q32-1.png", "fig-q33-1.png"] },
    { unit: "classic", figures: ["fig-q10-1.png", "fig-q20-1.png"] },
  ],
  114: [
    { unit: "chart", figures: ["fig-q01-1.png", "fig-q06-1.png", "fig-q07-1.png", "fig-q21-1.png", "fig-q27-1.png", "fig-q34-1.png"] },
    { unit: "classic", figures: ["fig-q03-1.png", "fig-q05-1.png"] },
    { unit: "verse", figures: ["fig-q04-1.png"] },
    { unit: "classical", figures: ["fig-q38-1.png"] },
  ],
  115: [
    { unit: "chart", figures: ["fig-q03-1.png", "fig-q08-1.png"] },
    { unit: "classic", figures: ["fig-q04-1.png", "fig-q10-1.png", "fig-q16-1.png"] },
    { unit: "classical", figures: ["fig-q12-1.png"] },
    { unit: "modern", figures: ["fig-q26-1.png"] },
  ],
};
const CITATION_RE = /^\(\d{3}年，第[一二三四五六七八九十]+題\)$/;
const SIMPLIFIED = /[国门开关东车马龙凤无与专业丛丝丢两严丧个丰临为丽举么义乌乐乔习乡书买乱争于亚产亩亲亵亿仅从仑仓仪们价众优伙会伞伟传伤伦体佣侠侣侥侦侧侨侩侪侬俣俩俪俭债倾偿储兑党兰关兴兹养兽内冈册写军农冯冲决况冻净凄凉减凑凫凭凯刍劝办务动励劲劳势勋匀横气体电压温图]/;
const PAGE_NOISE = /請翻頁繼續作答|試題結束|第\s*\d+\s*頁|請不要翻到次頁/;
const BOILERPLATE_STEPS = /依題意判斷|依題幹判斷|正確選項是|所以選|見解析|其餘選項與題幹的時間、地點或概念不合|與題幹的時間、地點或概念不合|其餘選項與題幹的時間、地點或條件不合|此選項符合題目所考的/;
const GENERIC_STEPS = /^(所以選[ABCD]。?|正確。?|見解析。?|略。?|待補。?|TODO|TBD|placeholder)$/i;
const failures = [];

function fail(message) {
  failures.push(message);
}

function parseArgs(argv) {
  const years = [];
  let pdf = true;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--years") {
      const value = argv[i + 1];
      if (!value || value.startsWith("--")) {
        console.error("missing value for --years");
        process.exit(1);
      }
      const parsed = value.split(",").map((part) => Number(part.trim()));
      if (!parsed.length || parsed.some((year) => !Number.isInteger(year) || year < 106 || year > 115)) {
        console.error(`invalid --years value: ${value}`);
        process.exit(1);
      }
      years.push(...parsed);
      i += 1;
    } else if (arg === "--no-pdf") pdf = false;
    else if (arg === "--pdf") pdf = true;
    else {
      console.error(`unknown argument: ${arg}`);
      process.exit(1);
    }
  }
  return { years, pdf };
}

function chromeExecutable() {
  const override = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (override) return override;
  for (const candidate of ["/usr/bin/google-chrome", "/usr/local/bin/google-chrome"]) {
    if (existsSync(candidate)) return candidate;
  }
  return undefined;
}

function availableYears() {
  if (!existsSync(ITEMS_DIR)) return [];
  return readdirSync(ITEMS_DIR)
    .filter((name) => /^\d{3}\.js$/.test(name))
    .map((name) => Number(name.slice(0, 3)))
    .sort((a, b) => a - b);
}

async function loadYear(year) {
  const file = join(ITEMS_DIR, `${year}.js`);
  if (!existsSync(file)) {
    fail(`missing item file for ${year}`);
    return [];
  }
  const mod = await import(pathToFileURL(file).href);
  return mod.ITEMS || [];
}

function pngInfo(path) {
  const buf = readFileSync(path);
  if (buf.length < 24 || buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4e || buf[3] !== 0x47) {
    return { ok: false, reason: "not png" };
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (!width || !height) return { ok: false, reason: "empty dimensions" };
  if (width < 16 || height < 16) return { ok: false, reason: `tiny dimensions ${width}x${height}` };
  return { ok: true, width, height, md5: createHash("md5").update(buf).digest("hex") };
}

function checkBlankPngs(files) {
  if (!files.length) return;
  const script = `
from PIL import Image
import sys
blank = []
corrupt = []
for path in sys.argv[1:]:
    try:
        im = Image.open(path)
        im.load()
        rgb = im.convert("RGB")
        extrema = rgb.getextrema()
        if all(lo >= 250 and hi >= 250 for lo, hi in extrema):
            blank.append(path)
        else:
            pixels = list(rgb.getdata())
            white = sum(1 for r,g,b in pixels if r >= 250 and g >= 250 and b >= 250)
            if white / max(1, len(pixels)) >= 0.995:
                blank.append(path)
    except Exception as error:
        corrupt.append(f"{path}: {error}")
print("BLANK:" + "|".join(blank))
print("CORRUPT:" + "|".join(corrupt))
`;
  const result = spawnSyncPython(script, files);
  const blank = (result.match(/^BLANK:(.*)$/m) || [])[1] || "";
  const corrupt = (result.match(/^CORRUPT:(.*)$/m) || [])[1] || "";
  if (blank) fail(`blank/near-white png: ${blank}`);
  if (corrupt) fail(`corrupt png: ${corrupt}`);
}

function spawnSyncPython(script, files) {
  const run = spawnSync("python3", ["-c", script, ...files], { encoding: "utf8" });
  if (run.status !== 0) {
    fail(`png inspection failed: ${run.stderr || run.stdout}`);
    return "";
  }
  return run.stdout;
}

function textFields(item) {
  const steps = (item.steps || []).flatMap((step) => [step?.t || "", step?.m || ""]);
  return [item.stem || "", item.passage || "", item.options?.A || "", item.options?.B || "", item.options?.C || "", item.options?.D || "", ...steps];
}

function promptAndOptionFields(item) {
  return [item.stem || "", item.prompt || "", item.passage || "", item.options?.A || "", item.options?.B || "", item.options?.C || "", item.options?.D || ""];
}

function hasFootnoteArtifact(text) {
  if (!text) return false;
  if (text.includes("※") || /(^|\n)\s*※/.test(text)) return true;
  const withoutNames = text.replace(/\s[&＆]\s/g, " ");
  const withoutBrands = withoutNames.replace(/[A-Za-z0-9][&＆][A-Za-z0-9]/g, "");
  return /[&＆]/.test(withoutBrands);
}

function stepsBlob(item) {
  return (item.steps || []).map((step) => `${step?.t || ""}${step?.m || ""}`).join("");
}

function isBoilerplateSteps(item) {
  const blob = stepsBlob(item);
  if (!blob.trim()) return true;
  if (BOILERPLATE_STEPS.test(blob)) return true;
  const compact = blob.replace(/\s+/g, "");
  if (compact.length < 36) return true;
  if ((item.steps || []).every((step) => GENERIC_STEPS.test(String(step?.t || "").trim()))) return true;
  return false;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function letterNegated(text, letter) {
  const token = `[（(]?${letter}[)）]?`;
  return [
    new RegExp(`不是\\s*${token}`),
    new RegExp(`並非\\s*${token}`),
    new RegExp(`而非\\s*${token}`),
    new RegExp(`非\\s*${token}`),
    new RegExp(`${token}\\s*不合`),
    new RegExp(`[（(]${letter}[)）]\\s*錯誤`),
    new RegExp(`${letter}\\s*錯誤`),
    new RegExp(`排除\\s*${token}`),
    new RegExp(`不選\\s*${token}`),
  ].some((pattern) => pattern.test(text));
}

function letterAffirmed(text, letter) {
  const pattern = new RegExp(`(?:^|[^A-Za-z])${letter}(?:[^A-Za-z]|$)`, "g");
  let match = pattern.exec(text);
  while (match) {
    const start = Math.max(0, match.index - 6);
    const window = text.slice(start, match.index + match[0].length + 6);
    if (!letterNegated(window, letter)) return true;
    match = pattern.exec(text);
  }
  return false;
}

function concludesWrongLetter(text, answer) {
  for (const letter of ["A", "B", "C", "D"]) {
    if (letter === answer) continue;
    if (letterNegated(text, letter)) continue;
    const conclude = new RegExp(`(?:因此|所以|故|答案(?:是|為)|應選|應填|正解(?:是|為)|選項)\\s*[（(]?${letter}[)）]?`);
    if (conclude.test(text)) return true;
    if (new RegExp(`[（(]${letter}[)）]\\s*(?:正確|為正解|是答案)`).test(text)) return true;
  }
  return false;
}

function concludesWrongText(text, item) {
  const lastLower = text.toLowerCase();
  const answerText = String(item.options?.[item.answer] || "").trim().toLowerCase().replace(/[.?!,;:]+$/g, "");
  for (const letter of ["A", "B", "C", "D"]) {
    if (letter === item.answer) continue;
    const wrong = String(item.options?.[letter] || "").trim().toLowerCase().replace(/[.?!,;:]+$/g, "");
    if (wrong.length < 3 || wrong === answerText) continue;
    const conclude = new RegExp(`(?:因此|所以|故|答案(?:是|為)|應選|應填|正解(?:是|為))[^。．]{0,24}${escapeRegExp(wrong)}`);
    if (conclude.test(lastLower) && !lastLower.includes(answerText)) return true;
  }
  return false;
}

function explanationMatchesAnswer(item) {
  const blob = stepsBlob(item).toLowerCase();
  const answerText = String(item.options?.[item.answer] || "").trim().toLowerCase();
  if (!answerText) return false;
  const compactAnswer = answerText.replace(/[.?!,;:]+$/g, "");
  const blobHit = blob.includes(answerText) || (compactAnswer.length >= 1 && blob.includes(compactAnswer));
  if (!blobHit) return false;
  const last = String(item.steps?.at(-1)?.t || "");
  const lastLower = last.toLowerCase();
  const lastHitText = lastLower.includes(answerText) || (compactAnswer.length >= 1 && lastLower.includes(compactAnswer));
  const lastHitLetter = letterAffirmed(last, item.answer);
  if (!lastHitText && !lastHitLetter) return false;
  if (letterNegated(last, item.answer) && !lastHitText) return false;
  if (concludesWrongLetter(last, item.answer)) return false;
  if (concludesWrongText(last, item)) return false;
  return true;
}

function requireYearConfig(year) {
  if (!OFFICIAL_ANSWERS[year]) fail(`${year}: missing official answer key`);
  if (!EXPECTED_COUNTS[year]) fail(`${year}: missing expected item count`);
  if (!PASSAGE_GROUPS[year]) fail(`${year}: missing PASSAGE_GROUPS`);
  if (!FIGURE_REQUIRED[year]) fail(`${year}: missing FIGURE_REQUIRED`);
}

function belongsToPassageGroup(item, passageNumbers) {
  return passageNumbers.has(item.number);
}

async function verifyYears(years) {
  const referenced = new Map();
  for (const year of years) {
    const items = await loadYear(year);
    requireYearConfig(year);
    const expected = EXPECTED_COUNTS[year];
    if (expected && items.length !== expected) fail(`${year}: expected ${expected} items, got ${items.length}`);
    const official = OFFICIAL_ANSWERS[year];
    const mapping = CHINESE_ITEMS[year] || [];
    if (official && official.length !== items.length) fail(`${year}: official answer length ${official.length} != items ${items.length}`);
    const numbers = items.map((item) => item.number);
    const unique = new Set(numbers);
    if (unique.size !== numbers.length) fail(`${year}: duplicate question numbers`);
    const sorted = [...items].sort((a, b) => a.number - b.number);
    const figureRequired = FIGURE_REQUIRED[year];
    if (!figureRequired) continue;
    sorted.forEach((item, index) => {
      const key = `${year}-${item.number}`;
      if (item.year !== year) fail(`${key}: year mismatch`);
      if (item.number !== index + 1) fail(`${key}: numbers are not contiguous from 1`);
      if (!CHINESE_UNITS[item.unit]) fail(`${key}: unknown unit ${item.unit}`);
      const mapped = mapping[index];
      if (!mapped || Number(mapped[0]) !== item.number || mapped[1] !== item.unit) {
        fail(`${key}: unit ${item.unit} does not match CHINESE_ITEMS ${mapped ? mapped[1] : "missing"}`);
      }
      if (!item.stem || !item.stem.trim()) fail(`${key}: empty stem`);
      if (year === 110 && item.number === 38 && /（A）5000戶/.test(item.stem)) {
        fail(`${key}: stem repeats the formal options`);
      }
      const letters = Object.keys(item.options || {}).sort().join("");
      if (letters !== "ABCD") fail(`${key}: options must be A-D`);
      const normalized = ["A", "B", "C", "D"].map((letter) => (item.options[letter] || "").replace(/\s+/g, ""));
      if (normalized.some((value) => !value)) fail(`${key}: empty option`);
      if (new Set(normalized).size !== 4) fail(`${key}: options are not distinct`);
      if (!/^[ABCD]$/.test(item.answer || "")) fail(`${key}: invalid answer`);
      if (official && item.answer !== official[index]) fail(`${key}: answer ${item.answer} != official ${official[index]}`);
      if (!Array.isArray(item.steps) || !item.steps.length || item.steps.some((step) => !step.t || !String(step.t).trim())) {
        fail(`${key}: missing explanation`);
      }
      if (isBoilerplateSteps(item)) fail(`${key}: boilerplate or generic steps`);
      if (!explanationMatchesAnswer(item)) fail(`${key}: explanation does not support official answer ${item.answer}`);
      for (const text of promptAndOptionFields(item)) {
        if (hasFootnoteArtifact(text)) fail(`${key}: footnote artifact in ${text.slice(0, 32)}`);
      }
      const citation = formatCitation(item.year, item.number);
      if (!CITATION_RE.test(citation) || citation.includes("一十") || citation.includes("零")) {
        fail(`${key}: bad citation ${citation}`);
      }
      const fields = textFields(item);
      for (const text of fields) {
        if (SIMPLIFIED.test(text.replaceAll("于歸", "").replaceAll("淳于", ""))) fail(`${key}: simplified Chinese in ${text.slice(0, 24)}`);
        if (text.includes("\uFFFD") || /[\uE000-\uF8FF]/.test(text) || text.includes("\u{1F3F4}")) fail(`${key}: garbled characters`);
        if (PAGE_NOISE.test(text)) fail(`${key}: leftover page header/footer`);
      }
      for (const letter of ["A", "B", "C", "D"]) {
        const option = (item.options[letter] || "").trim();
        if (/[:：]$/.test(option) || /[+\-=＋－＝]$/.test(option)) fail(`${key}: truncated option ${letter}`);
      }
      const figures = item.figures || [];
      if (figureRequired.has(item.number) && !figures.length) fail(`${key}: illustrated item missing figures`);
      if (!figureRequired.has(item.number) && figures.length) fail(`${key}: text item should not carry figures`);
      for (const figure of figures) {
        if (!figure.src || !figure.src.startsWith(`assets/cap-chinese-figures/${year}/`)) fail(`${key}: bad figure path ${figure.src}`);
        const abs = join(ROOT, figure.src);
        if (!existsSync(abs) || statSync(abs).size <= 0) fail(`${key}: missing figure ${figure.src}`);
        if (!referenced.has(year)) referenced.set(year, new Set());
        referenced.get(year).add(figure.src);
      }
    });

    const groups = PASSAGE_GROUPS[year];
    if (!groups) {
      fail(`${year}: missing PASSAGE_GROUPS`);
    } else if (groups.length) {
      const passageNumbers = new Set(groups.flatMap((group) => group.numbers));
      const passageItems = sorted.filter((item) => belongsToPassageGroup(item, passageNumbers));
      if (sorted.filter((item) => passageNumbers.has(item.number)).length !== passageNumbers.size) {
        fail(`${year}: passage-group questions incomplete`);
      }
      for (const item of passageItems) {
        if (!item.passage || !item.passage.trim()) fail(`${year}-${item.number}: missing passage`);
        if (typeof item.group !== "string" || !item.group.trim()) {
          fail(`${year}-${item.number}: passage-group item missing non-empty group`);
        }
      }
      for (const group of groups) {
        const rows = group.numbers.map((number) => sorted.find((item) => item.number === number));
        if (rows.some((item) => !item)) {
          fail(`${year} group ${group.group}: missing questions`);
          continue;
        }
        const passages = new Set(rows.map((item) => item.passage));
        if (passages.size !== 1) fail(`${year} group ${group.group}: passage text differs`);
        if (rows.some((item) => typeof item.group !== "string" || item.group.trim() !== group.group)) {
          fail(`${year} group ${group.group}: group label mismatch`);
        }
      }
      const groupIds = new Set(passageItems.map((item) => String(item.group || "").trim()).filter(Boolean));
      if (groupIds.size !== groups.length) {
        fail(`${year}: expected ${groups.length} passage groups, got ${[...groupIds].join(",") || "none"}`);
      }
    }

    const figDir = join(FIGURE_ROOT, String(year));
    const files = existsSync(figDir) ? readdirSync(figDir).filter((name) => name.endsWith(".png")).map((name) => join(figDir, name)) : [];
    const used = referenced.get(year) || new Set();
    for (const file of files) {
      const rel = `assets/cap-chinese-figures/${year}/${file.split("/").pop()}`;
      if (!used.has(rel)) fail(`${year}: orphan png ${rel}`);
      const info = pngInfo(file);
      if (!info.ok) fail(`${year}: corrupt png ${rel} (${info.reason})`);
    }
    for (const src of used) {
      if (!files.some((file) => file.endsWith(src.split("/").pop()))) fail(`${year}: referenced figure missing on disk ${src}`);
    }
    const hashes = new Map();
    for (const file of files) {
      const info = pngInfo(file);
      if (!info.ok) continue;
      if (!hashes.has(info.md5)) hashes.set(info.md5, []);
      hashes.get(info.md5).push(file);
    }
    for (const [hash, list] of hashes) {
      if (list.length > 1) fail(`${year}: duplicate md5 ${hash} -> ${list.join(", ")}`);
    }
    checkBlankPngs(files);
    console.log(`${year}: ${items.length} items, ${files.length} figures, answers ${official ? "checked" : "no official key"}`);
  }
}

function contentType(file) {
  return {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".png": "image/png",
    ".svg": "image/svg+xml",
  }[extname(file)] || "application/octet-stream";
}

function startServer() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let file = join(ROOT, decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname));
    if (!file.startsWith(ROOT) || !existsSync(file) || statSync(file).isDirectory()) {
      res.writeHead(404);
      res.end("not found");
      return;
    }
    res.writeHead(200, { "content-type": contentType(file) });
    res.end(readFileSync(file));
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

async function verifyKatexSwitch(page, port) {
  await page.goto(`http://127.0.0.1:${port}/?track=cap&subject=chinese&unit=classical&year=115`, { waitUntil: "networkidle" });
  await page.waitForSelector(".card", { timeout: 20000 });
  const chineseKatex = await page.locator(".katex").count();
  console.log(`chinese web katex=${chineseKatex}`);
  if (chineseKatex !== 0) fail(`chinese web rendered ${chineseKatex} .katex nodes`);
  const webNotice = await page.locator(".source").innerText();
  const footerNotice = await page.locator("#site-footer").innerText();
  for (const [label, text] of [["web source", webNotice], ["web footer", footerNotice]]) {
    if (!text.includes(CAP_THIRD_PARTY_NOTE)) fail(`${label} missing third-party copyright notice`);
    if (!text.includes(CAP_TAKEDOWN_URL)) fail(`${label} missing takedown URL`);
    if (!text.includes("接獲權利人通知後將立即移除相關引文或附圖")) fail(`${label} missing takedown action`);
  }

  const downloadPromise = page.waitForEvent("download", { timeout: 90000 });
  await page.click("[data-action='download-pdf']");
  await page.waitForSelector(".pdf-root", { timeout: 90000 });
  const pdfKatex = await page.locator(".pdf-root .katex").count();
  console.log(`chinese pdf katex=${pdfKatex}`);
  if (pdfKatex !== 0) fail(`chinese pdf rendered ${pdfKatex} .katex nodes`);
  const questionNotes = await page.locator(".pdf-questions .pdf-source").allInnerTexts();
  const answerNotes = await page.locator(".pdf-answers .pdf-source").allInnerTexts();
  if (questionNotes.length < 1) fail("question sheet missing pdf source note");
  if (answerNotes.length < 1) fail("answer sheet missing pdf source note");
  for (const [label, notes] of [["question sheet", questionNotes], ["answer sheet", answerNotes]]) {
    for (const text of notes) {
      if (!text.includes(CAP_THIRD_PARTY_NOTE)) fail(`${label} pdf source missing third-party copyright notice`);
      if (!text.includes(CAP_TAKEDOWN_URL)) fail(`${label} pdf source missing takedown URL`);
      if (!text.includes("國文科")) fail(`${label} pdf source missing chinese source note`);
    }
  }
  const download = await downloadPromise;
  await download.delete().catch(() => {});

  const switches = [
    { label: "math", act: async () => page.selectOption("#filter-subject", "math") },
    { label: "nature", act: async () => page.selectOption("#filter-subject", "nature") },
    { label: "drill", act: async () => page.click("#nav-drill") },
  ];
  for (const step of switches) {
    await page.goto(`http://127.0.0.1:${port}/?track=cap&subject=chinese&unit=classical&year=115`, { waitUntil: "networkidle" });
    await page.waitForSelector(".card", { timeout: 20000 });
    await step.act();
    await page.waitForSelector(".card", { timeout: 20000 });
    await page.waitForFunction(() => document.querySelectorAll(".katex").length > 0, null, { timeout: 20000 });
    const count = await page.locator(".katex").count();
    const rawDollar = await page.evaluate(() => /\$[^$]+\$/.test(document.body.innerText || ""));
    const subject = await page.evaluate(() => document.documentElement.dataset.subject || document.body.dataset.track || "");
    console.log(`switch chinese->${step.label} katex=${count} rawDollar=${rawDollar} marker=${subject}`);
    if (count < 1) fail(`switching from chinese to ${step.label} rendered 0 .katex nodes`);
    if (rawDollar) fail(`switching from chinese to ${step.label} left raw $...$`);
  }
}

async function verifyPdf(years) {
  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    try {
      playwright = await import("playwright-core");
    } catch {
      fail("Playwright is required for PDF layout check");
      return;
    }
  }
  const server = await startServer();
  const { port } = server.address();
  const browser = await playwright.chromium.launch({
    headless: true,
    executablePath: chromeExecutable(),
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const page = await browser.newPage({ acceptDownloads: true, viewport: { width: 1280, height: 800 } });
  const pdfYears = (years && years.length ? years : availableYears()).filter((year) => existsSync(join(ITEMS_DIR, `${year}.js`)));
  try {
    await verifyKatexSwitch(page, port);
    for (const year of pdfYears) {
      const figureUnits = FIGURE_PROBES[year];
      if (!figureUnits) {
        fail(`pdf year ${year}: missing FIGURE_PROBES`);
        continue;
      }
      for (const spec of figureUnits) {
        await openChinesePdfUnit(page, port, spec.unit, year, spec.figures);
        const downloadPromise = page.waitForEvent("download", { timeout: 90000 });
        await startPdfFigureProbe(page);
        await page.click("[data-action='download-pdf']");
        const download = await downloadPromise;
        const pdfPath = join("/tmp", `chinese-verify-${year}-${spec.unit}-${Date.now()}.pdf`);
        await download.saveAs(pdfPath);
        const probe = await stopPdfFigureProbe(page);
        checkPdfFigureProbe(year, spec, probe);
        measurePdfPages(year, spec.unit, pdfPath);
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
}

async function openChinesePdfUnit(page, port, unit, year, requiredFigures) {
  await page.goto(`http://127.0.0.1:${port}/?track=cap&subject=chinese&unit=${unit}&year=${year}`, { waitUntil: "networkidle" });
  await page.waitForSelector(".card", { timeout: 20000 });
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const present = await page.evaluate((needles) => {
      const srcs = [...document.querySelectorAll(".figure")].map((img) => img.getAttribute("src") || "");
      return needles.every((needle) => srcs.some((src) => src.includes(needle)));
    }, requiredFigures);
    if (present) return;
    const reshuffle = page.locator("[data-action='reshuffle']");
    if (await reshuffle.count() && !(await reshuffle.isDisabled())) await reshuffle.click();
    else break;
  }
  const present = await page.evaluate((needles) => {
    const srcs = [...document.querySelectorAll(".figure")].map((img) => img.getAttribute("src") || "");
    return needles.filter((needle) => srcs.some((src) => src.includes(needle)));
  }, requiredFigures);
  if (present.length !== requiredFigures.length) {
    fail(`pdf unit ${unit} year ${year} missing figures ${requiredFigures.filter((name) => !present.includes(name)).join(",")}`);
  }
}

async function startPdfFigureProbe(page) {
  await page.evaluate(() => {
    window.__chinesePdfProbe = { figures: [], pages: [] };
    const record = () => {
      for (const img of document.querySelectorAll(".pdf-root .pdf-page .figure")) {
        const rect = img.getBoundingClientRect();
        window.__chinesePdfProbe.figures.push({
          src: img.getAttribute("src") || "",
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
      for (const pdfPage of document.querySelectorAll(".pdf-root .pdf-page")) {
        window.__chinesePdfProbe.pages.push({
          width: pdfPage.offsetWidth,
          height: pdfPage.offsetHeight,
        });
      }
    };
    window.__chinesePdfProbe.record = record;
    window.__chinesePdfProbe.observer = new MutationObserver(record);
    window.__chinesePdfProbe.observer.observe(document.body, { childList: true, subtree: true });
    window.__chinesePdfProbe.timer = setInterval(record, 40);
  });
}

async function stopPdfFigureProbe(page) {
  return page.evaluate(() => {
    const probe = window.__chinesePdfProbe || { figures: [], pages: [] };
    if (probe.record) probe.record();
    if (probe.observer) probe.observer.disconnect();
    if (probe.timer) clearInterval(probe.timer);
    return { figures: probe.figures || [], pages: probe.pages || [] };
  });
}

function checkPdfFigureProbe(year, spec, probe) {
  const minWidth = 480;
  const minHeight = 360;
  for (const name of spec.figures) {
    const hits = (probe.figures || []).filter((figure) => figure.src.includes(name) && figure.width > 0 && figure.height > 0);
    if (!hits.length) {
      fail(`pdf year ${year} unit ${spec.unit}: missing rendered figure ${name}`);
      continue;
    }
    const worst = hits.reduce((left, right) => (left.width * left.height <= right.width * right.height ? left : right));
    const minSampleWidth = Math.min(...hits.map((figure) => figure.width));
    const minSampleHeight = Math.min(...hits.map((figure) => figure.height));
    console.log(`PDF figure ${spec.unit} ${name} min ${minSampleWidth}x${minSampleHeight} worst-area ${worst.width}x${worst.height} samples=${hits.length}`);
    if (minSampleWidth < minWidth || minSampleHeight < minHeight) {
      fail(`pdf year ${year} unit ${spec.unit}: figure ${name} rendered min ${minSampleWidth}x${minSampleHeight} below ${minWidth}x${minHeight}`);
    }
  }
}

function measurePdfPages(year, unit, pdfPath) {
  const pymupdfScript = `
import sys, pymupdf
doc = pymupdf.open(sys.argv[1])
print("PAGES", doc.page_count)
for i, page in enumerate(doc):
    pix = page.get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5), alpha=False)
    w, h = pix.width, pix.height
    samples = pix.samples
    ink_x = []
    for y in range(h):
        row = y * w * 3
        for x in range(w):
            o = row + x * 3
            if samples[o] < 250 or samples[o+1] < 250 or samples[o+2] < 250:
                ink_x.append(x)
    if not ink_x:
        print(f"PAGE {i+1} EMPTY")
        continue
    content = max(ink_x) - min(ink_x) + 1
    ratio = content / w
    print(f"PAGE {i+1} width={w} content={content} ratio={ratio:.3f}")
`;
  const fallbackScript = `
import glob, os, re, subprocess, sys, tempfile
from PIL import Image
pdf_path = sys.argv[1]
with tempfile.TemporaryDirectory() as tmp:
    prefix = os.path.join(tmp, "page")
    rendered = subprocess.run(["pdftoppm", "-png", "-r", "108", pdf_path, prefix], capture_output=True, text=True)
    if rendered.returncode != 0:
        sys.stderr.write(rendered.stderr or rendered.stdout or "pdftoppm failed")
        sys.exit(rendered.returncode or 1)
    pages = sorted(glob.glob(prefix + "*.png"), key=lambda x: int(re.search(r"page-(\\d+)", x).group(1)))
    print("PAGES", len(pages))
    for i, path in enumerate(pages):
        im = Image.open(path).convert("RGB")
        w, h = im.size
        pix = im.load()
        ink_x = []
        for y in range(h):
            for x in range(w):
                r, g, b = pix[x, y]
                if r < 250 or g < 250 or b < 250:
                    ink_x.append(x)
        if not ink_x:
            print(f"PAGE {i+1} EMPTY")
            continue
        content = max(ink_x) - min(ink_x) + 1
        ratio = content / w
        print(f"PAGE {i+1} width={w} content={content} ratio={ratio:.3f}")
`;
  let measure = spawnSync("python3", ["-c", pymupdfScript, pdfPath], { encoding: "utf8" });
  const missingPymupdf = measure.status !== 0 && /No module named ['"]?(pymupdf|fitz)['"]?/.test(`${measure.stderr || ""}${measure.stdout || ""}`);
  if (missingPymupdf) {
    measure = spawnSync("python3", ["-c", fallbackScript, pdfPath], { encoding: "utf8" });
  }
  if (measure.status !== 0) {
    fail(`pdf measure failed for ${year} ${unit}: ${measure.stderr || measure.stdout}`);
    return;
  }
  console.log(`PDF year=${year} unit=${unit}`);
  console.log(measure.stdout.trim());
  const lines = measure.stdout.trim().split("\n").filter((line) => line.startsWith("PAGE "));
  if (lines.length < 2) fail(`pdf year ${year} unit ${unit} should contain question and answer pages`);
  for (const line of lines) {
    if (line.includes("EMPTY")) fail(`year ${year} unit ${unit} ${line}`);
    const ratio = Number((line.match(/ratio=([0-9.]+)/) || [])[1] || 0);
    if (ratio < 0.85) fail(`pdf content width below 85% year ${year} unit ${unit}: ${line}`);
  }
}

const args = parseArgs(process.argv.slice(2));
const years = args.years.length ? args.years : availableYears();
if (!years.length) {
  console.error("no chinese item years found");
  process.exit(1);
}
await verifyYears(years);
if (args.pdf) await verifyPdf(years);
else {
  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    try {
      playwright = await import("playwright-core");
    } catch {
      fail("Playwright is required for Chinese KaTeX check");
    }
  }
  if (playwright) {
    const server = await startServer();
    const { port } = server.address();
    const browser = await playwright.chromium.launch({
      headless: true,
      executablePath: chromeExecutable(),
      args: ["--no-sandbox", "--disable-dev-shm-usage"],
    });
    const page = await browser.newPage({ acceptDownloads: true, viewport: { width: 1280, height: 800 } });
    try {
      await verifyKatexSwitch(page, port);
    } finally {
      await browser.close();
      server.close();
    }
  }
}
if (failures.length) {
  console.error(`verify:chinese failed (${failures.length})`);
  for (const message of failures) console.error(`- ${message}`);
  process.exit(1);
}
console.log(`verify:chinese pass years=${years.join(",")} pdf=${args.pdf ? "yes" : "no"}`);
