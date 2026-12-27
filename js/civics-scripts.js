// Original junior-high civics animation scripts and shared institutional diagram helpers.
// Pilot unit: gov. The player stays in history-anim.js. No imports.

const VIEWBOX = "0 0 640 340";

function label(x, y, text, className) {
  return {
    tag: "text",
    className: className || "ha-svg-label ha-card-label",
    attrs: { x: String(x), y: String(y) },
    text,
  };
}

function gridLines() {
  const grid = [];
  for (let x = 40; x <= 600; x += 40) {
    grid.push({ tag: "line", className: "ha-cv-grid", attrs: { x1: String(x), y1: "0", x2: String(x), y2: "340" } });
  }
  for (let y = 40; y <= 320; y += 40) {
    grid.push({ tag: "line", className: "ha-cv-grid", attrs: { x1: "0", y1: String(y), x2: "640", y2: String(y) } });
  }
  return grid;
}

function arrowDefs() {
  return {
    tag: "defs",
    children: [
      {
        tag: "marker",
        attrs: { id: "ha-cv-arrow-teal", markerWidth: "8", markerHeight: "8", refX: "6", refY: "4", orient: "auto" },
        children: [{ tag: "path", className: "ha-cv-arrow-teal", attrs: { d: "M0 0 L8 4 L0 8 Z" } }],
      },
      {
        tag: "marker",
        attrs: { id: "ha-cv-arrow-amber", markerWidth: "8", markerHeight: "8", refX: "6", refY: "4", orient: "auto" },
        children: [{ tag: "path", className: "ha-cv-arrow-amber", attrs: { d: "M0 0 L8 4 L0 8 Z" } }],
      },
      {
        tag: "marker",
        attrs: { id: "ha-cv-arrow-blue", markerWidth: "8", markerHeight: "8", refX: "6", refY: "4", orient: "auto" },
        children: [{ tag: "path", className: "ha-cv-arrow-blue", attrs: { d: "M0 0 L8 4 L0 8 Z" } }],
      },
    ],
  };
}

function canvasBase() {
  return [
    arrowDefs(),
    { tag: "rect", className: "ha-cv-canvas", attrs: { x: "0", y: "0", width: "640", height: "340" } },
    { tag: "g", className: "ha-cv-grid-layer", children: gridLines() },
    { tag: "rect", className: "ha-cv-frame", attrs: { x: "8", y: "8", width: "624", height: "324", rx: "12" } },
  ];
}

function nodeCard(x, y, w, h, lines, toneClass, delayClass) {
  const children = [
    { tag: "rect", attrs: { x: "0", y: "0", width: String(w), height: String(h), rx: "10" } },
    { tag: "rect", className: "ha-cv-accent", attrs: { x: "0", y: "10", width: "7", height: String(Math.max(h - 20, 12)), rx: "3" } },
  ];
  const startY = lines.length === 1 ? Math.round(h / 2 + 5) : 26;
  lines.forEach((line, index) => {
    children.push(label(w / 2 + 2, startY + index * 22, line, "ha-svg-label ha-card-label"));
  });
  return {
    tag: "g",
    className: `ha-civic ha-cv-node ${toneClass || ""} ${delayClass || "ha-pop"}`.trim(),
    attrs: { transform: `translate(${x} ${y})` },
    children,
  };
}

function flowDot(className, toneClass) {
  return {
    tag: "circle",
    className: `ha-cv-flow ${className || ""} ${toneClass || ""}`.trim(),
    attrs: { cx: "0", cy: "0", r: "4.5" },
  };
}

function arrowPath(d, className, markerId) {
  return {
    tag: "path",
    className: `ha-cv-arrow ha-draw ${className || ""}`.trim(),
    attrs: { d, "marker-end": `url(#${markerId || "ha-cv-arrow-teal"})` },
  };
}

function withSceneMeta(script) {
  return {
    ...script,
    scenes: script.scenes.map((scene) => {
      const durationSec = Number(scene.durationSec) || 12;
      return {
        ...scene,
        yearLabel: scene.yearLabel || scene.hud?.year || scene.era || "",
        caption: scene.caption || scene.summary || "",
        durationMs: scene.durationMs || durationSec * 1000,
      };
    }),
  };
}

const GOV_SCRIPT = {
  unit: "gov",
  title: "民主政治與政府",
  panelTitle: "1 分鐘看懂這個公民概念",
  domain: "civics",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "民主政治",
      yearLabel: "主權在民",
      title: "民主政治與主權在民",
      durationSec: 12,
      summary: "民主政治以主權在民為核心，採代議民主與法治原則。人民透過定期選舉授權政府，政府依法施政並接受監督，形成責任政治的雙向循環。",
      narration: "民主政治強調主權在民。人民以定期選舉授權政府，政府依法施政並接受監督，形成代議民主與責任政治的循環。",
      keywords: ["主權在民", "代議民主", "法治原則", "定期選舉", "責任政治"],
      hud: { year: "主權在民", event: "授權與監督循環" },
      legend: [
        { text: "人民授權", swatch: "ha-legend-canal" },
        { text: "依法監督", swatch: "ha-legend-arrow" },
        { text: "民主原則", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 20, 112, 44, ["主權在民"], "ha-cv-principle"),
          nodeCard(140, 20, 112, 44, ["代議民主"], "ha-cv-principle", "ha-pop ha-pop-2"),
          nodeCard(264, 20, 112, 44, ["法治原則"], "ha-cv-principle", "ha-pop ha-pop-3"),
          nodeCard(388, 20, 112, 44, ["定期選舉"], "ha-cv-principle", "ha-pop ha-pop-4"),
          nodeCard(512, 20, 112, 44, ["責任政治"], "ha-cv-principle"),
          nodeCard(28, 128, 156, 92, ["人民", "投票選代表"], "ha-cv-people"),
          nodeCard(456, 128, 156, 92, ["政府", "依法來施政"], "ha-cv-gov", "ha-pop ha-pop-2"),
          nodeCard(236, 86, 168, 48, ["投票授權"], "ha-cv-auth", "ha-pop ha-pop-3"),
          nodeCard(236, 214, 168, 48, ["依法監督"], "ha-cv-watch", "ha-pop ha-pop-4"),
          arrowPath("M184 150 C 208 122, 220 110, 236 110", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M404 110 C 424 110, 444 122, 456 150", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M456 198 C 444 230, 424 238, 404 238", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M236 238 C 216 238, 196 226, 184 198", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          flowDot("ha-cv-flow-s1-auth", "ha-cv-dot-teal"),
          flowDot("ha-cv-flow-s1-watch", "ha-cv-dot-amber"),
          nodeCard(196, 286, 248, 36, ["授權與課責雙向循環"], "ha-cv-foot"),
        ],
      },
    },
    {
      id: 2,
      era: "中央政府",
      yearLabel: "五權分立",
      title: "中央政府與五權分立",
      durationSec: 12,
      summary: "總統為國家元首，任命行政院長無須立法院同意。行政、立法、司法、考試、監察五院分工，依現行憲法與憲法增修條文行使職權。本圖僅供教學說明。",
      narration: "總統是國家元首，任命行政院長無須立法院同意。行政、立法、司法、考試、監察五院分工，依憲法與增修條文行使職權。",
      keywords: ["總統", "行政院", "立法院", "五權分立", "憲法增修條文"],
      hud: { year: "五權分立", event: "總統與五院分工" },
      legend: [
        { text: "國家元首", swatch: "ha-legend-arrow" },
        { text: "五院職權", swatch: "ha-legend-grid" },
        { text: "任命關係", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(196, 18, 248, 70, ["總統", "國家元首"], "ha-cv-president"),
          nodeCard(214, 108, 212, 48, ["任命閣揆・無須同意"], "ha-cv-auth", "ha-pop ha-pop-2"),
          arrowPath("M320 88 L 320 108", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M320 156 L 320 194", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          flowDot("ha-cv-flow-s2-appoint", "ha-cv-dot-amber"),
          nodeCard(16, 196, 112, 88, ["立法院", "議決法律"], "ha-cv-legis"),
          nodeCard(140, 196, 112, 88, ["司法院", "審判解釋"], "ha-cv-jud", "ha-pop ha-pop-2"),
          nodeCard(264, 196, 112, 88, ["行政院", "最高行政"], "ha-cv-exec", "ha-pop ha-pop-3"),
          nodeCard(388, 196, 112, 88, ["考試院", "考選銓敘"], "ha-cv-exam", "ha-pop ha-pop-4"),
          nodeCard(512, 196, 112, 88, ["監察院", "彈劾糾舉"], "ha-cv-control"),
          nodeCard(148, 300, 344, 28, ["五院分工・依憲法及增修條文"], "ha-cv-foot"),
        ],
      },
    },
    {
      id: 3,
      era: "權力制衡",
      yearLabel: "行政與立法",
      title: "權力制衡機制（行政 vs 立法）",
      durationSec: 12,
      summary: "立法院可質詢、審查預算、議決法律案並提出不信任案；通過後行政院長十日內辭職，並得同時呈請總統解散立法院。行政院經總統核可可移請覆議，全體立委二分之一以上維持原案即應接受。",
      narration: "立法院可質詢、審查預算並提不信任案。覆議須經總統核可；全體立委過半維持原案，行政院應接受。",
      keywords: ["質詢", "不信任案", "覆議", "解散立法院", "二分之一"],
      hud: { year: "權力制衡", event: "行政與立法互相監督" },
      legend: [
        { text: "立法監督", swatch: "ha-legend-grid" },
        { text: "行政覆議", swatch: "ha-legend-arrow" },
        { text: "制衡流程", swatch: "ha-legend-fire" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(14, 28, 168, 284, ["立法院", "質詢官員", "審查預算", "議決法律案", "不信任案"], "ha-cv-legis"),
          nodeCard(458, 28, 168, 284, ["行政院", "最高行政", "依法行政", "移請覆議", "接受決議"], "ha-cv-exec", "ha-pop ha-pop-2"),
          nodeCard(206, 36, 228, 52, ["質詢・預算・法律案"], "ha-cv-legis", "ha-pop ha-pop-3"),
          nodeCard(206, 118, 228, 92, ["不信任案通過", "閣揆十日內辭職", "得呈請解散立院"], "ha-cv-watch", "ha-pop ha-pop-4"),
          nodeCard(206, 232, 228, 84, ["總統核可後覆議", "全體立委過半維持", "行政院即應接受"], "ha-cv-auth"),
          arrowPath("M182 62 L 206 62", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          arrowPath("M434 62 L 458 62", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          arrowPath("M182 164 L 206 164", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M434 164 L 458 164", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M458 276 L 434 276", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M206 276 L 182 276", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          flowDot("ha-cv-flow-s3-check", "ha-cv-dot-blue"),
          flowDot("ha-cv-flow-s3-review", "ha-cv-dot-teal"),
        ],
      },
    },
    {
      id: 4,
      era: "地方自治",
      yearLabel: "均權制度",
      title: "中央與地方均權及地方自治",
      durationSec: 12,
      summary: "均權制度是全國一致的事務歸中央，因地制宜的事務歸地方。地方行政機關如縣市政府，與地方立法機關如縣市議會，互相監督並合作推動自治。",
      narration: "均權制度是全國一致歸中央，因地制宜歸地方。縣市政府與縣市議會互相監督，並合作推動地方自治。",
      keywords: ["均權制度", "地方自治", "縣市政府", "縣市議會", "因地制宜"],
      hud: { year: "均權制度", event: "中央與地方分層治理" },
      legend: [
        { text: "中央事務", swatch: "ha-legend-arrow" },
        { text: "地方行政", swatch: "ha-legend-canal" },
        { text: "地方立法", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(70, 20, 500, 72, ["中央政府", "全國一致之事務"], "ha-cv-president"),
          nodeCard(214, 112, 212, 48, ["均權・因地制宜"], "ha-cv-auth", "ha-pop ha-pop-2"),
          arrowPath("M320 92 L 320 112", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M250 160 L 160 196", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M390 160 L 480 196", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          flowDot("ha-cv-flow-s4-local", "ha-cv-dot-teal"),
          nodeCard(24, 200, 270, 88, ["地方行政機關", "縣市政府等"], "ha-cv-people", "ha-pop ha-pop-3"),
          nodeCard(346, 200, 270, 88, ["地方立法機關", "縣市議會等"], "ha-cv-legis", "ha-pop ha-pop-4"),
          nodeCard(214, 300, 212, 28, ["互相監督並合作"], "ha-cv-foot"),
          arrowPath("M294 244 L 346 244", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
        ],
      },
    },
    {
      id: 5,
      era: "公民參與",
      yearLabel: "民意匯聚",
      title: "政黨政治、利益團體與公民參與",
      durationSec: 12,
      summary: "政黨提出候選人與政策，以取得執政權為目標。利益團體不以執政為目的，而以遊說與倡議影響公共政策。公民也可透過公投與公共參與表達意見。本說明不構成個案法律諮詢。",
      narration: "政黨提名並以執政為目標。利益團體不以執政為目的，而以遊說倡議影響政策。公民也可透過公投參與。",
      keywords: ["政黨政治", "利益團體", "遊說", "公民投票", "公共參與"],
      hud: { year: "民意匯聚", event: "政黨、團體與公民參與" },
      legend: [
        { text: "政黨競爭", swatch: "ha-legend-grid" },
        { text: "團體倡議", swatch: "ha-legend-arrow" },
        { text: "公民參與", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 22, 188, 100, ["政黨", "提名與政策競爭", "以執政為目標"], "ha-cv-legis"),
          nodeCard(226, 22, 188, 100, ["利益團體", "遊說與倡議", "不以執政為目的"], "ha-cv-watch", "ha-pop ha-pop-2"),
          nodeCard(436, 22, 188, 100, ["公民參與", "公投與公共參與", "表達公共意見"], "ha-cv-people", "ha-pop ha-pop-3"),
          arrowPath("M110 122 L 250 214", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          arrowPath("M320 122 L 320 214", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M530 122 L 390 214", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          flowDot("ha-cv-flow-s5-party", "ha-cv-dot-blue"),
          flowDot("ha-cv-flow-s5-group", "ha-cv-dot-amber"),
          flowDot("ha-cv-flow-s5-civic", "ha-cv-dot-teal"),
          nodeCard(176, 214, 288, 72, ["民意匯聚", "形成公共政策"], "ha-cv-gov", "ha-pop ha-pop-4"),
          nodeCard(148, 300, 344, 28, ["多元管道・共同影響公共決策"], "ha-cv-foot"),
        ],
      },
    },
  ],
};

const CIVICS_SCRIPTS = {
  gov: withSceneMeta(GOV_SCRIPT),
};

const CivicsScripts = {
  CIVICS_SCRIPTS,
  VIEWBOX,
  canvasBase,
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = CivicsScripts;
}

export default CivicsScripts;
export { CIVICS_SCRIPTS, VIEWBOX, canvasBase };
