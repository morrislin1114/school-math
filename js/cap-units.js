import {
  Frac,
  Radical,
  gcd,
  irand,
  linLatex,
  makeNumber,
  makeRadical,
  nonzero,
  pick,
  problem,
} from "./engine.js?v=20261227l";

// Original drills for topics that show up on the 106–115 CAP math exams.
// These are not reproductions of the official items.

function emit(difficulty, prompt, stem, answer, steps, lead = "") {
  if (!stem || !answer || !steps?.length) return null;
  const spec = { difficulty, prompt, stem, answer, steps };
  if (lead) spec.lead = lead;
  return problem(spec);
}

function listTex(nums) {
  return nums.join(",\\, ");
}

function deg(n) {
  return `${n}^{\\circ}`;
}

function pt(x, y) {
  return `\\left(${x}, ${y}\\right)`;
}

function lcm(a, b) {
  return Math.abs(Math.trunc(a / gcd(a, b)) * b);
}

function shuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = irand(rng, 0, i);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function isSquare(n) {
  const r = Math.floor(Math.sqrt(n));
  return r * r === n;
}

function rootAnswer(square) {
  const value = Radical.sqrtInt(square);
  if (value.isRational()) return makeNumber(value.rational());
  return makeRadical(value);
}

function quadTex(a, b, c) {
  let s = "";
  if (a === 1) s = "x^{2}";
  else if (a === -1) s = "-x^{2}";
  else s = `${a}x^{2}`;
  if (b === 1) s += "+x";
  else if (b === -1) s += "-x";
  else if (b !== 0) s += b > 0 ? `+${b}x` : `${b}x`;
  if (c > 0) s += `+${c}`;
  else if (c < 0) s += `${c}`;
  return s;
}

function vertexTex(a, h, k) {
  const coef = a === 1 ? "" : a === -1 ? "-" : String(a);
  const inside = h === 0 ? "x" : h > 0 ? `x-${h}` : `x+${-h}`;
  let s = `${coef}(${inside})^{2}`;
  if (k > 0) s += `+${k}`;
  else if (k < 0) s += `${k}`;
  return `y = ${s}`;
}

function shiftTex(h) {
  if (h === 0) return "x";
  if (h > 0) return `x-${h}`;
  return `x+${-h}`;
}

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [6, 8, 10],
  [7, 24, 25],
  [8, 15, 17],
  [9, 12, 15],
  [9, 40, 41],
  [20, 21, 29],
];

const POLYGONS = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20];

function gcfUnit() {
  function pair(rng) {
    const g = irand(rng, 2, 12);
    const a = irand(rng, 1, 9);
    const b = irand(rng, 1, 9);
    if (gcd(a, b) !== 1 || a === b) return null;
    return { g, x: g * a, y: g * b, a, b };
  }

  function askGcd(rng) {
    const made = pair(rng);
    if (!made || made.x > 120 || made.y > 120) return null;
    return emit("basic", "最大公因數", listTex([made.x, made.y]), makeNumber(made.g), [
      { t: `${made.x} = ${made.g} × ${made.a}，${made.y} = ${made.g} × ${made.b}，而且 ${made.a} 與 ${made.b} 互質。` },
      { m: String(made.g) },
    ], "求這兩個數的最大公因數。");
  }

  function askLcm(rng) {
    const made = pair(rng);
    if (!made) return null;
    const multiple = lcm(made.x, made.y);
    if (multiple > 300 || multiple === made.g) return null;
    return emit("basic", "最小公倍數", listTex([made.x, made.y]), makeNumber(multiple), [
      { t: "兩數相乘，再除以最大公因數，就是最小公倍數。" },
      { m: `\\dfrac{${made.x} \\times ${made.y}}{${made.g}} = ${multiple}` },
    ], "求這兩個數的最小公倍數。");
  }

  function three(rng) {
    const g = irand(rng, 2, 8);
    const parts = [irand(rng, 1, 5), irand(rng, 1, 5), irand(rng, 1, 5)];
    if (gcd(gcd(parts[0], parts[1]), parts[2]) !== 1) return null;
    const nums = parts.map((part) => part * g);
    if (new Set(nums).size < 3) return null;
    const value = nums.reduce((acc, n) => gcd(acc, n));
    if (value !== g) return null;
    return emit("medium", "最大公因數", listTex(nums), makeNumber(g), [
      { t: "先找前兩個的最大公因數，再和第 3 個找。" },
      { m: String(g) },
    ], "求這三個數的最大公因數。");
  }

  function threeLcm(rng) {
    const made = pair(rng);
    if (!made) return null;
    const c = irand(rng, 2, 9);
    if (gcd(c, made.a * made.b) !== 1) return null;
    const z = made.g * c;
    const multiple = lcm(lcm(made.x, made.y), z);
    if (multiple > 400) return null;
    return emit("medium", "最小公倍數", listTex([made.x, made.y, z]), makeNumber(multiple), [
      { t: "先算前兩個的最小公倍數，再和第 3 個算。" },
      { m: String(multiple) },
    ], "求這三個數的最小公倍數。");
  }

  function fromProduct(rng) {
    const made = pair(rng);
    if (!made) return null;
    const product = made.x * made.y;
    const multiple = product / made.g;
    if (product > 400 || multiple > 300) return null;
    return emit("medium", "最小公倍數", listTex([made.g, product]), makeNumber(multiple), [
      { t: "兩數乘積等於最大公因數乘最小公倍數。" },
      { m: `\\dfrac{${product}}{${made.g}} = ${multiple}` },
    ], "兩數的最大公因數與兩數乘積如下。求最小公倍數。");
  }

  function larger(rng) {
    const g = irand(rng, 2, 8);
    const a = irand(rng, 2, 8);
    const b = a + irand(rng, 1, 6);
    if (gcd(a, b) !== 1) return null;
    const x = g * a;
    const y = g * b;
    const multiple = g * a * b;
    const sum = x + y;
    if (multiple > 360 || sum > 160) return null;
    const big = Math.max(x, y);
    return emit("advanced", "較大的數", listTex([g, multiple, sum]), makeNumber(big), [
      { t: `設兩數是 ${g}a、${g}b，a 與 b 互質，則 ab = ${a * b}，a + b = ${a + b}。` },
      { t: `a、b 是 ${a * b} 的一組互質因數，和是 ${a + b}。` },
      { m: `${Math.min(x, y)},\\, ${big}` },
    ], "兩個正整數的最大公因數、最小公倍數、兩數和依序如下。求較大的那個數。");
  }

  function missing(rng) {
    const made = pair(rng);
    if (!made || made.x > 80 || made.y > 80) return null;
    const multiple = lcm(made.x, made.y);
    return emit("advanced", "另一個數", listTex([made.x, made.g, multiple]), makeNumber(made.y), [
      { t: "另一個數 = 最大公因數 × 最小公倍數 ÷ 已知的那個數。" },
      { m: `\\dfrac{${made.g} \\times ${multiple}}{${made.x}} = ${made.y}` },
    ], "一個數、兩數的最大公因數、最小公倍數依序如下。求另一個數。");
  }

  return {
    basic: [askGcd, askLcm],
    medium: [three, threeLcm, fromProduct, askLcm],
    advanced: [larger, missing, larger, missing],
  };
}

function seqUnit() {
  function termOf(a, d, n) {
    return a + (n - 1) * d;
  }

  function sumOf(a, d, n) {
    const twice = n * (2 * a + (n - 1) * d);
    if (twice % 2 !== 0) return null;
    return twice / 2;
  }

  function term(rng) {
    const a = irand(rng, -6, 12);
    const d = nonzero(rng, -6, 8);
    const n = irand(rng, 4, 12);
    const value = termOf(a, d, n);
    if (Math.abs(value) > 150) return null;
    return emit("basic", "第 n 項", `a_1 = ${a},\\, d = ${d},\\, n = ${n}`, makeNumber(value), [
      { t: "第 n 項 = 首項 + (n − 1) × 公差。" },
      { m: `${a} + ${n - 1} \\times ${d < 0 ? `(${d})` : d} = ${value}` },
    ], "等差數列。");
  }

  function difference(rng) {
    const d = nonzero(rng, -7, 7);
    const i = irand(rng, 1, 4);
    const j = i + irand(rng, 2, 6);
    const ai = irand(rng, -10, 14);
    const aj = ai + (j - i) * d;
    if (Math.abs(aj) > 120) return null;
    return emit("basic", "公差", `a_{${i}} = ${ai},\\, a_{${j}} = ${aj}`, makeNumber(d), [
      { t: `兩項相差 ${j - i} 個公差。` },
      { m: `d = \\dfrac{${aj} - ${ai < 0 ? `(${ai})` : ai}}{${j - i}} = ${d}` },
    ], "等差數列。求公差。");
  }

  function partial(rng) {
    const a = irand(rng, -4, 12);
    const d = nonzero(rng, -5, 6);
    const n = irand(rng, 5, 15);
    const sum = sumOf(a, d, n);
    if (sum === null || Math.abs(sum) > 400) return null;
    return emit("medium", "前 n 項和", `a_1 = ${a},\\, d = ${d},\\, n = ${n}`, makeNumber(sum), [
      { t: "前 n 項和 = n ×（2 × 首項 + (n − 1) × 公差）÷ 2。" },
      { m: String(sum) },
    ], "等差數列。");
  }

  function fromEnds(rng) {
    const n = irand(rng, 5, 16);
    const a1 = irand(rng, -8, 16);
    const d = nonzero(rng, -5, 6);
    const an = termOf(a1, d, n);
    const sum = sumOf(a1, d, n);
    if (sum === null || Math.abs(an) > 120 || Math.abs(sum) > 400) return null;
    return emit("medium", "前 n 項和", `a_1 = ${a1},\\, a_{${n}} = ${an},\\, n = ${n}`, makeNumber(sum), [
      { t: "知道首項、末項和項數時，和 = 項數 ×（首項 + 末項）÷ 2。" },
      { m: `\\dfrac{${n} \\times (${a1} + ${an < 0 ? `(${an})` : an})}{2} = ${sum}` },
    ], "等差數列。");
  }

  function whichTerm(rng) {
    const a = irand(rng, -5, 10);
    const d = nonzero(rng, 2, 7) * (rng() < 0.4 ? -1 : 1);
    const n = irand(rng, 5, 16);
    const value = termOf(a, d, n);
    if (Math.abs(value) > 140) return null;
    return emit("advanced", "第幾項", listTex([a, d, value]), makeNumber(n), [
      { t: "（這一項 − 首項）÷ 公差，再加 1。" },
      { m: `\\dfrac{${value} - ${a < 0 ? `(${a})` : a}}{${d}} + 1 = ${n}` },
    ], "等差數列的首項、公差、某一項依序如下。求它是第幾項。");
  }

  function findFirst(rng) {
    const n = irand(rng, 6, 15);
    const d = nonzero(rng, -4, 5);
    const a = irand(rng, -6, 12);
    const sum = sumOf(a, d, n);
    if (sum === null || Math.abs(sum) > 300) return null;
    const dTex = d < 0 ? `(${d})` : String(d);
    return emit("advanced", "首項", `S_{${n}} = ${sum},\\, d = ${d},\\, n = ${n}`, makeNumber(a), [
      { t: `前 ${n} 項和 = ${n} ×（2 × 首項 + ${n - 1} × 公差）÷ 2。` },
      { m: `${sum} = \\dfrac{${n}}{2}\\left(2a_1 + ${n - 1} \\times ${dTex}\\right)` },
      { m: `a_1 = ${a}` },
    ], "等差數列。求首項。");
  }

  return {
    basic: [term, difference],
    medium: [partial, fromEnds, term, partial],
    advanced: [whichTerm, findFirst, whichTerm, findFirst],
  };
}

function linefnUnit() {
  function slope(rng, whole) {
    const x1 = irand(rng, -5, 3);
    const y1 = irand(rng, -6, 6);
    const dx = irand(rng, 1, 5);
    const dy = whole ? nonzero(rng, -4, 4) * dx : irand(rng, -8, 8);
    if (!whole && dy % dx === 0) return null;
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    if (Math.abs(y2) > 16) return null;
    const value = new Frac(dy, dx);
    return emit(whole ? "basic" : "medium", "斜率", `${pt(x1, y1)},\\, ${pt(x2, y2)}`, makeNumber(value), [
      { t: "斜率 = 垂直變化 ÷ 水平變化。" },
      { m: `\\dfrac{${y2} - ${y1 < 0 ? `(${y1})` : y1}}{${x2} - ${x1 < 0 ? `(${x1})` : x1}} = ${value.toLatex()}` },
    ], "直線通過這兩點。求斜率。");
  }

  function evaluate(rng) {
    const a = nonzero(rng, -6, 6);
    const b = irand(rng, -8, 8);
    const x = irand(rng, -5, 6);
    const y = a * x + b;
    if (Math.abs(y) > 60) return null;
    return emit("basic", "函數值", `f(x) = ${linLatex(a, b)},\\, x = ${x}`, makeNumber(y), [
      { t: "把 x 代入。" },
      { m: `f(${x}) = ${y}` },
    ]);
  }

  function interceptX(rng) {
    const m = nonzero(rng, -5, 5);
    const b = nonzero(rng, -10, 10);
    const x = new Frac(-b, m);
    if (x.d > 5 || Math.abs(x.n) > 20) return null;
    return emit("medium", "x 截距", `y = ${linLatex(m, b)}`, makeNumber(x), [
      { t: "和 x 軸的交點就是 y = 0。" },
      { m: `${m}x = ${-b}` },
      { m: `x = ${x.toLatex()}` },
    ], "求這條直線的 x 截距。");
  }

  function interceptY(rng) {
    const m = nonzero(rng, -4, 4);
    const x1 = nonzero(rng, -4, 4);
    const y1 = irand(rng, -8, 8);
    const b = y1 - m * x1;
    if (Math.abs(b) > 24) return null;
    return emit("medium", "y 截距", `${pt(x1, y1)},\\, m = ${m}`, makeNumber(b), [
      { t: "y 截距 = y − 斜率 × x。" },
      { m: `${y1} - ${m < 0 ? `(${m})` : m} \\times ${x1 < 0 ? `(${x1})` : x1} = ${b}` },
    ], "直線通過這一點，斜率如下。求 y 截距。");
  }

  function parallel(rng) {
    const m = nonzero(rng, -4, 4);
    const c = irand(rng, -5, 5);
    const x0 = nonzero(rng, -4, 4);
    const y0 = irand(rng, -6, 6);
    const b = y0 - m * x0;
    if (Math.abs(b) > 28) return null;
    return emit("advanced", "y 截距", `${pt(x0, y0)},\\, y = ${linLatex(m, c)}`, makeNumber(b), [
      { t: "平行線的斜率相同。" },
      { m: `y - ${y0 < 0 ? `(${y0})` : y0} = ${m}(x - ${x0 < 0 ? `(${x0})` : x0})` },
      { m: `b = ${b}` },
    ], "直線 L 通過這一點，並且和後面這條直線平行。求 L 的 y 截距。");
  }

  function valueOnLine(rng) {
    const m = nonzero(rng, -3, 3);
    const x1 = irand(rng, -3, 3);
    const y1 = irand(rng, -6, 6);
    const dx = irand(rng, 2, 4);
    const x2 = x1 + dx;
    const y2 = y1 + m * dx;
    const x3 = x1 - dx;
    const y3 = y1 - m * dx;
    if ([y2, y3, x2, x3].some((value) => Math.abs(value) > 28)) return null;
    return emit("advanced", "函數值", `${pt(x1, y1)},\\, ${pt(x2, y2)},\\, x = ${x3}`, makeNumber(y3), [
      { t: "先由兩點求斜率，再從第一點推到指定的 x。" },
      { m: `y = ${y3}` },
    ], "直線通過前兩點。求 x 等於第三個數時的 y。");
  }

  return {
    basic: [evaluate, (rng) => slope(rng, true)],
    medium: [(rng) => slope(rng, false), interceptX, interceptY, evaluate],
    advanced: [parallel, valueOnLine, parallel, valueOnLine],
  };
}

function quadfnUnit() {
  function at(rng) {
    const a = nonzero(rng, -3, 3);
    const b = irand(rng, -5, 5);
    const c = irand(rng, -6, 6);
    const x = irand(rng, -4, 4);
    const y = a * x * x + b * x + c;
    if (Math.abs(y) > 80) return null;
    return emit("basic", "函數值", `y = ${quadTex(a, b, c)},\\, x = ${x}`, makeNumber(y), [
      { t: "把 x 代入。" },
      { m: `y = ${y}` },
    ]);
  }

  function extreme(rng) {
    const a = rng() < 0.5 ? 1 : -1;
    const h = irand(rng, -4, 4);
    const k = irand(rng, -7, 7);
    const prompt = a > 0 ? "最小值" : "最大值";
    return emit("basic", prompt, vertexTex(a, h, k), makeNumber(k), [
      { t: a > 0 ? "開口向上，頂點的 y 就是最小值。" : "開口向下，頂點的 y 就是最大值。" },
      { m: String(k) },
    ]);
  }

  function axis(rng) {
    const a = pick(rng, [-2, -1, 1, 2]);
    const b = irand(rng, -8, 8);
    const c = irand(rng, -5, 5);
    const x = new Frac(-b, 2 * a);
    if (x.d > 4 || Math.abs(x.n) > 12) return null;
    return emit("medium", "對稱軸", `y = ${quadTex(a, b, c)}`, makeNumber(x), [
      { t: "對稱軸是 x = −b / (2a)。" },
      { m: `x = ${x.toLatex()}` },
    ], "求對稱軸的 x 值。");
  }

  function disc(rng) {
    const a = nonzero(rng, -4, 4);
    const b = irand(rng, -7, 7);
    const c = irand(rng, -6, 6);
    const value = b * b - 4 * a * c;
    if (Math.abs(value) > 160) return null;
    const bSq = b < 0 ? `(${b})^{2}` : `${b}^{2}`;
    const aTex = a < 0 ? `(${a})` : String(a);
    const cTex = c < 0 ? `(${c})` : String(c);
    return emit("medium", "判別式", `y = ${quadTex(a, b, c)}`, makeNumber(value), [
      { t: "判別式 D = b² − 4ac。" },
      { m: `${bSq} - 4 \\times ${aTex} \\times ${cTex} = ${value}` },
    ]);
  }

  function vertexY(rng) {
    const a = pick(rng, [-2, -1, 1, 2]);
    const b = irand(rng, -6, 6);
    const c = irand(rng, -5, 6);
    const x = new Frac(-b, 2 * a);
    const y = new Frac(a, 1).mul(x).mul(x).add(new Frac(b, 1).mul(x)).add(new Frac(c, 1));
    if (y.d > 4 || Math.abs(y.n) > 40) return null;
    return emit("advanced", "頂點的 y", `y = ${quadTex(a, b, c)}`, makeNumber(y), [
      { t: "先算對稱軸，再代回原式。" },
      { m: `x = ${x.toLatex()}` },
      { m: `y = ${y.toLatex()}` },
    ]);
  }

  function findA(rng) {
    const h = irand(rng, -3, 3);
    const k = irand(rng, -4, 5);
    const d = irand(rng, 1, 3);
    const a = nonzero(rng, -3, 3);
    const y = k + a * d * d;
    const stem = `y = a(${shiftTex(h)})^{2}${k > 0 ? `+${k}` : k < 0 ? k : ""},\\, ${pt(h + d, y)}`;
    return emit("advanced", "a 的值", stem, makeNumber(a), [
      { t: "把點代入頂點式。" },
      { m: `${y} = a \\times ${d * d}${k === 0 ? "" : k > 0 ? ` + ${k}` : ` - ${-k}`}` },
      { m: `a = ${a}` },
    ], "拋物線通過這一點。求 a。");
  }

  return {
    basic: [at, extreme],
    medium: [axis, disc, at, axis],
    advanced: [vertexY, findA, vertexY, findA],
  };
}

function pythUnit() {
  function hypotenuse(rng) {
    const [a, b, c] = pick(rng, TRIPLES);
    const k = irand(rng, 1, 3);
    if (k > 1 && c > 20) return null;
    return emit("basic", "斜邊", listTex([a * k, b * k]), makeNumber(c * k), [
      { t: "兩股的平方和再開平方根。" },
      { m: `\\sqrt{${a * k}^{2} + ${b * k}^{2}} = ${c * k}` },
    ], "直角三角形的兩股如下。求斜邊。");
  }

  function leg(rng) {
    const [a, b, c] = pick(rng, TRIPLES);
    const k = irand(rng, 1, 2);
    const known = rng() < 0.5 ? a : b;
    const missing = known === a ? b : a;
    return emit("basic", "另一股", listTex([known * k, c * k]), makeNumber(missing * k), [
      { t: "斜邊平方減掉已知股的平方，再開平方根。" },
      { m: `\\sqrt{${c * k}^{2} - ${known * k}^{2}} = ${missing * k}` },
    ], "直角三角形的一股與斜邊如下。求另一股。");
  }

  function irrational(rng) {
    const a = irand(rng, 2, 8);
    const b = irand(rng, 2, 8);
    const square = a * a + b * b;
    if (isSquare(square) || square > 120) return null;
    return emit("medium", "斜邊", listTex([a, b]), rootAnswer(square), [
      { t: "兩股的平方和再開平方根，能化簡就化簡。" },
      { m: rootAnswer(square).latex },
    ], "直角三角形的兩股如下。求斜邊。");
  }

  function isosceles(rng) {
    const leg = irand(rng, 2, 12);
    const value = Radical.sqrtInt(2).scale(new Frac(leg, 1));
    return emit("medium", "斜邊", String(leg), makeRadical(value), [
      { t: "等腰直角三角形的斜邊是股長的 √2 倍。" },
      { m: value.toLatex() },
    ], "等腰直角三角形的股長如下。求斜邊。");
  }

  function distance(rng) {
    const x1 = irand(rng, -5, 4);
    const y1 = irand(rng, -5, 4);
    const dx = nonzero(rng, -7, 7);
    const dy = nonzero(rng, -7, 7);
    const square = dx * dx + dy * dy;
    if (square > 130 || square === 0) return null;
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    return emit("advanced", "距離", `${pt(x1, y1)},\\, ${pt(x2, y2)}`, rootAnswer(square), [
      { t: "兩點距離用畢氏定理：水平差的平方加垂直差的平方。" },
      { m: rootAnswer(square).latex },
    ], "求這兩點的距離。");
  }

  function altitude(rng) {
    const k = pick(rng, [1, 5]);
    const height = new Frac(12 * k, 5);
    return emit("advanced", "斜邊上的高", listTex([3 * k, 4 * k]), makeNumber(height), [
      { t: "面積可以用兩股算，也可以用斜邊乘高的一半。兩邊相等，就能求出高。" },
      { m: `\\dfrac{${3 * k} \\times ${4 * k}}{2} = \\dfrac{${5 * k} \\times h}{2}` },
      { m: `h = ${height.toLatex()}` },
    ], "直角三角形的兩股如下。求斜邊上的高。");
  }

  return {
    basic: [hypotenuse, leg],
    medium: [irrational, isosceles, hypotenuse, leg],
    advanced: [distance, altitude, distance, altitude],
  };
}

function angleUnit() {
  function third(rng) {
    const a = irand(rng, 22, 78);
    const b = irand(rng, 22, 78);
    const c = 180 - a - b;
    if (c < 18 || c > 120) return null;
    return emit("basic", "第三個內角", `${deg(a)},\\, ${deg(b)}`, makeNumber(c), [
      { t: "三角形內角和是 180 度。" },
      { m: `180 - ${a} - ${b} = ${c}` },
    ], "三角形的兩個內角如下。求第三個內角的度數。");
  }

  function exterior(rng) {
    const a = irand(rng, 28, 75);
    const b = irand(rng, 28, 75);
    if (a + b >= 170) return null;
    return emit("basic", "外角", `${deg(a)},\\, ${deg(b)}`, makeNumber(a + b), [
      { t: "外角等於和它不相鄰的兩個內角和。" },
      { m: `${a} + ${b} = ${a + b}` },
    ], "三角形裡，和一個外角不相鄰的兩個內角如下。求這個外角。");
  }

  function remote(rng) {
    const a = irand(rng, 24, 70);
    const b = irand(rng, 24, 70);
    const outside = a + b;
    if (outside >= 170) return null;
    return emit("medium", "另一個內角", `${deg(outside)},\\, ${deg(a)}`, makeNumber(b), [
      { t: "外角減掉一個不相鄰內角，就是另一個。" },
      { m: `${outside} - ${a} = ${b}` },
    ], "外角，以及和它不相鄰的一個內角，依序如下。求另一個不相鄰內角。");
  }

  function baseAngles(rng) {
    const vertex = irand(rng, 10, 70) * 2;
    const base = (180 - vertex) / 2;
    if (base <= 10) return null;
    return emit("medium", "底角", deg(vertex), makeNumber(base), [
      { t: "兩底角相等，而且三內角和是 180 度。" },
      { m: `\\dfrac{180 - ${vertex}}{2} = ${base}` },
    ], "等腰三角形的頂角度數如下。求一個底角。");
  }

  function interiorSum(rng) {
    const n = irand(rng, 5, 12);
    const sum = (n - 2) * 180;
    return emit("medium", "內角和", String(n), makeNumber(sum), [
      { t: "n 邊形內角和 = (n − 2) × 180。" },
      { m: `(${n} - 2) \\times 180 = ${sum}` },
    ], "凸多邊形的邊數如下。求內角和。");
  }

  function regularAngle(rng) {
    const n = pick(rng, POLYGONS);
    const interior = ((n - 2) * 180) / n;
    return emit("advanced", "一個內角", String(n), makeNumber(interior), [
      { t: "正多邊形先算內角和，再除以邊數。" },
      { m: `\\dfrac{(${n} - 2) \\times 180}{${n}} = ${interior}` },
    ], "正多邊形的邊數如下。求一個內角。");
  }

  function sidesFromAngle(rng) {
    const n = pick(rng, POLYGONS.filter((side) => side >= 4));
    const interior = ((n - 2) * 180) / n;
    const exterior = 180 - interior;
    return emit("advanced", "邊數", deg(interior), makeNumber(n), [
      { t: "外角 = 180 − 內角。正多邊形的外角和是 360 度。" },
      { m: `\\dfrac{360}{${exterior}} = ${n}` },
    ], "一個正多邊形的一個內角如下。求邊數。");
  }

  return {
    basic: [third, exterior],
    medium: [remote, baseAngles, interiorSum, third],
    advanced: [regularAngle, sidesFromAngle, regularAngle, sidesFromAngle],
  };
}

function similarUnit() {
  function side(rng) {
    const p = irand(rng, 2, 5);
    const q = p + irand(rng, 1, 4);
    const known = irand(rng, 3, 12);
    if (gcd(p, q) !== 1) return null;
    return emit("basic", "對應邊", `${p} : ${q} = ${known * p} : x`, makeNumber(known * q), [
      { t: "對應邊成比例。" },
      { m: `x = ${known * q}` },
    ], "兩個相似三角形的對應邊比是前面的比。求 x。");
  }

  function ratio(rng) {
    const p = irand(rng, 2, 6);
    const q = p + irand(rng, 1, 5);
    const k = irand(rng, 2, 6);
    if (gcd(p, q) !== 1) return null;
    return emit("basic", "相似比", listTex([p * k, q * k]), makeNumber(new Frac(p, q)), [
      { t: "相似比就是對應邊的比，寫成最簡分數。" },
      { m: new Frac(p, q).toLatex() },
    ], "較小三角形的一邊，和較大三角形的對應邊，依序如下。求相似比（小比大）。");
  }

  function perimeterFixed(rng) {
    const k = irand(rng, 2, 5);
    const small = irand(rng, 10, 30);
    return emit("medium", "較大的周長", `1 : ${k},\\, ${small}`, makeNumber(small * k), [
      { t: "周長的比等於相似比。" },
      { m: `${small} \\times ${k} = ${small * k}` },
    ], "相似比（小比大）與較小三角形的周長依序如下。求較大的周長。");
  }

  function area(rng) {
    const p = pick(rng, [2, 3, 4]);
    const q = p + pick(rng, [1, 2]);
    if (gcd(p, q) !== 1) return null;
    const small = irand(rng, 2, 8) * p * p;
    const large = (small / (p * p)) * q * q;
    if (large > 400) return null;
    return emit("medium", "較大的面積", `${p} : ${q},\\, ${small}`, makeNumber(large), [
      { t: "面積比是相似比的平方。" },
      { m: `${small} \\times \\dfrac{${q * q}}{${p * p}} = ${large}` },
    ], "相似比（小比大）與較小三角形的面積依序如下。求較大的面積。");
  }

  function shadow(rng) {
    const h1 = irand(rng, 2, 6);
    const s1 = irand(rng, 3, 9);
    const k = irand(rng, 2, 6);
    if (gcd(h1, s1) !== 1) return null;
    return emit("advanced", "樹高", `${h1} : ${s1} = x : ${s1 * k}`, makeNumber(h1 * k), [
      { t: "同一時間，樹高和影長成正比。" },
      { m: `x = ${h1 * k}` },
    ], `樹高 ${h1} 公尺時影長 ${s1} 公尺。另一棵樹的影長是 ${s1 * k} 公尺。求它的樹高（公尺）。`);
  }

  function smallArea(rng) {
    const p = pick(rng, [2, 3]);
    const q = p + 1;
    const large = irand(rng, 2, 6) * q * q;
    const small = (large / (q * q)) * p * p;
    return emit("advanced", "較小的面積", `${p} : ${q},\\, ${large}`, makeNumber(small), [
      { t: "面積比是相似比的平方。由大推小要除以這個平方。" },
      { m: `${large} \\times \\dfrac{${p * p}}{${q * q}} = ${small}` },
    ], "相似比（小比大）與較大三角形的面積依序如下。求較小的面積。");
  }

  return {
    basic: [side, ratio],
    medium: [perimeterFixed, area, perimeterFixed, side],
    advanced: [shadow, smallArea, shadow, smallArea],
  };
}

function circleUnit() {
  function inscribed(rng) {
    const half = irand(rng, 16, 80);
    return emit("basic", "圓周角", deg(half * 2), makeNumber(half), [
      { t: "同一段弧的圓周角是圓心角的一半。" },
      { m: `\\dfrac{${half * 2}}{2} = ${half}` },
    ], "圓心角如下。求同弧的圓周角。");
  }

  function central(rng) {
    const half = irand(rng, 18, 75);
    return emit("basic", "圓心角", deg(half), makeNumber(half * 2), [
      { t: "同一段弧的圓心角是圓周角的兩倍。" },
      { m: `${half} \\times 2 = ${half * 2}` },
    ], "圓周角如下。求同弧的圓心角。");
  }

  function semicircle(rng) {
    const a = irand(rng, 18, 68);
    return emit("medium", "另一個銳角", deg(a), makeNumber(90 - a), [
      { t: "直徑所對的圓周角是 90 度。三角形內角和是 180 度。" },
      { m: `90 - ${a} = ${90 - a}` },
    ], "AB 是直徑，C 在圓上，所以角 C 是直角。角 A 如下。求角 B。");
  }

  function cyclic(rng) {
    const a = irand(rng, 40, 130);
    return emit("medium", "對角", deg(a), makeNumber(180 - a), [
      { t: "圓內接四邊形的對角和是 180 度。" },
      { m: `180 - ${a} = ${180 - a}` },
    ], "圓內接四邊形的一個內角如下。求它的對角。");
  }

  function arcK(rng) {
    const r = irand(rng, 2, 12);
    const turn = pick(rng, [30, 45, 60, 90, 120, 180]);
    const k = new Frac(r * turn, 180);
    if (k.d > 4 || k.n > 40) return null;
    return emit("advanced", "弧長係數 k", `${r},\\, ${deg(turn)}`, makeNumber(k), [
      { t: "弧長 = 圓心角 / 360 × 2πr。題目要的是 π 的係數。" },
      { m: `k = \\dfrac{${turn}}{360} \\times 2 \\times ${r} = ${k.toLatex()}` },
    ], "半徑與圓心角依序如下。弧長是 kπ，求 k。");
  }

  function chord(rng) {
    const rows = [
      [3, 4, 5],
      [4, 3, 5],
      [5, 12, 13],
      [6, 8, 10],
      [8, 15, 17],
      [9, 12, 15],
    ];
    const [half, dist, radius] = pick(rng, rows);
    return emit("advanced", "圓心到弦的距離", listTex([radius, half * 2]), makeNumber(dist), [
      { t: "從圓心向弦作垂線，會把弦平分。半弦、這段距離、半徑構成直角三角形。" },
      { m: `\\sqrt{${radius}^{2} - ${half}^{2}} = ${dist}` },
    ], "半徑與弦長依序如下。求圓心到這條弦的距離。");
  }

  return {
    basic: [inscribed, central],
    medium: [semicircle, cyclic, inscribed, central],
    advanced: [arcK, chord, arcK, chord],
  };
}

function solidUnit() {
  function box(rng) {
    const l = irand(rng, 2, 12);
    const w = irand(rng, 2, 10);
    const h = irand(rng, 2, 9);
    const volume = l * w * h;
    if (volume > 500) return null;
    return emit("basic", "體積", listTex([l, w, h]), makeNumber(volume), [
      { t: "長方體體積 = 長 × 寬 × 高。" },
      { m: `${l} \\times ${w} \\times ${h} = ${volume}` },
    ], "長方體的長、寬、高如下。求體積。");
  }

  function surface(rng) {
    const l = irand(rng, 2, 8);
    const w = irand(rng, 2, 8);
    const h = irand(rng, 2, 8);
    const area = 2 * (l * w + l * h + w * h);
    return emit("basic", "表面積", listTex([l, w, h]), makeNumber(area), [
      { t: "六個面，兩兩成對。" },
      { m: `2(${l * w} + ${l * h} + ${w * h}) = ${area}` },
    ], "長方體的長、寬、高如下。求表面積。");
  }

  function cylinder(rng) {
    const r = irand(rng, 2, 8);
    const h = irand(rng, 2, 10);
    const k = r * r * h;
    if (k > 360) return null;
    return emit("medium", "體積係數 k", listTex([r, h]), makeNumber(k), [
      { t: "圓柱體積 = πr²h。這裡要的是 π 的係數。" },
      { m: `${r}^{2} \\times ${h} = ${k}` },
    ], "圓柱的底面半徑與高如下。體積是 kπ，求 k。");
  }

  function cone(rng) {
    const r = pick(rng, [2, 3, 4, 5, 6]);
    const h = irand(rng, 1, 12);
    if ((r * r * h) % 3 !== 0) return null;
    const k = (r * r * h) / 3;
    if (k === 0 || k > 200) return null;
    return emit("medium", "體積係數 k", listTex([r, h]), makeNumber(k), [
      { t: "圓錐體積 = πr²h / 3。這裡要的是 π 的係數。" },
      { m: `\\dfrac{${r * r} \\times ${h}}{3} = ${k}` },
    ], "圓錐的底面半徑與高如下。體積是 kπ，求 k。");
  }

  function pyramid(rng) {
    const l = irand(rng, 3, 10);
    const w = irand(rng, 3, 10);
    const h = pick(rng, [3, 6, 9, 12]);
    const volume = (l * w * h) / 3;
    return emit("advanced", "體積", listTex([l, w, h]), makeNumber(volume), [
      { t: "錐體體積 = 底面積 × 高 / 3。" },
      { m: `\\dfrac{${l * w} \\times ${h}}{3} = ${volume}` },
    ], "底面是長方形的錐體。底的長、寬與錐高如下。求體積。");
  }

  function share(rng) {
    const coneK = irand(rng, 4, 36);
    return emit("advanced", "圓錐的 k", String(coneK * 3), makeNumber(coneK), [
      { t: "底和高都相同時，圓錐體積是圓柱的三分之一。" },
      { m: `\\dfrac{${coneK * 3}}{3} = ${coneK}` },
    ], "圓柱和圓錐的底面半徑、高都相同。圓柱體積是這個數再乘以 π。圓錐體積是 kπ，求 k。");
  }

  return {
    basic: [box, surface],
    medium: [cylinder, cone, box, cylinder],
    advanced: [pyramid, share, pyramid, share],
  };
}

function statsUnit() {
  function mean(rng) {
    const n = 4;
    const target = irand(rng, 8, 24);
    const nums = [];
    let sum = 0;
    for (let i = 0; i < n - 1; i++) {
      const value = target + irand(rng, -6, 6);
      nums.push(value);
      sum += value;
    }
    const last = target * n - sum;
    if (last < 0 || last > 40) return null;
    nums.push(last);
    return emit("basic", "平均數", listTex(shuffle(rng, nums)), makeNumber(target), [
      { t: `總和是 ${target * n}，再除以 ${n}。` },
      { m: `\\dfrac{${target * n}}{${n}} = ${target}` },
    ], "求平均數。");
  }

  function median(rng) {
    const nums = Array.from({ length: 5 }, () => irand(rng, 2, 30));
    const sorted = nums.slice().sort((a, b) => a - b);
    return emit("basic", "中位數", listTex(nums), makeNumber(sorted[2]), [
      { t: "先由小到大排好。5 個數的中位數是第 3 個。" },
      { m: listTex(sorted) },
      { m: String(sorted[2]) },
    ], "求中位數。");
  }

  function mode(rng) {
    const chosen = irand(rng, 2, 12);
    const others = [];
    while (others.length < 3) {
      const value = irand(rng, 1, 16);
      if (value !== chosen && !others.includes(value)) others.push(value);
    }
    const data = shuffle(rng, [chosen, chosen, ...others]);
    return emit("medium", "眾數", listTex(data), makeNumber(chosen), [
      { t: "眾數是出現最多次的那個數。" },
      { m: String(chosen) },
    ], "求眾數。");
  }

  function missing(rng) {
    const known = Array.from({ length: 4 }, () => irand(rng, 55, 98));
    const target = irand(rng, 70, 90);
    const fifth = target * 5 - known.reduce((sum, value) => sum + value, 0);
    if (fifth < 40 || fifth > 100) return null;
    return emit("medium", "剩下的成績", listTex(known), makeNumber(fifth), [
      { t: `五次總分是 ${target * 5}。扣掉已知的四次。` },
      { m: String(fifth) },
    ], `五次成績的平均是 ${target}。其中四次如下。求剩下的那一次。`);
  }

  function shifted(rng) {
    const n = 5;
    const old = irand(rng, 62, 88);
    const delta = pick(rng, [-10, -5, 5, 10, 15]);
    const next = old + delta / n;
    if (!Number.isInteger(next)) return null;
    return emit("medium", "新的平均", listTex([old, delta]), makeNumber(next), [
      { t: `總分改變 ${delta}，平均就改變 ${delta} ÷ ${n}。` },
      { m: `${old} + \\dfrac{${delta}}{${n}} = ${next}` },
    ], `${n} 次成績的平均是第一個數。其中一次的分數加上第二個數（負的就是減少）。求新的平均。`);
  }

  function quartile(rng) {
    const nums = Array.from({ length: 5 }, () => irand(rng, 4, 36));
    const sorted = nums.slice().sort((a, b) => a - b);
    const iqr = sorted[3] - sorted[1];
    if (iqr === 0) return null;
    return emit("advanced", "四分位距", listTex(nums), makeNumber(iqr), [
      { t: "先排好。5 個數的中位數是第 3 個，第一四分位數是第 2 個，第三四分位數是第 4 個。" },
      { m: listTex(sorted) },
      { m: `${sorted[3]} - ${sorted[1]} = ${iqr}` },
    ], "求四分位距。下半部、上半部都不含中位數。");
  }

  function dropMax(rng) {
    const scores = Array.from({ length: 5 }, () => irand(rng, 50, 100));
    const max = Math.max(...scores);
    const rest = scores.reduce((sum, value) => sum + value, 0) - max;
    const answer = new Frac(rest, 4);
    return emit("advanced", "去掉最高分後的平均", listTex(scores), makeNumber(answer), [
      { t: "最高分若有重複，只去掉一個。剩下 4 個再平均。" },
      { m: `\\dfrac{${rest}}{4} = ${answer.toLatex()}` },
    ], "求去掉一個最高分之後的平均。");
  }

  return {
    basic: [mean, median],
    medium: [mode, missing, shifted, median],
    advanced: [quartile, dropMax, quartile, dropMax],
  };
}

function probUnit() {
  function oneDraw(rng) {
    const red = irand(rng, 1, 7);
    const blue = irand(rng, 1, 7);
    const answer = new Frac(red, red + blue);
    return emit("basic", "紅球的機率", listTex([red, blue]), makeNumber(answer), [
      { t: "每顆球機會相同。紅球數除以總數，並約成最簡分數。" },
      { m: answer.toLatex() },
    ], "袋中紅球、藍球的顆數依序如下。抽出 1 顆，求紅球的機率。");
  }

  function dice(rng) {
    const face = irand(rng, 1, 5);
    const answer = new Frac(6 - face, 6);
    return emit("basic", "點數大於這個數的機率", String(face), makeNumber(answer), [
      { t: "公正骰子有 6 面。" },
      { m: answer.toLatex() },
    ], "一顆公正骰子丟一次。求點數大於這個數的機率。");
  }

  function diceFixed(rng) {
    const goal = irand(rng, 2, 12);
    let ways = 0;
    for (let i = 1; i <= 6; i++) {
      const j = goal - i;
      if (j >= 1 && j <= 6) ways += 1;
    }
    if (ways === 0) return null;
    const answer = new Frac(ways, 36);
    return emit("medium", "點數和的機率", String(goal), makeNumber(answer), [
      { t: "兩顆骰子共 36 種結果，先數出和剛好是這個數的幾種。" },
      { m: answer.toLatex() },
    ], "兩顆公正骰子各丟一次。求點數和等於這個數的機率。");
  }

  function both(rng) {
    const red = irand(rng, 2, 6);
    const other = irand(rng, 1, 6);
    const n = red + other;
    const answer = new Frac(red, n).mul(new Frac(red - 1, n - 1));
    return emit("medium", "兩顆都是紅球", listTex([red, other]), makeNumber(answer), [
      { t: "不放回。第一顆紅的機率乘上第二顆還是紅的機率。" },
      { m: `\\dfrac{${red}}{${n}} \\times \\dfrac{${red - 1}}{${n - 1}} = ${answer.toLatex()}` },
    ], "袋中紅球與非紅球的顆數依序如下。不放回連抽 2 顆，求兩顆都是紅球的機率。");
  }

  function complement(rng) {
    const red = irand(rng, 1, 5);
    const blue = irand(rng, 2, 6);
    const n = red + blue;
    const none = new Frac(blue, n).mul(new Frac(blue - 1, n - 1));
    const answer = new Frac(1, 1).sub(none);
    if (answer.isZero()) return null;
    return emit("advanced", "至少一顆紅球", listTex([red, blue]), makeNumber(answer), [
      { t: "先算兩顆都不是紅的，再用 1 去減。" },
      { m: `1 - \\dfrac{${blue}}{${n}} \\times \\dfrac{${blue - 1}}{${n - 1}} = ${answer.toLatex()}` },
    ], "袋中紅球、藍球的顆數依序如下。不放回連抽 2 顆，求至少一顆紅球的機率。");
  }

  function given(rng) {
    const red = irand(rng, 1, 6);
    const white = irand(rng, 1, 6);
    const blue = irand(rng, 1, 5);
    const answer = new Frac(red, red + white);
    return emit("advanced", "已知不是藍球，是紅球的機率", listTex([red, white, blue]), makeNumber(answer), [
      { t: "已知不是藍球，剩下的可能只在紅球和白球裡。" },
      { m: `\\dfrac{${red}}{${red + white}} = ${answer.toLatex()}` },
    ], "袋中紅球、白球、藍球的顆數依序如下。抽出 1 顆，已知不是藍球。求它是紅球的機率。");
  }

  return {
    basic: [oneDraw, dice],
    medium: [diceFixed, both, oneDraw, diceFixed],
    advanced: [complement, given, complement, given],
  };
}

export const CAP_UNITS = [
  {
    id: "gcf",
    domain: "數與式",
    grade: "國一上",
    name: "最大公因數與最小公倍數",
    blurb: "兩數、三數的最大公因數和最小公倍數，以及乘積關係。",
    hint: "正整數，例如 12",
    templates: gcfUnit(),
  },
  {
    id: "seq",
    domain: "代數",
    grade: "國二下",
    name: "等差數列",
    blurb: "第 n 項、公差，以及前 n 項和。",
    hint: "整數，例如 23",
    templates: seqUnit(),
  },
  {
    id: "linefn",
    domain: "代數",
    grade: "國三上",
    name: "線型函數",
    blurb: "斜率、截距、代入求值，以及平行線。",
    hint: "整數或最簡分數，例如 -3/2",
    templates: linefnUnit(),
  },
  {
    id: "quadfn",
    domain: "代數",
    grade: "國三上",
    name: "二次函數",
    blurb: "代入、對稱軸、頂點、判別式。",
    hint: "整數或最簡分數，例如 -1/2",
    templates: quadfnUnit(),
  },
  {
    id: "pyth",
    domain: "幾何",
    grade: "國二上",
    name: "畢氏定理",
    blurb: "直角三角形的邊、兩點距離、斜邊上的高。",
    hint: "整數或最簡根式，例如 2√5",
    templates: pythUnit(),
  },
  {
    id: "angle",
    domain: "幾何",
    grade: "國二上",
    name: "三角形與多邊形的角",
    blurb: "內角、外角、等腰三角形，以及正多邊形。",
    hint: "度數直接寫數字，例如 72",
    templates: angleUnit(),
  },
  {
    id: "similar",
    domain: "幾何",
    grade: "國二下",
    name: "相似形",
    blurb: "對應邊、周長比，以及面積比。",
    hint: "整數或最簡分數，例如 15 或 2/3",
    templates: similarUnit(),
  },
  {
    id: "circle",
    domain: "幾何",
    grade: "國三上",
    name: "圓",
    blurb: "圓心角與圓周角、內接四邊形、弧長與弦心距。",
    hint: "度數直接寫數字；弧長係數例如 5/2",
    templates: circleUnit(),
  },
  {
    id: "solid",
    domain: "幾何",
    grade: "國三上",
    name: "柱體與錐體",
    blurb: "長方體，以及圓柱、圓錐、錐體。有 π 時只寫係數。",
    hint: "整數；體積是 kπ 時只寫 k",
    templates: solidUnit(),
  },
  {
    id: "stats",
    domain: "統計與機率",
    grade: "國三下",
    name: "統計",
    blurb: "平均數、中位數、眾數、四分位距。",
    hint: "整數或最簡分數，例如 85 或 17/2",
    templates: statsUnit(),
  },
  {
    id: "prob",
    domain: "統計與機率",
    grade: "國三下",
    name: "機率",
    blurb: "古典機率、兩顆骰子、不放回，以及已知條件。",
    hint: "最簡分數，例如 3/5",
    templates: probUnit(),
  },
];
