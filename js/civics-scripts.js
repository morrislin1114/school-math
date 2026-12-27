// Original junior-high civics animation scripts and shared institutional diagram helpers.
// Units: gov, law, econ, rights. The player stays in history-anim.js. No imports.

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
      narration: "立法院可質詢、審查預算並提不信任案。覆議須經總統核可；全體立委二分之一以上維持原案，行政院應接受。",
      keywords: ["質詢", "不信任案", "覆議", "解散立法院", "二分之一以上"],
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
          nodeCard(206, 232, 228, 84, ["總統核可後覆議", "二分之一以上維持", "行政院即應接受"], "ha-cv-auth"),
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
          arrowPath("M294 236 L 346 236", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M346 252 L 294 252", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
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

const LAW_SCRIPT = {
  unit: "law",
  title: "法律責任與權利救濟",
  panelTitle: "1 分鐘看懂這個公民概念",
  domain: "civics",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "法律責任",
      yearLabel: "三大責任",
      title: "三大法律責任總覽",
      durationSec: 12,
      summary: "法律責任可分成民事、刑事與行政三種。民事以填補損害為主，刑事科處罰金或徒刑等刑罰，行政則處以罰鍰或吊扣等行政罰。罰金與罰鍰名稱相近，性質不同。",
      narration: "請先分清三種法律責任：民事、刑事與行政。罰金屬於刑罰，罰鍰屬於行政罰，兩者絕對不可混為一談。",
      keywords: ["民事責任", "刑事責任", "行政責任", "罰金", "罰鍰"],
      hud: { year: "三大責任", event: "民事・刑事・行政" },
      legend: [
        { text: "民事填補", swatch: "ha-legend-canal" },
        { text: "刑事刑罰", swatch: "ha-legend-fire" },
        { text: "行政罰鍰", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 20, 196, 112, ["民事責任", "侵害他人權益", "以賠償為主"], "ha-cv-people"),
          nodeCard(222, 20, 196, 112, ["刑事責任", "犯罪行為處罰", "罰金屬刑罰"], "ha-cv-watch", "ha-pop ha-pop-2"),
          nodeCard(428, 20, 196, 112, ["行政責任", "違反行政法規", "罰鍰屬行政罰"], "ha-cv-auth", "ha-pop ha-pop-3"),
          arrowPath("M114 132 L 200 168", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M320 132 L 320 168", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M526 132 L 440 168", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          flowDot("ha-cv-flow-law-s1", "ha-cv-dot-amber"),
          nodeCard(70, 168, 500, 72, ["罰金是刑罰", "罰鍰是行政罰"], "ha-cv-president", "ha-pop ha-pop-4"),
          nodeCard(120, 268, 400, 48, ["三種責任・不可互相取代"], "ha-cv-foot"),
        ],
      },
    },
    {
      id: 2,
      era: "民事救濟",
      yearLabel: "民法成年",
      title: "民事責任與救濟流程",
      durationSec: 12,
      summary: "民法自二〇二三年起以滿十八歲為成年。滿七歲未滿十八歲為限制行為能力人。民事糾紛可先和解或調解，不成再提起民事訴訟，請求損害賠償。本圖為教學簡化。",
      narration: "民法規定滿十八歲為成年。滿七歲未滿十八歲是限制行為能力人。民事糾紛可先和解或調解，不成再提民事訴訟。",
      keywords: ["十八歲成年", "限制行為能力", "損害賠償", "和解", "民事訴訟"],
      hud: { year: "民法成年", event: "和解・調解・訴訟" },
      legend: [
        { text: "行為能力", swatch: "ha-legend-canal" },
        { text: "紛爭解決", swatch: "ha-legend-arrow" },
        { text: "損害賠償", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 18, 196, 88, ["未滿七歲", "無行為能力"], "ha-cv-principle"),
          nodeCard(222, 18, 196, 88, ["滿七歲未滿十八", "限制行為能力"], "ha-cv-watch", "ha-pop ha-pop-2"),
          nodeCard(428, 18, 196, 88, ["滿十八歲", "民法成年"], "ha-cv-people", "ha-pop ha-pop-3"),
          nodeCard(16, 148, 168, 72, ["和解", "雙方自行協商"], "ha-cv-auth"),
          nodeCard(236, 148, 168, 72, ["調解", "第三人協助"], "ha-cv-legis", "ha-pop ha-pop-2"),
          nodeCard(456, 148, 168, 72, ["民事訴訟", "法院依法裁判"], "ha-cv-jud", "ha-pop ha-pop-3"),
          arrowPath("M184 184 L 236 184", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M404 184 L 456 184", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          flowDot("ha-cv-flow-law-s2", "ha-cv-dot-teal"),
          nodeCard(120, 256, 400, 60, ["可請求損害賠償", "先溝通・再訴訟"], "ha-cv-foot"),
        ],
      },
    },
    {
      id: 3,
      era: "刑事責任",
      yearLabel: "少年保護",
      title: "刑事責任與少年保護優先",
      durationSec: 12,
      summary: "刑法第十八條規定：未滿十四歲不罰，十四歲以上未滿十八歲得減輕其刑，滿十八歲負完全刑事責任。十二歲以上未滿十八歲觸法，優先適用少年事件處理法。",
      narration: "未滿十四歲不罰，十四歲以上未滿十八歲得減輕其刑，滿十八歲負完全刑責。十二歲以上未滿十八歲觸法，優先適用少年事件處理法。",
      keywords: ["刑法第十八條", "未滿十四歲", "減輕其刑", "少年事件處理法", "完全刑責"],
      hud: { year: "少年保護", event: "責任能力與少事法" },
      legend: [
        { text: "不罰或減輕", swatch: "ha-legend-canal" },
        { text: "完全刑責", swatch: "ha-legend-fire" },
        { text: "少事先行", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 20, 196, 112, ["未滿十四歲", "刑法不罰"], "ha-cv-people"),
          nodeCard(222, 20, 196, 112, ["十四以上未滿十八", "得減輕其刑"], "ha-cv-watch", "ha-pop ha-pop-2"),
          nodeCard(428, 20, 196, 112, ["滿十八歲", "完全刑事責任"], "ha-cv-jud", "ha-pop ha-pop-3"),
          arrowPath("M114 132 L 200 176", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M320 132 L 320 176", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M526 132 L 440 176", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          flowDot("ha-cv-flow-law-s3", "ha-cv-dot-amber"),
          nodeCard(48, 176, 544, 72, ["十二歲以上未滿十八歲觸法", "優先適用少年事件處理法"], "ha-cv-auth", "ha-pop ha-pop-4"),
          nodeCard(120, 272, 400, 44, ["保護優先・教育與輔導"], "ha-cv-foot"),
        ],
      },
    },
    {
      id: 4,
      era: "行政救濟",
      yearLabel: "訴願訴訟",
      title: "行政責任與行政救濟",
      durationSec: 12,
      summary: "違反行政法規，可能被處罰鍰、吊扣證照等行政罰。人民若不服行政處分，可先向主管機關提起訴願；仍不服時，再向行政法院提起行政訴訟。",
      narration: "違反行政法規，可能被處罰鍰或吊扣證照等行政罰。不服行政處分，可先提起訴願，仍不服再向行政法院提起行政訴訟。",
      keywords: ["行政罰", "罰鍰", "吊扣", "訴願", "行政訴訟"],
      hud: { year: "訴願訴訟", event: "行政處分與救濟" },
      legend: [
        { text: "行政處罰", swatch: "ha-legend-fire" },
        { text: "訴願先行", swatch: "ha-legend-arrow" },
        { text: "行政訴訟", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 22, 188, 100, ["違反行政法規", "依法應受處罰"], "ha-cv-watch"),
          nodeCard(226, 22, 188, 100, ["行政罰", "罰鍰或吊扣"], "ha-cv-auth", "ha-pop ha-pop-2"),
          nodeCard(436, 22, 188, 100, ["不服處分", "依法尋求救濟"], "ha-cv-people", "ha-pop ha-pop-3"),
          arrowPath("M204 72 L 226 72", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M414 72 L 436 72", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M320 122 L 320 156", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          flowDot("ha-cv-flow-law-s4", "ha-cv-dot-blue"),
          nodeCard(70, 156, 220, 88, ["訴願", "先向主管機關請求"], "ha-cv-legis", "ha-pop ha-pop-4"),
          nodeCard(350, 156, 220, 88, ["行政訴訟", "再向行政法院起訴"], "ha-cv-jud"),
          arrowPath("M290 200 L 350 200", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          nodeCard(120, 272, 400, 44, ["訴願在前・行政訴訟在後"], "ha-cv-foot"),
        ],
      },
    },
    {
      id: 5,
      era: "權利救濟",
      yearLabel: "法治原則",
      title: "權利救濟與無罪推定",
      durationSec: 12,
      summary: "法治要求正當法律程序，刑事程序並採無罪推定。權利受侵害時，可申請法律扶助或依法申訴救濟。本圖為教學簡化圖解，非正式法律意見。",
      narration: "法治要求正當法律程序與無罪推定。權利受侵害時，可申請法律扶助或依法申訴救濟。本圖為教學簡化圖解，非正式法律意見。",
      keywords: ["正當法律程序", "無罪推定", "法律扶助", "申訴救濟", "法治原則"],
      hud: { year: "法治原則", event: "程序保障與救濟" },
      legend: [
        { text: "程序保障", swatch: "ha-legend-grid" },
        { text: "無罪推定", swatch: "ha-legend-canal" },
        { text: "扶助申訴", swatch: "ha-legend-arrow" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 22, 196, 112, ["正當法律程序", "依法定步驟處理"], "ha-cv-legis"),
          nodeCard(222, 22, 196, 112, ["無罪推定", "未經判決有罪前"], "ha-cv-people", "ha-pop ha-pop-2"),
          nodeCard(428, 22, 196, 112, ["法律扶助", "協助依法救濟"], "ha-cv-auth", "ha-pop ha-pop-3"),
          arrowPath("M114 134 L 200 176", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          arrowPath("M320 134 L 320 176", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M526 134 L 440 176", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          flowDot("ha-cv-flow-law-s5", "ha-cv-dot-teal"),
          nodeCard(70, 176, 500, 64, ["申訴與訴訟等救濟管道", "權利受侵害可依法請求"], "ha-cv-gov", "ha-pop ha-pop-4"),
          nodeCard(48, 268, 544, 48, ["本圖為教學簡化圖解，非正式法律意見。"], "ha-cv-foot"),
        ],
      },
    },
  ],
};

const ECON_SCRIPT = {
  unit: "econ",
  title: "市場、誘因與經濟生活",
  panelTitle: "1 分鐘看懂這個公民概念",
  domain: "civics",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "選擇代價",
      yearLabel: "機會成本",
      title: "稀少性、選擇與機會成本",
      durationSec: 12,
      summary: "資源有限而慾望無窮，因此稱為稀少性，人們必須做出選擇。做出選擇時，放棄的其他選項中價值最高者，就是這次決定的機會成本。",
      narration: "資源有限而慾望無窮，所以必須選擇。做出選擇時，放棄的其他選項中價值最高者，就是這次決定的機會成本。",
      keywords: ["稀少性", "選擇", "機會成本", "資源有限", "慾望無窮"],
      hud: { year: "機會成本", event: "稀少迫使選擇" },
      legend: [
        { text: "資源限制", swatch: "ha-legend-fire" },
        { text: "必須選擇", swatch: "ha-legend-arrow" },
        { text: "機會成本", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 22, 292, 88, ["資源有限", "無法滿足全部需要"], "ha-cv-watch"),
          nodeCard(332, 22, 292, 88, ["慾望無窮", "想要的往往更多"], "ha-cv-auth", "ha-pop ha-pop-2"),
          arrowPath("M162 110 L 250 148", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M478 110 L 390 148", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          flowDot("ha-cv-flow-econ-s1", "ha-cv-dot-amber"),
          nodeCard(176, 148, 288, 64, ["因此必須選擇"], "ha-cv-people", "ha-pop ha-pop-3"),
          arrowPath("M320 212 L 320 236", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          nodeCard(70, 236, 500, 80, ["機會成本", "放棄選項中價值最高者"], "ha-cv-president", "ha-pop ha-pop-4"),
        ],
      },
    },
    {
      id: 2,
      era: "市場法則",
      yearLabel: "供需均衡",
      title: "誘因與供需法則",
      durationSec: 12,
      summary: "誘因會改變人的行為：正向誘因鼓勵某種行動，負向誘因則加以抑制。需求法則是價高量減，供給法則是價高量增，兩者相交形成市場均衡價格。",
      narration: "正向誘因鼓勵某種行為，負向誘因則加以抑制。需求法則是價高量減，供給法則是價高量增，兩者相交形成市場均衡價格。",
      keywords: ["誘因", "需求法則", "供給法則", "均衡價格", "價高量減"],
      hud: { year: "供需均衡", event: "誘因與市場價格" },
      legend: [
        { text: "行為誘因", swatch: "ha-legend-canal" },
        { text: "需求供給", swatch: "ha-legend-arrow" },
        { text: "均衡價格", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 18, 292, 72, ["正向誘因", "鼓勵某種行為"], "ha-cv-people"),
          nodeCard(332, 18, 292, 72, ["負向誘因", "抑制某種行為"], "ha-cv-watch", "ha-pop ha-pop-2"),
          nodeCard(16, 118, 292, 88, ["需求法則", "價高量減"], "ha-cv-legis", "ha-pop ha-pop-3"),
          nodeCard(332, 118, 292, 88, ["供給法則", "價高量增"], "ha-cv-exam", "ha-pop ha-pop-4"),
          arrowPath("M162 206 L 250 236", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          arrowPath("M478 206 L 390 236", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          flowDot("ha-cv-flow-econ-s2", "ha-cv-dot-blue"),
          nodeCard(120, 236, 400, 80, ["市場均衡價格", "需求與供給相交"], "ha-cv-president"),
        ],
      },
    },
    {
      id: 3,
      era: "價格機能",
      yearLabel: "回復均衡",
      title: "市場機能與價格調節",
      durationSec: 12,
      summary: "供過於求時，價格傾向下降以消化剩餘；供不應求時，價格傾向上升以抑制搶購。價格機能會引導買賣雙方調整，讓市場重新回到均衡。",
      narration: "供過於求時，價格會下降以調節市場；供不應求時，價格會上升。價格機能會引導買賣雙方，讓市場重新回到均衡。",
      keywords: ["供過於求", "供不應求", "降價", "漲價", "價格機能"],
      hud: { year: "回復均衡", event: "價格自動調節" },
      legend: [
        { text: "剩餘降價", swatch: "ha-legend-fire" },
        { text: "短缺漲價", swatch: "ha-legend-canal" },
        { text: "回復均衡", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 22, 292, 100, ["供過於求", "賣方競相降價"], "ha-cv-watch"),
          nodeCard(332, 22, 292, 100, ["供不應求", "買方推升價格"], "ha-cv-auth", "ha-pop ha-pop-2"),
          arrowPath("M162 122 L 250 164", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M478 122 L 390 164", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          flowDot("ha-cv-flow-econ-s3", "ha-cv-dot-teal"),
          nodeCard(70, 164, 500, 80, ["價格機能調節", "引導市場回復均衡"], "ha-cv-people", "ha-pop ha-pop-3"),
          arrowPath("M320 244 L 320 268", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          nodeCard(120, 268, 400, 48, ["漲跌之間・數量重新配合"], "ha-cv-foot"),
        ],
      },
    },
    {
      id: 4,
      era: "分工交易",
      yearLabel: "比較利益",
      title: "成本、利潤與比較利益",
      durationSec: 12,
      summary: "銷貨收入減去生產成本就是利潤。比較利益原則是依較低機會成本專業分工，再透過交易，讓參與分工的各方都能得到好處。",
      narration: "銷貨收入減去生產成本就是利潤。比較利益原則是依較低機會成本專業分工，再透過交易，讓彼此都能得到好處。",
      keywords: ["生產成本", "利潤", "比較利益", "專業分工", "交易"],
      hud: { year: "比較利益", event: "分工之後再交易" },
      legend: [
        { text: "收入成本", swatch: "ha-legend-arrow" },
        { text: "較低機會成本", swatch: "ha-legend-canal" },
        { text: "分工交易", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 20, 188, 88, ["銷貨收入", "賣出商品所得"], "ha-cv-exam"),
          nodeCard(226, 20, 188, 88, ["生產成本", "投入的各項費用"], "ha-cv-watch", "ha-pop ha-pop-2"),
          nodeCard(436, 20, 188, 88, ["利潤", "收入減去成本"], "ha-cv-president", "ha-pop ha-pop-3"),
          arrowPath("M204 64 L 226 64", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M414 64 L 436 64", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          flowDot("ha-cv-flow-econ-s4", "ha-cv-dot-amber"),
          nodeCard(16, 148, 292, 100, ["比較利益", "機會成本較低者"], "ha-cv-people", "ha-pop ha-pop-4"),
          nodeCard(332, 148, 292, 100, ["專業分工再交易", "彼此都能受益"], "ha-cv-legis"),
          arrowPath("M308 198 L 332 198", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          nodeCard(120, 272, 400, 44, ["分工合作・提高整體效率"], "ha-cv-foot"),
        ],
      },
    },
    {
      id: 5,
      era: "政府介入",
      yearLabel: "外部性",
      title: "外部性與政府介入",
      durationSec: 12,
      summary: "外部成本如工廠污染，常需課稅或管制；外部效益如接種疫苗，可用補貼或獎勵鼓勵。本圖為教學簡化圖解，用來說明市場失靈時的公共介入。",
      narration: "外部成本如污染，可用課稅或管制處理；外部效益如接種疫苗，可用補貼或獎勵鼓勵。本圖為教學簡化圖解。",
      keywords: ["外部性", "外部成本", "外部效益", "課稅管制", "補貼獎勵"],
      hud: { year: "外部性", event: "市場之外的影響" },
      legend: [
        { text: "外部成本", swatch: "ha-legend-fire" },
        { text: "外部效益", swatch: "ha-legend-canal" },
        { text: "公共介入", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 20, 292, 100, ["外部成本", "例如工廠污染"], "ha-cv-watch"),
          nodeCard(332, 20, 292, 100, ["外部效益", "例如接種疫苗"], "ha-cv-people", "ha-pop ha-pop-2"),
          arrowPath("M162 120 L 162 156", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M478 120 L 478 156", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          flowDot("ha-cv-flow-econ-s5", "ha-cv-dot-amber"),
          nodeCard(16, 156, 292, 88, ["課稅或管制", "減少外部成本"], "ha-cv-auth", "ha-pop ha-pop-3"),
          nodeCard(332, 156, 292, 88, ["補貼或獎勵", "鼓勵外部效益"], "ha-cv-exam", "ha-pop ha-pop-4"),
          nodeCard(70, 268, 500, 48, ["本圖為教學簡化圖解"], "ha-cv-foot"),
        ],
      },
    },
  ],
};

const RIGHTS_SCRIPT = {
  unit: "rights",
  title: "權利、人權與社會規範",
  panelTitle: "1 分鐘看懂這個公民概念",
  domain: "civics",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "社會規範",
      yearLabel: "四大類型",
      title: "社會規範四大類型",
      durationSec: 12,
      summary: "社會規範包括風俗習慣、倫理道德、宗教信仰與法律。前三者多靠內在約束與輿論壓力，法律則以國家公權力作為強制力後盾，違反時可依法制裁。",
      narration: "社會規範有風俗習慣、倫理道德、宗教信仰與法律。前三者多靠內在約束，法律則有國家公權力作為強制力後盾。",
      keywords: ["風俗習慣", "倫理道德", "宗教信仰", "法律", "強制力"],
      hud: { year: "四大類型", event: "約束方式各不相同" },
      legend: [
        { text: "內在約束", swatch: "ha-legend-canal" },
        { text: "法律強制", swatch: "ha-legend-fire" },
        { text: "社會規範", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 18, 292, 80, ["風俗習慣", "內在約束為主"], "ha-cv-people"),
          nodeCard(332, 18, 292, 80, ["倫理道德", "良心與輿論"], "ha-cv-exam", "ha-pop ha-pop-2"),
          nodeCard(16, 114, 292, 80, ["宗教信仰", "信念自我要求"], "ha-cv-auth", "ha-pop ha-pop-3"),
          nodeCard(332, 114, 292, 80, ["法律", "國家強制力"], "ha-cv-watch", "ha-pop ha-pop-4"),
          arrowPath("M162 194 L 250 226", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M478 194 L 390 226", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          flowDot("ha-cv-flow-rights-s1", "ha-cv-dot-teal"),
          nodeCard(70, 226, 500, 88, ["前三者多靠內在約束", "法律有公權力強制力"], "ha-cv-foot"),
        ],
      },
    },
    {
      id: 2,
      era: "基本人權",
      yearLabel: "四大類",
      title: "憲法基本人權四大類",
      durationSec: 12,
      summary: "憲法保障的基本人權可分成平等權、自由權、受益權與參政權。人民依法享有這些權利，國家也應提供制度，讓權利受到侵害時可以請求保障。",
      narration: "憲法保障的基本人權可分成四大類：平等權、自由權、受益權與參政權。人民依法享有這些權利，並可請求國家保障。",
      keywords: ["平等權", "自由權", "受益權", "參政權", "基本人權"],
      hud: { year: "四大類", event: "憲法保障基本權" },
      legend: [
        { text: "平等自由", swatch: "ha-legend-canal" },
        { text: "受益請求", swatch: "ha-legend-arrow" },
        { text: "參與政治", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 22, 292, 100, ["平等權", "不受不合理差別"], "ha-cv-people"),
          nodeCard(332, 22, 292, 100, ["自由權", "不受非法干預"], "ha-cv-legis", "ha-pop ha-pop-2"),
          nodeCard(16, 142, 292, 100, ["受益權", "請求國家給付"], "ha-cv-exam", "ha-pop ha-pop-3"),
          nodeCard(332, 142, 292, 100, ["參政權", "參與公共決策"], "ha-cv-auth", "ha-pop ha-pop-4"),
          arrowPath("M162 122 L 162 142", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M478 122 L 478 142", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          nodeCard(120, 268, 400, 48, ["四大基本權・互相支持"], "ha-cv-foot"),
          flowDot("ha-cv-flow-rights-s2", "ha-cv-dot-blue"),
        ],
      },
    },
    {
      id: 3,
      era: "基本權限制",
      yearLabel: "憲法廿三條",
      title: "基本權限制與憲法第二十三條",
      durationSec: 12,
      summary: "憲法第二十三條規定，限制基本權須為防止妨礙他人自由、避免緊急危難、維持社會秩序或增進公共利益，並以法律規定，同時遵守比例原則。本圖為教學簡化。",
      narration: "憲法第二十三條規定，限制基本權須為防止妨礙他人自由、避免緊急危難、維持社會秩序或增進公共利益，並遵守法律保留與比例原則。",
      keywords: ["憲法第二十三條", "法律保留", "比例原則", "公共利益", "基本權限制"],
      hud: { year: "憲法廿三條", event: "限制須有正當理由" },
      legend: [
        { text: "公益目的", swatch: "ha-legend-grid" },
        { text: "法律保留", swatch: "ha-legend-arrow" },
        { text: "比例原則", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 16, 292, 64, ["防止妨礙他人自由"], "ha-cv-principle"),
          nodeCard(332, 16, 292, 64, ["避免緊急危難"], "ha-cv-watch", "ha-pop ha-pop-2"),
          nodeCard(16, 92, 292, 64, ["維持社會秩序"], "ha-cv-legis", "ha-pop ha-pop-3"),
          nodeCard(332, 92, 292, 64, ["增進公共利益"], "ha-cv-exam", "ha-pop ha-pop-4"),
          arrowPath("M162 156 L 250 184", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          arrowPath("M478 156 L 390 184", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          flowDot("ha-cv-flow-rights-s3", "ha-cv-dot-blue"),
          nodeCard(16, 184, 292, 72, ["法律保留原則", "限制須有法律依據"], "ha-cv-auth"),
          nodeCard(332, 184, 292, 72, ["比例原則", "手段不得過度"], "ha-cv-people", "ha-pop ha-pop-2"),
          nodeCard(120, 276, 400, 40, ["四項公益目的・依法限制"], "ha-cv-foot"),
        ],
      },
    },
    {
      id: 4,
      era: "弱勢保障",
      yearLabel: "兒少人權",
      title: "兒少與弱勢人權保障",
      durationSec: 12,
      summary: "兒童權利公約強調兒少最佳利益與表意權。身心障礙者、性別平等與其他弱勢群體，也有法律與制度提供保護，避免受到歧視、排除或不合理對待。",
      narration: "兒童權利公約強調兒少最佳利益。身心障礙者、性別平等與其他弱勢群體，也有法律與制度提供保護，避免受到歧視或排除。",
      keywords: ["兒童權利公約", "最佳利益", "身心障礙", "性別平等", "弱勢保護"],
      hud: { year: "兒少人權", event: "弱勢也應被保障" },
      legend: [
        { text: "兒少權利", swatch: "ha-legend-canal" },
        { text: "平等保護", swatch: "ha-legend-arrow" },
        { text: "制度支持", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(70, 18, 500, 72, ["兒童權利公約", "兒少最佳利益優先"], "ha-cv-people"),
          arrowPath("M200 90 L 114 118", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M320 90 L 320 118", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M440 90 L 526 118", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          flowDot("ha-cv-flow-rights-s4", "ha-cv-dot-teal"),
          nodeCard(16, 118, 196, 112, ["身心障礙", "合理調整支持"], "ha-cv-auth", "ha-pop ha-pop-2"),
          nodeCard(222, 118, 196, 112, ["性別平等", "禁止歧視差別"], "ha-cv-legis", "ha-pop ha-pop-3"),
          nodeCard(428, 118, 196, 112, ["弱勢保護", "避免排除孤立"], "ha-cv-exam", "ha-pop ha-pop-4"),
          nodeCard(120, 260, 400, 52, ["制度保障・人人享有尊嚴"], "ha-cv-foot"),
        ],
      },
    },
    {
      id: 5,
      era: "權利義務",
      yearLabel: "憲法義務",
      title: "公民基本義務與權利義務平衡",
      durationSec: 12,
      summary: "憲法第十九條至第二十一條規定人民有納稅、服兵役與受國民教育的義務。權利與義務相輔相成。本圖為教學簡化圖解，非正式法律意見。",
      narration: "憲法第十九至二十一條規定人民有納稅、服兵役與受國民教育的義務。權利與義務相輔相成。本圖為教學簡化圖解，非正式法律意見。",
      keywords: ["納稅", "服兵役", "受國民教育", "權利義務", "憲法義務"],
      hud: { year: "憲法義務", event: "權利義務相輔相成" },
      legend: [
        { text: "基本義務", swatch: "ha-legend-arrow" },
        { text: "權利保障", swatch: "ha-legend-canal" },
        { text: "互相平衡", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...canvasBase(),
          nodeCard(16, 20, 196, 100, ["納稅", "憲法第十九條"], "ha-cv-president"),
          nodeCard(222, 20, 196, 100, ["服兵役", "憲法第二十條"], "ha-cv-watch", "ha-pop ha-pop-2"),
          nodeCard(428, 20, 196, 100, ["受國民教育", "憲法廿一條"], "ha-cv-exam", "ha-pop ha-pop-3"),
          arrowPath("M114 120 L 200 164", "ha-cv-arrow-amber", "ha-cv-arrow-amber"),
          arrowPath("M320 120 L 320 164", "ha-cv-arrow-teal", "ha-cv-arrow-teal"),
          arrowPath("M526 120 L 440 164", "ha-cv-arrow-blue", "ha-cv-arrow-blue"),
          flowDot("ha-cv-flow-rights-s5", "ha-cv-dot-amber"),
          nodeCard(70, 164, 500, 64, ["權利與義務相輔相成", "享有權利也承擔義務"], "ha-cv-people", "ha-pop ha-pop-4"),
          nodeCard(48, 256, 544, 56, ["本圖為教學簡化圖解，非正式法律意見。"], "ha-cv-foot"),
        ],
      },
    },
  ],
};

const CIVICS_SCRIPTS = {
  gov: withSceneMeta(GOV_SCRIPT),
  law: withSceneMeta(LAW_SCRIPT),
  econ: withSceneMeta(ECON_SCRIPT),
  rights: withSceneMeta(RIGHTS_SCRIPT),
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
