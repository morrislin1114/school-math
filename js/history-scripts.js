// Original junior-high history animation scripts, keyed by social-studies unit id.
// Pilot: jptw only. Add later units here without changing the player.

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

function mapBase({ seaClass, landClass }) {
  const grid = [];
  for (let x = 40; x <= 600; x += 40) {
    grid.push({ tag: "line", className: "ha-grat", attrs: { x1: String(x), y1: "0", x2: String(x), y2: "340" } });
  }
  for (let y = 40; y <= 320; y += 40) {
    grid.push({ tag: "line", className: "ha-grat", attrs: { x1: "0", y1: String(y), x2: "640", y2: String(y) } });
  }
  return [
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
    label(508, 328, "東南亞方向", "ha-svg-label ha-muted"),
    { tag: "path", className: `ha-land ${landClass || ""}`.trim(), attrs: { d: TAIWAN_PATH } },
    { tag: "path", className: "ha-ridge-fill", attrs: { d: "M348 62c8 22 8 50 2 78-6 28-16 52-28 70-8-18-12-46-10-76 2-28 12-54 36-72z" } },
    { tag: "path", className: "ha-ridge", attrs: { d: RIDGE_PATH } },
    label(356, 168, "中央山脈", "ha-svg-label ha-ridge-label ha-land-name"),
    { tag: "ellipse", className: "ha-penghu", attrs: { cx: "248", cy: "198", rx: "10", ry: "6" } },
    label(214, 196, "澎湖", "ha-svg-label ha-city-label ha-land-name"),
    city(376, 50, "基隆", 10, -4),
    city(358, 70, "臺北", -46, 8),
    city(332, 96, "新竹", -54, 12),
    city(318, 140, "臺中", -50, 6),
    city(306, 176, "嘉義", -50, -4),
    city(300, 204, "臺南", -50, 12),
    city(314, 236, "高雄", 12, 14),
    city(368, 132, "花蓮", 12, 14),
    compass(604, 292),
  ];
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

function trainIcon() {
  return {
    tag: "g",
    className: "ha-train ha-travel-rail",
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

const HISTORY_SCRIPTS = {
  jptw: JPTW_SCRIPT,
};

function sceneNarrationText(scene) {
  const spoken = scene && typeof scene.narration === "string" ? scene.narration.trim() : "";
  if (spoken) return spoken;
  const title = scene && scene.title ? String(scene.title).trim() : "";
  const caption = scene && scene.caption != null && String(scene.caption).trim()
    ? String(scene.caption).trim()
    : (scene && scene.summary ? String(scene.summary).trim() : "");
  if (title && caption) return `${title}。${caption}`;
  return title || caption;
}

function getScript(unitId) {
  if (!unitId || typeof unitId !== "string") return null;
  if (!Object.hasOwn(HISTORY_SCRIPTS, unitId)) return null;
  return HISTORY_SCRIPTS[unitId] || null;
}

function listScriptUnits() {
  return Object.keys(HISTORY_SCRIPTS);
}

function totalDurationSec(script) {
  if (!script || !Array.isArray(script.scenes)) return 0;
  return script.scenes.reduce((sum, scene) => sum + (Number(scene.durationSec) || 0), 0);
}

const HistoryScripts = {
  HISTORY_SCRIPTS,
  getScript,
  listScriptUnits,
  totalDurationSec,
  sceneNarrationText,
};

if (typeof window !== "undefined") {
  window.HistoryScripts = HistoryScripts;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = HistoryScripts;
}

export default HistoryScripts;
export { HISTORY_SCRIPTS, getScript, listScriptUnits, totalDurationSec, sceneNarrationText };
