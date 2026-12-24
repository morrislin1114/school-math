#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { formatCitation } from "../js/cap-format.js";
import { SOCIAL_ITEMS, SOCIAL_UNITS } from "../js/social-topics.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ITEMS_DIR = join(ROOT, "js/cap-social-items");
const FIGURE_ROOT = join(ROOT, "assets/cap-social-figures");
const OFFICIAL_ANSWERS = {
  106: "BABCBDCCDABDCBCCCBBCBDADCBDBDDABACABDCDACDDDBDCCBDCBABCCDDCAACB",
  107: "DDCBBADCADBDDACDBDCCDCDBBDBDCCBBCDDCCCCDCBDCBCADABAADCAADBACACA",
  108: "DCCACCACCBADBDDDBBAAACBCBDDCBAADBACDBCCDABCCDDCBDDCDABDCBBDCADA",
  109: "BABADCBBBAADBDBBDBCDCBABBDABBADDADCACCACADDBDACCACCDDDBDABDCDBC",
  110: "CBBABBACBACADADBCDBDDCBDCBDBCCBAADDCCCDBCBBADCADADBABBCABCBACCD",
  111: "CBCADBCCBCBABCDCBCCABDDBCBDDDBDAADDDCCCDBDABBAABCDCABA",
  112: "CDAAACCDCCBDABACAADABDBBABDBADCDBDDCBDAACDCCDBCDBAADBC",
  113: "BABABCDCACCBCDCCACDABCBABCABACDADDBBCDCBADACABDCADBDBC",
  114: "AABBBCDCCBCDDCCCABDCACADDADBBCABDCBACAADDCBADDDCABDCBD",
  115: "ADCAADDBACCDCACABBABDCBBABAABABDACCCDDBABDBDCACBDACBBD",
};
const EXPECTED_COUNTS = {
  106: 63, 107: 63, 108: 63, 109: 63, 110: 63,
  111: 54, 112: 54, 113: 54, 114: 54, 115: 54,
};
const PASSAGE_GROUPS = {
  106: [
    { group: "56-58", numbers: [56, 57, 58] },
    { group: "59-60", numbers: [59, 60] },
    { group: "61-63", numbers: [61, 62, 63] },
  ],
  107: [
    { group: "57-59", numbers: [57, 58, 59] },
    { group: "60-61", numbers: [60, 61] },
    { group: "62-63", numbers: [62, 63] },
  ],
  108: [
    { group: "54-56", numbers: [54, 55, 56] },
    { group: "57-58", numbers: [57, 58] },
    { group: "59-61", numbers: [59, 60, 61] },
    { group: "62-63", numbers: [62, 63] },
  ],
  109: [
    { group: "55-57", numbers: [55, 56, 57] },
    { group: "58-60", numbers: [58, 59, 60] },
    { group: "61-63", numbers: [61, 62, 63] },
  ],
  110: [
    { group: "56-57", numbers: [56, 57] },
    { group: "58-60", numbers: [58, 59, 60] },
    { group: "61-63", numbers: [61, 62, 63] },
  ],
  111: [
    { group: "44-45", numbers: [44, 45] },
    { group: "46-48", numbers: [46, 47, 48] },
    { group: "49-51", numbers: [49, 50, 51] },
    { group: "52-54", numbers: [52, 53, 54] },
  ],
  112: [
    { group: "44-45", numbers: [44, 45] },
    { group: "46-48", numbers: [46, 47, 48] },
    { group: "49-51", numbers: [49, 50, 51] },
    { group: "52-54", numbers: [52, 53, 54] },
  ],
  113: [
    { group: "44-45", numbers: [44, 45] },
    { group: "46-48", numbers: [46, 47, 48] },
    { group: "49-51", numbers: [49, 50, 51] },
    { group: "52-54", numbers: [52, 53, 54] },
  ],
  114: [
    { group: "43-45", numbers: [43, 44, 45] },
    { group: "46-48", numbers: [46, 47, 48] },
    { group: "49-51", numbers: [49, 50, 51] },
    { group: "52-54", numbers: [52, 53, 54] },
  ],
  115: [
    { group: "44-45", numbers: [44, 45] },
    { group: "46-48", numbers: [46, 47, 48] },
    { group: "49-51", numbers: [49, 50, 51] },
    { group: "52-54", numbers: [52, 53, 54] },
  ],
};
const FIGURE_CUE = /圖\([一二三四五六七八九十]+\)|表\([一二三四五六七八九十]+\)|如圖|下圖|附圖|如下圖/;
const CITATION_RE = /^\(\d{3}年，第[一二三四五六七八九十]+題\)$/;
const SIMPLIFIED = /[国门开关东车马龙凤无与专业丛丝丢两严丧个丰临为丽举么义乌乐乔习乡书买乱争于云亚产亩亲亵亿仅从仑仓仪们价众优伙会伞伟传伤伦体佣侠侣侥侦侧侨侩侪侬俣俩俪俭债倾偿储兑党兰关兴兹养兽内冈册写军农冯冲决况冻净凄凉减凑凫凭凯刍劝办务动励劲劳势勋匀匆横气体电压温图]/;
const PAGE_NOISE = /請翻頁繼續作答|試題結束|第\s*\d+\s*頁|請不要翻到次頁/;
const BOILERPLATE_STEPS = /依題意判斷|依題幹判斷|正確選項是|其餘選項與題幹的時間、地點或概念不合|與題幹的時間、地點或概念不合|其餘選項與題幹的時間、地點或條件不合|此選項符合題目所考的/;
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
  for (const candidate of ["/usr/local/bin/google-chrome", "/usr/bin/google-chrome"]) {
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
  // Keep legitimate brand-style ampersands such as A&W or R&D, but flag exam footnote markers.
  const withoutBrands = text.replace(/[A-Za-z0-9][&＆][A-Za-z0-9]/g, "");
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

function belongsToPassageGroup(item, passageNumbers) {
  if (passageNumbers.has(item.number)) return true;
  if (item.passage && String(item.passage).trim()) return true;
  if (item.group != null && String(item.group).length) return true;
  return false;
}

async function verifyYears(years) {
  const referenced = new Map();
  for (const year of years) {
    const items = await loadYear(year);
    const expected = EXPECTED_COUNTS[year] || (SOCIAL_ITEMS[year] || []).length;
    if (items.length !== expected) fail(`${year}: expected ${expected} items, got ${items.length}`);
    const official = OFFICIAL_ANSWERS[year];
    const mapping = SOCIAL_ITEMS[year] || [];
    if (!official) fail(`${year}: missing official answer key`);
    if (official && official.length !== items.length) fail(`${year}: official answer length ${official.length} != items ${items.length}`);
    const numbers = items.map((item) => item.number);
    const unique = new Set(numbers);
    if (unique.size !== numbers.length) fail(`${year}: duplicate question numbers`);
    const sorted = [...items].sort((a, b) => a.number - b.number);
    sorted.forEach((item, index) => {
      const key = `${year}-${item.number}`;
      if (item.year !== year) fail(`${key}: year mismatch`);
      if (item.number !== index + 1) fail(`${key}: numbers are not contiguous from 1`);
      if (!SOCIAL_UNITS[item.unit]) fail(`${key}: unknown unit ${item.unit}`);
      const mapped = mapping[index];
      if (!mapped || Number(mapped[0]) !== item.number || mapped[1] !== item.unit) {
        fail(`${key}: unit ${item.unit} does not match SOCIAL_ITEMS ${mapped ? mapped[1] : "missing"}`);
      }
      if (!item.stem || !item.stem.trim()) fail(`${key}: empty stem`);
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
      for (const text of promptAndOptionFields(item)) {
        if (hasFootnoteArtifact(text)) fail(`${key}: footnote artifact in ${text.slice(0, 32)}`);
      }
      const citation = formatCitation(item.year, item.number);
      if (!CITATION_RE.test(citation) || citation.includes("一十") || citation.includes("零")) {
        fail(`${key}: bad citation ${citation}`);
      }
      const fields = textFields(item);
      for (const text of fields) {
        if (SIMPLIFIED.test(text)) fail(`${key}: simplified Chinese in ${text.slice(0, 24)}`);
        if (text.includes("「」") || /（\s*）|\(\s*\)/.test(text)) fail(`${key}: empty brackets`);
        if (text.includes("\uFFFD") || /[\uE000-\uF8FF]/.test(text)) fail(`${key}: garbled characters`);
        if (PAGE_NOISE.test(text)) fail(`${key}: leftover page header/footer`);
      }
      for (const letter of ["A", "B", "C", "D"]) {
        const option = (item.options[letter] || "").trim();
        if (/[:：]$/.test(option) || /[+\-=＋－＝]$/.test(option)) fail(`${key}: truncated option ${letter}`);
      }
      const blob = fields.join(" ");
      const cue = FIGURE_CUE.test(blob);
      const figures = item.figures || [];
      if (!cue && figures.length) fail(`${key}: pure text question has figures`);
      if (cue && !figures.length) fail(`${key}: figure/table cue without figures`);
      for (const figure of figures) {
        if (!figure.src || !figure.src.startsWith(`assets/cap-social-figures/${year}/`)) fail(`${key}: bad figure path ${figure.src}`);
        const abs = join(ROOT, figure.src);
        if (!existsSync(abs) || statSync(abs).size <= 0) fail(`${key}: missing figure ${figure.src}`);
        if (!referenced.has(year)) referenced.set(year, new Set());
        referenced.get(year).add(figure.src);
      }
    });

    const groups = PASSAGE_GROUPS[year] || [];
    if (groups.length) {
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
      const rel = `assets/cap-social-figures/${year}/${file.split("/").pop()}`;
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
    for (const year of pdfYears) {
      await page.goto(`http://127.0.0.1:${port}/?track=cap&subject=social&unit=law&year=${year}`, { waitUntil: "networkidle" });
      await page.waitForSelector(".card", { timeout: 20000 });
      const downloadPromise = page.waitForEvent("download", { timeout: 60000 });
      await page.click("[data-action='download-pdf']");
      const download = await downloadPromise;
      const pdfPath = join("/tmp", `social-verify-${year}-${Date.now()}.pdf`);
      await download.saveAs(pdfPath);
      const measure = spawnSync("python3", ["-c", `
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
`, pdfPath], { encoding: "utf8" });
      if (measure.status !== 0) {
        fail(`pdf measure failed for ${year}: ${measure.stderr || measure.stdout}`);
      } else {
        console.log(`PDF year=${year}`);
        console.log(measure.stdout.trim());
        const lines = measure.stdout.trim().split("\n").filter((line) => line.startsWith("PAGE "));
        if (lines.length < 2) fail(`pdf year ${year} should contain question and answer pages`);
        for (const line of lines) {
          if (line.includes("EMPTY")) fail(`year ${year} ${line}`);
          const ratio = Number((line.match(/ratio=([0-9.]+)/) || [])[1] || 0);
          if (ratio < 0.85) fail(`pdf content width below 85% year ${year}: ${line}`);
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
}

const args = parseArgs(process.argv.slice(2));
const years = args.years.length ? args.years : availableYears();
if (!years.length) {
  console.error("no social item years found");
  process.exit(1);
}
await verifyYears(years);
if (args.pdf) await verifyPdf(years);
if (failures.length) {
  console.error(`verify:social failed (${failures.length})`);
  for (const message of failures) console.error(`- ${message}`);
  process.exit(1);
}
console.log(`verify:social pass years=${years.join(",")} pdf=${args.pdf ? "yes" : "no"}`);
