// Unit of the main idea in each 106–115 math item.
// Labels are question numbers only. The official wording stays on 心測中心's PDF.
export const TOPIC_UNITS = {
  intfrac: "整數與分數的四則運算",
  gcf: "最大公因數與最小公倍數",
  exp: "指數律",
  sci: "科學記號",
  surd: "根式的化簡",
  surdop: "根式的四則運算",
  abs: "絕對值",
  numline: "數線",
  approx: "概數",
  proportion: "比例式",
  linear: "一元一次方程式",
  ineq: "一元一次不等式",
  system: "二元一次聯立方程式",
  poly: "多項式的運算",
  formula: "乘法公式",
  factor: "因式分解",
  rational: "分式的運算",
  quad: "一元二次方程式",
  seq: "等差數列",
  gseq: "等比數列",
  linefn: "線型函數",
  quadfn: "二次函數",
  coord: "坐標平面",
  pyth: "畢氏定理",
  angle: "三角形與多邊形的角",
  similar: "相似形",
  congru: "全等三角形",
  circle: "圓",
  solid: "柱體與錐體",
  sym: "線對稱",
  view: "三視圖",
  center: "三角形的心",
  quadri: "四邊形",
  area: "圖形面積",
  stats: "統計",
  prob: "機率",
};

export const TOPIC_DOMAIN = {
  intfrac: "數與式",
  gcf: "數與式",
  exp: "數與式",
  sci: "數與式",
  surd: "數與式",
  surdop: "數與式",
  abs: "數與式",
  numline: "數與式",
  approx: "數與式",
  proportion: "代數",
  linear: "代數",
  ineq: "代數",
  system: "代數",
  poly: "代數",
  formula: "代數",
  factor: "代數",
  rational: "代數",
  quad: "代數",
  seq: "代數",
  gseq: "代數",
  linefn: "代數",
  quadfn: "代數",
  coord: "代數",
  pyth: "幾何",
  angle: "幾何",
  similar: "幾何",
  congru: "幾何",
  circle: "幾何",
  solid: "幾何",
  sym: "幾何",
  view: "幾何",
  center: "幾何",
  quadri: "幾何",
  area: "幾何",
  stats: "統計與機率",
  prob: "統計與機率",
};

export const TOPIC_DOMAIN_ORDER = ["數與式", "代數", "幾何", "統計與機率"];

export function collectItems(items, unit) {
  const rows = [];
  const years = Object.keys(items).map(Number).sort((left, right) => right - left);
  for (const year of years) {
    for (const [label, id] of items[year]) {
      if (id === unit) rows.push({ year, label });
    }
  }
  return rows;
}

export function itemsByUnit(unit) {
  return collectItems(PAPER_ITEMS, unit);
}

export function itemCaption(year, label) {
  return label.startsWith("非選") ? `${year}年 ${label}` : `${year}年 第${label}題`;
}

export function buildExamFocus(items, units, domains) {
  const years = Object.keys(items).map(Number).sort((left, right) => left - right);
  const recentFrom = years.at(-1) - 4;
  const byId = new Map();
  let total = 0;
  for (const year of years) {
    for (const [label, id] of items[year]) {
      total += 1;
      let row = byId.get(id);
      if (!row) {
        row = {
          id,
          name: units[id],
          domain: domains[id],
          count: 0,
          years: new Set(),
          recentCount: 0,
          recentYears: new Set(),
          nonCount: 0,
        };
        byId.set(id, row);
      }
      row.count += 1;
      row.years.add(year);
      if (String(label).startsWith("非選")) row.nonCount += 1;
      if (year >= recentFrom) {
        row.recentCount += 1;
        row.recentYears.add(year);
      }
    }
  }
  const rows = [...byId.values()].map((row) => ({
    id: row.id,
    name: row.name,
    domain: row.domain,
    count: row.count,
    yearCount: row.years.size,
    recentCount: row.recentCount,
    recentYearCount: row.recentYears.size,
    nonCount: row.nonCount,
    missing: years.filter((year) => !row.years.has(year)),
  }));
  rows.sort((left, right) => right.yearCount - left.yearCount || right.count - left.count || left.name.localeCompare(right.name, "zh-Hant"));
  const domainCounts = {};
  for (const row of rows) domainCounts[row.domain] = (domainCounts[row.domain] || 0) + row.count;
  return { years, total, rows, domains: domainCounts, recentSpan: years.filter((year) => year >= recentFrom).length };
}

export function examFocus() {
  return buildExamFocus(PAPER_ITEMS, TOPIC_UNITS, TOPIC_DOMAIN);
}

export const PAPER_ITEMS = {
  115: [
    ["1", "system"], ["2", "solid"], ["3", "surd"], ["4", "prob"], ["5", "intfrac"],
    ["6", "stats"], ["7", "poly"], ["8", "sci"], ["9", "quad"], ["10", "linear"],
    ["11", "numline"], ["12", "congru"], ["13", "linefn"], ["14", "quadfn"], ["15", "angle"],
    ["16", "angle"], ["17", "gseq"], ["18", "circle"], ["19", "circle"], ["20", "gcf"],
    ["21", "similar"], ["22", "quadri"], ["23", "ineq"], ["24", "proportion"], ["25", "proportion"],
    ["非選1", "seq"], ["非選2(1)", "angle"], ["非選2(2)", "pyth"],
  ],
  114: [
    ["1", "exp"], ["2", "poly"], ["3", "sym"], ["4", "system"], ["5", "angle"],
    ["6", "coord"], ["7", "stats"], ["8", "surdop"], ["9", "linear"], ["10", "formula"],
    ["11", "prob"], ["12", "solid"], ["13", "quad"], ["14", "system"], ["15", "numline"],
    ["16", "similar"], ["17", "pyth"], ["18", "gcf"], ["19", "ineq"], ["20", "angle"],
    ["21", "quadfn"], ["22", "center"], ["23", "circle"], ["24", "proportion"], ["25", "proportion"],
    ["非選1", "proportion"], ["非選2(1)", "gcf"], ["非選2(2)", "proportion"],
  ],
  113: [
    ["1", "intfrac"], ["2", "solid"], ["3", "system"], ["4", "coord"], ["5", "seq"],
    ["6", "prob"], ["7", "sym"], ["8", "sci"], ["9", "stats"], ["10", "factor"],
    ["11", "surd"], ["12", "quadfn"], ["13", "proportion"], ["14", "ineq"], ["15", "gcf"],
    ["16", "linefn"], ["17", "angle"], ["18", "congru"], ["19", "numline"], ["20", "angle"],
    ["21", "circle"], ["22", "center"], ["23", "similar"], ["24", "linear"], ["25", "ineq"],
    ["非選1", "proportion"], ["非選2", "pyth"],
  ],
  112: [
    ["1", "exp"], ["2", "factor"], ["3", "view"], ["4", "surd"], ["5", "linefn"],
    ["6", "intfrac"], ["7", "linefn"], ["8", "angle"], ["9", "gcf"], ["10", "quad"],
    ["11", "proportion"], ["12", "prob"], ["13", "solid"], ["14", "quadfn"], ["15", "seq"],
    ["16", "system"], ["17", "center"], ["18", "linear"], ["19", "circle"], ["20", "angle"],
    ["21", "proportion"], ["22", "similar"], ["23", "pyth"], ["24", "stats"], ["25", "proportion"],
    ["非選1", "proportion"], ["非選2(1)", "angle"], ["非選2(2)", "pyth"],
  ],
  111: [
    ["1", "numline"], ["2", "poly"], ["3", "gcf"], ["4", "solid"], ["5", "intfrac"],
    ["6", "surd"], ["7", "linefn"], ["8", "factor"], ["9", "prob"], ["10", "quad"],
    ["11", "linear"], ["12", "sci"], ["13", "circle"], ["14", "stats"], ["15", "angle"],
    ["16", "pyth"], ["17", "angle"], ["18", "linear"], ["19", "center"], ["20", "similar"],
    ["21", "circle"], ["22", "quadfn"], ["23", "similar"], ["24", "proportion"], ["25", "ineq"],
    ["非選1", "exp"], ["非選2(1)", "intfrac"], ["非選2(2)", "prob"],
  ],
  110: [
    ["1", "coord"], ["2", "intfrac"], ["3", "system"], ["4", "area"], ["5", "exp"],
    ["6", "surdop"], ["7", "linefn"], ["8", "formula"], ["9", "stats"], ["10", "circle"],
    ["11", "prob"], ["12", "ineq"], ["13", "seq"], ["14", "intfrac"], ["15", "congru"],
    ["16", "linear"], ["17", "circle"], ["18", "quadfn"], ["19", "sym"], ["20", "system"],
    ["21", "angle"], ["22", "gcf"], ["23", "similar"], ["24", "proportion"], ["25", "center"],
    ["26", "center"],
    ["非選1", "approx"], ["非選2(1)", "linear"], ["非選2(2)", "factor"],
  ],
  109: [
    ["1", "intfrac"], ["2", "exp"], ["3", "prob"], ["4", "surdop"], ["5", "angle"],
    ["6", "numline"], ["7", "poly"], ["8", "gcf"], ["9", "coord"], ["10", "quad"],
    ["11", "linefn"], ["12", "circle"], ["13", "stats"], ["14", "proportion"], ["15", "area"],
    ["16", "proportion"], ["17", "pyth"], ["18", "ineq"], ["19", "circle"], ["20", "pyth"],
    ["21", "quadfn"], ["22", "angle"], ["23", "linear"], ["24", "similar"], ["25", "linear"],
    ["26", "center"],
    ["非選1(1)", "proportion"], ["非選1(2)", "ineq"], ["非選2(1)", "angle"], ["非選2(2)", "circle"],
  ],
  108: [
    ["1", "intfrac"], ["2", "stats"], ["3", "poly"], ["4", "solid"], ["5", "exp"],
    ["6", "sci"], ["7", "linefn"], ["8", "factor"], ["9", "seq"], ["10", "abs"],
    ["11", "angle"], ["12", "ineq"], ["13", "sym"], ["14", "prob"], ["15", "angle"],
    ["16", "linefn"], ["17", "area"], ["18", "circle"], ["19", "circle"], ["20", "system"],
    ["21", "linear"], ["22", "gcf"], ["23", "center"], ["24", "circle"], ["25", "congru"],
    ["26", "quadfn"],
    ["非選1", "rational"], ["非選2", "similar"],
  ],
  107: [
    ["1", "sym"], ["2", "intfrac"], ["3", "linefn"], ["4", "gcf"], ["5", "system"],
    ["6", "prob"], ["7", "surdop"], ["8", "quad"], ["9", "circle"], ["10", "linear"],
    ["11", "angle"], ["12", "numline"], ["13", "ineq"], ["14", "center"], ["15", "solid"],
    ["16", "seq"], ["17", "sci"], ["18", "circle"], ["19", "stats"], ["20", "pyth"],
    ["21", "quadfn"], ["22", "circle"], ["23", "proportion"], ["24", "similar"], ["25", "system"],
    ["26", "circle"],
    ["非選1(1)", "stats"], ["非選1(2)", "prob"], ["非選2", "pyth"],
  ],
  106: [
    ["1", "intfrac"], ["2", "surd"], ["3", "poly"], ["4", "sym"], ["5", "system"],
    ["6", "prob"], ["7", "circle"], ["8", "gcf"], ["9", "stats"], ["10", "ineq"],
    ["11", "similar"], ["12", "quad"], ["13", "coord"], ["14", "angle"], ["15", "proportion"],
    ["16", "angle"], ["17", "gcf"], ["18", "center"], ["19", "angle"], ["20", "sci"],
    ["21", "pyth"], ["22", "quadfn"], ["23", "linear"], ["24", "proportion"], ["25", "surd"],
    ["26", "similar"],
    ["非選1(1)", "stats"], ["非選1(2)", "ineq"], ["非選2(1)", "linefn"], ["非選2(2)", "similar"],
  ],
};
