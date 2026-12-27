// Original junior-high Taiwan-history animation scripts and shared island map helpers.
// Units: indig, earlytw, qingtw, jptw, postwar. The player stays in history-anim.js.

const VIEWBOX = "0 0 640 340";
const TAIWAN_PATH = "M368 34c16 8 26 24 28 46 3 28-2 58-12 88-8 26-20 52-36 72-12 16-30 22-44 12-16-12-26-36-28-64-2-32 4-66 16-96 10-26 28-50 50-62 10-6 18-4 26 4z";
const RIDGE_PATH = "M352 58c6 18 8 42 4 68-4 28-12 54-24 76";
const RAIL_PATH = "M372 52 C 360 70, 346 92, 332 118 S 312 168, 304 196 S 300 226, 312 248";
const EXPORT_PATH = "M404 88 C 468 62, 520 48, 572 40";
const PETITION_PATH = "M250 150 C 340 108, 430 78, 548 54";
const SOUTH_SEA_PATH = "M330 250 C 360 286, 410 312, 470 322";
const SOUTH_AIR_PATH = "M348 236 C 400 268, 468 292, 548 300";

function label(x, y, text, className) {
  return {
    tag: "text",
    className: className || "ha-svg-label",
    attrs: { x: String(x), y: String(y) },
    text,
  };
}

function city(x, y, text, dx = 8, dy = 3) {
  return {
    tag: "g",
    className: "ha-city",
    children: [
      { tag: "circle", className: "ha-beacon", attrs: { cx: String(x), cy: String(y), r: "4.5" } },
      { tag: "circle", className: "ha-beacon-core", attrs: { cx: String(x), cy: String(y), r: "2" } },
      label(x + dx, y + dy, text, "ha-svg-label ha-city-label ha-land-name"),
    ],
  };
}

function compass(x, y) {
  return {
    tag: "g",
    className: "ha-compass",
    attrs: { transform: `translate(${x} ${y})` },
    children: [
      { tag: "circle", attrs: { cx: "0", cy: "0", r: "18" } },
      { tag: "polygon", className: "ha-compass-n", attrs: { points: "0,-15 4,0 0,4 -4,0" } },
      { tag: "polygon", className: "ha-compass-s", attrs: { points: "0,15 4,0 0,-4 -4,0" } },
      label(0, -20, "N", "ha-svg-label ha-compass-label"),
    ],
  };
}

function mapBase({ seaClass, landClass, cities = true } = {}) {
  const grid = [];
  for (let x = 40; x <= 600; x += 40) {
    grid.push({ tag: "line", className: "ha-grat", attrs: { x1: String(x), y1: "0", x2: String(x), y2: "340" } });
  }
  for (let y = 40; y <= 320; y += 40) {
    grid.push({ tag: "line", className: "ha-grat", attrs: { x1: "0", y1: String(y), x2: "640", y2: String(y) } });
  }
  const nodes = [
    {
      tag: "defs",
      children: [
        {
          tag: "marker",
          attrs: { id: "ha-arrow", markerWidth: "8", markerHeight: "8", refX: "6", refY: "4", orient: "auto" },
          children: [{ tag: "path", className: "ha-arrow-head", attrs: { d: "M0 0 L8 4 L0 8 Z" } }],
        },
      ],
    },
    { tag: "rect", className: `ha-ocean ${seaClass || ""}`.trim(), attrs: { x: "0", y: "0", width: "640", height: "340" } },
    { tag: "g", className: "ha-graticule", children: grid },
    { tag: "ellipse", className: "ha-bathy", attrs: { cx: "340", cy: "168", rx: "168", ry: "132" } },
    { tag: "ellipse", className: "ha-bathy ha-bathy-2", attrs: { cx: "340", cy: "168", rx: "128", ry: "102" } },
    { tag: "ellipse", className: "ha-bathy ha-bathy-3", attrs: { cx: "340", cy: "168", rx: "92", ry: "74" } },
    { tag: "path", className: "ha-coast", attrs: { d: "M8 78c36 8 62 4 98 22 28 14 46 16 68 6" } },
    { tag: "path", className: "ha-japan", attrs: { d: "M548 28c26 8 50 26 60 50-18 6-40 2-58-10-14-12-20-26-2-40z" } },
    label(18, 68, "中國沿岸", "ha-svg-label ha-muted"),
    label(24, 300, "臺灣海峽", "ha-svg-label ha-muted"),
    label(508, 28, "日本方向", "ha-svg-label ha-muted"),
    label(392, 332, "東南亞方向", "ha-svg-label ha-muted"),
    { tag: "path", className: `ha-land ${landClass || ""}`.trim(), attrs: { d: TAIWAN_PATH } },
    { tag: "path", className: "ha-ridge-fill", attrs: { d: "M348 62c8 22 8 50 2 78-6 28-16 52-28 70-8-18-12-46-10-76 2-28 12-54 36-72z" } },
    { tag: "path", className: "ha-ridge", attrs: { d: RIDGE_PATH } },
    label(356, 168, "中央山脈", "ha-svg-label ha-ridge-label ha-land-name"),
    { tag: "ellipse", className: "ha-penghu", attrs: { cx: "248", cy: "198", rx: "10", ry: "6" } },
    label(188, 178, "澎湖", "ha-svg-label ha-city-label ha-land-name"),
  ];
  if (cities) {
    nodes.push(
      city(376, 50, "基隆", 10, -4),
      city(358, 70, "臺北", -46, 8),
      city(332, 96, "新竹", -54, 12),
      city(318, 140, "臺中", -50, 6),
      city(306, 176, "嘉義", -50, -4),
      city(300, 204, "臺南", -50, 12),
      city(314, 236, "高雄", 12, 14),
      city(368, 132, "花蓮", 12, 14),
    );
  }
  nodes.push(compass(604, 292));
  return nodes;
}

function sugarcane(x, y) {
  return {
    tag: "g",
    className: "ha-icon-card ha-pop",
    attrs: { transform: `translate(${x} ${y})` },
    children: [
      { tag: "rect", attrs: { x: "0", y: "0", width: "54", height: "46", rx: "6" } },
      { tag: "path", className: "ha-cane", attrs: { d: "M18 36 V14 M26 36 V10 M34 36 V16" } },
      { tag: "path", className: "ha-leaf", attrs: { d: "M18 16c-8-2-10-8-4-12 M26 12c8-4 12 0 8 8 M34 18c8-2 10-8 4-12" } },
      label(27, 58, "甘蔗", "ha-svg-label ha-card-label"),
    ],
  };
}

function riceSheaf(x, y) {
  return {
    tag: "g",
    className: "ha-icon-card ha-pop",
    attrs: { transform: `translate(${x} ${y})` },
    children: [
      { tag: "rect", attrs: { x: "0", y: "0", width: "54", height: "46", rx: "6" } },
      { tag: "path", className: "ha-rice", attrs: { d: "M27 38 V16 M20 22c4-8 10-8 14 0 M18 28c6-6 12-6 18 0" } },
      label(27, 58, "稻米", "ha-svg-label ha-card-label"),
    ],
  };
}

function camphor(x, y) {
  return {
    tag: "g",
    className: "ha-icon-card ha-pop",
    attrs: { transform: `translate(${x} ${y})` },
    children: [
      { tag: "rect", attrs: { x: "0", y: "0", width: "54", height: "46", rx: "6" } },
      { tag: "circle", className: "ha-camphor", attrs: { cx: "27", cy: "20", r: "10" } },
      { tag: "rect", className: "ha-trunk", attrs: { x: "25", y: "28", width: "4", height: "10" } },
      label(27, 58, "樟腦", "ha-svg-label ha-card-label"),
    ],
  };
}

function trainIcon(className) {
  return {
    tag: "g",
    className: className || "ha-train ha-travel-rail",
    children: [
      { tag: "rect", attrs: { x: "-10", y: "-6", width: "20", height: "10", rx: "2" } },
      { tag: "rect", attrs: { x: "-4", y: "-12", width: "6", height: "6" } },
      { tag: "circle", attrs: { cx: "-5", cy: "6", r: "2.4" } },
      { tag: "circle", attrs: { cx: "5", cy: "6", r: "2.4" } },
    ],
  };
}

function shipIcon(className) {
  return {
    tag: "g",
    className: className || "ha-ship ha-travel-sea",
    children: [
      { tag: "polygon", attrs: { points: "-12,2 12,2 8,8 -8,8" } },
      { tag: "rect", attrs: { x: "-2", y: "-8", width: "3", height: "10" } },
      { tag: "polygon", attrs: { points: "1,-8 10,-2 1,-2" } },
    ],
  };
}

function shipAt(x, y, className) {
  return {
    tag: "g",
    attrs: { transform: `translate(${x} ${y})` },
    children: [shipIcon(className || "ha-ship")],
  };
}

function planeIcon() {
  return {
    tag: "g",
    className: "ha-plane ha-travel-air",
    children: [
      { tag: "polygon", attrs: { points: "0,-8 3,6 -3,6" } },
      { tag: "polygon", attrs: { points: "-10,0 10,0 0,3" } },
    ],
  };
}

function gear(x, y) {
  return {
    tag: "g",
    attrs: { transform: `translate(${x} ${y})` },
    children: [
      {
        tag: "g",
        className: "ha-gear ha-spin",
        children: [
          { tag: "circle", attrs: { cx: "0", cy: "0", r: "12" } },
          { tag: "circle", className: "ha-gear-hole", attrs: { cx: "0", cy: "0", r: "4" } },
          { tag: "rect", attrs: { x: "-3", y: "-16", width: "6", height: "8" } },
          { tag: "rect", attrs: { x: "-3", y: "8", width: "6", height: "8" } },
          { tag: "rect", attrs: { x: "-16", y: "-3", width: "8", height: "6" } },
          { tag: "rect", attrs: { x: "8", y: "-3", width: "8", height: "6" } },
        ],
      },
    ],
  };
}

function iconCard(x, y, title, children, delayClass) {
  return {
    tag: "g",
    className: `ha-icon-card ha-pop ${delayClass || ""}`.trim(),
    attrs: { transform: `translate(${x} ${y})` },
    children: [
      { tag: "rect", attrs: { x: "0", y: "0", width: "78", height: "70", rx: "8" } },
      ...children,
      label(39, 64, title, "ha-svg-label ha-card-label"),
    ],
  };
}

function site(x, y, text, dx = 8, dy = 4) {
  return {
    tag: "g",
    className: "ha-site",
    children: [
      { tag: "circle", className: "ha-site-dot ha-pulse", attrs: { cx: String(x), cy: String(y), r: "5" } },
      label(x + dx, y + dy, text, "ha-svg-label ha-city-label ha-land-name"),
    ],
  };
}

function fort(x, y, text, dx = 10, dy = 16) {
  return {
    tag: "g",
    className: "ha-fort ha-pop",
    children: [
      { tag: "rect", attrs: { x: String(x - 8), y: String(y - 4), width: "16", height: "12" } },
      { tag: "polygon", attrs: { points: `${x - 10},${y - 4} ${x},${y - 14} ${x + 10},${y - 4}` } },
      label(x + dx, y + dy, text, "ha-svg-label ha-city-label ha-land-name"),
    ],
  };
}

function noteCard(x, y, w, h, lines) {
  const children = [
    { tag: "rect", attrs: { x: "0", y: "0", width: String(w), height: String(h), rx: "8" } },
  ];
  lines.forEach((line, index) => {
    children.push(label(w / 2, 24 + index * 22, line, "ha-svg-label ha-card-label"));
  });
  return {
    tag: "g",
    className: "ha-note ha-pop",
    attrs: { transform: `translate(${x} ${y})` },
    children,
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

const JPTW_SCRIPT = {
  unit: "jptw",
  title: "日治臺灣",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "1895–1919",
      title: "割臺與初期統治",
      durationSec: 12,
      summary: "1895 年清廷簽下馬關條約，把臺灣交給日本。開頭幾年統治方針還不穩，後來總督權力變得很大，六三法讓他幾乎能自己訂規則。地方上則靠警察搭配保甲，用鄰居互相監督來維持秩序。",
      narration: "同學，故事從一八九五年開始。清廷簽了馬關條約，把臺灣交給日本。後來總督權力變大，六三法讓他幾乎能自己訂規則。地方上靠警察加上保甲來維持秩序。",
      keywords: ["馬關條約", "無方針主義", "六三法", "警察", "保甲"],
      hud: { year: "1895", event: "割臺與初期統治" },
      legend: [
        { text: "登陸箭頭", swatch: "ha-legend-arrow" },
        { text: "抗日烽火", swatch: "ha-legend-fire" },
        { text: "控制格網", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-ops" }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M548 78 C 470 86, 424 78, 384 58", "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M268 248 C 286 252, 300 250, 314 242", "marker-end": "url(#ha-arrow)" } },
          shipIcon("ha-ship ha-travel-land-n"),
          shipIcon("ha-ship ha-travel-land-s"),
          label(470, 72, "澳底方向", "ha-svg-label ha-muted"),
          {
            tag: "g",
            className: "ha-resist",
            children: [
              { tag: "circle", className: "ha-flame ha-pulse", attrs: { cx: "332", cy: "118", r: "7" } },
              { tag: "circle", className: "ha-flame ha-pulse", attrs: { cx: "318", cy: "168", r: "7" } },
              { tag: "circle", className: "ha-flame ha-pulse", attrs: { cx: "348", cy: "198", r: "7" } },
              { tag: "path", className: "ha-flame-tip", attrs: { d: "M332 112 l3 8 h-6 z" } },
              { tag: "path", className: "ha-flame-tip", attrs: { d: "M318 162 l3 8 h-6 z" } },
              { tag: "path", className: "ha-flame-tip", attrs: { d: "M348 192 l3 8 h-6 z" } },
            ],
          },
          {
            tag: "g",
            className: "ha-hq",
            children: [
              { tag: "polygon", attrs: { points: "388,78 398,68 408,78" } },
              { tag: "rect", attrs: { x: "390", y: "78", width: "16", height: "12" } },
              label(398, 104, "總督府", "ha-svg-label ha-city-label ha-land-name"),
            ],
          },
          {
            tag: "g",
            className: "ha-control-grid ha-grid-expand",
            children: [
              { tag: "rect", attrs: { x: "292", y: "48", width: "96", height: "196", rx: "8" } },
              { tag: "line", attrs: { x1: "316", y1: "56", x2: "316", y2: "236" } },
              { tag: "line", attrs: { x1: "340", y1: "52", x2: "340", y2: "240" } },
              { tag: "line", attrs: { x1: "364", y1: "56", x2: "364", y2: "232" } },
              { tag: "line", attrs: { x1: "300", y1: "96", x2: "380", y2: "96" } },
              { tag: "line", attrs: { x1: "296", y1: "144", x2: "382", y2: "144" } },
              { tag: "line", attrs: { x1: "300", y1: "192", x2: "376", y2: "192" } },
            ],
          },
        ],
      },
    },
    {
      id: 2,
      era: "1898–1919",
      title: "殖民經濟與糖米輸出",
      durationSec: 12,
      summary: "總督府先做土地與人口調查，把誰擁有哪一塊地、要繳多少稅摸清楚。鴉片、樟腦、鹽和菸酒改成專賣，收入進公庫。縱貫鐵路把南北接起來後，糖和米更容易運出去，臺灣被安排成供應原料的農業角色。",
      narration: "總督府先做土地和人口調查，再把鴉片、樟腦、鹽和菸酒改成專賣。縱貫鐵路接通南北後，糖和米更好運出去，臺灣被安排成農業角色。",
      keywords: ["土地調查", "專賣制度", "縱貫鐵路", "糖業", "農業臺灣"],
      hud: { year: "1908", event: "工業日本、農業臺灣" },
      legend: [
        { text: "縱貫鐵路", swatch: "ha-legend-rail" },
        { text: "出口航線", swatch: "ha-legend-arrow" },
        { text: "物產據點", swatch: "ha-legend-crop" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-econ", landClass: "ha-land-survey" }),
          { tag: "path", className: "ha-rail ha-draw", attrs: { d: RAIL_PATH } },
          trainIcon(),
          sugarcane(448, 220),
          riceSheaf(448, 154),
          camphor(500, 96),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: EXPORT_PATH, "marker-end": "url(#ha-arrow)" } },
          shipIcon("ha-ship ha-travel-export"),
          label(456, 108, "糖・米・樟腦 → 日本", "ha-svg-label ha-muted"),
          {
            tag: "g",
            className: "ha-mono ha-pop",
            children: [
              { tag: "rect", attrs: { x: "28", y: "214", width: "168", height: "64", rx: "8" } },
              label(112, 236, "專賣：鴉片／樟腦／鹽／菸酒", "ha-svg-label ha-card-label"),
              label(112, 258, "土地與人口調查", "ha-svg-label ha-card-label"),
            ],
          },
        ],
      },
    },
    {
      id: 3,
      era: "1919–1937",
      title: "文官總督與非武裝抗日",
      durationSec: 12,
      summary: "1919 年後改派文官總督，並把臺灣說成日本內地的延長。八田與一主持嘉南大圳，讓嘉南平原比較不怕缺水。同一時期，臺灣文化協會用演講和讀報推廣新知，議會設置請願運動則希望臺灣人能參與立法。",
      narration: "一九一九年後改派文官總督。八田與一主持嘉南大圳，文化協會用演講讀報推廣新知，議會請願則希望臺灣人能參與立法。",
      keywords: ["文官總督", "內地延長主義", "嘉南大圳", "臺灣文化協會", "議會請願"],
      hud: { year: "1919", event: "非武裝抗日" },
      legend: [
        { text: "嘉南大圳", swatch: "ha-legend-canal" },
        { text: "請願航線", swatch: "ha-legend-arrow" },
        { text: "文化據點", swatch: "ha-legend-crop" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-civic", landClass: "ha-land-green" }),
          { tag: "ellipse", className: "ha-plain ha-plain-grow", attrs: { cx: "312", cy: "206", rx: "26", ry: "30" } },
          { tag: "path", className: "ha-canal ha-flow", attrs: { d: "M300 176 C 308 194, 314 212, 310 232" } },
          { tag: "path", className: "ha-canal ha-flow", attrs: { d: "M318 180 C 328 198, 332 216, 326 236" } },
          label(232, 248, "嘉南平原", "ha-svg-label ha-city-label ha-land-name"),
          { tag: "ellipse", className: "ha-lake", attrs: { cx: "342", cy: "118", rx: "12", ry: "7" } },
          {
            tag: "g",
            className: "ha-bolt ha-pulse",
            children: [
              { tag: "polygon", attrs: { points: "342,100 334,116 342,116 338,130 354,112 344,112" } },
            ],
          },
          label(360, 108, "日月潭", "ha-svg-label ha-city-label ha-land-name"),
          {
            tag: "g",
            className: "ha-civic ha-pop",
            children: [
              { tag: "rect", attrs: { x: "24", y: "86", width: "150", height: "86", rx: "8" } },
              { tag: "rect", className: "ha-hall", attrs: { x: "38", y: "104", width: "36", height: "28" } },
              { tag: "polygon", className: "ha-mega", attrs: { points: "88,112 114,104 114,132 88,124" } },
              { tag: "rect", className: "ha-news", attrs: { x: "124", y: "106", width: "34", height: "26", rx: "2" } },
              label(99, 158, "臺灣文化協會", "ha-svg-label ha-card-label"),
            ],
          },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: PETITION_PATH, "marker-end": "url(#ha-arrow)" } },
          label(430, 96, "議會請願 → 東京", "ha-svg-label ha-muted"),
          label(78, 196, "文官總督", "ha-svg-label"),
        ],
      },
    },
    {
      id: 4,
      era: "1937–1945",
      title: "皇民化與南進基地",
      durationSec: 12,
      summary: "1937 年戰爭擴大後，臺灣被當成南進基地，日月潭水力發電也支援軍需工業。學校與家庭被要求使用國語，有人被迫改成日本式姓名。後期先招募志願兵，再實施徵兵，許多年輕人因此被送上戰場。",
      narration: "一九三七年戰爭擴大，臺灣被當成南進基地。學校家庭被要求使用國語，有人被迫改姓名。後期從志願兵走到徵兵，許多年輕人被送上戰場。",
      keywords: ["皇民化", "南進基地", "國語家庭", "改姓名", "徵兵"],
      hud: { year: "1937", event: "南進基地" },
      legend: [
        { text: "南進箭頭", swatch: "ha-legend-arrow" },
        { text: "動員雷達", swatch: "ha-legend-fire" },
        { text: "軍需工業", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-war", landClass: "ha-land-dusk" }),
          { tag: "circle", className: "ha-radar ha-radar-ring", attrs: { cx: "452", cy: "208", r: "20" } },
          { tag: "circle", className: "ha-radar ha-radar-ring ha-radar-delay", attrs: { cx: "452", cy: "208", r: "20" } },
          { tag: "path", className: "ha-route ha-route-war ha-draw", attrs: { d: SOUTH_SEA_PATH, "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-route-air ha-draw", attrs: { d: SOUTH_AIR_PATH, "marker-end": "url(#ha-arrow)" } },
          shipIcon("ha-ship ha-travel-south"),
          planeIcon(),
          gear(78, 214),
          gear(112, 236),
          label(96, 262, "基礎工業化", "ha-svg-label ha-card-label"),
          {
            tag: "g",
            className: "ha-torii ha-pop",
            children: [
              { tag: "rect", attrs: { x: "48", y: "96", width: "8", height: "46" } },
              { tag: "rect", attrs: { x: "88", y: "96", width: "8", height: "46" } },
              { tag: "rect", attrs: { x: "40", y: "88", width: "64", height: "8", rx: "1" } },
              { tag: "rect", attrs: { x: "46", y: "102", width: "52", height: "5" } },
              label(72, 156, "皇民化", "ha-svg-label ha-card-label"),
            ],
          },
          {
            tag: "g",
            className: "ha-mobil ha-pop",
            children: [
              { tag: "rect", attrs: { x: "430", y: "78", width: "150", height: "70", rx: "8" } },
              label(505, 106, "國語家庭／改姓名", "ha-svg-label ha-card-label"),
              label(505, 128, "志願兵 → 徵兵", "ha-svg-label ha-card-label"),
            ],
          },
        ],
      },
    },
    {
      id: 5,
      era: "1895–1945",
      title: "生活變遷與 1945 終戰",
      durationSec: 12,
      summary: "日治五十年也改變日常：新式學校、醫院防疫、看鐘點守時，以及放足和斷髮。1945 年日本戰敗，這段統治結束。下一單元會接著看戰後臺灣如何接手與重建。",
      narration: "日治五十年也改了日常：新式學校、醫院防疫、看鐘點守時，還有放足和斷髮。一九四五年終戰，下一單元接著看戰後臺灣。",
      keywords: ["新式教育", "公共衛生", "守時", "放足斷髮", "1945 終戰"],
      hud: { year: "1945", event: "終戰與生活變遷" },
      legend: [
        { text: "生活圖卡", swatch: "ha-legend-crop" },
        { text: "終戰旗幟", swatch: "ha-legend-arrow" },
        { text: "下一單元", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-dawn" }),
          iconCard(28, 78, "守時星期制", [
            { tag: "circle", className: "ha-clock-face", attrs: { cx: "39", cy: "30", r: "16" } },
            { tag: "line", className: "ha-hand ha-tick-hour", attrs: { x1: "39", y1: "30", x2: "39", y2: "20" } },
            { tag: "line", className: "ha-hand ha-tick-min", attrs: { x1: "39", y1: "30", x2: "50", y2: "30" } },
          ], "ha-pop-1"),
          iconCard(28, 188, "公共衛生", [
            { tag: "rect", className: "ha-cross", attrs: { x: "34", y: "16", width: "10", height: "28" } },
            { tag: "rect", className: "ha-cross", attrs: { x: "25", y: "25", width: "28", height: "10" } },
          ], "ha-pop-2"),
          iconCard(500, 78, "新式學校", [
            { tag: "rect", className: "ha-school-body", attrs: { x: "22", y: "28", width: "34", height: "22" } },
            { tag: "polygon", className: "ha-school-roof", attrs: { points: "18,28 39,14 60,28" } },
          ], "ha-pop-3"),
          iconCard(500, 168, "斷髮放足", [
            { tag: "circle", className: "ha-scissor", attrs: { cx: "30", cy: "28", r: "6" } },
            { tag: "circle", className: "ha-scissor", attrs: { cx: "48", cy: "28", r: "6" } },
            { tag: "path", className: "ha-scissor-blade", attrs: { d: "M34 32 L52 18 M44 32 L26 18" } },
            { tag: "ellipse", className: "ha-foot", attrs: { cx: "39", cy: "44", rx: "10", ry: "4" } },
          ], "ha-pop-4"),
          {
            tag: "g",
            className: "ha-finale",
            children: [
              { tag: "rect", className: "ha-banner-old ha-flag-out", attrs: { x: "214", y: "268", width: "96", height: "24", rx: "4" } },
              label(262, 285, "日治時期", "ha-svg-label ha-card-label"),
              { tag: "rect", className: "ha-banner-new ha-flag-in", attrs: { x: "322", y: "268", width: "120", height: "24", rx: "4" } },
              label(382, 285, "1945 終戰", "ha-svg-label ha-card-label"),
              label(430, 310, "下一單元：戰後臺灣", "ha-svg-label ha-muted"),
            ],
          },
        ],
      },
    },
  ],
};

const INDIG_SCRIPT = {
  unit: "indig",
  title: "史前文化與原住民族",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "舊石器",
      title: "長濱文化與八仙洞",
      durationSec: 12,
      summary: "舊石器時代的長濱文化，代表遺址在臺東八仙洞。當時的人使用打製石器，靠採集和漁獵過活，並且已經知道用火。這是臺灣目前所知最早的一層生活痕跡。",
      narration: "同學，臺灣最早的生活痕跡，可以追到舊石器的長濱文化。臺東八仙洞留下打製石器，那時的人靠採集漁獵過活，也已經知道用火。",
      keywords: ["長濱文化", "八仙洞", "打製石器", "採集漁獵", "用火"],
      hud: { year: "舊石器", event: "長濱文化" },
      legend: [
        { text: "遺址信標", swatch: "ha-legend-crop" },
        { text: "生活圖卡", swatch: "ha-legend-arrow" },
        { text: "採集漁獵", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-pre", landClass: "ha-land-plain", cities: false }),
          site(368, 214, "長濱", 14, 22),
          label(430, 206, "八仙洞", "ha-svg-label ha-muted"),
          noteCard(24, 86, 150, 70, ["打製石器", "沒有農業"]),
          noteCard(24, 176, 150, 70, ["採集漁獵", "已知用火"]),
          iconCard(500, 86, "用火", [
            { tag: "circle", className: "ha-flame ha-pulse", attrs: { cx: "39", cy: "28", r: "10" } },
            { tag: "path", className: "ha-flame-tip", attrs: { d: "M39 16 l5 12 h-10 z" } },
          ], "ha-pop-1"),
          iconCard(500, 176, "漁獵", [
            { tag: "path", className: "ha-rice", attrs: { d: "M22 34c10-16 24-16 34 0" } },
            { tag: "circle", className: "ha-beacon-core", attrs: { cx: "50", cy: "24", r: "2" } },
          ], "ha-pop-2"),
        ],
      },
    },
    {
      id: 2,
      era: "新石器",
      title: "大坌坑與卑南文化",
      durationSec: 12,
      summary: "新石器時代出現磨製石器、陶器和農業。大坌坑文化常被看成南島語族在臺灣的早期代表。後來的卑南文化則以臺灣玉器和石板棺最有名，聚落與墓葬規模也更大。",
      narration: "進入新石器，大坌坑文化出現磨製石器、陶器和農業。後來的卑南文化，以臺灣玉器和石板棺最有名，聚落規模也更大。",
      keywords: ["大坌坑文化", "磨製石器", "陶器農業", "卑南文化", "玉器石板棺"],
      hud: { year: "新石器", event: "農業與玉器" },
      legend: [
        { text: "大坌坑", swatch: "ha-legend-crop" },
        { text: "卑南玉器", swatch: "ha-legend-arrow" },
        { text: "石板棺", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-pre", landClass: "ha-land-green", cities: false }),
          site(356, 62, "大坌坑", -62, -8),
          site(352, 228, "卑南", 10, 16),
          noteCard(24, 86, 156, 70, ["磨製石器", "陶器與農業"]),
          noteCard(24, 176, 156, 70, ["臺灣玉器", "石板棺墓葬"]),
          iconCard(500, 86, "陶器", [
            { tag: "ellipse", className: "ha-pot", attrs: { cx: "39", cy: "30", rx: "14", ry: "10" } },
            { tag: "rect", className: "ha-pot", attrs: { x: "31", y: "18", width: "16", height: "8", rx: "2" } },
          ], "ha-pop-1"),
          iconCard(500, 176, "玉器", [
            { tag: "polygon", className: "ha-jade", attrs: { points: "39,14 52,28 39,44 26,28" } },
          ], "ha-pop-2"),
        ],
      },
    },
    {
      id: 3,
      era: "金屬器",
      title: "十三行煉鐵與貿易",
      durationSec: 12,
      summary: "金屬器時代的代表是新北八里的十三行文化。當地的人會煉鐵，也留下瑪瑙珠，並使用中國銅錢。這些遺物說明臺灣已經和對岸及更遠的地方交換貨物。",
      narration: "金屬器時代看新北八里的十三行。他們會煉鐵，也用瑪瑙珠和中國銅錢做交換，臺灣已經連上更遠的貿易網。",
      keywords: ["十三行文化", "煉鐵", "瑪瑙珠", "中國銅錢", "對外貿易"],
      hud: { year: "金屬器", event: "十三行貿易" },
      legend: [
        { text: "十三行", swatch: "ha-legend-fire" },
        { text: "交換航線", swatch: "ha-legend-arrow" },
        { text: "煉鐵聚落", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-econ", cities: false }),
          site(348, 58, "十三行", -64, 4),
          label(430, 78, "八里一帶", "ha-svg-label ha-muted"),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M300 70 C 220 78, 150 86, 86 96", "marker-end": "url(#ha-arrow)" } },
          shipAt(168, 84),
          noteCard(24, 176, 168, 78, ["煉鐵技術", "瑪瑙珠／銅錢"]),
          iconCard(500, 96, "煉鐵", [
            { tag: "rect", className: "ha-forge", attrs: { x: "24", y: "22", width: "30", height: "18", rx: "2" } },
            { tag: "circle", className: "ha-flame ha-pulse", attrs: { cx: "39", cy: "18", r: "6" } },
          ], "ha-pop-1"),
          iconCard(500, 186, "銅錢", [
            { tag: "circle", className: "ha-coin", attrs: { cx: "39", cy: "30", r: "14" } },
            { tag: "rect", className: "ha-coin-hole", attrs: { x: "35", y: "26", width: "8", height: "8" } },
          ], "ha-pop-2"),
        ],
      },
    },
    {
      id: 4,
      era: "原住民族",
      title: "族群分布與部落社會",
      durationSec: 12,
      summary: "臺灣原住民族大致可分成住西部平原的平埔族群，以及住山地和東部的高山族群。許多部落自己管理公共事務，社會組織也不只一種，看得到母系、父系或貴族等不同安排。",
      narration: "原住民族裡，平埔族群多住西部平原，高山族群多在山地和東部。部落常自己管理事務，也有母系、父系或貴族等不同社會。",
      keywords: ["平埔族群", "高山族群", "部落自治", "母系社會", "多元組織"],
      hud: { year: "原住民族", event: "分布與部落社會" },
      legend: [
        { text: "西部平原", swatch: "ha-legend-crop" },
        { text: "山地東部", swatch: "ha-legend-grid" },
        { text: "部落據點", swatch: "ha-legend-arrow" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-civic", landClass: "ha-land-green", cities: false }),
          { tag: "ellipse", className: "ha-region-west ha-plain-grow", attrs: { cx: "312", cy: "156", rx: "20", ry: "62" } },
          { tag: "ellipse", className: "ha-region-east", attrs: { cx: "362", cy: "168", rx: "18", ry: "70" } },
          label(214, 118, "西部平原", "ha-svg-label ha-muted"),
          label(408, 118, "山地東部", "ha-svg-label ha-muted"),
          site(318, 148, "平埔", -48, 18),
          site(368, 200, "部落", 10, 16),
          noteCard(24, 86, 156, 78, ["平埔：西部平原", "高山：山地東部"]),
          noteCard(430, 176, 176, 78, ["部落自治", "母系／父系／貴族"]),
        ],
      },
    },
    {
      id: 5,
      era: "16世紀",
      title: "南島交流與歷史前夕",
      durationSec: 12,
      summary: "十六世紀前後，南島語族仍在海上往來。鹿皮成為重要交換貨物，漢人漁民和海商也常到臺灣沿海活動。這時還沒進入後來那種留下大量官方文字的歷史時代。",
      narration: "十六世紀前後，南島海洋交流仍在繼續。鹿皮拿來交換，漢人漁民和海商也常來沿海。臺灣正站在進入歷史時代的前夕。",
      keywords: ["南島語族", "海洋交流", "鹿皮交換", "漢人漁民", "海商來往"],
      hud: { year: "16世紀", event: "進入歷史前夕" },
      legend: [
        { text: "海洋航線", swatch: "ha-legend-arrow" },
        { text: "鹿皮交換", swatch: "ha-legend-crop" },
        { text: "沿海來往", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-dawn", cities: false }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M188 132 C 224 128, 258 130, 292 132", "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M400 78 C 468 58, 520 50, 568 48", "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M424 286 C 456 298, 484 306, 508 308", "marker-end": "url(#ha-arrow)" } },
          shipAt(214, 130),
          noteCard(24, 86, 150, 70, ["鹿皮交換", "沿海交易"]),
          noteCard(24, 176, 150, 70, ["漢人漁民", "海商來往"]),
          label(448, 88, "南島航線", "ha-svg-label ha-muted"),
          {
            tag: "g",
            className: "ha-finale",
            children: [
              { tag: "rect", className: "ha-banner-new", attrs: { x: "214", y: "268", width: "200", height: "24", rx: "4" } },
              label(314, 285, "下一單元：大航海", "ha-svg-label ha-card-label"),
            ],
          },
        ],
      },
    },
  ],
};

const EARLYTW_SCRIPT = {
  unit: "earlytw",
  title: "大航海、荷西與明鄭",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "大航海",
      title: "東亞貿易網與轉運樞紐",
      durationSec: 12,
      summary: "大航海時代，日本、中國和東南亞的航線在東亞交會。臺灣剛好位於這些航線中間，船隻容易在此轉運貨物，戰略位置因此變得重要。",
      narration: "大航海時代，日本、中國和東南亞航線在東亞交會。臺灣卡在航線中間，慢慢變成轉運貨物的戰略樞紐。",
      keywords: ["大航海時代", "東亞貿易", "轉運樞紐", "日本航線", "東南亞航線"],
      hud: { year: "大航海", event: "東亞轉運樞紐" },
      legend: [
        { text: "貿易航線", swatch: "ha-legend-arrow" },
        { text: "轉運據點", swatch: "ha-legend-crop" },
        { text: "周邊海域", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-sail", cities: false }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M90 118 C 170 100, 240 108, 300 124", "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M392 78 C 460 58, 520 48, 572 42", "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M360 262 C 408 286, 454 300, 508 308", "marker-end": "url(#ha-arrow)" } },
          shipAt(176, 112),
          site(332, 140, "轉運", -58, 18),
          noteCard(24, 176, 156, 70, ["日本／中國", "東南亞交會"]),
          label(430, 108, "航線樞紐", "ha-svg-label ha-muted"),
        ],
      },
    },
    {
      id: 2,
      era: "1624–1626",
      title: "南荷北西對峙",
      durationSec: 12,
      summary: "一六二四年，荷蘭聯合東印度公司占據臺南一帶，興建熱蘭遮城與普羅民遮城。一六二六年，西班牙轉往北部，在基隆築聖薩爾瓦多城，並經營淡水一帶的紅毛城。",
      narration: "一六二四年荷蘭占據臺南，蓋熱蘭遮城和普羅民遮城。兩年後西班牙到北部，在基隆和淡水分別築城，形成南北對峙。",
      keywords: ["熱蘭遮城", "普羅民遮城", "聖薩爾瓦多城", "紅毛城", "南荷北西"],
      hud: { year: "1624", event: "南荷北西" },
      legend: [
        { text: "荷蘭城堡", swatch: "ha-legend-fire" },
        { text: "西班牙城堡", swatch: "ha-legend-grid" },
        { text: "南北航線", swatch: "ha-legend-arrow" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-ops", cities: false }),
          fort(300, 216, "熱蘭遮", -78, 30),
          fort(322, 180, "普羅民遮", -8, 32),
          fort(378, 46, "雞籠城", -8, -24),
          fort(344, 66, "紅毛城", -60, 18),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M248 208 C 266 214, 280 214, 292 210", "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M548 78 C 478 70, 430 60, 392 54", "marker-end": "url(#ha-arrow)" } },
          noteCard(24, 86, 150, 70, ["荷蘭：臺南", "熱蘭遮／赤崁"]),
          noteCard(430, 176, 176, 70, ["西班牙：北臺", "基隆／淡水"]),
        ],
      },
    },
    {
      id: 3,
      era: "1642–1661",
      title: "荷蘭統治與經濟開發",
      durationSec: 12,
      summary: "一六四二年荷蘭趕走西班牙，獨占臺灣經營。他們出口鹿皮和蔗糖，招募漢人開墾，傳教士也留下新港文書。一六五二年爆發郭懷一事件，顯示統治並不平穩。",
      narration: "一六四二年荷蘭趕走西班牙，出口鹿皮和蔗糖，也招募漢人開墾。新港文書留了下來，一六五二年還爆發郭懷一事件。",
      keywords: ["驅逐西班牙", "鹿皮", "蔗糖", "新港文書", "郭懷一事件"],
      hud: { year: "1642", event: "荷蘭經營臺灣" },
      legend: [
        { text: "外銷航線", swatch: "ha-legend-arrow" },
        { text: "鹿皮蔗糖", swatch: "ha-legend-crop" },
        { text: "開墾據點", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-econ", landClass: "ha-land-survey", cities: false }),
          sugarcane(448, 214),
          noteCard(24, 86, 156, 70, ["1642 驅西", "鹿皮與蔗糖"]),
          noteCard(24, 176, 156, 78, ["招募漢人開墾", "新港文書"]),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M400 72 C 468 50, 520 40, 572 42", "marker-end": "url(#ha-arrow)" } },
          shipAt(500, 52),
          label(448, 156, "鹿皮蔗糖外銷", "ha-svg-label ha-muted"),
          site(318, 168, "開墾", -50, 4),
          noteCard(430, 86, 176, 56, ["1652 郭懷一"]),
        ],
      },
    },
    {
      id: 4,
      era: "1661–1662",
      title: "鄭成功攻臺與明鄭建立",
      durationSec: 12,
      summary: "一六六一年鄭成功率軍從鹿耳門登陸，隔年荷蘭投降。他在臺灣設承天府，底下再分一府二縣，並用軍屯方式拓墾土地，建立明鄭政權。",
      narration: "一六六一年鄭成功從鹿耳門登陸，隔年荷蘭投降。他設承天府和一府二縣，並用軍屯方式拓墾土地。",
      keywords: ["鄭成功", "鹿耳門", "承天府", "一府二縣", "軍屯"],
      hud: { year: "1661", event: "鄭成功攻臺" },
      legend: [
        { text: "登陸航線", swatch: "ha-legend-arrow" },
        { text: "承天府", swatch: "ha-legend-fire" },
        { text: "軍屯拓墾", swatch: "ha-legend-crop" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-ops", cities: false }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M86 228 C 160 230, 230 226, 292 214", "marker-end": "url(#ha-arrow)" } },
          shipAt(168, 228),
          label(120, 248, "鹿耳門", "ha-svg-label ha-muted"),
          fort(304, 204, "承天府", -82, 44),
          noteCard(24, 86, 150, 70, ["1662 荷降", "一府二縣"]),
          noteCard(430, 176, 176, 70, ["軍屯拓墾", "明鄭政權"]),
          riceSheaf(448, 86),
        ],
      },
    },
    {
      id: 5,
      era: "1662–1683",
      title: "鄭經治臺與清領轉折",
      durationSec: 12,
      summary: "鄭經時期，陳永華推動興建孔廟、設立學校，也和英國東印度公司通商。後來明鄭參與三藩之亂。一六八三年施琅在澎湖海戰後攻下臺灣，明鄭結束。",
      narration: "鄭經時期，陳永華建孔廟、設學校，也和英國東印度公司通商。後來捲入三藩之亂，一六八三年施琅澎湖海戰後攻臺。",
      keywords: ["陳永華", "孔廟學校", "英國東印度公司", "三藩之亂", "澎湖海戰"],
      hud: { year: "1683", event: "澎湖海戰" },
      legend: [
        { text: "孔廟學校", swatch: "ha-legend-crop" },
        { text: "通商航線", swatch: "ha-legend-arrow" },
        { text: "澎湖戰場", swatch: "ha-legend-fire" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-war", cities: false }),
          noteCard(24, 86, 156, 70, ["陳永華", "孔廟與學校"]),
          noteCard(24, 176, 156, 70, ["英國東印度", "公司通商"]),
          { tag: "circle", className: "ha-flame ha-pulse", attrs: { cx: "248", cy: "214", r: "7" } },
          { tag: "path", className: "ha-route ha-route-war ha-draw", attrs: { d: "M188 228 C 214 222, 232 214, 250 206", "marker-end": "url(#ha-arrow)" } },
          shipAt(208, 224),
          label(430, 108, "1683 施琅攻臺", "ha-svg-label ha-muted"),
          noteCard(430, 176, 176, 70, ["三藩之亂", "清軍攻臺"]),
          {
            tag: "g",
            className: "ha-finale",
            children: [
              { tag: "rect", className: "ha-banner-new", attrs: { x: "214", y: "268", width: "200", height: "24", rx: "4" } },
              label(314, 285, "下一單元：清領臺灣", "ha-svg-label ha-card-label"),
            ],
          },
        ],
      },
    },
  ],
};

const QINGTW_SCRIPT = {
  unit: "qingtw",
  title: "清領臺灣",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "1684–",
      title: "消極治臺與港市興起",
      durationSec: 12,
      summary: "一六八四年清廷把臺灣納入版圖，設臺灣府。渡臺禁令並沒有擋住偷渡人潮。港口慢慢熱鬧起來，後來出現一府二鹿三艋舺的說法。",
      narration: "一六八四年臺灣納入版圖，設臺灣府。渡臺禁令擋不住偷渡，港口慢慢興起，後來有一府二鹿三艋舺的說法。",
      keywords: ["臺灣府", "渡臺禁令", "偷渡", "一府二鹿三艋舺", "港市"],
      hud: { year: "1684", event: "納入版圖" },
      legend: [
        { text: "臺灣府", swatch: "ha-legend-fire" },
        { text: "港市信標", swatch: "ha-legend-crop" },
        { text: "偷渡航線", swatch: "ha-legend-arrow" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-qing", cities: false }),
          fort(304, 204, "臺灣府", -58, 18),
          site(318, 148, "鹿港", -58, -8),
          site(352, 68, "艋舺", -48, 4),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M228 156 C 252 162, 276 170, 300 176", "marker-end": "url(#ha-arrow)" } },
          shipAt(246, 160),
          noteCard(24, 86, 156, 70, ["渡臺禁令", "仍有偷渡"]),
          noteCard(430, 176, 176, 70, ["一府二鹿", "三艋舺"]),
        ],
      },
    },
    {
      id: 2,
      era: "拓墾社會",
      title: "水利拓墾與移墾社會",
      durationSec: 12,
      summary: "移墾社會靠水利撐起農業，八堡圳、瑠公圳、曹公圳都是代表。郊商經營港口貿易，宗族和原鄉信仰把同鄉聚在一起，分類械鬥也因此常見。",
      narration: "移墾社會靠水利撐起來，八堡圳、瑠公圳、曹公圳都是代表。郊商做港口貿易，宗族信仰把人聚在一起，也常見分類械鬥。",
      keywords: ["八堡圳", "瑠公圳", "曹公圳", "郊商", "分類械鬥"],
      hud: { year: "拓墾", event: "水利與郊商" },
      legend: [
        { text: "水利圳道", swatch: "ha-legend-canal" },
        { text: "郊商港口", swatch: "ha-legend-arrow" },
        { text: "移墾聚落", swatch: "ha-legend-crop" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-civic", landClass: "ha-land-green", cities: false }),
          { tag: "path", className: "ha-canal ha-flow", attrs: { d: "M308 168 C 314 188, 318 208, 312 228" } },
          { tag: "path", className: "ha-canal ha-flow", attrs: { d: "M348 78 C 352 96, 350 112, 344 126" } },
          { tag: "path", className: "ha-canal ha-flow", attrs: { d: "M318 220 C 322 236, 320 248, 314 258" } },
          label(198, 154, "八堡圳", "ha-svg-label ha-muted"),
          label(400, 96, "瑠公圳", "ha-svg-label ha-muted"),
          label(214, 258, "曹公圳", "ha-svg-label ha-muted"),
          noteCard(24, 86, 150, 70, ["郊商貿易", "港口網絡"]),
          noteCard(430, 176, 176, 78, ["宗族信仰", "分類械鬥"]),
        ],
      },
    },
    {
      id: 3,
      era: "1860",
      title: "開港通商與經濟北移",
      durationSec: 12,
      summary: "一八六零年前後，安平、打狗、淡水、雞籠相繼開港。茶葉、蔗糖、樟腦外銷，帶動北臺灣崛起。洋行和傳教士也跟著進入港口城市。",
      narration: "一八六零年前後，安平、打狗、淡水、雞籠相繼開港。茶、糖、樟腦外銷帶動北臺灣崛起，洋行和傳教士也跟著進來。",
      keywords: ["開港通商", "安平打狗", "淡水雞籠", "茶糖樟腦", "北臺崛起"],
      hud: { year: "1860", event: "四口開港" },
      legend: [
        { text: "開港口岸", swatch: "ha-legend-fire" },
        { text: "外銷航線", swatch: "ha-legend-arrow" },
        { text: "茶糖樟腦", swatch: "ha-legend-crop" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-econ", cities: false }),
          site(300, 214, "安平", -52, 18),
          site(318, 242, "打狗", 12, 14),
          site(344, 70, "淡水", -50, 16),
          site(378, 46, "雞籠", 12, -8),
          camphor(500, 86),
          sugarcane(500, 214),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M400 88 C 468 64, 520 50, 572 42", "marker-end": "url(#ha-arrow)" } },
          shipAt(492, 62),
          noteCard(24, 86, 150, 70, ["洋行進港", "傳教士來臺"]),
          label(448, 188, "北臺崛起", "ha-svg-label ha-muted"),
        ],
      },
    },
    {
      id: 4,
      era: "1874–1884",
      title: "外患衝擊與積極治理",
      durationSec: 12,
      summary: "一八七四年牡丹社事件後，沈葆楨推動開山撫番，並在安平附近興建億載金城。一八八四年清法戰爭時，基隆和淡水成為防禦前線。",
      narration: "一八七四年牡丹社事件後，沈葆楨開山撫番，並建億載金城。一八八四年清法戰爭，基隆和淡水成為防禦前線。",
      keywords: ["牡丹社事件", "沈葆楨", "開山撫番", "億載金城", "清法戰爭"],
      hud: { year: "1874", event: "外患與積極治理" },
      legend: [
        { text: "外患路線", swatch: "ha-legend-arrow" },
        { text: "防禦城堡", swatch: "ha-legend-fire" },
        { text: "開山路線", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-war", landClass: "ha-land-dusk", cities: false }),
          site(360, 236, "牡丹社", 4, 42),
          fort(300, 214, "億載金城", -70, 16),
          fort(376, 50, "基隆防禦", 10, 16),
          fort(348, 64, "淡水防禦", -70, 4),
          { tag: "path", className: "ha-route ha-route-war ha-draw", attrs: { d: "M548 292 C 490 276, 436 258, 376 236", "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-canal ha-flow", attrs: { d: "M330 150 C 348 168, 360 190, 358 214" } },
          noteCard(24, 86, 156, 70, ["沈葆楨", "開山撫番"]),
          noteCard(24, 176, 156, 70, ["1884 清法", "基隆淡水"]),
        ],
      },
    },
    {
      id: 5,
      era: "1885–1895",
      title: "建省近代化與割臺",
      durationSec: 12,
      summary: "一八八五年臺灣建省，劉銘傳修築基隆到新竹的鐵路，也辦理電報和郵政。一八九五年清廷甲午戰敗，馬關條約把臺灣割讓給日本。",
      narration: "一八八五年臺灣建省，劉銘傳修基隆到新竹鐵路，也辦電報郵政。一八九五年甲午戰敗，馬關條約把臺灣割讓出去。",
      keywords: ["臺灣建省", "劉銘傳", "鐵路電報", "甲午戰敗", "馬關條約"],
      hud: { year: "1885", event: "建省與割臺" },
      legend: [
        { text: "鐵路路線", swatch: "ha-legend-rail" },
        { text: "電報郵政", swatch: "ha-legend-grid" },
        { text: "割臺轉折", swatch: "ha-legend-fire" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-dawn", cities: false }),
          { tag: "path", className: "ha-rail ha-draw", attrs: { d: "M372 52 C 360 70, 346 92, 332 118" } },
          {
            tag: "g",
            attrs: { transform: "translate(368 72)" },
            children: [trainIcon("ha-train")],
          },
          site(376, 50, "基隆", 10, -6),
          site(328, 118, "新竹", -50, 16),
          noteCard(24, 86, 150, 70, ["1885 建省", "劉銘傳"]),
          noteCard(24, 176, 150, 70, ["電報郵政", "近代化"]),
          {
            tag: "g",
            className: "ha-finale",
            children: [
              { tag: "rect", className: "ha-banner-old", attrs: { x: "214", y: "268", width: "96", height: "24", rx: "4" } },
              label(262, 285, "清領臺灣", "ha-svg-label ha-card-label"),
              { tag: "rect", className: "ha-banner-new", attrs: { x: "322", y: "268", width: "132", height: "24", rx: "4" } },
              label(388, 285, "1895 割臺", "ha-svg-label ha-card-label"),
            ],
          },
        ],
      },
    },
  ],
};

const POSTWAR_SCRIPT = {
  unit: "postwar",
  title: "戰後臺灣",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "1945–1949",
      title: "接收、二二八與戒嚴遷臺",
      durationSec: 12,
      summary: "一九四五年戰後接收，社會氣氛很快緊繃。一九四七年爆發二二八事件。一九四九年五月頒布戒嚴令，年底政府遷臺，此後進入長期戒嚴體制。",
      narration: "一九四五年戰後接收，社會很快緊繃。一九四七年爆發二二八事件。一九四九年五月頒布戒嚴令，年底政府遷臺。",
      keywords: ["戰後接收", "二二八事件", "政府遷臺", "戒嚴令", "1949"],
      hud: { year: "1945", event: "接收與戒嚴" },
      legend: [
        { text: "接收路線", swatch: "ha-legend-arrow" },
        { text: "事件據點", swatch: "ha-legend-fire" },
        { text: "遷臺航線", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-war", cities: false }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M188 148 C 226 144, 264 142, 300 140", "marker-end": "url(#ha-arrow)" } },
          shipAt(214, 146),
          site(318, 78, "二二八", -58, 4),
          noteCard(24, 86, 150, 70, ["1945 接收", "1947 二二八"]),
          noteCard(430, 176, 176, 70, ["1949/5 戒嚴令", "年底政府遷臺"]),
          label(430, 108, "政府遷臺", "ha-svg-label ha-muted"),
        ],
      },
    },
    {
      id: 2,
      era: "1949–1953",
      title: "土地改革與美援復甦",
      durationSec: 12,
      summary: "一九四九年到一九五三年，政府推動三七五減租、公地放領和耕者有其田。韓戰後美援進來，工業則先走進口替代路線，讓戰後經濟慢慢恢復。",
      narration: "一九四九到一九五三年，推動三七五減租、公地放領和耕者有其田。韓戰後美援進來，工業先走進口替代。",
      keywords: ["三七五減租", "公地放領", "耕者有其田", "美援", "進口替代"],
      hud: { year: "1953", event: "土改與美援" },
      legend: [
        { text: "土地改革", swatch: "ha-legend-crop" },
        { text: "美援路線", swatch: "ha-legend-arrow" },
        { text: "進口替代", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-civic", landClass: "ha-land-green", cities: false }),
          riceSheaf(448, 96),
          noteCard(24, 86, 156, 78, ["三七五減租", "公地放領"]),
          noteCard(24, 184, 156, 70, ["耕者有其田", "農村安定"]),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M548 78 C 470 86, 424 92, 384 96", "marker-end": "url(#ha-arrow)" } },
          shipAt(488, 84),
          noteCard(430, 186, 176, 70, ["韓戰後美援", "進口替代"]),
        ],
      },
    },
    {
      id: 3,
      era: "1960–1970s",
      title: "出口導向與經濟起飛",
      durationSec: 12,
      summary: "一九六零年代設立加工出口區，一九七零年代推動十大建設，包括中山高速公路、桃園機場、中鋼和中船。臺灣經濟起飛，被稱為亞洲四小龍之一。",
      narration: "一九六零年代設加工出口區，一九七零年代推十大建設，像中山高、桃園機場、中鋼和中船。臺灣經濟起飛，成為亞洲四小龍之一。",
      keywords: ["加工出口區", "十大建設", "中山高", "中鋼中船", "亞洲四小龍"],
      hud: { year: "1970s", event: "出口與十大建設" },
      legend: [
        { text: "高速公路", swatch: "ha-legend-rail" },
        { text: "出口航線", swatch: "ha-legend-arrow" },
        { text: "重工業", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-econ", cities: false }),
          { tag: "path", className: "ha-rail ha-draw", attrs: { d: RAIL_PATH } },
          trainIcon(),
          gear(78, 214),
          gear(112, 236),
          label(96, 262, "中鋼中船", "ha-svg-label ha-card-label"),
          noteCard(24, 86, 150, 70, ["加工出口區", "出口導向"]),
          noteCard(430, 86, 176, 70, ["中山高", "桃園機場"]),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: EXPORT_PATH, "marker-end": "url(#ha-arrow)" } },
          shipAt(500, 58),
          label(448, 196, "亞洲四小龍", "ha-svg-label ha-muted"),
        ],
      },
    },
    {
      id: 4,
      era: "1971–1996",
      title: "外交轉折與民主化浪潮",
      durationSec: 12,
      summary: "一九七一年退出聯合國，一九七九年臺美斷交。一九八七年解嚴，黨禁報禁陸續開放。一九九六年首次總統直接民選，後來也出現政黨輪替。",
      narration: "一九七一年退出聯合國，一九七九年臺美斷交。一九八七年解嚴，黨禁報禁開放。一九九六年首次總統直接民選，後來也有政黨輪替。",
      keywords: ["退出聯合國", "臺美斷交", "解嚴", "總統直選", "政黨輪替"],
      hud: { year: "1987", event: "解嚴與民主化" },
      legend: [
        { text: "外交轉折", swatch: "ha-legend-arrow" },
        { text: "解嚴節點", swatch: "ha-legend-fire" },
        { text: "民主選舉", swatch: "ha-legend-crop" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-civic", cities: false }),
          noteCard(24, 86, 156, 70, ["1971 退出", "聯合國"]),
          noteCard(24, 176, 156, 70, ["1979 臺美", "斷交"]),
          noteCard(430, 86, 176, 70, ["1987 解嚴", "黨禁報禁開放"]),
          noteCard(430, 176, 176, 70, ["1996 直選", "政黨輪替"]),
          site(358, 72, "民主", -54, 20),
        ],
      },
    },
    {
      id: 5,
      era: "1980–至今",
      title: "科技島與多元社會",
      durationSec: 12,
      summary: "一九八零年新竹科學園區成立，半導體慢慢聚成產業聚落。原住民族、客家和新住民讓社會更多元，兩岸交流和全球連結也同時展開。",
      narration: "一九八零年新竹科學園區成立，半導體聚成產業聚落。原民、客家和新住民讓社會更多元，兩岸交流和全球連結也同時展開。",
      keywords: ["新竹科學園區", "半導體", "多元文化", "新住民", "全球連結"],
      hud: { year: "1980", event: "科技島與多元社會" },
      legend: [
        { text: "科學園區", swatch: "ha-legend-grid" },
        { text: "全球航線", swatch: "ha-legend-arrow" },
        { text: "多元社群", swatch: "ha-legend-crop" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-dawn", cities: false }),
          site(332, 100, "竹科", -48, 12),
          gear(78, 96),
          noteCard(24, 176, 156, 70, ["半導體聚落", "科技島"]),
          noteCard(430, 86, 176, 70, ["原民／客家", "新住民"]),
          noteCard(430, 176, 176, 70, ["兩岸交流", "全球連結"]),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M392 72 C 450 48, 516 36, 572 46", "marker-end": "url(#ha-arrow)" } },
          {
            tag: "g",
            className: "ha-finale",
            children: [
              { tag: "rect", className: "ha-banner-new", attrs: { x: "214", y: "268", width: "200", height: "24", rx: "4" } },
              label(314, 285, "戰後臺灣持續發展", "ha-svg-label ha-card-label"),
            ],
          },
        ],
      },
    },
  ],
};

const TW_HISTORY_SCRIPTS = {
  indig: withSceneMeta(INDIG_SCRIPT),
  earlytw: withSceneMeta(EARLYTW_SCRIPT),
  qingtw: withSceneMeta(QINGTW_SCRIPT),
  jptw: withSceneMeta(JPTW_SCRIPT),
  postwar: withSceneMeta(POSTWAR_SCRIPT),
};

const HistoryScriptsTw = {
  TW_HISTORY_SCRIPTS,
  VIEWBOX,
  mapBase,
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = HistoryScriptsTw;
}

export default HistoryScriptsTw;
export { TW_HISTORY_SCRIPTS, VIEWBOX, mapBase };
