// Original junior-high world-history animation scripts and shared Eurasia / world map helpers.
// Units: ancworld, modworld, contemp. The player stays in history-anim.js.

const VIEWBOX = "0 0 640 340";

// Eurasia–Africa sandbox. Relative positions: Britain NW, Italy/Greece Mediterranean,
// Egypt NE Africa, Mesopotamia between the Levant and Persian Gulf, Mecca west Arabia,
// India south of the Himalaya ridge.
const EUROPE_PATH = "M162 92 L166 70 L178 56 L198 48 L220 44 L246 44 L268 52 L280 68 L272 88 L250 96 L228 90 L206 86 L184 88 L168 98 Z";
const ASIA_PATH = "M286 60 L328 48 L380 50 L432 62 L468 84 L476 114 L452 130 L414 124 L376 112 L338 102 L306 96 L286 80 Z";
const ITALY_PATH = "M224 88 L238 86 L246 112 L240 134 L228 136 L222 112 Z";
const GREECE_PATH = "M254 94 L274 92 L276 114 L260 120 L250 108 Z";
const BRITAIN_PATH = "M176 50 L192 46 L196 70 L180 76 Z";
const ARABIA_PATH = "M292 116 L330 110 L350 146 L328 182 L296 170 L280 140 Z";
const INDIA_PATH = "M400 126 L450 120 L458 166 L428 216 L398 186 L390 146 Z";
const AFRICA_PATH = "M160 134 L198 124 L246 120 L278 128 L294 150 L288 176 L270 196 L258 236 L232 272 L198 274 L168 246 L152 204 L150 164 Z";
const NILE_PATH = "M276 132 C 272 156, 266 182, 260 210";
const HIMALAYA_PATH = "M396 118 C 418 110, 442 112, 458 124";
const ALEX_PATH = "M264 108 C 300 104, 340 112, 372 128 S 410 150, 426 168";
const CRUSADE_PATH = "M200 78 C 228 88, 260 104, 296 122";
const ISLAM_PATH = "M314 158 C 300 142, 288 126, 278 108";
const ISLAM_EAST_PATH = "M314 158 C 348 154, 386 158, 426 168";

// Global sandbox for 14th–20th century scenes. Americas left, Europe/Africa center, Asia/Pacific right.
const AMERICAS_N_PATH = "M156 82 L172 64 L206 58 L228 74 L232 102 L220 124 L200 140 L176 136 L154 114 Z";
const AMERICAS_S_PATH = "M174 154 L210 150 L228 176 L220 228 L196 256 L172 240 L160 196 Z";
const EUROPE_G_PATH = "M260 80 L274 64 L308 60 L326 78 L322 108 L296 120 L270 114 L254 94 Z";
const BRITAIN_G_PATH = "M258 62 L274 58 L276 78 L260 82 Z";
const AFRICA_G_PATH = "M272 132 L312 126 L344 146 L338 186 L326 234 L298 254 L274 228 L264 178 Z";
const ASIA_G_PATH = "M334 74 L386 58 L448 60 L482 86 L474 126 L438 148 L390 144 L350 118 Z";
const INDIA_G_PATH = "M398 146 L432 140 L430 186 L408 196 Z";
const KOREA_G_PATH = "M446 100 L462 96 L460 122 L446 120 Z";
const JAPAN_G_PATH = "M468 88 L482 84 L480 124 L466 120 Z";
const COLUMBUS_PATH = "M268 100 C 238 108, 208 118, 186 124";
const TRI_EU_AF_PATH = "M270 108 C 274 130, 276 150, 280 164";
const TRI_AF_AM_PATH = "M276 166 C 238 174, 208 168, 186 158";
const TRI_AM_EU_PATH = "M188 140 C 218 112, 248 98, 268 94";
const IRON_PATH = "M312 66 L 314 118";
const PACIFIC_WAR_PATH = "M474 108 C 456 128, 444 146, 436 158";
const ALLIED_PACIFIC_PATH = "M210 120 C 300 148, 390 150, 456 128";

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

function gridLines() {
  const grid = [];
  for (let x = 40; x <= 600; x += 40) {
    grid.push({ tag: "line", className: "ha-grat", attrs: { x1: String(x), y1: "0", x2: String(x), y2: "340" } });
  }
  for (let y = 40; y <= 320; y += 40) {
    grid.push({ tag: "line", className: "ha-grat", attrs: { x1: "0", y1: String(y), x2: "640", y2: String(y) } });
  }
  return grid;
}

function arrowDefs() {
  return {
    tag: "defs",
    children: [
      {
        tag: "marker",
        attrs: { id: "ha-arrow", markerWidth: "8", markerHeight: "8", refX: "6", refY: "4", orient: "auto" },
        children: [{ tag: "path", className: "ha-arrow-head", attrs: { d: "M0 0 L8 4 L0 8 Z" } }],
      },
    ],
  };
}

function eurasiaMapBase({ seaClass, landClass } = {}) {
  const land = `ha-land ha-world-land ${landClass || ""}`.trim();
  return [
    arrowDefs(),
    { tag: "rect", className: `ha-ocean ${seaClass || ""}`.trim(), attrs: { x: "0", y: "0", width: "640", height: "340" } },
    { tag: "g", className: "ha-graticule", children: gridLines() },
    { tag: "ellipse", className: "ha-bathy", attrs: { cx: "318", cy: "168", rx: "168", ry: "118" } },
    { tag: "ellipse", className: "ha-bathy ha-bathy-2", attrs: { cx: "318", cy: "168", rx: "128", ry: "90" } },
    { tag: "ellipse", className: "ha-bathy ha-bathy-3", attrs: { cx: "318", cy: "168", rx: "88", ry: "62" } },
    { tag: "path", className: land, attrs: { d: EUROPE_PATH } },
    { tag: "path", className: land, attrs: { d: ASIA_PATH } },
    { tag: "path", className: "ha-isle", attrs: { d: BRITAIN_PATH } },
    { tag: "path", className: "ha-isle", attrs: { d: ITALY_PATH } },
    { tag: "path", className: "ha-isle", attrs: { d: GREECE_PATH } },
    { tag: "path", className: `ha-arabia ${landClass || ""}`.trim(), attrs: { d: ARABIA_PATH } },
    { tag: "path", className: `ha-india ${landClass || ""}`.trim(), attrs: { d: INDIA_PATH } },
    { tag: "path", className: `ha-africa ${landClass || ""}`.trim(), attrs: { d: AFRICA_PATH } },
    { tag: "path", className: "ha-river ha-nile", attrs: { d: NILE_PATH } },
    { tag: "path", className: "ha-ridge", attrs: { d: HIMALAYA_PATH } },
    label(16, 22, "大西洋", "ha-svg-label ha-muted"),
    label(548, 22, "印度洋方向", "ha-svg-label ha-muted"),
    label(168, 108, "地中海", "ha-svg-label ha-muted"),
    label(214, 186, "尼羅河", "ha-svg-label ha-land-name"),
    compass(608, 300),
  ];
}

function worldMapBase({ seaClass, landClass } = {}) {
  const land = `ha-land ha-world-land ${landClass || ""}`.trim();
  return [
    arrowDefs(),
    { tag: "rect", className: `ha-ocean ${seaClass || ""}`.trim(), attrs: { x: "0", y: "0", width: "640", height: "340" } },
    { tag: "g", className: "ha-graticule", children: gridLines() },
    { tag: "ellipse", className: "ha-bathy", attrs: { cx: "248", cy: "168", rx: "86", ry: "110" } },
    { tag: "ellipse", className: "ha-bathy ha-bathy-2", attrs: { cx: "248", cy: "168", rx: "62", ry: "82" } },
    { tag: "ellipse", className: "ha-bathy ha-bathy-3", attrs: { cx: "500", cy: "168", rx: "70", ry: "96" } },
    { tag: "path", className: `ha-americas ${landClass || ""}`.trim(), attrs: { d: AMERICAS_N_PATH } },
    { tag: "path", className: `ha-americas ${landClass || ""}`.trim(), attrs: { d: AMERICAS_S_PATH } },
    { tag: "ellipse", className: "ha-isle", attrs: { cx: "178", cy: "148", rx: "8", ry: "5" } },
    { tag: "path", className: land, attrs: { d: EUROPE_G_PATH } },
    { tag: "path", className: "ha-isle", attrs: { d: BRITAIN_G_PATH } },
    { tag: "path", className: `ha-africa ${landClass || ""}`.trim(), attrs: { d: AFRICA_G_PATH } },
    { tag: "path", className: land, attrs: { d: ASIA_G_PATH } },
    { tag: "path", className: `ha-india ${landClass || ""}`.trim(), attrs: { d: INDIA_G_PATH } },
    { tag: "path", className: "ha-isle", attrs: { d: KOREA_G_PATH } },
    { tag: "path", className: "ha-isle", attrs: { d: JAPAN_G_PATH } },
    label(16, 22, "美洲方向", "ha-svg-label ha-muted"),
    label(548, 22, "太平洋", "ha-svg-label ha-muted"),
    label(236, 168, "大西洋", "ha-svg-label ha-muted"),
    compass(608, 300),
  ];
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

function flagAt(x, y) {
  return {
    tag: "g",
    className: "ha-flag",
    attrs: { transform: `translate(${x} ${y})` },
    children: [
      { tag: "rect", attrs: { x: "0", y: "0", width: "2", height: "16" } },
      { tag: "polygon", attrs: { points: "2,0 14,4 2,8" } },
    ],
  };
}

function finaleBanner(text, width = 220) {
  const x = 320 - width / 2;
  return {
    tag: "g",
    className: "ha-finale",
    children: [
      { tag: "rect", className: "ha-banner-new", attrs: { x: String(x), y: "286", width: String(width), height: "24", rx: "4" } },
      label(320, 303, text, "ha-svg-label ha-card-label"),
    ],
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

const ANCW_SCRIPT = {
  unit: "ancworld",
  title: "古代文明與宗教交流",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "前3500–前539",
      yearLabel: "前3500–前539",
      title: "兩河漢摩拉比法典與埃及尼羅河文明",
      durationSec: 12,
      summary: "約前3500年起，兩河流域出現城市與楔形文字，漢摩拉比法典後來刻石公布。埃及依靠尼羅河定期氾濫發展農業，並建立法老與金字塔文明。",
      narration: "約前三五〇〇年起，兩河出現城市與楔形文字，漢摩拉比法典後來刻石公布。埃及靠尼羅河氾濫，發展出法老文明。",
      keywords: ["前3500", "兩河流域", "漢摩拉比法典", "楔形文字", "尼羅河"],
      hud: { year: "前3500", event: "兩河與尼羅河文明" },
      legend: [
        { text: "河谷據點", swatch: "ha-legend-crop" },
        { text: "尼羅河水系", swatch: "ha-legend-canal" },
        { text: "法典圖卡", swatch: "ha-legend-arrow" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...eurasiaMapBase({ seaClass: "ha-sea-pre", landClass: "ha-land-plain" }),
          site(324, 112, "兩河", 10, -8),
          site(274, 150, "埃及", 10, 16),
          noteCard(12, 88, 128, 70, ["楔形文字", "漢摩拉比法典"]),
          noteCard(12, 176, 128, 70, ["尼羅河氾濫", "法老文明"]),
          noteCard(492, 168, 132, 70, ["前3500 城市", "河谷農業"]),
        ],
      },
    },
    {
      id: 2,
      era: "前1500–前323",
      yearLabel: "前1500–前323",
      title: "印度種姓與佛教、希臘城邦民主與亞歷山大希臘化",
      durationSec: 12,
      summary: "前1500年以後印度形成種姓秩序，佛教後來在此興起。希臘城邦發展民主政治；前323年亞歷山大東征告一段落，希臘文化傳到波斯與印度河流域。",
      narration: "印度形成種姓秩序，佛教也在此興起。希臘城邦發展民主政治，亞歷山大東征後，希臘文化傳到波斯與印度河流域。",
      keywords: ["種姓制度", "佛教", "城邦民主", "亞歷山大", "希臘化"],
      hud: { year: "前323", event: "種姓、民主與希臘化" },
      legend: [
        { text: "東征路線", swatch: "ha-legend-arrow" },
        { text: "城邦據點", swatch: "ha-legend-crop" },
        { text: "印度思想", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...eurasiaMapBase({ seaClass: "ha-sea-civic", landClass: "ha-land-green" }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: ALEX_PATH, "marker-end": "url(#ha-arrow)" } },
          site(264, 108, "希臘", 10, -10),
          site(426, 168, "印度", 10, 16),
          flagAt(258, 98),
          noteCard(12, 88, 128, 70, ["種姓秩序", "佛教興起"]),
          noteCard(12, 176, 128, 70, ["城邦民主", "希臘文化"]),
          noteCard(492, 168, 132, 70, ["東征波斯", "傳到印度"]),
        ],
      },
    },
    {
      id: 3,
      era: "前509–476",
      yearLabel: "前509–476",
      title: "羅馬共和／帝國與基督教興起",
      durationSec: 12,
      summary: "前509年羅馬建立共和，後來轉為帝國。基督教在帝國境內傳播；476年西羅馬帝國衰亡，東邊君士坦丁堡仍延續羅馬傳統。",
      narration: "羅馬先是共和，後來成為帝國。基督教在帝國境內傳播，西羅馬於四七六年衰亡，東邊君士坦丁堡仍延續下去。",
      keywords: ["前509 共和", "羅馬帝國", "基督教", "476", "君士坦丁堡"],
      hud: { year: "476", event: "羅馬與基督教" },
      legend: [
        { text: "羅馬據點", swatch: "ha-legend-fire" },
        { text: "帝國範圍", swatch: "ha-legend-grid" },
        { text: "信仰圖卡", swatch: "ha-legend-arrow" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...eurasiaMapBase({ seaClass: "ha-sea-ops" }),
          site(234, 114, "羅馬", 12, -8),
          site(280, 90, "君士坦丁堡", 8, -10),
          noteCard(12, 88, 128, 70, ["共和到帝國", "地中海霸權"]),
          noteCard(12, 176, 128, 70, ["基督教", "帝國傳播"]),
          noteCard(492, 168, 132, 70, ["476 西羅馬", "君堡延續"]),
        ],
      },
    },
    {
      id: 4,
      era: "610–1258",
      yearLabel: "610–1258",
      title: "伊斯蘭教創立、帝國擴張與東西知識橋樑",
      durationSec: 12,
      summary: "610年伊斯蘭教在麥加興起，帝國隨後向東西擴張。阿拉伯學者保存並轉譯希臘典籍，巴格達等地成為東西知識交流的橋樑，直到1258年。",
      narration: "六一〇年伊斯蘭教在麥加興起，帝國向東西擴張。阿拉伯學者保存並轉譯希臘典籍，成為東西知識交流的橋樑。",
      keywords: ["610", "伊斯蘭教", "麥加", "帝國擴張", "知識橋樑"],
      hud: { year: "610", event: "伊斯蘭與知識橋樑" },
      legend: [
        { text: "擴張路線", swatch: "ha-legend-arrow" },
        { text: "麥加據點", swatch: "ha-legend-crop" },
        { text: "譯經圖卡", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...eurasiaMapBase({ seaClass: "ha-sea-econ", landClass: "ha-land-survey" }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: ISLAM_PATH, "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: ISLAM_EAST_PATH, "marker-end": "url(#ha-arrow)" } },
          site(314, 158, "麥加", 10, 16),
          site(328, 122, "巴格達", 10, -8),
          noteCard(12, 88, 128, 70, ["610 麥加", "伊斯蘭興起"]),
          noteCard(12, 176, 128, 70, ["帝國擴張", "東西往來"]),
          noteCard(492, 168, 132, 70, ["保存典籍", "知識橋樑"]),
        ],
      },
    },
    {
      id: 5,
      era: "9–15世紀",
      yearLabel: "9–15世紀",
      title: "中古歐洲封建莊園、十字軍東征與商業復甦",
      durationSec: 12,
      summary: "9到15世紀，西歐形成封建莊園。十字軍自西歐東征耶路撒冷，後來城市與商業慢慢復甦，為近代歐洲的發展奠下基礎。",
      narration: "中古西歐形成封建莊園。十字軍自西歐東征耶路撒冷，後來城市與商業慢慢復甦，為近代歐洲的發展奠下基礎。",
      keywords: ["封建莊園", "十字軍", "耶路撒冷", "商業復甦", "中古西歐"],
      hud: { year: "中古", event: "莊園、東征與商業" },
      legend: [
        { text: "東征路線", swatch: "ha-legend-arrow" },
        { text: "莊園據點", swatch: "ha-legend-crop" },
        { text: "商業復甦", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...eurasiaMapBase({ seaClass: "ha-sea-dawn", landClass: "ha-land-dusk" }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: CRUSADE_PATH, "marker-end": "url(#ha-arrow)" } },
          site(200, 72, "西歐", 10, -8),
          site(296, 122, "耶路撒冷", 10, 16),
          noteCard(12, 88, 128, 70, ["封建莊園", "西歐秩序"]),
          noteCard(12, 176, 128, 70, ["十字軍", "東征耶路撒冷"]),
          noteCard(492, 168, 132, 70, ["城市興起", "商業復甦"]),
          finaleBanner("下一單元：近代歐美"),
        ],
      },
    },
  ],
};

const MODW_SCRIPT = {
  unit: "modworld",
  title: "近代歐美的變革與擴張",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "14–16世紀",
      yearLabel: "14–16世紀",
      title: "文藝復興人文主義與宗教改革",
      durationSec: 12,
      summary: "14到16世紀，義大利興起文藝復興，強調人文主義。1517年宗教改革開始，西歐基督教世界因此出現新教與舊秩序並立的局面。",
      narration: "十四到十六世紀，義大利興起文藝復興，強調人文主義。一五一七年宗教改革開始，西歐基督教世界因此分裂。",
      keywords: ["文藝復興", "人文主義", "1517", "宗教改革", "義大利"],
      hud: { year: "1517", event: "文藝復興與宗教改革" },
      legend: [
        { text: "義大利據點", swatch: "ha-legend-crop" },
        { text: "改革據點", swatch: "ha-legend-fire" },
        { text: "人文圖卡", swatch: "ha-legend-arrow" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...worldMapBase({ seaClass: "ha-sea-civic", landClass: "ha-land-green" }),
          site(292, 100, "義大利", 10, 16),
          site(296, 74, "德意志", -8, -10),
          noteCard(12, 88, 128, 70, ["文藝復興", "人文主義"]),
          noteCard(12, 176, 128, 70, ["1517 改革", "西歐分裂"]),
          iconCard(500, 168, "人文", [
            { tag: "rect", className: "ha-hall", attrs: { x: "24", y: "22", width: "30", height: "22" } },
            { tag: "polygon", className: "ha-school-roof", attrs: { points: "20,22 39,10 58,22" } },
          ], "ha-pop-1"),
        ],
      },
    },
    {
      id: 2,
      era: "1492–18世紀",
      yearLabel: "1492–18世紀",
      title: "地理大發現、哥倫布大交換與三角貿易",
      durationSec: 12,
      summary: "1492年哥倫布自西歐西航抵達美洲。此後出現哥倫布大交換，三角貿易則把歐洲、非洲與美洲連成跨洋網絡，延續到18世紀。",
      narration: "一四九二年哥倫布西航抵達美洲。此後出現哥倫布大交換，三角貿易則把歐洲、非洲與美洲連成跨洋網絡。",
      keywords: ["1492", "哥倫布", "大交換", "三角貿易", "大西洋"],
      hud: { year: "1492", event: "西航、大交換與三角貿易" },
      legend: [
        { text: "西航航線", swatch: "ha-legend-arrow" },
        { text: "三角貿易", swatch: "ha-legend-canal" },
        { text: "大交換", swatch: "ha-legend-crop" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...worldMapBase({ seaClass: "ha-sea-sail", landClass: "ha-land-survey" }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: COLUMBUS_PATH, "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: TRI_EU_AF_PATH, "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-canal ha-flow", attrs: { d: TRI_AF_AM_PATH, "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: TRI_AM_EU_PATH, "marker-end": "url(#ha-arrow)" } },
          shipAtFacingWest(226, 112),
          shipAt(278, 148),
          site(268, 100, "西歐", -8, -10),
          site(280, 168, "西非", 10, 16),
          site(188, 120, "美洲", -8, 18),
          noteCard(12, 88, 128, 70, ["1492 西航", "抵達美洲"]),
          noteCard(12, 176, 128, 70, ["哥倫布", "大交換"]),
          noteCard(492, 168, 132, 70, ["三角貿易", "歐非美洲"]),
        ],
      },
    },
    {
      id: 3,
      era: "16–18世紀",
      yearLabel: "16–18世紀",
      title: "科學革命、啟蒙運動與美國獨立／法國大革命",
      durationSec: 12,
      summary: "16到18世紀，科學革命改變認識自然的方法，啟蒙運動提倡理性。1776年美國獨立，1789年法國大革命隨後爆發。",
      narration: "科學革命改變認識自然的方法，啟蒙運動提倡理性。一七七六年美國獨立，一七八九年法國大革命隨後爆發。",
      keywords: ["科學革命", "啟蒙運動", "1776", "美國獨立", "1789"],
      hud: { year: "1776", event: "啟蒙與大西洋革命" },
      legend: [
        { text: "革命據點", swatch: "ha-legend-fire" },
        { text: "啟蒙圖卡", swatch: "ha-legend-arrow" },
        { text: "科學方法", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...worldMapBase({ seaClass: "ha-sea-dawn" }),
          site(286, 96, "法國", 10, 16),
          site(200, 108, "美國", 10, 16),
          flagAt(196, 96),
          noteCard(12, 88, 128, 70, ["科學革命", "啟蒙理性"]),
          noteCard(12, 176, 128, 70, ["1776 美國", "獨立建國"]),
          noteCard(492, 168, 132, 70, ["1789 法國", "大革命"]),
        ],
      },
    },
    {
      id: 4,
      era: "1760s–19世紀",
      yearLabel: "1760s–19世紀",
      title: "英國工業革命、工廠制度與社會主義思潮",
      durationSec: 12,
      summary: "1760年代起英國工業革命展開，工廠制度改變生產。工人處境引發討論，社會主義思潮也在19世紀興起，影響歐洲社會改革。",
      narration: "十八世紀後期英國工業革命展開，工廠制度改變生產。工人處境引發討論，社會主義思潮也在十九世紀興起。",
      keywords: ["工業革命", "工廠制度", "英國", "社會主義", "19世紀"],
      hud: { year: "工業革命", event: "工廠與社會主義" },
      legend: [
        { text: "工業據點", swatch: "ha-legend-fire" },
        { text: "工廠圖卡", swatch: "ha-legend-grid" },
        { text: "思潮討論", swatch: "ha-legend-arrow" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...worldMapBase({ seaClass: "ha-sea-econ", landClass: "ha-land-plain" }),
          site(266, 72, "英國", 10, -8),
          {
            tag: "g",
            attrs: { transform: "translate(292 108)" },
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
          },
          noteCard(12, 88, 128, 70, ["工業革命", "工廠制度"]),
          noteCard(12, 176, 128, 70, ["工人處境", "社會討論"]),
          noteCard(492, 168, 132, 70, ["社會主義", "十九世紀"]),
        ],
      },
    },
    {
      id: 5,
      era: "19世紀",
      yearLabel: "19世紀",
      title: "十九世紀民族主義、新帝國主義瓜分亞非",
      durationSec: 12,
      summary: "19世紀民族主義推動義大利與德意志統一。新帝國主義向外擴張，歐洲列強在亞洲與非洲劃分勢力範圍與殖民地。",
      narration: "十九世紀民族主義推動義德統一。新帝國主義向外擴張，歐洲列強在亞洲與非洲劃分勢力範圍與殖民地。",
      keywords: ["民族主義", "義德統一", "新帝國主義", "瓜分非洲", "亞洲勢力"],
      hud: { year: "19世紀", event: "民族主義與新帝國主義" },
      legend: [
        { text: "統一起點", swatch: "ha-legend-crop" },
        { text: "擴張方向", swatch: "ha-legend-arrow" },
        { text: "勢力範圍", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...worldMapBase({ seaClass: "ha-sea-war", landClass: "ha-land-dusk" }),
          { tag: "path", className: "ha-route ha-route-war ha-draw", attrs: { d: "M292 108 C 300 140, 304 168, 308 196", "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-route-war ha-draw", attrs: { d: "M318 100 C 360 120, 400 140, 424 160", "marker-end": "url(#ha-arrow)" } },
          site(292, 100, "義大利", 10, 16),
          site(296, 74, "德意志", -8, -10),
          site(308, 210, "非洲", 10, 16),
          site(420, 120, "亞洲", 10, 16),
          noteCard(12, 88, 128, 70, ["民族主義", "義德統一"]),
          noteCard(12, 176, 128, 70, ["新帝國主義", "海外擴張"]),
          noteCard(492, 168, 132, 70, ["瓜分非洲", "亞洲勢力"]),
          finaleBanner("下一單元：二十世紀"),
        ],
      },
    },
  ],
};

const CONTEMP_SCRIPT = {
  unit: "contemp",
  title: "二十世紀戰爭與冷戰",
  totalSec: 60,
  scenes: [
    {
      id: 1,
      era: "1914–1939",
      yearLabel: "1914–1939",
      title: "第一次世界大戰、凡爾賽和約與戰間期經濟大恐慌",
      durationSec: 12,
      summary: "1914年第一次世界大戰爆發，1919年凡爾賽和約簽訂。戰間期又遇上經濟大恐慌，國際局勢更加緊張，直到1939年前夕。",
      narration: "一九一四年第一次世界大戰爆發，一九一九年凡爾賽和約簽訂。戰間期又遇上經濟大恐慌，國際局勢更加緊張。",
      keywords: ["1914", "一次大戰", "1919", "凡爾賽和約", "經濟大恐慌"],
      hud: { year: "1914", event: "大戰、和約與大恐慌" },
      legend: [
        { text: "歐陸戰場", swatch: "ha-legend-fire" },
        { text: "和約圖卡", swatch: "ha-legend-arrow" },
        { text: "經濟衝擊", swatch: "ha-legend-grid" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...worldMapBase({ seaClass: "ha-sea-war", landClass: "ha-land-dusk" }),
          { tag: "circle", className: "ha-flame ha-pulse", attrs: { cx: "300", cy: "92", r: "7" } },
          { tag: "path", className: "ha-flame-tip", attrs: { d: "M300 86 l3 8 h-6 z" } },
          site(286, 96, "法國", 10, 16),
          site(296, 74, "德國", -8, -10),
          site(200, 108, "美國", 10, 16),
          noteCard(12, 88, 128, 70, ["1914 大戰", "歐陸戰場"]),
          noteCard(12, 176, 128, 70, ["1919 和約", "凡爾賽"]),
          noteCard(492, 168, 132, 70, ["經濟大恐慌", "戰間期"]),
        ],
      },
    },
    {
      id: 2,
      era: "1939–1945",
      yearLabel: "1939–1945",
      title: "極權崛起與第二次世界大戰（歐陸與太平洋戰場）",
      durationSec: 12,
      summary: "極權政權在戰間期崛起。1939年第二次世界大戰爆發，戰場擴及歐陸與太平洋；1945年戰爭結束，國際秩序重新調整。",
      narration: "極權政權在戰間期崛起。一九三九年第二次世界大戰爆發，戰場擴及歐陸與太平洋，一九四五年戰爭結束。",
      keywords: ["極權崛起", "1939", "二次大戰", "太平洋戰場", "1945"],
      hud: { year: "1939", event: "極權與世界大戰" },
      legend: [
        { text: "歐陸推進", swatch: "ha-legend-fire" },
        { text: "太平洋戰場", swatch: "ha-legend-arrow" },
        { text: "同盟反攻", swatch: "ha-legend-canal" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...worldMapBase({ seaClass: "ha-sea-war", landClass: "ha-land-dusk" }),
          { tag: "path", className: "ha-route ha-route-war ha-draw", attrs: { d: "M296 74 C 288 86, 278 96, 270 108", "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-route-war ha-draw", attrs: { d: PACIFIC_WAR_PATH, "marker-end": "url(#ha-arrow)" } },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: ALLIED_PACIFIC_PATH, "marker-end": "url(#ha-arrow)" } },
          shipAt(430, 148),
          site(296, 74, "德國", -8, -10),
          site(474, 112, "日本", -40, 16),
          site(436, 158, "東南亞", -56, 18),
          noteCard(12, 88, 128, 70, ["極權崛起", "1939 開戰"]),
          noteCard(12, 176, 128, 70, ["歐陸戰場", "太平洋"]),
          noteCard(492, 168, 132, 70, ["1945 終戰", "秩序重整"]),
        ],
      },
    },
    {
      id: 3,
      era: "1945–1955",
      yearLabel: "1945–1955",
      title: "聯合國成立與美蘇冷戰（北約／華約、鐵幕）",
      durationSec: 12,
      summary: "1945年聯合國成立。美蘇冷戰隨後展開，1949年北約成立、1955年華約成立，歐洲被鐵幕分成東西兩邊，柏林也成為焦點。",
      narration: "一九四五年聯合國成立。美蘇冷戰隨後展開，北約與華約對峙，歐洲被鐵幕分成東西兩邊，柏林也成為焦點。",
      keywords: ["1945 聯合國", "冷戰", "北約", "華約", "鐵幕"],
      hud: { year: "1945", event: "聯合國與冷戰對峙" },
      legend: [
        { text: "鐵幕界線", swatch: "ha-legend-fire" },
        { text: "北約西歐", swatch: "ha-legend-grid" },
        { text: "華約東歐", swatch: "ha-legend-arrow" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...worldMapBase({ seaClass: "ha-sea-ops" }),
          { tag: "path", className: "ha-iron ha-draw", attrs: { d: IRON_PATH } },
          site(276, 100, "西歐", -52, 16),
          site(352, 70, "莫斯科", 10, -8),
          site(304, 78, "柏林", 10, -10),
          flagAt(270, 88),
          flagAt(348, 60),
          noteCard(12, 88, 128, 70, ["1945 聯合國", "戰後重建"]),
          noteCard(12, 176, 128, 70, ["北約華約", "東西對峙"]),
          noteCard(492, 168, 132, 70, ["鐵幕分隔", "柏林焦點"]),
        ],
      },
    },
    {
      id: 4,
      era: "1950–1975",
      yearLabel: "1950–1975",
      title: "韓戰、越戰、古巴飛彈危機與亞非民族獨立",
      durationSec: 12,
      summary: "1950年韓戰爆發，其後越戰升高；1962年古巴飛彈危機震動世界。同時亞非許多殖民地走向民族獨立，國際格局改變，直到1975年前後。",
      narration: "韓戰與越戰相繼發生，一九六二年古巴飛彈危機震動世界。同時亞非許多殖民地走向民族獨立，國際格局改變。",
      keywords: ["韓戰", "越戰", "1962", "古巴飛彈危機", "民族獨立"],
      hud: { year: "1962", event: "熱戰、危機與獨立" },
      legend: [
        { text: "東亞熱點", swatch: "ha-legend-fire" },
        { text: "古巴危機", swatch: "ha-legend-arrow" },
        { text: "亞非獨立", swatch: "ha-legend-crop" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...worldMapBase({ seaClass: "ha-sea-war", landClass: "ha-land-dusk" }),
          { tag: "path", className: "ha-route ha-route-war ha-draw", attrs: { d: "M200 108 C 192 124, 184 138, 178 148", "marker-end": "url(#ha-arrow)" } },
          site(454, 114, "朝鮮", -8, -10),
          site(436, 152, "越南", 10, 16),
          site(178, 148, "古巴", 10, 16),
          site(308, 210, "非洲", 10, 16),
          noteCard(12, 88, 128, 70, ["韓戰越戰", "東亞熱點"]),
          noteCard(12, 176, 128, 70, ["1962 古巴", "飛彈危機"]),
          noteCard(492, 168, 132, 70, ["亞非獨立", "殖民退潮"]),
        ],
      },
    },
    {
      id: 5,
      era: "1989–1991",
      yearLabel: "1989–1991",
      title: "1989 柏林圍牆倒塌、1991 蘇聯解體與全球化時代",
      durationSec: 12,
      summary: "1989年柏林圍牆倒塌，1991年蘇聯解體，冷戰結束。此後全球化加速，世界各地在貿易、資訊與人員往來上更加密切。",
      narration: "一九八九年柏林圍牆倒塌，一九九一年蘇聯解體，冷戰結束。此後全球化加速，世界各地往來更加密切。",
      keywords: ["1989", "柏林圍牆", "1991", "蘇聯解體", "全球化"],
      hud: { year: "1991", event: "冷戰結束與全球化" },
      legend: [
        { text: "柏林轉折", swatch: "ha-legend-fire" },
        { text: "蘇聯解體", swatch: "ha-legend-grid" },
        { text: "全球往來", swatch: "ha-legend-arrow" },
      ],
      visual: {
        viewBox: VIEWBOX,
        nodes: [
          ...worldMapBase({ seaClass: "ha-sea-dawn", landClass: "ha-land-green" }),
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M200 108 C 280 92, 360 96, 430 118", "marker-end": "url(#ha-arrow)" } },
          site(304, 78, "柏林", 10, -10),
          site(352, 70, "莫斯科", 10, -8),
          site(200, 108, "美國", 10, 16),
          noteCard(12, 88, 128, 70, ["1989 柏林", "圍牆倒塌"]),
          noteCard(12, 176, 128, 70, ["1991 蘇聯", "冷戰結束"]),
          noteCard(492, 168, 132, 70, ["全球化", "往來加速"]),
          finaleBanner("世界史十二單元完成", 240),
        ],
      },
    },
  ],
};

const WORLD_HISTORY_SCRIPTS = {
  ancworld: withSceneMeta(ANCW_SCRIPT),
  modworld: withSceneMeta(MODW_SCRIPT),
  contemp: withSceneMeta(CONTEMP_SCRIPT),
};

const HistoryScriptsWorld = {
  WORLD_HISTORY_SCRIPTS,
  VIEWBOX,
  eurasiaMapBase,
  worldMapBase,
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = HistoryScriptsWorld;
}

export default HistoryScriptsWorld;
export { WORLD_HISTORY_SCRIPTS, VIEWBOX, eurasiaMapBase, worldMapBase };
