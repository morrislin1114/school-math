import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { Frac, Radical, checkAnswer, simplifyRational, Poly } from "../js/engine.js";
import { CAP_PLAN, CAP_TRACK, DRILL_PLAN, DRILL_UNITS, bandOf, buildSet, sample, unitForDate } from "../js/units.js";
import { PAPERS, SUBJECTS, paperFile } from "../js/papers.js";
import { CAP_RIGHTS_SCOPE_NOTE, CAP_TAKEDOWN_NOTE, CAP_TAKEDOWN_URL, CAP_THIRD_PARTY_NOTE, chineseNumber, formatCitation } from "../js/cap-format.js";
import { CAP_BANK, capDraftKey, capPool, capRailUnits, capUnitForDate, capVariantKey, sampleCapSet } from "../js/cap-bank.js";
import { createNatureBankLoader, createRequestGate } from "../js/cap-nature-load.js";
import { createSocialBankLoader } from "../js/cap-social-load.js";
import { createEnglishBankLoader } from "../js/cap-english-load.js";
import { createChineseBankLoader } from "../js/cap-chinese-load.js";
import {
  CAP_SOCIAL_BANK,
  CAP_SOCIAL_UNIT_ORDER,
  socialCapDraftKey,
  socialCapPool,
  socialCapRailUnits,
  socialCapUnitForDate,
  socialCapVariantKey,
  socialCapYears,
  sampleSocialCapSet,
} from "../js/cap-social-bank.js";
import {
  CAP_ENGLISH_BANK,
  englishCapDraftKey,
  englishCapPool,
  englishCapRailUnits,
  englishCapUnitForDate,
  englishCapVariantKey,
  englishCapYears,
  sampleEnglishCapSet,
} from "../js/cap-english-bank.js";
import {
  CAP_CHINESE_BANK,
  chineseCapDraftKey,
  chineseCapPool,
  chineseCapRailUnits,
  chineseCapUnitForDate,
  chineseCapVariantKey,
  chineseCapYears,
  sampleChineseCapSet,
} from "../js/cap-chinese-bank.js";
import {
  CAP_NATURE_BANK,
  natureCapDraftKey,
  natureCapPool,
  natureCapRailUnits,
  natureCapUnitForDate,
  sampleNatureCapSet,
} from "../js/cap-nature-bank.js";
import { PAPER_ITEMS, TOPIC_UNITS, examFocus, itemsByUnit } from "../js/paper-topics.js";
import {
  Q1_BACKUP_MAX_BYTES,
  Q1_MASTERY_DISCLAIMER,
  Q1_REVENGE_DELAY_MS,
  Q1_STARTER_TITLE,
  Q1_STORAGE_KEY,
  addIsoDays,
  applyVisit,
  backupContainsForbiddenText,
  backupFileName,
  clearQ1Store,
  completeCheckIn,
  coolingRevengeItems,
  currentPresetTitle,
  emptyQ1Store,
  exportQ1Backup,
  formatCooldownRemaining,
  isIsoDate,
  isRevengeCooling,
  isRevengeDue,
  loadQ1Store,
  mutateStoredQ1,
  normalizeGameTab,
  parseQ1BackupText,
  pickDaily5,
  pickRevengeItems,
  recordPracticeResult,
  recordQ1CheckIn,
  revengeCounts,
  sanitizeQ1Store,
  saveDailyProgress,
  saveQ1Store,
  settleDailyBatch,
  settleRevengeBatch,
  storeHasPii,
  syncQ1StreakState,
  validateQ1Backup,
} from "../js/q1-progress.js";
import {
  SHARE_CARD_DISCLAIMER,
  SHARE_CARD_STARTER,
  SHARE_CARD_TITLE,
  buildShareCardModel,
  shareCardFileName,
  shareCardModelHasForbiddenFields,
} from "../js/q1-share-card.js";
import { NATURE_ITEMS, NATURE_UNITS, natureExamFocus } from "../js/nature-topics.js";
import { CHINESE_ITEMS, CHINESE_UNITS, chineseExamFocus } from "../js/chinese-topics.js";
import { ENGLISH_ITEMS, ENGLISH_UNITS, englishExamFocus } from "../js/english-topics.js";
import { SOCIAL_DOMAIN, SOCIAL_ITEMS, SOCIAL_UNITS, socialExamFocus, socialItemsByUnit } from "../js/social-topics.js";
import HistoryScripts from "../js/history-scripts.js";
import HistoryAnim from "../js/history-anim.js";

function radicalOf(input) {
  const answer = {
    kind: "radical",
    value: null,
    plain: input,
    latex: input,
  };
  return answer;
}

test("parser honors school precedence and radical division", () => {
  const negPower = checkAnswer({ kind: "number", value: new Frac(-4, 1), plain: "-4", latex: "-4" }, "-2^2");
  assert.equal(negPower.ok, true);
  const parenPower = checkAnswer({ kind: "number", value: new Frac(4, 1), plain: "4", latex: "4" }, "(-2)^2");
  assert.equal(parenPower.ok, true);

  const den = Radical.sqrtInt(5).sub(Radical.fromInt(1));
  const value = Radical.fromInt(4).div(den);
  assert.equal(value.eq(Radical.sqrtInt(5).add(Radical.fromInt(1))), true);
  const checked = checkAnswer({ kind: "radical", value, plain: value.toPlain(), latex: value.toLatex() }, "(√5+1)");
  assert.equal(checked.ok, true, checked.feedback);

  const six = Radical.fromInt(6).div(Radical.sqrtInt(7).sub(Radical.sqrtInt(3)));
  const expected = Radical.sqrtInt(7).add(Radical.sqrtInt(3)).scale(new Frac(3, 2));
  assert.equal(six.eq(expected), true, six.toPlain());
});

test("rational simplification cancels factors and content", () => {
  const num = Poly.var("x").pow(2).sub(Poly.fromInt(9));
  const den = Poly.var("x").sub(Poly.fromInt(3));
  const simplified = simplifyRational(num, den);
  assert.equal(simplified.num.eq(Poly.var("x").add(Poly.fromInt(3))), true);
  assert.equal(simplified.den.eq(Poly.fromInt(1)), true);

  const num2 = Poly.var("x").scale(new Frac(2, 1));
  const den2 = Poly.fromInt(4);
  const simplified2 = simplifyRational(num2, den2);
  assert.equal(simplified2.num.eq(Poly.var("x")), true);
  assert.equal(simplified2.den.eq(Poly.fromInt(2)), true);
});

test("factor form rejects an unfactored polynomial", () => {
  const poly = Poly.var("x").pow(2).sub(Poly.var("x").scale(new Frac(5, 1))).add(Poly.fromInt(6));
  const answer = { kind: "factor", poly, plain: "(x-2)(x-3)", latex: "(x-2)(x-3)" };
  assert.equal(checkAnswer(answer, "(x-2)(x-3)").ok, true);
  assert.equal(checkAnswer(answer, "(x-3)(x-2)").ok, true);
  const copied = checkAnswer(answer, "x^2-5x+6");
  assert.equal(copied.ok, false);
  assert.match(copied.feedback, /還沒分解/);
  const content = checkAnswer(answer, "(2x-4)(x-3)");
  assert.equal(content.ok, false);
});

test("scientific notation must be normalized", () => {
  const answer = { kind: "sci", value: new Frac(3200, 1), plain: "3.2*10^3", latex: "3.2\\times 10^{3}" };
  assert.equal(checkAnswer(answer, "3.2×10^3").ok, true);
  const loose = checkAnswer(answer, "32*10^2");
  assert.equal(loose.ok, false);
  assert.match(loose.feedback, /1/);
});

test("every template produces a checkable answer", () => {
  for (const unit of CAP_TRACK) {
    for (const difficulty of ["basic", "medium", "advanced"]) {
      unit.templates[difficulty].forEach((_, index) => {
        for (let seed = 1; seed <= 12; seed++) {
          const made = sample(unit, difficulty, index, seed * 1000 + index * 17 + difficulty.length);
          const checked = checkAnswer(made.answer, made.answer.plain);
          assert.equal(checked.ok, true, `${unit.id} ${difficulty} #${index} seed ${seed}: ${checked.feedback} plain=${made.answer.plain}`);
          assert.equal(made.steps.length > 0, true);
          assert.equal(typeof made.stem, "string");
        }
      });
    }
  }
});

test("a drill day is 2 basic, 6 medium, 2 advanced", () => {
  assert.equal(unitForDate("2026-11-12").id, "intfrac");
  assert.equal(unitForDate("2026-01-01", "cap").id, "intfrac");
  for (const unit of DRILL_UNITS) {
    for (let variant = 0; variant < 3; variant++) {
      const set = buildSet(unit, 20261112 + variant * 97 + unit.id.length * 13, DRILL_PLAN);
      assert.equal(set.length, DRILL_PLAN.length);
      const counts = { basic: 0, medium: 0, advanced: 0 };
      for (const item of set) counts[item.difficulty] += 1;
      assert.deepEqual(counts, { basic: 2, medium: 6, advanced: 2 });
      const wrong = checkAnswer(set[0].answer, "999999");
      if (set[0].answer.kind !== "none") assert.equal(wrong.ok, false);
    }
  }
});

test("a cap day is 6 basic-band and 4 advanced", () => {
  for (const unit of CAP_TRACK) {
    for (let variant = 0; variant < 3; variant++) {
      const set = buildSet(unit, 20261112 + variant * 97 + unit.id.length * 13, CAP_PLAN);
      assert.equal(set.length, CAP_PLAN.length);
      const bands = { basic: 0, advanced: 0 };
      for (const item of set) bands[bandOf(item.difficulty)] += 1;
      assert.deepEqual(bands, { basic: 6, advanced: 4 });
    }
  }
});

test("official papers cover every subject for 106 through 115", () => {
  assert.deepEqual(SUBJECTS.map((item) => item.id), ["math", "chinese", "english", "social", "nature", "writing"]);
  assert.deepEqual(PAPERS.map((paper) => paper.year), [115, 114, 113, 112, 111, 110, 109, 108, 107, 106]);
  const ids = new Set();
  for (const paper of PAPERS) {
    for (const subject of SUBJECTS) {
      const id = paperFile(paper, subject.id, "exam");
      assert.match(id, /^[\w-]{20,}$/, `${paper.year} ${subject.id}`);
      assert.equal(ids.has(id), false, id);
      ids.add(id);
    }
    assert.match(paper.key, /^[\w-]{20,}$/);
    assert.equal(ids.has(paper.key), false);
    ids.add(paper.key);
    if (paper.year === 109) {
      assert.equal(paper.listen, "");
    } else {
      assert.match(paper.listen, /^[\w-]{20,}$/, String(paper.year));
      assert.equal(ids.has(paper.listen), false);
      ids.add(paper.listen);
    }
  }
  assert.equal(PAPERS[0].math, "1G-grfVw1NldMD3TRG-7Lco-yOuaoTKoK");
  assert.equal(paperFile(PAPERS[0], "english", "listen"), "1zRjsoyQhLRJfmmHtBJfi5qJa6ND1uVJ6");
});

test("every past paper question has one unit", () => {
  const choiceCount = { 115: 25, 114: 25, 113: 25, 112: 25, 111: 25, 110: 26, 109: 26, 108: 26, 107: 26, 106: 26 };
  for (const year of PAPERS.map((paper) => paper.year)) {
    const items = PAPER_ITEMS[year];
    assert.ok(items, String(year));
    const choices = items.filter(([label]) => /^\d+$/.test(label));
    assert.equal(choices.length, choiceCount[year], String(year));
    assert.equal(new Set(items.map(([label]) => label)).size, items.length, String(year));
    assert.equal(items.some(([label]) => label.startsWith("非選")), true, String(year));
    for (const [, unit] of items) assert.ok(TOPIC_UNITS[unit], `${year} ${unit}`);
  }
  assert.equal(PAPER_ITEMS[115][0][1], "system");
  assert.equal(PAPER_ITEMS[106][0][1], "intfrac");
  const circle = itemsByUnit("circle");
  assert.equal(circle.length, 20);
  assert.equal(circle[0].year, 115);
  assert.equal(new Set(circle.map((row) => row.year)).size > 1, true);
  const focus = examFocus();
  assert.equal(focus.total, 285);
  const every = focus.rows.filter((row) => row.yearCount === 10);
  assert.deepEqual(every.map((row) => row.id), ["angle", "circle", "linear", "similar", "gcf", "stats", "prob", "quadfn"]);
  assert.equal(every.find((row) => row.id === "quadfn").count, 10);
  assert.equal(every.find((row) => row.id === "angle").count, 22);
  const proportion = focus.rows.find((row) => row.id === "proportion");
  assert.equal(proportion.yearCount, 9);
  assert.deepEqual(proportion.missing, [108]);
  assert.equal(proportion.nonCount, 5);
});

test("nature past papers label one unit and the every-year chapters", () => {
  const choiceCount = { 115: 50, 114: 50, 113: 50, 112: 50, 111: 50, 110: 54, 109: 54, 108: 54, 107: 54, 106: 54 };
  for (const year of Object.keys(choiceCount)) {
    const items = NATURE_ITEMS[year];
    assert.equal(items.length, choiceCount[year], year);
    assert.equal(new Set(items.map(([label]) => label)).size, items.length, year);
    assert.equal(items.some(([label]) => label.startsWith("非選")), false, year);
    for (const [, unit] of items) assert.ok(NATURE_UNITS[unit], `${year} ${unit}`);
  }
  const focus = natureExamFocus();
  assert.equal(focus.total, 520);
  const every = focus.rows.filter((row) => row.yearCount === 10);
  assert.equal(every.length, 16);
  assert.equal(every[0].id, "force");
  assert.equal(every[0].count, 46);
  const measure = focus.rows.find((row) => row.id === "measure");
  assert.equal(measure.yearCount, 9);
  assert.deepEqual(measure.missing, [113]);
  const inquiry = focus.rows.find((row) => row.id === "inquiry");
  assert.equal(inquiry.count, 30);
  assert.equal(inquiry.yearCount, 8);
  assert.equal(inquiry.recentCount, 21);
  assert.equal(focus.rows.find((row) => row.id === "breath").count, 2);
  assert.equal(focus.rows.find((row) => row.id === "rock").count, 1);
  assert.equal(focus.domains["生物"], 143);
  assert.equal(focus.domains["物理"], 136);
});

test("chinese past papers label one unit and the every-year chapters", () => {
  const choiceCount = { 115: 42, 114: 42, 113: 42, 112: 42, 111: 42, 110: 48, 109: 48, 108: 48, 107: 48, 106: 48 };
  for (const year of Object.keys(choiceCount)) {
    const items = CHINESE_ITEMS[year];
    assert.equal(items.length, choiceCount[year], year);
    assert.equal(new Set(items.map(([label]) => label)).size, items.length, year);
    for (const [, unit] of items) assert.ok(CHINESE_UNITS[unit], `${year} ${unit}`);
  }
  const focus = chineseExamFocus();
  assert.equal(focus.total, 450);
  const every = focus.rows.filter((row) => row.yearCount === 10);
  assert.equal(every[0].id, "modern");
  assert.equal(every[0].count, 150);
  assert.equal(every.find((row) => row.id === "classical").count, 98);
  const word = focus.rows.find((row) => row.id === "word");
  assert.equal(word.yearCount, 9);
  assert.deepEqual(word.missing, [110]);
  assert.equal(focus.rows.find((row) => row.id === "rhetoric").count, 2);
  assert.equal(focus.domains["閱讀"], 349);
  assert.equal(focus.domains["語文知識"], 101);
});

test("english reading past papers label one unit and the every-year chapters", () => {
  const choiceCount = { 115: 43, 114: 43, 113: 43, 112: 43, 111: 43, 110: 41, 109: 41, 108: 41, 107: 41, 106: 41 };
  const capIds = new Set(CAP_TRACK.map((unit) => unit.id));
  const taken = new Set([
    ...capIds,
    ...Object.keys(TOPIC_UNITS),
    ...Object.keys(NATURE_UNITS),
    ...Object.keys(CHINESE_UNITS),
    ...Object.keys(SOCIAL_UNITS),
  ]);
  for (const id of Object.keys(ENGLISH_UNITS)) assert.equal(taken.has(id), false, id);
  for (const year of Object.keys(choiceCount)) {
    const items = ENGLISH_ITEMS[year];
    assert.equal(items.length, choiceCount[year], year);
    assert.deepEqual(items.map(([label]) => label), Array.from({ length: items.length }, (_, index) => String(index + 1)), year);
    assert.equal(new Set(items.map(([label]) => label)).size, items.length, year);
    assert.equal(items.some(([label]) => label.startsWith("非選")), false, year);
    for (const [, unit] of items) {
      assert.ok(ENGLISH_UNITS[unit], `${year} ${unit}`);
      assert.equal(capIds.has(unit), false, `${year} ${unit}`);
      assert.equal(taken.has(unit), false, `${year} ${unit}`);
    }
  }
  const focus = englishExamFocus();
  assert.equal(focus.total, 420);
  const every = focus.rows.filter((row) => row.yearCount === 10);
  assert.equal(every.length, 4);
  assert.equal(every[0].id, "eread");
  assert.equal(every[0].count, 107);
  assert.equal(every.find((row) => row.id === "evword").count, 76);
  assert.equal(every.find((row) => row.id === "ecloze").count, 54);
  assert.equal(every.find((row) => row.id === "etense").count, 29);
  const chart = focus.rows.find((row) => row.id === "echart");
  assert.equal(chart.yearCount, 9);
  assert.deepEqual(chart.missing, [109]);
  const practical = focus.rows.find((row) => row.id === "euse");
  assert.equal(practical.yearCount, 9);
  assert.deepEqual(practical.missing, [114]);
  assert.equal(focus.domains["字彙"], 80);
  assert.equal(focus.domains["文法"], 96);
  assert.equal(focus.domains["克漏字"], 54);
  assert.equal(focus.domains["篇章"], 190);
  assert.equal(focus.domains["字彙"] + focus.domains["文法"] + focus.domains["克漏字"] + focus.domains["篇章"], focus.total);
});

test("social past papers label one unit and the every-year chapters", () => {
  const choiceCount = { 115: 54, 114: 54, 113: 54, 112: 54, 111: 54, 110: 63, 109: 63, 108: 63, 107: 63, 106: 63 };
  const capIds = new Set(CAP_TRACK.map((unit) => unit.id));
  const mathIds = new Set([...capIds, ...Object.keys(TOPIC_UNITS)]);
  for (const id of Object.keys(SOCIAL_UNITS)) assert.equal(mathIds.has(id), false, id);
  for (const year of Object.keys(choiceCount)) {
    const items = SOCIAL_ITEMS[year];
    assert.equal(items.length, choiceCount[year], year);
    assert.equal(new Set(items.map(([label]) => label)).size, items.length, year);
    assert.equal(items.some(([label]) => label.startsWith("非選")), false, year);
    for (const [, unit] of items) {
      assert.ok(SOCIAL_UNITS[unit], `${year} ${unit}`);
      assert.equal(capIds.has(unit), false, `${year} ${unit}`);
    }
  }
  const focus = socialExamFocus();
  assert.equal(focus.total, 585);
  const every = focus.rows.filter((row) => row.yearCount === 10);
  assert.equal(every.length, 16);
  assert.equal(every[0].id, "law");
  assert.equal(every[0].count, 48);
  assert.equal(every.find((row) => row.id === "econ").count, 47);
  assert.equal(every.find((row) => row.id === "gov").count, 38);
  const family = focus.rows.find((row) => row.id === "family");
  assert.equal(family.yearCount, 9);
  assert.deepEqual(family.missing, [109]);
  assert.equal(focus.domains["歷史"], 196);
  assert.equal(focus.domains["地理"], 199);
  assert.equal(focus.domains["公民"], 190);
  assert.equal(focus.domains["歷史"] + focus.domains["地理"] + focus.domains["公民"], focus.total);
});

test("cap citations use chinese numerals without 一十", () => {
  const expected = {
    1: "一", 2: "二", 3: "三", 4: "四", 5: "五", 6: "六", 7: "七", 8: "八", 9: "九",
    10: "十", 11: "十一", 12: "十二", 13: "十三", 14: "十四", 15: "十五",
    16: "十六", 17: "十七", 18: "十八", 19: "十九", 20: "二十",
    21: "二十一", 22: "二十二", 23: "二十三", 24: "二十四", 25: "二十五", 26: "二十六",
    27: "二十七", 30: "三十", 40: "四十", 50: "五十", 54: "五十四",
    55: "五十五", 60: "六十", 63: "六十三",
  };
  for (let number = 1; number <= 63; number += 1) {
    const text = chineseNumber(number);
    if (expected[number]) assert.equal(text, expected[number], String(number));
    assert.equal(text.includes("一十"), false, text);
    assert.equal(text.includes("零"), false, text);
    assert.match(text, /^[一二三四五六七八九十]+$/, text);
  }
  assert.equal(chineseNumber(31), "三十一");
  assert.equal(chineseNumber(41), "四十一");
  assert.equal(chineseNumber(53), "五十三");
  assert.equal(chineseNumber(55), "五十五");
  assert.equal(chineseNumber(60), "六十");
  assert.equal(chineseNumber(63), "六十三");
  assert.equal(formatCitation(110, 55), "(110年，第五十五題)");
  assert.equal(formatCitation(109, 60), "(109年，第六十題)");
  assert.equal(formatCitation(106, 63), "(106年，第六十三題)");
  assert.equal(formatCitation(106, 1), "(106年，第一題)");
  assert.equal(formatCitation(107, 10), "(107年，第十題)");
  assert.equal(formatCitation(110, 11), "(110年，第十一題)");
  assert.equal(formatCitation(110, 19), "(110年，第十九題)");
  assert.equal(formatCitation(110, 20), "(110年，第二十題)");
  assert.equal(formatCitation(112, 21), "(112年，第二十一題)");
  assert.equal(formatCitation(112, 25), "(112年，第二十五題)");
  assert.equal(formatCitation(110, 26), "(110年，第二十六題)");
  assert.equal(formatCitation(106, 54), "(106年，第五十四題)");
  assert.equal(formatCitation(110, 30), "(110年，第三十題)");
  assert.equal(formatCitation(109, 40), "(109年，第四十題)");
  assert.equal(formatCitation(108, 50), "(108年，第五十題)");
});

const OFFICIAL_MATH_ANSWERS = {
  106: "CAADCBCADCCADCBDDBDCBAABBD",
  107: "DBBDACADCCCBCADCBDABADBDCA",
  108: "AADCBCDAADCDDDCBDBDAACCBAB",
  109: "CCCBAADBADBCBCDCDABACBDDBA",
  110: "ABDCDCBCCDDBBCBBDADBACACAA",
  111: "ADCBADDACCCBDCBAABBCBADDD",
  112: "ACBCBAACBDDAABDCDBBCDCBDA",
  113: "AACDBDDCCCACBCBBAABDDABDB",
  114: "CBCBCAACAABDACBDDBCADBDDB",
  115: "CDCBCBACBDABDBCAABDCDCBBD",
};

test("cap bank matches the 255 official choice items", () => {
  assert.equal(CAP_BANK.length, 255);
  const counts = {};
  const seen = new Set();
  for (const year of Object.keys(OFFICIAL_MATH_ANSWERS).map(Number)) {
    const official = PAPER_ITEMS[year].filter(([label]) => /^\d+$/.test(label));
    const rows = CAP_BANK.filter((item) => item.year === year).sort((left, right) => left.number - right.number);
    counts[year] = rows.length;
    assert.equal(rows.length, official.length, String(year));
    assert.equal(rows.map((item) => item.answer).join(""), OFFICIAL_MATH_ANSWERS[year], String(year));
    rows.forEach((item, index) => {
      const [label, unit] = official[index];
      const key = `${item.year}-${item.number}`;
      assert.equal(seen.has(key), false, key);
      seen.add(key);
      assert.equal(item.number, Number(label), key);
      assert.equal(item.unit, unit, key);
      assert.ok(TOPIC_UNITS[item.unit], key);
      assert.equal(item.stem.trim().length > 0, true, key);
      assert.deepEqual(Object.keys(item.options).sort(), ["A", "B", "C", "D"]);
      for (const letter of ["A", "B", "C", "D"]) assert.equal(item.options[letter].trim().length > 0, true, `${key} ${letter}`);
      assert.match(item.answer, /^[ABCD]$/, key);
      assert.equal(item.steps.length > 0, true, key);
      const citation = formatCitation(item.year, item.number);
      assert.match(citation, /^\(\d{3}年，第[一二三四五六七八九十]+題\)$/, citation);
      assert.equal(citation.includes("一十"), false, citation);
      for (const figure of item.figures) {
        assert.equal(figure.src.startsWith(`assets/cap-figures/${item.year}/`), true, figure.src);
        assert.equal(existsSync(figure.src), true, figure.src);
        assert.equal(statSync(figure.src).size > 0, true, figure.src);
      }
    });
  }
  assert.deepEqual(counts, { 106: 26, 107: 26, 108: 26, 109: 26, 110: 26, 111: 25, 112: 25, 113: 25, 114: 25, 115: 25 });
  const angle = capPool("angle");
  assert.equal(angle.length > 0, true);
  const day = sampleCapSet("linear", 20261112, 0);
  assert.equal(day.length, 10);
  assert.deepEqual(day.map((item) => item.difficulty), ["basic", "basic", "basic", "basic", "basic", "basic", "advanced", "advanced", "advanced", "advanced"]);
  assert.deepEqual(sampleCapSet("linear", 20261112, 0).map((item) => `${item.year}-${item.number}`), day.map((item) => `${item.year}-${item.number}`));
  const small = capPool("approx");
  assert.equal(sampleCapSet("approx", 7).length, small.length);
  assert.equal(small.length < 10, true);
});

test("every 2026 cap day uses a unit that has real items", () => {
  const rail = capRailUnits();
  assert.equal(rail.some((unit) => unit.id === "rational"), false);
  assert.equal(rail.length >= 30, true);
  let days = 0;
  for (let month = 1; month <= 12; month += 1) {
    const last = new Date(2026, month, 0).getDate();
    for (let day = 1; day <= last; day += 1) {
      const iso = `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const unit = capUnitForDate(iso);
      assert.equal(rail.some((item) => item.id === unit.id), true, iso);
      assert.equal(capPool(unit.id).length > 0, true, `${iso} ${unit.id}`);
      days += 1;
    }
  }
  assert.equal(days, 365);
  const january15 = capUnitForDate("2026-01-15");
  assert.notEqual(january15.id, "rational");
  assert.equal(capPool(january15.id).length > 0, true);
});

test("cap year filters keep drafts and revealed solutions apart", () => {
  const date = "2026-03-01";
  const unitId = "similar";
  const allYears = capDraftKey(date, unitId, 0, 0);
  const year114 = capDraftKey(date, unitId, 0, 114);
  const year115 = capDraftKey(date, unitId, 0, 115);
  assert.notEqual(allYears, year114);
  assert.notEqual(year114, year115);
  const store = { drafts: {}, open: {}, status: {} };
  store.drafts[allYears] = ["A", "B"];
  store.open[allYears] = [true, false];
  store.status[allYears] = ["ok", ""];
  store.drafts[year114] = ["C"];
  store.open[year114] = [false];
  store.status[year114] = ["bad"];
  assert.deepEqual(store.drafts[allYears], ["A", "B"]);
  assert.deepEqual(store.open[allYears], [true, false]);
  assert.deepEqual(store.status[allYears], ["ok", ""]);
  assert.deepEqual(store.drafts[year114], ["C"]);
  assert.deepEqual(store.open[year114], [false]);
  assert.deepEqual(store.status[year114], ["bad"]);
  assert.equal(store.drafts[year115], undefined);
  assert.equal(store.open[year115], undefined);
});

function assertRichMath(source, where) {
  const marks = source.match(/(?<!\\)\$/g) || [];
  assert.equal(marks.length % 2, 0, `${where} unpaired $`);
  assert.equal(source.includes("$$"), false, `${where} display dollars`);
  for (const part of source.split(/(\$[^$]+\$)/g)) {
    if (!part.startsWith("$") || !part.endsWith("$")) continue;
    const math = part.slice(1, -1);
    assert.equal(math.trim().length > 0, true, `${where} empty math`);
    assert.equal((math.match(/\{/g) || []).length, (math.match(/\}/g) || []).length, `${where} ${math}`);
  }
}

test("cap explanations keep inline math paired for katex", () => {
  for (const item of CAP_BANK) {
    const id = `${item.year}-${item.number}`;
    assertRichMath(item.stem, `${id} stem`);
    assertRichMath(item.passage || "", `${id} passage`);
    for (const letter of ["A", "B", "C", "D"]) assertRichMath(item.options[letter], `${id} ${letter}`);
    item.steps.forEach((step, index) => {
      if (step.t) assertRichMath(step.t, `${id} step ${index}`);
      if (step.m) {
        assert.equal(step.m.includes("$"), false, `${id} step ${index} display`);
        assert.equal((step.m.match(/\{/g) || []).length, (step.m.match(/\}/g) || []).length, `${id} step ${index}`);
      }
    });
  }
});

const OFFICIAL_NATURE_ANSWERS = {
  106: "BABDBACBCBCBABABDDABABBACACDCCACDBACDCCDDBDCDDDCADDBAB",
  107: "AADBCCDABDCBCABBADCDCBBDDADCACDCDBBAACAABCDCBABDACBBCB",
  108: "DBCDABABAABABDDBDDBCBCCACABCABCCDBDAACDDBACADCAABDCBDC",
  109: "AAACCBCAADBDCBCBADCDCACBDBBABACDCABDCCDBDADDBCBADDDBCA",
  110: "ADCDDCABBACDBAACACBCDACAADDADDBBBABDDCDDACBCABACCCBBDB",
  111: "ACDCABBBCACACACBCCBADBDBDDBBAACCADBDBABDDBCDDDADCD",
  112: "DBDCAABCCBDAABBABACBDBCDDAAABCCCCDCABDDAADADCBBBAC",
  113: "BBCCACACADBDDBDBBCBCACACDAABDADDDBCBBDCBDCDABDACCC",
  114: "CBAADABADBCCDCBCACCBDCBABDDBDAABDDAABCCADBDCDDBDCB",
  115: "ACBBCDBCCACDBCBAAADCDDCDBAACCABBBDCDBCDABDBCDCADDA",
};

test("nature cap bank matches the 520 official choice items", () => {
  assert.equal(CAP_NATURE_BANK.length, 520);
  const counts = {};
  const seen = new Set();
  const referenced = new Set();
  for (const year of Object.keys(OFFICIAL_NATURE_ANSWERS).map(Number)) {
    const official = NATURE_ITEMS[year];
    const rows = CAP_NATURE_BANK.filter((item) => item.year === year).sort((left, right) => left.number - right.number);
    counts[year] = rows.length;
    assert.equal(rows.length, official.length, String(year));
    assert.equal(rows.map((item) => item.answer).join(""), OFFICIAL_NATURE_ANSWERS[year], String(year));
    rows.forEach((item, index) => {
      const [label, unit] = official[index];
      const key = `${item.year}-${item.number}`;
      assert.equal(seen.has(key), false, key);
      seen.add(key);
      assert.equal(item.number, Number(label), key);
      assert.equal(item.unit, unit, key);
      assert.ok(NATURE_UNITS[item.unit], key);
      assert.equal(item.stem.trim().length > 0, true, key);
      assert.deepEqual(Object.keys(item.options).sort(), ["A", "B", "C", "D"]);
      for (const letter of ["A", "B", "C", "D"]) assert.equal(item.options[letter].trim().length > 0, true, `${key} ${letter}`);
      assert.match(item.answer, /^[ABCD]$/, key);
      assert.equal(item.steps.length > 0, true, key);
      const citation = formatCitation(item.year, item.number);
      assert.match(citation, /^\(\d{3}年，第[一二三四五六七八九十]+題\)$/, citation);
      assert.equal(citation.includes("一十"), false, citation);
      assert.equal(citation.includes("零"), false, citation);
      for (const figure of item.figures) {
        assert.equal(figure.src.startsWith(`assets/cap-nature-figures/${item.year}/`), true, figure.src);
        assert.equal(existsSync(figure.src), true, figure.src);
        assert.equal(statSync(figure.src).size > 0, true, figure.src);
        referenced.add(figure.src);
      }
    });
  }
  assert.deepEqual(counts, { 106: 54, 107: 54, 108: 54, 109: 54, 110: 54, 111: 50, 112: 50, 113: 50, 114: 50, 115: 50 });
  assert.equal(natureCapRailUnits().length, 33);
  const rock = natureCapPool("rock");
  assert.equal(rock.length, 1);
  assert.equal(sampleNatureCapSet("rock", 7).length, 1);
  const force = sampleNatureCapSet("force", 20261112, 0);
  assert.equal(force.length, 10);
  assert.deepEqual(sampleNatureCapSet("force", 20261112, 0).map((item) => `${item.year}-${item.number}`), force.map((item) => `${item.year}-${item.number}`));
});

test("every 2026 nature cap day uses a unit that has real items", () => {
  const rail = natureCapRailUnits();
  assert.equal(rail.length, 33);
  let days = 0;
  for (let month = 1; month <= 12; month += 1) {
    const last = new Date(2026, month, 0).getDate();
    for (let day = 1; day <= last; day += 1) {
      const iso = `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const unit = natureCapUnitForDate(iso);
      assert.equal(rail.some((item) => item.id === unit.id), true, iso);
      assert.equal(natureCapPool(unit.id).length > 0, true, `${iso} ${unit.id}`);
      days += 1;
    }
  }
  assert.equal(days, 365);
});

const OFFICIAL_SOCIAL_ANSWERS = {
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

const SOCIAL_PASSAGE_GROUPS = {
  106: { "56-58": [56, 57, 58], "59-60": [59, 60], "61-63": [61, 62, 63] },
  107: { "57-59": [57, 58, 59], "60-61": [60, 61], "62-63": [62, 63] },
  108: { "54-56": [54, 55, 56], "57-58": [57, 58], "59-61": [59, 60, 61], "62-63": [62, 63] },
  109: { "55-57": [55, 56, 57], "58-60": [58, 59, 60], "61-63": [61, 62, 63] },
  110: { "56-57": [56, 57], "58-60": [58, 59, 60], "61-63": [61, 62, 63] },
  111: { "44-45": [44, 45], "46-48": [46, 47, 48], "49-51": [49, 50, 51], "52-54": [52, 53, 54] },
  112: { "44-45": [44, 45], "46-48": [46, 47, 48], "49-51": [49, 50, 51], "52-54": [52, 53, 54] },
  113: { "44-45": [44, 45], "46-48": [46, 47, 48], "49-51": [49, 50, 51], "52-54": [52, 53, 54] },
  114: { "43-45": [43, 44, 45], "46-48": [46, 47, 48], "49-51": [49, 50, 51], "52-54": [52, 53, 54] },
  115: { "44-45": [44, 45], "46-48": [46, 47, 48], "49-51": [49, 50, 51], "52-54": [52, 53, 54] },
};

test("social cap bank matches official 106-115 choice items", () => {
  assert.equal(CAP_SOCIAL_BANK.length, 585);
  for (const year of [106, 107, 108, 109, 110, 111, 112, 113, 114, 115]) {
    const official = SOCIAL_ITEMS[year];
    const rows = CAP_SOCIAL_BANK.filter((item) => item.year === year).sort((left, right) => left.number - right.number);
    assert.equal(rows.length, year <= 110 ? 63 : 54, String(year));
    assert.equal(rows.map((item) => item.answer).join(""), OFFICIAL_SOCIAL_ANSWERS[year], String(year));
    const referenced = new Set();
    rows.forEach((item, index) => {
      const [label, unit] = official[index];
      const key = `${item.year}-${item.number}`;
      assert.equal(item.year, year, key);
      assert.equal(item.number, Number(label), key);
      assert.equal(item.unit, unit, key);
      assert.ok(SOCIAL_UNITS[item.unit], key);
      assert.equal(item.stem.trim().length > 0, true, key);
      assert.deepEqual(Object.keys(item.options).sort(), ["A", "B", "C", "D"]);
      for (const letter of ["A", "B", "C", "D"]) assert.equal(item.options[letter].trim().length > 0, true, `${key} ${letter}`);
      assert.match(item.answer, /^[ABCD]$/, key);
      assert.equal(item.steps.length > 0, true, key);
      const citation = formatCitation(item.year, item.number);
      assert.match(citation, /^\(\d{3}年，第[一二三四五六七八九十]+題\)$/, citation);
      assert.equal(citation.includes("一十"), false, citation);
      assert.equal(citation.includes("零"), false, citation);
      for (const figure of item.figures) {
        assert.equal(figure.src.startsWith(`assets/cap-social-figures/${year}/`), true, figure.src);
        assert.equal(existsSync(figure.src), true, figure.src);
        referenced.add(figure.src);
      }
    });
    const files = readdirSync(`assets/cap-social-figures/${year}`).filter((name) => name.endsWith(".png")).map((name) => join(`assets/cap-social-figures/${year}`, name));
    assert.equal(files.length, referenced.size, String(year));
    for (const file of files) assert.equal(referenced.has(file), true, file);
    for (const [group, numbers] of Object.entries(SOCIAL_PASSAGE_GROUPS[year])) {
      const passages = numbers.map((number) => rows[number - 1].passage);
      assert.equal(passages.every((text) => text.trim().length > 0), true, `${year} ${group}`);
      assert.equal(new Set(passages).size, 1, `${year} ${group}`);
      assert.equal(rows[numbers[0] - 1].group, group);
    }
  }
  assert.equal(socialCapRailUnits().length, 29);
  assert.deepEqual(socialCapYears(), [115, 114, 113, 112, 111, 110, 109, 108, 107, 106]);
  const socialYearApp = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.equal(socialYearApp.includes('addOption(year, "0", "各年", state.capYear === 0);'), true);
  assert.equal(socialYearApp.includes('各年,115年,114年,113年,112年,111年,110年,109年,108年,107年,106年'), true);
  assert.equal(socialCapRailUnits().some((unit) => unit.id === "earlycn"), true);
  assert.equal(socialCapRailUnits().some((unit) => unit.id === "intl"), true);
  assert.equal(socialCapRailUnits().some((unit) => unit.id === "indig"), true);
  assert.equal(sampleSocialCapSet("law", 7, 115).length > 0, true);
  assert.equal(sampleSocialCapSet("earlycn", 7, 112).length > 0, true);
  assert.equal(sampleSocialCapSet("intl", 7, 112).length > 0, true);
  assert.equal(sampleSocialCapSet("indig", 7, 109).length > 0, true);
  assert.equal(sampleSocialCapSet("indig", 7, 106).length > 0, true);
  assert.equal(sampleSocialCapSet("earlycn", 7, 106).length > 0, true);
  assert.equal(sampleSocialCapSet("intl", 7, 107).length > 0, true);
  assert.deepEqual(socialCapRailUnits().map((unit) => unit.id).sort(), Object.keys(SOCIAL_UNITS).sort());
});

test("every 2026 social cap day uses a unit that has real items", () => {
  const rail = socialCapRailUnits();
  assert.equal(rail.length, 29);
  for (let month = 1; month <= 12; month += 1) {
    const last = new Date(2026, month, 0).getDate();
    for (let day = 1; day <= last; day += 1) {
      const iso = `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const unit = socialCapUnitForDate(iso);
      assert.equal(rail.some((item) => item.id === unit.id), true, iso);
      assert.equal(socialCapPool(unit.id).length > 0, true, `${iso} ${unit.id}`);
    }
  }
});

test("social drafts stay isolated from math and nature", () => {
  const date = "2026-03-01";
  const mathAll = capDraftKey(date, "law", 0, 0);
  const natureAll = natureCapDraftKey(date, "law", 0, 0);
  const socialAll = socialCapDraftKey(date, "law", 0, 0);
  const social115 = socialCapDraftKey(date, "law", 0, 115);
  assert.equal(socialAll, "social|2026-03-01|law|0|0");
  assert.equal(socialCapVariantKey(date, "law", 115), "social|2026-03-01|law|115");
  assert.equal(socialAll.startsWith("social|"), true);
  assert.notEqual(mathAll, socialAll);
  assert.notEqual(natureAll, socialAll);
  assert.notEqual(socialAll, social115);
  const store = { drafts: {}, open: {}, status: {} };
  store.drafts[mathAll] = ["A"];
  store.drafts[natureAll] = ["B"];
  store.drafts[socialAll] = ["C"];
  assert.deepEqual(store.drafts[mathAll], ["A"]);
  assert.deepEqual(store.drafts[natureAll], ["B"]);
  assert.deepEqual(store.drafts[socialAll], ["C"]);
});

test("selectCapSubject cancels stale loads when reselecting the current subject", () => {
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const select = app.slice(app.indexOf("async function selectCapSubject"), app.indexOf("function selectPaperSubject"));
  const guard = select.slice(select.indexOf("const next = normalizeCapSubject(subject);"), select.indexOf("const reqId = capSubjectGate.next();"));
  assert.equal(guard.includes("if (next === state.capSubject)"), true);
  assert.equal(guard.includes("capSubjectGate.next()"), true);
  assert.equal(guard.includes('setNatureLoadNote("")'), true);
  assert.equal(guard.includes("return;"), true);
  assert.equal(select.includes('if (next === state.capSubject && next === "math")'), false);
  assert.equal((select.match(/if \(next === state\.capSubject\)/g) || []).length, 1);
});

test("social papers and focus expose practice links for units with included years", () => {
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const hasPractice = app.slice(app.indexOf("function paperUnitHasPractice"), app.indexOf("function paperPracticeHref"));
  const href = app.slice(app.indexOf("function paperPracticeHref"), app.indexOf("function topicName"));
  assert.equal(hasPractice.includes('state.paperSubject === "social"'), true);
  assert.equal(hasPractice.includes("socialCapIncludedYears()"), true);
  assert.equal(hasPractice.includes("(SOCIAL_ITEMS[year] || []).some(([, id]) => id === unit)"), true);
  assert.equal(app.includes("function socialCapIncludedYears()"), true);
  assert.equal(app.includes("return [106, 107, 108, 109, 110, 111, 112, 113, 114, 115];"), true);
  assert.equal(href.includes('state.paperSubject === "social"'), true);
  assert.equal(href.includes("./?track=cap&subject=social&unit=${unit}"), true);

  const includedYears = [106, 107, 108, 109, 110, 111, 112, 113, 114, 115];
  const active = new Set(includedYears.flatMap((year) => (SOCIAL_ITEMS[year] || []).map(([, unit]) => unit)));
  assert.equal(active.size, 29);
  assert.equal(active.has("earlycn"), true);
  assert.equal(active.has("intl"), true);
  assert.equal(active.has("indig"), true);
  for (const unit of Object.keys(SOCIAL_UNITS)) {
    assert.equal(active.has(unit), true, unit);
    assert.equal(socialCapRailUnits().some((item) => item.id === unit), true, unit);
    assert.equal(socialCapPool(unit).length > 0, true, unit);
    assert.equal(`./?track=cap&subject=social&unit=${unit}`.includes(`unit=${unit}`), true);
  }
  assert.equal(socialCapRailUnits().length, 29);
  assert.equal(socialCapPool("indig").length > 0, true);
  assert.equal(socialCapPool("earlycn").length > 0, true);
  assert.equal(socialCapPool("intl").length > 0, true);
});

test("social history units stay chronological with era labels and original keys", () => {
  const historyOrder = ["indig", "ancworld", "earlycn", "midcn", "latecn", "modworld", "earlytw", "qingtw", "moderncn", "jptw", "contemp", "postwar"];
  const historyNames = {
    indig: "史前文化與原住民族（史前–16世紀）",
    ancworld: "古代文明與宗教交流（前3500–15世紀）",
    earlycn: "先秦至秦漢（前2070–220年）",
    midcn: "魏晉至隋唐（220–907年）",
    latecn: "宋元至明清（960–1840年）",
    modworld: "近代歐美的變革與擴張（14–19世紀）",
    earlytw: "大航海、荷西與明鄭（1624–1683年）",
    qingtw: "清領臺灣（1683–1895年）",
    moderncn: "近代中國與東亞（1840–1949年）",
    jptw: "日治臺灣（1895–1945年）",
    contemp: "二十世紀戰爭與冷戰（1914–1991年）",
    postwar: "戰後臺灣（1945年–至今）",
  };
  const geography = {
    mapskill: "地圖、經緯與地形判讀",
    twland: "臺灣地形與水文",
    twclim: "臺灣氣候、災害與水資源",
    twhuman: "臺灣人口、聚落與產業",
    cngeo: "中國地理",
    wphys: "世界地形、氣候與環境",
    wregion: "世界分區與區位",
    whuman: "世界人口、都市與產業",
    global: "全球貿易、運輸與環境議題",
  };
  const civics = {
    culture: "社會化、文化與多元",
    family: "家庭、親屬與性別",
    media: "媒體、團體與公共意見",
    rights: "權利、人權與社會規範",
    gov: "民主政治與政府",
    law: "法律責任與權利救濟",
    econ: "市場、誘因與經濟生活",
    intl: "國際社會與和平",
  };
  const unitKeys = Object.keys(SOCIAL_UNITS);
  assert.deepEqual(unitKeys.slice(0, 12), historyOrder);
  assert.deepEqual(CAP_SOCIAL_UNIT_ORDER.slice(0, 12), historyOrder);
  assert.deepEqual(
    socialCapRailUnits().filter((unit) => unit.domain === "歷史").map((unit) => unit.id),
    historyOrder,
  );
  assert.deepEqual(unitKeys.slice(12, 21), Object.keys(geography));
  assert.deepEqual(unitKeys.slice(21), Object.keys(civics));
  assert.deepEqual(CAP_SOCIAL_UNIT_ORDER.slice(12, 21), Object.keys(geography));
  assert.deepEqual(CAP_SOCIAL_UNIT_ORDER.slice(21), Object.keys(civics));
  for (const id of historyOrder) {
    assert.equal(SOCIAL_UNITS[id], historyNames[id], id);
    assert.equal(SOCIAL_DOMAIN[id], "歷史", id);
    assert.equal(socialCapRailUnits().find((unit) => unit.id === id)?.name, historyNames[id], id);
    assert.equal(socialExamFocus().rows.find((row) => row.id === id)?.name, historyNames[id], id);
    assert.equal(socialCapPool(id).length > 0, true, id);
    assert.equal(socialItemsByUnit(id).length > 0, true, id);
    assert.equal(CAP_SOCIAL_BANK.some((item) => item.unit === id), true, id);
  }
  for (const [id, name] of Object.entries(geography)) {
    assert.equal(SOCIAL_UNITS[id], name, id);
    assert.equal(SOCIAL_DOMAIN[id], "地理", id);
    assert.equal(socialCapPool(id).length > 0, true, id);
    assert.equal(socialItemsByUnit(id).length > 0, true, id);
  }
  for (const [id, name] of Object.entries(civics)) {
    assert.equal(SOCIAL_UNITS[id], name, id);
    assert.equal(SOCIAL_DOMAIN[id], "公民", id);
    assert.equal(socialCapPool(id).length > 0, true, id);
    assert.equal(socialItemsByUnit(id).length > 0, true, id);
  }
  assert.equal(unitKeys.length, 29);
  assert.equal(new Set(historyOrder).size, 12);
});

test("social subject load ignores stale requests and retries after failure", async () => {
  let calls = 0;
  const loader = createSocialBankLoader(async () => {
    calls += 1;
    if (calls === 1) throw new Error("blocked");
    return { ok: true, calls };
  });
  await assert.rejects(() => loader.load(), /blocked/);
  const loaded = await loader.load();
  assert.equal(loaded.ok, true);
  assert.equal(calls, 2);
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const select = app.slice(app.indexOf("async function selectCapSubject"), app.indexOf("function selectPaperSubject"));
  assert.equal(select.includes("await ensureSocialBank()"), true);
  assert.equal(select.includes("社會科題庫載入失敗，請再試一次"), true);
  assert.equal(select.includes("載入社會科題庫中…"), true);
  assert.equal(select.includes("capSubjectGate.isCurrent(reqId)"), true);
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.equal(html.includes('addOption(subject, "social"') || app.includes('addOption(subject, "social", "社會"'), true);
});

const OFFICIAL_ENGLISH_ANSWERS = {
  115: "BABCCDCACACADDAADBDCDDBDDCDCAABDCAABBCBBBBC",
};

const ENGLISH_PASSAGE_GROUPS = {
  115: {
    "20-21": [20, 21],
    "22-23": [22, 23],
    "24-26": [24, 25, 26],
    "27-28": [27, 28],
    "29-31": [29, 30, 31],
    "32-34": [32, 33, 34],
    "35-39": [35, 36, 37, 38, 39],
    "40-43": [40, 41, 42, 43],
  },
};

const ENGLISH_ACTIVE_115 = ["evword", "eprep", "eclause", "epron", "erel", "etense", "euse", "ecomic", "echart", "eread", "ecross", "ecloze"];
const ENGLISH_INACTIVE_115 = ["evphrase", "evoice", "ecomp", "everb", "econj", "eagree", "eorder", "edialog", "epoem"];

test("english cap bank matches official 115 reading items", () => {
  assert.equal(CAP_ENGLISH_BANK.length, 420);
  const official = ENGLISH_ITEMS[115];
  const rows = CAP_ENGLISH_BANK.filter((item) => item.year === 115).sort((left, right) => left.number - right.number);
  assert.equal(rows.length, 43);
  assert.equal(rows.map((item) => item.answer).join(""), OFFICIAL_ENGLISH_ANSWERS[115]);
  const referenced = new Set();
  rows.forEach((item, index) => {
    const [label, unit] = official[index];
    const key = `${item.year}-${item.number}`;
    assert.equal(item.year, 115, key);
    assert.equal(item.number, Number(label), key);
    assert.equal(item.unit, unit, key);
    assert.ok(ENGLISH_UNITS[item.unit], key);
    assert.equal(item.stem.trim().length > 0, true, key);
    assert.deepEqual(Object.keys(item.options).sort(), ["A", "B", "C", "D"]);
    for (const letter of ["A", "B", "C", "D"]) assert.equal(item.options[letter].trim().length > 0, true, `${key} ${letter}`);
    assert.match(item.answer, /^[ABCD]$/, key);
    assert.equal(item.steps.length > 0, true, key);
    const citation = formatCitation(item.year, item.number);
    assert.match(citation, /^\(\d{3}年，第[一二三四五六七八九十]+題\)$/, citation);
    for (const figure of item.figures) {
      assert.equal(figure.src.startsWith("assets/cap-english-figures/115/"), true, figure.src);
      assert.equal(existsSync(figure.src), true, figure.src);
      referenced.add(figure.src);
    }
  });
  const files = readdirSync("assets/cap-english-figures/115").filter((name) => name.endsWith(".png")).map((name) => join("assets/cap-english-figures/115", name));
  assert.equal(files.length, referenced.size);
  for (const file of files) assert.equal(referenced.has(file), true, file);
  for (const [group, numbers] of Object.entries(ENGLISH_PASSAGE_GROUPS[115])) {
    const passages = numbers.map((number) => rows[number - 1].passage);
    assert.equal(passages.every((text) => text.trim().length > 0), true, group);
    assert.equal(new Set(passages).size, 1, group);
    assert.equal(rows[numbers[0] - 1].group, group);
  }
  assert.equal(rows[39].passage.includes("40"), true);
  assert.equal(rows[40].passage.includes("41"), true);
  assert.equal(rows[41].passage.includes("42"), true);
  assert.equal(rows[42].passage.includes("43"), true);
  assert.deepEqual(englishCapYears(), [115, 114, 113, 112, 111, 110, 109, 108, 107, 106]);
  assert.equal(englishCapRailUnits().length, 21);
  for (const unit of ENGLISH_ACTIVE_115) {
    assert.equal(englishCapRailUnits().some((item) => item.id === unit), true, unit);
  }
  assert.equal(englishCapRailUnits().some((item) => item.id === "epoem"), true);
  assert.equal(englishCapPool("epoem").length, 6);
  const counts = Object.fromEntries(ENGLISH_ACTIVE_115.map((unit) => [unit, englishCapPool(unit, 115).length]));
  assert.deepEqual(counts, { evword: 9, eprep: 1, eclause: 2, epron: 3, erel: 1, etense: 3, euse: 4, ecomic: 2, echart: 1, eread: 12, ecross: 1, ecloze: 4 });
  assert.equal(sampleEnglishCapSet("eread", 7, 115).length, 10);
  assert.equal(sampleEnglishCapSet("eprep", 7, 115).length, 1);
  assert.equal(englishCapRailUnits()[0].blurb.includes("收錄閱讀測驗（不含聽力音檔，聽力題本可於「歷屆試題」檢視）"), true);
});

test("every 2026 english cap day uses a unit that has real items", () => {
  const rail = englishCapRailUnits();
  assert.equal(rail.length, 21);
  for (let month = 1; month <= 12; month += 1) {
    const last = new Date(2026, month, 0).getDate();
    for (let day = 1; day <= last; day += 1) {
      const iso = `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const unit = englishCapUnitForDate(iso);
      assert.equal(rail.some((item) => item.id === unit.id), true, iso);
      assert.equal(englishCapPool(unit.id).length > 0, true, `${iso} ${unit.id}`);
    }
  }
});

test("english drafts stay isolated from math, nature, and social", () => {
  const date = "2026-03-01";
  const mathAll = capDraftKey(date, "eread", 0, 0);
  const natureAll = natureCapDraftKey(date, "eread", 0, 0);
  const socialAll = socialCapDraftKey(date, "eread", 0, 0);
  const englishAll = englishCapDraftKey(date, "eread", 0, 0);
  const english115 = englishCapDraftKey(date, "eread", 0, 115);
  assert.equal(englishAll, "english|2026-03-01|eread|0|0");
  assert.equal(englishCapVariantKey(date, "eread", 115), "english|2026-03-01|eread|115");
  assert.equal(englishAll.startsWith("english|"), true);
  assert.notEqual(mathAll, englishAll);
  assert.notEqual(natureAll, englishAll);
  assert.notEqual(socialAll, englishAll);
  assert.notEqual(englishAll, english115);
});

test("english papers and focus expose practice links for units with included years", () => {
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const hasPractice = app.slice(app.indexOf("function paperUnitHasPractice"), app.indexOf("function paperPracticeHref"));
  const href = app.slice(app.indexOf("function paperPracticeHref"), app.indexOf("function topicName"));
  assert.equal(hasPractice.includes('state.paperSubject === "english"'), true);
  assert.equal(hasPractice.includes("englishCapIncludedYears()"), true);
  assert.equal(hasPractice.includes("(ENGLISH_ITEMS[year] || []).some(([, id]) => id === unit)"), true);
  assert.equal(app.includes("function englishCapIncludedYears()"), true);
  assert.equal(app.includes("return [106, 107, 108, 109, 110, 111, 112, 113, 114, 115];"), true);
  assert.equal(href.includes('state.paperSubject === "english"'), true);
  assert.equal(href.includes("./?track=cap&subject=english&unit=${unit}"), true);
  assert.equal(app.includes('addOption(subject, "english", "英文"'), true);
  assert.equal(html.includes('capSubject === "english"'), true);
  const includedYears = [106, 107, 108, 109, 110, 111, 112, 113, 114, 115];
  const active = new Set(includedYears.flatMap((year) => (ENGLISH_ITEMS[year] || []).map(([, unit]) => unit)));
  assert.equal(active.size, 21);
  for (const unit of Object.keys(ENGLISH_UNITS)) {
    assert.equal(active.has(unit), true, unit);
    assert.equal(englishCapRailUnits().some((item) => item.id === unit), true, unit);
    assert.equal(englishCapPool(unit).length > 0, true, unit);
    assert.equal(`./?track=cap&subject=english&unit=${unit}`.includes(`unit=${unit}`), true);
  }
  for (const unit of ENGLISH_INACTIVE_115) {
    assert.equal(active.has(unit), true, unit);
  }
});

test("english cap bank covers 106-115 reading items", () => {
  assert.equal(CAP_ENGLISH_BANK.length, 420);
  assert.deepEqual(englishCapYears(), [115, 114, 113, 112, 111, 110, 109, 108, 107, 106]);
  const official = {
    106: "BBCAADDADABAABDCBCDDCCADBACBADBDBCABCCBDC",
    107: "BDBCBCDDBDCABAACACADACBACBACDDBAADBCDCDCA",
    108: "BAADCDBBCBDACDDDBACAABBACDBDDCDCCDBACDCAA",
    109: "BACAACBCDADAADDCCADDBBBBDACBDDCDBCCBBABDA",
    110: "DCDACBDBBACCBABDBCACCADCBABCDDADBADACCABA",
    111: "AACCBABBADCBDCBCDCADCCDCACADBDADDBDBCBADCAA",
    112: "BDDBABACCDDCCCDCCBDCABDBBAACDBAADCBDDBBCBAA",
    113: "ACBBDDBDCDCAAACDCDACBDCCBADBBADAABABBCCABBD",
    114: "DDCBDAABDCADDAADBABBBACDCCADCDBDABCCCBCCABA",
    115: "BABCCDCACACADDAADBDCDDBDDCDCAABDCAABBCBBBBC",
  };
  for (const year of [106, 107, 108, 109, 110, 111, 112, 113, 114, 115]) {
    const rows = CAP_ENGLISH_BANK.filter((item) => item.year === year).sort((left, right) => left.number - right.number);
    const mapping = ENGLISH_ITEMS[year];
    assert.equal(rows.length, mapping.length, String(year));
    assert.equal(rows.map((item) => item.answer).join(""), official[year], String(year));
    rows.forEach((item, index) => {
      assert.equal(item.unit, mapping[index][1], `${year}-${item.number}`);
    });
  }
  const units = new Set(CAP_ENGLISH_BANK.map((item) => item.unit));
  assert.equal(units.size, 21);
  for (const unit of Object.keys(ENGLISH_UNITS)) {
    assert.equal(units.has(unit), true, unit);
    assert.equal(englishCapPool(unit).length > 0, true, unit);
  }
  assert.equal(englishCapPool("evphrase").length > 0, true);
  assert.equal(englishCapPool("epoem").length > 0, true);
  assert.equal(englishCapPool("edialog").length > 0, true);
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.equal(html.includes("css/app.css?v=20261227s"), true);
  assert.equal(html.includes("js/app.js?v=20261227s"), true);
  assert.equal(englishCapRailUnits()[0].blurb.includes("106–115 年英文科閱讀歷屆選擇題"), true);
});

test("english rich text skips katex dollar parsing while other subjects keep it", () => {
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const rich = app.slice(app.indexOf("function typesetRich"), app.indexOf("function onClick"));
  const plain = app.slice(app.indexOf("function rendersEnglishPlainText"), app.indexOf("function typeset("));
  assert.equal(plain.includes('state.track === "cap" && (state.capSubject === "english" || state.capSubject === "chinese")'), true);
  assert.equal(plain.includes("dataset.subject"), false);
  assert.equal(app.includes("markNav();\n  renderProblems();"), true);
  assert.equal(rich.includes("rendersEnglishPlainText()"), true);
  assert.equal(rich.includes("document.createTextNode(text)"), true);
  assert.equal(rich.includes("text.split(/(\\$[^$]+\\$)/g)"), true);
  const english = CAP_ENGLISH_BANK.find((item) => item.year === 108 && item.number === 18);
  assert.equal(english.passage.includes("$20 each person"), true);
  assert.equal(english.passage.includes("$18"), true);
  const menu = CAP_ENGLISH_BANK.find((item) => item.year === 112 && item.number === 24);
  assert.equal(menu.passage.includes("$70"), true);
  assert.equal(menu.options.B.includes("$230"), true);
  const card = CAP_ENGLISH_BANK.find((item) => item.year === 114 && item.number === 25);
  assert.equal(card.steps.some((step) => String(step.t || "").includes("$20")), true);
});

test("english subject load ignores stale requests and retries after failure", async () => {
  let calls = 0;
  const loader = createEnglishBankLoader(async () => {
    calls += 1;
    if (calls === 1) throw new Error("blocked");
    return { ok: true, calls };
  });
  await assert.rejects(() => loader.load(), /blocked/);
  const loaded = await loader.load();
  assert.equal(loaded.ok, true);
  assert.equal(calls, 2);
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const select = app.slice(app.indexOf("async function selectCapSubject"), app.indexOf("function selectPaperSubject"));
  assert.equal(select.includes("await ensureEnglishBank()"), true);
  assert.equal(select.includes("英文科題庫載入失敗，請再試一次"), true);
  assert.equal(select.includes("載入英文科題庫中…"), true);
  assert.equal(select.includes("capSubjectGate.isCurrent(reqId)"), true);
});

test("nature and math coord drafts stay isolated across subjects and years", () => {
  const date = "2026-03-01";
  const mathAll = capDraftKey(date, "coord", 0, 0);
  const math114 = capDraftKey(date, "coord", 0, 114);
  const natureAll = natureCapDraftKey(date, "coord", 0, 0);
  const nature114 = natureCapDraftKey(date, "coord", 0, 114);
  const nature115 = natureCapDraftKey(date, "coord", 0, 115);
  assert.equal(mathAll, "2026-03-01|coord|0|0");
  assert.equal(capVariantKey(date, "coord", 0), "2026-03-01|coord|0");
  assert.equal(mathAll.includes("math|"), false);
  assert.equal(capVariantKey(date, "coord", 114).includes("math|"), false);
  assert.equal(natureAll.includes("nature"), true);
  assert.notEqual(mathAll, natureAll);
  assert.notEqual(natureAll, nature114);
  assert.notEqual(nature114, nature115);
  assert.notEqual(math114, nature114);
  const store = { drafts: {}, open: {}, status: {} };
  store.drafts[mathAll] = ["A"];
  store.drafts[natureAll] = ["B", "C"];
  store.open[nature114] = [true];
  assert.deepEqual(store.drafts[mathAll], ["A"]);
  assert.deepEqual(store.drafts[natureAll], ["B", "C"]);
  assert.equal(store.drafts[nature114], undefined);
  assert.deepEqual(store.open[nature114], [true]);
  assert.equal(store.open[nature115], undefined);
});

test("nature stems and options stay answerable across all 520 items", () => {
  const simplified = /[横气体电压温图]/;
  const referenced = new Set();
  for (const item of CAP_NATURE_BANK) {
    const id = `${item.year}-${item.number}`;
    const fields = [item.stem, item.passage || "", item.options.A, item.options.B, item.options.C, item.options.D];
    for (const text of fields) {
      assert.equal(simplified.test(text), false, `${id} simplified ${text}`);
      assert.equal(text.includes("「」"), false, `${id} empty bracket`);
    }
    const normalized = ["A", "B", "C", "D"].map((letter) => item.options[letter].replace(/\s+/g, ""));
    assert.equal(new Set(normalized).size, 4, `${id} duplicate options`);
    for (const letter of ["A", "B", "C", "D"]) {
      const option = item.options[letter].trim();
      assert.equal(option.length > 0, true, `${id} ${letter} empty`);
      assert.equal(/[:：]$/.test(option), false, `${id} ${letter} trailing colon`);
      assert.equal(/[+\-=＋－＝]$/.test(option), false, `${id} ${letter} truncated`);
      assert.equal(option.startsWith("的"), false, `${id} ${letter} missing figure label`);
      assert.equal(/\(\s*\)|（\s*）/.test(option), false, `${id} ${letter} empty paren`);
      assert.equal(/抽拉成細絲|紀為代之下|km20\.1|\(\d+%\)/.test(option), false, `${id} ${letter} figure leak`);
      assert.equal(/[\u4e00-\u9fff]\s+[A-Z]$/.test(option), false, `${id} ${letter} figure label leak`);
    }
    const blob = fields.join(" ");
    assert.equal(blob.includes("++"), false, `${id} leftover plus`);
    assert.equal(/U甲U乙|U乙U丙|U丙U甲/.test(blob), false, `${id} missing minus`);
    assert.equal(/F 2F 5F 7|A 1A 2|S 1S 2|t 1t 2t 3/.test(blob), false, `${id} missing separator`);
    for (const figure of item.figures) referenced.add(figure.src);
    const cited = /[圖表]\([一二三四五六七八九十]+\)/.test(`${item.stem} ${item.passage || ""}`);
    if (cited) assert.equal(item.figures.length > 0, true, `${id} cited figure missing`);
    for (const letter of ["A", "B", "C", "D"]) {
      assert.equal(/亦稱|溶解於水中/.test(item.options[letter]), false, `${id} ${letter} glossary leak`);
    }
  }
  const root = "assets/cap-nature-figures";
  const files = [];
  for (const year of readdirSync(root)) {
    for (const name of readdirSync(join(root, year))) {
      if (name.endsWith(".png")) files.push(join(root, year, name));
    }
  }
  assert.equal(files.length, referenced.size);
  assert.equal(referenced.size, 444);
  for (const file of files) assert.equal(referenced.has(file), true, file);

  const byId = Object.fromEntries(CAP_NATURE_BANK.map((item) => [`${item.year}-${item.number}`, item]));
  assert.equal(byId["106-16"].options.B, "11:10～15:10");
  assert.equal(byId["106-16"].options.C.includes(":"), true);
  assert.equal(byId["106-20"].options.B, "0.5");
  assert.equal(byId["107-5"].stem.includes("抗氧化劑……"), true);
  assert.equal(byId["108-19"].options.B, "橫膈上升");
  assert.equal(byId["108-26"].options.D, "北");
  assert.equal(byId["113-32"].stem.includes("10^{-7}"), true);
  assert.equal(byId["114-9"].options.D.includes("F′右"), true);
  assert.equal(byId["115-32"].options.A.includes("4}{15}"), true);
  assert.equal(byId["115-32"].options.B.includes("4}{5}"), true);
  assert.equal(byId["106-19"].figures.length, 0);
  assert.equal(byId["106-45"].figures.length, 0);
  assert.equal(byId["108-6"].figures.length, 0);
  assert.equal(byId["110-34"].figures.length, 0);
  assert.equal(byId["115-3"].figures.length, 0);
  assert.equal(byId["109-2"].figures.length >= 2, true);
  assert.equal(byId["112-5"].figures.length > 0, true);
  assert.equal(byId["109-34"].stem.includes("夾角θ"), true);
  assert.equal(byId["111-12"].options.C.includes("夾角θ"), true);
  assert.equal(byId["111-37"].stem.includes("①早上 10 點"), true);
  assert.equal(byId["111-37"].stem.includes("②中午 12 點"), true);
  assert.equal(byId["111-37"].stem.includes("③下午 2 點"), true);

  const css = readFileSync(new URL("../css/app.css", import.meta.url), "utf8");
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.equal(css.includes("grid-template-columns: repeat(2, minmax(0, 1fr))"), true);
  assert.equal(app.includes("function compactPdfCard"), true);
  assert.equal(app.includes("pdf-compact"), true);
  assert.equal(app.includes("const floor = illustrated ? 360 : 52;"), true);
  assert.equal(css.includes('html[data-subject="english"] .pdf-questions .figure'), true);
  assert.equal(css.includes('html[data-subject="chinese"] .pdf-questions .figure'), true);
  assert.equal(css.includes("max-height: 560px"), true);
});

test("nature figures contain no blank leftover crops", async () => {
  const { execFileSync } = await import("node:child_process");
  const root = "assets/cap-nature-figures";
  const files = [];
  for (const year of readdirSync(root)) {
    for (const name of readdirSync(join(root, year))) {
      if (name.endsWith(".png")) files.push(join(root, year, name));
    }
  }
  assert.equal(files.length > 0, true);
  assert.equal(files.some((file) => file.endsWith("-band-2.png")), false);
  const report = execFileSync("python3", ["-c", `
from PIL import Image
import sys
blank = []
for path in sys.argv[1:]:
    im = Image.open(path).convert("RGB")
    if all(lo == 255 and hi == 255 for lo, hi in im.getextrema()):
        blank.append(path)
print("\\n".join(blank))
`, ...files], { encoding: "utf8" }).trim();
  assert.equal(report, "", report);
  for (const item of CAP_NATURE_BANK) {
    for (const figure of item.figures) {
      assert.equal(figure.src.endsWith("-band-2.png"), false, figure.src);
      assert.equal(existsSync(figure.src), true, figure.src);
    }
  }
});

test("nature subject load ignores stale requests and retries after failure", async () => {
  const gate = createRequestGate();
  const first = gate.next();
  const second = gate.next();
  assert.equal(gate.isCurrent(first), false);
  assert.equal(gate.isCurrent(second), true);

  let calls = 0;
  const loader = createNatureBankLoader(async () => {
    calls += 1;
    if (calls === 1) throw new Error("blocked");
    return { ok: true, calls };
  });
  await assert.rejects(() => loader.load(), /blocked/);
  const loaded = await loader.load();
  assert.equal(loaded.ok, true);
  assert.equal(calls, 2);
  const again = await loader.load();
  assert.equal(again.calls, 2);

  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const select = app.slice(app.indexOf("async function selectCapSubject"), app.indexOf("function selectYear"));
  const awaitAt = select.indexOf("await ensureNatureBank()");
  const saveAt = select.indexOf("saveStore()");
  const subjectAt = select.indexOf("state.capSubject = next");
  assert.equal(awaitAt > 0 && saveAt > awaitAt && subjectAt > awaitAt, true);
  assert.equal(select.includes("capSubjectGate.isCurrent(reqId)"), true);
  assert.equal(select.includes("自然科題庫載入失敗，請再試一次"), true);
  assert.equal(select.includes("載入自然科題庫中…"), true);
  const loaderSrc = readFileSync(new URL("../js/cap-nature-load.js", import.meta.url), "utf8");
  assert.equal(loaderSrc.includes("pending = null"), true);
});

test("nature explanations keep inline math paired for katex", () => {
  for (const item of CAP_NATURE_BANK) {
    const id = `${item.year}-${item.number}`;
    assertRichMath(item.stem, `${id} stem`);
    assertRichMath(item.passage || "", `${id} passage`);
    for (const letter of ["A", "B", "C", "D"]) assertRichMath(item.options[letter], `${id} ${letter}`);
    item.steps.forEach((step, index) => {
      if (step.t) assertRichMath(step.t, `${id} step ${index}`);
      if (step.m) {
        assert.equal(step.m.includes("$"), false, `${id} step ${index} display`);
        assert.equal((step.m.match(/\{/g) || []).length, (step.m.match(/\}/g) || []).length, `${id} step ${index}`);
      }
    });
  }
});

test("site brand is 會考練功房 across title, masthead, and mode titles", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const share = readFileSync(new URL("../js/q1-share-card.js", import.meta.url), "utf8");
  assert.equal(html.includes("<title>會考練功房</title>"), true);
  assert.equal(html.includes("css/app.css?v=20261227s"), true);
  assert.equal(html.includes("js/app.js?v=20261227s"), true);
  assert.equal(html.includes("js/q1-share-card.js?v=20261227s"), true);
  assert.equal(readme.startsWith("# 會考練功房"), true);
  assert.equal(app.includes('const SITE_BRAND = "會考練功房"'), true);
  assert.equal(app.includes("國中數學基本功與五科歷屆會考題庫"), true);
  assert.equal(app.includes("function setSiteTitle"), true);
  assert.equal(app.includes("setSiteTitle(\"刷題遊戲\")"), true);
  assert.equal(app.includes("setSiteTitle(\"今日 5 題快刷\")"), true);
  assert.equal(app.includes("setSiteTitle(\"72 小時錯題復仇戰\")"), true);
  assert.equal(share.includes('SHARE_CARD_TITLE = "會考練功房 · 練習戰績卡"'), true);
  assert.equal(share.includes("本機練習統計（僅供個人練習參考，非官方會考成績預測） · morrislin1114.github.io/school-math"), true);
  assert.equal(html.includes('id="site-footer"'), true);
});

test("primary navigation is five tabs with dropdown filters and no rail", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const css = readFileSync(new URL("../css/app.css", import.meta.url), "utf8");
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.equal(html.includes('id="rail"'), false);
  assert.equal(html.includes('id="filter-bar"'), true);
  assert.equal(html.includes("css/app.css?v=20261227s"), true);
  assert.equal(html.includes("js/app.js?v=20261227s"), true);
  const nav = html.slice(html.indexOf('<nav class="site-nav'), html.indexOf("</nav>"));
  assert.equal((nav.match(/<a /g) || []).length, 5);
  assert.equal(nav.includes(">基本功<"), true);
  assert.equal(nav.includes(">單元會考<"), true);
  assert.equal(nav.includes(">重點整理<"), true);
  assert.equal(nav.includes(">歷屆試題<"), true);
  assert.equal(nav.includes(">刷題遊戲<"), true);
  assert.equal(nav.indexOf(">歷屆試題<") < nav.indexOf(">刷題遊戲<"), true);
  assert.equal(html.includes('href="./?track=game"'), true);
  assert.equal(html.includes('track === "game"'), true);
  assert.equal(nav.includes("數學歷屆試題"), false);
  assert.equal(css.includes("max-width: 920px"), true);
  assert.equal(css.includes(".filter-bar"), true);
  assert.equal(app.includes("function renderFilterBar"), true);
  assert.equal(app.includes('params.get("track") === "focus"') || app.includes('track === "focus"'), true);
  assert.equal(app.includes("focusSubject"), true);
  assert.equal(app.includes("十年考試重點（總覽）"), true);
  assert.equal(app.includes("school-math-v1"), true);
  assert.equal(app.includes("school-math-cap-v2"), true);
  assert.equal(app.includes("school-math-cap-nature-v1"), true);
  assert.equal(app.includes("school-math-cap-social-v1"), true);
  assert.equal(app.includes("school-math-cap-english-v1"), true);
  assert.equal(html.includes('track === "focus"'), true);
  assert.equal(html.includes('subject=writing') || html.includes("writing"), true);
});

test("papers boot keeps a valid practice date so drill and cap tabs can open", () => {
  assert.equal(unitForDate(""), undefined);
  assert.equal(unitForDate("not-a-date"), undefined);
  assert.equal(capUnitForDate(""), undefined);
  assert.equal(capUnitForDate("not-a-date"), undefined);
  assert.equal(natureCapUnitForDate(""), undefined);
  assert.equal(natureCapUnitForDate("not-a-date"), undefined);
  assert.equal(englishCapUnitForDate(""), undefined);
  assert.equal(englishCapUnitForDate("not-a-date"), undefined);
  assert.equal(typeof unitForDate("2026-12-24").id, "string");
  assert.equal(typeof capUnitForDate("2026-12-24").id, "string");
  assert.equal(typeof natureCapUnitForDate("2026-12-24").id, "string");
  assert.equal(typeof englishCapUnitForDate("2026-12-24").id, "string");

  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.equal(html.includes("css/app.css?v=20261227s"), true);
  assert.equal(html.includes("js/app.js?v=20261227s"), true);

  const stateInit = app.slice(app.indexOf("const state = {"), app.indexOf("let natureApi"));
  assert.equal(stateInit.includes('date: ""'), false);
  assert.equal(stateInit.includes("date: todayIso()"), true);

  const boot = app.slice(app.indexOf("async function boot()"), app.indexOf("async function ensureNatureBank"));
  const dateAt = boot.indexOf('state.date = validDate(params.get("date")) || todayIso()');
  const papersAt = boot.indexOf("if (isPapers())");
  const earlyReturnAt = boot.indexOf("return;", papersAt);
  assert.equal(dateAt >= 0 && papersAt > dateAt && earlyReturnAt > papersAt, true);

  const dayUnit = app.slice(app.indexOf("function dayUnit("), app.indexOf("function isCap("));
  assert.equal(dayUnit.includes("const effectiveDate = validDate(date) || todayIso()"), true);
  assert.equal(dayUnit.includes("natureCapUnitForDate(effectiveDate)"), true);
  assert.equal(dayUnit.includes("socialCapUnitForDate(effectiveDate)"), true);
  assert.equal(dayUnit.includes("englishCapUnitForDate(effectiveDate)"), true);
  assert.equal(dayUnit.includes("capUnitForDate(effectiveDate)"), true);
  assert.equal(dayUnit.includes("unitForDate(effectiveDate, state.track)"), true);
  assert.equal(dayUnit.includes("unitForDate(date, state.track)"), false);

  const select = app.slice(app.indexOf("function selectTrack("), app.indexOf("async function selectCapSubject"));
  const ensureAt = select.indexOf("ensurePracticeDate()");
  const finishAt = select.indexOf("const finishCap");
  const dayAt = select.indexOf("dayUnit()");
  assert.equal(ensureAt >= 0 && finishAt > ensureAt && dayAt > ensureAt, true);
  assert.equal(select.includes("state.date = validDate(state.date) || todayIso()") || app.includes("function ensurePracticeDate()"), true);
  assert.equal(app.includes("state.date = validDate(state.date) || todayIso()"), true);

  const ensure = app.slice(app.indexOf("function ensurePracticeDate()"), app.indexOf("function dayUnit("));
  assert.equal(ensure.includes("state.date = validDate(state.date) || todayIso()"), true);
});

const OFFICIAL_CHINESE_ANSWERS = {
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
const CHINESE_PASSAGE_GROUPS = {
  115: {
    "24-25": [24, 25],
    "26-29": [26, 27, 28, 29],
    "30-32": [30, 31, 32],
    "33-34": [33, 34],
    "35-36": [35, 36],
    "37-38": [37, 38],
    "39-40": [39, 40],
    "41-42": [41, 42],
  },
};
const CHINESE_ACTIVE_115 = ["word", "modern", "chart", "classic", "punct", "glyph", "sound", "poetry", "craft", "classical", "idiom", "compare", "verse", "grammar"];

test("chinese cap bank matches official 115 items", () => {
  assert.equal(CAP_CHINESE_BANK.length, 450);
  const official = CHINESE_ITEMS[115];
  const rows = CAP_CHINESE_BANK.filter((item) => item.year === 115).sort((left, right) => left.number - right.number);
  assert.equal(rows.length, 42);
  assert.equal(rows.map((item) => item.answer).join(""), OFFICIAL_CHINESE_ANSWERS[115]);
  const referenced = new Set();
  rows.forEach((item, index) => {
    const [label, unit] = official[index];
    const key = `${item.year}-${item.number}`;
    assert.equal(item.year, 115, key);
    assert.equal(item.number, Number(label), key);
    assert.equal(item.unit, unit, key);
    assert.ok(CHINESE_UNITS[item.unit], key);
    assert.equal(item.stem.trim().length > 0, true, key);
    assert.deepEqual(Object.keys(item.options).sort(), ["A", "B", "C", "D"]);
    for (const letter of ["A", "B", "C", "D"]) assert.equal(item.options[letter].trim().length > 0, true, `${key} ${letter}`);
    assert.match(item.answer, /^[ABCD]$/, key);
    assert.equal(item.steps.length > 0, true, key);
    const citation = formatCitation(item.year, item.number);
    assert.match(citation, /^\(\d{3}年，第[一二三四五六七八九十]+題\)$/, citation);
    for (const figure of item.figures) {
      assert.equal(figure.src.startsWith("assets/cap-chinese-figures/115/"), true, figure.src);
      assert.equal(existsSync(figure.src), true, figure.src);
      referenced.add(figure.src);
    }
  });
  const files = readdirSync("assets/cap-chinese-figures/115").filter((name) => name.endsWith(".png")).map((name) => join("assets/cap-chinese-figures/115", name));
  assert.equal(files.length, referenced.size);
  for (const file of files) assert.equal(referenced.has(file), true, file);
  for (const [group, numbers] of Object.entries(CHINESE_PASSAGE_GROUPS[115])) {
    const passages = numbers.map((number) => rows[number - 1].passage);
    assert.equal(passages.every((text) => text.trim().length > 0), true, group);
    assert.equal(new Set(passages).size, 1, group);
    assert.equal(rows[numbers[0] - 1].group, group);
  }
  assert.equal(rows[4].stem.includes("□"), true);
  assert.equal(rows[6].options.A.includes("ㄘㄤ"), true);
  assert.equal(rows[6].options.C.includes("ㄒㄧㄝˊ"), true);
  assert.equal(rows[13].options.B.includes("前者"), true);
  assert.equal(rows[26].options.B, "②");
  assert.equal(rows[35].stem.includes("✓"), true);
  assert.equal(rows[35].stem.includes("✗"), true);
  assert.deepEqual(chineseCapYears(), [115, 114, 113, 112, 111, 110, 109, 108, 107, 106]);
  assert.equal(chineseCapRailUnits().length, 15);
  for (const unit of CHINESE_ACTIVE_115) {
    assert.equal(chineseCapRailUnits().some((item) => item.id === unit), true, unit);
  }
  assert.equal(chineseCapRailUnits().some((item) => item.id === "rhetoric"), true);
  const counts = Object.fromEntries(CHINESE_ACTIVE_115.map((unit) => [unit, chineseCapPool(unit, 115).length]));
  assert.deepEqual(counts, { word: 1, modern: 14, chart: 3, classic: 3, punct: 1, glyph: 1, sound: 1, poetry: 1, craft: 2, classical: 9, idiom: 1, compare: 2, verse: 2, grammar: 1 });
  assert.equal(sampleChineseCapSet("classical", 7, 115).length, 9);
  assert.equal(sampleChineseCapSet("word", 7, 115).length, 1);
});

test("every 2026 chinese cap day uses a unit that has real items", () => {
  const rail = chineseCapRailUnits();
  assert.equal(rail.length, 15);
  for (let month = 1; month <= 12; month += 1) {
    const last = new Date(2026, month, 0).getDate();
    for (let day = 1; day <= last; day += 1) {
      const iso = `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const unit = chineseCapUnitForDate(iso);
      assert.equal(rail.some((item) => item.id === unit.id), true, iso);
      assert.equal(chineseCapPool(unit.id).length > 0, true, `${iso} ${unit.id}`);
    }
  }
});

test("chinese drafts stay isolated from math, nature, social, and english", () => {
  const date = "2026-03-01";
  const mathAll = capDraftKey(date, "classical", 0, 0);
  const natureAll = natureCapDraftKey(date, "classical", 0, 0);
  const socialAll = socialCapDraftKey(date, "classical", 0, 0);
  const englishAll = englishCapDraftKey(date, "classical", 0, 0);
  const chineseAll = chineseCapDraftKey(date, "classical", 0, 0);
  const chinese115 = chineseCapDraftKey(date, "classical", 0, 115);
  assert.equal(chineseAll, "chinese|2026-03-01|classical|0|0");
  assert.equal(chineseCapVariantKey(date, "classical", 115), "chinese|2026-03-01|classical|115");
  assert.equal(chineseAll.startsWith("chinese|"), true);
  assert.notEqual(mathAll, chineseAll);
  assert.notEqual(natureAll, chineseAll);
  assert.notEqual(socialAll, chineseAll);
  assert.notEqual(englishAll, chineseAll);
  assert.notEqual(chineseAll, chinese115);
});

test("chinese papers and focus expose practice links for units with included years", () => {
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const hasPractice = app.slice(app.indexOf("function paperUnitHasPractice"), app.indexOf("function paperPracticeHref"));
  const href = app.slice(app.indexOf("function paperPracticeHref"), app.indexOf("function topicName"));
  assert.equal(hasPractice.includes('state.paperSubject === "chinese"'), true);
  assert.equal(hasPractice.includes("chineseCapIncludedYears()"), true);
  assert.equal(hasPractice.includes("(CHINESE_ITEMS[year] || []).some(([, id]) => id === unit)"), true);
  assert.equal(app.includes("function chineseCapIncludedYears()"), true);
  assert.equal(app.includes("return [106, 107, 108, 109, 110, 111, 112, 113, 114, 115];"), true);
  assert.equal(href.includes('state.paperSubject === "chinese"'), true);
  assert.equal(href.includes("./?track=cap&subject=chinese&unit=${unit}"), true);
  assert.equal(app.includes('addOption(subject, "chinese", "國文"'), true);
  assert.equal(html.includes('capSubject === "chinese"'), true);
  assert.equal(html.includes("css/app.css?v=20261227s"), true);
  assert.equal(html.includes("js/app.js?v=20261227s"), true);
  const includedYears = [106, 107, 108, 109, 110, 111, 112, 113, 114, 115];
  const active = new Set(includedYears.flatMap((year) => (CHINESE_ITEMS[year] || []).map(([, unit]) => unit)));
  assert.equal(active.size, 15);
  assert.equal(active.has("rhetoric"), true);
  assert.equal(chineseCapPool("rhetoric").length, 2);
  for (const unit of [...CHINESE_ACTIVE_115, "rhetoric"]) {
    assert.equal(active.has(unit), true, unit);
    assert.equal(chineseCapRailUnits().some((item) => item.id === unit), true, unit);
    assert.equal(chineseCapPool(unit).length > 0, true, unit);
  }
});

test("chinese cap bank covers official 106-115 items", () => {
  assert.equal(CAP_CHINESE_BANK.length, 450);
  assert.deepEqual(chineseCapYears(), [115, 114, 113, 112, 111, 110, 109, 108, 107, 106]);
  const counts = { 106: 48, 107: 48, 108: 48, 109: 48, 110: 48, 111: 42, 112: 42, 113: 42, 114: 42, 115: 42 };
  for (const year of [106, 107, 108, 109, 110, 111, 112, 113, 114, 115]) {
    const official = CHINESE_ITEMS[year];
    const rows = CAP_CHINESE_BANK.filter((item) => item.year === year).sort((left, right) => left.number - right.number);
    assert.equal(rows.length, counts[year], String(year));
    assert.equal(rows.map((item) => item.answer).join(""), OFFICIAL_CHINESE_ANSWERS[year], String(year));
    rows.forEach((item, index) => {
      const [label, unit] = official[index];
      const key = `${item.year}-${item.number}`;
      assert.equal(item.number, Number(label), key);
      assert.equal(item.unit, unit, key);
      assert.equal(item.steps.length > 0, true, key);
    });
  }
  assert.equal(chineseCapPool("rhetoric").map((item) => `${item.year}-${item.number}`).sort().join(","), "106-16,109-44");
  assert.equal(chineseCapRailUnits()[0].blurb.includes("106–115 年國文科會考歷屆選擇題"), true);
});

test("chinese rich text skips katex dollar parsing while other subjects keep it", () => {
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const rich = app.slice(app.indexOf("function typesetRich"), app.indexOf("function onClick"));
  const plain = app.slice(app.indexOf("function rendersEnglishPlainText"), app.indexOf("function typeset("));
  assert.equal(plain.includes('state.track === "cap" && (state.capSubject === "english" || state.capSubject === "chinese")'), true);
  assert.equal(plain.includes("dataset.subject"), false);
  assert.equal(app.includes("markNav();\n  renderProblems();"), true);
  assert.equal(rich.includes("rendersEnglishPlainText()"), true);
  assert.equal(app.includes("school-math-cap-chinese-v1"), true);
});

test("chinese subject load ignores stale requests and retries after failure", async () => {
  let calls = 0;
  const loader = createChineseBankLoader(async () => {
    calls += 1;
    if (calls === 1) throw new Error("blocked");
    return { ok: true, calls };
  });
  await assert.rejects(() => loader.load(), /blocked/);
  const loaded = await loader.load();
  assert.equal(loaded.ok, true);
  assert.equal(calls, 2);
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const select = app.slice(app.indexOf("async function selectCapSubject"), app.indexOf("function selectPaperSubject"));
  assert.equal(select.includes("await ensureChineseBank()"), true);
  assert.equal(select.includes("國文科題庫載入失敗，請再試一次"), true);
  assert.equal(select.includes("載入國文科題庫中…"), true);
  assert.equal(select.includes("capSubjectGate.isCurrent(reqId)"), true);
});

test("copyright notice, takedown channel, and dual pdf footers are present", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const items110 = readFileSync(new URL("../js/cap-chinese-items/110.js", import.meta.url), "utf8");
  const notice = "試題中引用之第三方文章、詩詞、圖表、漫畫、插畫及攝影照片，其著作權均仍歸原著作財產權人所有；本站僅依完整歷屆試題脈絡供非營利個人學習練習參考。";
  assert.equal(CAP_THIRD_PARTY_NOTE, notice);
  assert.equal(CAP_TAKEDOWN_URL, "https://github.com/morrislin1114/school-math/issues/new");
  assert.equal(CAP_TAKEDOWN_NOTE.includes("接獲權利人通知後將立即移除相關引文或附圖"), true);
  assert.equal(CAP_RIGHTS_SCOPE_NOTE.includes("本站程式碼與原創詳解"), true);
  assert.equal(CAP_RIGHTS_SCOPE_NOTE.includes("歷屆試題及第三方引文／附圖"), true);
  assert.equal(html.includes(notice), true);
  assert.equal(html.includes("https://github.com/morrislin1114/school-math/issues/new"), true);
  assert.equal(html.includes("接獲權利人通知後將立即移除相關引文或附圖"), true);
  assert.equal(html.includes("id=\"site-footer\""), true);
  assert.equal(readme.includes(notice), true);
  assert.equal(readme.includes("https://github.com/morrislin1114/school-math/issues/new"), true);
  assert.equal(readme.includes("本站程式碼與原創詳解"), true);
  assert.equal(readme.includes("歷屆試題及第三方引文／附圖"), true);
  assert.equal(readme.includes("開源 LICENSE"), true);
  assert.equal(readme.includes("countapi.mileshilliard.com"), true);
  assert.equal(readme.includes("cdn.jsdelivr.net"), true);
  assert.equal(readme.includes("localStorage"), true);
  assert.equal(app.includes("function pdfSourceNote()"), true);
  const questionPages = app.slice(app.indexOf("async function buildQuestionPages"), app.indexOf("async function buildAnswerPages"));
  const answerPages = app.slice(app.indexOf("async function buildAnswerPages"), app.indexOf("function pdfFileName"));
  assert.equal(questionPages.includes("pdfSourceNote()"), true);
  assert.equal(answerPages.includes("pdfSourceNote()"), true);
  assert.equal(answerPages.includes("if (last && source) page.append(source);"), true);
  const q38 = items110.slice(items110.indexOf("year: 110, number: 38"), items110.indexOf("year: 110, number: 39"));
  assert.equal(q38.includes("每天因營養不良而死亡的人數"), true);
  assert.equal(q38.includes("（A）5000戶／35%／25人"), false);
  assert.equal(html.includes("css/app.css?v=20261227s"), true);
  assert.equal(html.includes("js/app.js?v=20261227s"), true);
});

function q1Banks() {
  return {
    math: CAP_BANK,
    nature: CAP_NATURE_BANK,
    social: CAP_SOCIAL_BANK,
    english: CAP_ENGLISH_BANK,
    chinese: CAP_CHINESE_BANK,
  };
}

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key, value) {
      data[key] = String(value);
    },
    removeItem(key) {
      delete data[key];
    },
    snapshot() {
      return { ...data };
    },
  };
}

test("q1 daily 5 selection is deterministic and covers mixed or single subjects", () => {
  const banks = q1Banks();
  assert.equal(CAP_BANK.length + CAP_NATURE_BANK.length + CAP_SOCIAL_BANK.length + CAP_ENGLISH_BANK.length + CAP_CHINESE_BANK.length, 2230);
  const mixedA = pickDaily5({ date: "2026-12-27", mode: "mixed", variant: 0, banks });
  const mixedB = pickDaily5({ date: "2026-12-27", mode: "mixed", variant: 0, banks });
  const mixedC = pickDaily5({ date: "2026-12-27", mode: "mixed", variant: 1, banks });
  assert.equal(mixedA.length, 5);
  assert.deepEqual(mixedA.map((item) => item.key), mixedB.map((item) => item.key));
  assert.deepEqual(mixedA.map((item) => item.subject), ["chinese", "english", "math", "nature", "social"]);
  assert.equal(new Set(mixedA.map((item) => item.subject)).size, 5);
  assert.notDeepEqual(mixedA.map((item) => item.key), mixedC.map((item) => item.key));
  for (const item of mixedA) {
    assert.match(item.key, /^(chinese|english|math|nature|social):\d{3}-\d{1,2}$/);
    assert.equal(item.item.year >= 106 && item.item.year <= 115, true);
  }
  for (const subject of ["chinese", "english", "math", "nature", "social"]) {
    const single = pickDaily5({ date: "2026-12-27", mode: "single", variant: 0, subject, banks });
    assert.equal(single.length, 5);
    assert.equal(single.every((item) => item.subject === subject), true);
    assert.equal(new Set(single.map((item) => item.key)).size, 5);
    const again = pickDaily5({ date: "2026-12-27", mode: "single", variant: 0, subject, banks });
    assert.deepEqual(single.map((item) => item.key), again.map((item) => item.key));
  }
});

test("q1 first-day check-in starts a streak and same-day repeats stay idempotent", () => {
  const first = completeCheckIn(emptyQ1Store(), "2026-12-27", { correctCount: 4 });
  assert.equal(first.alreadyDone, false);
  assert.equal(first.store.streak, 1);
  assert.equal(first.store.bestStreak, 1);
  assert.equal(first.store.shields, 0);
  assert.equal(first.store.lastCheckIn, "2026-12-27");
  assert.equal(first.store.daily["2026-12-27"].completed, true);
  const again = completeCheckIn(first.store, "2026-12-27", { correctCount: 5 });
  assert.equal(again.alreadyDone, true);
  assert.equal(again.store.streak, 1);
  assert.equal(again.store.shields, 0);
  assert.equal(again.awarded, 0);
});

test("q1 seven-day streak grants a shield and caps at 3", () => {
  let store = emptyQ1Store();
  for (let day = 0; day < 7; day += 1) {
    store = completeCheckIn(store, addIsoDays("2026-12-01", day)).store;
  }
  assert.equal(store.streak, 7);
  assert.equal(store.shields, 1);
  for (let day = 7; day < 14; day += 1) {
    store = completeCheckIn(store, addIsoDays("2026-12-01", day)).store;
  }
  assert.equal(store.streak, 14);
  assert.equal(store.shields, 2);
  for (let day = 14; day < 21; day += 1) {
    store = completeCheckIn(store, addIsoDays("2026-12-01", day)).store;
  }
  assert.equal(store.streak, 21);
  assert.equal(store.shields, 3);
  for (let day = 21; day < 28; day += 1) {
    store = completeCheckIn(store, addIsoDays("2026-12-01", day)).store;
  }
  assert.equal(store.streak, 28);
  assert.equal(store.shields, 3);
  const repeat = completeCheckIn(store, "2026-12-28");
  assert.equal(repeat.alreadyDone, true);
  assert.equal(repeat.store.shields, 3);
  assert.equal(repeat.awarded, 0);
});

test("q1 one-day gap consumes a shield and preserves the streak", () => {
  let store = emptyQ1Store();
  for (let day = 0; day < 7; day += 1) {
    store = completeCheckIn(store, addIsoDays("2026-12-01", day)).store;
  }
  assert.equal(store.shields, 1);
  const visit = applyVisit(store, "2026-12-09");
  assert.equal(visit.consumed, 1);
  assert.equal(visit.store.shields, 0);
  assert.equal(visit.store.streak, 7);
  assert.deepEqual(visit.store.frozenDates, ["2026-12-08"]);
  assert.equal(visit.notices.includes("已自動使用 1 張段考連勝盾保住連勝！"), true);
  const again = applyVisit(visit.store, "2026-12-09");
  assert.equal(again.consumed, 0);
  assert.equal(again.store.shields, 0);
  const checked = completeCheckIn(again.store, "2026-12-09");
  assert.equal(checked.store.streak, 8);
  assert.equal(checked.store.shields, 0);
  assert.equal(checked.consumed, 0);
});

test("q1 excess missed days reset the streak and restart at 1", () => {
  let store = emptyQ1Store();
  for (let day = 0; day < 7; day += 1) {
    store = completeCheckIn(store, addIsoDays("2026-12-01", day)).store;
  }
  const visit = applyVisit(store, "2026-12-10");
  assert.equal(visit.reset, true);
  assert.equal(visit.consumed, 0);
  assert.equal(visit.store.streak, 0);
  assert.equal(visit.store.shields, 1);
  const checked = completeCheckIn(visit.store, "2026-12-10");
  assert.equal(checked.store.streak, 1);
  assert.equal(checked.store.bestStreak, 7);
});

test("q1 storage schema stays versioned, isolated, and free of PII", () => {
  const storage = memoryStorage({
    "school-math-v1": "{\"keep\":true}",
    [Q1_STORAGE_KEY]: JSON.stringify({
      version: 1,
      streak: 2,
      bestStreak: 2,
      shields: 1,
      frozenDates: ["2026-12-08"],
      lastCheckIn: "2026-12-09",
      checkIns: ["2026-12-07", "2026-12-09"],
      daily: {
        "2026-12-09": {
          keys: ["math:115-12", "chinese:110-6"],
          answers: ["A", "B", "", "", ""],
          checked: [true, true, false, false, false],
          mode: "mixed",
          subject: "math",
          variant: 0,
          completed: false,
          correctCount: 1,
        },
      },
      nickname: "不該留下",
      email: "student@example.com",
    }),
  });
  const loaded = loadQ1Store(storage);
  assert.equal(Q1_STORAGE_KEY, "school-math-q1-v1");
  assert.equal(storeHasPii(loaded), false);
  assert.equal("nickname" in loaded, false);
  assert.equal("email" in loaded, false);
  saveQ1Store(storage, loaded);
  const saved = JSON.parse(storage.getItem(Q1_STORAGE_KEY));
  assert.equal(storeHasPii(saved), false);
  assert.equal(storage.getItem("school-math-v1"), "{\"keep\":true}");
  const selftestStorage = memoryStorage({ [Q1_STORAGE_KEY]: "{\"streak\":9,\"nickname\":\"secret\"}" });
  const isolated = loadQ1Store(selftestStorage, { selftest: true });
  assert.equal(isolated.streak, 0);
  assert.equal(saveQ1Store(selftestStorage, { ...emptyQ1Store(), streak: 4 }, { selftest: true }), false);
  assert.equal(selftestStorage.getItem(Q1_STORAGE_KEY), "{\"streak\":9,\"nickname\":\"secret\"}");
  const dirty = sanitizeQ1Store({ streak: 1, school: "某國中", daily: { "2026-12-27": { keys: ["math:115-1"], name: "王小明" } } });
  assert.equal(storeHasPii(dirty), false);
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const q1 = readFileSync(new URL("../js/q1-progress.js", import.meta.url), "utf8");
  assert.equal(app.includes("school-math-q1-v1") || q1.includes("school-math-q1-v1"), true);
  assert.equal(app.includes("selftest: SELFTEST"), true);
  assert.equal(app.includes("subjectUsesKatex"), true);
  assert.equal(html.includes("id=\"q1-daily\""), true);
  assert.equal(html.includes("css/app.css?v=20261227s"), true);
  assert.equal(html.includes("js/app.js?v=20261227s"), true);
  assert.equal(app.includes("innerHTML"), true);
  const q1Ui = app.slice(app.indexOf("function renderQ1Card"), app.indexOf("function assert("));
  assert.equal(q1Ui.includes("innerHTML"), false);
  assert.equal(q1Ui.includes("textContent"), true);
});

test("q1 unchecked drafts do not complete check-in and a zero score stays zero", () => {
  const drafted = saveDailyProgress(emptyQ1Store(), "2026-12-27", {
    keys: ["chinese:107-1", "english:106-14", "math:110-24", "nature:108-19", "social:107-56"],
    answers: ["A", "A", "A", "A", "A"],
    checked: [false, false, false, false, false],
    completed: false,
    correctCount: 0,
  });
  assert.equal(drafted.streak, 0);
  assert.equal(drafted.daily["2026-12-27"].completed, false);
  assert.deepEqual(drafted.daily["2026-12-27"].checked, [false, false, false, false, false]);
  const first = completeCheckIn(emptyQ1Store(), "2026-12-27", { correctCount: 4 });
  const second = completeCheckIn(first.store, "2026-12-27", { correctCount: 0 });
  assert.equal(second.alreadyDone, true);
  assert.equal(second.store.daily["2026-12-27"].correctCount, 0);
  assert.equal(second.store.streak, 1);
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.equal(app.includes("if (isDailyBatchGraded(daily))"), true);
  assert.equal(app.includes("function batchCheckGameSet"), true);
  assert.equal(app.includes("if (q1Restoring) return;"), true);
});

test("q1 storage failures degrade safely and multi-tab merge keeps check-ins", () => {
  const throwing = {
    getItem() { throw new Error("denied"); },
    setItem() {
      const error = new Error("quota");
      error.name = "QuotaExceededError";
      throw error;
    },
    removeItem() { throw new Error("denied"); },
  };
  assert.equal(loadQ1Store(throwing).streak, 0);
  assert.equal(saveQ1Store(throwing, { ...emptyQ1Store(), streak: 3 }), false);
  const storage = memoryStorage();
  const tabA = completeCheckIn(emptyQ1Store(), "2026-12-27", { correctCount: 3 }).store;
  saveQ1Store(storage, tabA);
  const tabB = mutateStoredQ1(storage, (fresh) => saveDailyProgress(fresh, "2026-12-27", {
    answers: ["B", "B", "B", "B", "B"],
    checked: [false, false, false, false, false],
  }));
  assert.equal(tabB.store.streak, 1);
  assert.equal(tabB.store.lastCheckIn, "2026-12-27");
  assert.deepEqual(tabB.store.checkIns, ["2026-12-27"]);
  assert.equal(tabB.store.daily["2026-12-27"].completed, true);
  assert.equal(storeHasPii(tabB.store), false);
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const css = readFileSync(new URL("../css/app.css", import.meta.url), "utf8");
  assert.equal(app.includes("function browserStorage()"), true);
  assert.equal(app.includes("function mutateQ1Store"), true);
  assert.equal(app.includes("mergeQ1Stores"), false);
  assert.equal(app.includes("addEventListener(\"storage\", onQ1Storage)"), true);
  assert.equal(app.includes("q1Gate.isCurrent(reqId)"), true);
  assert.equal(app.includes("invalidateQ1Load()"), true);
  assert.equal(app.includes("try {\n    const storage = browserStorage();"), true);
  assert.equal(css.includes(".filter-bar[hidden] { display: none; }"), true);
});

test("q1 boot visit persists shield deduction and excess-gap streak reset", () => {
  const shieldStorage = memoryStorage();
  let shielded = emptyQ1Store();
  for (let day = 0; day < 7; day += 1) {
    shielded = recordQ1CheckIn(shielded, addIsoDays("2026-12-01", day)).store;
  }
  saveQ1Store(shieldStorage, shielded);
  const visit = mutateStoredQ1(shieldStorage, (fresh) => syncQ1StreakState(fresh, "2026-12-09").store);
  assert.equal(visit.store.shields, 0);
  assert.equal(visit.store.streak, 7);
  assert.deepEqual(visit.store.frozenDates, ["2026-12-08"]);
  const persistedShield = loadQ1Store(shieldStorage);
  assert.equal(persistedShield.shields, 0);
  assert.equal(persistedShield.streak, 7);
  assert.deepEqual(persistedShield.frozenDates, ["2026-12-08"]);

  const resetStorage = memoryStorage();
  saveQ1Store(resetStorage, shielded);
  const reset = mutateStoredQ1(resetStorage, (fresh) => syncQ1StreakState(fresh, "2026-12-10").store);
  assert.equal(reset.store.streak, 0);
  assert.equal(reset.store.shields, 1);
  const persistedReset = loadQ1Store(resetStorage);
  assert.equal(persistedReset.streak, 0);
  assert.equal(persistedReset.shields, 1);
});

test("q1 reselecting after check persists unchecked state across reload", () => {
  const storage = memoryStorage();
  const checked = saveDailyProgress(emptyQ1Store(), "2026-12-27", {
    keys: ["math:115-1", "math:115-2", "math:115-3", "math:115-4", "math:115-5"],
    answers: ["A", "B", "C", "D", "A"],
    checked: [true, false, false, false, false],
    completed: false,
    correctCount: 0,
  });
  saveQ1Store(storage, checked);
  const reselected = mutateStoredQ1(storage, (fresh) => saveDailyProgress(fresh, "2026-12-27", {
    answers: ["B", "B", "C", "D", "A"],
    checked: [false, false, false, false, false],
  }));
  assert.equal(reselected.store.daily["2026-12-27"].checked[0], false);
  const reloaded = loadQ1Store(storage);
  assert.equal(reloaded.daily["2026-12-27"].answers[0], "B");
  assert.equal(reloaded.daily["2026-12-27"].checked[0], false);
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.equal(app.includes("return \"stale\""), true);
  assert.equal(app.includes("if (result === \"fail\")"), true);
});

test("q1 quota failures keep in-memory check-in until a later write succeeds", () => {
  let failWrites = true;
  const data = {};
  const storage = {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key, value) {
      if (failWrites) {
        const error = new Error("quota");
        error.name = "QuotaExceededError";
        throw error;
      }
      data[key] = String(value);
    },
  };
  const first = mutateStoredQ1(storage, (fresh) => completeCheckIn(fresh, "2026-12-27", { correctCount: 4 }).store);
  assert.equal(first.wrote, false);
  assert.equal(first.store.streak, 1);
  assert.equal(first.store.daily["2026-12-27"].completed, true);
  const second = mutateStoredQ1(storage, (fresh) => saveDailyProgress(fresh, "2026-12-27", {
    answers: ["A", "B", "C", "D", "A"],
  }), { fallback: first.store, dirty: true });
  assert.equal(second.store.streak, 1);
  assert.deepEqual(second.store.checkIns, ["2026-12-27"]);
  assert.equal(second.store.daily["2026-12-27"].completed, true);
  assert.equal(loadQ1Store(storage).streak, 0);
  failWrites = false;
  const flushed = mutateStoredQ1(storage, (fresh) => fresh, { fallback: second.store, dirty: true });
  assert.equal(flushed.wrote, true);
  assert.equal(loadQ1Store(storage).streak, 1);
  assert.equal(loadQ1Store(storage).daily["2026-12-27"].completed, true);
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const q1 = readFileSync(new URL("../js/q1-progress.js", import.meta.url), "utf8");
  const storageHandler = app.slice(app.indexOf("function onQ1Storage"), app.indexOf("function invalidateQ1Load"));
  assert.equal(storageHandler.includes("paintQ1Progress"), false);
  assert.equal(storageHandler.includes("paintQ1Display"), true);
  assert.equal(storageHandler.includes("q1StoreDirty"), true);
  assert.equal(app.includes("q1StoreDirty = true"), true);
  assert.equal(q1.includes("mergeQ1Stores"), false);
  assert.equal(q1.includes("function mergeDaily"), false);
});

test("q1 iso dates reject non-strings and clock rollback cannot regrant shields", () => {
  assert.equal(isIsoDate(20261227), false);
  assert.equal(isIsoDate(null), false);
  assert.equal(isIsoDate("2026-12-27"), true);
  let store = emptyQ1Store();
  for (let day = 0; day < 7; day += 1) {
    store = recordQ1CheckIn(store, addIsoDays("2026-12-01", day)).store;
  }
  assert.equal(store.streak, 7);
  assert.equal(store.shields, 1);
  const rolled = recordQ1CheckIn(store, "2026-12-06", { correctCount: 5 });
  assert.equal(rolled.ignored, true);
  assert.equal(rolled.store.streak, 7);
  assert.equal(rolled.store.shields, 1);
  assert.equal(rolled.store.lastCheckIn, "2026-12-07");
  assert.equal(rolled.awarded, 0);
});

test("q1-2 wrong answers cool down for 72h and revenge clears mastered items", () => {
  const t0 = 1_700_000_000_000;
  const wrong = recordPracticeResult(emptyQ1Store(), {
    subject: "math",
    year: 115,
    number: 12,
    unit: "circle",
    correct: false,
    now: t0,
  });
  const key = "math:115-12";
  assert.equal(wrong.recorded, true);
  assert.equal(wrong.store.subjectStats.math.attempted, 1);
  assert.equal(wrong.store.subjectStats.math.correct, 0);
  assert.equal(wrong.store.wrongBank[key].wrongCount, 1);
  assert.equal(wrong.store.wrongBank[key].revengeDueAt, t0 + Q1_REVENGE_DELAY_MS);
  assert.equal(wrong.store.wrongBank[key].masteredAt, null);
  assert.equal(isRevengeCooling(wrong.store.wrongBank[key], t0 + Q1_REVENGE_DELAY_MS - 1), true);
  assert.equal(isRevengeDue(wrong.store.wrongBank[key], t0 + Q1_REVENGE_DELAY_MS - 1), false);
  assert.equal(revengeCounts(wrong.store, t0 + 1000).cooling, 1);
  assert.equal(revengeCounts(wrong.store, t0 + 1000).due, 0);
  const earlyCorrect = recordPracticeResult(wrong.store, {
    subject: "math",
    year: 115,
    number: 12,
    unit: "circle",
    correct: true,
    now: t0 + 1000,
  });
  assert.equal(earlyCorrect.mastered, false);
  assert.equal(earlyCorrect.store.wrongBank[key].masteredAt, null);
  assert.equal(earlyCorrect.store.revengeCleared, 0);
  const dueNow = t0 + Q1_REVENGE_DELAY_MS;
  assert.equal(isRevengeDue(wrong.store.wrongBank[key], dueNow), true);
  assert.equal(revengeCounts(wrong.store, dueNow).due, 1);
  assert.deepEqual(pickRevengeItems(wrong.store, dueNow).map((item) => item.key), [key]);
  const revenge = recordPracticeResult(wrong.store, {
    subject: "math",
    year: 115,
    number: 12,
    unit: "circle",
    correct: true,
    revengeMode: true,
    now: t0 + 2000,
  });
  assert.equal(revenge.mastered, true);
  assert.equal(revenge.store.wrongBank[key].masteredAt, t0 + 2000);
  assert.equal(revenge.store.revengeCleared, 1);
  assert.equal(revenge.store.unlockedTitles.includes("first_revenge"), true);
  assert.equal(revenge.notices.includes("復仇成功！已從待復仇清單消滅"), true);
  const dueCorrect = recordPracticeResult(wrong.store, {
    subject: "math",
    year: 115,
    number: 12,
    correct: true,
    now: dueNow,
  });
  assert.equal(dueCorrect.mastered, true);
  assert.equal(dueCorrect.store.revengeCleared, 1);
});

test("q1-2 preset titles unlock from streak, five subjects, and revenge clears", () => {
  let store = emptyQ1Store();
  for (const subject of ["chinese", "english", "math", "nature", "social"]) {
    store = recordPracticeResult(store, {
      subject,
      year: 115,
      number: 1,
      unit: "circle",
      correct: true,
      now: 1_700_000_000_000,
    }).store;
  }
  assert.equal(store.unlockedTitles.includes("five_subjects"), true);
  for (let index = 2; index <= 10; index += 1) {
    store = recordPracticeResult(store, {
      subject: "math",
      year: 115,
      number: index,
      unit: "circle",
      correct: true,
      now: 1_700_000_000_000 + index,
    }).store;
  }
  assert.equal(store.unlockedTitles.includes("math_savior"), true);
  for (let day = 0; day < 7; day += 1) {
    store = completeCheckIn(store, addIsoDays("2026-12-01", day)).store;
  }
  assert.equal(store.streak, 7);
  assert.equal(store.unlockedTitles.includes("streak_7"), true);
  const t0 = 1_800_000_000_000;
  for (let index = 1; index <= 5; index += 1) {
    store = recordPracticeResult(store, {
      subject: "nature",
      year: 110,
      number: index,
      unit: "force",
      correct: false,
      now: t0,
    }).store;
    store = recordPracticeResult(store, {
      subject: "nature",
      year: 110,
      number: index,
      unit: "force",
      correct: true,
      revengeMode: true,
      now: t0 + 10,
    }).store;
  }
  assert.equal(store.revengeCleared, 5);
  assert.equal(store.unlockedTitles.includes("revenge_5"), true);
  assert.equal(storeHasPii(store), false);
});

test("q1-2 json export import rejects xss pii and oversized payloads", () => {
  const seeded = recordPracticeResult(completeCheckIn(emptyQ1Store(), "2026-12-27", { correctCount: 4 }).store, {
    subject: "chinese",
    year: 115,
    number: 8,
    unit: "modern",
    correct: false,
    now: 1_700_000_000_000,
  }).store;
  const exported = exportQ1Backup(seeded);
  const text = JSON.stringify(exported);
  assert.equal(backupFileName("2026-12-27"), "school-math-backup-2026-12-27.json");
  assert.equal(backupContainsForbiddenText(exported), false);
  assert.equal(text.includes("stem"), false);
  assert.equal(text.includes("passage"), false);
  assert.equal(text.includes("figures"), false);
  assert.equal(text.includes("email"), false);
  assert.equal(text.includes("nickname"), false);
  assert.equal(storeHasPii(exported), false);
  const valid = parseQ1BackupText(text, text.length);
  assert.equal(valid.ok, true);
  assert.equal(valid.store.streak, 1);
  assert.equal(valid.store.wrongBank["chinese:115-8"].wrongCount, 1);
  assert.equal(parseQ1BackupText("{", 1).ok, false);
  assert.equal(parseQ1BackupText("[]", 2).ok, false);
  const oversized = `${text}${" ".repeat(Q1_BACKUP_MAX_BYTES)}`;
  assert.equal(parseQ1BackupText(oversized, oversized.length).ok, false);
  assert.equal(validateQ1Backup({ version: 1, name: "王小明" }).ok, false);
  assert.equal(validateQ1Backup({ version: 1, email: "a@b.c" }).ok, false);
  assert.equal(validateQ1Backup({ version: 1, phone: "0912" }).ok, false);
  assert.equal(validateQ1Backup({ version: 1, unlockedTitles: ["custom_title"] }).ok, false);
  assert.equal(validateQ1Backup({
    version: 1,
    wrongBank: { "history:115-1": { subject: "history", year: 115, number: 1 } },
  }).ok, false);
  const xss = parseQ1BackupText(JSON.stringify({
    version: 1,
    unlockedTitles: ["first_revenge"],
    nickname: "<img src=x onerror=alert(1)>",
  }));
  assert.equal(xss.ok, false);
  const xssTitle = validateQ1Backup({
    version: 1,
    bestStreak: 0,
    unlockedTitles: ["<img src=x onerror=alert(1)>"],
  });
  assert.equal(xssTitle.ok, false);
  const dirty = emptyQ1Store();
  dirty.streak = 4;
  const rejected = parseQ1BackupText(JSON.stringify({ version: 1, streak: -3 }));
  assert.equal(rejected.ok, false);
  assert.equal(dirty.streak, 4);
});

test("q1-2 one-click clear resets school-math-q1-v1 completely", () => {
  const storage = memoryStorage({ "school-math-v1": "{\"keep\":true}" });
  const seeded = recordPracticeResult(completeCheckIn(emptyQ1Store(), "2026-12-27").store, {
    subject: "social",
    year: 107,
    number: 56,
    unit: "law",
    correct: false,
    now: 1_700_000_000_000,
  }).store;
  saveQ1Store(storage, seeded);
  assert.equal(loadQ1Store(storage).streak, 1);
  const cleared = clearQ1Store(storage);
  assert.equal(cleared.streak, 0);
  assert.deepEqual(cleared.wrongBank, {});
  assert.equal(cleared.revengeCleared, 0);
  assert.equal(storage.getItem(Q1_STORAGE_KEY), null);
  assert.equal(storage.getItem("school-math-v1"), "{\"keep\":true}");
  assert.equal(loadQ1Store(storage).streak, 0);
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const q1 = readFileSync(new URL("../js/q1-progress.js", import.meta.url), "utf8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.equal(app.includes("persist === true") || app.includes("if (persist)"), true);
  assert.equal(app.includes("recordQ1PracticeFromCheck"), true);
  assert.equal(app.includes("event.key !== null"), true);
  assert.equal(app.includes("本機練習統計（僅供個人練習參考，非官方會考成績預測）"), true);
  assert.equal(Q1_MASTERY_DISCLAIMER, "本機練習統計（僅供個人練習參考，非官方會考成績預測）");
  assert.equal(app.includes("清除本機紀錄"), true);
  assert.equal(app.includes("已清除本機紀錄"), true);
  assert.equal(app.includes("⚔️ 開始錯題復仇戰"), true);
  assert.equal(app.includes("innerHTML") && app.slice(app.indexOf("function renderQ1Card"), app.indexOf("function assert(")).includes("innerHTML"), false);
  assert.equal(q1.includes("innerHTML"), false);
  assert.equal(html.includes("css/app.css?v=20261227s"), true);
  assert.equal(html.includes("js/app.js?v=20261227s"), true);
  const q1Ui = app.slice(app.indexOf("function renderQ1Card"), app.indexOf("function assert("));
  assert.equal(q1Ui.includes("textContent"), true);
  assert.equal(app.includes("if (SELFTEST || q1Restoring) return null;"), true);
  assert.equal(app.includes("if (persist) {\n    const recorded = recordQ1PracticeFromCheck"), true);
});

test("q1-1 backward compatible sanitize keeps streak shields and check-ins", () => {
  const loaded = sanitizeQ1Store({
    version: 1,
    streak: 3,
    bestStreak: 5,
    shields: 2,
    frozenDates: ["2026-12-08"],
    lastCheckIn: "2026-12-09",
    checkIns: ["2026-12-07", "2026-12-09"],
    daily: {},
  });
  assert.equal(loaded.streak, 3);
  assert.equal(loaded.shields, 2);
  assert.deepEqual(loaded.checkIns, ["2026-12-07", "2026-12-09"]);
  assert.deepEqual(loaded.wrongBank, {});
  assert.equal(loaded.revengeCleared, 0);
  assert.equal(loaded.subjectStats.math.attempted, 0);
});

test("q1-3 brand-new share card uses starter copy and 尚待啟程 for all subjects", () => {
  for (const store of [null, undefined, {}, emptyQ1Store()]) {
    const model = buildShareCardModel(store, "2026-12-27");
    assert.equal(model.dateLabel, "2026-12-27");
    assert.equal(model.title, SHARE_CARD_TITLE);
    assert.equal(model.title, "會考練功房 · 練習戰績卡");
    assert.equal(model.streakDays, 0);
    assert.equal(model.bestStreakDays, 0);
    assert.equal(model.shields, 0);
    assert.equal(model.revengeCleared, 0);
    assert.equal(model.totalAttempted, 0);
    assert.equal(model.totalCorrect, 0);
    assert.equal(model.encouragement, SHARE_CARD_STARTER);
    assert.equal(model.encouragement, "每天 5 題，累積你的會考好手感！");
    assert.equal(model.disclaimer, SHARE_CARD_DISCLAIMER);
    assert.equal(model.disclaimer, "本機練習統計（僅供個人練習參考，非官方會考成績預測） · morrislin1114.github.io/school-math");
    assert.deepEqual(model.unlockedTitles, []);
    assert.equal(model.subjects.length, 5);
    assert.deepEqual(model.subjects.map((row) => row.key), ["chinese", "english", "math", "nature", "social"]);
    assert.deepEqual(model.subjects.map((row) => row.label), ["國文", "英文", "數學", "自然", "社會"]);
    for (const row of model.subjects) {
      assert.equal(row.attempted, 0);
      assert.equal(row.correct, 0);
      assert.equal(row.accuracyPct, null);
      assert.equal(row.statusText, "尚待啟程");
    }
    assert.equal(shareCardModelHasForbiddenFields(model), false);
  }
  const fallbackDate = buildShareCardModel(emptyQ1Store(), "not-a-date");
  assert.equal(/^\d{4}-\d{2}-\d{2}$/.test(fallbackDate.dateLabel), true);
  assert.equal(shareCardFileName("2026-12-27"), "school-math-card-2026-12-27.png");
});

test("q1-3 populated share card model keeps streak shields revenge subjects and preset titles", () => {
  const store = sanitizeQ1Store({
    version: 1,
    streak: 8,
    bestStreak: 12,
    shields: 2,
    revengeCleared: 5,
    subjectStats: {
      chinese: { attempted: 10, correct: 8 },
      english: { attempted: 5, correct: 4 },
      math: { attempted: 20, correct: 15 },
      nature: { attempted: 0, correct: 0 },
      social: { attempted: 4, correct: 1 },
    },
    unlockedTitles: ["first_revenge", "revenge_5", "streak_7"],
  });
  const model = buildShareCardModel(store, "2026-12-27");
  assert.deepEqual(model, {
    dateLabel: "2026-12-27",
    title: "會考練功房 · 練習戰績卡",
    streakDays: 8,
    bestStreakDays: 12,
    shields: 2,
    revengeCleared: 5,
    totalAttempted: 39,
    totalCorrect: 28,
    subjects: [
      { key: "chinese", label: "國文", attempted: 10, correct: 8, accuracyPct: 80, statusText: "答對率 80%（8/10 題）" },
      { key: "english", label: "英文", attempted: 5, correct: 4, accuracyPct: 80, statusText: "答對率 80%（4/5 題）" },
      { key: "math", label: "數學", attempted: 20, correct: 15, accuracyPct: 75, statusText: "答對率 75%（15/20 題）" },
      { key: "nature", label: "自然", attempted: 0, correct: 0, accuracyPct: null, statusText: "尚待啟程" },
      { key: "social", label: "社會", attempted: 4, correct: 1, accuracyPct: 25, statusText: "答對率 25%（1/4 題）" },
    ],
    unlockedTitles: [
      { id: "first_revenge", label: "初嘗復仇" },
      { id: "revenge_5", label: "錯題終結者" },
      { id: "streak_7", label: "七日不敗" },
    ],
    encouragement: "連勝節奏很穩，繼續把每天 5 題走完！",
    disclaimer: "本機練習統計（僅供個人練習參考，非官方會考成績預測） · morrislin1114.github.io/school-math",
  });
  assert.equal(shareCardModelHasForbiddenFields(model), false);
});

test("q1-3 share card strips pii malicious titles question text and clamps unsafe numbers", () => {
  const model = buildShareCardModel({
    streak: -9,
    bestStreak: Infinity,
    shields: 99,
    revengeCleared: NaN,
    nickname: "secret",
    name: "王小明",
    school: "某國中",
    email: "student@example.com",
    message: "自訂留言",
    stem: "這是不該出現的題幹",
    passage: "閱讀篇章",
    figures: ["fig.png"],
    unlockedTitles: ["first_revenge", "custom_title", "<img src=x onerror=alert(1)>", "math_savior", "first_revenge", "七日不敗"],
    subjectStats: {
      math: { attempted: -3, correct: 999, stem: "題幹" },
      chinese: { attempted: Infinity, correct: 1 },
      english: { attempted: 1.5, correct: 1 },
      nature: { attempted: 1e20, correct: 1e20 },
      social: { attempted: 8, correct: 99 },
      history: { attempted: 4, correct: 4 },
    },
  }, "2026-12-27");
  assert.equal(model.streakDays, 0);
  assert.equal(model.bestStreakDays, 0);
  assert.equal(model.shields, 3);
  assert.equal(model.revengeCleared, 0);
  assert.deepEqual(model.unlockedTitles, [
    { id: "first_revenge", label: "初嘗復仇" },
    { id: "math_savior", label: "數學救星" },
  ]);
  assert.equal(model.subjects.find((row) => row.key === "math").attempted, 0);
  assert.equal(model.subjects.find((row) => row.key === "chinese").statusText, "尚待啟程");
  assert.equal(model.subjects.find((row) => row.key === "english").attempted, 0);
  assert.equal(model.subjects.find((row) => row.key === "nature").attempted, 1000000);
  assert.equal(model.subjects.find((row) => row.key === "nature").correct, 1000000);
  assert.equal(model.subjects.find((row) => row.key === "social").correct, 8);
  assert.equal(model.subjects.find((row) => row.key === "social").statusText, "答對率 100%（8/8 題）");
  const dumped = JSON.stringify(model);
  assert.equal(dumped.includes("王小明"), false);
  assert.equal(dumped.includes("secret"), false);
  assert.equal(dumped.includes("某國中"), false);
  assert.equal(dumped.includes("student@example.com"), false);
  assert.equal(dumped.includes("自訂留言"), false);
  assert.equal(dumped.includes("題幹"), false);
  assert.equal(dumped.includes("閱讀篇章"), false);
  assert.equal(dumped.includes("fig.png"), false);
  assert.equal(dumped.includes("custom_title"), false);
  assert.equal(dumped.includes("nickname"), false);
  assert.equal(dumped.includes("stem"), false);
  assert.equal(dumped.includes("passage"), false);
  assert.equal(shareCardModelHasForbiddenFields(model), false);
  const huge = buildShareCardModel({ streak: 999999, bestStreak: 999999, shields: -4, revengeCleared: 1e20 }, "2026-12-27");
  assert.equal(huge.streakDays, 100000);
  assert.equal(huge.bestStreakDays, 100000);
  assert.equal(huge.shields, 0);
  assert.equal(huge.revengeCleared, 1000000);

  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const css = readFileSync(new URL("../css/app.css", import.meta.url), "utf8");
  const q1 = readFileSync(new URL("../js/q1-progress.js", import.meta.url), "utf8");
  const share = readFileSync(new URL("../js/q1-share-card.js", import.meta.url), "utf8");
  assert.equal(share.includes("innerHTML"), false);
  assert.equal(app.slice(app.indexOf("function sharePreviewEl"), app.indexOf("function assert(")).includes("innerHTML"), false);
  assert.equal(share.includes("PingFang TC"), true);
  assert.equal(share.includes("cdn."), false);
  assert.equal(share.includes("http://"), false);
  assert.equal(share.includes("https://"), false);
  assert.equal(html.includes("js/q1-share-card.js?v=20261227s"), true);
  assert.equal(html.includes("css/app.css?v=20261227s"), true);
  assert.equal(html.includes("js/app.js?v=20261227s"), true);
  assert.equal(html.includes("📸 分享戰績圖卡") || app.includes("📸 分享戰績圖卡"), true);
  assert.equal(html.includes("下載 PNG 圖卡"), true);
  assert.equal(html.includes("id=\"site-footer\""), true);
  assert.equal(html.includes("role=\"dialog\""), true);
  assert.equal(html.includes("aria-modal=\"true\""), true);
  assert.equal(css.includes(".q1-share-canvas"), true);
  assert.equal(css.includes("max-width: 100%"), true);
  assert.equal(css.includes(".q1-share-preview"), true);
  assert.equal(q1.includes("currentSetProgressLabel"), false);
  assert.equal(app.includes("URL.revokeObjectURL"), true);
  assert.equal(app.includes("canvas.toBlob"), true);
  assert.equal(app.includes("if (q1ShareOpen) paintQ1SharePreview();"), true);
});

test("game tab helpers normalize routes, titles, and cooling remaining time", () => {
  assert.equal(normalizeGameTab("revenge"), "revenge");
  assert.equal(normalizeGameTab("stats"), "stats");
  assert.equal(normalizeGameTab("daily"), "daily");
  assert.equal(normalizeGameTab("nope"), "daily");
  assert.equal(normalizeGameTab(""), "daily");
  assert.deepEqual(currentPresetTitle(emptyQ1Store()), { id: "", label: Q1_STARTER_TITLE, starter: true });
  const titled = sanitizeQ1Store({ unlockedTitles: ["first_revenge", "streak_7"] });
  assert.deepEqual(currentPresetTitle(titled), { id: "streak_7", label: "七日不敗", starter: false });
  const t0 = 1_700_000_000_000;
  const cooling = recordPracticeResult(emptyQ1Store(), {
    subject: "math",
    year: 115,
    number: 3,
    unit: "circle",
    correct: false,
    now: t0,
  }).store;
  const coolingRows = coolingRevengeItems(cooling, t0 + 60 * 60 * 1000);
  assert.equal(coolingRows.length, 1);
  assert.equal(coolingRows[0].subject, "math");
  assert.equal(coolingRows[0].year, 115);
  assert.equal(coolingRows[0].number, 3);
  assert.equal("stem" in coolingRows[0], false);
  assert.equal(coolingRows[0].remainingMs, Q1_REVENGE_DELAY_MS - 60 * 60 * 1000);
  assert.equal(formatCooldownRemaining(coolingRows[0].remainingMs).includes("剩餘"), true);
  assert.equal(coolingRevengeItems(cooling, t0 + Q1_REVENGE_DELAY_MS).length, 0);

  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const css = readFileSync(new URL("../css/app.css", import.meta.url), "utf8");
  assert.equal(html.includes("css/app.css?v=20261227s"), true);
  assert.equal(app.includes("function renderGamePage"), true);
  assert.equal(app.includes("function isGame"), true);
  assert.equal(app.includes('track: params.get("track") === "cap" ? "cap" : params.get("track") === "game" ? "game"'), true);
  assert.equal(app.includes("hideQ1Card()"), true);
  assert.equal(app.includes("可立即復仇（滿 72 小時）"), true);
  assert.equal(app.includes("累積中錯題（未滿 72 小時冷卻中）"), true);
  assert.equal(app.includes("資料管理"), true);
  assert.equal(app.includes("q1DataOpen = false"), true);
  assert.equal(app.includes("📸 分享戰績圖卡"), true);
  assert.equal(app.includes("🔥 連續打卡"), true);
  assert.equal(app.includes("🛡️ 連勝盾"), true);
  assert.equal(css.includes(".q1-header-strip"), true);
  assert.equal(css.includes(".q1-subtabs"), true);
  assert.equal(css.includes(".q1-data-manage"), true);
  assert.equal(css.includes('html[data-track="game"] #nav-game'), true);
  const gameUi = app.slice(app.indexOf("function renderGamePage"), app.indexOf("function assert("));
  assert.equal(gameUi.includes("innerHTML"), false);
  assert.equal(app.includes("if (persist) {\n    const recorded = recordQ1PracticeFromCheck"), true);
  assert.equal(app.includes("else if (isGame() && !state.q1Active) renderGamePage();"), true);
});

test("game batch grading rejects empty daily 5, locks partial sets without check-in, and completes only 5/5", () => {
  const items = [
    { subject: "chinese", year: 115, number: 1, unit: "modern", answer: "A", key: "chinese:115-1" },
    { subject: "english", year: 115, number: 2, unit: "eread", answer: "B", key: "english:115-2" },
    { subject: "math", year: 115, number: 3, unit: "circle", answer: "C", key: "math:115-3" },
    { subject: "nature", year: 115, number: 4, unit: "force", answer: "D", key: "nature:115-4" },
    { subject: "social", year: 115, number: 5, unit: "law", answer: "A", key: "social:115-5" },
  ];
  const keys = items.map((item) => item.key);
  const emptyDraft = saveDailyProgress(emptyQ1Store(), "2026-12-27", {
    keys,
    answers: ["", "", "", "", ""],
    checked: [false, false, false, false, false],
    completed: false,
    correctCount: 0,
  });
  const empty = settleDailyBatch(emptyDraft, "2026-12-27", {
    keys,
    answers: ["", "", "", "", ""],
    items,
    mode: "mixed",
    subject: "math",
    variant: 0,
    now: 1_700_000_000_000,
  });
  assert.equal(empty.rejected, true);
  assert.equal(empty.alreadySettled, false);
  assert.equal(empty.notices.includes("請至少作答 1 題再核對答案"), true);
  assert.equal(empty.store.streak, 0);
  assert.equal(empty.store.daily["2026-12-27"].completed, false);
  assert.deepEqual(empty.store.daily["2026-12-27"].checked, [false, false, false, false, false]);
  assert.equal(empty.store.subjectStats.chinese.attempted, 0);
  assert.equal(empty.store.subjectStats.math.attempted, 0);
  assert.deepEqual(empty.store.wrongBank, {});

  const partialDraft = saveDailyProgress(emptyQ1Store(), "2026-12-27", {
    keys,
    answers: ["A", "C", "", "", ""],
    checked: [false, false, false, false, false],
    completed: false,
    correctCount: 0,
  });
  const partial = settleDailyBatch(partialDraft, "2026-12-27", {
    keys,
    answers: ["A", "C", "", "", ""],
    items,
    mode: "mixed",
    subject: "math",
    variant: 0,
    now: 1_700_000_000_000,
  });
  assert.equal(partial.rejected, false);
  assert.equal(partial.alreadySettled, false);
  assert.equal(partial.correctCount, 1);
  assert.equal(partial.unansweredCount, 3);
  assert.equal(partial.results[2].status, "unanswered");
  assert.equal(partial.store.daily["2026-12-27"].completed, false);
  assert.deepEqual(partial.store.daily["2026-12-27"].checked, [true, true, true, true, true]);
  assert.equal(partial.store.streak, 0);
  assert.equal(partial.store.lastCheckIn, "");
  assert.equal(partial.notices.includes("需完成全部 5 題才算今日連勝打卡"), true);
  assert.equal(partial.store.subjectStats.chinese.attempted, 1);
  assert.equal(partial.store.subjectStats.chinese.correct, 1);
  assert.equal(partial.store.subjectStats.english.attempted, 1);
  assert.equal(partial.store.subjectStats.english.correct, 0);
  assert.equal(partial.store.subjectStats.math.attempted, 0);
  assert.equal(partial.store.subjectStats.nature.attempted, 0);
  assert.equal(partial.store.subjectStats.social.attempted, 0);
  assert.equal(partial.store.wrongBank["english:115-2"].wrongCount, 1);
  assert.equal(partial.store.wrongBank["math:115-3"], undefined);
  const partialAgain = settleDailyBatch(partial.store, "2026-12-27", {
    keys,
    answers: ["A", "C", "", "", ""],
    items,
    mode: "mixed",
    subject: "math",
    variant: 0,
    now: 1_700_000_100_000,
  });
  assert.equal(partialAgain.alreadySettled, true);
  assert.equal(partialAgain.store.streak, 0);
  assert.equal(partialAgain.store.subjectStats.chinese.attempted, 1);
  assert.equal(partialAgain.store.wrongBank["english:115-2"].wrongCount, 1);

  const fullDraft = saveDailyProgress(emptyQ1Store(), "2026-12-27", {
    keys,
    answers: ["A", "B", "C", "D", "A"],
    checked: [false, false, false, false, false],
    completed: false,
    correctCount: 0,
  });
  const full = settleDailyBatch(fullDraft, "2026-12-27", {
    keys,
    answers: ["A", "B", "C", "D", "A"],
    items,
    mode: "mixed",
    subject: "math",
    variant: 0,
    now: 1_700_000_000_000,
  });
  assert.equal(full.rejected, false);
  assert.equal(full.alreadySettled, false);
  assert.equal(full.correctCount, 5);
  assert.equal(full.unansweredCount, 0);
  assert.equal(full.store.daily["2026-12-27"].completed, true);
  assert.deepEqual(full.store.daily["2026-12-27"].checked, [true, true, true, true, true]);
  assert.equal(full.store.streak, 1);
  assert.equal(full.store.lastCheckIn, "2026-12-27");
  const fullAgain = settleDailyBatch(full.store, "2026-12-27", {
    keys,
    answers: ["A", "B", "C", "D", "A"],
    items,
    mode: "mixed",
    subject: "math",
    variant: 0,
    now: 1_700_000_100_000,
  });
  assert.equal(fullAgain.alreadySettled, true);
  assert.equal(fullAgain.store.streak, 1);
  assert.equal(fullAgain.store.subjectStats.math.attempted, 1);
});

test("game batch grading settles unanswered items once for daily 5 and revenge", () => {
  const items = [
    { subject: "chinese", year: 115, number: 1, unit: "modern", answer: "A", key: "chinese:115-1" },
    { subject: "english", year: 115, number: 2, unit: "eread", answer: "B", key: "english:115-2" },
    { subject: "math", year: 115, number: 3, unit: "circle", answer: "C", key: "math:115-3" },
    { subject: "nature", year: 115, number: 4, unit: "force", answer: "D", key: "nature:115-4" },
    { subject: "social", year: 115, number: 5, unit: "law", answer: "A", key: "social:115-5" },
  ];
  const drafted = saveDailyProgress(emptyQ1Store(), "2026-12-27", {
    keys: items.map((item) => item.key),
    answers: ["A", "C", "", "D", "B"],
    checked: [false, false, false, false, false],
    completed: false,
    correctCount: 0,
  });
  assert.equal(drafted.subjectStats.math.attempted, 0);
  assert.equal(drafted.daily["2026-12-27"].checked.every((flag) => flag === false), true);
  const first = settleDailyBatch(drafted, "2026-12-27", {
    keys: items.map((item) => item.key),
    answers: ["A", "C", "", "D", "B"],
    items,
    mode: "mixed",
    subject: "math",
    variant: 0,
    now: 1_700_000_000_000,
  });
  assert.equal(first.alreadySettled, false);
  assert.equal(first.correctCount, 2);
  assert.equal(first.unansweredCount, 1);
  assert.equal(first.results[2].status, "unanswered");
  assert.equal(first.store.daily["2026-12-27"].completed, false);
  assert.deepEqual(first.store.daily["2026-12-27"].checked, [true, true, true, true, true]);
  assert.equal(first.store.streak, 0);
  assert.equal(first.store.subjectStats.chinese.attempted, 1);
  assert.equal(first.store.subjectStats.chinese.correct, 1);
  assert.equal(first.store.subjectStats.english.attempted, 1);
  assert.equal(first.store.subjectStats.english.correct, 0);
  assert.equal(first.store.subjectStats.math.attempted, 0);
  assert.equal(first.store.subjectStats.nature.attempted, 1);
  assert.equal(first.store.subjectStats.social.attempted, 1);
  assert.equal(first.store.wrongBank["english:115-2"].wrongCount, 1);
  assert.equal(first.store.wrongBank["math:115-3"], undefined);
  assert.equal(first.store.wrongBank["social:115-5"].wrongCount, 1);
  const second = settleDailyBatch(first.store, "2026-12-27", {
    keys: items.map((item) => item.key),
    answers: ["A", "C", "", "D", "B"],
    items,
    mode: "mixed",
    subject: "math",
    variant: 0,
    now: 1_700_000_100_000,
  });
  assert.equal(second.alreadySettled, true);
  assert.equal(second.store.streak, 0);
  assert.equal(second.store.subjectStats.chinese.attempted, 1);
  assert.equal(second.store.subjectStats.english.attempted, 1);
  assert.equal(second.store.wrongBank["english:115-2"].wrongCount, 1);
  assert.equal(second.store.subjectStats.math.attempted, 0);

  const t0 = 1_700_000_000_000;
  let revengeStore = emptyQ1Store();
  revengeStore = recordPracticeResult(revengeStore, {
    subject: "math", year: 115, number: 8, unit: "circle", correct: false, now: t0,
  }).store;
  revengeStore = recordPracticeResult(revengeStore, {
    subject: "chinese", year: 114, number: 6, unit: "modern", correct: false, now: t0,
  }).store;
  const revengeItems = [
    { subject: "math", year: 115, number: 8, unit: "circle", answer: "B" },
    { subject: "chinese", year: 114, number: 6, unit: "modern", answer: "D" },
  ];
  const revengeEmpty = settleRevengeBatch(revengeStore, {
    items: revengeItems,
    answers: ["", ""],
    now: t0 + 72 * 60 * 60 * 1000,
  });
  assert.equal(revengeEmpty.rejected, true);
  assert.equal(revengeEmpty.store.revengeCleared, 0);
  assert.equal(revengeEmpty.store.subjectStats.math.attempted, 1);
  assert.equal(revengeEmpty.notices.includes("請至少作答 1 題再核對答案"), true);
  const revengeFirst = settleRevengeBatch(revengeStore, {
    items: revengeItems,
    answers: ["B", ""],
    now: t0 + 72 * 60 * 60 * 1000,
  });
  assert.equal(revengeFirst.alreadySettled, false);
  assert.equal(revengeFirst.correctCount, 1);
  assert.equal(revengeFirst.unansweredCount, 1);
  assert.equal(revengeFirst.clearedCount, 1);
  assert.equal(revengeFirst.store.revengeCleared, 1);
  assert.equal(Boolean(revengeFirst.store.wrongBank["math:115-8"].masteredAt), true);
  assert.equal(revengeFirst.store.wrongBank["chinese:114-6"].masteredAt, null);
  assert.equal(revengeFirst.store.subjectStats.math.attempted, 2);
  assert.equal(revengeFirst.store.subjectStats.chinese.attempted, 1);
  assert.equal(revengeFirst.store.unlockedTitles.includes("first_revenge"), true);
  const revengeSecond = settleRevengeBatch(revengeFirst.store, {
    items: revengeItems,
    answers: ["B", ""],
    alreadySettled: true,
    now: t0 + 72 * 60 * 60 * 1000 + 5,
  });
  assert.equal(revengeSecond.alreadySettled, true);
  assert.equal(revengeSecond.store.revengeCleared, 1);
  assert.equal(revengeSecond.store.subjectStats.math.attempted, 2);
  assert.equal(revengeSecond.store.subjectStats.chinese.attempted, 1);

  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const css = readFileSync(new URL("../css/app.css", import.meta.url), "utf8");
  assert.equal(app.includes("核對答案"), true);
  assert.equal(app.includes("解答與詳解"), true);
  assert.equal(app.includes("已作答"), true);
  assert.equal(app.includes("未作答"), true);
  assert.equal(app.includes("function batchCheckGameSet"), true);
  assert.equal(app.includes("settleDailyBatch"), true);
  assert.equal(app.includes("settleRevengeBatch"), true);
  assert.equal(app.includes("請至少作答 1 題再核對答案"), true);
  assert.equal(app.includes("需完成全部 5 題才算今日連勝打卡"), true);
  assert.equal(app.includes("function syncDailyBatchFromStorage"), true);
  assert.equal(app.includes("if (sameKeys && (isDailyBatchGraded(daily) || daily.completed && isDailyBatchGraded(daily))) return fresh;"), true);
  assert.equal(app.includes("daily.completed"), true);
  assert.equal(app.includes("compare.textContent = `你的答案 ${yours} · 正確答案 ${graded.answer || problem.answer?.letter || \"\"}`;"), true);
  assert.equal(app.includes('q1Button("全部核對", "check-all", "primary")'), false);
  assert.equal(html.includes("js/app.js?v=20261227s"), true);
  assert.equal(css.includes(".q1-explanations"), true);
  assert.equal(css.includes(".q1-batch-bar"), true);
  const gameUi = app.slice(app.indexOf("function renderGamePage"), app.indexOf("function assert("));
  assert.equal(gameUi.includes("innerHTML"), false);
});

test("probability stays inside 0 and 1, and angle counts stay positive", () => {
  const prob = CAP_TRACK.find((unit) => unit.id === "prob");
  const angle = CAP_TRACK.find((unit) => unit.id === "angle");
  for (let seed = 1; seed <= 24; seed++) {
    for (const item of buildSet(prob, seed, CAP_PLAN)) {
      assert.equal(item.answer.kind, "number");
      assert.equal(item.answer.value.cmp(new Frac(0, 1)) > 0, true, item.stem);
      assert.equal(item.answer.value.cmp(new Frac(1, 1)) < 0, true, item.answer.plain);
    }
    for (const item of buildSet(angle, seed, CAP_PLAN)) {
      assert.equal(item.answer.kind, "number");
      assert.equal(item.answer.value.n > 0, true, item.stem);
    }
  }
});

function historyFakeClock() {
  let nextId = 1;
  const timers = new Map();
  return {
    setIntervalFn(fn) {
      const id = nextId;
      nextId += 1;
      timers.set(id, fn);
      return id;
    },
    clearIntervalFn(id) {
      timers.delete(id);
    },
    flush(times = 1) {
      for (let i = 0; i < times; i += 1) {
        for (const fn of [...timers.values()]) fn();
      }
    },
    size() {
      return timers.size;
    },
  };
}

function assertHistorySourceClean(source, label) {
  const withoutSvgNs = source.replaceAll("http://www.w3.org/2000/svg", "");
  assert.equal(withoutSvgNs.includes("http://"), false, `${label} http`);
  assert.equal(source.includes("https://"), false, `${label} https`);
  assert.equal(source.includes("<image"), false, `${label} image`);
  assert.equal(source.includes("<audio"), false, `${label} audio`);
  assert.equal(source.includes("<video"), false, `${label} video`);
  assert.equal(source.includes("@import"), false, `${label} import`);
  assert.equal(source.includes("innerHTML"), false, `${label} innerHTML`);
  assert.equal(source.includes("localStorage"), false, `${label} localStorage`);
}

test("jptw history script has five original scenes totaling about 60 seconds", () => {
  const script = HistoryScripts.getScript("jptw");
  assert.equal(Boolean(script), true);
  assert.equal(script.unit, "jptw");
  assert.equal(script.title, "日治臺灣");
  assert.equal(script.scenes.length, 5);
  assert.equal(HistoryScripts.totalDurationSec(script), 60);
  assert.equal(SOCIAL_UNITS.jptw, "日治臺灣（1895–1945年）");
  const titles = script.scenes.map((scene) => scene.title);
  assert.equal(titles[0].includes("割臺"), true);
  assert.equal(titles[1].includes("殖民經濟") || titles[1].includes("糖米"), true);
  assert.equal(script.scenes[0].keywords.includes("馬關條約"), true);
  assert.equal(script.scenes[0].keywords.includes("六三法"), true);
  assert.equal(script.scenes[1].keywords.includes("專賣制度"), true);
  assert.equal(script.scenes[2].keywords.includes("嘉南大圳"), true);
  assert.equal(script.scenes[3].keywords.includes("皇民化"), true);
  assert.equal(script.scenes[4].keywords.includes("1945 終戰"), true);
  for (const scene of script.scenes) {
    assert.equal(typeof scene.era, "string");
    assert.equal(scene.era.length > 0, true);
    assert.equal(typeof scene.title, "string");
    assert.equal(scene.durationSec, 12);
    assert.equal(typeof scene.summary, "string");
    assert.equal(scene.summary.length >= 40, true);
    assert.equal(typeof scene.narration, "string");
    assert.equal(scene.narration.trim().length >= 24, true);
    assert.equal(Array.isArray(scene.keywords) && scene.keywords.length >= 4, true);
    assert.equal(scene.visual.viewBox, "0 0 640 340");
    assert.equal(Array.isArray(scene.visual.nodes) && scene.visual.nodes.length >= 12, true);
    const packedScene = JSON.stringify(scene.visual);
    assert.equal(packedScene.includes("ha-ocean"), true);
    assert.equal(packedScene.includes("ha-compass"), true);
    assert.equal(packedScene.includes("中央山脈"), true);
    assert.equal(packedScene.includes("ha-hud"), false);
    assert.equal(packedScene.includes("ha-land-name"), true);
    assert.equal(Array.isArray(scene.legend) && scene.legend.length >= 3, true);
    assert.equal(typeof scene.hud?.year, "string");
    assert.equal(typeof scene.hud?.event, "string");
  }
  const packed = JSON.stringify(script);
  assert.equal(packed.includes("earlytw"), false);
  assert.equal(HistoryScripts.listScriptUnits().join(","), "indig,earlytw,qingtw,jptw,postwar,earlycn,midcn,latecn,moderncn,ancworld,modworld,contemp,gov,law,econ,rights,culture,family,media,intl");
});

test("history modules stay original, local, and free of innerHTML", () => {
  const scripts = readFileSync(new URL("../js/history-scripts.js", import.meta.url), "utf8");
  const scriptsTw = readFileSync(new URL("../js/history-scripts-tw.js", import.meta.url), "utf8");
  const scriptsCn = readFileSync(new URL("../js/history-scripts-cn.js", import.meta.url), "utf8");
  const scriptsWorld = readFileSync(new URL("../js/history-scripts-world.js", import.meta.url), "utf8");
  const scriptsCivics = readFileSync(new URL("../js/civics-scripts.js", import.meta.url), "utf8");
  const anim = readFileSync(new URL("../js/history-anim.js", import.meta.url), "utf8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const css = readFileSync(new URL("../css/app.css", import.meta.url), "utf8");
  assertHistorySourceClean(scripts, "history-scripts");
  assertHistorySourceClean(scriptsTw, "history-scripts-tw");
  assertHistorySourceClean(scriptsCn, "history-scripts-cn");
  assertHistorySourceClean(scriptsWorld, "history-scripts-world");
  assertHistorySourceClean(scriptsCivics, "civics-scripts");
  assertHistorySourceClean(anim, "history-anim");
  assert.equal(scripts.includes("window.HistoryScripts"), true);
  assert.equal(anim.includes("window.HistoryAnim"), true);
  assert.equal(scripts.includes("module.exports"), true);
  assert.equal(anim.includes("module.exports"), true);
  assert.equal(anim.includes("createElementNS"), true);
  assert.equal(html.includes("js/history-scripts.js"), false);
  assert.equal(html.includes("js/history-anim.js"), false);
  assert.equal(app.includes('from "./history-scripts.js?v=20261227s"'), true);
  assert.equal(app.includes('from "./history-anim.js?v=20261227s"'), true);
  assert.equal(anim.includes('from "./history-scripts.js?v=20261227s"'), true);
  assert.equal(scripts.includes('from "./history-scripts-tw.js?v=20261227s"'), true);
  assert.equal(scripts.includes('from "./history-scripts-cn.js?v=20261227s"'), true);
  assert.equal(scripts.includes('from "./history-scripts-world.js?v=20261227s"'), true);
  assert.equal(scripts.includes('from "./civics-scripts.js?v=20261227s"'), true);
  assert.equal(scriptsWorld.includes("import "), false);
  assert.equal(scriptsCivics.includes("import "), false);
  assert.equal(anim.includes("panelTitle"), true);
  assert.equal(anim.includes("data-domain") || anim.includes("dataset.domain"), true);
  assert.equal(anim.includes("INTERNAL_SVG_URL"), true);
  assert.equal(anim.includes("controller.pause()"), true);
  assert.equal(scripts.includes("Object.hasOwn(HISTORY_SCRIPTS, unitId)"), true);
  assert.equal(anim.includes("lastRenderedSceneIndex"), true);
  assert.equal(anim.includes("safeAttrName"), true);
  assert.equal(html.includes("id=\"history-anim\""), true);
  assert.equal(html.includes("id=\"site-footer\""), true);
  assert.equal(html.includes("本站程式碼與原創詳解"), true);
  assert.equal(app.includes("syncHistoryAnim"), true);
  assert.equal(app.includes("unmountHistoryAnim"), true);
  assert.equal(css.includes("prefers-reduced-motion"), true);
  assert.equal(css.includes(".history-anim"), true);
  assert.equal(css.includes("@media print"), true);
  assert.equal(css.includes("offset-path"), true);
  assert.equal(css.includes(".ha-compass"), true);
  const packed = JSON.stringify(HistoryScripts.getScript("jptw"));
  assert.equal(packed.includes("縱貫鐵路") || packed.includes("ha-travel-rail"), true);
  assert.equal(packed.includes("南進基地"), true);
  assert.equal(packed.includes("1945 終戰"), true);
  assert.equal(css.includes("font-size: 9px"), false);
  assert.equal(css.includes(".ha-land-name"), true);
  assert.equal(css.includes("#16202c"), true);
  const radar = JSON.stringify(HistoryScripts.getScript("jptw").scenes[3].visual);
  assert.equal(radar.includes("\"cx\":\"452\""), true);
  assert.equal(radar.includes("\"cy\":\"208\""), true);
});

test("history lookup mounts only social cap Taiwan, China, and world history units", () => {
  const scriptUnits = ["indig", "earlytw", "qingtw", "jptw", "postwar", "earlycn", "midcn", "latecn", "moderncn", "ancworld", "modworld", "contemp"];
  for (const unitId of scriptUnits) {
    assert.equal(HistoryScripts.getScript(unitId)?.unit, unitId);
    assert.equal(HistoryScripts.getHistoryScript(unitId)?.unit, unitId);
    assert.equal(HistoryScripts.hasHistoryScript(unitId), true);
    assert.equal(HistoryAnim.getScript(unitId)?.unit, unitId);
    assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId }), true);
  }
  assert.equal(scriptUnits.length, 12);
  assert.equal(HistoryScripts.listScriptUnits().length, 20);
  assert.equal(HistoryScripts.getScript("gov")?.unit, "gov");
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId: "gov" }), true);
  assert.equal(HistoryScripts.getScript("law")?.unit, "law");
  assert.equal(HistoryScripts.getScript("econ")?.unit, "econ");
  assert.equal(HistoryScripts.getScript("rights")?.unit, "rights");
  assert.equal(HistoryScripts.getScript("culture")?.unit, "culture");
  assert.equal(HistoryScripts.getScript("family")?.unit, "family");
  assert.equal(HistoryScripts.getScript("media")?.unit, "media");
  assert.equal(HistoryScripts.getScript("intl")?.unit, "intl");
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId: "law" }), true);
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId: "econ" }), true);
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId: "rights" }), true);
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId: "culture" }), true);
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId: "family" }), true);
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId: "media" }), true);
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId: "intl" }), true);
  assert.equal(HistoryScripts.getScript(""), null);
  assert.equal(HistoryScripts.hasHistoryScript("mapskill"), false);
  assert.equal(HistoryScripts.hasHistoryScript("twland"), false);
  assert.equal(HistoryScripts.hasHistoryScript("global"), false);
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "math", unitId: "jptw" }), false);
  assert.equal(HistoryAnim.shouldMount({ track: "game", subject: "social", unitId: "jptw" }), false);
  assert.equal(HistoryAnim.shouldMount({ track: "papers", subject: "social", unitId: "jptw" }), false);
  assert.equal(HistoryAnim.shouldMount({ track: "drill", subject: "social", unitId: "jptw" }), false);
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "math", unitId: "earlycn" }), false);
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "math", unitId: "ancworld" }), false);
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId: "mapskill" }), false);
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId: "wphys" }), false);
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "math", unitId: "culture" }), false);
});

test("history player play pause next prev jump replay and destroy", () => {
  const script = HistoryScripts.getScript("jptw");
  const clock = historyFakeClock();
  const player = HistoryAnim.createController(script, {
    setIntervalFn: clock.setIntervalFn,
    clearIntervalFn: clock.clearIntervalFn,
    tickMs: 100,
  });

  let snap = player.getState();
  assert.equal(snap.sceneIndex, 0);
  assert.equal(snap.playing, false);
  assert.equal(snap.canPrev, false);
  assert.equal(snap.canNext, true);

  snap = player.play();
  assert.equal(snap.playing, true);
  assert.equal(player.hasTimer(), true);
  clock.flush(10);
  snap = player.getState();
  assert.equal(snap.elapsedMs, 1000);
  assert.equal(snap.sceneIndex, 0);

  snap = player.pause();
  assert.equal(snap.playing, false);
  assert.equal(player.hasTimer(), false);
  clock.flush(5);
  assert.equal(player.getState().elapsedMs, 1000);

  snap = player.next();
  assert.equal(snap.sceneIndex, 1);
  assert.equal(snap.elapsedMs, 0);
  snap = player.prev();
  assert.equal(snap.sceneIndex, 0);
  snap = player.prev();
  assert.equal(snap.sceneIndex, 0);

  snap = player.jump(3);
  assert.equal(snap.sceneIndex, 3);
  snap = player.jump(4);
  assert.equal(snap.sceneIndex, 4);
  assert.equal(snap.canNext, false);
  snap = player.next();
  assert.equal(snap.sceneIndex, 4);

  snap = player.play();
  clock.flush(120);
  snap = player.getState();
  assert.equal(snap.ended, true);
  assert.equal(snap.playing, false);
  assert.equal(snap.sceneIndex, 4);
  assert.equal(player.hasTimer(), false);

  snap = player.replay();
  assert.equal(snap.sceneIndex, 0);
  assert.equal(snap.playing, true);
  assert.equal(snap.ended, false);
  clock.flush(120);
  assert.equal(player.getState().sceneIndex, 1);

  snap = player.destroy();
  assert.equal(snap.destroyed, true);
  assert.equal(player.hasTimer(), false);
  assert.equal(clock.size(), 0);
  player.play();
  assert.equal(player.getState().playing, false);
  assert.equal(clock.size(), 0);
});

function installHistoryDom() {
  class FakeNode {
    constructor(tag, ns = "") {
      this.tagName = String(tag || "").toUpperCase();
      this.namespaceURI = ns;
      this.children = [];
      this.attrs = {};
      this.dataset = {};
      this.style = {};
      this.hidden = false;
      this.disabled = false;
      this.textContent = "";
      this.id = "";
      this.className = "";
      this.parentNode = null;
      this.listeners = {};
      const self = this;
      this.classList = {
        add(...names) {
          const set = new Set(String(self.className || "").split(/\s+/).filter(Boolean));
          names.forEach((name) => set.add(name));
          self.className = [...set].join(" ");
        },
        remove(...names) {
          const set = new Set(String(self.className || "").split(/\s+/).filter(Boolean));
          names.forEach((name) => set.delete(name));
          self.className = [...set].join(" ");
        },
        toggle(name, force) {
          const has = String(self.className || "").split(/\s+/).includes(name);
          const next = force == null ? !has : Boolean(force);
          if (next) this.add(name);
          else this.remove(name);
          return next;
        },
      };
    }
    get firstChild() {
      return this.children[0] || null;
    }
    setAttribute(key, value) {
      this.attrs[key] = String(value);
      if (key === "id") this.id = String(value);
      if (key === "class") this.className = String(value);
    }
    getAttribute(key) {
      return Object.hasOwn(this.attrs, key) ? this.attrs[key] : null;
    }
    hasAttribute(key) {
      return Object.hasOwn(this.attrs, key);
    }
    append(...nodes) {
      nodes.forEach((node) => {
        if (!node) return;
        node.parentNode = this;
        this.children.push(node);
      });
    }
    removeChild(node) {
      this.children = this.children.filter((child) => child !== node);
      node.parentNode = null;
      return node;
    }
    replaceChildren() {
      this.children = [];
    }
    addEventListener(type, fn) {
      this.listeners[type] = this.listeners[type] || [];
      this.listeners[type].push(fn);
    }
    removeEventListener(type, fn) {
      this.listeners[type] = (this.listeners[type] || []).filter((item) => item !== fn);
    }
    contains(node) {
      if (node === this) return true;
      return this.children.some((child) => child.contains(node));
    }
    closest(selector) {
      let node = this;
      while (node) {
        if (selector === "[data-ha-action]" && node.dataset && node.dataset.haAction) return node;
        if (selector.startsWith(".") && String(node.className || "").split(/\s+/).includes(selector.slice(1))) return node;
        node = node.parentNode;
      }
      return null;
    }
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    }
    querySelectorAll(selector) {
      const out = [];
      const walk = (node) => {
        if (selector.startsWith(".") && String(node.className || "").split(/\s+/).includes(selector.slice(1))) out.push(node);
        if (selector.startsWith("#") && node.id === selector.slice(1)) out.push(node);
        node.children.forEach(walk);
      };
      this.children.forEach(walk);
      return out;
    }
  }
  globalThis.document = {
    createElement(tag) {
      return new FakeNode(tag);
    },
    createElementNS(ns, tag) {
      return new FakeNode(tag, ns);
    },
    getElementById() {
      return null;
    },
  };
  return FakeNode;
}

test("history player keeps the same SVG node across same-scene ticks", () => {
  installHistoryDom();
  const script = HistoryScripts.getScript("jptw");
  const clock = historyFakeClock();
  const host = document.createElement("section");
  const mounted = HistoryAnim.mount(host, {
    script,
    clock: {
      setIntervalFn: clock.setIntervalFn,
      clearIntervalFn: clock.clearIntervalFn,
      tickMs: 100,
    },
  });
  assert.equal(Boolean(mounted), true);
  const stage = host.querySelector(".ha-stage");
  const svgNodeBefore = stage.firstChild;
  assert.equal(Boolean(svgNodeBefore), true);
  mounted.controller.play();
  clock.flush(8);
  const svgNodeAfter = stage.firstChild;
  assert.equal(svgNodeBefore === svgNodeAfter, true);
  assert.equal(mounted.controller.getState().elapsedMs, 800);
  mounted.controller.jump(1);
  assert.equal(stage.firstChild === svgNodeBefore, false);
  HistoryAnim.unmount();
});

test("history mount rejects empty scenes and svg attrs stay allowlisted", () => {
  installHistoryDom();
  const host = document.createElement("section");
  assert.equal(HistoryAnim.mount(host, { script: { unit: "jptw", scenes: [] } }), null);
  const svg = HistoryAnim.renderSceneSvg({
    title: "安全檢查",
    visual: {
      viewBox: "0 0 640 340",
      nodes: [{ tag: "rect", attrs: { x: "0", y: "0", width: "10", height: "10", onclick: "alert(1)", href: "javascript:alert(1)" } }],
    },
  });
  const rect = svg.children.find((node) => node.tagName === "RECT");
  assert.equal(rect.getAttribute("onclick"), null);
  assert.equal(rect.getAttribute("href"), null);
  assert.equal(rect.getAttribute("x"), "0");
});

const HISTORY_ALLOWED_TAGS = new Set([
  "svg", "g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon",
  "text", "tspan", "defs", "marker", "linearGradient", "stop", "title",
]);
const HISTORY_ALLOWED_ATTRS = new Set([
  "id", "class", "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry",
  "width", "height", "d", "points", "transform", "viewBox", "role", "focusable",
  "fill", "stroke", "marker-end", "markerWidth", "markerHeight", "refX", "refY",
  "orient", "aria-hidden", "aria-label",
]);
const HISTORY_INTERNAL_SVG_URL = /^url\(\s*#[A-Za-z_][A-Za-z0-9_-]*\s*\)$/i;

function walkHistorySpec(spec, visit) {
  if (!spec || typeof spec !== "object") return;
  visit(spec);
  (spec.children || []).forEach((child) => walkHistorySpec(child, visit));
}

function walkHistoryDom(node, visit) {
  if (!node) return;
  visit(node);
  (node.children || []).forEach((child) => walkHistoryDom(child, visit));
}

test("five Taiwan history scripts keep complete five-scene structure", () => {
  const expected = {
    indig: ["長濱", "大坌坑", "十三行", "平埔", "南島"],
    earlytw: ["大航海", "熱蘭遮", "郭懷一", "鹿耳門", "澎湖"],
    qingtw: ["臺灣府", "八堡圳", "開港", "牡丹社", "馬關"],
    jptw: ["割臺", "殖民經濟", "嘉南大圳", "皇民化", "終戰"],
    postwar: ["二二八", "耕者有其田", "十大建設", "解嚴", "科學園區"],
  };
  for (const [unitId, needles] of Object.entries(expected)) {
    const script = HistoryScripts.getScript(unitId);
    assert.equal(Boolean(script), true, unitId);
    assert.equal(script.unit, unitId);
    assert.equal(script.scenes.length, 5, unitId);
    assert.equal(HistoryScripts.totalDurationSec(script), 60, unitId);
    const packed = JSON.stringify(script);
    needles.forEach((needle) => {
      assert.equal(packed.includes(needle), true, `${unitId} ${needle}`);
    });
    script.scenes.forEach((scene, index) => {
      assert.equal(scene.id, index + 1, `${unitId} id`);
      assert.equal(typeof scene.yearLabel, "string");
      assert.equal(scene.yearLabel.trim().length > 0, true, `${unitId} yearLabel`);
      assert.equal(typeof scene.title, "string");
      assert.equal(scene.title.trim().length > 0, true);
      assert.equal(typeof scene.caption, "string");
      assert.equal(scene.caption.trim().length >= 40, true, `${unitId} caption`);
      assert.equal(typeof scene.narration, "string");
      assert.equal(scene.narration.trim().length >= 36, true, `${unitId} narration short`);
      assert.equal(scene.narration.trim().length <= 96, true, `${unitId} narration long`);
      assert.equal(scene.durationSec, 12);
      assert.equal(scene.durationMs, 12000);
      assert.equal(Array.isArray(scene.legend) && scene.legend.length >= 3, true);
      assert.equal(scene.visual.viewBox, "0 0 640 340");
      assert.equal(Array.isArray(scene.visual.nodes) && scene.visual.nodes.length >= 12, true);
      const packedScene = JSON.stringify(scene.visual);
      assert.equal(packedScene.includes("ha-ocean"), true);
      assert.equal(packedScene.includes("ha-compass"), true);
      assert.equal(packedScene.includes("中央山脈"), true);
      assert.equal(packedScene.includes("ha-land-name"), true);
      walkHistorySpec({ tag: "svg", children: scene.visual.nodes }, (spec) => {
        if (!spec.tag) return;
        assert.equal(HISTORY_ALLOWED_TAGS.has(spec.tag), true, `${unitId} tag ${spec.tag}`);
        Object.entries(spec.attrs || {}).forEach(([key, value]) => {
          assert.equal(HISTORY_ALLOWED_ATTRS.has(key), true, `${unitId} attr ${key}`);
          const text = String(value);
          if (/url\(/i.test(text)) {
            assert.equal(HISTORY_INTERNAL_SVG_URL.test(text.trim()), true, `${unitId} ${text}`);
          }
        });
      });
    });
  }
  const postwar = HistoryScripts.getScript("postwar").scenes[0];
  assert.equal(postwar.caption.includes("一九四九年五月頒布戒嚴令，年底政府遷臺"), true);
  assert.equal(postwar.narration.includes("一九四九年五月頒布戒嚴令，年底政府遷臺"), true);
});

test("four China history scripts keep complete five-scene structure", () => {
  const expected = {
    earlycn: ["商周", "商鞅", "郡縣", "張騫", "蔡倫", "前1600"],
    midcn: ["三國", "永嘉", "大運河", "遣唐使", "安史"],
    latecn: ["交子", "澶淵", "鄭和", "改土歸流", "利瑪竇"],
    moderncn: ["鴉片", "甲午", "武昌", "五四", "七七"],
  };
  for (const [unitId, needles] of Object.entries(expected)) {
    const script = HistoryScripts.getScript(unitId);
    assert.equal(Boolean(script), true, unitId);
    assert.equal(script.unit, unitId);
    assert.equal(script.scenes.length, 5, unitId);
    assert.equal(HistoryScripts.totalDurationSec(script), 60, unitId);
    const packed = JSON.stringify(script);
    needles.forEach((needle) => {
      assert.equal(packed.includes(needle), true, `${unitId} ${needle}`);
    });
    script.scenes.forEach((scene, index) => {
      assert.equal(scene.id, index + 1, `${unitId} id`);
      assert.equal(typeof scene.yearLabel, "string");
      assert.equal(scene.yearLabel.trim().length > 0, true, `${unitId} yearLabel`);
      assert.equal(typeof scene.title, "string");
      assert.equal(scene.title.trim().length > 0, true);
      assert.equal(typeof scene.caption, "string");
      assert.equal(scene.caption.trim().length >= 40, true, `${unitId} caption`);
      assert.equal(typeof scene.narration, "string");
      assert.equal(scene.narration.trim().length >= 45, true, `${unitId} narration short`);
      assert.equal(scene.narration.trim().length <= 60, true, `${unitId} narration long`);
      assert.equal(scene.durationSec, 12);
      assert.equal(scene.durationMs, 12000);
      assert.equal(Array.isArray(scene.legend) && scene.legend.length >= 3, true);
      assert.equal(scene.visual.viewBox, "0 0 640 340");
      assert.equal(Array.isArray(scene.visual.nodes) && scene.visual.nodes.length >= 12, true);
      const packedScene = JSON.stringify(scene.visual);
      assert.equal(packedScene.includes("ha-ocean"), true);
      assert.equal(packedScene.includes("ha-compass"), true);
      assert.equal(packedScene.includes("黃河"), true);
      assert.equal(packedScene.includes("長江"), true);
      assert.equal(packedScene.includes("河西走廊"), true);
      assert.equal(packedScene.includes("ha-land-name"), true);
      walkHistorySpec({ tag: "svg", children: scene.visual.nodes }, (spec) => {
        if (!spec.tag) return;
        assert.equal(HISTORY_ALLOWED_TAGS.has(spec.tag), true, `${unitId} tag ${spec.tag}`);
        Object.entries(spec.attrs || {}).forEach(([key, value]) => {
          assert.equal(HISTORY_ALLOWED_ATTRS.has(key), true, `${unitId} attr ${key}`);
          const text = String(value);
          assert.equal(text.includes("\\"), false, `${unitId} backslash ${text}`);
          if (/url\(/i.test(text)) {
            assert.equal(HISTORY_INTERNAL_SVG_URL.test(text.trim()), true, `${unitId} ${text}`);
          }
        });
      });
    });
  }
  const earlycn = HistoryScripts.getScript("earlycn");
  assert.equal(earlycn.scenes[0].era.includes("前2070"), false);
  assert.equal(earlycn.scenes[4].caption.includes("漢代的史記與漢書"), true);
  assert.equal(earlycn.scenes[4].narration.includes("漢代史記與漢書"), true);
  assert.equal(earlycn.scenes[4].caption.includes("司馬遷"), false);
  const moderncnJiawu = JSON.stringify(HistoryScripts.getScript("moderncn").scenes[1].visual);
  assert.equal(moderncnJiawu.includes("M536 70 C 500 78, 456 96, 404 118"), true);
});

test("three world history scripts keep complete five-scene structure", () => {
  const expected = {
    ancworld: ["漢摩拉比", "尼羅河", "種姓", "亞歷山大", "君士坦丁堡", "麥加", "十字軍", "前3500"],
    modworld: ["文藝復興", "1517", "哥倫布", "三角貿易", "1776", "工業革命", "新帝國主義"],
    contemp: ["1914", "凡爾賽", "1939", "太平洋", "北約", "鐵幕", "古巴", "柏林", "1991"],
  };
  let sceneCount = 0;
  for (const [unitId, needles] of Object.entries(expected)) {
    const script = HistoryScripts.getScript(unitId);
    assert.equal(Boolean(script), true, unitId);
    assert.equal(script.unit, unitId);
    assert.equal(script.scenes.length, 5, unitId);
    assert.equal(HistoryScripts.totalDurationSec(script), 60, unitId);
    const packed = JSON.stringify(script);
    needles.forEach((needle) => {
      assert.equal(packed.includes(needle), true, `${unitId} ${needle}`);
    });
    script.scenes.forEach((scene, index) => {
      sceneCount += 1;
      assert.equal(scene.id, index + 1, `${unitId} id`);
      assert.equal(typeof scene.yearLabel, "string");
      assert.equal(scene.yearLabel.trim().length > 0, true, `${unitId} yearLabel`);
      assert.equal(typeof scene.title, "string");
      assert.equal(scene.title.trim().length > 0, true);
      assert.equal(typeof scene.caption, "string");
      assert.equal(scene.caption.trim().length >= 40, true, `${unitId} caption`);
      assert.equal(typeof scene.narration, "string");
      assert.equal(scene.narration.trim().length >= 45, true, `${unitId} narration short`);
      assert.equal(scene.narration.trim().length <= 60, true, `${unitId} narration long`);
      assert.equal(scene.durationSec, 12);
      assert.equal(scene.durationMs, 12000);
      assert.equal(Array.isArray(scene.legend) && scene.legend.length >= 3, true);
      assert.equal(scene.visual.viewBox, "0 0 640 340");
      assert.equal(Array.isArray(scene.visual.nodes) && scene.visual.nodes.length >= 12, true);
      const packedScene = JSON.stringify(scene.visual);
      assert.equal(packedScene.includes("ha-ocean"), true);
      assert.equal(packedScene.includes("ha-compass"), true);
      assert.equal(packedScene.includes("ha-land-name"), true);
      walkHistorySpec({ tag: "svg", children: scene.visual.nodes }, (spec) => {
        if (!spec.tag) return;
        assert.equal(HISTORY_ALLOWED_TAGS.has(spec.tag), true, `${unitId} tag ${spec.tag}`);
        Object.entries(spec.attrs || {}).forEach(([key, value]) => {
          assert.equal(HISTORY_ALLOWED_ATTRS.has(key), true, `${unitId} attr ${key}`);
          const text = String(value);
          assert.equal(text.includes("\\"), false, `${unitId} backslash ${text}`);
          if (/url\(/i.test(text)) {
            assert.equal(HISTORY_INTERNAL_SVG_URL.test(text.trim()), true, `${unitId} ${text}`);
          }
        });
      });
    });
  }
  assert.equal(sceneCount, 15);
  const historyUnits = ["indig", "ancworld", "earlycn", "midcn", "latecn", "modworld", "earlytw", "qingtw", "moderncn", "jptw", "contemp", "postwar"];
  assert.equal(historyUnits.every((unitId) => HistoryScripts.hasHistoryScript(unitId)), true);
  assert.equal(historyUnits.reduce((sum, unitId) => sum + HistoryScripts.getScript(unitId).scenes.length, 0), 60);

  const alex = JSON.stringify(HistoryScripts.getScript("ancworld").scenes[1].visual);
  assert.equal(alex.includes("M264 108 C 300 104, 340 112, 372 128 S 410 150, 426 168"), true);
  const crusade = JSON.stringify(HistoryScripts.getScript("ancworld").scenes[4].visual);
  assert.equal(crusade.includes("M200 78 C 228 88, 260 104, 296 122"), true);
  const columbus = JSON.stringify(HistoryScripts.getScript("modworld").scenes[1].visual);
  assert.equal(columbus.includes("M268 100 C 238 108, 208 118, 186 124"), true);
  assert.equal(columbus.includes("scale(-1 1)"), true);
  const triangle = columbus;
  assert.equal(triangle.includes("M270 108 C 274 130, 276 150, 280 164"), true);
  assert.equal(triangle.includes("M276 166 C 238 174, 208 168, 186 158"), true);
  assert.equal(triangle.includes("M188 140 C 218 112, 248 98, 268 94"), true);

  const eurasia = JSON.stringify(HistoryScripts.getScript("ancworld").scenes[0].visual);
  assert.equal(eurasia.includes("兩河"), true);
  assert.equal(eurasia.includes("埃及"), true);
  assert.equal(eurasia.includes("尼羅河"), true);
  const indiaScene = JSON.stringify(HistoryScripts.getScript("ancworld").scenes[1].visual);
  assert.equal(indiaScene.includes("希臘"), true);
  assert.equal(indiaScene.includes("印度"), true);
  const romeScene = JSON.stringify(HistoryScripts.getScript("ancworld").scenes[2].visual);
  assert.equal(romeScene.includes("羅馬"), true);
  assert.equal(romeScene.includes("君士坦丁堡"), true);
  const islamScene = JSON.stringify(HistoryScripts.getScript("ancworld").scenes[3].visual);
  assert.equal(islamScene.includes("麥加"), true);
  const coldwar = JSON.stringify(HistoryScripts.getScript("contemp").scenes[2].visual);
  assert.equal(coldwar.includes("柏林"), true);
  assert.equal(coldwar.includes("莫斯科"), true);
  const hotspots = JSON.stringify(HistoryScripts.getScript("contemp").scenes[3].visual);
  assert.equal(hotspots.includes("朝鮮"), true);
  assert.equal(hotspots.includes("越南"), true);
  assert.equal(hotspots.includes("古巴"), true);
});

test("all twelve history units cover sixty original scenes", () => {
  const historyUnits = ["indig", "earlytw", "qingtw", "jptw", "postwar", "earlycn", "midcn", "latecn", "moderncn", "ancworld", "modworld", "contemp"];
  const units = HistoryScripts.listScriptUnits();
  assert.equal(historyUnits.length, 12);
  assert.equal(units.length, 20);
  const historyScenes = historyUnits.flatMap((unitId) => HistoryScripts.getScript(unitId).scenes);
  assert.equal(historyScenes.length, 60);
  const scenes = units.flatMap((unitId) => HistoryScripts.getScript(unitId).scenes);
  assert.equal(scenes.length, 100);
  scenes.forEach((scene) => {
    assert.equal(scene.visual.viewBox, "0 0 640 340");
    assert.equal(typeof scene.narration, "string");
    assert.equal(scene.narration.trim().length >= 36, true);
  });
});

const HISTORY_PANEL_CLASS = /\b(ha-note|ha-icon-card|ha-mono|ha-mobil|ha-civic|ha-finale)\b/;

function parseHistoryTranslate(transform) {
  const match = String(transform || "").match(/translate\(\s*([-\d.]+)[,\s]+([-\d.]+)\s*\)/);
  return match ? { x: Number(match[1]), y: Number(match[2]) } : { x: 0, y: 0 };
}

function historyFontSize(className) {
  const cls = String(className || "");
  if (cls.includes("ha-card-label")) return 11;
  if (cls.includes("ha-land-name") || cls.includes("ha-city-label") || cls.includes("ha-compass-label")) return 16;
  return 13;
}

function estimateHistoryTextBox(spec, origin) {
  const cls = spec.className || "";
  const size = historyFontSize(cls);
  const text = String(spec.text || "");
  let width = 0;
  for (const ch of text) width += ch.charCodeAt(0) > 255 ? size : size * 0.62;
  const x = origin.x + Number(spec.attrs?.x || 0);
  const y = origin.y + Number(spec.attrs?.y || 0);
  const anchorMiddle = cls.includes("ha-card-label") || cls.includes("ha-compass-label");
  return {
    text,
    x: anchorMiddle ? x - width / 2 : x,
    y: y - size,
    w: Math.max(width, 1),
    h: size + 2,
    groupId: origin.groupId,
  };
}

function historyBoxesOverlap(a, b) {
  return !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
}

function collectHistoryLayout(spec, origin, texts, panels) {
  if (!spec || typeof spec !== "object") return;
  const shift = parseHistoryTranslate(spec.attrs?.transform);
  const next = {
    x: origin.x + shift.x,
    y: origin.y + shift.y,
    groupId: origin.groupId,
  };
  const cls = String(spec.className || "");
  if (HISTORY_PANEL_CLASS.test(cls)) {
    next.groupId = `${origin.groupId}/${cls}:${next.x},${next.y}`;
    const rect = (spec.children || []).find((child) => child && child.tag === "rect");
    if (rect) {
      panels.push({
        groupId: next.groupId,
        x: next.x + Number(rect.attrs?.x || 0),
        y: next.y + Number(rect.attrs?.y || 0),
        w: Number(rect.attrs?.width || 0),
        h: Number(rect.attrs?.height || 0),
      });
    }
  }
  if (spec.tag === "text") texts.push(estimateHistoryTextBox(spec, next));
  (spec.children || []).forEach((child) => collectHistoryLayout(child, next, texts, panels));
}

test("history map labels stay outside foreign info-card rectangles", () => {
  for (const unitId of HistoryScripts.listScriptUnits()) {
    const script = HistoryScripts.getScript(unitId);
    script.scenes.forEach((scene, index) => {
      const texts = [];
      const panels = [];
      collectHistoryLayout({ tag: "svg", children: scene.visual.nodes }, { x: 0, y: 0, groupId: "root" }, texts, panels);
      texts.forEach((text) => {
        panels.forEach((panel) => {
          if (text.groupId === panel.groupId || String(text.groupId).startsWith(`${panel.groupId}/`)) return;
          assert.equal(
            historyBoxesOverlap(text, panel),
            false,
            `${unitId} s${index + 1} label "${text.text}" hits card ${panel.x},${panel.y} ${panel.w}x${panel.h}`,
          );
        });
      });
    });
  }
});

test("history map labels do not overlap other scene text", () => {
  for (const unitId of HistoryScripts.listScriptUnits()) {
    const script = HistoryScripts.getScript(unitId);
    script.scenes.forEach((scene, index) => {
      const texts = [];
      const panels = [];
      collectHistoryLayout({ tag: "svg", children: scene.visual.nodes }, { x: 0, y: 0, groupId: "root" }, texts, panels);
      for (let i = 0; i < texts.length; i += 1) {
        for (let j = i + 1; j < texts.length; j += 1) {
          const left = texts[i];
          const right = texts[j];
          if (left.groupId !== "root" && left.groupId === right.groupId) continue;
          assert.equal(
            historyBoxesOverlap(left, right),
            false,
            `${unitId} s${index + 1} "${left.text}" overlaps "${right.text}"`,
          );
        }
      }
    });
  }
});

test("history svg url values allow only internal hash references", () => {
  installHistoryDom();
  const svg = HistoryAnim.renderSceneSvg({
    title: "url 檢查",
    visual: {
      viewBox: "0 0 640 340",
      nodes: [
        { tag: "path", attrs: { d: "M0 0 L10 10", "marker-end": "url(#ha-arrow)" } },
        { tag: "path", attrs: { d: "M0 0 L8 8", "marker-end": "url(https://evil.example/x)" } },
        { tag: "rect", attrs: { x: "0", y: "0", width: "4", height: "4", fill: "url(data:image/svg+xml,xxx)" } },
        { tag: "circle", attrs: { cx: "4", cy: "4", r: "2", fill: "URL(#SafeId)" } },
        { tag: "ellipse", attrs: { cx: "8", cy: "8", rx: "2", ry: "2", fill: "url( #ok_id )" } },
        { tag: "polygon", attrs: { points: "0,0 2,0 1,2", fill: "url(#bad id)" } },
      ],
    },
  });
  const paths = svg.children.filter((node) => node.tagName === "PATH");
  assert.equal(paths[0].getAttribute("marker-end"), "url(#ha-arrow)");
  assert.equal(paths[1].getAttribute("marker-end"), null);
  const rect = svg.children.find((node) => node.tagName === "RECT");
  const circle = svg.children.find((node) => node.tagName === "CIRCLE");
  const ellipse = svg.children.find((node) => node.tagName === "ELLIPSE");
  const polygon = svg.children.find((node) => node.tagName === "POLYGON");
  assert.equal(rect.getAttribute("fill"), null);
  assert.equal(circle.getAttribute("fill"), "URL(#SafeId)");
  assert.equal(ellipse.getAttribute("fill"), "url( #ok_id )");
  assert.equal(polygon.getAttribute("fill"), null);
});

test("history svg attrs reject backslash escape sequences", () => {
  installHistoryDom();
  const svg = HistoryAnim.renderSceneSvg({
    title: "反斜線檢查",
    visual: {
      viewBox: "0 0 640 340",
      nodes: [
        { tag: "path", attrs: { d: "M0 0 L10 10", "marker-end": "url(#ha-arrow)" } },
        { tag: "path", attrs: { d: "M0 0 L8 8", "marker-end": "url(#ha-arrow\\)" } },
        { tag: "rect", attrs: { x: "0", y: "0", width: "4", height: "4", fill: "url(#ok\\id)" } },
        { tag: "circle", attrs: { cx: "4", cy: "4", r: "2", fill: "\\75 rl(#x)" } },
        { tag: "ellipse", attrs: { cx: "8", cy: "8", rx: "2", ry: "2", stroke: "#fff\\" } },
        { tag: "polygon", attrs: { points: "0,0 2,0 1,2", transform: "translate(1\\,2)" } },
      ],
    },
  });
  const paths = svg.children.filter((node) => node.tagName === "PATH");
  assert.equal(paths[0].getAttribute("marker-end"), "url(#ha-arrow)");
  assert.equal(paths[1].getAttribute("marker-end"), null);
  const rect = svg.children.find((node) => node.tagName === "RECT");
  const circle = svg.children.find((node) => node.tagName === "CIRCLE");
  const ellipse = svg.children.find((node) => node.tagName === "ELLIPSE");
  const polygon = svg.children.find((node) => node.tagName === "POLYGON");
  assert.equal(rect.getAttribute("fill"), null);
  assert.equal(circle.getAttribute("fill"), null);
  assert.equal(ellipse.getAttribute("stroke"), null);
  assert.equal(polygon.getAttribute("transform"), null);
  assert.equal(HistoryAnim.renderSceneSvg({
    title: "合法屬性",
    visual: {
      viewBox: "0 0 640 340",
      nodes: [{ tag: "rect", attrs: { x: "1", y: "2", width: "3", height: "4", fill: "#f0b45a" } }],
    },
  }).children.find((node) => node.tagName === "RECT").getAttribute("fill"), "#f0b45a");
});

function historyFakeTimeout() {
  let nextId = 1;
  const timers = new Map();
  return {
    setTimeoutFn(fn, ms) {
      const id = nextId;
      nextId += 1;
      timers.set(id, { fn, ms: Number(ms) || 0 });
      return id;
    },
    clearTimeoutFn(id) {
      timers.delete(id);
    },
    flushMs(limitMs) {
      for (const [id, timer] of [...timers.entries()]) {
        if (timer.ms <= limitMs) {
          timers.delete(id);
          timer.fn();
        }
      }
    },
    pending() {
      return [...timers.values()].map((timer) => timer.ms);
    },
    size() {
      return timers.size;
    },
  };
}

function createSpeechMock({ voices = [], autoEnd = false } = {}) {
  const spoken = [];
  const listeners = { voiceschanged: [] };
  let cancelCount = 0;
  const synth = {
    spoken,
    cancelCount() {
      return cancelCount;
    },
    speak(utterance) {
      spoken.push(utterance);
      if (autoEnd && utterance && typeof utterance.onend === "function") utterance.onend();
    },
    cancel() {
      cancelCount += 1;
    },
    getVoices() {
      return voices;
    },
    addEventListener(type, fn) {
      listeners[type] = listeners[type] || [];
      listeners[type].push(fn);
    },
    removeEventListener(type, fn) {
      listeners[type] = (listeners[type] || []).filter((item) => item !== fn);
    },
    listenerCount(type) {
      return (listeners[type] || []).length;
    },
    setVoices(next) {
      voices = next;
    },
    emitVoicesChanged() {
      (listeners.voiceschanged || []).forEach((fn) => fn());
    },
  };
  class FakeUtterance {
    constructor(text) {
      this.text = text;
      this.lang = "";
      this.voice = null;
      this.onend = null;
      this.onerror = null;
    }
  }
  return { synth, Utterance: FakeUtterance };
}

function installHistoryWindow() {
  const listeners = {};
  const win = {
    addEventListener(type, fn) {
      listeners[type] = listeners[type] || [];
      listeners[type].push(fn);
    },
    removeEventListener(type, fn) {
      listeners[type] = (listeners[type] || []).filter((item) => item !== fn);
    },
    listenerCount(type) {
      return (listeners[type] || []).length;
    },
    dispatch(type) {
      (listeners[type] || []).forEach((fn) => fn({ type }));
    },
    matchMedia() {
      return { matches: false };
    },
  };
  globalThis.window = win;
  return win;
}

function clickHistoryAction(host, action, scene) {
  const match = host.querySelectorAll("[data-ha-action]").find((node) => {
    if (node.dataset.haAction !== action) return false;
    if (scene == null) return true;
    return String(node.dataset.scene) === String(scene);
  }) || [...(function walk(node, out = []) {
    if (node.dataset && node.dataset.haAction === action) {
      if (scene == null || String(node.dataset.scene) === String(scene)) out.push(node);
    }
    (node.children || []).forEach((child) => walk(child, out));
    return out;
  }(host))][0];
  assert.equal(Boolean(match), true, `missing action ${action}`);
  const event = { target: match };
  (host.listeners.click || []).forEach((fn) => fn(event));
  return match;
}

test("history narration voice priority prefers zh-TW then zh and sets utterance lang", () => {
  const voices = [
    { lang: "en-US", name: "English" },
    { lang: "zh-CN", name: "Mandarin CN" },
    { lang: "ZH_TW", name: "Taiwan exact" },
    { lang: "zh-HK", name: "Cantonese" },
  ];
  assert.equal(HistoryAnim.pickNarrationVoice(voices).name, "Taiwan exact");
  assert.equal(HistoryAnim.pickNarrationVoice([{ lang: "zh-CN", name: "CN" }, { lang: "en-US", name: "EN" }]).name, "CN");
  assert.equal(HistoryAnim.pickNarrationVoice([{ lang: "en-US", name: "EN" }]), null);
  assert.equal(HistoryAnim.speechSafetyMs(12000), 22000);
  assert.equal(HistoryAnim.speechSafetyMs(8000), 20000);

  const script = HistoryScripts.getScript("jptw");
  const clock = historyFakeClock();
  const timeouts = historyFakeTimeout();
  const speech = createSpeechMock({ voices });
  const player = HistoryAnim.createController(script, {
    setIntervalFn: clock.setIntervalFn,
    clearIntervalFn: clock.clearIntervalFn,
    setTimeoutFn: timeouts.setTimeoutFn,
    clearTimeoutFn: timeouts.clearTimeoutFn,
    tickMs: 100,
    speechSynthesis: speech.synth,
    SpeechSynthesisUtterance: speech.Utterance,
  });
  assert.equal(player.getState().playing, false);
  assert.equal(speech.synth.spoken.length, 0);
  player.play();
  assert.equal(speech.synth.spoken.length, 1);
  assert.equal(speech.synth.spoken[0].lang, "zh-TW");
  assert.equal(speech.synth.spoken[0].voice.name, "Taiwan exact");
  assert.equal(speech.synth.spoken[0].text, script.scenes[0].narration);
  player.destroy();
});

test("history narration falls back when a scene omits narration and degrades without speech", () => {
  const script = HistoryScripts.getScript("jptw");
  for (const scene of script.scenes) {
    assert.equal(typeof scene.narration, "string");
    assert.equal(scene.narration.trim().length > 0, true);
  }
  assert.equal(
    HistoryScripts.sceneNarrationText({ title: "割臺與初期統治", summary: "清廷簽下馬關條約。" }),
    "割臺與初期統治。清廷簽下馬關條約。",
  );
  assert.equal(
    HistoryAnim.sceneNarrationText({ title: "殖民經濟", caption: "糖米輸出。" }),
    "殖民經濟。糖米輸出。",
  );

  const silent = HistoryAnim.createController(script, {
    speechSynthesis: null,
    SpeechSynthesisUtterance: null,
  });
  assert.equal(silent.getState().narrationSupported, false);
  assert.equal(silent.getState().narrationEnabled, false);
  silent.play();
  assert.equal(silent.getState().playing, true);
  silent.next();
  assert.equal(silent.getState().sceneIndex, 1);
  silent.destroy();
});

test("history play speaks, manual scene changes cancel then speak, mute cancels immediately", () => {
  const script = HistoryScripts.getScript("jptw");
  const clock = historyFakeClock();
  const timeouts = historyFakeTimeout();
  const speech = createSpeechMock({
    voices: [{ lang: "zh-TW", name: "Meijia" }],
  });
  const player = HistoryAnim.createController(script, {
    setIntervalFn: clock.setIntervalFn,
    clearIntervalFn: clock.clearIntervalFn,
    setTimeoutFn: timeouts.setTimeoutFn,
    clearTimeoutFn: timeouts.clearTimeoutFn,
    tickMs: 100,
    speechSynthesis: speech.synth,
    SpeechSynthesisUtterance: speech.Utterance,
  });

  player.play();
  assert.equal(speech.synth.spoken.at(-1).text, script.scenes[0].narration);
  const afterPlayCancels = speech.synth.cancelCount();

  player.next();
  assert.equal(player.getState().sceneIndex, 1);
  assert.equal(speech.synth.cancelCount() > afterPlayCancels, true);
  assert.equal(speech.synth.spoken.at(-1).text, script.scenes[1].narration);

  player.prev();
  assert.equal(speech.synth.spoken.at(-1).text, script.scenes[0].narration);

  player.jump(3);
  assert.equal(player.getState().sceneIndex, 3);
  assert.equal(speech.synth.spoken.at(-1).text, script.scenes[3].narration);

  const beforeMute = speech.synth.cancelCount();
  player.setNarrationEnabled(false);
  assert.equal(speech.synth.cancelCount() > beforeMute, true);
  assert.equal(player.getState().narrationEnabled, false);
  const spokenAfterMute = speech.synth.spoken.length;
  player.next();
  assert.equal(speech.synth.spoken.length, spokenAfterMute);

  player.setNarrationEnabled(true);
  assert.equal(player.getState().playing, true);
  assert.equal(speech.synth.spoken.at(-1).text, script.scenes[4].narration);
  player.destroy();
});

test("history auto-advance waits for duration and speech end, then safety timeout", () => {
  const script = HistoryScripts.getScript("jptw");
  const clock = historyFakeClock();
  const timeouts = historyFakeTimeout();
  const speech = createSpeechMock({
    voices: [{ lang: "zh-TW", name: "Meijia" }],
  });
  const player = HistoryAnim.createController(script, {
    setIntervalFn: clock.setIntervalFn,
    clearIntervalFn: clock.clearIntervalFn,
    setTimeoutFn: timeouts.setTimeoutFn,
    clearTimeoutFn: timeouts.clearTimeoutFn,
    tickMs: 100,
    speechSynthesis: speech.synth,
    SpeechSynthesisUtterance: speech.Utterance,
  });

  player.play();
  const first = speech.synth.spoken[0];
  clock.flush(120);
  assert.equal(player.getState().sceneIndex, 0);
  assert.equal(player.getState().elapsedMs, 12000);
  first.onend();
  assert.equal(player.getState().sceneIndex, 1);

  const second = speech.synth.spoken.at(-1);
  second.onend();
  clock.flush(120);
  assert.equal(player.getState().sceneIndex, 2);

  clock.flush(120);
  assert.equal(player.getState().sceneIndex, 2);
  timeouts.flushMs(22000);
  assert.equal(player.getState().sceneIndex, 3);
  player.destroy();
  assert.equal(clock.size(), 0);
  assert.equal(timeouts.size(), 0);
});

test("history pause destroy pagehide beforeunload cancel speech and ignore stale callbacks", () => {
  installHistoryDom();
  const win = installHistoryWindow();
  const script = HistoryScripts.getScript("jptw");
  const clock = historyFakeClock();
  const timeouts = historyFakeTimeout();
  const speech = createSpeechMock({
    voices: [{ lang: "zh-TW", name: "Meijia" }],
  });
  const host = document.createElement("section");
  const mounted = HistoryAnim.mount(host, {
    script,
    window: win,
    speechSynthesis: speech.synth,
    SpeechSynthesisUtterance: speech.Utterance,
    clock: {
      setIntervalFn: clock.setIntervalFn,
      clearIntervalFn: clock.clearIntervalFn,
      setTimeoutFn: timeouts.setTimeoutFn,
      clearTimeoutFn: timeouts.clearTimeoutFn,
      tickMs: 100,
    },
  });
  assert.equal(speech.synth.spoken.length, 0);
  const narrateBtn = clickHistoryAction(host, "play");
  assert.equal(speech.synth.spoken.length, 1);
  const stale = speech.synth.spoken[0];
  const beforePause = speech.synth.cancelCount();
  clickHistoryAction(host, "play");
  assert.equal(mounted.controller.getState().playing, false);
  assert.equal(speech.synth.cancelCount() > beforePause, true);
  stale.onend();
  clock.flush(20);
  assert.equal(mounted.controller.getState().sceneIndex, 0);

  mounted.controller.play();
  clock.flush(120);
  const live = speech.synth.spoken.at(-1);
  const beforeHide = speech.synth.cancelCount();
  win.dispatch("pagehide");
  assert.equal(speech.synth.cancelCount() > beforeHide, true);
  assert.equal(mounted.controller.getState().playing, false);
  assert.equal(mounted.controller.hasTimer(), false);
  assert.equal(mounted.controller.hasSafetyTimer(), false);
  live.onend();
  clock.flush(20);
  assert.equal(mounted.controller.getState().sceneIndex, 0);
  assert.equal(mounted.controller.getState().playing, false);

  const beforeUnload = speech.synth.cancelCount();
  win.dispatch("beforeunload");
  assert.equal(speech.synth.cancelCount() > beforeUnload, true);

  const beforeDestroy = speech.synth.cancelCount();
  HistoryAnim.unmount();
  assert.equal(speech.synth.cancelCount() > beforeDestroy, true);
  assert.equal(win.listenerCount("pagehide"), 0);
  assert.equal(win.listenerCount("beforeunload"), 0);
  assert.equal(speech.synth.listenerCount("voiceschanged"), 0);
  live.onerror();
  assert.equal(mounted.controller.getState().sceneIndex, 0);
  assert.equal(Boolean(narrateBtn), true);
});

test("history narration toggle button mounts with aria state and unsupported fallback", () => {
  installHistoryDom();
  const script = HistoryScripts.getScript("jptw");
  const speech = createSpeechMock({ voices: [{ lang: "zh-TW", name: "Meijia" }] });
  const host = document.createElement("section");
  HistoryAnim.mount(host, {
    script,
    speechSynthesis: speech.synth,
    SpeechSynthesisUtterance: speech.Utterance,
    reducedMotion: true,
  });
  const onBtn = host.querySelector(".ha-narrate");
  assert.equal(onBtn.textContent, "🔊 旁白：開");
  assert.equal(onBtn.getAttribute("aria-pressed"), "true");
  assert.equal(onBtn.disabled, false);
  clickHistoryAction(host, "narrate");
  assert.equal(onBtn.textContent, "🔇 旁白：關");
  assert.equal(onBtn.getAttribute("aria-pressed"), "false");
  HistoryAnim.unmount();

  const silentHost = document.createElement("section");
  HistoryAnim.mount(silentHost, {
    script,
    speechSynthesis: null,
    SpeechSynthesisUtterance: null,
    reducedMotion: true,
  });
  const silentBtn = silentHost.querySelector(".ha-narrate");
  assert.equal(silentBtn.disabled, true);
  assert.equal(silentBtn.getAttribute("aria-pressed"), "false");
  assert.equal(silentBtn.textContent.includes("不支援語音"), true);
  HistoryAnim.unmount();
});

test("history mute while waiting for speech lets duration advance resume", () => {
  const script = HistoryScripts.getScript("jptw");
  const clock = historyFakeClock();
  const timeouts = historyFakeTimeout();
  const speech = createSpeechMock({ voices: [{ lang: "zh-TW", name: "Meijia" }] });
  const player = HistoryAnim.createController(script, {
    setIntervalFn: clock.setIntervalFn,
    clearIntervalFn: clock.clearIntervalFn,
    setTimeoutFn: timeouts.setTimeoutFn,
    clearTimeoutFn: timeouts.clearTimeoutFn,
    tickMs: 100,
    speechSynthesis: speech.synth,
    SpeechSynthesisUtterance: speech.Utterance,
  });
  player.play();
  clock.flush(120);
  assert.equal(player.getState().sceneIndex, 0);
  player.setNarrationEnabled(false);
  assert.equal(player.getState().sceneIndex, 1);
  clock.flush(120);
  assert.equal(player.getState().sceneIndex, 2);
  player.destroy();
});

test("gov civics pilot script has five original scenes with panel metadata", () => {
  const script = HistoryScripts.getScript("gov");
  assert.equal(Boolean(script), true);
  assert.equal(script.unit, "gov");
  assert.equal(script.title, "民主政治與政府");
  assert.equal(script.panelTitle, "1 分鐘看懂這個公民概念");
  assert.equal(script.domain, "civics");
  assert.equal(script.scenes.length, 5);
  assert.equal(HistoryScripts.totalDurationSec(script), 60);
  assert.equal(SOCIAL_UNITS.gov, "民主政治與政府");
  assert.equal(SOCIAL_DOMAIN.gov, "公民");
  const packed = JSON.stringify(script);
  ["主權在民", "五權分立", "不信任案", "覆議", "均權制度", "利益團體", "公民投票", "二分之一以上"].forEach((needle) => {
    assert.equal(packed.includes(needle), true, needle);
  });
  assert.equal(packed.includes("過半"), false);
  assert.equal(script.scenes[2].narration.includes("二分之一以上"), true);
  assert.equal(script.scenes[2].narration.includes("過半"), false);
  assert.equal(JSON.stringify(script.scenes[2].visual).includes("二分之一以上維持"), true);
  assert.equal(JSON.stringify(script.scenes[3].visual).includes("M294 236 L 346 236"), true);
  assert.equal(JSON.stringify(script.scenes[3].visual).includes("M346 252 L 294 252"), true);
  script.scenes.forEach((scene, index) => {
    assert.equal(scene.id, index + 1);
    assert.equal(scene.durationSec, 12);
    assert.equal(scene.durationMs, 12000);
    assert.equal(typeof scene.summary, "string");
    assert.equal(scene.summary.length >= 40, true);
    assert.equal(typeof scene.narration, "string");
    assert.equal(scene.narration.trim().length >= 45, true);
    assert.equal(scene.narration.trim().length <= 60, true);
    assert.equal(Array.isArray(scene.keywords) && scene.keywords.length >= 4, true);
    assert.equal(scene.visual.viewBox, "0 0 640 340");
    assert.equal(Array.isArray(scene.visual.nodes) && scene.visual.nodes.length >= 12, true);
    const packedScene = JSON.stringify(scene.visual);
    assert.equal(packedScene.includes("ha-cv-canvas"), true);
    assert.equal(packedScene.includes("ha-civic"), true);
    assert.equal(packedScene.includes("ha-ocean"), false);
    assert.equal(packedScene.includes("ha-compass"), false);
    walkHistorySpec({ tag: "svg", children: scene.visual.nodes }, (spec) => {
      if (!spec.tag) return;
      assert.equal(HISTORY_ALLOWED_TAGS.has(spec.tag), true, `gov tag ${spec.tag}`);
      Object.entries(spec.attrs || {}).forEach(([key, value]) => {
        assert.equal(HISTORY_ALLOWED_ATTRS.has(key), true, `gov attr ${key}`);
        const text = String(value);
        assert.equal(text.includes("\\"), false, `gov backslash ${text}`);
        if (/url\(/i.test(text)) {
          assert.equal(HISTORY_INTERNAL_SVG_URL.test(text.trim()), true, `gov ${text}`);
        }
      });
    });
  });
  const jptw = HistoryScripts.getScript("jptw");
  assert.equal(jptw.panelTitle, undefined);
  assert.equal(jptw.domain, undefined);
});

test("civics animation mounts for all eight social cap civics units and stays off geography", () => {
  ["gov", "law", "econ", "rights", "culture", "family", "media", "intl"].forEach((unitId) => {
    assert.equal(HistoryScripts.getScript(unitId)?.unit, unitId, unitId);
    assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId }), true, unitId);
  });
  ["mapskill", "twland", "twclim", "twhuman", "cngeo", "wphys", "wregion", "whuman", "global"].forEach((unitId) => {
    assert.equal(HistoryScripts.getScript(unitId), null, unitId);
    assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId }), false, unitId);
  });
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "math", unitId: "gov" }), false);
  assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "math", unitId: "culture" }), false);
  assert.equal(HistoryAnim.shouldMount({ track: "game", subject: "social", unitId: "gov" }), false);
  assert.equal(HistoryAnim.shouldMount({ track: "papers", subject: "social", unitId: "gov" }), false);
  assert.equal(HistoryAnim.shouldMount({ track: "drill", subject: "social", unitId: "gov" }), false);
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.equal(html.includes("js/civics-scripts.js"), false);
  assert.equal(html.includes("id=\"site-footer\""), true);
});

test("history and civics panels keep distinct titles and domain markers", () => {
  installHistoryDom();
  const historyHost = document.createElement("section");
  HistoryAnim.mount(historyHost, { script: HistoryScripts.getScript("jptw") });
  assert.equal(historyHost.dataset.domain, "history");
  assert.equal(historyHost.querySelector(".ha-heading").textContent, "🎬 1 分鐘看懂這段歷史");
  HistoryAnim.unmount();

  const civicsHost = document.createElement("section");
  HistoryAnim.mount(civicsHost, { script: HistoryScripts.getScript("gov") });
  assert.equal(civicsHost.dataset.domain, "civics");
  assert.equal(civicsHost.dataset.unit, "gov");
  assert.equal(civicsHost.querySelector(".ha-heading").textContent, "🎬 1 分鐘看懂這個公民概念");
  assert.equal(civicsHost.querySelector(".ha-practice").textContent, "開始練本單元會考真題 ↓");
  HistoryAnim.unmount();
});

function civicsTextInsidePanel(text, panel, pad = 1) {
  return text.x >= panel.x + pad
    && text.y >= panel.y + pad
    && text.x + text.w <= panel.x + panel.w - pad
    && text.y + text.h <= panel.y + panel.h - pad;
}

test("gov civics node labels stay inside their cards and miss foreign cards", () => {
  const script = HistoryScripts.getScript("gov");
  script.scenes.forEach((scene, index) => {
    const texts = [];
    const panels = [];
    collectHistoryLayout({ tag: "svg", children: scene.visual.nodes }, { x: 0, y: 0, groupId: "root" }, texts, panels);
    texts.forEach((text) => {
      const owner = panels.find((panel) => text.groupId === panel.groupId || String(text.groupId).startsWith(`${panel.groupId}/`));
      if (owner) {
        assert.equal(
          civicsTextInsidePanel(text, owner, 0),
          true,
          `gov s${index + 1} "${text.text}" overflows its card ${owner.x},${owner.y} ${owner.w}x${owner.h}`,
        );
      }
      panels.forEach((panel) => {
        if (owner && panel.groupId === owner.groupId) return;
        assert.equal(
          historyBoxesOverlap(text, panel),
          false,
          `gov s${index + 1} "${text.text}" hits foreign card ${panel.x},${panel.y}`,
        );
      });
    });
    for (let i = 0; i < texts.length; i += 1) {
      for (let j = i + 1; j < texts.length; j += 1) {
        assert.equal(
          historyBoxesOverlap(texts[i], texts[j]),
          false,
          `gov s${index + 1} "${texts[i].text}" overlaps "${texts[j].text}"`,
        );
      }
    }
  });
});

function assertCivicsScriptShape(unitId, title, needles) {
  const script = HistoryScripts.getScript(unitId);
  assert.equal(Boolean(script), true, unitId);
  assert.equal(script.unit, unitId);
  assert.equal(script.title, title);
  assert.equal(script.panelTitle, "1 分鐘看懂這個公民概念");
  assert.equal(script.domain, "civics");
  assert.equal(script.scenes.length, 5);
  assert.equal(HistoryScripts.totalDurationSec(script), 60);
  assert.equal(SOCIAL_UNITS[unitId], title);
  assert.equal(SOCIAL_DOMAIN[unitId], "公民");
  const packed = JSON.stringify(script);
  needles.forEach((needle) => {
    assert.equal(packed.includes(needle), true, `${unitId} ${needle}`);
  });
  script.scenes.forEach((scene, index) => {
    assert.equal(scene.id, index + 1);
    assert.equal(scene.durationSec, 12);
    assert.equal(scene.durationMs, 12000);
    assert.equal(typeof scene.summary, "string");
    assert.equal(scene.summary.length >= 40, true);
    assert.equal(typeof scene.narration, "string");
    assert.equal(scene.narration.trim().length >= 45, true, `${unitId} s${index + 1} narration short`);
    assert.equal(scene.narration.trim().length <= 60, true, `${unitId} s${index + 1} narration long`);
    assert.equal(Array.isArray(scene.keywords) && scene.keywords.length >= 4, true);
    assert.equal(scene.visual.viewBox, "0 0 640 340");
    assert.equal(Array.isArray(scene.visual.nodes) && scene.visual.nodes.length >= 12, true);
    const packedScene = JSON.stringify(scene.visual);
    assert.equal(packedScene.includes("ha-cv-canvas"), true);
    assert.equal(packedScene.includes("ha-civic"), true);
    assert.equal(packedScene.includes("ha-ocean"), false);
    walkHistorySpec({ tag: "svg", children: scene.visual.nodes }, (spec) => {
      if (!spec.tag) return;
      assert.equal(HISTORY_ALLOWED_TAGS.has(spec.tag), true, `${unitId} tag ${spec.tag}`);
      Object.entries(spec.attrs || {}).forEach(([key, value]) => {
        assert.equal(HISTORY_ALLOWED_ATTRS.has(key), true, `${unitId} attr ${key}`);
        const text = String(value);
        assert.equal(text.includes("\\"), false, `${unitId} backslash ${text}`);
        if (/url\(/i.test(text)) {
          assert.equal(HISTORY_INTERNAL_SVG_URL.test(text.trim()), true, `${unitId} ${text}`);
        }
      });
    });
  });
}

test("law civics script has five original scenes and current Taiwan legal facts", () => {
  assertCivicsScriptShape("law", "法律責任與權利救濟", [
    "民事責任", "刑事責任", "行政責任", "罰金", "罰鍰", "滿十八歲", "限制行為能力",
    "未滿十四歲", "少年事件處理法", "訴願", "行政訴訟", "無罪推定", "非正式法律意見",
  ]);
  const packed = JSON.stringify(HistoryScripts.getScript("law"));
  assert.equal(packed.includes("二十歲"), false);
  assert.equal(packed.includes("20 歲"), false);
  assert.equal(packed.includes("20歲"), false);
  assert.equal(packed.includes("罰金是刑罰") || packed.includes("罰金屬刑罰") || packed.includes("罰金屬於刑罰"), true);
  assert.equal(packed.includes("罰鍰是行政罰") || packed.includes("罰鍰屬行政罰") || packed.includes("罰鍰屬於行政罰"), true);
  assert.equal(HistoryScripts.getScript("law").scenes[1].narration.includes("十八歲"), true);
  assert.equal(HistoryScripts.getScript("law").scenes[2].narration.includes("十四歲"), true);
  assert.equal(HistoryScripts.getScript("law").scenes[2].narration.includes("少年事件處理法"), true);
  assert.equal(HistoryScripts.getScript("law").scenes[3].narration.includes("向上級或訴願管轄機關提起訴願"), true);
  assert.equal(JSON.stringify(HistoryScripts.getScript("law").scenes[3]).includes("向上級或訴願管轄機關提起訴願"), true);
  assert.equal(packed.includes("先向主管機關提起訴願"), false);
  assert.equal(packed.includes("先向主管機關請求"), false);
  assert.equal(HistoryScripts.getScript("law").scenes[4].narration.includes("未經判決確定有罪前"), true);
  assert.equal(JSON.stringify(HistoryScripts.getScript("law").scenes[4]).includes("未經判決確定有罪前"), true);
  assert.equal(packed.includes("未經判決有罪前"), false);
});

test("econ civics script has five original scenes covering market concepts", () => {
  assertCivicsScriptShape("econ", "市場、誘因與經濟生活", [
    "稀少性", "機會成本", "需求法則", "供給法則", "均衡價格", "供過於求", "供不應求",
    "利潤", "比較利益", "外部成本", "外部效益", "教學簡化圖解",
  ]);
});

test("rights civics script has five original scenes covering norms and constitutional rights", () => {
  assertCivicsScriptShape("rights", "權利、人權與社會規範", [
    "風俗習慣", "倫理道德", "宗教信仰", "平等權", "自由權", "受益權", "參政權",
    "憲法第二十三條", "法律保留", "比例原則", "兒童權利公約", "納稅", "服兵役",
    "受國民教育", "非正式法律意見",
  ]);
  const packed = JSON.stringify(HistoryScripts.getScript("rights"));
  ["防止妨礙他人自由", "避免緊急危難", "維持社會秩序", "增進公共利益"].forEach((needle) => {
    assert.equal(packed.includes(needle), true, needle);
  });
});

test("culture civics script has five original scenes covering socialization and diversity", () => {
  assertCivicsScriptShape("culture", "社會化、文化與多元", [
    "社會化", "家庭", "學校", "同儕", "媒體", "主流文化", "次文化",
    "文化相對論", "我族中心主義", "多元文化", "文化保存", "文化創新",
    "非正式法律意見",
  ]);
});

test("family civics script has five original scenes and current Taiwan gender-equality law names", () => {
  assertCivicsScriptShape("family", "家庭、親屬與性別", [
    "核心家庭", "折衷家庭", "大家庭", "單親家庭", "性別平等教育法",
    "性別平等工作法", "家庭暴力防治法", "一一三", "非正式法律意見",
  ]);
  const packed = JSON.stringify(HistoryScripts.getScript("family"));
  assert.equal(packed.includes("性別平等工作法"), true);
  assert.equal(packed.includes("性別工作平等法"), false);
  assert.equal(packed.includes("性別平等教育法"), true);
  assert.equal(HistoryScripts.getScript("family").scenes[3].narration.includes("性別平等教育法"), true);
  assert.equal(HistoryScripts.getScript("family").scenes[3].narration.includes("性別平等工作法"), true);
  assert.equal(HistoryScripts.getScript("family").scenes[4].narration.includes("家庭暴力防治法"), true);
});

test("media civics script has five original scenes covering literacy, opinion, and participation", () => {
  assertCivicsScriptShape("media", "媒體、團體與公共意見", [
    "媒體識讀", "事實查核", "媒體近用權", "公共意見", "志願結社",
    "政治團體", "社會團體", "職業團體", "公民不服從", "合法集會遊行",
    "著作權", "隱私", "非正式法律意見",
  ]);
});

test("intl civics script has five original scenes covering organizations, globalization, and peace", () => {
  assertCivicsScriptShape("intl", "國際社會與和平", [
    "政府間組織", "非政府組織", "聯合國", "世界衛生組織", "世界貿易組織",
    "紅十字會", "全球化", "外交協商", "國際仲裁", "維持和平",
    "全球視野", "非正式法律意見", "獨立國際組織", "聯合國專門機構",
  ]);
  const scene = HistoryScripts.getScript("intl").scenes[1];
  const packedScene = JSON.stringify(scene.visual);
  assert.equal(packedScene.includes("M440 90 L 526 122"), false);
  assert.equal(packedScene.includes("獨立國際組織"), true);
  assert.equal(scene.narration.includes("獨立國際組織"), true);
});

test("every civics flow-dot class has a matching offset-path rule", () => {
  const scripts = readFileSync(new URL("../js/civics-scripts.js", import.meta.url), "utf8");
  const css = readFileSync(new URL("../css/app.css", import.meta.url), "utf8");
  const classes = [...scripts.matchAll(/ha-cv-flow-[A-Za-z0-9-]+/g)].map((match) => match[0]);
  assert.equal(classes.length > 0, true);
  [...new Set(classes)].forEach((className) => {
    const rule = new RegExp(`\\.${className}\\s*\\{[^}]*offset-path\\s*:`);
    assert.equal(rule.test(css), true, `${className} missing offset-path`);
  });
});

test("all eight civics units mount and twenty animation units cover one hundred scenes", () => {
  ["gov", "law", "econ", "rights", "culture", "family", "media", "intl"].forEach((unitId) => {
    const script = HistoryScripts.getScript(unitId);
    assert.equal(Boolean(script), true, unitId);
    assert.equal(script.scenes.length, 5, unitId);
    assert.equal(script.domain, "civics", unitId);
    assert.equal(script.panelTitle, "1 分鐘看懂這個公民概念", unitId);
    assert.equal(HistoryAnim.shouldMount({ track: "cap", subject: "social", unitId }), true, unitId);
    script.scenes.forEach((scene, index) => {
      assert.equal(typeof scene.narration, "string", `${unitId} s${index + 1}`);
      assert.equal(scene.narration.trim().length >= 45, true, `${unitId} s${index + 1} narration`);
    });
    const packed = JSON.stringify(script);
    assert.equal(
      packed.includes("教學簡化") || packed.includes("非正式法律意見") || packed.includes("教學說明") || packed.includes("法律諮詢"),
      true,
      `${unitId} disclaimer`,
    );
  });
  const units = HistoryScripts.listScriptUnits();
  assert.equal(units.length, 20);
  assert.equal(units.flatMap((unitId) => HistoryScripts.getScript(unitId).scenes).length, 100);
});

test("twenty animation units keep SVG text inside cards with no text collisions", () => {
  const units = HistoryScripts.listScriptUnits();
  assert.equal(units.length, 20);
  assert.equal(units.flatMap((unitId) => HistoryScripts.getScript(unitId).scenes).length, 100);
  units.forEach((unitId) => {
    const script = HistoryScripts.getScript(unitId);
    assert.equal(script.scenes.length, 5, unitId);
    script.scenes.forEach((scene, index) => {
      const texts = [];
      const panels = [];
      collectHistoryLayout({ tag: "svg", children: scene.visual.nodes }, { x: 0, y: 0, groupId: "root" }, texts, panels);
      texts.forEach((text) => {
        const owner = panels.find((panel) => text.groupId === panel.groupId || String(text.groupId).startsWith(`${panel.groupId}/`));
        if (owner && script.domain === "civics") {
          assert.equal(
            civicsTextInsidePanel(text, owner, 0),
            true,
            `${unitId} s${index + 1} "${text.text}" overflows its card ${owner.x},${owner.y} ${owner.w}x${owner.h}`,
          );
        }
        panels.forEach((panel) => {
          if (text.groupId === panel.groupId || String(text.groupId).startsWith(`${panel.groupId}/`)) return;
          assert.equal(
            historyBoxesOverlap(text, panel),
            false,
            `${unitId} s${index + 1} "${text.text}" hits foreign card ${panel.x},${panel.y}`,
          );
        });
      });
      for (let i = 0; i < texts.length; i += 1) {
        for (let j = i + 1; j < texts.length; j += 1) {
          const left = texts[i];
          const right = texts[j];
          if (script.domain !== "civics" && left.groupId !== "root" && left.groupId === right.groupId) continue;
          assert.equal(
            historyBoxesOverlap(left, right),
            false,
            `${unitId} s${index + 1} "${left.text}" overlaps "${right.text}"`,
          );
        }
      }
    });
  });
});

test("civics node labels stay inside their cards and miss foreign cards", () => {
  ["gov", "law", "econ", "rights", "culture", "family", "media", "intl"].forEach((unitId) => {
    const script = HistoryScripts.getScript(unitId);
    script.scenes.forEach((scene, index) => {
      const texts = [];
      const panels = [];
      collectHistoryLayout({ tag: "svg", children: scene.visual.nodes }, { x: 0, y: 0, groupId: "root" }, texts, panels);
      texts.forEach((text) => {
        const owner = panels.find((panel) => text.groupId === panel.groupId || String(text.groupId).startsWith(`${panel.groupId}/`));
        if (owner) {
          assert.equal(
            civicsTextInsidePanel(text, owner, 0),
            true,
            `${unitId} s${index + 1} "${text.text}" overflows its card ${owner.x},${owner.y} ${owner.w}x${owner.h}`,
          );
        }
        panels.forEach((panel) => {
          if (owner && panel.groupId === owner.groupId) return;
          assert.equal(
            historyBoxesOverlap(text, panel),
            false,
            `${unitId} s${index + 1} "${text.text}" hits foreign card ${panel.x},${panel.y}`,
          );
        });
      });
      for (let i = 0; i < texts.length; i += 1) {
        for (let j = i + 1; j < texts.length; j += 1) {
          assert.equal(
            historyBoxesOverlap(texts[i], texts[j]),
            false,
            `${unitId} s${index + 1} "${texts[i].text}" overlaps "${texts[j].text}"`,
          );
        }
      }
    });
  });
});
