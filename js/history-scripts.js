// Original junior-high history animation scripts, keyed by social-studies unit id.
// Pilot: jptw only. Add later units here without changing the player.

const TAIWAN_PATH = "M438 36c18 14 28 38 30 68 3 34-4 70-16 104-10 30-24 58-44 78-14 14-34 16-48 4-16-14-26-40-30-70-4-34 2-72 16-102 12-26 34-50 58-70 12-10 24-16 34-12z";

function taiwanIsland(extraClass, transform = "translate(78,-18) scale(0.78)") {
  return {
    tag: "path",
    className: extraClass ? `ha-land ${extraClass}` : "ha-land",
    attrs: { d: TAIWAN_PATH, transform },
  };
}

function legendBar() {
  return {
    tag: "rect",
    className: "ha-legend",
    attrs: { x: "0", y: "246", width: "640", height: "54" },
  };
}

function label(x, y, text, className) {
  return {
    tag: "text",
    className: className || "ha-svg-label",
    attrs: { x: String(x), y: String(y) },
    text,
  };
}

function pin(x, y, text) {
  return {
    tag: "g",
    className: "ha-pin",
    children: [
      { tag: "circle", className: "ha-pulse", attrs: { cx: String(x), cy: String(y), r: "7" } },
      { tag: "circle", attrs: { cx: String(x), cy: String(y), r: "3.5", fill: "#fffaf3" } },
      label(x + 12, y + 4, text, "ha-svg-label ha-pin-label"),
    ],
  };
}

function badge(x, y, w, text) {
  return {
    tag: "g",
    className: "ha-badge",
    children: [
      { tag: "rect", attrs: { x: String(x), y: String(y), width: String(w), height: "26", rx: "13" } },
      label(x + w / 2, y + 18, text, "ha-svg-label ha-badge-text"),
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
      keywords: ["馬關條約", "無方針主義", "六三法", "警察", "保甲"],
      visual: {
        viewBox: "0 0 640 300",
        nodes: [
          { tag: "rect", className: "ha-sea", attrs: { x: "0", y: "0", width: "640", height: "300" } },
          { tag: "path", className: "ha-coast", attrs: { d: "M20 70c40 10 70 8 110 28 30 16 48 18 70 8" } },
          label(36, 58, "中國沿岸", "ha-svg-label ha-muted"),
          { tag: "path", className: "ha-japan", attrs: { d: "M520 28c28 8 52 28 62 52-18 6-40 4-58-8-16-12-22-28-4-44z" } },
          label(548, 48, "日本", "ha-svg-label"),
          taiwanIsland(),
          label(392, 150, "臺灣", "ha-svg-label ha-land-label"),
          {
            tag: "g",
            className: "ha-ship ha-drift",
            children: [
              { tag: "polygon", attrs: { points: "300,70 338,70 330,84 308,84" } },
              { tag: "rect", attrs: { x: "314", y: "54", width: "8", height: "16" } },
              { tag: "polygon", attrs: { points: "322,54 338,66 322,66" } },
            ],
          },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M530 62 C 480 70, 430 78, 392 86" } },
          pin(448, 78, "基隆"),
          pin(424, 176, "臺南"),
          { tag: "rect", className: "ha-building", attrs: { x: "404", y: "100", width: "28", height: "22", rx: "2" } },
          { tag: "polygon", className: "ha-roof", attrs: { points: "400,100 418,86 436,100" } },
          legendBar(),
          badge(18, 258, 108, "馬關條約"),
          badge(134, 258, 108, "無方針主義"),
          badge(250, 258, 84, "六三法"),
          badge(342, 258, 72, "警察"),
          badge(422, 258, 72, "保甲"),
          badge(502, 258, 120, "1895 割臺"),
        ],
      },
    },
    {
      id: 2,
      era: "1898–1919",
      title: "殖民經濟與糖米輸出",
      durationSec: 12,
      summary: "總督府先做土地與人口調查，把誰擁有哪一塊地、要繳多少稅摸清楚。鴉片、樟腦、鹽和菸酒改成專賣，收入進公庫。縱貫鐵路把南北接起來後，糖和米更容易運出去，臺灣被安排成供應原料的農業角色。",
      keywords: ["土地調查", "專賣制度", "縱貫鐵路", "糖業", "農業臺灣"],
      visual: {
        viewBox: "0 0 640 300",
        nodes: [
          { tag: "rect", className: "ha-sea ha-sea-warm", attrs: { x: "0", y: "0", width: "640", height: "300" } },
          taiwanIsland("ha-land-survey"),
          {
            tag: "g",
            className: "ha-grid",
            attrs: { transform: "translate(78,-18) scale(0.78)" },
            children: [
              { tag: "line", attrs: { x1: "392", y1: "70", x2: "392", y2: "250" } },
              { tag: "line", attrs: { x1: "418", y1: "58", x2: "418", y2: "262" } },
              { tag: "line", attrs: { x1: "444", y1: "62", x2: "444", y2: "250" } },
              { tag: "line", attrs: { x1: "370", y1: "110", x2: "468", y2: "110" } },
              { tag: "line", attrs: { x1: "362", y1: "150", x2: "470", y2: "150" } },
              { tag: "line", attrs: { x1: "368", y1: "190", x2: "462", y2: "190" } },
              { tag: "line", attrs: { x1: "378", y1: "230", x2: "448", y2: "230" } },
            ],
          },
          { tag: "path", className: "ha-rail ha-draw", attrs: { d: "M414 52 C 410 90, 406 130, 398 176" } },
          pin(408, 96, "縱貫鐵路"),
          label(400, 140, "土地調查", "ha-svg-label ha-land-label"),
          {
            tag: "g",
            className: "ha-jars",
            children: [
              { tag: "rect", className: "ha-jar", attrs: { x: "36", y: "78", width: "54", height: "70", rx: "8" } },
              { tag: "rect", className: "ha-jar", attrs: { x: "104", y: "78", width: "54", height: "70", rx: "8" } },
              { tag: "rect", className: "ha-jar", attrs: { x: "172", y: "78", width: "54", height: "70", rx: "8" } },
              { tag: "rect", className: "ha-jar", attrs: { x: "240", y: "78", width: "54", height: "70", rx: "8" } },
              label(63, 118, "鴉片", "ha-svg-label ha-jar-text"),
              label(131, 118, "樟腦", "ha-svg-label ha-jar-text"),
              label(199, 118, "鹽", "ha-svg-label ha-jar-text"),
              label(267, 118, "菸酒", "ha-svg-label ha-jar-text"),
            ],
          },
          legendBar(),
          badge(36, 258, 120, "專賣制度"),
          badge(168, 258, 168, "工業日本、農業臺灣"),
          badge(348, 258, 120, "縱貫鐵路"),
          {
            tag: "g",
            className: "ha-cargo ha-drift",
            children: [
              { tag: "rect", className: "ha-crate", attrs: { x: "48", y: "214", width: "46", height: "28", rx: "4" } },
              { tag: "rect", className: "ha-crate", attrs: { x: "104", y: "214", width: "46", height: "28", rx: "4" } },
              label(71, 233, "糖", "ha-svg-label ha-jar-text"),
              label(127, 233, "米", "ha-svg-label ha-jar-text"),
            ],
          },
          { tag: "path", className: "ha-route ha-draw", attrs: { d: "M160 228 C 230 236, 310 220, 372 188" } },
        ],
      },
    },
    {
      id: 3,
      era: "1919–1937",
      title: "文官總督與非武裝抗日",
      durationSec: 12,
      summary: "1919 年後改派文官總督，並把臺灣說成日本內地的延長。八田與一主持嘉南大圳，讓嘉南平原比較不怕缺水。同一時期，臺灣文化協會用演講和讀報推廣新知，議會設置請願運動則希望臺灣人能參與立法。",
      keywords: ["文官總督", "內地延長主義", "嘉南大圳", "臺灣文化協會", "議會請願"],
      visual: {
        viewBox: "0 0 640 300",
        nodes: [
          { tag: "rect", className: "ha-sea ha-sea-green", attrs: { x: "0", y: "0", width: "640", height: "300" } },
          taiwanIsland(),
          { tag: "path", className: "ha-canal ha-draw", attrs: { d: "M400 128 C 414 146, 424 164, 418 188" } },
          { tag: "path", className: "ha-canal ha-draw", attrs: { d: "M410 134 C 430 148, 444 168, 440 192" } },
          pin(424, 168, "嘉南大圳"),
          label(392, 118, "八田與一", "ha-svg-label ha-land-label"),
          {
            tag: "g",
            className: "ha-figure",
            children: [
              { tag: "circle", attrs: { cx: "78", cy: "78", r: "16" } },
              { tag: "rect", attrs: { x: "60", y: "96", width: "36", height: "48", rx: "10" } },
              { tag: "rect", className: "ha-sash", attrs: { x: "60", y: "112", width: "36", height: "8" } },
            ],
          },
          label(78, 164, "文官總督", "ha-svg-label"),
          {
            tag: "g",
            className: "ha-banner ha-rise",
            children: [
              { tag: "rect", attrs: { x: "140", y: "58", width: "150", height: "44", rx: "6" } },
              label(215, 86, "臺灣文化協會", "ha-svg-label ha-banner-text"),
            ],
          },
          {
            tag: "g",
            className: "ha-papers",
            children: [
              { tag: "rect", className: "ha-paper", attrs: { x: "140", y: "128", width: "70", height: "88", rx: "4" } },
              { tag: "rect", className: "ha-paper ha-paper-tilt", attrs: { x: "214", y: "136", width: "70", height: "88", rx: "4" } },
              label(175, 176, "請願書", "ha-svg-label"),
              label(249, 184, "連署", "ha-svg-label"),
            ],
          },
          legendBar(),
          badge(24, 258, 140, "內地延長主義"),
          badge(176, 258, 108, "議會請願"),
          badge(296, 258, 108, "文化啟蒙"),
          badge(416, 258, 96, "文官總督"),
          badge(524, 258, 96, "嘉南大圳"),
        ],
      },
    },
    {
      id: 4,
      era: "1937–1945",
      title: "皇民化與南進基地",
      durationSec: 12,
      summary: "1937 年戰爭擴大後，臺灣被當成南進基地，日月潭水力發電也支援軍需工業。學校與家庭被要求使用國語，有人被迫改成日本式姓名。後期先招募志願兵，再實施徵兵，許多年輕人因此被送上戰場。",
      keywords: ["皇民化", "南進基地", "國語家庭", "改姓名", "徵兵"],
      visual: {
        viewBox: "0 0 640 300",
        nodes: [
          { tag: "rect", className: "ha-sea ha-sea-dusk", attrs: { x: "0", y: "0", width: "640", height: "300" } },
          taiwanIsland("ha-land-dusk"),
          { tag: "ellipse", className: "ha-lake", attrs: { cx: "424", cy: "96", rx: "18", ry: "10" } },
          pin(424, 96, "日月潭"),
          { tag: "rect", className: "ha-dam", attrs: { x: "440", y: "90", width: "10", height: "20" } },
          {
            tag: "g",
            className: "ha-factory",
            children: [
              { tag: "rect", attrs: { x: "48", y: "150", width: "70", height: "52" } },
              { tag: "rect", attrs: { x: "62", y: "118", width: "14", height: "32" } },
              { tag: "rect", attrs: { x: "86", y: "128", width: "14", height: "22" } },
              { tag: "circle", className: "ha-smoke ha-rise", attrs: { cx: "69", cy: "108", r: "8" } },
            ],
          },
          label(83, 220, "軍需工廠", "ha-svg-label"),
          {
            tag: "g",
            className: "ha-sign",
            children: [
              { tag: "rect", attrs: { x: "150", y: "58", width: "120", height: "36", rx: "4" } },
              label(210, 82, "國語家庭", "ha-svg-label ha-banner-text"),
            ],
          },
          {
            tag: "g",
            className: "ha-nametag",
            children: [
              { tag: "rect", attrs: { x: "150", y: "112", width: "88", height: "32", rx: "4" } },
              { tag: "path", className: "ha-route", attrs: { d: "M246 128 H 278" } },
              { tag: "rect", attrs: { x: "278", y: "112", width: "80", height: "32", rx: "4" } },
              label(194, 133, "原姓名", "ha-svg-label"),
              label(318, 133, "改姓名", "ha-svg-label"),
            ],
          },
          legendBar(),
          badge(24, 258, 96, "志願兵"),
          badge(132, 258, 84, "徵兵制"),
          badge(228, 258, 108, "南進基地"),
          badge(348, 258, 96, "皇民化"),
          badge(456, 258, 84, "國語家庭"),
          badge(548, 258, 72, "改姓名"),
        ],
      },
    },
    {
      id: 5,
      era: "1895–1945",
      title: "生活變遷與 1945 終戰",
      durationSec: 12,
      summary: "日治五十年也改變日常：新式學校、醫院防疫、看鐘點守時，以及放足和斷髮。1945 年日本戰敗，這段統治結束。下一單元會接著看戰後臺灣如何接手與重建。",
      keywords: ["新式教育", "公共衛生", "守時", "放足斷髮", "1945 終戰"],
      visual: {
        viewBox: "0 0 640 300",
        nodes: [
          { tag: "rect", className: "ha-sea ha-sea-dawn", attrs: { x: "0", y: "0", width: "640", height: "300" } },
          {
            tag: "g",
            className: "ha-school",
            children: [
              { tag: "rect", attrs: { x: "36", y: "92", width: "88", height: "64" } },
              { tag: "polygon", attrs: { points: "30,92 80,58 130,92" } },
              { tag: "rect", attrs: { x: "68", y: "124", width: "22", height: "32" } },
              label(80, 176, "新式學校", "ha-svg-label"),
            ],
          },
          {
            tag: "g",
            className: "ha-hospital",
            children: [
              { tag: "rect", attrs: { x: "156", y: "92", width: "72", height: "64", rx: "4" } },
              { tag: "rect", className: "ha-cross", attrs: { x: "186", y: "108", width: "12", height: "32" } },
              { tag: "rect", className: "ha-cross", attrs: { x: "176", y: "118", width: "32", height: "12" } },
              label(192, 176, "防疫醫療", "ha-svg-label"),
            ],
          },
          {
            tag: "g",
            className: "ha-clock",
            children: [
              { tag: "circle", attrs: { cx: "286", cy: "118", r: "28" } },
              { tag: "line", attrs: { x1: "286", y1: "118", x2: "286", y2: "100" } },
              { tag: "line", attrs: { x1: "286", y1: "118", x2: "304", y2: "118" } },
              label(286, 176, "守時", "ha-svg-label"),
            ],
          },
          {
            tag: "g",
            className: "ha-week",
            children: [
              { tag: "rect", attrs: { x: "332", y: "96", width: "28", height: "36", rx: "3" } },
              { tag: "rect", attrs: { x: "364", y: "96", width: "28", height: "36", rx: "3" } },
              { tag: "rect", attrs: { x: "396", y: "96", width: "28", height: "36", rx: "3" } },
              { tag: "rect", attrs: { x: "428", y: "96", width: "28", height: "36", rx: "3" } },
              { tag: "rect", attrs: { x: "460", y: "96", width: "28", height: "36", rx: "3" } },
              label(410, 176, "星期制", "ha-svg-label"),
            ],
          },
          {
            tag: "g",
            className: "ha-next ha-drift",
            children: [
              { tag: "path", className: "ha-route", attrs: { d: "M420 214 H 560" } },
              { tag: "polygon", attrs: { points: "560,206 580,214 560,222" } },
              label(500, 238, "下一單元：戰後臺灣", "ha-svg-label"),
            ],
          },
          legendBar(),
          badge(24, 258, 96, "放足斷髮"),
          badge(132, 258, 120, "公共衛生"),
          badge(264, 258, 120, "1945 終戰"),
          badge(396, 258, 108, "新式教育"),
          badge(516, 258, 100, "守時"),
        ],
      },
    },
  ],
};

const HISTORY_SCRIPTS = {
  jptw: JPTW_SCRIPT,
};

function getScript(unitId) {
  if (!unitId || typeof unitId !== "string") return null;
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
};

if (typeof window !== "undefined") {
  window.HistoryScripts = HistoryScripts;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = HistoryScripts;
}

export default HistoryScripts;
export { HISTORY_SCRIPTS, getScript, listScriptUnits, totalDurationSec };
