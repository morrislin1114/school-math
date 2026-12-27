// Original junior-high China-history animation scripts and shared East Asia map helpers.
// Units: earlycn, midcn, latecn, moderncn. The player stays in history-anim.js.

const VIEWBOX = "0 0 640 340";
const CHINA_PATH = "M168 108 L154 78 L186 54 L246 44 L312 46 L358 62 L384 86 L404 104 L396 128 L402 162 L394 198 L378 230 L348 256 L304 268 L252 264 L206 246 L174 214 L158 172 L160 136 Z";
const KOREA_PATH = "M422 76 L444 70 L456 104 L448 140 L424 126 Z";
const JAPAN_PATH = "M522 42 L556 34 L574 70 L570 118 L548 150 L524 128 L514 82 Z";
const YELLOW_RIVER = "M186 112 C 236 98, 292 96, 340 106 S 378 118, 392 124";
const YANGTZE_RIVER = "M184 178 C 240 168, 300 172, 348 182 S 390 192, 406 196";
const SILK_PATH = "M246 108 C 170 70, 100 48, 24 36";
const CANAL_PATH = "M372 112 L 378 188";
const WALL_PATH = "M198 78 C 250 66, 312 68, 362 84";
const SOUTH_SEA_PATH = "M392 228 C 430 268, 360 308, 250 316 C 160 320, 80 308, 28 286";
const COAST_TRADE_PATH = "M400 252 C 448 268, 500 278, 548 282";
const JP_ROUTE_PATH = "M404 118 C 456 96, 500 78, 536 70";
const JIAWU_ROUTE_PATH = "M536 70 C 500 78, 456 96, 404 118";
const KR_ROUTE_PATH = "M392 96 C 408 88, 422 86, 436 90";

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

function mapBase({ seaClass, landClass, cities = false } = {}) {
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
    { tag: "ellipse", className: "ha-bathy", attrs: { cx: "468", cy: "198", rx: "118", ry: "86" } },
    { tag: "ellipse", className: "ha-bathy ha-bathy-2", attrs: { cx: "468", cy: "198", rx: "88", ry: "64" } },
    { tag: "ellipse", className: "ha-bathy ha-bathy-3", attrs: { cx: "468", cy: "198", rx: "58", ry: "42" } },
    { tag: "path", className: `ha-land ha-cn-land ${landClass || ""}`.trim(), attrs: { d: CHINA_PATH } },
    { tag: "path", className: "ha-korea", attrs: { d: KOREA_PATH } },
    { tag: "path", className: "ha-japan", attrs: { d: JAPAN_PATH } },
    { tag: "ellipse", className: "ha-taiwan-isle", attrs: { cx: "436", cy: "226", rx: "9", ry: "16" } },
    { tag: "ellipse", className: "ha-hexi", attrs: { cx: "176", cy: "96", rx: "26", ry: "14" } },
    { tag: "path", className: "ha-river ha-river-huang", attrs: { d: YELLOW_RIVER } },
    { tag: "path", className: "ha-river ha-river-yangtze", attrs: { d: YANGTZE_RIVER } },
    label(16, 22, "西域方向", "ha-svg-label ha-muted"),
    label(500, 22, "日本方向", "ha-svg-label ha-muted"),
    label(418, 58, "朝鮮方向", "ha-svg-label ha-muted"),
    label(36, 328, "東南沿海", "ha-svg-label ha-muted"),
    label(148, 56, "河西走廊", "ha-svg-label ha-land-name"),
    label(248, 96, "黃河", "ha-svg-label ha-land-name"),
    label(248, 168, "長江", "ha-svg-label ha-land-name"),
  ];
  if (cities) {
    nodes.push(
      city(246, 118, "長安", -46, 16),
      city(292, 108, "洛陽", 10, -8),
      city(348, 78, "北京", 10, -6),
      city(372, 168, "南京", 10, 14),
      city(348, 236, "廣州", -46, 16),
    );
  }
  nodes.push(compass(608, 300));
  return nodes;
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

function shipAtFacingWest(x, y, className) {
  return {
    tag: "g",
    attrs: { transform: `translate(${x} ${y}) scale(-1 1)` },
    children: [shipIcon(className || "ha-ship")],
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

const EARLYCN_SCRIPT = {
  unit: "earlycn",
  title: "先秦至秦漢",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "前1600–前771",
      yearLabel: "前1600–前771",
      title: "商周封建與宗法制度",
      durationSec: 12,
      summary: "商周主要在黃河流域發展。殷商留下甲骨文，周朝分封諸侯，再以宗法制度與禮樂維持家族與國家秩序。",
      narration: "同學，商周主要在黃河流域發展。殷商留下甲骨文，周朝分封諸侯，再以宗法制度與禮樂維持國家秩序。",
      keywords: ["黃河流域", "甲骨文", "分封諸侯", "宗法制度", "禮樂"],
      hud: { year: "商周", event: "封建與宗法" },
      legend: [
        { text: "王都據點", swatch: "ha-legend-crop" },
        { text: "黃河水系", swatch: "ha-legend-canal" },
        { text: "制度圖卡", swatch: "ha-legend-arrow" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-pre", landClass: "ha-land-plain" }),
          site(292, 118, "殷墟", 10, 16),
          site(246, 128, "鎬京", -48, 16),
          noteCard(12, 88, 128, 70, ["甲骨文記事", "黃河流域"]),
          noteCard(12, 176, 128, 70, ["分封諸侯", "宗法禮樂"]),
          iconCard(500, 168, "禮樂", [
            { tag: "rect", className: "ha-hall", attrs: { x: "24", y: "22", width: "30", height: "22" } },
            { tag: "polygon", className: "ha-school-roof", attrs: { points: "20,22 39,10 58,22" } },
          ], "ha-pop-1"),
        ],
      },
    },
    {
      id: 2,
      era: "前770–前221",
      title: "春秋戰國變法與百家爭鳴",
      durationSec: 12,
      summary: "春秋戰國鐵器與牛耕普及，各國推動變法。秦國商鞅變法富國強兵，儒家、道家、墨家與法家等思想也同時勃興。",
      narration: "春秋戰國鐵器牛耕慢慢普及，各國推動變法。秦國商鞅變法富國強兵，儒道墨法等思想也在此時勃興。",
      keywords: ["鐵器牛耕", "商鞅變法", "富國強兵", "百家爭鳴", "儒道墨法"],
      hud: { year: "戰國", event: "變法與百家爭鳴" },
      legend: [
        { text: "變法據點", swatch: "ha-legend-fire" },
        { text: "思想圖卡", swatch: "ha-legend-arrow" },
        { text: "農耕生產", swatch: "ha-legend-crop" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-civic", landClass: "ha-land-green" }),
          site(232, 128, "秦國", -48, 4),
          site(318, 148, "齊魯", 10, 16),
          noteCard(12, 88, 128, 70, ["鐵器牛耕", "各國變法"]),
          noteCard(12, 176, 128, 70, ["商鞅變法", "富國強兵"]),
          noteCard(492, 168, 132, 70, ["儒道墨法", "百家爭鳴"]),
        ],
      },
    },
    {
      id: 3,
      era: "前221–前206",
      title: "秦朝統一與中央集權",
      durationSec: 12,
      summary: "前二二一年秦統一六國，廢封建改行郡縣，建立中央集權。又推行車同軌、書同文與統一度量衡，並修築長城。",
      narration: "前二二一年秦統一六國，廢封建改行郡縣，建立中央集權。又推行車同軌、書同文與統一度量衡，並修長城。",
      keywords: ["前221統一", "廢封建", "郡縣制", "書同文", "長城"],
      hud: { year: "前221", event: "秦統一與郡縣" },
      legend: [
        { text: "長城防線", swatch: "ha-legend-grid" },
        { text: "郡縣圖卡", swatch: "ha-legend-arrow" },
        { text: "統一措施", swatch: "ha-legend-crop" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-ops" }),
          { tag: "path", className: "ha-wall ha-draw", attrs: { d: WALL_PATH } },
          site(348, 92, "長城", 14, 20),
          site(246, 128, "咸陽", -48, 16),
          noteCard(12, 88, 128, 70, ["廢封建", "行郡縣"]),
          noteCard(12, 176, 128, 70, ["書同文", "車同軌"]),
          noteCard(492, 168, 132, 70, ["統一度量衡", "中央集權"]),
        ],
      },
    },
    {
      id: 4,
      era: "前141–前87",
      title: "漢代儒學與絲路開通",
      durationSec: 12,
      summary: "漢武帝獨尊儒術並設立太學，儒學成為官學。張騫出使西域後，陸上絲路打通，中原與西域往來更加密切。",
      narration: "漢武帝獨尊儒術、設立太學，儒學成為官學。張騫出使西域後，陸上絲路打通，中原與西域往來更密。",
      keywords: ["獨尊儒術", "太學", "張騫", "西域", "陸上絲路"],
      hud: { year: "漢武", event: "儒學與絲路" },
      legend: [
        { text: "絲路西向", swatch: "ha-legend-arrow" },
        { text: "太學儒學", swatch: "ha-legend-crop" },
        { text: "河西走廊", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-econ", landClass: "ha-land-survey" }),
          { tag: "path", className: "ha-silk ha-draw", attrs: { d: SILK_PATH, "marker-end": "url(#ha-arrow)" } },
          site(246, 128, "長安", 10, 16),
          site(176, 108, "河西", 12, 18),
          noteCard(12, 100, 128, 70, ["獨尊儒術", "設立太學"]),
          noteCard(12, 188, 128, 70, ["張騫出使", "通西域"]),
          noteCard(492, 168, 132, 70, ["陸上絲路", "東西往來"]),
        ],
      },
    },
    {
      id: 5,
      era: "25–220",
      title: "東漢局勢與科技文化",
      durationSec: 12,
      summary: "東漢先有光武中興，後來外戚與宦官交替專權。蔡倫改進造紙術，加上漢代的史記與漢書等經典史籍，為後世留下豐富文化遺產。",
      narration: "同學，東漢先有光武中興，後來外戚與宦官交替專權。蔡倫改進造紙術，漢代史記與漢書也流傳後世。",
      keywords: ["光武中興", "外戚宦官", "蔡倫", "造紙術", "史記漢書"],
      hud: { year: "東漢", event: "政局與科技文化" },
      legend: [
        { text: "政局圖卡", swatch: "ha-legend-fire" },
        { text: "造紙科技", swatch: "ha-legend-crop" },
        { text: "史籍文化", swatch: "ha-legend-arrow" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-dawn" }),
          site(292, 118, "洛陽", 10, 16),
          noteCard(12, 88, 128, 70, ["光武中興", "外戚宦官"]),
          noteCard(12, 176, 128, 70, ["蔡倫造紙", "史記漢書"]),
          iconCard(500, 168, "造紙", [
            { tag: "rect", className: "ha-news", attrs: { x: "24", y: "16", width: "30", height: "28", rx: "2" } },
          ], "ha-pop-1"),
          {
            tag: "g",
            className: "ha-finale",
            children: [
              { tag: "rect", className: "ha-banner-new", attrs: { x: "196", y: "286", width: "200", height: "24", rx: "4" } },
              label(296, 303, "下一單元：魏晉隋唐", "ha-svg-label ha-card-label"),
            ],
          },
        ],
      },
    },
  ],
};

const MIDCN_SCRIPT = {
  unit: "midcn",
  title: "魏晉至隋唐",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "220–280",
      title: "三國鼎立與世族門閥",
      durationSec: 12,
      summary: "魏、蜀、吳形成三國鼎立。曹魏推行九品官人法，後來出現上品無寒門，世族門閥因此逐漸興起。",
      narration: "魏蜀吳形成三國鼎立的局面。曹魏推行九品官人法，後來出現上品無寒門，世族門閥也因此逐漸興起。",
      keywords: ["三國鼎立", "九品官人法", "上品無寒門", "世族門閥", "曹魏"],
      hud: { year: "220", event: "三國與門閥" },
      legend: [
        { text: "三國據點", swatch: "ha-legend-fire" },
        { text: "選官制度", swatch: "ha-legend-arrow" },
        { text: "門閥興起", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-ops" }),
          site(292, 108, "魏", 10, -10),
          site(214, 188, "蜀", -36, 16),
          site(360, 188, "吳", 10, 16),
          noteCard(12, 88, 128, 70, ["魏蜀吳", "三國鼎立"]),
          noteCard(12, 176, 128, 70, ["九品官人法", "上品無寒門"]),
          noteCard(492, 168, 132, 70, ["世族門閥", "把持仕途"]),
        ],
      },
    },
    {
      id: 2,
      era: "311–494",
      title: "永嘉之禍與胡漢融合",
      durationSec: 12,
      summary: "永嘉之禍後五胡進入中原，衣冠南渡並開發江南。北魏孝文帝遷都洛陽，推動漢化與胡漢融合。",
      narration: "永嘉之禍後五胡進入中原，衣冠南渡並開發江南。北魏孝文帝後來遷都洛陽，推動漢化政策與胡漢融合。",
      keywords: ["永嘉之禍", "五胡亂華", "衣冠南渡", "江南開發", "孝文帝漢化"],
      hud: { year: "311", event: "南渡與漢化" },
      legend: [
        { text: "南遷路線", swatch: "ha-legend-arrow" },
        { text: "江南開發", swatch: "ha-legend-crop" },
        { text: "洛陽漢化", swatch: "ha-legend-fire" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-war", landClass: "ha-land-dusk" }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M300 108 C 318 140, 338 168, 352 196", "marker-end": "url(#ha-arrow)" } },
          site(300, 108, "中原", 12, 18),
          site(360, 196, "江南", 10, 16),
          site(292, 128, "洛陽", -52, 16),
          noteCard(12, 88, 128, 70, ["永嘉之禍", "五胡亂華"]),
          noteCard(12, 176, 128, 70, ["衣冠南渡", "開發江南"]),
          noteCard(492, 168, 132, 70, ["遷都洛陽", "孝文漢化"]),
        ],
      },
    },
    {
      id: 3,
      era: "581–618",
      title: "隋朝統一、運河與科舉",
      durationSec: 12,
      summary: "隋朝重新統一南北，開鑿大運河促進南北經濟交流。科舉制度創立後，選才逐漸打破門閥對仕途的壟斷。",
      narration: "隋朝重新統一南北，開鑿大運河促進南北經濟交流。科舉制度後來創立，逐漸打破門閥對仕途的壟斷。",
      keywords: ["隋朝統一", "大運河", "南北交流", "科舉制度", "打破門閥"],
      hud: { year: "581", event: "運河與科舉" },
      legend: [
        { text: "大運河", swatch: "ha-legend-canal" },
        { text: "科舉選才", swatch: "ha-legend-arrow" },
        { text: "南北統一", swatch: "ha-legend-crop" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-civic", landClass: "ha-land-green" }),
          { tag: "path", className: "ha-canal ha-flow", attrs: { d: CANAL_PATH } },
          site(376, 148, "運河", 12, 4),
          noteCard(12, 88, 128, 70, ["南北統一", "大運河"]),
          noteCard(12, 176, 128, 70, ["科舉創立", "打破門閥"]),
          noteCard(492, 168, 132, 70, ["貫通南北", "經濟交流"]),
        ],
      },
    },
    {
      id: 4,
      era: "627–755",
      title: "貞觀開元與東亞文化圈",
      durationSec: 12,
      summary: "唐代出現貞觀與開元盛世。長安成為國際都會，胡風融入生活，日本遣唐使與朝鮮半島的新羅也學習漢字與律令。",
      narration: "唐代出現貞觀與開元盛世。長安是國際都會，胡風融入生活，日本遣唐使與新羅也前來學習漢字律令。",
      keywords: ["貞觀之治", "開元盛世", "長安", "遣唐使", "東亞文化圈"],
      hud: { year: "唐", event: "盛世與文化圈" },
      legend: [
        { text: "遣唐航線", swatch: "ha-legend-arrow" },
        { text: "新羅往來", swatch: "ha-legend-canal" },
        { text: "長安都會", swatch: "ha-legend-crop" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-dawn", landClass: "ha-land-survey" }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: JP_ROUTE_PATH, "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: KR_ROUTE_PATH, "marker-end": "url(#ha-arrow)" } },
          shipAt(500, 78),
          site(246, 128, "長安", -48, 16),
          noteCard(12, 88, 128, 70, ["貞觀開元", "國際長安"]),
          noteCard(12, 176, 128, 70, ["胡風融合", "漢字律令"]),
          noteCard(492, 168, 132, 70, ["遣唐使", "新羅學習"]),
        ],
      },
    },
    {
      id: 5,
      era: "755–907",
      title: "安史之亂與唐宋轉折",
      durationSec: 12,
      summary: "七五五年安史之亂爆發，各地藩鎮逐漸形成割據。此後經濟重心慢慢南移，唐宋之際出現明顯轉折。",
      narration: "七五五年安史之亂忽然爆發，各地藩鎮逐漸形成割據。此後經濟重心慢慢南移，唐宋之際出現明顯轉折。",
      keywords: ["安史之亂", "藩鎮割據", "經濟南移", "唐宋轉折", "755"],
      hud: { year: "755", event: "安史之亂" },
      legend: [
        { text: "亂事據點", swatch: "ha-legend-fire" },
        { text: "南移方向", swatch: "ha-legend-arrow" },
        { text: "藩鎮割據", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-war", landClass: "ha-land-dusk" }),
          { tag: "circle", className: "ha-flame ha-pulse", attrs: { cx: "348", cy: "78", r: "7" } },
          { tag: "path", className: "ha-flame-tip", attrs: { d: "M348 72 l3 8 h-6 z" } },
          { tag: "path", className: "ha-route ha-route-war ha-draw", attrs: { d: "M340 96 C 338 132, 344 168, 356 204", "marker-end": "url(#ha-arrow)" } },
          site(348, 86, "范陽", 12, 16),
          noteCard(12, 88, 128, 70, ["755 安史", "之亂爆發"]),
          noteCard(12, 176, 128, 70, ["藩鎮割據", "中央轉弱"]),
          noteCard(492, 168, 132, 70, ["經濟南移", "唐宋轉折"]),
          {
            tag: "g",
            className: "ha-finale",
            children: [
              { tag: "rect", className: "ha-banner-new", attrs: { x: "196", y: "286", width: "200", height: "24", rx: "4" } },
              label(296, 303, "下一單元：宋元明清", "ha-svg-label ha-card-label"),
            ],
          },
        ],
      },
    },
  ],
};

const LATECN_SCRIPT = {
  unit: "latecn",
  title: "宋元至明清",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "960–1279",
      title: "宋代文治與商業革命",
      durationSec: 12,
      summary: "宋代重文輕武，江南成為糧倉，並留下蘇湖熟天下足的說法。交子紙幣流通，泉州與廣州市舶司推動海上貿易。",
      narration: "宋代推行重文輕武，江南糧倉有蘇湖熟天下足的說法。交子紙幣開始流通，泉州與廣州市舶司推動海貿。",
      keywords: ["重文輕武", "蘇湖熟天下足", "交子", "市舶司", "經濟南移"],
      hud: { year: "宋", event: "文治與商業革命" },
      legend: [
        { text: "江南糧倉", swatch: "ha-legend-crop" },
        { text: "海貿航線", swatch: "ha-legend-arrow" },
        { text: "交子市舶", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-econ", landClass: "ha-land-green" }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: COAST_TRADE_PATH, "marker-end": "url(#ha-arrow)" } },
          shipAt(500, 276),
          site(360, 196, "江南", 10, 16),
          site(378, 228, "泉州", 10, 16),
          noteCard(12, 88, 128, 70, ["重文輕武", "蘇湖熟"]),
          noteCard(12, 176, 128, 70, ["交子紙幣", "市舶司"]),
          noteCard(492, 168, 132, 70, ["泉州廣州", "海上貿易"]),
        ],
      },
    },
    {
      id: 2,
      era: "916–1368",
      title: "遼金夏並立與元朝一統",
      durationSec: 12,
      summary: "遼、金、西夏與宋並立，澶淵之盟後維持一段和平。蒙古西征後元朝大一統，行省制度與東西交通都更發達。",
      narration: "遼金夏與宋並立，澶淵之盟後維持一段和平。蒙古西征後元朝大一統，行省制度與東西交通都更發達。",
      keywords: ["澶淵之盟", "遼金夏", "蒙古西征", "行省制度", "東西交通"],
      hud: { year: "元", event: "並立到大一統" },
      legend: [
        { text: "西征路線", swatch: "ha-legend-arrow" },
        { text: "並立政權", swatch: "ha-legend-fire" },
        { text: "行省制度", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-ops" }),
          { tag: "path", className: "ha-silk ha-draw", attrs: { d: SILK_PATH, "marker-end": "url(#ha-arrow)" } },
          site(322, 70, "遼金", -8, -10),
          site(214, 128, "西夏", -48, 4),
          site(348, 92, "大都", 12, 16),
          noteCard(12, 100, 128, 70, ["澶淵之盟", "宋遼並立"]),
          noteCard(12, 188, 128, 70, ["蒙古西征", "元朝一統"]),
          noteCard(492, 168, 132, 70, ["行省制度", "東西交通"]),
        ],
      },
    },
    {
      id: 3,
      era: "1405–1644",
      title: "鄭和遠航與白銀流入",
      durationSec: 12,
      summary: "明初實施海禁，鄭和七下西洋最遠到達東非。張居正推行一條鞭法，美洲白銀流入也推動商品經濟。",
      narration: "明初實施海禁政策，鄭和七下西洋最遠到達東非。張居正推行一條鞭法，美洲白銀流入也推動商品經濟。",
      keywords: ["海禁", "鄭和下西洋", "東非", "一條鞭法", "白銀流入"],
      hud: { year: "明", event: "下西洋與白銀" },
      legend: [
        { text: "下西洋航線", swatch: "ha-legend-arrow" },
        { text: "一條鞭法", swatch: "ha-legend-crop" },
        { text: "白銀流入", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-sail" }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: SOUTH_SEA_PATH, "marker-end": "url(#ha-arrow)" } },
          shipAt(250, 314),
          site(378, 228, "出海", -52, 28),
          noteCard(12, 88, 128, 70, ["明初海禁", "鄭和遠航"]),
          noteCard(12, 176, 128, 70, ["一條鞭法", "白銀流入"]),
          noteCard(492, 168, 132, 70, ["最遠東非", "商品經濟"]),
        ],
      },
    },
    {
      id: 4,
      era: "1683–1799",
      title: "康雍乾盛世與邊疆治理",
      durationSec: 12,
      summary: "清初康雍乾維持盛世，版圖納入臺灣、新疆與西藏。西南推動改土歸流，同時也用文字獄加強思想控制。",
      narration: "清初康雍乾維持盛世局面，版圖納入臺灣、新疆與西藏。西南改土歸流，同時也用文字獄加強思想控制。",
      keywords: ["康雍乾", "臺灣新疆西藏", "改土歸流", "文字獄", "邊疆治理"],
      hud: { year: "清", event: "盛世與邊疆" },
      legend: [
        { text: "邊疆據點", swatch: "ha-legend-crop" },
        { text: "改土歸流", swatch: "ha-legend-grid" },
        { text: "文字獄", swatch: "ha-legend-fire" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-qing", landClass: "ha-land-survey" }),
          site(176, 108, "新疆", -8, 22),
          site(214, 214, "西藏", -48, 16),
          site(436, 226, "臺灣", 12, 4),
          noteCard(12, 88, 128, 70, ["康雍乾", "盛世版圖"]),
          noteCard(12, 176, 128, 70, ["改土歸流", "文字獄"]),
          noteCard(492, 168, 132, 70, ["臺疆藏", "邊疆治理"]),
        ],
      },
    },
    {
      id: 5,
      era: "16–19世紀",
      title: "商幫市鎮與西力東漸前夕",
      durationSec: 12,
      summary: "明清出現徽商與晉商，江南專業市鎮興起。利瑪竇等傳教士帶來西學，清廷後來實行廣州一口通商。",
      narration: "明清出現徽商與晉商，江南專業市鎮慢慢興起。利瑪竇等傳教士帶來西學，清廷後來實行廣州一口通商。",
      keywords: ["徽商", "晉商", "江南市鎮", "利瑪竇", "一口通商"],
      hud: { year: "明清", event: "商幫與西學" },
      legend: [
        { text: "商幫市鎮", swatch: "ha-legend-crop" },
        { text: "西學東漸", swatch: "ha-legend-arrow" },
        { text: "一口通商", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-dawn" }),
          site(360, 188, "市鎮", 10, 16),
          site(348, 236, "廣州", -48, 16),
          noteCard(12, 88, 128, 70, ["徽商晉商", "江南市鎮"]),
          noteCard(12, 176, 128, 70, ["利瑪竇", "西學東漸"]),
          noteCard(492, 168, 132, 70, ["一口通商", "廣州口岸"]),
          {
            tag: "g",
            className: "ha-finale",
            children: [
              { tag: "rect", className: "ha-banner-new", attrs: { x: "196", y: "286", width: "220", height: "24", rx: "4" } },
              label(306, 303, "下一單元：近代中國", "ha-svg-label ha-card-label"),
            ],
          },
        ],
      },
    },
  ],
};

const MODERNCN_SCRIPT = {
  unit: "moderncn",
  title: "近代中國與東亞",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "1840–1860",
      title: "鴉片戰爭與開港通商",
      durationSec: 12,
      summary: "一八四零年鴉片戰爭爆發。一八四二年南京條約割讓香港並開放五口通商，不平等條約還包含協定關稅與領事裁判權。",
      narration: "一八四零年鴉片戰爭爆發，一八四二年南京條約割讓香港並開五口通商。不平等條約還有協定關稅與領事裁判權。",
      keywords: ["鴉片戰爭", "南京條約", "五口通商", "協定關稅", "領事裁判權"],
      hud: { year: "1840", event: "開港與不平等條約" },
      legend: [
        { text: "戰爭航線", swatch: "ha-legend-arrow" },
        { text: "通商口岸", swatch: "ha-legend-fire" },
        { text: "條約圖卡", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-war" }),
          { tag: "path", className: "ha-route ha-route-war ha-draw", attrs: { d: "M548 268 C 500 262, 450 254, 400 246", "marker-end": "url(#ha-arrow)" } },
          shipAt(500, 264),
          site(378, 228, "五口", -52, 4),
          site(360, 248, "香港", -48, 18),
          noteCard(12, 88, 128, 70, ["1840 鴉片", "戰爭爆發"]),
          noteCard(12, 176, 128, 70, ["南京條約", "五口通商"]),
          noteCard(492, 168, 132, 70, ["協定關稅", "領事裁判權"]),
        ],
      },
    },
    {
      id: 2,
      era: "1861–1895",
      title: "自強、維新與甲午戰爭",
      durationSec: 12,
      summary: "清廷自強運動偏重器物改革，日本一八六八年明治維新則走向全面西化。一八九四年甲午戰敗，清廷簽下馬關條約。",
      narration: "清廷自強運動偏重器物改革，日本一八六八年明治維新則全面西化。一八九四年甲午戰敗，簽下馬關條約。",
      keywords: ["自強運動", "明治維新", "甲午戰爭", "馬關條約", "全面西化"],
      hud: { year: "1894", event: "甲午戰敗" },
      legend: [
        { text: "日本方向", swatch: "ha-legend-arrow" },
        { text: "改革對照", swatch: "ha-legend-crop" },
        { text: "戰場海域", swatch: "ha-legend-fire" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-ops", landClass: "ha-land-dusk" }),
          { tag: "path", className: "ha-route ha-route-war ha-draw", attrs: { d: JIAWU_ROUTE_PATH, "marker-end": "url(#ha-arrow)" } },
          shipAtFacingWest(500, 78),
          site(348, 78, "北洋", 10, -8),
          noteCard(12, 88, 128, 70, ["自強運動", "器物改革"]),
          noteCard(12, 176, 128, 70, ["明治維新", "全面西化"]),
          noteCard(492, 168, 132, 70, ["甲午戰敗", "馬關條約"]),
        ],
      },
    },
    {
      id: 3,
      era: "1898–1912",
      title: "變法、義和團與辛亥革命",
      durationSec: 12,
      summary: "一八九八年戊戌變法僅維持百日。一九零零年八國聯軍後簽訂辛丑和約，一九一一年武昌起義後建立中華民國。",
      narration: "一八九八年戊戌變法只有百日。一九零零年八國聯軍後簽辛丑和約，一九一一年武昌起義建立中華民國。",
      keywords: ["戊戌變法", "百日維新", "八國聯軍", "辛丑和約", "辛亥革命"],
      hud: { year: "1911", event: "民國建立" },
      legend: [
        { text: "變法圖卡", swatch: "ha-legend-arrow" },
        { text: "武昌據點", swatch: "ha-legend-fire" },
        { text: "和約條款", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-civic" }),
          site(348, 86, "北京", 10, -8),
          site(330, 176, "武昌", 10, 16),
          noteCard(12, 88, 128, 70, ["戊戌變法", "百日維新"]),
          noteCard(12, 176, 128, 70, ["八國聯軍", "辛丑和約"]),
          noteCard(492, 168, 132, 70, ["武昌起義", "中華民國"]),
        ],
      },
    },
    {
      id: 4,
      era: "1919–1937",
      title: "五四、北伐與黃金十年",
      durationSec: 12,
      summary: "一九一九年五四新文化運動提倡民主與科學。一九二八年北伐完成形式上的統一，一九二七到一九三七年被稱為黃金十年。",
      narration: "一九一九年五四新文化運動提倡民主與科學。一九二八年北伐完成形式統一，一九二七到一九三七年被稱為黃金十年。",
      keywords: ["五四運動", "民主科學", "北伐統一", "黃金十年", "新文化"],
      hud: { year: "1928", event: "北伐與建設" },
      legend: [
        { text: "北伐方向", swatch: "ha-legend-arrow" },
        { text: "新文化", swatch: "ha-legend-crop" },
        { text: "建設年代", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-dawn", landClass: "ha-land-green" }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M348 228 C 348 188, 348 140, 348 96", "marker-end": "url(#ha-arrow)" } },
          site(348, 236, "廣州", -48, 16),
          site(348, 86, "北京", 10, -8),
          noteCard(12, 88, 128, 70, ["五四運動", "民主科學"]),
          noteCard(12, 176, 128, 70, ["北伐統一", "黃金十年"]),
          noteCard(492, 168, 132, 70, ["新文化", "建設年代"]),
        ],
      },
    },
    {
      id: 5,
      era: "1937–1949",
      title: "八年抗戰與兩岸分治",
      durationSec: 12,
      summary: "一九三七年七七事變後進入全民族抗戰，一九四五年抗戰勝利。一九四六到一九四九年國共內戰，其後形成兩岸分治。",
      narration: "一九三七年七七事變後進入全民族抗戰，一九四五年抗戰勝利。一九四六到一九四九年國共內戰，其後形成兩岸分治。",
      keywords: ["七七事變", "八年抗戰", "抗戰勝利", "國共內戰", "兩岸分治"],
      hud: { year: "1949", event: "抗戰與內戰轉折" },
      legend: [
        { text: "抗戰烽火", swatch: "ha-legend-fire" },
        { text: "內戰轉折", swatch: "ha-legend-arrow" },
        { text: "兩岸分治", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...mapBase({ seaClass: "ha-sea-war", landClass: "ha-land-dusk" }),
          { tag: "circle", className: "ha-flame ha-pulse", attrs: { cx: "348", cy: "86", r: "7" } },
          { tag: "path", className: "ha-flame-tip", attrs: { d: "M348 80 l3 8 h-6 z" } },
          site(348, 108, "盧溝橋", 10, 16),
          noteCard(12, 88, 128, 70, ["七七事變", "八年抗戰"]),
          noteCard(12, 176, 128, 70, ["1945 勝利", "國共內戰"]),
          noteCard(492, 168, 132, 70, ["1949 轉折", "兩岸分治"]),
          {
            tag: "g",
            className: "ha-finale",
            children: [
              { tag: "rect", className: "ha-banner-new", attrs: { x: "196", y: "286", width: "220", height: "24", rx: "4" } },
              label(306, 303, "近代中國與東亞轉折", "ha-svg-label ha-card-label"),
            ],
          },
        ],
      },
    },
  ],
};

const CN_HISTORY_SCRIPTS = {
  earlycn: withSceneMeta(EARLYCN_SCRIPT),
  midcn: withSceneMeta(MIDCN_SCRIPT),
  latecn: withSceneMeta(LATECN_SCRIPT),
  moderncn: withSceneMeta(MODERNCN_SCRIPT),
};

const HistoryScriptsCn = {
  CN_HISTORY_SCRIPTS,
  VIEWBOX,
  mapBase,
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = HistoryScriptsCn;
}

export default HistoryScriptsCn;
export { CN_HISTORY_SCRIPTS, VIEWBOX, mapBase };
